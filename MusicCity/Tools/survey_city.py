"""Photographs building exteriors in the editor. -Map=<level> -Out=<folder> under Views. Closes its own editor session.
Broadway maps: every storefront square-on plus both sides of the street. City maps: every clickable building."""
import re,time,traceback,math,unreal as u
from pathlib import Path
cmd=u.SystemLibrary.get_command_line()
def option(k,d):
    m=re.search('-'+k+r'=([^\s"]+)',cmd);return m.group(1) if m else d
world='NashvilleCity2025'
out=Path(__file__).resolve().parents[1]/'Views'/'Unified';out.mkdir(parents=True,exist_ok=True)
level=u.get_editor_subsystem(u.LevelEditorSubsystem);actors=u.get_editor_subsystem(u.EditorActorSubsystem)
def views():
    from tour import point
    for name,a,b,fov in [
      ('Nashville',(-99,-111,96),(0,5,0),61),
      ('Broadway',(-44.8,-5.35,.68),(-31,-5,2.2),83),
      ('Downtown',(-11,-5.5,.68),(6,-5.5,2.2),80),
      ('Bridge',(24.6,5.5,.73),(36,5.5,1.6),84),
      ('North',(31,51.5,.74),(30,15,3),80),
      ('EastBank',(38.5,-4,.71),(42,5.5,6),89),
      ('River',(65,-58,38),(0,0,3),73)]:
        yield name,point(a),point(b),fov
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
        u.AutomationLibrary.take_high_res_screenshot(*((900,900) if name.startswith('front') else (1600,900)),str(p),cam,force_game_view=True)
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
