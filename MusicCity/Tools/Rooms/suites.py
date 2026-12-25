"""Floor plans, doorways and lamps for places with several rooms. Units are metres.

suite(name,rooms,doors) lists rooms as (label,x0,y0,x1,y1,height). The first is the street-door room.
Leave .5 between neighbouring rooms. Doors sit on the line midway between two rooms.
Every wall, tile and panel is cut at a doorway, so finishes need no special cases.
A room design runs inside room(n): the origin is the middle of its floor and wall() uses its size."""
plans_={}
extra={}
openings=[]
lamps=[]
stands={}
now=0
def suite(name,rooms,doors):plans_[name]=(rooms,doors)
def way(x,y,ax,w=1.15,h=2.25,style='case',c=walnut,fr=cream,swing=1,hinge=1):
    """ax: the axis the wall runs along. swing: which side an open leaf stands, along local y."""
    return dict(x=x,y=y,ax=ax,w=w,h=h,style=style,c=c,fr=fr,swing=swing,hinge=hinge)
def inside(name):
    def keep(fn):extra.setdefault(name,[]).append(fn);return fn
    return keep
# ---- cut boxes at doorways
_box,_emit,_text=B,emit,text
def B(x,y,z,w,d,h,c,r=0,rot=None):
    if min(w,d,h)<=0:return
    if isinstance(rot,tuple) and not any(rot):rot=None
    if not openings:return _box(x,y,z,w,d,h,c,r,rot)
    if rot:return None if gone(basis@Vector((x,y,z))) else _box(x,y,z,w,d,h,c,r,rot)
    m=basis.to_3x3()
    if any(sum(abs(m[i][j])>1e-4 for j in (0,1,2))!=1 for i in (0,1,2)):return _box(x,y,z,w,d,h,c,r)
    p=basis@Vector((x,y,z));q=[sum(abs(m[i][j])*k for j,k in enumerate((w,d,h)))/2 for i in (0,1,2)]
    lo=[p[i]-q[i] for i in (0,1,2)];hi=[p[i]+q[i] for i in (0,1,2)]
    cuts=[o for o in openings if all(lo[i]<o[1][i]-1e-4 and hi[i]>o[0][i]+1e-4 for i in (0,1,2))]
    if not cuts:return _box(x,y,z,w,d,h,c,r)
    parts=[(lo,hi)]
    for a,e in cuts:
        rest=[]
        for l,u in parts:
            if not all(l[i]<e[i]-1e-4 and u[i]>a[i]+1e-4 for i in (0,1,2)):rest.append((l,u));continue
            l=list(l);u=list(u)
            for i in (0,1,2):
                if l[i]<a[i]:rest.append((list(l),[a[i] if k==i else u[k] for k in (0,1,2)]));l[i]=a[i]
                if u[i]>e[i]:rest.append(([e[i] if k==i else l[k] for k in (0,1,2)],list(u)));u[i]=e[i]
        parts=rest
    with world():
        for l,u in parts:_box(*[(l[i]+u[i])/2 for i in (0,1,2)],*[u[i]-l[i] for i in (0,1,2)],c)
@contextmanager
def world():
    global basis
    old=basis;basis=Matrix.Identity(4)
    try:yield
    finally:basis=old
def gone(p):return any(all(a[i]<p[i]<e[i] for i in (0,1,2)) for a,e in openings)
def emit(v,f,c,r=0):
    if openings and len(v)!=8:
        n=len(v)
        if gone(basis@Vector([sum(p[i] for p in v)/n for i in (0,1,2)])):return
    _emit(v,f,c,r)
def text(x,y,z,*a,**k):
    if not (openings and gone(basis@Vector((x,y,z)))):_text(x,y,z,*a,**k)
_poly=poly
def poly(points,y,d,c):
    n=len(points)
    if not (openings and gone(basis@Vector((sum(p[0] for p in points)/n,y,sum(p[1] for p in points)/n)))):_poly(points,y,d,c)
# ---- rooms
def span(x0,y0,x1,y1):
    global WL,WR,WF,WB,CX,CY,LX,LY
    WL,WR,WF,WB=x0,x1,y0,y1;CX,CY=(x0+x1)/2,(y0+y1)/2;LX,LY=x1-x0,y1-y0
@contextmanager
def room(n):
    global now
    _,x0,y0,x1,y1,tall=plans_[R][0][n]
    w,d=x1-x0,y1-y0;old=now;now=n
    span(-w/2,-d/2,w/2,d/2)
    try:
        with local((x0+x1)/2,(y0+y1)/2):yield w,d,tall
    finally:span(-3.3,-4.3,3.4,2.6);now=old
def shine(x,y,z,c='ffd3a0',power=12,reach=6):
    p=pos(x,y,z);lamps.append([now,round(p.x,2),round(p.y,2),round(p.z,2),c,power,reach])
def stand(x,y,yaw=0,tilt=-6):
    """Where you arrive when you jump to this room. Yaw 0 looks along +y, 90 along +x, 180 back toward the street."""
    p=pos(x,y,0);stands[now]=[round(p.x,2),round(p.y,2),yaw,tilt]
def clear_doors(name):
    openings.clear()
    for d in plans_[name][1]:
        q=(d['w']/2+.05,.72) if d['ax']=='x' else (.72,d['w']/2+.05)
        openings.append(((d['x']-q[0],d['y']-q[1],.022),(d['x']+q[0],d['y']+q[1],d['h']+.05)))
def door_list(name):return [[d['x'],d['y'],d['ax'],d['w']] for d in plans_[name][1]]
def hang_doors(name):
    openings.clear()
    for d in plans_[name][1]:doorway(**d)
def doorway(x,y,ax,w,h,style,c,fr,swing,hinge):
    F=.66
    with local(x,y,0,0 if ax=='x' else pi/2):
        B(0,0,.006,w+.08,F-.04,.02,c)
        if style=='vault':fr=c=gun
        for s_ in (-1,1):
            B(s_*(w/2+.03),0,h/2,.06,F,h+.04,fr)
            for q in (-1,1):
                B(s_*(w/2+.09),q*F/2,h/2,.17,.05,h+.02,fr);B(s_*(w/2+.09),q*(F/2+.02),h/2,.06,.04,h,fr)
                B(s_*(w/2+.09),q*F/2,.13,.2,.08,.26,fr)
        B(0,0,h+.03,w+.12,F,.06,fr)
        for q in (-1,1):B(0,q*F/2,h+.12,w+.36,.06,.2,fr);B(0,q*(F/2+.02),h+.24,w+.46,.12,.05,fr)
        if style in ('arch','drape'):
            n=14;k=min(.55,w*.5) if style=='arch' else .2
            for i in range(n):
                a,e=pi*i/n,pi*(i+1)/n;p=[(-cos(a)*w/2,h-k+sin(a)*k),(-cos(e)*w/2,h-k+sin(e)*k)]
                poly([p[0],p[1],(p[1][0],h+.02),(p[0][0],h+.02)],0,F-.02,fr)
        if style=='drape':
            for s_ in (-1,1):
                for q in (-1,1):
                    for i in range(3):
                        u=s_*(w/2+.02-i*.05);C(u,q*(F/2+.07+.02*(i%2)),1.55+h*.12,.045,h-1.1,c,8,.035);C(u+s_*.03,q*(F/2+.07),.5,.05,1.0,c,8,.03)
                    B(s_*(w/2),q*(F/2+.08),1.02,.2,.1,.06,gold)
            for q in (-1,1):
                tube((-w/2-.25,q*(F/2+.08),h+.02),(w/2+.25,q*(F/2+.08),h+.02),.025,gold)
        elif style=='beads':
            for i in range(int(w/.07)):
                u=(i+.5)*.07-w/2
                for k in range(3):ball(u,0,h-.05-k*.09,.024,pick([gloss('d9742e'),gloss('e8b04a'),gloss('2f7f78'),gold]),n=1)
                tube((u,0,h),(u,0,h-.27),.004,ink,4)
        elif style in ('leaf','steel','glass','barn'):
            if style=='barn':
                u=hinge*(w+.12);y_=swing*(F/2+.09)
                B(hinge*w*.5,y_,h+.16,w*2.3,.04,.07,gun)
                for i in range(6):B(u+(i-2.5)*(w+.1)/6,y_,h/2+.03,(w+.1)/6-.01,.05,h,c)
                for z in (.2,h/2,h-.12):B(u,y_+swing*.04,z,w+.1,.04,.13,fr)
                beam((u-w/2+.05,y_+swing*.04,.26),(u+w/2-.05,y_+swing*.04,h/2-.06),.1,fr,.03)
                for s_ in (-1,1):C(u+s_*w*.34,y_+swing*.03,h+.16,.08,.04,gun,14,front=True)
            else:
                u=hinge*(w/2+.02);y_=swing*(F/2+w/2)
                if style=='glass':
                    B(u,y_,h/2,.02,w-.16,h-.3,glass)
                    for z in (.09,h-.06):B(u,y_,z,.05,w,.16,c)
                    for q in (-1,1):B(u,y_+q*(w/2-.05),h/2,.05,.09,h,c)
                else:
                    B(u,y_,h/2,.05,w-.02,h-.04,c)
                    if style=='steel':B(u,y_,h*.7,.062,w*.35,h*.24,glass);B(u,y_,.16,.06,w-.08,.26,chrome)
                    else:
                        for z,k in ((.5,.62),(h*.66,h*.44)):
                            for q in (-1,1):B(u,y_+q*w*.22,z,.066,w*.34,k,c);B(u,y_+q*w*.22,z,.078,w*.26,k-.1,c)
                for q in (-1,1):ball(u+q*.055,y_+swing*(w/2-.1),1.02,.035,gold if style!='steel' else chrome,n=1)
        elif style=='vault':
            for i in range(10):
                for s_ in (-1,1):ball(s_*(w/2+.09),-swing*(F/2+.05),.2+i*(h-.2)/9,.028,chrome,n=1)
            u=hinge*(w/2+.12);y_=swing*(F/2+w/2+.06)
            B(u,y_,h/2+.04,.2,w,h,gun,.03);B(u-hinge*.12,y_,h/2+.04,.05,w-.16,h-.16,chrome,.02)
            for i in range(4):
                for q in (.3,):tube((u-hinge*.06,y_+swing*(w/2-.1),.45+i*.45),(u-hinge*.06,y_+swing*(w/2+.09),.45+i*.45),.035,chrome)
            with local(u-hinge*.19,y_,1.1,pi/2):
                hoop(0,0,0,.2,.018,chrome,True,24)
                for q in range(3):a=q*pi/3;tube((-cos(a)*.24,0,-sin(a)*.24),(cos(a)*.24,0,sin(a)*.24),.014,chrome)
                C(0,0,.0,.06,.09,gold,14,front=True);C(0,0,.42,.1,.05,ink,20,front=True)
# ---- ceilings with a shape
def barrel(c,spring,rise,ribs=0,rib=None,n=18,along='y'):
    """A curved ceiling. Give hull the height of its crown so the end walls reach it."""
    W,D=(LX,LY) if along=='y' else (LY,LX)
    with local(CX,CY,0,0 if along=='y' else pi/2):
        pts=[(-cos(pi*i/n)*(W/2+.02),spring+sin(pi*i/n)*rise) for i in range(n+1)]
        for a,e in zip(pts,pts[1:]):
            m=((a[0]+e[0])/2,0,(a[1]+e[1])/2);L=sqrt((a[0]-e[0])**2+(a[1]-e[1])**2)
            q=Vector((e[0]-a[0],0,e[1]-a[1])).to_track_quat('X','Z')
            B(*m,L+.03,D+.1,.06,c,0,q)
        for j in range(ribs):
            y=-D/2+(j+.5)*D/ribs
            for a,e in zip(pts,pts[1:]):beam((a[0]*.985,y,a[1]-.05),(e[0]*.985,y,e[1]-.05),.16,rib or c,.2)
    return pts
def gable(c,eave,ridge,along='y',rafters=0,rc=None,boards_=None):
    W,D=(LX,LY) if along=='y' else (LY,LX)
    with local(CX,CY,0,0 if along=='y' else pi/2):
        for s_ in (-1,1):
            a=Vector((s_*(W/2+.1),0,eave));e=Vector((0,0,ridge));u=e-a;q=u.to_track_quat('X','Z');m=(a+e)/2
            if boards_:
                n=max(3,int(u.length/.2))
                for i in range(n):p=a+u*(i+.5)/n;B(*p,u.length/n-.008,D+.1,.06,pick(boards_),0,q)
                B(m.x+s_*.03,0,m.z+.06,u.length,D+.1,.05,c,0,q)
            else:B(*m,u.length+.04,D+.1,.08,c,0,q)
            for j in range(rafters):
                y=-D/2+(j+.5)*D/rafters;beam((a.x*.97,y,eave-.03),(0,y,ridge-.09),.1,rc or walnut,.16)
        B(0,0,ridge-.1,.16,D,.2,rc or c)
