"""Four individual music rooms plus extra dressing for the Palace.

Stage height, stairs and room size come from venue_plan because the walk controller uses them.
Leave the centre aisle (x +-1) and the approach to both stairs clear."""
@contextmanager
def side(k,w,d):
    with local(*{'back':(0,d,0,0),'left':(-w,0,0,pi/2),'right':(w,0,0,-pi/2),'front':(0,-d,0,pi)}[k]):yield
def house(w,d,h,wallc,floorc,ceilc):
    begin('House '+R)
    B(0,0,-.13,2*w+.4,2*d+.4,.24,floorc);B(0,0,h+.12,2*w+.4,2*d+.4,.24,ceilc)
    for i in (-1,1):B(0,i*(d+.12),h/2,2*w+.5,.24,h,wallc);B(i*(w+.12),0,h/2,.24,2*d,h,wallc)
def deck(d,f,half,n,s,face,boards_,edge,nose=lit):
    z=n*.16
    B(0,(d+f)/2,z/2,2*half,d-f,z,face)
    for j in range(int((d-f)/.2)):B(0,f+.1+j*.2,z,2*half,.192,.02,pick(boards_))
    B(0,f-.012,z-.05,2*half,.05,.09,edge)
    for i in (-1,1):
        for j in range(n):
            v=f-(n-j-.5)*.36;B(i*s,v,(j+1)*.08,1.8,.36,(j+1)*.16,face);B(i*s,v-.17,(j+1)*.16,1.79,.03,.025,nose)
    return z
def backline(f,half,z,kit,box,keys=True):
    for i in (-1,1):
        amp(i*2.15,f+3.75,z,0,*box)
        for j in range(2):B(i*(.95+j*1.2),f+.42,z+.16,.75,.42,.3,ink,.03,rot=(.3,0,0))
    mic(0,f+.95,z,1.6);mic(-half*.42,f+1.15,z,1.55,False);mic(half*.62,f+1.15,z,1.55,False)
    B(0,f+3.2,z+.11,2.7,1.7,.22,ink);drum(0,f+3.1,z+.22,0,kit)
    acoustic(half*.62,f+2.5,z,-.25,'c98236')
    if keys:keyboard(-half*.6,f+2.7,z,.3,1.9)
def exitDoor(d,c,frame,sign_,w=1.5,h=2.7):
    with local(0,-d,0,pi):
        for s_ in (-1,1):
            B(s_*w/2,-.04,h/2,w-.03,.08,h,c);B(s_*w/2,-.09,h*.62,w-.45,.03,h*.5,glass);tube((s_*.12,-.16,.9),(s_*.12,-.16,1.5),.022,gold);B(s_*(w+.1),-.07,h/2,.2,.16,h,frame)
        B(0,-.07,h+.1,2*w+.4,.16,.2,frame);B(0,-.1,h+.42,1.3,.1,.36,ink);text(0,-.16,h+.42,sign_,.24,glowing('ffd08a'))
def barRun(L,front,top,panel,shelfc,name,neon_,seatc,mirror='46383a',n=7,metal_=None):
    """Long bar in wall space: back bar on the wall, guests on the room side."""
    m=metal_ or gold
    B(0,-.25,.5,L,.5,1,shelfc);B(0,-.25,1.02,L,.56,.05,top);B(0,-.03,1.95,L-.3,.06,1.75,metal(mirror,.12))
    for z in (1.4,1.85,2.3):B(0,-.17,z,L-.3,.28,.04,shelfc);bottles(0,-.17,z+.02,int((L-.6)/.14),.14)
    for i in range(5):B(-L/2+.15+i*(L-.3)/4,-.18,1.95,.12,.34,1.9,shelfc)
    B(0,-.2,2.92,L,.4,.12,shelfc);B(0,-1.75,.52,L,.55,1.04,front,.01);B(0,-1.8,1.08,L+.15,.8,.08,top,.015)
    k=int(L/.55)
    for i in range(k):B((i+.5)*L/k-L/2,-2.04,.54,L/k-.12,.05,.72,panel,.01)
    tube((-L/2,-2.2,.22),(L/2,-2.2,.22),.028,m)
    for i in range(n):barstool((i+.5)*L/n-L/2,-2.62,seatc,m,.74);C((i+.5)*L/n-L/2+.12,-1.95,1.18,.035,.13,glass,10)
    text(0,-.45,3.2,name,.42,neon_,'segoescb')
def lampTable(x,y,cloth,shade,chairs,r=.46,n=2,a0=0):
    C(x,y,.38,r*.72,.74,cloth,24,r*.98);C(x,y,.755,r,.025,cloth,28)
    C(x,y,.8,.06,.07,gold,14);C(x,y,.9,.014,.16,gold,8);C(x,y,1.03,.1,.13,glowing(shade),16,.055)
    C(x+.22,y+.08,.83,.03,.13,glass,10);C(x-.2,y-.14,.83,.03,.13,glass,10)
    for i in range(n):
        a=a0+i*tau/n
        with local(x+cos(a)*(r+.32),y+sin(a)*(r+.32),0,a-pi/2,.82):seat(0,0,chairs,0,True)
def banquette(x,y,a,c,c2,L=1.7):
    with local(x,y,0,a):
        B(0,-.32,.24,L,.62,.46,c2,.03);B(0,-.32,.5,L-.04,.62,.12,c,.05)
        n=int(L/.21)
        for i in range(n):B((i+.5)*L/n-L/2,-.06,.95,L/n-.012,.16,.92,c,.05)
        B(0,-.03,1.44,L+.04,.2,.06,gold)
def flower(x,y,z,r,c,front=True):
    for q in range(5):
        a=q*tau/5
        if front:ball(x+cos(a)*r*.55,y,z+sin(a)*r*.55,r*.52,c,.5,1,1)
        else:ball(x+cos(a)*r*.55,y+sin(a)*r*.55,z,r*.52,c,1,.6,1)
    ball(x,y-(r*.25 if front else 0),z,r*.42,'ffb6c4',.7,1,1)
def chandelier(x,y,z,top,tiers,m,drop=True):
    tube((x,y,z),(x,y,top),.018,m)
    for i,r in enumerate(tiers):
        zz=z-i*.26;n=int(r*22);hoop(x,y,zz,r,.02,m,n=32)
        for dx,dy in ringverts(n):
            C(x+dx*r,y+dy*r,zz-.1,.022,.17,glowing('ffe3b0'),6,.008)
        for dx,dy in ringverts(4):tube((x+dx*r,y+dy*r,zz),(x,y,z+.3),.007,m)
    ball(x,y,z-len(tiers)*.26-.05,.09,warm)
def rose():
    # Jewel-box cabaret: buttoned velvet, rose trellis, mirrored bar and a neon bloom.
    w,d,h,f,half,n,s_,sp=plan.plans[R];house(w,d,h,'5a1430','1c1114','2a0f1b')
    for i in range(int(2*w/.7)):
        for j in range(int(2*d/.7)):B(-w+(i+.5)*.7,-d+(j+.5)*.7,-.006,.69,.69,.02,gloss('3a1322' if (i+j)%2 else 'c98a94'))
    for k,L in (('left',2*d),('right',2*d),('front',2*w)):
        with side(k,w,d):
            m=int(L/.5)
            for i in range(m):
                x=(i+.5)*L/m-L/2;B(x,-.05,.55,L/m-.03,.1,1.02,'4a0f26',.02);B(x,-.07,.55,L/m-.2,.1,.72,'6e1836',.02)
            B(0,-.09,1.12,L,.18,.07,gold)
            for i in range(int(L/.42)):   # diamond upholstery
                for j in range(7):
                    x=(i+.5+(j%2)*.5)*.42-L/2;z=1.42+j*.36
                    if x<L/2-.1:B(x,-.03,z,.27,.07,.27,pick(['7d1b3d','862043']),.02,rot=(0,pi/4,0));ball(x+.21,-.05,z,.022,gold,n=1)
            B(0,-.09,3.98,L,.18,.1,gold)
            for i in range(int(L/3.3)):
                x=(i+.5)*L/int(L/3.3)-L/2;sconce(x,2.6);B(x,-.05,4.8,1.5,.08,1.15,gold);B(x,-.1,4.8,1.36,.03,1.01,'2a0f1b');flower(x,-.16,4.8,.34,'d8486a')
    # overhead trellis with climbing roses
    for i in range(9):B(-w+.6+i*1.6,-2.4,5.35,.06,14.6,.08,'d9a9a0')
    for j in range(10):B(0,-9+j*1.5,5.35,2*w,.06,.08,'d9a9a0')
    for _ in range(170):
        x=pick([-w+.6+i*1.6 for i in range(9)])+U(-.16,.16);y=U(-9.4,4.4)
        if rnd.random()<.5:flower(x,y,5.24+U(-.1,.06),U(.1,.19),pick(['d8486a','b82a50','f08aa0']),False)
        else:ball(x,y,5.27+U(-.08,.05),U(.1,.2),pick(['2f5a40','3f7050']),1.3,.4,1)
    for i in range(6):strings((-w+.4,-8.6+i*2.4,5.25),(w-.4,-8.6+i*2.4,5.25),17,sag=.4)
    z=deck(d,f,half,n,s_,'3a1322',['6b3a2c','764232','5f3226'],gold,pink)
    backline(f,half,z,'b82a50',('f0c9c0','8a3b52'))
    for j in range(46):C(-half+.1+j*.215,d-.5+.09*(j%2),z+2.35,.13,4.7,['8a1838','a4204a','781430'][j%3],8)
    for lift,(r,c) in enumerate(((4.55,gold),(4.32,'d8486a'),(4.15,pink))):   # rounded proscenium
        pts=[(r*cos(q*pi/40),f+.3-.03*lift,1.1+(3.9 if r>4.2 else 3.8)*sin(q*pi/40)) for q in range(41)]
        for a,b_ in zip(pts,pts[1:]):beam(a,b_,.2 if c!=pink else .05,c,.26)
    with local(0,d-.75,z+3.05):   # neon bloom
        for q,r in enumerate((1.05,.8,.55,.32)):
            for e in range(5):
                a=e*tau/5+q*.6;c=neon('ff4295') if q%2==0 else coral
                line([(cos(a+t*.16)*r*(1+.16*sin(t*pi/8)),-.04*q,sin(a+t*.16)*r*(1+.16*sin(t*pi/8))) for t in range(9)],.022,c)
        line([(.0,0,-1.1),(.12,0,-1.5),(-.05,0,-1.95)],.024,neon('5fe08a'));line([(.1,0,-1.45),(.55,0,-1.25),(.75,0,-1.5),(.1,0,-1.5)],.02,neon('5fe08a'))
        for q in (-1,1):text(q*2.35,-.02,.1,'The' if q<0 else 'Rose',.85,pink,'segoescb')
    with side('left',w,d):
        with local(-2.6,0):barRun(8.4,'4a0f26',gloss('241016'),'a4204a','2a0f1b','last petal',pink,'d8486a','8a5a68',8)
    for y in (-7.6,-5.2,-2.8,-.4,2):
        with side('right',w,d):banquette(-y,-.06,0,'a4204a','3a1322',2.1)
        lampTable(w-1.25,y,'f3dcd8','ff8a9a','8a1838',.42,1,pi)
    for x,y in ((2.55,-6.3),(2.55,-3.6),(2.55,-.9),(-2,-3.6),(-2,-.9)):lampTable(x,y,'f3dcd8','ff8a9a','a4204a',.44,2,pi/2)
    persian(0,-3.6,1.7,9.5,'8a1838','e8b8a8','3a1322')
    chandelier(0,-2.6,4.75,h,(.85,.6,.34),gold);chandelier(0,-7,4.75,h,(.6,.36),gold)
    exitDoor(d,'4a0f26',gold,'GOODNIGHT')
def blueHour():
    # Late-night jazz room: arcades of brick, blue city backdrop and a glowing clock at five past.
    w,d,h,f,half,n,s_,sp=plan.plans[R];house(w,d,h,'1a2748','10141d','0b1020')
    for i in range(int(2*w/.32)):
        y=-d
        while y<d:
            e=min(d,y+U(1.4,3));B(-w+(i+.5)*.32,(y+e)/2,-.004,.31,e-y-.01,.018,pick(['23211f','2b2725','1e1c1c','302b28']));y=e
    for r,c in ((2.4,gold),(2.25,'1c3a6e'),(1.55,gold),(1.45,'16264a')):C(0,-2.3,.008+(2.5-r)*.002,r,.01,c,48)
    for q in range(16):
        a=q*tau/16;L=2.2 if q%4==0 else 1.4
        emit([(cos(a)*L,-2.3+sin(a)*L,.018),(cos(a+.16)*.4,-2.3+sin(a+.16)*.4,.018),(cos(a-.16)*.4,-2.3+sin(a-.16)*.4,.018)],[(0,1,2)],gold if q%2==0 else ice)
    for k in ('left','right'):
        with side(k,w,d):
            for j in range(26):   # brick piers and spandrels
                x=-d-(j%2)*.24
                while x<d:
                    c=x+.24;q=((c+d)%3.66)-1.83;zz=.12+j*.25
                    inside=abs(q)<1.28 and (zz<3 or (q*q+(zz-3)**2)<1.28**2)
                    if not inside:B(c,-.07,zz,.46,.17,.235,pick(['28406f','223761','2f497c','1d3056']),.01)
                    x+=.48
            for i in range(6):
                u=-d+1.83+i*3.66
                for q in range(17):
                    a=q*pi/16;B(u+cos(a)*1.4,-.13,3+sin(a)*1.4,.24,.26,.25,'3c5a92',.015,rot=(0,pi/2-a,0))
                B(u,-.01,1.6,2.5,.02,3,'0e1a38');C(u,-.01,3,1.25,.02,'0e1a38',32,front=True);neonLine([(u+cos(q*pi/16)*1.2,3+sin(q*pi/16)*1.2) for q in range(17)],'3f8dff',.02,-.05)
                if k=='right':
                    with local(u,-.03,2.25):   # portraits of players
                        B(0,-.02,0,1.05,.05,1.45,gold);B(0,-.05,0,.95,.02,1.35,['2b5f9a','7a4a9a','2f8a94'][i%3]);C(0,-.07,.22,.2,.02,'0e1a38',20,front=True);B(0,-.07,-.28,.56,.02,.55,'0e1a38',0);B(0,-.075,.42,.46,.02,.05,'0e1a38');B(0,-.075,.49,.28,.02,.13,'0e1a38')
                        beam((-.1,-.09,-.35),(.32,-.09,.1),.06,gold,.02)
            B(0,-.18,6.35,2*d,.36,.22,'16264a');B(0,-.2,6.2,2*d,.3,.04,gold)
    for i in range(7):   # deco ceiling waves
        B(0,-9.4+i*2.3,h-.12,2*w,1.5,.12,'121a33');B(0,-9.4+i*2.3-.78,h-.16,2*w,.03,.05,glowing('3a78d8'))
    z=deck(d,f,half,n,s_,'16264a',['2b2320','352a26','231d1b'],gold,ice)
    # blue-hour skyline in stepped layers, with an illuminated clock
    for q in range(9):B(0,d-.12-.004*q,z+.3+q*.56,2*half,.03,.57,glowing(['f08a5a','c8607a','8a549a','5a4fa8','3b4fae','2c479f','22408c','1b3474','152a60'][q]))
    for lay,(c,lo,hi) in enumerate((('26346e',1.6,3.1),('17224e',1,2.3),('0c1330',.6,1.5))):
        x=-half
        while x<half:
            ww=U(.45,1);k=U(lo,hi);B(x+ww/2,d-.3-lay*.16,z+k/2,ww-.02,.05,k,c)
            for _ in range(int(5*k)):B(x+U(.1,ww-.1),d-.33-lay*.16,z+U(.15,k-.12),.05,.01,.08,warm)
            x+=ww
    with local(0,d-.95,z+3.45):
        C(0,0,0,1.2,.16,gold,48,front=True);C(0,-.09,0,1.08,.03,glowing('cfe2ff'),48,front=True)
        for q in range(12):a=q*pi/6;B(sin(a)*.92,-.12,cos(a)*.92,.05,.02,.2,ink,rot=(0,a,0))
        beam((0,-.14,0),(sin(2.66)*.55,-.14,cos(2.66)*.55),.07,ink,.02);beam((0,-.15,0),(sin(.52)*.85,-.15,cos(.52)*.85),.045,ink,.02);C(0,-.16,0,.08,.04,gold,16,front=True)
        for q in (-1,1):text(q*2.75,0,0,'BLUE' if q<0 else 'HOUR',1,ice,'impact');tube((q*.9,0,.8),(q*.9,0,h-z-3.45),.02,gun)
    for i in (-1,1):
        for j in range(9):C(i*(half-.1-j*.13),f+1.2+.08*(j%2),z+2.7,.09,5.4,['1c3a7e','23479a'][j%2],8)
    backline(f,half,z,'23479a',('2b3038','6f86a8'),False)
    with local(-3.25,f+1.9,z,.55):grand(0,0,0)
    for i in range(3):   # bandstand fronts
        with local(3.1+i*.95,f+3.75-.35*i,z,-.35):B(0,0,.45,.8,.06,.85,'1c3a7e',.02);B(0,-.04,.45,.68,.02,.73,gold);B(0,-.055,.45,.62,.02,.67,'16264a');text(0,-.07,.45,'BH',.32,ice,'georgiab')
    with side('left',w,d):
        with local(-3.1,-.1):barRun(8.4,'16264a',gloss('10141d'),'28508e','0e1a38','one more song',ice,'2f5fb8','3a527a',8)
    for y in (-8.7,-5.1,-1.4,2.2):
        with side('right',w,d):banquette(-y,-.25,0,'2f5fb8','0e1a38',2.2)
        lampTable(w-1.55,y,'e6ecf5','ffcf8a','23479a',.44,1,pi)
    for x,y in ((2.6,-7),(2.9,-3.4),(2.6,.3),(-2.35,-3.4),(-2.35,.3)):lampTable(x,y,'e6ecf5','ffcf8a','28508e',.46,2,pi/2 if x>0 else -pi/2)
    for y in (-7.6,-3.4,.8):
        for x in (-3.9,3.9):
            for q,r in enumerate((.42,.3,.17)):C(x,y,4.9-q*.17,r,.13,glowing('8fbcff') if q%2==0 else warm,28);hoop(x,y,4.97-q*.17,r+.01,.014,gold,n=28)
            tube((x,y,4.95),(x,y,h),.014,gold)
    with side('front',w,d):   # programme wall
        B(0,-.03,.55,2*w,.06,1.1,'16264a');B(0,-.07,1.13,2*w,.14,.07,gold);B(0,-.07,4.7,2*w,.14,.07,gold)
        for i in range(26):
            u=(i-12.5)*.62
            if abs(u)>1.9:B(u,-.05,2.9,.05,.08,3.5,'28406f')
        for q in (-1,1):
            for i,(t,c,a) in enumerate((('BLUES','2b5f9a','bars'),('AFTER 12','d9a441','sun'),('TRIO','7a4a9a','rings'))):poster(q*(2.75+i*1.75),2.85,1.25,1.85,c,'0e1a38',t,'LATE SHOW',a,gold,-.1);sconce(q*(3.62+i*1.75),2.6)
        text(0,-.05,4.15,'THE NIGHT IS YOUNG',.42,ice,'segoescb')
    exitDoor(d,'16264a',gold,'DAYBREAK')
def stag():
    # Roadhouse barn: trusses, antlers, barrel tables, saddle stools and a mechanical bull.
    w,d,h,f,half,n,s_,sp=plan.plans[R];house(w,d,h,'7a5638','4a3020','3b281b')
    for i in range(int(2*w/.3)):
        y=-d
        while y<d:
            e=min(d,y+U(1.6,3.6));B(-w+(i+.5)*.3,(y+e)/2,-.004,.29,e-y-.012,.02,pick(['8a5d38','7c5030','976a41','6f472b']));y=e
    B(0,-1.6,.008,7,8.4,.012,'5a3822')
    for i in range(24):B(-3.45+(i+.5)*.2875,-1.6,.016,.275,8.2,.012,pick(['c8975c','d4a469','bd8b50']))
    for q in range(5):   # inlaid star
        a=q*tau/5+pi/2;p=[(cos(a)*1.5,sin(a)*1.5-1.6,.028),(cos(a+.63)*.58,sin(a+.63)*.58-1.6,.028),(0,-1.6,.028)]
        emit(p,[(0,1,2)],'8d2f2a');a2=a-.63;emit([p[0],(0,-1.6,.028),(cos(a2)*.58,sin(a2)*.58-1.6,.028)],[(0,1,2)],'e8c878')
    hoop(0,-1.6,.02,1.75,.025,'8d2f2a',n=40)
    for k,L in (('left',2*d),('right',2*d),('front',2*w),('back',2*w)):
        with side(k,w,d):
            m=int(L/.27)
            for i in range(m):B((i+.5)*L/m-L/2,-.02,h/2,L/m-.018,U(.03,.07),h,pick(['8a6242','7a5638','96704e','6b4a30','a07a58']))
            for z in (1.1,4.1):B(0,-.09,z,L,.1,.2,'4a3020')
    for j in range(6):   # timber trusses
        y=-10+j*3.4
        B(0,y,5.7,2*w,.26,.3,'4a3020')
        for i in (-1,1):
            B(i*(w-.17),y,2.9,.3,.34,5.8,'4a3020');beam((i*(w-.3),y,4.35),(i*(w-1.75),y,5.65),.2,'5a3a26',.22);beam((i*w,y,5.75),(0,y,6.95),.24,'4a3020',.24);beam((i*2.6,y,5.8),(i*1.4,y,6.6),.16,'5a3a26')
        B(0,y,6.3,.24,.24,1.1,'5a3a26')
    z=deck(d,f,half,n,s_,'5a3822',['7c5030','8a5d38','6f472b'],'8d2f2a',lemon)
    with local(0,d-.55,z):   # barn-door backdrop
        for q in (-1,1):
            for i in range(9):B(q*(.2+i*.3+.15),0,2.2,.285,.08,4.4,pick(['9a2f26','a83a2e','8c281f']))
            for zz in (.2,2.2,4.2):B(q*1.55,-.07,zz,2.7,.07,.24,'efe2c6')
            for a,b_ in (((.3,.3),(2.8,2.1)),((2.8,.3),(.3,2.1)),((.3,2.3),(2.8,4.1)),((2.8,2.3),(.3,4.1))):beam((q*a[0],-.08,a[1]),(q*b_[0],-.08,b_[1]),.2,'efe2c6',.05)
        B(0,-.06,4.62,7.6,.12,.14,gun)
        B(0,-.16,3.35,5.2,.14,1.25,'2a1d16',.03)
        text(0,-.26,3.35,'THE STAG',.95,lemon,'georgiab')
        for i in range(27):
            for zz in (2.78,3.92):ball(-2.5+i*.192,-.25,zz,.035,warm,n=1)
        for q in (-1,1):
            with local(q*4.6,0,2.4):quilt(0,0,2,2,[['efe2c6','23546b','c8902f','8d2f2a'],['efe2c6','8d2f2a','365e58','c8902f']][q>0],4)
            for i in range(5):B(q*(5.9+.1*(i%2)),-.5,.23+i*.44 if i<3 else .23,1.05,.55,.42,pick(['d9b155','cfa548','e2bd66']),.04)
    backline(f,half,z,'8d2f2a',('c9a66b','7a5a3a'))
    def antlers(x,y,zz,s2,m='e6d6b4'):
        for q in (-1,1):
            line([(x+q*.08*s2,y,zz),(x+q*.4*s2,y-.05,zz+.2*s2),(x+q*.62*s2,y-.1,zz+.55*s2),(x+q*.56*s2,y-.1,zz+.92*s2)],.035*s2,m)
            for a,b_ in (((.4,.2),(.34,.55)),((.55,.42),(.86,.62)),((.6,.6),(.84,.92))):tube((x+q*a[0]*s2,y-.07,zz+a[1]*s2),(x+q*b_[0]*s2,y-.1,zz+b_[1]*s2),.028*s2,m,7,.008)
    with local(0,f+.35,z+4.35):   # carved trophy over the stage
        B(0,0,0,.95,.1,1.15,'4a3020',.05);ball(0,-.25,-.05,.27,'8a5a36',1.1,1.35);ball(0,-.55,-.2,.17,'9a6a42',1.3,.9);ball(0,-.75,-.22,.06,ink)
        for q in (-1,1):ball(q*.13,-.45,.05,.04,ink);ball(q*.32,-.2,.17,.13,'8a5a36',.4,.6)
        antlers(0,-.2,.2,1.25);tube((0,0,.5),(0,0,h-z-4.35),.03,gun)
    with side('left',w,d):
        with local(-3.1,-.1):
            barRun(8.6,'5a3822',gloss('3b281b'),'8a6242','4a3020','Cold Beer',lemon,'8d2f2a','6b5a48',7,copper)
            for i in range(7):   # saddles on the stools
                u=(i+.5)*8.6/7-4.3;B(u,-2.62,.85,.3,.46,.09,'7a3b22',.04);B(u,-2.44,.93,.22,.09,.16,'7a3b22',.03);[B(u+q*.17,-2.62,.72,.03,.22,.24,'5a2c1a',.01) for q in (-1,1)]
    for y in (-10,-6.6,-3.2,.2,3.4):   # barrels
        x=4.75;C(x,y,.32,.3,.62,'8a5d38',20,.38);C(x,y,.76,.38,.3,'8a5d38',20,.3);[hoop(x,y,q,r,.016,gun,n=20) for q,r in ((.14,.33),(.55,.385),(.84,.345))];C(x,y,.94,.5,.06,'6f472b',28)
        C(x-.15,y+.1,1.05,.05,.16,gloss('c8842f'),12);C(x-.15,y+.1,1.14,.052,.03,bone,12);C(x+.16,y-.12,1.05,.05,.16,gloss('c8842f'),12)
        for q in (-1,1):barstool(x,y+q*.85,'7a3b22',gun,.68)
    # mechanical bull in a hay ring
    with local(6.95,-8.2):
        C(0,0,.05,1.55,.1,'8d2f2a',28);hoop(0,0,.22,1.55,.13,'e8c878',n=28);C(0,0,.5,.13,.9,gun,14)
        with local(0,0,1.15,.7):
            tube((0,-.62,.04),(0,.6,0),.3,'5a3322',16);ball(0,-.62,.04,.3,'5a3322');ball(0,.6,0,.3,'5a3322');ball(0,-.98,.2,.2,'4a2a1c',1.3);[line([(q*.12,-1,.32),(q*.38,-1,.4),(q*.46,-1.06,.62)],.035,bone) for q in (-1,1)]
            B(0,.05,.31,.44,.5,.07,'a8602e',.03);B(0,-.2,.41,.1,.06,.2,'7a3b22',.02);line([(0,.85,.05),(.1,1.05,-.2),(.05,1.1,-.5)],.025,'4a2a1c')
    for y in (-4.6,-1,2.6):
        for q in range(3):
            if q<2:B(8.2,y+(q-.5)*1.05,.23,.72,1,.44,pick(['d9b155','cfa548']),.04)
    T=[('BOOTS','boot'),('REVIVAL','star'),('TWO STEP','rings'),('HOEDOWN','guitar'),('SUNDOWN','sun')]
    with side('right',w,d):
        for i,(t,a) in enumerate(T):poster(-4.2+i*2.35 if i else 8.2,2.6,1.25,1.75,['8d2f2a','e8c878','23546b','365e58','c8602f'][i],[bone,'5a1f1c',bone,'e8c878',ink][i],t,'SATURDAY NIGHT',a,'4a3020',-.1)
        for i in range(16):B(-9.5+i*1.2,-.12,4.62,.62,.03,.32,pick(['e8e0cc','23546b','c8902f','8d2f2a','365e58']),.02,rot=(0,U(-.07,.07),0));text(-9.5+i*1.2,-.145,4.62,pick(['TN 90','HANK','615','GA 45','TWANG','KY 88']),.13,ink)
    with side('front',w,d):
        for q in (-1,1):
            for i in range(4):
                u=q*(2.7+i*1.4);hoop(u,-.12,2.6,.28,.05,gun,True,18) if i%2==0 else (B(u,-.12,2.55,.16,.12,.5,'7a3b22',.03),B(u+.1,-.12,2.32,.36,.12,.14,'7a3b22',.03))
    for y in (-8.3,-1.6,3.4):   # wagon-wheel lights with antlers
        x=0;r=1.15 if y==-1.6 else .85;hoop(x,y,4.6,r,.055,'5a3822',n=32);C(x,y,4.6,.15,.18,'5a3822',14)
        for q,(dx,dy) in enumerate(ringverts(8)):
            tube((x,y,4.6),(x+dx*r,y+dy*r,4.6),.03,'6f472b');C(x+dx*r,y+dy*r,4.72,.05,.14,bone,10);ball(x+dx*r,y+dy*r,4.86,.06,warm,1,1.4,1)
        for q in range(4):a=q*pi/2+.4;line([(x+cos(a)*r*.75,y+sin(a)*r*.75,4.62),(x+cos(a)*(r+.25),y+sin(a)*(r+.25),4.9),(x+cos(a+.2)*(r+.3),y+sin(a+.2)*(r+.3),5.2)],.03,'e6d6b4')
        tube((x,y,4.65),(x,y,5.6),.03,gun)
    for i in range(5):strings((-w+.4,-9+i*3.2,5.5),(w-.4,-9+i*3.2,5.5),23,sag=.75)
    exitDoor(d,'8d2f2a','4a3020','HAPPY TRAILS')
def riverQueen():
    # Paddle steamer saloon: gilt fretwork, moonlit windows, casino felt and a turning-wheel stage set.
    w,d,h,f,half,n,s_,sp=plan.plans[R];house(w,d,h,'efe6d2','5a1c22','f2ebdb')
    B(0,-3,.002,2*w,2*d-6,.02,'7a1f28')
    for i in range(18):
        for j in range(29):
            x=-w+.4+i*.8+(j%2)*.4;y=-d+.4+j*.75
            if x<w-.1 and y<f-.4:B(x,y,.014,.3,.3,.008,'c89a4a',rot=(0,0,pi/4));B(x,y,.018,.17,.17,.008,'23454e',rot=(0,0,pi/4))
    for k in ('left','right'):
        with side(k,w,d):
            m=9
            for i in range(m):
                u=(i+.5)*2*d/m-d;ww=2*d/m
                B(u,-.03,.5,ww-.5,.06,.86,'e0d3b6');B(u,-.065,.5,ww-.75,.03,.62,'f6f0e2')
                B(u,-.04,2.35,1.75,.08,2.1,'d6b46a');B(u,-.09,2.35,1.6,.02,1.95,glowing('1d3f72'));B(u,-.105,1.62,1.6,.01,.5,'122c48')
                C(u+.4,-.105,2.95,.15,.01,glowing('fff2cf'),18,front=True)
                for q in range(5):B(u+.4+U(-.12,.12),-.115,1.8-q*.09,.32-.04*q,.008,.022,glowing('b8cfe6'))
                for q in range(6):B(u-.8+q*.3,-.112,1.87,.29,.008,U(.05,.22),'0c1a2c')
                B(u,-.13,2.35,.05,.04,2,'efe6d2');B(u,-.13,2.7,1.6,.04,.05,'efe6d2')
                # turned post and scrolled bracket
                p=u-ww/2;C(p,-.28,.5,.13,1,'efe6d2',14);C(p,-.28,2.2,.09,2.4,'efe6d2',14);[C(p,-.28,zz,.15,.09,gold,14) for zz in (1.02,3.36,.06)]
                for q in range(15):
                    a=q*pi/14;tube((p+ww/2+cos(a)*(ww/2-.12),-.28,3.42+sin(a)*.72),(p+ww/2+cos(a+pi/14)*(ww/2-.12),-.28,3.42+sin(a+pi/14)*.72),.04,'efe6d2',7) if q<14 else None
                    if 0<q<14:B(p+ww/2+cos(a)*(ww/2-.12),-.28,(3.42+sin(a)*.72+4.3)/2,.035,.04,max(.02,.88-sin(a)*.72),'efe6d2')
                    if q in (2,5,7,9,12):hoop(p+ww/2+cos(a)*(ww/2-.3),-.28,3.32+sin(a)*.6,.09,.017,gold,True,12)
            B(0,-.24,4.36,2*d,.34,.16,gold);B(0,-.2,4.75,2*d,.22,.62,'efe6d2');B(0,-.09,1.02,2*d,.18,.08,gold)
            for i in range(44):B((i+.5)*2*d/44-d,-.33,4.75,.2,.04,.36,glowing(['c8372d','e8a63a','2f7fa8','3f9a6b'][i%4]))
    for i in range(5):B(-w+1.4+i*2.8,0,h-.08,.16,2*d,.16,gold if i==2 else 'dccfae')
    for j in range(11):B(0,-d+1.3+j*2.6,h-.08,2*w,.16,.16,'dccfae')
    for i in range(4):
        for j in range(10):x=-w+2.8+i*2.8;y=-d+2.6+j*2.6;C(x,y,h-.03,.42,.05,'f8f3e6',20);C(x,y,h-.07,.12,.06,gold,12)
    z=deck(d,f,half,n,s_,'7a1f28',['a8743f','b57f49','9a6836'],gold,lemon)
    with local(0,d-.7,z+2.25):   # paddlewheel set
        for q in (-1,1):hoop(0,q*.28-.1,0,2.05,.07,'b5322a',True,40);hoop(0,q*.28-.1,0,1.3,.045,'b5322a',True,36)
        for i in range(12):
            a=i*tau/12
            for q in (-1,1):tube((0,q*.28-.1,0),(cos(a)*2.05,q*.28-.1,sin(a)*2.05),.045,'d8b46a',7)
            B(cos(a)*1.85,-.1,sin(a)*1.85,.42,.62,.05,'b5322a',rot=(0,-a,0))
        tube((0,-.6,0),(0,.3,0),.18,gold,18)
        for q in range(4):line([(-half+.1+i*.35,-.55-.12*q,-1.75-.13*q+.13*sin(i*1.1+q*1.7)) for i in range(int(2*half/.35)+1)],.09,['2f7f94','3f98aa','23657a','8fd0d6'][q],8)
        for i in range(30):ball(U(-2.1,2.1),-.75,-1.7+U(-.05,.35),U(.04,.09),'eef6f4',n=1)
        for q in (-1,1):
            C(q*4.1,-.05,.35,.34,3.3,'22282e',20);C(q*4.1,-.05,2.0,.47,.25,'22282e',20,.36);[hoop(q*4.1,-.05,zz,.36,.035,gold,n=20) for zz in (.6,1.4)];[ball(q*4.1+U(-.3,.3),-.05,2.35+k*.2,.26+k*.05,'dfe2e0',1,.8,1) for k in range(3)]
    sign(0,f+.45,h-.62,8.6,.86,'7a1f28','RIVER  QUEEN',lemon,'georgiab',.72)
    for i in range(35):[ball(-4.2+i*.247,f+.33,h-.62+q*.38,.032,warm,n=1) for q in (-1,1)]
    for q in (-1,1):C(q*(half-.15),f+.4,z+1.95,.16,3.9,'efe6d2',16);[C(q*(half-.15),f+.4,z+zz,.24,.12,gold,16) for zz in (.08,3.6)]
    backline(f,half,z,'23656f',('efe6d2','7a1f28'))
    with side('left',w,d):
        with local(-4.8,-.3):
            barRun(8.4,'efe6d2',gloss('5a2c1a'),'23656f','7a4a2c','The Captain\'s Rail',lemon,'b5322a','5b7a80',8)
    def felt(x,y,kind):
        with local(x,y):
            if kind=='wheel':
                B(0,0,.78,1.15,2.4,.12,'5a2c1a',.04);B(0,.35,.85,1,1.5,.02,'1f6b4a')
                for i in range(3):
                    for j in range(9):B((i-1)*.26,-.22+j*.15,.863,.24,.135,.006,['b5322a',ink][(i+j)%2])
                C(0,-.8,.88,.42,.1,gloss('5a2c1a'),32,.46);[B(cos(q*tau/24)*.33,-.8+sin(q*tau/24)*.33,.94,.09,.07,.012,['b5322a',ink][q%2] if q else '1f6b4a',rot=(0,0,q*tau/24)) for q in range(24)];C(0,-.8,.96,.15,.06,gold,16,.05);ball(.32,-.72,.96,.018,bone,n=1)
            else:
                C(0,0,.78,.78,.12,'5a2c1a',32);C(0,0,.85,.68,.02,'1f6b4a',32)
                for q in range(5):
                    a=q*tau/5+.3
                    for e in range(2):B(cos(a)*.45+e*.06,sin(a)*.45,.866+e*.004,.1,.15,.006,bone,rot=(0,0,a+.2*e))
                    [C(cos(a+.4)*.5,sin(a+.4)*.5,.87+e*.018,.035,.015,['b5322a','23656f',gold][q%3],10) for e in range(q%3+2)]
                for q in range(4):
                    a=q*pi/2+.5
                    with local(cos(a)*1.1,sin(a)*1.1,0,a-pi/2,.82):seat(0,0,'23656f',0,True)
            for px in (-.35,.35):
                for py in ((-.8,.8) if kind=='wheel' else (-.35,.35)):C(px,py,.36,.05,.72,'5a2c1a',10,.07)
    felt(2.7,-6.2,'wheel');felt(2.9,-2.2,'cards');felt(2.9,2.3,'cards');felt(-2.9,1.9,'cards');felt(2.9,-10.4,'cards')
    for y in (-11,-7.4,-3.8,-.2,3.4):
        with side('right',w,d):banquette(-y,-.45,0,'23656f','5a2c1a',2)
    with side('left',w,d):   # helm and life rings beyond the bar
        with local(3.1,-.6,1.75):
            hoop(0,0,0,.72,.055,'7a4a2c',True,32);C(0,0,0,.14,.16,gold,18,front=True)
            for q in range(8):a=q*pi/4;tube((0,0,0),(cos(a)*.98,0,sin(a)*.98),.03,'8a5a36',8)
        B(3.1,-.45,.85,.3,.3,1.7,'7a4a2c',.03)
        for u in (5.6,):hoop(u,-.32,2.3,.42,.12,'f6f0e2',True,24);[hoop(u+cos(q*pi/2+.78)*.42,-.32,2.3+sin(q*pi/2+.78)*.42,.09,.05,'b5322a',True,8) for q in range(4)];text(u,-.5,1.55,'QUEEN',.24,'b5322a','georgiab')
    for y in (-11.2,-7.2,-3.2):chandelier(0,y,4.75,h,(.72,.48,.26),gold)
    for k in ('front','back'):   # panelled saloon ends
        with side(k,w,d):
            B(0,-.03,.55,2*w,.06,1.1,'23656f');B(0,-.08,1.12,2*w,.16,.08,gold);B(0,-.08,4.4,2*w,.16,.1,gold)
            for i in range(8):
                u=(i-3.5)*1.72
                if abs(u)<1.9 and k=='front':continue
                B(u,-.03,2.75,1.45,.05,2.9,'b9cfc4');B(u,-.06,2.75,1.25,.03,2.7,'dfe7d8')
                if k=='front':framed(u,-.11,2.75,1.05,1.5,['23656f','b5322a','c89a4a'][i%3],['MEMPHIS','NATCHEZ','CAIRO'][i%3])
        if k=='front':
            with side(k,w,d):text(0,-.05,4.0,'ALL ABOARD',.5,'b5322a','georgiab')
    exitDoor(d,'7a1f28',gold,'TO SHORE')
def palace():
    # Keep the original Palace architecture and add gilt coffers, murals, balcony swags and lobby dressing.
    concert();w,d,h,f,half,n,s_,sp=plan.plans[R]
    for j in range(7):   # coffered ceiling between the beams
        for i in range(6):
            x=-11.6+i*4.65;y=-19+j*4
            B(x,y,h-.05,3.7,3.1,.06,gold);B(x,y,h-.09,3.5,2.9,.05,'4a1a38');B(x,y,h-.12,2.6,2,.05,gold);B(x,y,h-.15,2.45,1.85,.05,'22305c')
            for q in range(6):ball(x+U(-1,1),y+U(-.75,.75),h-.18,U(.025,.05),warm,1,.4,1)
    for v in (-5.15,3.38):
        for r,c in ((3.1,gold),(2.85,'88263b'),(2.5,gold),(2.35,'22305c')):C(0,v,h-.2-.02*(3.2-r),r,.05,c,48)
        for q in range(24):a=q*tau/24;beam((cos(a)*.6,v+sin(a)*.6,h-.26),(cos(a)*2.3,v+sin(a)*2.3,h-.26),.05,gold)
    for i in (-1,1):   # painted river and hill murals above the boxes
        for j,y in enumerate((-8,-4,0,4)):
            with local(i*(w-.02),y,0,-i*pi/2):
                B(0,-.04,10.7,3.1,.08,3.5,gold);B(0,-.09,10.7,2.9,.03,3.3,['3b4f8a','8a4a6a','c8703f','2f6a7a'][j])
                C(.5,-.11,11.4,.42,.02,'ffd99a',28,front=True)
                for k,c in enumerate((['5a4f8a','3f3a6e','241f48'],['a85a5a','6e3450','3a1a34'],['8a4030','5a2a30','2c1620'],['2f8a80','1f5a60','123640'])[j]):
                    pts=[(-1.45,9.06)]+[(1.45,9.06)]+[(1.45-q*.29,10.7-k*.5+.34*sin(q*.9+k*2+j)) for q in range(11)]
                    poly(pts,-.115-.012*k,.01,c)
                for k in range(3):B(-.5+k*.25,-.16,9.35+k*.13,1.2-.3*k,.01,.05,'ffd99a')
    for k in range(11):   # velvet swags along the balcony
        u=-12.7+k*2.54
        for q in range(9):a=q*pi/8;ball(u+cos(a)*1.12,-9.83,6.25-sin(a)*.4,.13,velvet,.7,1.1,1)
        flower(u+1.27,-9.8+.02,6.3,.0001+.12,'d9a441')
    # lobby: patterned carpet, sweets counter, ticket stands, framed legends
    for i in range(17):
        for j in range(5):
            x=-12+i*1.5+(j%2)*.75
            if abs(x)>1.35 and x<12.5:B(x,-20.2+j*.95,.025,.42,.42,.01,'d9a441',rot=(0,0,pi/4));B(x,-20.2+j*.95,.031,.26,.26,.01,'88263b',rot=(0,0,pi/4))
    with local(0,-d+.02,0,pi):
        for i in (-1,1):
            for k in range(3):
                u=i*(3+k*2.1);framed(u,-.1,2.15,1.3,1.9,[teal,burnt,iron][k],['OPRY','MAE','ELLIS'][k]);sconce(u+i*1.05,2.7)
            text(i*5.1,-.08,3.75,'HALL OF SONG' if i<0 else 'SINCE 1927',.42,lemon,'georgiab')
    for i in (-1,1):
        for y in (-17,-13.7):   # brass ropes
            C(i*1.7,y,.5,.035,1,gold,10);C(i*1.7,y,.03,.17,.05,gold,16);ball(i*1.7,y,1.03,.07,gold)
        line([(i*1.7,-17+q*.33,.95-.3*sin(pi*q/10)) for q in range(11)],.035,'b8263a',8)
        with local(i*5.2,-19.2):   # popcorn cart
            B(0,0,.55,1.1,.7,.7,gloss('b8263a'),.03);B(0,0,1.35,1.05,.65,.85,glowing('ffdc9a'));[B(q*.52,r*.32,1.35,.05,.05,.9,gold) for q in (-1,1) for r in (-1,1)];B(0,0,1.9,1.25,.85,.16,gloss('b8263a'),.03);text(0,-.45,1.9,'POPCORN',.14,cream)
            for q in range(28):ball(U(-.45,.45),-.335,U(.96,1.25),.05,'fff1cc',n=1)
            for q in (-1,1):hoop(q*.42,-.4,.22,.2,.025,gold,True,18)
        cornerPlant(i*2.55,-20.4,1.15)
designs.update(rose=rose,blue=blueHour,stag=stag,queen=riverQueen,palace=palace)
