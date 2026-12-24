import time,traceback,tour,rooms_nav as nav,unreal as u
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
def checks():
 for year in ('2025','1990'):
  assert level.load_level('/Game/VisitLive'+year)
  yield 1
  level.editor_request_begin_play()
  yield 3
  a=tour.active
  assert a and not tour.failed and a.year==year and a.live
  for site in nav.rooms:
   a.target=site
   a.t=1
   a.direction=0
   a.doorway()
   start=a.eye
   for i in range(12):a.walk(1,0,.04)
   tour.log(('walk',year,site,start.y-a.eye.y,a.camera.get_actor_rotation()))
   assert start.y-a.eye.y>30,site
   assert u.SystemLibrary.line_trace_single(a.pc,start,start-u.Vector(0,0,200),u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True),site
   a.doorway()
  a.target='Strings'
  def key(k):
   tour.log(('Input.'+k,a.target,a.t,a.use.export_text(),a.pc.is_input_key_down(a.use),a.inside,a.using,tour.active==a))
   u.SystemLibrary.execute_console_command(a.pc,'Input.'+k,a.pc)
  yield .35
  key('+key E')
  yield .35
  key('-key E')
  yield .15
  assert a.inside and not tour.failed
  key('+key W')
  yield .45
  key('-key W')
  assert (a.eye-a.origin).y<335
  key('+key E')
  yield .3
  key('-key E')
  yield .15
  assert not a.inside and a.t==1
  key('+key SpaceBar')
  yield 2.5
  key('-key SpaceBar')
  assert not a.target and not tour.failed
  tour.log('PASS rooms '+year)
  level.editor_request_end_play()
  yield 1
def tick(dt):
 global until
 if time.monotonic()<until:return
 try:
  until=time.monotonic()+next(test)
  return
 except StopIteration:tour.log('DONE room tests')
 except Exception:tour.log(traceback.format_exc())
 if level.is_in_play_in_editor():level.editor_request_end_play()
 u.unregister_slate_post_tick_callback(handle)
 u.EditorPythonScripting.set_keep_python_script_alive(False)
 u.SystemLibrary.quit_editor()
until=time.monotonic()+1
test=checks()
u.EditorPythonScripting.set_keep_python_script_alive(True)
handle=u.register_slate_post_tick_callback(tick)
