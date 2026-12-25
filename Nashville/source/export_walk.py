"""Run in Blender 5.3 with -- room=home90. Reuse the Unreal room generator.
Add only=cafe,press to rebuild some rooms. Add halls for the five music venues.
The fourth colour byte is the finish: 0 matt, 1 lit, 2 metal, 3 gloss."""
from pathlib import Path
import gzip, struct, sys, json
from mathutils.bvhtree import BVHTree
import numpy as np
dest=Path(__file__).resolve().parents[1]/'walk'
dest.mkdir(exist_ok=True)
sys.path.insert(0,str(dest.parents[1]/'MusicCity/Content/Python'))
sys.path.insert(0,str(Path(__file__).resolve().parent))
import venue_plan as plan,suite_grid
def save_walkable(obj,name,places):
    if name in plan.plans and 'halls' not in sys.argv:return
    folder=dest.parent/'work/seats'
    folder.mkdir(parents=True,exist_ok=True)
    (folder/(name+'.json')).write_text(json.dumps(places),newline='\n')
    mesh=obj.data
    mesh.calc_loop_triangles()
    verts=[tuple(obj.matrix_world@v.co) for v in mesh.vertices]
    faces=[tuple(t.vertices) for t in mesh.loop_triangles]
    tree=BVHTree.FromPolygons(verts,faces,all_triangles=True)
    large=name in plan.plans
    grid=bytearray()
    rooms=suite_grid.load(name);order=None
    if rooms:head,cells,order=suite_grid.pack(rooms,verts,faces,tree,int(large),.1 if large else .05)
    if large:
        w,d,*_=plan.plans[name]
        width,depth=20*w+1,20*d+1
        for j in range(depth):
            for i in range(width):
                x,y=i/10-w,j/10-d
                z=plan.elevation(name,x,y)
                blocked=any(tree.find_nearest((x,y,z+t),.235)[0] is not None for t in (.48,.76,1.03,1.31,1.59,1.76))
                grid.append(255 if blocked else round(z*100))
        for x,y,_,_,height,label in plan.views(name):
            if label!='Balcony':
                assert grid[round((y+d)*10)*width+round((x+w)*10)]!=255,(name,label)
        meta=json.dumps(dict(w=w,d=d,views=plan.views(name),lights=plan.lights(name),plan=head)).encode()
        grid=struct.pack('<I',len(meta))+meta+grid+cells
    elif rooms:
        meta=json.dumps(dict(plan=head)).encode()
        grid=struct.pack('<I',len(meta))+meta+cells
    else:
        for j in range(141):
            for i in range(141):
                x,y=i*.05-3.5,j*.05-4.25
                blocked=any(tree.find_nearest((x,y,z),.23)[0] is not None for z in (.38,.65,.92,1.19,1.46,1.66))
                grid.append(int(blocked))
        assert not grid[13*141+70],name
    colors=[bytes.fromhex(m.name.split('_')[1])+bytes([dict(lit=1,metal=2,gloss=3).get(m.name.split('_')[-1],0)]) for m in mesh.materials]
    pos=np.rint(np.asarray(verts)*1000).astype('<i2')
    raw=bytearray(struct.pack('<II',len(verts),len(faces)))
    raw.extend(pos.tobytes())
    order=range(len(faces)) if order is None else order
    raw.extend(np.asarray(faces,dtype='<u4')[order].tobytes())
    paint=[t.material_index for t in mesh.loop_triangles]
    raw.extend(b''.join(colors[paint[i]] for i in order))
    raw.extend(grid)
    (dest/(name+'.gz')).write_bytes(gzip.compress(raw,compresslevel=6,mtime=0))
generator=dest.parents[1]/'MusicCity/Tools/Rooms/interiors.py'
source=generator.read_text(encoding='utf-8-sig').split('b.ops.export_scene.fbx')[0]
source=source.replace('freight ridge25','freight ridge25 home00 home10 lease ridge10')
source=source.replace('for R in plan.plans if halls else','for R in (arg("only").split(",") if arg("only") else plan.plans) if halls else')
# Remember where the generator puts chairs and stools so export_nightlife.py can seat guests on them.
log='''
places=[]
cushion=dict(club=.5,office=.55)
def sit(fn,back,top,turn=1):   # turn is where the angle comes after x and y
    def wrapped(x,y,*args,**k):
        m=basis@Matrix.Translation((x,y,0))@Matrix.Rotation(k.get('a',args[turn] if back and len(args)>turn else 0),4,'Z')
        p=m@Vector((0,0,top(args,k)));q=m.to_3x3()@Vector((0,-1 if back else 1,0))
        places.append([round(v,3) for v in (p.x,p.y,p.z)]+[round(atan2(q.y,q.x),3)])
        return fn(x,y,*args,**k)
    return wrapped
seat=sit(seat,True,lambda a,k:.75)
chair=sit(chair,True,lambda a,k:cushion.get(a[2] if len(a)>2 else k.get('kind','wood'),.47),0)
barstool=sit(barstool,False,lambda a,k:(a[2] if len(a)>2 else k.get('h',.72))+.045)
palette={}
'''
assert source.count('\npalette={}\n')==1
source=source.replace('\npalette={}\n',log).replace('    interior=R\n','    interior=R\n    places.clear()\n')
exec(source+'    save_walkable(obj,R,places)\n',dict(__file__=str(generator),save_walkable=save_walkable))
