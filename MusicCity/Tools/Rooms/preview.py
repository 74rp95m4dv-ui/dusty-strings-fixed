"""Photograph rooms in Blender without Unreal: blender -b --factory-startup --python preview.py -- room=home90 only=home90 to=folder [rooms=0,2] [size=720]
Writes one contact sheet per place: two views of each room and a plan with the ceilings cut away."""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
source=(here/'interiors.py').read_text(encoding='utf-8-sig').split('b.ops.export_scene.fbx')[0]
source=source.replace("    finish()\n    b.ops.object.select_all","    finish()\n    shoot(R);clean();continue\n    b.ops.object.select_all")
source=source.replace("\npalette={}\n","""
import numpy as np
to=Path(arg('to','.'));wide=int(arg('size','620'));only_rooms=[int(k) for k in arg('rooms').split(',') if k]
def clean():
    for o in list(b.data.objects):b.data.objects.remove(o)
    for c_ in list(b.data.collections):b.data.collections.remove(c_)
    collections.clear();layers.clear();begin('Ground')
def snap(name):
    s.render.filepath=str(to/name);s.render.image_settings.file_format='PNG';b.ops.render.render(write_still=True)
    im=b.data.images.load(str(to/name));w,h=im.size;a=np.empty(w*h*4,'f4');im.pixels.foreach_get(a);b.data.images.remove(im);(to/name).unlink();return a.reshape(h,w,4)
def shoot(R):
    s.render.film_transparent=False;s.cycles.samples=int(arg('samples','14'));s.cycles.max_bounces=4;bg.inputs[0].default_value=(1,.86,.72,1);bg.inputs[1].default_value=.05
    s.view_settings.look='AgX - Base Contrast';s.view_settings.exposure=float(arg('ev','0.4'))
    rooms_=plans_.get(R,([('Room',-3.3,-4.3,3.4,2.6,3.5)],[]))[0]
    pts=[]
    for l in lamps:
        d=b.data.lights.new('L','POINT');o=b.data.objects.new('L',d);s.collection.objects.link(o);o.location=l[1:4];d.energy=l[5]*7.5;d.color=rgb(l[4]);d.shadow_soft_size=.15;pts.append(o)
    cam=b.data.cameras.new('C');co=b.data.objects.new('C',cam);s.collection.objects.link(co);s.camera=co;cam.clip_start=.03
    b.context.view_layer.update();dg=b.context.evaluated_depsgraph_get()
    def cast(px,py,z,a):
        h=s.ray_cast(dg,Vector((px,py,z)),Vector((cos(a),sin(a),0)),distance=30);return (h[1]-Vector((px,py,z))).length if h[0] else 30
    from mathutils.bvhtree import BVHTree
    vv,ff=[],[]
    for o in list(s.objects):
        if o.type=='MESH':n_=len(vv);vv+=[tuple(v.co) for v in o.data.vertices];ff+=[tuple(n_+k for k in p.vertices) for p in o.data.polygons]
    tree=BVHTree.FromPolygons(vv,ff);known={}
    def open_(c):
        if c not in known:known[c]=not any(tree.find_nearest((c[0]*.12,c[1]*.12,z),.24)[0] is not None for z in (.4,.75,1.15,1.6))
        return known[c]
    todo=[(0,-30)];seen={(0,-30)}
    while todo:
        c=todo.pop()
        for e in ((c[0]+1,c[1]),(c[0]-1,c[1]),(c[0],c[1]+1),(c[0],c[1]-1)):
            if e not in seen and abs(e[0])<215 and abs(e[1])<215 and open_(e):seen.add(e);todo.append(e)
    for i,(n,x0,y0,x1,y1,t) in enumerate(rooms_):
        got=[c for c in seen if x0<c[0]*.12<x1 and y0<c[1]*.12<y1];x,y=stands[i][:2]
        ok=min((abs(c[0]*.12-x)+abs(c[1]*.12-y) for c in got),default=9)<.3
        print('SHOT WALK' if ok and len(got)*.0144>3 else 'SHOT BLOCKED',n,'%.1f of %.0f m2'%(len(got)*.0144,(x1-x0)*(y1-y0)),'' if ok else 'stand unreachable',flush=True)
    for d in plans_.get(R,([],[]))[1]:
        row=''
        for q in range(-7,8):
            c=(round((d['x']+(q*.12 if d['ax']=='y' else 0))/.12),round((d['y']+(q*.12 if d['ax']=='x' else 0))/.12));best='.'
            for k in range(-6,7):
                e=(c[0]+(k if d['ax']=='x' else 0),c[1]+(k if d['ax']=='y' else 0))
                if e in seen:best='o';break
                if open_(e):best='-'
            row+=best
        if row!='o'*15:
            print('SHOT DOOR at',d['x'],d['y'],row,flush=True)
            if '.' in row and 'o' in row:
                q=row.index('.')-7;p=(d['x']+(q*.12 if d['ax']=='y' else 0),d['y']+(q*.12 if d['ax']=='x' else 0))
                for z in (.4,.75,1.15,1.6):
                    for k in (-.18,0,.18):
                        h=tree.find_nearest((p[0]+(k if d['ax']=='x' else 0),p[1]+(k if d['ax']=='y' else 0),z),.24)
                        if h[0]:print('SHOT   hit',[round(v,2) for v in h[0]],'z',z)
    tiles=[]
    if 'plan' in cli:only_rooms[:]=[-1]
    for i,(n,x0,y0,x1,y1,t) in enumerate(rooms_):
        if only_rooms and i not in only_rooms:continue
        s.render.resolution_x=wide;s.render.resolution_y=int(wide*.62);cam.type='PERSP';cam.angle=1.5
        x,y,yaw,tilt=stands[i]
        cx,cy=(x0+x1)/2,(y0+y1)/2
        def clear_(px,py,z=1.62):return min(cast(px,py,z,q*pi/4) for q in range(8))
        spots=[(x0+.45+(x1-x0-.9)*p/8,y0+.45+(y1-y0-.9)*q/8) for p in range(9) for q in range(9)]
        far=max((p for p in spots if clear_(*p)>.4),key=lambda p:sqrt((p[0]-x)**2+(p[1]-y)**2)+.5*cast(p[0],p[1],1.62,atan2(cy-p[1],cx-p[0])),default=(cx,cy))
        for k,(px,py,a,t_) in enumerate(((x,y,-yaw*pi/180,tilt),(far[0],far[1],atan2(-(cx-far[0]),cy-far[1]),-9))):
            co.location=(px,py,1.62);co.rotation_euler=(pi/2+t_*pi/180,0,a);tiles.append(snap('%s_%d%d.png'%(R,i,k)))
    X0=min(r[1] for r in rooms_)-.4;X1=max(r[3] for r in rooms_)+.4;Y0=min(r[2] for r in rooms_)-.4;Y1=max(r[4] for r in rooms_)+.4
    cam.type='ORTHO';cam.ortho_scale=max(X1-X0,(Y1-Y0)/.62*1.0);co.location=((X0+X1)/2,(Y0+Y1)/2,50);co.rotation_euler=(0,0,0);cam.clip_start=47.95
    if not only_rooms or 'plan' in cli:tiles.append(snap(R+'_p.png'))
    if len(tiles)%2 and len(tiles)>1:tiles.append(np.zeros_like(tiles[0]))
    g=np.vstack([np.hstack(tiles[k:k+2]) for k in range((len(tiles)-1)//2*2,-1,-2)])
    out_=b.data.images.new('sheet',g.shape[1],g.shape[0]);out_.pixels.foreach_set(g.ravel());out_.filepath_raw=str(to/(R+arg('tag')+'.jpg'));out_.file_format='JPEG';out_.save();b.data.images.remove(out_)
    for o in pts+[co]:b.data.objects.remove(o)
    print('SHOT',R,len(tiles),flush=True)
palette={}
""",1)
if 'broadway' in sys.argv:   # only=428,422 photographs Broadway ground floors with their back rooms
    helpers=source[source.index('import numpy as np\nto='):source.index('\npalette={}\n')]
    strip=(here/'broadway_inside.py').read_text(encoding='utf-8-sig').split("    b.ops.object.select_all(action='DESELECT')")[0]
    strip=strip.replace("only=arg('only')","exec(helpers,kit)\nimport broadway_lights as mood\nonly=arg('only')",1)
    strip+='''    w,d=row[3:5];g=mood.ground[R];t=1 if R in ('421','419','420','408','409','401') else -1
    kit['lamps'].extend([0,x,y,z,c,p*g[6]*.6,9] for x,y,z,c,p in ((0,-d*.53,3.02,g[0],34),(0,d*.24,3.13,g[0],36),(t*w*.59,-.81,2.63,g[1],30),(-t*w*.59,-.72,2.69,g[2],33),(-1.84,d-2.85,3.24,g[3],47),(1.95,d-2.44,3.31,g[4],48),(0,-d+1.45,2.87,g[5],20)))
    kit['shoot']('bw'+R);kit['clean']();collections.clear();layers.clear();begin('Ground')
'''
    exec(compile(strip,'broadway_inside.py','exec'),dict(__file__=str(here/'broadway_inside.py'),__name__='preview',helpers=helpers))
else:exec(compile(source,str(here/'interiors.py'),'exec'),dict(__file__=str(here/'interiors.py'),__name__='preview'))
