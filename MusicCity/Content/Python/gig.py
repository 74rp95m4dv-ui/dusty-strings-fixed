"""Night shift. Positions in cm in Unreal axes, positive Y is south."""
import math,random,bisect
from math import sin,cos,pi,atan2,sqrt,degrees,radians,hypot
import unreal as u
import strip_plan as sp
from gig_mesh import body
def lim(x):return min(1,max(0,x))
def smooth(x):
 x=lim(x);return x*x*(3-2*x)
class Marionette:
 def __init__(self,parts,material):
    self.parts=parts;self.mat=material;self.shown=False;self.seed=None
    self.mesh=[p.get_component_by_class(u.ProceduralMeshComponent) for p in parts]
    for c in self.mesh:
        c.set_mobility(u.ComponentMobility.MOVABLE)
        c.set_collision_enabled(u.CollisionEnabled.NO_COLLISION)
        c.set_cast_shadow(False)
 def hide(self):
    if self.shown:
        for p in self.parts:p.set_actor_hidden_in_game(True)
        self.shown=False
 def dress(self,seed,role):
    self.seed=seed;self.role=role
    self.scale=.913+(seed*37%126)*.001 if role not in ('bass','lead','drum') else .973+(seed%6)*.009
    self.shown=True
    meshes,self.width=body(seed,role)
    for j,(m,c,p) in enumerate(zip(meshes,self.mesh,self.parts)):
        m.build(c,self.mat)
        p.set_actor_scale3d(u.Vector(self.scale,self.scale,self.scale))
        p.set_actor_hidden_in_game(not m.p)
 def pose(self,t,x,y,z,yaw,motion=0,slope=0,phase=0):
    s=self.scale;angle=radians(yaw);co=cos(angle)*s;si=sin(angle)*s
    role=self.role;seed=self.seed
    def put(j,a,b,h,pitch=0,turn=0,roll=0):
        self.parts[j].set_actor_location_and_rotation(u.Vector(x+a*co-b*si,y+a*si+b*co,z+h*s),u.Rotator(roll,pitch,turn+yaw),False,True)
    def line(j,a,b,h,ex,ey,ez):
        dx,dy,dz=ex-a,ey-b,ez-h
        put(j,a,b,h,degrees(atan2(dz,hypot(dx,dy)))+90,degrees(atan2(dy,dx)))
    dance=role=='dance';play=role in ('lead','bass','drum','mix')
    beat=t*2*pi+seed*.68
    if dance:beat=t*pi*(1.32+.143*(seed%6))+seed*1.877
    slow=t*(1.38+.053*(seed%9))+seed*5.647
    step=phase if motion else slow
    if motion:step+=seed*1.741
    swing=sin(step);lift=cos(step)
    hip=84-5.8*motion-2.6*abs(lift)*motion
    shift=2.1*sin(slow)*(.8 if not motion else .21)
    if dance:hip=78+3.6*sin(beat*2);shift=10.8*sin(beat)
    if play:hip=81+1.84*cos(beat*2);shift=3.9*sin(beat)
    if role=='drum':hip=79+1.9*cos(beat*2);shift=2*sin(beat)
    sip=smooth((sin(slow*.72)-.43)*2.7) if role=='sip' else 0
    nod=3.2*cos(slow) if not play else 7.2*sin(beat*2)
    put(0,0,shift,hip,-motion*4,0,0)
    put(1,2+motion*3,shift,hip+62,nod+12*sip,(6 if play else 19)*sin(slow*.76),4*sin(beat) if dance else 0)
    for i,sg in enumerate((-1,1)):
        j=2+i*4
        # Two-link legs, foot arc on the swing phase, boot height adjusted to stair grade.
        ax=27*motion*swing*sg;ay=sg*(11+(9 if dance or play else 0));az=5+motion*max(0,lift*sg)*(14+9*abs(slope))+ax*slope
        if dance:ax=sg*10*cos(beat);az+=max(0,sg*cos(beat))*10
        if role=='drum':ax=29;ay=sg*22;az+=max(0,sg*sin(beat*2))*7
        ay0=shift+sg*9.4;dz=hip-az
        length=max(.1,hypot(ax,dz));bend=sqrt(max(0,41.65**2-(length*.5)**2))
        kx=ax*.5+dz*bend/length;ky=(ay+ay0)*.5;kz=(az+hip)*.5+ax*bend/length
        line(j,0,ay0,hip,kx,ky,kz)
        put(j+1,kx,ky,kz,degrees(atan2(ax-kx,kz-az)))
        sx,sy,sz=3+motion*3,shift+sg*(17*self.width+3),hip+42
        wx=11-24*sg*swing*motion+4*cos(slow+sg);wy=shift+sg*24;wz=hip-10+5*abs(swing)*motion
        if role=='sip' and sg==1:
            wx=33-13*sip;wy=shift+13-11*sip;wz=hip+24+27*sip
            put(10,wx+2,wy-3,wz,40*sip)
        if role=='browse' and sg>0:
            wx=34+11*sin(slow);wy=shift+sg*22;wz=hip+21+27*sin(slow)
        if role=='pour':
            wx=39+4*cos(slow);wy=shift+sg*(16+7*sin(slow));wz=hip+32+6*cos(slow*2)
            if sg==1:put(10,wx+3,wy,wz,-32+18*cos(slow))
        if dance:
            high=(seed+i)%3==0
            wx=24+16*sin(beat+sg*.7);wy=shift+sg*(34+12*cos(beat))
            wz=hip+(77 if high else 39)+13*cos(beat+sg)+9*sin(beat*2)
        if role=='mix':
            wx=42;wy=sg*(23+12*sin(beat));wz=hip+44+5*sin(beat*2+sg)
        if role in ('lead','bass'):
            wx=27;wy=shift+(-38-7*sin(beat*.5) if sg<0 else 8+6*cos(beat*2))
            wz=hip+(26 if sg<0 else 22+10*sin(beat*2))
        if role=='drum':
            wx=30+6*sin(beat*2+sg);wy=sg*(22+8*cos(beat));wz=hip+22+19*sin(beat*2+sg*1.6)
        dx,dy,dz=wx-sx,wy-sy,wz-sz
        length=max(.01,sqrt(dx*dx+dy*dy+dz*dz))
        if length>58:
            dx*=58/length;dy*=58/length;dz*=58/length;length=58
        # Bend elbows away from the ribs and below the wrists.
        vx,vy,vz=-.66,sg*.51,-.9
        dot=(vx*dx+vy*dy+vz*dz)/(length*length)
        vx-=dot*dx;vy-=dot*dy;vz-=dot*dz
        f=sqrt(max(0,29.5**2-.25*length**2))/max(.01,sqrt(vx*vx+vy*vy+vz*vz))
        ex=sx+.5*dx+vx*f;ey=sy+.5*dy+vy*f;ez=sz+.5*dz+vz*f
        line(j+2,sx,sy,sz,ex,ey,ez);line(j+3,ex,ey,ez,sx+dx,sy+dy,sz+dz)
    if role in ('lead','bass'):put(10,18,shift,hip+19,0,0,7+3*sin(beat))
    if role in ('lead','drum'):put(11,0,0,0)
class Track:
 def __init__(self,pts):
    self.pts=pts;self.ts=[0.]
    for a,b in zip(pts,pts[1:]):
        self.ts.append(self.ts[-1]+max(.15,math.dist(a,b)/131))
    self.duration=self.ts[-1]
 def sample(self,t):
    t=t%self.duration
    i=bisect.bisect_right(self.ts,t)-1
    a=self.pts[i];b=self.pts[i+1]
    u0=(t-self.ts[i])/(self.ts[i+1]-self.ts[i])
    dx,dy,dz=[b[j]-a[j] for j in range(3)]
    yaw=degrees(atan2(dy,dx))
    if i and t-self.ts[i]<.24:
        prev=self.pts[i-1];old=degrees(atan2(a[1]-prev[1],a[0]-prev[0]))
        yaw=old+((yaw-old+180)%360-180)*smooth((t-self.ts[i])/.24)
    return (*(p+u0*(q-p) for p,q in zip(a,b)),yaw,1,dz/max(.01,hypot(dx,dy)),t*2*pi*1.03)
def trail(i):
    code,_,_,w,d=sp.rows[i][:5]
    x,sign=sp.doors[i]
    turn=1 if x<-9900 else -1
    def sidewalk(offset,r):return x+turn*offset,1485-sign*r,47
    # Each street walker enters the same address that receives them indoors.
    outside=Track([sidewalk(0,827),sidewalk(0,561),sidewalk(133,513),sidewalk(652,505),sidewalk(673,585),sidewalk(127,594),sidewalk(0,622),sidewalk(0,827)])
    fs=sp.floors(i)
    D=d*100
    if code in ('422','416B'):p=[(276,-D+35,0),(276,-D+397,0),(52,-D+397,0),(37,0,0)]
    else:p=[(-34,D+98,0),(-34,D-118,0),(-38,-112,0)]
    if len(fs)>1:
        p.extend([(-37,D-126,0),(-18,D+115,0)])
        for j in range(1,len(fs)):
            z=fs[j-1][0]*100;end=fs[j][0]*100;mid=(z+end)/2
            p.extend([(-18,D+215,z),(-18,D+740,mid),(-18,D+855,mid),(224,D+855,mid),(224,D+740,mid),(224,D+215,end),(224,D+98,end),(39,D+98,end),(34,D-128,end)])
            if fs[j][2]!='gallery':p.extend([(43,92,end),(-42,82,end)])
            else:p.append((-35,D-132,end))
            if j<len(fs)-1:p.append((-18,D+115,end))
        rev=[(a+(39 if a<100 else -41),b,c) for a,b,c in reversed(p)]
        p.extend(rev)
    else:p.extend([(52,-115,0),(43,D+94,0)])
    return outside,Track(p)
def ensemble(i,k):
    code,_,_,w,d,h,*_=sp.rows[i]
    height,title,kind=sp.floors(i)[k]
    origin=sp.center(i)
    people=[]
    def add(role,x,y,yaw,z=0):
        uid=2000+i*200+k*40+len(people)
        people.append((uid,role,(origin[0]+x*100,origin[1]-y*100,origin[2]+100*(height+z),yaw)))
    if kind=='gallery':
        for j in [-1,1]:add('sip',j*1.08,-d+2.09,-90+j*21)
        return people
    if code=='410':
        for t in [-1,1]:
            for j in [-3.2,1.34,4.08]:add('browse',t*(w-1.1),j+.22*t,90-t*90)
        if k==0:add('pour',0,d-.77,90)
        return people
    if code=='401' or kind=='kitchen':
        if k==0:
            for y in [-2.28,1.27,3.12]:add('pour',w-1.02,y,180)
        for y in [-3.72,-.4,2.86]:
            add('sip',1.33,y,168)
            add('sip',-.64,y+.37,14)
        if kind=='kitchen':add('pour',1.1,d-1.73,90)
        return people
    roof=kind=='roof'
    if k==0:
        x=-.81 if code in ('422','416B') else 0
        z=.48 if h<5 else .73
        add('lead',x,d-2.73,90,z)
        add('bass',x+1.48,d-2.38,109,z)
        add('drum',x-.27,d-.83,90,z)
        add('bass',x-1.56,d-2.21,63,z)
    elif roof and code in ('411','412','422','409','419'):
        add('lead',-w+2.15,d-2.12,4,.241)
        add('bass',-w+1.99,d-3.42,14,.241)
        add('drum',-w+.8,d-2.33,2,.241)
    elif kind=='dj':add('mix',0,d-1,90)
    elif kind in ('band','saloon','sports','suits','boat'):
        add('lead',0,d-2.29,90,.35)
        if kind!='boat':
            add('drum',-.32,d-.83,90,.35)
            add('bass',1.59,d-1.95,108,.35)
            if w>4.2:add('bass',-1.83,d-2.08,68,.35)
    t=1 if k==0 and code in ('421','419','420','408','409') else -1
    for a in ([1,-1] if code=='411' and k==0 else [t]):
        for j in (-1,1):
            add('pour',a*(w-(1.38 if roof else 1.02)),j*(1.7 if k else 2.43),180 if a==1 else 0)
    if roof:
        for j in (-1,1):
            add('sip',j*.69,d-1.32,-90+j*30)
            add('sip',w-2.28,j*2.53,12 if j==1 else -22)
        if w<4.06:
            add('dance',.72,1.3,120);add('dance',.69,.22,-100)
        else:
            for j in (-1,1):
                add('dance',j*.73,1.63,90+j*31)
                add('dance',j*.87,.43,-92-j*18)
        return people
    # Keep the through aisle open and put dancers in the open patches by the stage.
    if k==0:
        if code!='411':
            for j in range(3):
                yy=-d+2.58+j*(2*d-7.72)/2
                add('sip',-t*(w-2.18),yy,0 if t==1 else 180)
        else:
            for j in [-1,1]:add('sip',j*2.56,-4.32,90-j*90)
    else:
        for j in [-1,1]:add('sip',w-2.32,j*3.15,0)
    edge=d-4.21
    for j in (-1,1):
        if w>=4.35 or j!=t:
            offset=.82 if w<4.35 else (1.26 if w>5 else .91)
            add('dance',j*offset,edge-.14*j,99+j*20)
            add('dance',j*offset,edge-1.28-.11*j,-89-j*25)
        if w>5.12:
            add('dance',j*1.89,edge-2.36,128 if j==1 else 53)
            add('dance',j*1.32,edge-3.54,-90-j*28)
            add('sip',j*1.85,-3.3,90+j*65)
    return people
class Crowd:
 def __init__(self,world):
    self.t=0.;self.frame=0
    self.paths=[trail(i) for i in range(14)]
    self.cast={(i,k):ensemble(i,k) for i in range(14) for k in range(len(sp.floors(i)))}
    # Play rebuilds the Blueprint class, so a lookup by class finds nothing there. Use the labels.
    obs={a.get_actor_label():a for a in u.GameplayStatics.get_all_actors_of_class(world,u.Actor) if a.get_class().get_name().startswith('BP_Part')}
    mat=u.load_asset('/Game/Night/M_Cast')
    self.pool=[Marionette([obs['Gig%02d_%02d'%(i,j)] for j in range(12)],mat) for i in range(52)]
    self.active={}
    u.log('GIG READY '+str(len(self.pool)))
 def roster(self,site,story):
    t=self.t
    cast=[]
    if site is None:
        for i in range(16):
            sign=(-1 if i%2 else 1)
            lane=-1 if (i//2)%2 else 1
            x=-12600+((t*(116+i%3*11)*lane+369*i+50)%5720)
            cast.append((860+i,'walk',(x,1485-sign*(449 if lane<0 else 549),47,0 if lane==1 else 180,1,0,t*(5.67+i%3*.5)+i)))
        for i,(x,s) in enumerate(sp.doors):
            if i%2==0:
                cast.append((900+i,'sip',(x+158,1485-s*621,47,91*s)))
    else:
        cast.extend(self.cast[site,story])
        fs=sp.floors(site)
        if story>0 and fs[story][2]=='gallery':cast.extend(self.cast[site,0])
        if story==0 and len(fs)>1 and fs[1][2]=='gallery':cast.extend(self.cast[site,1])
    for i,(street,room) in enumerate(self.paths):
        if site!=None and i!=site:continue
        period=street.duration+room.duration
        n=max(2,round(period/10.5))
        for j in range(n):
            sec=(t+period*j/n+3.413*i)%period
            uid=i*32+j
            if site is None and sec<street.duration:
                cast.append((uid,'walk',street.sample(sec)))
            elif site==i and sec>=street.duration:
                x,y,z,yaw,motion,grade,phase=room.sample(sec-street.duration)
                ox,oy,oz=sp.center(i)
                cast.append((uid,'walk',(ox+x,oy+y,oz+z,yaw,1,grade,phase)))
    return cast
 def update(self,site,story,dt,eye=None,load=2):
    self.t+=min(.09,dt);self.frame+=1
    cast=self.roster(site,story)
    if eye is not None:cast=[item for item in cast if item[1]!='walk' or abs(item[2][2]+145-eye.z)<525]
    # Nobody walks through the camera.
    if eye is not None:cast=[item for item in cast if abs(item[2][2]+145-eye.z)>180 or hypot(item[2][0]-eye.x,item[2][1]-eye.y)>(115 if item[1]=='walk' else 58)]
    desired={uid for uid,_,_ in cast}
    for uid in list(self.active):
        if uid not in desired:
            guy=self.active.pop(uid);guy.hide();self.pool.append(guy)
    for uid,role,coords in cast:
        guy=self.active.get(uid)
        if guy is None:
            if load<=0 or not self.pool:continue
            guy=self.pool.pop()
            guy.dress(uid,role);self.active[uid]=guy;load-=1

        guy.pose(self.t,*coords)
 def tick(self,ride,dt):
    k=ride.info()[3] if ride.inside else 0
    self.update(ride.index if ride.inside else None,k,dt,ride.eye)

