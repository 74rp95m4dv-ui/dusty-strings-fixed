import unreal as u
import time,traceback
from pathlib import Path
root=Path(__file__).resolve().parents[1]
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
def info(s):u.log('CITY | '+str(s))
import places,tour
def point(x,y,z):return u.Vector(x*270,-y*270,z*270)
class Session:
    def __init__(self):
        self.queue=[('2025','08'),('2025','10'),('2025','11'),('2025','09'),('2025','01'),('2025','02'),('2025','03'),('2025','05'),('2025','06'),('2025','04'),('2025','07'),('1990','08'),('1990','10'),('1990','11'),('1990','09'),('1990','05'),('1990','01'),('1990','02'),('1990','06'),('1990','03'),('1990','04'),('1990','07')]
        self.queue=[('2025',k) for k in range(58)]+[(year,k) for year in ['2025','1990'] for k in places.sites]
        self.out=root/'Views'/time.strftime('%Y%m%d-%H%M%S')
        self.out.mkdir(parents=True,exist_ok=True)
        self.loaded=''
        self.wait=0
        self.shot=None
        self.target=None
        self.cam=None
        self.frames=0
        u.EditorPythonScripting.set_keep_python_script_alive(True)
        self.handle=u.register_slate_post_tick_callback(self.tick)
    def finish(self):
        u.unregister_slate_post_tick_callback(self.handle)
        u.EditorPythonScripting.set_keep_python_script_alive(False)
        u.SystemLibrary.quit_editor()
    def tick(self,delta):
        try:
            if self.wait>time.monotonic():return
            if self.frames:
                self.frames-=1
                return
            if self.shot:
                if not self.target.exists():
                    if time.monotonic()-self.started>65:raise Exception('Capture timeout '+str(self.target))
                    return
                info('Rendered '+str(self.target))
                self.shot=None;self.cam=None;self.frames=6
                return
            if self.cam:
                info('Shooting '+str(self.target))
                self.started=time.monotonic()
                self.shot=u.AutomationLibrary.take_high_res_screenshot(1600,1000,str(self.target),self.cam,delay=.025,force_game_view=True)
                self.wait=time.monotonic()+.14
                return
            if not self.queue:
                info('Finished')
                self.finish();return
            year,key=self.queue.pop(0)
            if year!=self.loaded:
                level.load_level('/Game/Visit'+year)
                self.loaded=year
                level.editor_set_game_view(True)

                world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
                for cmd in ['r.MinScreenRadiusForLights 0','r.ScreenPercentage 100','r.MotionBlurQuality 0','r.BloomQuality 5','r.Shadow.Virtual.Enable 1','r.HighResScreenshotDelay 5','ShowFlag.Grid 0','ShowFlag.SelectionOutline 0']:
                    u.SystemLibrary.execute_console_command(world,cmd)
                self.wait=time.monotonic()+3
            self.cam=next(a for a in actors.get_all_level_actors() if a.get_actor_label().startswith('01 ') and isinstance(a,u.CameraActor))
            label=key if isinstance(key,str) else 'Film%03d'%key
            ride=tour.Ride.__new__(tour.Ride)
            ride.pc=self
            self.get_viewport_size=lambda:(1600,1000)
            ride.year=year
            ride.target=key if isinstance(key,str) else 'Stag'
            ride.t=1 if isinstance(key,str) else key/57
            ride.pan=ride.tilt=0
            ride.camera=self.cam
            ride.lens=self.cam.get_component_by_class(u.CameraComponent)
            ride.draw()
            self.target=self.out/(year+'-'+label+'.png')
            level.set_level_viewport_camera_info(self.cam.get_actor_location(),self.cam.get_actor_rotation(),level.get_active_viewport_config_key())
            level.set_level_viewport_fov(self.cam.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view'),level.get_active_viewport_config_key())
            level.editor_invalidate_viewports()
            self.frames=4
            info('Camera '+label)
        except Exception:
            info(traceback.format_exc())
            self.finish()
session=Session()
