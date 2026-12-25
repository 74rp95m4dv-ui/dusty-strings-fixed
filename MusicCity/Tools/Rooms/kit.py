"""Small-scale architecture toolkit. Scene units are about 9 feet in the city.
Static geometry is batched by parcel to keep the Blender file easy to navigate."""
import bpy as b, bmesh, math, random, sys, json
from math import pi, tau, sin,cos, atan2, sqrt
from mathutils import Vector, Quaternion, Matrix
from pathlib import Path
from contextlib import contextmanager
from functools import lru_cache
from bpy_extras.object_utils import world_to_camera_view
from collections import defaultdict
src=Path(__file__).resolve().parent
root=src.parent
art=root/'art'
work=root/'work'
studies=root/'studies'
cli=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def arg(k,default=''):
    return next((x[len(k)+1:] for x in cli if x.startswith(k+'=')),default)
year=int(arg('year','1990'))
hour=arg('hour','sun')
night=hour=='night'
dusk=hour=='dusk'
winter='winter' in cli
rain='rain' in cli
autumn='fall' in cli
spring='spring' in cli
interior=arg('room')
rnd=random.Random(1990)
pick=rnd.choice
U=rnd.uniform
if not globals().get('keep_scene'):b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
prefs=b.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for d in prefs.devices:
        d.use=d.type=='OPTIX'
        if d.use:s.cycles.device='GPU'
except Exception as e:print(e)
s.cycles.max_bounces=5
s.cycles.diffuse_bounces=3
s.cycles.transparent_max_bounces=5
s.cycles.samples=int(arg('samples',12))
s.cycles.use_denoising=True
s.cycles.sample_clamp_indirect=5
s.cycles.adaptive_threshold=float(arg('noise',.026))
s.render.film_transparent=True
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.compression=15
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new("Tennessee sky")
s.world.use_nodes=True
bg=s.world.node_tree.nodes['Background']
b.context.preferences.filepaths.save_version=0
def rgb(c):
    return tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def material(name,col,metal=0,rough=.64,e=0,grain=0):
    m=b.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*rgb(col),1)
    t=m.node_tree;p=t.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    if e:
        p.inputs['Emission Color'].default_value=m.diffuse_color
        p.inputs['Emission Strength'].default_value=e
    if grain:
        tex=t.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=grain
        t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
        bump=t.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.18
        bump.inputs['Distance'].default_value=.023
        t.links.new(tex.outputs[0],bump.inputs['Height'])
        t.links.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m
@lru_cache(None)
def color(c):
    return material(c,c) if isinstance(c,str) else c
cream='ffe3ad';bone='fff1cc';sand='dfb786';tan='b97d4e'
brick='b65336';burnt='763326';red='ce3524';rust='963f2a'
ink='182130';iron='273444';slate='425362';tin='819499'
teal='087978';jade='1d514f';sea='47bbb1';mint='92d5ba';blue='246d9d'
ochre='e19c33';yellow='ffbe35';oak='94502a';walnut='50271e'
glass=material('Window • evening sky','274456',.29,.21)
shiny=material('Black lacquer','101824',.28,.24)
brass=material('Brushed gold','ecab53',.6,.31)
steel=material('Steel','b7c5bc',.68,.3)
lamp=material('Incandescent','ffb557',e=5 if night else 2.7 if dusk else .35)
lit=material('Occupied','ffcb78',e=2.6 if night else 1.3 if dusk else .13)
lit2=material('Shade','ff9639',e=1.8 if night else .86 if dusk else .08)
lightblue=material('Fluorescent','98dcfa',e=1.15 if night else .3)
def neon(c):return material('Neon • '+c,c,e=(5 if night else 4 if dusk else .62))
coral=neon('ff3834');lemon=neon('ffca46');ice=neon('44fffa');pink=neon('ff4295');white=neon('fff2c2')
snow='e2ebf5'
# Geometry layers. One bevel pass per material-independent batch.
layers={}
collections={}
parcel='Ground'
def begin(name):
    global parcel
    parcel=name
    if name not in collections:
        col=b.data.collections.new(name)
        s.collection.children.link(col); collections[name]=col
begin(parcel)
basis=Matrix.Identity(4)
@contextmanager
def local(x,y,z=0,a=0,scale=1):
    global basis
    old=basis
    basis=old@Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(scale,4)
    try:yield
    finally:basis=old
def pos(x,y,z):return basis@Vector((x,y,z))
def emit(v,f,c,r=0):
    key=(parcel,r)
    if key not in layers:layers[key]=([],[],[],{})
    vv,ff,mm,lookup=layers[key]
    i=len(vv)
    vv.extend([basis@Vector(p) for p in v])
    ff.extend(tuple(i+n for n in face) for face in f)
    m=color(c)
    mm.extend([lookup.setdefault(m,len(lookup))]*len(f))
def finish():
    for (n,r),(v,f,indices,mats) in layers.items():
        if not v:continue
        me=b.data.meshes.new(n)
        me.from_pydata(v,[],f)
        for m in mats:me.materials.append(m)
        me.polygons.foreach_set("material_index",indices)
        me.update()
        ob=b.data.objects.new(n+(' • soft edges' if r else ' • details'),me)
        collections[n].objects.link(ob)
        if r:
            mod=ob.modifiers.new('Painted corners','BEVEL');mod.width=r;mod.segments=2
            mod.use_clamp_overlap=False;mod.harden_normals=True
    layers.clear()
cube=[(i,j,k) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
faces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
def B(x,y,z,w,d,h,c,r=0,rot=None):
    if min(w,d,h)<=0:return
    v=[(i*w/2,j*d/2,k*h/2) for i,j,k in cube]
    if rot:
        from mathutils import Euler
        q=Euler(rot).to_matrix() if isinstance(rot,tuple) else rot
        v=[q@Vector(p) for p in v]
    emit([(x+i,y+j,z+k) for i,j,k in v],faces,c,min(r,min(w,d,h)*.4))
def beam(a,b,w,c,d=None,r=0):
    a=Vector(a);b=Vector(b);u=b-a
    if u.length<.0001:return
    B(*((a+b)/2),w,d or w,u.length,c,r,u.to_track_quat('Z','Y'))
@lru_cache(None)
def ringverts(n):return [(cos(tau*i/n),sin(tau*i/n)) for i in range(n)]
def tube(a,b,r,c,n=10,r2=None):
    a=Vector(a);b=Vector(b);u=b-a
    if u.length<.00001:return
    if r2==None:r2=r
    q=u.to_track_quat('Z','Y')
    v=[p+q@Vector((x*k,y*k,0)) for p,k in [(a,r),(b,max(.0001,r2))] for x,y in ringverts(n)]
    emit(v,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
def C(x,y,z,r,h,c,n=16,r2=None,front=False):
    u=Vector((0,-h/2,0) if front else (0,0,h/2));p=Vector((x,y,z))
    tube(p-u,p+u,r,c,n,r2)
def line(points,r,c,n=7):
    for a,b in zip(points,points[1:]):tube(a,b,r,c,n)
def hoop(x,y,z,r,t,c,front=False,n=24):
    v=[(x+i*r,y if front else y+j*r,z+j*r if front else z) for i,j in ringverts(n)]
    line(v+[v[0]],t,c,6)
@lru_cache(None)
def ico(n):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1)
    bm.verts.index_update()
    v=[tuple(p.co) for p in bm.verts];f=[tuple(p.index for p in face.verts) for face in bm.faces];bm.free()
    return v,f
def ball(x,y,z,r,c,sy=1,sz=1,n=2,jitter=0):
    a,f=ico(n)
    v=[]
    for i,j,k in a:
        q=r*U(1-jitter,1+jitter) if jitter else r
        v.append((x+i*q,y+j*q*sy,z+k*q*sz))
    emit(v,f,c)
def poly(points,y,d,c):
    # counter-clockwise in the x/z plane
    n=len(points)
    v=[(x,y+dy,z) for dy in (-d/2,d/2) for x,z in points]
    emit(v,[tuple(range(n)),tuple(reversed(range(n,n*2)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],c)
@lru_cache(None)
def font(f):
    return b.data.fonts.load('C:/Windows/Fonts/'+f+'.ttf')
def text(x,y,z,body,size,c,f='impact',angle=0,flat=False,width=1,deep=.012):
    cu=b.data.curves.new(body,'FONT')
    cu.body=body;cu.align_x='CENTER';cu.align_y='CENTER';cu.font=font(f)
    cu.size=size;cu.resolution_u=5;cu.extrude=deep;cu.bevel_depth=min(deep*.22,.003);cu.bevel_resolution=1
    cu.materials.append(color(c))
    o=b.data.objects.new(body,cu);collections[parcel].objects.link(o)
    o.matrix_world=basis@Matrix.Translation((x,y,z))@Matrix.Rotation(0 if flat else pi/2,4,'X')@Matrix.Rotation(angle,4,'Z')@Matrix.Diagonal((width,1,1,1))
def light(kind,p,aim,power,c,size,name='Practical'):
    data=b.data.lights.new(name,kind);ob=b.data.objects.new(name,data)
    collections[parcel].objects.link(ob)
    ob.location=pos(*p);ob.rotation_euler=(pos(*aim)-ob.location).to_track_quat('-Z','Y').to_euler()
    data.energy=power;data.color=rgb(c)
    if kind=='AREA':data.shape='DISK';data.size=size
    elif kind=='SUN':data.angle=size
    else:data.shadow_soft_size=size
    return ob
def glow(x,y,z,power,c='ff963c',r=.5):
    if night or dusk or interior:light('POINT',(x,y,z),(x,y,z-1),power*(1 if night or interior else .56),c,r)
def view(eye,target,span,w=1800,h=1200):
    cam=b.data.cameras.new('Isometric')
    ob=b.data.objects.new('Isometric',cam);s.collection.objects.link(ob);s.camera=ob
    cam.type='ORTHO';cam.ortho_scale=span;cam.clip_end=500
    ob.location=eye;ob.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    s.render.resolution_x=w;s.render.resolution_y=h
    b.context.view_layer.update()
def project(p):
    u,v,d=world_to_camera_view(s,s.camera,Vector(p))
    return [round(u,6),round(1-v,6)]
def render(path,save=False):
    if 'web' in cli:
        s.render.image_settings.file_format='WEBP'
        s.render.image_settings.quality=94
        s.render.filepath=str(art/(path.name+'.webp'))
    else:s.render.filepath=str(path)+'.png'
    if save:
        for obj in s.objects:
            if obj.type=='FONT':
                obmat=obj.matrix_world.copy()
                me=b.data.meshes.new_from_object(obj.evaluated_get(b.context.evaluated_depsgraph_get()))
                ob=b.data.objects.new(obj.name+' • cast lettering',me)
                obj.users_collection[0].objects.link(ob);ob.matrix_world=obmat
                b.data.objects.remove(obj,do_unlink=True)
        b.ops.wm.save_as_mainfile(filepath=str(studies/(path.name+'.blend')),compress=True,copy=True)
    if 'skip' not in cli:b.ops.render.render(write_still=True)
