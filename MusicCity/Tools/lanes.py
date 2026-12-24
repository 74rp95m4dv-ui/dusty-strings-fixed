import bpy as b,bmesh
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'SourceArt'
for year in ['1990','2025']:
 b.ops.wm.read_factory_settings(use_empty=True)
 b.ops.import_scene.fbx(filepath=str(out/('City'+year+'.fbx')),use_anim=False)
 b.ops.object.select_all(action='DESELECT')
 for ob in b.context.scene.objects:
  if ob.name not in ('Lot01','Lot15'):continue
  bm=bmesh.new()
  bm.from_mesh(ob.data)
  remove=[]
  for v in bm.verts:
   x,y,z=(ob.matrix_world@v.co)/2.7
   if ob.name=='Lot01':
    if min(abs(y-i) for i in [-16.5,-5.5,5.5])<1.18 and abs(x)<22.5 and z>.033:remove.append(v)
   elif 16.20<x<20.34 and -14.63<y<-13.44 and z>.185:remove.append(v)
  print(ob.name,len(remove),len(bm.verts))
  bmesh.ops.delete(bm,geom=remove,context='VERTS')
  bm.to_mesh(ob.data);bm.free()
  ob.select_set(True)
 b.ops.export_scene.fbx(filepath=str(out/('Lanes'+year+'.fbx')),use_selection=True,object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
