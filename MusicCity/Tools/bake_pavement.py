"""Sample standing clearance on raised pavements and painted crosswalks in PIE."""
from pathlib import Path
import unreal as u, time,traceback,json,places
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
def sample(pc,year):
 cells={}
 for x in (-18,-6,6,18):
  for y in (-11,0,11):
   for i in range(-36,37):
    for j in range(-32,33):
     if abs(i)>=29 or abs(j)>=25:
      cells[x*8+i,y*8+j]=16 if abs(i)>=32 or abs(j)>=29 else 18
   for side in (-1,1):
    if x<18:
     for i in range(37,60):
      for j in range(28,35):cells[x*8+i,y*8+j*side]=2
    if y<11:
     for j in range(33,56):
      for i in range(32,39):cells[x*8+i*side,y*8+j]=2
 # Keep a curb apron around corner poles for access to the stripes.
 for i,j in list(cells):
  if cells[i,j]==2:
   for di,dj in ((-1,0),(1,0),(0,-1),(0,1)):
    cells.setdefault((i+di,j+dj),2)
 clear=[]
 cameras=[places.view(k,year)[0] for k in places.sites]
 for (i,j),h in cells.items():
  x,y=i/8,j/8
  if any((x-a)**2+(y-b)**2<.34**2 for a,b,_ in cameras):continue
  # Raise the probe over the curb at the step onto a crossing.
  step=h==2 and (min(abs(x-k) for k in (-18,-6,6,18))<4.84 and min(abs(y-k) for k in (-11,0,11))<4.35)
  p=u.Vector(x*270,-y*270,270*((.16 if step else h/100)+.445))
  if not u.SystemLibrary.capsule_trace_single(pc,p,p+u.Vector(0,0,1),49.,108.,u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True):
   clear.append((i,j,h))
 u.log('WALK CHECK '+str((year,len(cells),len(clear))))
 assert len(cells)*.35<len(clear)<len(cells)*.99
 (Path(places.__file__).resolve().parent/('pavement'+year+'.json')).write_text(json.dumps(clear,separators=(',',':'))+'\n')
def run():
 for year in ('1990','2025'):
  assert level.load_level('/Game/VisitLive'+year)
  yield 1
  level.editor_request_begin_play()
  yield 3
  world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
  sample(u.GameplayStatics.get_player_controller(world,0),year)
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
