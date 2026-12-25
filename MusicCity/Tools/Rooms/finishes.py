"""Architecture and props for the individual interiors. Units are metres.

wall(side) moves into wall space: x runs along the wall, -y points into the room.
Wall surfaces sit at x -3.3 / 3.4 and y -4.3 / 2.6. The visitor walks between them,
so keep x within +-.5 clear from the door (y -4.3) to about y -1."""
WL,WR,WF,WB=-3.3,3.4,-4.3,2.6
CX,CY,LX,LY=.05,-.85,6.7,6.9
ALL=('back','left','right','front')
def metal(c,rough=.3):return color_tag(c,'metal',.85,rough)
def gloss(c):return color_tag(c,'gloss',0,.18)
@lru_cache(None)
def color_tag(c,kind,m,r):return material('Paint_'+c+'_'+kind,c,m,r)
@lru_cache(None)
def glowing(c):return material('Paint_'+c+'_lit',c,e=2.4)
gold=metal('d9a441');chrome=metal('c3ccd1');copper=metal('b8693d');gun=metal('3a4148')
warm=glowing('ffd08a');cool=glowing('d3ecff')
@contextmanager
def wall(side):
    p={'back':(CX,WB,0,0),'left':(WL,CY,0,pi/2),'right':(WR,CY,0,-pi/2),'front':(CX,WF,0,pi)}[side]
    with local(*p):yield LX if side in ('back','front') else LY
def hull(walls,tall,floor,ceiling,side=None):
    begin('Room '+R)
    side=side or {}
    B(CX,CY,-.16,LX+.5,LY+.5,.24,floor)
    if ceiling:B(CX,CY,tall+.1,LX+.5,LY+.5,.2,ceiling)
    for k in ALL:
        with wall(k) as w:B(0,.12,tall/2,w+.5,.24,tall,side.get(k,walls))
def trim(c,tall,base=.18,crown=.14,sides=ALL,depth=.06):
    for k in sides:
        with wall(k) as w:
            if base:
                B(0,-depth/2,base/2,w,depth,base,c)
                B(0,-depth/2-.012,base+.012,w,depth*.6,.03,c)
            if crown:
                B(0,-.05,tall-crown/2,w,.1,crown,c)
                B(0,-.09,tall-.035,w,.18,.07,c)
# Floors
def planksFloor(cols,width=.19,along='y'):
    n=int((LY if along=='x' else LX)/width)+1
    L=LX if along=='x' else LY
    for i in range(n):
        a=-L/2-U(0,1.2)
        while a<L/2:
            e=a+U(1.1,2.4);lo=max(a,-L/2);hi=min(e,L/2)
            if hi>lo:
                m=(lo+hi)/2;c=pick(cols);o=(i+.5)*width
                if along=='x':B(CX+m,WF+o,-.012,hi-lo-.007,width-.007,.024,c)
                else:B(WL+o,CY+m,-.012,width-.007,hi-lo-.007,.024,c)
            a=e
def checkFloor(c1,c2,size=.48,gap=.007):
    for i in range(int(LX/size)+1):
        for j in range(int(LY/size)+1):
            x0,y0=WL+i*size,WF+j*size;x1,y1=min(WR,x0+size-gap),min(WB,y0+size-gap)
            if x1-x0>.02 and y1-y0>.02:B((x0+x1)/2,(y0+y1)/2,-.012,x1-x0,y1-y0,.024,c1 if (i+j)%2 else c2)
def herringbone(cols,l=.6,w=.12):
    s=.7071
    nx,ny=int(LX/.84)+2,int(LY/.17)+2
    for i in range(-nx//2,nx//2+1):
        for j in range(-ny//2,ny//2+1):
            for k in (0,1):
                # Alternate boards on two diagonals.
                cx=i*l*2*s*.5*2;cy=j*w*2*s
                x=CX+cx+(l*s if k else 0);y=CY+cy
                if abs(x-CX)<LX/2-.02 and abs(y-CY)<LY/2-.02:
                    B(x,y,-.013+.001*k,l+w*.98,w-.006,.024,pick(cols),rot=(0,0,pi/4 if k else -pi/4))
def hexFloor(c,accent,r=.2,every=5):
    dx=r*1.732;dy=r*1.5
    B(CX,CY,-.02,LX,LY,.02,c)
    for i in range(int(LX/dx)+2):
        for j in range(int(LY/dy)+2):
            x=WL-.1+i*dx+(j%2)*dx/2;y=WF-.05+j*dy
            if not(WL<x<WR and WF<y<WB):continue
            with local(x,y,0,pi/6):C(0,0,-.012,r-.007,.024,accent if (i+2*(j//2))%every==0 and j%2==0 else c,6)
def slabFloor(c,joint,size=1.7,chips=None):
    B(CX,CY,-.014,LX,LY,.02,c)
    for i in range(1,int(LY/size)+1):
        if size*i<LX:B(WL+size*i,CY,-.002,.014,LY,.006,joint)
        if size*i<LY:B(CX,WF+size*i,-.002,LX,.014,.006,joint)
    if chips:
        for _ in range(int(LX*LY*13)):
            a=U(.018,.05);B(U(WL+.05,WR-.05),U(WF+.05,WB-.05),-.001,a,a*U(.6,1.6),.007,pick(chips),rot=(0,0,U(0,3)))
def carpet(c,mark=None,step=.58,kind='dot'):
    B(CX,CY,-.002,LX,LY,.02,c)
    if mark:
        for i in range(int(LX/step)+1):
            for j in range(int(LY/step)+1):
                x=WL+.15+i*step+(j%2)*step/2;y=WF+.15+j*step
                if x>WR-.1 or y>WB-.1:continue
                if kind=='dot':C(x,y,.008,.06,.008,mark,8)
                elif kind=='diamond':B(x,y,.008,.2,.2,.008,mark,rot=(0,0,pi/4))
                else:
                    for q in (0,1,2):B(x,y,.008,.24,.035,.008,mark,rot=(0,0,q*pi/3))
# Wall finishes
def stripes(a,b,n=24,z0=1.05,z1=3.2,sides=ALL):
    for k in sides:
        with wall(k) as w:
            for i in range(n):B((i+.5)*w/n-w/2,-.006,(z0+z1)/2,w/n*(.96 if i%2 else .5),.014,z1-z0,a if i%2 else b)
def motif(c,c2,z0=1.1,z1=3.1,step=.42,sides=ALL,kind='flower'):
    for k in sides:
        with wall(k) as w:
            for i in range(int(w/step)):
                for j in range(int((z1-z0)/step)+1):
                    x=(i+.5+(j%2)*.5)*step-w/2;z=z0+j*step
                    if x>w/2-.1 or z>z1:continue
                    if kind=='flower':
                        for dx,dz in ringverts(5):C(x+dx*.045,-.008,z+dz*.045,.034,.014,c,6,front=True)
                        C(x,-.014,z,.026,.018,c2,6,front=True)
                    elif kind=='star':
                        for q in (0,1,2):B(x,-.008,z,.13,.014,.022,c,rot=(0,q*pi/3,0))
                    else:
                        B(x,-.008,z,.17,.014,.17,c,rot=(0,pi/4,0));B(x,-.014,z,.07,.014,.07,c2,rot=(0,pi/4,0))
def wainscot(c,cap,h=1,n=9,sides=ALL,inset=None):
    for k in sides:
        with wall(k) as w:
            B(0,-.02,h/2,w,.04,h,c)
            for i in range(n):
                x=(i+.5)*w/n-w/2;pw=w/n-.14
                B(x,-.045,h*.54,pw,.02,h*.58,inset or c)
                for s_ in (-1,1):
                    B(x+s_*pw/2,-.055,h*.54,.025,.035,h*.6,cap);B(x,-.055,h*.54+s_*h*.29,pw,.035,.025,cap)
            B(0,-.06,h,w,.12,.06,cap)
def beadboard(c,cap,h=1,sides=ALL,step=.13):
    for k in sides:
        with wall(k) as w:
            n=int(w/step)
            for i in range(n):B((i+.5)*w/n-w/2,-.02,h/2,w/n-.014,.04,h,c)
            B(0,-.05,h,w,.1,.055,cap)
def brickwork(cols,z0=0,z1=3.4,sides=ALL,l=.34,h=.115):
    for k in sides:
        with wall(k) as w:
            for j in range(int((z1-z0)/h)):
                x=-w/2-(j%2)*l/2
                while x<w/2:
                    lo=max(x,-w/2);hi=min(x+l,w/2)
                    if hi-lo>.03:B((lo+hi)/2,-.012,z0+(j+.5)*h,hi-lo-.014,U(.018,.036),h-.014,pick(cols))
                    x+=l
def boards(cols,z0=0,z1=3.4,h=.2,sides=ALL,vertical=False):
    for k in sides:
        with wall(k) as w:
            if vertical:
                n=int(w/h)
                for i in range(n):B((i+.5)*w/n-w/2,-.014,(z0+z1)/2,w/n-.012,U(.022,.034),z1-z0,pick(cols))
            else:
                for j in range(int((z1-z0)/h)):
                    z=z0+(j+.5)*h;q=U(-w*.35,w*.35)
                    for lo,hi in ((-w/2,q),(q,w/2)):B((lo+hi)/2,-.014,z,hi-lo-.006,U(.022,.034),h-.012,pick(cols))
def slats(c,z0=0,z1=3.3,step=.11,sides=('back',),depth=.07,back=None):
    for k in sides:
        with wall(k) as w:
            if back:B(0,-.006,(z0+z1)/2,w,.012,z1-z0,back)
            for i in range(int(w/step)):B((i+.5)*step-w/2,-depth/2,(z0+z1)/2,step*.55,depth,z1-z0,c)
def tiled(cols,z0=0,z1=1.3,l=.22,h=.11,sides=ALL,cap=None):
    for k in sides:
        with wall(k) as w:
            for j in range(int((z1-z0)/h)):
                n=int(w/l)
                for i in range(n):B((i+.5)*l-w/2+(j%2)*l/2-l/4,-.01,z0+(j+.5)*h,l-.01,.022,h-.01,pick(cols))
            if cap:B(0,-.02,z1,w,.05,.05,cap)
def wedges(cols,z0=1.1,z1=3.1,size=.46,sides=('left',)):
    for k in sides:
        with wall(k) as w:
            for i in range(int(w/size)):
                for j in range(int((z1-z0)/size)):
                    x=(i+.5)*size-w/2;z=z0+(j+.5)*size;c=pick(cols)
                    B(x,-.03,z,size-.03,.06,size-.03,c)
                    for q in (-1,0,1):
                        if (i+j)%2:B(x+q*size*.3,-.075,z,size*.14,.07,size-.05,c)
                        else:B(x,-.075,z+q*size*.3,size-.05,.07,size*.14,c)
def ribs(cols,z0=0,z1=3.6,sides=ALL,step=.17):
    for k in sides:
        with wall(k) as w:
            for i in range(int(w/step)):B((i+.5)*step-w/2,-.02,(z0+z1)/2,step*.6,.05,z1-z0,pick(cols))
# Ceilings
def beams(c,tall,n=4,size=.2,along='x'):
    for i in range(n):
        if along=='x':B(CX,WF+(i+.5)*LY/n,tall-size/2,LX,size*.8,size,c,.012)
        else:B(WL+(i+.5)*LX/n,CY,tall-size/2,size*.8,LY,size,c,.012)
def coffers(c,inner,tall,nx=4,ny=4,boss=None):
    for i in range(nx+1):B(WL+i*LX/nx,CY,tall-.1,.17,LY,.2,c)
    for j in range(ny+1):B(CX,WF+j*LY/ny,tall-.1,LX,.17,.2,c)
    for i in range(nx):
        for j in range(ny):
            x=WL+(i+.5)*LX/nx;y=WF+(j+.5)*LY/ny
            B(x,y,tall-.012,LX/nx-.34,LY/ny-.34,.024,inner)
            if boss:C(x,y,tall-.04,.1,.07,boss,10)
def tinCeiling(c,c2,tall,size=.56):
    for i in range(int(LX/size)):
        for j in range(int(LY/size)):
            x=WL+(i+.5)*LX/int(LX/size);y=WF+(j+.5)*LY/int(LY/size)
            B(x,y,tall-.012,size-.02,size-.02,.024,c);B(x,y,tall-.03,size*.62,size*.62,.024,c2)
            C(x,y,tall-.05,size*.16,.03,c,8)
def gridCeiling(c,frame,tall,panels=((-1.6,-2.6),(1.7,-2.6),(-1.6,.6),(1.7,.6))):
    for i in range(int(LX/.61)+1):B(WL+i*.61,CY,tall-.012,.025,LY,.02,frame)
    for j in range(int(LY/.63)+1):B(CX,WF+j*.63,tall-.012,LX,.025,.02,frame)
    for x,y in panels:
        B(x,y,tall-.03,.6,1.22,.05,frame);B(x,y,tall-.06,.52,1.14,.02,cool)
def duct(y,z,c,r=.19):
    tube((WL,y,z),(WR,y,z),r,c,16)
    for i in range(int((LX-.35)/.85)+1):tube((WL+.3+i*.85,y,z),(WL+.35+i*.85,y,z),r+.02,c,16)
    for x in (CX-LX*.29,CX+LX*.29):B(x,y,z-r-.03,.42,.22,.1,c)
# Doors and windows
def entry(style='panel',c=walnut,frame=cream,plate=None,ink_=cream,w=1.25,h=2.35):
    with wall('front'):
        if style=='arch':
            for t in range(13):
                a=pi*t/12;b_=pi*(t+1)/12
                if t<12:beam((cos(a)*(w/2+.1),-.07,h-.35+sin(a)*(w/2+.1)),(cos(b_)*(w/2+.1),-.07,h-.35+sin(b_)*(w/2+.1)),.16,frame)
            C(0,-.02,h-.35,w/2+.05,.08,c,32,front=True)
            for s_ in (-1,1):
                B(s_*(w/2+.1),-.07,(h-.35)/2,.18,.16,h-.35,frame);B(s_*w/4,-.05,(h-.35)/2,w/2-.02,.08,h-.35,c)
                for z in (.5,1.55):B(s_*w/4,-.1,z,w/2-.03,.03,.09,gun)
                hoop(s_*.12,-.12,1.02,.07,.014,gun,True,12)
            return
        for s_ in (-1,1):B(s_*(w/2+.08),-.06,h/2,.16,.14,h,frame)
        B(0,-.06,h+.09,w+.32,.14,.18,frame)
        if style=='panel':
            B(0,-.03,h/2,w,.06,h,c)
            for s_ in (-1,1):
                for z,k in ((.5,.62),(1.5,1.05)):B(s_*w*.235,-.07,z,w*.38,.03,k,c);B(s_*w*.235,-.09,z,w*.28,.02,k-.12,c)
            ball(w*.4,-.13,1.02,.045,gold)
        elif style=='glass':
            for s_ in (-1,1):
                B(s_*w/4,-.03,h/2,w/2-.02,.05,h,c);B(s_*w/4,-.06,h*.55,w/2-.18,.03,h*.72,glass)
                tube((s_*.08,-.13,.85),(s_*.08,-.13,1.35),.018,gold)
        elif style=='barn':
            B(0,-.05,h+.24,w+1.9,.05,.07,gun)
            for i in range(7):B((i-3)*w/7,-.08,h/2,w/7-.01,.06,h,c)
            for z in (.18,h/2,h-.15):B(0,-.13,z,w,.05,.13,frame)
            beam((-w/2+.08,-.13,.25),(w/2-.08,-.13,h/2-.08),.1,frame);beam((-w/2+.08,-.13,h/2+.08),(w/2-.08,-.13,h-.2),.1,frame)
            for s_ in (-1,1):C(s_*w*.36,-.12,h+.24,.09,.05,gun,14,front=True)
        elif style=='steel':
            B(0,-.03,h/2,w,.06,h,c);B(0,-.07,h*.68,w*.5,.03,h*.26,glass);B(0,-.12,1.02,w*.8,.06,.07,chrome);B(0,-.07,.14,w*.9,.02,.26,chrome)
        if plate:
            B(0,-.1,h+.36,max(.9,len(plate)*.17),.08,.3,c);text(0,-.145,h+.36,plate,.2,ink_)
SKY={'night':('16264f','0b1330'),'dusk':('f0905c','6b3f63'),'day':('a9d8ee','6f93a5'),'rain':('5d7d96','31475a')}
def win(u,z,w,h,frame=cream,sky='dusk',bars=(2,1),sill=True,curtain=None,y=0):
    s1,s2=SKY[sky]
    with local(u,y,z):
        B(0,-.02,0,w+.2,.1,h+.2,frame);B(0,-.075,0,w,.02,h,glowing(s1))
        n=max(4,int(w/.27))
        for i in range(n):
            k=U(.12,.5)*h;B((i+.5)*w/n-w/2,-.09,k/2-h/2,w/n,.012,k,s2)
            if sky in ('night','dusk'):
                for _ in range(3):B((i+.5)*w/n-w/2+U(-.3,.3)*w/n,-.1,U(.1,.85)*k-h/2,.028,.01,.04,warm)
        if sky=='night':
            C(w*.27,-.088,h*.3,min(w,h)*.08,.01,glowing('fff2cf'),16,front=True)
        for i in range(1,bars[0]):B(i*w/bars[0]-w/2,-.11,0,.045,.04,h,frame)
        for i in range(1,bars[1]+1):B(0,-.11,i*h/(bars[1]+1)-h/2,w,.04,.045,frame)
        if sill:B(0,-.13,-h/2-.12,w+.34,.26,.07,frame)
        if curtain:
            tube((-w*.68,-.17,h/2+.16),(w*.68,-.17,h/2+.16),.022,gold)
            for s_ in (-1,1):
                for j in range(5):C(s_*(w/2+.12-j*.085),-.17+.03*(j%2),-.06,.06,h+.36,curtain,8,.045)
def archWindow(u,z,w,h,frame,panes,y=0):
    """Leaded coloured glass under a round arch."""
    with local(u,y,z):
        r=w/2
        B(0,-.02,-r/2,w+.2,.1,h-r+.1,frame);C(0,-.02,h/2-r,r+.1,.1,frame,28,front=True)
        rows=int((h-r)/.24)
        for i in range(4):
            for j in range(rows):B((i+.5)*w/4-r,-.08,-h/2+(j+.5)*(h-r)/rows,w/4-.025,.02,(h-r)/rows-.025,glowing(panes[(i*2+j*3)%len(panes)]))
        for t in range(8):
            a=pi*t/8+.03;b_=pi*(t+1)/8-.03
            for r0,r1,k in ((.12,.5,0),(.54,.96,2)):
                pts=[(cos(q)*r*p,sin(q)*r*p+h/2-r) for q,p in ((a,r0),(a,r1),(b_,r1),(b_,r0))]
                poly(pts,-.085,.02,glowing(panes[(t+k)%len(panes)]))
        C(0,-.1,h/2-r,r*.12,.04,frame,12,front=True)
def sconce(u,z,c=warm,m=None,y=0):
    m=m or gold
    B(u,y-.03,z,.1,.06,.26,m);tube((u,y-.05,z-.06),(u,y-.16,z),.014,m);C(u,y-.16,z+.1,.06,.2,c,12,.085);C(u,y-.16,z-.01,.075,.03,m,12)
def pendant(x,y,z,top,c,shape='dome',r=.24):
    tube((x,y,z+.1),(x,y,top),.009,ink)
    if shape=='dome':C(x,y,z,r,.2,c,20,.07);ball(x,y,z-.07,.075,warm);C(x,y,z-.095,r*.9,.014,warm,20)
    elif shape=='globe':ball(x,y,z,r*.75,warm);C(x,y,z+r*.75,.06,.07,c,12)
    elif shape=='bulb':C(x,y,z+.07,.032,.09,c,10);ball(x,y,z-.01,.065,warm,1,1.25)
    elif shape=='drum':C(x,y,z,r,.24,c,24);C(x,y,z-.125,r*.93,.012,warm,24);C(x,y,z+.125,r*.93,.012,warm,24)
    elif shape=='lantern':
        for dx,dy in ringverts(4):B(x+dx*.11,y+dy*.11,z,.02,.02,.32,c)
        C(x,y,z,.085,.26,warm,10);C(x,y,z+.21,.17,.1,c,8,.03);C(x,y,z-.17,.14,.03,c,8)
def ringLamp(x,y,z,top,r,c,n=10):
    hoop(x,y,z,r,.03,c,n=36)
    for dx,dy in ringverts(n):
        C(x+dx*r,y+dy*r,z+.09,.028,.14,cream,8);ball(x+dx*r,y+dy*r,z+.19,.035,warm,1,1.5,1)
    for dx,dy in ringverts(4):tube((x+dx*r,y+dy*r,z),(x,y,top),.008,c)
# Furniture and dressing
def desk(x,y,w,d,c,top,a=0,h=.76,front=True):
    with local(x,y,0,a):
        B(0,0,h,w,d,.055,top,.012)
        for s_ in (-1,1):
            B(s_*(w/2-.23),0,h/2-.02,.42,d-.08,h-.06,c,.01)
            for j in range(3):B(s_*(w/2-.23),-d/2+.03,.15+j*.23,.35,.03,.19,top);B(s_*(w/2-.23),-d/2+.005,.17+j*.23,.12,.02,.022,gold)
        if front:B(0,d*.3,h/2,w-.8,.03,h-.15,c)
def bankerLamp(x,y,z,c='1f7a55'):
    C(x,y,z+.015,.09,.03,gold,16);tube((x,y,z),(x,y,z+.33),.012,gold);tube((x-.16,y,z+.35),(x+.16,y,z+.35),.065,gloss(c),12);B(x,y,z+.3,.26,.07,.012,warm)
def bookRow(x,y,z,w,cols,h=.24,d=.16,a=0):
    with local(x,y,z,a):
        u=-w/2
        while u<w/2-.03:
            t=U(.022,.055);k=h*U(.72,1)
            B(u+t/2,0,k/2,t-.003,d*U(.8,1),k,pick(cols));u+=t
def shelving(w,h,rows,c,fill,d=.32,back=None):
    """Draw against a wall; fill(row,z,width) dresses each shelf."""
    if back:B(0,-.02,h/2,w,.03,h,back)
    for s_ in (-1,1):B(s_*w/2,-d/2,h/2,.045,d,h,c)
    for j in range(rows+1):
        z=.06+j*(h-.09)/rows
        B(0,-d/2,z,w,d,.035,c)
        if j<rows:fill(j,z+.02,w-.07,(h-.09)/rows-.05)
def sleeves(z,w,cols,y=-.14,size=.3,step=.33):
    n=max(1,int(w/step))
    for i in range(n):
        x=(i+.5)*w/n-w/2;c=pick(cols)
        B(x,y,z+size/2+.01,size,.02,size,c,rot=(-.1,0,0))
        C(x,y-.026,z+size/2+.01,size*.26,.012,pick(cols),14,front=True)
def amp(x,y,z,a=0,c='c9a66b',cloth='7a5a3a',w=.62,h=.52):
    with local(x,y,z,a):
        B(0,0,h/2,w,.27,h,c,.025);B(0,-.14,h*.4,w-.08,.012,h*.62,cloth);B(0,-.14,h*.85,w-.08,.016,h*.15,chrome)
        for i in range(6):C((i-2.5)*w*.13,-.16,h*.85,.018,.03,ink,8,front=True)
        for i in range(7):B((i-3)*w*.12,-.15,h*.4,.006,.006,h*.6,c)
        ball(w*.42,-.155,h*.85,.012,coral,n=1);B(0,0,h+.02,.2,.035,.025,ink)
def hungGuitar(u,z,c,electric=False,s_=.62,y=0):
    with local(u,y-.09,z,0,s_):
        if electric:
            for dx,dz,r in ((0,0,.27),(-.13,.27,.15),(.15,.24,.13),(0,.14,.2)):C(dx,0,dz,r,.09,gloss(c),24,front=True)
            B(0,-.055,.07,.2,.02,.33,bone);
            for k in (0,.13,.24):B(0,-.07,k,.17,.02,.045,chrome)
            top=.32
        else:
            for dz,r in ((0,.32),(.38,.24)):C(0,0,dz,r,.15,gloss(c),28,front=True);hoop(0,-.078,dz,r-.012,.008,cream,True,28)
            B(0,0,.2,.4,.14,.24,gloss(c));C(0,-.08,.22,.1,.02,ink,20,front=True);B(0,-.085,-.1,.22,.025,.045,walnut);top=.6
        B(0,-.05,top+.42,.075,.06,.95,walnut)
        for k in range(10):B(0,-.084,top+.05+k*.085,.075,.008,.008,chrome)
        B(0,-.04,top+1,.12,.05,.24,walnut)
        for q in (-1,1):
            for k in range(3):ball(q*.085,-.04,top+.92+k*.075,.022,chrome,n=1)
        for q in range(4):B((q-1.5)*.014,-.092,top*.5+.45,.004,.004,top+1,bone)
    B(u,y-.05,z+s_*1.7,.09,.1,.05,ink)
def typewriter(x,y,z,c='2f6f69',a=0):
    with local(x,y,z,a):
        B(0,0,.06,.36,.34,.1,gloss(c),.02);B(0,.08,.15,.34,.16,.1,gloss(c),.02);tube((-.24,.12,.22),(.24,.12,.22),.028,ink,12);B(0,.13,.34,.24,.008,.24,bone)
        for j in range(3):
            for i in range(8):C((i-3.5)*.036,-.13+j*.05,.115+j*.012,.013,.02,cream,8)
def telephones(x,y,z,c,a=0):
    with local(x,y,z,a,.5):telephone(0,0,0,c)
def filing(x,y,c,a=0,n=4):
    with local(x,y,0,a):
        B(0,0,n*.17,.45,.55,n*.34,c,.01)
        for j in range(n):B(0,-.28,.17+j*.34,.4,.02,.3,c);B(0,-.3,.23+j*.34,.12,.03,.02,chrome);B(0,-.296,.12+j*.34,.12,.01,.05,bone)
def clock(u,z,r,rim,h=10,m=2,label=None,y=0,face=bone):
    with local(u,y,z):
        C(0,-.03,0,r,.06,rim,32,front=True);C(0,-.065,0,r*.88,.02,face,32,front=True)
        for i in range(12):
            a=i*pi/6;B(sin(a)*r*.74,-.08,cos(a)*r*.74,r*.04,.01,r*.13,ink,rot=(0,a,0))
        for ang,l,t in ((h*pi/6,.45,.06),(m*pi/6,.68,.04)):beam((0,-.088,0),(sin(ang)*r*l,-.088,cos(ang)*r*l),r*t,ink)
        if label:text(0,-.03,-r*1.4,label,r*.42,cream,'arialbd')
def radiator(x,y,a=0,n=9,c='c9c4b4'):
    with local(x,y,0,a):
        for i in range(n):B((i-(n-1)/2)*.085,0,.4,.062,.16,.62,c,.02)
        for z in (.16,.62):tube((-n*.045,0,z),(n*.045,0,z),.025,c)
def crt(x,y,z,a=0,s_=1,c='6b4a33',screen='6fb7c9'):
    with local(x,y,z,a,s_):
        B(0,0,.22,.56,.44,.44,c,.03);B(-.06,-.225,.23,.38,.02,.32,ink,.02);B(-.06,-.24,.23,.32,.012,.26,glowing(screen))
        for k in (.33,.24):C(.2,-.24,k,.028,.03,chrome,10,front=True)
        for q in (-1,1):tube((0,.05,.44),(q*.2,.05,.76),.006,chrome)
def crate(x,y,z,w=.4,h=.32,c='c78d4f',a=0):
    with local(x,y,z,a):
        B(0,0,.02,w,w,.03,c)
        for j in range(3):
            for q in (-1,1):B(0,q*w/2,.06+j*h/3,w,.02,h/3-.03,c);B(q*w/2,0,.06+j*h/3,.02,w,h/3-.03,c)
def openCase(x,y,a=0,c='4d2c22',lining='b8873a'):
    with local(x,y,0,a):
        B(0,0,.06,.46,1.15,.12,c,.03);B(0,0,.125,.39,1.06,.012,lining);B(-.36,0,.3,.06,1.15,.46,c,.02,rot=(0,-.35,0))
def persian(x,y,w,d,c,c2,c3):
    for i,(k,m) in enumerate(((0,c),(.12,c3),(.17,c),(.4,c2),(.45,c))):B(x,y,.014+i*.003,w-k,d-k,.008,m)
    for i in range(-2,3):
        for j in range(-1,2):
            if (i+j)%2==0:B(x+i*w*.13,y+j*d*.2,.032,.2,.2,.006,c3,rot=(0,0,pi/4));B(x+i*w*.13,y+j*d*.2,.036,.1,.1,.006,c2,rot=(0,0,pi/4))
    n=int(w/.06)
    for q in (-1,1):
        for i in range(n):B(x+(i+.5)*w/n-w/2,y+q*(d/2+.04),.01,.012,.09,.008,cream)
def roundRug(x,y,r,cols):
    for i,c in enumerate(cols):C(x,y,.012+i*.004,r*(1-i/len(cols)),.012,c,40)
def grand(x,y,a=0,c='14161c'):
    k=gloss(c)
    with local(x,y,0,a):
        pts=[(-.74,-.55),(.74,-.55),(.74,.1),(.62,.55),(.3,.85),(.12,1.3),(-.25,1.5),(-.62,1.35),(-.74,1)]
        n=len(pts)
        def slabp(z,h,m,f=1):emit([(px*f,py*f,z+q) for q in (0,h) for px,py in pts],[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
        slabp(.68,.27,k);slabp(.952,.006,gold,.93)
        for i in range(16):tube((-.6+i*.075,-.3,.965),(-.62+i*.03,1.1-max(0,i-6)*.07,.965),.003,chrome,4)
        with local(-.74,0,.96):
            v=[(0,-.5,0),(0,1,0),(.42,1.32,.78),(1.1,.75,1.0),(1.3,-.5,1.05)]
            emit(v+[(p[0],p[1],p[2]+.03) for p in v],[(0,1,2,3,4),(9,8,7,6,5)]+[(i,i+5,(i+1)%5+5,(i+1)%5) for i in range(5)],k)
        tube((.55,.1,.96),(.4,.15,1.42),.012,gold)
        B(0,-.68,.75,1.48,.3,.06,k);B(0,-.67,.8,1.26,.2,.03,bone)
        for i in range(36):
            if i%7 not in (2,6):B((i-17.5)*.035,-.63,.83,.018,.12,.03,ink)
        B(0,-.5,1.06,.7,.02,.22,k);B(.05,-.52,1.06,.24,.008,.18,bone)
        for px,py in ((-.6,-.4),(.6,-.4),(-.3,1.15)):C(px,py,.34,.05,.68,k,10,.07);C(px,py,.03,.04,.05,gold,10)
        B(0,-1.15,.46,.8,.34,.1,k,.03)
        for px in (-.33,.33):
            for py in (-1.27,-1.03):B(px,py,.21,.05,.05,.42,k)
def bottles(x,y,z,n,step=.1,a=0):
    with local(x,y,z,a):
        for i in range(n):
            u=(i-(n-1)/2)*step;c=gloss(pick(['6b3a1e','2f6b45','b0762d','8a2f2b','d6cfb6','355f7a']));h=U(.18,.25)
            C(u,0,h/2,.034,h,c,10);C(u,0,h+.045,.013,.1,c,8);C(u,0,h*.45,.036,h*.35,bone,10)
def neonLine(pts,c,r=.014,y=-.06):line([(px,y,pz) for px,pz in pts],r,neon(c) if isinstance(c,str) else c,6)
def neonRing(u,z,r,c,y=-.06,n=36,t=.014):hoop(u,y,z,r,t,neon(c),True,n)
def poster(u,z,w,h,bg_,ink_,title,sub='NASHVILLE',art='guitar',frame=ink,y=0,tilt=0):
    with local(u,y,z):
        if frame:B(0,-.012,0,w+.05,.024,h+.05,frame,rot=(0,tilt,0))
        B(0,-.028,0,w,.012,h,bg_,rot=(0,tilt,0))
        text(0,-.038,h*.36,title,min(h*.17,w*1.55/len(title)),ink_)
        text(0,-.038,-h*.4,sub,min(h*.08,w*1.4/len(sub)),ink_,'georgiab')
        if art=='guitar':
            C(-w*.05,-.038,-h*.17,w*.17,.01,ink_,20,front=True);C(0,-.038,-h*.02,w*.12,.01,ink_,20,front=True);beam((0,-.038,0),(w*.17,-.038,h*.24),w*.05,ink_,.01);C(-w*.02,-.045,-h*.08,w*.05,.008,bg_,14,front=True)
        elif art=='star':
            for q in range(5):
                a=q*tau/5;poly(list(reversed([(sin(a)*w*.3,cos(a)*w*.3-h*.03),(sin(a+.63)*w*.11,cos(a+.63)*w*.11-h*.03),(0,-h*.03),(sin(a-.63)*w*.11,cos(a-.63)*w*.11-h*.03)])),-.038,.01,ink_)
        elif art=='rings':
            for q in range(4):C(0,-.036-.003*q,-h*.03,w*(.34-.08*q),.008,ink_ if q%2==0 else bg_,24,front=True)
        elif art=='sun':
            C(0,-.04,-h*.12,w*.17,.01,ink_,20,front=True)
            for q in range(9):
                a=q*pi/8;beam((cos(a)*w*.21,-.038,-h*.12+sin(a)*w*.21),(cos(a)*w*.36,-.038,-h*.12+sin(a)*w*.36),w*.035,ink_,.008)
        elif art=='bars':
            for q in range(7):B((q-3)*w*.11,-.038,-h*.24+h*(.1+.16*abs(sin(q*1.7))),w*.07,.01,h*(.2+.32*abs(sin(q*1.7))),ink_)
        elif art=='boot':
            B(-w*.05,-.038,0,w*.18,.01,h*.3,ink_);B(w*.05,-.038,-h*.17,w*.36,.01,h*.1,ink_);B(-w*.1,-.038,-h*.24,w*.1,.01,h*.05,ink_)
def disc(u,z,r,m,label_,y=0,frame=None):
    """Framed award disc on a wall."""
    with local(u,y,z):
        if frame:B(0,-.02,-r*.25,r*2.5,.04,r*3.1,frame);B(0,-.044,-r*.25,r*2.3,.01,r*2.9,ink);B(0,-.055,-r*1.35,r*1.1,.012,r*.3,gold)
        C(0,-.065,0,r,.02,m,36,front=True)
        for q in (.55,.7,.85):hoop(0,-.077,0,r*q,.0035,ink if m is not shiny else slate,True,30)
        C(0,-.08,0,r*.33,.012,label_,20,front=True);C(0,-.088,0,r*.06,.01,ink,8,front=True)
def cable(pts,c=wire,r=.011):line([(a,b_,z) for a,b_,z in pts],r,c,6)
def fern(x,y,z,s_=.4,c=('37714a','598648','2c6753')):
    C(x,y,z-.02,.1,.14,brick,10,.13)
    for i in range(14):
        a=i*2.4;l=s_*U(.6,1);p=Vector((x,y,z+.05));m=p+Vector((cos(a)*l*.5,sin(a)*l*.5,l*.35));e=p+Vector((cos(a)*l,sin(a)*l,-l*U(.1,.6)))
        q=Vector((-sin(a),cos(a),0))*.035
        emit([p,m+q,e,m-q],[(0,1,2,3)],pick(c));emit([p,m-q,e,m+q],[(0,1,2,3)],pick(c))
def sconces(side,us,z=2.1,**k):
    with wall(side):
        for u in us:sconce(u,z,**k)
def rackUnit(x,y,z,n,a=0,w=.5):
    with local(x,y,z,a):
        B(0,0,n*.05+.03,w+.08,.42,n*.1+.08,walnut,.01)
        for j in range(n):
            zz=.07+j*.1;B(0,-.215,zz,w,.02,.09,pick([ink,iron,'59636b','8d2f2a','c0b9a5']))
            for q in range(5):C((q-2)*w*.14,-.235,zz,.016,.02,pick([chrome,cream]),8,front=True)
            B(w*.43,-.23,zz,.03,.01,.03,pick([coral,ice,lemon]))
def goboPanel(x,y,a,c,c2,w=1,h=1.5):
    with local(x,y,0,a):
        B(0,0,h/2+.05,w,.12,h,c,.02);B(0,-.065,h/2+.05,w-.12,.02,h-.12,c2)
        for i in range(4):
            for j in range(6):ball((i-1.5)*w*.2,-.078,h/2+.05+(j-2.5)*h*.14,.013,gold,n=1)
        for q in (-1,1):B(q*w*.4,0,.03,.08,.45,.06,ink)
def quilt(u,z,w,h,cols,n=4,y=0):
    m=max(2,round(n*h/w))
    B(u,y-.015,z,w+.08,.03,h+.08,cols[0])
    for i in range(n):
        for j in range(m):
            x=u+(i+.5)*w/n-w/2;zz=z+(j+.5)*h/m-h/2;k=w/n
            B(x,y-.034,zz,k-.01,.012,h/m-.01,cols[(i+j)%len(cols)])
            B(x,y-.042,zz,k*.52,.01,k*.52,cols[(i+j+2)%len(cols)],rot=(0,pi/4,0));B(x,y-.048,zz,k*.22,.01,k*.22,cols[(i+j+1)%len(cols)])
def cornerPlant(x,y,s_=1):plant(x,y,0,s_)
def barstool(x,y,c,m=None,h=.72):
    m=m or chrome
    C(x,y,.02,.19,.04,m,18);C(x,y,h/2,.03,h,m,10);hoop(x,y,.28,.15,.014,m,n=18);C(x,y,h,.18,.09,c,20,.17);C(x,y,h-.05,.185,.025,m,20)
def with_at(u,fn,*args):
    with local(u,0):fn(*args)
def scaled(fn,x,y,z,a,s_,*args,**k):
    with local(x,y,z,a,s_):fn(0,0,*args,**k)
