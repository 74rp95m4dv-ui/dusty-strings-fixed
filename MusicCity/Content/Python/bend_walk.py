import math,traceback
import unreal as u
def key(name):
 k=u.Key(); k.import_text(name);return k
class Visit:
 def __init__(self,w,pc):
  self.pc=pc
  self.cam=next(a for a in u.GameplayStatics.get_all_actors_of_class(w,u.CameraActor) if a.get_actor_label()=='Gallery')
  self.keys={k:key(k) for k in 'W A S D Left Right Up Down One Two Three M'.split()}
  self.last=set();self.mute=False
  self.x,self.y,self.yaw,self.pitch=-24,1.6,-14,8
  pc.set_ignore_move_input(True);pc.set_ignore_look_input(True)
  pc.set_view_target_with_blend(self.cam,0.)
  self.track=u.GameplayStatics.spawn_sound2d(w,u.load_asset('/Game/Crescent/SecondLine'),.08)
 def step(self,keys,dt):
  new=keys-self.last;self.last=keys
  if 'M' in new:self.mute=not self.mute
  for k,stop in [('One',(-24,1.6,-14,8)),('Two',(39,4,-63,6)),('Three',(86,0,0,0))]:
   if k in new:self.x,self.y,self.yaw,self.pitch=stop
  self.yaw+=dt*95*(('Right' in keys)-('Left' in keys))
  self.pitch=max(-65,min(70,self.pitch+dt*68*(('Up' in keys)-('Down' in keys))))
  a=math.radians(self.yaw)
  f=('W' in keys)-('S' in keys);r=('D' in keys)-('A' in keys)
  v=4.53*dt/max(1,math.hypot(f,r))
  def clear(x,y):
   if not (-28.9<x<93.5 and abs(y)<(2.26 if x<30 else 7.5)):return False
   return not (37.65<x<48.35 and y<-1.78)
  x=self.x+v*(f*math.cos(a)-r*math.sin(a))
  if clear(x,self.y):self.x=x
  y=self.y+v*(f*math.sin(a)+r*math.cos(a))
  if clear(self.x,y):self.y=y
  self.cam.set_actor_location_and_rotation(u.Vector(self.x*100,self.y*100,172),u.Rotator(pitch=self.pitch,yaw=self.yaw,roll=0),False,True)
  dist=math.hypot(self.x-43,self.y+4)
  self.gain=.0001 if self.mute else .055+.77/(1+(dist/16)**2)
  if self.track:self.track.set_volume_multiplier(self.gain)
  label='Gallery Row' if self.x<30 else 'Second Line Social' if self.x<61 else 'River Walk'
  u.SystemLibrary.print_string(self.pc,label+'     |     WASD  Walk     Arrows  Look     1  Street     2  Band     3  River     M  '+('Unmute' if self.mute else 'Mute'),True,False,u.LinearColor(1,.82,.52,1),.15,'Bend')
active=None
failed=False
def tick(dt):
 global active,failed
 try:
  if not u.get_editor_subsystem(u.LevelEditorSubsystem).is_in_play_in_editor():
   active=None;failed=False;return
  if failed:return
  world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
  if not world or 'NewOrleans' not in world.get_name():return
  pc=u.GameplayStatics.get_player_controller(world,0)
  if not pc:return
  if not active or active.pc!=pc:active=Visit(world,pc)
  active.step({k for k,v in active.keys.items() if pc.is_input_key_down(v)},min(.05,dt))
 except Exception:
  failed=True;u.log_error(traceback.format_exc())
def install():
 global handle
 if 'handle' in globals():u.unregister_slate_post_tick_callback(handle)
 handle=u.register_slate_post_tick_callback(tick)
