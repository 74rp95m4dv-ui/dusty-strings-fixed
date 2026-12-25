"""Fourteen individual Broadway buildings. Blender 5.3: --python Tools/Rooms/broadway_fronts.py -- room=strip halls
Metres. Each front is drawn at x 0 facing -y with the wall at y 0, then placed on the street.
People walk in through the middle, so keep |x| < .75 open from the pavement (z .47) to z 3.1 back to y 1.7."""
from pathlib import Path
src=Path(__file__).resolve().parent
base=(src/'interiors.py').read_text(encoding='utf-8-sig')
exec(base.split('for R in plan.plans if halls')[0])
import strip_plan as spc
G=.47
def P(pts,y,d,c):
    a=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(pts,pts[1:]+pts[:1]))
    poly(pts if a>0 else list(reversed(pts)),y,d,c)
def mass(w,h,c,dw=1.7,dh=2.7,glow_='ffb866',deep=17):
    """Building body with a walk-in doorway."""
    top=G+dh
    B(0,deep/2,(h+top)/2,w,deep,h-top,c);B(0,(2.1+deep)/2,top/2,w,deep-2.1,top,'241c1c')
    for s_ in (-1,1):B(s_*(w+dw)/4,1.05,top/2,(w-dw)/2,2.1,top,c)
    B(0,2.06,G+dh/2,dw,.05,dh,glowing(glow_));B(0,1,G-.02,dw,2.2,.05,'4a3a34')
    for s_ in (-1,1):B(s_*(dw/2-.02),1.05,G+dh/2,.05,2,dh,'3a2a26')
    B(0,8,h+.03,w-.1,15,.08,'2b2f36')
def bricks_(w,z0,z1,cols,l=.5,k=.17,gap=()):
    """Raised brick courses. gap: list of (x0,x1,z0,z1) left clear."""
    for j in range(int((z1-z0)/k)):
        z=z0+(j+.5)*k;x=-w/2-(j%2)*l/2
        while x<w/2:
            lo=max(x,-w/2);hi=min(x+l,w/2);m=(lo+hi)/2
            if hi-lo>.05 and not any(a<m<b_ and c<z<d for a,b_,c,d in gap):B(m,-.015,z,hi-lo-.022,U(.03,.055),k-.022,pick(cols))
            x+=l
DOOR=(-.9,.9,0,3.2)
def pane(x,z,w,h,fr,c='ffc877',kind='sash',y=0,sill=None):
    g=glowing(''.join('%02x'%int(int(c[q:q+2],16)*k) for q,k in ((0,.8),(2,.7),(4,.62))))
    if kind=='arch':
        r=w/2;zz=z+h/2-r
        B(x,y-.04,z-r/2,w+.2,.1,h-r,fr);C(x,y-.04,zz,r+.1,.1,fr,28,front=True)
        B(x,y-.1,z-r/2,w,.03,h-r,g);C(x,y-.1,zz,r,.03,g,28,front=True)
        B(x,y-.13,z,.05,.04,h,fr);B(x,y-.13,zz,w,.04,.06,fr);B(x,y-.13,z-h*.22,w,.04,.05,fr)
        for q in (1,2,4,5):a=q*pi/6;beam((x,y-.13,zz),(x+cos(a)*r,y-.13,zz+sin(a)*r),.04,fr,.04)
    elif kind=='round':
        C(x,y-.04,z,w/2+.1,.1,fr,30,front=True);C(x,y-.1,z,w/2,.03,g,30,front=True)
        for a in (0,pi/2):beam((x-cos(a)*w/2,y-.13,z-sin(a)*w/2),(x+cos(a)*w/2,y-.13,z+sin(a)*w/2),.05,fr,.04)
    else:
        B(x,y-.04,z,w+.18,.1,h+.18,fr);B(x,y-.1,z,w,.03,h,g)
        nx,nz={'sash':(2,2),'shop':(1,1),'factory':(max(2,round(w/.5)),max(2,round(h/.5))),'tall':(2,4)}[kind]
        for i in range(1,nx):B(x+w*i/nx-w/2,y-.13,z,.045,.04,h,fr)
        for i in range(1,nz):B(x,y-.13,z+h*i/nz-h/2,w,.04,.045,fr)
    if sill:B(x,y-.14,z-h/2-.12,w+.4,.3,.1,sill)
def bulbs(pts,step=.2,r=.045,c=None):
    c=c or warm;last=0
    for a,b_ in zip(pts,pts[1:]):
        a=Vector(a);b_=Vector(b_);n=max(1,int((b_-a).length/step))
        for i in range(n):ball(*(a+(b_-a)*i/n),r,c,n=1)
def arc(x,z,r,a0,a1,n=20,y=0,rz=None):
    return [(x+cos(a0+(a1-a0)*i/n)*r,y,z+sin(a0+(a1-a0)*i/n)*(rz or r)) for i in range(n+1)]
def striped(w,z,d,c1,c2,drop=.55,x=0,n=None):
    n=n or int(w/.32)
    for i in range(n):
        u=x+(i+.5)*w/n-w/2;c=c1 if i%2 else c2
        emit([(u-w/n/2,0,z),(u+w/n/2,0,z),(u+w/n/2,-d,z-drop),(u-w/n/2,-d,z-drop)],[(0,3,2,1),(0,1,2,3)],c)
        C(u,-d,z-drop-.04,w/n/2,.03,c,12,front=True)
def cornice(w,z,c,c2=None,kind='bracket',d=.5):
    B(0,-d/2+.1,z,w,d,.22,c);B(0,-d*.7/2+.1,z-.2,w,d*.7,.18,c2 or c)
    n=int(w/(.55 if kind=='bracket' else .28))
    for i in range(n):
        x=(i+.5)*w/n-w/2
        if kind=='bracket':B(x,-.16,z-.5,.16,.3,.5,c,.03);ball(x,-.3,z-.72,.08,c,n=1)
        else:B(x,-.12,z-.36,.14,.22,.18,c)
def rail_(w,y,z,c='23272e',h=1,x=0,scroll=False):
    n=int(w/.22)
    for i in range(n+1):B(x-w/2+i*w/n,y,z+h/2,.03,.03,h,c)
    for t in (.05,h):B(x,y,z+t,w,.05,.05,c)
    if scroll:
        for i in range(int(w/.66)):hoop(x-w/2+(i+.5)*w/int(w/.66),y-.02,z+h*.55,.18,.02,c,True,12)
def lantern(x,z,c='2b2a2a',y=0):
    tube((x,y,z+.3),(x,y-.32,z+.36),.025,c);C(x,y-.32,z,.1,.34,warm,8,.14);C(x,y-.32,z+.24,.2,.14,c,8,.04);C(x,y-.32,z-.2,.09,.06,c,8)
def star(x,y,z,r,d,c,rot=0,inner=.42):
    P([(x+sin(q*pi/5+rot)*r*(1 if q%2==0 else inner),z+cos(q*pi/5+rot)*r*(1 if q%2==0 else inner)) for q in range(10)],y,d,c)
def outline(pts,y,c,r=.045):line([(a,y,b_) for a,b_ in pts+pts[:1]],r,c,6)
def boot_shape(s_=1):
    return [(p[0]*s_,p[1]*s_) for p in ((-.5,2.6),(-.18,2.42),(.18,2.42),(.5,2.6),(.42,1.5),(.44,1.05),(.8,.72),(1.45,.5),(1.62,.3),(1.55,.12),(.6,.12),(.2,.3),(.05,.12),(-.42,.12),(-.5,.5),(-.42,1.2))]
def giantBoot(x,y,z,s_,c,c2,flip=1,d=.7,lit_=None):
    pts=[(x+a*flip,z+b_) for a,b_ in boot_shape(s_)]
    P(pts,y,d*s_,c);f=y-d*s_/2-.02
    P([(x+a*s_*flip,z+b_*s_) for a,b_ in ((-.44,.0),(.05,.0),(.05,.14),(-.42,.14))],y,d*s_,ink);P([(x+a*s_*flip,z+b_*s_) for a,b_ in ((.5,.02),(1.5,.02),(1.62,.2),(.5,.2))],y,d*s_,ink)
    for q in (.0,.2):line([(x+a*s_*flip,f,z+b_*s_) for a,b_ in ((-.36,1.5+q),(-.18,1.95+q),(0,1.45+q),(.18,1.95+q),(.36,1.5+q))],.04*s_,c2,6)
    line([(x+a*s_*flip,f,z+b_*s_) for a,b_ in ((.3,.95),(.75,.62),(1.3,.42))],.035*s_,c2,6);star(x+.02*flip,f,z+1.05*s_,.24*s_,.06,c2)
    if lit_:outline(pts,f-.03,lit_,.04*s_)
def rose_(x,y,z,r,c,c2='ffd0da'):
    for q in range(6):a=q*tau/6;C(x+cos(a)*r*.55,y,z+sin(a)*r*.55,r*.5,.1,c,14,front=True)
    C(x,y-.04,z,r*.5,.1,c2,14,front=True);C(x,y-.08,z,r*.26,.08,c,12,front=True)
def longhorn(x,y,z,s_,c=bone,horn=bone):
    P([(x+a*s_,z+b_*s_) for a,b_ in ((-.62,.62),(.62,.62),(.5,.1),(.26,-.75),(.2,-1.05),(-.2,-1.05),(-.26,-.75),(-.5,.1))],y,.36*s_,c)
    for q in (-1,1):
        C(x+q*.33*s_,y-.2*s_,z+.12*s_,.15*s_,.06,ink,14,front=True);C(x+q*.1*s_,y-.2*s_,z-.82*s_,.055*s_,.06,ink,10,front=True)
        pts=[(x+q*.55*s_,y,z+.52*s_),(x+q*1.2*s_,y-.05,z+.6*s_),(x+q*1.9*s_,y-.1,z+.75*s_),(x+q*2.4*s_,y-.1,z+1.15*s_),(x+q*2.6*s_,y-.1,z+1.75*s_)]
        for k,(a,b_) in enumerate(zip(pts,pts[1:])):tube(a,b_,(.23-.05*k)*s_,horn,12,(.18-.05*k)*s_)
def roofRail(w,h,c='23272e'):rail_(w-.2,.25,h+.05,c)
def f428(w):
    """Legends Corner: brick corner shop under a giant spinning record."""
    h=9;mass(w,h,'8f3b2a');bricks_(w,G,h-.5,['9c4330','87372a','ad5038','7b3024'],gap=(DOOR,(-w/2+.3,w/2-.3,.5,3.5)))
    for s_ in (-1,1):
        x=s_*2.2;pane(x,2,1.9,2.1,'e8c98a','ffc877','shop')
        for q,c in ((-.5,'6b2436'),(.05,'214f63'),(.55,'8a5a22')):   # player silhouettes in the window
            C(x+q,-.14,2.35,.17,.04,c,16,front=True);B(x+q,-.14,1.75,.42,.04,.8,c,.05);B(x+q,-.15,2.52,.5,.04,.05,c);B(x+q,-.15,2.6,.26,.05,.16,c)
    B(0,-.25,3.75,w,.6,.5,ink)   # piano-key fascia
    n=int(w/.24)
    for i in range(n):B((i+.5)*w/n-w/2,-.57,3.73,w/n-.02,.05,.46,bone);
    for i in range(n):
        if i%7 not in (2,6):B((i+1)*w/n-w/2,-.61,3.83,.12,.05,.27,ink)
    C(0,-.2,6.25,1.95,.3,gloss('14161c'),56,front=True)
    for r in (1.75,1.55,1.35,1.15,.95):hoop(0,-.36,6.25,r,.014,'4a4f5a',True,48)
    C(0,-.37,6.25,.78,.05,gloss('d8a02e'),36,front=True);text(0,-.41,6.52,'LEGENDS',.3,ink,'georgiab');text(0,-.41,5.98,'CORNER',.27,ink,'georgiab');C(0,-.42,6.25,.07,.05,ink,12,front=True)
    neonRing(0,6.25,2.06,'ffc343',-.3,60,.05)
    C(2.85,-.3,7.9,.24,.4,chrome,20,front=True);line([(2.85,-.5,7.9),(2.6,-.5,6.6),(1.75,-.45,6.2)],.055,chrome);B(1.62,-.45,6.12,.36,.14,.18,ink)
    for s_ in (-1,1):
        pane(s_*2.75,5.4,.85,1.7,cream,'ffb45e','arch',sill=cream)
    for i,(a,hh) in enumerate(((w,.35),(w*.62,.4),(w*.3,.42))):B(0,.1,h+.15+i*.38,a,.6,.42,'e4cfa4')
    star(0,-.24,h+.95,.34,.1,lemon)
    for s_ in (-1,1):lantern(s_*1.12,2.75)
def f422(w):
    """Tootsie's: orchid-painted stucco, arched windows and an enormous neon orchid."""
    h=11.6;c='8d3fa6';mass(w,h,c,glow_='ff9ad8');B(0,-.05,3.75,w,.12,.12,'f3c9ef')
    for s_ in (-1,1):
        pane(s_*2.05,1.95,1.55,2.3,'f6dcf4','ff9fd6','arch')
        for q in range(3):
            C(s_*2.05+(q-1)*.42,-.2,1.15,.1,.3,'5a2a18',12,.13);tube((s_*2.05+(q-1)*.42,-.2,1.3),(s_*2.05+(q-1)*.42,-.2,1.75),.015,'3f7a4a');rose_(s_*2.05+(q-1)*.42,-.2,1.8,.13,'f7e3fb','d23fa0')
    n=11   # scalloped canopy
    for i in range(n):
        u=(i+.5)*w/n-w/2;C(u,-.55,3.5,w/n/2,1.1,'b45ccc' if i%2 else 'f3d3f2',16,front=True)
    B(0,-.55,3.62,w,1.12,.24,'6d2b85');bulbs([(-w/2,-1.14,3.62),(w/2,-1.14,3.62)],.22)
    P([(cos(t*tau/28)*2.75,4.62+sin(t*tau/28)*.92) for t in range(28)],-.06,.08,'35103f');outline([(cos(t*tau/28)*2.75,4.62+sin(t*tau/28)*.92) for t in range(28)],-.13,pink,.04)
    text(0,-.16,4.8,"Tootsie's",1.25,glowing('ff8fd6'),'segoescb',deep=.05);text(0,-.12,4.05,'ORCHID LOUNGE',.33,glowing('ffe0a0'),'georgiab',deep=.03)
    for i in range(5):   # the orchid
        a=pi/2+i*tau/5;cx,cz=cos(a)*.85,sin(a)*.85+7.95;big=1 if i in (1,4) else .78
        pts=[(cx+cos(t*tau/22)*.62*big*(1.15 if i in (1,4) else .75),cz+sin(t*tau/22)*.72*big) for t in range(22)]
        P(pts,-.12-.012*i,.1,'c867dd' if i in (1,4) else 'a84cc4');outline(pts,-.24-.012*i,pink,.04)
    P([(cos(t*tau/16)*.4,7.6+sin(t*tau/16)*.5) for t in range(16)],-.26,.1,'ffd0f0');C(0,-.36,7.95,.17,.14,lemon,14,front=True)
    for s_ in (-1,1):
        pane(s_*2.45,7.4,.95,2.2,'f6dcf4','ffb7dc','arch',sill='f3d3f2')
        for q in (-1,1):B(s_*2.45+q*.72,-.07,7.15,.36,.08,1.6,'5a2670')
        line([(s_*(.35+q*.2),-.1,7.0-.75*sin(q*pi/14)) for q in range(8)],.035,'3f9a58');[C(s_*(.75+q*.4),-.12,6.62-.12*q,.13,.04,'3f9a58',8,front=True) for q in range(3)]
    B(0,-.1,10.2,w,.3,.1,'f3d3f2')
    for i in range(int(w/.5)):pts=[((i+.5)*.5-w/2+cos(t*pi/8)*.24,h-.1+sin(t*pi/8)*.4) for t in range(9)];P(pts,.0,.3,'b45ccc')
    for x in (-w/2+.3,0,w/2-.3):   # rooftop pergola
        for y in (.6,3):B(x,y,h+1.35,.14,.14,2.7,'f3d3f2')
    for i in range(9):B(-w/2+.3+i*(w-.6)/8,1.8,h+2.72,.08,3.2,.12,'f3d3f2')
    for y in (.6,1.8,3):strings((-w/2+.3,y,h+2.5),(w/2-.3,y,h+2.5),13,sag=.35)
def f420(w):
    """Second Fiddle: a clapboard music barn with a two-storey violin across the front."""
    h=8.6;mass(w,h,'a5662f')
    for j in range(int((h-3.3)/.2)):B(0,-.03,3.4+j*.2,w,.06,.18,pick(['b8783b','a86a31','c48544']))
    P([(-w/2,h),(w/2,h),(w/2-.7,h+1.3),(0,h+2.3),(-w/2+.7,h+1.3)],.35,.8,'a5662f')   # gambrel gable
    for a,b_ in (((-w/2-.15,h-.1),(-w/2+.6,h+1.38)),((-w/2+.6,h+1.38),(0,h+2.45)),((0,h+2.45),(w/2-.6,h+1.38)),((w/2-.6,h+1.38),(w/2+.15,h-.1))):beam((a[0],.2,a[1]),(b_[0],.2,b_[1]),.2,'5a2f1a',1.3)
    k=gloss('b14a18')
    with local(0,-.3,4.0,0,1):   # the violin
        for z,r in ((1.0,1.12),(2.62,.86)):C(0,0,z,r,.34,k,40,front=True);hoop(0,-.18,z,r-.05,.03,'f0c27a',True,40)
        B(0,0,1.85,1.2,.34,1.2,k)
        for s_ in (-1,1):
            C(s_*1.0,-.02,1.88,.34,.42,'a5662f',22,front=True)
            line([(s_*(.42+.07*sin(t*.9)),-.2,1.2+t*.13) for t in range(9)],.035,ink);ball(s_*.36,-.2,1.2,.06,ink,n=1);ball(s_*.5,-.2,2.28,.06,ink,n=1)
        B(0,-.2,3.55,.3,.14,2.9,ink);B(0,-.12,.55,.34,.2,.75,ink,.05);B(0,-.26,1.5,.62,.1,.12,'f0c27a')
        C(0,-.1,5.25,.24,.3,k,20,front=True);C(0,-.27,5.25,.1,.06,'f0c27a',14,front=True)
        for q in range(4):tube(((q-1.5)*.06,-.3,.6),((q-1.5)*.05,-.3,5.0),.01,chrome,4)
        for s_ in (-1,1):
            for q in (4.75,5.0):tube((0,-.1,q),(s_*.42,-.1,q+.05),.045,ink)
    tube((-2.35,-.62,3.75),(1.95,-.62,8.4),.05,gloss('5a2412'));tube((-2.2,-.7,3.68),(2.1,-.7,8.3),.022,bone)
    for s_ in (-1,1):   # plank porch, barrels and hanging shingles
        pane(s_*1.75,2.05,1.1,1.5,'5a2f1a','ffb45e');B(s_*(w/2-.12),-.9,1.95,.16,.16,2.95,'5a2f1a')
        beam((s_*(w/2-.12),-.9,2.9),(s_*(w/2-.75),-.9,3.42),.11,'5a2f1a')
    B(0,-.5,3.52,w,1.1,.14,'5a2f1a')
    B(0,-1.05,3.85,w-.3,.1,.62,'3a1d10');text(0,-1.12,3.85,'SECOND FIDDLE',.52,glowing('ff9a4a'),'georgiab')
    for s_ in (-1,1):   # swing doors
        B(s_*.42,.1,1.75,.72,.06,1.25,'c48544')
        for q in range(6):B(s_*.42,.06,1.3+q*.18,.6,.05,.1,'8a4d22')
def f418(w):
    """Layla's: a corrugated tin honky tonk covered in licence plates, wearing a neon cowgirl hat."""
    h=7.6;mass(w,h,'1f7f83',glow_='7df3ee')
    for i in range(int(w/.17)):B((i+.5)*.17-w/2+.02,-.03,(3.3+h)/2,.09,.07,h-3.3,pick(['3a9a9b','2a8a8d','4aa9a6']))
    pts=[(-w/2,h)]+[(cos(pi-t*pi/20)*w/2*.86,h+.35+sin(t*pi/20)*1.55) for t in range(21)]+[(w/2,h)]
    P(pts,.15,.5,'1f7f83');line([(a,-.12,b_) for a,b_ in pts[1:-1]],.07,cream)
    for i in range(9):   # plates
        for j in range(4):
            x=(i-4)*.57;z=3.95+j*.34
            B(x,-.09,z,.5,.03,.27,pick(['d8452f','f1c84b','f4efe2','2f6fae','3f8a55','c96aa4']),.02,rot=(0,U(-.09,.09),0));text(x,-.12,z,pick(['TN 615','LAYLA','KY 41','TX 88','GA 07','YEEHAW','AL 23']),.13,ink,'arialbd')
    with local(0,-.3,h-.75):   # hat and lasso
        P([(-1.75,.05),(-1.2,-.14),(0,-.24),(1.2,-.14),(1.75,.05),(1.3,.12),(.85,.1),(.75,.95),(.35,1.12),(0,.98),(-.35,1.12),(-.75,.95),(-.85,.1),(-1.3,.12)],0,.22,'e85aa0')
        outline([(-1.75,.05),(-1.2,-.14),(0,-.24),(1.2,-.14),(1.75,.05),(1.3,.12),(.85,.1),(.75,.95),(.35,1.12),(0,.98),(-.35,1.12),(-.75,.95),(-.85,.1),(-1.3,.12)],-.15,pink,.045)
        B(0,-.13,.22,1.62,.04,.16,ink);star(0,-.17,.22,.16,.05,lemon)
    line([(cos(t*.32)*(1.95+.02*t),-.35,5.95+sin(t*.32)*.55) for t in range(21)],.035,lemon)
    P([(cos(t*tau/24)*1.95,5.92+sin(t*tau/24)*.52) for t in range(24)],-.2,.1,'0c3338')
    text(0,-.42,5.92,"LAYLA'S",1.0,ice,'georgiab',deep=.06)
    B(0,-.45,3.42,w,.95,.1,cream);text(0,-.96,3.42,'BLUEGRASS  HILLBILLY  HONKY TONK',.2,coral,'arialbd')
    for s_ in (-1,1):
        pane(s_*1.78,1.95,1.2,1.7,'e85aa0','8ff5ee','shop')
        for q in range(3):star(s_*1.78+(q-1)*.36,-.14,1.95+(q%2)*.4,.15,.04,'e85aa0')
        B(s_*.8,-.05,1.85,.14,.14,2.75,'e85aa0')
def f416(w):
    """Robert's Western World: barnwood boot shop with a timber porch and two neon boots."""
    h=9.4;mass(w,h,'5b3a26')
    for i in range(int(w/.26)):B((i+.5)*.26-w/2+.03,-.04,(3.2+h)/2,.235,U(.04,.09),h-3.2,pick(['7a5233','6a452b','87603f','5f3d26']))
    B(0,-1.0,4.0,w+.1,2.1,.14,'4a2d1c')
    for j in range(5):
        for i in range(22):B((i+.5)*w/22-w/2,-.25-j*.42,4.75-j*.15,w/22-.02,.48,.05,pick(['9a6a42','84583a','a97a50']),rot=(.34,0,0))
    for x in (-w/2+.15,-1.25,1.25,w/2-.15):
        C(x,-1.95,2.2,.11,3.5,'87603f',10);beam((x,-1.95,3.3),(x+(.55 if x<0 else -.55),-1.95,3.92),.1,'87603f')
    B(0,-2.1,4.25,w-.5,.1,.75,'2a1710');text(0,-2.18,4.3,"Robert's WESTERN WORLD",.44,glowing('ff6a3a'),'georgiab')
    for s_ in (-1,1):   # boots on shelves in the window
        pane(s_*2.05,2,1.7,2.2,'2a1710','ffc070','shop')
        for q in range(3):
            B(s_*2.05,-.2,1.1+q*.68,1.62,.26,.05,'87603f')
            for t in range(4):giantBoot(s_*2.05+(t-1.5)*.4,-.22,1.13+q*.68,.2,pick(['a83224','3a2418','c98a4a','1f5f63','efe0c0']),bone)
    for s_ in (-1,1):giantBoot(s_*1.85-.0,-.25,5.35,1.12,'8f2a1c' if s_<0 else 'c98a4a',bone,-s_,.35,coral if s_<0 else lemon)
    P([(-w/2,h),(w/2,h),(w/2,h+.5),(1.7,h+.5),(1.2,h+1.5),(-1.2,h+1.5),(-1.7,h+.5),(-w/2,h+.5)],.1,.4,'6a452b')
    hoop(0,-.18,h+.55,.72,.07,'c98a4a',True,28);C(0,-.2,h+.55,.13,.16,'c98a4a',14,front=True)
    for q in range(8):a=q*pi/4;tube((0,-.18,h+.55),(cos(a)*.7,-.18,h+.55+sin(a)*.7),.03,'c98a4a')
    pane(0,6.4,.9,1.6,'2a1710','ffb45e')
    for s_ in (-1,1):B(s_*2.25,-1.75,.85,.9,.35,.08,'87603f');[B(s_*2.25+q*.36,-1.75,.66,.08,.3,.36,'87603f') for q in (-1,1)]
def f412(w):
    """The Stage: a small theatre, all proscenium, curtain and lights."""
    h=11.4;mass(w,h,'17181f')
    for i in range(35):C((i-17)*.17,-.02,6.9,.11,5.2,['8e1420','a81c2a','74101a'][i%3],10)
    for r,c,y in ((3.05,'c9942f',-.2),(2.8,'8e1420',-.22),(2.66,'e6bf5a',-.25)):
        pts=arc(0,6.4,r,0,pi,28,y);pts=[(r,y,4.4)]+pts+[(-r,y,4.4)]
        for a,b_ in zip(pts,pts[1:]):beam(a,b_,.24 if r!=2.8 else .14,metal(c) if r!=2.8 else c,.3)
    bulbs([(2.93,-.42,4.4)]+arc(0,6.4,2.93,0,pi,30,-.42)+[(-2.93,-.42,4.4)],.26,.055)
    for i in range(9):   # swag
        for s_ in (-1,1):ball(s_*(.4+i*.28),-.22,8.25-.5*sin(i*pi/4)*(1 if i%4 else .2)-.09*i,.24,'a81c2a',.6)
    pts=[(-w/2+.05,0),(w/2-.05,0),(1.1,-2.0),(-1.1,-2.0)]   # wedge marquee
    emit([(a,b_,z) for z in (3.35,4.45) for a,b_ in pts],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'c9942f')
    emit([(a,b_,z) for z in (3.35,4.45) for a,b_ in pts],[(3,2,1,0),(4,5,6,7),(1,5,4,0),(2,6,5,1),(3,7,6,2),(0,4,7,3)],'c9942f')
    for a,b_ in ((pts[0],pts[3]),(pts[2],pts[1]),(pts[3],pts[2])):
        for z in (3.38,4.42):bulbs([(a[0],a[1]-.05,z),(b_[0],b_[1]-.05,z)],.2)
    B(0,-2.02,3.92,2.1,.04,.74,ink);text(0,-2.06,3.92,'THE STAGE',.5,glowing('ff5a4a'),deep=.02)
    for s_ in (-1,1):
        a=pts[0] if s_<0 else pts[2];b_=pts[3] if s_<0 else pts[1];m=((a[0]+b_[0])/2,(a[1]+b_[1])/2);ang=math.atan2(b_[1]-a[1],b_[0]-a[0])
        with local(m[0],m[1],3.9,ang):B(0,-.03,0,2.6,.05,.8,glowing('fff0cf'));text(0,-.07,.16,'LIVE TONIGHT',.32,ink);text(0,-.07,-.2,'FOUR BANDS',.3,'a81c2a')
    B(0,-1,3.33,1.6,1.7,.03,glowing('ffdf9a'))
    star(0,-.5,9.95,1.15,.3,gold);star(0,-.68,9.95,.8,.1,lemon)
    for s_ in (-1,1):   # lighting towers
        x=s_*(w/2-.28)
        for a in (-.16,.16):tube((x+a,-.25,4.5),(x+a,-.25,h+.8),.035,chrome)
        for q in range(18):beam((x-.16*(-1)**q,-.25,4.5+q*.42),(x+.16*(-1)**q,-.25,4.92+q*.42),.03,chrome)
        for q in range(3):C(x-s_*.1,-.5,6+q*1.9,.17,.34,ink,14,front=True);C(x-s_*.1,-.69,6+q*1.9,.15,.03,[ice,pink,lemon][q],14,front=True)
        pane(s_*2.35,1.9,1.5,2.2,'c9942f','ff8a5a','shop');poster(s_*2.35,1.95,1.1,1.7,ink,cream,'LIVE','4 BANDS','star',gold,-.14)
def f410(w):
    """Big Time Boots: bright mid-century shoe store with a two-storey boot over the door."""
    h=9;mass(w,h,'ede3cc',glow_='fff0cf')
    for i in range(int(w/.35)):
        for j in range(int((h-3.5)/.35)):B((i+.5)*w/int(w/.35)-w/2,-.02,3.6+j*.35,w/int(w/.35)-.02,.04,.33,gloss(pick(['f4ecd8','eadfc6','f8f2e3'] if (i+j)%5 else ['e0694a','2f8f8a'])))
    for s_ in (-1,1):   # deep display windows
        x=s_*1.9;B(x,-.12,1.95,1.65,.24,2.65,chrome);B(x,-.25,1.95,1.5,.02,2.5,glowing('ffe9c0'))
        for q in range(4):
            B(x,-.3,.85+q*.6,1.5,.1,.04,glass)
            for t in range(4):giantBoot(x+(t-1.5)*.36,-.32,.88+q*.6,.19,pick(['c8372d','1f6f78','2a1c18','d99a3a','f4efe2','8a3a6a']),bone)
    B(0,-.75,3.5,w,1.6,.2,'e0694a');B(0,-1.56,3.5,w,.05,.24,chrome)
    giantBoot(-.45,-.62,3.75,2.0,'c8372d','fff1cc',1,.42,lemon)
    B(1.72,-.12,7.6,2.0,.14,1.5,'1f6f78',.05);text(1.72,-.22,7.95,'BIG',.62,white);text(1.72,-.22,7.32,'TIME',.62,white)
    B(0,-.2,h+.75,w-.3,.22,1.25,'1f6f78',.05);text(0,-.33,h+.75,'BOOTS',1.25,lemon,deep=.04);bulbs([(-w/2+.2,-.34,h+.2),(w/2-.2,-.34,h+.2),(w/2-.2,-.34,h+1.3),(-w/2+.2,-.34,h+1.3),(-w/2+.2,-.34,h+.2)],.24)
    for x in (-1.9,1.9):tube((x,.2,h),(x,.2,h+.3),.06,chrome)
def f408(w):
    """Lucky Bastard: the whole front is a slot machine with a golden horseshoe for a door."""
    h=10.6;c='125a44';mass(w,h,c,glow_='9affc8');gm=metal('d9a441')
    B(0,-.15,7,w-.3,.3,5.2,'0e4635',.1);B(0,-.3,6.95,w-.9,.1,2.5,gm,.05)
    for i in range(3):
        x=(i-1)*1.42;B(x,-.37,6.95,1.26,.08,2.2,glowing('fff3d8'))
        text(x,-.43,6.95,'7',1.9,coral,'georgiab',deep=.05)
        for q in (-1,1):B(x,-.42,6.95+q*1.0,1.26,.05,.2,'8a8f86')
    pts=arc(0,8.45,w/2-.35,0,pi,20,-.2,1.5);P([(a,b_) for a,_,b_ in pts],-.15,.3,'0e4635');line([(a,-.34,b_) for a,_,b_ in pts],.07,gm);bulbs([(a*.93,-.36,8.45+(b_-8.45)*.9) for a,_,b_ in pts],.24,.05)
    text(0,-.36,8.95,'LUCKY',.95,glowing('6affc0'),deep=.04);text(0,-.36,5.15,'BASTARD SALOON',.42,lemon,'georgiab',deep=.03)
    x=w/2-.12;C(x,-.5,6.6,.28,.4,gm,18,front=True);tube((x,-.7,6.6),(x+.05,-.95,8.3),.07,chrome);ball(x+.05,-.97,8.45,.26,gloss('d8302a'))
    B(0,-.3,4.35,w-.5,.6,.35,gm,.05)   # coin tray
    for _ in range(46):C(U(-w/2+.5,w/2-.5),U(-.5,-.15),4.56+U(0,.12),.12,.04,gm,12)
    pts=arc(0,2.15,1.2,-.95,pi+.95,26,-.16)   # horseshoe
    for a,b_ in zip(pts,pts[1:]):beam(a,b_,.34,gm,.2)
    for i in range(2,26,3):ball(pts[i][0],-.3,pts[i][2],.06,ink,n=1)
    for s_ in (-1,1):
        B(s_*2.08,-.08,1.95,1.0,.1,2.4,gm);B(s_*2.08,-.14,1.95,.86,.03,2.25,glowing('f7f1de'))   # playing cards
        text(s_*2.08,-.17,2.75,'A' if s_<0 else 'K',.42,ink if s_<0 else 'c8302a','georgiab')
        if s_<0:
            for q in (-1,1):C(s_*2.08+q*.15,-.17,1.78,.17,.03,ink,16,front=True)
            P([(s_*2.08-.3,1.86),(s_*2.08+.3,1.86),(s_*2.08,2.32)],-.17,.03,ink);B(s_*2.08,-.17,1.55,.08,.03,.36,ink)
        else:P([(s_*2.08,1.4),(s_*2.08+.28,1.85),(s_*2.08,2.3),(s_*2.08-.28,1.85)],-.17,.03,'c8302a')
    for s_,r in ((-1,.3),(1,-.25)):   # dice on the parapet
        with local(s_*1.9,.3,h+.62,r):
            B(0,0,0,.95,.95,.95,'f7f1de',.1)
            for q in (((0,0),) if s_>0 else ((-.24,.24),(.24,-.24),(0,0),(.24,.24),(-.24,-.24))):C(q[0],-.49,q[1],.09,.03,ink,12,front=True)
def f400(w):
    """Whiskey Row: a tall rickhouse with a barrel for a water tank and a working still."""
    h=13.6;mass(w,h,'4d2c22');bricks_(w,3.3,h-.4,['5d3427','4f2b20','6b3e2e','45261d'],.55,.2)
    for i in range(3):
        for j,(z,hh) in enumerate(((6,2.5),(9.1,2.5),(12,2))):
            pane((i-1)*2.5,z,2.05,hh,'1c1f24',pick(['ffb45e','ffc877','8a5a34','ffd59a']),'factory',sill='8a8278');B((i-1)*2.5,-.05,z+hh/2+.24,2.4,.14,.22,'8a8278')
    for s_ in (-1,1):   # barrel racks beside the doors
        for a in range(3):
            for z in range(3):
                if z==2 and a==2:continue
                x=s_*(1.32+a*.86);zz=.95+z*.86
                C(x,-.05,zz,.41,.36,'8a5430',22,front=True);hoop(x,-.24,zz,.38,.03,gun,True,22);C(x,-.25,zz,.27,.02,'a5693c',18,front=True);text(x,-.27,zz,'WR',.2,ink,'georgiab')
    B(0,-.45,3.75,w,1.0,.16,gun)
    for x in (-w/2+.3,-1.2,1.2,w/2-.3):tube((x,-.9,3.8),(x,-.02,4.7),.03,gun)
    B(0,-.93,4.12,6.6,.12,.7,'1c1512');text(0,-1.01,4.12,'WHISKEY ROW',.68,glowing('ffb04a'),'georgiab',deep=.03)
    for k,z in enumerate((4.75,7.6,10.6)):   # fire escape
        B(-w/2+1.35,-.55,z,2.5,1.05,.07,gun);rail_(2.5,-1.05,z,x=-w/2+1.35,h=.9)
        if k<2:
            for t in (-.9,-.35):tube((-w/2+.4,t,z+.05),(-w/2+2.3,t,z+(2.85 if k==0 else 3.0)),.035,gun)
            for q in range(9):B(-w/2+.4+q*.21+.1,-.62,z+.2+q*.31,.2,.55,.03,gun)
    cu=metal('c4703a')   # still and pipework
    x=w/2-.95
    B(x,-.45,5.0,1.4,.9,.1,gun);C(x,-.5,5.75,.52,1.3,cu,24);ball(x,-.5,6.4,.52,cu);C(x,-.5,7.35,.16,1.2,cu,14,.1);line([(x,-.5,7.9),(x-.1,-.5,8.4),(x-.5,-.4,8.5),(x-.6,-.25,8.1),(x-.6,-.2,5.1)],.07,cu)
    for q in (-1,1):
        for y in (1,2.7):tube((q*1.25,y,h),(q*1.05,y,h+1.5),.08,gun)
    C(0,1.85,h+2.9,1.5,2.7,'8a5430',28,1.5);C(0,1.85,h+2.9,1.62,1.2,'94592f',28)
    for z in (1.75,2.35,3.45,4.05):hoop(0,1.85,h+z,1.6 if 2<z<3.9 else 1.53,.06,gun,n=28)
    text(0,.12,h+2.95,'WR',1.15,lemon,'georgiab',deep=.05)
def f421(w):
    """AJ's: a four-storey jukebox in blue glass and chrome."""
    h=13.5;mass(w,h,'142c4e',glow_='9fe0ff',dw=2.2)
    for i in range(int(w/.9)+1):
        x=-w/2+i*w/int(w/.9);B(x,-.03,(h+3.4)/2,.07,.1,h-3.4,chrome)
    for j in range(8):B(0,-.03,3.7+j*1.3,w,.08,.06,chrome)
    for i in range(int(w/.9)):
        for j in range(7):B(-w/2+(i+.5)*w/int(w/.9),-.02,4.35+j*1.3,w/int(w/.9)-.1,.03,1.2,gloss('1d4a7c') if rnd.random()<.6 else glowing(pick(['2a6cae','3a8ac8','1f4f86'])))
    R0=4.1;zc=8.5
    for k,c in enumerate(('ff4a4a','ff9a3a','ffd84a','4ae08a','3acaff','9a6aff')):   # tube-lit jukebox arch
        r=R0-k*.26;pts=[(r,-.35,4.6)]+arc(0,zc,r,0,pi,34,-.35)+[(-r,-.35,4.6)];line(pts,.1,neon(c),10)
    P([(p[0],p[2]) for p in [(2.6,0,4.6)]+arc(0,zc,2.6,0,pi,30)+[(-2.6,0,4.6)]],-.2,.25,'0c1a30')
    C(0,-.4,8.7,1.75,.12,gloss('14161c'),44,front=True);[hoop(0,-.47,8.7,r,.016,'5a6474',True,40) for r in (1.55,1.3,1.05)];C(0,-.48,8.7,.72,.05,glowing('e8443a'),30,front=True);star(0,-.54,8.7,.5,.05,white)
    text(0,-.45,6.05,"AJ'S",1.75,ice,'impact',deep=.08);text(0,-.42,4.95,'GOOD TIME BAR',.52,white,'arialbd',deep=.03)
    for i in range(13):B((i-6)*.62,-.5,3.72,.5,.5,.42,gloss(['d83a3a','f2efe2','2f7fd0'][i%3]),.06)
    B(0,-.4,3.42,w,.85,.14,chrome)
    for s_ in (-1,1):
        for q in range(2):
            x=s_*(2.0+q*1.85);pane(x,1.95,1.55,2.4,chrome,'3f8ac0','shop')
            for t in range(6):C(x+(t%2-.5)*.72,-.14,1.15+(t//2)*.8,.31,.03,ink,24,front=True);C(x+(t%2-.5)*.72,-.17,1.15+(t//2)*.8,.12,.03,pick(['e8443a','ffd84a','f2efe2','4ae08a']),16,front=True)
        for q in range(9):B(s_*(w/2-.22),-.12,4.6+q*.95,.28,.16,.7,neon(['3acaff','ffffff','ff4a4a'][q%3]))
    for x in (-1.2,1.2):tube((x,.6,h),(x*.5,.6,h+1.2),.09,chrome)   # lone star on the roof
    star(0,.5,h+2.45,1.9,.35,chrome);star(0,.27,h+2.45,1.55,.08,glowing('4ad0ff'));star(0,.2,h+2.45,.8,.08,white)
    roofRail(w,h,chrome)
def f419(w):
    """Boogie Bar: a wall of amplifiers under a set of longhorns."""
    h=12.4;mass(w,h,'16161a',glow_='ff9a6a',dw=2)
    def cab(x,z,cw,ch,cloth):
        B(x,-.22,z,cw,.46,ch,'1f1d1f',.06);B(x,-.46,z,cw-.24,.04,ch-.24,cloth)
        B(x,-.48,z+ch/2-.1,cw-.2,.04,.04,cream);B(x,-.48,z-ch/2+.1,cw-.2,.04,.04,cream)
        for q in (-1,1):
            B(x+q*(cw/2-.1),-.48,z,.04,.04,ch-.2,cream)
            for t in (-1,1):B(x+q*(cw/2-.09),-.42,z+t*(ch/2-.09),.24,.16,.24,chrome,.05)
    for i in (-1,1):
        for z in (5.55,8.15):cab(i*w/4,z,w/2-.1,2.5,'8a6a42')
        for z in (5.55,8.15):
            for q in (-1,1):
                x=i*w/4+q*1.05;C(x,-.5,z,.94,.06,'2a2422',34,front=True);hoop(x,-.54,z,.9,.045,chrome,True,34);C(x,-.55,z,.62,.06,'4a3c34',28,front=True);C(x,-.6,z,.26,.1,chrome if z>6 else gloss('14161c'),20,front=True)
    B(0,-.3,10.3,w-.1,.62,1.5,'1f1d1f',.06);B(0,-.63,10.3,w-.4,.05,1.2,metal('c9a45a'))   # amp head
    text(-1.15,-.68,10.3,'BOOGIE BAR',1.0,ink,'georgiaz',deep=.03)
    for q in range(4):
        x=2.05+q*.62;C(x,-.74,10.2,.2,.2,gloss('14161c'),18,front=True);beam((x,-.86,10.2),(x+.13*cos(q),-.86,10.2+.13*sin(q+1)),.04,cream);text(x,-.68,10.62,['VOL','BASS','MID','LOUD'][q],.14,ink,'arialbd')
    ball(w/2-.35,-.7,10.65,.1,coral)
    longhorn(0,-.75,h+.35,1.35,'e9dcc0','d8c7a0')
    for q in (-1,1):outline([(q*a,b_) for a,b_ in ((3.0,h-.5),(3.5,h+.5),(3.3,h+1.1),(3.9,h+.7),(4.2,h+1.9),(4.5,h+.6),(4.4,h-.5))],-.1,neon('ff6a2a'),.05);P([(q*a,b_) for a,b_ in ((3.0,h-.5),(3.5,h+.5),(3.3,h+1.1),(3.9,h+.7),(4.2,h+1.9),(4.5,h+.6),(4.4,h-.5))],.05,.15,'a8281c')
    B(0,-.6,3.75,w,1.3,.7,'1f1d1f',.05);text(0,-1.28,3.78,'ALL MY ROWDY FRIENDS',.42,coral,deep=.02)
    for s_ in (-1,1):
        for q in range(2):
            x=s_*(1.95+q*1.75);pane(x,1.9,1.45,2.2,'3a3a40','ff8a4a','tall');hungGuitar(x,1.45,pick(['c8302a','1a1a1e','e0a030']),True,1.25,-.1)
        line([(s_*(w/2-.4),-1.25,3.4),(s_*(w/2-.3),-1,2.6),(s_*(w/2-.5),-.5,1.6),(s_*(w/2-.3),-.25,.55)],.06,ink)
def f411(w):
    """Friends in Low Places: a timber and glass hall with a rooftop oasis and a scaffold sign."""
    h=12;mass(w,h,'b0623a',dw=2.6,dh=2.75);tm='6b3a20'
    for i in range(int(w/.42)):B((i+.5)*w/int(w/.42)-w/2,-.03,(3.3+h)/2,.36,U(.05,.1),h-3.3,pick(['b9693f','a65a33','c67a4a']))
    for i in range(3):   # three great arched windows with a crowd inside
        x=(i-1)*4.55;pane(x,6.7,3.6,5.0,tm,['ff9a5a','ffd27a','ff9a5a'][i],'arch',-.05)
        for q in range(7):
            u=x+(q-3)*.48;hh=U(.8,1.1);cc=pick(['5a2430','3a2a4a','28465a']);B(u,-.2,4.3+hh/2,.34,.03,hh,cc,.04);C(u,-.2,4.45+hh,.15,.03,cc,12,front=True)
            if q%2:beam((u+.12,-.2,4.1+hh),(u+.26,-.2,4.8+hh),.08,cc)
            if q%3==0:B(u,-.21,4.55+hh,.46,.04,.05,cc)
    for x in (-w/2+.35,-2.27,2.27,w/2-.35):   # tree-trunk columns
        C(x,-.35,(h+G)/2,.3,h-G,tm,12,.24);[beam((x,-.4,h-2),(x+q*1.1,-.4,h-.4),.2,tm) for q in (-1,1) if abs(x+q*1.1)<w/2]
    B(0,-.65,3.72,w,1.45,.2,tm);rail_(w-.2,-1.3,3.85,'e6c08a',.85)
    for q in range(int(w/1.2)):C(-w/2+.6+q*1.2,-1.35,3.6,.09,.3,warm,10,.12)
    for s_ in (-1,1):
        for q in range(2):pane(s_*(2.65+q*2.6),1.95,2.2,2.5,tm,'ffc877','tall')
    B(0,-.25,h+.1,w+.1,1.1,.3,tm)
    # roof sign on open steelwork
    for i in range(9):
        x=(i-4)*1.55;tube((x,.5,h),(x,.5,h+3.0),.05,gun);tube((x,.5,h+2.9),(x,2.2,h),.04,gun)
        if i<8:beam((x,.5,h+.2),(x+1.55,.5,h+1.6),.04,gun)
    for z in (.6,1.65,3.0):tube((-6.3,.5,h+z),(6.3,.5,h+z),.05,gun)
    text(0,.35,h+2.3,'FRIENDS',1.75,lemon,'georgiab',deep=.07);text(0,.35,h+1.0,'IN LOW PLACES',.95,coral,'georgiab',deep=.05)
    for s_ in (-1,1):   # palms and thatch at the roof corners
        x=s_*(w/2-1)
        tube((x,1.4,h),(x+s_*.3,1.4,h+3.4),.16,'8a5a34',10,.1)
        for q in range(9):
            a=q*tau/9;pts=[(x+s_*.3+cos(a)*t*1.7,1.4+sin(a)*t*1.7,h+3.4+.55*sin(t*2.6)-.7*t*t) for t in (0,.3,.6,.85,1)]
            for k_,(p,p2) in enumerate(zip(pts,pts[1:])):beam(p,p2,.42-.09*k_,pick(['2f7a45','3f9a58','276a4a']),.05)
def suit(x,z,c,c2):
    """Embroidered jacket on a window stand."""
    P([(x+a,z+b_) for a,b_ in ((-.36,-.5),(.36,-.5),(.3,.1),(.42,.5),(.14,.62),(-.14,.62),(-.42,.5),(-.3,.1))],-.17,.06,c)
    for q in (-1,1):
        beam((x+q*.38,-.17,z+.48),(x+q*.55,-.2,z-.3),.17,c,.06);P([(x+q*a,z+b_) for a,b_ in ((.02,.0),(.14,.62),(.26,.4))],-.21,.03,c2)
        star(x+q*.2,-.22,z-.1,.09,.03,c2)
    C(x,-.17,z-.78,.03,.5,gold,8)
def f409(w):
    """Nudie's: the building wears a rhinestone suit, with the Cadillac parked over the door."""
    h=10.4;mass(w,h,'b52a66',glow_='ff9ac0',dw=2)
    P([(-w/2,3.5),(-1.1,3.5),(-.15,h-3),(-2.4,h),(-w/2,h)],-.03,.1,'c93674');P([(w/2,3.5),(1.1,3.5),(.15,h-3),(2.4,h),(w/2,h)],-.03,.1,'c93674')
    P([(-1.1,3.5),(1.1,3.5),(.15,h-3),(-.15,h-3)],-.02,.1,'f6ead2');P([(-2.4,h),(2.4,h),(.15,h-3),(-.15,h-3)],-.02,.1,'f6ead2')
    for s_ in (-1,1):   # lapels, piping, embroidery
        P([(s_*a,b_) for a,b_ in ((2.4,h),(3.6,h),(3.3,h-1.6),(2.7,h-1.5),(.2,h-3.1))],-.14,.14,'2a1230')
        line([(s_*a,-.24,b_) for a,b_ in ((2.4,h),(.2,h-3.1),(1.12,3.6))],.05,gold);line([(s_*a,-.24,b_) for a,b_ in ((3.6,h),(3.3,h-1.6),(2.7,h-1.5),(.2,h-3.1))],.04,gold)
        rose_(s_*3.95,-.16,7.3,.62,'e8263a');rose_(s_*2.75,-.16,6.1,.4,'ffd84a','e8263a');rose_(s_*4.45,-.16,5.4,.42,'3acaff','ffffff')
        line([(s_*(3.95+.25*sin(t*.7)),-.12,6.8-t*.22) for t in range(12)],.05,'3f9a58')
        for q in range(5):C(s_*(3.4+.35*(q%2)),-.13,6.4-q*.42,.15,.05,'3f9a58',8,front=True)
        for i in range(26):   # rhinestones
            a=i*.55;ball(s_*(3.95+cos(a)*(.85+.012*i)),-.15,7.3+sin(a)*(.85+.012*i),.05,white if i%2 else ice,n=1)
        for i in range(16):ball(s_*(2.5-i*.142),-.25,h-.35-i*.185,.05,white,n=1)
    P([(-.35,h-2.9),(.35,h-2.9),(.55,h-4.6),(0,h-5.0),(-.55,h-4.6)],-.16,.1,'2a1230')   # tie
    star(0,-.24,h-3.1,.3,.08,gold)
    B(0,-.35,3.55,w,.8,.36,'2a1230')
    for i in range(int(w/.12)):B((i+.5)*.12-w/2,-.76,3.15,.07,.05,U(.62,.78),pick(['f6ead2','e8d6b2']))   # fringe
    for x in (-1.9,0,1.9):tube((x,.2,h-.1),(x,-.1,h+1.1),.05,gun)
    P([(cos(t*tau/30)*3.1,h+.85+sin(t*tau/30)*1.12) for t in range(30)],-.16,.12,'2a1230');outline([(cos(t*tau/30)*3.1,h+.85+sin(t*tau/30)*1.12) for t in range(30)],-.25,lemon,.045)
    text(0,-.32,h+1.05,"Nudie's",1.75,pink,'segoescb',deep=.07);text(0,-.3,h+.1,'HONKY TONK',.42,lemon,'arialbd',deep=.03)
    with local(0,-1.0,4.42,0,.82):   # the white Cadillac
        k=gloss('f8f2e4')
        B(0,0,0,5.9,1.4,.62,k,.12);B(.35,.05,.5,2.7,1.15,.5,glass,.1);B(.35,.05,.8,2.6,1.1,.1,k,.05);B(0,-.72,-.12,5.95,.08,.09,chrome);B(0,-.72,.17,5.7,.05,.04,gold)
        for q in (-1,1):C(1.85*q,-.62,-.26,.46,.26,ink,28,front=True);C(1.85*q,-.77,-.26,.3,.05,chrome,24,front=True)
        P([(-2.95,.25),(-1.6,.25),(-2.95,.95)],-.55,.12,k);P([(-2.95,.25),(-1.6,.25),(-2.95,.95)],.55,.12,k);C(-2.98,-.55,.45,.09,.1,coral,12,front=True)
        ball(2.95,-.4,.08,.17,white);longhorn(2.6,-.35,.62,.38)
    for s_ in (-1,1):
        for q in range(2):pane(s_*(2.0+q*1.95),1.85,1.6,2.0,'2a1230','ff9ac0','shop')
        suit(s_*2.0,1.95,'c8302a' if s_<0 else '1f8a88','ffe3ad');suit(s_*3.95,1.95,'fff1cc' if s_<0 else '246d9d','d83a6a' if s_<0 else 'ffd84a')
def f401(w):
    """Merchants: an 1890s hotel with a corner turret, bays and a mansard roof."""
    h=10.6;mass(w,h,'9a4a32',dw=1.9);bricks_(w,3.9,h-.8,['a5533a','94452f','b36045','873d2a'],.48,.17);st='e9dcc0'
    B(0,-.12,3.75,w,.36,.34,st)
    for i in range(7):   # cast-iron ground floor
        x=(i-3)*(w-.5)/6
        if abs(x)>.6:C(x,-.18,2.05,.13,2.9,'1f4a3a',14);B(x,-.18,3.45,.42,.4,.22,'1f4a3a');B(x,-.18,.62,.4,.38,.3,'1f4a3a')
    for i in (-3,-2,-1,1,2,3):
        x=(i-.5*(1 if i>0 else -1))*(w-.5)/6
        if abs(x)>1.05:pane(x,2.0,1.65,2.2,'1f4a3a','ffd9a0','tall')
    for i in (-2.5,-1.5,1.5,2.5):   # canvas half-round awnings
        x=i*(w-.5)/6
        for q in range(7):
            a=q*pi/12;b_=(q+1)*pi/12
            if q<6:emit([(x+s_*.95,-sin(t)*1.0,3.55-(1-cos(t))*.72) for t in (a,b_) for s_ in (-1,1)],[(0,1,3,2),(2,3,1,0)],'1f6a4e' if q%2 else '2a7a5c')
    for z,hh in ((5.55,2.1),(8.35,1.9)):
        for i in range(6):
            x=(i-2.5)*1.85-.75
            if abs(x+.75)<.95:continue
            pane(x,z,.95,hh,st,pick(['ffc877','ffd9a0','5a7a94','ffb45e']),'arch',sill=st);pts=arc(x,z+hh/2-.475,.66,0,pi,10,-.12);[beam(a,b_,.16,st,.16) for a,b_ in zip(pts,pts[1:])]
    with local(-.75,0):   # oriel bay
        for z,hh in ((5.5,2.3),(8.3,2.2)):
            for a,x,y in ((0,0,-.95),(.75,1.0,-.55),(-.75,-1.0,-.55)):
                with local(x,y,z,a):B(0,0,0,1.15,.16,hh,st);B(0,-.1,.05,.78,.04,hh-.55,glowing('ffd9a0'));B(0,-.13,.05,.04,.03,hh-.55,st);B(0,-.13,.25,.78,.03,.04,st)
            B(0,-.42,z+hh/2+.05,2.7,1.2,.16,st);B(0,-.42,z-hh/2-.05,2.7,1.2,.16,st)
        C(0,-.35,4.05,.95,.5,st,18,1.25)
    B(-.75,-.42,9.6,2.7,1.2,.12,st)
    cornice(w,h-.15,st,'cdbb98')
    P([(-w/2,h),(w/2,h),(w/2-.6,h+2.1),(-w/2+.6,h+2.1)],1.0,1.6,'3f4a56')   # slate mansard
    for j in range(8):
        a=w/2-j*.075-.05
        for i in range(int(a*2/.42)):B(-a+(i+.5)*2*a/int(a*2/.42),.18,h+.14+j*.25,.39,.05,.22,pick(['4a5663','3d4854','56636f','6a4a55']))
    for x in (-4.6,-2.2,1.0,3.2):   # dormers
        pane(x,h+1.05,.7,1.0,st,'ffc877','sash',-.02);P([(x-.62,h+1.65),(x+.62,h+1.65),(x,h+2.2)],-.05,.3,st)
    rail_(w-1.5,.6,h+2.1,'1c2024',.5,0,True)
    x=w/2-1.15   # turret
    C(x,-.25,6.9,1.25,6.2,'a5533a',20);C(x,-.25,3.95,.75,.8,st,20,1.25)
    for z in (4.5,7.1,9.95):C(x,-.25,z,1.33,.2,st,20)
    for z in (5.8,8.5):
        for a in (-.75,0,.75):
            with local(x,-.25,z,a):B(0,-1.24,0,.62,.08,1.6,st);B(0,-1.29,0,.46,.04,1.42,glowing('ffd9a0'));B(0,-1.32,0,.04,.03,1.42,st)
    C(x,-.25,h+2.0,1.6,4.0,'3f4a56',20,.05);ball(x,-.25,h+4.05,.14,gold);tube((x,-.25,h+4),(x,-.25,h+4.9),.03,gold)
    B(1.95,-.36,4.0,3.6,.08,.62,'14352a');text(1.95,-.42,4.0,'MERCHANTS',.5,glowing('ffcf7a'),'georgiab',deep=.02)
    for s_ in (-1,1):lantern(s_*1.15,2.75)
fronts={'428':f428,'422':f422,'420':f420,'418':f418,'416B':f416,'412':f412,'410':f410,'408':f408,'400':f400,'421':f421,'419':f419,'411':f411,'409':f409,'401':f401}
only=arg('only').split(',') if arg('only') else list(fronts)
for sgn,rows in ((1,spc.rows[:9]),(-1,spc.rows[9:])):
    edge=-46.51
    for row in rows:
        width=21.02*row[2]/sum(t[2] for t in rows)
        cx=(edge+width/2)*2.7;edge+=width
        if row[0] not in only:continue
        R=row[0];begin('Front '+R)
        with local(cx,(-5.5+sgn*2.45)*2.7,0,0 if sgn==1 else pi):fronts[R](width*2.7-.03)
        finish();b.ops.object.select_all(action='DESELECT')
        parts=[o for o in s.objects if o.type in ('MESH','FONT') and not o.name.startswith('Front_')]
        for o in parts:
            o.select_set(True)
            if o.type=='FONT':o.data.bevel_depth=0
        b.context.view_layer.objects.active=next(o for o in parts if o.type=='MESH')
        b.ops.object.convert(target='MESH');b.ops.object.join();obj=b.context.object;obj.name='Front_'+R
        for slot in obj.material_slots:
            m=slot.material
            if m.name.startswith('Paint_'):continue
            col=''.join('%02x'%round((1.055*v**(1/2.4)-.055)*255) for v in m.diffuse_color[:3]);p=m.node_tree.nodes['Principled BSDF'].inputs
            lit_=p['Emission Strength'].default_value if p['Emission Color'].default_value[0]>0 or p['Emission Color'].default_value[2]>0 else 0
            tag='Paint_'+col+('_lit' if lit_ and not (p['Emission Strength'].default_value==1 and p['Emission Color'].default_value[0]==1) else '_metal' if p['Metallic'].default_value>.5 else '_gloss' if p['Roughness'].default_value<.3 else '')
            slot.material=palette.setdefault(tag,b.data.materials.get(tag) or b.data.materials.new(tag))
        print('FRONT',R,len(obj.data.vertices),len(obj.material_slots),flush=True)
b.ops.export_scene.fbx(filepath=str(out/'BroadwayFronts.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
b.ops.wm.save_as_mainfile(filepath=str(out/'BroadwayFronts.blend'))
