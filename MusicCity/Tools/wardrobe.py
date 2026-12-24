"""Generate low-poly street characters. Local +X faces forward, hip at origin."""
from pathlib import Path
import json
exec((Path(__file__).parent/'people.py').read_text(encoding='utf-8-sig').split('for style in')[0])
pi=math.pi
def oval(x,y,z,rx,ry,rz,k):
 start=len(verts);ball(x,y,z,rx,k)
 for j in range(start,len(verts)):
  a,c,d=verts[j]
  verts[j]=(a,y*2.7+(c-y*2.7)*ry/rx,z*2.7+(d-z*2.7)*rz/rx)
def hat(style):
 if style=='Western':
  roundel(.395,.158,.009,'Hat',1.08)
  roundel(.44,.099,.046,'Hat')
  roundel(.416,.102,.012,'Leather')
  for s in (-1,1):oval(0,s*.132,.409,.098,.026,.017,'Hat')
  ball(.104,0,.416,.011,'Metal')
 if style=='Cap':
  roundel(.399,.11,.034,'Accent')
  box(.123,0,.38,.112,.169,.014,'Hat')
  box(.108,0,.407,.014,.053,.031,'Ivory')
  ball(0,0,.45,.014,'Hat')
 if style=='Knit':
  oval(-.008,0,.414,.113,.115,.08,'Accent')
  roundel(.394,.115,.021,'Hat')
  ball(-.015,0,.493,.031,'Hat')
 if style=='Brim':
  roundel(.388,.155,.01,'Hat')
  roundel(.423,.099,.036,'Hat')
  roundel(.411,.101,.013,'Accent')
 if style=='Trilby':
  roundel(.387,.132,.009,'Hat')
  roundel(.42,.099,.039,'Hat',1.08)
  roundel(.403,.102,.011,'Leather',1.08)
  beam((.02,.099,.404),(-.03,.11,.467),.013,'Accent')
def locks(kind,k):
 if kind=='Shaved':return
 oval(-.019,0,.384,.103,.111,.072,k)
 if kind in ('Waves','Curls','Coils'):
  for j in range(11):
   a=j*pi*2/11
   ball(-.016+.092*math.cos(a),.093*math.sin(a),.379+.012*math.cos(4*a),.042 if kind=='Curls' else .032,k)
  if kind=='Coils':
   for s in (-1,1):ball(-.015,s*.093,.426,.057,k)
 if kind in ('Waves','Long','Braids','Bob'):
  oval(-.087,0,.304,.051,.108,.112 if kind=='Bob' else .148,k)
  for s in (-1,1):
   oval(-.016,s*.089,.306,.055,.029,.084 if kind=='Bob' else .117,k)
   if kind=='Braids':
    for j in range(6):ball(.036+j*.012,s*.087,.304-j*.026,.022,k)
    ball(.101,s*.087,.141,.018,'Accent')
 if kind in ('Bun','Pony'):
  ball(-.097,0,.414,.062,k)
  if kind=='Pony':oval(-.119,0,.324,.042,.053,.115,k)
 if kind=='Quiff':oval(.042,.009,.409,.084,.099,.055,k)
def face(style):
 for s in (-1,1):
  ball(.095,.038*s,.324,.012,'Ink')
  ball(.105,.038*s,.328,.0036,'Ivory')
  beam((.096,.026*s,.35),(.089,.057*s,.346),.009,'Hair')
  if style in ('Glasses','Shades'):
   box(.108,.044*s,.323,.013,.074,.05,'Ink')
   box(.116,.044*s,.323,.005,.061,.036,'Glass' if style=='Shades' else 'Skin')
   box(.12,.045*s,.326,.006,.026 if style=='Shades' else .014,.007 if style=='Shades' else .017,'Ivory' if style=='Shades' else 'Ink')
   beam((.109,.081*s,.332),(-.012,.101*s,.33),.009,'Ink')
  if style in ('Beard','Stache'):beam((.11,.001*s,.294),(.095,.038*s,.282),.017,'Hair')
  if style=='Beard':beam((.008,.092*s,.336),(.054,.064*s,.273),.036,'Hair')
  if style=='Earrings':ball(-.005,s*.109,.284,.014,'Metal')
 if style in ('Glasses','Shades'):box(.109,0,.331,.009,.033,.01,'Ink')
 if style=='Beard':oval(.055,0,.267,.056,.083,.052,'Hair')
 ball(.106,0,.307,.014,'Skin')
 for s in (-1,1):beam((.099,0,.277),(.099,s*.019,.281),.005,'Leather')
def outfit(wear):
 if wear in ('Denim','Jacket','Suit','Western'):
  box(.091,0,.113,.008,.076,.182,'Ivory')
  for s in (-1,1):
   beam((.072,s*.065,.209),(.098,s*.028,.135),.029,'Accent')
   box(.07,s*.068,.099,.012,.041,.034,'Coat')
   box(.079,s*.066,.118,.014,.047,.011,'Accent')
  if wear=='Suit':
   box(.097,0,.149,.009,.024,.111,'Hat')
   ball(.1,0,.2,.017,'Hat')
  if wear=='Western':
   roundel(.209,.092,.017,'Hat')
   beam((.085,-.041,.216),(.106,.015,.162),.034,'Hat')
 elif wear=='Apron':
  box(.094,0,.083,.016,.142,.218,'Accent')
  box(.104,0,.052,.01,.095,.069,'Leather')
  for s in (-1,1):beam((.09,.062*s,.174),(0,.061*s,.22),.023,'Accent')
 elif wear in ('Stripe','Plaid','Varsity'):
  for j in range(3 if wear!='Varsity' else 1):roundel(.076+j*.046,.117,.009,'Accent',.79)
  if wear=='Plaid':
   for y in (-.054,0,.054):box(.088 if not y else .078,y,.122,.014,.012,.172,'Ivory')
  if wear=='Varsity':box(.089,.038,.161,.017,.059,.057,'Ivory')
 elif wear=='Hood':
  oval(-.077,0,.2,.064,.114,.072,'Coat')
  box(.089,0,.067,.024,.12,.062,'Accent')
  for s in (-1,1):beam((.077,.025*s,.216),(.098,.025*s,.135),.009,'Ivory')
 else:
  oval(.089,0,.136,.014,.061,.061,'Ink')
  oval(.101,0,.136,.006,.023,.023,'Accent')
  box(.1,0,.063,.012,.106,.012,'Ivory')
def gear(item):
 if item=='Case':
  for y in (-.075,.075):beam((-.119,y,.089),(.061,y,.212),.019,'Leather')
  oval(-.123,-.015,.057,.044,.124,.132,'Leather')
  oval(-.123,.017,.189,.043,.097,.101,'Leather')
  beam((-.125,.021,.232),(-.139,.102,.541),.067,'Leather')
  box(-.139,.105,.536,.074,.082,.104,'Leather')
  for z,y in ((.035,-.033),(.173,.008),(.501,.097)):box(-.166,y,z,.016,.043,.036,'Metal')
 if item=='Pack':
  box(-.11,0,.118,.088,.159,.183,'Accent')
  box(-.161,0,.092,.034,.129,.086,'Hat')
  box(-.181,0,.116,.008,.116,.012,'Metal')
  for y in (-.065,.065):beam((-.131,y,.131),(.069,y,.206),.023,'Hat')
 if item=='Camera':
  for y in (-.069,.069):beam((.028,y,.218),(.113,y*.7,.114),.011,'Leather')
  box(.117,0,.112,.062,.134,.089,'Ink')
  box(.124,0,.159,.056,.057,.018,'Metal')
  ball(.153,0,.114,.042,'Glass')
  ball(.184,0,.115,.02,'Ink')
 if item=='Satchel':
  beam((.064,-.074,.2),(.102,.065,.057),.022,'Leather')
  box(.074,.071,.03,.074,.112,.113,'Hat')
  box(.118,.071,.061,.02,.112,.048,'Leather')
  box(.128,.071,.041,.014,.021,.021,'Metal')
 if item=='Cans':
  for s in (-1,1):
   oval(.001,s*.108,.316,.054,.026,.055,'Ink')
   oval(.001,s*.131,.316,.032,.009,.033,'Accent')
   beam((-.005,s*.111,.339),(-.009,s*.078,.452),.019,'Ink')
  box(-.009,0,.453,.02,.171,.017,'Ink')
 if item=='Scarf':
  roundel(.214,.109,.026,'Accent')
  box(.097,.024,.151,.025,.057,.123,'Accent')
  box(.113,.024,.104,.009,.059,.014,'Ivory')
specs="""Picker Western Long Western Earrings Case
Engineer Jacket Quiff None Glasses Cans
Photographer Denim Bob Brim Plain Camera
Barista Apron Bun None Earrings None
Manager Suit Shaved Trilby Stache Satchel
Drummer Stripe Coils None Plain None
Student Hood Pony Cap Plain Pack
Fiddler Plaid Braids None Earrings None
Regular Varsity Shaved Cap Beard None
Writer Jacket Curls None Glasses Satchel
Singer Denim Waves None Shades None
Roadie Record Shaved Knit Beard None
Rancher Western Shaved Western Stache None
Visitor Stripe Bob None Glasses Camera
Producer Suit Quiff None Shades None
Collector Record Curls None Plain Cans
Painter Apron Pony None Glasses None
Courier Varsity Shaved None Plain Pack
Bassist Plaid Shaved Western Beard Case
Stylist Stripe Bun None Shades Scarf
Poet Jacket Bob Knit Glasses Scarf
Session Denim Braids Brim Plain None
Skater Hood Shaved Cap Shades None
Dancer Record Coils None Earrings Satchel""".splitlines()
for row in specs:
 name,wear,hair,cap,expression,bag=row.split()
 roundel(.104,.115,.109,'Coat',.77)
 roundel(.014,.111,.023,'Leather',.77)
 box(.088,0,.015,.013,.052,.028,'Metal')
 roundel(.222,.055,.036,'Skin')
 ball(.003,0,.317,.107,'Skin')
 for s in (-1,1):ball(-.009,s*.097,.304,.021,'Skin')
 locks(hair,'Hair');face(expression);hat(cap);outfit(wear);gear(bag)
 group(name)
for i in range(3):
 ball(0,0,0,.042,'Coat')
 beam((0,0,0),(0,0,-.117),.076,'Coat')
 beam((0,0,-.104),(.032,0,-.195),.062,'Skin' if i==0 else 'Coat')
 box(.009,0,-.113 if i==0 else -.149,.078,.079,.021,'Accent')
 if i==2:box(0,0,-.045,.081,.081,.017,'Ivory')
 ball(.036,0,-.207,.036,'Skin')
 group('Sleeve'+str(i))
for i in range(3):
 box(0,0,-.062,.082,.077,.142,'Jeans')
 box(.019,0,-.138,.128,.084,.048,'Shoe')
 box(.019,0,-.161,.129,.085,.013,'Leather' if i==0 else 'Ivory')
 if i==0:
  box(0,0,-.092,.092,.085,.068,'Shoe')
  box(0,0,-.067,.096,.086,.012,'Metal')
 else:
  box(0,0,-.109,.095,.083,.036,'Shoe')
  for j in range(3):box(.048+.012*j,0,-.112,.006,.057,.01,'Ivory')
  if i==2:box(0,0,-.049,.088,.08,.051,'Jeans')
 group('Foot'+str(i))
# Add faces, hair and costume details to the figures already joined into the venue meshes.
for year in ('1990','2025'):
 rng=random.Random(int(year))
 for i,(x,y,z,a,s,brim) in enumerate(json.loads((out/('Patrons'+year+'.json')).read_text())):
  start=len(verts);first=len(keys)
  hk=rng.choice(['Chestnut','Ink','Honey','Silver','Rust'])
  accent=rng.choice(['Sea','Rust','Honey','Ivory','Berry'])
  if not brim:locks(rng.choice(['Waves','Pony','Curls','Bob','Braids','Bun','Coils','Quiff']),hk)
  else:
   oval(-.064,0,.28,.048,.095,.073,hk)
   roundel(.337,.113,.012,accent)
  for side in (-1,1):
   ball(.104,.039*side,.323,.012,'Ink')
   beam((.105,0,.278),(.103,side*.021,.282),.006,'Leather')
   if i%4==1:
    box(.111,.042*side,.323,.017,.075,.043,'Ink')
    box(.122,.047*side,.331,.005,.026,.006,'Ivory')
   if i%5==2:ball(-.013,side*.105,.296,.015,'Metal')
  if i%4==1:box(.116,0,.33,.015,.037,.011,'Ink')
  if i%5==3:oval(.053,0,.267,.061,.089,.051,hk)
  if i%4==0:gear('Pack')
  if i%4==1:
   for j in range(3):roundel(.075+.041*j,.136,.008,accent)
  if i%4==2:
   roundel(.227,.13,.021,accent)
   box(.13,.038,.153,.024,.056,.137,accent)
  if i%4==3:
   for side in (-1,1):beam((.121,.04*side,.157),(.031,.109*side,.23),.025,accent)
   box(.134,0,.092,.022,.139,.147,accent)
  for j in range(first,len(keys)):
   if keys[j] in ('Accent','Hat'):keys[j]=accent
  R=Matrix.Rotation(a-pi/2,3,'Z')
  for j in range(start,len(verts)):
   pt=Vector(verts[j]);pt.z+=.253*2.7
   if i%4==0 and pt.x<-.10*2.7 and pt.z<.46*2.7:pt.x-=.033*2.7
   verts[j]=tuple(Vector((x,y,z))*2.7+s*(R@pt))
 group('Patrons'+year)
b.ops.export_scene.fbx(filepath=str(out/'Neighbors.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
(out/'Wardrobe.json').write_text(json.dumps([row.split() for row in specs],indent=2))

