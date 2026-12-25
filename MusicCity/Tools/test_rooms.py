import time,traceback,tour,rooms_nav as nav,unreal as u
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
def checks():
 for year in [y for y in ('2025','1990') if '-Year=' not in u.SystemLibrary.get_command_line() or '-Year='+y in u.SystemLibrary.get_command_line()]:
  assert level.load_level('/Game/VisitLive'+year)
  yield 1
  level.editor_request_begin_play()
  for _ in range(120):   # Play can take many seconds to start
   yield .5
   if tour.active or tour.failed:break
  yield 2
  a=tour.active
  assert a and not tour.failed and a.year==year and a.live
  def key(k):
   u.SystemLibrary.execute_console_command(a.pc,'Input.'+k,a.pc)
  for enter in ('LeftMouseButton','E','Enter'):
   x,y,w,d,h,*_=tour.sites['Strings']
   pos=u.GameplayStatics.project_world_to_screen(a.pc,tour.point((x,y-d*.45,h*.82)))
   a.pc.set_mouse_location(int(pos.x),int(pos.y))
   yield .25
   key('+key LeftMouseButton')
   yield .18
   key('-key LeftMouseButton')
   yield .25
   assert a.target=='Strings' and a.t>0,(a.target,a.t)
   if enter=='Enter':yield 2.7
   key('+key '+enter)
   yield .18
   key('-key '+enter)
   yield 2.8
   assert a.inside and not tour.failed,(enter,a.t,a.target)
   key('+key W')
   yield .45
   key('-key W')
   assert (a.eye-a.origin).y<335
   key('+key E')
   yield .2
   key('-key E')
   yield .15
   assert not a.inside and a.t==1
   key('+key SpaceBar')
   yield 2.3
   key('-key SpaceBar')
   yield .25
   assert not a.target and not tour.failed
   tour.log('PASS input '+enter+' '+year)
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
   if a.hall:
    for ix,v in enumerate(nav.venue_plan.views(a.hall)):
     a.visit(ix)
     assert u.SystemLibrary.line_trace_single(a.pc,a.eye,a.eye-u.Vector(0,0,200),u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True),(site,v)
    if site=='Palace':
     a.visit(0)
     for dx,dy,steps in ((0,1,122),(1,0,69),(0,1,40)):
      for k in range(steps):a.walk(dy,dx,.05)
      tour.log(('Palace route',a.eye-a.origin))
     assert (a.eye-a.origin).z>245
   a.doorway()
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
