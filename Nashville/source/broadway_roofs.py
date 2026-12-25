"""Roofs, rear walls and exposed side walls for the fourteen Broadway buildings. Plain numpy, metres.
u runs along the street, v goes back from the front wall and z is up. Used by export_district.py."""
import random
import numpy as np
from math import sin,cos,pi
WARM='ffc673'
bars={'409','421','422','412','411','400','419'}   # rooftops people can visit
class Roof:
    def __init__(self,code,x0,x1,front,sign,top,wall,left,right):
        self.v=[];self.f=[];self.c=[]
        self.r=random.Random(int(''.join(ch for ch in code if ch.isdigit()))*7+len(code))
        self.x=(x0+x1)/2;self.w=x1-x0;self.front=front;self.sign=sign;self.top=top
        self.code=code;self.wall=wall
        self.shell();self.rear()
        self.side(-1,left);self.side(1,right)
        self.party() if code in bars else self.plant()
    def shade(self,key,k):return ''.join('%02x'%min(255,int(int(key[i:i+2],16)*k)) for i in (0,2,4))
    def put(self,pts,faces,key,kind=0):
        n=len(self.v)
        # u and v swap handedness on the south side. Every face is double sided, so only positions matter.
        self.v+=[(self.x+u,self.front+self.sign*v,z) for u,v,z in pts]
        self.f+=[tuple(n+i for i in f) for f in faces];self.c+=[(key,kind)]*len(faces)
    def box(self,u,v,z,w,d,h,key,kind=0):
        """Centre u and v, bottom z."""
        p=[(u+(i%2-.5)*w,v+(i//2%2-.5)*d,z+(i//4)*h) for i in range(8)]
        self.put(p,[(0,1,5),(0,5,4),(1,3,7),(1,7,5),(3,2,6),(3,6,7),(2,0,4),(2,4,6),(4,5,7),(4,7,6)],key,kind)
    def drum(self,u,v,z,r,h,key,kind=0,n=10,top=None):
        top=r if top is None else top
        p=[(u+cos(2*pi*i/n)*r,v+sin(2*pi*i/n)*r,z) for i in range(n)]+[(u+cos(2*pi*i/n)*top,v+sin(2*pi*i/n)*top,z+h) for i in range(n)]+[(u,v,z+h)]
        self.put(p,[f for i in range(n) for f in ((i,(i+1)%n,n+(i+1)%n),(i,n+(i+1)%n,n+i),(n+i,n+(i+1)%n,2*n))],key,kind)
    def shell(self):
        w,z=self.w,self.top;dark=self.shade(self.wall,.72);cap='b9ab93'
        for u in (-1,1):
            self.box(u*(w/2-.13),8.6,z,.26,16.4,.62,dark);self.box(u*(w/2-.13),8.6,z+.62,.36,16.5,.08,cap)
        self.box(0,16.83,z,w,.28,.62,dark);self.box(0,16.83,z+.62,w,.4,.08,cap)
        # Rolled roofing with lapped seams and a few newer patches.
        tone=self.r.choice(['6d655f','7b6a58','5f6468','80786c'])
        self.box(0,8.6,z+.005,w-.5,16.2,.03,tone)
        for k in range(1,9):self.box(0,.6+k*1.8,z+.035,w-.55,.07,.015,self.shade(tone,.72))
        for _ in range(3):self.box(self.r.uniform(-w*.3,w*.3),self.r.uniform(3,14),z+.037,self.r.uniform(.8,1.8),self.r.uniform(.7,1.5),.012,self.shade(tone,self.r.choice((.8,1.25))))
    def bulkhead(self,u,v):
        z=self.top;c=self.shade(self.wall,.88)
        self.box(u,v,z,2.1,2.7,2.35,c);self.box(u,v,z+2.35,2.35,2.95,.13,'3b3f46')
        self.box(u,v-1.37,z+.05,.95,.06,2.02,'2f4a4a');self.box(u,v-1.42,z+2.12,.34,.14,.13,WARM,3)
    def cooler(self,u,v,scale=1):
        z=self.top+.04
        self.box(u,v,z,1.7*scale,1.25*scale,.16,'4b4a4c');self.box(u,v,z+.16,1.55*scale,1.1*scale,.86*scale,'b6bab8')
        for k in range(5):self.box(u,v-.56*scale,z+.3+k*.13*scale,1.32*scale,.03,.05,'70777a')
        for i in (-1,1):self.drum(u+i*.37*scale,v,z+.16+.86*scale,.3*scale,.07,'33383d')
    def plant(self):
        """Working roof: stairs, coolers, skylight, vents and one landmark object."""
        w,z,r=self.w,self.top,self.r
        s=r.choice((-1,1))
        self.bulkhead(s*(w/2-1.55),12.9)
        self.cooler(-s*(w/2-1.45),10.9);self.cooler(-s*(w/2-1.45),13.2,.86)
        self.box(-s*(w/2-1.45),8.3,z+.3,.5,3.8,.45,'9aa0a0');self.box(-s*(w/2-1.45),6.35,z,.62,.62,.9,'9aa0a0')
        self.box(s*w*.12,7.1,z,1.75,2.7,.32,'8d8678')
        for i in range(2):
            for j in range(3):self.box(s*w*.12+(i-.5)*.82,7.1+(j-1)*.86,z+.32,.74,.78,.07,'ffd894',2)
        for k in range(4):self.drum(r.uniform(-w*.36,w*.36),r.uniform(2.2,15.4),z,.09,r.uniform(.5,1.05),'82878a',n=7)
        for k in range(2):
            u,v=r.uniform(-w*.34,w*.34),3.1+k*1.4
            self.drum(u,v,z,.16,.55,'a9adaa',n=8);self.drum(u,v,z+.55,.29,.3,'c7cac4',n=10,top=.1)
        kind={'428':'tank','420':'bill','418':'dish','416B':'tank','410':'garden','408':'bill','401':'garden'}[self.code]
        if kind=='tank':
            for i in (-1,1):
                for j in (-1,1):self.box(-s*w*.16+i*.72,15.1+j*.62,z,.13,.13,1.75,'4a3a33')
            self.box(-s*w*.16,15.1,z+1.72,1.95,1.75,.1,'4a3a33');self.drum(-s*w*.16,15.1,z+1.82,.92,1.75,'8a5a3a',n=14)
            for k in range(3):self.drum(-s*w*.16,15.1,z+2.05+k*.6,.95,.06,'3b3f46',n=14)
            self.drum(-s*w*.16,15.1,z+3.57,1.04,.62,'5b4034',n=14,top=.05)
        if kind=='dish':
            for u in (-.9,.9):
                self.drum(u,15.2,z,.07,1.05,'6b7074',n=6);self.drum(u,15.05,z+1.05,.18,.24,'dfe2dc',n=14,top=.72)
        if kind=='bill':   # back of the big front sign, braced to the roof
            for i in (-1,0,1):
                self.box(i*w*.3,1.55,z,.1,.1,2.3,'4b4a4c');self.box(i*w*.3,2.3,z,.09,1.6,.09,'4b4a4c')
            for k in range(5):self.box(0,1.45,z+.65+k*.36,w*.74,.05,.3,self.r.choice(['8a5a3a','7b4f34','99683f']))
        if kind=='garden':
            for i in range(5):
                u=(i-2)*w*.17
                self.box(u,15.5,z,w*.14,.7,.45,'8a5a3a')
                for k in range(3):self.drum(u+(k-1)*.34,15.5,z+.42,.26,r.uniform(.4,.95),r.choice(['4e8a45','6ba04a','3d7446']),4,7,.09)
    def party(self):
        """Rooftop bar: deck, stage, counter, tables, umbrellas and strings of bulbs."""
        w,z,r=self.w,self.top,self.r
        boards=r.choice([('8f5f3b','a06e46','7d5133'),('6f5a4a','806a57','5f4c3f'),('9c7348','ab8255','86603b')])
        for k in range(38):self.box(0,1.15+k*.31,z+.035,w-.62,.29,.05,boards[k%3])
        s=r.choice((-1,1));z+=.085
        neon={'409':'ff5aa8','421':'4ac8ff','422':'ff78d8','412':'ffd24a','411':'ff9a3a','400':'ff8a30','419':'ff4a38'}[self.code]
        self.bulkhead(s*(w/2-1.55),14.7);self.cooler(-s*(w/2-1.4),14.9)
        # Stage at the back with a lit frame.
        half=min(2.1,w*.27)
        self.box(-s*w*.1,11.6,z,half*2,2,.3,'33262a');self.box(-s*w*.1,10.57,z+.12,half*2,.05,.09,neon,3)
        for i in (-1,1):self.box(-s*w*.1+i*half,12.5,z,.12,.12,2.9,'2b2f36');self.box(-s*w*.1+i*half*.72,12.2,z+.3,.55,.5,.85,'1d1f26')
        self.box(-s*w*.1,12.5,z+2.8,half*2+.2,.16,.14,'2b2f36');self.box(-s*w*.1,12.55,z+.6,half*2-.2,.05,2,self.shade(neon,.42))
        for i in range(5):self.drum(-s*w*.1+(i-2)*half*.42,12.35,z+2.66,.08,.13,(neon,WARM)[i%2],3,7)
        # Bar with a glowing shelf.
        bar=-s*(w/2-1.05)
        self.box(bar,6.4,z,.62,4.2,1.02,'4a2c22');self.box(bar,6.4,z+1.02,.8,4.4,.07,'d9b27a')
        self.box(bar-s*.36*-1,6.4,z+.5,.03,3.9,.05,neon,3);self.box(bar-s*.62,6.4,z+1.15,.12,3.7,.62,WARM,3)
        for k in range(12):self.drum(bar-s*.54,4.75+k*.3,z+1.2,.05,.3,r.choice(['7ab86a','d9803a','c23a3a','5a9ad0']),0,6)
        for v in (4.4,8.4):self.box(bar-s*.4,v,z,.1,.1,2.65,'2b2f36')
        self.box(bar-s*.12,6.4,z+2.6,1.5,4.5,.09,self.shade(neon,.62))
        for k in range(5):self.drum(bar+s*.72,4.8+k*.8,z,.14,.72,'c9a15a',0,8)
        # High tables, some under umbrellas.
        for k in range(max(3,int(w/1.9))):
            u=s*r.uniform(.05,.4)*w;v=2.5+k*(7.4/max(3,int(w/1.9)))
            self.drum(u,v,z,.04,1,'3b3f46',0,6);self.drum(u,v,z+1,.42,.05,'d8c09a',0,12)
            for i in (-1,1):self.drum(u+i*.66,v,z,.13,.68,neon if i>0 else 'c9a15a',0,7)
            if k%2==0:
                self.drum(u,v,z+1,.03,1.35,'d8d2c4',0,5);self.drum(u,v,z+2.2,1.12,.4,r.choice(['c93a34','2f8a86','e0a63a','e8dfcc','7a3f86']),0,8,.05)
        # Bulbs strung between posts, crossing the deck.
        rows=5
        for k in range(rows):
            v=1.6+k*2.15
            for i in (-1,1):self.box(i*(w/2-.3),v,z,.08,.08,2.95,'2b2f36')
            n=int(w/.42)
            for i in range(1,n):
                q=i/n;self.box((q-.5)*(w-.6),v+(1.05 if k%2 else -.0)*sin(q*pi)*.5,z+2.92-.5*sin(q*pi),.1,.1,.1,(WARM,WARM,neon)[i%3],3)
        self.box(0,16.6,z+1.75,w*.62,.12,.72,'241c2c');self.box(0,16.68,z+1.8,w*.62+.1,.06,.06,neon,3);self.box(0,16.68,z+2.42,w*.62+.1,.06,.06,neon,3)
        for i in range(int(w*.62/.42)):self.box(-w*.31+.3+i*.42,16.68,z+1.97,.25,.05,.34,(WARM,neon)[i%2],3)
    def window(self,u,v,z,w,h,axis):
        frame=self.shade(self.wall,1.3) if self.r.random()<.5 else 'c9b99a'
        lit=self.r.random()<.55
        def b(du,dz,a,t,c,key,kind=0):
            if axis=='rear':self.box(u+du,v+t/2,z+dz,a,t,c,key,kind)
            else:self.box(u+axis*t/2,v+du,z+dz,t,a,c,key,kind)
        b(0,-.09,w+.2,.09,h+.18,frame);b(0,0,w,.12,h,'ffc06a' if lit else '34465a',2 if lit else 0)
        b(0,0,.06,.16,h,frame);b(0,h/2,w,.16,.06,frame);b(0,-.17,w+.34,.24,.1,'b9ab93')
    def rear(self):
        w,z,r=self.w,self.top,self.r
        dark=self.shade(self.wall,.66)
        # Brick piers and floor bands break up the flat wall.
        n=max(3,round(w/2.3));cell=w/n;floors=max(2,int((z-1)/3.3))
        for i in range(n+1):self.box(-w/2+i*cell*(1-.0001),17.07,.3,.32,.14,z-.3,dark)
        for k in range(1,floors+1):self.box(0,17.05,k*(z-.4)/floors,w,.12,.2,self.shade(self.wall,1.18))
        for k in range(floors):
            base=k*(z-.4)/floors
            for i in range(n):
                u=-w/2+(i+.5)*cell
                if k==0:
                    if i==n//2:
                        self.box(u,17.06,.05,1.15,.12,2.3,'3b4a4a');self.box(u,17.14,2.5,.42,.2,.14,WARM,3)
                    elif i==0:self.box(u,17.1,1.1,.95,.3,.75,'9aa0a0')
                    continue
                self.window(u,17,base+.95,min(1.15,cell*.55),1.6,'rear')
        for s in (-1,1):self.box(s*(w/2-.34),17.14,.2,.12,.12,z+.3,'6d7a78')
        if floors>2:   # iron fire stairs
            u=-w/2+cell*(n-1);span=min(cell*1.9,w*.62)
            for k in range(1,floors):
                h=k*(z-.4)/floors+.62
                self.box(u-span*.1,17.55,h,span,.95,.07,'2a2d33')
                for q in range(7):self.box(u-span*.1+(q/6-.5)*span,18,h,.05,.05,1,'2a2d33')
                self.box(u-span*.1,18,h+.98,span,.06,.06,'2a2d33')
                if k<floors-1:
                    rise=(z-.4)/floors
                    for q in range(10):self.box(u-span*.1+(q/9-.5)*span*.75*(1 if k%2 else -1),17.6,h+rise*(q+.5)/10,.26,.55,.05,'2a2d33')
    def side(self,s,neighbour):
        """Windows and bands only where the wall rises over the building next door."""
        z=neighbour+1.3
        if self.top-z<1.8:return
        u=s*self.w/2
        self.box(u,8.7,self.top-.5,.1,16,.2,self.shade(self.wall,1.18))
        while self.top-z>=1.9:
            for v in ((3.2,6.2,9.2,12.2,15) if neighbour else (3.4,8.6,13.8)):self.window(u,v,z,1,1.35,s)
            z+=3.1
def dress(code,verts,faces,mats,index,paints,neighbours):
    """Return extra vertices, faces and paints for one Front mesh in world metres."""
    slab=[i for i,p in enumerate(paints) if p[0]=='2b2f36']
    a,b,c=verts[faces[:,0]],verts[faces[:,1]],verts[faces[:,2]]
    cross=np.cross(b-a,c-a);flat=np.isin(index,slab)&(np.abs(cross[:,2])>20)
    top=float(a[flat][:,2].max())
    pts=np.concatenate([a[flat],b[flat],c[flat]])
    x0,x1=pts[:,0].min()-.05,pts[:,0].max()+.05;y0,y1=pts[:,1].min(),pts[:,1].max()
    sign=1 if y0>-15 else -1
    front=y0-.5 if sign>0 else y1+.5
    # The body colour is the largest wall behind the front.
    area=np.linalg.norm(cross,axis=1)*(np.abs(cross[:,2])<.01)
    totals={}
    for i,q in zip(index,area):
        if q>30:totals[i]=totals.get(i,0)+q
    wall=paints[max((i for i in totals if paints[i][0]!='241c1c'),key=totals.get)][0]
    r=Roof(code,x0,x1,front,sign,top,wall,*neighbours)
    return np.array(r.v,np.float32),np.array(r.f,np.int32),r.c
def height(verts,faces,index,paints):
    slab=[i for i,p in enumerate(paints) if p[0]=='2b2f36']
    a,b,c=verts[faces[:,0]],verts[faces[:,1]],verts[faces[:,2]]
    return float(a[np.isin(index,slab)&(np.abs(np.cross(b-a,c-a)[:,2])>20)][:,2].max())
