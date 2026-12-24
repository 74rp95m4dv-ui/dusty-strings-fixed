from pathlib import Path
import unreal as u,stroll
root=Path(__file__).resolve().parents[1]
exec((root/'Tools/import_people.py').read_text(encoding='utf-8-sig'))
ml=u.MaterialEditingLibrary
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
for file in (root/'SourceArt/Ambience').glob('*.wav'):
 task=put(u.AssetImportTask(),automated=True,replace_existing=True,filename=str(file),destination_path='/Game/Ambience',save=True)
 assets.import_asset_tasks([task])
 sound=eal.load_asset('/Game/Ambience/'+file.stem)
 assert sound
 if not file.stem.startswith('Boot'):put(sound,looping=True)
 eal.save_loaded_asset(sound)
def cloth(rgb):
 name='Fabric_'+rgb
 mat=eal.load_asset('/Game/Fashion/'+name) if eal.does_asset_exist('/Game/Fashion/'+name) else assets.create_asset(name,'/Game/Fashion',u.MaterialInstanceConstant,u.MaterialInstanceConstantFactoryNew())
 ml.set_material_instance_parent(mat,eal.load_asset('/Game/Finishes/M_District'))
 ml.set_material_instance_vector_parameter_value(mat,'Pigment',u.LinearColor(*[(int(rgb[i:i+2],16)/255)**2.2 for i in (0,2,4)],1))
 ml.update_material_instance(mat)
 return mat
colors={'Jeans':'27354a 264b6b 684638 353242','Trim':'ffdd97 e2e8eb 874127','Hat':'ebbb77 945532 564032','Skin':'d28d5d 844532 f1b689 b56542 794333','Coat':'b33a36 268a89 df8b36 3361a4 f1c895 7e416a 41845d','Boot':'291d1d','Hair':'372323 6d4026 b37339','Belt':'30211c','Buckle':'c79f58'}
palette={k:[cloth(v) for v in c.split()] for k,c in colors.items()}
eal.save_directory('/Game/Fashion')
for year in ['1990','2025']:
 level.load_level('/Game/Visit'+year)
 world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
 for i,route in enumerate(stroll.routes(year=='2025')):
  names=[['Ranch','Fan','Local','Student'][i%4]]+['Arm','Thigh','Shin']*2
  size=[1,.94,1.04,.96,1.02][i%5]
  for j,(xyz,angle) in enumerate(stroll.pose(i,route,0)):
   ob=actors.spawn_actor_from_class(u.StaticMeshActor,xyz,angle)
   ob.set_actor_label('Walker_%02d_%d'%(i,j))
   ob.set_folder_path('Pedestrians/Walker %02d'%i)
   ob.set_actor_scale3d(u.Vector(size,size,size))
   sm=eal.load_asset('/Game/Fine/People/People_'+names[j])
   assert sm
   c=ob.static_mesh_component
   c.set_mobility(u.ComponentMobility.MOVABLE)
   c.set_static_mesh(sm)
   ob.set_actor_enable_collision(False)
   for n,slot in enumerate(sm.get_editor_property('static_materials')):
    options=palette[str(slot.get_editor_property('material_slot_name'))]
    c.set_material(n,options[i%len(options)])
 actors.set_selected_level_actors([])
 assert u.EditorLoadingAndSavingUtils.save_map(world,'/Game/VisitLive'+year)
 info(('LIVING',year,len(stroll.routes(year=='2025'))))

