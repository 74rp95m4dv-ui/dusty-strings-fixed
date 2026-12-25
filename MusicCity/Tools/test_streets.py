"""Run via -ExecutePythonScript in a dedicated editor session."""
import stroll,tour,unreal as u,time,traceback
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)

def run():
 for year in [y for y in ('1990','2025') if '-Year=' not in u.SystemLibrary.get_command_line() or '-Year='+y in u.SystemLibrary.get_command_line()]:
  assert level.load_level('/Game/VisitLive'+year)
  walkers=stroll.routes(year=='2025')
  labels={a.get_actor_label():a for a in actors.get_all_level_actors()}
  if 'SaveSpawnPoints' in u.SystemLibrary.get_command_line():
   for i,w in enumerate(walkers):
    for j,(pos,rot) in enumerate(stroll.pose(i,w,0)):
     actor=labels['Walker_%02d_%d'%(i,j)]
     actor.modify()
     actor.set_actor_location_and_rotation(pos,rot,False,True)
   assert level.save_current_level()
  yield 1
  level.editor_request_begin_play()
  yield 3
  a=tour.active
  assert a and a.year==year and not tour.failed
  crowd=a.crowd
  assert len(crowd.people)==len(walkers)
  start=[w.distance for w in crowd.routes]
  yield 5
  assert not tour.failed
  assert all(w.distance>.1 for w in crowd.routes)
  assert sum(w.distance>d for w,d in zip(crowd.routes,start))>=len(walkers)*.8
  for i,w in enumerate(crowd.routes):
   expected=stroll.pose(i,w,crowd.time)[0][0]
   assert (crowd.people[i][0].get_actor_location()-expected).length()<1
  a.target='Verse'
  a.t=1
  a.doorway()
  yield .6
  assert not tour.failed and a.inside
  a.doorway()
  u.log('WALK CHECK PASS '+year+' '+str(len(walkers)))
  level.editor_request_end_play()
  yield 1
test=run()
until=time.monotonic()+1
def tick(dt):
 global until
 if time.monotonic()<until:return
 try:
  delay=next(test)
  until=time.monotonic()+delay
  return
 except StopIteration:pass
 except Exception:u.log_error(traceback.format_exc())
 if level.is_in_play_in_editor():level.editor_request_end_play()
 u.unregister_slate_post_tick_callback(handle)
 u.EditorPythonScripting.set_keep_python_script_alive(False)
 u.SystemLibrary.quit_editor()
u.EditorPythonScripting.set_keep_python_script_alive(True)
handle=u.register_slate_post_tick_callback(tick)
