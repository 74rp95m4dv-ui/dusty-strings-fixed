from pathlib import Path
import unreal as u,stroll,json,random
root=Path(__file__).resolve().parents[1]
exec((root/'Tools/import_neighbors.py').read_text(encoding='utf-8-sig'))
ml=u.MaterialEditingLibrary
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
exec('def cloth'+(root/'Tools/life.py').read_text(encoding='utf-8-sig').split('def cloth')[1].split('colors=')[0])
fabrics={}
def dress(ob,name,colors):
 sm=eal.load_asset('/Game/Fine/People/People_Thigh' if name=='Thigh' else '/Game/Fine/Neighbors/Neighbors_'+name)
 assert sm,name
 ob.modify()
 c=ob.static_mesh_component
 c.modify()
 c.set_static_mesh(sm)
 ob.set_actor_enable_collision(False)
 for n,slot in enumerate(sm.get_editor_property('static_materials')):
  key=str(slot.get_editor_property('material_slot_name'))
  rgb=colors[key]
  if rgb not in fabrics:fabrics[rgb]=cloth(rgb)
  c.set_material(n,fabrics[rgb])
base=dict(Ink='201c29',Ivory='fff1cc',Glass='244356',Leather='4a281f',Metal='edb25a',Chestnut='693627',Honey='d18a42',Silver='aea9a9',Rust='a83e22',Sea='267679',Berry='ad3151')
styles=json.loads((root/'SourceArt/Wardrobe.json').read_text())
for year in ['1990','2025']:
 modern=year=='2025'
 rng=random.Random(int(year))
 coats=('305e93 c34845 317c72 d99635 7d4971 483955 388fa0 e39987 315777 598848 c65732 d5b78b' if modern else '925238 3d6a88 b83428 e2ae59 54766b b54872 93482b 2d8894 606799 562b38 f2ca89 567aab').split()
 order=[9,4,1,14,21,16,13,17,6,20,3,7,15,22,12,8,11,19,0,2,5,10,23,18] if modern else [14,9,1,4,21,13,16,6,20,3,7,17,22,15,8,11,18,2,5,12,19,23,0,10]
 order.extend([4,6,9,14,13,12,21,11,7,18,19,3,1,22] if modern else [11,7,9,3,4,21,17,13])
 assert level.load_level('/Game/VisitLive'+year)
 obs={a.get_actor_label():a for a in actors.get_all_level_actors()}
 combos=set()
 for i,route in enumerate(stroll.routes(modern)):
  name,wear,hair,cap,face,gear=styles[order[i]]
  coat=coats[(i*5+i//12)%12]
  while (name,coat) in combos:coat=rng.choice(coats)
  combos.add((name,coat))
  def pick(options):return rng.choice(options.split())
  colors=dict(base,Coat=coat,Accent=pick('f8d797 f6ede1 99d5ca f0ac51') if coat[0] not in 'def' else pick('344a66 922b43 244649'),
   Skin=pick('f3bf97 b96c46 784331 502c25 d28d5d 965137 eda579'),
   Hair=pick('291d22 402725 18161e 6c3926 b65732 e2b569 a9a7a5'),
   Hat=pick('e6bc81 9e6236 493432') if cap=='Western' else pick('992d34 264266 ca863b 303039 477267'),
   Jeans=coat if wear=='Suit' else pick('314765 24496c 547592 3b3646 734f3a 313137'),Shoe=pick('552e23 30252a a65a32 27354a 933639'))
  arm=0 if wear in ('Record','Apron','Stripe') else 2 if wear in ('Hood','Varsity') else 1
  foot=0 if cap=='Western' or wear in ('Suit','Plaid') else rng.randrange(1,3)
  names=[name]+['Sleeve'+str(arm),'Thigh','Foot'+str(foot)]*2
  size,width,*_=stroll.proportions(i)
  for j,(xyz,angle) in enumerate(stroll.pose(i,route,0)):
   ob=obs['Walker_%02d_%d'%(i,j)]
   dress(ob,names[j],colors)
   ob.set_actor_scale3d(u.Vector(size,size*width if j==0 else size,size))
   ob.set_actor_location_and_rotation(xyz,angle,False,True)
 extra=obs.get('Patron details') or actors.spawn_actor_from_class(u.StaticMeshActor,u.Vector(0,0,0),u.Rotator(0,0,0))
 extra.set_actor_label('Patron details')
 extra.set_folder_path('Pedestrians')
 dress(extra,'Patrons'+year,base)
 actors.set_selected_level_actors([])
 assert len(combos)==len(order)
 eal.save_directory('/Game/Fashion')
 assert level.save_current_level()
 info(('Neighbors saved',year,len(combos)))
fn=root/'Tools/neighbors_views.py'
exec(compile(fn.read_text(encoding='utf-8-sig'),str(fn),'exec'),{'__file__':str(fn)})
