import unreal as u, stroll, places
def log(msg):u.log("CHECK | "+str(msg))
level=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
eal=u.EditorAssetLibrary
fix='FixWorld' in u.SystemLibrary.get_command_line()
def point(x,y,z):return u.Vector(x*270,-y*270,z*270)
for year in ['1990','2025']:
 level.load_level('/Game/VisitLive'+year)
 world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
 routes=stroll.routes(year=='2025')
 updates=0
 solids=0
 for ob in actors.get_all_level_actors():
  if not isinstance(ob,u.StaticMeshActor):continue
  name=ob.get_actor_label()
  if name.startswith('Walker_'):
   if fix:
    _,i,j=name.split('_')
    xyz,rot=stroll.pose(int(i),routes[int(i)],0)[int(j)]
    ob.modify()
    ob.set_actor_location_and_rotation(xyz,rot,False,True)
    updates+=1
   continue
  c=ob.static_mesh_component
  sm=c.static_mesh
  if not sm or not sm.get_path_name().startswith('/Game/'):continue
  body=sm.get_editor_property('body_setup')
  flag=body.get_editor_property('collision_trace_flag')
  log((name,str(flag),str(c.get_collision_profile_name()),ob.get_actor_enable_collision()))
  if fix and flag!=u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE:
   sm.modify()
   body.modify()
   body.set_editor_property('collision_trace_flag',u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
   assert eal.save_loaded_asset(sm,False)
  solids+=1
 if fix:
  assert updates==len(routes)*7
  assert level.save_current_level()
 log(('counts',year,solids,updates))
 if not fix:continue  # Immediate editor traces can precede registration. Use verify.py in Play.
 for key,(x,y,w,d,h,*_) in places.sites.items():
  hit=u.SystemLibrary.line_trace_single(world,point(x,y,18),point(x,y,.3),u.TraceTypeQuery.TRACE_TYPE_QUERY1,False,[],u.DrawDebugTrace.NONE,True)
  log(('roof',year,key,bool(hit)))
  end,focus,_=places.view(key,year)
  hit=u.SystemLibrary.sphere_trace_single(world,point(*end),point(end[0],end[1],end[2]+.06),24.,u.TraceTypeQuery.TRACE_TYPE_QUERY1,False,[],u.DrawDebugTrace.NONE,True)
  if hit:log(('blocked camera',year,key))
log('complete')
