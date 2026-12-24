from pathlib import Path
template=Path(__file__).with_name('replace_palace.py').read_text(encoding='utf-8-sig')
exec(template.split("for year in")[0])
path='/Game/Signwork'
for year in ('1990','2025'):
 file='Signs'+year+'.fbx'
 exec("if True:\n"+template[template.index('    options='):template.index('    assert len(models)')])
 assert len(models)==3
 assert level.load_level('/Game/VisitLive'+year)
 obs={a.get_actor_label():a for a in actors.get_all_level_actors()}
 for sm in models:
  sm.modify()
  body=sm.get_editor_property('body_setup')
  body.modify()
  put(body,collision_trace_flag=u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
  assert eal.save_loaded_asset(sm,False)
  ob=obs['Fronts_'+sm.get_name().split('_')[-1]]
  c=ob.static_mesh_component
  ob.modify();c.modify()
  c.set_static_mesh(sm)
  for i,s in enumerate(sm.get_editor_property('static_materials')):
   key=str(s.get_editor_property('material_slot_name'))
   m=eal.load_asset('/Game/Finishes/'+key+year)
   assert m,key
   c.set_material(i,m)
  info((year,sm.get_name(),len(sm.get_editor_property('static_materials'))))
 assert level.save_current_level()
 info('Installed signage '+year)
fn=root/'Tools/sign_views.py'
exec(compile(fn.read_text(encoding='utf-8-sig'),str(fn),'exec'),{'__file__':str(fn)})
