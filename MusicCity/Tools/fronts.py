from pathlib import Path
exec((Path(__file__).parent/'ornament.py').read_text(encoding='utf-8-sig').split('for x,w,z,key in')[0])
faces_text=[]
def label(x,y,z,word,size,k,font='arialbd'):
 faces_text.append((x,y,z,word,size,k,font))
def border(x,y,z,w,h,c,t=.017):
 for i in (-1,1):
  box(x+i*w*.5,y,z,t,.019,h,c)
  box(x,y,z+i*h*.5,w,.019,t,c)
def album(x,y,z,r,c):
 for i in range(32):
  t=i*math.tau/32
  box(x+math.cos(t)*r,y,z+math.sin(t)*r,r*.21,.015,r*.21,c)
def bill(x,y,z,w,title,line,k):
 box(x,y,z,w,.062,w*1.54,'Iron')
 border(x,y-.037,z,w*.975,w*1.51,'Brass')
 box(x,y-.042,z,w*.876,.019,w*1.402,k)
 border(x,y-.054,z,w*.803,w*1.337,'Ivory',.007)
 label(x,y-.063,z+w*.521,'N A S H V I L L E',w*.083,'Ivory')
 label(x,y-.063,z+w*.32,title,w*min(.224,1.26/len(title)),'Ivory','georgiab')
 for i in range(3):album(x,y-.073,z+w*.003,w*(.177-i*.056),'Ivory' if i==1 else 'Iron')
 for i in (-1,1):
  for j in range(3):box(x+w*.294*i,y-.072,z+w*.058*(j-1),w*(.13-abs(j-1)*.04),.01,.008,'Ivory')
 label(x,y-.065,z-w*.338,line,w*min(.151,1.22/len(line)),'Ivory')
 label(x,y-.065,z-w*.531,'DOORS  7 PM',w*.101,'Ivory')
def sconce(x,y,z):
 box(x,y,z,.128,.091,.287,'Iron')
 box(x,y-.107,z,.099,.134,.203,'Pearl')
 for i in (-1,1):
  box(x+i*.061,y-.17,z,.014,.023,.21,'Brass')
  box(x,y-.107,z+.116*i,.163,.191,.035,'Brass')
def mat(x,y):
 box(x,y,.201,.807,.39,.016,'Iron')
 for i in range(9):box(x,y+.038*(i-4),.213,.682,.011,.009,'Steel')
def door(x,y,z,w,h):
 border(x,y-.132,z+h*.654,w*.781,h*.554,'Brass')
 border(x,y-.132,z+h*.219,w*.73,h*.191,'Copper')
 box(x,y-.14,z+h*.65,.02,.027,h*.547,'Brass')
 box(x,y-.141,z+h*.802,w*.78,.028,.023,'Brass')
 box(x,y-.121,z+.077,w-.047,.026,.106,'Brass')
 for a in [-1,1]:box(x+w*.381,y-.165,z+h*.435+a*.108,.038,.085,.042,'Brass')
 box(x+w*.381,y-.205,z+h*.435,.037,.033,.241,'Brass')
for x,y,w,word,note,key in [
 (3.229,-2.498,2.773,'THE ROSE','SONG CIRCLE','Rose'),
 (6.044,-2.522,2.711,'STAG','HOUSE BAND','Gold'),
 (8.799,-2.515,2.724,'BLUE','LATE SET','Ice'),
 (15.147,-2.085,2.621,'VINYL','RECORD FAIR','Gold'),
 (-7.913,-1.515,4.151,'VERSE','OPEN MIC','Rose'),
 (-3.689,-1.56,3.411,'PAPER MOON','WRITERS','Gold'),
 (-3.72,-12.478,3.317,'STRINGS','GUITARS','Rose'),
 (8.336,8.5485,3.426,'TALENT','AUDITIONS','Gold')]:
 dx=x-w*.19;wx=x+w*.17
 door(dx,y-.08,.16,.74,1.19)
 mat(dx,y-.69)
 for i in (-1,1):
  u=x+i*(w/2-.145)
  sconce(u,y-.161,1.246)
  for j in range(3):box(u,y-.146,.245+j*.068,.247,.037,.029,'Brass')
  for j in range(4):box(u+i*.126,y-.05,1.502+j*.114,.05,.049,.093,'Copper')
 box(dx,y-.197,1.456,.535,.046,.152,'Iron')
 label(dx,y-.229,1.455,str(round(120+x*4))+'   •   TN',.085,'Ivory')
 box(wx,y-.221,1.234,.683,.062,.279,'Iron')
 border(wx,y-.266,1.234,.622,.23,key,.012)
 label(wx,y-.282,1.232,'O P E N',.141,key)
 bill(wx-.192,y-.209,.809,.373,word,note,'Wine')
 bill(wx+.203,y-.207,.809,.365,'LIVE','FRIDAYS','Jade')
 for j in range(4):
  box(wx+(j-1.5)*.204,y-.196,1.463,.019,.026,.22,'Brass')
 if word not in ('PAPER MOON','THE ROSE'):
  for j in range(11):ball(x+(j-5)*(w-.44)/10,y-.831,1.55,.031,'Pearl')
 if w>3.1:
  bill(x-w*.37,y-.119,.905,.432,'MUSIC','CITY','Jade')
group('Shopfronts')
for x,y,z,w,h in [(-18.691,-2.872,.404,1.241,1.81),(-8.953,-13.221,.16,.74,1.371),(-18.75,8.453,.16,.74,1.19)]:
 door(x,y,z,w,h)
 for i in (-1,1):sconce(x+i*(w/2+.206),y+.008,z+h*.774)
for x,y,w,h in [(-6,8.014,.629,1.689),(4.039,8.856,.74,1.43),(19.192,-2.379,.792,1.49)]:
 for i in (-1,1):
  offsets=[.372] if x==-6 else [.417] if x<10 else [.471,1.413]
  for d in offsets:door(x+d*i,y,.16,w,h)
  sconce(x+i*(1.078 if x<10 else 2.01),y-.184,1.433)
  if x<10:bill(x+1.502*i,y+.354,.971,.51,'RECORDS','SESSION','Wine')
for j in range(17):ball(-6+(j-8)*.142,7.497,2.014,.036,'Pearl')
for j in range(29):ball(-7.953+(j-14)*.158,-14.193,1.859,.03,'Pearl')
for i in (-1,1):
 x=19.192+i*2.334
 bill(x,-2.744,.942,.686,'PALACE','TONIGHT','Wine')
 for j in range(3):
  box(x,-3.785+j*.402,.464,.049,.049,.589,'Brass')
  box(x,-3.785+j*.402,.213,.196,.196,.071,'Iron')
  ball(x,-3.785+j*.402,.774,.066,'Gold')
  if j:
   for q in range(6):
    yy=-3.785+(j-1+q/6)*.402
    beam((x,yy,.743-.103*math.sin(q*math.pi/6)),(x,yy+.067,.743-.103*math.sin((q+1)*math.pi/6)),.035,'Wine')
for u,v,word,note in [(-6.66,-3.69,'VERSE','COFFEE'),(14.54,-3.58,'HOT 45s','VINYL'),(-3.24,-14.51,'STRINGS','REPAIRS'),(-19.94,-3.5,'GOSPEL','SUNDAY'),(20.96,7.41,'RIDGE','STUDIO'),(9.367,7.49,'AGENTS','BOOKING'),(15.53,-14.55,'TOURS','DEPOT'),(4.04,-13.76,'PARK','SHOWS')]:
 for i in (-1,1):
  beam((u+i*.237,v-.199,.165),(u+i*.237,v,.916),.042,'Copper')
  beam((u+i*.237,v+.199,.165),(u+i*.237,v,.916),.042,'Copper')
 bill(u,v-.14,.562,.444,word,note,'Jade')
group('BoxOffice')
fonts={}
for x,y,z,word,size,k,font in faces_text:
 curve=b.data.curves.new('Letter','FONT')
 curve.body=word;curve.align_x='CENTER';curve.align_y='CENTER'
 if font not in fonts:fonts[font]=b.data.fonts.load('C:/Windows/Fonts/'+font+'.ttf')
 curve.font=fonts[font];curve.size=size;curve.resolution_u=2
 curve.materials.append(mats[k])
 ob=b.data.objects.new('Print',curve);b.context.collection.objects.link(ob);ob.location=Vector((x,y,z))*2.7;ob.scale=(2.7,)*3;ob.rotation_euler=(math.pi/2,0,0);ob.select_set(True)
b.context.view_layer.objects.active=ob
b.ops.object.convert(target='MESH')
b.ops.object.join()
b.context.object.name='Typography'
b.ops.export_scene.fbx(filepath=str(out/'Fronts.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
