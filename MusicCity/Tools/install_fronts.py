"""Imports SourceArt/BroadwayFronts.fbx and dresses the 14 Broadway buildings with it.
Run by itself it updates BroadwayWalkLevelsLive2025; populate.py also calls dress() on a full rebuild.
Use it on a copy of the project. Closes its own editor session."""
from pathlib import Path
import unreal as u,traceback
root=Path(__file__).resolve().parents[1]
def dress(actors):
    env={'__file__':__file__}
    src=(root/'Tools/import_neighbors.py').read_text(encoding='utf-8-sig')
    exec(src.replace("'/Game/Fine/'+year","'/Game/Night/Fronts'").replace('Neighbors.fbx','BroadwayFronts.fbx').replace('save=True)','save=False)').replace('eal.save_directory(path)','pass'),env)
    assert len(env['models'])==14
    prep=(root/'Tools/install_rooms.py').read_text(encoding='utf-8-sig')
    prep=prep.replace('/Game/Interiors/Paints','/Game/RisePaint').replace("save_directory('/Game/Interiors')","save_directory('/Game/RisePaint')")
    exec(prep[prep.index('ml=u.MaterialEditingLibrary'):prep.index("if not halls and eal")],env)
    obs={a.get_actor_label():a for a in actors.get_all_level_actors()}
    for sm in env['models']:
        a=obs['B'+sm.get_name().split('Front_')[-1]];a.modify()
        c=a.static_mesh_component;c.modify();c.set_static_mesh(sm)
        for j,slot in enumerate(sm.get_editor_property('static_materials')):
            c.set_material(j,env['paints'][str(slot.get_editor_property('material_slot_name'))])
def leave_later(ticks=90):
    """Quitting straight from the script crashed the editor while meshes were still settling."""
    left=[ticks]
    def leave(dt):
        left[0]-=1
        if left[0]<0:
            u.unregister_slate_post_tick_callback(handle);u.EditorPythonScripting.set_keep_python_script_alive(False);u.SystemLibrary.quit_editor()
    u.EditorPythonScripting.set_keep_python_script_alive(True);handle=u.register_slate_post_tick_callback(leave)
if __name__=='__main__':
    try:
        level=u.get_editor_subsystem(u.LevelEditorSubsystem)
        assert level.load_level('/Game/BroadwayWalkLevelsLive2025')
        dress(u.get_editor_subsystem(u.EditorActorSubsystem))
        assert level.save_current_level()
        u.log('PASS fronts installed')
    except Exception:u.log_error(traceback.format_exc())
    leave_later()
