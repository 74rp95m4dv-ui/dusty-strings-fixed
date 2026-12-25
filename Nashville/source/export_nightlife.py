"""Collect the room lights, bands and guests from the Unreal project for the browser.
Plain Python 3 from the repository root. Run after export_walk.py. Writes nightlife.json.
People are [role, x, y, z, yaw] with metres in room space and degrees counterclockwise from +x.
Seated people have a sixth number, the seat height."""
import gzip,json,math,random,struct,sys,types
from pathlib import Path
sys.path[:0]=['MusicCity/Content/Python','MusicCity/Tools/Rooms']
sys.modules['unreal']=types.ModuleType('unreal')
import strip_plan as sp,venue_plan,gig,room_lights,broadway_lights as mood
r3=lambda v:round(v,2)
def load(name):
    data=gzip.decompress(Path('Nashville/walk/%s.gz'%name).read_bytes())
    nv,nf=struct.unpack_from('<II',data)
    rest=data[8+6*nv+16*nf:]
    n,=struct.unpack_from('<I',rest)
    meta=json.loads(rest[4:4+n]);extra=meta['plan']['grid']
    return meta,rest[4+n:len(rest)-extra[2]*extra[3]]
seats={p.stem:json.loads(p.read_text()) for p in Path('Nashville/work/seats').glob('*.json')}
out=dict(rooms={},broadway={})
# Shops, studios and offices. Homes stay private. Each person has a role and a spot, and "seat" after it means the nearest chair.
S,N,E,W=-90,90,0,180
seat='seat'
shops=dict(
 dottie=[('sit',1.75,-.2,seat),('mix',-.15,.98,N,.712),('browse',-2.1,-2.9,65),('sit',-.3,5.4,seat),('sit',7.95,-3.05,seat),('sit',-4.45,-1.4,seat)],
 guitars=[('strum',1.45,-.15,seat),('browse',.1,.9,N),('idle',-1.3,-1.1,20),('sit',-8.15,-2.2,seat),('strum',-7.1,3.3,seat),('browse',6.4,-2.2,60)],
 cafe=[('sit',-.55,.98,seat),('sit',1.35,.98,seat),('sit',-1.75,-1.62,seat),('sit',-1.75,-.38,seat),('strum',-2.6,1.65,-60,.725),('pour',.35,1.95,S),
  ('strum',-6.41,-.06,seat),('strum',-7.79,-1.44,seat),('sit',-8.93,-2.98,seat),('toast',-9.52,-3.76,seat),('sit',-7.2,-2.9,seat),('sit',-6.65,4.7,seat),('sit',5.91,-1.25,seat),('toast',4.84,-1.33,seat),('sit',8.35,-3.42,seat)],
 press=[('sit',.1,1.6,seat),('idle',.9,-.5,115),('strum',-6.65,-1.0,seat),('sit',-5.1,1.7,seat),('sit',5.25,4.75,seat),('browse',6.6,-2.3,60)],
 radio=[('sit',.05,1.45,seat),('bass',-.75,-1.1,60),('lead',8.6,-1.5,-60),('bass',7.4,-1.5,-60),('browse',-6.0,-2.0,120)],
 wheel=[('sit',0,1.85,seat),('sit',2.23,-.55,seat),('idle',1.35,-1.9,125),('browse',-6.2,-2.0,100),('idle',6.8,-2.4,60),('sip',-6.4,2.8,60)],
 hard=[('idle',2.3,.8,190),('idle',1.75,-1.2,140),('lead',7.4,-.9,-90),('idle',-7.0,-1.8,110)],
 agents=[('sit',-1.25,1.7,seat),('sit',1.35,1.7,seat),('idle',.05,-.35,100),('browse',7.0,-1.6,80),('sit',-8.35,-2.05,seat),('sit',-7.1,1.9,seat)],
 smoke=[('lead',.1,-.75,S),('bass',-1.0,-.35,-60),('beat',.05,2.12,S,.75),('sit',-6.65,-1.8,seat),('sit',5.42,-1.07,seat),('toast',5.98,.17,seat),('strum',8.53,4.44,seat),('toast',7.24,4.53,seat)],
 pawn=[('browse',.4,.4,N),('browse',-1.1,-1.8,170),('idle',.9,-2.9,130),('sit',6.7,4.1,seat),('sit',-7.85,-1.65,seat),('browse',6.2,-2.3,60)],
 vinyl=[('browse',-1.2,-1.6,N),('browse',.55,-.2,E),('idle',2.4,1.6,215),('lead',-9.4,-.8,E),('idle',-6.4,-1.5,180),('sip',-6.1,-.4,190),('browse',6.6,-2.2,70)],
 depot=[('sit',-2.02,-.2,W,.49),('sit',-1.48,-.9,E,.49),('sit',1.58,-.1,W,.49),('idle',.2,1.3,N),('idle',8.6,-1.5,100),('browse',10.6,.6,60),('idle',7.4,5.8,80)],
 freight=[('idle',.7,.3,150),('browse',-1.2,-.9,100),('idle',8.4,-1.2,120),('browse',-6.2,-2.0,100)],
 ridge25=[('mix',.35,.3,N),('strum',-2.3,-.85,E,.63),('lead',-3.2,7.0,-90),('bass',-4.6,7.4,-70),('idle',-6.2,-1.5,60)])
def open_floor(name,grid,plan):
    """Points in a shop with room for a person to stand."""
    x0,y0,nx,ny,step=plan['grid']
    clear=lambda i,j:not any(grid[(j+b)*nx+i+a] for a in (-3,0,3) for b in (-3,0,3))
    return [(x0+i*step,y0+j*step) for j in range(3,ny-3) for i in range(3,nx-3) if clear(i,j)]
for name,people in shops.items():
    data=gzip.decompress(Path('Nashville/walk/%s.gz'%name).read_bytes());nv,nf=struct.unpack_from('<II',data);rest=data[8+6*nv+16*nf:]
    n,=struct.unpack_from('<I',rest);plan=json.loads(rest[4:4+n])['plan'];floor=open_floor(name,rest[4+n:],plan)
    inside=lambda x,y:next((k for k,r in enumerate(plan['rooms']) if r[1]<=x<=r[3] and r[2]<=y<=r[4]),None)
    cast=[]
    for p in people:
        role,x,y,yaw=p[:4]
        if yaw==seat:
            off,x,y,top,a=min((math.hypot(q[0]-x,q[1]-y),*q) for q in seats[name]);assert off<.45,(name,p,off)
            cast.append([role,r3(x),r3(y),0,round(math.degrees(a)),r3(top)]);continue
        # Seats and the space behind a counter are inside the furniture. Everyone else moves to the nearest open floor of that room.
        if len(p)==4 and role not in ('pour','mix'):
            # Keep out of doorways and out of the first look into each room.
            away=[(*v[:2],1.75) for v in plan['views']]+[(*d[:2],.85) for d in plan['doors']]
            off,x,y=min((math.hypot(a-x,b-y),a,b) for a,b in floor if inside(a,b)==inside(*p[1:3]) and all(math.hypot(a-c,b-d)>r for c,d,r in away) and all(math.hypot(a-q[1],b-q[2])>.6 for q in cast))
            print(name,plan['rooms'][inside(x,y)][0],role,'moved',round(off,2)) if off>.5 else None
            assert off<2.6,(name,p,off);x,y=r3(x),r3(y)
        cast.append([role,x,y,0,yaw,*p[4:]])
    out['rooms'][name]=dict(cast=cast)
# The rooms without an extension keep the older lamps. The others carry theirs in the walk file.
for name in ('home00','home10','lease','ridge10'):
    if name in room_lights.rooms:out['rooms'].setdefault(name,{})['lights']=room_lights.rooms[name]
# Music venues: a band on stage, guests on about half of the seats, dancers by the stage and somebody pouring.
for name,(w,d,h,front,half,n,_,_) in venue_plan.plans.items():
    rng=random.Random(name)
    meta,grid=load(name)
    z=round(n*.16,2)
    def height(x,y):return grid[round((y+d)*10)*(20*w+1)+round((x+w)*10)]
    def open_(x,y,r=.3):
        return all(height(x+a*r,y+b*r)<9 for a in (-1,0,1) for b in (-1,0,1))
    cast=[]
    if name=='palace':cast+=[['bass',0,front+1.4,z,S],['bass',r3(-half*.35),front+1.65,z,S+12],['bass',r3(half*.35),front+1.65,z,S-12],['beat',0,front+4.4,r3(z+.28),S,.6]]
    else:
        cast+=[['bass',0,front+1.42,z,S],['bass',r3(-half*.42),front+1.65,z,S+12],['bass',r3(half*.62),front+1.65,z,S-14],['beat',0,r3(front+3.72),r3(z+.22),S,.6]]
    taken=[]
    def add(role,x,y,yaw,*height_):
        if any(math.hypot(x-a,y-b)<.62 for a,b in taken):return False
        taken.append((x,y));cast.append([role,r3(x),r3(y),0,round(yaw),*height_]);return True
    if name=='palace':
        chairs=[(side*(bank+i*.64),5.2-row*1.02,.525,math.pi/2) for row in range(16) for side in (-1,1) for bank in (1.58,7.22) for i in range(7)]
        chairs=[c for c in chairs if c[1]>-6.5 and abs(c[0])<9]
        count=38
    else:chairs=[c for c in seats[name] if abs(c[0])<w and abs(c[1])<d];count=11
    # Two or three people have found the rooms behind the hall.
    for _,x0,y0,x1,y1,_ in meta['plan']['rooms'][1:]:
        behind=[c for c in seats[name] if x0<c[0]<x1 and y0<c[1]<y1];rng.shuffle(behind)
        for x,y,top,yaw in behind[:3]:add(rng.choice(('sit','toast')),x,y,math.degrees(yaw),r3(top))
    rng.shuffle(chairs)
    for x,y,top,yaw in chairs[:count]:add('sit' if rng.random()<.6 or name=='palace' else 'toast',x,y,math.degrees(yaw),r3(top))
    # A row of stools marks each bar. The bartender stands 1.62 m past them.
    rows={}
    for x,y,top,yaw in seats[name]:
        if top>.7 and abs(x)<w and abs(y)<d:rows.setdefault((round(x,1),round(yaw,1)),[]).append(y)
    for (x,yaw),ys in rows.items():
        if len(ys)<5:continue
        ys.sort();a=1.62*round(math.cos(yaw))
        for q in (.3,.72):cast.append(['pour',r3(x+a),r3(ys[0]+(ys[-1]-ys[0])*q),0,round(math.degrees(yaw)+180)])
    dancers=0 if name=='palace' else 6
    tries=0
    while dancers and tries<4000:
        tries+=1
        x=rng.uniform(-half*.75,half*.75);y=rng.uniform(front-3.6,front-1.1)
        if abs(x)>.55 and open_(x,y) and add('dance',x,y,rng.choice((80,95,-85,-100))+rng.randint(-20,20)):dancers-=1
    guests=3
    while guests and tries<9000:
        tries+=1
        x=rng.uniform(-w+1,w-1);y=rng.uniform(-d+2,front-3.5) if name!='palace' else rng.uniform(-20,-14)
        if abs(x)>.9 and math.hypot(x-meta['views'][0][0],y-meta['views'][0][1])>3.6 and open_(x,y,.35) and add('sip',x,y,math.degrees(math.atan2(front-y,-x))):guests-=1
    assert len(cast)>12,(name,len(cast))
    out['rooms'][name]=dict(cast=cast)
# Lower Broadway keeps the Unreal line-up exactly.
for i,row in enumerate(sp.rows):
    code,_,_,w,d,h,*_=row
    fs=sp.floors(i);ox,oy,oz=sp.center(i)
    house,bar,far,left,right,door,gain=mood.ground[code]
    t=1 if code in ('421','419','420','408','409','401') else -1
    first=[(0,-d*.53,3.02,house,34),(0,d*.24,3.13,house,36),(t*w*.59,-.81,2.63,bar,30),(-t*w*.59,-.72,2.69,far,33),
           (-1.84,d-2.85,3.24,left,47),(1.95,d-2.44,3.31,right,48),(0,-d+1.45,2.87,door,20)]
    if h>6.5:first+=[(0,-d*.4,h-1.3,house,40),(0,d*.35,h-1.3,house,40)]
    levels=[[[r3(x),r3(y),r3(z),c,round(p*gain,1)] for x,y,z,c,p in first]]
    for k,(z,_,kind) in enumerate(fs[1:],1):
        mid=(fs[k-1][0]+z)/2
        stairs=[(1,-d-sp.END-.72,mid+2.24,'ffc077',26),(1,-d-.95,z+2.22,'ffdd9c',18)]
        if kind=='gallery':level=[(0,-d+1.62,z+2.4,far,18)]
        else:
            a,b,c,s_,e,g=mood.upstairs[code,k]
            level=[(0,-d*.54,z+2.89,a,41*g),(-w*.54,.34,z+2.82,b,41*g),(w*.51,-.56,z+2.79,c,46*g),(0,d*.54,z+3.08,s_,45*g),(-w*.54,d*.65,z+2.74,e,29*g)]
        levels.append([[r3(x),r3(y),r3(z_),c,round(p,1)] for x,y,z_,c,p in level+stairs])
    if len(fs)>1:levels[0].append([1,r3(-d-.9),2.35,'ffcb8e',21])
    cast=[[[role,r3((x-ox)/100),r3((oy-y)/100),r3((z-oz)/100),-yaw] for _,role,(x,y,z,yaw) in gig.ensemble(i,k)] for k in range(len(fs))]
    outside,inside=gig.trail(i)
    out['broadway'][code]=dict(lights=levels,cast=cast,
        trail=[[r3(x/100),r3(-y/100),r3(z/100)] for x,y,z in inside.pts],
        street=[[round(x/270,3),round(-y/270,3),round(z/270,3)] for x,y,z in outside.pts])
text=json.dumps(out,separators=(',',':'))
Path('Nashville/source/nightlife.json').write_text(text+'\n',newline='\n')
print(len(text)//1024,'KB',{k:len(v.get('cast',[])) for k,v in out['rooms'].items()})
