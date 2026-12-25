"""Backstage and side rooms for the five music venues. The main hall is always room 0."""
def venue(name,rooms,doors):
    w,d,h=plan.plans[name][:3];suite(name,[('Main floor',-w,-d,w,d,h)]+rooms,doors)
# ---------------------------------------------------------------- The Rose
venue('rose',[('Star dressing room',-13.1,.2,-7.5,5.2,3.1),('Garden terrace',-13.1,5.7,-7.5,10.4,3.9),('The Thorn speakeasy',7.5,1.4,14.0,7.4,3.2)],
 [way(-7.25,3.0,'y',1.1,2.3,'drape','b82a50',gold),way(-10.3,5.45,'x',1.2,2.35,'arch','4a0f26',gold),way(7.25,4.3,'y',1.05,2.2,'arch','241016','6b3a2c')])
@inside('rose')
def rose_dressing():
    # Bulb mirrors, feather boas and a chaise under a ceiling of pleated silk.
    with room(1) as (w,d,t):
        hull('e8b8b8',t,walnut,'f3dcd8',{'left':'8a1838'});carpet('8a1838','c9576f',.4,'dot');wainscot('f3dcd8',gold,.95,8);trim('f3dcd8',t,.16,.16);motif('c9576f',gold,1.15,2.75,.4,('front','back'))
        for i in range(28):a=i*tau/28;poly_=[(0,0,t-.06),(cos(a)*2.2,sin(a)*2.0,t-.05),(cos(a+.23)*2.2,sin(a+.23)*2.0,t-.12)];emit(poly_+[(p[0],p[1],p[2]+.01) for p in poly_],[(2,1,0),(3,4,5)],['f0c4c4','e2a4a8'][i%2])
        with wall('left') as L:
            for u in (-1.55,0,1.55):bulbMirror(u,1.72,1.05,1.2)
            B(0,-.27,.84,4.7,.54,.07,gloss('f3dcd8'),.012);[B(u,-.25,.4,.42,.46,.8,'e8b8b8',.02) for u in (-2.1,-.78,.78,2.1)];[many(3,lambda k,u=u:(B(u,-.49,.17+k*.24,.36,.02,.21,'f3dcd8'),ball(u,-.51,.17+k*.24,.02,gold,n=1))) for u in (-2.1,-.78,.78,2.1)]
            many(20,lambda i:C(-2.1+i*.22,-.18-.1*(i%2),.93,.022,.11,gloss(pick(['b82a50','f08aa0','c9983f','e8c0c4'])),8));tableLamp(2.15,-.2,.88,'ffc0c8',gold)
            C(-2.05,-.25,1.0,.07,.24,glass,14);[flower(-2.05+U(-.16,.16),-.25+U(-.1,.1),1.2+U(0,.14),.07,pick(['d8486a','b82a50','f3dcd8']),False) for _ in range(12)]
        for u in (-1.55,0,1.55):ottoman(-1.85,u,.25,'b82a50',.48)
        with local(1.0,.75,0,pi):sofa(0,0,'b82a50',0,.75)
        with wall('back') as L:
            with local(1.55,0):clothesRail(1.9,['d8486a','f3dcd8','c9983f','8a1838','2a0f1b'],1.75,-.32,1.15);[line([(-.7+k*.7+.1*sin(j),-.6,1.6-.12*j) for j in range(9)],.05,['f08aa0','f3dcd8','b82a50'][k],7) for k in range(3)]
        with wall('front') as L:headshots(-1.9,.6,1.3,2.55,5,2,gold);suit(1.85,-.4,0,'f3dcd8','d8486a',None,cream,'rose')
        roundRug(-.4,0,1.1,['f3dcd8','b82a50','c9983f']);chandelier(-.3,0,2.5,t,(.42,.24),gold)
        shine(-.3,0,2.2,'ffd8c8',13,5);shine(-1.9,0,1.8,'ffe4d0',9,3.8);shine(1.6,1.4,2.2,'ff9ab0',6,3.5);stand(1.5,-.45,-72,-6)
@inside('rose')
def rose_terrace():
    # Rooftop trellis heavy with climbing roses, the skyline behind.
    with room(2) as (w,d,t):
        hull('4a2a34',t,'4a2a34',None);hexFloor('c98a94','6e1836',.2,5);B(0,0,t+.1,w+.5,d+.5,.2,'141b38')
        with wall('back'):skyline(0,2.2,w-.05,3.3,'night',-.02,81)
        with wall('left'):skyline(0,2.2,d-.05,3.3,'night',-.02,84,False)
        with wall('right'):skyline(0,2.2,d-.05,3.3,'night',-.02,87,False)
        boards(['6a303a','7a3a44'],0,t,.24,('front',))
        for k in ('back','left','right'):
            with wall(k) as L:
                B(0,-.12,1.02,L,.14,.08,gold);B(0,-.12,.16,L,.1,.06,gold);many(int(L/.16),lambda i:tube((-L/2+.08+i*.16,-.12,.16),(-L/2+.08+i*.16,-.12,1.02),.011,gold,6))
        for x in (-2.5,-.85,.85,2.5):
            for y in (-2.0,2.0):C(x,y,1.5,.05,3.0,'d9a9a0',10) if abs(x)>1 or y>0 else None
            B(x,0,3.0,.07,d-.2,.1,'d9a9a0')
        for j in range(9):B(0,-2.1+j*.52,3.08,w-.3,.05,.06,'d9a9a0')
        for _ in range(130):
            x=pick((-2.5,-.85,.85,2.5))+U(-.2,.2);y=U(-2.1,2.1)
            if rnd.random()<.5:flower(x,y,2.95+U(-.12,.08),U(.08,.15),pick(['d8486a','b82a50','f08aa0','f3dcd8']),False)
            else:ball(x,y,3.0+U(-.1,.1),U(.1,.18),pick(['2f5a40','3f7050']),1.3,.5,1)
        tableSet(-1.5,.8,2,gold,'f3dcd8','folding',.36,.4);candle(-1.5,.8,.76);sofa(1.55,1.1,'8a1838',0,.72);roundTable(1.45,.15,.3,.4,'f3dcd8',gold)
        for x,y in ((-2.35,-1.9),(2.35,-1.9),(2.4,1.9)):C(x,y,.24,.22,.48,'c98a94',18,.27);[flower(x+U(-.2,.2),y+U(-.2,.2),.6+U(0,.35),.09,pick(['d8486a','f08aa0']),False) for _ in range(9)]
        for q in range(3):stringLights((-2.6,-1.6+q*1.5,2.8),(2.6,-1.2+q*1.5,2.8),12,.22)
        shine(0,0,2.5,'ffc8b8',14,5.5);shine(-1.5,1.2,1.6,'ffb070',6,3.5);shine(1.8,-.6,2.4,'c0a8ff',7,4.5);stand(.35,-1.5,-12,0)
@inside('rose')
def rose_speakeasy():
    # Behind the false bookcase: green velvet booths, absinthe and a two-seat stage.
    with room(3) as (w,d,t):
        hull('1d3a30',t,walnut,'142a24');herringbone(['4a2c1c','3c2417','573320'],.5,.1);coffers('142a24','1d3a30',t,3,3,gold);trim('142a24',t,.16,.16);wainscot('142a24','8a5a36',.9,8);motif('2f5a48','8a6a3c',1.1,2.8,.42,('front','back'))
        with wall('left') as L:shelving(5.2,2.9,8,'3c2417',lambda j,z,w_,h:bookRow(0,-.17,z,w_-.05,['6e1836','1d3a30','8a6a3c','23344f','4a2c1c'],h-.07,.2),.36,'2a1810')
        with wall('right') as L:
            B(0,-.03,1.75,3.6,.05,1.9,metal('4a5a4c',.12));[(B(0,-.18,z,3.6,.3,.035,gloss('3c2417')),bottles(-1.7,-.18,z+.02,26,.135)) for z in (1.2,1.6,2.0,2.4)];neonSign(0,2.86,'the thorn',.3,ice)
            B(0,-1.3,.54,3.7,.5,1.08,'3c2417',.02);B(0,-1.33,1.1,3.9,.7,.07,gloss('142a24'),.015);many(9,lambda i:B((i-4)*.4,-1.57,.54,.33,.03,.84,'573320'));tube((-1.8,-1.72,.2),(1.8,-1.72,.2),.024,gold);many(3,lambda i:(C(-1.2+i*.16,-1.3,1.2,.035,.12,glass,10),));C(1.2,-1.25,1.35,.1,.42,gloss('5fae8a'),16,.05);C(1.2,-1.25,1.18,.13,.1,gold,18)
        for i in range(4):barstool(.72,-1.35+i*.9,'1f6b4a',gold,.74)
        for x in (-2.0,-.3):
            with wall('back'):boothSeat(x+0,-.34,0,'1f6b4a','142a24',1.5,1.15)
            roundTable(x,1.95,.34,.72,'3c2417',gold);tableLamp(x,1.95,.74,'ffcf90',gold)
        with wall('front'):   # little stage
            C(-.6,-.75,.08,1.0,.16,'3c2417',30);C(-.6,-.75,.165,.94,.012,'8a5a36',30);[C(-1.6+i*.115,-.1-.05*(i%2),1.6,.065,2.9,['6e1836','8a1838'][i%2],8,.055) for i in range(18)]
            with local(-.6,-.8,.17,pi):barstool(-.3,0,'1f6b4a',gold,.6);mic(.15,-.45,0,1.5);uprightBass(.55,.15,0)
        shine(-.4,.3,2.6,'ffc48a',12,5);shine(2.0,0,2.1,'ffcf90',9,4);shine(.6,-2.0,2.4,'ff8aa0',8,3.8);shine(-1.2,1.9,1.4,'ffb870',6,3);stand(-1.9,-.3,58,-5)
# ---------------------------------------------------------------- Blue Hour
venue('blue',[('Whisky library',-14.6,.6,-8.5,6.6,3.6),('Green room',8.5,2.0,14.0,7.2,3.0),('Tape room',8.5,7.7,14.0,11.4,2.9)],
 [way(-8.25,3.5,'y',1.15,2.35,'arch','16264a',gold),way(8.25,4.6,'y',1.1,2.3,'drape','2f5fb8','16264a'),way(11.6,7.45,'x',1.0,2.2,'steel','2b3038','16264a',1,1)])
@inside('blue')
def blue_library():
    # Floor-to-ceiling LPs and barrels, club chairs, a rolling ladder and a bar cut from one trunk.
    with room(1) as (w,d,t):
        hull('1f2a44',t,walnut,'141c30');herringbone(['4f3524','5f4029','402a1c'],.55,.11);coffers('2a1c14','1f2a44',t,3,3,gold);trim('2a1c14',t,.18,.16)
        for k in ('left','back'):
            with wall(k) as L:shelving(L-.15,3.1,8,'3a281c',lambda j,z,w_,h:sleeves(z,w_-.1,['2f5fb8','e6ecf5','d9a441','7a4a9a','2f8a94','1a2748'],-.18,min(.31,h-.05),.3) if j%2 else tapes(j,z,w_,h,('2f5fb8','d9a441','e6ecf5','4a2c1c','1f2a44')),.36,'241811')
        with wall('back') as L:   # rolling ladder
            tube((-L/2+.2,-.42,2.75),(L/2-.2,-.42,2.75),.022,gold)
            for q in (-.22,.22):tube((.9+q,-.85,.06),(.9+q,-.42,2.8),.024,'8a5a36')
            for i in range(8):z=.35+i*.32;tube((.68,-.81+.05*i,z),(1.12,-.81+.05*i,z),.018,'8a5a36')
        with wall('front') as L:
            B(.0,-.03,1.85,4.3,.05,1.9,metal('3a4a6a',.12));[(B(0,-.17,z,4.3,.3,.04,gloss('3a281c')),bottles(-2.05,-.17,z+.02,30,.14)) for z in (1.3,1.75,2.2,2.6)]
            B(0,-.95,1.02,4.2,.72,.1,'9a6a42',.04);many(6,lambda i:C((i-2.5)*.72,-.95,.48,.3,.96,'8a5430',20,.27));many(6,lambda i:[hoop((i-2.5)*.72,-.95,z,.305,.014,gun,n=20) for z in (.2,.5,.8)]);many(4,lambda i:C(-.6+i*.18,-.95,1.12,.04,.1,gloss('c8842f'),12))
        for x,y,a in ((-1.4,.75,2.2),(.35,.9,-2.4),(-.55,2.0,0)):chair(x,y,a,'2f5fb8','club','5a3a24')
        roundTable(-.55,.95,.42,.44,'3a281c',gold);bottles(-.6,1.0,.46,2);C(-.35,.85,.5,.045,.09,gloss('c8842f'),14);persian(-.5,1.0,3.0,2.4,'1c3a7e','d9a441','6e2436')
        with local(2.35,2.1,0,-.75):desk(0,0,1.2,.5,'3a281c','5a3a24',0,.72);B(0,0,.78,.5,.4,.1,'2a1c14',.02);C(-.05,0,.84,.16,.02,shiny,30);line([(.18,.1,.88),(.16,-.06,.88),(.06,-.1,.86)],.01,chrome);C(0,.22,1.18,.3,.04,gold,28,front=True)
        ringLamp(-.5,.9,2.6,t,.55,gold,12);flamp(-2.2,-.3,0,1.6);shine(-.5,.9,2.3,'ffcf90',14,5.5);shine(0,-1.9,2.3,'ffb870',9,4.5);shine(-2.0,1.8,2.5,'8fb4ff',8,4.5);stand(1.9,-.75,-48,-5)
@inside('blue')
def blue_green():
    # Horn players' lounge: a long blue couch, set times on the mirror and cases by the door.
    with room(2) as (w,d,t):
        hull('28406f',t,ink,'1a2748',{'right':'c8842f'});carpet('16264a','2f5fb8',.36,'dot');trim('0e1a38',t,.14,.1);stripes('28406f','2f497c',26,1.0,t,('back','front'))
        with wall('right') as L:canvas_(-.9,1.85,1.6,1.15,['f08a5a','c8607a','5a4fa8','22408c','0e1a38'],8,gold);canvas_(1.2,1.85,1.2,1.15,['8fb4ff','2f5fb8','1c3a7e','0e1a38'],12,gold)
        sofa(2.05,-.35,'2f5fb8',-pi/2,1.0);roundTable(1.05,-.35,.4,.42,'16264a',gold);pages(1.0,-.4,.44,.3,3);mug(1.2,-.2,.44,cream)
        with wall('front') as L:bulbMirror(-.7,1.7,1.7,1.0,gold);B(-.7,-.25,.85,2.1,.5,.06,gloss('16264a'),.012);[B(-.7+q*.95,-.25,.42,.05,.44,.82,'0e1a38') for q in (-1,1)];ottoman(-.7,-.85,.24,'c8842f',.46);bottles(-1.4,-.2,.88,3);text(-.7,-.085,2.0,'9:00  EARLY SHOW',.09,'c8372d','segoescb');text(-.7,-.085,1.82,'11:30  LATE SHOW',.09,'c8372d','segoescb')
        with wall('back') as L:
            for i in range(3):   # horns on the wall
                u=-2.0+i*.62;hoop(u,-.1,1.95,.13,.02,gold,True,20);tube((u-.2,-.1,2.08),(u+.18,-.1,2.08),.016,gold);tube((u+.1,-.1,1.82),(u+.3,-.1,1.82),.03,gold,14,.1)
        openCase(-1.4,.95,.4,'2b3038','2f5fb8');uprightBass(-2.2,2.0,.4);cornerPlant(-2.25,-2.1,.9)
        for q in (-1,1):C(.2+q*.95,.4,t-.1,.3,.12,glowing('8fbcff'),28);hoop(.2+q*.95,.4,t-.05,.31,.015,gold,n=28)
        shine(.2,.4,2.6,'c4d4ff',12,5);shine(-1.0,-1.9,1.9,'ffe0b8',8,3.5);shine(2.0,.9,2.2,'ffb870',7,4);stand(-1.3,-.6,55,-6)
@inside('blue')
def blue_tape():
    # Every set goes to tape: twin machines, a wall of dated reels and a pane onto the bandstand.
    with room(3) as (w,d,t):
        hull('2b3038',t,ink,'1c2026');slabFloor(gloss('1f242b'),'2f5fb8',1.1,None);wedges(['2f5fb8','28406f','1c3a7e'],.9,2.6,.46,('back',));trim('1c2026',t,.1,.08)
        with wall('right') as L:shelving(L-.2,2.7,8,'3a281c',lambda j,z,w_,h:tapes(j,z,w_,h,('e6ecf5','d9a441','2f5fb8','7a4a9a')),.36,'241811')
        with wall('left') as L:B(0,-.04,1.6,2.4,.08,1.15,gun);B(0,-.09,1.6,2.25,.02,1.0,glowing('1c3a7e'));many(5,lambda i:B(-.9+i*.45,-.105,1.25+.05*(i%2),.3,.01,.3,'0e1a38'));C(.3,-.105,1.85,.2,.01,glowing('cfe2ff'),24,front=True);B(0,-.35,.78,2.5,.7,.07,'5a3a24',.012);[B(q*1.1,-.35,.38,.06,.6,.74,ink) for q in (-1,1)]
        with local(-2.35,0,.82,pi/2):B(0,-.0,.06,1.5,.45,.1,'3b4a5a',.015);many(16,lambda i:(B(-.68+i*.09,-.08,.115,.012,.2,.01,ink),B(-.68+i*.09,-.12+.1*abs(sin(i)),.125,.04,.025,.02,pick([cream,ice,coral])),C(-.68+i*.09,.14,.12,.018,.03,pick([gold,cream,'2f5fb8']),8)))
        tapeMachine(-.4,1.25,0);tapeMachine(.6,1.25,0,'c9c0a4');chair(-1.45,.1,-pi/2,'2b3038','office','2f5fb8')
        with wall('front') as L:clock(-1.4,2.2,.2,gold,1,5);text(-1.4,-.05,1.75,'QUIET PLEASE',.16,ice)
        shine(-.6,-.2,2.6,'d8e4ff',11,4.8);shine(1.6,0,2.4,'ffcf90',8,4);shine(-2.1,0,1.9,'7fa8ff',5,3);stand(1.2,-.75,-58,-7)
# ---------------------------------------------------------------- The Stag
venue('stag',[('Game hall',-17.2,-1.9,-9.5,5.7,4.2),('Smokehouse kitchen',9.5,1.8,15.7,7.4,3.4),('Boot room',9.5,7.9,15.7,12.2,3.3)],
 [way(-9.25,2.1,'y',1.35,2.4,'barn','8d2f2a','4a3020',1,-1),way(9.25,4.9,'y',1.2,2.3,'case','4a3020','efe2c6'),way(12.6,7.65,'x',1.1,2.25,'leaf','365e58','4a3020',1,1)])
@inside('stag')
def stag_games():
    # Two pool tables, shuffleboard, darts and a jukebox under licence-plate lamps.
    with room(1) as (w,d,t):
        hull('6b4a30',t,'4a3020','3b281b');planksFloor(['7c5030','8a5d38','6f472b'],.24);boards(['7a5638','6b4a30','8a6242','96704e'],0,t,.24,ALL,True);beams('4a3020',t,6,.24);wainscot('8d2f2a','4a3020',.95,9)
        for y,felt in ((1.25,'1f6b4a'),(-1.6,'8d2f2a')):
            poolTable(-1.2,y,pi/2,felt,'5a2c17')
            with local(-1.2,y,2.15):B(0,0,.12,1.5,.42,.2,'365e58',.03);B(0,0,.01,1.4,.34,.03,warm);[tube((q*.6,0,.2),(q*.6,0,t-2.15),.008,gun) for q in (-1,1)]
        with local(1.55,-.9):   # shuffleboard
            B(0,0,.72,.62,4.4,.2,'5a2c17',.03);B(0,0,.83,.46,4.2,.02,gloss('d9a56a'));[B(q*.18,j*1.7,.36,.1,.1,.72,'4a3020') for q in (-1,1) for j in (-1,0,1)];many(6,lambda i:C(U(-.15,.15),1.2+U(-.5,.5),.86,.035,.03,[red,'23546b'][i%2],14));[B(0,z,.843,.46,.012,.004,ink) for z in (-1.7,-1.4,1.4,1.7)]
        jukebox(-3.3,3.25,.35);pinball(-2.35,3.1,0,'8d2f2a','e8b04a','BRONCO');pinball(-1.5,3.1,0,'23546b','6fb7c9','RODEO');pinball(-.65,3.1,0,'365e58','e8c878','LASSO')
        with wall('back') as L:
            for i in range(2):   # dart boards
                u=1.1+i*1.45;B(u,-.03,1.75,1.0,.05,1.0,'4a3020');[C(u,-.07-.01*k,1.75,r,.02,c,32,front=True) for k,(r,c) in enumerate(((.36,ink),(.29,bone),(.2,'8d2f2a'),(.13,'365e58'),(.04,red)))];[beam((u,-.125,1.75),(u+cos(q*tau/10)*.29,-.125,1.75+sin(q*tau/10)*.29),.01,gun,.006) for q in range(10)];many(3,lambda k:tube((u+U(-.15,.15),-.13,1.75+U(-.15,.15)),(u+U(-.2,.2),-.32,1.8+U(-.1,.1)),.008,pick([red,gold]),6))
            neonSign(1.8,2.85,'Last call!',.5,lemon)
        with wall('left') as L:
            for i in range(24):B(-3.2+(i%8)*.9,-.04,1.35+(i//8)*.42,.62,.03,.32,pick(['e8e0cc','23546b','c8902f','8d2f2a','365e58']),0,(0,U(-.05,.05),0));text(-3.2+(i%8)*.9,-.065,1.35+(i//8)*.42,pick(['TN 90','HANK','615','GA 45','TWANG','KY 88','REBA','AL 12']),.13,ink)
            B(0,-.12,2.85,6.6,.24,.05,'4a3020');many(9,lambda i:trophy(-3.0+i*.75,-.12,2.88,None,1.2))
        with wall('front') as L:   # cue rack and stools
            B(1.0,-.05,1.45,1.5,.08,1.3,'4a3020');many(8,lambda i:tube((1.0-.6+i*.17,-.12,.85),(1.0-.6+i*.17,-.12,2.05),.014,['d9a56a','5a2c17'][i%2],8,.008));poster(-1.4,1.95,1.0,1.4,'e8c878','5a1f1c','8 BALL','WINNER STAYS','rings','4a3020')
        for x,y in ((3.2,-2.9),(3.2,-1.7),(3.2,2.9)):C(x,y,.38,.3,.76,'8a5d38',20,.34);C(x,y,.9,.4,.06,'6f472b',26);[hoop(x,y,z,r,.014,gun,n=20) for z,r in ((.15,.32),(.6,.35))];barstool(x-.62,y,'7a3b22',gun,.68)
        shine(-1.2,1.25,1.95,'ffdca0',14,4.8);shine(-1.2,-1.6,1.95,'ffdca0',14,4.8);shine(1.8,2.6,2.9,'ffcf80',11,5);shine(2.4,-1.2,3.0,'ffb060',11,5.5);shine(-3.0,2.8,2.0,'ff8a5a',7,3.5);stand(2.7,1.2,-70,-6)
@inside('stag')
def stag_kitchen():
    # Open pit, cast iron and a pass window: ribs since before the bull arrived.
    with room(2) as (w,d,t):
        hull('efe2c6',t,'5a5248','d8c8a8');checkFloor('8d2f2a','efe2c6',.4);tiled(['efe8d6','e6dcc4','f5efe0'],0,1.7,.2,.1,ALL,'8d2f2a');trim('4a3020',t,.0,.12);beams('4a3020',t,4,.18)
        with wall('right') as L:   # brick pit
            for j in range(9):many(11,lambda i:B(-1.35+i*.27+(.13 if j%2 else 0),-.5,.06+j*.115,.255,1.0,.105,pick(['a65c3f','985036','b26a49']),.006))
            B(0,-1.02,.5,1.9,.03,.55,ink);B(0,-1.035,.44,1.8,.02,.36,glowing('ff7a2a'));B(0,-.5,1.08,2.9,.95,.03,gun);many(24,lambda i:tube((-1.3+i*.113,-.95,1.12),(-1.3+i*.113,-.08,1.12),.008,chrome,5));many(9,lambda i:B(-1.15+i*.29,-.45,1.17,.2,.5,.07,pick(['7a3018','8a3a1c','6a2814']),.025));poly([(-1.5,2.0),(1.5,2.0),(.6,3.3),(-.6,3.3)],-.5,1.0,copper)
        with wall('back') as L:   # range wall. The boot-room door is right of centre
            with local(-1.95,0):counterRun(2.0,'365e58','9b6a42',.9,.6,3);dishes(1.9,1.65);dishes(1.9,2.05)
            tube((-2.9,-.3,2.5),(-.95,-.3,2.5),.018,gun);many(6,lambda i:(tube((-2.75+i*.32,-.3,2.5),(-2.75+i*.32,-.3,2.28),.008,gun),C(-2.75+i*.32,-.3,2.12,.13,.05,[ink,copper][i%2],20,front=True)))
        with wall('front') as L:
            with local(1.2,0):counterRun(2.4,'365e58','9b6a42',.9,.6,4);many(6,lambda i:C(-.9+i*.22,-.25,1.05,.06,.28,gloss(pick(['8d2f2a','c8902f','5a2c17'])),14,.045));crate(.75,-.3,.9,.44,.26,'c78d4f')
            menu(-1.55,1.95,1.5,1.35,'The Pit',(('Ribs','9.00'),('Brisket','8.50'),('Pone','1.50'),('Greens','2.00')))
        with local(-.2,-.2):   # butcher block
            B(0,0,.82,1.7,.85,.16,'c08a52',.02);[B(i*.7,j*.32,.37,.12,.12,.74,'6f472b') for i in (-1,1) for j in (-1,1)];B(0,0,.25,1.5,.7,.05,'6f472b');B(-.35,.05,.93,.5,.3,.05,'8a5a36',.02);B(-.35,.05,.98,.36,.18,.07,'7a3018',.03);B(.25,-.1,.915,.34,.07,.01,chrome);B(.48,-.1,.92,.14,.04,.03,ink);many(5,lambda i:ball(.35+U(-.2,.2),.22+U(-.1,.1),.95,.05,pick(['c8372d','e8c060','5a9460']),n=1))
        for q in (-1,1):pendant(-.2+q*.6,-.2,2.2,t,'8d2f2a','dome',.22)
        shine(-.2,-.2,2.0,'ffe0b0',14,5.5);shine(1.9,0,1.2,'ff8a3a',9,3.8);shine(-1.9,1.6,2.4,'ffd8a0',8,4);shine(1.0,-1.8,2.4,'ffd8a0',7,4);stand(-1.75,-1.3,42,-7)
@inside('stag')
def stag_boots():
    # Buy one, get two: boots to the rafters, hats on every peg and a brass shine stand.
    with room(3) as (w,d,t):
        hull('c8a070',t,'4a3020','8a6242');planksFloor(['8a5d38','7c5030','976a41'],.2);trim('4a3020',t,.14,.14)
        bc=['8d2f2a','23546b','c8902f','5a2c17','365e58','efe2c6',ink,'7a3b22','a8602e']
        for k,lo,hi in (('left',-1.9,1.9),('right',-1.9,1.9)):
            with wall(k) as L:
                B(0,-.02,1.35,4.1,.03,2.6,'6b4a30')
                for j in range(5):
                    z=.12+j*.5;B(0,-.18,z,4.1,.36,.035,'4a3020')
                    for i in range(11):bootPair(-1.85+i*.37,-.2,z+.02,pick(bc),0,pick([cream,gold,'e8c878']))
        with wall('back') as L:
            for j in range(3):
                for i in range(9):u=-2.4+i*.6;B(u,-.05,1.5+j*.5,.05,.12,.05,gun);hat(u,-.24,1.45+j*.5,pick(['c9a46c','efe2c6',ink,'8a5a36','5a3a24']),1,pick(['8d2f2a','23546b','c8902f']))
            B(0,-.3,.45,4.4,.56,.9,'6f472b',.012);B(0,-.31,.92,4.5,.64,.05,'c8975c');register(1.4,-.3,.95);many(7,lambda i:(hoop(-1.7+i*.34,-.3,.99,.1,.012,gold,n=18),B(-1.7+i*.34,-.4,.985,.12,.05,.03,gold,.01)))
        with wall('front') as L:poster(1.95,1.95,.95,1.4,'8d2f2a',bone,'BUY 1','GET 2 FREE','boot','4a3020');bulbMirror(-1.55,1.35,.9,1.8,'c8902f')
        for x in (-1.2,.95):   # benches with fitting stools
            B(x,-.05,.42,1.3,.44,.1,'8d2f2a',.04);[B(x+q*.55,-.05,.19,.08,.36,.38,'4a3020') for q in (-1,1)];bootPair(x+.2,-.62,0,pick(bc),.4)
        cow=[(-.9,-.55),(-.4,-.8),(.35,-.72),(.95,-.4),(.8,.2),(.95,.6),(.3,.62),(-.35,.75),(-.95,.45),(-.75,0)]
        emit([(x-.1,y-.0,z) for z in (.026,.034) for x,y in cow],[tuple(range(10,20))],'efe2c6');many(9,lambda i:C(-.1+U(-.6,.6),U(-.4,.4),.036,U(.08,.17),.004,'5a3a24',9))
        with local(0,.0,2.6):hoop(0,0,0,.7,.04,'5a3822',n=30);[(tube((0,0,0),(dx*.7,dy*.7,0),.02,'6f472b'),C(dx*.7,dy*.7,.1,.035,.12,bone,8),ball(dx*.7,dy*.7,.2,.045,warm,1,1.4,1)) for dx,dy in ringverts(8)];tube((0,0,0),(0,0,t-2.6),.02,gun)
        shine(0,0,2.45,'ffdca0',15,5.5);shine(-2.0,.9,2.5,'ffcf90',8,4);shine(2.0,.9,2.5,'ffcf90',8,4);stand(-.55,-1.35,18,-5)
# ---------------------------------------------------------------- River Queen
venue('queen',[('Pilothouse',-13.6,3.4,-7.5,9.8,3.8),('Gaming parlour',7.5,2.8,14.1,9.2,3.9),("Captain's cabin",7.5,9.7,14.1,14.2,3.3)],
 [way(-7.25,6.6,'y',1.1,2.3,'leaf','23656f','efe6d2',-1,1),way(7.25,6.1,'y',1.2,2.4,'arch','7a1f28',gold),way(10.8,9.45,'x',1.05,2.2,'leaf','5a2c1a',gold,1,1)])
@inside('queen')
def queen_pilot():
    # A wheel taller than the pilot, brass telegraphs and the river bending away in moonlight.
    with room(1) as (w,d,t):
        hull('efe6d2',t,'5a2c1a','f2ebdb');planksFloor(['a8743f','b57f49','9a6836'],.16);beadboard('23656f',gold,.95);trim('efe6d2',t,.0,.18);beams('d8c9a8',t,5,.16)
        for k,s2 in (('left',91),('back',95),('front',99)):
            with wall(k) as L:
                B(0,-.02,2.05,L-.3,.04,1.9,glowing('1d3f72'));C(L*.2,-.045,2.6,.2,.01,glowing('fff2cf'),24,front=True);B(0,-.045,1.4,L-.3,.012,.6,'122c48');many(12,lambda i:B(L*.2+U(-.3,.3),-.055,1.62-i*.04,.5-.03*i,.006,.014,glowing('b8cfe6')))
                r_=random.Random(s2);x=-L/2+.2
                while x<L/2-.4:ww=r_.uniform(.3,.8);B(x+ww/2,-.056,1.72+.05,ww,.01,r_.uniform(.08,.34),'0c1a2c');x+=ww*.8
                n=int(L/1.0);many(n+1,lambda i:B(-L/2+.15+i*(L-.3)/n,-.09,2.05,.07,.1,1.95,'efe6d2'));[B(0,-.09,z,L-.2,.12,.09,'efe6d2') for z in (1.05,2.45,3.02)]
        with local(-1.55,0,0,pi/2):   # the great wheel
            for rr,tt in ((1.12,.06),(.78,.03)):hoop(0,0,1.18,rr,tt,'7a4a2c',True,44)
            for q in range(10):a=q*tau/10;tube((0,0,1.18),(cos(a)*1.38,0,1.18+sin(a)*1.38),.032,'8a5a36',9) if 1.18+sin(a)*1.38>.02 else tube((0,0,1.18),(cos(a)*1.12,0,1.18+sin(a)*1.12),.032,'8a5a36',9)
            C(0,0,1.18,.2,.18,gold,24,front=True);C(0,-.1,1.18,.1,.06,'7a1f28',20,front=True);[B(q*.0,.28,.6,.4,.2,1.2,'7a4a2c',.03) for q in (1,)]
        for y in (-1.95,1.95):   # engine telegraphs
            with local(-1.5,y,0,pi/2):C(0,0,.04,.24,.08,gold,22);C(0,0,.55,.07,1.0,gold,14);C(0,0,1.2,.27,.2,gold,28,front=True);C(0,-.11,1.2,.23,.02,cream,28,front=True);many(8,lambda i:beam((cos(i*pi/4)*.1,-.13,1.2+sin(i*pi/4)*.1),(cos(i*pi/4)*.21,-.13,1.2+sin(i*pi/4)*.21),.012,ink,.006));tube((0,-.15,1.2),(.13,-.15,1.42),.018,red)
        with wall('right') as L:   # charts and signal flags. Door sits near the middle
            with local(1.95,0):B(0,-.4,.86,1.9,.75,.06,'8a5a36',.012);B(0,-.4,.42,1.8,.66,.82,'7a4a2c',.01);many(5,lambda j:(B(0,-.74,.12+j*.15,1.7,.02,.13,'8a5a36'),B(-.5,-.76,.12+j*.15,.14,.02,.025,gold),B(.5,-.76,.12+j*.15,.14,.02,.025,gold)));B(0,-.4,.9,1.5,.6,.01,'e6dcc0');line([(-.7+i*.1,-.4+.16*sin(i*.7),.912) for i in range(15)],.03,'5f9aa8');bankerLamp(.75,-.2,.89,'23656f');C(-.6,-.25,.95,.07,.1,gold,18)
            routeMap(2.0,-.05,2.05,1.8,1.0);many(8,lambda i:B(-2.75+i*.24,-.06,2.65+.06*(i%2),.2,.02,.26,['b5322a','e8c060','23656f',cream][i%4]));clock(-2.0,1.9,.24,gold,9,20);C(-2.6,-.14,1.9,.14,.12,gold,24,front=True);C(-2.6,-.21,1.9,.11,.02,cream,24,front=True)
        chair(.35,-2.35,.6,'7a4a2c','club','23656f');tube((-.5,1.0,3.2),(-.5,1.0,2.15),.012,'e6dcc0');ball(-.5,1.0,2.1,.05,'7a1f28');hoop(2.0,2.75,.12,.3,.06,'e6dcc0',n=26);hoop(2.0,2.75,.23,.25,.06,'e6dcc0',n=26)
        ringLamp(.4,0,2.75,t,.45,gold,8);shine(.4,0,2.5,'ffe0ae',12,5.5);shine(-2.4,0,2.4,'9fc4ff',9,5);shine(1.8,1.8,2.2,'ffcf90',7,4);stand(1.6,-.95,-58,-4)
@inside('queen')
def queen_parlour():
    # Oil lamps, roulette, poker and a mechanical orchestra behind cut glass.
    with room(2) as (w,d,t):
        hull('6e1a24',t,walnut,'f2ebdb');herringbone(['7a4a2c','8a5a36','6b3f26'],.5,.1);wainscot('4a1018',gold,1.0,9);motif('8a2a34',gold,1.15,3.3,.46);trim('f2ebdb',t,0,.22);tinCeiling('f2ebdb','d8c9a8',t,.66)
        persian(0,0,5.0,4.4,'23454e','c89a4a','7a1f28')
        with local(-.3,-1.1):   # roulette
            B(0,0,.78,2.6,1.2,.14,'5a2c1a',.05);B(-.4,0,.86,1.6,1.0,.02,'1f6b4a');many(27,lambda i:B(-1.1+(i//3)*.16,(i%3-1)*.24,.873,.145,.22,.006,['b5322a',ink][(i//3+i)%2]));C(.85,0,.88,.44,.1,gloss('5a2c1a'),32,.48);many(24,lambda q:B(.85+cos(q*tau/24)*.34,sin(q*tau/24)*.34,.94,.09,.07,.012,['b5322a',ink][q%2] if q else '1f6b4a',0,(0,0,q*tau/24)));C(.85,0,.97,.16,.07,gold,16,.05);[C(i*1.05,j*.42,.36,.07,.72,'5a2c1a',12,.09) for i in (-1,1) for j in (-1,1)];many(7,lambda i:C(-.9+U(0,1.0),U(-.35,.35),.885+.0*i,.035,.03,pick(['b5322a','23656f',gold,cream]),12))
        for x,y in ((1.9,1.35),(-1.9,1.75)):   # card tables
            C(x,y,.75,.7,.1,'5a2c1a',32);C(x,y,.81,.62,.02,'1f6b4a',32);C(x,y,.38,.09,.7,'5a2c1a',14);C(x,y,.04,.36,.07,'5a2c1a',20)
            many(5,lambda q:(B(x+cos(q*tau/5)*.42,y+sin(q*tau/5)*.42,.826,.09,.13,.006,bone,0,(0,0,q*tau/5)),C(x+cos(q*tau/5+.5)*.45,y+sin(q*tau/5+.5)*.45,.84,.035,.04,pick(['b5322a','23656f',gold]),10)))
            for q in range(3):a=q*tau/3+.4;chair(x+cos(a)*1.02,y+sin(a)*1.02,a-pi/2,'5a2c1a','windsor','23656f')
        with wall('right') as L:   # orchestrion
            B(-.8,-.35,1.35,1.8,.66,2.7,'7a4a2c',.03);B(-.8,-.69,1.9,1.5,.03,1.1,glowing('ffcf80'));many(13,lambda i:C(-1.4+i*.1,-.72,1.75+.05*abs(i-6),.035,.7+.07*abs(i-6),gold,10));B(-.8,-.7,.75,1.5,.04,.8,'5a2c1a');C(-.8,-.74,.8,.3,.12,cream,28,front=True);hoop(-.8,-.81,.8,.3,.02,'b5322a',True,28);B(-.8,-.35,2.78,2.0,.76,.14,gold,.02);text(-.8,-.76,2.52,'HARMONIA',.17,'7a1f28','georgiab')
            hearth(1.6,'efe6d2',1.5,1.15)
            canvas_(1.6,2.3,1.5,.95,['b8cfe6','6f9ab0','2f6f7a','23454e'],19,gold)
        with wall('back') as L:framed(-2.35,-.05,2.2,.95,1.2,'23656f','NATCHEZ');framed(2.35,-.05,2.2,.95,1.2,'b5322a','CAIRO');sconce(-1.45,2.2,warm,gold);sconce(1.45,2.2,warm,gold)
        with wall('front') as L:
            for i in range(3):   # slot machines
                u=-1.9+i*.72;B(u,-.34,.38,.52,.5,.76,'5a2c1a',.02);B(u,-.34,1.08,.5,.46,.64,gold,.06);B(u,-.58,1.15,.36,.02,.2,ink);many(3,lambda k:(B(u-.11+k*.11,-.595,1.15,.095,.01,.17,cream),C(u-.11+k*.11,-.605,1.15,.03,.01,pick([red,lemon,'23656f']),10,front=True)));tube((u+.28,-.34,.95),(u+.32,-.34,1.32),.014,chrome);ball(u+.32,-.34,1.35,.035,red,n=1)
            canvas_(1.6,2.1,1.7,1.1,['f0c890','d98a5a','7a4a5a','23454e'],23,gold)
        chandelier(0,.1,3.0,t,(.7,.44,.24),gold);shine(0,.1,2.6,'ffd8a0',17,6);shine(-1.9,1.75,1.9,'ffcf90',8,3.8);shine(1.9,1.35,1.9,'ffcf90',8,3.8);shine(2.4,-1.4,1.1,'ff9a4c',7,3.5);stand(-2.2,-2.35,38,-6)
@inside('queen')
def queen_cabin():
    # Curved bunk, a rolltop with the log open and a model of the boat in a case.
    with room(3) as (w,d,t):
        hull('23454e',t,walnut,'efe6d2');planksFloor(['7a4a2c','8a5a36','6b3f26'],.18,'x');boards(['7a4a2c','85522f','6f4327'],0,1.2,.16,ALL,True);trim('5a2c1a',t,.0,.16);beams('5a2c1a',t,4,.16)
        with wall('back') as L:
            for u in (-2.1,0,2.1):C(u,-.03,2.05,.42,.08,gold,32,front=True);C(u,-.075,2.05,.35,.02,glowing('1d3f72'),32,front=True);C(u+.1,-.09,2.18,.07,.01,glowing('fff2cf'),16,front=True);many(4,lambda i:B(u+.05,-.095,1.95-i*.05,.26-.05*i,.006,.012,glowing('b8cfe6')));many(8,lambda q:ball(u+cos(q*pi/4)*.4,-.085,2.05+sin(q*pi/4)*.4,.018,ink,n=1))
        with local(2.1,.95,0,-pi/2):   # box bunk
            B(0,.35,.28,2.3,1.1,.56,'7a4a2c',.02);B(0,.35,.62,2.2,1.0,.16,cream,.05);B(.25,.35,.72,1.65,1.02,.08,'7a1f28',.03);B(-.85,.35,.77,.42,.7,.14,'f6f0e2',.06);[B(q*1.17,.35,1.25,.08,1.12,2.5,'5a2c1a',.02) for q in (-1,1)];B(0,.35,2.5,2.45,1.14,.1,'5a2c1a',.02);drapes(-1.1,-.7,.6,2.4,'23656f','1a4c54',-.2,False);drapes(.75,1.12,.6,2.4,'23656f','1a4c54',-.2,False);many(4,lambda i:(B(-.84+i*.56,-.21,.28,.5,.02,.4,'8a5a36'),ball(-.84+i*.56,-.23,.28,.02,gold,n=1)))
        with local(-2.15,1.55,0,.0):   # rolltop
            desk(0,0,1.5,.72,'7a4a2c','5a2c1a',0,.76);B(0,.26,1.05,1.5,.2,.56,'7a4a2c',.02);many(10,lambda i:B(-.63+(i%5)*.315,.15,.94+(i//5)*.24,.28,.02,.2,ink));B(0,-.1,.8,.52,.36,.03,cream);many(6,lambda i:B(-.12,-.22+i*.045,.818,.2,.006,.003,ink));bankerLamp(.55,.02,.78,'23656f');C(-.5,-.05,.84,.05,.1,gold,14)
        chair(-2.1,.75,pi,'5a2c1a','windsor','7a1f28')
        with local(-1.0,-.95+.0):   # model in a case
            B(0,0,.4,1.5,.55,.8,'5a2c1a',.02);B(0,0,.82,1.56,.6,.04,gold);B(0,0,.93,1.2,.24,.12,'efe6d2',.05);B(-.02,0,1.03,.95,.2,.08,cream);B(-.05,0,1.11,.75,.17,.07,cream);[C(-.2+q*.0,.05-.1*q,1.24,.02,.24,ink,8) for q in (0,1)];hoop(.66,0,1.0,.13,.02,'b5322a',True,18);[tube((i*.75,j*.27,.84),(i*.75,j*.27,1.5),.01,gold) for i in (-1,1) for j in (-1,1)];[B(0,j*.27,1.5,1.52,.02,.02,gold) for j in (-1,1)];[B(i*.75,0,1.5,.02,.55,.02,gold) for i in (-1,1)]
        with wall('left') as L:canvas_(.75,1.95,1.3,.9,['8fb0c4','4f7f94','23454e','122c38'],31,gold);many(4,lambda i:(tube((-1.6+i*.2,-.08,1.4),(-1.6+i*.2,-.08,2.3),.012,gold),))
        persian(-.6,.25,2.4,1.7,'7a1f28','c89a4a','23454e');hoop(-.4,.3,2.55,.16,.012,gold);C(-.4,.3,2.45,.1,.2,warm,16);tube((-.4,.3,2.55),(-.4,.3,t),.01,gold)
        shine(-.4,.3,2.25,'ffd8a0',13,5);shine(-2.0,1.3,1.5,'ffc070',6,3);shine(1.7,-.6,2.3,'ffcf90',7,4);stand(.95,-1.3,-34,-7)
# ---------------------------------------------------------------- The Palace
venue('palace',[('Backstage hall',14.5,2.6,21.7,9.6,4.0),('Rhinestone dressing room',14.5,-3.0,20.3,2.1,3.2),('Front porch dressing room',14.5,10.1,20.3,14.9,3.3),('Family room',-21.2,3.6,-14.5,10.2,3.6),('Hall of fame',-24.3,-17.2,-14.5,-9.2,5.2)],
 [way(14.25,7.0,'y',1.4,2.5,'case','88263b',gold),way(17.4,2.35,'x',1.05,2.25,'leaf','f08aa0',gold,-1,-1),way(17.4,9.85,'x',1.05,2.25,'leaf','365e58',gold,1,1),way(-14.25,7.0,'y',1.3,2.4,'case','88263b',gold),way(-14.25,-13.0,'y',1.5,2.6,'arch','88263b',gold)])
@inside('palace')
def palace_backstage():
    # Members' post boxes, the call board, cases on the move and one worn circle of the old stage.
    with room(1) as (w,d,t):
        hull('d8c49a',t,walnut,'efe2c4');planksFloor(['8a5a36','7a4e2d','9a6842'],.18);wainscot('6e4a2e',gold,1.05,10);trim('6e4a2e',t,0,.18);coffers('6e4a2e','efe2c4',t,3,3)
        with wall('right') as L:   # brass post boxes
            B(0,-.08,1.75,5.2,.16,2.0,'5a3822',.012);B(0,-.12,2.86,5.4,.24,.2,gold,.02);text(0,-.26,2.86,'MEMBERS',.15,'5a1f1c','georgiab')
            for i in range(18):
                for j in range(7):u=(i-8.5)*.283;z=.94+j*.27;B(u,-.17,z,.265,.03,.25,metal(pick(['b8924a','c9a254','a8823e'])),.006);B(u,-.19,z+.04,.13,.012,.07,ink);C(u,-.195,z-.06,.018,.02,gold,8,front=True)
            many(9,lambda i:B(U(-2.4,2.4),-.21,.98+.27*rnd.randint(0,6),.2,.05,.03,bone))
        with wall('back') as L:   # call board. Dressing-room door is left of centre
            B(2.1,-.04,2.0,2.1,.06,1.5,'5a3822');B(2.1,-.075,2.0,1.98,.02,1.38,'c49a62');text(2.1,-.095,2.58,'TONIGHT',.18,'5a1f1c','georgiab');many(15,lambda i:B(1.4+(i%5)*.35,-.09,2.3-(i//5)*.35,.27,.008,.28,pick([bone,'f3d98a','cfe0d8','eab7a0']),0,(0,U(-.1,.1),0)));many(15,lambda i:ball(1.4+(i%5)*.35,-.1,2.42-(i//5)*.35,.013,red,n=1))
            headshots(-3.4,-2.0,1.3,3.0,2,3,gold)
        with wall('front') as L:headshots(1.0,3.4,1.3,3.0,4,3,gold);framed(-2.4,-.05,2.1,1.2,1.6,'88263b','PALACE')
        with wall('left') as L:studioClock(-1.8,2.9);neonSign(-1.95,2.4,'on air',.34,coral)
        C(-.3,-.1,.022,1.25,.02,'c98a4e',48);many(12,lambda i:B(-1.35+i*.19,-.1,.036,.17,2*sqrt(max(0,1.18**2-(-1.05+i*.19)**2)),.008,pick(['b87a42','a86c38','c98a4e'])));hoop(-.3,-.1,.035,1.25,.02,gold,n=48)
        with local(2.3,-2.2):B(0,0,.42,1.5,.5,.14,'88263b',.05);[B(q*.62,0,.18,.08,.42,.36,'5a3822') for q in (-1,1)]
        for x,y,ww,h,a in ((-2.7,-2.5,1.1,.9,.1),(-2.65,-2.5,.8,1.45,.1)):
            with local(x,y,.0 if h<1 else .92,a):hh=.88 if h<1 else .5;B(0,0,.06+hh/2,ww,.7,hh,ink,.015);[B(i*ww/2,j*.35,.06+hh/2,.06,.06,hh,chrome) for i in (-1,1) for j in (-1,1)];[B(0,j*.355,zz,ww,.04,.05,chrome) for j in (-1,1) for zz in (.1,hh+.02)];text(0,-.37,.06+hh/2,'PALACE',.15,gold,'georgiab')
        acoustic(1.4,2.75,0,.2,'c98236');acoustic(2.0,2.8,0,-.1,'5a2c1a');uprightBass(-2.9,2.75,.3);cornerPlant(3.1,2.95,1.1)
        for x in (-1.8,1.6):chandelier(x,0,2.95,t,(.5,.3),gold)
        shine(-1.8,0,2.7,'ffdcae',14,6);shine(1.6,0,2.7,'ffdcae',14,6);shine(-1.6,2.6,2.6,'ffcf90',8,4);shine(2.2,-2.4,2.6,'ffcf90',8,4);stand(-2.4,-.9,62,-3)
@inside('palace')
def palace_rhinestone():
    # Pink, gold and louder than the band: for whoever headlines tonight.
    with room(2) as (w,d,t):
        hull('e88aa4',t,walnut,'f6dfe2',{'left':'c9486c'});carpet('f3dcd8','e88aa4',.4,'dot');trim('f6dfe2',t,.18,.18);motif('f3b8c4','c9983f',.4,2.9,.44,('front','right'),'star')
        with wall('left') as L:
            bulbMirror(-.9,1.75,1.3,1.35);bulbMirror(.9,1.75,1.3,1.35);B(0,-.28,.84,4.0,.56,.07,gloss('f6dfe2'),.012);[B(u,-.26,.4,.5,.48,.8,'e88aa4',.03) for u in (-1.7,0,1.7)];many(16,lambda i:C(-1.7+i*.2,-.2-.09*(i%2),.94,.022,.12,gloss(pick(['c9486c','f3b8c4','c9983f'])),8))
            C(1.65,-.28,1.02,.09,.28,gloss('f6dfe2'),16);[flower(1.65+U(-.2,.2),-.28+U(-.1,.1),1.26+U(0,.2),.08,pick(['e88aa4','c9486c',cream]),False) for _ in range(14)]
        ottoman(-1.75,-.9,.26,'c9486c',.48);ottoman(-1.75,.9,.26,'c9486c',.48)
        for x,y,a,c,tr,m in ((2.35,1.85,-.6,'f3dcd8','c9486c','rose'),(1.55,2.05,-.2,'23546b',gold,'star'),(2.4,.95,-1.2,'c9486c',gold,'star')):suit(x,y,a,c,tr,None,cream,m)
        sofa(1.95,-1.1,'c9486c',-pi/2,.8);roundTable(1.0,-1.15,.32,.42,'f6dfe2',gold);bottles(.95,-1.1,.44,1);C(1.1,-1.25,.5,.03,.12,glass,10)
        with wall('front') as L:B(1.0,-.05,2.0,1.4,.07,1.3,gold,.02);B(1.0,-.09,2.0,1.26,.02,1.16,'c9486c');[B(1.0,-.11,2.05,.62,.02,.1,gold,0,(0,q*pi/3+pi/6,0)) for q in range(3)];C(1.0,-.115,2.05,.2,.02,gold,5,front=True)
        chandelier(.1,0,2.45,t,(.55,.34,.18),gold);persian(.2,0,2.4,1.8,'c9486c','c9983f','f3dcd8')
        shine(.1,0,2.15,'ffdcd0',14,5);shine(-2.0,0,1.8,'ffe8d8',9,3.8);shine(1.9,1.4,2.3,'ffb0c8',8,3.8);stand(.45,-1.3,-38,-5)
@inside('palace')
def palace_porch():
    # A cabin porch built indoors: rockers, washboards and a screen door that still slaps.
    with room(3) as (w,d,t):
        hull('a98a62',t,'5a3822','8a6a48');planksFloor(['9a8468','8a7458','a89276'],.2);boards(['b09a78','a08a68','bca684'],0,t,.2);beams('5a3822',t,4,.16)
        with wall('back') as L:   # porch view of the hills at dusk
            B(0,-.03,1.95,4.6,.05,1.7,glowing('f0a878'))
            for k,(c,zz) in enumerate((('b87a7a',1.9),('8a5f78',1.68),('5a4a68',1.46),('2f4a44',1.28))):poly([(-2.3,1.1),(2.3,1.1)]+[(2.3-i*.46,zz+.13*sin(i*1.1+k*2)) for i in range(11)],-.065-.012*k,.01,c)
            C(.9,-.06,2.35,.17,.01,glowing('fff0cf'),24,front=True);[B(u,-.16,1.65,.13,.16,3.3,'e6d9bd') for u in (-2.35,-.8,.8,2.35)];B(0,-.16,1.06,4.8,.14,.09,'e6d9bd');many(30,lambda i:B(-2.25+i*.155,-.16,.6,.045,.045,.88,'e6d9bd'));B(0,-.16,2.85,4.9,.16,.14,'e6d9bd')
        for x,a in ((-1.1,.25),(.55,-.25)):   # rocking chairs
            with local(x,.75,0,a+pi):chair(0,0,.0,'365e58','windsor','c9983f');[line([(q*.2,-.42,.1),(q*.2,-.15,.02),(q*.2,.2,.02),(q*.2,.5,.12)],.02,'365e58') for q in (-1,1)]
        C(-.28,.85,.28,.24,.56,'8a5430',18,.28);[hoop(-.28,.85,z,.27,.012,gun,n=18) for z in (.12,.44)];C(-.28,.85,.58,.3,.03,'6b4a2f',22);mug(-.35,.8,.6,'365e58');acoustic(-2.0,1.0,0,.6,'c98236');uprightBass(2.25,1.45,-.5)
        with wall('left') as L:   # hanging things that make a tune
            hungGuitar(-1.3,1.3,'c98236',False,.6);C(-.55,-.08,1.75,.2,.06,bone,26,front=True);hoop(-.55,-.12,1.75,.205,.014,chrome,True,26);B(-.55,-.08,2.2,.05,.05,.6,walnut);B(.3,-.06,1.75,.42,.04,.7,'8a6a48');B(.3,-.085,1.75,.34,.02,.5,chrome);many(9,lambda i:B(.3,-.1,1.54+i*.052,.33,.012,.016,'b8c0c0'));quilt(1.45,1.75,1.1,1.2,['7a2f2a','e6d9bd','365e58','c9983f'],5)
        with wall('right') as L:bulbMirror(-.6,1.7,1.1,1.1,'8a6a48');B(-.6,-.25,.84,1.6,.5,.06,'8a5a36',.012);[B(-.6+q*.7,-.25,.41,.07,.42,.82,'5a3822') for q in (-1,1)];bottles(-1.1,-.2,.87,2)
        barstool(1.9,.6,'365e58',gun,.5)
        for i in range(3):C(-1.6+i*1.5,-.4,2.85,.07,.2,warm,14);hoop(-1.6+i*1.5,-.4,2.98,.06,.008,gun);tube((-1.6+i*1.5,-.4,2.98),(-1.6+i*1.5,-.4,t),.008,gun)
        stringLights((-2.7,1.7,2.7),(2.7,1.7,2.7),14,.15);roundRug(0,-.3,1.0,['7a2f2a','e6d9bd','365e58','c9983f'])
        shine(0,-.4,2.6,'ffd8a0',13,5);shine(0,1.6,2.0,'ffb080',9,4.5);shine(2.0,.4,2.1,'ffdcb0',6,3.2);stand(-1.6,-1.1,24,-4)
@inside('palace')
def palace_family():
    # Where the house band eats: a big round table, a yellow kitchen and lemonade for everybody.
    with room(4) as (w,d,t):
        hull('e8c878',t,walnut,'f6edd6');checkFloor('efe2c4','365e58',.5);beadboard('f6edd6','8a5a36',1.05);trim('8a5a36',t,0,.14);beams('f6edd6',t,4,.16)
        with wall('left') as L:
            with local(-.3,0):counterRun(3.6,'365e58','d9a56a',.9,.62,6);dishes(3.4,1.6);dishes(3.4,2.0)
            C(-1.4,-.3,1.12,.13,.4,glass,20);C(-1.4,-.3,1.06,.12,.26,glowing('f3d860'),20);many(5,lambda i:C(-1.0+i*.12,-.3,.98,.035,.12,glass,10));many(3,lambda i:(C(.0+i*.42,-.32,.95,.15,.03,bone,20),C(.0+i*.42,-.32,1.0,.12,.07,pick(['c9803d','a55b2c','e3b36b']),20)))
        fridge(-2.9,2.55,pi/2,'8d2f2a',1.7,.74);range_(-2.95,-2.6,pi/2)
        with local(.25,.15):   # table for ten
            C(0,0,.76,1.05,.06,'9a6842',40);C(0,0,.38,.14,.72,'6e4a2e',16);C(0,0,.04,.5,.08,'6e4a2e',24)
            many(7,lambda i:(C(cos(i*tau/7)*.72,sin(i*tau/7)*.72,.8,.14,.015,cream,20),C(cos(i*tau/7+.28)*.82,sin(i*tau/7+.28)*.82,.85,.035,.11,glass,10)));C(0,0,.86,.13,.14,'365e58',18,.16);[ball(U(-.1,.1),U(-.1,.1),.98+U(0,.05),.05,pick(['c8372d','e8c060','5a9460']),n=1) for _ in range(8)]
        for i in range(7):a=i*tau/7;chair(.25+cos(a)*1.45,.15+sin(a)*1.45,a-pi/2,['8d2f2a','365e58','d9a56a','23546b'][i%4],'windsor')
        with wall('back') as L:poster(-1.6,2.1,.9,1.25,'8d2f2a',cream,'SUPPER','EVERY SHOW NIGHT','sun','8a5a36');menu(.0,2.05,1.5,1.2,'Tonight',(('Chicken','free'),('Beans','free'),('Pie','sing first')));headshots(1.3,3.0,1.35,2.75,3,2,gold)
        with wall('front') as L:win(-1.3,2.05,1.6,1.4,'8a5a36','dusk',(2,1),True,'8d2f2a');headshots(.8,2.9,1.35,2.75,4,2,gold)
        pendant(.25,.15,2.15,t,'8d2f2a','dome',.36);cornerPlant(2.85,-2.75,1.0);acoustic(2.85,2.75,0,-.7,'c98236')
        shine(.25,.15,1.95,'ffe0ae',16,6);shine(-2.2,.0,2.6,'ffe6c0',10,4.5);shine(1.9,2.0,2.6,'ffd8a0',7,4);shine(1.9,-2.0,2.6,'ffd8a0',7,4);stand(2.35,-1.25,-62,-6)
@inside('palace')
def palace_fame():
    # Museum gallery: suits in lit cases, guitars that wrote the hits and a rotunda of bronze names.
    with room(5) as (w,d,t):
        hull('22305c',t,'5a4a48','1a2446');checkFloor(gloss('d8d0c0'),gloss('3a3440'),.8);trim('c9983f',t,.0,.12);trim('1a2446',t-.16,.24,.2)
        for k,r in enumerate((2.6,2.2,1.8)):hoop(0,0,t-.06-.05*k,r,.05,[gold,glowing('ffd9a0'),gold][k],n=56)
        for i in range(16):a=i*tau/16;beam((cos(a)*.5,sin(a)*.5,t-.1),(cos(a)*2.55,sin(a)*2.55,t-.06),.06,gold)
        def showcase(u,W,label):
            B(u,-.3,.3,W,.6,.6,'1a1420',.01);B(u,-.03,1.75,W,.05,2.3,'6e1a2c');B(u,-.3,2.98,W,.6,.16,'1a1420',.01);B(u,-.32,2.88,W-.14,.42,.03,warm);[B(u+q*W/2,-.3,1.75,.05,.6,2.3,gold) for q in (-1,1)];B(u,-.61,.42,W*.5,.02,.12,gold);text(u,-.625,.42,label,.07,ink,'georgiab')
        with wall('back') as L:
            for i,(c,tr,p,m,l) in enumerate((('e8dcc0','c8372d',None,'rose','THE ROSE SUIT'),('23546b',gold,None,'star','MIDNIGHT STAR'),('6e1a2c',gold,ink,'star','LAST TOUR'),('2f7f78','e8b04a',None,'rose','JUBILEE'))):
                u=-3.45+i*2.3;showcase(u,2.0,l)
                with local(u-.38,-.3,.6):suit(0,0,0,c,tr,p,cream,m)
                hungGuitar(u+.45,1.45,['c98236','c8372d','e6d2a0','5a2c1a'][i],i==1,.62,-.06)
        with wall('left') as L:
            for i in range(15):   # bronze plaques
                u=-2.6+(i%5)*1.3;z=1.35+(i//5)*1.05;B(u,-.05,z,.9,.08,.8,metal('8a5a32',.35),.015);C(u,-.1,z+.1,.19,.03,metal('a86e3c',.3),22,front=True);C(u,-.12,z+.12,.1,.03,metal('b87c46',.3),18,front=True);B(u,-.1,z-.26,.6,.02,.09,metal('b87c46',.3));B(u,-.1,z-.14,.3,.02,.03,metal('b87c46',.3))
        with wall('front') as L:
            text(0,-.06,4.2,'HALL OF FAME',.62,gold,'georgiab');many(24,lambda i:disc(-4.1+(i%8)*1.17,2.95-(i//8)*.86,.3,[gold,chrome,gold,shiny][(i*3+i//8)%4],['7a2f2a','23546b','e8b04a','365e58'][i%4],-.04,'1a1420'))
        for x,y,fn in ((-2.6,.6,0),(2.4,1.1,1),(-1.9,-2.0,2)):   # plinths
            C(x,y,.45,.5,.9,'e6dcc8',32);C(x,y,.92,.54,.05,gold,32)
            if fn==0:scaled(acoustic,x,y,.95,.3,.75,0,0,'e0b060')
            elif fn==1:hat(x,y,.98,cream,1.6);bootPair(x+.0,y-.3,.95,'c8372d',.2)
            else:scaled(typewriter,x,y,.95,.4,1.3,0)
            for i in range(6):a=i*tau/6;C(x+cos(a)*.95,y+sin(a)*.95,.45,.02,.9,gold,8);ball(x+cos(a)*.95,y+sin(a)*.95,.92,.035,gold,n=1)
            line([(x+cos(i*tau/18)*.95,y+sin(i*tau/18)*.95,.82-.09*abs(sin(i*pi/3))) for i in range(19)],.018,'88263b',6)
        C(0,0,.02,1.3,.016,gloss('6e1a2c'),48);hoop(0,0,.03,1.3,.02,gold,n=48);[B(0,0,.032,2.0,.2,.006,gold,0,(0,0,q*pi/5)) for q in range(5)]
        with local(2.7,-2.2,0,.0):B(0,0,.42,1.6,.5,.12,'88263b',.05);[B(q*.65,0,.18,.08,.42,.36,'1a1420') for q in (-1,1)]
        shine(0,0,4.3,'ffe6c0',22,8);shine(-2.9,2.7,2.7,'ffdca0',12,4.5);shine(1.6,2.7,2.7,'ffdca0',12,4.5);shine(-3.8,-.6,3.4,'ffcf90',10,5);shine(0,-2.9,3.6,'ffd8a8',10,5.5);stand(3.4,-.3,-72,1)
