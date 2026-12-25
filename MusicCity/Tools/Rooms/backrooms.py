"""A back room for each of the 14 Broadway ground floors, plus taps, stage gear and merch on the main floors.

Run by broadway_inside.py in its own copy of the room kit, so wall() and room() are the ones in suites.py.
strip_plan.back(code) says where the room is. Room 0 is the main floor and room 1 the back room, whose door is
in the middle of the wall that faces the main floor: left for rooms east of it, right for rooms west of it."""
import strip_plan as spc
doors_={
'428':('arch','7a2430',gold,1.25),'422':('drape','b45ccc','6d2b85',1.15),'420':('barn','9a2f22','5a3820',1.2),
'418':('case','9aa8ad','c3ccd1',1.1),'416B':('case','4a2414','c98a4a',1.2),'412':('drape','a81c2a',gold,1.2),
'410':('case','e0694a','fbf6ea',1.2),'408':('vault',gun,gun,1.15),'400':('arch','3a2418','5c3024',1.3),
'421':('case','c8302a','c3ccd1',1.3),'419':('steel','a8281c','23262c',1.1),'411':('barn','8a4f28','6b3a20',1.5),
'409':('arch','fff3f6',gold,1.2),'401':('glass','1f4a3a','c9a45a',1.15)}
back_rooms={}
def back(code):
    def keep(fn):back_rooms[code]=fn;return fn
    return keep
def plan_back(code):
    """Registers the two rooms and returns the hole to cut in the main floor's wall."""
    global R
    R='bw'+code;w,d,h=next(r for r in spc.rows if r[0]==code)[3:6]
    label,x0,y0,x1,y1,t,door_y=spc.back(code);side=1 if x0>0 else -1
    style,c,fr,wide=doors_[code]
    suite(R,[('Main floor',-w,-d,w,d,h),(label,x0,y0,x1,y1,t)],[way(side*(w+.25),door_y,'y',wide,2.3,style,c,fr,-side,1)])
    lamps.clear();stands.clear();stands[0]=[0,-d+.94,0,-4]
    clear_doors(R);return list(openings)
def draw_back(code):
    back_rooms[code]();dress(code);hang_doors(R)
    rooms_=plans_[R][0]
    folder=src.parents[1]/'Content/Python/suites';folder.mkdir(exist_ok=True)
    (folder/(R+'.json')).write_text(json.dumps(dict(rooms=[[*r] for r in rooms_],views=[[*stands[i],0,rooms_[i][0]] for i in (0,1)],doors=door_list(R),lights=lamps)),newline='\n')
    finish()
def signature(u,z,s_,c,y=-.02):text(u,y,z,pick(['Willie','Patsy','Hank','Loretta','Kris','Roger','Mel','Faron','Dottie','Waylon','George J','Tootsie']),s_,c,'segoescb',angle=U(-.3,.3),deep=0)
# ---------------------------------------------------------------- Legends Corner
@back('428')
def gold_room():
    # Gold and platinum to the ceiling, a listening pit and one very good jukebox.
    with room(1) as (w,d,t):
        hull('6e1f2a',t,ink,'2a1512');checkFloor(gloss('f1e6cc'),gloss('7a2430'),.55);tinCeiling('b98a4a','8a5f2c',t,.7);wainscot('3f1d14',gold,1.0,9);trim('3f1d14',t,.14,.16)
        for k in ('back','front'):
            with wall(k) as L:
                n=int(L/.8);many(n*3,lambda i:disc((i%n-(n-1)/2)*.8,1.42+(i//n)*.64,.24,[gold,chrome,gold,shiny][(i*3+i//n)%4],pick(['c8372d','1f8a88','e0a030','f2e4c0']),-.03,'2a1512'))
        with wall('right') as L:
            for u,c in ((-1.75,'c8372d'),(1.75,'1f8a88')):   # lit cases with stage-worn guitars
                B(u,-.3,1.35,1.3,.55,2.3,'3f1d14',.02);B(u,-.56,1.45,1.1,.05,1.9,'f2e4c0');hungGuitar(u,1.35,c,u>0,1.15,-.55);B(u,-.6,2.42,1.0,.06,.05,warm);B(u,-.6,.44,.5,.03,.1,gold)
            jukebox(0,-.42,0)
            neonSign(0,2.55,'Solid gold',.34,lemon)
        roundRug(0,0,1.75,['7a2430','e0a030','f2e4c0','3f1d14']);C(0,0,.22,.55,.42,'3f1d14',30);C(0,0,.45,.6,.05,gloss('7a4a2c'),30)
        C(0,0,.52,.2,.1,'5a2c1a',4);C(0,0,.6,.17,.02,shiny,26);tube((.14,.1,.6),(.18,.14,.86),.014,gold);line([(.18,.14,.86),(.12,.1,.98),(.02,.05,1.02)],.02,gold);C(-.12,.0,1.12,.05,.02,gold);tube((.02,.05,1.02),(-.22,-.05,1.2),.03,gold,16,.22)
        for a in (.7,2.27,3.84,5.41):chair(cos(a)*1.35,sin(a)*1.35,a-pi/2,'c8372d','club','e0a030')
        chandelier(0,0,2.7,t,(.62,.4),gold);shine(0,0,2.4,'ffd59a',16,6);shine(1.9,-1.5,2.2,'ffe0b0',9,4);shine(1.9,1.5,2.2,'ffe0b0',9,4);shine(-1.6,0,2.6,'ffb870',7,4);stand(-2.1,-.95,62,-5)
# ---------------------------------------------------------------- Tootsie's
@back('422')
def alley_room():
    # Songwriters waited here between sets next door. Everyone signed the wall.
    with room(1) as (w,d,t):
        hull('9a4fb0',t,ink,'4a1f5c',{'right':'8d3fa6'});planksFloor(['7a4a6a','6d4060','8a5a7a'],.2);beadboard('6d2b85','f3d3f2',.95);trim('f3d3f2',t,.0,.12);beams('6d2b85',t,4,.18)
        for k in ('back','front','right'):
            with wall(k) as L:many(int(L*5),lambda i:signature(U(-L/2+.4,L/2-.4),U(1.15,t-.35),U(.12,.24),pick(['f3d3f2','ffe39a','ffb7dc',ink])))
        with wall('back') as L:
            bulbMirror(-.9,1.75,1.5,1.0,'f3d3f2');B(-.9,-.26,.84,2.2,.5,.06,gloss('f3d3f2'),.012);[B(-.9+q*1.0,-.26,.42,.06,.44,.82,'6d2b85') for q in (-1,1)];ottoman(-.9,-.9,.24,'e85ac0',.46);bottles(-1.6,-.2,.87,4);tableLamp(.05,-.22,.87,'ffb7dc',gold)
            headshots(.75,2.2,1.4,2.4,3,2,gold)
        with wall('right') as L:   # stage door to the alley
            B(1.35,-.04,1.1,1.15,.1,2.2,'35103f');B(1.35,-.1,1.08,.98,.05,2.08,gloss('8a3a2a'));B(1.35,-.13,1.62,.5,.02,.5,glass);tube((.95,-.16,1.02),(1.75,-.16,1.02),.025,chrome);neonSign(1.35,2.52,'ALLEY',.26,ice,None,'impact');exitGlow(.35,2.45)
            hoop(-.95,-.05,2.0,.42,.03,pink,True,30);[ball(-.95+cos(q*tau/5)*.2,-.08,2.0+sin(q*tau/5)*.2,.17,'c867dd',.3,1,1) for q in range(5)];ball(-.95,-.12,2.0,.09,lemon,n=1)
        sofa(1.35,.85,'8d3fa6',-pi/2,.95);roundTable(.35,.85,.4,.44,'35103f',gold);pages(.3,.8,.46,.3,4);mug(.55,1.0,.46,pink);openCase(.3,-1.35,.5,'2a1712','e85ac0');acoustic(-1.7,1.5,0,.5,'d98a3a')
        with local(2.35,-.45):B(0,0,.4,.5,.4,.8,'6d2b85',.02);[B(U(-.03,.03),0,.86+.09*q,.3,.22,.08,pick(['d9a441','b5322a','f3d3f2']),.008) for q in range(3)]   # cigar boxes that held the IOUs
        persian(.1,.1,2.4,1.9,'5a2a6a','f3b0e0','35103f');flamp(2.0,2.0,0,1.65,'f3d3f2')
        stringLights((-w/2+.1,-1.2,t-.3),(w/2-.1,-1.0,t-.3),16,.22,(pink,lemon,ice));stringLights((-w/2+.1,1.2,t-.3),(w/2-.1,1.0,t-.3),16,.22,(pink,lemon,ice))
        shine(0,0,2.3,'ffd0e8',14,5.5);shine(-.9,1.9,1.8,'ffe4c8',9,3.8);shine(1.7,-1.2,2.1,'8ae0ff',7,3.8);shine(1.5,1.2,2.0,'ff9ad8',7,4);stand(-1.85,-.95,58,-5)
# ---------------------------------------------------------------- Second Fiddle
@back('420')
def barn_radio():
    # A Saturday-night barn dance still goes out live from the hayloft studio.
    with room(1) as (w,d,t):
        hull('7a4a28',t,'5a3820','3a2416');planksFloor(['9a6a3c','85572f','a87848'],.26);boards(['a5713f','8f5d32','7a4c28','b98450'],0,t,.28,ALL,True)
        for y in (-1.6,0,1.6):B(0,y,t-.25,w,.2,.22,'5a3820');[beam((q*w/2*.98,y,t-1.1),(q*(w/2-.9),y,t-.3),.14,'5a3820') for q in (-1,1)]
        with wall('left') as L:   # control desk under the station sign
            B(0,-.06,2.25,2.9,.1,.85,'3a1d10');text(0,-.13,2.36,'WDSF 650',.42,glowing('ffc060'),'georgiab');text(0,-.13,2.02,'THE BARN DANCE HOUR',.16,cream,'georgiab')
            with local(0,-.62):
                B(0,0,.76,2.4,.75,.07,gloss('8a5a36'),.012);[B(q*.95,0,.37,.4,.6,.73,'5a3820') for q in (-1,1)];B(0,.08,.9,1.1,.36,.2,'3f6a62',.03);many(8,lambda i:C(-.45+i*.13,-.12,.94,.028,.03,cream,12,front=True));[C(q*.2,-.115,.99,.05,.02,warm,16,front=True) for q in (-1,1)]
                for q in (-1,1):C(q*.86,.05,.83,.22,.06,'3a2416',26);C(q*.86,.05,.87,.2,.012,shiny,30);C(q*.86,.05,.879,.07,.004,pick(['c8372d','e0a030']),16)
            chair(0,-1.35,pi,'8a5a36','office','b0462c')
        with wall('back') as L:
            quilt(-1.2,1.75,1.7,1.7,['c8372d','f2e4c0','1f6f78','e0a030'],4,-.03);studioClock(0,2.5)
            for i in range(4):hungGuitar(.55+i*.55,1.7,pick(['ae4818','c4642a','8f3a14']),False,.6)
        with wall('front') as L:
            B(-1.4,-.3,1.0,1.1,.5,2.0,'3b4a4a',.03);[C(-1.7+i*.3,-.56,1.65,.11,.03,cream,20,front=True) for i in range(3)];many(4,lambda i:C(-1.72+i*.21,-.52,1.15,.05,.24,glowing('ff9a4a'),10));B(-1.4,-.56,1.15,.9,.02,.36,glass);many(5,lambda i:C(-1.75+i*.17,-.57,.72,.04,.04,ink,12,front=True))
            poster(.35,1.85,.85,1.2,'e6cf96','8a2a1e','SATURDAY','BARN DANCE','sun','5a3820');poster(1.45,1.85,.85,1.2,'9a2f22','f2e4c0','FIDDLERS','CONVENTION','rings','5a3820')
        for x,y,a in ((1.35,1.7,.2),(.35,1.75,-.1),(.85,1.72,.05)):   # hay bales for the audience
            z=.21 if x!=.85 else .63
            with local(x,y,z,a):B(0,0,0,.95,.5,.4,'d9b04a',.04);[B(q*.25,0,0,.02,.52,.42,'8a5a26') for q in (-1,1)];many(12,lambda i:beam((U(-.45,.45),-.25,U(-.18,.18)),(U(-.45,.45),-.29,U(-.18,.18)),.012,'f0d070'))
        roundRug(.35,-.35,1.15,['9a2f22','e6cf96','1f6f78','e6cf96']);mic(.35,-.35,0,1.6);uprightBass(1.6,-1.6,-.5);acoustic(1.75,.75,0,-.9,'ae4818')
        with local(-.75,-1.15,0,.6):barstool(0,0,'b0462c',gun,.6)
        for x in (-.9,1.1):pendant(x,-.2,2.45,t,'9a2f22','dome',.26)
        shine(0,-.2,2.3,'ffcf90',15,5.8);shine(-1.7,0,2.0,'ffb060',9,4);shine(1.4,1.6,2.2,'ffc070',8,4);shine(-1.2,-1.8,1.4,'ff9a4a',5,3);stand(1.95,-.75,-62,-5)
# ---------------------------------------------------------------- Layla's
@back('418')
def silver_trailer():
    # A riveted aluminium travel trailer backed up to the wall and never moved again.
    with room(1) as (w,d,t):
        hull(metal('aab6ba',.2),t,'8a6a4a',metal('c3ccd1',.2));planksFloor(['d8b48a','cba478','e2c29a'],.16);al=metal('c3ccd1',.22);barrel(al,1.55,1.35,5,metal('8f9ba0',.25),16,'x')
        for k in ('back','front'):
            with wall(k) as L:many(int(L/.2),lambda i:[ball(-L/2+.1+i*.2,-.01,z,.012,'8f9ba0',n=1) for z in (.75,1.5)]);B(0,-.012,.36,L,.02,.72,'3a9a9b')
        with wall('right') as L:   # rounded end window with the desert outside
            B(0,-.03,1.45,2.0,.05,1.0,'8f9ba0',.04);skyline(0,1.45,1.86,.88,'dusk',-.06,3);[B(q,-.1,1.45,.04,.05,.9,'8f9ba0') for q in (-.32,.32)]
        with local(w/2-.75,0):   # wraparound dinette
            B(.38,0,.24,.6,d-.3,.46,'14565a');B(.38,0,.51,.6,d-.3,.12,'e85aa0',.04);B(.63,0,.9,.14,d-.3,.6,'e85aa0',.05);many(9,lambda i:B(.55,-d/2+.35+i*(d-.7)/8,.9,.03,.02,.52,'f7a0cc'))
            C(-.38,0,.7,.52,.05,gloss('f4efe2'),30);hoop(-.38,0,.7,.52,.03,chrome,n=30);C(-.38,0,.35,.05,.68,chrome,12);C(-.38,0,.03,.3,.05,chrome,20);mug(-.5,.15,.73,'e85aa0');candle(-.3,-.1,.73)
        with wall('back') as L:   # galley
            with local(-.55,0):
                counterRun(2.2,'3a9a9b',gloss('f4efe2'),.86,.5,4,chrome);B(-.5,-.26,.88,.5,.34,.04,chrome);line([(-.5,-.1,.88),(-.5,-.1,1.12),(-.5,-.24,1.14)],.014,chrome);many(2,lambda i:hoop(.35+i*.3,-.26,.885,.1,.014,ink,n=18));crate(.85,-.25,.86,.3,.2,'c98a52');upperRun(1.9,'3a9a9b',1.52,.42,.26,3,True,chrome)
            neonSign(1.5,1.6,'desert rose',.26,pink)
        with wall('front') as L:
            B(.75,-.3,.26,1.9,.55,.5,'14565a');B(.75,-.3,.55,1.9,.58,.13,'f1c84b',.04);[B(.75+q*.7,-.16,.76,.36,.12,.32,['e85aa0','3a9a9b'][q>0],.05,(.2,0,0)) for q in (-1,1)]
            many(4,lambda i:disc(-1.6+i*.42,1.35,.16,shiny,['e85aa0','f1c84b','3a9a9b','d8452f'][i],-.02));poster(.75,1.3,.9,.62,'f1c84b','8a2a5a','ROUTE 70','KEEP WEST','sun',chrome,-.02)
        cactusPot(-w/2+.45,-1.2,0,.9)
        stringLights((-w/2+.2,-.9,2.3),(w/2-.3,-.9,2.3),18,.12,(pink,lemon,ice));stringLights((-w/2+.2,.9,2.3),(w/2-.3,.9,2.3),18,.12,(lemon,ice,pink))
        persian(-.6,0,2.6,1.1,'e85aa0','f1c84b','14565a');shine(-1.2,0,2.2,'ffe0c0',12,5);shine(1.4,0,2.1,'ffb0d0',10,4.5);shine(-.2,.9,1.4,'7af0e8',5,3);stand(-w/2+.75,-.35,82,-5)
def cactusPot(x,y,z,s_):
    with local(x,y,z,0,s_):
        C(0,0,.2,.2,.4,'c2694a',18,.24);C(0,0,.85,.11,1.0,'2f8a5a',12);ball(0,0,1.35,.11,'2f8a5a')
        for q,h_ in ((-1,.8),(1,1.0)):tube((0,0,h_),(q*.27,0,h_),.06,'2f8a5a');tube((q*.27,0,h_),(q*.27,0,h_+.3),.06,'2f8a5a');ball(q*.27,0,h_+.3,.06,'2f8a5a')
        flower(0,0,1.48,.09,'e85aa0',False)
# ---------------------------------------------------------------- Robert's
@back('416B')
def grill():
    # Ten stools, one griddle and the fried bologna sandwich that pays the light bill.
    with room(1) as (w,d,t):
        hull('efe0c0',t,'5a3a24','d8c8a8');checkFloor(gloss('a83224'),gloss('efe0c0'),.4);tiled(['efe6d2','e6dabc','f6efdf'],0,1.5,.22,.11,ALL,'a83224');tinCeiling('e2d2ac','c9b688',t,.6);trim('4a2414',t,0,.14)
        with wall('right') as L:
            with local(0,0):counterRun(4.6,'8a4a2a',chrome,.9,.7,6);B(-.3,-.4,.96,1.5,.55,.08,gun,.01);many(8,lambda i:C(-.9+(i%4)*.38,-.28-.24*(i//4),1.01,.12,.025,pick(['d98a7a','c97868']),18));many(3,lambda i:B(.75+i*.24,-.35,1.0,.18,.3,.1,'e0a860',.03))
            B(-.3,-.35,2.25,2.0,.7,.45,chrome,.03);B(-.3,-.71,2.25,1.9,.02,.3,'a83224');text(-.3,-.73,2.25,'FRIED  BOLOGNA',.2,cream,'georgiab')
            menu(1.55,2.05,1.35,1.3,'Griddle',(('Bologna','6.00'),('Burger','8.50'),('Fries','3.00'),('Moon pie','1.50')),'2a1712');clock(-1.75,2.3,.26,'a83224',1,10)
        with local(.7,0):   # horseshoe counter
            B(0,0,.5,.6,4.0,1.0,'4a2414');many(12,lambda i:B(-.32,-1.83+i*.333,.52,.04,.27,.8,['a83224','c98a4a'][i%2]));B(-.02,0,1.03,.85,4.2,.07,gloss('efe0c0'),.02);B(-.45,0,1.03,.03,4.2,.05,chrome);tube((-.5,-1.9,.2),(-.5,1.9,.2),.025,gold)
            for i in range(5):y=-1.6+i*.8;barstool(-.95,y,'a83224',chrome,.72);C(-.12,y,1.075,.13,.015,cream,22);B(-.12,y,1.12,.15,.15,.08,'e0a860',.03);B(-.12,y,1.115,.17,.17,.02,'d98a7a');C(.14,y+.2,1.13,.035,.13,gloss(['c8372d','e0b030'][i%2]),12,.028)
        with wall('back') as L:
            for j in range(3):
                B(-.4,-.18,1.62+j*.48,3.4,.34,.04,'8a4a2a');many(9,lambda i:bootPair(-1.95+i*.39,-.18,1.64+j*.48,pick(['a83224','3a2418','c98a4a','1f5f63','efe0c0','2a3a6a']),0,gold))
        with wall('front') as L:headshots(-1.9,.1,1.65,2.6,5,2,'4a2414');neonSign(1.3,2.1,'EAT',.6,coral,None,'impact');hat(1.3,-.2,1.65,'c9a46c',1.2)
        for y in (-1.5,0,1.5):pendant(.7,y,2.3,t,'a83224','dome',.2)
        shine(.6,0,2.2,'ffdca8',15,5.5);shine(1.9,-.3,1.8,'ffc890',8,3.5);shine(-1.5,1.2,2.5,'ffd8a0',9,4.5);shine(-1.5,-1.4,2.4,'ff9a80',6,3.8);stand(-1.95,-.95,60,-6)
# ---------------------------------------------------------------- The Stage
@back('412')
def prop_store():
    # A moon on a rope, plywood clouds and mountains from thirty years of shows.
    with room(1) as (w,d,t):
        hull('2a1a1e',t,'3a2a24','1a1014');planksFloor(['4a3426','553c2c','40291f'],.24);brickwork(['5a2a26','6b342c','4c231f'],0,t,('back','front'),.5,.18)
        for x in (-1.8,0,1.8):tube((x,-d/2,t-.35),(x,d/2,t-.35),.035,gun)
        with wall('right') as L:   # painted flats
            B(0,-.05,1.75,L-.2,.05,3.4,'24407a');[ball(U(-L/2+.3,L/2-.3),-.09,U(2.2,3.3),.018,warm,n=1) for _ in range(40)]
            for y_,c,pts in ((-.16,'5a5a9a',[(-2.8,0),(-2.8,1.1),(-1.9,1.9),(-1.1,1.3),(-.2,2.2),(.8,1.3),(1.7,1.9),(2.8,1.0),(2.8,0)]),(-.34,'3a6a6a',[(-2.8,0),(-2.8,.7),(-1.5,1.3),(-.3,.7),(1.1,1.35),(2.1,.7),(2.8,.95),(2.8,0)]),(-.52,'c8902f',[(-2.8,0),(-2.8,.35),(-1.2,.6),(.6,.32),(2.0,.62),(2.8,.35),(2.8,0)])):poly([(max(-L/2+.1,min(L/2-.1,a)),z) for a,z in pts],y_,.05,c)
        with local(.75,.65):   # the paper moon
            poly([(cos(a)*.85,2.0+sin(a)*.85) for a in [pi*.5+q*pi/14 for q in range(15)]]+[(cos(a)*.62+.12,2.0+sin(a)*.72) for a in [pi*1.5-q*pi/14 for q in range(15)]],0,.1,glowing('ffdf8a'));[tube((x,0,2.0+z),(x,0,t-.35),.01,cream,5) for x,z in ((-.05,.8),(-.6,.55))];C(-.42,-.07,2.2,.05,.02,ink,12,front=True)
        for x,y,z,s_ in ((-.9,1.5,2.6,.8),(1.7,-.9,2.7,1.0),(-.5,-1.6,2.85,.7)):   # clouds
            with local(x,y,z,.2,s_):[C(a,-.01*k,b_,r,.04,'dfe6f2',22,front=True) for k,(a,b_,r) in enumerate(((-.35,0,.22),(0,.1,.32),(.36,0,.24)))];B(0,0,-.13,1.0,.04,.18,'dfe6f2');[tube((q*.3,0,.1),(q*.3,0,(t-.35-z)/s_),.008,cream,4) for q in (-1,1)]
        with wall('back') as L:clothesRail(2.2,['a81c2a','e9dcc0','2f5fb8','c9942f','3a6a6a','8e1420'],1.75,-.4,1.15);[hat(-.9+i*.45,-.35,1.85,pick(['c9a46c','a81c2a',ink]),1,gold) for i in range(5)]
        with wall('front') as L:
            for j in range(3):B(.6,-.22,.5+j*.7,2.6,.42,.05,'6b4a30')
            many(5,lambda i:trophy(-.45+i*.4,-.22,.53,gold,1.3));many(4,lambda i:C(-.3+i*.6,-.22,1.42,.17,.4,pick(['c8372d','2f5fb8','c9942f']),20,.12));many(3,lambda i:ball(0+i*.6,-.22,2.1,.18,pick(['e9dcc0','c9942f']),1,1.2));[B(.6+q*1.3,-.22,1.0,.06,.42,2.0,'6b4a30') for q in (-1,1)]
        with local(-.45,-.15,0,.35):B(0,0,.3,1.1,.62,.5,'8a5a36',.03);B(0,0,.6,1.12,.64,.14,'6b3a22',.05);[B(q*.4,0,.35,.07,.66,.62,gold) for q in (-1,1)];B(0,-.34,.52,.16,.03,.16,gold)
        with local(-.9,-1.45):star5_(0,0,1.0,.85);tube((0,.08,.2),(0,.4,.02),.03,'6b4a30')
        suitcaseStack(1.45,1.7,.3,['a81c2a','c9942f','3a6a6a'],3);many(3,lambda i:(ball(-2.0,1.5+i*.25-.2,.14,.14,'b99a6a',.8,1.2),tube((-2.0,1.3+i*.25,.25),(-2.0,1.3+i*.25,t-.3),.008,cream,4)))
        shine(.3,0,2.9,'ffdca0',14,6);shine(.6,.2,2.0,'ffe49a',9,4);shine(1.6,-1.4,1.9,'8fb0ff',9,4.5);shine(-1.6,1.6,2.4,'ffb890',8,4);stand(-2.2,-.95,60,-3)
def star5_(x,y,z,r):
    pts=[(x+cos(pi/2+i*pi/5)*(r if i%2==0 else r*.42),z+sin(pi/2+i*pi/5)*(r if i%2==0 else r*.42)) for i in range(10)]
    poly(pts,y,.1,gold);many(10,lambda i:ball(pts[i][0]*.88+x*.12,y-.07,pts[i][1]*.88+z*.12,.035,warm,n=1))
# ---------------------------------------------------------------- Big Time Boots
@back('410')
def bootmaker():
    # Lasts, hides and a treadle machine: every custom pair starts at this bench.
    with room(1) as (w,d,t):
        hull('d8c09a',t,'6b4a30','efe4cc');planksFloor(['9a6a3c','8a5d34','a87848'],.2);beadboard('2f8f8a','fbf6ea',1.0);trim('fbf6ea',t,0,.16);beams('8a5a36',t,4,.18)
        hides=['a83224','c98a4a','5a2c17','1f5f63','e0b060','3a2418','8a5a2a','d98a9a']
        with wall('right') as L:   # hides on a rail
            tube((-1.9,-.28,2.55),(1.9,-.28,2.55),.025,gold)
            for i in range(9):
                u=-1.7+i*.42;c=hides[i%8];poly([(u-.19,2.52),(u+.19,2.52),(u+.23,1.9),(u+.17,1.35),(u+.05,1.12),(u-.08,1.25),(u-.2,1.4),(u-.22,2.0)],-.28+.03*(i%2),.02,c)
        with wall('back') as L:   # lasts by the hundred
            def lasts(j,z,w_,h_):many(int(w_/.21),lambda i:(B(-w_/2+.1+i*.21,-.2,z+.05,.075,.22,.08,'d9b07a',.03),C(-w_/2+.1+i*.21,-.13,z+.13,.035,.14,'d9b07a',10)))
            shelving(L-.7,2.6,8,'8a5a36',lasts,.36,'6b4a30')
        with wall('front') as L:
            for i,(c,c2) in enumerate((('fbf6ea','a83224'),('e6b84a','2a3a6a'),('fbf6ea','1f5f63'))):   # pattern sheets
                u=-1.6+i*.95;B(u,-.02,1.85,.78,.02,1.05,c);poly([(u-.12,2.25),(u+.14,2.25),(u+.12,1.75),(u+.28,1.6),(u+.26,1.5),(u-.12,1.5)],-.04,.012,c2);[line([(u-.08,-.05,1.65+k*.13),(u,-.05,1.72+k*.13),(u+.09,-.05,1.65+k*.13)],.008,gold,4) for k in range(4)]
            clock(1.6,2.1,.26,'e0694a',10,8);B(1.55,-.24,.45,1.2,.42,.9,'2f8f8a',.02);many(6,lambda i:(B(1.55+(i%2-.5)*.56,-.46,.18+(i//2)*.28,.5,.02,.24,'fbf6ea'),ball(1.55+(i%2-.5)*.56,-.48,.18+(i//2)*.28,.022,gold,n=1)))
        with local(.35,-.2):   # long bench
            B(0,0,.84,1.0,2.7,.1,'c08a52',.02);[B(a*.4,q*1.2,.4,.1,.1,.8,'8a5a36') for a in (-1,1) for q in (-1,1)];B(0,0,.25,.85,2.4,.04,'8a5a36');many(4,lambda i:bootPair(-.05+U(-.05,.05),-1.0+i*.45,.89,pick(hides),1.2,gold));many(6,lambda i:tube((.36,.55+i*.09,.9),(.24,.55+i*.09,.9),.014,pick([gold,'5a2c17',chrome]),8));C(.1,1.15,.93,.07,.08,gun,14);B(-.25,.9,.9,.3,.4,.012,'a83224')
        with local(-1.35,1.45,0,-.3):   # treadle machine
            B(0,0,.74,1.0,.5,.05,'8a5a36',.01);[beam((q*.42,y,.02),(q*.36,y,.72),.035,gun) for q in (-1,1) for y in (-.18,.18)];hoop(.3,0,.4,.2,.02,gun,True,22);B(-.0,0,.86,.52,.14,.07,ink,.02);B(.2,0,.92,.12,.14,.2,ink,.03);B(-.24,0,.98,.1,.12,.2,ink,.03);B(0,0,1.06,.52,.12,.1,ink,.03);tube((-.24,0,.88),(-.24,0,.78),.01,chrome);C(.33,0,1.0,.09,.04,chrome,18,front=True);B(0,-.07,1.06,.3,.01,.03,gold);B(0,0,.12,.4,.3,.03,gun)
        barstool(-.55,.15,'e0694a',gun,.6);barstool(-.95,.85,'2f8f8a',gun,.5)
        for y in (-1.1,.6):pendant(.35,y,2.2,t,'e0694a','dome',.24)
        shine(.3,-.2,2.0,'fff0d0',15,5.5);shine(1.8,.6,2.4,'ffe0a8',9,4);shine(-1.3,1.4,2.2,'ffdca0',8,4);shine(-1.0,-1.5,2.4,'fff0d8',7,4);stand(-2.0,-.95,60,-7)
# ---------------------------------------------------------------- Lucky Bastard
@back('408')
def high_rollers():
    # Behind the vault door: one oval table, a wall of chips and no clocks.
    with room(1) as (w,d,t):
        hull('0f4a38',t,'2a1410','2a1410');carpet('0d2f26','b98a2f',.5,'diamond');wainscot('2a1410',gold,1.05,9);motif('1f6a50','c9942f',1.25,t-.3,.5,ALL,'diamond');coffers('2a1410','0f4a38',t,3,3,gold);trim('2a1410',t,.16,.16)
        with local(-.35,0):   # poker table
            for s_,z,c,h_ in ((1.0,.74,'5a2418',.12),(.93,.815,gloss('2a1410'),.05),(.8,.835,'12694a',.03)):
                emit([(cos(q*tau/40)*.82*s_,(sin(q*tau/40)*1.45)*s_,z+k*h_-h_/2) for k in (0,1) for q in range(40)],[tuple(range(40,80)),tuple(reversed(range(40)))]+[(q,(q+1)%40,40+(q+1)%40,40+q) for q in range(40)],c)
            [C(0,q*.75,.35,.18,.68,'5a2418',14,.12) for q in (-1,1)];[C(0,q*.75,.03,.34,.06,'5a2418',20) for q in (-1,1)]
            many(5,lambda i:B(.0,-.3+i*.15,.856,.13,.09,.006,bone));many(26,lambda i:C(U(-.45,.45),U(-.9,.9),.87,.03,U(.02,.08),pick(['c8302a','1a5aa0','f2ead6','1f7a4a']),10))
            for i in range(7):a=i*tau/8+.4;chair(cos(a)*1.32,sin(a)*1.98,a-pi/2,'5a2418','windsor','8e1f24')
        with wall('left') as L:   # chip vault and cards
            many(80,lambda i:C(-1.75+(i%20)*.184,-.08,1.35+(i//20)*.24,.075,.1,['c8302a','1a5aa0','f2ead6','1f7a4a'][(i%20+i//20)%4],14,front=True));B(0,-.05,1.72,3.9,.05,1.1,'0a2018');B(0,-.16,2.34,4.0,.2,.08,gold);B(0,-.16,1.12,4.0,.2,.06,gold)
            neonSign(0,2.72,'no limit',.34,lemon)
        with wall('back') as L:
            B(-.6,-.3,.5,2.3,.5,1.0,'2a1410',.02);B(-.6,-.32,1.03,2.4,.58,.06,gloss('0f4a38'),.012);bottles(-1.5,-.22,1.06,10,.13);many(6,lambda i:C(.1+i*.09,-.4,1.12,.035,.1,glass,10));mirrorGlass(-.6,1.9,2.0,1.2)
            canvas_(1.6,1.95,1.0,1.3,['c9942f','8e1f24','0d2f26','2a1410'],31,gold)
        with wall('front') as L:
            for i in range(4):u=-1.65+i*1.1;B(u,-.03,2.0,.75,.03,1.1,'f7f1de',.03);text(u-.24,-.055,2.36,'AKQJ'[i],.24,['c8302a',ink][i%2],'georgiab');suit_=[(0,.26),(.2,0),(0,-.26),(-.2,0)];poly([(u+a,1.95+b_) for a,b_ in suit_],-.055,.012,['c8302a',ink][i%2]);text(u+.24,-.055,1.6,'AKQJ'[i],.24,['c8302a',ink][i%2],'georgiab')
        with local(-.35,0,2.1):B(0,0,.1,.5,2.1,.18,'0f4a38',.03);B(0,0,0,.42,2.0,.03,warm);[tube((0,q*.8,.18),(0,q*.8,t-2.1),.012,gold) for q in (-1,1)]
        shine(-.35,-.55,1.9,'ffe0a0',13,4.5);shine(-.35,.55,1.9,'ffe0a0',13,4.5);shine(1.8,1.6,2.4,'7affc0',6,4);shine(-1.9,-1.5,2.4,'ffc870',7,4);stand(1.9,-1.35,-52,-7)
def mirrorGlass(u,z,w,h):B(u,-.03,z,w+.14,.05,h+.14,gold,.01);B(u,-.06,z,w,.02,h,metal('8aa0a0',.1))
# ---------------------------------------------------------------- Whiskey Row
@back('400')
def cellar():
    # Brick vault, barrels three high and a tasting table lit by the bottle candles.
    with room(1) as (w,d,t):
        hull('4a2a20',t,'5a544e','2a1a14');slabFloor('6b655e','4a4540',.9,['5a544e','7a736a']);bc=['6b3a2a','7a4432','5c3024','84503c'];brickwork(bc,0,1.75,ALL,.46,.17);barrel('6b3a2a',1.7,1.35,4,'84503c',18,'x')
        for k in ('back','front'):
            with wall(k) as L:
                for j in range(2):
                    B(0,-.45,.12+j*.86,L-.5,.9,.1,'3a2418')
                    for i in range(int((L-.6)/.85)):
                        u=-L/2+.72+i*.85;z=.55+j*.86;C(u,-.46,z,.37,.8,pick(['8a5430','94592f','7d4a28']),20,front=True);[C(u,-.46+q,z,.385,.045,gun,20,front=True) for q in (-.3,.3)];C(u,-.865,z,.29,.015,'a5693c',18,front=True)
                        text(u,-.88,z+.04,pick(['1959','1972','1984','1990','WR','WR']),.14,'3a2418','georgiab')
        with wall('right') as L:   # tasting shelf at the far end
            shelving(1.9,1.65,4,'3a2418',lambda j,z,w_,h_:many(int(w_/.17),lambda i:(C(-w_/2+.1+i*.17,-.17,z+.1,.05,.2,gloss(pick(['c8842f','a8601f','e0a040'])),12),C(-w_/2+.1+i*.17,-.17,z+.24,.02,.09,ink,8))),.3,'2a1a14');hoop(0,-.08,2.2,.42,.05,glowing('ffb442'),True,32);text(0,-.08,2.2,'WR',.42,glowing('ff9934'),'georgiab')
        B(0.1,0,.74,3.0,.82,.09,'8a5430',.02);[C(.1+q*1.05,0,.35,.26,.7,'7d4a28',18,.3) for q in (-1,1)]
        many(6,lambda i:(C(-1.05+i*.46,.2*(1 if i%2 else -1),.83,.045,.09,gloss('d98a2f'),12,.05),B(-1.05+i*.46,.2*(1 if i%2 else -1),.79,.2,.14,.015,'3a2418')));many(4,lambda i:(C(-.9+i*.66,0,.9,.045,.22,gloss('2f4a34'),12,.03),candle(-.9+i*.66,0,1.0,cream)))
        for i in range(3):
            for q in (-1,1):C(-.85+i*.95,q*.72,.25,.19,.48,'8a5430',16,.22);C(-.85+i*.95,q*.72,.5,.2,.04,'c98a3a',18)
        for x in (-1.6,.1,1.8):ringLamp(x,0,2.45,2.95,.36,gun,8)
        shine(.1,0,2.1,'ffb860',15,5.5);shine(-1.9,0,2.2,'ffb060',10,4.5);shine(2.3,0,2.0,'ffa040',9,4);stand(-w/2+.7,-.05,88,-5)
# ---------------------------------------------------------------- AJ's
@back('421')
def lanes():
    # Two duckpin lanes left over from the 1950s, still scored by hand.
    with room(1) as (w,d,t):
        hull('16335c',t,ink,'0c1a30',{'left':'0c1a30'});planksFloor([gloss('d9a56a'),gloss('cf9858'),gloss('e2b47c')],.1,'x');trim(chrome,t,.1,.08)
        for k in ('back','front'):
            with wall(k) as L:B(0,-.02,.6,L,.04,1.2,gloss('c8302a'));[B(0,-.05,z,L,.06,.05,chrome) for z in (.1,1.2)];[line([(-L/2,-.06,q),(L/2,-.06,q)],.02,neon(c)) for q,c in ((2.75,'ff4a4a'),(2.88,'3acaff'))];[B(-L/2+.8+i*1.35,-.03,1.95,.95,.04,1.05,['1d4a7c','c8302a','e0a030'][i%3],.02) for i in range(int(L/1.35))];[pin(-L/2+.8+i*1.35+q*.22,-.09,1.5,1.9) for i in range(int(L/1.35)) for q in (-1,0,1)]
        X=-w/2
        for y in (-1.15,1.15):
            for q in (-1,1):B(X+3.4,y+q*.66,.015,6.4,.16,.05,gun)
            B(X+3.4,y,.004,6.4,1.12,.02,gloss('e8c48c'));[B(X+3.4,y+q*.28,.016,6.4,.006,.004,'8a5a36') for q in (-1,0,1)];[B(X+5.0+abs(q)*.25,y+q*.2,.018,.16,.05,.004,'8a2a1e') for q in (-2,-1,0,1,2)]
            [pin(X+.75-r*.17+.17,y+(k-r/2)*.2,.03,1.0) for r in range(4) for k in range(r+1)]
            B(X+.18,y,.5,.05,1.4,1.0,ink)
        with wall('left') as L:   # pin deck hood and scoreboard
            B(0,-.55,1.5,L,1.0,.9,'c8302a',.03);B(0,-1.07,1.5,L-.2,.03,.7,'0c1a30');text(0,-1.1,1.5,'DUCKPINS',.52,glowing('ffd84a'),'impact');[pin(q*2.05,-1.1,1.23,3.2) for q in (-1,1)]
            B(0,-.05,2.5,3.6,.06,.7,'0c1a30');text(0,-.1,2.62,"AJ'S  STRIKE  CLUB",.26,ice,'arialbd');text(0,-.1,2.3,'HI SCORE   BUBBA   212',.18,coral,'courbd')
        with local(X+7.15,0):   # ball return
            B(0,0,.34,1.3,.36,.3,'c8302a',.08);B(0,0,.5,1.2,.24,.04,chrome,.02);many(7,lambda i:ball(-.5+i*.165,(-1)**i*.04,.6,.08,gloss(['c8302a','1d6aa0','e0a030','2f8a5a'][i%4])))
        with wall('front') as L:boothSeat(L/2-1.35,-.36,0,'c8302a','16335c',1.7,1.1)
        with wall('back') as L:   # shoes in cubbyholes. Mirrored so the counter is by the door
            B(L/2-1.3,-.2,1.4,2.0,.36,1.0,'5a3a24');many(15,lambda i:(B(L/2-2.05+(i%5)*.375,-.39,1.08+(i//5)*.32,.33,.02,.27,ink),B(L/2-2.05+(i%5)*.375,-.4,1.02+(i//5)*.32,.2,.05,.08,['c8302a','f2e4c0','1d6aa0'][i%3],.02)));B(L/2-1.3,-.95,.5,2.0,.4,1.0,gloss('1d4a7c'),.05);B(L/2-1.3,-.95,1.03,2.1,.5,.05,chrome,.02);register(L/2-.7,-.95,1.06)
        for x in (X+2,X+4.4,X+6.8):B(x,0,t-.05,.5,3.6,.06,cool);
        shine(X+1.2,0,1.9,'ffe0b0',12,5);shine(X+4,0,2.8,'cfe4ff',13,6);shine(X+7,0,2.8,'d8ecff',14,6);shine(X+6.5,1.8,2.4,'ff7a70',6,4);stand(w/2-.75,-.45,-86,-4)
def pin(x,y,z,s_=1):
    with local(x,y,z,0,s_*.8):C(0,0,.05,.035,.1,gloss('f8f4ea'),10,.05);C(0,0,.13,.05,.08,gloss('f8f4ea'),10,.026);C(0,0,.185,.027,.03,red,10,.025);ball(0,0,.225,.034,gloss('f8f4ea'),1,1.15,1)
# ---------------------------------------------------------------- Boogie Bar
@back('419')
def tattoo():
    # Flash on every inch of wall, a barber chair and somebody's motorcycle.
    with room(1) as (w,d,t):
        hull('1c1a1c',t,ink,'141214',{'left':'a8281c'});checkFloor(gloss('23262c'),gloss('e9dcc0'),.45);trim('23262c',t,.12,.1);tiled(['e9dcc0','dccfb0','f2e8d2'],0,1.25,.2,.1,('back','front'),ink)
        art_=['star','sun','rings','guitar','bars','boot']
        for k in ('back','front'):
            with wall(k) as L:
                n=int((L-.4)/.62)
                many(n*2,lambda i:poster((i%n-(n-1)/2)*.62,1.65+(i//n)*.78,.5,.66,pick(['f2e8d2','e6d3a6','efdcc0']),pick(['a8281c','1c1a1c','1f6f78','c8762a']),pick(['MOM','TWANG','RIDE','LUCK','HANK','LOVE']),'615',pick(art_),ink))
        with wall('left') as L:
            pts=[(-.0,1.2),(-.85,2.05),(-.8,2.5),(-.4,2.7),(0,2.4),(.4,2.7),(.8,2.5),(.85,2.05),(0,1.2)];line([(a,-.09,b_) for a,b_ in pts],.035,coral);line([(-1.35,-.1,1.55),(1.35,-.1,2.55)],.025,lemon);poly([(1.35,2.42),(1.55,2.63),(1.27,2.62)],-.1,.03,lemon);text(0,-.14,2.02,'INK',.55,white,'georgiab')
            with local(-1.65,0):counterRun(1.3,'23262c',chrome,.86,.5,3,chrome);many(12,lambda i:C(-.55+(i%6)*.2,-.18-.15*(i//6),.94,.035,.14,gloss(pick(['c8302a','1d6aa0','e0a030','2f8a5a','1c1a1c','8a3a7a'])),10,.03))
        with local(-.35,-.3,0,.6):   # hydraulic chair
            C(0,0,.05,.4,.1,chrome,26);C(0,0,.3,.09,.45,chrome,16);B(0,0,.6,.62,.66,.16,'a8281c',.05);B(0,.42,1.0,.58,.16,.85,'a8281c',.06,(-.35,0,0));B(0,.62,1.55,.34,.12,.24,'a8281c',.05,(-.35,0,0));[(B(q*.38,.05,.86,.1,.55,.07,'23262c',.03),tube((q*.38,.2,.6),(q*.38,.2,.84),.02,chrome)) for q in (-1,1)];B(0,-.55,.4,.5,.4,.08,'a8281c',.03,(.6,0,0))
        with local(-1.05,-.85):barstool(0,0,ink,chrome,.52)
        with local(.42,.45):C(0,0,.45,.03,.9,chrome,10);C(0,0,.03,.22,.05,chrome,16);B(0,0,.9,.5,.36,.04,chrome,.01);many(5,lambda i:C(-.18+i*.09,.05,.96,.022,.08,gloss(pick(['c8302a','1d6aa0','e0a030'])),8));line([(.1,-.1,.95),(.2,-.25,1.0),(.05,-.35,.85),(-.3,-.5,.8)],.01,ink,5)
        motorbike(1.0,1.55,.12)
        B(0,0,t-.05,.18,3.2,.05,cool);B(-1.4,0,t-.05,.18,3.2,.05,cool);hoop(1.35,-1.5,.04,.3,.05,ink,n=26)
        shine(-.6,-.2,2.5,'fff0e0',14,5.2);shine(-1.8,.2,1.9,'ff6a60',8,4);shine(1.2,1.0,2.3,'ffc890',9,4.5);shine(.8,-1.5,2.3,'d8e8ff',6,4);stand(1.95,-.6,-66,-6)
def motorbike(x,y,a,c='a8281c'):
    with local(x,y,.36,a):
        for q in (-.72,.78):hoop(q,0,0,.31,.07,'1b1c20',True,26);hoop(q,0,0,.24,.018,chrome,True,22);many(10,lambda i:tube((q,0,0),(q+cos(i*pi/5)*.24,0,sin(i*pi/5)*.24),.006,chrome,4));C(q,0,0,.05,.1,chrome,14,front=True)
        ball(.12,0,.42,.25,gloss(c),.62,.62);B(-.34,0,.38,.6,.26,.09,ink,.04);[beam((q,0,z),(q2,0,z2),.05,gun) for q,z,q2,z2 in ((-.72,0,-.1,.1),(-.1,.1,.35,.4),(-.6,.3,.35,.4))];[tube((.78,q*.07,0),(.48,q*.07,.62),.025,chrome) for q in (-1,1)]
        tube((.46,-.32,.72),(.46,.32,.72),.018,chrome);ball(.62,0,.5,.1,chrome);ball(.68,0,.5,.075,warm);many(3,lambda i:B(.05,0,.02+i*.07,.3-.04*i,.24,.05,chrome,.01));[tube((.1,q*.15,-.08),(-.95,q*.17,-.06),.04,chrome) for q in (-1,1)];B(-.95,0,.33,.3,.14,.03,gloss(c),.01)
# ---------------------------------------------------------------- Friends in Low Places
@back('411')
def bull_ring():
    # Eight seconds. Sign the waiver by the door.
    with room(1) as (w,d,t):
        hull('9a5a34',t,'8a6236','3a2014');B(0,0,.004,w,d,.02,'c79a5c');many(150,lambda i:B(U(-w/2+.1,w/2-.1),U(-d/2+.1,d/2-.1),.018,U(.08,.2),.015,.006,pick(['e0b860','a87840','f0d080']),0,(0,0,U(0,3))));boards(['a86238','96542e','bb7442'],0,t,.34,ALL,True)
        for y in (-2.5,0,2.5):B(0,y,t-.2,w,.24,.26,'6b3a20')
        with local(.7,0):   # padded ring and the bull
            many(16,lambda i:B(cos(i*tau/16)*2.05,sin(i*tau/16)*2.05,.17,.44,.84,.3,['a83224','f2e4c0'][i%2],.06,(0,0,i*tau/16)));C(0,0,.05,1.9,.1,'23262c',36);C(0,0,.45,.2,.8,gun,18,.14)
            with local(0,0,1.05,.5):
                B(0,0,0,1.15,.52,.5,'5a2c1a',.2);ball(-.72,0,.12,.25,'5a2c1a',.85,.9);ball(-.92,0,.02,.14,'8a5a3a',.9,.8);[line([(-.72,q*.18,.28),(-.74,q*.42,.34),(-.82,q*.5,.55)],.04,bone,8) for q in (-1,1)];B(.08,0,.27,.5,.42,.06,'a83224',.03);tube((-.1,0,.3),(-.1,0,.42),.03,cream);line([(.58,0,.12),(.75,0,.0),(.78,0,-.3)],.025,'3a1d10');[ball(-.86,q*.13,.18,.03,ink,n=1) for q in (-1,1)]
        with wall('right') as L:
            B(0,-.06,2.35,3.6,.1,1.1,'2a1410');text(0,-.13,2.62,'BAD BULL',.46,glowing('ffbc57'),'georgiab');text(-.85,-.13,2.15,'8.00',.42,coral,'courbd');text(.75,-.13,2.15,'SECONDS',.28,cream,'arialbd');many(26,lambda i:ball(-1.8+(i%13)*.3,-.13,1.82 if i<13 else 2.88,.035,warm,n=1))
        for k in ('back','front'):
            with wall(k) as L:   # rails, hay and hats
                many(3,lambda i:haybale(-L/2+.75+i*1.0,-.4,.2));many(2,lambda i:haybale(-L/2+1.25+i*1.0,-.4,.6));many(5,lambda i:(B(-.2+i*.75,-.05,2.1,.06,.12,.05,gun),hat(-.2+i*.75,-.22,2.05,pick(['c9a46c','efe2c6',ink,'8a5a36']),1.1,'a83224')))
        with wall('left') as L:
            for q in (-1,1):poster(q*2.0,1.95,.9,1.3,['e0b860','a83224'][q>0],['5a1f1c','f2e4c0'][q>0],['RIDE','RODEO'][q>0],['AT YOUR RISK','TONIGHT'][q>0],['sun','star'][q>0],'6b3a20')
        for y in (-1.5,1.5):   # fence posts with a rope either side of the gate
            C(-w/2+1.35,y,.55,.07,1.1,'6b3a20',10);C(-w/2+1.35,y*1.9,.55,.07,1.1,'6b3a20',10);[beam((-w/2+1.35,y,z),(-w/2+1.35,y*1.9,z),.09,'8a4f28') for z in (.45,.85)]
        for x,y in ((-1.3,-1.6),(-1.3,1.6),(2.1,0)):pendant(x,y,2.9,t,gun,'dome',.34)
        shine(.7,0,3.1,'ffe0a8',20,6.5);shine(-2.0,1.8,2.6,'ffb860',10,5);shine(-2.0,-1.8,2.6,'ffb860',10,5);shine(3.0,0,2.0,'ff9a5a',8,4);stand(-w/2+.65,-.35,78,-6)
def haybale(x,y,z):
    with local(x,y,z,U(-.05,.05)):B(0,0,0,.95,.5,.38,'d9b04a',.04);[B(q*.25,0,0,.02,.515,.4,'8a5a26') for q in (-1,1)];many(10,lambda i:beam((U(-.45,.45),-.25,U(-.16,.16)),(U(-.45,.45),-.29,U(-.16,.16)),.012,'f0d070'))
# ---------------------------------------------------------------- Nudie's
@back('409')
def chapel():
    # Twenty-minute weddings, rhinestones included. The organ only knows waltzes.
    with room(1) as (w,d,t):
        hull('f7d3e0',t,'8a1f4a','fff3f6',{'left':'e85a90'});carpet('f3e6ea','e85a90',.55,'dot');wainscot('fff3f6',gold,.95,9);trim('fff3f6',t,.14,.16);barrel('fbe4ec',2.35,1.05,5,gold,16,'x')
        B(.1,0,.012,w-.4,1.15,.02,'c93674')
        with wall('left') as L:   # neon heart over the altar
            h_=[(sin(q*tau/40)**3*1.05,2.05+.86*(cos(q*tau/40)-.38*cos(2*q*tau/40)-.14*cos(3*q*tau/40)-.05*cos(4*q*tau/40))) for q in range(41)];line([(a,-.1,b_) for a,b_ in h_],.045,pink);line([(a*.82,-.1,2.05+(b_-2.05)*.82) for a,b_ in h_],.028,white);text(0,-.12,2.05,'I do',.5,white,'segoescb')
            B(0,-.6,.09,2.6,1.1,.18,'fff3f6',.02);B(0,-.42,.62,1.2,.42,.88,gloss('fff3f6'),.03);many(18,lambda i:ball(-.5+(i%6)*.2,-.645,.42+(i//6)*.2,.022,pick([gold,pink,ice]),n=1));B(0,-.42,1.08,1.3,.5,.05,gold,.01);[candle(q*.45,-.42,1.1,'fff3f6') for q in (-1,1)]
            for i in range(26):a=pi*i/25;flower(cos(a)*1.45,-.32,1.55+sin(a)*1.35,.17,pick(['e8263a','ff7ab0','fff3f6','ffd84a']))
            for q in (-1,1):[flower(q*1.45,-.32,.25+j*.22,.16,pick(['e8263a','ff7ab0','fff3f6'])) for j in range(6)]
        for i in range(3):   # pews
            for q in (-1,1):
                x=-.45+i*.92;B(x,q*1.32,.42,.4,1.35,.06,'fff3f6',.015);B(x+.2,q*1.32,.72,.06,1.35,.62,'fff3f6',.015);[B(x+.03,q*1.32+e*.67,.42,.5,.06,.84,gold,.01) for e in (-1,1)];flower(x+.03,q*.63,.86,.12,'ff7ab0')
        for k in ('back','front'):
            with wall(k) as L:[archWindow(-1.35+i*1.35,1.72,.72,1.05,gold,['e85a90','ffd84a','8a5ad0','4ac0c8']) for i in range(3)]
        hammond(-1.55,-1.75,.5,'fff3f6');suit(-1.75,1.75,.6,'fff3f6','e85a90','fff3f6',cream,'rose')
        for x in (-1.0,1.0):hoop(x,0,2.7,.34,.02,gold,n=26);tube((x,0,2.7),(x,0,3.35),.012,gold);ball(x,0,2.66,.13,warm);many(26,lambda q:tube((x+cos(q*tau/26)*.34,sin(q*tau/26)*.34,2.7),(x+cos(q*tau/26)*.34,sin(q*tau/26)*.34,2.48),.009,'fff3f6',4))
        shine(-1.0,0,2.4,'ffe0ea',13,5);shine(1.0,0,2.4,'ffe8dc',12,5);shine(-1.9,0,1.9,'ff8ac0',10,4);stand(w/2-.65,-.28,-84,-3)
# ---------------------------------------------------------------- Merchants
@back('401')
def apothecary():
    # The hotel's 1892 drug store: two hundred drawers, soda taps and cures for heartache.
    with room(1) as (w,d,t):
        hull('1f4a3a',t,'3a2418','f1e8d2');checkFloor(gloss('f1eee6'),gloss('1f4a3a'),.42);tinCeiling('f1e8d2','dfd0aa',t,.62);trim('c9a45a',t,.12,.16)
        tint=['2f6fae','c8842f','2f8a6a','8a3a5a','f1eee6','5a3a8a']
        def cures(j,z,w_,h_):many(int(w_/.16),lambda i:(C(-w_/2+.1+i*.16,-.17,z+.09,U(.045,.062),.18,gloss(pick(tint)),12),C(-w_/2+.1+i*.16,-.17,z+.2,.025,.05,gold,8)))
        for k in ('left','back'):
            with wall(k) as L:
                B(0,-.2,.62,L-.3,.4,1.24,'5a2c1c');nx=int((L-.4)/.29)
                for i in range(nx):
                    for j in range(4):u=(i-(nx-1)/2)*.29;B(u,-.41,.22+j*.28,.26,.03,.24,'7a4228',.006);B(u,-.43,.27+j*.28,.13,.012,.06,'f1e8d2');ball(u,-.44,.18+j*.28,.016,gold,n=1)
                B(0,-.22,1.27,L-.2,.5,.05,gloss('f1eee6'))
                with local(0,0,1.3):shelving(L-.4,1.6,4,'5a2c1c',cures,.3,'2a1712')
        with local(-.75,.0):   # marble soda counter
            B(0,0,.52,.5,3.0,1.04,'1f4a3a');many(6,lambda i:(B(.265,-1.25+i*.5,.52,.03,.42,.8,'2a5c48'),B(.285,-1.25+i*.5,.52,.02,.32,.68,'1f4a3a')));B(.05,0,1.07,.72,3.2,.06,gloss('f1eee6'),.015);tube((.42,-1.4,.2),(.42,1.4,.2),.022,gold)
            for q in (-.75,.75):tube((-.05,q,1.1),(-.05,q,1.5),.035,gold,12);line([(-.05,q,1.48),(.05,q,1.56),(.14,q,1.46),(.14,q,1.36)],.025,gold);ball(-.05,q,1.56,.05,gold);C(.14,q,1.16,.05,.13,glass,12,.06)
            C(-.02,0,1.14,.11,.12,gloss('f1eee6'),18,.14);tube((.0,0,1.18),(.12,.06,1.38),.02,gloss('f1eee6'));for_scale(.0,-.32)
            for i in range(4):barstool(.85,-1.2+i*.8,'2f6a54',gold,.74)
        with wall('back') as L:tube((-L/2+.3,-.5,2.55),(L/2-.3,-.5,2.55),.02,gold);[tube((.9+q*.2,-.95,.05),(.9+q*.2,-.52,2.6),.022,'c9a45a') for q in (-1,1)];many(8,lambda i:tube((.7,-.92+.05*i,.3+i*.3),(1.1,-.92+.05*i,.3+i*.3),.016,'c9a45a'))
        with wall('front') as L:
            mirrorGlass(-.6,1.85,1.7,1.3);text(-.6,-.09,2.2,'CURES & CORDIALS',.17,gold,'georgiab');clock(1.35,2.1,.28,gold,8,5);boothSeat(-.6,-.36,0,'2f6a54','5a2c1c',1.9,1.1);sconce(-1.75,1.95,warm,gold);sconce(.55,1.95,warm,gold)
        roundTable(.65,-1.35,.36,.72,gloss('f1eee6'),gold)
        for x in (-.7,.9):pendant(x,.0,2.45,t,gold,'globe')
        shine(0,0,2.3,'ffeccc',15,5.6);shine(-1.6,1.0,2.4,'ffe0a8',9,4);shine(1.4,1.3,2.3,'ffe8c4',8,4);shine(-1.5,-1.4,2.2,'d8ffe0',6,3.8);stand(1.75,-.75,-60,-6)
def for_scale(x,y):   # little brass balance
    with local(x,y,1.1):B(0,0,.02,.12,.3,.04,'5a2c1c');tube((0,0,.03),(0,0,.3),.01,gold);tube((0,-.14,.3),(0,.14,.3),.008,gold);[(tube((0,q*.14,.3),(0,q*.14,.14),.003,gold,4),C(0,q*.14,.13,.06,.015,gold,16)) for q in (-1,1)]
# ---------------------------------------------------------------- main floors
def dress(code):
    """Taps, tills and stage gear. gig.py stands people on these floors, so keep to the edges it leaves free."""
    w,d,h=next(r for r in spc.rows if r[0]==code)[3:6]
    with room(0):
        if code=='410':return
        bars=['left','right'] if code=='411' else ['right'] if code in ('421','419','420','408','409','401') else ['left']
        for k in bars:
            with wall(k) as L:
                L*=.62;c=pick(['c8302a','1f6f78','e0a030'])
                if code!='401':
                    for u in (-L*.26,L*.22):   # beer taps
                        with local(u,-1.62,1.115):[C(q*.24,0,.12,.022,.24,chrome,10) for q in (-1,1)];B(0,0,.26,.66,.09,.09,chrome,.02);many(5,lambda i:(tube((-.24+i*.12,-.05,.24),(-.24+i*.12,-.08,.15),.012,chrome,8),C(-.24+i*.12,-.04,.38,.018,.16,gloss(['c8302a','f2e4c0','1d6aa0','e0a030','2f8a5a'][i]),10,.026)));B(0,-.12,.01,.6,.16,.015,gun)
                register(L*.44,-.3 if code=='401' else -1.62,1.06 if code=='401' else 1.115)
                for i in range(4):   # napkins, a tip jar and tonight's card
                    u=(i-1.5)*L*.23+.35;B(u,-2.02,1.17,.12,.1,.1,chrome,.01);B(u,-2.02,1.2,.1,.07,.09,bone);B(u+.24,-2.02,1.19,.1,.03,.15,'f2e4c0',0,(-.18,0,0))
                C(-L*.06,-1.95,1.2,.07,.17,glass,16);many(4,lambda i:B(-L*.06+U(-.03,.03),-1.95+U(-.03,.03),1.24,.05,.012,.12,'7a9a6a',0,(U(-.2,.2),0,U(0,3))))
                for i in range(int(L/1.1)):u=(i+.5)*1.1-L/2;C(u-.2,-1.95,1.12,.05,.012,'c9a66b',14)
        if code=='401':
            with local(-1.9,-d+.75):B(0,0,.55,.6,.42,1.1,'5a2c1c',.02);B(0,-.02,1.14,.7,.52,.05,gold,.01,(.18,0,0));B(0,-.02,1.18,.4,.3,.02,bone,0,(.18,0,0));tableLamp(.22,.1,1.14,'f4ecd8',gold)
            return
        dx=-.81 if code in ('422','416B') else 0;z=.48 if h<5 else .73;sw=2.69 if dx else min(w-.28,4.6)
        with local(dx,d,z):   # stage: the band faces the street
            mic(0,-3.02,0,1.52);[mic(q,-2.72,0,1.46) for q in (-1.5,1.42)]
            for q in (-.85,.85):   # wedges
                with local(q,-3.05,0,0):emit([(-.27,-.2,0),(.27,-.2,0),(.27,.2,0),(-.27,.2,0),(-.27,-.2,.1),(.27,-.2,.1),(.27,.2,.34),(-.27,.2,.34)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)],ink);beam((-.2,0,.23),(.2,0,.23),.02,gun)
            u=min(2.12,sw-.5)
            for q in (-1,1):amp(q*u,-.88,0,0,['c9a66b','23262c','8a3a2a'][len(code+str(q))%3],'7a5a3a',.7,.58);amp(q*u,-.88,.58,0,'23262c','4a4a4c',.6,.46)
            for q in (-1.42,1.32):   # pedalboards and set lists
                B(q,-2.95,.03,.5,.24,.03,ink);many(4,lambda i:(B(q-.18+i*.12,-2.95,.07,.09,.15,.05,gloss(pick(['c8302a','e0a030','1d6aa0','2f8a5a','d8d0c0'])),.008),ball(q-.18+i*.12,-2.99,.1,.008,warm,n=1)));B(q+.42,-2.98,.008,.15,.22,.006,bone,0,(0,0,.2))
            cable([(-1.42,-2.85,.012),(-1.7,-2.2,.012),(-1.5,-1.6,.012),(-u,-1.2,.012)]);cable([(1.32,-2.85,.012),(1.75,-2.2,.012),(1.6,-1.6,.012),(u,-1.2,.012)]);cable([(0,-2.9,.012),(.3,-2.5,.012),(.7,-1.7,.012),(1.5,-1.4,.012),(u,-1.2,.012)])
            C(.42,-3.2,.13,.11,.26,chrome,18,.13);many(5,lambda i:B(.42+U(-.06,.06),-3.2+U(-.05,.05),.28,.06,.012,.12,'7a9a6a',0,(U(-.3,.3),0,U(0,3))));B(.42,-3.325,.13,.15,.01,.09,cream);text(.42,-3.335,.13,'TIPS',.07,ink,'arialbd')
        if code in ('400','428','408'):return
        with wall('front') as L:   # merch on the piece of front wall beside the stairs
            u=w-(w-1.05)/2-.12;n=2 if w<4.2 else 3
            for i in range(n):
                x=u+(i-(n-1)/2)*.72;c=pick(['23262c','a83224','efe0c0','1f5f63','c98a2f']);poly([(x-.14,2.62),(x+.14,2.62),(x+.33,2.5),(x+.27,2.28),(x+.18,2.33),(x+.18,1.86),(x-.18,1.86),(x-.18,2.33),(x-.27,2.28),(x-.33,2.5)],-.16,.025,c);C(x,-.18,2.2,.1,.012,pick([gold,'c8372d','f2e4c0']),18,front=True)
            B(u,-.42,.42,n*.6,.42,.84,'5a3a24',.015);B(u,-.42,.86,n*.6+.1,.5,.05,'8a5a36',.01);many(n*2,lambda i:B(u-(n*.6)/2+.17+i*.27,-.42,.92,.2,.26,.07,pick(['23262c','a83224','efe0c0','1f5f63','c98a2f']),.015))
