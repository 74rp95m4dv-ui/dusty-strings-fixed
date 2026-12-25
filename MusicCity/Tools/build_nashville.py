"""UE5.9 editor. Rebuild only the unified map, leaving both sources untouched."""
import unreal as u
import random
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
V=u.Vector
def point(x,y,z):return V(x*270,-y*270,z*270)
def mesh_data(a):
 c=a.static_mesh_component
 return c.static_mesh,c.get_materials()
assert level.load_level('/Game/VisitLive2025')
landmarks={a.get_actor_label():mesh_data(a) for a in actors.get_all_level_actors() if str(a.get_folder_path())=='Landmarks'}
assert len(landmarks)==14
assert level.load_level('/Game/BroadwayWalkLevelsLive2025')
obs={a.get_actor_label():a for a in actors.get_all_level_actors()}
world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
def add(name,folder,p,data):
 a=actors.spawn_actor_from_class(u.StaticMeshActor,p,u.Rotator())
 a.set_actor_label(name);a.set_folder_path(folder)
 c=a.static_mesh_component;c.set_static_mesh(data[0])
 for i,m in enumerate(data[1]):c.set_material(i,m)
 c.set_mobility(u.ComponentMobility.STATIC)
 c.set_collision_profile_name('BlockAll')
 return a
for name,data in landmarks.items():add(name,'Landmarks',V(),data)
for a in obs.values():
 if not isinstance(a,u.StaticMeshActor) or a.get_actor_label().startswith('Walker_'):continue
 if str(a.get_folder_path()).split('/')[0] in ('After Hours','Lower Broadway','Nashville','Street detail'):
  a.modify();a.set_actor_enable_collision(True)
  c=a.static_mesh_component;c.modify();c.set_collision_profile_name('BlockAll')
# Continue the 12 by 11 grid north, east and west. Keep the rooftop sets south of the river clear.
cols=(-66,-54,-42,-30,-18,-6,6,18,42,54,66)
rows=(-45,-34,-23,-11,0,11,24,35,46)
blocks=[(x,y) for x in cols for y in rows if not(-24<x<24 and abs(y)<=11)]
pool={}
for label,a in obs.items():
 kind=label.split('_')[0]
 if kind in ('Gardens','Songwriters','Foundry','Midtown'):
  ox,oy=blocks[int(label[-2:])-1]
  pool.setdefault(kind,[]).append((ox,oy,mesh_data(a)))
rng=random.Random(1959)
for j,(x,y) in enumerate([(x,y) for x in (-78,78) for y in rows]+[(x,57) for x in (-78,*cols,78)]):
 kind='Gardens' if j in (2,7,12,20,25,29) else ('Foundry' if x>35 or y<-20 else 'Midtown' if j%3==0 else 'Songwriters')
 ox,oy,data=rng.choice(pool[kind])
 add('Extension %02d %s'%(j,kind),'Outer avenues/Blocks',point(x-ox,y-oy,0),data)
cube=u.load_asset('/Engine/BasicShapes/Cube')
paints={}
def slab(name,x,y,z,w,d,h,paint):
 if paint not in paints:paints[paint]=u.load_asset('/Game/Paint/Study_'+paint)
 assert paints[paint],paint
 a=add(name,'Outer avenues/Paving',point(x,y,z),(cube,[paints[paint]]))
 a.set_actor_scale3d(V(w*2.7,d*2.7,h*2.7))
for s in (-1,1):
 slab('Outer avenue',79*s,0,-.53,12.1,105,1,'Asphalt')
 slab('Outer line',84*s,0,.005,.047,104,.016,'Gold')
for x,w in [(-30,110),(61,48)]:
 slab('North bank',x,58,-.53,w,11.1,1,'Asphalt')
 slab('North line',x,62.45,.005,w,.045,.015,'Gold')
slab('Cumberland north',31,58,-.83,12,11.1,.92,'Jade')
for x in (25,37.5):slab('River walk',x,58,-.34,1.32,11.2,.84,'Stone')
slab('Greenway crossing',31,51.5,-.04,14,2.1,.29,'Slate')
for s in (-1,1):
 for z in (.32,.52):slab('Guard rail',31,51.5+s,z,12,.05,.045,'Honey' if z>.4 else 'Steel')
 for i in range(13):slab('Post',25+i,51.5+s,.316,.07,.07,.45,'Steel')
for i in range(14):slab('Bridge stripe',24.5+i,51.5,.115,.56,.05,.015,'Cream')
for label,eye,aim,fov in [('Nashville skyline',(65,-58,38),(0,0,3),73),('Broadway east',(-45,-5.5,.65),(-28,-5.5,2.45),82),('Greenway',(31,51.5,.74),(30,15,3),80),('Downtown walk',(-11,-5.5,.66),(3,-5.5,2),81)]:
 cam=actors.spawn_actor_from_class(u.CameraActor,point(*eye),u.MathLibrary.find_look_at_rotation(point(*eye),point(*aim)))
 cam.set_actor_label(label);cam.set_folder_path('City views')
 cam.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
 if label=='Nashville skyline':hero=cam
actors.set_selected_level_actors([])
k=level.get_active_viewport_config_key()
level.set_level_viewport_camera_info(hero.get_actor_location(),hero.get_actor_rotation(),k)
level.set_level_viewport_fov(73,k)
assert u.EditorLoadingAndSavingUtils.save_map(world,'/Game/NashvilleCity2025')
u.log('CITYMERGE SAVED')
