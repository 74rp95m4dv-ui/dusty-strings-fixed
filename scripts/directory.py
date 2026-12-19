"""Render the booking directory with the Wealth set and materials."""
import sys, re
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from wealth import *

out=root/'public'/'directory'
out.mkdir(exist_ok=True)
s.render.image_settings.file_format='WEBP'
s.render.image_settings.quality=92
s.render.image_settings.color_mode='RGBA'
s.render.resolution_x=900
s.render.resolution_y=630
s.cycles.samples=12

def save(name):
 s.render.filepath=str(out/(name+'.webp'))
 b.ops.render.render(write_still=True)
 clear()
 for ob in list(s.objects):
  if ob.type=='LIGHT':b.data.objects.remove(ob,do_unlink=True)

def amp(a):
 B(0,0,.67,1.62,.72,1.34,a,.09)
 B(0,-.36,.58,1.48,.06,1.01,linen,.035)
 for i in range(46):B(-.715+i*.032,-.393,.58,.012,.01,.99,tape)
 B(0,-.368,1.18,1.46,.04,.14,brass,.01)
 for i in range(9):C(-.6+i*.14,-.41,1.18,.048,.06,bk if i else led)
 B(0,-.41,.83,.58,.028,.18,bk,.02)
 txt(0,-.43,.83,'D U S T',.11,cream)
 B(0,0,1.38,.59,.13,.1,bk,.04)
 for x in [-.33,.33]:B(x,0,1.35,.11,.16,.08,brass,.025)

def keys(a):
 B(0,0,.19,3.6,1.26,.36,a,.065)
 B(0,0,.36,3.43,1.2,.06,bk)
 for i in range(28):
  x=-1.61+.119*i
  B(x,-.24,.395,.113,.72,.052,paper,.008)
  if i%7 not in [2,6]:B(x+.057,-.078,.45,.073,.42,.07,bk,.009)
  if i%7<5:Z(x,.34,.44,.046,.12,brass if i%3 else red)
  B(x,.185,.402,.07,.036,.022,sky if i%3 else led)
 for x in [-1.74,1.74]:B(x,0,.38,.111,1.23,.19,oak,.025)

def extras(t,i):
 if t<2:
  start=count()
  if i%3==1:amp(bk);ampStart=count();amp(wine);group(ampStart,(0,0,1.42))
  else:
   keys(oak)
   for x in [-1.45,1.45]:B(x,0,-.44,.14,1,.92,bk)
  group(start,(-3.18,-.53,.06 if i%3==1 else .99),.92,(0,0,pi/2))
  if t==0:
   start=count();guitar();group(start,(3,1,.46),1.15,(0,.22,-.4))
   plant(3.38,-1.8)
  else:
   start=count();amp(leather);group(start,(2.95,-1.58,.06),.95,(0,0,-.28))
 if t>=3 or i%4==2:
  for x in [-3.14,3.14]:
   for h in (2.03,2.82):
    C(x,2.56,h,.39,.12,brass);C(x,2.46,h,.36,.11,bk);C(x,2.37,h,.14,.07,red)
 if t==4:
  for x in [-1.6,1.6]:
   Z(x,1.55,3.36,.018,.96,brass)
   Z(x,1.55,2.92,.34,.23,brass);Z(x,1.55,2.8,.29,.046,glow)

navy=mat('Indigo',(.018,.04,.132))
pine=mat('Pine',(.055,.15,.071))
if 'kit' not in sys.argv:
 data=(root/'src/gameLogic.ts').read_text(encoding='utf8').split('export const STUDIOS:')[1].split('];')[0]
 for i,(key,title,t) in enumerate(re.findall(r'id:"([^"]+)",\s*name:"([^"]+)".*?tier:(\d)',data)):
  if (out/(key+'.webp')).exists():continue
  room(title.upper(),int(t),i,[navy,wine,velvet,pine,tape][i%5],[wine,navy,tape,velvet][i%4],[wood,oak,wood][i%3],[leather,velvet,wine][i%3],extras)
  save(key)


if 'rooms' not in sys.argv:
 for kind in ['amp','keys','tape','desk','pads','radio']:
  light((-3,-5,5),(0,0,0),970,(1,.84,.65),5)
  light((3,2,4),(0,0,0),1350,(.69,.84,1),4)
  light((2,-4,-2),(0,0,0),420,(1,.58,.3),3)
  if kind=='amp':
   amp(leather);view((4,-8,3.6),(0,0,.71),2.86)
  if kind=='keys':
   keys(wine);view((3,-7,6),(0,0,.25),4.53)
  if kind=='tape':
   B(0,0,0,2.61,.93,2.19,oak,.1)
   B(0,-.47,0,2.42,.1,2.05,silver,.03)
   for x in [-.59,.59]:
    for r,y,a in [(.575,-.58,bk),(.53,-.69,brass),(.14,-.73,silver),(.063,-.78,bk)]:C(x,y,.39,r,.12,a)
    for j in range(5):C(x+.332*cos(j*pi*.4),-.76,.39+.332*sin(j*pi*.4),.132,.024,tape)
    B(x,-.54,-.47,.58,.11,.31,bk,.025)
    B(x,-.61,-.47,.51,.04,.245,lamp)
    line(x,-.64,-.49,.017,.19,.45,bk)
   for i in range(7):B(-.63+i*.21,-.57,-.844,.168,.126,.127,red if i==0 else bk,.019)
   for x in [-1,1]:C(x,-.59,-.76,.129,.153,bk);C(x,-.68,-.76,.106,.03,silver)
   view((4,-9,3),(0,0,0),4.06)
  if kind in ['desk','pads']:
   B(0,0,0,3,1.96,.45,oak,.11)
   B(0,0,.24,2.83,1.9,.11,gray,.045)
   if kind=='desk':
    for i in range(14):
     x=-1.235+i*.19
     B(x,-.364,.31,.028,.86,.04,bk)
     B(x,random.uniform(-.67,-.14),.34,.122,.171,.065,paper,.016)
     for j in range(4):Z(x,.218+j*.17,.37,.056,.14,[red,brass,bk,silver][j])
     B(x,.098,.31,.102,.036,.022,teal if i%3 else led)
   else:
    for i in range(4):
     for j in range(4):B(-1.106+i*.388,-.624+j*.416,.352,.342,.37,.108,[cream,lamp,leather][(i+j)%3],.029)
    B(.77,.55,.31,.995,.49,.056,bk)
    for i in range(15):B(.336+i*.062,.55,.35,.038,random.uniform(.08,.39),.016,teal)
    for x in [.47,.795,1.12]:
     for y in [-.05,-.41,-.72]:Z(x,y,.38,.112,.19,brass if x==.47 else silver)
   view((3,-7,7),(0,0,0),4.74)
  if kind=='radio':
   start=count();broadcast();group(start,(-.86,0,-.05),.73)
   start=count();amp(velvet);group(start,(.76,.28,-1.21),1.31,(0,0,-.21))
   view((2,-8,2),(0,0,-.13),4.5)
  save(kind)
