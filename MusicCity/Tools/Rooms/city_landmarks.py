"""New upper storeys and rooftop landmarks for the main city, so no two shops share a face.
Blender 5.3: --python Tools/Rooms/city_landmarks.py -- room=strip halls     Metres; places.py is in 2.7 m units.
Each piece is drawn with x 0 at the shop's middle, y 0 at its front wall (street is -y) and true heights."""
from pathlib import Path
src=Path(__file__).resolve().parent
exec((src/'broadway_fronts.py').read_text(encoding='utf-8-sig').replace("exec(base.split","src=Path(__file__).resolve().parent;exec(base.split").split('def f428')[0])
import places
WIN='ffd9a1'   # lit at night, swapped for dark glass in the 1990 daylight map
def window(x,z,w,h,fr,kind='sash',y=0,sill=None):pane(x,z,w,h,fr,WIN,kind,y,sill)
def face(w,z0,z1,c,d=.5):B(0,.05-d/2,(z0+z1)/2,w,d,z1-z0,c);B(0,.3,z1+.05,w+.1,1.2,.12,c)
F=-.45   # outer face of the new storey
def moon(x,y,z,r,c,d=.5):
    o=[(x+cos(a)*r,z+sin(a)*r) for a in [pi*.32+i*(pi*1.36)/22 for i in range(23)]];k=[(x+r*.42+cos(a)*r*.86,z+sin(a)*r*.86) for a in [pi*.36+i*(pi*1.28)/22 for i in range(23)]]
    for i in range(22):P([o[i],o[i+1],k[i+1],k[i]],y,d,c)
    return o,k
def Agents(w):   # talent bookers: mid-century fins and a giant rotary telephone
    face(w,7.1,12.3,'e9dfc8')
    for i in range(int(w/.46)):B(-w/2+(i+.5)*w/int(w/.46),F-.12,9.7,.1,.26,5.0,['1f6f78','c98a2a'][i%2])
    for x in (-2.6,0,2.6):window(x,9.6,1.7,2.5,'c98a2a','round',F-.22)
    B(0,F-.2,12.35,w+.2,.7,.22,'1f6f78')
    k=gloss('b8262e');emit([(sx*a,2.2+sy*b_,z) for z,a,b_ in ((12.45,2.1,1.5),(14.0,1.35,.9)) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],k)
    C(0,1.0,13.2,.92,.24,cream,32,front=True);C(0,.84,13.2,.34,.12,'b8262e',20,front=True)
    for q in range(10):a=.5+q*.53;C(cos(a)*.64,.84,13.2+sin(a)*.64,.13,.08,ink,12,front=True)
    for s_ in (-1,1):B(s_*.9,2.2,14.2,.3,.8,.5,k,.06);C(s_*1.75,2.2,14.75,.62,.6,k,20,.5)
    tube((-1.7,2.2,15.05),(1.7,2.2,15.05),.27,k,14);line([(2.1+.12*cos(q*1.3),2.2+.12*sin(q*1.3),14.4-q*.075) for q in range(26)],.04,ink,5)
def Rose(w):   # velvet cabaret: heart-topped windows and a neon rose
    face(w,8.0,14.8,'8f1f45')
    for i in range(int(w/.7)):
        for j in range(9):
            x=-w/2+(i+.5+(j%2)*.5)*.7
            if x<w/2-.3:B(x,F-.02,8.4+j*.72,.44,.08,.44,pick(['a32a54','7d183a']),.03,rot=(0,pi/4,0));ball(x+.35 if x+.35<w/2 else x,F-.04,8.4+j*.72,.045,gold,n=1)
    for x in (-1.95,0,1.95):
        window(x,10.9,1.15,2.7,'f0b8c8','arch',F-.06);[C(x+q*.36,F-.1,12.5,.4,.12,'f0b8c8',18,front=True) for q in (-1,1)]
        for q in (-1,1):[C(x+q*(.72+.05*j),F-.14,10.9,.07,2.5,['c8315f','a32a54'][j%2],8) for j in range(3)]
    B(0,F-.15,14.75,w+.2,.7,.26,gold)
    for q,r in enumerate((1.75,1.35,.95,.55)):
        for e in range(5):a=e*tau/5+q*.63;C(cos(a)*r*.5,1.2-.12*q,17.2+sin(a)*r*.5,r*.56,.2,['c2183c','e0304f','c2183c','ff6a80'][q],16,front=True)
    for q,r in enumerate((1.78,1.2,.62)):hoop(0,.7-.1*q,17.2,r,.05,pink if q%2==0 else coral,True,30)
    tube((0,1.3,14.8),(0,1.3,15.6),.12,'2f7a45')
    for s_ in (-1,1):P([(s_*a,b_) for a,b_ in ((.1,15.0),(1.1,15.0),(1.9,15.7),(1.0,15.9),(.3,15.5))],1.3,.16,'2f8a4a')
def Stag(w):   # hunting lodge: half-timber and a great antlered head
    face(w,7.2,12.3,'ecd9b0');t='4a2a18'
    for x in (-w/2+.15,-1.25,1.25,w/2-.15):B(x,F-.04,9.75,.28,.14,5.1,t)
    for z in (7.35,8.5,11.0,12.2):B(0,F-.04,z,w,.14,.24,t)
    for s_ in (-1,1):beam((s_*1.35,F-.05,8.6),(s_*(w/2-.25),F-.05,10.9),.2,t,.12);beam((s_*(w/2-.25),F-.05,8.6),(s_*1.35,F-.05,10.9),.2,t,.12)
    window(0,9.75,1.9,2.1,t,'factory',F-.05)
    B(0,F-.3,12.4,w+.3,.9,.2,t);k='7a4526';y=.7   # stag, set clear of the guitar on the left
    with local(1.0,y,12.5,0,1.25):
        P([(-.62,.1),(.62,.1),(.5,1.2),(.36,1.7),(-.36,1.7),(-.5,1.2)],0,.7,k);B(0,-.32,1.55,.62,.62,.78,k,.12);B(0,-.72,1.32,.4,.44,.46,'a5693c',.08);B(0,-.96,1.42,.24,.06,.16,ink,.03)
        for s_ in (-1,1):
            ball(s_*.2,-.62,1.74,.06,ink,n=1);P([(s_*a,b_) for a,b_ in ((.32,1.85),(.95,2.1),(.85,1.75),(.4,1.62))],0,.1,k)
            pts=[(s_*.18,0,1.9),(s_*.6,-.05,2.5),(s_*1.25,-.1,2.95),(s_*1.45,-.15,3.7),(s_*1.3,-.2,4.3)];[tube(a,b_,.1-.012*q,'e9d6a8',9) for q,(a,b_) in enumerate(zip(pts,pts[1:]))]
            for a,b_ in (((.6,2.5),(.35,3.4)),((1.25,2.95),(.9,3.9)),((1.4,3.4),(2.0,3.9)),((1.0,2.78),(1.75,2.75))):tube((s_*a[0],-.08,a[1]),(s_*b_[0],-.15,b_[1]),.075,'e9d6a8',8,.02)
def Blue(w):   # late-night jazz: midnight tile, portholes and a golden saxophone
    face(w,8.4,16.0,'142f55')
    for i in range(int(w/.52)):
        for j in range(14):B(-w/2+(i+.5)*w/int(w/.52),F-.02,8.7+j*.53,w/int(w/.52)-.03,.05,.5,gloss(pick(['1d4a7c','183f6c','235690','142f55'])))
    for x,z in ((-1.9,10.4),(1.9,10.4),(-1.9,13.6),(1.9,13.6),(0,12.0)):window(x,z,1.6,1.6,chrome,'round',F-.06)
    for x in (-w/2+.12,w/2-.12):B(x,F-.12,12.2,.2,.2,7.4,neon('44b8ff'))
    B(0,F-.15,16.05,w+.2,.7,.24,chrome);g=metal('e0a83a');y=.4
    pts=[(1.35,21.6),(.75,21.9),(.45,21.4),(.35,20.0),(.25,18.6),(.05,17.6),(-.6,17.0),(-1.3,17.3),(-1.55,18.1),(-1.75,19.0)];rs=[.09,.1,.13,.18,.25,.34,.42,.46,.52,.8]
    for a,b_,r0,r1 in zip(pts,pts[1:],rs,rs[1:]):tube((a[0],y,a[1]),(b_[0],y,b_[1]),r0,g,16,r1);ball(b_[0],y,b_[1],r1*.98,g) if r1<.6 else None
    hoop(-1.77,y,19.05,.78,.07,g,False,24);B(1.55,y,21.5,.5,.14,.2,ink,.04)
    for q in range(6):C(.36-.03*q,y-.26-.02*q,20.6-q*.44,.13,.1,cream,12,front=True);tube((.62,y-.1,20.7-q*.44),(.3,y-.2,20.6-q*.44),.03,g)
    tube((0,y,16.1),(0,y,17.3),.12,gun)
    for x,z in ((2.3,18.4),(2.7,20.2)):ball(x,y,z,.3,neon('44b8ff'),.5,.75);tube((x+.25,y,z),(x+.25,y,z+1.2),.05,neon('44b8ff'));beam((x+.25,y,z+1.2),(x+.75,y,z+.95),.12,neon('44b8ff'))
def PaperMoon(w):   # publisher: the upper storey is a shelf of giant books
    face(w,7.2,12.5,'3a2a24');x=-w/2+.1;i=0
    cols=['a8322a','1f5f63','e0a030','2a3a6a','efe0c0','6a2f4a','3f7a5a','c8602a']
    while x<w/2-.5:
        t=min(U(.75,1.05),w/2-.1-x);h=U(4.1,4.9);c=cols[i%8];B(x+t/2,F-.12,7.45+h/2,t-.05,.42,h,c,.07);k=gold if c!='efe0c0' else '6a2f4a'
        for z in (8.0,8.15,7.0+h-.15,7.0+h):B(x+t/2,F-.35,z+.1,t-.12,.03,.06,k)
        if i%2:window(x+t/2,9.6,t*.55,1.9,k,'shop',F-.26)
        else:star(x+t/2,F-.36,9.6,.24,.04,k);[B(x+t/2,F-.35,10.4+q*.22,t*.5,.03,.07,k) for q in range(3)]
        x+=t;i+=1
    B(0,F-.2,7.3,w+.1,.8,.2,'5a3a28');B(0,F-.1,12.6,w+.2,.8,.24,'5a3a28')
    o,k=moon(-.3,.6,15.6,2.5,'fff0c8',.45);line([(a,.32,b_) for a,b_ in o+k[::-1]+o[:1]],.05,lemon,6);tube((-.6,.6,12.6),(-.6,.6,13.4),.12,gun)
    tube((1.5,.6,16.9),(1.5,.6,15.6),.02,gun);star(1.5,.5,15.1,.62,.2,lemon);C(-1.75,.34,16.1,.16,.04,ink,14,front=True);line([(-1.35+.1*q,.34,14.6-.12*sin(q*.7)) for q in range(6)],.05,ink,5)
def Verse(w):   # coffee house: burlap and roaster drums under a steaming cup
    face(w,7.4,11.3,'a87a4a')
    for i in range(int(w/.36)):B(-w/2+(i+.5)*w/int(w/.36),F-.03,9.35,.3,.08,3.8,pick(['b98a56','9a6c3e','c69a66']))
    for x in (-3.5,0,3.5):C(x,F-.14,9.3,1.35,.3,metal('b8693d'),32,front=True);window(x,9.3,1.9,1.9,'5a2f1a','round',F-.28);[C(x+cos(q*pi/4)*1.17,F-.31,9.3+sin(q*pi/4)*1.17,.07,.06,gun,8,front=True) for q in range(8)]
    with local(-1.2,4.2,11.2):   # behind the ROASTERY gable
        C(0,0,.25,2.6,.2,cream,36,2.8);C(0,0,1.75,1.25,2.7,cream,32,2.0);C(0,0,3.06,1.85,.06,'4a2414',32);hoop(0,0,3.1,1.98,.09,cream,n=36);line([(1.7+1.15*sin(q*pi/10),0,2.6-q*.18) for q in range(11)],.2,cream,10)
        C(0,-1.63,1.8,.62,.1,'2f7a5a',20,front=True)
        for s_ in (-.8,0,.8):line([(s_+.28*sin(q*.75),0,3.4+q*.27) for q in range(11)],.11,glowing('f4ead8'),8)
def Strings(w):   # guitar shop: fretboard storey and a banjo
    face(w,7.1,12.4,'3a1f14')
    for i in range(8):B(-w/2+.35+i*(w-.7)/7,F-.06,9.75,.1,.08,5.1,chrome)
    for i in range(6):   # strings run across the frets
        tube((-w/2,F-.16,7.75+i*.8),(w/2,F-.16,7.75+i*.8),.028+.006*i,metal('d9b060'),6)
    for i in (1,3,5):x=-w/2+.35+(i+.5)*(w-.7)/7;C(x,F-.05,9.75,.3,.08,'f4ead8',18,front=True)
    for i in (0,2,4,6):x=-w/2+.35+(i+.5)*(w-.7)/7;window(x,9.75,.78,2.5,'d9b060','tall',F-.18)
    B(0,F-.1,12.5,w+.2,.8,.24,'d9b060')
    with local(-2.4,.9,14.4):   # banjo
        C(0,0,0,1.55,.4,'f7efdc',34,front=True);hoop(0,-.12,0,1.58,.12,chrome,True,34);[C(cos(q*pi/8)*1.72,-.1,sin(q*pi/8)*1.72,.08,.3,gold,8,front=True) for q in range(16)]
        B(0,-.05,3.2,.36,.22,3.6,'5a2f1a');B(0,-.05,5.3,.62,.2,.8,'5a2f1a',.05);[tube((s_*.3,-.05,5.1+q*.35),(s_*.62,-.05,5.1+q*.35),.05,chrome) for s_ in (-1,1) for q in (0,1)];[tube(((q-1.5)*.08,-.24,-.6),((q-1.5)*.07,-.2,5.0),.014,chrome,4) for q in range(4)];B(0,-.26,-.6,.5,.1,.1,'5a2f1a');C(0,0,-1.75,.1,.6,gun,8)
def shopTop(w,cols,fr):
    face(w,7.0,10.6,cols[0])
    for j,c in enumerate(cols[1:]):line([(-w/2+.02,F-.03,7.3+j*.42),(-.6,F-.03,7.3+j*.42),(w/2-.02,F-.03,9.0+j*.42)],.19,c,4)
    B(0,F-.12,10.7,w+.2,.7,.22,fr)
def Vinyl(w):   # record shop: racing stripes and a disc on the turntable
    shopTop(w,['f0e2c4','e0532f','e89a2f','1f7f83','2a2a4a'],'2a2a4a')
    for x in (-2.3,2.0):window(x,9.3 if x<0 else 8.3,1.3,1.3,'2a2a4a','round',F-.24)
    y=.8;C(0,y,13.0,2.2,.24,gloss('14161c'),44,front=True);[hoop(0,y-.13,13.0,r,.02,'596070',True,40) for r in (1.95,1.65,1.35,1.05)];C(0,y-.15,13.0,.8,.06,'e0532f',28,front=True);C(0,y-.19,13.0,.09,.05,cream,10,front=True)
    hoop(0,y-.05,13.0,2.28,.05,ice,True,44);C(2.7,y-.1,14.9,.3,.5,chrome,16,front=True);line([(2.7,y-.4,14.9),(2.3,y-.4,13.6),(1.35,y-.35,12.6)],.07,chrome);B(1.2,y-.36,12.45,.4,.16,.24,ink)
def Pawn(w):   # 1990 pawnshop: iron-barred windows and the three gold balls
    face(w,7.0,10.6,'6f6a3a')
    for x in (-2.2,0,2.2):window(x,8.8,1.3,2.0,'d8b84a','sash',F-.05);[tube((x+(q-1.5)*.36,F-.32,7.7),(x+(q-1.5)*.36,F-.32,9.9),.035,gun,6) for q in range(4)]
    B(0,F-.12,10.7,w+.2,.7,.22,'d8b84a');g=metal('e8b83a');tube((0,.7,10.7),(0,.7,15.4),.1,gun);tube((-1.7,.7,14.6),(1.7,.7,14.6),.08,gun)
    for x,z in ((-1.7,13.4),(1.7,13.4),(0,12.2)):tube((x,.7,14.6),(x,.7,z),.05,gun);ball(x,.7,z-.2,.82,g,n=3)
def Dottie(w):   # Dottie Mae's tracking room: a tape machine the size of a car
    y=1.6;B(0,y+.3,10.9,8.6,.7,4.2,'e8806a',.2);B(0,y-.1,10.9,8.1,.14,3.7,'f0e6cf',.1)
    for s_ in (-1,1):
        x=s_*2.15;C(x,y-.3,11.5,1.62,.12,chrome,40,front=True);C(x,y-.24,11.5,1.2 if s_<0 else .85,.2,'5a2c1c',36,front=True);C(x,y-.4,11.5,.5,.12,'e8806a' if s_<0 else '1f8a88',24,front=True)
        for q in range(3):a=q*tau/3+.4;C(x+cos(a)*1.02,y-.38,11.5+sin(a)*1.02,.33,.06,'f0e6cf',18,front=True)
        hoop(x,y-.38,11.5,1.66,.045,neon('ff8a6a') if s_<0 else ice,True,36);tube((s_*3.2,y+.4,8.6),(s_*3.2,y+.4,9.2),.12,gun)
    line([(-3.3,y-.3,10.4),(-2.2,y-.3,9.4),(-.7,y-.3,9.45),(.7,y-.3,9.45),(2.2,y-.3,9.4),(3.3,y-.3,10.4)],.05,'5a2c1c',6);B(0,y-.32,9.55,1.5,.3,.55,gun,.05)
    for q in (-1,1):C(q*.42,y-.32,12.3,.3,.12,cream,20,front=True);beam((q*.42,y-.4,12.15),(q*.42+.16*q,y-.4,12.5),.04,'c8302a')
    ball(0,y-.34,11.6,.14,coral)
def Radio(w):   # an enormous studio microphone
    x=5.0;y=3.2;m=chrome;C(x,y,10.7,1.3,.3,gun,24);C(x,y,11.6,.16,1.8,m,12)
    for q in (-1,1):line([(x,y,12.4),(x+q*1.35,y,12.9),(x+q*1.35,y,14.3)],.1,m)
    B(x,y,14.4,2.1,1.2,3.0,m,.3);C(x,y,15.9,1.05,1.2,m,28,front=True);[B(x,y-.62,13.3+q*.36,1.9,.08,.16,gun) for q in range(8)];B(x,y-.66,14.6,.16,.1,3.1,m);B(x,y-.7,13.0,1.5,.1,.5,'c8302a');[neonArcs(x+s_*1.6,y-.3,15.2,s_) for s_ in (-1,1)]
def neonArcs(x,y,z,s_):
    for r in (.6,1.1,1.6):line([(x+s_*cos(a)*r,y,z+sin(a)*r) for a in [-.75+i*.15 for i in range(11)]],.06,coral,6)
def Wheel(w):   # Big Wheel Records
    x=-5.6;y=1.6;z=15.9;hoop(x,y,z,2.7,.2,'8a4a22',True,40);hoop(x,y,z,2.86,.1,gun,True,40);C(x,y,z,.5,.6,'8a4a22',20,front=True);C(x,y-.32,z,.26,.1,gold,14,front=True)
    for q in range(12):a=q*pi/6;tube((x,y,z),(x+cos(a)*2.65,y,z+sin(a)*2.65),.11,'c07a3a',8);ball(x+cos(a)*2.72,y-.24,z+sin(a)*2.72,.12,warm)
def HardCountry(w):   # a ten-gallon hat on the tower
    y=6;z=27.0;C(0,y,z,.01,.01,ink);k='d8c09a'
    pts=[(cos(a)*4.6,y+sin(a)*3.4,z+.9*abs(cos(a))**2) for a in [i*tau/32 for i in range(32)]];inn=[(cos(a)*2.1,y+sin(a)*1.7,z+.1) for a in [i*tau/32 for i in range(32)]]
    emit(pts+inn,[(i,(i+1)%32,(i+1)%32+32,i+32) for i in range(32)]+[(i+32,(i+1)%32+32,(i+1)%32,i) for i in range(32)],k)
    top=[(cos(a)*1.55,y+sin(a)*1.15,z+3.1+.45*abs(sin(a))-.2*abs(cos(a))) for a in [i*tau/32 for i in range(32)]];emit(inn+top+[(0,y,z+2.7)],[(i,(i+1)%32,(i+1)%32+32,i+32) for i in range(32)]+[(i+32,(i+1)%32+32,64) for i in range(32)],k)
    bnd=[(cos(a)*2.13,y+sin(a)*1.73,z+q) for q in (.15,.75) for a in [i*tau/32 for i in range(32)]];emit(bnd,[(i,(i+1)%32,(i+1)%32+32,i+32) for i in range(32)],'a8281c');star(0,y-1.8,z+.5,.5,.14,gold);line(pts+pts[:1],.07,lemon,6)
def Smokehouse(w):   # copper pig weathervane on the steeple
    y=1.2;z=21.6;k=metal('c4703a');tube((0,y,20.6),(0,y,z),.07,gun);[tube((-1.0 if q else 0,y,z-.5),(1.0 if q else 0,y,z-.5),.04,gun) for q in (1,)]
    ball(0,y,z+.75,1.05,k,.55,.72);ball(1.05,y,z+.95,.55,k,.7);C(1.62,y,z+.85,.01,.01,k);tube((1.4,y,z+.85),(1.72,y,z+.85),.24,k,14);[P([(.85+q*.3,z+1.3),(1.1+q*.3,z+1.3),(.95+q*.3,z+1.72)],y,.1,k) for q in (0,1)];[B(x,y,z+.02,.26,.3,.6,k) for x in (-.6,.55)];line([(-1.0-.05*q,y+.12*sin(q*1.4),z+.95+.1*cos(q*1.4)+.05*q) for q in range(8)],.05,k,6)
def Depot(w):   # clock cupola
    y=2.4;B(0,y,12.8,2.6,2.6,2.6,'efe3c6');[B(a*1.3,y+b_*1.3,12.9,.24,.24,2.8,'2f6a54') for a in (-1,1) for b_ in (-1,1)];B(0,y,14.25,3.2,3.2,.24,'2f6a54')
    clock(0,13.1,.95,'2f6a54',9,3,y=y-1.3);C(0,y,15.1,1.5,1.5,metal('5fa08a'),8,.35);C(0,y,16.2,.3,.8,'efe3c6',10);C(0,y,16.8,.42,.5,metal('5fa08a'),10,.05);tube((0,y,17),(0,y,18.1),.04,gold)
    for s_ in (-1,1):tube((s_*6.6,1.0,5.2),(s_*6.6,1.0,10.6),.1,gun);B(s_*6.6+.7,.9,10.2,1.5,.08,.34,'c8302a');B(s_*6.6+1.2,.85,10.2,.2,.03,.34,cream);C(s_*6.6,.8,10.2,.18,.12,coral if s_<0 else neon('5fe08a'),12,front=True)
shops=[Agents,Rose,Stag,Blue,PaperMoon,Verse,Strings,Vinyl,Pawn,Dottie,Radio,Wheel,HardCountry,Smokehouse,Depot]
only=arg('only').split(',') if arg('only') else None
if __name__=='__main__' and 'preview' not in sys.argv:
    for fn in shops:
        k=fn.__name__
        if only and k not in only:continue
        x,y,W,D,H,*_=places.sites['Vinyl' if k=='Pawn' else k];R=k;begin('Landmark '+k)
        with local(x*2.7,(y-D/2)*2.7,0):fn(W*2.7-.04);B(0,1,8,.02,.02,.02,gloss('31516a'))
        finish();b.ops.object.select_all(action='DESELECT')
        parts=[o for o in s.objects if o.type in ('MESH','FONT') and not o.name.startswith('Landmark_')]
        for o in parts:o.select_set(True)
        b.context.view_layer.objects.active=next(o for o in parts if o.type=='MESH')
        b.ops.object.convert(target='MESH');b.ops.object.join();obj=b.context.object;obj.name='Landmark_'+k
        for slot in obj.material_slots:
            m=slot.material
            if m.name.startswith('Paint_'):continue
            p=m.node_tree.nodes['Principled BSDF'].inputs;e=p['Emission Color'].default_value
            col=''.join('%02x'%round((1.055*v**(1/2.4)-.055)*255) for v in m.diffuse_color[:3])
            tag='Paint_'+col+('_lit' if m.name.startswith(('Neon','Incand','Occup','Shade')) else '_metal' if p['Metallic'].default_value>.5 else '_gloss' if p['Roughness'].default_value<.3 else '')
            slot.material=palette.setdefault(tag,b.data.materials.get(tag) or b.data.materials.new(tag))
        print('LANDMARK',k,len(obj.data.vertices),len(obj.material_slots),flush=True)
    b.ops.export_scene.fbx(filepath=str(out/'CityLandmarks.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
    b.ops.wm.save_as_mainfile(filepath=str(out/'CityLandmarks.blend'))
