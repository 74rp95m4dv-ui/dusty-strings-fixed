"""New individually modeled performers and visitors. Local axes X forward Y right Z up, cm."""
import unreal as u,math,random
from math import sin,cos,pi,atan2,sqrt,degrees,radians
from functools import lru_cache
black='191927';bone='ffebc7';steel='b9cbd5';brass='f8b448'
@lru_cache(None)
def pigment(key):
 return u.LinearColor(*[(int(key[i:i+2],16)/255)**1.85 for i in (0,2,4)],1)
@lru_cache(None)
def circle(n):
 return [(cos(2*pi*i/n+pi/n),sin(2*pi*i/n+pi/n)) for i in range(n)]
class Mesh:
 def __init__(self):self.p=[];self.tri=[];self.col=[];self.norm=[]
 def form(self,x,y,z,key,profile,n=8,axis=2):
    start=len(self.p);color=pigment(key);rs=circle(n)
    for j,(h,w,d) in enumerate(profile):
        for i,(a,b) in enumerate(rs):
            X,Y,Z=a*w,b*d,h
            nx,ny,nz=a,b,0.
            if axis==0:X,Y,Z=Z,X,Y;nx,ny,nz=nz,nx,ny
            if axis==1:X,Y,Z=Y,Z,X;nx,ny,nz=ny,nz,nx
            self.p.append(u.Vector(x+X,y+Y,z+Z));self.norm.append(u.Vector(nx,ny,nz));self.col.append(color)
            if j:
                v=start+j*n+i;k=start+j*n+(i+1)%n
                self.tri.extend((v-n,v,k,k,k-n,v-n))
    end=len(self.p)-n
    for i in range(1,n-1):self.tri.extend((start,start+i,start+i+1,end,end+i+1,end+i))
 def tube(self,x,y,z,r,h,k,n=10,axis=2):
    self.form(x,y,z,k,[(-h/2,r,r),(h/2,r,r)],n,axis)
 def block(self,x,y,z,w,d,h,k):
    self.form(x,y,z,k,[(-h/2,w*.7071,d*.7071),(h/2,w*.7071,d*.7071)],4)
 def oval(self,x,y,z,w,d,h,k,n=8):
    self.form(x,y,z,k,[(q*h,r*w,r*d) for q,r in ((-1,.28),(-.58,.86),(.16,1),(.71,.79),(1,.32))],n)
 def build(self,c,mat):
    if self.p:
        c.create_mesh_section_linear_color(0,self.p,self.tri,self.norm,[],[],[],[],self.col,[],False,False)
        c.set_material(0,mat)
    else:c.clear_all_mesh_sections()
def body(seed,role):
 r=random.Random(10783+seed*97);pick=r.choice
 def choose(p):return pick(p.split())
 m=[Mesh() for _ in range(12)]
 skin=choose('73422c 9f5e3b c97850 e89c70 ffc18b edb083 a05a40 563630')
 shirt=choose('d83054 18738f f39542 277a60 4e507e af425d 432349 168e94 4a659c 394d75 c34830 e4bb84 713c52 e4dcc5 18548a a15534')
 hair=choose('35242a 181822 603622 8d4630 d7903c f6c16c dfd7b9 532e24')
 pants=choose('293354 252639 3a5690 586c83 312530 613e35 346391')
 boot=choose('2c1c20 5a3326 9b5731 e7d3ae 231e29')
 accent=choose('ffd594 f1e2c0 ffa742 5ce3ce e5685a e5e7f3')
 if role=='pour':shirt=choose('303446 532e47 226770 351f29')
 w=r.uniform(.87,1.12);style=r.randrange(7)
 t=m[0];head=m[1]
 t.form(0,0,0,shirt,[(-7,12,17*w),(10,10,14*w),(33,13,19*w),(45,11,20*w),(50,9,12*w)],10)
 t.form(0,0,0,pants,[(-10,11,16*w),(0,12,17*w)],10)
 t.tube(0,0,52,5.7,14,skin)
 t.block(11,0,1,4,32*w,4,boot);t.block(13.4,0,1.3,1.8,7,4.6,brass)
 if style in (0,1,2):
    for i in range(4):t.block(12.2,0,13+i*8,2,34*w,1.4,accent)
    for y in (-12,-4,4,12):t.block(12.6,y*w,25,1.8,1.45,35,black)
 elif style==3:
    for i in range(12):t.block(12,(i-5.5)*2.32,29,2,1.6,3+10*abs(sin(i*1.62)),accent)
 else:
    for j in [-1,1]:
        t.block(10.8,j*10*w,26,4,10,37,choose('252435 34374e') if style==4 else shirt)
        t.block(13,j*10*w,34,1,9,1.7,accent)
    for i in range(5):t.tube(12.7,0,10+i*7,.93,2,brass,7,0)
 if role=='pour':
    t.block(13.4,0,18,2,25,49,black);t.block(14.6,0,26,1,12,4,brass)
 elif style==6:t.form(0,0,0,shirt,[(-20,15,23),(-2,12,16)],12)
 head.form(0,0,0,skin,[(-11,6,6),(-6,9,8),(5,10,9),(11,8,8),(13,4,5)],10)
 head.oval(-2,0,7,10.7,10.1,8,hair)
 head.oval(9.7,0,-2,1.74,1.89,2.28,skin)
 head.block(8.57,0,-6.2,1.32,4.12,.79,'743733')
 for j in (-1,1):
    head.oval(0,9*j,-1,2.51,1.77,3.44,skin,6)
    head.block(9.12,3.78*j,1.24,1.24,1.61,2.16,black)
    head.block(9.32,3.78*j,3.64,1.21,3.8,.88,hair)
    if style%2:head.tube(.78,j*9.8,-4,1.14,2,brass)
 if seed%6==0:
    head.block(10,0,1.3,1.38,17,4.85,black)
    head.block(10.9,0,3.41,.9,17,.74,brass)
 hat=choose('edbd79 37282a f9e4b5 996337 252433')
 if seed%4==1 or role=='lead':
    head.form(0,0,12,hat,[(-1,17,16),(1,18,16),(2,12,11),(10,10,9)],12)
    head.tube(0,0,15,11.4,2.6,boot,12)
 elif seed%4==2:
    head.block(10,0,8,15,19,1.45,shirt)
    head.oval(0,0,9,11,10.33,6,shirt)
 elif seed%4==3:
    head.oval(-7,0,-5,7,11.25,19,hair)
    for j in [-1,1]:head.oval(-1,j*8,-6,5,3.4,17,hair)
 else:
    for j in range(8):head.oval(r.uniform(-6,5),r.uniform(-7,7),r.uniform(9,13),4.97,4,4.92,hair)
    if seed%3:head.oval(5,0,-8,5.21,6.8,4.27,hair)
 for side in range(2):
    thigh,shin,arm,fore=m[2+side*4:6+side*4]
    thigh.form(0,0,0,pants,[(-44,6.28,5.91),(-32,7.41,7.1),(-6,9.42,8.78),(3,7,7)])
    shin.form(0,0,0,pants,[(-38,6.71,6.28),(-14,7.21,6.71),(1,6.2,5.81)])
    shin.form(0,0,0,boot,[(-40,7.46,6.75),(-29,7.55,6.96)])
    shin.block(4,0,-39.5,23,12.5,8.38,boot);shin.block(4,0,-44,24,13,2.5,black)
    arm.form(0,0,0,shirt,[(-31,5.47,5.4),(-8,7.55,7.4),(2,6,6),(5,3,3)])
    arm.tube(0,0,-24,6.57,2.63,accent if style%2 else shirt)
    fore.form(0,0,0,skin if style%3 else shirt,[(-27,3.42,3.47),(-7,5.36,5.24),(1,5.36,5.4)])
    fore.tube(0,0,-23,4.24,2.54,brass if not side else boot)
    fore.oval(0,0,-29,4.53,4.52,6.27,skin)
    if role=='drum':fore.tube(0,0,-44,1,43,sand,7)
 item,rig=m[10:]
 if role in ('sip','pour'):
    k=choose('c78433 9c411d f2b343 31959c a32a4a')
    item.form(0,0,0,k,[(-7,3.4,3.4),(8,4.24,4.24),(9,4.22,4.22)],12)
    item.tube(0,0,9,4.32,1.8,bone,12);item.tube(0,0,1.1,4.07,3.42,accent)
 if role in ('lead','bass'):
    paint=choose('e95e22 33beba e8b03d a42e34 246ca6 f2d7b4 743958')
    for y,z,rad in [(13,0,17),(-2,2,12)]:
        item.tube(0,y,z,rad,8,paint,20,0)
        item.tube(4.14,y,z,rad*.89,1.31,paint if role=='bass' else 'e2a452',20,0)
    item.tube(5,3,1,5.46,1.48,black,14,0)
    item.block(1,-34,3,5,59,6.6,boot);item.block(1,-65,3,5,14,9,paint)
    for i in range(10):item.block(3.8,-9-i*5.16,3,1.1,.49,6.43,steel)
    for j in [-1,1]:
        for i in range(3):item.tube(1,-62-i*4,3+j*5,1.39,2.4,steel)
        item.block(6,-24,2+j*1.36,1,82,.42,bone)
    item.block(6.7,17,0,1.32,3.37,13,black)
    if role=='lead':
        rig.tube(44,0,69,1.21,138,steel)
        rig.tube(44,0,1,14,2,black)
        rig.block(32,0,144,29,2.46,2.42,steel)
        rig.tube(20,0,151,3.1,13,black,10,0);rig.oval(13.7,0,151,3.4,3.4,3.4,steel)
 if role=='drum':
    k=choose('96284b 296490 92322c 2e9085 e08b2e')
    rig.tube(47,0,30,31,32,k,20,0);rig.tube(64,0,30,30,2,bone,20,0);rig.tube(66,0,30,9,3,black,14,0)
    for j in [-1,1]:
        rig.tube(43,j*23,71,19,23,k,14);rig.tube(43,j*23,83,19.7,2,steel,14)
        rig.tube(36,j*60,62,1.3,124,steel)
        rig.form(36,j*60,121,brass,[(0,24,24),(2,22,22),(5,4,4)],16)
        rig.tube(24,j*47,46,19,32,k,14);rig.tube(24,j*47,63,19.52,1.68,bone,14)
    rig.tube(0,0,37,3,74,steel);rig.tube(0,0,75,19,8,black)
 return m,w
sand='e5b679'
