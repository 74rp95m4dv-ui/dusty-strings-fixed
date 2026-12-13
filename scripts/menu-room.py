"""Render the title room with Blender in background mode. Pass -- preview for fast framing tests."""
import bpy, sys, random, math
from math import sin,cos,pi,sqrt
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
preview='preview' in sys.argv
random.seed(18)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
for backend in ['OPTIX','CUDA']:
    try:
        prefs.compute_device_type=backend
        prefs.refresh_devices()
        if any(d.type==backend for d in prefs.devices):
            for d in prefs.devices:d.use=d.type==backend
            S.cycles.device='GPU'
            break
    except TypeError:pass
S.cycles.samples=6 if preview else 48
S.cycles.use_denoising=True
S.cycles.max_bounces=6
S.cycles.sample_clamp_indirect=5
S.render.image_settings.file_format='JPEG'
S.render.image_settings.quality=94
S.view_settings.look='AgX - Medium High Contrast'
S.world=bpy.data.worlds.new("After hours")
S.world.color=(.009,.015,.026)
def mat(name,color,rough=.39,metal=0,emit=0,texture=None):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links
    p=n.get("Principled BSDF").inputs
    col=(*color,1)
    p['Base Color'].default_value=col;p['Metallic'].default_value=metal;p['Roughness'].default_value=rough
    if emit:
        p['Emission Color'].default_value=col;p['Emission Strength'].default_value=emit
    if texture:
        uv=n.new("ShaderNodeTexCoord");sc=n.new("ShaderNodeVectorMath");sc.operation='MULTIPLY'
        sc.inputs[1].default_value=texture
        l.new(uv.outputs["Generated"],sc.inputs[0])
        noise=n.new("ShaderNodeTexNoise");noise.inputs["Scale"].default_value=6;noise.inputs["Detail"].default_value=5
        l.new(sc.outputs[0],noise.inputs[0])
        ramp=n.new("ShaderNodeValToRGB")
        for e,v,w in zip(ramp.color_ramp.elements,[.25,.74],[.22,1.44]):
            e.position=v;e.color=(*(a*w for a in color),1)
        l.new(noise.outputs[0],ramp.inputs[0]);l.new(ramp.outputs[0],p['Base Color'])
        b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.19;b.inputs['Distance'].default_value=.0012
        l.new(noise.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p['Normal'])
    return m
chrome=mat('Nickel',(.68,.71,.72),.177,.94)
gold=mat('Brass',(.68,.345,.098),.24,.86)
black=mat('Bakelite',(.014,.01,.009),.28,.13)
lacquer=mat('Oxblood lacquer',(.36,.009,.012),.21,.36)
blue=mat('Petrol enamel',(.008,.155,.154),.22,.39)
aqua=mat('Sea glass',(.012,.72,.61),.24,.14,1.68)
red=mat('Ruby',(.96,.033,.009),.2,.18,2.15)
cream=mat('Ivory',(.88,.63,.32),.26,.07)
light=mat('Butterscotch', (1,.48,.12),.24,.1,2.0)
hot=mat('Filament',(1,.59,.23),.21,0,7)
dark=mat('Acoustic cloth',(.042,.016,.009),.81,texture=(28,2,28))
wood=mat('Mahogany',(.178,.046,.016),.31,texture=(.8,5,16))
oak=mat('Oak',(.21,.093,.036),.34,texture=(.65,6,8))
leather=mat('Burgundy leather',(.225,.009,.012),.37,texture=(26,32,40))
wall=mat('Painted beadboard',(.023,.092,.089),.67,texture=(3,1,.47))
vinyl=mat('Shellac',(.006,.007,.009),.196,.25)
def link(obj):
    S.collection.objects.link(obj);return obj
def mesh(name,v,f,m,r=0):
    data=bpy.data.meshes.new(name);data.from_pydata(v,[],f);data.update()
    o=link(bpy.data.objects.new(name,data));data.materials.append(m)
    if r:
        b=o.modifiers.new('Rolled edges','BEVEL');b.width=r;b.segments=4
        o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o
def box(m,x,y,z,a,b,c,r=0):
    v=[(u*a/2,t*b/2,w*c/2) for w in (-1,1) for u,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    o=mesh(m.name,v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m,r)
    o.location=(x,y,z);return o
def cyl(m,x,y,z,r,d,axis=0,bevel=.001,top=None):
    N=48;v=[(R*cos(i*2*pi/N),R*sin(i*2*pi/N),h) for h,R in [(-d/2,r),(d/2,top if top!=None else r)] for i in range(N)]
    o=mesh(m.name,v,[tuple(reversed(range(N))),tuple(range(N,N*2))]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)],m,bevel)
    o.location=(x,y,z)
    if axis==1:o.rotation_euler=(pi/2,0,0)
    if axis==2:o.rotation_euler=(0,pi/2,0)
    return o
def tube(m,points,r):
    data=bpy.data.curves.new('Bend','CURVE');data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=3;data.use_fill_caps=True
    s=data.splines.new('POLY');s.points.add(len(points)-1)
    for p,co in zip(s.points,points):p.co=(*co,1)
    data.materials.append(m)
    return link(bpy.data.objects.new(m.name,data))
def arch(m,r,y,wire,bottom=.18,z=1.048):
    return tube(m,[(r,y,bottom)]+[(r*cos(pi*i/96),y,z+r*sin(pi*i/96)) for i in range(97)]+[(-r,y,bottom)],wire)
def circle(m,x,y,z,r,w):
    return tube(m,[(x+r*cos(i*pi/48),y,z+r*sin(i*pi/48)) for i in range(97)],w)
def label(body,x,y,z,size,m,font='georgiab.ttf'):
    data=bpy.data.curves.new(body,'FONT');data.body=body;data.align_x='CENTER';data.align_y='CENTER';data.size=size;data.extrude=.0006
    f=Path('C:/Windows/Fonts')/font
    if f.exists():data.font=bpy.data.fonts.load(str(f),check_existing=True)
    data.materials.append(m)
    o=link(bpy.data.objects.new(body,data));o.location=(x,y,z);o.rotation_euler.x=pi/2
    return o
def area(loc,target,power,size,color,ratio=1):
    l=bpy.data.lights.new("Practical",'AREA');l.shape='RECTANGLE';l.energy=power;l.size=size;l.size_y=size*ratio;l.color=color
    o=link(bpy.data.objects.new('Softbox',l));o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def point(loc,power,color,r=.1):
    l=bpy.data.lights.new('Pool','POINT');l.energy=power;l.color=color;l.shadow_soft_size=r
    o=link(bpy.data.objects.new('Sconce',l));o.location=loc
warm=(1,.47,.18)
cool=(.12,.52,.91)
# Cabinet with a continuous bent plywood shell and a recessed record changer.
for z,w,d,h,m in [(.062,.934,.63,.115,black),(.126,.918,.61,.034,chrome),(.174,.89,.583,.079,wood),(.219,.86,.568,.024,gold)]:
    box(m,0,0,z,w,d,h,.012)
box(wood,0,.026,.61,.855,.49,.91,.021)
cyl(wood,0,.031,1.048,.422,.47,1,.014)
cyl(black,0,-.212,1.048,.37,.04,1,.008)
for m,r,y,t in [(chrome,.434,-.201,.018),(blue,.408,-.214,.034),(aqua,.405,-.239,.026),(chrome,.373,-.253,.012),(gold,.352,-.246,.013),(light,.323,-.252,.023),(lacquer,.286,-.245,.019),(chrome,.265,-.247,.009)]:
    arch(m,r,y,t)
for side in [-1,1]:
    for z in [.245,.269,.679,.703,1.029,1.054]:
        box(chrome,.36*side,-.239,z,.197,.113,.021,.009)
    for i in range(4):
        box(gold,side*.309,-.274,.331+i*.086,.07,.013,.009,.003)
    for a in [.42,.82,1.295]:
        x=side*.364*cos(a);z=1.048+.364*sin(a)
        box(chrome,x,-.255,z,.165,.065,.028,.009).rotation_euler.y=-side*a
for i in range(4):
    r=.417-i*.01
    tube(chrome,[(r*cos(j*pi/48),.159+i*.016,1.048+r*sin(j*pi/48)) for j in range(49)],.003)
# Formed corner mouldings and the side service panel.
for side in [-1,1]:
    for y in [-.14,.164,.205]:
        tube(gold if y==.164 else chrome,[(side*.43,y,.222),(side*.43,y,1.045)],.004)
    for z in [.275,.958]:
        box(chrome,side*.431,.192,z,.012,.047,.063,.004)
    for i in range(9):
        box(black,side*.429,.018,.393+i*.017,.005,.187,.006,.002)
box(chrome,0,-.252,1.014,.557,.207,.023,.009)
cyl(chrome,-.045,-.205,1.019,.154,.018)
# Records stacked on spindle, with the picked side under the tone arm.
for i in range(12):
    z=1.027+i*.009
    cyl(vinyl,-.045,-.205,z,.146,.006)
    cyl(gold,-.045,-.205,z-.003,.148,.001,bevel=0)
cyl(lacquer,-.045,-.205,1.13,.051,.003)
cyl(chrome,-.045,-.205,1.148,.008,.041)
cyl(chrome,.171,-.244,1.094,.032,.166)
tube(chrome,[(.171,-.244,1.175),(.149,-.284,1.184),(.055,-.305,1.166)],.009)
box(cream,.047,-.305,1.154,.041,.025,.02,.003)
arch(hot,.25,-.246,.003,1.036)
for j in range(23):
    a=(j+1)*pi/24
    cyl(gold,.226*cos(a),-.237,1.048+.226*sin(a),.006,.007,1)
label('D U S T Y',0,-.237,1.233,.025,gold)
area((0,-.271,1.275),(0,-.26,1.081),2.3,.27,warm,.15)
# Fluted grille, brass chevrons and centre rosette.
box(dark,0,-.232,.47,.576,.047,.542,.017)
for i in range(-22,23):
    box(gold,i*.012,-.262,.463,.002,.003,.481)
for s in [-1,1]:
    for j in range(-5,6):
        pts=[]
        for i in range(201):
            x=.26*(i/100-1);z=.473+j*.101+s*x*1.42
            if .234<z<.696:pts.append((x,-.271,z))
        if len(pts)>1:tube(gold,pts,.0036)
    for i in range(3):
        tube(chrome if i==0 else gold,[(s*(.042+.024*i),-.285,.225),(s*(.083+.024*i),-.285,.47),(s*(.174+.033*i),-.285,.7)],.006)
for m,r,y in [(chrome,.096,-.284),(lacquer,.084,-.295),(gold,.066,-.302),(blue,.061,-.308)]:
    cyl(m,0,y,.462,r,.012,1,.003)
for i in range(8):
    a=i*pi/4
    mesh("Compass",[(0,-.335,.462)]+[(r*cos(a+b),-.315,.462+r*sin(a+b)) for r,b in [(.016,-.39),(.055 if i%2==0 else .039,0),(.016,.39)]],[(0,1,2),(0,2,3)],gold)
# Sloping song index and playing keys.
for m,y,w,h,z in [(chrome,-.31,.75,.295,.86),(lacquer,-.326,.73,.27,.86),(gold,-.343,.65,.219,.878),(black,-.347,.641,.21,.878)]:
    box(m,0,y,z,w,.063,h,.018)
tracks=['Long Way Home','No Regrets','After Midnight','Second Chances','Last Train Out','East of Memphis','Worn Out Boots','Sunday Morning','One More Dance','The Last Waltz','Blue Horizon','Back to You']
for col in range(3):
    for row in range(4):
        x=.208*(col-1);z=.95-.046*row
        box(cream,x,-.384,z,.2,.008,.041,.002)
        box(lacquer,x-.086,-.39,z,.024,.002,.041)
        label(str(1+col*4+row),x-.086,-.393,z,.012,cream)
        label(tracks[col*4+row],x+.011,-.39,z,.016,black,'georgia.ttf')
for i in range(21):box(cream if i!=10 else lacquer,(i-10)*.026,-.391,.754,.023,.044,.034,.003)
for side in [-1,1]:
    for i in range(3):box(chrome,side*.343,-.366,.864+i*.015,.039,.009,.006,.002)

# Dance floor and booth.
for i in range(50):
    y=-3.5+i*.185
    for j in range(4):
        box(oak if random.random()<.46 else wood,-6.5+(i%3)*1.05+j*3.21,y,-.059,3.208,.182,.112,.005)
for i in range(62):
    x=-5.5+i*.175
    box(wall,x,3.44,1.85,.172,.09,3.7,.003)
for i in range(45):
    box(wood,-2.82,i*.173-4,1.55,.11,.172,3.2)
box(wood,-1.73,.963,.246,2.88,.732,.48,.051)
box(leather,-1.72,.946,.49,2.84,.73,.158,.06)
for i in range(16):box(leather,-3+i*.175,1.291,.878,.174,.258,.88,.066)
box(wood,-1.71,1.32,1.326,2.84,.278,.065,.025)
for z in [.18,.62,1.335]:box(gold,-1.7,1.17,z,2.8,.022,.013,.005)
cyl(black,-1.06,.318,.354,.053,.702)
cyl(black,-1.06,.318,.038,.262,.063,bevel=.02)
for m,z,r,h in [(chrome,.723,.387,.051),(wood,.753,.387,.027)]:
    cyl(m,-1.06,.318,z,r,h,bevel=.009)
# Frosted pendant, pleats and a spun brass cap.
for x,y,z in [(-1.074,.364,1.571),(-2.27,.395,1.58)]:
    cyl(black,x,y,z+.75,.006,1.5)
    cyl(gold,x,y,z+.097,.062,.081)
    cyl(light,x,y,z,.207,.146,top=.074)
    cyl(gold,x,y,z-.071,.211,.012)
    cyl(hot,x,y,z-.079,.186,.007)
    for j in range(14):
        a=j*pi/7;tube(gold,[(x+.206*cos(a),y+.206*sin(a),z-.07),(x+.071*cos(a),y+.071*sin(a),z+.071)],.002)
    point((x,y,z-.147),21,warm,.128)
    area((x,y,z-.093),(x,y,.76),15,.31,warm)
# Corner window and distant lights beyond the shutters.
box(black,-1.62,3.356,1.826,2.61,.115,1.606)
night=mat('Window',(.022,.087,.174),.22,.26,.56)
box(night,-1.6,3.285,1.83,2.52,.021,1.524)
for i in range(59):
    cyl(random.choice([light,aqua,night]),random.uniform(-2.68,-.54),3.25,random.uniform(1.085,1.986),random.uniform(.003,.016),.004,1)
for i in range(14):box(wood,-1.62,3.22,2.583-i*.061,2.61,.096,.021).rotation_euler.x=.38
for i in range(5):box(wood,-2.86+i*.624,3.181,1.824,.04,.13,1.63)
# Low stage, curtains, valve combo and a vacant microphone.
box(wood,1.94,2.577,.137,4.27,1.86,.282,.04)
for i in range(39):cyl(hot,-.139+i*.11,1.641,.143,.012,.021,1)
velvet=mat('Velvet',(.205,.011,.023),.82,texture=(4,3,1))
for i in range(48):
    x=-.234+i*.098
    box(velvet,x,3.125+.044*cos(i*2.5),1.729,.155,.202,2.895,.077)
for z in [.367,.419,.909]:box(black,.6,2.393,z,.65,.327,.054,.009)
box(dark,.6,2.395,.639,.639,.316,.515,.026)
box(gold,.6,2.221,.86,.614,.033,.068,.005)
for j in range(8):cyl(black,.397+j*.051,2.189,.86,.013,.037,1)
for x,y,z in [(1.213,1.92,.292)]:
    cyl(black,x,y,z,.166,.031)
    cyl(chrome,x,y,z+.756,.012,1.506)
    cyl(chrome,x,y,z+1.48,.026,.152)
    box(chrome,x,y,z+1.613,.103,.081,.147,.037)
    for j in range(8):box(black,x,y-.041,z+1.573+j*.012,.082,.006,.007,.003)
    tube(black,[(x+.025,y,z+1.519),(x+.09,y,z+.54),(x+.073,y,z+.023),(x+.34,y+.21,z+.019)],.006)
for j in range(29):
    x=-.39+j*.165;z=2.18-.342*sin(j*pi/28)
    if j:tube(black,[prev,(x,2.775,z)],.004)
    prev=(x,2.775,z)
    cyl(gold,x,2.775,z-.027,.012,.048)
    cyl(hot,x,2.775,z-.064,.023,.039,bevel=.012)
area((.72,2,2.66),(1.01,2.85,.85),23,1.6,(1,.21,.092))
area((-1.94,2.246,2.752),(-.52,.326,.98),96,1.8,cool)
area((-.75,-1.65,2.441),(0,0,.882),46,1.4,(1,.768,.532),.62)
area((1.7,-.847,1.24),(0,0,.861),24,.281,(.41,.77,1),4.7)
area((.26,.939,2.66),(0,0,.8),69,.71,warm,1.73)
for x in [-.443,.443]:point((x,-.308,.368),1.2,(.16,1,.76),.19)
area((0,-.71,1.112),(0,-.348,.86),2.6,.61,(1,.669,.433),.41)
# A little lens diffusion on highlights, kept out of the UI.

tree=bpy.data.node_groups.new("Lens","CompositorNodeTree")
S.compositing_node_group=tree
tree.interface.new_socket(name="Image",in_out='OUTPUT',socket_type="NodeSocketColor")
rl=tree.nodes.new('CompositorNodeRLayers')
gl=tree.nodes.new('CompositorNodeGlare');gl.inputs['Type'].default_value='Fog Glow';gl.inputs['Quality'].default_value='High'
for name,v in [('Threshold',1.32),('Strength',.45),('Size',.47)]:
    if gl.inputs.get(name):gl.inputs[name].default_value=v
out=tree.nodes.new('NodeGroupOutput')
tree.links.new(rl.outputs[0],gl.inputs[0]);tree.links.new(gl.outputs[0],out.inputs[0])
cam=link(bpy.data.objects.new('Opening shot',bpy.data.cameras.new('50mm')))
S.camera=cam;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=2.0
def render(name,loc,aim,lens,w,h):
    cam.location=loc;cam.rotation_euler=(Vector(aim)-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens;cam.data.dof.focus_distance=(Vector((0,-.27,.934))-cam.location).length
    S.render.resolution_x=w;S.render.resolution_y=h
    S.render.resolution_percentage=50 if preview else 100
    S.render.filepath=str(root/('node_modules' if preview else 'public/honky')/('roadhouse-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)
render('wide',(1.415,-3.86,1.251),(.75,.06,.794),41,2160,1296)
render('portrait',(.505,-2.35,1.141),(-.051,0,.587),39,1120,1960)
if not preview:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'node_modules'/'Roadhouse.blend'))
