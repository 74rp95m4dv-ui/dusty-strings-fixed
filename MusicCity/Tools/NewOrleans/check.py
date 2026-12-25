import unreal as u,time,traceback,bend_walk as walk
from pathlib import Path
root=Path(__file__).resolve().parents[2]/'Saved'/'NewOrleans'
(root/'Preview').mkdir(parents=True,exist_ok=True)
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
def checks():
 assert level.load_level('/Game/NewOrleans')
 level.editor_set_game_view(True)
 yield 3
 for name in ['Gallery','Social','Bend']:
  cam=next(a for a in actors.get_all_level_actors() if a.get_actor_label()==name)
  path=root/'Preview'/(name+'.png')
  level.set_level_viewport_camera_info(cam.get_actor_location(),cam.get_actor_rotation(),level.get_active_viewport_config_key())
  level.set_level_viewport_fov(cam.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view'),level.get_active_viewport_config_key())
  level.editor_invalidate_viewports()
  yield 2
  shot=u.AutomationLibrary.take_high_res_screenshot(1600,900,str(path),cam,delay=.4,force_game_view=True)
  yield 2
  for i in range(40):
   if path.exists():break
   yield .5
  u.log('TESTBEND '+name+' '+str(path.exists()))
 level.editor_request_begin_play();yield 3
 a=walk.active;assert a and not walk.failed
 assert a.track and u.load_asset('/Game/Crescent/SecondLine').get_editor_property('looping')
 a.step({'Two'},.04);assert a.gain>.5
 a.step({'M'},.04);assert a.gain<.001
 a.step({'Three'},.04);assert a.x==86
 a.step({'One'},.04);a.yaw=0
 for i in range(560):a.step({'W'},.05)
 assert 93<a.x<94,a.x
 u.log('TESTBEND PASS '+str(a.x))
 level.editor_request_end_play();yield 1
def tick(dt):
 global until
 if time.monotonic()<until:return
 try:until=time.monotonic()+next(test);return
 except StopIteration:pass
 except Exception:u.log_error(traceback.format_exc())
 if level.is_in_play_in_editor():level.editor_request_end_play()
 u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
until=time.monotonic()+1;test=checks()
u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(tick)
