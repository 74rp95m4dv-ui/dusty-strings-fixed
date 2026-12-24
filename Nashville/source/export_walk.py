"""Run in Blender 5.3 with -- room=home90. Reuse the Unreal room generator."""
from pathlib import Path
import gzip, struct
from mathutils.bvhtree import BVHTree
import numpy as np
dest=Path(__file__).resolve().parents[1]/'walk'
dest.mkdir(exist_ok=True)
def save_walkable(obj,name):
    mesh=obj.data
    mesh.calc_loop_triangles()
    verts=[tuple(obj.matrix_world@v.co) for v in mesh.vertices]
    faces=[tuple(t.vertices) for t in mesh.loop_triangles]
    tree=BVHTree.FromPolygons(verts,faces,all_triangles=True)
    # Occupancy at 5cm intervals in a 7 x 7m square. Ignore rugs and ceiling lights.
    grid=bytearray()
    for j in range(141):
        for i in range(141):
            x,y=i*.05-3.5,j*.05-4.25
            blocked=any(tree.find_nearest((x,y,z),.23)[0] is not None for z in (.38,.65,.92,1.19,1.46,1.66))
            grid.append(int(blocked))
    assert not grid[13*141+70],name
    colors=[bytes.fromhex(m.name.split('_')[1])+bytes([m.name.endswith('_lit')]) for m in mesh.materials]
    pos=np.rint(np.asarray(verts)*1000).astype('<i2')
    raw=bytearray(struct.pack('<II',len(verts),len(faces)))
    raw.extend(pos.tobytes())
    raw.extend(np.asarray(faces,dtype='<u4').tobytes())
    raw.extend(b''.join(colors[t.material_index] for t in mesh.loop_triangles))
    raw.extend(grid)
    (dest/(name+'.gz')).write_bytes(gzip.compress(raw,compresslevel=6,mtime=0))
generator=dest.parents[1]/'MusicCity/Tools/Rooms/interiors.py'
source=generator.read_text(encoding='utf-8-sig').split('b.ops.export_scene.fbx')[0]
source=source.replace('freight ridge25','freight ridge25 home00 home10 lease ridge10')
exec(source+'    save_walkable(obj,R)\n',dict(__file__=str(generator),save_walkable=save_walkable))
