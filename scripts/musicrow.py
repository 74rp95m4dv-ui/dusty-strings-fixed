from pathlib import Path
import sys
sys.dont_write_bytecode=True
outdir=Path(__file__).resolve().parents[1]/'public'/'row'
sys.path.insert(0,str(Path(__file__).resolve().parent))
from wealth import *
s.render.resolution_x=1360
s.render.resolution_y=810
s.cycles.samples=24
generic='generic' in sys.argv
light((-3,-5,5),(0,0,0),850,(1,.84,.65),5)
light((3,2,4),(0,0,0),1120,(.69,.84,1),4)
light((2,-4,-2),(0,0,0),300,(1,.58,.3),3)
def save(n):
 s.render.filepath=str(outdir/(n+'.png'))
 b.ops.render.render(write_still=True)
 clear()
def printline(x,y,z,t,h,a):
 txt(x,y,z,t,h,a)
 list(s.collection.objects)[-1].rotation_euler=(0,0,0)
def cassette():
 B(0,0,0,3.28,2.08,.34,bk,.12)
 B(0,.14,.174,2.99,1.51,.023,cream,.01)
 for i,m in enumerate([wine,leather,brass]):B(0,-.52+i*.072,.188,2.96,.072,.016,m)
 B(0,.01,.2,2.43,.64,.055,gray,.027)
 B(0,.01,.231,.86,.43,.02,tape)
 for x in [-.81,.81]:
  for r,z,m in [(.29,.236,bk),(.233,.242,paper),(.15,.252,bk)]:Z(x,.01,z,r,.02,m)
  for i in range(6):
   a=i*pi/3
   B(x+.149*cos(a),.01+.149*sin(a),.268,.067,.043,.031,paper,0,0,(0,0,a))
 for x in [-1.49,1.49]:
  for y in [-.92,.92]:Z(x,y,.177,.045,.022,silver)
 B(0,-.835,.2,2.24,.39,.07,gray,.034)
 for x in [-.87,-.46,.46,.87]:Z(x,-.84,.24,.086,.026,bk)
 printline(0,.603,.2,'A    /    DEMO' if generic else 'A    /    COUNTY LINE',.208,bk)
 for i in range(15):B((i-7)*.054,.01,.251,.01,.08 if i%2 else .16,.016,linen)
def book():
 B(0,0,0,3.44,2.3,.16,velvet,.075)
 for sign in [-1,1]:
  x=sign*.834
  B(x,0,.125,1.59,2.13,.144,paper,.05)
  for j in range(13):B(x,.69-j*.132,.2,1.4,.006,.004,linen)
  for j in range(10):
   if j==4:continue
   for k in range(random.randint(3,5)):
    B(x-.596+k*.25,.51-j*.132,.206,random.uniform(.126,.229),.019,.006,tape,.002,0,(0,0,random.uniform(-.07,.07)))
 for j in range(15):
  b.ops.mesh.primitive_torus_add(major_radius=.088,minor_radius=.015,location=(0,-.96+j*.137,.184),rotation=(pi/2,0,0))
  b.context.object.data.materials.append(brass)
 printline(-.84,.831,.208,'Music Row' if generic else 'County Line',.21,tape)
 printline(.84,.831,.208,'G    /    D    /    Em    /    C',.13,tape)
 rod((.73,-.96,.254),(1.47,.75,.254),.049,oak)
 rod((.73,-.96,.254),(.84,-.71,.254),.054,brass)
 rod((1.4,.59,.254),(1.47,.75,.254),.051,brass)
start=count();cassette();group(start,(-.53,.28,0),1,(0,0,.06))
start=count();book();group(start,(.32,0,-.46),1.28,(0,0,-.19))
view((2,-7,7),(0,0,-.1),7.25)
save('Demo' if generic else 'Pitch')
start=count();book();group(start,(-.54,-.12,.19),1,(0,0,.22))
start=count();cassette();group(start,(1.36,-.71,.296),.454,(0,0,-.2))
Z(1.48,.58,.44,.415,.77,velvet,.05)
Z(1.48,.58,.835,.417,.039,brass)
Z(1.48,.58,.855,.369,.012,tape)
b.ops.mesh.primitive_torus_add(major_radius=.219,minor_radius=.056,location=(1.91,.58,.48),rotation=(pi/2,0,0))
b.context.object.data.materials.append(velvet)
B(0,0,-.09,5.06,3.04,.279,oak,.112)
B(0,0,-.14,5.08,3.06,.04,brass,.015)
view((1.9,-7,7.8),(0,0,.21),6.97)
save('Notebook' if generic else 'Writing')
start=count();broadcast();group(start,(-.94,.32,.05),1)
start=count();cassette();group(start,(.75,-.59,-1.39),.62,(0,0,-.14))
for r,m,w in [(1.07,brass,.04),(.98,bk,.104)]:
 for i in range(34):
  a=i*pi/34;u=a+pi/34
  rod((1+r*cos(a),.41,.083+r*sin(a)),(1+r*cos(u),.41,.083+r*sin(u)),w,m)
for side in [-1,1]:
 for d,r,w,m in [(1,.49,.21,oak),(.86,.53,.12,brass),(.71,.54,.27,bk),(1.12,.36,.045,brass),(1.157,.31,.05,velvet)]:
  B(1+d*side,.41,-.208,r,r,w,m,.055,72,(0,pi/2,0))
 rod((1+side*1.07,.41,.31),(1+side*1.07,.41,-.19),.046,brass)
view((4,-10,3.2),(.29,0,-.08),6.17)
if not generic:save('Session')
