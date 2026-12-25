"""Walks every interior in Play. -Year=2025|1990. Closes its own editor session.
Checks: floor underfoot, a clear way in, room to roam, both stage stairs, every V view, a walk from the street door into every room, and a clean exit."""
import re,time,traceback,math,tour,rooms_nav as nav,unreal as u
year=re.search(r'-Year=(\d+)',u.SystemLibrary.get_command_line()).group(1)
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
bad=[]
def floor(a):return u.SystemLibrary.line_trace_single(a.pc,a.eye,a.eye-u.Vector(0,0,200),u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True)
def need(ok,what):
    if not ok:bad.append(what);tour.log(('FAIL',year)+tuple(what))
def roam(a):
    """Flood the walkable floor with the real controller at 40 cm spacing; return cells reached."""
    seen={(0,0)};a.reached=set();todo=[((0,0),a.eye.copy())];pan=a.pan;a.pan=-90.
    while todo and len(seen)<9000:
        cell,pos=todo.pop(0)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            c=(cell[0]+dx,cell[1]+dy)
            if c in seen:continue
            a.eye=pos.copy()
            for _ in range(4):a.walk(dy,dx,.04)
            if (a.eye-pos).length()>(28 if a.hall else 20):seen.add(c);todo.append((c,a.eye.copy()));q=a.eye-a.origin;a.reached.add((round(q.x/100,1),round(-q.y/100,1)))
    a.pan=pan;return len(seen)
def checks():
    assert level.load_level('/Game/VisitLive'+year);yield 1
    level.editor_request_begin_play()
    for _ in range(120):   # Play can take many seconds to start
        yield .5
        if tour.active or tour.failed:break
    yield 2
    a=tour.active;assert a and not tour.failed and a.year==year
    for site in nav.rooms:
        a.target=site;a.t=1;a.direction=0;a.doorway();start=a.eye.copy()
        need(floor(a),(site,'no floor at entrance'))
        for _ in range(12):a.walk(1,0,.04)
        need(start.y-a.eye.y>60,(site,'entrance blocked',round(start.y-a.eye.y)))
        a.eye=start.copy();n=roam(a);area=n*(.384 if a.hall else .272)**2
        need(n>(150 if a.hall else 60),(site,'cramped',n));tour.log(('ROOM',year,site,'cells',n,'m2',round(area,1)))
        for name,x0,y0,x1,y1,_ in nav.suite(a.model)['rooms']:
            inside=sum(x0<x<x1 and y0<y<y1 for x,y in a.reached);need(inside>14,(site,'cannot reach',name,inside))
        for ix,v in enumerate(nav.areas(a.model)):
            a.visit(ix);need(floor(a),(site,'no floor',v[-1]));before=a.eye.copy();pan=a.pan
            far=0
            for turn in range(8):
                a.eye=before.copy();a.pan=pan+turn*45
                for _ in range(6):a.walk(1,0,.04)
                far=max(far,(a.eye-before).length())
            need(v[-1]=='Balcony' or far>20,(site,'stuck at',v[-1],round(far)))
        if a.hall:
            w,d,h,front,half,steps,sx,sp=nav.venue_plan.plans[a.hall]
            for s in (-1,1):   # climb each staircase and stand on the stage
                a.visit(0);a.pan=-90.;y=front-steps*.36-.6
                a.eye=a.origin+u.Vector(s*sx*100,-y*100,157)
                for _ in range(40):a.walk(1,0,.05)
                need((a.eye-a.origin).z>157+steps*16-2,(site,'stairs',s,round((a.eye-a.origin).z)))
        a.doorway();need(not a.inside,(site,'exit'));yield .05
    tour.log(('PASS' if not bad else 'FAILED')+' interiors %s: %d problems'%(year,len(bad)))
    level.editor_request_end_play();yield 1
def tick(dt):
    global until
    if time.monotonic()<until:return
    try:until=time.monotonic()+next(test);return
    except StopIteration:tour.log('DONE interior tests')
    except Exception:tour.log(traceback.format_exc())
    if level.is_in_play_in_editor():level.editor_request_end_play()
    u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
until=time.monotonic()+1;test=checks()
u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(tick)
