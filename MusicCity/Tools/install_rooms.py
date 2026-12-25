from pathlib import Path
import rooms_nav as nav
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent/"Rooms"))
import room_lights
root=Path(__file__).resolve().parents[1]
source=(root/'Tools/import_neighbors.py').read_text(encoding='utf-8-sig')
import unreal as u
halls='InstallHalls' in u.SystemLibrary.get_command_line()
if halls:
    exec(source.replace('Neighbors','Halls').replace('/Game/Fine/','/Game/Interiors/'))
elif 'ExistingRooms' in u.SystemLibrary.get_command_line():
    exec(source.split('for year in')[0])
    models=[eal.load_asset(path) for path in eal.list_assets('/Game/Interiors/Suites')]
else:
    venues=[]
    if 'AllRooms' in u.SystemLibrary.get_command_line():
        exec(source.replace('Neighbors','Halls').replace('/Game/Fine/','/Game/Interiors/'))
        venues=models
    exec(source.replace('Neighbors','Suites').replace('/Game/Fine/','/Game/Interiors/'))
    models=models+venues
assert len(models) in ((5,) if halls else (21,26))
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
ml=u.MaterialEditingLibrary
paints={}
def interior_master():
    # Painted, metal and lacquer finishes share this small parent material.
    path="/Game/Interiors/M_Interior"
    if eal.does_asset_exist(path):return eal.load_asset(path)
    m=assets.create_asset("M_Interior","/Game/Interiors",u.Material,u.MaterialFactoryNew())
    def vec(name,y,prop):
        n=ml.create_material_expression(m,u.MaterialExpressionVectorParameter,-400,y);put(n,parameter_name=name);assert ml.connect_material_property(n,"",prop)
    def num(name,y,prop,v):
        n=ml.create_material_expression(m,u.MaterialExpressionScalarParameter,-400,y);put(n,parameter_name=name,default_value=v);assert ml.connect_material_property(n,"",prop)
    vec("Pigment",0,u.MaterialProperty.MP_BASE_COLOR);vec("Light",250,u.MaterialProperty.MP_EMISSIVE_COLOR)
    num("Metal",500,u.MaterialProperty.MP_METALLIC,0.);num("Rough",650,u.MaterialProperty.MP_ROUGHNESS,.62)
    ml.recompile_material(m);eal.save_loaded_asset(m);return m
master=interior_master()
for sm in models:
    body=sm.get_editor_property('body_setup')
    sm.modify()
    body.modify()
    put(body,collision_trace_flag=u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    for i,slot in enumerate(sm.get_editor_property('static_materials')):
        name=str(slot.get_editor_property('material_slot_name'))
        if name not in paints:
            rgb=name.split('_')[1]
            val=[(int(rgb[j:j+2],16)/255)**2.2 for j in (0,2,4)]
            folder='/Game/Interiors/Paints'
            mat=eal.load_asset(folder+'/'+name) if eal.does_asset_exist(folder+'/'+name) else assets.create_asset(name,folder,u.MaterialInstanceConstant,u.MaterialInstanceConstantFactoryNew())
            ml.set_material_instance_parent(mat,master)
            ml.set_material_instance_vector_parameter_value(mat,'Pigment',u.LinearColor(*val,1))
            ml.set_material_instance_scalar_parameter_value(mat,"Metal",.8 if name.endswith("_metal") else 0.)
            ml.set_material_instance_scalar_parameter_value(mat,"Rough",.3 if name.endswith("_metal") else .2 if name.endswith("_gloss") else .62)
            brightness=2.4 if name.endswith('_lit') else .035
            ml.set_material_instance_vector_parameter_value(mat,'Light',u.LinearColor(*[x*brightness for x in val],1))
            ml.update_material_instance(mat)
            paints[name]=mat
    eal.save_loaded_asset(sm)
    info('Prepared '+sm.get_name())
eal.save_directory('/Game/Interiors')
if not halls and eal.does_directory_exist('/Game/Interiors/Halls'):
    models=[m for m in models if m.get_name().split('Suite_')[-1] not in nav.venue_plan.plans]
    models.extend(eal.load_asset(p) for p in eal.list_assets('/Game/Interiors/Halls'))
for map_ in ('VisitLive2025','VisitLive1990','LowerBroadway2025','BroadwayWalkLevelsLive2025','NashvilleCity2025'):
    year=map_[-4:]
    assert level.load_level('/Game/'+map_)
    if not any(str(ob.get_folder_path()).startswith('Interiors/') for ob in actors.get_all_level_actors()):
        info('No interiors in '+map_);continue
    for ob in actors.get_all_level_actors():
        folder=str(ob.get_folder_path())
        if folder.startswith('Interiors/') and (not halls or nav.rooms.get(folder.split('/')[1]) in nav.venue_plan.plans):actors.destroy_actor(ob)
    for site in nav.rooms:
        if halls and nav.rooms[site] not in nav.venue_plan.plans:continue
        center=u.Vector(*nav.center(site))
        def spawn(cls,offset,name):
            a=actors.spawn_actor_from_class(cls,center+u.Vector(*offset),u.Rotator())
            a.set_actor_label(site+' '+name)
            a.set_folder_path('Interiors/'+site)
            return a
        mesh=next(m for m in models if m.get_name().endswith('Suite_'+nav.model(site,year)))
        a=spawn(u.StaticMeshActor,(0,0,0),'Interior')
        a.static_mesh_component.set_static_mesh(mesh)
        for i,slot in enumerate(mesh.get_editor_property('static_materials')):
            a.static_mesh_component.set_material(i,paints.get(str(slot.get_editor_property('material_slot_name'))) or eal.load_asset('/Game/Interiors/Paints/'+str(slot.get_editor_property('material_slot_name'))))
        a.static_mesh_component.set_collision_profile_name('BlockAll')
        accent={'Blue':(.12,.48,1),'Rose':(1,.11,.24),'Palace':(1,.27,.13),'Stag':(1,.32,.08),'Radio':(.14,.65,1)}.get(site,(.5,.75,1))
        lighting=[('Key',(-87,76,288),(1,.72,.47),19),('Fill',(169,-105,242),accent,11),('Entry',(96,301,263),(1,.62,.38),8)]
        own=nav.suite(nav.model(site,year))
        small=[l[1:] for l in own['lights']] if own else room_lights.rooms.get(nav.model(site,year))
        if small:lighting=[("Key" if j==0 else "Light "+str(j),(x*100,-y*100,z*100),tuple((int(col[k:k+2],16)/255)**2.2 for k in (0,2,4)),power,reach*100) for j,(x,y,z,col,power,reach) in enumerate(small)]
        if nav.rooms[site] in nav.venue_plan.plans:
            lighting=[]
            for j,(x,y,z,col,power,radius) in enumerate(nav.venue_plan.lights(nav.rooms[site])+[tuple(l[1:]) for l in own['lights']]):
                tint=tuple((int(col[k:k+2],16)/255)**2.2 for k in (0,2,4))
                lighting.append(("Wash "+str(j),(x*100,-y*100,z*100),tint,power,radius*100))
        for name,xyz,tint,power,*falloff in lighting:
            c=spawn(u.PointLight,xyz,name).get_component_by_class(u.PointLightComponent)
            c.set_mobility(u.ComponentMobility.MOVABLE)
            # Rooms share walls, so their lamps need shadows. A hall's own lights already fill it evenly.
            c.set_cast_shadows(nav.rooms[site] not in nav.venue_plan.plans or name=='Wash 0' or int(name.split()[1])>=len(nav.venue_plan.lights(nav.rooms[site])))
            put(c,intensity_units=u.LightUnits.CANDELAS,source_radius=24.,attenuation_radius=falloff[0] if falloff else 670.)
            c.set_light_color(u.LinearColor(*tint,1))
            c.set_intensity(power)
    assert level.save_current_level()
    info('Saved interiors '+map_)
u.SystemLibrary.quit_editor()
