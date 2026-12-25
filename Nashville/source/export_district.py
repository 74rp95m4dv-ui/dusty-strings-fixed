"""Blender 5.3, run from repo root with -- <AfterHours SourceArt folder>. Put district before the folder to skip the rooms, or rooms to skip the district."""
import bpy as b,sys,numpy as np,struct,json,gzip,random
from pathlib import Path
art=Path('Nashville/art')
src=Path('MusicCity/SourceArt')
after=Path(sys.argv[-1])
sys.path.insert(0,str(src.resolve().parent/'Content/Python'))
sys.path.insert(0,str(Path(__file__).resolve().parent))
import strip_plan as plan,broadway_roofs,suite_grid
from mathutils.bvhtree import BVHTree
study=json.loads((after/'Study.json').read_text())
def load(path):
 b.ops.wm.open_mainfile(filepath=str(path.resolve()))
 return [o for o in b.context.scene.objects if o.type=='MESH']
def geometry(o):
 m=o.data;m.calc_loop_triangles()
 v=np.empty((len(m.vertices),3),np.float32)
 m.vertices.foreach_get('co',v.ravel())
 mat=np.array(o.matrix_world)
 v=v@mat[:3,:3].T+mat[:3,3]
 f=np.empty((len(m.loop_triangles),3),np.int32)
 m.loop_triangles.foreach_get('vertices',f.ravel())
 c=np.empty(len(f),np.int32)
 m.loop_triangles.foreach_get('material_index',c)
 return v,f,c
def paint(m):
 name=m.name
 if name.startswith('Paint_'):return name.split('_')[1],{'lit':3,'metal':5,'gloss':6}.get(name.split('_')[-1],0)
 return study['colors'].get(name,'846c54'),(3 if name in study['glow'] else 4 if name in ('Leaf','Green','Lawn') else 0)
def rooms():
 for path in sorted(src.glob('BroadwayRooms*.blend')):
  for o in load(path):
   code=o.name.split('_')[-1]
   i=next(i for i,r in enumerate(plan.rows) if r[0]==code)
   w,d=plan.rows[i][3:5]
   v,f,c=geometry(o)
   tree=BVHTree.FromPolygons(v.tolist(),f.tolist(),all_triangles=True)
   views=[];grid=bytearray()
   for j,(z,label,kind) in enumerate(plan.floors(i)):
    x,y,yaw,t=plan.views(i)[0] if not j else (0,-d+1.34,-90,1)
    views.append([x,y,yaw+90,t,z,'Main floor' if not j else label])
    for row in range(round(20*d)+1):
     for col in range(round(20*w)+1):
      a,bx=col/10-w,row/10-d
      blocked=any(tree.find_nearest((a,bx,z+h),.20)[0] is not None for h in (.49,.82,1.14,1.47,1.73))
      grid.append(int(blocked))
   head,cells,order=suite_grid.pack(suite_grid.load('bw'+code),v,f,tree,1,.1)
   meta=json.dumps(dict(plan=head,w=w,d=d,views=views,types=[r[2] for r in plan.floors(i)],lights=[],broadway=True)).encode()
   colors=np.array([[*bytes.fromhex(rgb),{3:1,5:2,6:3}.get(k,0)] for rgb,k in map(paint,o.data.materials)],dtype=np.uint8)
   out=struct.pack('<II',len(v),len(f))+np.rint(v*1000).astype('<i2').tobytes()+f[order].tobytes()+colors[c][order].tobytes()+struct.pack('<I',len(meta))+meta+grid+cells
   Path('Nashville/walk/bway'+code+'.gz').write_bytes(gzip.compress(out,compresslevel=5,mtime=0))
   print(code,len(f),flush=True)
def district():
 palette={};chunks=[];groups=[];sites={}
 def key(m):
  if m not in palette:palette[m]=len(palette)
  return palette[m]
 for path in [after/'AfterHours.blend',src/'NightStrip.blend',src/'BroadwayFronts.blend',src/'CityLandmarks.blend']:
  objects=load(path)
  tops={}
  if path.stem=='BroadwayFronts':
   for o in objects:
    v,f,c=geometry(o);tops[o.name.split('_')[1]]=broadway_roofs.height(v,f,c,[paint(m) for m in o.data.materials])
  for o in objects:
   name=o.name
   if name in ('Midtown_22','Midtown_23','Midtown_31','Midtown_32'):continue
   if path.stem=='NightStrip' and name not in ('NorthWalk','Sidewalks'):continue
   v,f,c=geometry(o);paints=[paint(m) for m in o.data.materials]
   if tops:
    code=name.split('_')[1];order=[a[0] for a in plan.rows];i=order.index(code)
    # Buildings stand west to east. The two sides of the street are rows 0 to 8 and 9 to 13.
    beside=[tops[order[j]] if 0<=j<14 and (j<9)==(i<9) else 0 for j in (i-1,i+1)]
    vv,ff,cc=broadway_roofs.dress(code,v,f,o.data.materials,c,paints,beside)
    extra=list(dict.fromkeys(cc))
    f=np.concatenate([f,ff+len(v)]);v=np.concatenate([v,vv])
    c=np.concatenate([c,np.array([len(paints)+extra.index(q) for q in cc],np.int32)]);paints+=extra
   v/=2.7
   if name.startswith('Front_'):
    name='bway'+name.split('_')[1]
    sites[name]=[v.min(0).tolist(),v.max(0).tolist()]
   pal=np.array([key(q) for q in paints])
   vv=np.column_stack((np.rint(v[f.ravel()]*350),np.repeat(pal[c],3))).astype('<i2')
   _,idx,inv=np.unique(vv.view('V8').reshape(-1),return_index=True,return_inverse=True)
   order=np.argsort(idx);remap=np.empty(len(order),np.uint32);remap[order]=np.arange(len(order))
   groups.append([name,len(idx),int(f.size)])
   chunks.extend([vv[idx[order]].tobytes(),remap[inv.ravel()].tobytes()])
 meta=dict(groups=groups,sites=sites,lights=[[x,y,z,8,1,.54,.22] for x,y,z in study['lights']],palette=[[i,k,*[round(65535*(t/255)**2.2) for t in bytes.fromhex(rgb)]] for (rgb,k),i in palette.items()])
 header=json.dumps(meta).encode();header+=b' '*(-len(header)%4)
 (art/'district.gz').write_bytes(gzip.compress(struct.pack('<I',len(header))+header+b''.join(chunks),compresslevel=6,mtime=0))
 Path('Nashville/source/broadway.json').write_text(json.dumps([dict(id='bway'+r[0],name=r[1],address=r[0],x=x/270,side=s,levels=[t for z,t,k in plan.floors(i)[1:]]) for i,(r,(x,s)) in enumerate(zip(plan.rows,plan.doors))],indent=2))
 print('District',len(groups),flush=True)
if 'rooms' not in sys.argv:district()
if 'district' not in sys.argv:rooms()
