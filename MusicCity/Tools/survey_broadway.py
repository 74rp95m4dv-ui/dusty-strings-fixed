"""Photographs the Broadway strip in Play with its people. -Out=<folder> under Views, -Half=0 or 1 to share the work between two editors, -Only=410,401 for some addresses. Closes its own editor session."""
import re,time,traceback,math,broadway_walk as walk,strip_plan as plan,unreal as u
from pathlib import Path
m=re.search(r'-Out=(\w+)',u.SystemLibrary.get_command_line())
out=Path(__file__).resolve().parents[1]/'Views'/(m.group(1) if m else 'broadway');out.mkdir(parents=True,exist_ok=True)
half=re.search(r'-Half=(\d)',u.SystemLibrary.get_command_line())
only=re.search(r'-Only=([\w,]+)',u.SystemLibrary.get_command_line());only=only.group(1).split(',') if only else None
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
def shot(a,name):
    yield 1.1
    path=out/(name+'.png')
    if path.exists():path.unlink()
    u.AutomationLibrary.take_high_res_screenshot(1120,700,str(path),a.camera)
    for _ in range(200):
        yield .1
        if path.exists():break
    else:raise RuntimeError('no picture '+name)
    still=0;last=None   # it can be written twice; stay put until it stops changing
    while still<7:
        yield .1
        now=path.stat().st_mtime_ns if path.exists() else None;still=still+1 if now and now==last else 0;last=now
def shots():
    assert level.load_level('/Game/BroadwayWalkLevelsLive2025');yield 1
    level.editor_request_begin_play()
    for _ in range(120):
        yield .5
        if walk.active or walk.failed:break
    a=walk.active;assert a and not walk.failed
    yield 3
    if not only:
        yield from shot(a,'street0')
        a.pan=180;a.tilt=8;a.draw();yield from shot(a,'street1')
    for i,row in enumerate(plan.rows):
        if only and row[0] not in only:continue
        if half and i%2!=int(half.group(1)):continue
        a.street(i);a.door()
        fs=plan.floors(i)
        yield from shot(a,'%s_0'%row[0])
        a.view(4);a.draw();yield from shot(a,'%s_back'%row[0]);a.view(0)
        for k,(z,title,kind) in enumerate(fs[1:],1):
            d=row[4];a.eye=a.origin+u.Vector(0,(d-1.4)*100,z*100+157);a.pan=-90;a.tilt=-3
            yield from shot(a,'%s_%d'%(row[0],k))
        a.door()
    assert not walk.failed
    level.editor_request_end_play();yield 1
def tick(dt):
    global until
    if time.monotonic()<until:return
    try:until=time.monotonic()+next(run);return
    except StopIteration:u.log('PASS broadway survey')
    except Exception:u.log_error(traceback.format_exc())
    if level.is_in_play_in_editor():level.editor_request_end_play()
    u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
until=time.monotonic()+1;run=shots()
u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(tick)
