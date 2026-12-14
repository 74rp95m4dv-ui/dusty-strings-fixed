import bpy as b, bmesh, math, random, sys
from math import pi,sin,cos
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
prefs=b.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='OPTIX'
prefs.refresh_devices()
for d in prefs.devices:
 d.use=d.type=='OPTIX'
 if d.use:s.cycles.device='GPU'
s.cycles.max_bounces=5
s.cycles.samples=5 if 'preview' in sys.argv else 40
s.cycles.use_denoising=True
s.cycles.sample_clamp_indirect=4
s.view_settings.look='AgX - Medium High Contrast'
mobile='mobile' in sys.argv
random.seed(25)
def mat(n,c,m=0,r=.43,e=0,grain=False):
 a=b.data.materials.new(n);a.use_nodes=True
 t=a.node_tree;p=t.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
 if grain:
  tex=t.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=6
  v=t.nodes.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(1,6,48)
  t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Generated'],v.inputs[0]);t.links.new(v.outputs[0],tex.inputs[0])
  ramp=t.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*(k*.18 for k in c),1);ramp.color_ramp.elements[1].color=(*c,1)
  t.links.new(tex.outputs[0],ramp.inputs[0]);t.links.new(ramp.outputs[0],p.inputs[0])
 return a
bk=mat('Bakelite',(.012,.014,.016),.13,.32);gray=mat('Graphite',(.046,.055,.061),.6)
silver=mat('Satin aluminium',(.54,.56,.56),.83,.31);steel=mat('Chrome',(.45,.48,.49),.94,.18)
oak=mat('Oiled walnut',(.111,.064,.044),.04,.4,0,True);paper=mat('Print',(.81,.77,.64))
tape=mat('Oxide',(.045,.018,.01),.2);red=mat('Red',(.36,.045,.027));blue=mat('Blue',(.036,.14,.19))
lamp=mat('Lamp',(1,.64,.32),0,.5,1.75);led=mat('Rec',(1,.024,.004),0,.3,5);teal=mat('Signal',(.12,.51,.42),0,.3,2)
cache={}
def obj(n,mesh,x,y,z,rot=(0,0,0)):
 o=b.data.objects.new(n,mesh);s.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=rot;return o
def shape(x,y,z,w,d,h,a,r=0,N=0,rot=(0,0,0)):
 if mobile:
  if N:N=min(N,48 if w>.04 else 20 if w>.01 else 10)
  if min(w,d,h)<.004 or N and w<.03:r=0
 key=(w,d,h,a.name,r,N)
 if key not in cache:
  me=b.data.meshes.new(a.name);bm=bmesh.new()
  if N:bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=N,radius1=w,radius2=d,depth=h)
  else:
   bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=list(bm.verts))
  if r:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=r,segments=1 if mobile else 3,affect='EDGES',clamp_overlap=True)
  bm.to_mesh(me);bm.free();me.materials.append(a);cache[key]=me
 return obj(a.name,cache[key],x,y,z,rot)
B=shape
def C(x,y,z,r,d,a,edge=.0006):return shape(x,y,z,r,r,d,a,edge,80 if r>.035 else 32,(pi/2,0,0))
def txt(x,y,z,body,size,a=paper):
 if mobile and body.isnumeric():return
 f=b.data.curves.new(body,'FONT');f.body=body;f.align_x='CENTER';f.align_y='CENTER';f.size=size;f.materials.append(a);obj(body,f,x,y,z,(pi/2,0,0))
def line(x,y,z,w,h,ang,a):B(x,y,z,w,.001,h,a,0,0,(0,ang,0))
# walnut case and machined recorder
X=.46
B(X,.111,.327,.65,.228,.635,bk,.015)
B(X,.003,.407,.622,.021,.46,silver,.006)
B(X,-.001,.115,.626,.024,.186,gray,.006)
for x in [X-.327,X+.327]: B(x,.099,.328,.035,.26,.644,oak,.007)
for x in [X-.294,X+.294]:
 for z in [.041,.188,.238,.618]:
  C(x,-.014,z,.005,.004,steel);line(x,-.016,z,.006,.001,.65,bk)
def wedge(x,z,start,end,ri,ro):
 verts=[];faces=[];n=(60 if end-start>2 else 9) if mobile else 50
 for i in range(n+1):
  t=start+(end-start)*i/n
  for y in [-.089,-.086]:
   for radius in [ri,ro]:verts.append((radius*cos(t),y,radius*sin(t)))
  if i:
   k=i*4
   for u,v in [(0,1),(1,3),(3,2),(2,0)]:faces.append((k+u-4,k+v-4,k+v,k+u))
 faces.extend([(0,2,3,1),(4*n,4*n+1,4*n+3,4*n+2)])
 me=b.data.meshes.new('spun reel');me.from_pydata(verts,[],faces);me.materials.append(silver);o=obj('reel',me,x,0,z)
 if mobile:return
 mod=o.modifiers.new('Rim','BEVEL');mod.width=.0006;mod.segments=2
for i,x in enumerate([X-.154,X+.154]):
 z=.49
 start=len(s.objects)
 for r,y,d,a in [(.145,-.036,.004,steel),(.129-i*.042,-.059,.036,tape),(.058,-.082,.011,silver),(.045,-.091,.009,steel),(.041,-.096,.012,bk),(.026,-.105,.013,gray),(.016,-.115,.015,steel),(.012,-.124,.01,bk)]:C(x,y,z,r,d,a)
 wedge(x,z,0,2*pi,.122,.145)
 for j in range(3):
  t=2*pi*j/3+i*.81+.13
  wedge(x,z,t-.39,t+.39,.057,.123)
  C(x+.051*cos(t),-.091,z+.051*sin(t),.003,.003,bk)
  line(x+.031*cos(t),-.104,z+.031*sin(t),.014,.004,-t,silver)
  line(x+.135*cos(t),-.09,z+.135*sin(t),.012,.002,-t,bk)
 if mobile:
  for part in list(s.objects)[start:]:part['joint']=i+1
for side in [-1,1]:
 x=X+side*.23
 for r,d,y,a in [(.026,.061,-.041,bk),(.019,.012,-.075,steel),(.011,.008,-.084,silver),(.004,.005,-.09,bk)]:C(x,y,.277,r,d,a)
 line(X+side*.245,-.059,.34,.002,.13,-side*.18,tape)
B(X,-.043,.286,.326,.092,.088,bk,.011);B(X,-.092,.289,.297,.008,.063,gray,.005)
txt(X,-.098,.293,'D U S T Y    /    S T R I N G S',.017);txt(X,-.098,.273,'MASTER RECORDER     •     02',.007)
for i in [-1,1]:
 x=X+i*.077
 B(x,-.024,.139,.145,.025,.091,bk,.006);B(x,-.038,.14,.128,.003,.072,lamp,.004)
 for j in range(23):
  t=(j-11)*.061;line(x+.08*sin(t),-.041,.083+.08*cos(t),.001,.01 if j%4==0 else .005,t,red if j>=17 else bk)
 if mobile:B(x,-.043,.135,.00155,.001,.061,bk)['joint']=3 if i<0 else 4
 txt(x,-.042,.121,'VU',.013,bk)
 for k in range(2):
  u=X+i*(.195+.062*k)
  for r,y,d,a in [(.028,-.022,.014,bk),(.024,-.042,.029,steel),(.021,-.058,.005,silver)]:C(u,y,.124,r,d,a)
  line(u,-.061,.135,.002,.014,.26,bk);txt(u,-.014,.166,['INPUT','OUTPUT'][k],.008)
for j in range(6):
 x=X+(j-2.5)*.046;B(x,-.031,.058,.041,.032,.033,silver if j<5 else red,.003)
 B(x,-.015,.084,.02,.003,.004,led if j==5 else teal if j==3 else bk)
# mixer
B(-.49,-.24,.086,1.17,.94,.185,gray,.016)
for x in [-1.073,.092]:B(x,-.24,.096,.038,.95,.2,oak,.009)
B(-.49,.02,.255,1.12,.15,.18,bk,.009)
for j in range(24):
 x=-1.017+j*.046
 B(x,-.38,.18,.045,.63,.005,gray if j%8 else silver,.001)
 for k in range(6):
  y=-.119-k*.046
  shape(x,y,.193,.014,.012,.022,[blue,bk,gray,red,bk,blue][k],.001,32)
  B(x,y,.205,.0017,.016,.001,paper,0,0,(0,0,random.uniform(-2,2)))
 B(x,-.508,.184,.004,.18,.002,bk)
 B(x,-.465-random.random()*.102,.193,.03,.044,.018,paper if j%8 else red,.003)
 for k in range(3):B(x,-.36-.018*k,.187,.021,.015,.008,random.choice([red,bk,bk,teal,lamp]),.001)
 peak=random.randrange(2,13)
 for k in range(12):B(x,-.057,.217+k*.008,.013,.004,.004,gray)['joint']=5+j
 for k in range(6):
  y=-.119-k*.046
  for l in range(11):
   ang=(l-5)*.46;B(x+.018*sin(ang),y+.018*cos(ang),.183,.001,.003,.0005,paper,0,0,(0,0,-ang))
 B(x,-.058,.324,.028,.003,.012,paper);txt(x,-.061,.324,str(j+1),.009,bk)
# monitor and rear wall
for x in [-.31,1.093]:
 B(x,.30,.323,.42,.374,.64,bk,.024)
 for z,r in [(.251,.16),(.488,.058)]:
  for f,y,a in [(1,.104,gray),(.92,.094,bk),(.773,.091,silver),(.736,.088,gray),(.37,.078,bk)]:C(x,y,z,r*f,.016,a,.004)
 C(x,.099,.572,.005,.016,teal)
 for u in [-.17,.17]:
  for z in [.059,.59]:C(x+u,.112,z,.006,.009,steel)
 for k in range(8):
  t=(k+.5)*pi/4;C(x+.152*cos(t),.094,.251+.152*sin(t),.004,.008,steel)
 for k in range(16):C(x,.073-k*.00022,.251,.105-k*.003,.004,gray if k%2 else bk)
 C(x,.065,.251,.056,.023,bk,.011)
for i in range(3):
 path=b.data.curves.new('Patch cord','CURVE');path.dimensions='3D';path.bevel_depth=.005;path.bevel_resolution=4;path.resolution_u=24;path.materials.append(bk if i!=1 else red)
 sp=path.splines.new('BEZIER');sp.bezier_points.add(4)
 for point,pos in zip(sp.bezier_points,[(.84+i*.026,.23,.028),(.86+i*.02,-.12,.01),(.72+i*.02,-.28-i*.018,.012),(.65,-.49,.01),(1.45,-.71+i*.08,.01)]):
  point.co=pos;point.handle_left_type='AUTO';point.handle_right_type='AUTO'
 obj('Patch cord',path,0,0,0)
desk_top=-.001

def light(x,y,z,target,color,power,w,h):
 l=b.data.lights.new('Softbox','AREA');l.energy=power;l.shape='RECTANGLE';l.size=w;l.size_y=h;l.color=color
 o=obj('Softbox',l,x,y,z);o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
# Leave clearance between the weighted foot and the mixer cheek at x=.111.
mic_x,mic_y=.211,-.345
foot_radius=.084
assert mic_x-foot_radius > .111
def mic(x,y,z,ribbon):
 for height,rad,depth,finish in [(.002,foot_radius,.004,bk),(.009,.081,.010,gray),(.015,.073,.002,steel),(.017,.071,.003,bk),(.023,.018,.012,steel),(.094,.008,.16,steel),(.15,.011,.032,gray),(.184,.008,.04,steel),(.23,.023,.08,bk if ribbon else silver),(.275,.026,.012,steel),(.323,.023,.091,bk),(.373,.025,.009,silver)]:
  shape(x,y,z+height,rad,rad,depth,finish,.001,64)
 for i in range(38):
  shape(x,y,z+.281+i*.0024,.024,.024,.001,silver if not ribbon else gray,.0002,48)
 for i in range(4):
  t=pi*.5*i+.35
  B(x+.024*cos(t),y+.024*sin(t),z+.325,.004,.004,.096,steel,.0006)
 for side in [-1,1]:
  B(x+side*.032,y,z+.232,.005,.009,.085,steel,.001)
  B(x+side*.028,y,z+.26,.015,.012,.012,gray,.002)
 B(x,y,z+.191,.068,.009,.006,steel,.001)
 txt(x,y-.024,z+.238,'DS',.009,red)
mic(mic_x,mic_y,desk_top,False)
