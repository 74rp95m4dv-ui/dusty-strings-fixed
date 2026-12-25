"""Adds SourceArt/CityLandmarks.fbx to VisitLive2025 and VisitLive1990 and gives every night map round stars.
Safe to run again: it replaces its own actors. Use it on a copy of the project. Closes its own editor session."""
from pathlib import Path
import sys,unreal as u,traceback
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root/'Tools'))
import install_fronts
eal=u.EditorAssetLibrary;ml=u.MaterialEditingLibrary
level=u.get_editor_subsystem(u.LevelEditorSubsystem);actors=u.get_editor_subsystem(u.EditorActorSubsystem)
def night_sky():
    path='/Game/Finishes/M_NightSky'
    m=eal.load_asset(path) if eal.does_asset_exist(path) else u.AssetToolsHelpers.get_asset_tools().create_asset('M_NightSky','/Game/Finishes',u.Material,u.MaterialFactoryNew())
    ml.delete_all_material_expressions(m)
    m.set_editor_property('two_sided',True);m.set_editor_property('shading_model',u.MaterialShadingModel.MSM_UNLIT)
    pos=ml.create_material_expression(m,u.MaterialExpressionWorldPosition,-700,0)
    c=ml.create_material_expression(m,u.MaterialExpressionCustom,-300,0)
    i=u.CustomInput();i.set_editor_property('input_name','Pos')
    c.set_editor_property('inputs',[i]);c.set_editor_property('output_type',u.CustomMaterialOutputType.CMOT_FLOAT3);c.set_editor_property('description','Dusk to night with stars')
    c.set_editor_property('code','''
float3 p=Pos.xyz/270.;float t=saturate(p.z/360.);
float3 sky=lerp(float3(.143,.051,.109),float3(.008,.018,.092),smoothstep(-.038,.32,t));
float3 g=normalize(p)*78.;float3 id=floor(g);float3 f=frac(g)-.5;
float h=frac(sin(dot(id,float3(12.58,73.97,41.31)))*1151.7);float k=frac(h*917.3);
float r=lerp(.07,.17,k*k);
float s=step(.955,h)*smoothstep(r,r*.45,length(f));
return sky+lerp(float3(.55,.68,1.),float3(1.,.86,.66),frac(k*7.))*s*lerp(.45,1.5,k)*smoothstep(.05,.2,t);''')
    assert ml.connect_material_expressions(pos,'',c,'Pos') and ml.connect_material_property(c,'',u.MaterialProperty.MP_EMISSIVE_COLOR)
    ml.recompile_material(m);eal.save_loaded_asset(m);return m
def install():
    env={'__file__':__file__}
    src=(root/'Tools/import_neighbors.py').read_text(encoding='utf-8-sig')
    exec(src.replace("'/Game/Fine/'+year","'/Game/Fine/Landmarks'").replace('Neighbors.fbx','CityLandmarks.fbx').replace('save=True)','save=False)').replace('eal.save_directory(path)','pass'),env)
    assert len(env['models'])==15
    prep=(root/'Tools/install_rooms.py').read_text(encoding='utf-8-sig')
    exec(prep[prep.index('ml=u.MaterialEditingLibrary'):prep.index("if not halls and eal")],env)
    paints=env['paints'];sky=night_sky()
    for name in ('VisitLive2025','VisitLive1990','LowerBroadway2025','BroadwayWalkLevelsLive2025'):
        assert level.load_level('/Game/'+name)
        for a in actors.get_all_level_actors():
            if str(a.get_folder_path())=='Landmarks':actors.destroy_actor(a)
            elif a.get_actor_label()=='Twilight':a.modify();a.static_mesh_component.modify();a.static_mesh_component.set_material(0,sky)
        for sm in env['models'] if name.startswith('Visit') else []:
            key=sm.get_name().split('Landmark_')[-1]
            if key==('Pawn' if '2025' in name else 'Vinyl'):continue
            a=actors.spawn_actor_from_class(u.StaticMeshActor,u.Vector(),u.Rotator());a.set_actor_label('Landmark '+key);a.set_folder_path('Landmarks')
            c=a.static_mesh_component;c.set_static_mesh(sm);c.set_mobility(u.ComponentMobility.STATIC)
            for j,slot in enumerate(sm.get_editor_property('static_materials')):
                tag=str(slot.get_editor_property('material_slot_name'))
                if tag=='Paint_cc9763_lit' and '1990' in name:tag='Paint_31516a_gloss'   # daytime window glass
                c.set_material(j,paints[tag])
        assert level.save_current_level();u.log('PASS landmarks '+name)
if __name__=='__main__':
    try:install()
    except Exception:u.log_error(traceback.format_exc())
    install_fronts.leave_later()
