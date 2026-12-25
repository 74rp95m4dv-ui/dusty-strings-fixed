"""Play in Editor controller only for the BroadwayWalk level."""
import math,traceback
import unreal as u
import strip_plan as plan
from tour import key
class Walk:
 def __init__(self,pc,world):
    self.pc=pc
    self.crowd=None
    if 'BroadwayWalkLevelsLive' in world.get_name() or 'NashvilleCity' in world.get_name():
        import gig
        self.crowd=gig.Crowd(world)
    self.multi="BroadwayWalkLevels" in world.get_name() or "NashvilleCity" in world.get_name()
    self.camera=next(a for a in u.GameplayStatics.get_all_actors_of_class(world,u.CameraActor) if a.get_actor_label()=='Study Avenue')
    self.camera.get_component_by_class(u.CameraComponent).set_field_of_view(89.)
    self.keys={k:key(k) for k in 'W S A D Left Right Up Down E Enter N P V SpaceBar F R T'.split()}
    self.last=set()
    self.inside=False
    self.street(1)
    pc.set_editor_property('show_mouse_cursor',False)
    pc.set_ignore_move_input(True);pc.set_ignore_look_input(True)
    self.draw()
    pc.set_view_target_with_blend(self.camera,0.)
 def street(self,i):
    self.route=[];self.guide='';self.notice=''
    self.index=i%len(plan.rows)
    x,sign=plan.doors[self.index]
    self.eye=u.Vector(x,1485+sign*112,166)
    self.pan=-90*sign;self.tilt=10
    self.inside=False
 def target(self):
    # Pick the frontage intersected by the gaze. Looking down the avenue keeps the nearest address.
    r=math.radians(self.pan)
    dy=math.sin(r)
    if abs(dy)<.32:return min(range(14),key=lambda j:abs(self.eye.x-plan.doors[j][0])+abs(self.eye.y-(1485-plan.doors[j][1]*600)))
    sign=1 if dy<0 else -1
    x=self.eye.x+(1485-sign*661.5-self.eye.y)/dy*math.cos(r)
    return min((i for i,(_,s) in enumerate(plan.doors) if s==sign),key=lambda i:abs(plan.doors[i][0]-x))
 def view(self,j):
    views=plan.views(self.index);self.stop=j%len(views)
    x,y,self.pan,self.tilt=views[self.stop]
    self.eye=self.origin+u.Vector(x*100,-y*100,157)
 def info(self):
    q=self.eye-self.origin
    x,y,z=q.x/100,-q.y/100,(q.z-157)/100
    fs=plan.floors(self.index)
    k=min(range(len(fs)),key=lambda j:abs(fs[j][0]-z))
    return x,y,z,k,fs
 def aim_stairs(self):
    x,y,z,k,fs=self.info()
    d=plan.rows[self.index][4]
    v=-y-d
    if v<plan.START:
        # Center the ascent on the right and descent on the left when facing stairs.
        dest=plan.LANE if k==len(fs)-1 else 0
        self.pan=math.degrees(math.atan2(plan.END-v,dest-x)) if v>0 else math.degrees(math.atan2(-v+1,dest-x))
        self.tilt=6
    elif v>=plan.END:
        self.pan=0 if x<plan.LANE/2 else 180
        self.tilt=-9
    else:self.pan=90 if x<plan.LANE/2 else -90;self.tilt=11
 def change_view(self):
    if not self.multi:return self.view(self.stop+1)
    x,y,z,k,fs=self.info()
    if abs(z-fs[k][0])>.001:return
    if k==0:return self.view(self.stop+1)
    self.stop=(self.stop+1)%4
    self.pan=[-90,0,90,180][self.stop];self.tilt=0
 def guide_start(self,keyname):
    x,y,z,k,fs=self.info()
    up=keyname=='R'
    d=plan.rows[self.index][4]
    if len(fs)==1 or (up and k==len(fs)-1) or (not up and k==0):
        self.notice='No higher floor' if up else 'Already downstairs'
        return
    if abs(z-fs[k][0])>.001 or y<-d:
        self.notice='Begin on the room floor'
        return
    if k==0 and plan.rows[self.index][0] in ('422','416B') and y>d-3.93 and abs(x-2.76)<.38:
        self.route=[(2.76,d-3.93),(0,d-3.93)]
    elif abs(x)<.82 and y<=d-3.67:
        self.route=[(0,y)]
    else:
        self.notice='Move to the center aisle'
        return
    first,second=(0,plan.LANE) if up else (plan.LANE,0)
    self.route.extend([(0,-d-1),(first,-d-1),(first,-d-plan.END-.89),(second,-d-plan.END-.89),
                       (second,-d-1),(0,-d-1),(0,-d+1.34)])
    self.guide=keyname
 def follow(self,dt):
    x,y,z,k,fs=self.info()
    tx,ty=self.route[0]
    gap=math.hypot(tx-x,ty-y)
    if gap<.008:
        self.route.pop(0)
        return
    yaw=math.degrees(math.atan2(y-ty,tx-x))
    change=(yaw-self.pan+180)%360-180
    self.pan+=max(-dt*178,min(dt*178,change))
    incline=(13 if self.guide=='R' else -20) if -y-plan.rows[self.index][4]>plan.START else -4
    self.tilt+=max(-dt*70,min(dt*70,incline-self.tilt))
    if abs(change)>dt*178:return
    self.pan=yaw
    old=self.eye.copy()
    self.move(1,0,min(dt,gap/2.44))
    if dt>.001 and (self.eye-old).length()<.001:
        self.route=[]
        self.notice='Path blocked. Walk to the center aisle.'
 def door(self):
    self.route=[];self.notice=''
    if self.inside:
        self.eye,self.pan,self.tilt=self.return_to
        self.inside=False
    else:
        self.index=self.target()
        self.return_to=(self.eye.copy(),self.pan,self.tilt)
        i=self.index
        self.origin=u.Vector(*plan.center(i)) if self.multi else u.Vector((i%5-2)*3500,(i//5-1)*3700,-19500)
        self.inside=True
        self.view(0)
 def move(self,forward,right,dt):
    if not (forward or right):return
    speed=(244 if self.inside else 453)*min(dt,.05)/math.hypot(forward,right)
    r=math.radians(self.pan);a,b=math.cos(r)*speed,math.sin(r)*speed
    for dx,dy in ((forward*a-right*b,0),(0,forward*b+right*a)):
        if abs(dx)+abs(dy)<.001:continue
        p=self.eye+u.Vector(dx,dy,0)
        if self.inside:
            w,d=plan.rows[self.index][3:5]
            q=p-self.origin
            if self.multi:
                old=(self.eye.z-self.origin.z-157)*.01
                z=plan.elevation(self.index,q.x*.01,-q.y*.01,old)
                if z is None or abs(z-old)>.12:continue
                p.z=self.origin.z+z*100+157
                # Analytic treads avoid the capsule hitting a riser. Keep wall and furniture sweeps on the floor.
                if q.y>d*100 and not plan.in_back(plan.rows[self.index][0],q.x*.01,-q.y*.01):
                    self.eye=p;continue
            elif abs(q.x)>w*100-25 or abs(q.y)>d*100-25:continue
            waist=u.Vector(0,0,61)
            if u.SystemLibrary.capsule_trace_single(self.pc,self.eye-waist,p-waist,21.,73.,u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True):continue
        else:
            p.x=max(-46.61*270,min(-25.39*270,p.x))
            p.y=max(1485-341,min(1485+341,p.y))
        self.eye=p
 def draw(self):
    self.camera.set_actor_location_and_rotation(self.eye,u.Rotator(0,self.tilt,self.pan),False,True)
 def step(self,keys,dt):
    pressed=keys-self.last;self.last=keys
    if self.multi and self.inside and not keys.intersection({'W','A','S','D','Up','Down','Left','Right','E','Enter','N','P','V','F','SpaceBar'}):
        for guide in ('R','T'):
            if guide in pressed and not self.route:
                self.notice=''
                self.guide=guide
                self.guide_start(guide)
                break
        if self.guide in keys:
            if self.route:self.follow(min(dt,.05))
            self.draw()
            return
    if keys:
        self.route=[];self.notice=''
    if 'N' in pressed or 'P' in pressed:
        i=self.index if self.inside else self.target()
        inside=self.inside
        self.street(i+(1 if 'N' in pressed else -1))
        if inside:self.door()
    elif 'E' in pressed or 'Enter' in pressed or (self.inside and 'SpaceBar' in pressed):self.door()
    elif self.inside and 'V' in pressed:self.change_view()
    elif self.multi and self.inside and 'F' in pressed:self.aim_stairs()
    else:
        self.pan+=(('Right' in keys)-('Left' in keys))*min(dt,.05)*98
        self.tilt=max(-78,min(80,self.tilt+(('Up' in keys)-('Down' in keys))*min(dt,.05)*70))
        self.move(('W' in keys)-('S' in keys),('D' in keys)-('A' in keys),dt)
    self.draw()
 def tick(self,dt):
    self.step({k for k,v in self.keys.items() if self.pc.is_input_key_down(v)},dt)
    if self.crowd:self.crowd.tick(self,dt)
    self.hints()
 def hints(self):
    row=plan.rows[self.index if self.inside else self.target()]
    title=row[0]+' Broadway    '+row[1]
    hint='E  Exit     V  Change view' if self.inside else 'E  Enter'
    if self.inside and self.multi:
        x,y,z,k,fs=self.info()
        v=-y-row[4]
        if z<.2 and plan.in_back(row[0],x,y):title=row[0]+' | '+plan.backs[row[0]][0]
        elif len(fs)>1:
            title=row[0]+' | '+str(k+1)+'  '+fs[k][1]
            if v>=plan.END:hint='Landing   |   Cross to the other flight and turn back'
            elif v>=plan.START:hint='Stairs    |    W/S walk    Arrows turn'
            elif v>0:hint=('Right: up' if k==0 else 'Left: down' if k==len(fs)-1 else 'Left: down   Right: up')+'   (facing stairs)'
            else:hint='Hold R up / T down    F face stairs    E exit'
            if self.guide in self.last:
                hint=self.notice or ('Hold to walk the stairs' if self.route else 'Release and hold again for another floor')
    u.SystemLibrary.print_string(self.pc,title+'     |     '+hint+'     |     N/P  Next/previous     WASD  Walk     Arrows  Look',True,False,u.LinearColor(1,.84,.49,1),.15,'BroadwayDoor')
active=None
failed=False
def tick(dt):
 global active,failed
 try:
    if not u.get_editor_subsystem(u.LevelEditorSubsystem).is_in_play_in_editor():
        active=None;failed=False;return
    if failed:return
    world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
    if not world or 'BroadwayWalk' not in world.get_name():return
    p=u.GameplayStatics.get_player_controller(world,0)
    if not p:return
    if not active or active.pc!=p:active=Walk(p,world)
    active.tick(dt)
 except Exception:
    failed=True;u.log_error(traceback.format_exc())
def install():
 global handle
 if 'handle' in globals():u.unregister_slate_post_tick_callback(handle)
 handle=u.register_slate_post_tick_callback(tick)





