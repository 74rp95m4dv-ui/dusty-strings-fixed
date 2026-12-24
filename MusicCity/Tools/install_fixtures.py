from pathlib import Path
template=Path(__file__).with_name('replace_palace.py').read_text(encoding='utf-8-sig')
exec(template.split("for year in")[0])
folder='/Game/Fixtures'
def key(sm):
 return re.search('Lot[0-9]{2}|Streetwork|Lettering',sm.get_name())[0]
for year in ['Signs','1990','2025']:
 path=folder
 file='StreetSigns.fbx' if year=='Signs' else 'Fixtures'+year+'.fbx'
 exec("if True:\n"+template[template.index('    options='):template.index('    assert len(models)')])
 for sm in models:
  sm.modify()
  body=sm.get_editor_property('body_setup')
  body.modify()
  put(body,collision_trace_flag=u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
  assert eal.save_loaded_asset(sm,False)
for year in ('1990','2025'):
 level.load_level('/Game/VisitLive'+year)
 replacements={key(s):s for p in eal.list_assets(folder) if ('StreetSigns' in p or year in p) and isinstance((s:=eal.load_asset(p)),u.StaticMesh)}
 assert len(replacements)==(7 if year=='2025' else 6),replacements
 for ob in actors.get_all_level_actors():
  if not isinstance(ob,u.StaticMeshActor):continue
  c=ob.static_mesh_component
  mesh=c.static_mesh
  if not mesh:continue
  match=re.search('Lot[0-9]{2}|Streetwork|Lettering',mesh.get_name())
  if not match or match[0] not in replacements:continue
  sm=replacements.pop(match[0])
  slots=[str(s.get_editor_property('material_slot_name')).removesuffix('_001') for s in sm.get_editor_property('static_materials')]
  mats={str(s.get_editor_property('material_slot_name')).removesuffix('_001'):c.get_material(i) for i,s in enumerate(mesh.get_editor_property('static_materials'))}
  assert set(slots)<=set(mats),(sm,slots,mats)
  ob.modify();c.modify()
  c.set_static_mesh(sm)
  for i,k in enumerate(slots):c.set_material(i,mats[k])
  assert c.static_mesh==sm
 assert not replacements,replacements
 assert level.save_current_level()
 info('Fixtures installed '+year)
fn=root/'Tools/corner_views.py'
exec(compile(fn.read_text(encoding='utf-8-sig'),str(fn),'exec'),{'__file__':str(fn)})
