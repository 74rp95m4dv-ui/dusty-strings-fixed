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
master=create('M_District','/Game/Finishes',u.Material,u.MaterialFactoryNew)
ml.delete_all_material_expressions(master)
master.set_editor_property('two_sided',True)
exec((root/'Tools/surfaces.py').read_text(encoding='utf-8-sig'))
for i,(name,prop,default) in enumerate([('Pigment',mp.MP_BASE_COLOR,L(.5,.5,.5,1)),('Sheen',mp.MP_ROUGHNESS,.51),('Metal',mp.MP_METALLIC,0.),('Light',mp.MP_EMISSIVE_COLOR,L(0,0,0,1))]):
    vec=isinstance(default,L)
    node=ml.create_material_expression(master,u.MaterialExpressionVectorParameter if vec else u.MaterialExpressionScalarParameter,-1050,i*236)
    put(node,parameter_name=name,default_value=default)
    if vec:finish(int(i==3),node,prop)
    else:assert ml.connect_material_property(node,'',prop)
ml.recompile_material(master)
eal.save_loaded_asset(master)
def instance(key,rgb,rough,metal,emit,surface=0):
    mi=create(key,'/Game/Finishes',u.MaterialInstanceConstant,u.MaterialInstanceConstantFactoryNew)
    ml.set_material_instance_parent(mi,master)
    ml.set_material_instance_vector_parameter_value(mi,'Pigment',L(*rgb,1))
    ml.set_material_instance_vector_parameter_value(mi,'Light',L(*[c*emit for c in rgb],1))
    ml.set_material_instance_scalar_parameter_value(mi,'Sheen',rough)
    ml.set_material_instance_scalar_parameter_value(mi,'Metal',metal)
    ml.set_material_instance_scalar_parameter_value(mi,'Surface',float(surface))
    ml.set_material_instance_scalar_parameter_value(mi,'Evening',float(night))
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
    u.SystemLibrary.execute_console_command(world,"r.Shadow.Virtual.ResolutionLodBiasDirectional -0.5")
    data=json.loads((root/'SourceArt'/(year+'.json')).read_text())
    mats={}
    for k,(name,col,r,m,e) in data['materials'].items():
        if name=='River':r=.25
        if name=='Asphalt':r=.33 if night else .64
        typ=1 if name in 'bf5350 327b87 bb4c30 95332b 963f2a 8f3528 914d31 993924 763326 b65336 842d23 b76a41 50271e 225169 087978 246d9d 812222 e19c33'.split() else 0
        if name=='Asphalt':typ=2;r=.185 if night else .67
        if name in ('ae9981','bcae96'):typ=3
        if name=='River':typ=4;r=.21
        if name.startswith('Window') or name in ('Occupied','Fluorescent','Shade'):typ=5
        mats[k]=instance('P'+year+'_'+k,col,r,m,e*1.48,typ)
    meshes=eal.list_assets('/Game/Models/Y'+year)
    meshes=[p for p in meshes if not ('Lot01' in p or 'Lot15' in p)]+list(eal.list_assets('/Game/Fine/'+year))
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
    eal.save_directory('/Game/Finishes')
    eal.save_directory('/Game/Models/Y'+year)
    palette={'Jade':(.014,.149,.145),'Wine':(.384,.018,.041),'Iron':(.018,.026,.047),'Brass':(.77,.42,.12),'Copper':(.54,.17,.054),'Ivory':(.94,.78,.51),'Steel':(.22,.28,.34),'Holly':(.008,.115,.077),'Sage':(.14,.34,.094),'Rose':(1,.027,.085),'Ice':(.012,.75,1),'Gold':(1,.415,.055),'Pearl':(1,.72,.36)}
    extra={k:instance(k+year,c,.34,.54 if k in ['Iron','Brass','Steel','Copper'] else 0.,(4.8 if night else .18) if k in ['Rose','Gold','Ice','Pearl'] else 0.) for k,c in palette.items()}
    for p in list(eal.list_assets('/Game/Ornaments'))+list(eal.list_assets('/Game/Fine/Fronts')):
        sm=eal.load_asset(p)
        if not isinstance(sm,u.StaticMesh):continue
        if ('RoofGarden' in p or 'Porch' in p) and not night:continue
        if 'Tenement' in p and night:continue
        ob=spawn(u.StaticMeshActor,V(),sm.get_name(),'Street detail')
        ob.static_mesh_component.set_static_mesh(sm)
        for i,s in enumerate(sm.get_editor_property('static_materials')):
            ob.static_mesh_component.set_material(i,extra[str(s.get_editor_property('material_slot_name'))])
    if night:
        for j,(x,y) in enumerate([(-6,7.5),(4,7.91),(-18.7,-3.56),(-8,-14.36),(18,7.32),(-3.83,-13.48),(15,-3.18),(8.4,7.45)]):
            bulb(300+j,(x,y,1.52),(1,.57,.254),6)
        bulb(220,(-18.71,-13.77,2.156),(1,.51,.175),7)
        bulb(221,(-7.93,-2.98,2.92),(1,.49,.18),8)
        for j,(xyz,col,power) in enumerate([((8.75,-1.4,7.21),(1,.41,.16),13),((8.8,1.6,7.45),(.25,.37,1),15),((29.34,4.,1.62),(1,.15,.038),18),((4,-3.3,4.3),(1,.037,.16),8),((9.8,-2.95,4.9),(.02,.62,1),9),((29,-10,3.8),(1,.51,.24),13)]):bulb(200+j,xyz,col,power)
    sky=spawn(u.StaticMeshActor,V(),'Twilight' if night else 'Daybreak','Atmosphere')
    sky.static_mesh_component.set_static_mesh(eal.load_asset('/Engine/BasicShapes/Sphere'))
    sky.set_actor_scale3d(V(1944,1944,1944))
    sky.static_mesh_component.set_cast_shadow(False)
    sky.set_actor_enable_collision(False)
    sky.static_mesh_component.set_material(0,instance('Sky'+year,[0,0,0],1,0,0,6))
    floor=spawn(u.StaticMeshActor,point(0,0,-2.31),'Backdrop','Atmosphere')
    floor.static_mesh_component.set_static_mesh(eal.load_asset('/Engine/BasicShapes/Cube'))
    floor.static_mesh_component.set_cast_shadow(False)
    floor.set_actor_scale3d(V(2150,2150,1))
    floor.static_mesh_component.set_material(0,instance('Base'+year,[.015,.03,.062] if night else [.072,.045,.023],.91,0.,.09))
    eal.save_directory('/Game/Finishes')
    sun('Moon' if night else 'Afternoon',(-21,-24,34),(.32,.53,1.) if night else (1.,.79,.54),1.27 if night else 3.8,True)
    sun('East fill',(26,-11,13),(.38,.59,1.) if night else (.71,.85,1.),.55 if night else 1.43,False)
    sun('Front bounce',(26,-45,19),(.59,.64,1.) if night else (1.,.87,.75),.85 if night else 1.42,False)
    sun('Rim',(-6,21,14),(.25,.52,1.) if night else (1.,.86,.71),1.15 if night else 1.73,False)
    for i,(xyz,color,power) in enumerate(data['lights']):bulb(i,xyz,color,power)
    pp=spawn(u.PostProcessVolume,point(0,0,-5),'Exposure','Atmosphere')
    put(pp,unbound=True)
    settings=pp.get_editor_property('settings')
    for k,v in [('auto_exposure_method',u.AutoExposureMethod.AEM_MANUAL),('auto_exposure_apply_physical_camera_exposure',False),('auto_exposure_bias',0.),('bloom_intensity',.64 if night else .155),('vignette_intensity',.24),('motion_blur_amount',0.)]:
        put(settings,**{'override_'+k:True,k:v})
    put(pp,settings=settings)
    main=photo('01 Overview',(81,-123,111),(3,0,0.95),28.0)
    photo('02 Broadway',(15.7,-20,10.9),(6.65,.4,3.04),41)
    photo('03 Riverfront',(41,-28,18),(21,-4,2.15),54)
    photo('04 Music Row',(-1,-9,8.8),(-6.811,0.5,1.18),57)
    photo('05 Stage door',(10.8,-8.4,7.9),(17.9,-1.31,2.9),67)
    photo('06 Ridgeline',(24.3,2.1,8.6),(18,10.92,3.33),70)
    photo('07 First keys',(-12.6,-22.81,6.9),(-17.91,-10.47,2.19),51)
    photo('08 Neon mile',(10.86,-7.06,3.37),(6.28,-2.59,3.91),90)
    photo('09 Cumberland',(35.2,-10.4,8.2),(27.6,4.8,1.31),52)
    photo('10 River Queen',(37.5,-18.48,6.94),(29.458,-9.24,1.98),56)
    photo('11 Terrace',(13.3,-5.18,9.16),(8.82,.01,6.24),54)
    actors.set_selected_level_actors([])
    level.set_level_viewport_camera_info(main.get_actor_location(),main.get_actor_rotation(),level.get_active_viewport_config_key())
    info('Setting camera')
    level.set_level_viewport_fov(28.0,level.get_active_viewport_config_key())
    assert u.EditorLoadingAndSavingUtils.save_map(world,'/Game/Visit'+year)
    info('Saved '+year)
info('Built city')

