"""Trim only the five marquee supports covering the entrance."""
import bpy as b,bmesh
from pathlib import Path
src=Path(__file__).resolve().parents[1]/'SourceArt'
for year in ('1990','2025'):
 b.ops.wm.read_factory_settings(use_empty=True)
 b.ops.import_scene.fbx(filepath=str(src/('City'+year+'.fbx')),use_anim=False)
 b.ops.object.select_all(action='DESELECT')
 ob=b.data.objects['Lot11']
 bm=bmesh.new()
 bm.from_mesh(ob.data)
 for edge in bm.edges:edge.tag=False
 count=0
 for v in bm.verts:
  if v.tag:continue
  v.tag=True
  island=[v]
  for p in island:
   for e in p.link_edges:
    q=e.other_vert(p)
    if not q.tag:q.tag=True;island.append(q)
  points=[ob.matrix_world@p.co/2.7 for p in island]
  x,y,z=[(min(a)+max(a))/2 for a in zip(*points)]
  low=min(p.z for p in points)
  high=max(p.z for p in points)
  panel=abs(x-19.192)<.005 and abs(y+2.436)<.005 and abs(z-3.634)<.005
  column=abs(y+2.483)<.005 and abs(z-3.02)<.005 and 1.38<abs(x-19.192)<1.9
  if (panel or column) and low<1 and high>5:
   print('Header',year,x,y,low,high)
   count+=1
   for p,pt in zip(island,points):
    if pt.z<low+.16:
     pt.z+=1.713-low
     p.co=ob.matrix_world.inverted()@(pt*2.7)
 assert count==5,count
 bm.to_mesh(ob.data);bm.free()
 ob.select_set(True)
 b.ops.export_scene.fbx(filepath=str(src/('Palace'+year+'.fbx')),use_selection=True,object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
