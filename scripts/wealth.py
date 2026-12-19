import bpy as b, bmesh, math, random, sys
from math import pi,sin,cos
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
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
oak=mat('Oiled walnut',(.31,.085,.023),.04,.4,0,True);paper=mat('Print',(.81,.77,.64))
tape=mat('Oxide',(.045,.018,.01),.2);red=mat('Red',(.55,.025,.009));blue=mat('Blue',(.018,.23,.32))
lamp=mat('Lamp',(1,.49,.14),0,.5,3);led=mat('Rec',(1,.024,.004),0,.3,5);teal=mat('Signal',(.014,.7,.6),0,.3,3)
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
  if r:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(r,min(w,d,h)*.42),segments=1 if mobile else 6,affect='EDGES',clamp_overlap=True)
  bm.to_mesh(me);bm.free();me.materials.append(a);cache[key]=me
 return obj(a.name,cache[key],x,y,z,rot)
B=shape
def C(x,y,z,r,d,a,edge=.0006):return shape(x,y,z,r,r,d,a,edge,80 if r>.035 else 32,(pi/2,0,0))
def txt(x,y,z,body,size,a=paper):
 if mobile and body.isnumeric():return
 f=b.data.curves.new(body,'FONT');f.body=body;f.align_x='CENTER';f.align_y='CENTER';f.size=size;f.materials.append(a);obj(body,f,x,y,z,(pi/2,0,0))
def line(x,y,z,w,h,ang,a):B(x,y,z,w,.001,h,a,0,0,(0,ang,0))
out=root/'public'/'wealth'
s.cycles.samples=22
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.resolution_percentage=100
s.world=b.data.worlds.new('Twilight')
s.world.color=(.23,.22,.26)
s.render.resolution_x=1500;s.render.resolution_y=1040
cam=b.data.cameras.new('Overview');cam.type='ORTHO'
s.camera=obj('Camera',cam,0,0,0)
def view(loc,target,width):
 s.camera.location=loc;s.camera.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=width
def light(loc,target,energy,col,size):
 d=b.data.lights.new('Softbox','AREA');d.energy=energy;d.color=col;d.shape='DISK';d.size=size
 obj('Light',d,*loc,(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler())
def render(name):
 s.render.filepath=str(out/(name+'.png'));b.ops.render.render(write_still=True)
def Z(x,y,z,r,h,a,edge=.01):return B(x,y,z,r,r,h,a,edge,64)
def ball(x,y,z,w,d,h,a):
 b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=(x,y,z))
 o=b.context.object;o.scale=(w,d,h);o.data.materials.append(a)
 for p in o.data.polygons:p.use_smooth=True
 return o
def rod(p,q,r,a):
 v=Vector(q)-Vector(p);o=Z(*((Vector(p)+Vector(q))/2),r,v.length,a,.002);o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def group(start,loc,scale=1,rot=(0,0,0)):
 parts=list(s.collection.objects)[start:]
 anchor=obj('Assembly',None,*loc,rot);anchor.scale=(scale,)*3
 for o in parts:
  if not o.parent:o.parent=anchor
 return anchor
def count():return len(s.collection.objects)
brass=mat('Brushed brass',(.86,.46,.105),.82,.24)
cream=mat('Ivory',(.88,.754,.5),.08,.35)
leather=mat('Cognac',(.37,.086,.026),0,.48)
velvet=mat('Bottle green',(.018,.095,.088),0,.72)
wine=mat('Persian',(.235,.022,.013),0,.8)
linen=mat('Flax',(.64,.37,.16),0,.78)
wood=mat('Cedar',(.58,.255,.073),0,.45,0,True)
green=mat('Fern',(.035,.19,.05))
glow=mat('Warm white',(1,.45,.13),0,.5,6)
sky=mat('Late sun',(.9,.38,.1),0,.45,1.5)
def guitar():
 for scale,y,depth,finish in [(1,0,.073,oak),(.993,-.078,.007,cream),(.953,-.09,.007,wood)]:
  body=b.data.curves.new('Dreadnought','CURVE');body.dimensions='2D';body.fill_mode='BOTH';body.extrude=depth;body.bevel_depth=.005;body.resolution_u=18
  curve=body.splines.new('BEZIER')
  xy=[(0,-.38),(.25,-.311),(.377,-.091),(.31,.152),(.232,.287),(.274,.487),(.188,.644),(0,.689)]
  xy+= [(-x,z) for x,z in reversed(xy[1:-1])]
  curve.bezier_points.add(len(xy)-1)
  for pt,(x,z) in zip(curve.bezier_points,xy):
   pt.co=(x*scale,(z-.15)*scale+.15,0);pt.handle_left_type='AUTO';pt.handle_right_type='AUTO'
  curve.use_cyclic_u=True;body.materials.append(finish);obj('Acoustic',body,0,y,0,(pi/2,0,0))
 C(0,-.11,.295,.138,.01,brass);C(0,-.12,.295,.12,.01,bk)
 B(0,-.082,1.075,.115,.09,1.22,oak,.014)
 B(0,-.129,1.075,.105,.012,1.22,bk)
 B(0,-.082,1.795,.16,.09,.29,oak,.025)
 for i in range(18):B(0,-.136,.51+i*.064,.11,.009,.006,silver)
 B(0,-.12,.015,.31,.04,.065,bk,.012)
 for i in range(6):
  x=(i-2.5)*.014;rod((x,-.145,.015),(x,-.145,1.72),.0025,silver)
  C(.097*(-1 if i<3 else 1),-.07,1.714+.082*(i%3),.028,.07,brass)
def plant(x,y):
 B(x,y,.265,.275,.39,.53,cream,.02,48)
 for i in range(21):
  a=random.random()*6.28;h=random.uniform(.32,.8);r=random.uniform(.08,.4)
  end=(x+r*cos(a),y+r*sin(a),.62+h)
  rod((x,y,.48),end,.009,green)
  o=ball(*end,.115,.035,.33,green);o.rotation_euler=(0,r*2.7,a)
def wing():
 for i in range(27):B(6.04,-3.07+i*.236,.003,3.76,.231,.07,wood if i%3 else oak,.009)
 B(6.07,0,-.25,3.84,6.45,.45,bk,.11);B(6.07,0,-.13,3.84,6.46,.052,brass,.02)
 B(6.06,3,1.82,3.8,.22,3.68,oak,.03)
 for i in range(33):B(4.2+i*.114,2.84,1.8,.082,.09,3.55,wood,.009)
 B(6.05,2.78,3.37,3.82,.07,.044,glow)
 B(6.08,2.66,2.41,2.87,.17,1.35,brass,.03)
 B(6.08,2.54,2.41,2.76,.16,1.25,velvet,.03)
 for i in range(48):
  B(4.8+.054*i,2.445,2.4,.033,.04,.09+abs(sin(i*.44)*sin(i*.17))*.9,cream,.012)
 B(6.1,.16,.07,3.19,4.43,.05,velvet,.02)
 for y in [-1.91,2.23]:B(6.1,y,.1,3.13,.045,.013,brass)
 for x in [4.65,7.55]:B(x,.16,.1,.045,4.32,.013,brass)
 for x in [4.83,7.31]:
  for y in [.08,1.82]:
   Z(x,y,.6,.073,1.05,bk);Z(x,y,.17,.088,.1,brass)
 B(6.07,1.18,1.29,2.76,1.82,.52,bk,.062)
 B(6.07,.05,1.08,2.78,.69,.14,bk,.055)
 B(6.07,.034,1.156,2.69,.6,.019,brass)
 for i in range(35):
  B(4.81+i*.074,-.04,1.19,.071,.433,.068,paper,.007)
  if i%7 not in (2,6):B(4.846+i*.074,.05,1.24,.046,.26,.072,bk,.007)
 B(6.07,1.18,1.56,2.81,1.88,.046,brass)
 for i in range(48):B(4.85+.05*i,1.16,1.592,.008,1.5,.013,oak)
 B(6.08,1.2,1.99,2.78,1.89,.068,bk,.018,0,(0,.33,0))
 rod((4.93,.55,1.58),(4.93,.55,2.33),.033,brass)
 for x in [5.63,6.53]:
  for y in [-1.29,-.81]: Z(x,y,.41,.049,.61,bk)
 B(6.08,-1.05,.79,1.16,.715,.2,leather,.077)
 plant(7.32,-2.54)
 view((10,-13,10.5),(1.83,0,1.29),18.1)
 light((7,-2,6),(6,.7,1),480,(1,.77,.55),4)
def coach():
 glass=mat('Privacy glass',(.012,.025,.033),.42,.131)
 B(0,0,1.61,9.85,2.48,2.71,velvet,.225)
 B(0,0,2.98,9.66,2.4,.176,cream,.08)
 for x in [-1.9,2.43]:
  B(x,0,3.125,1.58,1.55,.21,gray,.095)
  for i in range(8):B(x-.6+.17*i,0,3.24,.08,1.35,.026,bk)
 B(-4.897,0,2.025,.123,2.3,1.6,glass,.061)
 B(-4.97,0,2.04,.031,.045,1.57,brass)
 B(-4.911,0,.54,.178,2.49,.21,steel,.05)
 for i in range(6):B(-4.94,0,.693+.083*i,.041,1.16,.049,silver,.01)
 for sign in [-1,1]:
  y=sign*1.246
  for k in range(9):B(-4.184+k*1.035,y,2.224,.989,.09,1.09,glass,.045)
  for z,h,a in [(1.52,.1,brass),(1.372,.052,cream),(.42,.1,silver)]:B(0,y,z,9.56,.059,h,a)
  for x in [-3.21,2.5,3.61]:
   for r,d,a in [(.555,.34,bk),(.341,.37,silver),(.249,.401,gray),(.169,.421,brass)]:C(x,sign*1.19,.555,r,d,a,.026)
  for x in [-1.95,-.63,.69]:
   B(x,y,.9,1.26,.022,.71,gray,.011);B(x,y*1.02,1.14,.26,.041,.042,silver)
  B(-4.96,.88*sign,.934,.069,.5,.18,lamp,.031)
  rod((-4.615,y,2.54),(-4.814,y*1.26,2.53),.04,steel)
  B(-4.814,y*1.26,2.34,.19,.142,.54,gray,.066)
 view((-9,-15,6),(0,0,1.45),12.3)
def deck():
 B(0,0,0,3.46,2.57,.45,oak,.094)
 B(0,0,.23,3.32,2.42,.08,bk,.03)
 for x in [-1.45,1.45]:
  for y in [-.98,.98]:Z(x,y,-.265,.167,.147,brass)
 for r,h,a in [(1.122,.341,silver),(1.09,.4,brass),(1.046,.434,bk),(.349,.445,wine),(.18,.46,cream),(.04,.487,steel)]:
  Z(-.32,0,h,r,.063,a)
 for i in range(21):Z(-.32,0,.465+i*.0005,1.01-.029*i,.002,gray if i%2 else bk,.0002)
 Z(1.2,.74,.43,.23,.32,brass);Z(1.2,.74,.63,.16,.12,gray)
 rod((1.2,.74,.68),(.63,-.73,.602),.045,silver);B(.58,-.8,.57,.178,.335,.135,brass,.012,0,(0,0,-.51))
 Z(1.32,-.89,.346,.16,.17,silver)
 for i in range(4):B(-1.498+i*.117,-1.016,.291,.069,.146,.047,led if i==0 else cream)
 view((2,-6,6),(0,0,.12),5.66)
def broadcast():
 Z(0,0,-1.55,.608,.14,brass,.06);Z(0,0,-1.45,.51,.09,gray)
 Z(0,0,-.98,.064,1.01,brass);Z(0,0,-1.22,.11,.43,brass)
 B(0,0,-.54,1.46,.22,.135,brass,.061)
 for x in [-.675,.675]:
  B(x,0,.086,.113,.22,1.23,brass,.053)
  B(x,0,.624,.168,.168,.35,steel,.02,48,(0,pi/2,0))
 B(0,0,.624,1.05,.81,1.625,brass,.273)
 for i in range(12):
  z=.025+.106*i
  for sign in [-1,1]:B(.206*sign,-.406,z,.33,.075,.052,bk,.021)
 C(0,-.459,.616,.123,.053,wine);C(0,-.485,.616,.067,.04,cream)
 view((3,-7,2),(0,0,-.06),4.98)


def room(title='R I D G E L I N E',tier=None,style=0,velvet=velvet,wine=wine,wood=wood,leather=leather,extras=None):
 view((8,-13,10.5),(0,0,1.2),14.6)
 light((2,-4,8),(0,1,0),1150,(1,.79,.61),6)
 light((-3,-3,5),(0,2,1),500,(.63,.78,1),4)
 light((4,4,5),(0,0,1),850,(1,.51,.24),4)
 B(0,0,-.25,8.5,6.45,.45,bk,.12);B(0,0,-.13,8.52,6.46,.052,brass,.02)
 for i in range(27):B(0,-3.07+i*.236,.003,8.31,.231,.07,wood if i%3 else oak,.009)
 B(0,3,1.82,8.45,.22,3.68,oak,.03);B(-4.12,0,1.82,.22,6.18,3.68,oak,.03)
 for i in range(72):B(-4+i*.114,2.84,1.8,.082,.09,3.55,wood,.009)
 for i in range(12):
  B(-3.96,-2.75+i*.48,1.88,.14,.43,2.82,velvet,.043)
 B(-4,0,3.36,.13,6,.055,glow);B(0,2.78,3.37,8,.07,.044,glow)
 for x in [-3.18,2.85]:
  for i in range(3):B(x+i*.395,2.72,1.92,.36,.165,2.38,bk,.045)
 B(0,2.65,2.15,4.05,.22,2.14,bk,.04)
 B(0,2.51,2.15,3.8,.06,1.94,velvet,.02)
 txt(0,2.45,2.74,title,.26 if tier is None else min(.32,5.3/len(title)),glow)
 B(0,1.32,.94,4.5,1.44,.14,oak,.05)
 for x in [-1.92,1.92]:B(x,1.36,.51,.55,1.26,.95,gray,.045)
 B(0,1.86,1.57,1.92,.17,1.12,bk,.06);B(0,1.765,1.57,1.825,.02,1,gray)
 for j in range(6):
  for i in range(40):
   B(-.84+i*.043,1.741,1.21+j*.142,.035,.015,.023+random.random()*.092,[teal,sky,blue][j%3])
 for x in [-1.36,1.36]:
  B(x,1.86,1.51,.59,.55,.98,bk,.052)
  for z,r in [(1.37,.221),(1.78,.098)]:
   C(x,1.57,z,r,.08,gray);C(x,1.52,z,r*.77,.04,cream);C(x,1.49,z,r*.35,.04,bk)
 B(0,.93,1.05,1.3,.39,.085,gray,.02)
 for i in range(20):B(-.57+.06*i,.92,1.10,.052,.32,.026,paper)
 B(0,-.69,.055,5.16,3.33,.033,wine,.015)
 for w,d in [(5,3.18),(4.83,3.01),(4.5,2.68)]:
  for sign in [-1,1]:
   B(0,-.69+sign*d/2,.078,w,.026,.009,linen)
   B(sign*w/2,-.69,.078,.026,d,.009,linen)
 for i in range(19):
  for y in [-2.116,.737]: B(-2.16+i*.24,y,.078,.1,.1,.012,cream,0,0,(0,0,.785))
 for r,a in [(1.15,linen),(1.09,velvet),(.93,linen),(.86,wine),(.5,linen),(.44,velvet)]:B(0,-.69,.09-.01*r,r,r,.009,a,0,8)
 Z(0,-.14,.16,.39,.08,bk);Z(0,-.14,.42,.07,.56,steel)
 B(0,-.14,.73,.89,.84,.22,leather,.1);B(0,-.55,1.12,.87,.22,1.03,leather,.1)
 for x in [-.475,.475]:B(x,-.16,.88,.11,.69,.36,bk,.045)
 plant(-3.33,2.1)
 for x in [-2.21,2.21]:
  Z(x,2.3,1.07,.029,2.07,brass);B(x,2.3,2.14,.3,.21,.35,lamp,.01,48)
  light((x,2.2,2),(x,2.87,1.64),60,(1,.39,.08),.6)
 if extras:
  extras(tier,style)
  if tier==0:return
 else:render('suite')
 first=count()
 B(0,1.12,1.13,3.69,1.04,.18,gray,.027)
 for i in range(40):
  x=-1.65+i*.085
  B(x,1.01,1.226,.014,.44,.012,bk)
  B(x,random.uniform(.83,1.17),1.24,.06,.083,.045,paper,.006)
  for j in range(3):Z(x,1.3+j*.105,1.25,.03,.06,[red,teal,silver][j])
  B(x,.705,1.233,.048,.068,.018,sky if i%6 else led)
 for x in [-1.85,1.85]:B(x,1.12,1.14,.09,1.04,.23,wood,.025)
 for x in [-2.96,2.98]:
  B(x,1.7,.84,.98,.82,1.63,oak,.052)
  B(x,1.265,.84,.865,.04,1.49,bk)
  for i in range(7):
   z=.21+i*.115
   B(x,1.22,z,.81,.045,.1,gray)
   for j in range(6):C(x-.31+j*.118,1.18,z,.035,.05,silver if j!=1 else teal)
  for xx in [x-.208,x+.208]:
   C(xx,1.19,1.32,.2,.11,silver);C(xx,1.11,1.32,.07,.02,steel)
   for j in range(3):C(xx+.123*cos(j*2.094),1.12,1.32+.123*sin(j*2.094),.044,.02,bk)
 start=count();guitar();group(start,(3.35,.48,.41),1.03,(0,.14,-.34))
 Z(2.13,.25,.09,.25,.11,bk);Z(2.13,.25,.99,.025,1.81,steel)
 B(2.13,.25,1.96,.19,.21,.41,silver,.085)
 for z in range(6):B(2.13,.141,1.88+z*.042,.15,.012,.014,bk)
 if extras:
  if tier==1:return
 else:render('analog')
 gear=list(s.collection.objects)[first:]
 B(-3.29,-.51,.32,1.26,3.49,.57,leather,.16)
 B(-3.79,-.51,.82,.34,3.45,1.12,leather,.14)
 for y in [-1.53,-.51,.51]:
  B(-3.14,y,.64,1.01,.99,.26,leather,.126)
  B(-3.54,y,1.01,.32,.99,.79,leather,.15)
 for y in [-2.17,1.14]:B(-3.2,y,.75,1.17,.28,.61,leather,.127)
 for y in [-1.66,.7]:B(-3.1,y,1.02,.27,.66,.65,linen,.115,0,(0,.36,.22))
 for y in [-1.7,-.52,.66]:
  B(-3.81,y,2.41,.085,.95,1.12,brass,.025);B(-3.753,y,2.41,.045,.874,1.04,bk)
  for r,a in [(.352,brass),(.125,wine),(.048,cream)]:B(-3.72+r*-.05,y,2.45,r,r,.026,a,0,72,(0,pi/2,0))
 Z(-1.97,-.97,.41,.085,.66,brass);Z(-1.97,-.97,.73,.52,.095,wood)
 Z(-1.97,-.97,.81,.32,.04,bk);Z(-1.97,-.97,.839,.115,.02,red)
 plant(3.52,2.35);plant(-3.33,-2.69)
 if tier==2 and style%2==0:return
 C(2.76,-1.63,.54,.507,.75,oak,.027);C(2.76,-2.03,.54,.496,.06,steel);C(2.76,-2.07,.54,.46,.025,bk)
 txt(2.76,-2.09,.55,'R R' if tier is None else title[:1],.16,cream)
 for x,y,z,r in [(2.41,-1.55,1.19,.302),(3.1,-1.55,1.19,.302),(3.58,-1.15,.68,.397),(2,-1.08,.85,.31)]:
  Z(x,y,z/2,.026,z,steel);Z(x,y,z,r,.39,leather)
  for k in [-.18,.18]:Z(x,y,z+k,r+.02,.048,steel)
  Z(x,y,z+.21,r,.024,paper)
 for x,y,z in [(1.79,-1.58,1.64),(3.57,-1.9,1.87),(2.86,-.69,1.66)]:
  Z(x,y,z/2,.023,z,steel);B(x,y,z,.446,.093,.069,brass,0,64);Z(x,y,z+.05,.069,.09,brass)
 if extras:return
 render('flagship')
 for o in gear:o.hide_render=True
 render('lounge')
 for o in gear:o.hide_render=False
 lounge=list(s.collection.objects)[first+len(gear):]
 wing()
 for name,on,live in [('suite',False,False),('analog',True,False),('lounge',False,True),('flagship',True,True)]:
  for o in gear:o.hide_render=not on
  for o in lounge:o.hide_render=not live
  render(name+'-piano')
if __name__=='__main__' and 'goods' not in sys.argv:room()
def clear():
 for ob in list(s.objects):
  if ob!=s.camera and ob.type!='LIGHT':b.data.objects.remove(ob,do_unlink=True)
def watch():
 start=count()
 for side in [-1,1]:
  for i in range(7):
   z=side*(.82+i*.174)
   for j in range(-2,3):B(j*.183,.052+i*.053,z,.18,.18,.17,brass if j%2 else silver,.035)
  for sign in [-1,1]:B(sign*.49,0,side*.76,.156,.34,.447,brass,.051)
 for r,y,d,a in [(.95,0,.42,brass),(.89,-.21,.11,steel),(.846,-.264,.08,brass),(.797,-.302,.031,velvet)]:C(0,y,0,r,d,a,.014)
 for i in range(60):
  t=i*pi/30;B(.725*sin(t),-.336,.725*cos(t),.043 if i%5==0 else .011,.032,.119 if i%5==0 else .048,brass if i%5==0 else cream,.005,0,(0,t,0))
 for x,z in [(-.4,0),(.4,0),(0,-.4)]:
  C(x,-.334,z,.184,.03,brass);C(x,-.354,z,.162,.018,bk)
  B(x,-.368,z,.012,.013,.24,paper,.003,0,(0,.7+x*2,0))
 txt(0,-.35,.411,'MERIDIAN',.098,cream)
 for t,r,w,a in [(-1.01,.45,.067,cream),(.96,.64,.045,brass),(2.9,.67,.018,red)]:
  B(.45*r*sin(t),-.39,.45*r*cos(t),w,.035,r,a,.007,0,(0,t,0))
 C(0,-.425,0,.07,.065,brass)
 for z in [-.34,0,.34]:B(.986,0,z,.117,.117,.164,brass,.023,48,(0,pi/2,0))
 group(start,(0,0,0),1,(0,.65,0))
 view((3,-10,2),(0,0,0),5.95)
def jet():
 ivory=mat('Pearl',(.84,.8,.73),.33,.23)
 glass=mat('Smoked glass',(.008,.025,.044),.62,.115)
 def mesh(n,v,f,a,soft=False):
  me=b.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(a)
  for p in me.polygons:p.use_smooth=soft
  return obj(n,me,0,0,0)
 def shell(profile,a):
  pts=[];faces=[]
  for i,(x,r,h) in enumerate(profile):
   for j in range(64):
    t=j*pi/32;pts.append((x,cos(t)*r,h+sin(t)*r))
    if i:
     k=i*64+j;l=i*64+(j+1)%64;faces.append((k-64,l-64,l,k))
  mesh('Fuselage',pts,faces,a,True)
 shell([(-5,.01,-.23),(-4.86,.24,-.22),(-4.5,.432,-.14),(-4.05,.565,-.07),(-3.39,.744,0),(-3,.78,0),(1.9,.78,0),(2.9,.698,.07),(4.3,.397,.27),(5.67,.13,.49),(5.93,.002,.51)],ivory)
 def prism(points,v,a):
  n=len(points);o=mesh('Airfoil',points+[tuple(Vector(x)+Vector(v)) for x in points],[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],a)
  mod=o.modifiers.new('Rolled edge','BEVEL');mod.width=.034;mod.segments=3
 prism([(2.98,-.076,.53),(4.53,-.076,2.47),(5.26,-.076,2.47),(5.33,-.076,.49)],(0,.152,0),velvet)
 for side in [-1,1]:
  prism([(-1.09,0,-.58),(1.83,side*5.4,-.09),(2.32,side*5.4,-.09),(1.21,0,-.58)],(0,0,.114),ivory)
  prism([(1.85,5.37*side,-.1),(2.14,5.58*side,.56),(2.34,5.58*side,.56),(2.32,5.37*side,-.1)],(0,.05*side,0),velvet)
  prism([(4.24,0,2.37),(5.19,side*2.08,2.4),(5.57,side*2.08,2.4),(5.11,0,2.37)],(0,0,.069),ivory)
  B(2.87,side*.77,.53,1.05,1.07,.15,ivory,.046)
  for x,r,l,a in [(2.83,.476,1.96,ivory),(1.87,.47,.151,brass),(1.775,.408,.038,glass),(1.74,.094,.056,steel),(3.82,.38,.24,gray)]:
   B(x,side*1.185,.53,r,r*.94,l,a,.026,80,(0,pi/2,0))
  for i in range(9):
   x=-2.53+i*.493
   ball(x,.748*side,.198,.118,.052,.166,glass)
  for z,a,r in [(-.106,velvet,.056),(-.21,brass,.021)]:
   for x1,x2,y1,y2,dz,ez in [(-4.5,-4.05,.43,.556,0,0),(-4.05,-3.39,.556,.74,0,0),(-3.39,-3,.74,.765,0,0),(-3,2,.765,.765,0,0),(2,4.7,.765,.28,0,.418)]:
    rod((x1,side*y1,z+dz),(x2,side*y2,z+ez),r,a)
  for i in range(2):
   pts=[]
   for x,rr,h,lo,hi in [(-4.106,.57,-.07,.14,.81),(-3.48,.748,0,.14,.81)]:
    for j in range(12):
     t=lo+(hi-lo)*j/11
     pts.append((x,side*rr*sin(t),h+rr*cos(t)))
   mesh('Windshield',pts,[(j,j+1,j+13,j+12) for j in range(11)],glass)
   break
  o=ball(-3.292,side*.63,.34,.319,.098,.182,glass)
  o.rotation_euler=(.43*side,0,.18*side)
 view((-8,-14,7),(.25,0,.49),12.9)
if __name__=='__main__' and 'goods' in sys.argv:
 s.render.resolution_x=1120;s.render.resolution_y=784;s.cycles.samples=22
 light((-3,-5,5),(0,0,0),970,(1,.84,.65),5)
 light((3,2,4),(0,0,0),1350,(.69,.84,1),4)
 light((2,-4,-2),(0,0,0),420,(1,.58,.3),3)
 for model,name in [(coach,'coach'),(deck,'deck'),(broadcast,'broadcast'),(watch,'watch'),(jet,'jet')]:
  model();render(name);clear()
 start=count();guitar();group(start,(-.5,0,-.38),1,(0,1.188,0));view((2,-10,4),(.186,0,-.108),2.88)
 render('guitar')
