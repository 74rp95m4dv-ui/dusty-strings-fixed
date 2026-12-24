import unreal as u, json, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
assets=u.AssetToolsHelpers.get_asset_tools()
eal=u.EditorAssetLibrary
def put(ob,**props):
    for k,v in props.items():ob.set_editor_property(k,v)
    return ob
def info(s):u.log('CITY | '+str(s))
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
for year in ['2025','1990']:
    path='/Game/Entrances'
    file='Palace'+year+'.fbx'
    options=put(u.FbxImportUI(),import_mesh=True,import_as_skeletal=False,import_animations=False,import_materials=False,import_textures=False,automated_import_should_detect_type=False,mesh_type_to_import=u.FBXImportType.FBXIT_STATIC_MESH)
    obj=options.get_editor_property('static_mesh_import_data')
    put(obj,combine_meshes=False,generate_lightmap_u_vs=False,auto_generate_collision=False,build_nanite=False,convert_scene=True,convert_scene_unit=True,transform_vertex_to_absolute=True,normal_import_method=u.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS)
    task=put(u.AssetImportTask(),automated=True,replace_existing=True,filename=str(root/'SourceArt'/file),destination_path=path,options=options,save=True)
    assets.import_asset_tasks([task])
    models=[o for o in task.get_objects() if isinstance(o,u.StaticMesh)]
    info((year,len(models)))
    for sm in models:
        slots=[str(s.get_editor_property('material_slot_name')) for s in sm.get_editor_property('static_materials')]
        info((sm.get_name(),str(sm.get_bounds().origin),str(sm.get_bounds().box_extent),len(slots),slots[:4]))
    if not models:raise RuntimeError('Model import empty')
    assert len(models)==1
    sm=models[0]
    sm.modify()
    body=sm.get_editor_property('body_setup')
    body.modify()
    put(body,collision_trace_flag=u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    assert eal.save_loaded_asset(sm,False)
    level.load_level('/Game/VisitLive'+year)
    ob=next(o for o in actors.get_all_level_actors() if isinstance(o,u.StaticMeshActor) and 'The Palace' in o.get_actor_label())
    c=ob.static_mesh_component
    mats={str(s.get_editor_property('material_slot_name')):c.get_material(i) for i,s in enumerate(c.static_mesh.get_editor_property('static_materials'))}
    assert set(slots)==set(mats)
    ob.modify();c.modify()
    c.set_static_mesh(sm)
    for i,k in enumerate(slots):c.set_material(i,mats[k])
    assert c.static_mesh==sm
    assert level.save_current_level()
    info('Palace saved '+year)

info('Import complete')
fn=root/'Tools/inspect_views.py'
exec(compile(fn.read_text(encoding='utf-8-sig'),str(fn),'exec'),{'__file__':str(fn)})
