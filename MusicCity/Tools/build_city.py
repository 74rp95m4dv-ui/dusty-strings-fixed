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
master=create('M_Porcelain','/Game/Paint',u.Material,u.MaterialFactoryNew)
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
    mi=create(key,'/Game/Paint',u.MaterialInstanceConstant,u.MaterialInstanceConstantFactoryNew)
    ml.set_material_instance_parent(mi,master)
    ml.set_material_instance_vector_parameter_value(mi,'Pigment',L(*rgb,1))
    ml.set_material_instance_vector_parameter_value(mi,'Light',L(*[c*emit for c in rgb],1))
    ml.set_material_instance_scalar_parameter_value(mi,'Sheen',rough)
    ml.set_material_instance_scalar_parameter_value(mi,'Metal',metal)
    ml.update_material_instance(mi)
    return mi
def point(x,y,z):return V(x*270,-y*270,z*270)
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
for year in ['1990','2025']:
    night=year=='2025'
    world=u.EditorLoadingAndSavingUtils.new_blank_map(False)
    data=json.loads((root/'SourceArt'/(year+'.json')).read_text())
    mats={}
    for k,(name,col,r,m,e) in data['materials'].items():
        if name=='River':r=.25
        if name=='Asphalt':r=.33 if night else .64
        mats[k]=instance('P'+year+'_'+k,col,r,m,e*1.65)
    meshes=eal.list_assets('/Game/Models/Y'+year)
    info('Model count: '+str(len(meshes)))
    assert meshes
    for path in meshes:
        sm=eal.load_asset(path)
        if not isinstance(sm,u.StaticMesh):continue
        key=re.search(r'Lot\d+',sm.get_name()).group()
        slots=sm.get_editor_property('static_materials')

        ob=spawn(u.StaticMeshActor,V(),data['parcels'][key],'Nashville')
        ob.static_mesh_component.set_static_mesh(sm)
        for i,slot in enumerate(slots):
            k=str(slot.get_editor_property('material_slot_name'))
            ob.static_mesh_component.set_material(i,mats[k])
        info((key,str(ob.static_mesh_component.get_material(0))))
        ob.static_mesh_component.set_mobility(u.ComponentMobility.STATIC)
    eal.save_directory('/Game/Paint')
    eal.save_directory('/Game/Models/Y'+year)
    floor=spawn(u.StaticMeshActor,point(0,0,-2.31),'Backdrop','Atmosphere')
    floor.static_mesh_component.set_static_mesh(eal.load_asset('/Engine/BasicShapes/Cube'))
    floor.set_actor_scale3d(V(2150,2150,1))
    floor.static_mesh_component.set_material(0,instance('Base'+year,[.015,.03,.062] if night else [.072,.045,.023],.91,0.,.09))
    eal.save_directory('/Game/Paint')
    sun('Moon' if night else 'Afternoon',(-21,-24,34),(.32,.53,1.) if night else (1.,.79,.54),1.27 if night else 3.8,True)
    sun('East fill',(26,-11,13),(.38,.59,1.) if night else (.71,.85,1.),.55 if night else 1.43,False)
    sun('Front bounce',(26,-45,19),(.59,.64,1.) if night else (1.,.87,.75),.85 if night else 1.42,False)
    sun('Rim',(-6,21,14),(.25,.52,1.) if night else (1.,.86,.71),1.15 if night else 1.73,False)
    for i,(xyz,color,power) in enumerate(data['lights']):bulb(i,xyz,color,power)
    pp=spawn(u.PostProcessVolume,point(0,0,-5),'Exposure','Atmosphere')
    put(pp,unbound=True)
    settings=pp.get_editor_property('settings')
    for k,v in [('auto_exposure_method',u.AutoExposureMethod.AEM_MANUAL),('auto_exposure_apply_physical_camera_exposure',False),('auto_exposure_bias',0.),('bloom_intensity',.52 if night else .155),('vignette_intensity',.24),('motion_blur_amount',0.)]:
        put(settings,**{'override_'+k:True,k:v})
    put(pp,settings=settings)
    main=photo('01 Overview',(81,-123,111),(3,0,0.95),28.0)
    photo('02 Broadway',(15.7,-20,10.9),(6.65,.4,3.04),41)
    photo('03 Riverfront',(41,-28,18),(21,-4,2.15),54)
    photo('04 Music Row',(-1,-9,8.8),(-6.811,0.5,1.18),57)
    photo('05 Stage door',(10.8,-8.4,7.9),(17.9,-1.31,2.9),67)
    photo('06 Ridgeline',(24.3,2.1,8.6),(18,10.92,3.33),70)
    photo('07 First keys',(-12.6,-22.81,6.9),(-17.91,-10.47,2.19),51)
    actors.set_selected_level_actors([])
    level.set_level_viewport_camera_info(main.get_actor_location(),main.get_actor_rotation(),level.get_active_viewport_config_key())
    info('Setting camera')
    level.set_level_viewport_fov(28.0,level.get_active_viewport_config_key())
    assert u.EditorLoadingAndSavingUtils.save_map(world,'/Game/Nashville'+year)
    info('Saved '+year)
info('Built city')

