from pathlib import Path
import rooms_nav as nav
root=Path(__file__).resolve().parents[1]
source=(root/'Tools/import_neighbors.py').read_text(encoding='utf-8-sig')
import unreal as u
if 'ExistingRooms' in u.SystemLibrary.get_command_line():
    exec(source.split('for year in')[0])
    models=[eal.load_asset(path) for path in eal.list_assets('/Game/Interiors/Suites')]
else:
    exec(source.replace('Neighbors','Suites').replace('/Game/Fine/','/Game/Interiors/'))
assert len(models)==21
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
ml=u.MaterialEditingLibrary
paints={}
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
            ml.set_material_instance_parent(mat,eal.load_asset('/Game/Finishes/M_District'))
            ml.set_material_instance_vector_parameter_value(mat,'Pigment',u.LinearColor(*val,1))
            brightness=2.4 if name.endswith('_lit') else .035
            ml.set_material_instance_vector_parameter_value(mat,'Light',u.LinearColor(*[x*brightness for x in val],1))
            ml.update_material_instance(mat)
            paints[name]=mat
    eal.save_loaded_asset(sm)
    info('Prepared '+sm.get_name())
eal.save_directory('/Game/Interiors')
for year in ('2025','1990'):
    assert level.load_level('/Game/VisitLive'+year)
    for ob in actors.get_all_level_actors():
        if str(ob.get_folder_path()).startswith('Interiors/'):actors.destroy_actor(ob)
    for site in nav.rooms:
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
            a.static_mesh_component.set_material(i,paints[str(slot.get_editor_property('material_slot_name'))])
        a.static_mesh_component.set_collision_profile_name('BlockAll')
        accent={'Blue':(.12,.48,1),'Rose':(1,.11,.24),'Palace':(1,.27,.13),'Stag':(1,.32,.08),'Radio':(.14,.65,1)}.get(site,(.5,.75,1))
        for name,xyz,tint,power in [('Key',(-87,76,288),(1,.72,.47),19),('Fill',(169,-105,242),accent,11),('Entry',(96,301,263),(1,.62,.38),8)]:
            c=spawn(u.PointLight,xyz,name).get_component_by_class(u.PointLightComponent)
            c.set_mobility(u.ComponentMobility.MOVABLE)
            c.set_cast_shadows(name=='Key')
            put(c,intensity_units=u.LightUnits.CANDELAS,source_radius=24.,attenuation_radius=670.)
            c.set_light_color(u.LinearColor(*tint,1))
            c.set_intensity(power)
    assert level.save_current_level()
    info('Saved interiors '+year)
u.SystemLibrary.quit_editor()
