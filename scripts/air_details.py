# Additional set dressing in truck coordinates. All dimensions in cm.
script=b.data.fonts.load('C:/Windows/Fonts/segoeprb.ttf')
typewriter=b.data.fonts.load('C:/Windows/Fonts/courbd.ttf')
blue=mat('Ballpoint ink',(.022,.043,.092),0,.72)
tin=mat('Oxidised brass',(.40,.215,.054),.76,.33)
label=mat('Thermal paper',(.77,.704,.54),0,.66,0,36)
red=mat('Oxblood print',(.49,.046,.013),0,.53)
tape=mat('Soft graphite',(.027,.026,.022),.07,.45,0,17)
def print_on(m,x,y,z,size,word,face=font,angle=0):
 o=txt(m,x,y,z,size,word);o.data.font=face;o.rotation_euler=(0,0,angle);return o
def roundel(m,x,y,z,r,h):
 a=disk(m,x,y,z,r,h,min(.015,h*.28));a.rotation_euler.x=0;return a
def group(name,pos,turn):
 root=b.data.objects.new(name,None);s.collection.objects.link(root)
 root.location=pos;root.rotation_euler.z=turn
 return root,set(s.objects)
def collect(g):
 for ob in set(s.objects)-g[1]:ob.parent=g[0]
# A work tape. Two recessed toothed hubs, ferric tape and recessed screws.
g=group('Songwriter demo | C60',(-4.9,5.35,12.82),.12)
box(tape,0,0,.59,10.05,6.38,1.18,.10)
box(black,0,0,.59,10.067,6.39,.055,.024)
box(black,0,.44,1.17,9.52,4.65,.079,.032)
box(label,0,.47,1.213,9.24,4.35,.043,.02)
for i,m in enumerate([red,tin,paint]):box(m,0,-1.52+i*.178,1.24,9.23,.18,.02)
box(tape,0,.22,1.244,6.79,1.91,.038,.018)
box(black,0,.24,1.266,2.63,1.18,.03,.014)
for i in range(-5,6):box(white,.208*i,.77,1.288,.029,.18 if i%5==0 else .10,.014)
for x in (-2.13,2.13):
 for j,(r,m) in enumerate([(.944,black),(.83,steel),(.736,white),(.55,black)]):
  roundel(m,x,.24,1.274+.016*j,r,.023)
 for i in range(6):
  ang=i*pi/3+.32*x
  box(white,x+.51*cos(ang),.24+.51*sin(ang),1.342,.218,.12,.036).rotation_euler.z=ang
for x in (-4.64,4.64):
 for y in (-2.81,2.82):
  roundel(steel,x,y,1.18,.145,.03)
  for ang in (.35,1.92):box(black,x,y,1.21,.19,.039,.013).rotation_euler.z=ang
for i in range(45):
 box(tape,0.165*i-3.6,-2.48,1.198,.09,1.18,.061,.027)
for x in (-2.4,-1.34,1.34,2.4):roundel(black,x,-2.63,1.254,.19,.052)
print_on(blue,-.28,1.95,1.254,.93,'First draft',script,-.026)
print_on(black,-4.01,.24,1.26,.96,'A')
print_on(black,4,.24,1.26,.5,'C60')
print_on(black,0,-1.01,1.265,.24,'N O R M A L     •     T Y P E   I')
collect(g)
# Diner check with the time of the broadcast in blue ink
g=group('The reminder',(7.4,8.96,12.836),-.25)
box(label,0,0,0,8.52,13.68,.061,.024)
for i in range(11):box(paper,0,.91+i*.374,.04,7.69,.022,.01)
for i in range(-10,11):roundel(rub,i*.38,6.56,.038,.061,.012)
print_on(red,0,5.72,.045,.81,'MILE  9    DINER')
print_on(red,0,4.99,.05,.4,'G U E S T   C H E C K')
print_on(blue,0,4.06,.054,.55,'1  BLACK COFFEE   1.50',typewriter)
print_on(blue,0,3.23,.055,.55,'1  SLICE OF PIE   2.25',typewriter)
print_on(blue,0,1.71,.057,.57,'     TOTAL        3.75',typewriter)
print_on(blue,0,-.55,.05,1.28,'June  98.1',script,.06)
print_on(blue,-.29,-3.4,.05,1.37,'11:40 pm',script,.096)
line(blue,[(-3.21,-5,.06),(-1.9,-4.74,.06),(1.2,-4.38,.06),(2.55,-4.35,.06)],.034)
print_on(red,0,-5.97,.06,.33,'T H A N K   Y O U   •   0 4 3 1')
collect(g)
# Short pencil pointing across the dash
line(tin,[(-12.7,14.2,13.14),(-.4,11.8,13.14)],.33)
line(steel,[(-13.5,14.36,13.14),(-12.21,14.11,13.14)],.35)
line(tile,[(-14.24,14.50,13.14),(-13.45,14.35,13.14)],.319)
for i in range(9):
 line(white,[(-.4+i*.12,11.8-i*.023,13.14),(-.26+i*.12,11.77-i*.023,13.14)],.32-.03*i)
line(black,[(.65,11.60,13.14),(.96,11.54,13.14)],.061)
# Top speaker grille, capped louver frames, piping and double seam
for i in range(21):box(black,-9+i*.88,19,12.814,.35,5,.052,.024)
for y in (.58,1.06):line(rub,[(-74,y,12.8),(73,y,12.8)],.033)
for i in range(155):
 x=-54+i*.64
 line(wall,[(x,.78,12.81),(x+.415,.80,12.81)],.023)
for x in (-15,14.89):
 box(black,x,-.38,1.1,5.45,1,9,.49)
 box(rim,x,-.71,1.1,5.11,.59,8.66,.28)
 box(tape,x,-.92,1.1,4.8,.48,8.41,.22)
 for i in range(11):
  box(black,x,-1.29,-2.53+i*.72,4.44,.68,.16,.073).rotation_euler.x=.21
 for a in (-1,1):box(rub,x+a,-1.21,1,.13,.23,7.48,.05)
 box(steel,x,-1.68,.44,1.76,.45,.53,.13)
 for i in range(6):box(black,x+.21*i-.51,-1.92,.44,.062,.04,.34)
# Gauge markings, trip counter and a stitched leather wheel
txt(ink,-39,-2.36,-3.4,.54,'M P H')
box(tape,-39,-2.4,2.31,6.1,.15,1.22,.07)
for i,num in enumerate('143706'):
 box(black if i<5 else paper,-41.43+i*.972,-2.51,2.31,.904,.16,1.04,.05)
 txt(ink if i<5 else black,-41.43+i*.972,-2.61,2.31,.9,num)
for x,title,a,c in [(-26,'F U E L','E','F'),(-52,'T E M P','C','H')]:
 txt(ink,x,-2.36,-1.78,.52,title)
 txt(ink,x-2.62,-2.36,-1.45,.61,a);txt(ink,x+2.62,-2.36,-1.45,.61,c)
for i in range(146):
 a=i*pi/73
 def stitch(u,r):return (-39+r*cos(u),-30.38+6.84*sin(u),1+r*sin(u))
 line(leather,[stitch(a,18.74),stitch(a+.023,19.27)],.064)
# Preset numbers and an illuminated stereophonic lamp
for i in range(-2,3):
 txt(white,2.49*i,-3.838 if i!=1 else -3.528,-1.62,.52,str(i+3))
for x in (-8.82,8.82):
 for j in range(13):
  a=.16+j*.231
  line(steel,[(x+r*cos(a),-1.38,1+r*sin(a)) for r in (1.8,2.03)],.022)
for x,text in [(-8.82,'PUSH   •   ON'),(8.82,'F I N E')]:
 txt(white,x,-1.38,-1.93,.385,text)
txt(ink,5.9,-1.94,3.97,.285,'AM')
txt(ink,-2.22,-1.94,.69,.27,'S T E R E O')
disk(needle,-3.23,-1.96,.69,.06,.045,.01)
txt(white,0,-1.42,4.93,.37,'R O A D M A S T E R    •    S O L I D   S T A T E')
for x in (-9.92,9.92):
 disk(steel,x,-1.42,4.62,.17,.08)
 box(black,x,-1.48,4.62,.255,.034,.04).rotation_euler.y=.7
# A warm pool of light traverses the cab as a car turns into the parking lot.
sweep=lamp((-50,-10,43),(0,6,8),(1,.81,.57),0,19,9)
for f,x,power in [(1,-77,0),(43,-59,820),(66,-18,6400),(83,36,3700),(113,68,0)]:
 sweep.location.x=x
 sweep.rotation_euler=(Vector((x*.37,5,10))-sweep.location).to_track_quat('-Z','Y').to_euler()
 sweep.data.energy=power
 sweep.keyframe_insert('location',frame=f);sweep.keyframe_insert('rotation_euler',frame=f)
 sweep.data.keyframe_insert('energy',frame=f)
# Ribbed siding, cafe door and sign
for i in range(21):box(steel,558,675,14+2.8*i,800,2.6,.86,.41)
for x in [181,280,391,498,603]:
 box(rim,x,682,132,5,5,157)
box(rub,143,702,117,70,7,204)
box(window,143,691,133,56,6,138)
box(red,143,686,123,40,3,19)
txt(light,143,683,123,11,'OPEN')
box(steel,164,685,88,3,4,24)
for i in range(6):
 box(wall,212+i*15,686,88,7,6,17,2)
 box(steel,212+i*15,686,98,6,6,4,1)
# Vary the sheen of the painted metal, vinyl and injection moulding.
for m,low,high,freq in [(paint,.264,.46,1.24),(black,.2,.44,3),(rub,.385,.55,3),(rim,.12,.32,9),(steel,.28,.51,8)]:
 n=m.node_tree.nodes;l=m.node_tree.links.new
 tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=freq
 l(n.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs[0])
 ramp=n.new('ShaderNodeMapRange');ramp.inputs[3].default_value=low;ramp.inputs[4].default_value=high
 l(tex.outputs[0],ramp.inputs[0]);l(ramp.outputs[0],n.get('Principled BSDF').inputs['Roughness'])
