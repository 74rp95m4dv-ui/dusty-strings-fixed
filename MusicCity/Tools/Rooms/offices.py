# designs
"""Music Row offices: Paper Moon, Big Wheel, Hard Country and the Booking Line."""
suite('press',[('Library',-3.3,-4.3,3.4,2.6,3.7),('Writer room: Hymn',-8.4,-4.3,-3.8,-.4,3.0),('Writer room: Neon',-8.4,.1,-3.8,4.0,3.0),('Catalogue vault',3.9,-4.3,9.4,-.2,3.2),('Garden parlour',3.9,.3,9.4,5.4,3.9)],
 [way(-3.55,-3.35,'y',1.05,2.3,'leaf','365e58','5a3424',1,-1),way(-5.6,-.15,'x',1.05,2.2,'leaf','7a2f3d','5a3424',1,1),way(3.65,-3.35,'y',1.1,2.3,'vault','5a3424','c9983f',-1,-1),way(6.2,.05,'x',1.3,2.35,'arch','5a3424','c9983f')])
def upright(x,y,a=0,s_=.72):
    scaled(keyboard,x,y,0,a,s_)
@inside('press')
def writers_hymn():
    # A Music Row bungalow bedroom turned writing room: porch swing, upright and a wall of first drafts.
    with room(1) as (w,d,t):
        hull('d9c7a0',t,walnut,'efe5cd',{'left':'365e58'});planksFloor(['8a5a36','9a6842','7c4f30'],.16,'x');beadboard('365e58','efe5cd',.95);trim('efe5cd',t,0,.13);motif('8fa183','c9983f',1.15,2.75,.4,('front','right'))
        with wall('left') as L:win(0,1.85,1.6,1.4,'efe5cd','dusk',(3,1),True,'c9983f')
        with wall('front') as L:
            for i in range(24):B(-1.8+(i%8)*.3,-.03,2.5-(i//8)*.38,.21,.008,.3,pick([bone,'f3d98a','e6d9bd']),0,(0,U(-.1,.1),0));many(4,lambda k:B(-1.8+(i%8)*.3,-.038,2.58-(i//8)*.38-k*.055,.14-.03*(k%2),.004,.008,ink))
            hungGuitar(1.2,1.3,'c98236',False,.55);hungGuitar(1.75,1.3,'5a2c1a',False,.55)
        scaled(keyboard,1.95,.3,0,-pi/2,.7)
        with local(-1.55,.35,0,pi/2):   # porch swing
            B(0,0,.42,1.7,.55,.05,'8a5a36',.01);many(7,lambda i:B(0,.27,.52+i*.07,1.7,.03,.055,'8a5a36'));B(0,0,.48,1.6,.5,.09,'7a2f3d',.03);[line([(q*.8,-.2,.45),(q*.8,0,1.6),(q*.8,.0,t)],.012,gold) for q in (-1,1)];[line([(q*.8,.25,.9),(q*.8,0,1.6)],.012,gold) for q in (-1,1)];B(-.5,.1,.63,.4,.14,.32,'e8b04a',.05,(.2,0,0));B(.45,.1,.63,.4,.14,.32,'365e58',.05,(.2,0,0))
        roundTable(-.35,.4,.32,.5,'5a3424');pages(-.33,.42,.52,.3,4);mug(-.52,.32,.52,'7a2f3d');chair(-.55,1.35,.1,'8a5a36','windsor','c9983f');roundRug(.05,.35,1.15,['7a2f3d','e6d9bd','365e58','c9983f']);acoustic(-1.85,1.45,0,.7,'a8562a')
        pendant(.1,.4,2.15,t,'365e58','drum',.27);shine(.1,.4,1.95,'ffd6a0',13,5);shine(-1.8,.2,1.8,'ffb080',5,3);stand(1.2,-1.2,-32,-9)
@inside('press')
def writers_neon():
    # The late-night co-write: midnight walls, a neon chorus and a beat-up leather couch.
    with room(2) as (w,d,t):
        hull('2a2145',t,'2a1c18','1b1635',{'back':'3b2458'});carpet('43306b','584085',.42,'dot');wedges(['3b2458','2a2145','4a2f6e'],.5,t-.2,.5,('left',));trim('1b1635',t,.12,0)
        with wall('back') as L:
            neonLine([(-1.9+i*.1,2.25+.28*sin(i*.62)*(.4+.6*sin(i*.17))) for i in range(39)],'ff4295',.018);neonSign(0,2.72,'sing it again',.3,ice);many(4,lambda i:disc(-1.35+i*.9,1.55,.22,[gold,shiny,chrome,gold][i],['7a2f3d','e8b04a','2f7f88','43306b'][i],-.02,ink))
        sofa(0,1.35,'7a3f22',0,.85);roundTable(0,.25,.45,.4,gloss('1b1635'),gold);pages(.1,.3,.42,.2,3);bottles(-.2,.2,.42,2);B(.2,.05,.43,.3,.2,.02,ink,.006)
        with local(1.8,-.35,0,-pi/2):desk(0,0,1.5,.6,'2a1c18','5a3424',0,.74);B(0,.12,1.05,.62,.04,.38,ink);B(0,.095,1.05,.57,.01,.33,glowing('4a2f8a'));many(14,lambda i:B(-.24+i*.037,.085,1.03,.02,.008,.05+.2*abs(sin(i*.9)),glowing(['ff4295','44d0e8'][i%2])));B(0,-.1,.785,.8,.2,.04,cream,.008);many(9,lambda i:B(-.36+i*.09,-.07,.81,.025,.12,.02,ink));nearfields(0,.05,0,.62)
        chair(1.0,-.35,pi/2+pi-pi,'43306b','office');acoustic(-1.8,.6,0,.6,'1f6f72')
        with wall('left') as L:many(2,lambda i:hungGuitar(-.55+i*.75,1.25,['a8291f','e6d2a0'][i],True,.55,-.12))
        tasselRug(-.1,.1,2.4,1.9,'5a2458','e8b04a','2a2145');shine(0,1.2,2.3,'ff6ab0',11,4.5);shine(-.2,-.3,2.5,'b79aff',9,4.5);shine(1.7,-.35,1.6,'7fd4ff',5,3);stand(-1.2,-1.1,-14+30,-6)
@inside('press')
def catalogue():
    # Fireproof vault with every contract, lead sheet and lacquer since 1951 on rolling stacks.
    with room(3) as (w,d,t):
        hull('8f9a94',t,'4a4a44','a5aea8');slabFloor(gloss('70766f'),'565a54',1.2,None);trim('4f5a55',t,.14,.08)
        with wall('right') as L:shelving(L-.1,2.7,8,'4f5a55',lambda j,z,w_,h:tapes(j,z,w_,h) if j%3 else boxes(j,z,w_,h),.36,'3a423e')
        with wall('front') as L:
            with local(-1.05,0):shelving(3.1,2.7,8,'4f5a55',lambda j,z,w_,h:boxes(j,z,w_,h,('c9a66b','e6d9bd','8fa183')) if j%2 else tapes(j,z,w_,h),.36,'3a423e')
        for k in range(2):   # rolling stacks with wheels
            with local(.35+k*1.35,.75,0,0):
                B(0,0,1.15,.55,1.9,2.3,'5f6d66',.01);B(0,-.96,1.15,.5,.02,2.1,'73827a');hoop(0,-1.03,1.15,.19,.018,gun,True,24);[beam((-cos(q*pi/3)*.18,-1.03,1.15-sin(q*pi/3)*.18),(cos(q*pi/3)*.18,-1.03,1.15+sin(q*pi/3)*.18),.018,gun) for q in range(3)];B(0,-.98,1.85,.3,.01,.2,bone);text(0,-.99,1.85,['A-L','M-Z'][k],.12,ink)
                many(6,lambda j:many(9,lambda i:B(-.285,-.82+i*.2,.24+j*.36,.012,.16,.28,pick(['c9a66b','e6d9bd','7a2f3d','365e58'])))) 
        desk(-1.25,.95,1.3,.62,'4f5a55','8a5a36',0,.76);bankerLamp(-1.65,1.05,.79);pages(-1.1,.9,.79,.1,6)
        with wall('back') as L:clock(1.3,2.45,.2,gun,12,0);B(-1.75,-.04,1.95,1.05,.06,.7,'c9983f');text(-1.75,-.08,2.1,'1,204',.22,'2a1c18','georgiab');text(-1.75,-.08,1.83,'SONGS IN PRINT',.09,'2a1c18','georgiab')
        for x in (-1.3,1.2):B(x,-.6,t-.05,.22,2.2,.06,gun);B(x,-.6,t-.09,.15,2.1,.02,cool)
        shine(-1.2,-.5,2.8,'e8f2ff',12,5.5);shine(1.3,-1.0,2.8,'e8f2ff',10,5);shine(-1.5,1.0,1.4,'ffd29a',5,3);stand(-.9,-.7,62,-7)
@inside('press')
def parlour():
    # Signing parlour in a glass conservatory: a green piano, palms, a tiled floor and a dawn garden.
    with room(4) as (w,d,t):
        hull('e6e0cc',t,'5a5a50',None);hexFloor('efe8d6','365e58',.2,4);gable('2f4f49',2.75,t-.05,'x',0,'2f4f49')
        for q in (-1,1):   # glazed roof bars
            for i in range(9):x=-w/2+(i+.5)*w/9;beam((x,q*(d/2),2.78),(x,0,t-.14),.05,cream,.05);
        for q in (-1,1):
            a=atan2(t-2.8,d/2)
            B(0,q*d/4,(2.72+t)/2-.06,w,sqrt((d/2)**2+(t-2.8)**2),.02,glowing('6fa9c4'),0,(-q*a,0,0))
        for k in ('back','right'):
            with wall(k) as L:
                n=int(L/1.05)
                for i in range(n):
                    u=(i+.5)*L/n-L/2;B(u,-.03,1.6,L/n-.08,.04,2.1,glowing('8fc4c8'))
                    many(7,lambda q:C(u+U(-.4,.4),-.055,U(.7,1.5),U(.1,.24),.012,pick(['3f7a52','5a9460','2f6048','7aa86a']),9,front=True));C(u,-.06,2.4,L/n*.42,.012,glowing('a9d4d0'),24,front=True)
                    B(u-L/n/2+.0,-.08,1.4,.09,.1,2.8,cream);B(u,-.08,1.55,.03,.05,2.1,cream);B(u,-.08,1.95,L/n,.05,.03,cream)
                B(0,-.08,.28,L,.14,.56,'365e58');B(0,-.12,.57,L,.24,.05,cream)
        grand(1.0,.55,-.7,'1f5a4c')
        with local(-1.4,.9):   # signing table
            C(0,0,.37,.06,.72,gold,12);C(0,0,.03,.34,.05,gold,24);C(0,0,.75,.62,.04,gloss('efe8d6'),36);pages(-.15,.05,.77,.2,5);tube((.18,-.05,.785),(.34,.06,.82),.009,gold);C(.3,.25,.82,.05,.1,glass,10);C(.12,.3,.86,.06,.18,gloss('365e58'),14);[ball(.12+U(-.09,.09),.3+U(-.09,.09),1.0+U(0,.09),.05,pick(['e8a0a8',cream,'e8b04a']),n=1) for _ in range(8)]
        chair(-1.4,1.9,0,'c98a9a','club','efe8d6');chair(-2.15,.35,1.9,'c98a9a','club','efe8d6')
        for x,y,s_ in ((-2.35,2.15,1.35),(2.35,2.1,1.5),(2.35,-1.95,1.3),(-2.35,-1.0,1.0)):plant(x,y,0,s_)
        for i in range(4):fern(-1.9+i*1.25,-1.9 if i%2 else 1.7,2.75,.4);tube((-1.9+i*1.25,-1.9 if i%2 else 1.7,2.8),(-1.9+i*1.25,-1.9 if i%2 else 1.7,3.3),.006,ink)
        with wall('left') as L:many(6,lambda i:framed(-1.5+(i%3)*.95,-.05,2.05-(i//3)*.0+(.0 if i<3 else -9),.7,.95,['8d2f2a','c9983f','365e58'][i%3],['NO.1','GOLD','SONG'][i%3]) if i<3 else None)
        shine(0,.2,2.7,'fff0d4',18,6.5);shine(1.8,1.5,2.1,'bfe6df',10,5);shine(-1.6,-1.4,2.2,'ffd9a8',8,4.5);stand(-.5,-2.0,14,-6)
suite('wheel',[('Front office',-3.3,-4.3,3.4,2.6,3.6),('Listening room',3.9,-4.3,9.9,.8,3.4),("Tailor's shop",-8.8,-4.3,-3.8,.2,3.2),('Penthouse bar',-8.8,.7,-3.8,5.6,3.3)],
 [way(3.65,-3.5,'y',1.1,2.3,'beads','5a2c17','c9803d'),way(-3.55,-3.75,'y',1.0,2.3,'case','5a2c17','c9803d'),way(-5.4,.45,'x',1.2,2.4,'drape','b5422a','c9803d')])
@inside('wheel')
def bigears():
    # Playback theatre: a sunken lounge, wall-size horns and a ribbon of supergraphics.
    with room(1) as (w,d,t):
        cols=['e8b04a','d9742e','b5422a','6e2436'];hull('5a2c17',t,walnut,'3a1c12');carpet('b5422a','c9582e',.34,'dot');trim('3a1c12',t,.14,.1)
        for k in ('left','right','front'):
            with wall(k) as L:
                n=int(L/.5);many(n,lambda i:[B((i+.5)*L/n-L/2,-.05-.04*q,1.95,L/n-.03-q*.11,.05,1.9-q*.12,['7a3d1f','8a4a22','9a5628'][q],.02) for q in range(3)])
        with wall('back') as L:   # horn loudspeakers flanking the reel machine
            for i,c in enumerate(cols):B(0,-.03,2.85-i*.16,L,.03,.155,c)
            for q in (-1,1):
                B(q*2.1,-.45,.75,1.25,.9,1.5,'4a2717',.03);C(q*2.1,-.91,.72,.48,.04,ink,36,front=True);C(q*2.1,-.93,.72,.36,.04,'8a5a36',32,front=True);C(q*2.1,-.95,.72,.13,.04,gold,20,front=True)
                for r in range(5):B(q*2.1,-.35-.12*r,1.9,.5+.18*r,.12,.22+.11*r,['e8b04a','d9742e','b5422a','6e2436','4a2717'][r],.02)
                B(q*2.1,-.9,1.9,.95,.02,.42,ink)
            scaled(reels,0,-.32,.0,0,1.0,0,1,'6e2436');B(0,-.3,.0+1.52,1.2,.5,.06,'4a2717',.01);trophy(-.35,-.3,1.55);trophy(0,-.3,1.55,None,1.3);trophy(.35,-.3,1.55)
        for r,(y,n) in enumerate(((.2,3),(-.95,4))):
            for i in range(n):
                with local((i-(n-1)/2)*1.05,y-.0,0,pi):B(0,0,.22,.86,.84,.3,'4a2717',.05);B(0,-.05,.42,.62,.7,.18,['d9742e','e8b04a'][r],.06);B(0,.33,.72,.84,.22,.66,['d9742e','e8b04a'][r],.08);[B(q*.37,-.02,.5,.15,.74,.32,'4a2717',.05) for q in (-1,1)]
        for x in (-1.82,1.82):C(x,.2,.25,.17,.5,gold,20);C(x,.2,.51,.2,.03,gloss('4a2717'),24);tableLamp(x,.2,.53,'ffb45a',gloss('b5422a'))
        for r in (1.5,1.1,.7):hoop(0,-.5,t-.06-(1.5-r)*.12,r,.035,warm,n=44);C(0,-.5,t-.02-(1.5-r)*.12,r+.05,.06,['3a1c12','5a2c17','7a3d1f'][int((1.5-r)*2.6)],44)
        shine(0,-.5,2.7,'ffc27a',17,6);shine(0,1.7,2.3,'ff8a4a',10,4.5);shine(-1.85,.2,1.2,'ffa050',5,3);shine(1.85,.2,1.2,'ffa050',5,3);stand(-2.35,-.9,32,-6)
@inside('wheel')
def tailor():
    # The rhinestone tailor's bench: half-sewn suits, spools by the hundred and a three-way mirror.
    with room(2) as (w,d,t):
        hull('e8dcc0',t,walnut,'f1e6cb',{'left':'2f7f78'});checkFloor('e6d2a8','b5422a',.5);wainscot('2f7f78','c9803d',.9,7);trim('2f7f78',t,0,.14);motif('d9742e','e8b04a',1.1,2.85,.44,('front','right'),'star')
        with wall('left') as L:
            B(-.1,-.09,1.95,3.4,.16,1.5,'5a2c17',.012)
            for j in range(6):
                B(-.1,-.2,1.25+j*.245,3.3,.1,.02,'8a5a36')
                for i in range(22):C(-1.68+i*.151,-.22,1.34+j*.245,.05,.13,pick(['b5422a','e8b04a','2f7f78','6e2436','e8dcc0','d9742e','23546b','c98a9a']),10);C(-1.68+i*.151,-.22,1.41+j*.245,.053,.01,cream,10)
        with local(-1.75,-.05,0,pi/2):   # sewing bench
            B(0,0,.76,2.6,.8,.06,'8a5a36',.012);[B(q*1.15,0,.37,.07,.7,.72,gun) for q in (-1,1)]
            for u in (-.7,.65):
                B(u,.05,.82,.42,.2,.06,ink,.015);B(u+.15,.05,.95,.1,.14,.24,ink,.03);B(u-.02,.05,1.08,.42,.13,.1,ink,.03);C(u-.18,.05,.94,.02,.2,chrome,8);C(u+.24,.05,1.06,.07,.03,chrome,16);line([(u-.1,-.0,1.135),(u+.1,0,1.135)],.006,gold)
            B(0,-.05,.8,.5,.55,.02,'c8372d',.005);B(.02,-.1,.815,.34,.3,.012,'e8dcc0');tube((-.1,-.25,.83),(.15,-.1,.83),.008,chrome);many(18,lambda i:ball(U(-.2,.25),U(-.25,.15),.83,.011,pick([gold,chrome]),n=1))
        chair(-.95,-.55,-pi/2,'5a2c17','windsor','d9742e')
        for x,y,a,c,tr,p,h_,m in ((1.95,-.05,-pi/2,'e8dcc0','c8372d',None,'e8dcc0','rose'),(1.85,-.75,-pi/2,'6e2436',gold,None,ink,'star'),(-1.3,1.75,-.2,'23546b','e8b04a',None,None,'star')):suit(x,y,a,c,tr,p,h_,m)
        with local(1.75,1.05,0,-1.35):   # three-way mirror
            for a,u in ((-.55,-.62),(0,0),(.55,.62)):
                with local(u,-.16*abs(u)*1.6,0,a):B(0,0,1.05,.62,.05,2.0,'c9803d',.012);B(0,-.03,1.05,.52,.012,1.88,metal('c4d6da',.06))
        ottoman(1.0,.75,.34,'b5422a',.18)
        with wall('front') as L:
            with local(-.2,0):clothesRail(2.4,['b5422a','e8b04a','2f7f78','e8dcc0','23546b','6e2436'],1.6,-.32,1.0)
            many(6,lambda i:hat(-1.25+i*.42,-.32,1.68,pick(['c9a46c','e8dcc0',ink,'8a5a36'])));neonSign(1.55,2.35,'Sparkle',.32,pink)
        with wall('back') as L:many(3,lambda i:B(-2.15+i*.17,-.09,.75,.13,.13,1.5,['d9742e','2f7f78','e8b04a'][i],.05))
        pendant(-1.3,-.1,2.1,t,'2f7f78','dome',.26);ringLamp(.6,.1,2.45,t,.42,gold,8);shine(-1.4,-.1,1.9,'ffe2b8',10,4.5);shine(.7,.2,2.3,'ffe2b8',13,5.5);shine(1.7,-1.5,2.2,'ff9ac0',5,3);stand(.75,-1.35,-24,-8)
@inside('wheel')
def penthouse():
    # After-hours den: a quilted bar, a round fireplace and the 1974 skyline.
    with room(3) as (w,d,t):
        cols=['e8b04a','d9742e','b5422a','6e2436'];hull('4a2717',t,walnut,'2f1710',{'right':'6e2436'});boards(['6e3b20','7a4425','653419'],0,t,.28,('right','front'),True);herringbone(['5a3422','6b4027','4c2b1b'],.5,.11);trim('2f1710',t,.14,.08)
        with wall('left'):bigWindow(0,1.75,4.2,1.9,'2f1710','night',4,1,74)
        with wall('back') as L:
            B(0,-.03,1.75,3.6,.05,2.1,metal('7a5a44',.15));[ (B(0,-.17,z,3.4,.28,.035,gloss('2f1710')),bottles(-.95,-.17,z+.02,9,.17),bottles(.9,-.17,z+.02,9,.17)) for z in (1.45,1.85,2.25)]
            B(0,-1.05,.55,3.1,.5,1.1,'2f1710',.02);many(9,lambda i:many(3,lambda j:(B(-1.36+i*.34,-1.33,.3+j*.31,.32,.09,.29,'b5422a',.035),ball(-1.53+i*.34,-1.36,.45+j*.31,.016,gold,n=1))));B(0,-1.12,1.12,3.3,.72,.06,gloss('4a2717'),.015);tube((-1.55,-1.5,.2),(1.55,-1.5,.2),.025,gold);many(3,lambda i:C(-.9+i*.16,-1.1,1.2,.035,.1,glass,10));C(.8,-1.0,1.28,.1,.24,chrome,16,.07)
        for i in range(4):barstool(-1.2+i*.8,.55,'e8b04a',gold,.74)
        with local(-.55,-1.0):   # suspended fire bowl
            C(0,0,.16,.62,.3,'7a3d1f',32);C(0,0,.32,.66,.04,gloss('2f1710'),32);many(11,lambda i:C(cos(i*2.4)*.05*(i%5),sin(i*2.4)*.05*(i%5),.46+.04*(i%3),.05,.28,glowing(['ff8a2e','ffb94a','ff6a1f'][i%3]),7,.004));C(0,0,2.0,.5,.4,copper,28,.14);C(0,0,(2.2+t)/2,.13,t-2.2,copper,18)
        sofa(-1.95,-1.05,'d9742e',pi/2,.72);chair(.75,-.95,-pi/2,'e8b04a','club','f1e6cb');roundRug(-.55,-1.0,1.25,cols)
        with wall('right'):
            for i in range(4):disc(-1.75+i*.75,2.2-.0,.26,gold,cols[i],-.05,'2f1710')
            many(4,lambda i:B(-1.75+i*.75,-.05,1.45,.5,.03,.36,cols[3-i])) 
        for x,z in ((-1.1,2.2),(0,2.35),(1.1,2.2)):pendant(x,1.15,z,t,'d9742e','globe',.2)
        shine(0,1.2,2.0,'ffb45a',13,5.5);shine(-.55,-1.0,1.0,'ff8a3c',12,5);shine(-1.9,.2,2.4,'9fb4ff',6,4);stand(1.45,-.6,-55,-5)
suite('hard',[('Boardroom',-3.3,-4.3,3.4,2.6,3.9),('Content stage',3.9,-4.3,10.6,2.0,4.4),('Campaign floor',-10.2,-4.3,-3.8,1.6,3.6),('Listening pod',-10.2,2.1,-5.6,5.6,3.2)],
 [way(3.65,-3.45,'y',1.2,2.4,'steel','2a3136','23282c',-1,-1),way(-3.55,-2.55,'y',1.3,2.5,'glass','2a3136','23282c',1,1),way(-7.6,1.85,'x',1.1,2.35,'case','2a3136','23282c')])
@inside('hard')
def content():
    # White cyclorama, a pickup truck prop, softboxes and a video village.
    with room(1) as (w,d,t):
        hull('1b2024',t,'4b5054','14181b');slabFloor(gloss('43494d'),'33393d',1.6,None)
        n=10   # seamless curved wall
        pts=[(1.2-.0,0)]+[(2.95-1.0+sin(i*pi/2/n)*1.0,1.0-cos(i*pi/2/n)*1.0) for i in range(n+1)]+[(2.95,3.6)]
        for (y0,z0),(y1,z1) in zip(pts,pts[1:]):beam((.35,y0,z0+.02),(.35,y1,z1+.02),5.2,'e9e4d8',.05)
        with local(.45,1.05,.04,-.5):   # vintage pickup
            k=gloss('b5472f');B(0,-.3,.62,1.7,4.0*.62,.42,k,.12);B(0,.05,1.12,1.5,.95,.62,k,.16);B(0,.05,1.18,1.52,.7,.4,ink,.05);B(0,-1.2,.86,1.35,.85,.2,k,.1)
            B(0,-1.62,.6,1.45,.08,.34,chrome,.03);many(6,lambda i:B(0,-1.67,.48+i*.05,1.0,.02,.02,ink));[C(q*.58,-1.66,.7,.13,.06,warm,20,front=True) for q in (-1,1)];B(0,-1.72,.38,1.75,.12,.13,chrome,.04)
            for q in (-1,1):
                for y_ in (-1.0,.62):
                    with local(q*.82,y_,.33,pi/2):C(0,0,0,.33,.22,ink,26,front=True);C(0,-.0,0,.18,.25,chrome,18,front=True)
            [B(q*.78,.75,.95,.08,.75,.3,k,.03) for q in (-1,1)]
        for x,y,a in ((-2.6,-.55,.75),(2.85,-.75,-.8)):   # softboxes
            with local(x,y,0,a+pi):
                [beam((0,0,.5),(dx*.45,dy*.45,.02),.03,gun) for dx,dy in ringverts(3)];tube((0,0,0),(0,0,2.15),.02,gun);B(0,-.12,2.3,1.05,.3,.75,ink,.04);B(0,-.28,2.3,.98,.02,.68,glowing('fff4e0'))
        with local(-.1,-1.55,0,pi):   # camera on sticks
            [beam((0,0,1.15),(dx*.5,dy*.5,.02),.04,gun) for dx,dy in ringverts(3)];B(0,0,1.32,.2,.38,.24,ink,.02);C(0,.0-.3,1.34,.09,.26,gun,20,front=True);C(0,-.44,1.34,.075,.02,glowing('4a6fa8'),18,front=True);B(.22,.05,1.45,.24,.03,.17,ink);B(.22,.07,1.45,.21,.01,.14,ice)
        with wall('left') as L:   # wardrobe and monitors
            with local(1.0,0):clothesRail(2.1,['e9e4d8','2a3136','b5472f','2fa5ab','e19c33','8a5a36'],1.6,-.35,1.0)
        with wall('front') as L:
            for i in range(3):B(-2.1+i*1.15,-.1,1.75,1.05,.1,.64,ink,.01);B(-2.1+i*1.15,-.155,1.75,.99,.01,.57,glowing(['e9e4d8','c9553a','2f6f78'][i]))
            B(-.95,-.38,.78,3.6,.62,.05,'2a3136',.01);many(3,lambda i:B(-2.1+i*1.15,-.42,.83,.5,.2,.04,gun,.01))
        for i in range(3):chair(.0+i*1.0,-2.15,pi,'2a3136','sling') if i!=1 else None
        for y in (-1.9,-.4,1.1):B(0,y,t-.35,w,.06,.06,gun);many(4,lambda i:(B(-2.4+i*1.6,y,t-.55,.2,.26,.3,ink,.02),C(-2.4+i*1.6,y,t-.72,.09,.04,[warm,cool][i%2],16)))
        duct(-2.6,3.85,chrome,.2)
        shine(.4,.2,3.7,'fff6ea',34,8);shine(-2.4,-1.0,2.6,'fff0dc',15,6);shine(2.6,-1.4,2.6,'d8ecff',14,6);shine(-.8,-2.4,2.2,'ff9a6a',5,3);stand(-1.5,-1.35,24,-5)
@inside('hard')
def campaign():
    # Rows of screens, release calendars, cold brew and one couch nobody uses.
    with room(2) as (w,d,t):
        hull('9a9fa1',t,'4b5054','23282c',{'back':'d8402f','left':'e9e4d8'});slabFloor(gloss('6e7477'),'55595c',1.6,None);trim('23282c',t,.12,0)
        with wall('back') as L:text(1.55,-.05,2.5,'LOUD',.95,'e9e4d8')
        with wall('left') as L:   # release wall
            text(-1.7,-.03,2.95,'FALL RELEASES',.24,'1b2024')
            for i in range(6):
                for j in range(3):c=pick(['1b2024','d8402f','2fa5ab','e19c33','8a5a36','c98a9a']);B(-2.35+i*.92,-.03,.95+j*.68,.56,.04,.56,c);[lambda:C(-2.35+i*.92,-.06,.95+j*.68,.17,.02,'e9e4d8',22,front=True),lambda:B(-2.35+i*.92,-.06,.95+j*.68,.3,.02,.3,'e9e4d8',0,(0,pi/4,0)),lambda:B(-2.35+i*.92,-.06,.9+j*.68,.42,.02,.12,'e9e4d8')][(i+j)%3]()
        for r in range(2):   # back to back desks
            with local(-.7,-1.05+r*2.0,0,0):
                B(0,0,.74,3.4,1.3,.05,'c9a06a',.01);[B(q*1.6,0,.36,.06,1.2,.72,gun) for q in (-1,1)];B(0,0,1.0,3.3,.05,.46,['2fa5ab','e19c33'][r],.01)
                for i in range(3):
                    for q in (-1,1):
                        with local(-1.1+i*1.1,q*.2,.77,0 if q<0 else pi):B(0,0,.3,.6,.03,.36,ink,.01);B(0,-.02,.3,.56,.012,.32,glowing(pick(['2a5a68','5a2f4a','2f4a3e'])));many(6,lambda k:B(-.2+k*.08,-.03,.2+.0*k,.05,.006,.05+.2*rnd.random(),glowing(pick(['5fd8dc','ff9a5a','ff5a9a']))));C(0,.02,.06,.08,.12,gun,12);B(0,-.24,.01,.42,.14,.02,'e9e4d8',.005)
                        if r+q!=1:chair(-1.1+i*1.1,q*.95,0 if q>0 else pi,pick(['2a3136','d8402f']),'office')
        with wall('right') as L:
            with local(-1.8,0):counterRun(1.8,'2a3136','969b9d',.95,.6,3);C(-.4,-.3,1.22,.09,.5,chrome,16);C(0,-.3,1.22,.09,.5,chrome,16);many(4,lambda i:C(.35+i*.12,-.3,1.02,.04,.1,cream,12));neonSign(0,1.95,'cold brew',.26,ice)
        cornerPlant(2.75,2.4,1.1);cornerPlant(-2.8,2.5,1)
        for y in (-1.05,.95):B(-.7,y,t-.6,3.2,.09,.06,gun);B(-.7,y,t-.64,3.1,.06,.02,cool);[tube((-.7+q*1.4,y,t-.6),(-.7+q*1.4,y,t),.006,ink) for q in (-1,1)]
        duct(2.0,3.2,chrome,.16);shine(-.7,-1.05,2.7,'eef6ff',16,6);shine(-.7,1.0,2.7,'eef6ff',14,6);shine(2.0,-1.6,2.2,'7fe0e8',6,3.5);shine(1.9,1.5,2.4,'ffd0a0',7,4);stand(2.05,-.2,-62,-8)
@inside('hard')
def pod():
    # Felt-lined pod where new singles get voted on: ring light, cushions and a red button.
    with room(3) as (w,d,t):
        hull('5a1f1c',t,'2a1c1a','2a1210');carpet('7a2a24','8f342c',.32,'dot')
        for k in ALL:
            with wall(k) as L:n=int(L/.3);many(n,lambda i:many(8,lambda j:B((i+.5)*L/n-L/2,-.03-.05*((i+j)%3),.35+j*.36,L/n-.02,.08+.1*((i+j)%3),.34,['a83a2c','8f2f26','c2492e'][(i*2+j)%3],.03)))
        for r in (1.35,1.0):hoop(0,.1,t-.12,r,.04,warm,n=44)
        for i in range(7):
            a=pi*.12+i*pi*.127*1.0
            with local(cos(a)*1.45,.0+sin(a)*1.1,0,a-pi/2):B(0,0,.22,.7,.7,.38,'2a1210',.06);B(0,.24,.55,.7,.2,.42,'d8402f',.07)
        C(0,.05,.22,.42,.42,'2a1210',30);C(0,.05,.45,.46,.05,gloss('1b1210'),30);C(0,.05,.5,.13,.06,gold,24);C(0,.05,.54,.1,.05,coral,24)
        for q in (-1,1):B(q*1.95,-1.0,1.2,.3,.34,1.5,ink,.03);C(q*1.8,-1.0,1.05,.02,.02,gold)
        shine(0,.1,2.6,'ffc0a0',15,5.5);shine(0,.05,1.0,'ff5a44',5,3);stand(-.9,-1.1,30,-8)
suite('agents',[('Phone room',-3.3,-4.3,3.4,2.6,3.3),('Letterpress shop',3.9,-4.3,10.4,1.4,3.6),('Corner office',-8.8,-4.3,-3.8,.4,3.3),('Routing room',-8.8,.9,-3.8,5.2,3.2)],
 [way(3.65,-3.55,'y',1.1,2.3,'glass','8a6a42','e9e2c8',-1,-1),way(-3.55,-3.75,'y',1.0,2.25,'glass','8a6a42','e9e2c8',1,-1),way(-5.2,.65,'x',1.1,2.25,'case','8a6a42','e9e2c8')])
@inside('agents')
def letterpress():
    # Show posters come off a proof press beside cases of wood type, in the spirit of Hatch Show Print.
    with room(1) as (w,d,t):
        hull('a6553c',t,walnut,'e9e2c8');planksFloor(['7a5a3a','6b4c30','8a6a46'],.24);brickwork(['a65c3f','985036','b26a49','8a4632'],0,t,('back','right'));boards(['e9e2c8','e0d8bb'],0,t,.2,('left','front'));beams('5a3b25',t,5,.2)
        def press(x,y,a,c):
            with local(x,y,0,a):
                B(0,0,.42,2.3,.75,.12,gun,.02);[B(i*.9,j*.28,.2,.12,.1,.4,gun) for i in (-1,1) for j in (-1,1)];B(0,0,.72,2.3,.7,.5,gloss(c),.04);B(0,0,.99,2.1,.56,.04,chrome);tube((.25,-.42,1.22),(.25,.42,1.22),.2,gun,24);[C(.25,q*.44,1.22,.24,.05,gloss(c),24,front=True) for q in (-1,1)]
                B(-.55,0,1.03,.9,.5,.04,'8a5a36');B(-.55,0,1.055,.6,.42,.012,cream);B(-.55,.05,1.065,.45,.12,.008,'b5472f');B(-.55,-.1,1.065,.3,.05,.008,ink)
                hoop(.25,-.56,1.22,.32,.02,chrome,True,24);[beam((.25,-.56,1.22),(.25+cos(q*tau/3)*.31,-.56,1.22+sin(q*tau/3)*.31),.025,chrome) for q in range(3)]
        press(.2,.35,0,'2f5d4e');press(-.4,-1.35,0,'8d2f2a')
        with wall('back') as L:   # wood type cases
            for u in (-2.3,-1.2,2.35):
                B(u,-.32,.62,1.0,.62,1.24,'6e4a2e',.012);many(9,lambda j:(B(u,-.64,.12+j*.125,.92,.02,.11,'8a5a36'),B(u,-.66,.12+j*.125,.16,.02,.03,gold)))
                B(u,-.4,1.34,.98,.5,.05,'8a5a36',0,(.35,0,0));many(5,lambda i:many(3,lambda k:B(u-.38+i*.19,-.56+k*.15,1.33+k*.055,.13,.1,.06,pick(['c98a4e','b0703a','d9a56a']),0,(.35,0,0))))
            for i in range(6):poster(-2.75+i*1.1,2.55,.85,1.2,['e8c060','b5472f','e9e2c8','35513d','23546b','d9742e'][i],[ink,cream,'b5472f',cream,cream,ink][i],['CEDAR','JUBILEE','RIVER','LOUD','NOVA','DUSTY'][i],'ONE NIGHT ONLY',['star','guitar','sun','bars','boot','rings'][i],None)
        for r in range(3):   # drying lines
            y=-1.9+r*1.35;line([(-2.9,y,2.85),(0,y,2.72),(2.9,y,2.85)],.006,ink);many(7,lambda i:(B(-2.4+i*.8,y,2.45,.42,.008,.6,pick(['e8c060','e9e2c8','cfe0d8','eab7a0'])),B(-2.4+i*.8,y-.008,2.52,.3,.006,.12,pick(['b5472f',ink,'23546b'])),B(-2.4+i*.8,y-.008,2.32,.24,.006,.05,ink),B(-2.4+i*.8,y,2.76,.02,.02,.06,'c98a4e')))
        with wall('right') as L:
            shelving(2.6,2.3,7,'6e4a2e',lambda j,z,w_,h:[C(-w_/2+.12+i*.2,-.17,z+.09,.075,.17,gloss(pick(['b5472f','e8c060','23546b','35513d',ink,cream])),14) for i in range(int(w_/.2))] if j in (3,4,5) else [B(-w_/2+(i+.5)*w_/3,-.17,z+.05+k*.03,w_/3-.06,.28,.025,pick([cream,'e8c060','eab7a0','cfe0d8'])) for i in range(3) for k in range(4)],.36,None)
        with local(2.2,-1.75,0,0):B(0,0,.86,1.2,.8,.07,'9b9f9a',.01);B(0,0,.42,1.1,.7,.8,'6e4a2e',.01);many(7,lambda i:B(-.4+i*.13,U(-.1,.1),.93,.1,.16,.07,pick(['c98a4e','b0703a'])));C(.42,.2,.95,.04,.24,'8a5a36',12,front=True);C(-.45,.28,.94,.07,.1,gloss('b5472f'),14)
        pendant(.2,.35,2.35,t,'2f5d4e','dome',.3);pendant(-.4,-1.35,2.35,t,'2f5d4e','dome',.3);shine(.2,.35,2.15,'ffdcae',16,6);shine(-.6,-1.3,2.15,'ffdcae',14,6);shine(2.3,-.6,2.6,'ffc890',9,4.5);shine(-2.3,1.6,2.6,'ffc890',7,4);stand(-2.35,-.55,48,-7)
@inside('agents')
def corner_office():
    # The top agent's office: green leather, signed contracts, a globe bar and a view of the avenue.
    with room(2) as (w,d,t):
        hull('35513d',t,walnut,'e9e2c8');herringbone(['7a4e2d','8a5a36','6b4327'],.5,.1);wainscot('5a3b25','8a5a36',1.1,7);trim('5a3b25',t,0,.16);coffers('5a3b25','e0d8bb',t,3,3)
        with wall('left'):bigWindow(-.35,1.9,2.6,1.4,'5a3b25','dusk',3,2,29);drapes(-1.95,-1.65,.05,2.85,'8a4a2a','7a3f22',-.2,False);drapes(1.0,1.3,.05,2.85,'8a4a2a','7a3f22',-.2,False)
        with wall('back') as L:headshots(-2.2,-.4,1.35,2.75,5,3,gold)
        with wall('front') as L:
            hungGuitar(1.9,1.35,'c98236',False,.55);many(4,lambda i:framed(-.1+i*.0+(-1.45+i*.75 if i<3 else 1.0),-.05,2.05,.6,.8,['8d2f2a','c9983f','365e58','23546b'][i],['SOLD','RYMAN','TOUR','LIVE'][i]))
        persian(-.15,-.1,3.0,2.6,'35513d','c9a45c','7a2f2a')
        with local(-1.35,-.1,0,pi/2):desk(0,0,2.0,.9,'5a3b25','6b2f22',0,.78);bankerLamp(-.7,.1,.81);telephones(.65,.05,.81,'b5472f');telephones(.35,.1,.81,'2b3038');scaled(pages,-.05,-.1,.81,.1,.6,0,0,8);trophy(-.4,.2,.81)
        chair(-2.05,-.1,pi/2,'6b2f22','office');chair(.35,.55,-1.35,'8a4a2a','club','35513d');chair(.35,-.75,-1.85,'8a4a2a','club','35513d')
        with local(1.75,1.55):ball(0,0,.78,.36,'35708a',n=3);[ball(.0+cos(i*1.7)*.2,sin(i*1.7)*.2,.78+.18*cos(i),.2,'8a9a5a',n=2) for i in range(5)];hoop(0,0,.78,.42,.02,gold,n=36);[tube((dx*.42,dy*.42,.78),(dx*.22,dy*.22,0),.025,'5a3b25') for dx,dy in ringverts(4)];bottles(0,0,.12,3)
        ringLamp(-.1,-.1,2.35,t,.5,gold,10);shine(-.1,-.1,2.15,'ffd8a4',14,5.5);shine(-1.6,.6,1.3,'ffe0a0',5,3);shine(1.6,1.4,2.2,'ffc890',5,3.2);stand(1.35,-.95,-58,-7)
@inside('agents')
def routing():
    # A floor-size map of the interstates with tiny tour buses, rulers and a wall of itineraries.
    with room(3) as (w,d,t):
        hull('d9d2b8',t,'5d5a48','ecebdc',{'back':'23546b'});checkFloor('d9d2b8','6f7d62',.5);trim('8a6a42',t,.14,.08);beadboard('6f7d62','8a6a42',.95,('left','right','front'));gridCeiling('ecebdc','c9c8b8',t,((-1.2,-.8),(1.2,-.8),(0,1.1)))
        with local(-.1,.15):   # table map
            B(0,0,.82,2.7,1.7,.08,'8a6a42',.012);B(0,0,.865,2.55,1.55,.014,'b9d3cf');[C(i*1.15,j*.65,.4,.045,.8,'5d4a30',10,.06) for i in (-1,1) for j in (-1,1)]
            many(18,lambda i:C(-.9+(i%6)*.36+U(-.05,.05),-.42+(i//6)*.4+U(-.05,.05),.876,U(.22,.28),.01,pick(['cfd8a8','c2cf98','d9dcb0']),12))
            pts=[(-1.05,-.35),(-.65,.1),(-.3,-.2),(.1,.25),(.45,-.1),(.8,.35),(1.1,.0)]
            line([(x,y,.888) for x,y in pts],.012,red);line([(-1.0,.5,.888),(-.65,.1,.888),(.1,.25,.888),(.5,.55,.888)],.01,'23546b')
            many(7,lambda i:(tube((pts[i][0],pts[i][1],.88),(pts[i][0],pts[i][1],1.0),.005,chrome),ball(pts[i][0],pts[i][1],1.0,.025,[red,ochre,teal][i%3],n=1)))
            for x,y,a,c in ((-.48,-.05,-.7,'8d2f2a'),(.28,.08,-.8,'35513d'),(.95,.18,-.9,'e8c060')):
                with local(x,y,.9,a):B(0,0,.05,.24,.075,.08,gloss(c),.015);B(0,0,.062,.2,.08,.03,ink);[C(q*.08,s2*.036,.012,.016,.01,ink,8,front=True) for q in (-1,1) for s2 in (-1,1)]
        with wall('back') as L:   # tour boards
            for i in range(3):
                u=-1.55+i*1.55;B(u,-.04,1.85,1.4,.06,1.65,'8a6a42');B(u,-.075,1.85,1.28,.015,1.52,'f2efe0');B(u,-.088,2.48,1.2,.01,.18,['b5472f','35513d','e8c060'][i]);text(u,-.1,2.48,['SPRING','SUMMER','FALL'][i],.13,cream if i<2 else ink)
                for j in range(8):B(u-.42,-.088,2.24-j*.17,.3,.008,.11,pick(['e8c060','eab7a0','cfe0a8','b9d3cf']));B(u+.15,-.088,2.24-j*.17,.7*U(.5,1),.008,.03,ink)
        with wall('left') as L:many(4,lambda i:clock(-1.5+i*.98,2.35,.2,'2b3038',[9,10,11,8][i],15,['TULSA','MACON','BOSTON','RENO'][i]));shelving(3.4,1.25,3,'8a6a42',lambda j,z,w_,h:boxes(j,z,w_,h),.34,'6f7d62')
        with wall('right') as L:poster(-.2,1.9,1.0,1.4,'e8c060',ink,'34 CITIES','90 DAYS','star','8a6a42');poster(1.0,1.9,1.0,1.4,'b5472f',cream,'BUS CALL','6 AM SHARP','sun','8a6a42')
        for a,x,y in ((pi,-.8,-1.15),(pi,.55,-1.15),(0,.4,1.4)):chair(x,y,a,'8a5a36','windsor','35513d') if y<0 and x<0 or y>0 else None
        shine(-.9,-.7,2.8,'f6ffe8',12,5.5);shine(1.2,-.6,2.8,'f6ffe8',11,5.5);shine(0,1.2,2.8,'fff0d0',10,5);stand(1.9,-1.35,-42,-10)
