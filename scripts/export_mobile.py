"""Run through studio.py -- mobile. Coordinates stay in Blender's Z-up frame.
Each vertex is 16 bytes: xyz int16, normal int8 x3, linear rgb uint8 x3,
metallic, emissive, part ID, baked indirect occlusion. Positions in 0.1 mm.
"""
from mathutils.bvhtree import BVHTree
import struct,gzip
b.context.view_layer.update()
dg=b.context.evaluated_depsgraph_get()
verts=[];indices=[];lookup={};faces=[]
for ob in list(s.objects):
 if ob.type not in ('MESH','CURVE','FONT'):continue
 obj_eval=ob.evaluated_get(dg)
 me=obj_eval.to_mesh()
 if not me.materials:continue
 mat0=me.materials[0]
 inputs=mat0.node_tree.nodes.get('Principled BSDF').inputs
 color=tuple(round(255*k) for k in inputs['Base Color'].default_value[:3])
 joint=ob.get('joint',0)
 meta=(*color,round(255*inputs['Metallic'].default_value),round(inputs['Emission Strength'].default_value),joint)
 M=ob.matrix_world
 points=[M@v.co for v in me.vertices]
 me.calc_loop_triangles()
 for tri in me.loop_triangles:
  n=(M.to_3x3()@tri.normal).normalized()
  if ob.name.startswith('reel') and abs(n.y)>.95 and n.y>0:n=-n
  normal=tuple(round(c*127) for c in n)
  face=[]
  for i in tri.vertices:
   xyz=tuple(round(v*10000) for v in points[i])
   key=(*xyz,*normal,*meta)
   if key not in lookup:
    lookup[key]=len(verts);verts.append(key)
   face.append(lookup[key])
  indices.extend(face)
  if joint<30:faces.append(face)
 obj_eval.to_mesh_clear()
print('Vertices',len(verts),'triangles',len(indices)//3,flush=True)
positions=[Vector(v[:3])*.0001 for v in verts]
tree=BVHTree.FromPolygons(positions,faces,all_triangles=True)
rays=[Vector((cos(i*2.4)*(1-t*t)**.5,sin(i*2.4)*(1-t*t)**.5,t)) for i in range(24) for t in [(i+.5)/12-1]]
data=bytearray(struct.pack('<II',len(verts),len(indices)))
for pt,v in zip(positions,verts):
 n=Vector(v[3:6]).normalized()
 origin=pt+n*.0004
 ao=0
 for direction in rays:
  w=n.dot(direction)
  if w<=0:continue
  hit=tree.ray_cast(origin,direction,.14)[3]
  if hit!=None:ao+=w*(1-hit/.14)
 brightness=1-min(.79,ao*.147)
 data.extend(struct.pack('<3h3b7B',*v,round(brightness*255)))
data.extend(struct.pack('<%dI'%len(indices),*indices))
target=root/'public/studio/mobile.bin'
target.write_bytes(gzip.compress(data,compresslevel=7,mtime=0))
print('Mobile studio',target.stat().st_size,'bytes',flush=True)

