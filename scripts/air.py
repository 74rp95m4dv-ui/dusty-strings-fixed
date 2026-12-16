# Blender 5.3. Truck cab, dimensions in centimeters. Run from project root.
import bpy as b, math, random, sys
from math import pi,sin,cos
from mathutils import Vector
from pathlib import Path
random.seed(24)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.unit_settings.scale_length=.01
s.render.engine='CYCLES'
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='OPTIX'
p.refresh_devices()
for d in p.devices:d.use=d.type=='OPTIX'
s.cycles.device='GPU'
s.cycles.denoiser='OPTIX'
s.cycles.max_bounces=3
s.cycles.use_animated_seed=False
s.render.resolution_percentage=100
s.render.fps=24
s.world=b.data.worlds.new('Drizzle')
s.world.color=(.17,.20,.22)
s.view_settings.look='AgX - Medium High Contrast'
def mat(name,color,metal=0,rough=.4,emit=0,grain=0):
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links.new
 a=n.get('Principled BSDF').inputs
 c=(*color,1)
 a['Base Color'].default_value=c;a['Metallic'].default_value=metal;a['Roughness'].default_value=rough
 if emit:
  a['Emission Color'].default_value=c;a['Emission Strength'].default_value=emit
 if grain:
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=grain
  l(n.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs[0])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.32;bump.inputs['Distance'].default_value=.068
  l(tex.outputs[0],bump.inputs['Height']);l(bump.outputs[0],a['Normal'])
 return m
rub=mat('Charcoal vinyl',(.036,.033,.027),0,.57,0,8)
black=mat('Bakelite',(.011,.010,.009),.08,.28)
steel=mat('Satin aluminum',(.49,.47,.42),.86,.34,0,38)
rim=mat('Nickel',(.69,.68,.62),.94,.19)
paint=mat('Fir enamel',(.082,.145,.127),.32,.33,0,6)
white=mat('Bone',(.8,.72,.54),.13)
dark=mat('Dial',(.009,.017,.013),.15,.32,.36)
ink=mat('Wheat lamp', (1,.69,.32),0,.43,1.15)
needle=mat('Vermilion',(1,.115,.024),0,.44,2.3)
def put(o,name,loc,m,bevel=0):
 o.name=name;o.location=loc;o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('Roundover','BEVEL');mod.width=bevel;mod.segments=4;mod.harden_normals=True
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def mesh(name,verts,faces,m,loc=(0,0,0),edge=0):
 me=b.data.meshes.new(name);me.from_pydata(verts,[],faces)
 ob=b.data.objects.new(name,me);s.collection.objects.link(ob)
 return put(ob,name,loc,m,edge)
def box(m,x,y,z,w,d,h,e=0):
 a=w/2;c=d/2;f=h/2
 return mesh(m.name,[(i*a,j*c,k*f) for k in (-1,1) for j in (-1,1) for i in (-1,1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m,(x,y,z),e)
def disk(m,x,y,z,r,d,e=.04):
 b.ops.mesh.primitive_cylinder_add(vertices=80,radius=r,depth=d,rotation=(pi/2,0,0))
 return put(b.context.object,m.name,(x,y,z),m,e)
def line(m,pts,r):
 cr=b.data.curves.new('Line','CURVE');cr.dimensions='3D';cr.bevel_depth=r;cr.bevel_resolution=3
 sp=cr.splines.new('POLY');sp.points.add(len(pts)-1)
 for pt,co in zip(sp.points,pts):pt.co=(*co,1)
 o=b.data.objects.new('line',cr);s.collection.objects.link(o);return put(o,'Trim', (0,0,0),m)
def ring(m,x,y,z,r,t,tilt=0):
 line(m,[(x+r*cos(i*pi/80),y+tilt*r*sin(i*pi/80),z+r*sin(i*pi/80)) for i in range(161)],t)
font=b.data.fonts.load('C:/Windows/Fonts/arialbd.ttf')
def txt(m,x,y,z,size,word):
 cr=b.data.curves.new('Type','FONT');cr.body=word;cr.font=font;cr.size=size;cr.align_x='CENTER';cr.align_y='CENTER'
 o=b.data.objects.new(word,cr);s.collection.objects.link(o);o.rotation_euler.x=pi/2;return put(o,word,(x,y,z),m)
def lamp(loc,aim,color,power,size,sy=None):
 a=b.data.lights.new('Softbox','AREA');a.energy=power;a.color=color;a.shape='RECTANGLE';a.size=size;a.size_y=sy or size
 o=b.data.objects.new('Light',a);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
 return o
# Dash and reveal strips
box(paint,0,10,-5,158,20,32,3)
box(rub,0,11,10.8,160,26,4,1.84)
box(black,0,.1,8.8,155,.7,.5,.19)
box(rim,0,-.22,8.65,155,.28,.22,.09)
box(rub,0,8,-20,155,15,3,1.2)
box(steel,0,.2,-6.7,155,.8,.57,.18)
for x in (-39,37):
 box(black,x,19,12.76,38,2.4,.16,.077)
 for y in (18.2,18.8,19.4,20):box(rub,x,y,12.86,37,.2,.12,.05)
# Radio assembly, 22cm wide
box(black,0,-.24,1,23,1,10,.46)
box(rim,0,-.52,1,22.6,1.05,9.65,.45)
box(steel,0,-.77,1,22.04,.75,9.1,.29)
box(black,0,-1,1,21.54,.52,8.64,.24)
for i in range(24):box(rub,0,-1.28,-2.87+i*.336,21.1,.085,.078,.03)
box(rim,0,-1.38,2.27,14.01,.65,4.64,.27)
box(black,0,-1.58,2.27,13.73,.53,4.35,.22)
box(dark,0,-1.8,2.27,13.28,.19,3.88,.08)
for i in range(51):
 x=(i-25)*.24
 box(ink,x,-1.922,2.3,.046,.028,.41 if i%5==0 else .19)
for i,num in enumerate('54 60 70 80 100 120 140 160'.split()):
 txt(ink,-5.55+i*1.58,-1.923,3.25,.91,num)
for i,num in enumerate('88 92 96 100 104 108'.split()):
 txt(ink,-5.51+i*2.04,-1.923,1.36,.69,num)
txt(ink,6,-1.93,1.36,.41,'FM')
box(needle,-.02,-2,2.27,.068,.07,3.52,.03)
box(steel,0,-1.41,-1.5,13.35,.65,2.32,.3)
box(black,0,-1.66,-1.5,13,.61,2.05,.23)
for i in range(-2,3):
 x=i*2.49
 box(black,x,-2.56,-1.45,2.39,2.52 if i!=1 else 1.9,1.56,.22)
 box(steel,x,-3.82 if i!=1 else -3.51,-1.19,2.1,.055,.064,.02)
for x,name in [(-8.82,'V O L'),(8.82,'T U N E')]:
 txt(white,x,-1.43,3.73,.51,name)
 for y,r,d,m in [(-1.54,1.73,.39,rim),(-1.9,1.54,.55,black),(-2.25,1.43,.19,steel),(-2.98,1.31,1.5,black),(-3.76,1.24,.18,rim),(-3.85,1.06,.14,steel),(-3.93,.92,.12,black)]:
  disk(m,x,y,1,r,d)
 for i in range(52):
  a=i*pi/26
  line(rub,[(x+1.308*cos(a),y,1+1.308*sin(a)) for y in (-2.41,-3.63)],.048)
 box(white,x,-4,1.68,.08,.03,.4)
lamp((0,-2.4,4.03),(0,-1.8,1.9),(1,.55,.18),75,11,.18)
# Indirect light on the bezel, under the brow
lamp((-19,-24,18),(0,0,0),(.83,.92,1),3250,17,6)
lamp((24,-14,10),(1,0,0),(1,.83,.64),1400,9,23)
lamp((0,-5,1),(0,0,2),(1,.53,.19),74,12,2)
box(black,0,16,-39,175,20,67)
box(rub,0,5,-27,51,21,13,3)
for i in range(7):box(black,0,-5.6,-25-i*.9,41,.48,.42,.213)
for x in [-19,19,-13,13]:
 disk(steel,x,-.36,-3,.28,.3)
 box(black,x,-.528,-3,.38,.03,.056).rotation_euler.y=x
# Ignition and leather fob
disk(rim,-23,-1,-10,1.77,2)
disk(black,-23,-2,-10,1.3,.32)
box(steel,-23,-3,-10,.44,3,1.03)
box(black,-23,-5,-10,.78,3,2.41,.37)
ring(rim,-23,-6,-11.8,1.34,.107)
leather=mat('Hide',(.178,.061,.022),0,.6,0,12)
box(leather,-23,-6,-16.7,3.4,.65,8,.3).rotation_euler.y=.07
disk(steel,-23.1,-6.31,-13.4,.37,.14)
# Heater slide controls
box(steel,0,-.34,-11.9,22,1,7,.42)
box(black,0,-.82,-11.9,21.3,.48,6.32,.18)
for i,title in enumerate(['O F F      V E N T       H E A T       D E F','C O L D                          H O T']):
 z=-10.9-i*2.5
 txt(white,0,-1.11,z+.72,.59,title)
 box(steel,0,-1.1,z,15,.08,.24)
 box(black,0,-1.16,z,14.9,.08,.17)
 box(rim,3-i*5,-2,z,1.48,2.5,.5,.18)
 box(black,3-i*5,-3.31,z,1.73,1,.66,.14)
# Glove box
box(black,41,0,-.3,46,.43,12.5,.2)
box(paint,41,-.04,-.3,45.6,.6,12.13,.29)
disk(rim,41,-.49,3.3,1.4,.47)
disk(black,41,-.75,3.3,.94,.16)
txt(steel,30,-.41,1,1.24,'S  I  E  R  R  A')
for x in (-15,15):
 disk(rim,x,-.4,-10,1.58,1);disk(black,x,-1.2,-10,1.34,1.54,.19)
 txt(white,x,-2,-10,.52,'LIGHTS' if x<0 else '12 V')
# instruments
box(rim,-39,-.28,0,41,1.7,16,.83)
box(rub,-39,-.86,0,40.4,1.36,15.4,.65)
for x,r in [(-39,6.85),(-26,4.43),(-52,4.43)]:
 disk(black,x,-1.74,0,r,.87);disk(dark,x,-2.19,0,r-.37,.1);ring(steel,x,-2.45,0,r-.15,.14)
 for i in range(41):
  a=pi*(1.22-i*.036)
  line(ink,[(x+k*cos(a),-2.31,k*sin(a)) for k in [r-.68,r-(1.25 if i%4==0 else .94)]],.034)
  if i%4==0 and x==-39:txt(ink,x+4.68*cos(a),-2.34,4.68*sin(a),.84,str(int(i*2.5)))
 line(needle,[(x,-2.4,0),(x-r*.71,-2.4,r*(.46 if x!=-39 else -.56))],.093)
 disk(steel,x,-2.6,0,.73,.5)
ring(black,-39,-29,1,19,1.43,.36)
ring(steel,-39,-29,1,19,.15,.36)
disk(black,-39,-29,1,6,6,.9)
box(black,-39,-28.8,1,38,2.23,4,.98)
# ivory celluloid plectrum 26 x 30mm
pick=mat('Tortoiseshell',(.58,.29,.083),.09,.34,0,4)
v=[(-.6,-1.5),(-1.22,-.23),(-1.32,.79),(-1,1.27),(-.34,1.49),(.54,1.39),(1.19,.9),(1.29,.46),(.89,-.43),(-.29,-1.55)]
# Round the edges of the moulded plectrum.
for _ in range(3):
 v=[(a[0]*(1-t)+c[0]*t,a[1]*(1-t)+c[1]*t) for a,c in zip(v,v[1:]+v[:1]) for t in (.25,.75)]
count=len(v)
n=pick.node_tree.nodes;l=pick.node_tree.links.new
tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=1.7
l(n.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs[0])
ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.38;ramp.color_ramp.elements[0].color=(.093,.026,.009,1)
ramp.color_ramp.elements[1].position=.61;ramp.color_ramp.elements[1].color=(.73,.38,.09,1)
l(tex.outputs[0],ramp.inputs[0]);l(ramp.outputs[0],n.get('Principled BSDF').inputs['Base Color'])
mesh('Medium .80',[(x,y,z) for z in (0,.08) for x,y in v],[tuple(range(count)),tuple(reversed(range(count,2*count)))]+[(i,count+i,count+(i+1)%count,(i+1)%count) for i in range(count)],pick,(1.48,2.22,12.82),.034)

# Roadside lunch counter across the parking lot
sky=mat('Cloud',(.17,.22,.26),0,.74,1.8)
wall=mat('Cladding',(.23,.19,.15))
tile=mat('Brick',(.21,.072,.043))
light=mat('Counter lights',(1,.79,.52),0,.4,3.8)
window=mat('Tungsten',(.32,.24,.15),.2,.29,.9)
box(sky,0,1700,300,5000,10,2500)
box(wall,630,900,90,940,350,460)
box(tile,630,718,245,960,65,52)
box(steel,630,712,274,963,68,8)
box(light,630,687,223,940,6,4)
txt(light,369,682,246,47,'D I N E R')
for x in range(224,1050,106):
 box(window,x,718,97,98,14,164)
 for i in range(5):box(wall,x,708,173-i*6,100,6,2.6)
 box(wall,x,710,81,100,7,6)
 box(light,x,705,132,36,4,6)
for x in (161,580,995):box(steel,x,659,30,12,12,380)
for x in (-230,110):
 box(wall,x,870,260,13,12,830)
 line(black,[(x,870,243),(x+340,870,207),(x+600,870,241)],1)
for i in range(27):
 x=random.uniform(-760,240)
 box(paint,x,1150,0,20,20,534)
 b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=random.uniform(105,205))
 put(b.context.object,'Tree', (x,1190,random.uniform(104,287)),rub)
box(rub,0,26,12.1,160,5,3,.86)
for x in (-38,29):
 line(black,[(x-21,29,14),(x+28,29,15)],.53)
 line(black,[(x-17,29,13),(x+2,29,15)],.66)
# silhouettes of booths and counter, street lamps
for x in range(207,1000,72):
 box(tile,x,696,45,44,14,34,6)
 box(black,x,698,25,8,9,50)
 box(black,x,695,65,45,7,4)
 box(black,x,696,147,2,2,83)
 box(tile,x,696,106,21,13,10,4)
 box(light,x,696,100,19,10,4)
for i in range(53):
 x=random.uniform(-470,140)
 box(wall,x,1030,0,random.uniform(4,14),12,417)
for x in (-70,89,131):
 box(steel,x,575,0,3,3,254)
 disk(light,x,570,125,4,3)
box(wall,0,900,-120,2000,800,217)
box(rub,0,780,-16,1800,300,78)
for i in range(12):
 x=random.uniform(-240,131)
 disk(light,x,580,random.uniform(16,105),random.uniform(.6,2.1),2)
box(wall,557,690,37,810,22,76)
box(steel,557,690,76,804,25,4)
# folded road map on the shelf
paper=mat('Map stock',(.44,.398,.29),0,.7,0,33)
for i in range(4):
 box(paper,25+i*.28,8,12.88+.116*i,18,10,.106,.04).rotation_euler.z=.18+.035*i
box(tile,26,8,13.326,17.8,9.96,.04).rotation_euler.z=.285
box(paper,26,8,13.367,17.8,6.12,.04).rotation_euler.z=.285
for j in range(12):
 line(paint,[(21+i,6.9+.285*i+.21*j+.35*sin(j*i),13.397) for i in range(10)],.029)
exec(Path('scripts/air_details.py').read_text(encoding='utf8'))
# Rain curtains beyond windshield
rain=mat('Rain streaks',(.29,.29,.28),0,.5,.36)
for i in range(7):
 verts=[];faces=[]
 for j in range(215):
  x=random.uniform(-159,210);y=random.uniform(49,230);z=random.uniform(-20,236)
  h=random.uniform(.8,4)
  k=len(verts);verts.extend([(x,y,z),(x+.036,y,z),(x+h*.068,y,z+h)]);faces.append((k,k+1,k+2))
 mist=mesh('Rain',verts,faces,rain)
 for frame in range(1,434):
  mist.location.z=-((frame*(13+i*.67))%101)
  mist.keyframe_insert('location',frame=frame)
# Droplet lenses on the raked screen, joined to a single mesh
water=mat('Beads',(.52,.58,.63),0,.115)
bs=water.node_tree.nodes.get('Principled BSDF').inputs
bs['Transmission Weight'].default_value=.93;bs['IOR'].default_value=1.333
b.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
base=b.context.object
vs=[];fs=[]
for i in range(5100):
 x=random.uniform(-75,75);z=random.uniform(14,58);r=.027+random.random()**4*.166
 k=len(vs)
 for v in base.data.vertices:
  a,h,c=v.co
  vs.append((x+a*r,33-.48*(z-14)+r*(.45*h-.59*c),z+r*c*1.24))
 fs.extend([tuple(n+k for n in f.vertices) for f in base.data.polygons])
b.data.objects.remove(base,do_unlink=True)
drops=mesh('Windscreen beads',vs,fs,water)
drops.data.polygons.foreach_set('use_smooth',[True]*len(fs))
for j in range(130):
 x=random.uniform(-59,72);z=random.uniform(22,61)
 b.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8)
 o=put(b.context.object,'Runoff',(x,0,z),water);o.scale=(.116,.09,.31);o.rotation_euler.x=.45
 for f in range(1,446,15):
  o.location=(x+.19*sin(f/16+j),33-.48*(z-14),z);o.keyframe_insert('location',frame=f)
  z-=random.uniform(0,1.44)
lamp((-66,-21,53),(-10,0,2),(.84,.91,1),39000,65)
lamp((52,18,64),(20,2,0),(1,.84,.65),37000,43)
lamp((8,-58,16),(0,0,4),(1,.86,.69),12400,73,24)
cam=b.data.cameras.new('Cab')
o=b.data.objects.new('Driver',cam);s.collection.objects.link(o);s.camera=o
cam.clip_end=5000;cam.lens=35;cam.dof.use_dof=True
s.frame_end=432
portrait='portrait' in sys.argv
for f in (1,156,266,432):
 x,y,z,ax,az,lens,focus=(-29,-78,29,-1,10,32,87) if f==1 else (-10,-42,12,-.7,-2.9,38,43)
 if portrait:
  x,y,z,ax,az,lens,focus=(-22,-72,24,-1,6,29,81) if f==1 else (-8,-44,14,.15,-4,27,45)
 if f==1:
  az+=3
 if f==156:
  x,y,z,ax,az,lens,focus=(-6,-24,37,.1,16.9,52,38) if not portrait else (-5,-25,40,-.48,18,30,41)
 if f==266:
  x,y,z,ax,az,lens,focus=(-3,-35,23,1,2.8,42,41) if not portrait else (-2,-43,24,.55,2.35,26,48)
 o.location=(x,y,z);o.rotation_euler=(Vector((ax,0,az))-o.location).to_track_quat('-Z','Y').to_euler()
 cam.sensor_width=900;cam.lens=lens*25;cam.dof.focus_distance=focus;cam.dof.aperture_fstop=.16 if f==1 else 1.54
 cam.keyframe_insert('lens',frame=f);cam.dof.keyframe_insert('focus_distance',frame=f)
 o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_euler',frame=f)
s.render.image_settings.file_format='PNG'
s.render.resolution_x=1152;s.render.resolution_y=768
s.cycles.samples=8
args=sys.argv[sys.argv.index('--')+1:]
root=Path.cwd()
if portrait:
 args.remove('portrait');s.render.resolution_x=420;s.render.resolution_y=800
if 'film' in args:
 s.render.resolution_x=1620;s.render.resolution_y=1080
 if portrait:s.render.resolution_x=840;s.render.resolution_y=1600
 s.cycles.samples=12 if portrait else 14
 s.render.image_settings.file_format="JPEG";s.render.image_settings.quality=98
 s.render.use_persistent_data=True
 b.ops.wm.save_as_mainfile(filepath=str(root/('frames/portrait.blend' if portrait else 'frames/cab.blend')))
 s.render.filepath=str(root/('frames/storyV' if portrait else 'frames/storyH'))
 b.ops.render.render(animation=True)
else:
 for frame in args:
  s.frame_set(int(frame));s.render.filepath=str(root/('frames/'+('p' if portrait else 'h')+frame+'.png'));b.ops.render.render(write_still=True)
