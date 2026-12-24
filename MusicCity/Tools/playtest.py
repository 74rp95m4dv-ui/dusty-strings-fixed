import unreal as u,traceback,time
def log(x):u.log("TEST | "+str(x))
for cls,term in [(u.EditorLevelLibrary,'world'),(u.UnrealEditorSubsystem,'world'),(u.LevelEditorSubsystem,'play'),(u.PlayerController,'mouse'),(u.PlayerController,'key'),(u.PlayerController,'view_target'),(u.GameplayStatics,'world'),(u.AutomationLibrary,'play')]:
 log([cls.__name__,[k for k in dir(cls) if term in k]])
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
state=[time.monotonic(),0]
def tick(dt):
 try:
  t=time.monotonic()-state[0]
  if t<1:return
  if not state[1]:
   state[1]=1
   level.editor_request_begin_play()
  if state[1]==1 and t>5:
   w=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
   log(w)
   if w:
    p=u.GameplayStatics.get_player_controller(w,0)
    log(p)
    if p:
     for expr in ["u.Key('LeftMouseButton')","u.Key(key_name='LeftMouseButton')","p.get_mouse_position()","p.get_viewport_size()","p.deproject_screen_position_to_world(600,440)","p.get_view_target()","p.get_pawn()","p.set_show_mouse_cursor(True)","p.set_editor_property('show_mouse_cursor',True)","u.WidgetBlueprintLibrary.set_input_mode_game_and_ui_ex(p,hide_cursor_during_capture=False)","p.get_input_key_time_down(u.Key('LeftMouseButton'))"]:
      try:log((expr,eval(expr)))
      except Exception as ex:log((expr,str(ex)))
   state[1]=2
   level.editor_request_end_play()
  if t<8:return
 except Exception:log(traceback.format_exc())
 u.unregister_slate_post_tick_callback(handle)
 u.EditorPythonScripting.set_keep_python_script_alive(False)
 u.SystemLibrary.quit_editor()
u.EditorPythonScripting.set_keep_python_script_alive(True)
handle=u.register_slate_post_tick_callback(tick)

