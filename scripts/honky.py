"""Run in Blender background mode. Reuse the studio material and mesh helpers."""
from pathlib import Path
exec((Path(__file__).parent/'bluehour/instruments.py').read_text().split('# walnut case')[0])
out=root.parent/'public/venues'
s.cycles.samples=26
s.cycles.max_bounces=4
s.render.image_settings.file_format='WEBP'
s.render.image_settings.quality=94
s.render.resolution_percentage=100
s.world=b.data.worlds.new('Dusk')
s.world.color=(.025,.03,.06)
cam=b.data.cameras.new('Stage left')
s.camera=obj('Singer',cam,0,-.58,2.24)
cam.lens=36
cam.dof.use_dof=True
cam.dof.focus_distance=.62
cam.dof.aperture_fstop=3.15
cam.dof.aperture_blades=8
s.camera.rotation_euler=(Vector((0,6,1.68))-s.camera.location).to_track_quat('-Z','Y').to_euler()
brass=mat('Aged brass',(.48,.24,.062),.83,.29)
honey=mat('Fair lights',(1,.39,.075),0,.2,22)
neon=mat('Bar sign',(1,.025,.008),0,.3,14)
wood=mat('Planks',(.35,.127,.04),.01,.4,0,True)
def pole(x,y,z,r,h,a):
 return B(x,y,z,r,r,h,a,.0008,24)
def ball(x,y,z,w,d,h,a):
 key=('ball',a.name)
 if key not in cache:
  me=b.data.meshes.new(a.name);bm=bmesh.new()
  bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1)
  bm.to_mesh(me);bm.free();me.materials.append(a);cache[key]=me
 o=obj(a.name,cache[key],x,y,z);o.scale=(w,d,h);return o
def light(x,y,z,c,p,size,aim=None):
 a=b.data.lights.new('Practical','AREA' if aim else 'POINT')
 a.energy=p;a.color=c;o=obj('Light',a,x,y,z)
 if aim:
  a.shape='DISK';a.size=size;o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
 else:a.shadow_soft_size=size
warm=(1,.32,.075)
# Room, ceiling trusses and bar
B(0,6,-.07,17,17,.14,oak)
B(0,0,.23,14,2.6,.46,wood)
B(0,6,5.3,16,16,.2,oak)
for i in range(28): B(0,13,i*.19,16,.15,.186,wood if i%4 else oak,.01)
for side in (-1,1):
 B(side*7,6,2.5,.2,14,5,oak)
 for j in range(6):
  y=2+j*2
  B(side*5.5,y,2.5,.28,.3,5,oak)
  B(0,y,4.9,14,.2,.3,wood)
for x in [-5,-1,3,6]:B(x,12.85,2.5,.22,.24,5,oak)
for z in [1.45,1.94,2.43]:
 B(1,12.45,z,11,.45,.08,oak)
 B(1,12.7,z+.06,11,.04,.035,honey)
 for j in range(58):
  x=j*.18-4.2;h=random.uniform(.18,.31)
  a=random.choice([brass,tape,bk,teal])
  pole(x,12.4,z+h/2,.055,h,a);pole(x,12.4,z+h,.021,.16,a);pole(x,12.4,z+h/2,.056,.08,paper)
B(1,11.5,.56,11,.65,1.12,wood)
B(1,11.5,1.14,11.1,.8,.12,brass,.04)
B(1,11.15,1.02,11,.02,.048,honey)
txt(2.65,12.45,3.18,'B A R',.83,neon)
light(2.65,12,3.2,(1,.018,.004),280,1)
for x in [-4,-1,2,5]:
 light(x,11,2,warm,90,.45)
for y in [2.7,5.7,9.1,12]:
 for i in range(-18,19):
  x=i*.37;z=3.05+(.026*x*x)+.08*sin(y)
  ball(x,y,z,.043,.043,.06,honey)
  B(x,y,z+.085,.375,.009,.009,bk,rot=(0,-.052*x,0))
 for x in [-3,0,3]:light(x,y,3.1,warm,42,.48)
for x,y in [(-3,7),(3.4,8),(-4.5,10),(5,11)]:
 pole(x,y,3.9,.012,2.25,bk)
 B(x,y,2.82,.4,.13,.27,brass,.01,32)
 ball(x,y,2.68,.26,.26,.064,honey);light(x,y,2.59,warm,110,.28)
for x in [-4,-2,0,2,4]:
 for y in [4.7,7.6,10]:
  pole(x,y,.49,.073,.98,steel);pole(x,y,1,.54,.09,wood)
  pole(x,y,1.14,.049,.17,honey)
  for j in [-1,1]:
   pole(x+.3*j,y,1.18,.042,.27,brass);pole(x+.3*j,y,1.31,.018,.19,brass)
# Vintage mic with machined grille
X=-.145;Z=2.178
pole(X,0,1.23,.009,1.69,steel)
pole(X,0,2.055,.014,.052,bk)
for z in [2.034,2.072,2.093]:pole(X,0,z,.015,.005,brass)
pole(X,0,2.09,.012,.036,silver)
B(X,0,Z,.091,.081,.149,silver,.035)
B(X,-.009,Z,.087,.071,.14,bk,.032)
for i in range(-6,7):
 w=.092-max(0,abs(i)-3)**2*.0026
 B(X,-.009,Z+i*.009,w,w*.84,.0042,silver,.002)
B(X,-.047,Z,.009,.005,.099,silver,.002)
B(X,-.05,Z-.015,.014,.003,.019,brass,.001)
for side in [-1,1]:
 B(X+side*.048,0,Z-.049,.007,.022,.089,steel,.003)
 B(X+side*.024,0,Z-.09,.05,.022,.007,steel,.003)
 B(X+side*.05,0,Z-.017,.016,.016,.01,brass,.001,32,(0,pi/2,0))
light(-.59,-.43,2.6,(1,.67,.34),18,.32,(X,0,Z))
light(.38,-.16,2.27,(.28,.6,1),9,.36,(X,0,Z))
light(-.4,.5,2.75,warm,32,.38,(X,0,Z))
light(3,9,2.4,(.13,.36,1),680,2,(0,3,1))
light(-2,10,2.8,warm,720,1.5,(0,2,1.4))
# Crowd layers, in shadow and shallow focus
cloth=[bk,gray,blue,tape,red,oak]
skin=[mat('Skin'+str(i),c) for i,c in enumerate([(.18,.067,.033),(.09,.026,.011),(.31,.15,.07)])]
def guest(x,y):
 z=random.uniform(1.51,1.79);a=random.choice([bk,bk,oak,gray,tape,blue]);face=random.choice(skin)
 ball(x,y,z-.56,.24,.152,.41,a);ball(x,y,z-.28,.272,.152,.13,a)
 for u in [-1,1]:
  ball(x+u*.219,y,z-.546,.08,.098,.317,a)
  ball(x+u*.235,y,z-.87,.052,.07,.107,face)
  ball(x+u*.099,y,(z-.70)/2,.107,.129,(z-.65)/2,bk)
  ball(x+u*.099,y-.046,.074,.108,.169,.077,tape)
 ball(x,y,z-.81,.202,.15,.17,bk)
 pole(x,y,z-.18,.074,.16,face)
 ball(x,y,z,.11,.116,.15,face)
 ball(x,y-.11,z-.021,.024,.028,.036,face)
 ball(x,y-.105,z-.072,.044,.011,.009,tape)
 for u in [-1,1]:
  ball(x+u*.044,y-.104,z+.014,.022,.012,.012,bk)
  ball(x+u*.043,y-.104,z+.036,.032,.01,.009,tape)
  ball(x+u*.108,y,z-.016,.024,.022,.046,face)
  ball(x+u*.069,y-.114,z-.26,.053,.029,.064,a)
 ball(x,y+.025,z+.06,.12,.12,.105,bk)
 if random.random()<.49:
  a=random.choice([bk,oak,paper,tape])
  ball(x,y,z+.095,.227,.198,.018,a)
  ball(x,y,z+.153,.135,.142,.092,a)
  pole(x,y,z+.135,.137,.028,tape)
 else:
  ball(x,y+.074,z-.03,.117,.075,.17,tape)
  for u in [-1,1]:ball(x+u*.105,y+.02,z,.019,.06,.087,bk)
points=[(x*.62+random.uniform(-.08,.08),1.95+y*.68+random.uniform(-.09,.09)) for y in range(14) for x in range(-9,10)]
random.shuffle(points)
count=0
for n,limit in [('empty',0),('quiet',22),('busy',95),('full',len(points))]:
 for x,y in points[count:limit]:
  if min(abs(y-j) for j in [4.7,7.6,10])>.51 or abs(x-round(x/2)*2)>.61:guest(x,y)
 count=limit
 for view,w,h in [('wide',1440,810),('close',960,900)]:
  s.render.resolution_x=w;s.render.resolution_y=h
  s.render.filepath=str(out/('tonk-'+n+'-'+view+'.webp'))
  b.ops.render.render(write_still=True)
