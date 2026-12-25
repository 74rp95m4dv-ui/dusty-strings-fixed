"""Every address, both flights in both directions, feet/head clearance and deck access."""
import broadway_walk as walk,strip_plan as plan,unreal as u,time,traceback,tour,math
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
def trace(a,z0,z1):
    return u.SystemLibrary.line_trace_single(a.pc,a.eye+u.Vector(0,0,z0),a.eye+u.Vector(0,0,z1),u.TraceTypeQuery.TRACE_TYPE_QUERY1,True,[],u.DrawDebugTrace.NONE,True)
def reach_back(a):
    """Walk the main floor from the entrance; count the places reached in the back room."""
    keep=(a.eye.copy(),a.pan);a.pan=-90;seen={(0,0)};todo=[((0,0),a.eye.copy())];found=0
    while todo:
        cell,pos=todo.pop(0)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            c=(cell[0]+dx,cell[1]+dy)
            if c in seen:continue
            a.eye=pos.copy()
            for _ in range(4):a.move(dy,dx,.04)
            q=a.eye-a.origin
            if (a.eye-pos).length()<28 or -q.y*.01<-plan.rows[a.index][4] and not plan.in_back(plan.rows[a.index][0],q.x*.01,-q.y*.01):continue
            seen.add(c);todo.append((c,a.eye.copy()));found+=abs(q.x)>plan.rows[a.index][3]*100+80
    a.eye,a.pan=keep
    return found
def checks(map_path='/Game/BroadwayWalkLevelsLive2025',walk=walk,city_checks=None):
    assert level.load_level(map_path);yield 1
    level.editor_request_begin_play()
    for _ in range(120):   # large map: Play can take many seconds to start
        yield .5
        if walk.active or walk.failed:break
    a=walk.active;assert a and a.multi and not walk.failed
    if city_checks:city_checks(a)
    assert a.crowd
    yield 2   # people are dressed two per frame
    crowd=a.crowd
    u.log('NIGHT STREET '+str(len(crowd.active)))
    assert len(crowd.active)>15
    for site in range(14):
        a.street(site)
        a.door()
        for k,(height,title,kind) in enumerate(plan.floors(site)):
            a.eye=a.origin+u.Vector(0,0,height*100+157)
            a.draw()
            crowd.update(site,k,.034,a.eye,load=52)
            expected=crowd.cast[site,k]
            roles={entry[1] for entry in expected}
            assert all(seed in crowd.active for seed,role,coords in expected)
            assert all(g.mesh[0].get_num_sections()==1 for g in crowd.active.values())
            tracked=[crowd.active[seed] for seed,role,coords in expected]
            starts=[g.parts[5].get_actor_location() for g in tracked]
            for frame in range(6):crowd.update(site,k,.04,a.eye,load=52)
            assert any((g.parts[5].get_actor_location()-p).length()>.1 for g,p in zip(tracked,starts)),(site,k,'no motion')
            u.log('NIGHT PLAY '+str(site)+' '+title+' '+str(len(crowd.active))+' '+str(sorted(roles)))
        a.door()
        yield .04
    a.street(1)
    yield 1.4
    before=time.monotonic();frames=crowd.frame
    yield 2
    u.log('NIGHT RATE '+str(round((crowd.frame-frames)/(time.monotonic()-before),2)))
    assert not walk.failed
    errors=[];count=0
    def press(k):
        a.step({k},.034);a.step(set(),.034)
    def travel(x,y):
        for t in range(360):
            px,py,z,k,fs=a.info()
            gap=math.hypot(x-px,y-py)
            if gap<.007:return
            a.pan=math.degrees(math.atan2(py-y,x-px))
            a.move(1,0,min(.045,gap/2.44))
            nx,ny,nz,_,_=a.info()
            assert math.hypot(nx-px,ny-py)>.0001,('blocked',x,y,px,py,z)
            assert abs(nz-z)<.095,('jump',z,nz)
            if t%4==0:
                assert trace(a,-115,-187),('no tread',nx,ny,nz)
                assert not trace(a,-114,19),('obstruction',nx,ny,nz)
        raise AssertionError(('timeout',x,y,a.info()))
    for i,row in enumerate(plan.rows):
        code=row[0];d=row[4];fs=plan.floors(i)
        try:
            a.street(i);pt=a.eye.copy();press('E')
            assert a.index==i and a.inside and a.pc.get_view_target()==a.camera
            assert trace(a,-112,-183)
            back=reach_back(a);assert back>12,('back room',back)
            u.log('LEVELTEST BACK ROOM '+code+' '+str(back))
            if len(fs)>1:
                if code in ('422','416B'):
                    travel(2.76,d-3.93);travel(0,d-3.93)
                travel(0,-d-1)
                for k,(z,title,kind) in enumerate(fs[1:],1):
                    travel(0,-d-plan.END-.89)
                    travel(plan.LANE,-d-plan.END-.89)
                    travel(plan.LANE,-d-1)
                    travel(0,-d-1)
                    travel(0,-d+2 if kind=='gallery' else 0)
                    assert abs(a.info()[2]-z)<.008,(code,z,a.info())
                    a.draw()
                    assert (a.eye-a.camera.get_actor_location()).length()<.2
                    travel(0,-d-1)
                    u.log('LEVELTEST UP '+code+' '+title)
                    count+=1
                for k in reversed(range(len(fs)-1)):
                    travel(plan.LANE,-d-1)
                    travel(plan.LANE,-d-plan.END-.89)
                    travel(0,-d-plan.END-.89)
                    travel(0,-d-1)
                    assert abs(a.info()[2]-fs[k][0])<.008
                    u.log('LEVELTEST DOWN '+code+' '+str(k+1))
                travel(0,-d+1)
            press('E')
            assert not a.inside and (a.eye-pt).length()<.2
            if len(fs)>1:
                press('E')
                for guide,order in [('R',range(1,len(fs))),('T',range(len(fs)-2,-1,-1))]:
                    for target in order:
                        for frame in range(1400):
                            a.step({guide},.035)
                            if not a.route:break
                        assert not a.route and not a.notice,(guide,target,a.notice,a.info())
                        assert abs(a.info()[2]-fs[target][0])<.01 and abs(a.info()[1]+d-1.34)<.02,(guide,target,a.info())
                        a.step(set(),.035)
                        u.log('LEVELTEST GUIDE '+code+' '+guide+' '+str(target))
                press('E')
            u.log('LEVELTEST PASS '+code)
        except Exception as err:
            errors.append(code);u.log('LEVELTEST FAIL '+code+' '+str(err));u.log(traceback.format_exc())
        yield .045
    u.log('LEVELTEST COMPLETE '+str(count)+' upper spaces. Failed '+str(errors))
    level.editor_request_end_play();yield 1
def tick(dt):
    global until
    if time.monotonic()<until:return
    try:until=time.monotonic()+next(test);return
    except StopIteration:tour.log('DONE interior tests')
    except Exception:tour.log(traceback.format_exc())
    if level.is_in_play_in_editor():level.editor_request_end_play()
    u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
def run(*args):
    global test,until,handle
    until=time.monotonic()+1;test=checks(*args)
    u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(tick)
if __name__=='__main__':run()







