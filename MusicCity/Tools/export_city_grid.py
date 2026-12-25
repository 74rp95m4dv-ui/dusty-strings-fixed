"""Run with UE 5.9 -ExecutePythonScript in a dedicated process. Bake the shared walking surface."""
import unreal as u, nashville_city as city,time,traceback,gzip
from pathlib import Path
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
def bake():
 assert level.load_level('/Game/NashvilleCity2025')
 yield 1
 level.editor_request_begin_play()
 for _ in range(60):
  yield .4
  if city.active:break
 a=city.active
 assert a
 grid=bytearray()
 for j in range(817):
  y=j/7-53
  for i in range(1191):
   p=city.street_point(i/7-85,y)
   h=a.ground(p)
   if h is None:grid.append(255);continue
   p.z=h+166
   grid.append(round(h)+20 if a.clear(p,p) else 255)
  if j%30==0:
   u.log('GRID row '+str(j))
   yield .01
 out=Path(city.__file__).resolve().parents[3]/'Nashville/art/grid.gz'
 out.write_bytes(gzip.compress(grid,mtime=0))
 u.log('GRID saved '+str(len(grid)))
 level.editor_request_end_play();yield 1
def tick(dt):
 global until
 if time.monotonic()<until:return
 try:until=time.monotonic()+next(task);return
 except StopIteration:pass
 except Exception:u.log_error(traceback.format_exc())
 if level.is_in_play_in_editor():level.editor_request_end_play()
 u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
until=time.monotonic()+1;task=bake()
u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(tick)
