import unreal as u, tour, time,traceback
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
start=time.monotonic()
state=0
def test(dt):
 global state,start
 try:
  t=time.monotonic()-start
  if state==0 and t>1:
   if 'Year1990' in u.SystemLibrary.get_command_line():level.load_level('/Game/VisitLive1990')
   level.editor_request_begin_play()
   state=1
  if state==1 and t>4:
   a=tour.active
   if not a:raise Exception('tour failed')
   p=a.pc
   tour.log(('View',p.get_view_target(),p.get_viewport_size(),p.get_editor_property('show_mouse_cursor')))
   # Check every traffic light at the offset head and in the gap beside its lantern.
   if a.crowd.people:
    bodies=[parts[0].static_mesh_component for parts in a.crowd.people]
    if bodies[0].get_editor_property('static_mesh').get_name().startswith('Neighbors_'):
     assert len(bodies)==(32 if a.year=='1990' else 38)
     assert len({c.get_editor_property('static_mesh').get_name() for c in bodies})==24
     a.walk_starts=[parts[0].get_actor_location() for parts in a.crowd.people]
     tour.log(('wardrobe',a.year,len(bodies),24))
    checked=0
    for ix in (-12,0,12,24):
     for iy in (-5.5,5.5):
      for side in (-1,1):
       outer=ix==24 and side==-1
       u0=25.24 if outer else ix-1.769*side
       v=iy+side*(1.72 if outer else 1.736)
       arm=1.19 if (ix,iy,side)==(12,5.5,-1) else .81
       def vertical(offset):
        x0=u0+side*offset
        return u.SystemLibrary.line_trace_single(p,tour.point((x0,v,2.57)),tour.point((x0,v,1.72)),u.TraceTypeQuery.TRACE_TYPE_QUERY1,False,[],u.DrawDebugTrace.NONE,True)
       assert vertical(arm),(ix,iy,side,'missing head')
       assert not vertical(.41),(ix,iy,side,'obstructed gap')
       if not outer:assert vertical(0),(ix,iy,side,'missing lantern')
       checked+=1
    tour.log(('signals',a.year,checked))
   for k,(x,y,w,d,h,*_) in tour.sites.items():
    if k=='Ridgeline' and a.year=='1990':h=4.2
    # Test after the game world has registered its physics bodies.
    trace=u.SystemLibrary.line_trace_single(p,tour.point((x,y,18)),tour.point((x,y,.3)),u.TraceTypeQuery.TRACE_TYPE_QUERY1,False,[],u.DrawDebugTrace.NONE,True)
    location=tour.view(k,a.year)[0]
    obstruction=u.SystemLibrary.sphere_trace_single(p,tour.point(location),tour.point((location[0],location[1],location[2]+.06)),24.,u.TraceTypeQuery.TRACE_TYPE_QUERY1,False,[],u.DrawDebugTrace.NONE,True)
    tour.log(('physics',a.year,k,bool(trace),bool(obstruction)))
    assert trace and not obstruction,k
    pos=u.GameplayStatics.project_world_to_screen(p,tour.point((x,y-d*.45,h*.82)))
    tour.log((k,pos,a.hit(pos.x,pos.y)))
    assert a.hit(pos.x,pos.y)==k,k
    if k=='Rose':rose=pos
   a.initial=a.crowd.people[0][0].get_actor_location()
   p.set_mouse_location(int(rose.x),int(rose.y))
   tour.log(('mouse',p.get_mouse_position(),[k.export_text() for k in a.back]))
   u.SystemLibrary.execute_console_command(p,'Input.+key LeftMouseButton',p)
   state=2;start=time.monotonic()
  elif state==2 and t>3.2:
   a=tour.active
   p=a.pc
   u.SystemLibrary.execute_console_command(p,'Input.-key LeftMouseButton',p)
   tour.log(('arrived',a.t,a.camera.get_actor_location(),a.pc.get_player_view_point()))
   tour.log(('movement',a.initial,a.crowd.people[0][0].get_actor_location(),[c.is_playing() if c else False for c in a.mix.layers]))
   if hasattr(a,'walk_starts'):
    assert all(pos!=parts[0].get_actor_location() for pos,parts in zip(a.walk_starts,a.crowd.people))
   assert a.initial!=a.crowd.people[0][0].get_actor_location()
   assert a.t==1 and a.target=='Rose'
   u.SystemLibrary.execute_console_command(p,'Input.+key RightMouseButton',p)
   state=3;start=time.monotonic()
  elif state==3 and t>2:
   a=tour.active
   tour.log(('returned',a.t,a.camera.get_actor_location()))
   u.SystemLibrary.execute_console_command(a.pc,'Input.-key RightMouseButton',a.pc)
   assert a.t==0 and not a.target
   level.editor_request_end_play();state=4;start=time.monotonic()
  elif state==4 and t>1:raise StopIteration
  return
 except StopIteration:pass
 except Exception:
  tour.log(traceback.format_exc())
  if level.is_in_play_in_editor():level.editor_request_end_play()
 u.unregister_slate_post_tick_callback(handle)
 u.EditorPythonScripting.set_keep_python_script_alive(False)
 u.SystemLibrary.quit_editor()
u.EditorPythonScripting.set_keep_python_script_alive(True)
handle=u.register_slate_post_tick_callback(test)

