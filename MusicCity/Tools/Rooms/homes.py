"""Two homes, 1990 and 2025, with their added rooms."""
suite('home90',[('Attic room',-3.3,-4.3,3.4,2.6,3.7),('Washroom',-7.3,-4.3,-3.8,-.9,2.75),('Boarding house kitchen',3.9,-4.3,8.9,.4,2.85),('Sleeping porch',3.9,.9,8.9,3.9,2.9)],
 [way(-3.55,-3.05,'y',.95,1.98,'leaf','7f9a86','f1e6cb',1,-1),way(3.65,-2.95,'y',.95,2.32,'beads',walnut,'f1e6cb'),way(5.1,.65,'x',.95,2.1,'leaf','7f9a86','f1e6cb',1,-1)])
@inside('home90')
def washroom():
    # Clawfoot tub, pink fixtures and hexagon tile, as in Nashville's old boarding houses.
    with room(1) as (w,d,t):
        hull('d9b8ac',t,'8a7a6a','f1e6cb');hexFloor('f1ece0','39423f',.105,6)
        tiled(['e79a9f','eba6a9','e08f96'],0,1.3,.2,.1,ALL,'39423f');motif('8fae9c','5f8f7f',1.5,2.6,.3);trim('f1e6cb',t,0,.12)
        tub(-.95,.85,0);curtainRing(-.95,.85,2.15,.52,.95,'f1e6cb','8cc6b1')
        for q in (-1,1):tube((-.95+q*.5,.85,2.15),(-.95+q*.5,.85,t),.01,chrome)
        toilet(.95,1.25,0,gloss('e8a9ad'))
        with wall('left'):basin(-.75,.82,True,gloss('e8a9ad'),'f1e6cb')
        with wall('back'):
            win(-.85,1.98,.7,.75,'f1e6cb','dusk',(1,1));B(1,-.12,1.55,.7,.2,.04,'f1e6cb');[C(.75+i*.12,-.12,1.64+.02*(i%2),.035,.14+.04*(i%2),gloss(pick(['8cc6b1','e8c060',cream,'c2694a'])),12) for i in range(5)]
            B(1,-.03,2.1,.42,.04,.5,'5a3822');text(1,-.06,2.16,'BATH',.1,cream,'georgiab');text(1,-.06,2.02,'10 MIN MAX',.055,cream,'georgiab')
        with wall('front'):
            tube((-.9,-.1,1.2),(-.2,-.1,1.2),.014,chrome);B(-.55,-.12,.95,.55,.05,.5,'f1e6cb',.02);B(-.55,-.15,.8,.55,.01,.05,'c2694a');radiator(.75,-.2,0,8,'f1ece0')
        roundRug(.35,-.2,.55,['8cc6b1','f1e6cb','8cc6b1','e79a9f']);B(.45,1.5,.2,.26,.26,.36,'e9dcb9',.02)
        C(-.2,1.42,.35,.16,.55,'c9a063',16,.2);B(-.2,1.42,.62,.3,.2,.06,'e8c878',.03)
        pendant(.2,.1,2.25,t,cream,'globe',.17);shine(.2,.1,2.05,'ffdcb4',11,5);shine(-1.35,-.75,1.75,'ffd0a0',4,2.6);stand(.3,-1.2,-20,-12)
@inside('home90')
def ida():
    # Mrs. Ida's kitchen: a checked floor, one long table and a pantry the whole house shares.
    with room(2) as (w,d,t):
        hull('ead9a4',t,walnut,'efe6cf');checkFloor('efe4c8','a8483a',.36);beadboard('8fb3a2','f1ead6',1.05);trim('f1ead6',t,0,.13)
        with wall('right') as L:
            counterRun(3.1,'f1ead6','a8483a',.9,.6,6);upperRun(1.35,'f1ead6',1.5,.8,.32,3,True);B(.95,-.14,1.62,1.3,.24,.035,'f1ead6')
            with local(-1.0,0):dishes(1.0,.93)
            with local(.95,0):dishes(1.2,1.64)
            win(.95,2.2,1.05,.8,'f1ead6','dusk',(2,1),True,'c2492e')
            B(.2,-.3,.93,.6,.42,.02,porcelain);line([(.2,-.1,.95),(.2,-.1,1.22),(.2,-.26,1.2)],.016,chrome);B(.2,-.3,.945,.48,.32,.012,'b9c2c0')
            crt(-1.35,-.3,.92,0,.62,'8a8470')
        range_(1.0,2.0,0);fridge(1.95,2.0,0,'f1ead6',1.7)
        with wall('back'):
            B(1.0,-.28,1.85,.8,.5,.16,'f1ead6',.02);B(1,-.17,2.35,.5,.3,.9,'f1ead6')
            for i in range(4):B(.75+i*.17,-.05,1.4,.1,.02,.16+.05*i,pick(['c2694a','2f6470',gold]))
        with wall('left'):
            B(1.0,-.02,1.75,1.15,.03,1.15,'c49a62');B(1.0,-.015,1.75,1.25,.03,1.25,'8a5a36')
            for i in range(12):B(.62+(i%4)*.26,-.045,2.15-(i//4)*.36,.18,.006,.2+.06*(i%2),pick([bone,'f3d98a','cfe0d8','eab7a0']),0,(0,U(-.12,.12),0))
            poster(-1.75,1.85,.6,.8,'2f6470',cream,'RYMAN','SAT NIGHT','star','5a3822')
        with wall('front'):
            shelving(2.6,2.1,5,'8fb3a2',lambda j,z,w_,h:[C(-w_/2+.1+i*.14,-.17,z+.1,.052,.2,gloss(pick(['a8483a','c9803d','6b7d3a','e8c060','7a2a4a'])),12) and C(-w_/2+.1+i*.14,-.17,z+.21,.045,.03,gold,12) for i in range(int(w_/.14))] if j in (1,2,3) else boxes(j,z,w_,h),.34,'6f9484')
            text(0,-.06,2.3,"IDA'S PANTRY",.14,'a8483a','georgiab')
        B(-.45,.1,.72,1.9,.95,.05,'c98a4e',.012);B(-.45,.1,.7,1.96,1.0,.035,'f1ead6')
        for q in (-1,1):
            for k in (-1,1):C(-.45+q*.85,.1+k*.38,.34,.035,.68,'f1ead6',10,.05)
        for i in range(3):chair(-1.1+i*.65,.83,0,['8a5a36','8fb3a2','a8483a'][i]);
        for i in range(3):chair(-1.1+i*.65,-.62,pi,['a8483a','8a5a36','8fb3a2'][i])
        for i in range(6):q=1 if i<3 else -1;x=-1.1+(i%3)*.65;C(x,.1+q*.3,.75,.12,.012,gloss(cream),20);C(x,.1+q*.3,.758,.075,.01,'e8c060',16);C(x+.17,.1+q*.33,.79,.03,.09,glass,8)
        C(-.45,.1,.8,.15,.1,gloss('a8483a'),20,.19);[ball(-.45+cos(i)*.08,.1+sin(i)*.08,.87,.05,pick(['e8b04a','c2492e','8fae4a']),n=2) for i in range(6)]
        ceilingFan(-.45,.1,2.45,t,'8a5a36');shine(-.45,.1,2.15,'ffdca8',15,6);shine(1.0,1.5,1.72,'ffd090',5,3);shine(1.9,-.95,1.9,'ffb888',4,3);stand(-1.85,-1.35,48,-11)
@inside('home90')
def porch():
    # A screened sleeping porch where songs get written with the skyline across the river.
    with room(3) as (w,d,t):
        hull('b9cdbd',t,'6b5a48',None);boards(['c3d5c6','b4c9b8','bcd0c0'],0,t,.17);planksFloor(['7f8f86','74847b','899a90'],.14,'x')
        for i in range(14):B(0,-d/2+(i+.5)*d/14,t-.03,w,d/14-.012,.05,'9fc4d2')
        B(0,0,t+.1,w+.5,d+.5,.2,'7a4e2d')
        with wall('back'):bigWindow(0,1.7,4.5,1.55,'f1ead6','dusk',6,2,11)
        with wall('right'):bigWindow(0,1.7,2.3,1.55,'f1ead6','dusk',3,2,8)
        with wall('left'):
            for i in range(3):poster(-.85+i*.85,1.75,.66,.92,['e8c060','a8483a','2f6470'][i],[ink,cream,cream][i],['HATCH','CEDAR','PINE'][i],'ONE NIGHT ONLY',['star','sun','guitar'][i],None)
        with local(1.55,.35,0,-pi/2):   # iron daybed with a quilt
            for y_ in (-.42,.42):tube((-1,y_,.32),(1,y_,.32),.02,cream)
            for x_ in (-1,1):
                for y_ in (-.42,.42):tube((x_,y_,0),(x_,y_,.95),.02,cream);ball(x_,y_,.97,.035,gold)
                for k in range(5):tube((x_,-.28+k*.14,.32),(x_,-.28+k*.14,.88),.008,cream);
                tube((x_,-.42,.9),(x_,.42,.9),.016,cream)
            B(0,0,.42,1.95,.82,.18,linen,.05)
            for i in range(8):
                for j in range(4):B(-.86+i*.21,-.31+j*.21,.52,.2,.2,.03,['a8483a','e8c878','2f6470','f1e6cb','8fae9c'][(i*2+j)%5],.006)
            B(.78,0,.6,.34,.6,.15,cream,.06)
        with local(-1.7,.75,0,0):   # typewriter table
            B(0,0,.72,1.0,.56,.04,'c98a4e',.01);[C(i*.42,j*.2,.35,.022,.7,'f1ead6',8) for i in (-1,1) for j in (-1,1)];typewriter(0,.02,.74,'a8483a');pages(.34,0,.745,.2,3);mug(-.36,.05,.74,'e8c060')
        chair(-1.7,.2,pi,'f1ead6','windsor','a8483a');acoustic(-.55,1.05,0,.1,'c98236')
        tasselRug(-.2,-.1,2.1,1.3,'2f6470','e8c878','a8483a')
        for x in (-1.9,.1,1.9):fern(x,-1.1 if x>1 else 1.2,2.35,.34);tube((x,-1.1 if x>1 else 1.2,2.4),(x,-1.1 if x>1 else 1.2,t),.005,cream)
        stringLights((-2.4,1.2,2.6),(2.4,1.2,2.6),14,.12);stringLights((-2.4,-1.2,2.6),(2.4,-1.2,2.6),14,.12)
        shine(0,0,2.35,'ffc890',12,6);shine(-1.7,.5,1.6,'ffd8a0',4,3);stand(-.4,-1.05,25,-6)
suite('home25',[('Great room',-3.3,-4.3,3.4,2.6,3.9),('Kitchen and dining',3.9,-4.3,10.4,2.0,3.3),('Writing room',-8.6,-1.3,-3.8,2.6,3.1),('Dressing room',-8.6,-6.2,-3.8,-1.8,3.0),('Bedroom',-8.6,3.1,-2.6,8.6,3.5),('Skyline terrace',-2.1,3.1,10.4,9.6,3.6)],
 [way(3.65,-2.6,'y',1.5,2.6,'arch','4a2f1e','24382f'),way(-3.55,-2.95,'y',1.05,2.3,'leaf','4a2f1e','24382f',1,-1),way(-6.4,-1.55,'x',1.05,2.25,'drape','7a2f3d','4a2f1e'),way(-6.9,2.85,'x',1.1,2.3,'case','4a2f1e','24382f'),way(7.6,2.55,'x',2.2,2.6,'glass','2b3034','2b3034',1,1),way(-2.35,6.4,'y',1.3,2.4,'glass','2b3034','2b3034',-1,-1)])
@inside('home25')
def feast():
    # Soapstone island, copper hood and a long pecan table for guitar pulls after supper.
    with room(1) as (w,d,t):
        hull('e6dcc6',t,walnut,'efe6d4',{'right':'2f4a3e'});planksFloor(['a8743f','b57f49','9a6836'],.2);trim('d8ccb0',t,.16,.12);beams('5a3822',t,4,.2)
        with wall('right') as L:
            tiled(['2f5d4e','386a5a','28523f','437766'],.9,2.6,.16,.16,('right',));counterRun(5.6,'24382f',gloss('e9e4d8'),.92,.64,10,gold)
            B(0,-.36,2.35,1.5,.62,.5,copper,.05);B(0,-.3,2.95,.8,.42,.9,copper,.03);many(9,lambda i:ball(-.68+i*.17,-.68,2.15,.018,gold,n=1))
            for q in (-1,1):
                for z in (1.55,1.95):B(q*1.75,-.16,z,1.7,.28,.045,'5a3822')
                with local(q*1.75,0):dishes(1.6,1.57);dishes(1.6,1.97)
            for i in range(6):C(-.5+i*.2,-.55,2.02,.05,.1,copper,14)
        range_(2.86,0,-pi/2,'24382f',1.15)
        B(.85,.45,.46,1.0,2.7,.9,'2f4a3e',.012);B(.85,.45,.94,1.3,3.0,.07,gloss('3a4145'),.015)
        for i in range(6):B(.33,-.65+i*.44,.48,.03,.38,.7,'3a5a4c')
        for i in range(4):barstool(.0,-.55+i*.66,'a8562a',gold,.68)
        with local(.95,-.55,.98):C(0,0,.06,.2,.1,gloss(cream),24,.25);[ball(cos(i*1.3)*.1,sin(i*1.3)*.1,.13,.055,pick(['e8b04a','c2492e','8fae4a']),n=2) for i in range(7)]
        with local(.95,1.35,.98):B(0,0,.02,.5,.36,.03,'c98a4e',.01);C(.05,0,.07,.13,.07,'d9a05a',18);[B(-.16,-.1+i*.05,.06,.05,.03,.06,'e6c98a') for i in range(4)]
        for y in (-.4,.45,1.3):pendant(.85,y,2.15,t,copper,'dome',.2)
        with local(-1.75,.35):   # pecan table
            B(0,0,.74,1.05,3.0,.07,'8a5a36',.02);[beam((q*.32,k*1.15,0),(q*.12,k*1.15,.72),.09,'5a3822',.12) for q in (-1,1) for k in (-1,1)];B(0,0,.3,.07,2.3,.09,'5a3822')
            for i in range(4):
                for q in (-1,1):chair(q*.72,-1.1+i*.73,-q*pi/2,'5a3822','windsor',leather);C(q*.33,-1.1+i*.73,.785,.13,.014,gloss('e9e4d8'),22);C(q*.33,-1.1+i*.73,.795,.08,.012,gloss('2f5d4e'),18);C(q*.2,-.93+i*.73,.86,.034,.1,glass,10)
            B(0,0,.782,.26,2.5,.008,'c2492e')
            for k in (-.8,0,.8):candle(0,k+.12,.785,cream);C(0,k-.08,.87,.05,.17,gloss('2f5d4e'),14,.03);[ball(U(-.09,.09),k-.08+U(-.09,.09),1.0+U(0,.08),.045,pick(['e8b04a','e8dcc0','c2492e']),n=1) for _ in range(6)]
        ringLamp(-1.75,.35,2.2,t,.55,gold,12)
        with wall('front'):
            canvas_(-1.9,1.75,1.7,1.15,['f0c890','d98a5a','7a4a5a','2f4a3e','24382f'],4,'5a3822');bigWindow(1.6,1.75,1.9,1.7,'4a2f1e','night',2,2,3)
        with wall('left'):
            B(1.85,-.2,1.15,1.3,.36,2.3,'5a3822',.01)
            for i in range(6):
                for j in range(9):C(1.32+i*.21,-.4,.25+j*.24,.045,.05,gloss(pick(['2f4a3e','5a1f2a','2b2b20'])),10,front=True);hoop(1.32+i*.21,-.385,.25+j*.24,.075,.012,'8a5a36',True,12)
        shine(-1.75,.35,2.05,'ffd29a',19,7);shine(.85,.3,1.95,'ffcf96',12,5.5);shine(2.6,0,1.9,'ffb070',5,3);shine(-1.6,-2.4,2.6,'ffe0b4',7,4.5);stand(-2.55,-2.4,42,-9)
@inside('home25')
def demo():
    # Home studio: walnut slats, a ribbon mic, wall of guitars and a desk over the trees.
    with room(2) as (w,d,t):
        hull('3b2a22',t,'2a1c18','2a1c18',{'back':'6e2f26'});planksFloor(['7a4e2d','845634','6b4327'],.16,'x');slats('8a5a36',0,t,.1,('left','back'),.05,'3b2719');trim('2a1c18',t,.12,0)
        for i in range(5):
            for j in range(4):B(-1.9+i*.95,-1.35+j*.9,t-.1,.8,.75,.08,pick(['a8562a','c98a4e','7a4e2d']),.02)
        with wall('left'):bigWindow(-.1,1.75,2.2,1.35,'2a1c18','night',2,1,21)
        with local(-1.75,-.1,0,pi/2):desk_console(0,0,0,1.75,'2b3034','3a4145','8a5a36',['b5472f',ice,'e8b04a',cream],14,False);nearfields(0,.15,0,1.0);B(0,.42,1.32,.8,.04,.46,ink,.01);B(0,.395,1.32,.74,.01,.4,glowing('274a5a'));many(18,lambda i:B(-.34+i*.04,.385,1.3,.02,.01,.05+.26*abs(sin(i*.8)),glowing(['5fd0a0','ffb04a','ff7a5a'][i%3])))
        chair(-.75,-.1,pi/2+pi,'6b2f22','office')
        with wall('back'):
            for i,(c,e) in enumerate((('c98236',0),('a8291f',1),('e6d2a0',0),('2f6470',1),('5a2c1a',0))):
                if i!=1:hungGuitar(-.25+i*.62-.0,1.35,c,e,.52,-.05)
        with wall('right'):
            for i in range(3):disc(-1.15+i*.62,2.35,.22,[gold,chrome,gold][i],['8d2f2a','23546b','2f4a3e'][i],-.02,walnut)
            shelving(2.2,1.75,4,'5a3822',lambda j,z,w_,h:sleeves(z,w_,['c2492e','2f6470','e8c878','f1e6cb','55705d'],-.16,.3,.2) if j<2 else tapes(j,z,w_,h),.34,'33241a')
        rackUnit(-1.95,1.4,0,8,pi/2,.5);boom(.55,.15,.35,.45,1.42,gold);musicStand(.1,.95,.3);acoustic(1.25,1.45,0,-.2,'a8562a');barstool(.75,.95,'a8562a',gun,.62)
        amp(-1.55,-1.62,0,pi,'c9a66b','7a5a3a');amp(1.0,-1.62,0,pi,'2b3034','9aa3a0',.7,.6);tasselRug(.4,.35,1.8,1.6,'7a2f2a','c9a45c','22303c')
        pendant(.4,.3,2.35,t,gold,'drum',.26);shine(.4,.1,2.15,'ffc88a',13,5.5);shine(-1.7,-.1,1.7,'8fc4e0',5,3);shine(1.9,-1.3,2.1,'ffb070',5,3);stand(1.75,-1.25,-52,-8)
@inside('home25')
def closet():
    # Stage wardrobe: rhinestone suits under glass, boots by the dozen and a bulb-lit mirror.
    with room(3) as (w,d,t):
        hull('6e2f3a',t,walnut,'f0e4cf');herringbone(['a8743f','b57f49','9a6836'],.5,.1);wainscot('5a2430','c9983f',.8,6,('front','left','right','back'));motif('c9983f','c9983f',1.15,2.75,.42,('front','right'),'star');trim('5a2430',t,0,.14);coffers('5a2430','7a3442',t,2,2,gold)
        with wall('left'):
            B(0,-.03,1.55,4.1,.04,2.6,'3b1820')
            for u in (-1.05,1.05):
                with local(u,0):clothesRail(1.9,['8d2f2a','2f4a6e','e8dcc0',ink,'c9983f','2f7f78','c98a9a'],1.55,-.32);B(0,-.3,1.95,1.95,.45,.04,'5a2430')
            for i in range(7):hat(-1.75+i*.58,-.3,1.97,pick(['c9a46c','e8dcc0',ink,'8a5a36','8d2f2a']),1)
        with wall('front'):
            bulbMirror(-.9,1.62,1.3,1.1);B(-.9,-.26,.76,1.75,.48,.06,gloss('f0e4cf'),.012);[B(-.9+q*.62,-.26,.38,.42,.44,.72,'5a2430',.01) for q in (-1,1)]
            many(9,lambda i:C(-1.6+i*.17,-.22-.08*(i%2),.85,.026,.12,gloss(pick(['c98a9a','c9983f','8d2f2a','e8dcc0'])),10));many(5,lambda i:C(-.6+i*.1,-.38,.82,.012,.09,gold,8))
        ottoman(.9,-1.3,.25,'c98a9a',.48)
        with wall('back'):
            for j in range(4):
                B(1.35,-.17,.32+j*.5,1.6,.32,.035,'5a2430')
                many(4,lambda i:bootPair(.72+i*.42,-.17,.34+j*.5,pick(['8d2f2a','c9a46c',ink,'2f7f78','e8dcc0','5a2c1a']),0,pick([cream,gold])))
        for i,(x,y,a,c,tr,m) in enumerate(((1.75,-1.3,-pi/2,'e8dcc0','c8372d','rose'),(1.75,-.3,-pi/2,'2f7f78',gold,'star'))):suit(x,y,a,c,tr,None,'e8dcc0' if i==0 else None,m)
        ottoman(-.1,.2,.55,'8d2f3f',.42);roundRug(-.1,.2,1.05,['c9983f','5a2430','c98a9a','5a2430'])
        ringLamp(-.1,.2,2.3,t,.42,gold,8)
        shine(-.1,.2,2.1,'ffd9a8',14,5.5);shine(.9,-1.75,1.9,'ffe4bc',7,3);shine(-1.5,.4,2.3,'ffc890',5,3.2);stand(.75,1.5,-140,-9)
@inside('home25')
def suite_bed():
    # Bedroom: tufted headboard, a stone hearth and a wall of glass over the Cumberland.
    with room(4) as (w,d,t):
        hull('35524f',t,walnut,'e9dfca',{'back':'22383a'});carpet('d9ccb2','c9b994',.55,'diamond');trim('e9dfca',t,.18,.14);coffers('e9dfca','d8ccb0',t,3,3)
        with wall('back'):bigWindow(0,1.85,4.9,2.7,'4a2f1e','night',5,1,17);drapes(-2.95,-2.5,.05,3.2,'b5673f','a85c36',-.16,False);drapes(2.5,2.95,.05,3.2,'b5673f','a85c36',-.16,False)
        bedBig(-1.75,.2,pi/2,'5a3822',cream,'b5673f','e8dcc0',1.8,2.1,1.45,'c9a06a')
        nightstand(-2.65,1.5,pi/2,'5a3822','ffdca8',gloss('b5673f'));nightstand(-2.65,-1.1,pi/2,'5a3822','ffdca8',gloss('b5673f'))
        with wall('left'):quilt(-.0,2.35,1.7,.95,['e8dcc0','b5673f','2f5d5a','c9a45c','7a2f2a'],5)
        with wall('right'):hearth(.95,'9b8f7a',1.7,1.15,0,'5a5248');canvas_(.95,2.1,1.5,1.1,['f0d8a0','e8a060','8a5a5a','35524f','22383a'],9,gold)
        chair(1.5,.7,-.9-pi/2+.4,'b5673f','club','e8dcc0');ottoman(.7,.2,.3,'2f5d5a',.4);tasselRug(.6,-.2,2.6,3.2,'22383a','c9a45c','b5673f')
        dresser(1.15,-2.42,pi,'5a3822',1.5,.86,3,'round');tableLamp(.35,-2.45,.88,'ffdca8',gold);acoustic(2.5,2.1,0,-.8,'c98236');cornerPlant(-2.55,2.25,.95);suitcaseStack(-.15,-2.38,pi+.1,['7a3b2c','c9a46c','2f5d5a'],3)
        ringLamp(0,.1,2.7,t,.6,gold,12);shine(0,.1,2.5,'ffd6a0',16,6.5);shine(-2.3,1.4,1.2,'ffc080',5,3);shine(1.9,-.8,1.0,'ff8a3c',6,3);shine(1.2,2.0,2.2,'a9c0ff',6,4);stand(1.3,-1.35,-28,-6)
@inside('home25')
def terrace_():
    # Roof terrace: fire pit, plunge pool and an outdoor stage-side bar facing the lights of the city.
    with room(5) as (w,d,t):
        hull('4a4640',t,'5a5a55',None,{'front':'2f4a3e','back':'16264f','left':'2f4a3e','right':'16264f'});slabFloor('8f897c','6d685d',1.25,None);B(0,0,t+.1,w+.5,d+.5,.2,'0b1330')
        for _ in range(110):ball(U(-w/2,w/2),U(-d/2,d/2),t-.02,U(.01,.028),warm,1,.4,1)
        with wall('back'):skyline(0,1.95,w-.05,3.3,'night',-.02,33)
        with wall('right'):skyline(0,1.95,d-.05,3.3,'night',-.02,41,False)
        for k in ('left','front'):
            with wall(k) as L:
                for j in range(17):B(0,-.03,.1+j*.21,L,.05,.19,pick(['3f5a4c','375143','466354']))
        with wall('back') as L:   # planted glass rail
            B(0,-.42,.28,L,.36,.56,'5a3822',.01);many(int(L/.36),lambda i:bush(-L/2+.2+i*.36,-.42,.66,U(.13,.2)));B(0,-.68,.62,L,.02,1.15,glass);B(0,-.68,1.2,L,.06,.05,chrome)
        with wall('right') as L:B(-.0,-.42,.28,L,.36,.56,'5a3822',.01);many(int(L/.36),lambda i:bush(-L/2+.2+i*.36,-.42,.66,U(.13,.2)));B(0,-.68,.62,L,.02,1.15,glass);B(0,-.68,1.2,L,.06,.05,chrome)
        B(3.4,1.15,.22,3.2,2.3,.44,'cfc2a8',.02);B(3.4,1.15,.4,2.75,1.85,.1,glowing('2fa5b8'));many(26,lambda i:B(3.4+U(-1.25,1.25),1.15+U(-.8,.8),.455,U(.12,.4),.012,.004,glowing('8fe0e8')))
        with local(-1.6,.55):   # round fire table and curved seats
            C(0,0,.2,.62,.4,'6d685d',32);C(0,0,.41,.66,.05,'8f897c',32);many(12,lambda i:C(cos(i*2.4)*.05*(i%6),sin(i*2.4)*.05*(i%6),.52+.05*(i%3),.05,.26,glowing(['ff8a2e','ffb94a','ff6a1f'][i%3]),7,.004));hoop(0,0,.44,.44,.03,gun,n=28)
            for i in range(9):
                a=pi*.62+i*pi/6.2
                with local(cos(a)*1.65,sin(a)*1.65,0,a-pi/2):B(0,0,.22,.86,.7,.32,'5a3822',.02);B(0,-.03,.43,.84,.68,.14,'d8c7a6',.05);B(0,.28,.7,.84,.16,.5,'d8c7a6',.05);B(U(-.15,.15),.14,.65,.34,.14,.32,pick(['b5673f','2f5d5a','c9a45c']),.05,(.2,0,0))
        with wall('front'):
            with local(-.6,0):B(0,-.35,.55,2.9,.6,1.1,'8a5a36',.012);B(0,-.35,1.12,3.1,.76,.06,gloss('2b3034'),.012);bottles(-.6,-.25,1.15,8);many(4,lambda i:C(.4+i*.16,-.4,1.21,.035,.11,glass,10));[B(0,-.1,z,2.6,.2,.04,'5a3822') for z in (1.7,2.1)];[bottles(-.5+k*1.0,-.12,z+.02,7,.12) for z in (1.7,2.1) for k in (0,1)];neonSign(0,2.72,'Hilltop',.3,lemon)
        for i in range(3):barstool(-.1+i*.7,-2.0,'b5673f',gun,.72)
        for x in (-5.4,-2.0,2.2,5.4):C(x,-2.9,1.6,.05,3.2,gun,10)
        for a_,e in (((-5.4,-2.9,3.1),(-1.6,2.2,3.0)),((-2.0,-2.9,3.1),(1.4,2.2,3.0)),((1.6,-2.9,3.1),(4.6,2.2,3.0)),((5.4,-2.9,3.1),(5.6,2.2,3.0))):stringLights(a_,e,12,.35)
        cornerPlant(-5.6,2.1,1.1);cornerPlant(-5.55,-2.5,1);cornerPlant(.9,2.1,.9);acoustic(-3.6,2.1,0,.5,'c98236')
        with local(-5.2,.4,0,pi/2):B(0,0,.42,1.7,.1,.05,'5a3822');[line([(q*.75,0,.42),(q*.95,0,2.5)],.012,gun) for q in (-1,1)];B(0,-.0,.46,1.7,.62,.12,'2f5d5a',.04);B(0,.3,.78,1.7,.12,.55,'2f5d5a',.04)
        shine(-1.6,.55,1.1,'ff9a4c',18,6.5);shine(3.4,1.15,1.2,'5fd0e0',11,5.5);shine(3.9,-2.2,2.4,'ffcf90',10,5);shine(-3.6,-1.6,2.6,'ffd8a0',11,6);shine(.4,-1.2,2.8,'ffd8a0',11,6);stand(-3.9,-2.3,38,-5)
