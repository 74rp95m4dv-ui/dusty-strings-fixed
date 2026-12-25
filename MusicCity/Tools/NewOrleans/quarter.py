import bpy as b, random as R,json, math
from pathlib import Path
from mathutils import Vector,Matrix
from math import pi,sin,cos
root=Path(__file__).resolve().parents[1]
R.seed(23)
b.ops.wm.read_factory_settings(use_empty=True)
colors=dict(iron='202134',cream='ffebc4',slate='39435b',road='474052',stone='a28880',brick='934d43',wood='583137',water='206182',leaf='1e664e',lime='659352',gold='efad37',teal='126363',wine='793246',violet='613583',coral='d57460',mint='7ab8a4',rose='c46082',blue='6294b0',ochre='e8a14e',butter='eac991',ember='ff903b',bulb='ffcf75',pink='ff395d',ice='39ffdd',glass='30415c',wave='7bb7cb')
mats={k:b.data.materials.new(k) for k in colors}
for k,m in mats.items():m.diffuse_color=(*[(i/255)**2.2 for i in bytes.fromhex(colors[k])],1)
(root/'NewOrleans/palette.json').write_text(json.dumps(colors))
verts=[]; faces=[]; ids=[]
def flush(name):
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 ob=b.data.objects.new(name,mesh);b.context.collection.objects.link(ob)
 for k in dict.fromkeys(ids):mesh.materials.append(mats[k])
 idx={m.name:i for i,m in enumerate(mesh.materials)}
 mesh.polygons.foreach_set('material_index',[idx[k] for k in ids])
 verts.clear();faces.clear();ids.clear()
def box(x,y,z,w,d,h,c,a=0,rot=None):
 n=len(verts);M=rot if rot is not None else Matrix.Rotation(a,3,'Z')
 for i in range(8):
  X,Y,Z=M@Vector(((i%2-.5)*w,((i//2)%2-.5)*d,(i//4-.5)*h))
  verts.append((x+X,-y-Y,z+Z))
 for f in [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]:
  faces.append(tuple(n+i for i in f));ids.append(c)
def rod(p,q,r,c):
 v=Vector(q)-Vector(p);box(*((Vector(p)+Vector(q))/2),r,r,v.length,c,rot=v.to_track_quat('Z','Y').to_matrix())
def words(x,y,z,s,t,c,size):
 curve=b.data.curves.new(t,'FONT');curve.body=t;curve.align_x='CENTER';curve.align_y='CENTER';curve.size=size;curve.extrude=.012;curve.resolution_u=3
 ob=b.data.objects.new(t,curve);b.context.collection.objects.link(ob);ob.location=(x,-y,z);ob.rotation_euler=(pi/2,0,pi if s==1 else 0);curve.materials.append(mats[c])
 b.context.view_layer.objects.active=ob;ob.select_set(True);b.ops.object.convert(target='MESH');ob.select_set(False)
paint='coral mint rose blue ochre butter'.split()
names=['GUMBO','BLUE HERON','PRALINES','CANE & RYE','OYSTERS','CRESCENT JAZZ','BEIGNETS','RECORDS','BAYOU BLUES','PO BOYS','RIVER BRASS','CAFE AU LAIT','VINYL','RED BEANS']
def house(x,y,s,w,i,detail=True,cottage=False):
 col=paint[i%6];trim=['wine','teal','iron'][i%3];floors=1 if cottage else 2+(i%4==1);h=3.65*floors
 def B(dx,v,z,W,D,H,c,a=0):box(x+dx,y+s*v,z,W,D,H,c,a)
 B(0,6,h/2,w,12,h,col)
 B(0,6,h,w+.15,12.3,.26,'slate')
 B(0,-.13,h-.24,w+.16,.36,.22,'cream')
 if cottage:
  for k in (-1,1):box(x+k*w/4,y+s*6,h+.7,w*.59,13,.2,'slate',rot=Matrix.Rotation(k*.59,3,'Y'))
  for j in range(10):B(0,0,h+j*.14,w*(1-j/10),.1,.15,col)
 if not detail:
  for l in range(floors):
   for dx in (-w*.31,0,w*.31):B(dx,-.05,l*3.65+1.68,1.55,.12,2.35,R.choice(['glass','glass','ember']))
  return
 for l in range(floors):
  z=l*3.65
  for j in [-1,0,1]:
   dx=j*w*.32
   B(dx,-.06,z+1.55,1.64,.15,2.87,'cream')
   B(dx,-.15,z+1.53,1.44,.08,2.64,'glass' if (i+j+l)%3==0 else 'ember')
   for k in [-1,1]:
    B(dx+k*.99,-.12,z+1.56,.43,.13,2.7,trim)
    for m in range(9):B(dx+k*.99,-.205,z+.49+m*.26,.39,.05,.047,'slate')
   B(dx,-.21,z+1.54,.06,.07,2.72,'wood')
   for m in [.65,1.78,2.42]:B(dx,-.21,z+m,1.49,.07,.072,'wood')
   B(dx,-.22,z+.38,1.47,.09,.53,trim)
   B(dx,-.17,z+3,1.84,.26,.15,'cream')
  if l:
   B(0,-.91,z,w,2,.17,'iron')
   for m in [.16,.86,1.02]:B(0,-1.86,z+m,w,.065,.065,'iron')
   for m in range(32):
    dx=(m-15.5)*w/32
    B(dx,-1.86,z+.52,.038,.043,1,'iron')
    if m%2==0:
     for k in [-1,1]:rod((x+dx,y-1.86*s,z+.51),(x+dx+w/32,y-1.86*s,z+.51+k*.32),.034,'iron')
   for dx in [-w*.32,0,w*.32]:
    B(dx,-1.84,z+1,1,.29,.21,'leaf')
    for k in range(6):B(dx-.42+k*.16,-1.92,z+1.14,.12,.18,R.uniform(.1,.28),R.choice(['pink','rose','lime']))
 for dx in [-w*.47,w*.47]:
  B(dx,-1.84,h/2,.105,.105,h,'iron')
  for l in range(floors):
   z=l*3.65
   for m in [.32,2.96,3.4]:B(dx,-1.84,z+m,.21,.21,.13,'iron')
   rod((x+dx,y-1.84*s,z+2.82),(x+dx*.79,y-1.84*s,z+3.55),.081,'iron')
 B(0,-.95,h-.39,w,2.24,.14,trim)
 B(0,-1.89,3.19,w*.79,.16,.75,'gold')
 B(0,-1.99,3.19,w*.79-.09,.07,.66,trim)
 words(x,y-2.04*s,3.19,s,names[i],['bulb','ice','pink'][i%3],.65)
 for j in range(12):B((j-5.5)*w/12,-2.02,3.57,.063,.08,.09,'bulb')
 flush('House%02d'%i)
box(0,0,-.25,390,280,.45,'road')
box(145,0,.01,100,280,.08,'water')
for j in range(500):box(R.uniform(97,194),R.uniform(-140,140),.06,.055,R.uniform(.2,5),.01,'wave')
for s in [-1,1]:
 for i in range(7):house((i-3)*8,5.6*s,s,7.96,i+7*(s==1))
 for i in range(56):
  for j in range(3):box(i-27.5,s*(2.85+j*.87),.035,.986,.86,.12,'stone')
 for i in range(14):box(i*4-26,2.28*s,.075,3.96,.18,.16,'cream')
for y in range(-120,121,40):
 for x in range(-180,85,10):
  if -35<x<35 and y==0:continue
  if x%60==30 or (y==0 and x>30):continue
  for s in [-1,1]:house(x,y+s*5.6,s,9.82,R.randrange(18),False,abs(y)==40 or x>42)
 flush('Ward'+str(y).replace('-','S'))
for x in [-24,-12,0,12,24]:
 for i in range(21):
  t=i/20;y=-3.8+7.6*t;z=4.2+(t-.5)**2*6
  box(x,y,z,.072,.09,.14,['bulb','violet','lime','gold'][i%4])
  if i:rod(last,(x,y,z),.024,'iron')
  last=(x,y,z)
for x in [-27,-17,-7,7,17,27,41,55,69,83]:
 for s in [-1,1]:
  y=s*(2.55 if x<30 else 8)
  box(x,y,1.53,.095,.095,3,'iron')
  for z,w,c in [(.32,.23,'iron'),(2.92,.4,'iron'),(3.22,.31,'bulb'),(3.55,.48,'iron'),(3.65,.21,'iron')]:box(x,y,z,w,w,.55 if z in (.32,3.22) else .15,c)
for x in [-34,35,46,57,68,79,90]:
 for s in [-1,1]:
  y=s*13
  box(x,y,2,.57,.62,4,'wood')
  for j in range(17):
   a=R.random()*6.28;p=(x+cos(a)*R.uniform(1,4),y+sin(a)*3,R.uniform(3.6,6.6))
   rod((x,y,2),p,.22,'wood');box(*p,3.4,2.6,1.9,R.choice(['leaf','leaf','lime']),a)
   box(p[0],p[1],p[2]-1,.14,.17,2.6,'leaf')
box(65,0,.02,59,20,.08,'stone')
for j in range(19):box(65,j-9,.069,59,.069,.01,'brick')
for j in range(31):box(35+2*j,0,.071,.07,20,.01,'brick')
for j in range(41):box(94,j-20,.63,.13,.12,1.28,'iron')
box(94,0,1.21,.13,40,.08,'iron')
# bandstand
box(43,-5,.32,10,5,.64,'wood')
for x in [38.3,47.7]:
 for y in [-7,-3]:box(x,y,2.34,.16,.16,4.6,'cream')
for i in range(22):
 box(37.75+i*.5,-5,4.67,.51,6,.24,['cream','teal'][i%2])
box(43,-2.12,4.14,9,.21,.94,'wine')
words(43,-1.99,4.14,-1,'SECOND  LINE  SOCIAL','bulb',.72)
# musicians face +Y
for i,x in enumerate([39.6,41.8,44,46.2]):
 y=-4.1
 for k in [-1,1]:
  rod((x+k*.18,y,.7),(x+k*.11,y,1.52),.14,'iron')
  rod((x+k*.23,y,1.97),(x+k*.29,y+.29,1.7),.13,'cream')
  rod((x+k*.29,y+.29,1.7),(x+k*.09,y+.47,2.08 if i!=3 else 1.59),.1,'brick')
 box(x,y,1.76,.47,.3,.66,['violet','teal','wine','blue'][i])
 box(x,y,2.22,.31,.29,.36,'wood' if i%2 else 'brick')
 box(x,y,2.43,.52,.52,.067,'cream');box(x,y,2.52,.34,.35,.16,'cream')
 if i==3:
  box(x,y+.41,1.43,.67,.47,.35,'wine');box(x,y+.41,1.62,.69,.51,.05,'cream')
 else:
  length=[.84,1.22,.65][i]
  for h in [0,-.1]:box(x,y+length/2,2.14+h,.043,length,.04,'gold')
  if i==2:
   pts=[(x+.49*cos(j*pi/8),y+.26,2+.61*sin(j*pi/8)) for j in range(17)]
   for p,q in zip(pts,pts[1:]):rod(p,q,.104,'gold')
  for j in range(6):
   w=(.09+.04*j)*(2.2 if i==2 else 1)
   box(x+(.4 if i==2 else 0),y+length+j*.035,2.14+(.56 if i==2 else 0),w,.04,w,'gold')
flush('Social')
b.ops.export_scene.fbx(filepath=str(root/'NewOrleans/Bend.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
