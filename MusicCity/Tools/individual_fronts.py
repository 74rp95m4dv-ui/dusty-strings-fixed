from pathlib import Path
base=Path(__file__).with_name('fronts.py').read_text(encoding='utf-8-sig')
exec(base[:base.index('def album')])
exec(base[base.index('def sconce'):base.index('for x,y,w,word')])
import sys
year=sys.argv[-1]
assert year in ('1990','2025')
now=year=='2025'
# Type is fit to ink bounds after tessellation.
def typeface(x,y,z,text,w,h,k,font='impact'):
 faces_text.append((x,y,z,text,w,h,k,font))
def disc(x,y,z,r,k,n=32,aspect=1):
 solid([Vector((x+math.cos(i*math.tau/n)*r,y,z+math.sin(i*math.tau/n)*r*aspect)) for i in range(n)],[tuple(range(n))],k)
def star(x,y,z,r,k,n=5):
 solid([Vector((x+math.sin(i*math.pi/n)*r*(.44 if i%2 else 1),y,z+math.cos(i*math.pi/n)*r*(.44 if i%2 else 1))) for i in range(2*n)],[tuple(reversed(range(2*n)))],k)
def art(x,y,z,w,icon,k,a,b):
 def dot(u,v,r,c,l=0,asp=1):disc(x+w*u,y-l*.003,z+w*v,r*w,c,32,asp)
 def rect(u,v,dx,dz,c,l=0,angle=0):box(x+w*u,y-l*.003,z+w*v,w*dx,.002,w*dz,c,Matrix.Rotation(angle,3,'Y'))
 if icon==0:
  for i in range(8):dot(math.sin(i*.785)*.145,math.cos(i*.785)*.145,.103,k)
  dot(0,0,.123,b,1);dot(0,0,.072,a,2)
 elif icon==1:
  for i in range(16):rect(0,0,.016,.59,k,0,i*.19635)
  dot(0,0,.208,b,1);star(x,y-.009,z,w*.187,a)
 elif icon==2:
  for i in range(13):rect((i-6)*.047,0,.031,.11+.39*abs(math.sin(i*1.11+.23)),a if i%3 else k)
 elif icon==3:
  for i,r in enumerate([.267,.225,.214,.175,.165,.105,.023]):dot(0,0,r,[b,k,b,k,b,a,b][i],i)
 elif icon==4:
  dot(.165,-.039,.113,k);dot(.165,-.039,.075,b,1)
  rect(-.031,-.047,.363,.238,k,2);rect(0,-.198,.525,.024,a)
  for i in (-1,0,1):rect(i*.085,.175,.024,.126,a,0,.22)
 elif icon==5:
  dot(0,0,.255,k);dot(.103,.06,.213,b,1);star(x+w*.113,y-.009,z,w*.09,a)
 elif icon==6:
  dot(-.08,-.125,.143,k);dot(-.024,-.017,.108,k,1);dot(-.036,-.054,.051,b,2)
  rect(.07,.113,.048,.37,k,1,.53);rect(.17,.268,.087,.12,a,2,.53)
 elif icon==7:
  for i in range(9):rect((i-4)*.065,0,.056,.38,k)
  for i in (-4,-3,-1,0,1,3):rect((i+.5)*.065,.079,.035,.239,b,1)
 elif icon==8:
  dot(0,.099,.134,k,0,1.3)
  for i in range(4):rect(-.088,.03+i*.05,.116,.016,b,1)
  rect(0,-.153,.033,.209,k);rect(0,-.239,.242,.033,k)
  for i in (-1,1):rect(i*.193,0,.035,.192,a);rect(i*.13,-.108,.168,.033,a,0,-i*.46)
 elif icon==9:
  dot(0,.024,.238,k)
  for i in range(5):rect(0,.01-i*.047,.51,.013+i*.004,b,1)
  for i in (-1,1):rect(.15*i,-.139,.297,.26,a,2,.72*i)
 elif icon==10:
  for i in (-1,1):
   rect(i*.137,0,.263,.369,k,0,.09*i)
   for j in range(5):rect(i*.139,.102-j*.055,.181,.013,b,1,.09*i)
 else:
  for j in range(3):
   for s in (-1,1):rect(s*.145,.155-j*.155,.33,.075,k if j!=1 else a,0,s*.48)
# Left and right bills, side panels, theatres and pavement boards in placement order.
copy=[
 ('Lila June','ACOUSTIC',0),('Velvet','LATE SHOW',8),('STAMPEDE','HOUSE BAND',1),('Buck Lane','TWO STEP',6),
 ('Blue Hour','JAZZ TRIO',7),('After Dark','MIDNIGHT',5),
 ('Wax Swap','USED LPS',3) if now else ('CASH','GOLD & SILVER',1),('Side B','LISTENING BAR',2) if now else ('TRADE','INSTRUMENTS',6),
 ('Slow Drip','COFFEE BAR',4),('First Draft','OPEN MIC',8),('Poetry','SUNDAY',10),
 ('Ink & Sky','NEW SONGS',5),('Coda','WRITER NIGHT',10),('Daybreak','WORKSHOP',9),
 ('Six Wire','LESSONS',6),('Keys','TUNING',7),('AMP LAB','REPAIRS',2),
 ('Casting','SINGERS',8),('On Tour','ROAD CREW',11),('Fresh Cut','DEMOS',3),
 ('Turntable','CATALOG',3),('Gold Rush','NEW RELEASE',1),('Outlaws','LIVE TAPING',6),('Dust Road','ALBUM LAUNCH',9),
 ('Iris Wade','ONE NIGHT',0),('The Hollows','IN CONCERT',5),
 ('Latte','OAT MILK' if now else 'FRESH BREW',4),('45 RPM','CRATE SALE',3) if now else ('PAWN','WE BUY',11),
 ('RESTRING','WALK IN',6),('Gospel','SUNDAY',9),('Studio A','BOOK A TAKE',2),('Auditions','UPSTAIRS',8),('Rail Tour','TICKETS',11),('Picnic','PARK SHOW',0)]
pal=[('Wine','Ivory','Copper'),('Iron','Brass','Ivory'),('Ivory','Wine','Iron'),('Jade','Ivory','Brass'),('Steel','Ivory','Wine'),('Copper','Iron','Ivory'),('Iron','Ivory','Copper'),('Holly','Ivory','Copper')]
bills=[]
def bill(x,y,z,w,*args):
 i=len(bills);title,sub,icon=copy[i];bills.append(title)
 bg,ink,spot=pal[(i*3+i//4+(3 if now else 0))%8]
 style=(i+(1 if now else 0))%4
 def printline(v,word,h,font='impact',color=ink,span=.77):
  typeface(x,y-.068,z+v*w,word,w*span,w*h,color,font)
 box(x,y,z,w,.062,w*1.54,'Copper' if i>=26 else 'Iron')
 box(x,y-.038,z,w*.925,.022,w*1.456,bg)
 if style in [0,2]:border(x,y-.053,z,w*.859,w*1.39,ink,.005)
 else:
  for s in (-1,1):box(x,y-.052,z+s*w*.655,w*.803,.005,w*.031,ink)
 top=style!=2
 printline(.438 if top else -.426,title,.215,['georgiab','impact','arialbd','georgiaz'][style])
 printline(-.422 if top else .472,sub,.098,'arialbd')
 art(x,y-.056,z,w*.99,icon,ink,spot,bg)
 if i<26:
  printline(-.596,('JUN  %02d   /   '%(3+i)) + year,.055,'courbd',span=.65)
 else:printline(-.58,'N A S H V I L L E',.047,'arialbd')
 if style==0:printline(.61,'•   MUSIC CITY   •',.051,'arialbd')

def identity(x,y,w,word):
 # fascia, lettering, inlay, face, lettering font, window message, motif
 bg,ink,line,title,font,msg,icon={
 'THE ROSE':('Wine','Rose','Brass','The Rose','georgiaz','CABARET',0),
 'STAG':('Iron','Gold','Copper','STAG','impact','LIVE BAND',1),
 'BLUE':('Iron','Ice','Steel','B L U E','georgiab','JAZZ',7),
 'VINYL':('Jade','Ivory','Gold','Vinyl','georgiaz','BUY • SELL',3) if now else ('Wine','Gold','Ivory','P A W N','impact','CASH',1),
 'VERSE':('Jade','Ivory','Brass','Verse','georgiai','COFFEE',4),
 'PAPER MOON':('Iron','Ivory','Brass','Paper Moon','timesbi','EDITIONS',5),
 'STRINGS':('Copper','Ivory','Iron','STRINGS','arialbi','REPAIRS',6),
 'TALENT':('Iron','Brass','Ivory','B O O K I N G','trebucbd','TALENT',11)}[word]
 Y=y-.258;Z=2.244;W=w-.13
 box(x,Y+.017,Z,W,.075,.708,bg)
 typeface(x,Y-.047,Z,title,W*(.58 if word!='VERSE' else .43),.383,ink,font)
 for s in (-1,1):
  u=x+s*W*.393
  if word=='STAG':
   star(u,Y-.04,Z,.17,'Gold')
   for q in range(14):ball(x+W*(q/13-.5)*.949,Y-.033,Z+s*.305,.029,'Pearl')
  elif word=='BLUE':
   for j in range(3):box(u,Y-.034,Z+(j-1)*.074,.413-.092*abs(j-1),.026,.023,ink)
   box(x,Y-.031,Z+s*.321,W-.047,.024,.015,line)
  elif word=='THE ROSE':
   art(u,Y-.028,Z,.674,icon,'Rose','Brass',bg)
   box(x,Y-.034,Z+s*.285,W-.22,.016,.017,'Brass')
  elif word=='TALENT':
   for j in range(4):box(u+.06*s*j,Y-.03,Z,.036,.017,.434-.089*j,'Brass')
   box(x,Y-.029,Z+.305*s,W-.082,.015,.034,'Brass')
  elif word=='STRINGS':
   for q in range(6):box(u,Y-.031,Z+.051*(q-2.5),.437,.015,.009,'Ivory')
   disc(u,Y-.041,Z,.117,'Iron');disc(u,Y-.046,Z,.052,'Brass')
  else:
   art(u,Y-.031,Z,.72,icon,ink,line,bg)
   box(x,Y-.029,Z+.307*s,W-.108,.018,.027,line)
 # Profile and upper story
 if word=='THE ROSE':
  for j in range(3):
   box(x,y-.008,5.871+j*.115,1.83-j*.46,.32,.158,'Wine')
   box(x,y-.184,5.92+j*.115,1.84-j*.46,.041,.03,'Rose')
  for j in range(7):star(x+(j-3)*.326,y-.586,3.207,.074,'Brass',6)
 elif word=='STAG':
  for s in [-1,1]:
   for j in range(3):box(x+.751*s,y-.089,3.974+.09*j,.783-.208*j,.104,.041,'Copper')
 elif word=='BLUE':
  for j in range(3):
   for s in [-1,1]:box(x+s*(1.184-j*.098),y-.166,4.708,.052,.098,1.822-.267*j,'Ice' if j==1 else 'Steel')
  for j in range(9):
   box(x+(j-4)*.202,y-.101,6.302,.164,.177,.34+.139*(4-abs(j-4)),'Steel')
   box(x+(j-4)*.202,y-.198,6.459+.0695*(4-abs(j-4)),.161,.033,.029,'Ice')
 elif word=='VERSE':
  for s in [-1,1]:
   beam((x+s*1.87,y,4.38),(x,y,4.984),.113,'Jade')
   beam((x+s*1.81,y,4.405),(x,y,4.405),.105,'Jade')
  for j in range(-12,13):
   h=.55-.044*abs(j)
   box(x+j*.144,y+.013,4.404+h/2,.139,.114,h,'Jade')
  typeface(x,y-.082,4.601,'ROASTERY',1.13,.147,'Ivory','trebucbd')
  box(x,y-.15,2.891,3.25,.356,.194,'Copper')
  for j in range(23):
   u=x-1.47+j*.133
   ball(u,y-.187,3.031,.112,rnd.choice(['Sage','Holly']))
   ball(u,y-.272,3.089+rnd.uniform(-.07,.07),.053,rnd.choice(['Wine','Ivory','Brass']))
  for j in range(15):disc(x+(j-7)*.256,y-.939,1.578,.132,'Jade' if j%2 else 'Ivory',24,.66)
  box(x,y-.907,1.661,3.975,.059,.164,'Jade')
 elif word=='PAPER MOON':
  for j in range(3):
   u=x+(j-1)*(w-.34)/3
   for s in (-1,1):
    box(u+.404*s,y-.089,3.386,.177,.086,.861,'Jade')
    for k in range(8):box(u+.404*s,y-.146,3.08+k*.088,.148,.033,.024,'Steel')
   box(u,y-.079,3.875,.823,.266,.063,'Ivory')
  for j in range(17):box(x+(j-8)*.193,y-.119,4.088,.08,.111,.131,'Brass')
 elif word=='VINYL':
  for j in range(-5,6):
   h=.23+.07*(5-abs(j))
   box(x+j*.18,y+.05,4.203+h/2,.18,.241,h,bg)
   box(x+j*.18,y-.09,4.208+h,.181,.062,.046,line)
  art(x,y-.182,4.42,.687,icon,ink,line,bg)
 elif word=='STRINGS':
  for s in [-1,1]:
   box(x+s*1.53,y-.122,3.51,.142,.204,1.696,'Iron')
   for j in range(6):box(x+s*1.53,y-.239,2.919+j*.212,.178,.046,.039,'Brass')
  for j in range(4):box(x,y-.024,4.825+j*.114,2.823-j*.501,.234,.122,'Copper' if j%2 else 'Iron')
 elif word=='TALENT':
  for j in range(-1,2):
   u=x+j*(w-.34)/3
   box(u,y-.093,3.872,.804,.212,.114,'Ivory')
   box(u,y-.1,2.838,.748,.206,.157,'Jade')
   for k in range(5):box(u+(k-2)*.129,y-.209,2.846,.023,.034,.134,'Brass')
  for s in [-1,1]:
   for j in range(3):box(x+s*(1.61-j*.093),y-.136,3.551,.044,.081,1.963-.248*j,'Brass')
 if word in ('BLUE','STRINGS','TALENT'):
  tone={'BLUE':'Iron','STRINGS':'Wine','TALENT':'Jade'}[word]
  box(x,y-.92,1.638,W,.061,.212,tone)
  if word=='BLUE':
   slope=Matrix.Rotation(.396,3,'X')
   box(x,y-.519,1.916,W,.855,.043,'Steel',slope)
   for j in range(10):box(x+(j-4.5)*W/9.2,y-.524,1.946,.027,.856,.029,'Iron',slope)
   box(x,y-.96,1.595,W,.027,.019,'Ice')
  elif word=='STRINGS':
   typeface(x,y-.962,1.637,'G U I T A R S     •     R E P A I R S',1.902,.089,'Ivory','trebucbd')
   for s in (-1,1):star(x+1.27*s,y-.962,1.637,.079,'Brass')
  else:
   for j in range(15):box(x+(j-7)*.218,y-.961,1.64,.03,.027,.127,'Brass')
 wx=x+w*.17
 if word in ('BLUE','VINYL','VERSE'):
  box(wx,y-.216,1.234,.437,.107,.167,bg)
  for j,c in enumerate([line,bg]):disc(wx,y-.274-j*.005,1.234,.341-.026*j,c,40,.421)
 else:
  box(wx,y-.221,1.234,.681,.062,.266,bg)
  border(wx,y-.259,1.234,.638,.227,line,.012)
 typeface(wx,y-.289,1.234,msg,.526,.114,ink,'impact' if word in ('STAG','BLUE','STRINGS') else 'trebucbd')

layout=base[base.index('for x,y,w,word'):base.index('fonts={}')]
layout=layout[:layout.index(' box(wx,y-.221')]+""" identity(x,y,w,word)
"""+layout[layout.index(' bill(wx-.192'):]
def label(x,y,z,word,size,k,font='arialbd'):typeface(x,y,z,word,.441,.064,k,font)
exec(layout)
assert len(bills)==len(copy)==len(set(bills)),bills
fonts={}
for x,y,z,word,w,h,k,font in faces_text:
 curve=b.data.curves.new('Letter','FONT')
 curve.body=word;curve.align_x='CENTER';curve.align_y='CENTER'
 if font not in fonts:fonts[font]=b.data.fonts.load('C:/Windows/Fonts/'+font+'.ttf')
 curve.font=fonts[font];curve.size=1;curve.resolution_u=3
 if k not in mats:mats[k]=b.data.materials.new(k)
 curve.materials.append(mats[k])
 ob=b.data.objects.new('Print',curve);b.context.collection.objects.link(ob)
 ob['bounds']=(x,y,z,w,h);ob.select_set(True)
b.context.view_layer.objects.active=ob
b.ops.object.convert(target='MESH')
for ob in b.context.selected_objects:
 x,y,z,w,h=ob['bounds']
 ps=[v.co for v in ob.data.vertices]
 l=min(v.x for v in ps);r=max(v.x for v in ps);t=max(v.y for v in ps);d=min(v.y for v in ps)
 sx=min(w/(r-l),1.55*h/(t-d));sz=min(h/(t-d),sx*1.32)
 for v in ps:v.xyz=Vector((x+sx*(v.x-(r+l)/2),y,z+sz*(v.y-(t+d)/2)))*2.7
 ob.data.update()
b.ops.object.join()
b.context.object.name='Typography'
b.ops.export_scene.fbx(filepath=str(out/('Signs'+year+'.fbx')),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
print('ARTWORK',year,len(bills),len(faces_text))
