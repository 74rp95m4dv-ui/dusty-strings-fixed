"""Photographs building exteriors in the editor. -Map=<level> -Out=<folder> under Views. Closes its own editor session.
Broadway maps: every storefront square-on plus both sides of the street. City maps: every clickable building."""
import re,time,traceback,math,unreal as u
from pathlib import Path
cmd=u.SystemLibrary.get_command_line()
def option(k,d):
    m=re.search('-'+k+r'=([^\s"]+)',cmd);return m.group(1) if m else d
world=option('Map','BroadwayWalkLevelsLive2025')
out=Path(__file__).resolve().parents[1]/'Views'/option('Out','fronts');out.mkdir(parents=True,exist_ok=True)
level=u.get_editor_subsystem(u.LevelEditorSubsystem);actors=u.get_editor_subsystem(u.EditorActorSubsystem)
def views():
    if world.startswith('Broadway'):
        import strip_plan as plan
        for (x,s),row in zip(plan.doors,plan.rows):
            yield 'front_'+row[0],(x,1485+s*330,600),(x,1485-s*700,660),84
        for n,x in enumerate((-12650,-10300,-8900)):
            for s,t in ((1,'north'),(-1,'south')):yield 'side_%s%d'%(t,n),(x,1485+s*230,330),(x+1500,1485-s*640,640),84
        yield 'street',(-12900,1485,330),(-7000,1485,560),80
        yield 'above',(-13300,1485,2100),(-9300,1485,300),70
    else:
        import tour,places   # the tour's own viewpoints, stepped back a little
        for k in places.sites:
            eye,aim,fov=places.view(k,'2025' if '2025' in world else '1990')
            x,y,w,d,h,*_=places.sites[k]
            aim=(x,y-d*.5,h*.45) if k!='Queen' else aim
            yield 'site_'+k,tour.point((eye[0],eye[1]-(.6 if k!='Queen' else 0),1.25)),tour.point(aim),100
def shots():
    assert level.load_level('/Game/'+world);yield 2
    cam=actors.spawn_actor_from_class(u.CameraActor,u.Vector(0,0,0));c=cam.get_component_by_class(u.CameraComponent)
    c.set_editor_property('constrain_aspect_ratio',False)
    for name,a,b,fov in views():
        a=a if isinstance(a,u.Vector) else u.Vector(*a);b=b if isinstance(b,u.Vector) else u.Vector(*b)
        cam.set_actor_location_and_rotation(a,u.MathLibrary.find_look_at_rotation(a,b),False,True);c.set_field_of_view(fov)
        level.pilot_level_actor(cam);yield .7
        p=out/(name+'.png')
        if p.exists():p.unlink()
        u.AutomationLibrary.take_high_res_screenshot(*((900,900) if name.startswith('front') else (1200,750)),str(p),cam)
        for _ in range(60):
            yield .1
            if p.exists():break
        yield .1
def tick(dt):
    global until
    if time.monotonic()<until:return
    try:until=time.monotonic()+next(run);return
    except StopIteration:u.log('PASS fronts survey')
    except Exception:u.log_error(traceback.format_exc())
    u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
until=time.monotonic()+1;run=shots()
u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(tick)
