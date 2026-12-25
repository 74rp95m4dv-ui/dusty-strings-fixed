"""Run in Blender 5.3 from the repository root. Pack New Orleans (Crescent Bend) for the browser from quarter.py."""
import gzip,json,struct,sys
from pathlib import Path
import bpy,numpy as np
script=Path('MusicCity/Tools/NewOrleans/quarter.py').resolve()
source=script.read_text(encoding='utf-8-sig')
assert source.count('b.ops.export_scene.fbx')==1
source=source.split('b.ops.export_scene.fbx')[0]
source='\n'.join(line for line in source.splitlines() if 'palette.json' not in line)
env=dict(__file__=str(script));exec(compile(source,str(script),'exec'),env)
keys=list(env['colors']);groups=[];chunks=[]
bpy.context.view_layer.update()
for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    m=o.data;m.calc_loop_triangles()
    v=np.array([o.matrix_world@q.co for q in m.vertices],np.float32)
    f=np.array([t.vertices for t in m.loop_triangles],np.int32)
    k=np.array([keys.index(m.materials[t.material_index].name) for t in m.loop_triangles])
    vv=np.column_stack((np.rint(v[f.ravel()]*160),np.repeat(k,3)));assert np.abs(vv).max()<32767
    vv=vv.astype('<i2')
    _,idx,inv=np.unique(vv.view('V8').reshape(-1),return_index=True,return_inverse=True)
    order=np.argsort(idx);remap=np.empty(len(order),np.uint32);remap[order]=np.arange(len(order))
    groups.append([o.name,len(idx),int(f.size)])
    chunks+=[vv[idx[order]].tobytes(),remap[inv.ravel()].tobytes()]
header=json.dumps(dict(groups=groups,palette=[[k,env['colors'][k]] for k in keys])).encode();header+=b' '*(-len(header)%4)
Path('Nashville/art/bend.gz').write_bytes(gzip.compress(struct.pack('<I',len(header))+header+b''.join(chunks),compresslevel=6,mtime=0))
print('BEND',len(groups),sum(g[1] for g in groups),sum(g[2] for g in groups)//3,flush=True)
