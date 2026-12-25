import unreal as u, json, re, math
from pathlib import Path
root=Path(__file__).resolve().parents[1]
assets=u.AssetToolsHelpers.get_asset_tools()
eal=u.EditorAssetLibrary
ml=u.MaterialEditingLibrary
mp=u.MaterialProperty
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
V=u.Vector
L=u.LinearColor
def put(obj,**props):
    for k,v in props.items():obj.set_editor_property(k,v)
    return obj
def info(s):u.log('CITY | '+str(s))
def create(name,path,cls,factory):
    full=path+'/'+name
    return eal.load_asset(full) if eal.does_asset_exist(full) else assets.create_asset(name,path,cls,factory())
master=create('M_Porcelain','/Game/Crescent',u.Material,u.MaterialFactoryNew)
ml.delete_all_material_expressions(master)
master.set_editor_property('two_sided',True)
for i,(name,prop,default) in enumerate([('Pigment',mp.MP_BASE_COLOR,L(.5,.5,.5,1)),('Sheen',mp.MP_ROUGHNESS,.51),('Metal',mp.MP_METALLIC,0.),('Light',mp.MP_EMISSIVE_COLOR,L(0,0,0,1))]):
    vec=isinstance(default,L)
    node=ml.create_material_expression(master,u.MaterialExpressionVectorParameter if vec else u.MaterialExpressionScalarParameter,-410,i*236)
    put(node,parameter_name=name,default_value=default)
    assert ml.connect_material_property(node,'',prop)
ml.recompile_material(master)
eal.save_loaded_asset(master)
def instance(key,rgb,rough,metal,emit):
    mi=create(key,'/Game/Crescent',u.MaterialInstanceConstant,u.MaterialInstanceConstantFactoryNew)
    ml.set_material_instance_parent(mi,master)
    ml.set_material_instance_vector_parameter_value(mi,'Pigment',L(*rgb,1))
    ml.set_material_instance_vector_parameter_value(mi,'Light',L(*[c*emit for c in rgb],1))
    ml.set_material_instance_scalar_parameter_value(mi,'Sheen',rough)
    ml.set_material_instance_scalar_parameter_value(mi,'Metal',metal)
    ml.update_material_instance(mi)
    return mi
def point(x,y,z):return V(x*100,y*100,z*100)
def spawn(cls,p,label,folder,rot=None):
    ob=actors.spawn_actor_from_class(cls,p,rot or u.Rotator())
    ob.set_actor_label(label)
    ob.set_folder_path(folder)
    return ob
def look(eye,at):
    return u.MathLibrary.find_look_at_rotation(eye,at)
def sun(name,xyz,color,power,shadow):
    p=point(*xyz)
    ob=spawn(u.DirectionalLight,p,name,'Atmosphere',look(p,V()))
    c=ob.get_component_by_class(u.DirectionalLightComponent)
    c.set_mobility(u.ComponentMobility.MOVABLE)
    c.set_intensity(power)
    c.set_light_color(L(*color,1))
    c.set_cast_shadows(shadow)
    put(c,light_source_angle=3.3)
def bulb(n,xyz,color,power):
    ob=spawn(u.PointLight,point(*xyz),'Lamp %03d'%n,'Practicals')
    c=ob.get_component_by_class(u.PointLightComponent)
    c.set_mobility(u.ComponentMobility.MOVABLE)
    c.set_cast_shadows(False)
    put(c,intensity_units=u.LightUnits.CANDELAS,source_radius=29.,attenuation_radius=1050.)
    c.set_light_color(L(*color,1))
    c.set_intensity(power*2.45)
def photo(label,eye,aim,fov):
    loc=point(*eye);target=point(*aim)
    camera=spawn(u.CameraActor,loc,label,'Views',look(loc,target))
    cam=camera.get_component_by_class(u.CameraComponent)
    put(cam,field_of_view=fov,constrain_aspect_ratio=False)
    return camera
for year in ['Neighbors']:
    path='/Game/Crescent/'+year
    file='Bend.fbx'
    options=put(u.FbxImportUI(),import_mesh=True,import_as_skeletal=False,import_animations=False,import_materials=False,import_textures=False,automated_import_should_detect_type=False,mesh_type_to_import=u.FBXImportType.FBXIT_STATIC_MESH)
    obj=options.get_editor_property('static_mesh_import_data')
    put(obj,combine_meshes=False,generate_lightmap_u_vs=False,auto_generate_collision=False,build_nanite=False,convert_scene=True,convert_scene_unit=True,transform_vertex_to_absolute=True,normal_import_method=u.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS)
    task=put(u.AssetImportTask(),automated=True,replace_existing=True,filename=str(root/'NewOrleans'/file),destination_path=path,options=options,save=True)
    assets.import_asset_tasks([task])
    models=[o for o in task.get_objects() if isinstance(o,u.StaticMesh)]
    info((year,len(models)))
    for sm in models:
        slots=[str(s.get_editor_property('material_slot_name')) for s in sm.get_editor_property('static_materials')]
        info((sm.get_name(),str(sm.get_bounds().origin),str(sm.get_bounds().box_extent),len(slots),slots[:4]))
    if not models:raise RuntimeError('Model import empty')
    eal.save_directory(path)
info('Import complete')

exec((root/'NewOrleans/finish.py').read_text())
