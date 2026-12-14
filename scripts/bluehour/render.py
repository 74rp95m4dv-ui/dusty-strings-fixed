from pathlib import Path
exec(Path(__file__).with_name('instruments.py').read_text())
quick='proof' in sys.argv
out=root.parents[2]/'Proofs' if quick else root.parents[1]/'public/studio'
out.mkdir(parents=True,exist_ok=True)
s.cycles.samples=8 if quick else 56
s.cycles.max_bounces=7
s.cycles.adaptive_threshold=.014
s.render.image_settings.file_format='WEBP';s.render.image_settings.quality=96
cam=b.data.cameras.new('50mm');s.camera=obj('Camera',cam,0,0,0)
def still(name,w,h,loc,at,lens,stop):
 c=s.camera;c.location=loc;c.rotation_euler=(Vector(at)-c.location).to_track_quat('-Z','Y').to_euler()
 cam.lens=lens;cam.dof.use_dof=True;cam.dof.focus_distance=(Vector(at)-c.location).length;cam.dof.aperture_fstop=stop
 s.render.resolution_x=w;s.render.resolution_y=h;s.render.filepath=str(out/(name+'.webp'))
 s.render.resolution_percentage=45 if quick else 100
 if name in sys.argv or 'all' in sys.argv:b.ops.render.render(write_still=True)
slate=mat('Slate',(.042,.057,.065),.06,.65)
B(0,0,-.048,6,4,.094,slate,.006)
sky=mat('Blue hour',(.027,.067,.175),0,.9,2.8)
B(0,7,1,32,.1,18,sky)
for j in range(80):
 x=random.uniform(-6,11);y=random.uniform(3.8,6.5);z=random.uniform(-.67,1.36)
 B(x,y,z-1,.57,.1,2,slate)
 for k in range(5):
  for l in range(7):
   if random.random()<.34:B(x-.2+k*.09,y-.055,z-.11-l*.12,.065,.02,.037,random.choice([lamp,paper,sky]))
for j in range(-5,5):
 B(j*.55,.95,.9,.038,.1,2,bk,.005)
for z in [.33,1.28]:B(0,.93,z,7,.12,.045,bk,.004)
for j in range(20):B(0,.84,1.12+j*.029,7,.048,.003,gray,0,0,(.25,0,0))
for i in range(72):B(-.6-i*.021,.66,.78,.024,.1,2,slate,.011)
for i in range(24):
 x=-1.017+i*.046
 for k in range(int(5+3*sin(i*.8)+random.uniform(0,3))):B(x,-.06,.217+k*.008,.013,.002,.004,teal if k<8 else lamp)
 for j in range(11):B(x+.01,-.43-j*.016,.185,.006 if j%2==0 else .003,.001,.001,paper)
 B(x,-.65,.185,.045,.041,.001,paper);txto=b.data.curves.new('slate','FONT');txto.body=['VOX','PIANO','GTR','BASS','ROOM','OH','SN','KICK'][i%8];txto.size=.011;txto.materials.append(bk);obj('label',txto,x-.017,-.65,.186)
for j in range(4):
 B(-.79,.17,.23+j*.047,.37,.25,.046,bk,.004)
 B(-.79,.04,.23+j*.047,.31,.004,.029,paper,.001)
 txt(-.79,.036,.23+j*.047,['QUARTER INCH   /   15 IPS','B-SIDES   /   TAKE  7','ROOM   /   MONO','REHEARSAL   /   A'][j],.018,bk)

# Surface response in metres. Brushing follows local machining axes.
def finish(a,axes,depth,base,amp=.14):
 t=a.node_tree;p=t.nodes.get("Principled BSDF")
 tx=t.nodes.new("ShaderNodeTexCoord")
 v=t.nodes.new("ShaderNodeVectorMath");v.operation='MULTIPLY';v.inputs[1].default_value=axes
 n=t.nodes.new("ShaderNodeTexNoise");n.inputs['Scale'].default_value=1;n.inputs['Detail'].default_value=3
 t.links.new(tx.outputs['Object'],v.inputs[0]);t.links.new(v.outputs[0],n.inputs[0])
 bump=t.nodes.new("ShaderNodeBump");bump.inputs['Distance'].default_value=depth;bump.inputs['Strength'].default_value=.32
 t.links.new(n.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],p.inputs['Normal'])
 r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=base-amp;r.inputs[4].default_value=base+amp
 t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Roughness'])
finish(silver,(38,2300,1720),.00018,.37,.24)
finish(bk,(880,910,840),.00021,.43)
finish(gray,(720,690,750),.00016,.44)
finish(slate,(410,415,340),.00042,.65)
finish(oak,(24,156,230),.00022,.41)
finish(paper,(1500,1400,730),.00006,.81)
cream=mat('Celadon enamel',(.29,.46,.39),0,.21)
coffee=mat('Coffee',(.025,.009,.004),.04,.18)
ink=mat('Blue ballpoint',(.003,.012,.033),.05,.68)
indigo=mat('Binding',(.018,.09,.094),.13,.46)
brass=mat('Aged nickel',(.5,.36,.18),.85,.31)
lead=mat('Lead',(.04,.05,.06))
def font(file):
 path=Path('C:/Windows/Fonts')/file
 return b.data.fonts.load(str(path)) if path.exists() else b.data.fonts[0]
hand=font('Inkfree.ttf');fixed=font('courbd.ttf')
def flat(x,y,z,body,size,a=ink,angle=0,face=fixed):
 f=b.data.curves.new('Ink','FONT');f.body=body;f.size=size;f.font=face;f.offset=.00013 if face==hand else .00003;f.materials.append(a)
 return obj('Letterpress',f,x,y,z,(0,0,angle))
def tube(pts,r,a,loop=False):
 path=b.data.curves.new('lead','CURVE');path.dimensions='3D';path.bevel_depth=r;path.bevel_resolution=3;path.resolution_u=8;path.materials.append(a)
 sp=path.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1);sp.use_cyclic_u=loop
 for cp,pos in zip(sp.bezier_points,pts):cp.co=pos;cp.handle_left_type='AUTO';cp.handle_right_type='AUTO'
 return obj('Formed',path,0,0,0)
def ring(x,y,z,r,d,a,axis=0):
 tube([(x+r*cos(j*pi/8),y+(0 if axis else r*sin(j*pi/8)),z+(r*sin(j*pi/8) if axis else 0)) for j in range(16)],d,a,True)
def disc(x,y,z,r,h,a,bevel=.0004):return shape(x,y,z,r,r,h,a,bevel,88)
# Close-range transport mechanics, track leader, switch legends.
for i,u in enumerate([.306,.614]):
 for k in range(3):
  a=2*pi*k/3+i*.81+.13
  C(u+.087*cos(a),-.090,.49+.087*sin(a),.004,.002,gray)
  C(u+.087*cos(a),-.092,.49+.087*sin(a),.0028,.002,steel)
  line(u+.087*cos(a),-.093,.49+.087*sin(a),.004,.0005,a,bk)
 for k in range(9):
  a=.14+k*.043+i*.81
  line(u+.133*cos(a),-.09,.49+.133*sin(a),.004,.0009,-a,bk)
 for rad in [.043,.052,.1235,.142]:ring(u,-.09,.49,rad,.00039,gray,1)
for sign in [-1,1]:
 x=.46+sign*.077
 a=.3*sign+.1
 line(x+.035*sin(a),-.045,.091+.035*cos(a),.0016,.071,a,bk)
 C(x,-.044,.109,.006,.003,bk)
 for k in range(6):
  t=(k-2.5)*.239;txt(x+.066*sin(t),-.044,.084+.066*cos(t),['20','10','5','0','1','3'][k],.007,bk if k<4 else red)
 for k in range(2):
  u=.46+sign*(.195+.062*k)
  for j in range(22):
   t=(j-10.5)*.22;line(u+.031*sin(t),-.016,.124+.031*cos(t),.0009,.004,t,paper)
for j,n in enumerate(['REV','STOP','CUE','PLAY','PAUSE','REC']):txt(.46+(j-2.5)*.046,-.048,.058,n,.0069,bk if j<5 else paper)
for i in range(24):
 x=-1.017+i*.046
 for k,n in enumerate(['TRIM','HI','MID','LOW','AUX','PAN']):
  flat(x-.008,-.103-.046*k,.1832,n,.0058,bk if i%8==0 else paper)
 for j in range(7):flat(x-.018,-.433-j*.026,.1833,str(10-j*5),.005,bk if i%8==0 else paper)
 for j in [0,1]:
  disc(x,-.626-j*.05,.184,.0026,.002,steel)
  B(x,-.626-j*.05,.1852,.003,.0006,.0002,bk)
# Microphone woven grille, badge, soldered connection.
for j in range(88):
 t=2*pi*j/88
 B(.211+.0241*cos(t),-.345+.0241*sin(t),.322,.00043,.00043,.089,gray if j%2 else steel)
for z in [.276,.282,.366,.373]:ring(.211,-.345,z,.0242,.0007,steel)
disc(.211,-.345,.378,.020,.002,gray)
for i in range(14): B(.211,-.358+i*.002,.379,.022,.00056,.00035,bk)
tube([(.211,-.328,.208),(.232,-.279,.12),(.252,-.235,.012),(.279,-.179,.002),(.494,-.16,.003),(.603,-.12,.003),(.962,-.216,.002),(1.543,-.34,.006)],.0035,bk)
# Ruled songbook with independent leaves and wire binding.
x=.482;y=-.425
B(x,y,.0001,.222,.292,.004,indigo,.0018)
for j in range(19):B(x+random.uniform(-.001,.001),y,.0023+j*.00037,.213,.28,.00034,paper,0,0,(0,0,random.uniform(-.016,.016)))
for j in range(32):
 u=y-.126+j*.0081
 disc(x-.099,u,.0096,.0016,.00025,bk,0);ring(x-.106,u,.006,.0083,.00065,steel,1)
for j in range(22):B(x+.006,y+.091-.010*j,.00922,.179,.00027,.00007,gray)
B(x-.072,y,.00925,.00038,.274,.0001,red)
flat(x-.07,y+.112,.0095,'Side A   /   rough lyrics',.0128,ink,.018,hand)
for j,n in enumerate(['Am              C              G','The last train missed the river','by a quarter after two','','F                 C               G','I gave my coat to a stranger','who looked a lot like you','','  (let the guitar ring out)','','Chorus   —   half time','  G               D          Em','','Leave the kitchen light on','Leave the door off the latch','','   *  harmony on the repeat']):
 flat(x-.067+random.random()*.004,y+.092-.01*j,.0095,n,.0097 if j else .010,ink,random.uniform(-.02,.022),hand)
tube([(.428,-.446,.0097),(.457,-.442,.0097),(.532,-.441,.0097)],.00033,ink)
def pencil(x,y,z,ang):
 for start,end,r1,r2,a in [(0,.004,0,.001,lead),(.004,.019,.001,.004,paper),(.019,.163,.004,.004,red),(.163,.177,.004,.004,steel),(.177,.185,.0037,.0037,mat('Eraser',(.47,.18,.14)))]:
  u=(start+end)*.5
  shape(x+u*cos(ang),y+u*sin(ang),z,r1,r2,end-start,a,0,6 if a==red else 32,(0,pi/2,ang))
pencil(.502,-.516,.0138,.995)
# Glazed mug, rolled lip and dark meniscus.
mx,my=.669,-.273
disc(mx,my,.002,.053,.006,indigo)
disc(mx,my,.041,.043,.073,cream,.004)
ring(mx,my,.078,.041,.0024,cream)
disc(mx,my,.079,.039,.001,coffee)
ring(mx,my,.079,.038,.0007,brass)
tube([(mx+.039,my,.067),(mx+.071,my,.062),(mx+.071,my,.032),(mx+.039,my,.021)],.005,cream)
for h in [.05,.053]:ring(mx,my,h,.043,.00055,indigo)
# A transparent-window cassette and spools left out after yesterday's session.
x=.364;y=-.233
B(x,y,.005,.103,.064,.012,bk,.003)
B(x,y+.004,.011,.094,.045,.0015,paper,.001)
B(x,y+.003,.012,.067,.019,.001,gray,.0005)
flat(x-.039,y+.016,.012,'A    /    MONO    /    60',.005)
B(x,y-.013,.012,.091,.004,.0003,red)
for sign in [-1,1]:
 for rad,z,a in [(.008,.013,bk),(.006,.014,paper),(.004,.015,gray)]:disc(x+.021*sign,y+.003,z,rad,.001,a)
 for side in [-1,1]:disc(x+.047*sign,y+.027*side,.011,.0016,.001,steel)
light(.27,.7,1.34,(0,0,.16),(.42,.68,1),33,1.9,.65)
light(.68,-.26,1.38,(.38,0,.38),(.55,.78,1),15,.77,.14)
light(-.77,-.18,1.02,(-.4,-.1,.24),(1,.65,.39),17,.42,.43)
light(1.41,-.49,.99,(.46,0,.36),(.97,.75,.56),13,.25,.65)
light(-.23,-1.45,.88,(.31,0,.2),(.71,.83,1),6,.75,.46)
light(.57,-.12,.61,(.49,-.36,.05),(1,.76,.52),3,.18,.22)
# Angle-poise task light with a pressed shade and rolled lower lip.
def bar(a,z,r,m):
 v=Vector(z)-Vector(a);o=disc(*((Vector(z)+Vector(a))/2),r,v.length,m)
 o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def lampstand(x,y):
 for h,r,m in [(.009,.099,bk),(.018,.088,indigo),(.025,.024,steel)]:
  disc(x,y,h,r,.015,m,.003)
 for i in [-1,1]:
  k=.012*i
  bar((x+k,y,.022),(x+.12+k,y,.43),.006,indigo)
  bar((x+.12+k,y,.43),(x-.19+k,y-.014,.752),.006,indigo)
 for u,h in [(x,.04),(x+.12,.43),(x-.19,.752)]:
  C(u,y-.012,h,.022,.05,gray);C(u,y-.041,h,.009,.012,brass)
 bar((x-.19,y,.75),(x-.235,y,.67),.019,bk)
 x-=.235
 shape(x,y,.64,.112,.043,.11,indigo,.002,88)
 ring(x,y,.586,.112,.002,brass)
 disc(x,y,.586,.109,.002,lamp)
 disc(x,y,.581,.033,.008,lamp)
 light(x,y,.57,(x-.3,y-.35,0),(1,.69,.43),5,.15,.15)
lampstand(1.68,-.04)
disc(1.062,-.108,.011,.094,.023,gray,.005)
disc(1.062,-.108,.023,.079,.007,bk,.002)
disc(1.062,-.108,.282,.009,.518,steel)
B(1.062,-.108,.528,.094,.068,.024,gray,.009)
for j in range(3):disc(1.062,-.108,.039+j*.005,.014,.004,brass)
bar((1.4,-.22,.004),(1.45,-.204,.004),.004,steel)
bar((1.4,-.22,.004),(1.428,-.211,.004),.007,bk)
# Monitoring headphones hung on the console, soft earpads and seam piping
for j in [0,1,2]:
 x=1.062
 yy=-.125+j*.012
 tube([(x+.145*cos(i*pi/10),yy,.406+.139*sin(i*pi/10)) for i in range(11)],.011,bk)
for u in [-1,1]:
 x=1.062+u*.141
 bar((x,-.11,.411),(x,-.11,.31),.007,silver)
 for side in [-1,1]:
  tube([(x,-.11,.34),(x+u*.012,-.11+side*.074,.286),(x+u*.012,-.11+side*.078,.218)],.005,steel)
 for dx,r,h,m in [(0,.071,.038,bk),(.02,.061,.015,gray),(.029,.053,.004,steel),(.032,.048,.005,indigo),(-.021,.075,.016,gray),(-.034,.074,.028,bk),(-.049,.05,.004,gray)]:
  shape(x+dx*u,-.11,.218,r,r,h,m,.004,88,(0,pi/2,0))
 for j in range(-6,7):
  bar((x+u*.035,-.138,.216+j*.004),(x+u*.035,-.082,.216+j*.004),.00082,bk)
 tube([(x-.042*u,-.11+.058*cos(j*pi/12),.218+.058*sin(j*pi/12)) for j in range(24)],.015,bk,True)
tube([(.926,-.112,.163),(.89,-.133,.025),(.98,-.258,.004),(1.08,-.306,.005),(1.4,-.22,.004)],.003,bk)
# Studio glass, back rail, skyline roof silhouettes.
for j in range(42):
 x=random.uniform(-3,8);h=random.uniform(.15,1.1)
 B(x,3,h-.84,.56,.31,1.32,gray)
 bar((x,3,h-.19),(x,3,h+.045),.005,bk)
 if j%6==0:disc(x,3,h+.05,.008,.009,led)
 for k in range(5):
  for l in range(5):
   if random.random()<.32:B(x-.19+k*.089,2.841,h-.243-l*.084,.069,.01,.023,random.choice([lamp,paper,sky]))
for y in [.853,.89]:
 B(0,y,.291,6,.04,.026,steel,.002)
B(0,.915,.141,6,.045,.288,indigo)
for i in range(75):
 y=.829
 x=-1.3+i*.051
 B(x,y,.13,.043,.08,.275,oak,.001)
# A hanging lead, brushed ferrules, and the microphone's shock cradle.
for dx in [-.032,.032]:
 C(.211+dx,-.353,.263,.006,.008,steel)
 C(.211+dx,-.358,.263,.004,.004,gray)
for z in [.214,.217,.249]:
 ring(.211,-.345,z,.0231,.00035,gray)
for i in range(2):
 for j in range(3):
  ang=j*2*pi/3+i*.81+.13
  for h in [-1,1]:
   t=ang+h*.3
   C(.306+.308*i+.111*cos(t),-.090,.49+.111*sin(t),.0025,.002,bk)
# Set focus on the recorder for the room and let the skyline fall off.


still('voice',1440,1440,(.39,-.84,.353),(.211,-.345,.30),59,4.3)
still('mix',1440,1440,(-.91,-.84,.485),(-.55,-.398,.19),50,3.8)
still('tape',1440,1440,(.92,-.89,.48),(.46,-.07,.39),47,4)
still('write',1440,1440,(.35,-.68,.542),(.476,-.398,.012),51,4)
still('room-home',2400,1500,(-.88,-1.69,.83),(.09,-.09,.315),36,1.65)



def room(name,loc,tgt,mm=36):
 still('room-'+name,2400,1500,loc,tgt,mm,2.3)
 # A real portrait composition retains the desk and the recorder even on a tall display.
 still('upright-'+name,1080,2040,(-.42,-1.48,.79),(.218,-.075,.318),34,2.45)
still('upright-home',1080,2040,(-.42,-1.48,.79),(.218,-.075,.318),34,2.45)
def startlayer(): return set(o.name for o in s.objects)
def clear(after):
 for o in list(s.objects):
  if o.name not in after:b.data.objects.remove(o,do_unlink=True)
def rack(x,y,z,n,col):
 B(x,y+.131,z+n*.046,.517,.244,n*.092+.018,bk,.008)
 for k in range(n):
  h=z+k*.092+.046
  B(x,y,h,.49,.023,.089,col if k%2==0 else gray,.003)
  for i in [-1,1]:
   for j in [-1,1]:C(x+.235*i,y-.013,h+.029*j,.004,.004,steel)
   B(x+i*.218,y-.037,h,.006,.006,.065,steel,.002)
   for j in [-1,1]:B(x+i*.218,y-.02,h+j*.029,.006,.034,.006,steel,.001)
  for i in range(5):
   u=x-.018+i*.048
   C(u,y-.022,h,.018,.027,bk)
   C(u,y-.036,h,.013,.003,silver)
   line(u,y-.038,h+.007,.002,.011,.25,bk)
   txt(u,y-.013,h-.031,['GAIN','WIDTH','LOW','HIGH','LEVEL'][i],.007,paper)
  for j in range(2):
   u=x-.159+.078*j
   B(u,y-.014,h,.073,.009,.048,bk,.003);B(u,y-.022,h,.062,.002,.036,lamp,.002)
   for i in range(13):line(u-.024+i*.004,y-.024,h+.008,.001,.007 if i%2 else .004,0,gray)
   line(u,y-.025,h,.001,.028,(random.random()-.5),bk)
def booth():
 B(0,2.52,1,8,.08,4,slate)
 for j in range(90):
  x=-2+j*.074;B(x,2.38,.9,.053,random.choice([.09,.14,.22,.31]),2,oak if j%2 else gray,.002)
 for x in [-.31,.81,1.93,3.05]:
  B(x,2.04,.7,.82,.1,1.54,bk,.018)
  for j in range(11):B(x-.349+j*.07,1.98,.7,.066,.08,1.48,slate,.012)
  light(x,1.82,1.58,(x,2,.88),(1,.64,.39),15,.38,.06)
  bar((x,1.5,-.76),(x,1.5,.63),.007,steel)
  bar((x-.21,1.5,.59),(x+.23,1.5,.89),.006,bk)
  disc(x+.21,1.5,.809,.028,.14,steel)
  for j in range(15):ring(x+.21,1.5,.754+j*.004,.028,.001,bk)
  C(x+.21,1.36,.777,.087,.009,bk)
  tube([(x+.213,1.5,.88),(x+.43,1.5,.74),(x+.27,1.5,.13),(x,1.5,-.73)],.004,bk)
 B(.018,.72,1.08,5,.088,.083,gray,.005)
 B(1.38,.666,.953,.389,.087,.115,bk,.009)
 txt(1.38,.616,.951,'ON   AIR',.067,led)
layer=startlayer()
concrete=mat('Masonry',(.235,.228,.21),0,.93);finish(concrete,(220,180,250),.003,.76)
B(0,.82,.92,8,.1,2.5,bk)
for i in range(12):
 for j in range(17):B(-2.5+j*.387+i%2*.19,.73,i*.184,.379,.091,.177,concrete,.006)
for z in [.87,.92]:B(0,.59,z,5,.015,.017,steel,.006)
for j in range(20):tube([(.98+j*.016,.68,.82),(1.31,.641,.76),(.89,.67,.012)],.006,bk)
light(1.28,.52,1.31,(.65,.78,.46),(.55,.95,.87),18,1.38,.06)
room('garage',(-.46,-1.83,.79),(.105,-.023,.343),36)
clear(layer)
layer=startlayer()
for j in range(118):
 x=-1.7+j*.037
 B(x,.695,.72,.031,.055,1.77,oak if j%6 else gray,.002)
for x in [-.1,1.02,2.14]:
 B(x,.585,.81,.92,.088,1.59,indigo,.018)
 for j in range(17):B(x-.4+j*.05,.538,.81,.047,.022,1.48,slate,.008)
 light(x,.294,1.13,(x,.62,.751),(.96,.55,.36),10,.4,.039)
rack(1.616,.08,.003,5,indigo)
room('indie',(-.735,-1.68,.74),(.096,-.016,.348),34)
clear(layer)
booth()
rack(1.604,.097,0,7,gray)
light(1.07,1.21,1.32,(.97,1.8,.45),(.14,.51,.82),47,.45,.8)
room('regional',(-.68,-1.92,.696),(.1,-.04,.364),36)
rack(-.82,.153,.4,4,indigo)
for x in [-.31,1.094]:
 B(x,.22,.651,.32,.204,.016,bk,.003)
 B(x,.22,.758,.34,.232,.22,gray,.012)
 for dx in [-.065,.084]:
  for r,yy,m in [(.086,.101,bk),(.071,.093,paper),(.032,.084,bk)]:C(x+dx,yy,.754,r*(.65 if dx>0 else 1),.013,m,.003)
light(.68,.35,1.19,(.66,-.31,.18),(.86,.61,.38),30,.57,.25)
room('legend',(-.43,-1.91,.639),(.061,-.03,.40),35)
# Mastering rack across the back and recessed side illumination.
rack(.46,.127,.655,3,indigo)
for i in [-1,1]:
 light(.461+i*.43,.103,.883,(.46,-.14,.41),(.38,.72,1),6,.025,.32)
room('flagship',(-.816,-1.88,.83),(.077,-.05,.374),33)
if 'save' in sys.argv:
 b.ops.wm.save_as_mainfile(filepath=str(root.parents[2]/'Blue-Hour.blend'),compress=True)
