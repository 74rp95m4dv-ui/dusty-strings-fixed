"""Single-world Play in Editor controller for NashvilleCity2025. Coordinates in cm except map grid (270 cm)."""
import math,traceback
from types import SimpleNamespace
import unreal as u
import tour,places,rooms_nav,stroll,streetmix,broadway_walk,strip_plan
V=u.Vector
names=dict(Home='Hilltop Home',Dottie='Dottie Mae',Strings='Six Strings',Verse='Verse',PaperMoon='Paper Moon',
 Radio='Radio',Wheel='Big Wheel',HardCountry='Hard Country',Agents='Booking Line',Smokehouse='Smokehouse',
 Rose='The Rose',Stag='The Stag',Blue='Blue Hour',Vinyl='Side B',Palace='The Palace',Queen='River Queen',
 Depot='Union Depot',Ridgeline='Ridgeline')
stops=list(range(len(strip_plan.rows)))+list(rooms_nav.rooms)
shortcuts={'One':(-44,-5.5,0),'Two':(0,-5.5,0),'Three':(24,6,0),'Four':(38.4,6,0),
           'Five':(-60,29.5,0),'Six':(31,51.5,90)}
def street_point(x,y):return V(x*270,-y*270,166)
def district(x,y):
 if x>37:return 'East Bank'
 if x>24:return 'Cumberland'
 if -48<x<-24 and abs(y+5.5)<3:return 'Lower Broadway'
 if y>50:return 'North Greenway'
 if y<-19:return 'Foundry'
 if x<-24 or y>17:return 'Midtown'
 return 'Downtown'
class Venue(tour.Ride):
 """Use the existing live tour's room movement and venue views on the shared camera."""
 def __init__(self,city,site):
  self.pc=city.pc
  self.camera=city.camera
  self.lens=self.camera.get_component_by_class(u.CameraComponent)
  self.target=site
  self.year='2025'
  self.inside=False
  self.doorway()
 def step(self,keys,pressed,dt):
  if 'V' in pressed and self.hall:self.visit(self.stop+1)
  self.pan+=(('Right' in keys)-('Left' in keys))*dt*100
  self.tilt=max(-75,min(75,self.tilt+(('Up' in keys)-('Down' in keys))*dt*65))
  self.walk(('W' in keys)-('S' in keys),('D' in keys)-('A' in keys),dt)
  self.draw()
class City(broadway_walk.Walk):
 def __init__(self,pc,world):
  super().__init__(pc,world)
  self.keys.update({k:tour.key(k) for k in ['LeftShift','M','LeftMouseButton','RightMouseButton',*shortcuts]})
  self.room=None
  self.overview=False
  self.lens=self.camera.get_component_by_class(u.CameraComponent)
  self.walkers=stroll.Crowd(world,'2025')
  self.mix=streetmix.StreetMix(world)
  self.listener=SimpleNamespace(camera=self.camera,year='2025')
  # Seven above-ground stage sets are outside the street grid for skyline views.
  # Show only the occupied one. Its collision stays active for the stair controller.
  self.sets={}
  labels={row[0]+' '+row[1]+' Main':i for i,row in enumerate(strip_plan.rows) if row[0] in strip_plan.roofs}
  for ob in u.GameplayStatics.get_all_actors_of_class(world,u.StaticMeshActor):
   i=labels.get(ob.get_actor_label())
   if i is not None:
    self.sets[i]=ob
    ob.set_actor_hidden_in_game(True)
  self.visible_set=None
  self.running=False
  self.warp(*shortcuts['One'])
  self.draw()
 def draw(self):
  if hasattr(self,'sets'):
   current=self.index if self.inside and self.index in self.sets else None
   if current!=self.visible_set:
    if self.visible_set is not None:self.sets[self.visible_set].set_actor_hidden_in_game(True)
    if current is not None:self.sets[current].set_actor_hidden_in_game(False)
    self.visible_set=current
  super().draw()
 def ground(self,p):
  # The road, quays and raised sidewalks have different heights. Exclude water below the asphalt.
  x,y=p.x/270,-p.y/270
  if not (-84.78<x<84.78 and -52.18<y<63.18):return None
  hit=u.SystemLibrary.line_trace_single(self.pc,V(p.x,p.y,67),V(p.x,p.y,-16),
   u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True)
  return hit.to_tuple()[4].z if hit else None
 def clear(self,a,b):
  # Trace above tall modelled curbs. Slide along walls instead of crossing cars and shopfronts.
  start=V(a.x,a.y,max(a.z,b.z)-48)
  end=V(b.x,b.y,start.z+.01)
  return not u.SystemLibrary.capsule_trace_single(self.pc,start,end,23.,55.,
   u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True)
 def warp(self,x,y,yaw):
  for radius in (0,.48,1,1.6,2.3,3.3,4.6,6):
   for i in range(16 if radius else 1):
    p=street_point(x+radius*math.cos(i*math.pi/8),y+radius*math.sin(i*math.pi/8))
    h=self.ground(p)
    if h is None:continue
    p.z=h+166
    if self.clear(p,p):
     self.eye=p;self.pan=yaw;self.tilt=6
     return True
  return False
 def move(self,forward,right,dt):
  if self.inside:return super().move(forward,right,dt)
  if not (forward or right):return
  r=math.radians(self.pan)
  speed=(840 if self.running else 453)*min(dt,.05)/math.hypot(forward,right)
  n=math.ceil(speed/18)
  if not n:return
  a,b=math.cos(r)*speed/n,math.sin(r)*speed/n
  for _ in range(n):
   for dx,dy in ((forward*a-right*b,0),(0,forward*b+right*a)):
    if abs(dx)+abs(dy)<.001:continue
    p=self.eye+V(dx,dy,0)
    h=self.ground(p)
    if h is None:continue
    p.z=h+166
    if self.clear(self.eye,p):self.eye=p
 def nearby(self):
  x,y=self.eye.x/270,-self.eye.y/270
  if -47.1<x<-24.9 and abs(y+5.5)<2.62:return self.target()
  # Match the intended tour approach or the actual frontage a few metres closer.
  choices=[]
  for site in rooms_nav.rooms:
   cx,cy,w,d,_,ax,ay,_=places.sites[site]
   vx,vy=cx-ax,cy-ay
   t=max(0,min(.65,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)))
   choices.append((math.hypot(x-ax-vx*t,y-ay-vy*t),site))
  dist,site=min(choices)
  return site if dist<2.7 else None
 def jump(self,site):
  self.room=None;self.inside=False;self.route=[]
  self.draw()
  self.lens.set_field_of_view(89.)
  if isinstance(site,int):self.street(site)
  else:
   x,y,_,_,_,a,b,_=places.sites[site]
   self.warp(a,b,math.degrees(math.atan2(b-y,x-a)))
 def toggle_map(self):
  self.overview=not self.overview
  self.pc.set_editor_property('show_mouse_cursor',self.overview)
  if self.overview:self.map_view(set())
  else:self.lens.set_field_of_view(89.);self.draw()
 def map_view(self,pressed):
  width,height=self.pc.get_viewport_size()
  altitude=max(105,73*width/max(1,height))
  self.lens.set_field_of_view(90.)
  self.camera.set_actor_location_and_rotation(V(0,-5.5*270,altitude*270),u.Rotator(0,-90,-90),False,True)
  # Draw the street position above the rooftops in the overhead camera.
  top=self.camera.get_actor_location()
  marker=self.eye+(top-self.eye)*.45
  u.SystemLibrary.draw_debug_sphere(self.pc,marker,205.,12,u.LinearColor(1,.58,.05,1),0.,32.)
  if 'LeftMouseButton' not in pressed:return
  pos=self.pc.get_mouse_position()
  if not pos:return
  ray=self.pc.deproject_screen_position_to_world(*pos)
  if not ray or ray[1].z>=0:return
  p=ray[0]-ray[1]*(ray[0].z/ray[1].z)
  self.travel(p.x/270,-p.y/270)
 def travel(self,x,y):
  for k,(cx,cy,w,d,*_) in places.sites.items():
   if k in rooms_nav.rooms and abs(cx-x)<w/2 and abs(cy-y)<d/2:
    self.jump(k);self.toggle_map();return
  if -46.6<x<-25.4 and -14<y<3:
   self.jump(min(range(14),key=lambda i:abs(strip_plan.doors[i][0]/270-x)+(30 if strip_plan.doors[i][1]*(y+5.5)<0 else 0)))
   self.toggle_map()
  elif self.warp(x,y,self.pan):self.toggle_map()
 def step(self,keys,dt):
  dt=min(dt,.05)
  pressed=keys-self.last
  if pressed.intersection({'N','P'}):
   current=self.room.target if self.room else self.index if self.inside else self.nearby()
   idx=stops.index(current) if current in stops else -1
   was_inside=self.inside or self.room is not None
   if self.overview:self.toggle_map()
   self.jump(stops[(idx+(1 if 'N' in pressed else -1))%len(stops)])
   if was_inside:self.enter()
  elif self.room:
   if pressed.intersection({'E','Enter','SpaceBar','RightMouseButton'}):
    self.room=None;self.lens.set_field_of_view(89.)
   else:self.room.step(keys,pressed,dt)
  elif self.inside:return super().step(keys,dt)
  elif pressed.intersection({'M','SpaceBar','RightMouseButton'}):self.toggle_map()
  elif self.overview:self.map_view(pressed)
  elif pressed.intersection(shortcuts):self.warp(*shortcuts[next(k for k in shortcuts if k in pressed)])
  elif pressed.intersection({'E','Enter','LeftMouseButton'}):self.enter()
  else:
   self.running='LeftShift' in keys
   self.pan+=(('Right' in keys)-('Left' in keys))*dt*98
   self.tilt=max(-78,min(80,self.tilt+(('Up' in keys)-('Down' in keys))*dt*70))
   self.move(('W' in keys)-('S' in keys),('D' in keys)-('A' in keys),dt)
  self.last=keys
  if not self.room and not self.overview:self.draw()
 def enter(self):
  site=self.nearby()
  if isinstance(site,int):self.door()
  elif site:self.room=Venue(self,site)
 def tick(self,dt):
  self.step({k for k,v in self.keys.items() if self.pc.is_input_key_down(v)},dt)
  self.crowd.tick(self,dt)
  self.walkers.tick(min(.08,dt))
  x,y=self.eye.x/270,-self.eye.y/270
  site=self.nearby() if not self.inside else self.index
  zone=district(x,y)
  # Pass the current neighbourhood to the original live soundscape.
  proxy=self.listener
  proxy.t=0 if self.overview else 1
  proxy.inside=self.inside or bool(self.room)
  proxy.target=site if isinstance(site,str) else 'Blue' if isinstance(site,int) else 'Queen' if zone=='Cumberland' else None
  self.mix.update(proxy,self.walkers)
  if self.inside:return self.hints()
  if self.room:msg=names[self.room.target]+'    E  Exit'+('    V  Change area' if self.room.hall else '')
  elif self.overview:msg='Nashville    Click a street or venue to travel     M  Return'
  else:
   title=(strip_plan.rows[site][0]+'  '+strip_plan.rows[site][1]) if isinstance(site,int) else names.get(site,zone)
   msg=title+('    E  Enter' if site is not None else '')+'    WASD  Walk    Shift  Run    Arrows  Look    M  Map    N/P  Venues'
  u.SystemLibrary.print_string(self.pc,msg,True,False,u.LinearColor(1,.84,.49,1),.15,'BroadwayDoor')
active=None
failed=False
def tick(dt):
 global active,failed
 try:
  if not u.get_editor_subsystem(u.LevelEditorSubsystem).is_in_play_in_editor():
   active=None;failed=False;return
  if failed:return
  w=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
  if not w or 'NashvilleCity2025' not in w.get_name():return
  pc=u.GameplayStatics.get_player_controller(w,0)
  if not pc:return
  if not active or active.pc!=pc:active=City(pc,w)
  active.tick(dt)
 except Exception:
  failed=True;u.log_error('NASH ERROR '+traceback.format_exc())
def install():
 global handle
 if 'handle' in globals():u.unregister_slate_post_tick_callback(handle)
 handle=u.register_slate_post_tick_callback(tick)
