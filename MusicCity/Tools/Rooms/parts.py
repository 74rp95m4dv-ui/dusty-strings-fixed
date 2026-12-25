"""Detail pieces shared by the added rooms. Fronts face -y before rotation; wall pieces belong inside wall()."""
porcelain=gloss('f4f1ea');linen='efe6d2';leather='6b2f22'
def many(n,fn):
    for i in range(n):fn(i)
# ---- seating and tables
def chair(x,y,a=0,c='8a5a36',kind='wood',pad=None):
    with local(x,y,0,a):
        if kind=='wood':   # bentwood cafe chair
            for i in (-1,1):
                tube((i*.18,-.17,0),(i*.165,-.15,.45),.016,c);tube((i*.19,.19,0),(i*.17,.17,.46),.017,c);tube((i*.17,.17,.46),(i*.16,.23,.9),.016,c)
            hoop(0,0,.2,.17,.009,c,n=16);C(0,0,.455,.21,.035,c,20);pr=(-.16,.23,.88)
            for k in range(1,9):t=k*pi/8;p=(-.16*cos(t),.23+.015*sin(t),.88+.09*sin(t));tube(pr,p,.016,c,8);pr=p
            for i in (-1,0,1):tube((i*.07,.18,.47),(i*.07,.24,.93),.009,c,6)
            if pad:C(0,0,.485,.19,.035,pad,20,.17)
        elif kind=='windsor':
            B(0,0,.45,.44,.42,.045,c,.02)
            for i in (-1,1):
                for j in (-1,1):tube((i*.21,j*.2,0),(i*.15,j*.14,.44),.017,c)
            for i in range(7):tube(((i-3)*.055,.17,.47),((i-3)*.066,.25,.98),.008,c,6)
            B(0,.255,1,.48,.03,.08,c,.012)
            if pad:B(0,-.01,.485,.38,.36,.035,pad,.012)
        elif kind=='office':
            for dx,dy in ringverts(5):beam((0,0,.09),(dx*.28,dy*.28,.06),.035,chrome);ball(dx*.28,dy*.28,.035,.035,ink,n=1)
            C(0,0,.25,.028,.36,chrome,10);B(0,0,.46,.5,.48,.09,c,.035);B(0,.24,.83,.47,.09,.56,c,.035)
            for i in (-1,1):B(i*.27,.02,.66,.05,.3,.035,ink,.01);tube((i*.27,.05,.45),(i*.27,.05,.65),.014,chrome)
        elif kind=='club':
            B(0,.02,.23,.78,.74,.3,c,.05);B(0,-.05,.43,.5,.62,.14,pad or c,.05);B(0,.33,.62,.72,.18,.6,c,.07)
            for i in (-1,1):B(i*.34,-.02,.46,.17,.72,.36,c,.06);many(2,lambda j:C(i*.31,-.27+j*.56,.04,.028,.09,walnut,8))
        elif kind=='sling':
            for i in (-1,1):line([(i*.28,-.3,0),(i*.28,.3,.62),(i*.28,-.28,.62),(i*.28,.28,0)],.014,chrome)
            B(0,-.02,.38,.54,.56,.05,c,.02,(-.12,0,0));B(0,.29,.68,.54,.05,.58,c,.02,(-.28,0,0))
        elif kind=='folding':
            for i in (-1,1):beam((i*.19,-.2,0),(i*.19,.22,.84),.022,gun);beam((i*.17,.2,0),(i*.17,-.16,.45),.022,gun)
            B(0,0,.45,.38,.36,.025,c,.01);B(0,.2,.76,.38,.02,.17,c,.008)
def roundTable(x,y,r=.4,h=.74,top='8a5a36',base=None,cloth=None):
    base=base or gun
    if cloth:C(x,y,h/2,r*1.02,h,cloth,28,r*.98);C(x,y,h+.008,r*1.0,.016,cloth,28);return
    C(x,y,.02,r*.55,.04,base,20);C(x,y,h/2,.035,h,base,10);C(x,y,h,r,.04,top,28);hoop(x,y,h,r,.012,base,n=28)
def tableSet(x,y,n,c,top,kind='wood',r=.4,a0=0,cloth=None,pad=None,gap=.24):
    roundTable(x,y,r,.74,top,None,cloth)
    for i in range(n):a=a0+i*tau/n;chair(x+cos(a)*(r+gap),y+sin(a)*(r+gap),a-pi/2,c,kind,pad)
def candle(x,y,z,c='c8372d'):C(x,y,z+.045,.035,.09,gloss(c),12,.042);ball(x,y,z+.1,.017,warm,1,1.7,1)
def ottoman(x,y,r,c,h=.4):C(x,y,h/2,r,h-.06,c,28);C(x,y,h-.03,r*.98,.08,c,28,r*.88);C(x,y,h+.015,.025,.015,gold,8)
def boothSeat(x,y,a,c,c2,L=1.6,h=1.1):
    with local(x,y,0,a):
        B(0,0,.2,L,.52,.4,c2,.01);B(0,-.02,.45,L-.03,.55,.13,c,.045);B(0,.24,h/2+.12,L,.14,h-.24,c2,.02)
        n=max(3,int(L/.2))
        for i in range(n):B((i+.5)*L/n-L/2,.15,.5+(h-.5)/2,L/n-.012,.09,h-.55,c,.035)
        B(0,.24,h+.03,L+.04,.2,.06,walnut,.012)
# ---- home
def tub(x,y,a=0,c=None):
    c=c or porcelain
    with local(x,y,0,a):
        n=28
        def ringat(s_,z):return [(cos(t)*.38*s_,sin(t)*.78*s_,z) for t in [i*tau/n for i in range(n)]]
        hoops=[ringat(.72,.16),ringat(.92,.36),ringat(1,.6),ringat(1.05,.62),ringat(.94,.61),ringat(.82,.36),ringat(.6,.26)]
        v=[p for h in hoops for p in h];f=[]
        for k in range(len(hoops)-1):f+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
        emit(v,f+[tuple(range(n-1,-1,-1)),tuple((len(hoops)-1)*n+i for i in range(n))],c)
        for i in (-1,1):
            for j in (-1,1):ball(i*.23,j*.5,.07,.06,gold,1,1.2,1);tube((i*.23,j*.5,.1),(i*.2,j*.46,.24),.035,gold)
        for i in (-1,1):tube((i*.09,.86,0),(i*.09,.86,.8),.014,chrome);C(i*.09,.84,.8,.03,.04,chrome,10,front=True)
        line([(0,.86,.78),(0,.8,.86),(0,.66,.82)],.018,chrome)
        B(0,.05,.55,.62,.12,.02,oak);B(-.1,.05,.58,.12,.07,.04,'e8a0a8',.01)
def curtainRing(x,y,z,rx,ry,c,c2):
    n=30;p=[(x+cos(i*tau/n)*rx,y+sin(i*tau/n)*ry,z) for i in range(n+1)];line(p,.012,chrome)
    for i in range(18,30):q=p[i];C(q[0],q[1],z/2+.12,.05,z-.24,c if i%2 else c2,8,.035)
def toilet(x,y,a=0,c=None):
    c=c or porcelain
    with local(x,y,0,a):
        C(0,-.05,.17,.12,.34,c,18,.17);C(0,-.1,.38,.2,.07,c,24);C(0,-.1,.425,.205,.025,c,24);B(0,.2,.62,.44,.18,.42,c,.03);B(0,.2,.845,.47,.21,.03,c,.01);C(-.15,.1,.76,.018,.05,chrome,8,front=True)
def basin(u,z=.82,mirror=True,c=None,m=None):
    """Wall basin with a mirror cabinet."""
    c=c or porcelain;m=m or gold
    C(u,-.22,z/2-.05,.08,z-.1,c,16,.11);B(u,-.25,z-.03,.56,.44,.15,c,.06);C(u,-.27,z+.047,.17,.012,'cfd6d6',24)
    for i in (-1,1):C(u+i*.12,-.1,z+.08,.022,.05,chrome,10)
    line([(u,-.08,z+.05),(u,-.08,z+.17),(u,-.2,z+.16)],.014,chrome)
    if mirror:B(u,-.05,z+.8,.56,.1,.72,m,.012);B(u,-.105,z+.8,.48,.012,.64,metal('b9ced2',.08));sconce(u-.42,z+.85,warm,m);sconce(u+.42,z+.85,warm,m)
def counterRun(L,c,top,h=.9,d=.6,doors=None,pull=None):
    """Base cabinets along a wall. Centre on u=0."""
    B(0,-d/2,h/2-.02,L,d,h-.1,c);B(0,-d/2+.03,.05,L-.05,d-.1,.1,ink);B(0,-d/2-.01,h,L+.03,d+.05,.045,top,.01)
    n=doors or max(1,int(L/.5));w=L/n
    for i in range(n):
        u=(i+.5)*w-L/2;B(u,-d-.01,h*.45,w-.03,.02,h*.62,c);B(u,-d-.024,h*.45,w-.13,.012,h*.5,c);B(u,-d-.01,h*.86,w-.03,.02,h*.14,c);B(u,-d-.035,h*.86,.12,.02,.018,pull or chrome);B(u+w*.33,-d-.035,h*.6,.018,.02,.11,pull or chrome)
def upperRun(L,c,z=1.5,h=.75,d=.32,doors=None,glazed=False,pull=None):
    B(0,-d/2,z+h/2,L,d,h,c);n=doors or max(1,int(L/.45));w=L/n
    for i in range(n):
        u=(i+.5)*w-L/2;B(u,-d-.01,z+h/2,w-.025,.02,h-.03,c);B(u,-d-.022,z+h/2,w-.13,.012,h-.16,glass if glazed else c);B(u+w*.34*(1 if i%2 else -1),-d-.035,z+.14,.018,.02,.1,pull or chrome)
    B(0,-d/2-.02,z+h+.03,L+.06,d+.08,.06,c)
def dishes(L,z,d=.17,cols=(cream,'c2694a','8cc6b1','e8c060')):
    u=-L/2+.1
    while u<L/2-.1:
        k=rnd.random();c=gloss(pick(cols))
        if k<.4:C(u,-d,z+.05,.042,.09,c,12,.048)
        elif k<.7:many(4,lambda j:C(u,-d,z+.012+j*.014,.075,.01,c,16))
        else:C(u,-d,z+.09,.055,.18,c,12,.05);C(u,-d,z+.19,.03,.03,oak,10)
        u+=U(.15,.23)
def range_(x,y,a=0,c='f1ead8',w=.78):
    with local(x,y,0,a):
        k=gloss(c);B(0,0,.45,w,.64,.86,k,.02);B(0,0,.9,w,.66,.03,ink);B(0,.29,1.05,w,.06,.3,k,.01);B(0,-.335,.42,w-.12,.02,.42,ink);B(0,-.35,.42,w-.26,.012,.26,'5a3a22');tube((-w*.38,-.37,.7),(w*.38,-.37,.7),.014,chrome)
        for i in range(5):C((i-2)*w*.17,-.345,.8,.024,.03,chrome,12,front=True)
        for i in (-1,1):
            for j in (-1,1):hoop(i*w*.23,j*.15,.925,.085,.01,gun,n=16);hoop(i*w*.23,j*.15,.925,.045,.01,gun,n=12)
        C(-w*.23,-.15,1.0,.1,.13,gloss('b5472f'),18);C(-w*.23,-.15,1.075,.103,.02,gloss('b5472f'),18);ball(-w*.23,-.15,1.1,.018,ink,n=1);C(w*.23,.15,.985,.11,.09,copper,18);tube((w*.23,.05,1),(w*.23,-.22,1.02),.012,ink)
def fridge(x,y,a=0,c='a9cdb9',h=1.65,w=.72):
    with local(x,y,0,a):
        k=gloss(c);B(0,0,h*.36+.04,w,.66,h*.68,k,.05);B(0,0,h*.86,w,.66,h*.27,k,.05);B(w*.32,-.36,h*.55,.03,.05,.28,chrome,.01);B(w*.32,-.36,h*.83,.03,.05,.16,chrome,.01);B(-w*.2,-.335,h*.9,.18,.012,.05,chrome)
        many(6,lambda i:B(U(-.22,.16),-.337,U(.7,1.15),U(.08,.13),.008,U(.08,.15),pick([bone,'e8c060','c2694a','8cc6b1']),0,(0,U(-.15,.15),0)))
def bedBig(x,y,a,frame,sheet,cover,pillow,w=1.75,L=2.05,head=1.25,tuft=False):
    """Head at +y."""
    with local(x,y,0,a):
        B(0,0,.22,w+.08,L+.04,.24,frame,.02);B(0,-.02,.45,w,L-.04,.24,sheet,.06);B(0,-.32,.53,w+.06,L*.68,.16,cover,.05);B(0,.38,.6,w+.07,.32,.07,sheet,.03)
        B(0,L/2+.04,head/2,w+.24,.1,head,frame,.03)
        if tuft:
            for i in range(7):
                for j in range(3):B((i-3)*w/7.2,L/2-.03,.72+j*.19,w/7.5,.06,.18,tuft,.03);ball((i-3.5)*w/7.2,L/2-.05,.81+j*.19,.012,gold,n=1)
        for i in (-1,1):B(i*w*.24,.73,.66,w*.43,.4,.17,pillow,.07,(.35,0,0));B(i*w*.2,.56,.7,w*.3,.24,.15,cover,.06,(.5,0,0))
        for i in (-1,1):C(i*w*.46,-L/2+.08,.06,.04,.12,walnut,10)
def nightstand(x,y,a,c,shade='f1e6cb',base=None):
    with local(x,y,0,a):
        B(0,0,.3,.5,.42,.54,c,.015)
        for z in (.2,.42):B(0,-.215,z,.42,.02,.18,c);B(0,-.235,z,.1,.02,.02,gold)
        tableLamp(0,.04,.58,shade,base)
def tableLamp(x,y,z,shade='f1e6cb',base=None,s_=1):
    with local(x,y,z,0,s_):C(0,0,.015,.075,.03,base or gold,16);ball(0,0,.13,.085,base or gloss('2f7f78'),1,1.2);tube((0,0,.2),(0,0,.32),.01,gold);C(0,0,.4,.16,.2,glowing(shade),20,.1);hoop(0,0,.3,.16,.005,gold,n=20)
def dresser(x,y,a,c,w=1.3,h=.86,rows=3,mirror=None,pull=None):
    with local(x,y,0,a):
        B(0,0,h/2+.04,w,.46,h-.08,c,.015);B(0,-.01,h,w+.06,.52,.04,c,.012)
        for j in range(rows):
            for q in (-1,1):z=.12+(j+.5)*(h-.18)/rows;B(q*w/4,-.24,z,w/2-.05,.02,(h-.18)/rows-.03,c);C(q*w/4,-.26,z,.018,.03,pull or gold,10,front=True)
        if mirror=='round':C(0,.2,h+.55,.44,.05,gold,36,front=True);C(0,.17,h+.55,.4,.02,metal('b9ced2',.08),36,front=True)
        elif mirror:B(0,.2,h+.5,w*.7,.05,.85,c,.015);B(0,.17,h+.5,w*.7-.1,.012,.75,metal('b9ced2',.08))
def wardrobe(x,y,a,c,w=1.1,h=2.1):
    with local(x,y,0,a):
        B(0,0,h/2,w,.55,h,c,.015);B(0,0,h+.04,w+.12,.64,.08,c,.02);B(0,0,.05,w+.06,.6,.1,c)
        for q in (-1,1):B(q*w/4,-.285,h/2+.03,w/2-.03,.02,h-.2,c);B(q*w/4,-.3,h*.68,w/2-.16,.015,h*.46,c);B(q*w/4,-.3,h*.25,w/2-.16,.015,h*.26,c);ball(q*.04,-.32,h*.5,.018,gold,n=1)
def hearth(u,c,w=1.6,h=1.15,tall=0,tile=None):
    B(u,-.16,h/2,w,.32,h,c,.012);B(u,-.33,.36,w*.5,.03,.72,ink);B(u,-.22,h+.03,w+.24,.5,.07,c,.015);B(u,-.34,.03,w*1.05,.66,.06,tile or slate)
    for q in (-1,1):B(u+q*w*.39,-.34,h*.45,w*.14,.05,h*.8,c,.01)
    for i in range(3):tube((u-.2+i*.03,-.34-.04*i,.1+i*.06),(u+.2-i*.04,-.38+.02*i,.1+i*.05),.04,walnut,8)
    for i in range(6):C(u+(i-2.5)*.06,-.36,.24+.04*(i%3),.035,.2+.08*(i%2),glowing(['ff8a2e','ffb94a','ff6a1f'][i%3]),7,.004)
    if tall:B(u,-.1,h+tall/2,w*.72,.2,tall,c)
def ceilingFan(x,y,z,top,c='8a5a36',m=None):
    m=m or gold;tube((x,y,z),(x,y,top),.016,m);C(x,y,z,.12,.13,m,20,.09);ball(x,y,z-.12,.1,warm)
    for i in range(5):
        with local(x,y,z,i*tau/5+.3):B(.18,0,0,.18,.03,.015,m);B(.5,0,.005,.52,.13,.015,c,0,(.18,0,0))
def stairs_(x,y,a,n,w,rise,run,c,nose,rail=None):
    """Climbs toward +y."""
    with local(x,y,0,a):
        for i in range(n):z=(i+1)*rise;B(0,(i+.5)*run,z/2-.02,w,run,z-.04,c);B(0,(i+.5)*run-.015,z-.02,w+.02,run+.03,.04,nose)
        if rail:
            for q in (-1,1):
                for i in range(n):tube((q*(w/2-.05),(i+.5)*run,(i+1)*rise),(q*(w/2-.05),(i+.5)*run,(i+1)*rise+.82),.014,rail,6)
                beam((q*(w/2-.05),0,rise+.8),(q*(w/2-.05),n*run,(n+1)*rise+.8),.06,nose,.05)
# ---- pictures and views
def headshots(u0,u1,z0,z1,nx,ny,frame=None,tones=('e9dcc0','cdbfa2','d9cfb8','b9ae97'),y=0):
    """A wall of signed portraits. Every sitter differs."""
    for i in range(nx):
        for j in range(ny):
            w=(u1-u0)/nx;h=(z1-z0)/ny;u=u0+(i+.5)*w;z=z0+(j+.5)*h;w*=.86;h*=.86;bg_=pick(tones);sk=pick(['8a5a3c','c08a62','e0b48c','6b4329','d49a72']);hr=pick([ink,'5a3420','8a5a2c','c9a05a','7a3a22','b9b2a6']);cl=pick([ink,'7a2f2a','2f4f6a','e9e2d0','3f5a48','b98a3c'])
            B(u,y-.015,z,w,.03,h,frame or pick([ink,'5a3822',gold]));B(u,y-.032,z,w*.86,.008,h*.88,bg_)
            k=min(w,h)*.5;B(u,y-.04,z-h*.31,k*1.15,.01,h*.24,cl,0);C(u,y-.043,z-h*.13,k*.17,.01,sk,8,front=True);C(u,y-.046,z+h*.06,k*.34,.012,sk,14,front=True)
            q=rnd.randint(0,3)
            if q==0:B(u,y-.054,z+h*.2,k*1.25,.012,k*.1,hr);B(u,y-.054,z+h*.27,k*.66,.012,k*.34,hr)
            elif q==1:C(u,y-.038,z+h*.09,k*.5,.008,hr,14,front=True)
            else:C(u,y-.0485,z+h*.17,k*.34,.012,hr,12,front=True)
            if rnd.random()<.6:line([(u+w*(-.05+t*.07),y-.05,z-h*.33+.02*sin(t*2.4)*k*3) for t in range(6)],.003,ink if bg_!=ink else cream,4)
def skyline(u,z,w,h,sky='night',y=0,seed=5,bat=True):
    """Downtown across the river, layered inside a window opening."""
    r=random.Random(seed);s1,s2=SKY[sky]
    B(u,y-.01,z,w,.02,h,glowing(s1))
    for k in range(3):B(u,y-.022,z-h*.5+h*(.1+.1*k),w,.004,h*.2,glowing(s1))
    for layer,(c,t) in enumerate(((s2,.62),('0a0f22' if sky=='night' else '4a3550',.44))):
        x=-w/2
        while x<w/2-.02:
            b_=min(w/2-x,r.uniform(.05,.12)*w);k=h*t*r.uniform(.35,1);yy=y-.03-.015*layer
            B(u+x+b_/2,yy,z-h/2+k/2,b_-.004,.012,k,c)
            nx=max(1,int(b_/.07));nz=max(1,int(k/.09))
            for i in range(nx):
                for j in range(nz):
                    if r.random()<.36:B(u+x+(i+.5)*b_/nx,yy-.008,z-h/2+(j+.5)*k/nz,.022,.004,.034,glowing(r.choice(['ffd08a','ffe6b8','9fd0ff','ffb060'])))
            x+=b_
    if bat:   # the twin-spired tower
        x=u+w*.16;yy=y-.062;k=h*.66;B(x,yy,z-h/2+k/2,w*.1,.012,k,'1c2742')
        for q in (-1,1):poly([(x+q*w*.045-w*.01,z-h/2+k),(x+q*w*.045+w*.01,z-h/2+k),(x+q*w*.045,z-h/2+k+h*.2)],yy,.012,'1c2742')
        for i in range(4):
            for j in range(9):B(x+(i-1.5)*w*.022,yy-.008,z-h/2+(j+.6)*k/9.4,w*.009,.004,k*.04,glowing('ffd08a' if (i+j)%3 else '9fd0ff'))
def bigWindow(u,z,w,h,frame,sky='night',nx=3,ny=2,seed=5,y=0):
    B(u,y-.02,z,w+.24,.12,h+.24,frame);skyline(u,z,w,h,sky,y-.08,seed)
    for i in range(1,nx):B(u+i*w/nx-w/2,y-.17,z,.05,.06,h,frame)
    for i in range(1,ny):B(u,y-.17,z+i*h/ny-h/2,w,.06,.05,frame)
    for q in (-1,1):B(u+q*(w/2+.04),y-.12,z,.1,.16,h+.2,frame);B(u,y-.12,z+q*(h/2+.04),w+.2,.16,.1,frame)
def canvas_(u,z,w,h,cols,seed=1,frame=gold,y=0):
    """Loose landscape painting."""
    r=random.Random(seed);B(u,y-.02,z,w+.12,.05,h+.12,frame,.01);B(u,y-.05,z,w,.012,h,cols[0])
    for k in range(1,len(cols)):
        n=9;zz=[z+h*(.32-.2*k+r.uniform(-.06,.06)) for _ in range(n+1)]
        for i in range(n):poly([(u-w/2+i*w/n,z-h/2),(u-w/2+(i+1)*w/n,z-h/2),(u-w/2+(i+1)*w/n,zz[i+1]),(u-w/2+i*w/n,zz[i])],y-.055-.006*k,.006,cols[k])
    C(u+w*.22,y-.058,z+h*.28,min(w,h)*.08,.006,cream,18,front=True)
def bulbMirror(u,z,w,h,frame=None,y=0):
    frame=frame or gold;B(u,y-.03,z,w+.2,.06,h+.2,frame,.015);B(u,y-.065,z,w,.012,h,metal('c4d6da',.07))
    for i in range(int(w/.17)+1):
        for q in (-1,1):ball(u-w/2+i*w/int(w/.17),y-.09,z+q*(h/2+.05),.032,warm,n=1)
    for j in range(1,int(h/.17)):
        for q in (-1,1):ball(u+q*(w/2+.05),y-.09,z-h/2+j*h/int(h/.17),.032,warm,n=1)
# ---- clothes
def suit(x,y,a,c,trim_,pants=None,hat_=None,motif_='star'):
    """Rhinestone stage suit on a stand."""
    with local(x,y,0,a):
        C(0,0,.02,.2,.04,gun,18);tube((0,0,0),(0,0,.95),.018,gun)
        k=c;p=pants or c
        for q in (-1,1):C(q*.09,0,.5,.075,.84,p,12,.085);many(8,lambda i:ball(q*.17,-.02,.14+i*.1,.011,trim_,n=1))
        C(0,0,1.13,.17,.46,k,16,.2);C(0,0,1.38,.2,.08,k,16,.1);C(0,0,1.44,.055,.07,k,10);B(0,0,.93,.33,.22,.05,gold)
        for q in (-1,1):
            tube((q*.2,0,1.36),(q*.3,-.03,.86),.055,k,12,.045);many(5,lambda i:ball(q*(.23+i*.018),-.06,1.28-i*.1,.011,trim_,n=1))
            poly([(q*.02,1.0),(q*.05+.0,1.0),(q*.13,1.4),(q*.05,1.4)] if q>0 else [(-.05,1.0),(-.02,1.0),(-.05,1.4),(-.13,1.4)],-.2,.014,trim_)
            if motif_=='star':
                for t in (0,1,2):B(q*.11,-.205,1.2,.075,.012,.014,trim_,0,(0,t*pi/3,0))
            elif motif_=='rose':flowerPin(q*.11,-.205,1.2,trim_)
            else:beam((q*.07,-.2,1.12),(q*.15,-.2,1.29),.02,trim_)
        if hat_:hat(0,-.0,1.56,hat_)
        else:C(0,0,1.49,.045,.03,gold,12)
def flowerPin(x,y,z,c,r=.03):
    for dx,dz in ringverts(5):C(x+dx*r,y,z+dz*r,r*.7,.012,c,8,front=True)
    C(x,y-.006,z,r*.6,.012,gold,8,front=True)
def hat(x,y,z,c='c9a46c',s_=1,band_='5a2c1a'):
    with local(x,y,z,0,s_):
        n=24;v=[];
        for r0,k in ((.09,1),(.2,1)):v+=[(cos(i*tau/n)*r0*.86,sin(i*tau/n)*r0*1.12,(.0+.055*abs(cos(i*tau/n))**2 if r0>.1 else .0)) for i in range(n)]
        v+=[(p[0],p[1],p[2]+.012) for p in v]
        emit(v,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[(i+2*n,i+3*n,(i+1)%n+3*n,(i+1)%n+2*n) for i in range(n)]+[(i+n,(i+1)%n+n,(i+1)%n+3*n,i+3*n) for i in range(n)],c)
        C(0,0,.065,.092,.13,c,20,.078);B(0,0,.132,.05,.15,.02,c,.008);C(0,0,.025,.095,.028,band_,20)
def bootPair(x,y,z,c,a=0,c2=cream):
    with local(x,y,z,a):
        for q in (-1,1):
            C(q*.07,.05,.19,.045,.28,gloss(c),12,.062);B(q*.07,-.02,.045,.075,.24,.06,gloss(c),.025);B(q*.07,.05,.015,.07,.07,.03,walnut);B(q*.07,-.012,.22,.05,.01,.1,c2,0,(0,0,0));hoop(q*.07,.05,.33,.06,.006,c2,n=14)
def clothesRail(L,cols,z=1.65,y=-.3,long_=.95):
    """Hung garments along a wall."""
    tube((-L/2,y,z),(L/2,y,z),.016,chrome)
    for q in (-1,1):tube((q*L/2,y,0),(q*L/2,y,z),.016,chrome);B(q*L/2,y,.02,.05,.5,.04,ink)
    n=int(L/.115)
    for i in range(n):
        u=(i+.5)*L/n-L/2;c=pick(cols);h=long_*U(.6,1);line([(u,y,z),(u,y,z-.07)],.004,chrome,4)
        B(u,y,z-.1-h/2,.062,.4,h,c,.02)
        if i%3==0:many(5,lambda j:ball(u-.034,y-.12+.06*j,z-.3-.07*(j%2),.01,pick([gold,chrome]),n=1))
# ---- studio
def tapeMachine(x,y,a=0,c='b9bdb8',body='3b3f44'):
    """Two-inch multitrack on casters."""
    with local(x,y,0,a):
        B(0,.02,.5,.78,.6,.84,body,.02);B(0,-.06,.99,.8,.62,.1,c,.02,(.25,0,0));B(0,.26,1.28,.8,.1,.42,c,.015)
        with local(0,-.05,1.06):
            for q in (-1,1):C(q*.2,.02,.02,.165,.035,'5a3422',28);C(q*.2,.02,.042,.06,.02,chrome,18);[C(q*.2+dx*.11,.02+dy*.11,.041,.03,.008,chrome,8) for dx,dy in ringverts(3)]
            B(0,-.2,.0,.3,.1,.06,ink,.01)
        for i in range(8):
            for j in range(3):B((i-3.5)*.092,.2,1.17+j*.115,.08,.02,.1,ink);B((i-3.5)*.092,.187,1.18+j*.115,.06,.01,.05,warm)
        for i in range(6):C((i-2.5)*.1,-.3,.86,.02,.03,[coral,lemon,cream,cream,ice,cream][i],10,front=True)
        for i in (-1,1):many(2,lambda j:ball(i*.33,-.2+j*.4,.045,.045,ink,n=1))
def desk_console(x,y,a,w,body,top,wood,knobs,n=None,meters=True,legs=True):
    """Recording console. The engineer sits at -y."""
    with local(x,y,0,a):
        n=n or int(w/.105)
        if legs:
            for q in (-1,1):B(q*w*.36,.1,.34,.16,.62,.66,wood,.02);B(q*w*.36,.05,.03,.22,.86,.06,wood)
        B(0,0,.74,w,.92,.16,body,.02);B(0,-.12,.83,w,.68,.05,top,0,(.1,0,0));B(0,.36,.98,w,.2,.32,body,.015,(-.12,0,0))
        for q in (-1,1):B(q*(w/2+.04),0,.86,.07,1.0,.5,wood,.03)
        B(0,-.5,.79,w,.09,.05,wood,.02)
        for i in range(n):
            u=(i+.5)*w/n-w/2;B(u,-.3,.845,.01,.2,.006,ink);B(u,U(-.37,-.24),.857,.042,.04,.026,[cream,cream,knobs[0],cream][i%4])
            for j in range(5):C(u,-.15+j*.062,.853+j*.0065,.014,.026,knobs[(j+i//8)%len(knobs)],8)
            B(u+.032,-.15,.852,.012,.012,.012,[coral,ice,lemon][(i*7)%3])
        if meters:
            m=max(4,n//2)
            for i in range(m):u=(i+.5)*w/m-w/2;B(u,.25,1.02,w/m-.03,.02,.16,ink);B(u,.237,1.025,w/m-.06,.008,.11,warm);beam((u,.23,.98),(u+U(-.04,.04),.23,1.06),.005,ink)
def nearfields(x,y,a,z=1.15,c=ink):
    for q in (-1,1):
        with local(x,y,0,a):B(q*.62,.32,z+.2,.24,.26,.38,c,.012);C(q*.62,.185,z+.14,.085,.02,cream,20,front=True);C(q*.62,.18,z+.31,.035,.02,gun,14,front=True)
def musicStand(x,y,a=0,z=1.15):
    with local(x,y,0,a):
        for dx,dy in ringverts(3):beam((0,0,.12),(dx*.25,dy*.25,.01),.018,gun)
        tube((0,0,0),(0,0,z),.012,gun);B(0,0,z+.1,.48,.02,.32,gun,0,(-.35,0,0));B(-.1,-.02,z+.11,.2,.006,.26,bone,0,(-.35,0,0));B(.11,-.02,z+.1,.2,.006,.26,bone,0,(-.35,0,0))
def boom(x,y,tx,ty,tz,c=None):
    for dx,dy in ringverts(3):beam((x,y,.1),(x+dx*.3,y+dy*.3,.015),.02,gun)
    p=(x+(x-tx)*.25,y+(y-ty)*.25,tz+.05);tube((x,y,0),(x,y,tz+.12),.014,chrome);tube(p,(tx,ty,tz+.18),.011,chrome);C(p[0],p[1],p[2],.045,.08,gun,10)
    C(tx,ty,tz+.06,.042,.2,c or chrome,16);ball(tx,ty,tz-.05,.046,gun,1,1.1);hoop(tx,ty,tz+.06,.09,.006,gun,n=16)
def hammond(x,y,a=0,c='6b3f22'):
    with local(x,y,0,a):
        for q in (-1,1):B(q*.56,.08,.42,.05,.44,.84,c,.01);many(2,lambda j:B(q*.56,-.18+j*.36,.36,.06,.06,.72,c))
        B(0,.05,.82,1.2,.6,.18,c,.015);B(0,-.18,.93,1.0,.26,.03,bone);B(0,.0,1.0,1.0,.22,.03,bone);B(0,.24,1.05,1.16,.24,.2,c,.015)
        for z,y_ in ((.955,-.14),(1.025,.03)):many(25,lambda i:B((i-12)*.039,y_,z,.02,.13,.02,ink) if i%7 not in (2,6) else None)
        many(18,lambda i:B((i-8.5)*.05,.13,1.07,.032,.05,.02,[walnut,cream,ink][i%3]));many(12,lambda i:B((i-5.5)*.09,-.1,.14,.05,.5,.025,walnut));B(0,-.55,.5,.9,.26,.05,c,.01);many(2,lambda i:B((i-.5)*.8,-.55,.24,.05,.24,.48,c))
def leslie(x,y,a=0,c='6b3f22'):
    with local(x,y,0,a):
        B(0,0,.55,.74,.52,1.1,c,.015)
        for z in (.22,.62,.96):many(6,lambda i:B(0,-.27,z-.1+i*.035,.6,.02,.018,'3a2114'))
        flower(0,-.0,1.12,.1,'c8372d') if 'flower' in globals() else None
def uprightBass(x,y,a=0,c='8a3f1c',lean=.0):
    with local(x,y,0,a):
        k=gloss(c)
        for z,r in ((.42,.33),(.72,.24),(.98,.26)):C(0,0,z,r,.18,k,28,front=True)
        B(0,0,.7,.4,.17,.5,k,.04);tube((0,0,0),(0,0,.12),.012,chrome);B(0,-.1,1.25,.06,.03,.9,ink);B(0,-.05,1.5,.07,.06,.55,walnut);B(0,-.13,.66,.14,.03,.14,'d9b276');B(0,-.12,.35,.08,.02,.24,ink)
        hoop(0,-.0,1.86,.05,.02,k,True,12);many(4,lambda i:(tube(((i-1.5)*.016,-.15,.3),((i-1.5)*.012,-.13,1.75),.003,chrome,4),C((-1 if i%2 else 1)*.07,-.02,1.72+(i//2)*.08,.02,.05,gold,8,front=True)))
        for q in (-1,1):line([(q*.13,-.095,.56),(q*.16,-.095,.66),(q*.12,-.095,.76),(q*.15,-.095,.84)],.008,ink)
def pedalSteel(x,y,a=0,c='8d2f2a'):
    with local(x,y,0,a):
        B(0,0,.72,1.0,.36,.09,gloss(c),.015);many(10,lambda i:tube((-.44,-.07+i*.009,.79),(.4,-.07+i*.009,.79),.0018,chrome,4));B(-.05,-.03,.775,.8,.12,.012,ink);many(12,lambda i:B(-.4+i*.055,-.03,.783,.004,.11,.004,chrome))
        for i in (-1,1):many(2,lambda j:tube((i*.45,-.13+j*.26,0),(i*.45,-.13+j*.26,.68),.014,chrome))
        tube((-.42,-.1,.16),(.42,-.1,.16),.02,chrome);many(4,lambda i:B(-.24+i*.12,-.17,.15,.05,.16,.015,chrome));C(.44,.0,.8,.06,.06,chrome,12)
def isoPhones(u,z,c=ink,y=-.07):
    hoop(u,y,z,.09,.012,c,True,16);many(2,lambda i:B(u+(i-.5)*.2,y,z-.05,.035,.07,.1,c,.012));C(u,y+.02,z+.11,.012,.08,gold,8,front=True)
def studioClock(u,z):B(u,-.04,z,.5,.08,.2,ink,.015);text(u,-.085,z,'10:42',.15,glowing('ff4a34'),'courbd')
def tapes(j,z,w,h,cols=('e6d9bd','c2492e','2f6470','e8c060','f1ead8','35513d')):
    n=int(w/.045)
    for i in range(n):
        c=pick(cols);k=min(h-.02,.3)*U(.92,1);B((i+.5)*w/n-w/2,-.16,z+k/2,w/n-.004,.27,k,c)
        if i%2:B((i+.5)*w/n-w/2,-.297,z+k*.62,w/n*.7,.004,k*.35,bone)
def boxes(j,z,w,h,cols=('c9a66b','b98a55','e6d9bd')):
    n=max(1,int(w/.36))
    for i in range(n):k=min(h-.02,.27);B((i+.5)*w/n-w/2,-.17,z+k/2,w/n-.03,.28,k,pick(cols),.006);B((i+.5)*w/n-w/2,-.314,z+k*.55,.13,.006,.08,bone);C((i+.5)*w/n-w/2,-.315,z+k*.28,.02,.006,ink,8,front=True)
# ---- shop and bar
def fridgeCase(u,w,h=2,cols=('8a4a22','2f6b45','c9a03c','b5472f')):
    B(u,-.32,h/2,w,.64,h,ink,.015);B(u,-.645,h/2,w-.14,.01,h-.35,glowing('eaf6ff'));n=int(w/.1)
    for j in range(5):
        z=.24+j*(h-.4)/5;B(u,-.655,z-.02,w-.14,.03,.015,chrome)
        for i in range(n-1):C(u+(i+1)*w/n-w/2,-.66,z+.11,.03,.2,gloss(pick(cols)),8);C(u+(i+1)*w/n-w/2,-.66,z+.235,.012,.06,gold,6)
    B(u+w/2-.12,-.68,h*.55,.03,.04,.6,chrome)
def jukebox(x,y,a=0):
    with local(x,y,0,a):
        B(0,0,.55,.9,.6,1.1,'7a2f1c',.03);C(0,0,1.1,.45,.6,'7a2f1c',32,front=True)
        for r,c in ((.43,'ff7a3a'),(.37,'ffd04a'),(.31,'4ad0c8')):
            pts=[(cos(i*pi/18)*r,-.31,1.1+sin(i*pi/18)*r) for i in range(19)];line([(r,-.31,.3)]+pts+[(-r,-.31,.3)],.024,neon(c),8)
        B(0,-.305,.95,.5,.02,.3,warm);many(3,lambda i:B((i-1)*.16,-.32,.95,.13,.01,.24,[bone,'e8a0a8',bone][i]));B(0,-.33,.66,.56,.08,.1,chrome,.02);many(12,lambda i:B((i-5.5)*.042,-.375,.68,.03,.02,.03,cream));B(0,-.305,.33,.5,.02,.42,gold);many(7,lambda i:B((i-3)*.07,-.32,.33,.02,.02,.4,'7a2f1c'))
        C(0,-.31,1.25,.13,.02,shiny,20,front=True);C(0,-.325,1.25,.04,.01,red,12,front=True)
def poolTable(x,y,a=0,felt='1f6b4a',wood='5a2c17',L=2.3,W=1.25):
    with local(x,y,0,a):
        B(0,0,.62,W+.18,L+.18,.26,wood,.03);B(0,0,.76,W+.24,L+.24,.09,wood,.03);B(0,0,.805,W,L,.012,felt)
        for i in (-1,1):B(i*(W/2+.02),0,.81,.08,L,.05,felt,.01);B(0,i*(L/2+.02),.81,W,.08,.05,felt,.01)
        for i in (-1,1):many(3,lambda j:(C(i*W/2,(j-1)*L/2,.835,.065,.02,ink,16),hoop(i*W/2,(j-1)*L/2,.84,.075,.012,gold,n=16)))
        for i in (-1,1):many(2,lambda j:(C(i*(W/2-.12),(j-.5)*(L-.3),.28,.075,.54,wood,12,.1),ball(i*(W/2-.12),(j-.5)*(L-.3),.1,.1,wood)))
        cols=['e8b52e','23546b','b5472f','6e3a72','d9742e','2f7f48','7a2a26',ink]
        k=0
        for r_ in range(5):
            for i in range(r_+1):ball((i-r_/2)*.062,L*.24+r_*.054,.842,.029,gloss(cols[k%8]),n=2);k+=1
        ball(.1,-L*.28,.842,.029,gloss(bone),n=2);tube((-.35,-L*.5,.88),(.03,-L*.32,.85),.011,'c98a4e',8)
def pinball(x,y,a=0,c='23546b',c2='e8b04a',name='SLIDE'):
    with local(x,y,0,a):
        for i in (-1,1):many(2,lambda j:tube((i*.24,-.55+j*1.0,0),(i*.24,-.55+j*1.0,.75),.022,chrome))
        B(0,-.05,.86,.58,1.2,.24,c,.02,(.09,0,0));B(0,-.05,.99,.5,1.1,.012,glowing('2f6a8a'),0,(.09,0,0));many(9,lambda i:C(U(-.18,.18),U(-.4,.45),1.0,.03,.05,pick([coral,lemon,ice,pink]),10))
        B(0,.55,1.45,.64,.2,.75,c,.02);B(0,.44,1.47,.56,.012,.62,glowing(c2));text(0,.425,1.6,name,.15,ink);many(4,lambda i:B((i-1.5)*.12,.43,1.32,.1,.01,.09,ink))
def register(x,y,z,a=0):
    with local(x,y,z,a):B(0,.04,.13,.42,.36,.24,metal('9a7a42'),.04);B(0,.12,.36,.4,.12,.22,metal('9a7a42'),.03);B(0,.055,.38,.32,.012,.12,ink);text(0,.045,.38,'3.75',.09,cream,'georgiab');many(12,lambda i:C(-.13+(i%4)*.085,-.13-.0*(i//4),.12+(i//4)*.05,.018,.03,bone,8,front=True));B(0,-.15,.04,.38,.05,.07,oak)
def menu(u,z,w,h,title,rows,bg_='1f2b27',c=cream,frame='8a5a36'):
    B(u,-.02,z,w+.1,.04,h+.1,frame);B(u,-.045,z,w,.012,h,bg_);text(u,-.055,z+h*.36,title,h*.13,c,'georgiaz')
    for i,(a,p) in enumerate(rows):zz=z+h*.2-i*h*.62/max(1,len(rows)-1 or 1);text(u-w*.16,-.055,zz,a,h*.075,c,'georgiai');text(u+w*.36,-.055,zz,p,h*.075,'e8c060','georgiab')
def tasselRug(x,y,w,d,*c):persian(x,y,w,d,*c)
def drapes(u0,u1,z0,z1,c,c2=None,y=-.08,rail=True):
    n=int((u1-u0)/.11)
    for i in range(n):C(u0+(i+.5)*(u1-u0)/n,y-.03*(i%2),(z0+z1)/2,.062,z1-z0,c if i%2 else (c2 or c),8,.05)
    if rail:tube((u0-.1,y,z1+.03),(u1+.1,y,z1+.03),.025,gold);[ball(k,y,z1+.03,.05,gold,n=1) for k in (u0-.12,u1+.12)]
def stringLights(a,b,n=12,sag=.3,cols=(warm,)):
    a=Vector(a);b=Vector(b);p=[a.lerp(b,i/(n*2))-Vector((0,0,sag*4*(i/(n*2))*(1-i/(n*2)))) for i in range(n*2+1)];line([tuple(q) for q in p],.006,ink,4)
    for i in range(1,n*2,2):ball(p[i].x,p[i].y,p[i].z-.05,.035,cols[i//2%len(cols)],1,1.3,1)
def trophy(x,y,z,c=None,s_=1):
    c=c or gold
    with local(x,y,z,0,s_):B(0,0,.04,.16,.16,.08,walnut,.01);C(0,0,.13,.018,.12,c,10);C(0,0,.22,.075,.09,c,16,.09);[tube((q*.08,0,.25),(q*.12,0,.2),.008,c,6) for q in (-1,1)]
def fern_(x,y,z,s_=.4):fern(x,y,z,s_)
def suitcaseStack(x,y,a,cols,n=3):
    with local(x,y,0,a):
        z=0
        for i in range(n):h=.19;w=.72-.08*i;B(U(-.03,.03),0,z+h/2,w,.46-.04*i,h-.01,cols[i%len(cols)],.03);[B(q*w*.32,-.0,z+h/2,.035,.47-.04*i,h,'c9a66b') for q in (-1,1)];B(0,-.24+.02*i,z+h*.6,.14,.03,.03,gold);z+=h
def books(x,y,z,n=5,a=0):
    with local(x,y,z,a):
        for i in range(n):B(U(-.02,.02),U(-.01,.01),.016+i*.032,.24,.17,.03,pick(['7a3b2c','c9a66b','24382f','2d4a7a','8d2f2a']),0,(0,0,U(-.3,.3)))
def neonSign(u,z,t,size,c=None,bg_=None,f='segoescb',y=0):
    if bg_:B(u,y-.03,z,len(t)*size*.56+.2,.06,size*1.7,bg_,.03)
    text(u,y-.09,z,t,size,c or pink,f)
def exitGlow(u,z):B(u,-.05,z,.5,.08,.2,ink);text(u,-.1,z,'EXIT',.15,coral)
