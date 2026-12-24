"""Dusty Strings. The editor owns one camera for the duration of Play In Editor."""
import math, traceback
import unreal as u
import stroll,streetmix,rooms_nav
from places import sites,pick,view
def point(p):return u.Vector(p[0]*270,-p[1]*270,p[2]*270)
def local(p):return (p.x/270,-p.y/270,p.z/270)
def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
def smooth(t):
 t=min(1,max(0,t))
 return t*t*(3-2*t)
def key(name):
 k=u.Key()
 k.import_text(name)
 return k
def log(x):u.log('TOUR | '+str(x))
class Ride:
 def __init__(self,pc,world):
  self.pc=pc
  self.mix=None
  self.year='2025' if '2025' in world.get_name() else '1990'
  self.camera=next(a for a in u.GameplayStatics.get_all_actors_of_class(world,u.CameraActor) if a.get_actor_label().startswith('01 '))
  self.lens=self.camera.get_component_by_class(u.CameraComponent)
  self.crowd=stroll.Crowd(world,self.year)
  log(('Pedestrians',len(self.crowd.people)))
  if self.crowd.people:
   try:self.mix=streetmix.StreetMix(world)
   except Exception:log(traceback.format_exc())
  self.left=pc.get_editor_property('click_event_keys')[0]
  self.pan=0
  self.live='VisitLive' in world.get_name()
  self.inside=False
  self.use=[key('E'),key('Enter')]
  self.view_key=key('V')
  self.view_held=False
  self.pending=False
  self.using=False
  self.walk_keys=[key(k) for k in ('W','S','A','D')]
  self.tilt=0
  self.arrows=[key(k) for k in ('Left','Right','Up','Down')]
  self.hover=None
  self.back=[key(k) for k in ('RightMouseButton','BackSpace','SpaceBar')]
  pc.set_editor_property('show_mouse_cursor',True)
  pc.set_ignore_look_input(True)
  pc.set_ignore_move_input(True)
  self.down=False
  self.target=None
  self.t=0
  self.direction=0
  self.draw()
  pc.set_view_target_with_blend(self.camera,0.)
  log(('ready',self.year,self.left.export_text()))
 def hit(self,x,y):
  ray=self.pc.deproject_screen_position_to_world(x,y)
  if ray:return pick(local(ray[0]),local(ray[1]),self.year)
 def press(self,x,y):
  if self.target:
   if self.live and self.target in rooms_nav.rooms and self.direction>=0:
    self.pending=True
   else:self.direction=-1
  else:
   self.target=self.hit(x,y)
   if self.target:
    log('Approach '+self.target)
    self.direction=1
 def draw(self):
  if getattr(self,'inside',False):
   self.camera.set_actor_location_and_rotation(self.eye,u.Rotator(0,self.tilt,self.pan),False,True)
   self.lens.set_field_of_view(78. if self.hall else 90.)
   return
  eye=(81,-123,111)
  aim=(3,0,.95)
  width,height=self.pc.get_viewport_size()
  fov=math.degrees(2*math.atan(math.tan(math.radians(14))*max(1,width/max(1,height)/1.63)))
  if self.target:
   end,focus,lens=view(self.target,self.year)
   # Three nested ease curves. Align above the street before dropping below roof level.
   s=smooth(self.t)
   x,y,z=end
   mid=(x+.7,y-.38,9.6)
   eye=mix(mix(eye,mid,1-(1-s)**3.6),end,smooth((self.t-.46)/.54))
   aim=mix(aim,focus,smooth(self.t/.72))
   fov+=(lens-fov)*smooth((self.t-.32)/.68)
  rot=u.MathLibrary.find_look_at_rotation(point(eye),point(aim))
  rot.yaw+=self.pan*smooth(self.t)
  rot.pitch+=self.tilt*smooth(self.t)
  self.camera.set_actor_location_and_rotation(point(eye),rot,False,True)
  self.lens.set_field_of_view(fov)
 def doorway(self):
  self.inside=not self.inside
  if self.inside:
   self.origin=u.Vector(*rooms_nav.center(self.target))
   self.eye=self.origin+u.Vector(0,358,157)
   self.pan,self.tilt=-90.,-7.
   self.hall=rooms_nav.model(self.target,self.year)
   if self.hall in rooms_nav.venue_plan.plans:self.visit(0)
   else:
    self.hall=None
    u.SystemLibrary.print_string(self.pc,'WASD   Walk     |     Arrows   Look     |     E   Exit',True,False,u.LinearColor(1,.83,.48,1),4.,'DoorHint')
  else:
   self.pan=self.tilt=0.
  log(('Entered' if self.inside else 'Exited',self.target))
  self.draw()
 def visit(self,index):
  views=rooms_nav.venue_plan.views(self.hall)
  self.stop=index%len(views)
  x,y,yaw,self.tilt,z,label=views[self.stop]
  self.balcony=label=='Balcony'
  self.eye=self.origin+u.Vector(x*100,-y*100,157+z*100)
  self.pan=yaw-90
  u.SystemLibrary.print_string(self.pc,label+'    |    WASD walk    |    Arrows look    |    V change area    |    E exit',True,False,u.LinearColor(1,.83,.48,1),6.,'DoorHint')
 def walk(self,forward,right,dt):
  angle=math.radians(self.pan)
  step=(240 if self.hall else 170)*min(dt,.05)/max(1,math.hypot(forward,right))
  dx=step*(math.cos(angle)*forward-math.sin(angle)*right)
  dy=step*(math.sin(angle)*forward+math.cos(angle)*right)
  # Sweep each axis independently so the camera slides along furniture.
  for x,y in ((dx,0),(0,dy)):
   if abs(x)+abs(y)<.001:continue
   dest=self.eye+u.Vector(x,y,0)
   local_pos=dest-self.origin
   if self.hall:
    a,b=local_pos.x/100,-local_pos.y/100
    w,d=rooms_nav.venue_plan.plans[self.hall][:2]
    if abs(a)>w-.3 or abs(b)>d-.3:continue
    if self.balcony and (abs(a)>12.6 or not -12.26<b<-10.56):continue
    z=rooms_nav.venue_plan.elevation(self.hall,a,b,self.balcony)
    if abs(z*100+157-local_pos.z)>17:continue
    dest.z=self.origin.z+157+z*100
   elif not (-299<local_pos.x<308 and -226<local_pos.y<390):continue
   waist=u.Vector(0,0,53 if self.hall else 59)
   if not u.SystemLibrary.capsule_trace_single(self.pc,self.eye-waist,dest-waist,22.,70. if self.hall else 77.,
      u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True):
    self.eye=dest
 def tick(self,dt):
  pc=self.pc
  delta=u.GameplayStatics.get_world_delta_seconds(pc)
  self.crowd.tick(min(delta,.08))
  if self.mix:
   try:self.mix.update(self,self.crowd)
   except Exception:
    self.mix=None
    log(traceback.format_exc())
  held=any(pc.is_input_key_down(k) for k in self.use)
  use=held and not self.using
  self.using=held
  pressed=pc.is_input_key_down(self.left)
  clicked=pressed and not self.down
  self.down=pressed
  back=any(pc.is_input_key_down(k) for k in self.back)
  switch=pc.is_input_key_down(self.view_key)
  if self.inside and self.hall and switch and not self.view_held:self.visit(self.stop+1)
  self.view_held=switch
  if self.inside:
   if use or back:
    self.doorway()
    if back:self.direction=-1
    return
   left,right,up,down=[pc.is_input_key_down(k) for k in self.arrows]
   self.pan+=(right-left)*min(dt,.05)*100
   self.tilt=max(-75,min(75,self.tilt+(up-down)*min(dt,.05)*65))
   w,s,a,d=[pc.is_input_key_down(k) for k in self.walk_keys]
   self.walk(w-s,d-a,dt)
   self.draw()
   return
  if self.t==0:
   if self.live:
    u.SystemLibrary.print_string(pc,'Click a building to visit it',True,False,u.LinearColor(1,.83,.48,1),.12,'DoorHint')
   self.pan=self.tilt=0
   pos=pc.get_mouse_position()
   hover=self.hit(*pos) if pos else None
   if hover!=self.hover:
    pc.set_editor_property('current_mouse_cursor',u.MouseCursor.HAND if hover else u.MouseCursor.DEFAULT)
    self.hover=hover
  elif self.t==1:
   left,right,up,down=[pc.is_input_key_down(k) for k in self.arrows]
   self.pan=max(-62,min(62,self.pan+(right-left)*dt*45))
   self.tilt=max(-34,min(38,self.tilt+(up-down)*dt*35))
  if clicked and self.direction>=0:
   pos=pc.get_mouse_position()
   if self.target:self.press(0,0)
   elif pos:self.press(*pos)
  if self.target and back:self.direction=-1
  if self.direction<0:self.pending=False
  elif self.live and self.target:
   if self.target in rooms_nav.rooms:
    self.pending |= use
    hint='Entering...' if self.pending else 'Click again or press E / Enter to go inside     |     Space   City'
   else:hint='Union Green is outdoors     |     Space   City'
   u.SystemLibrary.print_string(pc,hint,True,False,u.LinearColor(1,.83,.48,1),.12,'DoorHint')
  self.t=max(0,min(1,self.t+min(dt,.06)*self.direction/(2.35 if self.direction>0 else 1.65)))
  if self.t==0:self.target=None
  if self.t in (0,1):self.direction=0
  if self.t==1 and self.pending:
   self.pending=False
   self.doorway()
   return
  self.draw()
active=None
failed=False
def tick(dt):
 global active,failed
 try:
  level=u.get_editor_subsystem(u.LevelEditorSubsystem)
  if not level.is_in_play_in_editor():
   active=None;failed=False;return
  if failed:return
  w=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
  if not w or not any(k in w.get_name() for k in ('District','Visit')):return
  p=u.GameplayStatics.get_player_controller(w,0)
  if not p:return
  if active is None or active.pc!=p:active=Ride(p,w)
  active.tick(dt)
 except Exception:
  failed=True
  log(traceback.format_exc())
def install():
 global handle
 if 'handle' in globals():u.unregister_slate_post_tick_callback(handle)
 handle=u.register_slate_post_tick_callback(tick)
 log('installed')
