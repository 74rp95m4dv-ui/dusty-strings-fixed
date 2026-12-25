"""Run with Blender 5.3. Local facade coordinates face south, rotated for odd addresses."""
from pathlib import Path
import json
exec((Path(__file__).parent/'ornament.py').read_text(encoding='utf-8-sig').split('def railing')[0])
fonts=[b.data.fonts.load('C:/Windows/Fonts/'+s+'.ttf') for s in ('impact','georgiab','georgiaz','arialbd')]
pick=rnd.choice
def word(x,y,z,w,h,t,k,f=0,side=0):
 c=b.data.curves.new('lettering','FONT');c.body=t;c.align_x='CENTER';c.align_y='CENTER';c.font=fonts[f];c.extrude=.006;c.resolution_u=4
 ob=b.data.objects.new('type',c);b.context.collection.objects.link(ob)
 mesh=b.data.meshes.new_from_object(ob.evaluated_get(b.context.evaluated_depsgraph_get()))
 xs=[v.co.x for v in mesh.vertices];ys=[v.co.y for v in mesh.vertices]
 def xyz(v):
  a=(v.x-(maxx+minx)/2)*min(w/(maxx-minx),1.6*h/(maxy-miny));q=(v.y-(maxy+miny)/2)*h/(maxy-miny)
  return Vector((x+a,y-v.z,z+q) if not side else (x+side*v.z,y+side*a,z+q))
 minx,maxx,miny,maxy=min(xs),max(xs),min(ys),max(ys)
 solid([xyz(v.co) for v in mesh.vertices],[tuple(f.vertices) for f in mesh.polygons],k)
 b.data.objects.remove(ob,do_unlink=True);b.data.meshes.remove(mesh);b.data.curves.remove(c)
def shift(name,x,y,s):
 verts[:]=[(x*2.7+s*a,y*2.7+s*b,c) for a,b,c in verts]
 group(name)
north=[
('428','LEGENDS','CORNER','Brick','Amber',2,2.65,'MUSIC',1),
('422',"Tootsie's",'ORCHID LOUNGE','Orchid','Pink',3,2.46,'ORCHID',2),
('420','SECOND','FIDDLE','Clay','Red',2,1.94,'FIDDLE',0),
('418',"LAYLA'S",'HONKY TONK','Sand','Mint',2,1.97,'LIVE',1),
('416B',"Robert's",'WESTERN WORLD','Brick','Red',3,2.36,'BOOTS',2),
('412','THE STAGE','ON BROADWAY','Coal','Amber',3,2.73,'STAGE',0),
('410','BIG TIME','BOOTS','Cream','Pink',3,2.12,'BOOTS',0),
('408','LUCKY','BASTARD','Plum','Mint',3,2.08,'LUCKY',1),
('400','WHISKEY ROW','DIERKS BENTLEY\'S','Brick','Pearl',4,2.95,'ROW',0)]
south=[
('421',"AJ'S",'GOOD TIME BAR','Brick','Mint',4,3.54,'AJ’S',0),
('419','BOOGIE BAR','HANK WILLIAMS JR.','Black','Red',3,3.47,'BOOGIE',0),
('411','FRIENDS','IN LOW PLACES','Clay','Amber',4,5.36,'FRIENDS',1),
('409',"NUDIE'S",'HONKY TONK','Wine','Pink',3,3.88,'NUDIES',2),
('401','MERCHANTS','BISTRO','Brick','Pearl',3,5.01,'BISTRO',1)]
def guest(*args):pass
def rail(w,y,z):
 for i in range(int(w*7)+1):box(-w/2+w*i/int(w*7),y,z+.21,.023,.025,.42,'Coal')
 for t in [.06,.36,.44]:box(0,y,z+t,w,.036,.032,'Gold' if t==.44 else 'Coal')
def facade(data,w):
 addr,title,sub,wall,k,n,_,blade,font=data
 h=2.01+(n-1)*1.18+rnd.uniform(0,.28)
 trim='Cream' if wall in ['Brick','Orchid','Plum','Wine'] else 'Gold'
 # recessed shopfront and glazed transom
 box(0,3.59,.94,w,5.5,1.57,'Black')
 box(0,3.16,(h+1.56)/2,w,6.32,h-1.56,wall)
 for s in [-1,1]:
  box(s*(w/2-.078),.43,.93,.15,.94,1.56,wall)
  box(s*(w/2-.063),-.025,(h+1.5)/2,.11,.1,h-1.5,wall)
  box(s*(w/2-.07),-.06,.39,.16,.16,.43,'Stone')
 box(0,.46,.192,w,1,.043,'Stone')
 box(0,.804,.86,w-.28,.036,1.21,'Dim')
 for t in [.52,.86,1.19]:
  box(0,.692,t,w-.32,.2,.035,'Bark')
  for j in range(int(w*6)-3):
   a=-w/2+.31+j*.163
   box(a,.671,t+.09,.068,.065,.144,pick(['Wine','Gold','Glass','Honey','Teal','Leaf']))
   box(a,.671,t+.177,.031,.043,.052,'Gold')
 for s in [-1,1]:
  a=s*(w/4+.094)
  box(a,.221,.435,w/2-.36,.36,.47,'Bark');box(a,.21,.689,w/2-.31,.4,.059,'Sand')
  box(a,-.004,.358,w/2-.37,.03,.047,k)
  for i in range(3):
   x=s*(.26+(w/2-.44)*i/2)
   box(x,.006,.92,.046,.066,1.43,'Coal')
  ball(a,.25,1.24,.07,'Pearl');box(a,.25,1.417,.021,.021,.29,'Coal')
 box(0,-.033,1.455,w,.1,.164,'Black')
 word(0,-.093,1.45,.47,.095,addr,'Pearl',3)
 # marquee
 box(0,-.103,1.844,w-.035,.29,.64,'Black')
 for t in [1.54,2.143]:box(0,-.263,t,w-.03,.038,.025,k)
 word(0,-.27,1.932,w-.25,.256,title,k,font)
 word(0,-.272,1.666,w-.4,.113,sub,'Pearl',3)
 for i in range(int(w*7)):ball(-w/2+.075+i*.143,-.255,1.489,.021,'Amber')
 # punched sash windows and brick coursing
 for row in range(n-1):
  z=2.65+1.16*row
  for j in range(9):
   box(0,-.009,z-.426+j*.118,w-.12,.021,.009,'Roof')
  bays=max(2,round(w/.8));step=(w-.18)/bays
  for j in range(bays):
   a=-w/2+.09+(j+.5)*step
   box(a,-.043,z,step*.72,.085,.873,'Coal')
   box(a,-.094,z,step*.6,.036,.734,pick(['Dim','Glass','Dusk','Honey','Black']))
   box(a,-.122,z,.024,.026,.79,'Black');box(a,-.124,z+.065,step*.65,.026,.033,'Black')
   for t in [-.436,.437]:box(a,-.083,z+t,step*.837,.17,.075,trim)
  if row==0 and addr in ['422','400','421','411','409','408','419']:
   box(0,-.267,z-.465,w,.66,.09,'Coal');rail(w-.12,-.555,z-.42)
   for i in [-.25,.17]:guest(w*i,-.31,z-.42)
 for j in range(int(w*6)):box(-w/2+.09+j*.166,-.067,h-.18,.079,.155,.155,trim)
 for t,d in [(0,.26),(-.29,.14),(.095,.18)]:box(0,0,h+t,w+.018,d,.078,trim)
 box(0,3.13,h,w*.99,6.17,.09,'Roof')
 box(.11,4.3,h+.33,.98,1.6,.56,'Steel')
 if addr in ['422','412','400','419','411','421','409']:
  rail(w-.04,.098,h+.04)
  for s in [-1,1]:
   box(s*(w/2-.072),1.13,h+.626,.068,2.3,1.14,wall)
   box(s*(w/2-.081),.13,h+.749,.045,.045,1.46,'Coal')
   guest(w*.23*s,.42,h+.04)
  box(0,1.56,h+1.32,w,2.04,.125,'Black')
  for j in range(13):
   a=j/12
   ball((a-.5)*(w-.1),.12,h+1.41-.27*math.sin(a*math.pi),.033,'Pearl')
 # vertical projecting sign, light rails and custom icons
 a=w/2-.166
 for z in [2.33,3.14]:box(a,-.558,z,.055,1.19,.051,'Coal')
 box(a,-.986,2.64,.137,.573,1.975,'Black')
 for t in [-1,1]:
  box(a,-.986+t*.28,2.64,.153,.028,1.986,k)
  box(a,-.986,2.64+t*.98,.153,.58,.024,k)
  for j,ch in enumerate(blade):
   word(a+t*.079,-.986,2.64+((len(blade)-1)/2-j)*min(.34,1.81/len(blade)),.38,min(.273,1.47/len(blade)),ch,k,0,t)
 if addr in ['410','416B']:
  loop=[(-.19,.94),(.12,.94),(.12,.45),(.42,.29),(.44,.19),(.05,.19),(-.07,.27),(-.08,.17),(-.23,.17),(-.19,.94)]
  for p,q in zip(loop,loop[1:]):beam((-.06+p[0],-.23,h+p[1]),(-.06+q[0],-.23,h+q[1]),.058,'Red')
 elif addr in ['428','420','412','418']:
  ball(-.18,-.237,h+.21,.207,k);ball(.019,-.23,h+.406,.149,k)
  beam((-.15,-.23,h+.207),(.58,-.23,h+1.07),.076,'Pearl')
  ball(.568,-.23,h+1.08,.089,k)
 if addr=='422':
  word(0,-.155,h-.643,w-.56,.309,'ORCHID','Pearl',2)
for s,row in [(1,north),(-1,south)]:
 edge=-46.51
 for data in row:
  width=21.02*data[6]/sum(t[6] for t in row)
  facade(data,width-.012)
  shift('B'+data[0],edge+width/2,-5.5+s*2.45,s)
  edge+=width
 box(-36,-5.5+s*5.6,.066,21.75,8.32,.215,'Stone')
 for j in range(37):
  x=-46.75+j*.59
  box(x,-5.5+s*1.94,.175,.01,.95,.005,'Slate')
 for j in range(6):
  x=-46.3+j*4.12;y=-5.5+s*1.57
  box(x,y,1.204,.047,.047,2.1,'Black');box(x,y,.43,.132,.132,.53,'Coal');ball(x,y,2.28,.12,'Pearl')
  box(x,y,2.404,.284,.284,.045,'Coal')
 for j in range(27):
  if j%6!=0:guest(-46.21+j*.777,-5.5+s*rnd.uniform(1.68,2.29),.178)
 for j in range(8):box(-46.66 if s==1 else -25.34,-6.76+.36*j,.024,.62,.17,.02,'Cream')
 group('Sidewalks' if s==-1 else 'NorthWalk')
print('BROADWAY',len(north)+len(south))
b.ops.wm.save_as_mainfile(filepath=str(out/'NightStrip.blend'))
b.ops.export_scene.fbx(filepath=str(out/'NightStrip.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)


