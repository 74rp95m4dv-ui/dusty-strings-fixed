"""Individual designs for the 14 Broadway ground floors and their 24 upstairs spaces. Run by broadway_inside.py.

Metres, room centred on 0,0; stage at +y, stairs through the front wall at x -1.05..3.17.
gig.py places people, so these stay put: centre aisle |x|<.45, bartenders 1.02 off the bar wall,
counters 1.35-2.15 off the wall, high tables where spots() says, stage 3.36 deep and .48/.73 high."""
RW=RD=RH=1;GL,GR=-1.05,3.17
ALL=('left','right','back','fl','fr');SD=('left','right','fl','fr');LR=('left','right')
@contextmanager
def wall(k):
    p={'back':(0,RD,0,0,2*RW),'left':(-RW,0,0,pi/2,2*RD),'right':(RW,0,0,-pi/2,2*RD),
       'fl':((GL-RW)/2,-RD,0,pi,GL+RW),'fr':((GR+RW)/2,-RD,0,pi,RW-GR)}[k]
    with local(*p[:4]):yield p[4]
_f=(src/'finishes.py').read_text(encoding='utf-8-sig')
exec(compile('def trim('+_f.split('def trim(')[1].split('# Floors')[0]+_f.split('# Wall finishes')[1].split('# Ceilings')[0],'finishes_wide','exec'))
def room(w,d,h,gap=(-1.05,3.17)):
    global RW,RD,RH,GL,GR
    RW,RD,RH=w,d,h;GL,GR=gap
# ---- floors, any size
def fPlanks(cols,width=.2,along='y'):
    W,D=(RW,RD) if along=='y' else (RD,RW);n=int(2*W/width)
    for i in range(n):
        a=-D-U(0,1.5)
        while a<D:
            e=a+U(1.6,3.2);lo=max(a,-D);hi=min(e,D)
            if hi>lo:
                u=-W+(i+.5)*2*W/n;k=2*W/n-.008
                if along=='y':B(u,(lo+hi)/2,-.008,k,hi-lo-.008,.024,pick(cols))
                else:B((lo+hi)/2,u,-.008,hi-lo-.008,k,.024,pick(cols))
            a=e
def fCheck(c1,c2,size=.6,turn=False):
    if turn:
        s_=size*1.4142
        for i in range(int(2*RW/s_)+1):
            for j in range(int(2*RD/s_)+1):
                for q,c in ((0,c1),(1,c2)):
                    x=-RW+(i+.5*q)*s_;y=-RD+(j+.5*q)*s_
                    if abs(x)<RW and abs(y)<RD:B(x,y,-.009+.001*q,size-.012,size-.012,.024,c,rot=(0,0,pi/4))
        return
    nx,ny=round(2*RW/size),round(2*RD/size)
    for i in range(nx):
        for j in range(ny):B(-RW+(i+.5)*2*RW/nx,-RD+(j+.5)*2*RD/ny,-.008,2*RW/nx-.008,2*RD/ny-.008,.024,c1 if (i+j)%2 else c2)
def fHex(c,accent,r=.24,every=4):
    dx=r*1.732;dy=r*1.5
    for i in range(int(2*RW/dx)+1):
        for j in range(int(2*RD/dy)+1):
            x=-RW+i*dx+(j%2)*dx/2;y=-RD+j*dy
            if abs(x)<RW and abs(y)<RD:
                with local(x,y,0,pi/6):C(0,0,-.008,r-.01,.024,accent if (i+2*(j//2))%every==0 and j%2==0 else c,6)
def fSlab(c,joint,size=1.8,chips=None,n=700):
    B(0,0,-.01,2*RW,2*RD,.024,c)
    for i in range(1,int(2*RW/size)+1):B(-RW+size*i,0,.002,.016,2*RD,.006,joint)
    for i in range(1,int(2*RD/size)+1):B(0,-RD+size*i,.002,2*RW,.016,.006,joint)
    if chips:
        for _ in range(n):a=U(.03,.09);B(U(-RW+.1,RW-.1),U(-RD+.1,RD-.1),.003,a,a*U(.6,1.6),.007,pick(chips),rot=(0,0,U(0,3)))
def fCarpet(c,marks,step=.9,kind='diamond'):
    B(0,0,-.006,2*RW,2*RD,.024,c)
    for i in range(int(2*RW/step)+1):
        for j in range(int(2*RD/step)+1):
            x=-RW+(i+.5*(j%2))*step;y=-RD+(j+.5)*step
            if abs(x)>RW-.25 or abs(y)>RD-.2:continue
            if kind=='diamond':
                B(x,y,.008,.5,.5,.006,marks[0],rot=(0,0,pi/4));B(x,y,.012,.32,.32,.006,marks[1],rot=(0,0,pi/4));B(x,y,.016,.13,.13,.006,marks[0],rot=(0,0,pi/4))
            elif kind=='ring':C(x,y,.008,.36,.006,marks[0],20);C(x,y,.012,.26,.006,c,20);C(x,y,.016,.14,.006,marks[1],14)
            else:
                for q in range(5):a=q*tau/5;C(x+cos(a)*.13,y+sin(a)*.13,.01,.1,.008,marks[0],10)
                C(x,y,.016,.07,.01,marks[1],10)
def fHerring(cols,l=.8,w=.16):
    n=max(3,round(l/w));q=.70711;m=int((RW+RD)*1.5/w)
    B(0,0,-.012,2*RW,2*RD,.02,cols[-1])
    def lay(u,v,turn):
        x,y=(u-v)*q*w,(u+v)*q*w
        if abs(x)<RW and abs(y)<RD-.12:B(x,y,-.006,n*w-.012,w-.012,.024,pick(cols),rot=(0,0,-pi/4 if turn else pi/4))
    # every row holds a board, then n cells filled by boards laid the other way
    for a in range(-m,m):
        for k in range(-m//(2*n)-1,m//(2*n)+2):
            lay(a+2*n*k+n/2,a+.5,False);lay(a+.5,a-2*n+1+2*n*k+n/2,True)
# ---- ceilings
def cBeams(c,n=6,size=.24,along='x',z=None):
    z=z or RH
    for i in range(n):
        if along=='x':B(0,-RD+(i+.5)*2*RD/n,z-size/2,2*RW,size*.8,size,c)
        else:B(-RW+(i+.5)*2*RW/n,0,z-size/2,size*.8,2*RD,size,c)
def cTin(c,c2,size=.8):
    nx,ny=round(2*RW/size),round(2*RD/size)
    for i in range(nx):
        for j in range(ny):
            x=-RW+(i+.5)*2*RW/nx;y=-RD+(j+.5)*2*RD/ny
            B(x,y,RH-.012,size-.03,size-.03,.024,c);B(x,y,RH-.03,size*.62,size*.62,.024,c2);C(x,y,RH-.05,size*.16,.03,c,8)
def cCoffer(c,inner,nx=4,ny=6,boss=None):
    for i in range(nx+1):B(-RW+i*2*RW/nx,0,RH-.12,.2,2*RD,.24,c)
    for j in range(ny+1):B(0,-RD+j*2*RD/ny,RH-.12,2*RW,.2,.24,c)
    for i in range(nx):
        for j in range(ny):
            x=-RW+(i+.5)*2*RW/nx;y=-RD+(j+.5)*2*RD/ny
            B(x,y,RH-.012,2*RW/nx-.4,2*RD/ny-.4,.024,inner)
            if boss:C(x,y,RH-.05,.14,.08,boss,12)
def cTruss(c,n=5,drop=.75,wood=False):
    for i in range(n):
        y=-RD+(i+.5)*2*RD/n;k=.16 if wood else .08
        for z in (RH-.12,RH-drop):B(0,y,z,2*RW,k,k,c)
        m=int(2*RW/1.0)
        for j in range(m):a=-RW+j*2*RW/m;b_=a+2*RW/m;beam((a,y,RH-.12 if j%2 else RH-drop),(b_,y,RH-drop if j%2 else RH-.12),k*.7,c)
def cStars(n=60,cols=None):
    for _ in range(n):ball(U(-RW+.3,RW-.3),U(-RD+.4,RD-.4),RH-.05,U(.02,.05),pick(cols or [warm,cool]),n=1)
def panel(c,cap,h=1.1,inset=None,sides=SD,step=.85):
    for k in sides:
        with wall(k) as w:
            if w<.15:continue
            n=max(1,round(w/step));B(0,-.03,h/2,w,.06,h,c);B(0,-.07,h,w,.14,.07,cap);B(0,-.06,.08,w,.1,.16,cap)
            for i in range(n):B((i+.5)*w/n-w/2,-.065,h*.55,w/n-.18,.03,h*.62,inset or c)
def band(c,z,k=.1,sides=SD,depth=.1):
    for s_ in sides:
        with wall(s_) as w:
            if w>.15:B(0,-depth/2,z,w,depth,k,c)
def stripe(a,b,z0,z1,step=.3,sides=SD):
    for k in sides:
        with wall(k) as w:
            n=max(1,int(w/step))
            for i in range(n):B((i+.5)*w/n-w/2,-.012,(z0+z1)/2,w/n,.024,z1-z0,a if i%2 else b)
def tuft(c,c2,stud,z0,z1,step=.55,sides=SD):
    for k in sides:
        with wall(k) as w:
            B(0,-.02,(z0+z1)/2,w,.04,z1-z0,c)
            for i in range(int(w/step)):
                for j in range(int((z1-z0)/step*2)):
                    x=(i+.5+(j%2)*.5)*step-w/2;z=z0+(j+.75)*step/2
                    if x<w/2-.15 and z<z1-.15:B(x,-.05,z,step*.62,.08,step*.62,pick([c,c2]),.03,rot=(0,pi/4,0));ball(x+step/2,-.06,z,.028,stud,n=1)
def logs(cols,z0,z1,r=.13,sides=SD):
    for k in sides:
        with wall(k) as w:
            for j in range(int((z1-z0)/(2*r))):
                z=z0+(j+.5)*2*r;c=pick(cols);n=int(w/.1);solid=[not (openings and gone(pos(-w/2+(q+.5)*w/n,-.02,z))) for q in range(n)]+[False]
                a=0   # stop each log at a doorway
                for q in range(n+1):
                    if not solid[q]:
                        if q>a:tube((-w/2+a*w/n,-.02,z),(-w/2+q*w/n,-.02,z),r,c,8)
                        a=q+1
def drape(cols,z0,z1,sides=LR,step=.17,x0=None,x1=None,y=-.06):
    for k in sides:
        with wall(k) as w:
            a=-w/2 if x0 is None else x0;b_=w/2 if x1 is None else x1
            for i in range(int((b_-a)/step)):C(a+(i+.5)*step,y-.03*(i%2),(z0+z1)/2,step*.62,z1-z0,cols[i%len(cols)],8)
def frame(u,z,w,h,c,inner,y=0):
    B(u,y-.03,z,w,.06,h,c);B(u,y-.065,z,w-.14,.02,h-.14,inner)
def portrait(u,z,s_=1,c=None,hat=True,y=0):
    """Framed performer."""
    frame(u,z,.8*s_,1.02*s_,c or gold,pick(['b98a5a','6f8a8c','8a5a4a','c9b48a','4a5a6a']),y)
    y-=.09;k=pick([ink,'5a2430','28465a','f0e2c0']);sk=pick(['d9a27c','8a5a3c','f0c8a0','6b4630'])
    P2([(u-.27*s_,z-.42*s_),(u+.27*s_,z-.42*s_),(u+.2*s_,z-.12*s_),(u-.2*s_,z-.12*s_)],y,k);C(u,y,z+.06*s_,.13*s_,.02,sk,16,front=True)
    if hat:B(u,y-.012,z+.15*s_,.42*s_,.02,.045*s_,ink);B(u,y-.012,z+.23*s_,.21*s_,.02,.14*s_,ink)
    else:C(u,y+.004,z+.1*s_,.17*s_,.02,pick(['3a2418','c98a3a','1a1a1e','a84a2a']),16,front=True)
def P2(pts,y,c,d=.02):
    a=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(pts,pts[1:]+pts[:1]));poly(pts if a>0 else list(reversed(pts)),y,d,c)
def star5(x,y,z,r,c,d=.06):
    P2([(x+sin(q*pi/5)*r*(1 if q%2==0 else .42),z+cos(q*pi/5)*r*(1 if q%2==0 else .42)) for q in range(10)],y,c,d)
def ring(x,y,z,r,t,c,n=36):hoop(x,y,z,r,t,c,True,n)
def arcpts(x,z,rx,rz,a0=0,a1=pi,n=28):return [(x+cos(a0+(a1-a0)*i/n)*rx,z+sin(a0+(a1-a0)*i/n)*rz) for i in range(n+1)]
def neonArc(pts,y,c,r=.035):line([(a,y,b_) for a,b_ in pts],r,c,6)
def cactus(x,y,z,s_,c='2f8a5a'):
    with local(x,y,z,0,s_):
        C(0,0,.75,.17,1.5,c,10);ball(0,0,1.5,.17,c)
        for q,a,b_ in ((-1,.55,1.15),(1,.8,1.35)):tube((0,0,a),(q*.42,0,a),.11,c,8);tube((q*.42,0,a),(q*.42,0,b_),.11,c,8);ball(q*.42,0,a,.11,c,n=1);ball(q*.42,0,b_,.11,c,n=1)
def barrel(x,y,z,r=.36,h=1,c='8a5430',m=None):
    m=m or gun;C(x,y,z+h*.25,r*.86,h*.5,c,16,r);C(x,y,z+h*.75,r,h*.5,c,16,r*.86)
    for q in (.12,.36,.64,.88):C(x,y,z+h*q,r*(1.03 if .3<q<.7 else .95),.045,m,16)
def barrelEnd(x,y,z,r,word='WR'):
    C(x,y,z,r,.3,'8a5430',20,front=True);C(x,y-.15,z,r*.96,.03,gun,20,front=True);C(x,y-.17,z,r*.86,.03,'a5693c',18,front=True);text(x,y-.195,z,word,r*.5,ink,'georgiab')
def record(x,y,z,r,label_,front=True,n=28):
    C(x,y,z,r,.03,gloss('14161c'),n,front=front)
    if front:hoop(x,y-.018,z,r*.72,.006,'4a4f5a',True,24);C(x,y-.02,z,r*.34,.02,label_,16,front=True)
    else:hoop(x,y,z+.018,r*.72,.006,'4a4f5a',False,24);C(x,y,z+.02,r*.34,.02,label_,16)
def wheelLamp(x,y,z,r,c='6a452b'):
    hoop(x,y,z,r,.05,c,n=28);C(x,y,z,.12,.14,c,12);tube((x,y,z),(x,y,RH),.025,gun)
    for q in range(8):a=q*pi/4;tube((x,y,z),(x+cos(a)*r,y+sin(a)*r,z),.028,c,6);C(x+cos(a)*r,y+sin(a)*r,z+.12,.05,.18,warm,8)
def tapered(x,y,z,c,h=.34):C(x,y,z,.2,h,c,14,.07);ball(x,y,z-h*.4,.075,warm);tube((x,y,z+h/2),(x,y,RH),.01,ink)
# ---- seats and tables
def tumbler(x,y,z,c='d8ecf0'):C(x,y,z+.055,.036,.11,gloss(c),8,.042);C(x,y,z+.115,.04,.015,gloss('f4f8f8'),8)
def stool(x,y,kind,c,m=None):
    if kind=='saddle':
        C(x,y,.36,.05,.72,gun,8);C(x,y,.02,.2,.04,gun,14);ball(x,y,.76,.21,'7a3f22',1,.45);B(x,y,.8,.1,.42,.06,'5a2c18',.03);ball(x,y-.17,.9,.05,'5a2c18',n=1)
        for q in (-1,1):B(x+q*.2,y,.62,.04,.22,.3,'8f4c2a',.02)
    elif kind=='keg':C(x,y,.33,.17,.66,metal('aeb6ba'),14);hoop(x,y,.2,.175,.015,gun,n=14);C(x,y,.7,.19,.08,c,14)
    elif kind=='cask':barrel(x,y,0,.2,.68);C(x,y,.71,.2,.07,c,14)
    elif kind=='stump':C(x,y,.35,.19,.7,'6b4630',9,.17);C(x,y,.71,.17,.02,'d6a870',9)
    elif kind=='tulip':C(x,y,.02,.21,.04,'f4efe6',18);C(x,y,.35,.03,.7,'f4efe6',8);C(x,y,.72,.2,.12,c,18,.23)
    elif kind=='crate':crate(x,y,0,.34,.62,'c78d4f');B(x,y,.66,.36,.36,.07,c,.02)
    elif kind=='tire':[C(x,y,.1+q*.19,.24,.17,'1b1c20',16) for q in range(3)];C(x,y,.62,.2,.1,c,16)
    else:barstool(x,y,c,m)
def spots(t,off=1.29):
    for j in range(3):yield t*(RW-off),-RD+2.58+j*(2*RD-7.72)/2
def high(x,y,kind,c,c2,st='std',sc=None):
    if kind=='vinyl':C(x,y,.03,.3,.05,gun,20);C(x,y,.53,.05,1.02,chrome,10);record(x,y,1.05,.5,c,False)
    elif kind=='spool':C(x,y,.05,.48,.1,c,20);C(x,y,.55,.22,.95,c2,14);C(x,y,1.04,.52,.08,c,20);C(x,y,1.09,.07,.02,ink,10)
    elif kind=='drum':
        C(x,y,.5,.31,1,c,18)
        for z in (.03,.35,.67,.98):hoop(x,y,z,.315,.018,c2,n=18)
        C(x,y,1.05,.47,.05,c2,20)
    elif kind=='barrel':barrel(x,y,0,.38,1.02,c);C(x,y,1.06,.48,.05,c2,20)
    elif kind=='poker':C(x,y,.03,.32,.05,gold,20);C(x,y,.5,.08,1,c2,12);C(x,y,1.02,.56,.09,c2,8);C(x,y,1.07,.46,.02,c,8);[C(x+U(-.25,.25),y+U(-.25,.25),1.1,.04,U(.03,.09),pick(['d8302a','f4efe2','1a5aa0']),10) for _ in range(7)]
    elif kind=='case':B(x,y,.52,.74,.62,1.02,c,.02);[B(x+a*.35,y+b_*.29,z,.1,.1,.1,chrome,.02) for a in (-1,1) for b_ in (-1,1) for z in (.06,.98)];B(x,y-.32,.55,.76,.02,.05,chrome);B(x,y,1.05,.8,.68,.05,c2)
    elif kind=='cloth':C(x,y,.52,.4,1.02,c,20,.3);C(x,y,1.05,.5,.03,c2,24)
    elif kind=='tulip':C(x,y,.03,.32,.05,'f4efe6',24);C(x,y,.3,.22,.5,'f4efe6',16,.04);C(x,y,.8,.04,.5,'f4efe6',12,.2);C(x,y,1.05,.5,.05,c,28)
    elif kind=='stump':C(x,y,.52,.36,1.04,'6b4630',9,.32);C(x,y,1.06,.5,.06,'d6a870',10)
    else:C(x,y,.03,.3,.05,chrome,20);C(x,y,.53,.05,1.02,chrome,10);C(x,y,1.05,.5,.07,c,28);hoop(x,y,1.05,.5,.03,chrome,n=28)
    tumbler(x+.12,y-.1,1.08);tumbler(x-.15,y+.12,1.08,'e0a040')
    for i in (-1,1):stool(x,y+i*.76,st,sc or c)
# ---- bars. Wall space; bartender walks between -.55 and -1.3.
def shelves(L,c,zs,lit_=None,step=.15):
    for z in zs:
        B(0,-.19,z,L,.3,.045,c)
        if lit_:B(0,-.05,z+.16,L,.02,.26,lit_)
        bottles(0,-.19,z+.025,int((L-.5)/step),step)
plates={'422':'35103f','409':'3a1230','418':'0c3338','408':'0a2018','401':'14352a','421':'0c1a30','420':'3a1d10','428':'2a0c10','416B':'24120a','412':'2a080e','411':'2a1408'}
def tavern(L,kind,name,neon_,c='5a2c1c',c2='8a4a2a',seat_='std',sc='8a2a20',n=None,top=None,z1=3.1):
    n=n or int(L/1.05);k=max(2,int(L/.9));top=top or gloss('3a1c12')
    slots=[(i+.5)*L/k-L/2 for i in range(k)]
    B(0,-.25,.5,L,.46,1,c)   # back counter
    B(0,-.25,1.02,L,.5,.05,top)
    if kind=='saloon':   # carved mahogany, arched mirrors and columns
        B(0,-.04,2,L,.08,1.95,c);m=max(3,int(L/1.9))
        for i in range(m):
            x=(i+.5)*L/m-L/2;w=L/m-.4;B(x,-.1,1.72,w,.03,1.25,metal('8a8f92',.12));C(x,-.1,2.34,w/2,.03,metal('8a8f92',.12),24,front=True);bottles(x,-.24,1.05,int(w/.14),.14)
            B(x,-.2,1.62,w,.2,.04,c2);bottles(x,-.2,1.64,int(w/.16),.16)
        for i in range(m+1):x=-L/2+i*L/m;C(x,-.3,2.0,.09,1.9,c2,12);B(x,-.3,3.0,.3,.34,.16,c2);B(x,-.3,1.09,.26,.32,.1,c2)
        B(0,-.24,z1,L+.2,.55,.14,c2);B(0,-1.75,.52,L,.55,1.04,c)
        for x in slots:B(x,-2.05,.55,L/k-.18,.06,.7,c2);C(x,-2.09,.6,.16,.03,c,16,front=True)
        tube((-L/2,-2.25,.2),(L/2,-2.25,.2),.03,gold)
    elif kind=='records':
        shelves(L,c,(1.75,2.4));m=int(L/.42)
        for i in range(m):x=(i+.5)*L/m-L/2;B(x,-.12,1.37,.36,.03,.36,pick(['c8372d','1f6f78','e0a030','f2e4c0','3a2a4a','e8763a']),rot=(-.08,0,0));C(x,-.145,1.37,.1,.02,ink,12,front=True)
        B(0,-1.75,.52,L,.55,1.04,ink)
        for i in range(int(L/.62)):record((i+.5)*L/int(L/.62)-L/2,-2.05,.54,.29,pick(['c8372d','e0a030','1f8a88','f2e4c0']))
        for i in range(int(L/.16)):B((i+.5)*L/int(L/.16)-L/2,-2.17,1.02,.14,.03,.12,bone if i%3 else ink)   # piano-key nosing
    elif kind=='padded':
        shelves(L,chrome,(1.5,1.98,2.46),glowing(c2));B(0,-1.75,.52,L,.55,1.04,c)
        for i in range(int(L/.26)):C((i+.5)*L/int(L/.26)-L/2,-2.04,.56,.12,.84,gloss(c),8)
        for z in (.12,1.0):B(0,-2.12,z,L+.04,.12,.05,chrome)
        for x in (-L/2,L/2):C(x,-1.8,.52,.4,1.04,gloss(c),20)
    elif kind=='barrels':
        for i in range(int(L/.95)):
            x=(i+.5)*L/int(L/.95)-L/2
            for j in range(2):barrelEnd(x,-.26,1.52+j*.9,.42)
            tube((x,-.42,1.4),(x,-.62,1.36),.03,gold)
        for z in (1.06,1.98,2.88):B(0,-.25,z,L,.5,.08,gun)
        for i in range(int(L/.82)):barrel((i+.5)*L/int(L/.82)-L/2,-1.76,0,.36,1.02,pick(['8a5430','94592f','7d4a28']))
        B(0,-1.78,.95,L,.25,.14,gun)
    elif kind=='cases':
        for i in range(int(L/1.1)):
            x=(i+.5)*L/int(L/1.1)-L/2;amp(x,-.24,1.05,0,'1c1c20','6a5a48',1.0,.86);amp(x,-.24,1.93,0,'1c1c20','8a6a42',1.0,.86)
        for x in slots:
            B(x,-1.78,.5,L/k-.03,.58,.98,pick(['23262c','2c2f36']),.02);B(x,-2.08,.72,L/k-.05,.02,.05,chrome);[C(x+q*.22,-2.1,.72,.07,.03,chrome,10,front=True) for q in (-1,1)];[B(x+a*(L/k/2-.07),-2.08,z,.1,.05,.1,chrome,.02) for a in (-1,1) for z in (.07,.92)]
            B(x,-2.09,.36,L/k-.3,.01,.26,pick(['c8302a','e0a030','f0e6d0']))
    elif kind=='tin':
        for i in range(int(L/.13)):B((i+.5)*L/int(L/.13)-L/2,-2.04,.52,.07,.07,1.0,c2)
        B(0,-1.75,.52,L,.55,1.04,c);shelves(L,'a86a3a',(1.5,2.02),None,.19)
        for i in range(int(L/.3)):   # tin awning over the back bar
            x=(i+.5)*L/int(L/.3)-L/2;B(x,-.42,2.85,.27,.95,.03,c2 if i%2 else sc,rot=(.42,0,0))
        for x in slots:B(x,-2.1,.62,.52,.03,.27,pick(['d8452f','f1c84b','f4efe2','2f6fae','3f8a55']),.02);text(x,-2.13,.62,pick(['TN 615','LAYLA','KY 41','TX 88']),.14,ink,'arialbd')
    elif kind=='marble':
        for i in range(max(3,int(L/1.6))):
            m=max(3,int(L/1.6));x=(i+.5)*L/m-L/2;w=L/m-.24
            B(x,-.05,1.8,w,.06,1.4,metal('a9b3ae',.12));C(x,-.05,2.5,w/2,.06,metal('a9b3ae',.12),24,front=True);pts=arcpts(x,2.5,w/2+.05,w/2+.05,n=14);line([(a,-.12,b_) for a,b_ in pts],.04,gold)
            for z in (1.45,1.95):B(x,-.2,z,w,.26,.03,glass);bottles(x,-.2,z+.02,int(w/.16),.16)
            ball(x-L/m/2,-.32,2.5,.13,warm)
        B(0,-1.75,.52,L,.55,1.04,c)
        for x in slots:B(x,-2.04,.52,L/k-.12,.05,.82,gloss(c2));B(x,-2.07,.52,L/k-.34,.03,.6,gloss(c))
        top=gloss('f1eee6')
        for q in (-1,0,1):tube((q*L*.25,-1.7,1.1),(q*L*.25,-1.7,1.55),.03,gold);B(q*L*.25,-1.7,1.56,.62,.08,.07,gold);[C(q*L*.25+a*.2,-1.78,1.66,.025,.16,ink,8) for a in (-1,0,1)]
    elif kind=='glow':
        B(0,-.05,2.1,L,.06,2,ink)
        for i in range(k):
            x=slots[i];B(x,-.1,2.05,L/k-.1,.02,1.75,glowing(c2) if i%2 else glowing(c))
            for z in (1.35,1.85,2.35):B(x,-.2,z,L/k-.12,.24,.03,glass);bottles(x,-.2,z+.02,int(L/k/.17),.17)
        B(0,-1.75,.52,L,.5,1.04,ink)
        for x in slots:B(x,-2.03,.54,L/k-.07,.04,.84,glowing(c));B(x,-2.055,.54,.03,.03,.84,gold)
    elif kind=='chips':
        B(0,-.05,2.05,L,.06,1.95,'0d2a20')
        for i,x in enumerate(slots):
            B(x,-.09,2.35,.62,.04,.86,'f7f1de',.03);s_='A♠ K♥ Q♣ J♦'.split()[i%4];text(x,-.12,2.55,s_[0],.34,ink if i%2==0 else 'c8302a','georgiab')
            if i%2:P2([(x,2.0),(x+.13,2.2),(x,2.4),(x-.13,2.2)],-.12,'c8302a')
            else:C(x,-.12,2.2,.12,.02,ink,14,front=True)
            B(x,-.2,1.62,L/k-.1,.24,.04,gold);bottles(x,-.2,1.64,int(L/k/.17),.17)
        B(0,-1.75,.5,L,.5,1.0,'0d2a20')
        for i in range(int(L/.34)):   # chip stacks for a counter front
            x=(i+.5)*L/int(L/.34)-L/2;cc=pick(['c8302a','1a5aa0','f2ead6','1f7a4a'])
            for z in range(9):C(x,-2.02,.06+z*.105,.15,.09,cc if z%2 else pick(['f2ead6',cc]),12)
        top=gloss('12694a');tube((-L/2,-2.2,1.1),(L/2,-2.2,1.1),.08,'5a2418')
    elif kind=='radios':
        shelves(L,c2,(1.42,))
        for row_ in range(2):
            for i in range(int(L/.72)):
                x=(i+.5)*L/int(L/.72)-L/2;z=1.98+row_*.62;cc=pick(['7a4020','a5602c','4f2a1a','c9a06a','3f6a62']);B(x,-.2,z,.6,.32,.42,gloss(cc),.06);C(x-.13,-.37,z,.13,.02,'d9c39a',16,front=True);B(x+.15,-.37,z+.05,.2,.02,.12,warm);[C(x+.09+q*.12,-.38,z-.11,.03,.03,cream,8,front=True) for q in (0,1)]
            B(0,-.2,1.75+row_*.62,L,.36,.04,c2)
        for i,x in enumerate(slots):   # console radios as the counter
            B(x,-1.76,.5,L/k-.05,.56,1.0,gloss(pick(['7a4020','94552c','5f311c'])),.03);B(x,-2.06,.36,L/k-.3,.03,.46,'c9a972');[B(x+(q-2)*.11,-2.08,.36,.03,.03,.46,'5f311c') for q in range(5)];C(x,-2.06,.78,.13,.04,warm,18,front=True);[C(x+q*.27,-2.07,.78,.04,.05,cream,8,front=True) for q in (-1,1)]
    elif kind=='race':
        B(0,-.05,2.0,L,.08,1.9,'a8281c');shelves(L,chrome,(1.5,2.0))
        for i in range(int(L/.72)):C((i+.5)*L/int(L/.72)-L/2,-.16,2.72,.33,.24,'1b1c20',20,front=True);C((i+.5)*L/int(L/.72)-L/2,-.29,2.72,.19,.04,chrome,12,front=True)
        for i in range(int(L/.6)):
            x=(i+.5)*L/int(L/.6)-L/2;[C(x,-1.8,.14+q*.26,.3,.24,'1b1c20',16) for q in range(4)]
        for i in range(int(L/.2)):[B((i+.5)*.2-L/2,-2.21,1.0+q*.1,.2,.03,.1,bone if (i+q)%2 else ink) for q in range(2)]
    elif kind=='boat':
        for j in range(6):B(0,-1.78-.05*j,.12+j*.17,L+.1*j,.4,.16,'f0ece0' if j%2 else '1c5a8a')
        shelves(L,'c89a5a',(1.5,2.0))
        for x in (-L*.3,L*.3):hoop(x,-.14,2.65,.34,.09,'d8432f',True,20)
        for i in range(int(L/.8)):line([((i+t/6)*.8-L/2,-2.24,.86-.12*sin(t*pi/6)) for t in range(7)],.03,'d6b27a')
    elif kind=='tiki':
        for i in range(int(L/.13)):C((i+.5)*L/int(L/.13)-L/2,-2.02,.52,.06,1.04,pick(['c99a52','b88742','d6ab64']),7)
        shelves(L,'8a5a34',(1.45,1.95))
        for q in range(int(L/2)):   # carved masks
            x=(q+.5)*L/int(L/2)-L/2;B(x,-.16,2.62,.5,.14,.72,'7a4a26',.05);[B(x+a*.12,-.24,2.76,.13,.03,.09,bone) for a in (-1,1)];B(x,-.25,2.6,.09,.06,.2,'5a3018');B(x,-.24,2.4,.3,.03,.1,'d8432f')
    elif kind=='books':
        for j in range(4):
            B(0,-.2,1.05+j*.5,L,.34,.04,c2)
            if j in (1,3):bookRow(0,-.2,1.07+j*.5,L-.2,['6b2a22','2f4a3a','8a6a34','23344a','a88a5a'],.36,.22)
            elif j<3:bottles(0,-.2,1.07+j*.5,int(L/.17),.17)
        B(0,-1.75,.52,L,.55,1.04,c)
        for x in slots:B(x,-2.04,.52,L/k-.14,.05,.8,'2a1712');bookRow(x,-2.09,.25,L/k-.24,['7a2f26','2f4a5a','8a6a34'],.5,.05)
    elif kind=='trunks':
        shelves(L,'c9925a',(1.5,2.1))
        for x in slots:
            cc=pick(['1f8a88','d8638a','e6c25a','8a4a2a']);B(x,-1.76,.51,L/k-.04,.56,1.02,cc,.04);[B(x+a*(L/k*.28),-2.05,.51,.09,.03,1.0,'5a3018') for a in (-1,1)];B(x,-2.07,.78,.16,.04,.13,gold)
            [C(x+q*.13,-.16,2.6,.05,.16,pick(['d83a6a','ffd84a','3acaff','f4efe2','3f9a58']),10) for q in range(-2,3)]
        B(0,-.2,2.5,L,.3,.04,'c9925a')
    elif kind=='crates':
        for x in slots:crate(x,-1.78,0,min(.8,L/k-.06),.5,'b77c42');crate(x,-1.78,.52,min(.8,L/k-.06),.48,'a66c38')
        for x in slots:crate(x,-.24,1.06,.44,.4,'b77c42');bottles(x,-.24,1.1,3,.12);crate(x,-.24,1.7,.44,.4,'c78d4f');fern(x,-.24,2.12,.35)
    B(0,-1.8,1.08,L+.15,.84,.07,top,.015)
    for i in range(n):
        x=(i+.5)*L/n-L/2;stool(x,-2.62,seat_,sc);tumbler(x+.12,-1.95,1.115,pick(['d8ecf0','e0a040','c8602a']))
    if name:
        size=min(.5,L*1.5/len(name));B(0,-.4,z1+.24,len(name)*size*.74+.5,.08,size+.2,plates.get(R,ink),.03);text(0,-.47,z1+.22,name,size,neon_,'georgiab')
def putbar(k,L,*a,x=0,**q):
    with wall(k):
        with local(x,0):tavern(L,*a,**q)
# ---- stage deck and small backdrop pieces
def stagebox(face,boards_,edge,sw=None,dx=0,kind='board'):
    w,d,h=RW,RD,RH;z=.48 if h<5 else .73;sw=sw or min(w-.28,4.6)
    B(dx,d-1.68,z/2-.012,2*sw,3.34,z-.024,face)
    for j in range(16):B(dx,d-3.36+(j+.5)*.21,z-.01,2*sw,.2,.02,pick(boards_))
    B(dx,d-3.38,z-.05,2*sw,.05,.08,edge)
    n=int(2*sw/.55)
    for i in range(n):
        x=dx-sw+(i+.5)*2*sw/n
        if kind=='board':B(x,d-3.38,z*.42,2*sw/n-.08,.03,z*.6,pick(boards_))
        elif kind=='bulb':C(x,d-3.4,z*.42,z*.24,.04,edge,14,front=True)
        elif kind=='log':C(x,d-3.4,z*.4,.2,.12,'d6a870',10,front=True)
        elif kind=='star':star5(x,d-3.39,z*.42,z*.3,edge,.03)
        elif kind=='card':B(x,d-3.39,z*.42,.24,.02,z*.62,bone if i%2 else 'c8302a')
        elif kind=='case':B(x,d-3.39,z*.42,2*sw/n-.04,.04,z*.7,'23262c');B(x,d-3.42,z*.42,2*sw/n-.05,.02,.04,chrome)
    for i in range(6):
        x=dx+(i-2.5)*sw*.33;C(x,d-3.05,h-.4,.13,.3,gun,12);C(x,d-3.05,h-.56,.115,.02,pick([edge,cool,warm]),12)
    return z,sw
@contextmanager
def back():
    with wall('back') as w:yield w
def curtain(cols,sw,y=-.1,z1=None,step=.2):
    z1=z1 or RH
    for i in range(int(2*sw/step)):C(-sw+(i+.5)*step,y-.04*(i%2),z1/2,step*.62,z1,cols[i%len(cols)],8)
def swag(sw,z,c,trim_,y=-.35,n=5):
    for i in range(n):
        x=-sw+(i+.5)*2*sw/n;r=sw/n
        for t in range(7):a=pi*(t+.5)/7;ball(x+cos(a)*r*.86,y,z-sin(a)*r*.5,r*.26,c,.6,1.2,1)
        line([(x+cos(pi*t/8)*r,y-.1,z-sin(pi*t/8)*r*.8) for t in range(9)],.02,trim_,5)
def entrance(c,fr,tag='EXIT'):exitDoor(RD,c,fr,tag,1.02,2.24)
# ==== fourteen ground floors ====
def g428(w,d,h,n_):   # hall of fame inside a record shop
    room(w,d,h,(-1.3,1.3));house(w,d,h,'6e1f2a',ink,'2a1512');fCheck(gloss('f1e6cc'),gloss('7a2430'),.6)
    cTin('b98a4a','8a5f2c',.9);panel('3f1d14',gold,1.1,'522619');band(gold,h-.35,.08);entrance('7a2430',gold)
    putbar('left',d*1.24,'records','LEGENDS',n_,c='3f1d14',sc='c8372d')
    with wall('right') as L:
        for i in range(11):
            for j in range(2):portrait((i-5)*1.22,1.85+j*1.22,1,gold if (i+j)%3 else '8a4a2a',(i+j)%2==0)
        for i in range(5):sconce((i-2)*2.44,3.72)
    for x,y in spots(1):high(x,y,'vinyl',pick(['c8372d','e0a030','1f8a88']),ink,'std','e0a030')
    for i in range(9):   # records floating under the tin ceiling
        x=(-1.6,1.6,0)[i%3];y=-5.6+i*1.05;r=.5;tube((x,y,h),(x,y,h-.5),.008,ink);record(x,y,h-.55,r,pick(['c8372d','e0a030','1f8a88','f2e4c0']),False)
    stagebox('3f1d14',['8a4a2a','7a3f22','96532f'],lemon,kind='bulb')
    with back():
        B(0,-.05,h/2,2*w,.08,h,'4a141c');C(0,-.2,2.5,1.75,.16,gold,48,front=True)
        for r in (1.55,1.35,1.15,.95):ring(0,-.29,2.5,r,.012,'8a5f1c')
        C(0,-.3,2.5,.66,.06,'c8372d',30,front=True);text(0,-.35,2.62,'LEGENDS',.27,cream,'georgiab');text(0,-.35,2.34,'CORNER',.22,cream,'georgiab');ring(0,-.32,2.5,1.86,.045,n_,48)
        for t in (-1,1):
            for j in range(2):portrait(t*3.0,1.6+j*1.45,1.25,gold,j==0)
    with local(3.55,-6.2,0,-pi/2):   # jukebox by the door
        B(0,0,.75,.95,.55,1.5,'5a2418',.06);C(0,0,1.5,.475,.55,'5a2418',24,front=True)
        for r,c in ((.44,coral),(.36,lemon),(.28,ice)):line([(a,-.3,b_) for a,b_ in [(r,.5)]+arcpts(0,1.5,r,r,n=14)+[(-r,.5)]],.03,c)
        B(0,-.29,1.2,.4,.03,.3,warm);[B((q-2)*.09,-.3,.75,.05,.03,.3,chrome) for q in range(5)]
def g422(w,d,h,n_):   # orchid: photo-covered lilac room, stage in the shop window
    room(w,d,h);house(w,d,h,'9a4fb0',ink,'4a1f5c');fHex('efe2f2','b45ccc',.24,3)
    for i in range(12):   # ceiling scribbled with signatures
        for j in range(3):B((j-1)*2.2+U(-.5,.5),-6.2+i*1.12,h-.015,U(.5,1.2),.03,.02,pick(['f3d3f2','ffb7dc','ffe39a']),rot=(0,0,U(-.5,.5)))
    cBeams('6d2b85',7,.18);panel('6d2b85','f3d3f2',.95,'8d3fa6',step=.6);band('f3d3f2',h-.3,.07)
    putbar('left',d*1.24,'padded',"Tootsie's",n_,c='8d3fa6',c2='ff9ad8',sc='e85ac0',z1=2.95)
    with wall('right') as L:
        for i in range(19):
            for j in range(4):
                if rnd.random()<.93:portrait((i-9)*.7+U(-.04,.04),1.42+j*.62,.6,pick([ink,gold,'f3d3f2','8a5a34']),rnd.random()<.5)
    for x,y in spots(1):high(x,y,'cloth','6d2b85','f3d3f2','std','e85ac0')
    for i in range(7):   # orchid lamps
        x=(-1.3,1.3)[i%2];y=-5.4+i*1.5;tube((x,y,h),(x,y,h-.62),.012,'3f9a58')
        for q in range(6):a=q*tau/6;ball(x+cos(a)*.17,y+sin(a)*.17,h-.68,.12,'c867dd' if q%2 else 'f0a8ea',1,.35,1)
        ball(x,y,h-.74,.08,warm)
    stagebox('6d2b85',['8a5a7a','7a4a6a','965f86'],pink,2.69,-.81,'bulb')
    with wall('back'):stagewall(w,d,h,2.69,"Tootsie's",n_)
def g420(w,d,h,n_):   # barn of old radios and fiddles
    room(w,d,h,(-1.3,1.3));house(w,d,h,'7a4a28',ink,'3a2416');fPlanks(['9a6a3c','85572f','a87848','764a28'],.34)
    boards(['a5713f','8f5d32','7a4c28','b98450'],0,h,.3,('left','right','back','fl','fr'),True);cTruss('5a3820',5,.8,True);entrance('9a2f22',cream)
    putbar('right',d*1.24,'radios','SECOND FIDDLE',n_,c='5f311c',c2='a5602c',seat_='crate',sc='b0462c',top='b98450')
    with wall('left'):
        for i in range(5):
            x=(i-2)*2.7;k=gloss(pick(['ae4818','8f3a14','c4642a']))
            for z,r in ((1.6,.36),(2.12,.28)):C(x,-.12,z,r,.13,k,24,front=True)
            B(x,-.12,1.86,.4,.13,.4,k);B(x,-.2,2.5,.08,.05,1.0,ink);B(x,-.12,1.4,.1,.16,.26,ink);C(x,-.12,3.02,.07,.1,k,10,front=True);tube((x+.5,-.16,1.4),(x+.62,-.16,3.0),.018,sand)
            if i<4:B(x+1.35,-.2,2.0,.9,.36,.05,'5a3820');B(x+1.35,-.2,2.27,.62,.3,.46,gloss(pick(['7a4020','c9a06a','3f6a62'])),.08);C(x+1.22,-.36,2.27,.14,.02,'d9c39a',14,front=True);B(x+1.5,-.36,2.33,.18,.02,.12,warm);poster(x+1.35,3.05,.6,.8,cream,ink,'OPRY','WSM 650','rings',None)
    for x,y in spots(-1):high(x,y,'spool','b98450','8f5d32','crate','b0462c')
    for i in range(6):pendant((-1.5,1.5)[i%2],-5.2+i*1.7,2.75,h,'3a2a22','lantern')
    stagebox('5a3820',['9a6a3c','85572f'],lemon,kind='log')
    with back():   # barn doors, quilt and a fan of bows
        for t in (-1,1):
            B(t*2.35,-.12,1.75,2.1,.08,2.9,'9a2f22')
            for z in (.45,1.75,3.05):B(t*2.35,-.18,z,2.1,.05,.14,cream)
            beam((t*1.4,-.18,.5),(t*3.3,-.18,1.7),.13,cream,.04);beam((t*1.4,-.18,1.8),(t*3.3,-.18,3.0),.13,cream,.04)
        quilt(0,2.35,2.3,2.3,['c8372d','f2e4c0','1f6f78','e0a030'],4,-.14);B(0,-.3,3.72,4.6,.1,.6,'3a1d10');text(0,-.38,3.72,'SECOND FIDDLE',.46,n_,'georgiab')
def g418(w,d,h,n_):   # tin roadhouse, desert sunset, licence plates overhead
    room(w,d,h);house(w,d,h,'1f7f83',ink,'173f44');fSlab('d8b48a','b98a62',1.9,['e85aa0','1f7f83','f1c84b'],500)
    ribs(['3a9a9b','2a8a8d','4aa9a6'],1.15,h,SD,.24);panel('e85aa0',cream,1.15,'f07ab4',step=.7);band(cream,2.98,.08)
    for j in range(17):
        for i in range(9):B((i-4)*.8,(j-8)*.9,h-.06-.02*((i+j)%3),.68,.36,.02,pick(['d8452f','f1c84b','f4efe2','2f6fae','3f8a55','e85aa0']),rot=(0,0,U(-.12,.12)))
    putbar('left',d*1.24,'tin',"LAYLA'S",n_,c='14565a',c2='3a9a9b',sc='e85aa0',seat_='keg',top='c98a52')
    with wall('right'):
        for i in range(6):
            x=(i-2.5)*2.45
            if i%2:   # neon cactus
                line([(x,-.12,1.3),(x,-.12,2.8)],.05,neon('5fe08a'));line([(x,-.12,1.8),(x+.45,-.12,1.8),(x+.45,-.12,2.45)],.05,neon('5fe08a'));line([(x,-.12,2.05),(x-.4,-.12,2.05),(x-.4,-.12,2.6)],.05,neon('5fe08a'))
            else:
                C(x,-.08,2.15,.62,.1,cream,28,front=True);P2([(x-.55,2.02),(x-.2,1.94),(x+.2,1.94),(x+.55,2.02),(x+.26,2.08),(x+.22,2.4),(x,2.34),(x-.22,2.4),(x-.26,2.08)],-.16,pick(['e85aa0','8a4a2a',ink]),.05)
    for x,y in spots(1):high(x,y,'drum',pick(['e85aa0','f1c84b','2a8a8d']),cream,'keg','e85aa0')
    for i in range(5):y=-6+i*2.6;strings((-w+.2,y,4.6),(w-.2,y+.6,4.6),13,sag=.5)
    stagebox('14565a',['c98a52','b97a45'],pink,kind='star')
    with back():   # sunset mural
        for i,c in enumerate(['5a2a6a','8a3a7a','c8508a','e8706a','f59a52','f9c25a']):B(0,-.04-.005*i,h-.6-i*.86,2*w,.06,.9,c)
        C(0,-.1,2.3,1.2,.05,glowing('ffd070'),40,front=True)
        for x0,ww,hh,c in ((-2.6,2.2,1.9,'7a2f4a'),(2.7,2.4,2.4,'8a3a4a'),(0,3.0,1.1,'5a2440')):P2([(x0-ww/2,.4),(x0+ww/2,.4),(x0+ww*.36,hh),(x0+ww*.1,hh+.12),(x0-ww*.3,hh)],-.15,c)
        for x,s_ in ((-3.2,1.5),(3.25,1.7),(-2.1,.95)):cactus(x,-.3,.5,s_)
        text(0,-.32,4.75,"LAYLA'S",1.1,n_,'georgiab');neonArc(arcpts(0,4.75,2.4,.75,0,tau,36),-.3,lemon)
def g416(w,d,h,n_):   # log-built boot shop with a grill
    room(w,d,h);house(w,d,h,'5b3a26',ink,'2a1a12');fPlanks(['6b4426','7d5230','5c381e'],.26,'x')
    logs(['8a5c34','7a4f2b','976a40'],0,h,.15,('right','fl','fr'));cBeams('4a2d1c',9,.3)
    putbar('left',d*1.24,'saloon',"ROBERT'S",n_,c='4a2414',c2='7a3f22',seat_='saddle',z1=3.0)
    with wall('right'):
        for j in range(4):
            z=1.35+j*.62;q=-spc.back(R)[6];e=d*.81   # the two lower shelves stop either side of the back room door
            for x0,x1 in ((-e,q-.85),(q+.85,e)) if j<2 else ((-e,e),):B((x0+x1)/2,-.32,z-.02,x1-x0,.36,.05,'b98450')
            for l in range(26):
                x=-d*.8+(l+.5)*d*1.6/26
                if j<2 and abs(x-q)<1.0:continue
                c=pick(['a83224','3a2418','c98a4a','1f5f63','efe0c0','5a1a1a','2a3a6a']);[boot(x+.1*t,-.28,z,c) for t in (-1,1)]
        B(0,-.35,3.88,7.2,.08,.36,'2a1710');text(0,-.41,3.88,'BOOTS  •  FRIED BOLOGNA  •  COLD BEER',.27,lemon,'georgiab')
    for x,y in spots(1):high(x,y,'barrel','8a5430','c98a4a','saddle')
    for y in (-5.4,-1.6,2.2):wheelLamp(0,y,h-.85,.85)
    stagebox('4a2d1c',['8a5c34','7a4f2b'],coral,2.69,-.81,'log')
    with wall('back'):stagewall(w,d,h,2.69,"Robert's",n_)
def g412(w,d,h,n_):   # little opera house
    room(w,d,h);house(w,d,h,'5a1420',ink,'2a1014');fCarpet('7a1a28',('c9942f','4a0e18'),1.1)
    B(0,0,.02,1.7,2*d,.02,'8e1a2a');[B(t*.85,0,.026,.08,2*d,.02,gold) for t in (-1,1)]
    red_=['8e1420','a81c2a','74101a'];u=-spc.back(R)[6]   # parted around the back room door
    drape(red_,1.2,h-.6,('left',),.19)
    for x0,x1,z0 in ((-d,u-.85,1.2),(u-.85,u+.85,2.75),(u+.85,d,1.2)):drape(red_,z0,h-.6,('right',),.19,x0,x1)
    panel('e9dcc0',gold,1.2,'cdb98e',step=1.0);band(gold,h-.5,.24,SD,.24);cCoffer('e9dcc0','a81c2a',4,6,gold)
    for k in LR:
        with wall(k) as L:
            for i in range(6):
                x=(i-2.5)*3.3
                C(x,-.2,h/2,.17,h,'e9dcc0',16);[C(x,-.2,z,.24,.2,gold,16) for z in (.1,1.3,h-.7)];ball(x,-.42,2.75,.14,warm)
    putbar('left',d*1.24,'marble','THE STAGE',n_,c='7a1a28',c2='a81c2a',sc='a81c2a',z1=3.35)
    for x,y in spots(1):high(x,y,'cloth','a81c2a','f1e6cc','std','c9942f');C(x,y,1.16,.09,.16,glowing('ffcf8a'),14,.05)
    chandelier(0,-1.2,h-1.0,h,[1.25,.95,.62],gold);chandelier(0,-6,h-.8,h,[.7,.48],gold)
    z,sw=stagebox('5a1420',['9a6a3c','85572f'],gold,kind='bulb')
    with back():
        curtain(['a81c2a','8e1420','bd2a38'],sw+.4,-.1);swag(sw,h-.5,'a81c2a',gold,-.4,5)
        for t in (-1,1):B(t*(sw+.45),-.3,h/2,.5,.6,h,gold);C(t*(sw+.45),-.62,h/2,.13,h-.8,'e9dcc0',14)
        star5(0,-.42,3.7,1.0,gold,.12);star5(0,-.5,3.7,.72,lemon,.06);text(0,-.45,2.25,'THE STAGE',.8,n_,'georgiab')
        for i in range(24):a=i*tau/24;ball(cos(a)*1.35,-.45,3.7+sin(a)*1.35,.05,warm,n=1)
    for i in range(int(2*w/.5)):B(-w+(i+.5)*.5,d-3.45,h-.3,.46,.1,.6,'a81c2a' if i%2 else '8e1420')
def g410(w,d,h,n_):   # bright mid-century shoe store, colour-blocked
    room(w,d,h);house(w,d,h,'f4ecd8','e8e0d0','fbf6ea');fSlab('efe6d4','c9bda4',2.2,['e0694a','2f8f8a','e6b84a','8a8478'],900)
    fields=['e0694a','2f8f8a','e6b84a','d98a9a','4a6a9a','8a9a5a'];sets=[['a83224','5a1a1a','e0694a'],['1f5f63','2a3a6a','6a9a96'],['c98a4a','e0b060','8a5a2a'],['8a3a5a','d98a9a','5a2430'],['23262c','2a3a6a','6a7a8a'],['4a5a2a','8a6a3a','3a2418']]
    for k in LR:
        with wall(k):
            for i in range(6):
                x=(i-2.5)*2.15;q=i if k=='left' else (i+3)%6;B(x,-.05,1.75,2.0,.1,3.1,fields[q],.04);C(x,-.05,3.3,1.0,.1,fields[q],32,front=True)
                for j in range(5):
                    B(x,-.22,.42+j*.56,1.7,.34,.035,'fbf6ea')
                    for l in range(4):c=pick(sets[q]);[boot(x-.63+l*.42+.09*t,-.19,.44+j*.56,c) for t in (-1,1)]
    with back():
        B(0,-.06,h/2,2*w,.1,h,'2f8f8a');text(0,-.18,3.35,'BIG TIME BOOTS',.72,lemon,'arialbd')
        for i in range(9):
            for j in range(3):x=(i-4)*.86;z=1.3+j*.62;B(x,-.2,z-.03,.7,.34,.03,'fbf6ea');c=pick([ink,cream,'c98a4a','e0694a']);C(x,-.22,z,.24,.035,c,20);C(x,-.22,z+.1,.14,.17,c,14,.12)
    B(0,d-1.47,.52,3.6,.8,1.04,'e0694a',.1);[C(t*1.8,d-1.47,.52,.4,1.04,'e0694a',24) for t in (-1,1)];B(0,d-1.47,1.07,3.9,.95,.06,'fbf6ea',.03);B(.8,d-1.5,1.28,.5,.42,.34,'2f8f8a',.05)
    for t in (-1,1):   # curved try-on benches
        for y in (-3.0,1.0):
            x=t*1.72;C(x,y,.22,.62,.42,fields[0 if t<0 else 1],28);C(x,y,.45,.64,.07,'fbf6ea',28);C(x,y,.75,.2,.62,fields[2],18);[boot(x+.09*a,y,1.07,'c8372d') for a in (-1,1)]
    for x,y in ((-1.9,-5),(1.9,-5),(-1.9,-1),(1.9,-1),(-1.9,3),(1.9,3)):   # starburst lamps
        ball(x,y,h-.75,.16,warm);tube((x,y,h),(x,y,h-.7),.015,gold)
        for q in range(14):a=q*2.4;e=(q/13-.5)*2.4;tube((x,y,h-.75),(x+cos(a)*cos(e)*.48,y+sin(a)*cos(e)*.48,h-.75+sin(e)*.48),.01,gold,5);ball(x+cos(a)*cos(e)*.48,y+sin(a)*cos(e)*.48,h-.75+sin(e)*.48,.03,warm,n=1)
def g408(w,d,h,n_):   # casino saloon
    room(w,d,h);house(w,d,h,'0f4a38',ink,'0a2a20');fCarpet('0d2f26',('b98a2f','8e1f24'),.95)
    motif('1f6a50','c9942f',1.35,h-.7,.62,SD,'diamond');panel('2a1410',gold,1.2,'3a1c14');band(gold,h-.4,.1);cCoffer('2a1410','0f4a38',4,5,gold)
    putbar('right',d*1.24,'chips','LUCKY BASTARD',n_,c='2a1410',sc='1f7a4a',z1=3.2)
    with wall('left'):   # row of slot machines
        for i in range(9):
            x=(i-4)*1.22
            if abs(x-spc.back(R)[6])<1.05:continue   # the back room door
            c=['a81c2a','c9942f','1a5aa0'][i%3];B(x,-.32,.42,.86,.6,.84,'2a1410',.03);B(x,-.32,1.42,.82,.5,1.15,gloss(c),.05);C(x,-.32,2.0,.41,.5,gloss(c),24,front=True)
            B(x,-.6,1.55,.62,.03,.36,glowing('fff3d8'));[text(x+(q-1)*.2,-.63,1.55,pick(['7','7','$','X']),.26,'c8302a','georgiab') for q in range(3)];B(x,-.62,1.02,.6,.14,.09,gold);tube((x+.46,-.4,1.3),(x+.46,-.45,1.75),.025,chrome);ball(x+.46,-.45,1.8,.06,coral,n=1);text(x,-.6,2.08,'JACKPOT',.13,lemon,'arialbd')
        for i in range(4):x=(i-1.5)*3;[P2([(x+(q-1)*.5-.24,2.82),(x+(q-1)*.5+.24,2.82),(x+(q-1)*.58+.24,3.55),(x+(q-1)*.58-.24,3.55)],-.1-.03*q,'f7f1de') for q in range(3)];text(x,-.2,3.2,'A',.4,'c8302a','georgiab')
    for x,y in spots(-1):high(x+.35,y,'poker','12694a','5a2418','std','8e1f24')
    chandelier(0,-1,h-1.1,h,[1.05,.75,.5],gold)
    z,sw=stagebox('2a1410',['5a2c1c','6a3522'],gold,kind='card')
    with back():   # roulette wheel in a neon horseshoe
        curtain(['0f4a38','125a44','0c3d2e'],sw,-.08);C(0,-.25,2.95,1.45,.16,'5a2418',40,front=True)
        for i in range(24):a=i*tau/24;b_=(i+.9)*tau/24;P2([(cos(q)*r,2.95+sin(q)*r) for q,r in ((a,.9),(a,1.32),(b_,1.32),(b_,.9))],-.35,'c8302a' if i%2 else ink)
        C(0,-.36,2.95,.84,.05,gold,30,front=True);C(0,-.42,2.95,.26,.1,'5a2418',18,front=True);[tube((0,-.45,2.95),(cos(q*pi/2)*.6,-.45,2.95+sin(q*pi/2)*.6),.03,chrome) for q in range(4)]
        for r in (1.75,1.95):neonArc(arcpts(0,2.95,r,r*1.05,-.95,pi+.95,34),-.3,n_,.04)
        text(0,-.4,.98+.2,'FEELING LUCKY?',.42,lemon,'georgiab')
        for t in (-1,1):[P2([(t*3.4+a*.42,2.3+q*1.3+b_*.6) for a,b_ in ((0,-1),(1,0),(0,1),(-1,0))],-.25,'c8302a' if q else bone,.05) for q in range(2)]
def g400(w,d,h,n_):   # brick rickhouse
    room(w,d,h);house(w,d,h,'4a2a20',ink,'1a1716');fSlab('6b655e','4a4540',2.1,['5a544e','7a736a'],200)
    brickwork(['6b3a2a','7a4432','5c3024','84503c'],0,h-.1,('left','right','fl','fr'),.52,.2);cTruss(gun,6,.9)
    for t in (-1,1):   # rack-house catwalks
        B(t*(w-1.27),0,4.17,2.53,d*1.81,.16,'5a3a24');[B(t*(w-2.53),j*d*.72,2.05,.2,.2,4.1,'5a3a24') for j in (-1,0,1)]
        for z in (4.6,5.0):tube((t*(w-2.53),-d*.9,z),(t*(w-2.53),d*.9,z),.03,gun)
        for i in range(10):
            y=-d*.84+i*d*.187
            with local(t*(w-.7),y,4.25,-t*pi/2):
                for z in (.45,1.3):C(0,0,z,.42,1.0,'8a5430',18,front=True);[C(0,q,z,.435,.05,gun,18,front=True) for q in (-.4,.4)];C(0,-.52,z,.3,.02,'a5693c',16,front=True)
    putbar('left',d*1.24,'barrels','WHISKEY ROW',n_,c='3a2418',seat_='cask',sc='c98a3a',top='b98450')
    for x,y in spots(1):high(x,y,'barrel','8a5430','c98a4a','cask','c98a3a')
    cu=metal('c4703a')   # copper still beside the stairs
    with local(-w+1.3,-d+1.1):C(0,0,.3,.6,.6,'5c3024',20);C(0,0,1.25,.62,1.3,cu,24);ball(0,0,1.9,.62,cu);C(0,0,2.8,.18,1.4,cu,14,.1);line([(0,0,3.45),(.1,0,3.8),(.7,0,3.8),(.9,0,3.4),(.9,0,.8)],.07,cu)
    for i in range(8):pendant((-1.7,1.7)[i%2],-7+i*1.75,3.3,h-.9,gun,'bulb')
    z,sw=stagebox('3a2418',['8a5430','7a4828'],glowing('ff9a3a'),kind='log')
    with back():
        B(0,-.03,h/2,2*w,.06,h,'2a1a14')
        for i in range(11):
            for j in range(6):
                x=(i-5)*.98+(j%2)*.0;zz=.95+j*.95
                if abs(x)<1.7 and 2<zz<5.2:continue
                barrelEnd(x,-.18,zz,.45,'WR')
        C(0,-.2,3.6,1.75,.2,'5c3024',40,front=True);ring(0,-.34,3.6,1.62,.05,glowing('ffb442'));text(0,-.34,3.95,'WHISKEY',.72,n_,'georgiab');text(0,-.34,3.2,'ROW',.72,n_,'georgiab')
def g421(w,d,h,n_):   # chrome and neon jukebox diner
    room(w,d,h);house(w,d,h,'16335c',ink,'0c1a30');fCheck(gloss('e8eef2'),gloss('1d4a7c'),.7,True)
    B(0,0,h-.03,2*w,2*d,.04,'0c1a30');cStars(150,[cool,cool,warm])
    for k in SD:
        with wall(k) as L:
            if L<.2:continue
            B(0,-.03,.6,L,.06,1.2,gloss('c8302a'));[B(0,-.07,z,L,.06,.05,chrome) for z in (.1,.62,1.2)]
            for q,c in ((3.55,'ff4a4a'),(3.7,'ffffff'),(3.85,'3acaff')):line([(-L/2,-.08,q),(L/2,-.08,q)],.03,neon(c))
    putbar('right',d*1.24,'padded',"AJ'S",n_,c='c8302a',c2='3acaff',sc='c8302a',z1=2.8)
    with wall('left'):
        for i in range(6):x=(i-2.5)*2.2;record(x,-.08,2.35,.72,['c8302a','1d6aa0','e0a030'][i%3]);ring(x,-.12,2.35,.8,.03,neon(['3acaff','ff4a4a','ffd84a'][i%3]))
    for x,y in spots(-1):high(x,y,'chrome','c8302a','c8302a','std','1d6aa0')
    for i in range(6):pendant((-1.5,1.5)[i%2],-5+i*1.7,2.9,h,gloss('c8302a' if i%2 else 'e8eef2'),'dome',.3)
    z,sw=stagebox('16335c',[gloss('23507a'),gloss('1d4468')],ice,kind='star')
    with back():   # jukebox arch around a lone star
        B(0,-.04,h/2,2*w,.06,h,'0c1a30')
        for q,c in enumerate(('ff4a4a','ff9a3a','ffd84a','4ae08a','3acaff','9a6aff')):r=3.4-q*.22;neonArc([(r,.5)]+arcpts(0,1.5,r,r*.9,n=30)+[(-r,.5)],-.2,neon(c),.075)
        star5(0,-.25,2.55,1.45,chrome,.12);star5(0,-.34,2.55,1.15,glowing('3a8ae0'),.05);text(0,-.42,2.5,"AJ'S",.72,white);text(0,-.36,1.1,'GOOD TIME BAR',.34,white,'arialbd')
def g419(w,d,h,n_):   # southern-rock garage
    room(w,d,h);house(w,d,h,'1c1a1c',ink,'141214');fSlab('4a4a4c','2a2a2c',2.4,['3a3a3c','55555a','2c2422'],260)
    brickwork(['2a2628','332e30','231f21','3c3436'],0,h-.1,('left','right','fl','fr'),.52,.2);cTruss('8a2a1c',5,.8)
    for y in (-2,3):tube((-w,y,h-1.1),(w,y,h-1.1),.3,metal('7a8288'),16);[tube((-w+i*1.3,y,h-1.1),(-w+.06+i*1.3,y,h-1.1),.33,gun,16) for i in range(8)]
    putbar('right',d*1.24,'cases','BOOGIE BAR',n_,c='23262c',seat_='tire',sc='a8281c',top=metal('8a9298'))
    with wall('left'):
        fl=[(-7,.05)]+[(-6.6+i*.6,(.7,1.5,.9,2.1,1.0)[i%5]) for i in range(23)]+[(7,.05)]
        for k,(c,s_) in enumerate((('a8281c',1),('e8602a',.72),('f5b03a',.42))):
            for i in range(20):x=-6.6+i*.69;zz=(1.3,2.0,1.1,2.4,1.6)[i%5]*s_;P2([(x-.38*s_-.06,.02),(x+.38*s_+.06,.02),(x+.3*s_,zz*.45),(x+.16,zz),(x-.02,zz*.62),(x-.22*s_,zz*.7)],-.05-.02*k,c)
        for i in range(5):hungGuitar((i-2)*2.4,3.0,pick(['c8302a','1a1a1e','e0a030','f0e6d0']),True,1.25,-.02)
    for x,y in spots(-1):high(x,y,'case','23262c','55555a','tire','a8281c')
    with local(-1.75,-.6,3.75,.35):   # chopper hung from the trusses
        for x in (-.85,.95):hoop(x,0,0,.42,.09,'1b1c20',True,24);hoop(x,0,0,.32,.02,chrome,True,20);[tube((x,0,0),(x+cos(q*pi/5)*.32,0,sin(q*pi/5)*.32),.008,chrome,4) for q in range(10)]
        beam((-.85,0,0),(.0,0,.3),.07,'a8281c');beam((0,0,.3),(.5,0,.55),.08,'a8281c');tube((.95,.08,0),(.5,.08,.75),.035,chrome);tube((.95,-.08,0),(.5,-.08,.75),.035,chrome);ball(.25,0,.52,.26,gloss('a8281c'),.6,.6);B(-.35,0,.42,.62,.24,.1,ink,.04);ball(.1,0,.08,.24,chrome,.7);tube((.0,-.2,-.05),(-.95,-.2,-.1),.05,chrome);tube((.45,-.35,.92),(.45,.35,.92),.03,chrome);ball(.68,0,.66,.1,warm)
        for x in (-.7,.6):tube((x,0,.35),(x,0,h-4.4),.015,gun)
    z,sw=stagebox('23262c',['3a3a3c','2f2f32'],coral,kind='case')
    with back():   # wall of stacks and the skull
        for i in range(6):
            for j in range(4):amp((i-2.5)*1.52,-.18,.05+j*1.1,0,'1c1c20',pick(['6a5a48','8a6a42','3a3634']),1.48,1.06)
        B(0,-.4,3.2,3.6,.06,2.0,ink);P2([(a*.8,3.35+b_*.8) for a,b_ in ((-.62,.62),(.62,.62),(.5,.1),(.26,-.75),(.2,-1.05),(-.2,-1.05),(-.26,-.75),(-.5,.1))],-.5,'e9dcc0',.12)
        for q in (-1,1):C(q*.27,-.58,3.45,.12,.05,coral,12,front=True);[tube(a,b_,r,'d8c7a0',10) for a,b_,r in (((q*.45,-.5,3.77),(q*1.1,-.5,3.85),.13),((q*1.1,-.5,3.85),(q*1.55,-.5,4.2),.1),((q*1.55,-.5,4.2),(q*1.7,-.5,4.65),.06))]
        text(0,-.5,5.05,'BOOGIE BAR',.85,n_,'impact')
        for q in (-1,1):neonArc([(q*a,b_) for a,b_ in ((2.0,2.3),(2.4,3.2),(2.2,3.7),(2.7,3.4),(2.9,4.5),(3.2,3.3),(3.0,2.3))],-.5,neon('ff6a2a'),.05)
def g411(w,d,h,n_):   # great timber dance hall
    room(w,d,h);house(w,d,h,'9a5a34',ink,'3a2014');fHerring(['a86a3a','96592e','bb7c48','8a4f28'],.95,.19);tm='6b3a20'
    boards(['a86238','96542e','bb7442'],0,h,.42,SD,True);cBeams(tm,8,.4);cBeams('7a4526',3,.3,'y',h-.4)
    for k in LR:
        with wall(k):
            for i in range(5):archWindow((i-2)*3.6,6.15,2.4,1.9,tm,['f0a050','ffd27a','d8602a','8a2a3a'])
    for t in (-1,1):   # balcony on tree-trunk posts
        B(t*(w-1.27),0,4.17,2.53,d*1.81,.2,tm);B(t*(w-2.53),0,5.3,.12,d*1.81,.1,'d6a870')
        for j in range(24):y=-d*.9+(j+.5)*d*1.8/24;beam((t*(w-2.53),y-.3,4.3),(t*(w-2.53),y+.3,5.25),.05,'d6a870');beam((t*(w-2.53),y+.3,4.3),(t*(w-2.53),y-.3,5.25),.05,'d6a870')
        for j in (-1,0,1):C(t*(w-2.53),j*d*.72,2.05,.2,4.1,tm,10,.16);[beam((t*(w-2.53),j*d*.72+q*.1,3.2),(t*(w-2.53),j*d*.72+q*.9,4.05),.14,tm) for q in (-1,1)]
    putbar('left',d*1.24,'saloon','FRIENDS',n_,c='5a2c1c',c2='9a5a34',seat_='std',sc='c8602a',z1=3.2)
    putbar('right',d*1.24,'glow','LOW PLACES',n_,c='c8782a',c2='8a4a1a',sc='8a2a20',z1=3.2)
    for t in (-1,1):
        for x,y in spots(t,3.66):high(x,y,'stump','','','stump')
    for y in (-5.2,.6):   # horseshoe chandeliers
        for q in range(15):
            a=-.9+q*(pi+1.8)/14;b_=-.9+(q+1)*(pi+1.8)/14
            if q<14:beam((cos(a)*1.5,y+sin(a)*1.7,5.5),(cos(b_)*1.5,y+sin(b_)*1.7,5.5),.2,metal('b98a4a'),.1)
            ball(cos(a)*1.5,y+sin(a)*1.7,5.36,.08,warm)
        for q in (-1,1):tube((q*1.2,y,5.5),(q*1.2,y,h),.025,gun)
    z,sw=stagebox(tm,['a86a3a','96592e'],lemon,kind='log')
    with back():   # sunrise of light bars over a windmill
        B(0,-.05,h/2,12.6,.08,h-.2,'2a1410')
        for i in range(25):
            a=pi*(i+.5)/25
            beam((cos(a)*1.9,-.16,2.2+sin(a)*1.9),(cos(a)*(5.9 if i%2 else 4.9),-.16,2.2+sin(a)*(4.7 if i%2 else 3.9)),.16,neon(['ff6a3a','ffb03a','ffd86a'][i%3]),.05)
        P2(arcpts(0,2.2,1.85,1.85),-.2,glowing('ffb84a'),.1);P2([(-6.2,.6),(6.2,.6),(6.2,1.7),(3,2.4),(0,2.0),(-3,2.5),(-6.2,1.8)],-.27,'5a2c1c',.06)
        B(0,-.4,5.75,8.4,.1,1.5,'2a1410');text(0,-.5,6.1,'FRIENDS',.95,lemon,'georgiab');text(0,-.5,5.35,'IN LOW PLACES',.46,white,'georgiab')
        for t in (-1,1):   # windmills
            beam((t*4.6-.5,-.35,.7),(t*4.6,-.35,4.2),.08,'d6a870');beam((t*4.6+.5,-.35,.7),(t*4.6,-.35,4.2),.08,'d6a870');[beam((t*4.6-.35,-.35,z_),(t*4.6+.35,-.35,z_+.5),.05,'d6a870') for z_ in (1.4,2.3)]
            for q in range(12):a=q*pi/6;beam((t*4.6+cos(a)*.2,-.45,4.2+sin(a)*.2),(t*4.6+cos(a)*.95,-.45,4.2+sin(a)*.95),.22,cream,.03)
def g409(w,d,h,n_):   # rhinestone tailor's parlour
    room(w,d,h);house(w,d,h,'b52a66',ink,'3a1230');fCarpet('f3e6ea',('e85a90','8a1f4a'),1.2,'flower')
    tuft('d8477f','c93674',lemon,1.2,h-.5,.72,SD);panel('fff3f6',gold,1.2,'f7d3e0',step=.9);band(gold,h-.45,.14)
    for i in range(int(2*w/1.05)):
        for j in range(int(2*d/1.05)):B(-w+(i+.5)*1.05,-d+(j+.5)*1.05,h-.02,.98,.98,.03,metal('d8a0b8',.12))
    putbar('right',d*1.24,'glow',"NUDIE'S",n_,c='ff5aa0',c2='c98ae0',seat_='tulip',sc='f7d3e0',top=gloss('fff3f6'),z1=3.2)
    with wall('left'):
        with local(-.6,0,-.15):cadillac()
        for j,c in enumerate(('c8302a','f4efe2','246d9d','1f8a88','e0a030')):jacket((j-2)*1.9,c)
    for x,y in spots(-1):high(x,y,'tulip','f7d3e0','','tulip','e85a90')
    for y in (-5.5,-1.2,2.8):   # fringed lamps
        x=0;hoop(x,y,h-1.0,.62,.03,gold,n=28);tube((x,y,h),(x,y,h-.9),.02,gold);ball(x,y,h-1.0,.22,warm)
        for q in range(44):a=q*tau/44;tube((x+cos(a)*.62,y+sin(a)*.62,h-1.0),(x+cos(a)*.62,y+sin(a)*.62,h-1.42),.014,'fff3f6',4)
    z,sw=stagebox('8a1f4a',[gloss('f3d3de'),gloss('eabfd0')],pink,kind='star')
    with back():   # rhinestone curtain, wagon wheel and roses
        curtain(['3a1230','4a1a3e','2f0f28'],sw+.3,-.08)
        for i in range(34):[ball(-sw+(i+.5)*2*sw/34,-.2,.9+j*.42+.2*(i%2),.03,pick([white,pink,ice]),n=1) for j in range(11)]
        ring(0,-.3,3.1,1.75,.1,gold,44)
        for q in range(12):a=q*pi/6;tube((0,-.3,3.1),(cos(a)*1.7,-.3,3.1+sin(a)*1.7),.035,gold)
        C(0,-.36,3.1,.95,.08,'3a1230',30,front=True);text(0,-.44,3.2,"Nudie's",.55,n_,'segoescb');text(0,-.44,2.75,'HONKY TONK',.17,lemon,'arialbd')
        for q in range(8):a=q*pi/4+.2;flower(cos(a)*1.75,-.42,3.1+sin(a)*1.75,.24,pick(['e8263a','ffd84a','ff7ab0']))
        for t in (-1,1):[flower(t*(3.3+.35*(j%2)),-.3,1.4+j*.75,.34,pick(['e8263a','ff7ab0','ffd84a'])) for j in range(4)];line([(t*(3.45+.25*sin(q*.8)),-.22,.9+q*.3) for q in range(12)],.03,neon('5fe08a'))
def g401(w,d,h,n_):   # 1890s hotel dining room
    room(w,d,h);house(w,d,h,'e9dcc0',ink,'f4ecd8');fCheck(gloss('f1eee6'),gloss('1c2420'),.62,True)
    stripe('dcc9a0','e9dcc0',1.25,h-.5,.34);panel('1f4a3a','c9a45a',1.25,'2a5c48',step=.75);band('c9a45a',h-.45,.1);cTin('f1e8d2','dfd0aa',.95)
    putbar('right',d*1.24,'marble','MERCHANTS',glowing('ffe4b7'),c='1f4a3a',c2='2f6a54',sc='2f6a54',z1=3.25)
    with wall('left'):
        for i in range(6):
            x=(i-2.5)*2.6;B(x,-.05,2.15,1.35,.08,1.5,gold);C(x,-.05,2.9,.675,.08,gold,28,front=True);B(x,-.1,2.15,1.18,.03,1.4,metal('b9c3be',.1));C(x,-.1,2.85,.59,.03,metal('b9c3be',.1),28,front=True)
            if i<5:sconce(x+1.3,2.45)
    for j in (-3.4,-1.1,1.2,3.5,5.8):
        banquette(-w+.13,j,pi/2,'2f6a54','5a2c1c',2.26);lampTable(-w+1.27,j,'f4ecd8','ffd48d','5a2c1c',.52,1,0);lampTable(-1.51,j,'f4ecd8','fff5ce','2f6a54',.49,2,pi/2);pendant(-2.7,j,2.95,h,gold,'globe')
    with back():   # fireplace, clock and hotel keys
        B(0,-.05,h/2,2*w,.08,h,'2a5c48');B(0,-.3,.75,2.7,.5,1.5,'f1eee6');B(0,-.56,.62,1.5,.04,1.1,ink);[ball((q-2)*.24,-.55,.3+.12*(q%2),.13,pick([lit2,glowing('ff7a2a')]),.5,1.6,1) for q in range(5)];B(0,-.32,1.54,3.1,.66,.12,'f1eee6')
        clock(0,2.75,.72,gold,h=8,m=5,y=-.1);text(0,-.16,3.85,'MERCHANTS HOTEL  •  EST. 1892',.3,glowing('ffcf7a'),'georgiab')
        for t in (-1,1):
            for i in range(5):
                for j in range(5):x=t*(1.95+i*.55);B(x,-.12,1.3+j*.42,.46,.12,.34,'5a2c1c');C(x,-.2,1.36+j*.42,.035,.03,gold,8,front=True);B(x,-.2,1.27+j*.42,.025,.02,.14,gold)
grounds={'428':g428,'422':g422,'420':g420,'418':g418,'416B':g416,'412':g412,'410':g410,'408':g408,'400':g400,'421':g421,'419':g419,'411':g411,'409':g409,'401':g401}
def build(row):
    global R
    R,name,_,w,d,h,wallc,accent=row
    grounds[R](w,d,h,glowing(accent))
# ==== upstairs ====
UH=4.15
def shellUp(w,d,c,ceil_,H=UH):
    room(w,d,H);B(0,0,-.106,2*w+.18,2*d+.18,.18,walnut);B(0,0,H+.086,w*2+.24,2*d+.24,.172,ceil_);frontwall(w,d,H,c)
    for t in (-1,1):B(t*(w+.1),0,H/2,.2,2*d+.25,H,c)
    B(0,d+.092,H/2,2*w+.28,.184,H,c)
def riser(face,boards_,edge,z=.35):
    w,d=RW,RD;B(0,d-1.51,z/2-.01,w*1.64,2.98,z-.02,face)
    for j in range(14):B(0,d-3.0+(j+.5)*.213,z-.012,w*1.64,.2,.02,pick(boards_))
    B(0,d-3.02,z-.05,w*1.64,.04,.08,edge)
def booths(fn):
    with wall('right'):
        for a in (-1,0,1):fn(a*3.13,a)
def booth(x,c,c2,top):banquette(x,-.1,0,c,c2,2.6);B(x,-1.29,.76,1.5,.7,.06,top);C(x,-1.29,.38,.06,.74,gun,8);C(x,-1.29,.03,.3,.05,gun,14);tumbler(x+.3,-1.25,.79);tumbler(x-.3,-1.3,.79,'e0a040')
def u422(w,d,c):   # orchid conservatory
    shellUp(w,d,'2f5a40','cfe6e0');fHex('dfe8dc','7a4a8a',.26,3)
    for k in SD:
        with wall(k) as L:
            if L<.2:continue
            for q in range(int(L/.3)*2):x=-L/2+(q%int(L/.3))*.3;beam((x,-.04,1.0),(x+(.6 if q<int(L/.3) else -.6),-.04,2.9),.03,'e9f2e6') if abs(x+(.6 if q<int(L/.3) else -.6))<L/2 else None
            for _ in range(int(L*3)):flower(U(-L/2+.2,L/2-.2),-.14,U(1.2,3.3),U(.09,.17),pick(['c867dd','f0a8ea','ffffff','8d3fa6']))
            for _ in range(int(L*4)):ball(U(-L/2+.2,L/2-.2),-.08,U(1,3.5),U(.09,.17),pick(['3f9a58','2f7a45','5aae6a']),.5,1.3,1)
    for i in range(7):B(0,-d+(i+.5)*2*d/7,UH-.08,2*w,.08,.14,'e9f2e6')
    for i in range(6):B(-w+(i+.5)*2*w/6,0,UH-.06,.07,2*d,.1,'e9f2e6')
    putbar('left',min(7.95,d*.846),'crates','ORCHID ROOM',c,c='2f5a40',seat_='tulip',sc='c867dd',n=6,top='e9f2e6',x=-.15)
    booths(lambda x,a:booth(x,'c867dd','2f5a40','e9f2e6'))
    riser('2f5a40',['b98ac0','a87ab0'],pink)
    with back():
        B(0,-.05,2.1,2*w,.08,4.1,'1f3a2c')
        for i in range(5):
            a=pi/2+i*tau/5;P2([(cos(a)*.8+cos(t*tau/20)*.6,2.45+sin(a)*.75+sin(t*tau/20)*.62) for t in range(20)],-.16-.02*i,'c867dd' if i%2 else 'a84cc4',.06);neonArc([(cos(a)*.8+cos(t*tau/20)*.6,2.45+sin(a)*.75+sin(t*tau/20)*.62) for t in range(21)],-.24-.02*i,pink,.03)
        C(0,-.34,2.45,.25,.1,lemon,16,front=True)
        for _ in range(60):ball(U(-w+.2,w-.2),-.14,U(.6,3.8),U(.12,.24),pick(['3f9a58','2f7a45','5aae6a']),.4,1,1) if rnd.random()<.8 else None
def u412(w,d,c):   # backstage
    shellUp(w,d,'2a2a30','17171b');fPlanks([ink,'23262c','1c1f24'],.3);drape(['17171b','202026'],0,UH-.2,('left','fl','fr'),.2);cTruss(chrome,5,.5)
    putbar('left',min(7.95,d*.846),'cases','CREW BAR',c,c='23262c',seat_='tire',sc='c9942f',n=6,top=metal('8a9298'),x=-.15)
    def dressing(x,a):
        B(x,-.05,2.0,2.3,.08,1.6,'c9942f');B(x,-.1,2.0,2.0,.03,1.3,metal('b9c3cc',.08));[ball(x+(q-4)*.27,-.14,z,.055,warm,n=1) for q in range(9) for z in (1.27,2.73)];[ball(x+t*1.08,-.14,1.27+q*.29,.055,warm,n=1) for t in (-1,1) for q in range(6)]
        B(x,-.35,.8,2.3,.6,.07,'e9dcc0');[B(x+t*1.0,-.35,.4,.2,.55,.78,'a81c2a') for t in (-1,1)];C(x-.4,-.35,.92,.06,.18,coral,10);C(x+.3,-.3,.9,.09,.12,gold,12);star5(x,-.15,3.2,.28,gold);C(x,-1.15,.45,.22,.1,'a81c2a',16);C(x,-1.15,.22,.03,.44,chrome,8)
    booths(dressing);riser('17171b',['9a6a3c','85572f'],gold)
    with back():
        for i in range(int(2*w/.8)):B(-w+(i+.5)*.8,-.05,2.05,.76,.06,4.0,'6a5a48');beam((-w+(i+.5)*.8-.35,-.1,.4),(-w+(i+.5)*.8+.35,-.1,3.8),.05,'b98450')   # back of the flats
        text(0,-.2,2.5,'SECOND STAGE',.85,c);[C((q-3)*1.4,-.35,3.6,.17,.36,ink,12,front=True) for q in range(7)];[C((q-3)*1.4,-.55,3.6,.15,.02,[ice,pink,lemon][q%3],12,front=True) for q in range(7)]
    for x,y in ((3.4,-7.2),(-3.4,-7.2)):[B(x,y,.4+q*.62,1.2-.1*q,.8,.6,'23262c',.02) for q in range(3)]
def u410a(w,d,c):   # leather library of boots
    shellUp(w,d,'6b2a22','3a1814');fHerring(['5a2c1c','6a3522','4c2416'],.7,.15);cCoffer('4a2014','6b2a22',4,5,gold)
    for k in LR:
        with wall(k):
            for i in range(9):B((i-4)*1.5,-.3,1.8,.09,.6,3.6,'4a2014')
            for j in range(6):
                z=.18+j*.6;B(0,-.3,z,12.1,.58,.05,'6a3522')
                for l in range(26):c_=pick(['a83224','3a2418','c98a4a','1f5f63','efe0c0','5a1a1a']);[boot((l-12.5)*.46+.09*t,-.25,z+.025,c_) for t in (-1,1)]
            tube((-6,-.72,3.3),(6,-.72,3.3),.025,gold)
            for t in (-1,1):tube((3+t*.22,-1.0,0),(3+t*.22,-.7,3.35),.03,gold)
            for q in range(9):tube((2.78,-.98+q*.032,.35+q*.35),(3.22,-.98+q*.032,.35+q*.35),.02,gold)
    for x,y in ((-1.9,-3.4),(1.9,-3.4),(-1.9,0),(1.9,0),(-1.9,3.4),(1.9,3.4)):banquette(x,y,-pi/2 if x>0 else pi/2,'8f3a24','4a2014',1.7);bankerLamp(x,y+1.1,.62);B(x,y+1.1,.3,.4,.4,.6,'4a2014');pendant(x*.9,y,3.1,UH,'1f7a55','dome',.26)
    with back():
        B(0,-.2,1.7,3.4,.4,3.4,'4a2014');B(0,-.42,1.0,1.7,.04,1.5,ink);[ball((q-2)*.26,-.44,.5+.12*(q%2),.16,glowing('ff7a2a'),.5,1.6,1) for q in range(5)];longskull(0,-.5,2.75,.62);text(0,-.45,3.75,'WESTERN BOOTS',.36,lemon,'georgiab')
def longskull(x,y,z,s_):
    P2([(x+a*s_,z+b_*s_) for a,b_ in ((-.62,.62),(.62,.62),(.5,.1),(.26,-.75),(.2,-1.05),(-.2,-1.05),(-.26,-.75),(-.5,.1))],y,'e9dcc0',.1)
    for q in (-1,1):C(x+q*.33*s_,y-.07,z+.12*s_,.14*s_,.04,ink,12,front=True);tube((x+q*.55*s_,y,z+.5*s_),(x+q*1.5*s_,y,z+.62*s_),.15*s_,'d8c7a0',10,.12*s_);tube((x+q*1.5*s_,y,z+.62*s_),(x+q*2.1*s_,y,z+1.4*s_),.12*s_,'d8c7a0',10,.03)
def hat(x,y,z,c,s_=1,b_=None):C(x,y,z,.26*s_,.03*s_,c,18);C(x,y,z+.1*s_,.15*s_,.19*s_,c,14,.11*s_);C(x,y,z+.045*s_,.156*s_,.04*s_,b_ or gold,14)
def u410b(w,d,c):   # milliner's salon
    shellUp(w,d,'7f9a78','c9b48e');fPlanks(['a87a4a','97693c','b98a58'],.22);stripe('8fa886','7f9a78',1.1,UH-.3,.4,('left','right','fl','fr'));panel('4a6a54','c9a45a',1.05,'567a62',step=.7)
    for k in LR:
        with wall(k):
            for i in range(5):   # arched niches of hats on stands
                x=(i-2)*2.5;B(x,-.06,2.05,1.9,.1,1.9,'f1ead8');C(x,-.06,3.0,.95,.1,'f1ead8',28,front=True)
                for j in range(4):B(x,-.24,1.25+j*.56,1.7 if j<3 else 1.2,.38,.03,'c9a45a');[hat(x+(l-1.5)*.42 if j<3 else x+(l-1.5)*.3,-.26,1.29+j*.56,pick(['2a1c18','d9b98a','f4efe2','8a5a34','a83224','6a7a6a']),.8 if j<3 else .6) for l in range(4)]
    for x,y in ((-1.95,-3.6),(1.95,-3.6),(-1.95,.6),(1.95,.6)):C(x,y,.45,.55,.9,'f1ead8',24);C(x,y,.92,.62,.05,'c9a45a',24);C(x,y,1.2,.03,.55,gold,8);hat(x,y,1.48,pick(['a83224','2a1c18','f4efe2']),1.4);[hat(x+cos(a)*.4,y+sin(a)*.4,.95,pick(['d9b98a','8a5a34','6a7a6a']),.6) for a in (0,2.1,4.2)]
    for y in (-3.5,.5,4):   # hat-shaped lamps
        hoop(0,y,3.2,.02,.01,gold);tube((0,y,UH),(0,y,3.35),.012,gold);C(0,y,3.1,.5,.05,'d9b98a',24);C(0,y,3.27,.3,.3,'d9b98a',20,.2);ball(0,y,3.02,.1,warm)
    with back():
        B(0,-.06,2,4.2,.1,3.2,'c9a45a');B(0,-.12,2,4.0,.04,3.0,metal('c3ccc6',.08));text(0,-.16,3.75,'HATS & APPAREL',.42,glowing('ffcf7a'),'georgiab')
        for t in (-1,1):jacket(t*3.1,'1f8a88' if t<0 else 'c8302a')
def u408(w,d,c):   # hidden library lounge
    shellUp(w,d,'1a2a3a','14181f');fHerring(['4a2c1c','563422','3e2416'],.75,.16);cBeams('3a2014',5,.26);panel('3a2014',gold,1.0,'4a2a1a',step=.9)
    for k in ('right','fl'):
        with wall(k) as L:
            n=max(1,int(L/1.35))
            for i in range(n):
                x=(i+.5)*L/n-L/2;B(x,-.12,2.55,L/n-.08,.22,2.7,'3a2014')
                for j in range(5):bookRow(x,-.24,1.28+j*.5,L/n-.3,['6b2a22','2f4a3a','8a6a34','23344a','a88a5a','4a2a3a'],.38,.1)
    putbar('left',min(7.95,d*.846),'books','UPPER SALOON',c,c='3a2014',c2='5a3420',sc='1f6a4e',n=6,x=-.15)
    def wing(x,a):
        for t in (-1,1):
            with local(x+t*.75,-1.0,0,-t*.5+pi):B(0,0,.36,.72,.7,.3,'1f6a4e',.06);B(0,.32,.8,.72,.16,1.0,'1f6a4e',.06);[B(q*.38,.05,.55,.12,.66,.34,'1f6a4e',.05) for q in (-1,1)]
        C(x,-1.55,.52,.3,.05,'5a3420',18);C(x,-1.55,.26,.04,.5,gold,8);bankerLamp(x,-1.55,.55)
    booths(wing);persian(0,-2.6,3.4,4.6,'6b2a22','c9a45a','23344a');riser('3a2014',['5a3420','4a2a1a'],c)
    with back():   # moonlit window between bookcases
        B(0,-.05,2.1,2*w,.08,4.1,'3a2014');archWindow(0,2.35,2.5,2.9,'5a3420',['23446a','3a6a8a','1a3050','5a8aa0'],-.06)
        for t in (-1,1):[bookRow(t*(2.95),-.2,.62+j*.52,2.3,['6b2a22','2f4a3a','8a6a34','23344a','a88a5a'],.4,.12) or B(t*2.95,-.2,.6+j*.52,2.5,.3,.04,'5a3420') for j in range(6)]
    for y in (-4,0,4):chandelier(1.1,y,3.35,UH,[.42],gold)
def u400(w,d,c):   # nightclub
    shellUp(w,d,'16121f','0c0a12');B(0,0,-.01,2*w,2*d,.02,ink)
    for i in range(11):
        for j in range(15):B((i-5)*.98,(j-7)*1.18,.006,.94,1.13,.016,pick([gloss('1a1626'),gloss('241a36'),gloss('1a1626'),glowing('a03ad0'),glowing('2a5ad0'),glowing('d03a8a')]) if abs(i-5)<4 and j>3 else gloss('1a1626'))
    for k in LR+('fl','fr'):
        with wall(k) as L:
            for i in range(int(L/1.1)):
                x=(i+.5)*L/int(L/1.1)-L/2
                for j in range(4):P2([(x-.5,.2+j*.98),(x+.5,.2+j*.98),(x+(.5 if (i+j)%2 else -.5),1.14+j*.98)],-.06-.03*((i+j)%2),pick(['2a1f3e','352650','1f1830']),.08)
                if i%2:line([(x-.55,-.13,.2),(x,-.13,2.1),(x-.55,-.13,4.0)],.025,neon(['b04aff','ff4aa0','4a8aff'][i%3]))
    for i in range(6):y=-7+i*2.4;line([(-w+.6,y,UH-.15),(0,y+.9,UH-.45),(w-.6,y,UH-.15)],.045,neon(['b04aff','4a8aff','ff4aa0'][i%3]))
    putbar('left',min(7.95,d*.846),'glow','DANCE FLOOR',c,c='a03ad0',c2='2a5ad0',seat_='tulip',sc='b04aff',n=6,x=-.15,top=gloss('16121f'))
    def cube_(x,a):B(x,-.55,.24,2.5,.9,.46,glowing('5a2a9a'));B(x,-.55,.5,2.5,.92,.09,'e9e2f4',.03);B(x,-.12,.85,2.5,.22,.7,'e9e2f4',.05);B(x,-1.5,.3,.6,.6,.58,glowing('d03a8a'));B(x,-1.5,.61,.64,.64,.04,gloss('16121f'))
    booths(cube_);ball(0,0,3.3,.55,chrome,n=3);tube((0,0,3.8),(0,0,UH),.02,chrome)
    with back():
        B(0,-.05,2.1,2*w,.08,4.1,ink)
        for q in range(9):r=.35+q*.32;neonArc([(r*cos(pi/6+t*pi/3),2.2+r*.62*sin(pi/6+t*pi/3)) for t in range(7)],-.14,neon(['b04aff','ff4aa0','4a8aff'][q%3]),.035)
        B(0,-1.72,.609,3.38,.85,1.218,ink);[B((q-4)*.36,-2.16,.6,.3,.03,.2+.8*abs(sin(q*1.3)),glowing('ff9a3a')) for q in range(9)];mixer(0,-1.69,1.22,w=2.31,rows=5);[speaker(j*2.41,-1.12,0,1.33) for j in (-1,1)]
def u421a(w,d,c):   # football room on a turf floor
    shellUp(w,d,'23422f','18281e');B(0,0,-.006,2*w,2*d,.024,'2f7a3a')
    for j in range(int(2*d/1.25)):
        y=-d+(j+.5)*1.25;B(0,y,.007,2*w,.62,.006,'378a44');B(0,y-.62,.012,2*w-.5,.05,.006,bone)
        if j%2:text(-1.6,y,.016,str((j*5)%50+10),.5,bone,'arialbd',flat=True,deep=.003)
    boards(['4a5a4e','425246'],0,UH,.5,SD,True);cBeams('8a9298',6,.12)
    putbar('left',min(7.95,d*.846),'crates',"A.J.'S G.T. BAR",c,c='4a3020',seat_='std',sc='c8702a',n=6,x=-.15,top='b98450')
    def screen(x,a):
        booth(x,'8a4a22','3a2418','b98450');B(x,-.12,2.65,2.7,.12,1.6,ink);B(x,-.2,2.65,2.5,.03,1.4,glowing('2a7a45'));[B(x+j*.27,-.22,2.65,.02,.02,1.3,bone) for j in range(-4,5)];B(x,-.24,3.2,1.5,.03,.24,ink);text(x,-.27,3.2,['TITANS 14','PREDS 3','VANDY 21'][a+1],.19,lemon,'arialbd')
    booths(screen);riser('4a3020',['b98450','a5713f'],c)
    with back():   # scoreboard and goal post
        B(0,-.1,2.7,6.2,.18,2.0,ink);text(0,-.22,3.35,'NASHVILLE',.42,white,'arialbd');[text(q*1.8,-.22,2.5,s_,.95,coral,'arialbd') for q,s_ in ((-1,'21'),(1,'17'))];text(0,-.22,2.55,'4TH',.4,lemon,'arialbd')
        for t in (-1,1):tube((t*3.55,-.35,1.6),(t*3.55,-.35,4.0),.05,lemon)
        tube((-3.55,-.35,1.6),(3.55,-.35,1.6),.05,lemon);[B((q-7.5)*.52,-.12,.75,.44,.12,1.1,['1d4a7c','c8302a'][q%2]) for q in range(16)]
def u421b(w,d,c):   # below decks
    shellUp(w,d,'e9eef0','c8a878');fPlanks(['c89a5a','b98a4c','d6a868'],.18)
    for k in SD:
        with wall(k) as L:
            if L<.2:continue
            [B(0,-.03,.12+j*.24,L,.06,.225,'1c5a8a' if j<5 else 'e9eef0') for j in range(int(UH/.24))]
            [beam((x_,-.14,0),(x_,-.14,UH),.13,'b98a4c') for x_ in [(-L/2+.1+q*1.9) for q in range(int(L/1.9)+1)]]
    for i in range(9):   # curved ribs overhead
        y=-d+(i+.5)*2*d/9;pts=[(-w,y,3.1),(-w*.7,y,3.75),(0,y,4.05),(w*.7,y,3.75),(w,y,3.1)];[beam(a,b_,.15,'8a5a34') for a,b_ in zip(pts,pts[1:])]
    putbar('left',min(7.95,d*.846),'boat','HULLBILLY',c,c='1c5a8a',seat_='cask',sc='d8432f',n=6,x=-.15,top='c89a5a')
    def port(x,a):
        booth(x,'d8432f','b98a4c','c89a5a');C(x,-.12,2.55,.72,.14,gold,32,front=True);C(x,-.2,2.55,.58,.04,glowing('2a6a9a'),32,front=True);P2([(x-.55,2.4),(x-.2,2.5),(x+.1,2.4),(x+.55,2.5),(x+.4,2.1),(x-.4,2.1)],-.23,'1a4a7a')
        [C(x+cos(q*pi/4)*.65,-.2,2.55+sin(q*pi/4)*.65,.04,.04,gun,8,front=True) for q in range(8)]
    booths(port);riser('1c5a8a',['c89a5a','b98a4c'],ice)
    with back():   # sail and ship's wheel
        B(0,-.05,2.1,2*w,.08,4.1,'14406a');P2([(-3.1,.7),(-.5,.7),(-.5,3.9)],-.15,'f4efe2');P2([(.0,.7),(2.9,.7),(.0,3.6)],-.15,'f4efe2');tube((-.25,-.18,.4),(-.25,-.18,4.1),.07,'8a5a34')
        ring(0,-.35,2.2,.95,.07,'8a5a34',32);[tube((cos(q*pi/4)*.2,-.35,2.2+sin(q*pi/4)*.2),(cos(q*pi/4)*1.25,-.35,2.2+sin(q*pi/4)*1.25),.04,'8a5a34') for q in range(8)];C(0,-.4,2.2,.24,.1,gold,18,front=True);text(0,-.32,3.72,'HULLBILLY KARAOKE',.42,c,'georgiab')
        [B(t*3.2,-.4,1.35,1.0,.1,.7,ink) or B(t*3.2,-.46,1.35,.88,.02,.58,glowing('3a8ae0')) or text(t*3.2,-.49,1.35,'SING!',.24,white) for t in (-1,1)]
def u419(w,d,c):   # race garage
    shellUp(w,d,'c9c4b8','2a2a2c');fCheck(gloss('26272b'),gloss('d8d4c8'),1.0)
    for k in SD:
        with wall(k) as L:
            if L<.2:continue
            B(0,-.03,.55,L,.06,1.1,'c8302a');B(0,-.05,1.14,L,.08,.08,bone);[B(-L/2+(q+.5)*.24,-.04,3.5+.24*z,.24,.05,.24,ink if (q+z)%2 else bone) for q in range(int(L/.24)) for z in range(2)]
    cTruss(gun,5,.5);putbar('left',min(7.95,d*.846),'race','PIT STOP',c,c='26272b',seat_='tire',sc='c8302a',n=6,x=-.15,top=metal('8a9298'))
    def pit(x,a):
        B(x,-.35,.55,2.2,.6,1.05,gloss('c8302a'),.03);[B(x,-.67,.16+j*.2,2.0,.03,.15,'a8281c') or B(x,-.7,.16+j*.2,1.2,.03,.025,chrome) for j in range(5)];B(x,-.35,1.1,2.3,.7,.06,chrome)
        [C(x+(q-1)*.7,-1.35,.3,.3,.24,'1b1c20',18) or C(x+(q-1)*.7,-1.35,.45,.2,.06,'c8302a',14) for q in (0,2)];B(x,-.06,2.3,2.5,.08,1.3,ink);B(x,-.12,2.3,2.3,.03,1.1,glowing('3a6ab0'));text(x,-.16,2.3,'LAP '+str(128+a*3),.42,white,'arialbd')
    booths(pit);riser('26272b',['55555a','4a4a4e'],coral)
    with back():   # stock car bursting through
        B(0,-.05,2.1,2*w,.08,4.1,'26272b');k=gloss('1d6aa0')
        B(0,-.45,1.15,3.9,.7,.85,k,.15);P2([(-1.45,1.55),(1.45,1.55),(1.1,2.3),(-1.1,2.3)],-.4,k,.6);P2([(-1.25,1.6),(1.25,1.6),(.95,2.2),(-.95,2.2)],-.73,glass,.04);B(0,-.84,1.0,1.5,.05,.3,ink);[C(t*1.4,-.84,1.2,.22,.05,warm,16,front=True) or C(t*1.65,-.5,.75,.42,.5,'1b1c20',20,front=True) for t in (-1,1)];text(0,-.86,1.42,'17',.5,lemon,'impact')
        text(0,-.2,3.1,'WALTRIP SPORTS BAR',.56,c)
def u411k(w,d,c):   # studio kitchen
    shellUp(w,d,'dfe8ea','f4f2ec');fPlanks(['c9a06a','bd9259','d6b07c'],.26);tiled([gloss('f4f2ec'),gloss('e9e6dc'),gloss('dfe8ea')],0,1.6,.5,.25,('back',),None);panel('274162','c9a45a',1.0,'34527a',('left','right','fl','fr'),1.0);cBeams('f4f2ec',7,.2)
    with back():
        B(0,-.54,.512,11,.96,1.02,'274162')
        for j in range(-5,6):B(j,-1.04,.5,.86,.03,.78,'34527a');B(j,-1.07,.72,.3,.03,.03,gold)
        B(0,-.54,1.06,11.2,1.02,.09,gloss('f4f2ec'));B(0,-.5,2.75,2.2,.95,.8,metal('b8693d'),.05);B(0,-.5,3.6,.9,.6,1.1,metal('b8693d'));B(0,-.62,1.3,1.5,.7,.35,'c8302a',.03);[C(q*.4,-.98,1.3,.05,.05,gold,10,front=True) for q in (-1,0,1)]
        for t in (-1,1):
            [B(t*3.3,-.2,1.9+q*.62,3.6,.36,.05,'c9a06a') for q in range(3)];[C(t*(1.7+q*.29),-.2,1.93+z*.62+.13,.08,.24,pick(['c8302a','f4f2ec','274162','c9a45a',copper]),12) for q in range(12) for z in range(3)]
        text(0,-1.02,2.75,"TRISHA'S",.4,cream,'segoescb')
    B(0,d-2.7,.5,4.2,1.1,1.0,'c9a06a');B(0,d-2.7,1.04,4.6,1.35,.08,gloss('f4f2ec'));[stool(j,d-3.61,'std','274162') for j in range(-2,3)]
    for q in range(9):x=(q-4)*.45;tube((x,d-2.7,2.9),(x,d-2.7,2.65),.008,gun);C(x,d-2.7,2.55,.17,.13,copper,16)
    tube((-2.1,d-2.7,2.9),(2.1,d-2.7,2.9),.03,gun);[tube((t*2,d-2.7,2.9),(t*2,d-2.7,UH),.02,gun) for t in (-1,1)]
    for t in LR:
        with wall(t):[win(j*3.6,2.35,2.2,1.9,cream,'dusk',(3,1),True,'9ab4c0') for j in (-2,-1,0,1,2)]
    for t in (-1,1):
        for j in (-6.4,-3.2,0,3.2):lampTable(t*w*.6,j,'f4f2ec','ffcd82','274162',.79,4);pendant(t*w*.6,j,2.7,UH,'274162','dome',.3)
def u409(w,d,c):   # tailor's workroom
    shellUp(w,d,'1f8a88','f4efe2');fPlanks(['e2c99c','d9bd8c','cfae7a'],.24,'x');panel('f4efe2','d8638a',1.0,'e9e0cc',step=.8);cBeams('f4efe2',6,.16)
    with wall('left'):[C(-7.8+q*.27,-.12,3.62+.2*(q%2),.08,.18,pick(['d83a6a','ffd84a','3acaff','f4efe2','3f9a58','e8763a','8a4ab0']),10,front=True) for q in range(58)]
    putbar('left',min(7.95,d*.846),'trunks','THE WORKROOM',c,c='8a4a2a',seat_='tulip',sc='d8638a',n=6,x=-.15,top='e2c99c')
    def sewing(x,a):
        jacket(x-.7,['c8302a','f4efe2','e0a030'][a+1]);jacket(x+.7,['246d9d','d8638a',ink][a+1]);B(x,-1.25,.76,1.6,.7,.06,'8a5a34');[B(x+q*.7,-1.25,.38,.07,.5,.74,gun) for q in (-1,1)]
        B(x,-1.2,.83,.6,.2,.08,ink);B(x+.22,-1.2,1.0,.12,.16,.3,ink,.03);B(x,-1.2,1.17,.56,.14,.12,ink,.03);B(x-.24,-1.2,1.03,.07,.1,.24,ink);C(x+.33,-1.2,1.1,.1,.04,gold,14)
        C(x+.55,-1.2,.86,.06,.14,pick(['d83a6a','ffd84a','3acaff']),10)
    booths(sewing);riser('d8638a',[gloss('f4efe2'),gloss('e9e0cc')],lemon)
    for x,y in ((-2.2,-7.4),(-3.2,-7.8)):   # dress forms
        C(x,y,.5,.03,1,gun,8);C(x,y,.03,.2,.05,gun,12);ball(x,y,1.35,.24,pick(['c8302a','1f5a9a']),.7,1.5);ball(x,y,1.78,.06,cream)
    with back():   # pattern wall and button moon
        B(0,-.05,2.1,2*w,.08,4.1,'14605f');C(0,-.16,2.5,1.3,.12,'ffd84a',36,front=True);ring(0,-.24,2.5,1.12,.05,'c98a2a');[C(a*.32,-.25,2.5+b_*.32,.13,.05,ink,14,front=True) for a in (-1,1) for b_ in (-1,1)]
        for t in (-1,1):tube((t*1.6,-.2,1.0),(t*3.6,-.2,3.9),.045,chrome);C(t*3.5,-.2,3.7,.05,.1,ink,8,front=True);line([(t*(1.6+.25*q),-.24,1.1+.35*sin(q*1.2)) for q in range(14)],.025,pink)
def u401a(w,d,c):   # garden-green dining salon
    shellUp(w,d,'2a5c48','1f4a3a');fCarpet('c9b48a',('8a6a34','2a5c48'),1.3,'ring');motif('3f7a5e','c9a45a',1.2,3.4,.6,SD);panel('f1ead8','c9a45a',1.05,'e2d8bf',step=.8);band('c9a45a',UH-.35,.1);cCoffer('f1ead8','2a5c48',3,5)
    for t in LR:
        with wall(t):[win(j*2.49,2.3,1.5,1.9,cream,'night',(2,2),True,'8f3a24') for j in range(-2,3)]
    for t in (-1,1):
        for j in (-4.73,-1.62,1.49,4.6):lampTable(t*w*.596,j,'f4ecd8','ffcd82','8f3a24',.79,4);C(t*w*.596,j,.9,.1,.2,'2a5c48',10);[flower(t*w*.596+a*.08,j,1.05,.07,'e85a5a',False) for a in (-1,0,1)]
    for j in (-4,0,4):[ball(x_,j+y_,3.2+z_,.17,warm) or tube((x_,j+y_,3.3+z_),(0,j,UH),.01,gold) for x_,y_,z_ in ((-.35,0,0),(.35,0,.1),(0,.35,-.1),(0,-.35,.15))]
    with back():
        B(0,-.12,1.75,3.6,.2,3.3,'f1ead8');archWindow(0,2.0,2.4,2.9,'c9a45a',['8ac0a0','d8e6b0','f0d890','6aa88a'],-.2)
        for t in (-1,1):fern(t*2.7,-.5,1.1,1.1);C(t*2.7,-.5,.5,.28,1.0,'c9a45a',16,.36);frame(t*4,2.2,1.4,1.8,gold,'3f7a5e');flower(t*4,-.14,2.2,.4,'e85a5a')
def u401b(w,d,c):   # champagne ballroom
    shellUp(w,d,'c79a86','e9d8bc');fHerring(['8a5a34','7a4c2a','9a683e'],.9,.18);panel('e9d8bc',gold,1.1,'d9c09c',step=1.0);band(gold,UH-.3,.12);cCoffer('e9d8bc','b98a76',4,6,gold)
    for k in LR:
        with wall(k):
            for i in range(6):x=(i-2.5)*2.6;C(x+1.3,-.14,2.1,.12,4.1,'fbf6ea',14);B(x,-.05,2.35,1.5,.08,1.9,gold);C(x,-.05,3.3,.75,.08,gold,28,front=True);B(x,-.1,2.35,1.34,.03,1.85,metal('d8d2c4',.06));C(x,-.1,3.28,.67,.03,metal('d8d2c4',.06),28,front=True)
    for t in (-1,1):
        x=t*w*.596;B(x,0,.72,1.5,9.4,.05,'fbf6ea');B(x,0,.36,1.36,9.2,.7,'f1e4cc');B(x,0,.76,.4,9.4,.02,'d8a8a0')
        for j in range(-3,4):
            for a in (-1,1):seat(x+a*1.16,j*1.247,gold,a*pi/2,True);C(x+a*.5,j*1.247,.77,.19,.02,cream,18);C(x+a*.36,j*1.247+.28,.86,.03,.18,glass,8)
            if j%2:C(x,j*1.247,.98,.05,.42,gold,10);[ball(x+U(-.15,.15),j*1.247+U(-.15,.15),1.25+U(-.06,.1),.1,pick(['f4c8c0','fbf6ea','e8a8a0']),n=1) for _ in range(9)]
            else:[C(x,j*1.247+q*.16,.86,.025,.2,cream,8) or ball(x,j*1.247+q*.16,.99,.03,warm,1,1.6,1) for q in (-1,0,1)]
    for j in (-4,0,4):chandelier(0,j,3.35,UH,[.95,.65,.38],gold)
    with back():drape(['7a2a3a','6a2030','8a3444'],0,UH-.3,('back',),.24);swag(w-.4,UH-.35,'d8a8a0',gold,-.35,6);text(0,-.3,2.5,'Private Events',.8,glowing('ffdf9a'),'segoescb')
uppers={('422',1):u422,('412',1):u412,('410',1):u410a,('410',2):u410b,('408',1):u408,('400',1):u400,('421',1):u421a,('421',2):u421b,('419',2):u419,('411',2):u411k,('409',1):u409,('401',1):u401a,('401',2):u401b}
# ---- overlooks: one table row and railing each
def overlook(w,d,c):
    k={'418':('e85aa0','2a8a8d','keg'),'416B':('8a5c34','6b4426','saddle'),'419':('c8302a','23262c','tire'),'411':('d6a870','6b3a20','stump')}[R]
    room(w,d,3);B(0,-d+1.67,-.103,w*2,3.34,.206,k[1])
    for j in range(16):B(0,-d+(j+.5)*.208,.004,2*w,.2,.014,pick([k[1],'8a5a34' if R!='419' else '3a3a3c']))
    y=-d+3.28
    if R=='418':   # hoops of coloured pipe
        for i in range(int(2*w/.55)):hoop(-w+(i+.5)*.55,y,.5,.25,.025,[pink,ice,lemon][i%3],True,16)
    elif R=='416B':   # branch rails with horseshoes
        for i in range(int(2*w/.8)):x=-w+(i+.5)*.8;beam((x-.38,y,.05),(x+.38,y,1.0),.05,'976a40');beam((x+.38,y,.05),(x-.38,y,1.0),.05,'976a40');line([(a,y-.05,b_) for a,b_ in arcpts(x,.55,.14,.16,-.8,pi+.8,10)],.02,chrome,5)
    elif R=='419':   # exhaust pipes
        for i in range(int(2*w/.3)):tube((-w+(i+.5)*.3,y,0),(-w+(i+.5)*.3,y,1.0),.05,chrome if i%3 else 'c8302a',10)
    else:
        for i in range(int(2*w/1.2)):x=-w+(i+.5)*1.2;hoop(x,y,.52,.44,.04,'d6a870',True,24);[tube((x,y,.52),(x+cos(q*pi/4)*.44,y,.52+sin(q*pi/4)*.44),.02,'d6a870',5) for q in range(8)]
    B(0,-d+3.16,1.06,w*2,.32,.08,k[0]);B(0,y,.04,2*w,.08,.08,k[1])
    for t in (-1,1):
        for m in range(3):x=t*(w-1.02-.66*m);stool(x,-d+2.52,k[2],k[0]);tumbler(x,-d+3.18,1.1,'e0a040')
        if w>4.6:sofa(t*(w-2),-d+.79,red if R=='419' else ochre,pi,.88)
# ---- seven rooftops
def roofBase(w,d,floor_,rail_c,railkind,postc):
    room(w,d,3.6);B(0,0,-.106,2*w+.18,2*d+.18,.18,walnut);floor_()
    for k,L,x,y,a in (('b',2*w,0,d-.12,0),('l',2*d,-w+.11,0,pi/2),('r',2*d,w-.11,0,pi/2)):
        with local(x,y,0,a):
            B(0,0,1.06,L,.12,.08,rail_c)
            if railkind=='bars':guard(L)
            elif railkind=='glass':B(0,0,.52,L,.03,.94,glass);[B(-L/2+q*1.6,0,.52,.07,.08,1.04,chrome) for q in range(int(L/1.6)+1)]
            elif railkind=='brick':B(0,0,.5,L,.2,1.0,'6b3a2a');[B(-L/2+(q+.5+(r%2)*.5)*.5,s_*.105,.1+r*.2,.46,.03,.17,pick(['7a4432','5c3024','84503c'])) for q in range(int(L/.5)) for r in range(5) for s_ in (-1,1)]
            elif railkind=='lattice':[beam((-L/2+q*.5+(0 if s_ else .5),0,.05),(-L/2+q*.5+(.5 if s_ else 0),0,1.0),.035,rail_c) for q in range(int(L/.5)) for s_ in (0,1)]
            elif railkind=='pipe':[tube((-L/2,0,z),(L/2,0,z),.03,rail_c) for z in (.3,.6,.85)]
            elif railkind=='bamboo':[C(-L/2+(q+.5)*.14,0,.52,.055,1.04,pick(['c99a52','b88742','d6ab64']),6) for q in range(int(L/.14))]
            else:[star5(-L/2+(q+.5)*.72,0,.52,.32,rail_c,.04) for q in range(int(L/.72))]
            for q in (-1,1):C(q*(L/2-.25),0,1.8,.05,3.6,postc,8)
    B(1.06,-d-.12,2.795,4.33,.24,.61,postc)
    for a,b1 in ((-w,-1.04),(3.16,w)):B((a+b1)/2,-d,1.04,b1-a,.12,2.08,postc)
def roofBar(kind,name,glow_,**q):
    L=min(7.95,RD*.846)
    with local(-RW+.35,-.15,0,pi/2):tavern(L,kind,None,glow_,n=6,**q)
    return L
def shade(L,post,top_,fringe=None):   # roof over the bar
    x=-RW+1.49
    for a in (-1,1):
        for q in (-1,1):B(x+a*1.23,-.15+q*(L/2+.1),1.6,.12,.12,3.2,post)
    top_(x,-.15,L+.7)
    if fringe:[B(x+1.4,-.15-L/2-.3+m*.14,3.02,.1,.12,U(.28,.55),pick(fringe)) for m in range(int((L+.6)/.14))]
def bandstand(c,edge,kind=None):
    if R in ('411','412','422','409','419'):
        with local(-RW+1.66,RD-2.57,0,-pi/2,.72):B(0,0,.167,4.23,3.82,.334,c);B(0,-1.93,.28,4.23,.05,.09,edge);[star5((q-3)*.6,-1.95,.13,.12,edge,.03) for q in range(7)]
def lounge(fn):
    for j in (-.54,-.19,.18,.55):fn(RW-1.02,RD*j)
def signRoof(word,c,size,f='georgiab',z=2.35,bg_=ink):
    """Freestanding sign over the far parapet."""
    L=max(3.2,len(word)*size*.72);B(0,RD-.3,z,L,.1,size*1.6,bg_);[tube((t*(L/2-.2),RD-.25,1),(t*(L/2-.2),RD-.25,z),.05,gun) for t in (-1,1)];text(0,RD-.38,z,word,size,c,f)
def lines(n,cols,sag=.45,z=3.35):
    for j in range(n):
        y=-RD+(j+.7)*2*RD/n;last=None
        for a in range(15):
            q=a/14;p=((RW-.3)*(q*2-1),y,z-sag*sin(pi*q));ball(*p,.06,cols[a%len(cols)],n=1)
            if last:beam(last,p,.014,ink)
            last=p
def r422(w,d,c):   # flowering pergola
    roofBase(w,d,lambda:fPlanks(['b89ac0','a888b2','c6aacd'],.22),'f3d3f2','lattice','6d2b85');L=roofBar('padded','',c,c='8d3fa6',c2='ff9ad8',sc='e85ac0')
    for x in (-w+.3,0+1.2,w-.3):[B(x,y,1.7,.12,.12,3.4,'f3d3f2') for y in (-d+.5,d-.5)] if x!=1.2 else None
    for i in range(12):B(0,-d+.6+i*(2*d-1.2)/11,3.42,2*w,.08,.14,'f3d3f2')
    for _ in range(130):x=U(-w+.3,w-.3);y=U(-d+.5,d-.5);(flower(x,y,3.3-U(0,.18),U(.1,.18),pick(['c867dd','f0a8ea','ffffff']),False) if rnd.random()<.6 else ball(x,y,3.35,U(.14,.26),pick(['3f9a58','2f7a45']),1.2,.5,1))
    lines(4,[warm],.3,3.25);bandstand('6d2b85',pink);lounge(lambda x,y:(banquette(x+.75,y,-pi/2,'c867dd','6d2b85',1.7),C(x-1.0,y,.5,.35,.05,'f3d3f2',20),C(x-1.0,y,.25,.05,.5,'f3d3f2',8)));signRoof("Tootsie's",c,.7,'segoescb')
def r412(w,d,c):   # show deck under a lighting rig
    roofBase(w,d,lambda:fCheck('26272b','3a3b40',1.2),gold,'bars',ink);L=roofBar('marble','',c,c='7a1a28',c2='a81c2a',sc='a81c2a')
    for y in (-d+.9,-1.5,3.0,d-.9):
        for z in (3.2,3.5):tube((-w+.3,y,z),(w-.3,y,z),.035,chrome)
        [beam((-w+.3+q*.5,y,3.2 if q%2 else 3.5),(-w+.8+q*.5,y,3.5 if q%2 else 3.2),.025,chrome) for q in range(int((2*w-.6)/.5))];[C((q-2)*2,y,3.0,.13,.3,ink,10) or C((q-2)*2,y,2.83,.12,.02,[ice,pink,lemon,coral,ice][q],10) for q in range(5)]
    for t in (-1,1):[tube((t*(w-.3),y,0),(t*(w-.3),y,3.5),.05,chrome) for y in (-d+.9,-1.5,3,d-.9)]
    bandstand('7a1a28',gold)
    def chair(x,y):   # director's chairs
        for q in (-.5,.5):
            with local(x,y+q,0,-pi/2):B(0,0,.55,.55,.5,.05,'a81c2a');B(0,.26,.95,.55,.04,.24,'a81c2a');[beam((a*.27,b_*.24,0),(a*.27,-b_*.24,.55),.035,'b98450') for a in (-1,1) for b_ in (-1,1)];[B(a*.27,.26,.75,.035,.035,.6,'b98450') for a in (-1,1)]
        C(x-1.0,y,.6,.32,.04,gold,18);C(x-1.0,y,.3,.04,.6,gold,8)
    lounge(chair);signRoof('ON STAGE',c,.72,'impact');star5(0,d-.45,3.65,.55,gold,.1)
def r400(w,d,c):   # barrels and fire pits
    roofBase(w,d,lambda:fSlab('7a6e62','544b42',1.5),'8a5a34','brick','4a2a20');L=roofBar('barrels','',c,c='3a2418',seat_='cask',sc='c98a3a',top='b98450')
    shade(L,'5a3a24',lambda x,y,l:[B(x-1.3+q*.2,y,3.25+.06*(q%2),.19,l,.05,pick(['6a7278','7a848a','5a6268'])) for q in range(14)])
    def fire(x,y):
        [barrel(x-.3+a*.0,y+q*.62,0,.3,.55) or C(x-.3,y+q*.62,.6,.3,.1,'c98a3a',16) or C(x-.02,y+q*.62,.85,.3,.6,'8a5430',12) for a in (0,) for q in (-1,1)]
        C(x-1.0,y,.25,.42,.5,'5c3024',20);C(x-1.0,y,.51,.36,.03,ink,20);[ball(x-1.0+U(-.16,.16),y+U(-.16,.16),.62+U(0,.12),U(.08,.14),glowing(pick(['ff7a2a','ffb03a'])),1,1.7,1) for _ in range(6)]
    lounge(fire);[lampTable(j*1.61,d*.54,'8a5430','ffc673','c98a3a',.52,2,pi/2) for j in (-1,1)];lines(4,[warm]);signRoof('WHISKEY ROW',c,.62)
    for t in (-1,1):barrel(t*(w-1),d-1.2,0,.8,2.0)
def r421(w,d,c):   # star bar
    def deckF():
        B(0,0,-.006,2*w,2*d,.024,'16335c')
        for q in range(26):a=U(.08,.2);x,y=U(-w+.4,w-.4),U(-d+.4,d-.4);C(x,y,.012,a,.012,cool if q%3 else '3a6aa0',5)
        with local(0,1.0,.02,0):
            with local(0,0,0):emit([(sin(q*pi/5)*(1.9 if q%2==0 else .8),cos(q*pi/5)*(1.9 if q%2==0 else .8),0) for q in range(10)],[tuple(reversed(range(10)))],'e8eef2')
    roofBase(w,d,deckF,chrome,'star','16335c');L=roofBar('padded','',c,c='1d4a7c',c2='3acaff',sc='e8eef2')
    shade(L,chrome,lambda x,y,l:(B(x,y,3.25,2.8,l,.1,'16335c'),[line([(x+1.42,y-l/2,z),(x+1.42,y+l/2,z)],.03,neon(c_)) for z,c_ in ((3.18,'ff4a4a'),(3.26,'ffffff'),(3.34,'3acaff'))]))
    def pod(x,y):C(x+.2,y,.22,.75,.42,'1d4a7c',24);C(x+.2,y,.46,.76,.08,'e8eef2',24);C(x-1.0,y,.55,.36,.05,glowing('3acaff'),20);C(x-1.0,y,.28,.05,.54,chrome,8)
    lounge(pod);[lampTable(j*1.61,d*.54,'e8eef2','9fe0ff','1d4a7c',.52,2,pi/2) for j in (-1,1)];lines(4,[cool,warm,coral]);star5(0,d-.4,2.6,1.35,chrome,.12);star5(0,d-.5,2.6,1.1,glowing('3a8ae0'),.05);text(0,d-.58,2.6,"AJ'S",.55,white)
def r419(w,d,c):   # tailgate party
    roofBase(w,d,lambda:fSlab('3f3d3c','2a2827',1.7,['55504c','c9a45a'],200),'a8281c','pipe','2a2628')
    L=roofBar('race','',c,c='26272b',seat_='tire',sc='a8281c',top=metal('8a9298'));shade(L,gun,lambda x,y,l:[B(x-1.3+q*.2,y,3.25+.07*(q%2),.18,l,.04,'a8281c' if q%4<2 else '8a2018') for q in range(14)])
    bandstand('26272b',coral)
    def hay(x,y):
        [B(x+.1,y+q*.52,.25,.9,.95,.48,pick(['d6b25a','c9a24c','e0bf6a']),.05) for q in (-1,1)];[B(x+.1,y+q*.52+s_,.25,.92,.03,.5,'8a6a2a') for q in (-1,1) for s_ in (-.2,.2)];C(x-1.0,y,.45,.3,.9,'6a3a2a',16);[ball(x-1.0+U(-.1,.1),y+U(-.1,.1),.95+U(0,.18),U(.08,.14),glowing(pick(['ff7a2a','ffb03a'])),1,1.7,1) for _ in range(6)]
    lounge(hay);lines(4,[coral,warm]);signRoof('ROWDY ROOFTOP',c,.55,'impact');longskull(0,d-.45,3.45,.55)
def r411(w,d,c):   # oasis
    def beach():
        B(0,0,-.006,2*w,2*d,.024,'e6cf9a');[B(0,(j+.5)*.4-d,.012,1.8,.36,.02,pick(['b98450','a5713f','c99258'])) for j in range(int(2*d/.4))]
        C(2.0,-6.2,.012,1.5,.02,glowing('2aa0b0'),30);C(2.9,-5.6,.012,1.0,.02,glowing('2aa0b0'),24);[ball(2.3+cos(a)*2.0,-6.0+sin(a)*1.6,.06,U(.14,.26),pick(['b0a890','c9c0a4']),1,.6,1) for a in [q*tau/22 for q in range(22)] if not (abs(2.3+cos(a)*2.0)<.6)]
    roofBase(w,d,beach,'c99a52','bamboo','8a5a34');L=roofBar('tiki','',c,c='8a5a34',c2='c99a52',seat_='stump',top='b98450')
    shade(L,'8a5a34',lambda x,y,l:[B(x+t*(.72-.1*q),y,3.2+q*.17,1.5-.2*q,l+.2-.1*q,.18,pick(['d6b25a','c9a24c'])) for q in range(5) for t in (-1,1)],['d6b25a','c9a24c','b8923e'])
    for t in (-1,1):palm(t*(w-1.35),d-1.2);palm(t*(w-1.0),-d+1.3)
    palm(w-.9,0);bandstand('8a5a34',pink)
    def cabana(x,y):
        B(x,y,.26,1.3,1.7,.34,'8a5a34');B(x,y,.48,1.3,1.7,.14,'f4efe2',.04);[B(x+.35,y+q*.5,.66,.4,.5,.24,pick(['2aa0b0','e8763a','ffd84a']),.06) for q in (-1,1)];C(x-1.0,y,.45,.28,.05,'c99a52',16);C(x-1.0,y,.22,.08,.44,'c99a52',10)
        C(x+.2,y,1.4,.03,2.6,'c99a52',8);[emit([(x+.2,y,2.95),(x+.2+cos(a)*1.1,y+sin(a)*1.1,2.5),(x+.2+cos(a+tau/10)*1.1,y+sin(a+tau/10)*1.1,2.5)],[(0,1,2),(2,1,0)],['e8763a','f4efe2'][i%2]) for i,a in enumerate([q*tau/10 for q in range(10)])]
    lounge(cabana);lines(5,[warm,pink,lemon,neon('5fe08a')]);signRoof('THE OASIS',c,.7,'segoescb',2.5,'8a5a34')
    for q in range(4):
        with local(-4.2+q*.62,-d+.35,0):P2(arcpts(0,1.25,.24,1.2,0,tau,24),0,['e8763a','2aa0b0','ffd84a','e85aa0'][q],.06);B(0,-.05,1.25,.05,.02,2.2,'f4efe2')
def r409(w,d,c):   # pink lawn
    roofBase(w,d,lambda:(B(0,0,-.006,2*w,2*d,.024,'e88ab4'),[C(U(-w+.4,w-.4),U(-d+.4,d-.4),.012,U(.12,.3),.012,pick(['f4b8d0','d8638a','fff3f6']),16) for _ in range(60)]),'fff3f6','glass','b52a66')
    L=roofBar('glow','',c,c='ff5aa0',c2='c98ae0',seat_='tulip',sc='f7d3e0',top=gloss('fff3f6'));shade(L,'fff3f6',lambda x,y,l:[B(x,y-l/2+(q+.5)*l/18,3.25,2.8,l/18,.07,'fff3f6' if q%2 else 'e85a90') for q in range(18)],['fff3f6','f7d3e0'])
    bandstand('b52a66',lemon)
    def caddy(x,y):   # tail-fin sofas
        with local(x+.1,y,0,-pi/2):
            k=gloss('fff3f6');B(0,0,.3,1.7,.85,.34,'e85a90',.06);B(0,.42,.62,1.9,.3,.5,k,.08);[P2([(q*.95,.4),(q*.95,1.15),(q*.55,.85)],.42,k,.2) for q in (-1,1)];[C(q*.7,.6,.6,.09,.06,coral,12,front=True) for q in (-1,1)];B(0,-.44,.2,1.7,.05,.08,chrome)
        C(x-1.0,y,.5,.34,.05,'fff3f6',20);C(x-1.0,y,.25,.05,.5,gold,8)
    lounge(caddy);lines(5,[pink,white]);signRoof("Nudie's",c,.8,'segoescb',2.5,'2a1230')
    for t in (-1,1):   # flamingos
        for q in range(2):x=t*(1.5+q*.7);y=d-1.0-.35*q;tube((x,y,0),(x,y,.7),.015,gun);ball(x,y,.85,.2,'ff7ab0',1.4,.8);line([(x,y-.2,.9),(x,y-.34,1.15),(x,y-.26,1.35),(x,y-.4,1.4)],.04,'ff7ab0')
rooftops={'422':r422,'412':r412,'400':r400,'421':r421,'419':r419,'411':r411,'409':r409}
def upper(i,row,k,level):
    code,name,_,w,d,h,wallc,accent=row
    z,title,kind=level;c=glowing(accent)
    if kind=='gallery':overlook(w,d,c)
    elif kind=='roof':rooftops[code](w,d,c)
    else:uppers[(code,k)](w,d,c)
