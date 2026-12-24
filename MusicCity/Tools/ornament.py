import bpy as b, random, math
from mathutils import Vector,Matrix
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
rnd=random.Random(232)
out=Path(__file__).resolve().parents[1]/'SourceArt'
mats={}
verts=[];faces=[];keys=[]
def solid(ps,fs,k):
 n=len(verts);verts.extend([tuple(v*2.7) for v in ps])
 for f in fs:faces.append(tuple(i+n for i in f));keys.append(k)
def box(x,y,z,w,d,h,k,rot=Matrix.Identity(3)):
 ps=[Vector((x,y,z))+rot@Vector((a*w*.5,t*d*.5,c*h*.5)) for c in (-1,1) for a,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 solid(ps,[(3,2,1,0),(4,5,6,7)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)],k)
def beam(a,b,w,k):
 a,b=Vector(a),Vector(b)
 box(*((a+b)*.5),w,w,(b-a).length,k,(b-a).to_track_quat('Z','Y').to_matrix())
def ball(x,y,z,r,k):
 ps=[Vector((x+r*math.cos(i*math.pi/4)*math.cos(j),y+r*math.sin(i*math.pi/4)*math.cos(j),z+r*math.sin(j))) for j in [-1.54,-.48,.48,1.54] for i in range(8)]
 solid(ps,[(j+i,j+(i+1)%8,j+(i+1)%8+8,j+i+8) for i in range(8) for j in (0,8,16)],k)
def group(name):
 mesh=b.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces);mesh.update()
 names=sorted(set(keys))
 for k in names:
  if k not in mats:mats[k]=b.data.materials.new(k)
  mesh.materials.append(mats[k])
 for f,k in zip(mesh.polygons,keys):f.material_index=names.index(k)
 ob=b.data.objects.new(name,mesh);b.context.collection.objects.link(ob)
 verts.clear();faces.clear();keys.clear()
def railing(a,b,n,high=.46):
 a,b=Vector(a),Vector(b)
 for h in (.055,high*.8,high):
  dz=Vector((0,0,h));beam(a+dz,b+dz,.03,'Brass' if h==high else 'Iron')
 for i in range(n+1):
  p=a.lerp(b,i/n);beam(p,p+Vector((0,0,high)),.038 if i%4==0 else .018,'Iron')
def plant(x,y,z,r=.19):
 box(x,y,z+.11,r*1.6,r*1.6,.22,'Copper')
 box(x,y,z+.215,r*1.78,r*1.78,.044,'Brass')
 for j in range(10):
  ball(x+r*rnd.uniform(-.6,.6),y+r*rnd.uniform(-.6,.6),z+.28+r*rnd.random(),r*rnd.uniform(.44,.8),rnd.choice(['Sage','Holly']))
def strand(a,b,n,dip):
 for i in range(n+1):
  p=Vector(a).lerp(Vector(b),i/n);p.z-=4*dip*i/n*(1-i/n)
  if i:beam(prev,p,.013,'Iron')
  ball(p.x,p.y,p.z-.038,.043,'Pearl');prev=p
for x,w,z,key in [(3.229,2.77,5.29,'Rose'),(6.044,2.71,4.28,'Gold'),(8.799,2.72,5.74,'Ice')]:
 for j in range(14):
  box(x-w*.46+w*.92*j/13,-2.577,z-.19,.089,.171,.177,'Ivory')
 box(x,-2.64,z+.137,w,.044,.034,key)
 for i in [-1,1]:
  box(x+i*(w/2-.105),-2.563,(z+2.66)/2,.07,.084,z-2.66,'Copper')
 if key=='Gold':continue
 box(x,-2.771,2.97,w-.24,.566,.074,'Iron')
 railing((x-w*.43,-3.044,3),(x+w*.43,-3.044,3),18)
 for i in (-1,1):
  u=x+i*w*.43
  railing((u,-3.044,3),(u,-2.5,3),4)
  plant(x+i*.776,-2.864,3.01,.131)
  beam((u,-2.55,2.63),(u,-3.03,2.965),.062,'Iron')
 for i in range(13):ball(x-1.125+i*.188,-3.059,2.96,.035,key)
for i in range(22):
 ball(1.923+i*.125,-3.617,1.65,.036,'Pearl')
for i in range(2):
 x=10.233+i*.37
 box(x,1.834,2.887,.048,.054,5.42,'Iron')
for i in range(33):box(10.419,1.834,.34+i*.17,.38,.032,.034,'Iron')
for z in (2.11,5.606):
 box(10.438,1.51,z,.58,1.68,.07,'Iron')
 railing((10.72,.68,z),(10.72,2.34,z),12)
for j in range(16):
 box(10.222,-2.31+j*.312,5.529,.16,.109,.21,'Ivory')
group('Balconies')
for side in (-1,1):
 x=8.799+side*1.108
 railing((x,-2.294,6.251),(x,2.438,6.251),32)
 for y in (-1.57,1.63):plant(x-side*.175,y,5.999,.2)
 railing((7.69,.072+side*2.36,6.251),(9.906,.072+side*2.36,6.251),16)
 strand((7.799,.091+side*2,7.435),(9.799,.091+side*2,7.435),7,.139)
for y in [-1.2,1.17]:
 box(9.54,y,6.297,.07,.07,.611,'Iron')
 box(9.54,y,6.603,.47,.47,.049,'Copper')
 ball(9.54,y,6.714,.069,'Pearl')
for x in (-5.108,-1.342):
 box(x,17.852,6.33,.058,.046,12.04,'Gold')
group('RoofGarden')
for i in (-1,1):
 for j in range(13):ball(19.192+i*2.972,-3.84+j*.155,2.998-1.2,.046,'Gold')
 for j in range(23):ball(19.192-2.46+j*.224,-3.387,3.281+i*.445,.037,'Pearl')
 for j in range(5):
  x=19.192+i*(1.322+.23*j)
  box(x,-2.947,4.52,.045,.05,1.75-.185*j,'Brass')
for x in (16.47,21.86):plant(x,-3.43,.18,.27)

for i in range(3):
 for j in range(16):
  ball(16.643+j*.343,-3.75+i*.682,1.714,.042,'Pearl')
group('Marquee')
for side in (-1,1):
 for k in range(41):
  x=(k-20)*.19025
  z=2.513*(1-(x/3.812)**2)+.338
  ball(29.37+x,5.5+side*1.239,z,.056,'Gold')
 box(29.37,5.5+side*1.337,.228,10.128,.036,.049,'Rose')
 for j in range(5):
  x=29.37+(j-2)*.761
  z=2.513*(1-((j-2)*.761/3.812)**2)+.215
  if side==1:strand((x,4.261,z),(x,6.739,z),9,.185)
 for i in range(30):ball(29.521+side*1.64,-11.958+i*.222,2.616,.045,'Pearl')
 for j in range(3):
  x=29.521+side*1.43;y=-11.19+2.12*j
  plant(x,y,2.708,.158)
for i in range(22):
 y=-18.896+i*1.738
 if any(y<t<y+1.738 for t in [-12.263,-6.211,4.15,5.5,6.85,12.435,17.116]):continue
 if min(abs(y-t) for t in (-12.263,-6.211,12.435,17.116))<.64:continue
 for h in (.25,.427):
  for j in range(5):
   f=j/4;p=(25.474,y+f*1.738,h-.42*f*(1-f))
   if j:beam(prev,p,.025,'Iron')
   prev=p
for z in (.364,1.524):
 for j in range(25):
  a=math.pi*j/24
  x=29.521-1.594*math.cos(a);y=-11.807-1.594*math.sin(a)
  box(x,y,z+.18,.031,.031,.366,'Ivory')
  if j:
   for h,k in ((.36,'Copper'),(.175,'Ivory')):
    beam((px,py,z+h),(x,y,z+h),.046,k)
  px,py=x,y
 for i in (-1,1):
  for j in range(16):
   a=math.tau*j/16;b2=math.tau*(j+1)/16
   def arc(t):return (29.521+i*1.672,-11.65+.198*math.cos(t),z+.246+.198*math.sin(t))
   beam(arc(a),arc(b2),.085,'Ivory' if j%4==0 else 'Rose')
for j in range(7):
 x=28.651+j*.29
 box(x,-11.612,.948,.24,.068,.469,'Gold')
 box(x,-11.659,.958,.02,.034,.47,'Iron')
for i in (-1,1):
 box(29.521+i*.471,-11.93,1.717,.419,.492,.402,'Copper')
 for j in range(3):box(29.521+i*.471,-12.157,1.571+j*.143,.439,.046,.046,'Brass')
for j in range(10):
 x=29.52+j*.066
 box(x,-12.878+math.sin(j*.51)*.078,2.377-j*.012,.078,.049,.293,'Holly' if j<3 else 'Copper')
group('RiverLights')
for x in range(-18,19,12):
 for y in (-16.5,-5.5,5.5,16.5):
  for i in (-1,1):
   for j in (-1,1):
    u=x+3.54*i;v=y+1.165*j
    box(u,v,.005,.454,.27,.018,'Iron')
    for k in range(8):box(u-.193+.055*k,v,.017,.019,.235,.012,'Steel')
    box(x+2.655*i,y+j*1.289,.004,2.442,.048,.012,'Ivory')
   for k in range(7):box(x+(.42+k*.536)*i,y,.029,.065,.054,.023,'Gold')
for x in (-12,0,12,24):
 for y in (-5.5,5.5,-16.5):
  for side in (-1,1):
   u=x-1.62*side;v=y+side*1.622
   box(u,v,1.053,.045,.045,1.79,'Iron')
   box(u,v,1.88,.78,.061,.199,'Holly')
   box(u,v,1.66,.061,.81,.199,'Holly')
   for j in (-1,1):
    box(u,v,1.88+j*.077,.75,.067,.012,'Ivory')
    box(u,v,1.66+j*.077,.067,.78,.012,'Ivory')
   ball(u,v,2.025,.059,'Brass')
group('Streetwork')
for j in (-1,1):
 x=-18.6+j*1.73
 for i in (-1,1):
  u=x+i*.649
  box(u,-12.34,3.23,.327,.093,1.241,'Holly')
  for k in range(12):box(u,-12.399,2.717+k*.093,.272,.048,.037,'Sage')
 for k in range(3):plant(x+(k-1)*.33,-12.479,2.59,.132)
 railing((-18.6+j,-13.434,.574),(-18.6+j*2.94,-13.434,.574),15,.5)
 strand((-18.6+j,-13.58,2.386),(-18.6+j*2.94,-13.58,2.386),8,.17)
 ball(-18.6+j*.69,-12.524,1.829,.112,'Pearl')
 box(-18.6+j*.69,-12.39,1.829,.08,.27,.088,'Brass')
 plant(-18.6+j*.743,-14.267,.18,.165)
for k in range(13):
 box(-18.6,-13.526+.096*k,2.532+.022*k,6.57,.033,.058,'Holly')
group('Porch')
for x in (-20.8,-19.67,-18.5,-17.33,-16.16):
 box(x,-12.974,3.838,.912,.226,.131,'Ivory')
 for i in (-1,1):box(x+i*.371,-12.996,3.746,.088,.167,.17,'Copper')
for j in (0,1):plant(-16.417-j*.498,-13.45,2.192,.138)
for j in range(8):
 box(-18.315+(j%4)*.278,-12.97,.85+(j//4)*.225,.254,.142,.21,'Steel')
 box(-18.315+(j%4)*.278,-13.051,.88+(j//4)*.225,.155,.031,.036,'Iron')
group('Tenement')
for x in (-9.941,-5.963):
 box(x,-3.596,1.494,.049,.049,2.632,'Iron')
 for j in range(4):plant(x,-2.15-j*.426,.18,.176)
 strand((x,-3.596,2.8),(x,-1.6,3.36),7,.2)
strand((-9.941,-3.596,2.8),(-5.963,-3.596,2.8),15,.39)
for x in (-4.93,-2.516):
 plant(x,-1.955,.18,.247)
for j in range(3):
 x=-4.77+j*1.099
 beam((x,-1.602,2.792),(x,-2.066,2.925),.042,'Iron')
 box(x,-2.066,2.916,.244,.213,.076,'Iron')
 ball(x,-2.066,2.86,.062,'Pearl')
group('Songwriters')
for x in (-12,0,12,24):
 for y in (-5.5,5.5,-16.5):
  for side in (-1,1):
   u=x-1.62*side;v=y+side*1.622
   for r in (-1,1):
    for ang,word,pos in [(0,{-5.5:'BROADWAY',5.5:'UNION ST',-16.5:'SOUTH ST'}[y],(u,v-.037*r,1.88)),(1,{-12:'16TH AVE',0:'8TH AVE',12:'4TH AVE',24:'1ST AVE'}[x],(u+.037*r,v,1.66))]:
     curve=b.data.curves.new('Road','FONT');curve.body=word;curve.align_x='CENTER';curve.align_y='CENTER';curve.size=.113;curve.materials.append(mats['Ivory'])
     ob=b.data.objects.new('Letter',curve);b.context.collection.objects.link(ob);ob.location=Vector(pos)*2.7;ob.scale=(2.7,)*3;ob.rotation_euler=(math.pi/2,0,math.pi*ang/2+(math.pi if r<0 else 0));ob.select_set(True)
b.context.view_layer.objects.active=ob
b.ops.object.convert(target='MESH')
b.ops.object.join()
b.context.object.name='Lettering'
b.ops.export_scene.fbx(filepath=str(out/'Ornament.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)

