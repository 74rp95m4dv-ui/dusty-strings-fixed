"""Shops and stations: Six Strings, The Verse, Second Chance, Side B, Union Depot and the freight house."""
# ---------------------------------------------------------------- Six Strings
suite('guitars',[('Shop floor',-3.3,-4.3,3.4,2.6,3.45),('Vintage vault',3.9,-4.3,9.3,.2,3.1),("Luthier's shop",-9.4,-4.3,-3.8,.6,3.5),('Tryout parlour',-9.4,1.1,-3.8,5.6,3.3)],
 [way(3.65,-3.5,'y',1.1,2.25,'vault','5a3822','c9983f',-1,-1),way(-3.55,-3.5,'y',1.1,2.3,'barn','7f5230','5a3822',1,1),way(-7.6,.85,'x',1.15,2.3,'arch','5a3822','c9925a')])
def guitarBody(x,y,z,c,s_=1,cut=False):
    # A bare body hung to dry, facing -y.
    with local(x,y,z,0,s_):
        C(0,0,0,.2,.05,c,24,front=True);C(0,0,.25,.15,.05,c,22,front=True);B(0,0,.13,.2,.05,.16,c,.02);C(0,-.03,.12,.05,.01,ink,16,front=True);line([(0,0,.38),(0,0,.62)],.006,gun)
@inside('guitars')
def vintage():
    # Velvet-lined room for the pre-war flat-tops and custom-colour electrics nobody may touch.
    with room(1) as (w,d,t):
        hull('173a36',t,walnut,'0f2523');herringbone(['4a2c1c','5a3724','3c2417'],.55,.11);trim('0f2523',t,.16,.14);coffers('0f2523','1d4640',t,3,2,gold)
        def bay(u,c,e,tag,W=1.02):
            B(u,-.2,.32,W,.4,.64,'2a1810',.01);B(u,-.41,.32,W-.16,.02,.44,'3c2417');B(u,-.03,1.62,W,.05,1.95,'6a1f2c');B(u,-.21,2.62,W,.42,.14,'2a1810',.01);B(u,-.24,2.54,W-.1,.26,.02,warm)
            hungGuitar(u,1.2,c,e,.66,-.1);B(u,-.415,.7,.34,.02,.08,gold);text(u,-.43,.7,tag,.055,ink,'georgiab')
            for q in (-1,1):B(u+q*W/2,-.21,1.62,.045,.42,1.98,gold)
        with wall('back') as L:
            for i,(c,e,g) in enumerate((('c98236',False,'1937'),('8fc7c4',True,'1956'),('e6d2a0',False,'1942'),('c8372d',True,'1961'),('5a2c1a',False,'1934'))):bay((i-2)*1.04,c,e,g)
        with wall('right') as L:
            for i,(c,e,g) in enumerate((('e8b8b0',True,'1959'),('d9a441',False,'1928'),('22456b',True,'1964'))):bay((i-1.35)*1.06,c,e,g)
        with wall('front') as L:headshots(-2.3,-.3,1.35,2.65,4,2,gold);clock(.45,2.2,.2,gold,4,10);B(1.05,-.04,2.1,.3,.06,.42,gold);C(1.05,-.08,2.16,.1,.02,cream,20,front=True);text(1.05,-.09,1.96,'47%',.08,ink)
        persian(.15,-.35,2.9,1.9,'6a1f2c','c9983f','173a36')
        with local(.15,-.2):   # the one on the plinth
            B(0,0,.4,.95,.62,.8,'2a1810',.02);B(0,0,.82,1.02,.7,.05,gloss('0f2523'),.01);B(0,0,.852,.8,.5,.012,'6a1f2c')
            for i in (-1,1):
                for j in (-1,1):tube((i*.47,j*.31,.84),(i*.47,j*.31,2.02),.014,gold)
            for i in (-1,1):B(i*.47,0,2.02,.03,.64,.03,gold);B(0,i*.31,2.02,.96,.03,.03,gold)
            scaled(acoustic,0,.05,.84,0,.62,0,0,'e0b060');B(0,-.36,.62,.5,.02,.12,gold);text(0,-.375,.62,'ONE OF ONE',.07,ink,'georgiab')
        for a,x,y in ((pi,.15,-1.55),):
            with local(x,y,0,a):B(0,0,.42,1.25,.42,.12,'7a3f22',.05);[B(i*.5,j*.13,.18,.05,.05,.36,'2a1810') for i in (-1,1) for j in (-1,1)]
        shine(.15,-.2,2.75,'ffe0ac',15,5.5);shine(-1.6,1.2,2.4,'ffcf90',8,3.6);shine(1.7,1.1,2.4,'ffcf90',8,3.6);stand(-1.65,-1.0,40,-5)
@inside('guitars')
def luthiershop():
    # Shavings, clamps and wet lacquer: bodies hang to dry on a line above the go-bar deck.
    with room(2) as (w,d,t):
        hull('d9b98a',t,walnut,'8a6038');planksFloor(['a87a4a','966a3e','b88a58'],.22,'x');boards(['d9b98a','cfae7c','e2c597'],0,t,.24,('back','right','front'),True);brickwork(['a8563a','9a4b33','b5633f'],0,t,('left',));beams('5a3822',t,4,.2);trim('5a3822',t,.14,0)
        with wall('left') as L:
            win(.55,2.05,2.5,1.4,'5a3822','day',(4,2));C(-1.7,-.3,1.5,.03,3.0,gun,10)
            B(0,-.42,.86,4.3,.8,.09,'b98352',.012);[B(u,-.42,.41,.12,.62,.82,'8f5c33') for u in (-1.95,0,1.95)];B(0,-.42,.2,4.1,.6,.05,'8f5c33')
            many(8,lambda i:B(-1.75+i*.5,-.42,.34,.36,.42,.24,pick(['7a5a3a','2f5d56','a06a3c','b5472f']),.01))
            with local(-1.15,-.42,.92):   # go-bar deck holding braces to a top
                for i in (-1,1):
                    for j in (-1,1):tube((i*.36,j*.27,0),(i*.36,j*.27,.72),.014,chrome)
                B(0,0,.74,.86,.68,.04,'b98352');C(0,.06,.03,.24,.03,'e6cfa0',26);C(0,-.17,.03,.18,.03,'e6cfa0',24);many(9,lambda i:tube((U(-.2,.2),U(-.24,.22),.05),(U(-.24,.24),U(-.24,.22),.72),.008,'e2c597',6))
            with local(.35,-.4,.92):C(0,.05,.03,.25,.06,'c98a4e',26);C(0,-.19,.03,.19,.06,'c98a4e',24);B(0,.05,.09,.05,.4,.02,'8a5a36');many(5,lambda i:B(-.12+i*.06,-.05,.075,.012,.3,.02,'e6cfa0',0,(0,0,(i-2)*.12)))
            with local(1.5,-.4,.92):C(0,0,.18,.06,.36,copper,18);B(0,0,.02,.3,.3,.04,gun);line([(-.16,-.12,.12),(-.06,-.075,.2),(.06,-.075,.2),(.18,-.13,.12)],.022,'d9a56a')
            many(26,lambda i:C(U(-2,2),-.42+U(-.34,.34),.915,U(.02,.05),.012,'efd6a2',7))
        with wall('right') as L:   # clamp wall. The sliding door covers the front end
            B(-1.0,-.03,1.95,2.3,.04,1.7,'b98352')
            for i in range(9):
                u=-2.0+i*.25;tube((u,-.09,1.3+.05*(i%3)),(u,-.09,2.55),.013,gun);B(u+.05,-.09,2.5,.14,.05,.05,['b5472f','2f5d56'][i%2]);B(u+.05,-.09,1.75,.14,.05,.05,['b5472f','2f5d56'][i%2]);C(u+.1,-.09,1.66,.022,.12,walnut,8)
            with local(-1.1,-.36):B(0,0,.45,1.9,.6,.9,'7a5a3a',.012);many(12,lambda i:(B(-.72+(i%4)*.48,-.31,.18+(i//4)*.27,.43,.02,.23,'c9925a'),ball(-.72+(i%4)*.48,-.33,.18+(i//4)*.27,.02,gold,n=1)));B(0,0,.93,2.0,.68,.05,'b98352');many(7,lambda i:C(-.8+i*.2,.08,1.03,.05,.16,gloss(pick(['b5472f','e8b04a','2f5d56','5a2c1a',cream])),12));C(.72,0,1.02,.1,.14,cream,16)
        tube((-1.4,1.35,2.95),(2.5,1.35,2.95),.025,gun)   # drying line
        for i,c in enumerate(('c8372d','e8b04a','1f6f72','e6cfa0','5a2c1a','8fc7c4','22456b')):guitarBody(-.0+i*.38,1.35,2.27,gloss(c),.95)
        with local(1.75,2.02):   # spray cabinet
            B(0,.1,1.15,1.6,.5,2.3,'b9b2a0',.01);B(0,-.16,1.4,1.4,.02,1.5,'7d786a');[B(0,-.18,.8+k*.22,1.36,.015,.05,'8f8a7a') for k in range(6)];guitarBody(0,-.35,1.1,gloss('d9742e'),1.0);B(0,-.17,2.2,1.3,.04,.1,cool)
        with local(-.6,-1.95):   # band saw
            B(0,0,.3,.55,.45,.6,'2f5d56',.03);C(0,0,.98,.28,.16,'2f5d56',26,front=True);B(.22,.0,1.4,.12,.16,.9,'2f5d56',.02);C(0,0,1.8,.28,.16,'2f5d56',26,front=True);B(-.05,-.05,1.28,.62,.55,.04,chrome);tube((-.2,-.02,1.1),(-.2,-.02,1.75),.006,chrome,6)
        for i in range(10):B(-2.45+.1*i,-2.2,.9+U(-.1,.15),.06,.28,1.8+U(-.2,.3),pick(['d9b276','c18a4e','8a4a2a','e6cfa0','5a2c1a']))
        barstool(-1.55,-.35,'a8291f',gun,.62);pendant(-1.7,-.9,2.3,t,'1f6f72','dome',.26);pendant(-1.7,.8,2.3,t,'1f6f72','dome',.26)
        many(70,lambda i:B(U(-2.0,1.5),U(-1.6,1.7),.026,U(.03,.08),.02,.006,'efd6a2',0,(0,0,U(0,3))))
        shine(-1.7,.0,2.1,'ffe0ae',15,5.5);shine(1.0,.7,3.1,'ffd29a',12,5.5);shine(1.4,-1.4,2.6,'ffdcae',8,4.5);stand(1.15,-1.5,-38,-5)
@inside('guitars')
def tryout():
    # A wall of amplifiers, a deep couch and nobody asking you to turn it down.
    with room(3) as (w,d,t):
        hull('5a2c1a',t,walnut,'2a1810',{'left':'8a3f22'});planksFloor(['6e4527','7f5230','5f3a20']);slats('7f4a28',.0,t,.12,('left','right'),.07,'2a1810');trim('2a1810',t,.14,.1)
        with wall('back') as L:
            cs=['c9a66b','2b3038','7a2f2a','e6d2a0','1f6f72','5a3a24'];k=0
            for j in range(4):
                for i in range(7-(j%2)):
                    c=cs[(i*2+j*3)%6];amp(-2.25+i*.75+(.37 if j%2 else 0),-.24,.02+j*.56,0,c,['7a5a3a','9aa3a0','c9b58c','d9b98a'][(i+j)%4],.7,.52);k+=1
            neonSign(0,2.75,'play it loud',.42,coral)
        persian(0,-.1,3.4,2.4,'7a2f2a','e8c060','22456b')
        sofa(1.95,-.45,'8a4a2a',-pi/2,.88);roundTable(.95,-.5,.36,.42,'5a3822',gold);mug(.85,-.42,.44,teal);pages(1.05,-.6,.44,.4,3)
        for x,y,c,a in ((-1.2,.95,'c98236',.35),(-.45,1.1,'e6d2a0',.1)):acoustic(x,y,0,a,c)
        barstool(-.5,-.05,'a8291f',gun,.55);barstool(-2.1,.4,'c9a66b',gun,.55)
        with wall('right') as L:many(3,lambda i:disc(-.55+i*.75,2.45,.22,[gold,chrome,gold][i],'7a2f2a',-.05,'2a1810'))
        with wall('left') as L:many(4,lambda i:hungGuitar(-1.35+i*.85,1.25,['c8372d','e8b04a','8fc7c4','2b3038'][i],True,.62,-.09))
        flamp(2.4,1.0,0,1.65);cornerPlant(2.35,-1.8,.9);[cable([(-1.9+i*.7,1.55,.02),(-1.6+i*.5,.9,.015),(-.9+i*.3,.4,.015),(-.5,.1,.02)]) for i in range(3)]
        shine(0,.6,2.6,'ffb070',12,5.5);shine(1.9,.7,1.8,'ffcf90',8,4);shine(-1.4,-1.0,2.6,'ff9a6a',8,4.5);stand(.55,-1.55,-14,-5)
# ---------------------------------------------------------------- The Verse
suite('cafe',[('Cafe',-3.3,-4.3,3.4,2.6,3.55),('Listening room',-10.4,-4.3,-3.8,2.6,3.4),('Green room',-10.4,3.1,-5.6,6.6,2.9),('Courtyard',3.9,-4.3,9.3,1.8,3.9)],
 [way(-3.55,-3.4,'y',1.15,2.3,'drape','7a2f2a','5a3424'),way(-8.6,2.85,'x',1.05,2.2,'leaf','3c5148','efe5cf',1,-1),way(3.65,-3.0,'y',1.15,2.3,'glass','3c5148','f2ecdb',-1,1)])
@inside('cafe')
def intheround():
    # Ninety seats' worth of hush: four writers face each other in the middle, signed faces on every wall.
    with room(1) as (w,d,t):
        hull('24463f',t,walnut,'1a302c');planksFloor(['6e4527','7f5230','5f3a20'],.18);wainscot('1a302c','8a5a36',.95,9);trim('1a302c',t,0,.12);beams('3a2418',t,5,.16)
        with wall('left') as L:headshots(-3.1,3.1,1.12,2.85,13,3)
        with wall('right') as L:headshots(-3.1,1.55,1.12,2.85,10,3)
        with wall('front') as L:headshots(-2.9,.9,1.12,2.85,8,3);neonSign(2.05,2.3,'shhh...',.5,lemon)
        with wall('back') as L:headshots(-.55,2.9,1.12,2.85,7,3)
        roundRug(0,.1,1.55,['7a2f2a','c9983f','24463f','e6d9bd'])
        for i in range(4):   # the round
            a=pi/4+i*pi/2
            with local(cos(a)*.98,.1+sin(a)*.98,0,a-pi/2):chair(0,0,0,'8a5a36','wood',['7a2f2a','c9983f'][i%2]);boom(.42,.1,.05,-.32,1.12)
        for i in range(4):a=i*pi/2;C(cos(a)*.42,.1+sin(a)*.42,.1,.12,.16,ink,12);B(cos(a)*1.32,.1+sin(a)*1.32,.13,.34,.34,.24,ink,.03)
        acoustic(.62,1.28,0,-.6,'c98236');acoustic(-.66,-1.02,0,.5,'5a2c1a');C(0,.1,.3,.16,.55,'8a5a36',16);candle(0,.1,.57)
        for x,y,n,a in ((-2.35,-2.35,3,.4),(-.35,-2.55,3,1.1),(2.35,-.35,2,1.57),(2.3,1.9,3,.2),(-2.45,.35,2,1.57),(.55,2.75,2,0)):tableSet(x,y,n,'8a5a36','5a3424','wood',.36,a,'7a2f2a',None,.2);candle(x,y,.76);C(x+.16,y+.1,.82,.035,.12,glass,8)
        for x,y in ((-1.9,-1.9),(1.9,-1.3),(1.9,1.9),(-1.9,1.5)):pendant(x,y,2.35,t,'7a2f2a','drum',.2)
        for q in range(3):stringLights((-3.2,-2.4+q*2.3,3.1),(3.2,-1.8+q*2.3,3.1),14,.2)
        shine(0,.1,2.75,'ffd8a0',20,5.5);shine(-2.2,-1.9,2.2,'ff9a5a',8,4.5);shine(2.2,1.7,2.2,'ff9a5a',8,4.5);shine(2.2,-1.6,2.3,'ffb070',7,4.5);shine(-2.2,1.6,2.3,'ffb070',7,4.5);stand(1.45,-2.35,-32,-7)
@inside('cafe')
def greenroom():
    # Closet-sized green room where every writer has signed the wall.
    with room(2) as (w,d,t):
        hull('8fa183',t,walnut,'efe5cf',{'back':'e9dfc4'});planksFloor(['8a5a36','9a6842','7c4f30'],.16,'x');beadboard('3c5148','c98a4e',.95);trim('3c5148',t,0,.1)
        with wall('back') as L:   # autographs
            for i in range(46):
                u=U(-2.2,2.2);z=U(1.15,2.65);s_=U(.08,.2);c=pick([ink,'7a2f2a','23546b','3c5148']);p=[(u+(k-4)*s_*.32,-.012,z+U(-1,1)*s_*.34) for k in range(9)];line(p,.006,c,4)
        with wall('right') as L:bulbMirror(.15,1.7,1.35,.95,'c98a4e');B(.15,-.24,.86,1.7,.46,.06,'c98a4e',.01);[B(q*.75+.15,-.24,.42,.05,.4,.82,'8a5a36') for q in (-1,1)];bottles(-.35,-.22,.89,3);mug(.5,-.25,.89,'c2694a');C(.75,-.2,.98,.06,.18,'3c5148',12);[ball(.75+U(-.08,.08),-.2+U(-.07,.07),1.14+U(0,.06),.045,pick(['e8a0a8',cream,'e8b04a']),n=1) for _ in range(7)]
        chair(1.35,-.15,-pi/2+pi,'8a5a36','folding','c2694a')
        sofa(-.35,1.12,'c2694a',0,.85);roundTable(-.35,.15,.36,.42,'5a3424');pages(-.35,.15,.44,.2,5);mug(-.15,.3,.44,'3c5148')
        fridge(-2.0,1.25,0,'a9cdb9',1.3,.62)
        with wall('left') as L:poster(-.7,1.85,.75,1.05,'3c5148',cream,'SET LIST','KEEP IT SHORT','bars','8a5a36');hungGuitar(.2,1.3,'c98236',False,.55)
        openCase(1.3,-1.05,-.15,'2b3038','7a2f2a');acoustic(-2.0,-.05,0,.9,'e6d2a0');pendant(-.3,.1,2.1,t,'c98a4e','drum',.26);roundRug(-.3,.0,1.1,['c2694a','efe5cf','3c5148'])
        shine(-.3,.1,1.95,'ffd8a0',12,4.8);shine(1.8,.1,1.75,'ffe6c0',8,3.2);stand(-.45,-1.1,20,-6)
@inside('cafe')
def courtyard():
    # Brick courtyard under an old hackberry, with a mural, a trickling fountain and strings of bulbs.
    with room(3) as (w,d,t):
        hull('8a4a35',t,'8a7a66',None);slabFloor('9a8a74','6f6250',.8,['a89880','8a7a64']);brickwork(['a65c3f','985036','b26a49','8a4632'],0,2.75,('left','right','front'));B(0,0,t+.1,w+.5,d+.5,.2,'16264f')
        for k in ALL:
            with wall(k) as L:B(0,-.02,3.35,L,.03,1.15,glowing('16264f'));B(0,-.1,2.78,L,.24,.09,'d8c7a4')
        many(80,lambda i:ball(U(-w/2,w/2),U(-d/2,d/2),t-.01,U(.01,.022),warm,1,.4,1))
        with wall('back') as L:   # painted mural of the river and a sunrise of guitar necks
            B(0,-.02,1.38,L-.1,.03,2.7,'23546b')
            for i in range(17):
                a=i*pi/16;beam((cos(a)*.75,-.045,.85+sin(a)*.75),(cos(a)*min(2.5,1.75/max(.2,sin(a)) if sin(a)>.7 else 2.5),-.045,.85+sin(a)*min(2.5,1.75/max(.2,sin(a)) if sin(a)>.7 else 2.5)),.16,['e8b04a','d9742e','c2694a','efe5cf'][i%4],.012)
            C(0,-.06,.85,.72,.02,'e8c060',40,front=True);C(0,-.075,.85,.52,.02,'c2694a',40,front=True)
            for q in range(4):line([(-L/2+.1+i*(L-.2)/22,-.09-.01*q,.62-q*.16+.05*sin(i*.9+q)) for i in range(23)],.045,['8fc7c4','4f9a94','2f7f78','e9e2c8'][q],6)
            text(0,-.1,2.45,'SING IT TO THE RIVER',.26,cream)
        with local(1.55,1.35):   # hackberry with a ring bench
            tube((0,0,0),(.1,.05,1.5),.19,'5a4636',12,.14)
            for a,l,z in ((.3,1.0,2.6),(1.7,.9,2.75),(2.9,1.1,2.6),(4.2,.9,2.7),(5.3,1.1,2.6)):tube((.1,.05,1.45),(cos(a)*l,sin(a)*l,z),.09,'5a4636',9,.035)
            for i in range(26):a=U(0,tau);r=U(.2,1.35);bush(cos(a)*r,sin(a)*r,U(2.45,3.2),U(.28,.46))
            for i in range(16):a=i*tau/16;B(cos(a)*.62,sin(a)*.62,.44,.27,.4,.05,'b98352',0,(0,0,a+pi/2));
            for i in range(6):a=i*tau/6;B(cos(a)*.6,sin(a)*.6,.21,.06,.3,.42,'5a4636',0,(0,0,a+pi/2))
        with local(-1.75,1.75):   # fountain
            C(0,0,.2,.72,.4,'b9ab90',30);C(0,0,.41,.64,.03,gloss('4f9a94'),30);C(0,0,.62,.1,.5,'b9ab90',14);C(0,0,.9,.34,.1,'c9bca0',26,.2);C(0,0,.96,.3,.02,gloss('8fc7c4'),24);C(0,0,1.08,.05,.24,'b9ab90',12);many(10,lambda i:line([(0,0,1.2),(cos(i*tau/10)*.16,sin(i*tau/10)*.16,1.26),(cos(i*tau/10)*.3,sin(i*tau/10)*.3,.97)],.006,ice,4))
        for x,y,c in ((-1.2,-.35,'c2694a'),(1.7,-1.55,'3c5148')):tableSet(x,y,3,c,'efe9dc','folding',.38,.6);candle(x,y,.76)
        with wall('right') as L:
            for i in range(120):
                u=U(-L/2,.2);z=U(.2,2.7)
                if z<2.75-(u+L/2)*.55+.4:C(u,-.05-U(0,.05),z,U(.05,.1),.012,pick(['3f7a52','5a9460','2f6048','7aa86a']),6,front=True)
        for i,(x,y) in enumerate(((-2.35,.55),(2.35,-2.6),(2.3,-.4))):C(x,y,.24,.24,.48,['c2694a','3c5148','e8b04a'][i],18,.29);[bush(x+U(-.12,.12),y+U(-.12,.12),.6+U(0,.2),.2) for _ in range(4)]
        for q in range(4):stringLights((-2.65,-2.5+q*1.4,3.1),(2.65,-2.1+q*1.4,3.1),12,.28)
        shine(0,-.6,2.75,'ffd29a',18,7);shine(1.5,1.1,2.2,'ffc07a',9,4.5);shine(-1.6,1.4,1.7,'9fe0dc',7,4);shine(-.2,2.1,2.4,'ffe0b0',9,4.5);stand(-1.1,-2.1,24,-3)
# ---------------------------------------------------------------- Second Chance
suite('pawn',[('Shop floor',-3.3,-4.3,3.4,2.6,3.3),('Strongroom',3.9,-4.3,9.3,-.1,3.1),('Loan office',3.9,.4,9.3,4.8,3.1),('Repair bench',-9.2,-4.3,-3.8,.3,3.2),('Unclaimed room',-9.2,.8,-3.8,6.2,4.0)],
 [way(3.65,-3.5,'y',1.05,2.2,'vault','6b4a2c','8a6a42',-1,-1),way(6.0,.15,'x',1.1,2.2,'leaf','6b2f22','8a6a42',1,1),way(-3.55,-3.65,'y',1.0,2.2,'case','6b5a3a','8a6a42'),way(-6.6,.55,'x',1.2,2.35,'drape','8d2f2a','6b5a3a')])
@inside('pawn')
def strongroom():
    # Three hundred deposit boxes, a tray of wedding rings and one solid-gold guitar.
    with room(1) as (w,d,t):
        hull('7d8580',t,'3b3f3d','8f9791');checkFloor(gloss('c9c4b4'),gloss('3b3f3d'),.45);trim('5a615d',t,.12,.12);beams('5a615d',t,4,.14)
        def boxes_(L,skip=()):
            n=int((L-.1)/.29)
            for i in range(n):
                for j in range(9):
                    u=(i-(n-1)/2)*.29;z=.24+j*.26
                    if any(a<u<e for a,e in skip):continue
                    open__=rnd.random()<.03;B(u,-.05-(.09 if open__ else 0),z,.275,.1,.245,metal(pick(['a8894a','b89a58','97793e'])),.006);C(u-.06,-.11-(.09 if open__ else 0),z,.022,.02,gold,10,front=True);B(u+.05,-.105-(.09 if open__ else 0),z+.05,.07,.012,.04,bone)
        with wall('back') as L:boxes_(L,((-1.4,.2),))
        with wall('right') as L:boxes_(L)
        with wall('front') as L:
            B(-1.35,-.32,1.1,1.5,.62,2.2,'2f3a36',.03);B(-1.35,-.65,1.1,1.3,.04,2.0,'3c4a44',.02);C(-1.35,-.7,1.25,.26,.06,chrome,28,front=True);[beam((-1.35,-.75,1.25),(-1.35+cos(q*tau/5)*.36,-.75,1.25+sin(q*tau/5)*.36),.035,chrome) for q in range(5)];C(-1.35,-.7,1.75,.1,.05,gold,24,front=True);text(-1.35,-.68,.55,'NO. 9',.16,gold,'georgiab');[C(-2.02,-.66,z,.05,.32,gun,12) for z in (.55,1.65)]
        with local(.35,.1):   # viewing table
            B(0,0,.84,1.9,.85,.08,'6b2f22',.015);[B(i*.82,j*.3,.4,.09,.09,.8,'5a3822') for i in (-1,1) for j in (-1,1)];B(0,0,.885,1.7,.68,.012,'24463f')
            with local(-.5,.05,.89):B(0,0,.02,.6,.42,.04,'6a1f2c');many(28,lambda i:hoop(-.24+(i%7)*.08,-.13+(i//7)*.085,.055,.022,.006,gold,True,10))
            with local(.18,.0,.89):many(5,lambda i:(C(-.12+i*.09,.1,.02,.038,.025,gold,16),C(-.12+i*.09,.1,.035,.03,.005,cream,16)));many(4,lambda i:many(3,lambda k:B(-.1+i*.13,-.14,.014+k*.026,.11,.2,.024,['7aa07a','8fb08a'][k%2])))
            with local(.65,.05,.89):C(0,0,.02,.13,.04,walnut,18);tube((0,0,0),(0,0,.42),.012,gold);tube((-.22,0,.4),(.22,0,.4),.008,gold);[ (C(q*.22,0,.16,.08,.015,gold,16),[line([(q*.22,0,.4),(q*.22+k*.07,0,.17)],.003,gold,4) for k in (-1,1)]) for q in (-1,1)]
            bankerLamp(-.88,.3,.89)
        with local(1.95,1.35,0,-.75):B(0,0,.35,.6,.5,.7,ink,.02);scaled(acoustic,0,.0,.7,0,.72,0,0,metal('e0b040',.18));B(0,-.26,.45,.36,.02,.1,gold)
        many(3,lambda i:B(-2.35,.9+i*.36,.3,.34,.3,.58,'5a615d',.02));many(6,lambda i:C(-2.2+U(-.2,.2),-.1+U(-.2,.2),.14+.0*i,.14,.28,'c9a66b',12,.09))
        for x in (-1.2,1.3):B(x,-.2,t-.16,.3,1.6,.08,gun);B(x,-.2,t-.21,.22,1.5,.02,cool)
        shine(-1.0,-.3,2.7,'f4f0dc',13,5.5);shine(1.2,-.2,2.7,'ffe6b0',13,5.5);shine(.2,.1,1.5,'ffd890',5,2.6);stand(-1.2,-1.1,42,-7)
@inside('pawn')
def loanoffice():
    # Every clock in the room was somebody's collateral, and no two agree.
    with room(2) as (w,d,t):
        hull('5f2a22',t,walnut,'d8c69a');herringbone(['7a4e2d','8a5a36','6b4327']);wainscot('4a2417','8a6a42',1.05,8);trim('4a2417',t,0,.15);tinCeiling('d8c69a','c9b584',t);motif('8d4a3a','c9983f',1.15,2.8,.42,('right','front'))
        with wall('back') as L:
            for i,(u,z,r,c) in enumerate(((-2.3,2.35,.2,gold),(-1.75,1.75,.26,ink),(-1.65,2.5,.17,'8a5a36'),(-1.05,2.2,.24,copper),(-1.1,1.55,.16,gold),(-.45,2.55,.19,'7a2f2a'),(-.4,1.85,.27,'8a5a36'),(.25,2.25,.21,gold),(.3,1.6,.18,ink),(.85,2.55,.16,copper),(.95,1.9,.25,gold),(1.6,2.35,.22,'8a5a36'),(1.6,1.65,.2,'7a2f2a'),(2.2,2.5,.18,gold),(2.25,1.85,.24,ink))):clock(u,z,r,c,(i*5)%12,(i*17)%60)
        persian(.1,-.0,3.0,2.2,'24463f','c9983f','7a2f2a')
        with local(.1,.75):desk(0,0,2.1,.9,'4a2417','24463f',0,.78);bankerLamp(-.8,.1,.81,'b5472f');B(.05,-.1,.83,.7,.45,.05,'7a2f2a',.01);B(.05,-.1,.86,.66,.42,.02,cream);many(6,lambda i:B(-.12,-.24+i*.055,.873,.26,.006,.003,ink));telephones(.75,.05,.81,ink);many(3,lambda i:C(-.45+i*.05,.2,.83+i*.0,.02,.05,gold,10))
        chair(.1,1.5,0,'4a2417','club','24463f');chair(-.55,-.55,pi+.2,'6b4a2c','windsor','8d2f2a');chair(.75,-.6,pi-.2,'6b4a2c','windsor','8d2f2a')
        with wall('left') as L:shelving(3.6,2.6,7,'4a2417',lambda j,z,w_,h:bookRow(0,-.17,z,w_-.05,['6b2f22','24463f','c9a66b','2d3f5a','8a6a42'],h-.06,.2) if j%3 else boxes(j,z,w_,h),.36,'3a1c12')
        with wall('right') as L:canvas_(-.1,1.9,1.6,1.0,['f0c890','d98a5a','7a4a5a','2f4a3e','24382f'],14,gold);C(1.4,-.3,.5,.2,1.0,'4a2417',16,.16);trophy(1.4,-.3,1.0,None,1.6)
        with wall('front') as L:framed(1.7,-.04,1.9,.7,.9,'8d2f2a','LICENSED')
        filing(2.25,1.6,'6b4a2c',-pi/2,4)
        ceilingFan(.1,.2,2.6,t,'8a5a36',gold);shine(.1,.0,2.45,'ffd8a0',14,5.5);shine(-.7,.8,1.3,'ffb070',5,3);shine(1.9,-.9,2.4,'ffc890',7,4);stand(-1.4,-1.45,32,-6)
@inside('pawn')
def repairbench():
    # Radios, reel machines and televisions with their backs off, and a tube for every one of them.
    with room(3) as (w,d,t):
        hull('6f8a86',t,'4f4a3a','d8d2b8');checkFloor('c9b98f','6e6752',.45);boards(['6f8a86','668079','7a958f'],0,t,.28);trim('4f4a3a',t,.12,.1)
        with wall('left') as L:
            for j,z in enumerate((1.45,1.95,2.45)):
                B(0,-.18,z,4.3,.34,.035,'6b5a3a')
                for i in range(6-j%2):
                    u=-1.8+i*.72+(.36 if j%2 else 0);c=pick(['7a3b22','c9a66b','8d2f2a','365e58','e6d9bd','2b3038'])
                    B(u,-.2,z+.17,.56,.26,.3,gloss(c),.05);B(u-.1,-.335,z+.17,.26,.012,.2,'c9b58c');C(u+.17,-.34,z+.22,.05,.02,glowing('ffd890'),16,front=True);C(u+.17,-.345,z+.09,.025,.03,gold,10,front=True)
            B(0,-.42,.86,4.4,.8,.08,'8a6a42',.012);[B(u,-.42,.41,.5,.7,.82,'5f5138',.01) for u in (-1.9,0,1.9)];[many(4,lambda k,u=u:(B(u,-.78,.14+k*.19,.44,.02,.17,'8a6a42'),ball(u,-.8,.14+k*.19,.016,gold,n=1))) for u in (-1.9,0,1.9)]
            with local(-1.05,-.42,.9):   # open chassis glowing with tubes
                B(0,0,.05,.8,.42,.1,metal('9aa3a0'));many(8,lambda i:(C(-.32+i*.09,.05+.09*(i%2),.17,.03,.15,glowing('ffb060') if i%3 else glass,12),C(-.32+i*.09,.05+.09*(i%2),.26,.012,.03,ink,6)));B(.26,-.08,.17,.16,.14,.14,ink)
            crt(.45,-.42,.9,0,.85,'6b4a33','9ad0a0');C(1.1,-.55,.92,.05,.03,gun,12);tube((1.1,-.55,.94),(1.0,-.45,1.15),.01,chrome);B(1.6,-.42,.99,.42,.3,.18,'c9a03c',.02);C(1.5,-.58,1.02,.05,.02,bone,14,front=True);C(1.7,-.58,1.02,.05,.02,bone,14,front=True)
            tube((-1.9,-.3,.9),(-1.9,-.3,1.35),.014,gun);tube((-1.9,-.3,1.35),(-1.5,-.55,1.3),.014,gun);hoop(-1.45,-.58,1.28,.1,.018,cool,False,20)
        with wall('back') as L:   # drawers of parts
            with local(1.65,0):
                B(0,-.2,1.1,1.7,.4,2.2,'5f5138',.01);many(60,lambda i:(B(-.72+(i%8)*.206,-.41,.18+(i//8)*.26,.19,.02,.235,['c9a66b','b98a55'][(i+i//8)%2]),ball(-.72+(i%8)*.206,-.43,.18+(i//8)*.26,.013,gold,n=1),B(-.72+(i%8)*.206,-.425,.24+(i//8)*.26,.08,.006,.04,bone)))
            with local(-1.7,0):shelving(1.6,2.5,4,'5f5138',lambda j,z,w_,h:[crt(-.38+i*.76,-.2,z,0,.72,pick(['6b4a33','2b3038','8a8470']),pick(['6fb7c9','9ad0a0','d98a5a','3a4a4c'])) for i in range(2)],.42,'4a3e28')
        with wall('front') as L:neonSign(-.6,2.35,'good as new',.36,ice);many(5,lambda i:hoop(-1.9+i*.5,-.06,1.75,.18,.016,ink,True,22));poster(1.6,1.85,.9,1.2,'e8c060','8d2f2a','TUBES','TESTED FREE','sun','5f5138')
        with local(1.0,-.15):B(0,0,.8,1.5,.8,.07,'8a6a42',.012);[B(i*.65,j*.3,.39,.08,.08,.78,'5f5138') for i in (-1,1) for j in (-1,1)];B(-.35,.05,.93,.55,.42,.2,metal('b9bdb8'),.02);[ (C(-.5+q*.3,.05,1.045,.12,.02,ink,24),C(-.5+q*.3,.05,1.06,.04,.02,gold,12)) for q in (0,1)];amp(.4,.05,.83,0,'c9a66b','7a5a3a',.5,.4)
        barstool(-1.35,.35,'8d2f2a',gun,.62);barstool(1.0,-.85,'365e58',gun,.62);roundRug(-.4,.2,.9,['6b5a3a','c9a66b','8d2f2a'])
        pendant(-1.5,-.6,2.2,t,'8d2f2a','dome',.24);pendant(-1.5,1.0,2.2,t,'8d2f2a','dome',.24);pendant(1.0,-.15,2.2,t,'8d2f2a','dome',.24)
        shine(-1.4,.2,2.0,'ffe0ae',14,5.5);shine(1.0,-.1,2.0,'ffdca0',11,5);shine(.6,1.4,2.5,'ffc890',6,4);stand(1.75,-1.25,-55,-7)
@inside('pawn')
def unclaimed():
    # Where unredeemed dreams wait: jukebox, pinball, signs off dead honky-tonks and a stage suit.
    with room(4) as (w,d,t):
        hull('2a2331',t,'3a3530','1b1720');planksFloor(['5a4636','4d3b2d','665040'],.24);boards(['3a3043','332a3b','41364b'],0,t,.3,ALL,True);beams('1b1720',t,5,.18)
        with wall('back') as L:
            neonSign(-1.55,3.1,'BOOTS',.55,lemon,ink,'impact');neonSign(.35,2.75,'EATS',.5,coral,ink,'impact');neonLine([(1.2,3.35),(2.1,3.35),(2.1,3.55),(2.45,3.15),(2.1,2.75),(2.1,2.95),(1.2,2.95),(1.2,3.35)],'44d0e8',.022);many(7,lambda i:ball(1.32+i*.12,-.1,3.15,.03,warm,n=1));neonRing(-.55,2.35,.36,'ff4295');text(-.55,-.07,2.35,'BAR',.24,ice)
        with wall('left') as L:neonSign(-1.0,3.0,'dance',.6,pink);neonSign(1.2,2.6,'MOTEL',.42,ice,ink,'impact')
        jukebox(-1.75,2.15);pinball(-.55,1.95,0,'8d2f2a','e8b04a','TWANG');pinball(.35,1.95,0,'23546b','6fb7c9','DIESEL');hammond(2.05,1.2,-pi/2);leslie(2.15,2.25,-pi/2)
        scaled(drum,-1.95,.35,0,.6,.8,c='c9983f');uprightBass(2.2,-.35,-pi/2);suit(-2.2,-.85,.9,'e8dcc0','c8372d',None,cream,'rose');suitcaseStack(-2.2,-1.75,.9,['7a3b2c','2f5d56','c9983f','5c4a3a'],4);suitcaseStack(2.2,-1.4,-pi/2,['23546b','8d2f2a','c9a66b'],3)
        with local(2.1,-2.15,0,-.6):[beam((0,0,1.0),(dx*.4,dy*.4,.02),.03,gun) for dx,dy in ringverts(3)];tube((0,-.0,1.15),(0,-.38,1.3),.17,gun,20,.2);C(0,-.4,1.31,.17,.02,warm,20,front=True)
        for x,y,c in ((-.9,.0,'b5472f'),(.9,-.6,'2f6470')):   # bicycles hung from the beams
            with local(x,y,2.35,.4):
                for s_ in (-1,1):hoop(s_*.5,0,.34,.31,.02,ink,True,24);[beam((s_*.5,0,.34),(s_*.5+cos(q*pi/4)*.3,0,.34+sin(q*pi/4)*.3),.006,chrome) for q in range(8)];tube((s_*.5,0,.65),(s_*.5,0,1.65),.006,ink,4)
                for p,q in (((-.5,.34),(-.2,.82)),((-.2,.82),(.36,.8)),((.36,.8),(.5,.34)),((0,.32),(.36,.78)),((0,.32),(-.2,.82)),((-.5,.34),(0,.32))):tube((p[0],0,p[1]),(q[0],0,q[1]),.018,gloss(c),8)
        ball(.1,.8,3.0,.24,chrome,n=3);tube((.1,.8,3.2),(.1,.8,t),.008,ink);persian(.1,.35,2.6,1.7,'8d2f2a','c9983f','24463f')
        shine(-1.2,1.7,2.6,'ff9a5a',11,5);shine(1.0,1.8,2.7,'ff7fb4',11,5);shine(0,-.6,3.2,'ffd8b0',14,6.5);shine(-2.0,-.6,2.2,'c79aff',6,4);stand(.55,-1.9,-14,-3)
# ---------------------------------------------------------------- Side B
suite('vinyl',[('Record shop',-3.3,-4.3,3.4,2.6,3.6),('Blue stage',-11.0,-4.3,-3.8,2.6,4.0),('Pressing plant',3.9,-4.3,10.5,.6,3.9),('Cutting room',3.9,1.1,8.9,4.8,2.9)],
 [way(-3.55,-.85,'y',1.3,2.4,'drape','1d3fa8','1f5f63'),way(3.65,-3.0,'y',1.2,2.4,'arch','e8725a','e8725a'),way(6.0,.85,'x',1.1,2.2,'steel','e8b52e',ink,1,1)])
@inside('vinyl')
def bluestage():
    # One colour, head to foot: a hundred-capacity room cut straight to disc.
    with room(1) as (w,d,t):
        b_=['1d3fa8','1a3790','2450c4','16307c'];hull('1d3fa8',t,ink,'101d50');checkFloor(gloss('14255f'),gloss('0c1433'),.6);trim('101d50',t,.18,.14);slats('1a3790',0,t,.16,('back','front'),.08,'14255f')
        S0=-2.35   # stage across the left end
        B(S0-.05,0,.2,2.4,d-.05,.4,'0c1433');B(S0-.05,0,.41,2.4,d-.05,.03,gloss('16307c'));tube((S0+1.16,-d/2+.1,.41),(S0+1.16,d/2-.1,.41),.025,'8fb4ff');many(12,lambda i:ball(S0+1.17,-3.1+i*.565,.3,.045,ice,n=1))
        with wall('left') as L:
            for i in range(44):C(-L/2+.08+i*(L-.16)/43,-.12-.05*(i%2),2.1,.09,3.5,b_[i%4],8,.075)
            neonRing(0,2.65,.75,'5fa8ff',-.3,48,.024);neonRing(0,2.65,.6,'c4dcff',-.3,44,.012);text(0,-.32,2.65,'B',.95,ice)
        with local(S0,0,.42):
            scaled(drum,-.45,0,0,pi/2,.95,c='2450c4');mic(.75,0,0,1.55);[B(.85,q*.75,.1,.36,.5,.2,'0c1433',.03) for q in (-1,1)];amp(-.65,1.75,0,pi/2,'2450c4','8fb4ff',.8,.62);amp(-.65,-1.75,0,pi/2,'2450c4','8fb4ff',.8,.62);amp(-.65,1.75,.63,pi/2,'16307c','8fb4ff',.8,.36)
            boom(.6,1.6,.85,1.35,1.35);boom(.6,-1.6,.85,-1.35,1.35);roundRug(.5,0,.6,['8fb4ff','2450c4'])
        for q in (-1,1):   # speaker towers
            with local(S0+.85,q*2.95,.42,pi/2):B(0,0,.55,.62,.6,1.1,'0c1433',.02);[C(0,-.31,z,.22,.02,'2450c4',26,front=True) for z in (.3,.8)];B(0,0,1.42,.62,.5,.6,'0c1433',.02);C(0,-.26,1.42,.18,.02,'2450c4',24,front=True)
        for y in (-1.8,1.8):
            tube((-3.3,y,3.55),(3.3,y,3.55),.03,'0c1433')
            for i in range(5):
                x=-2.4+i*1.0;C(x,y,3.3,.1,.26,'0c1433',14,.13);C(x,y,3.16,.11,.02,glowing(['8fb4ff','d8e8ff','5fa8ff'][i%3]),14)
        with wall('front') as L:   # little bar, front wall is mirrored
            B(-1.9,-.42,.52,2.4,.6,1.04,'14255f',.02);B(-1.9,-.44,1.06,2.55,.74,.06,gloss('2450c4'),.015);many(8,lambda i:C(-2.95+i*.3,-.73,.52,.1,.96,'1d3fa8',10));B(-1.9,-.1,1.75,2.2,.2,.04,'0c1433');bottles(-2.8,-.12,1.78,16,.12)
        with wall('back') as L:
            for i in range(4):B(1.0+i*.65,-.14,1.95,.5,.03,.5,['8fb4ff','2450c4','c4dcff','5fa8ff'][i]);C(1.0+i*.65,-.165,1.95,.17,.02,'101d50',26,front=True)
            B(1.95,-.36,.44,2.4,.5,.12,'2450c4',.04);B(1.95,-.16,.78,2.4,.14,.5,'1d3fa8',.05);[B(1.95+q*1.0,-.36,.2,.08,.4,.4,'0c1433') for q in (-1,1)]
        for x,y in ((.6,-1.4),(.75,1.35)):C(x,y,.03,.22,.05,'0c1433',18);C(x,y,.52,.03,.98,'0c1433',8);C(x,y,1.03,.3,.04,gloss('2450c4'),26);C(x+.1,y,1.12,.035,.12,glass,8)
        shine(-2.2,0,3.0,'a8c4ff',20,6.5);shine(-1.6,1.9,2.9,'5f8aff',12,5);shine(-1.6,-1.9,2.9,'5f8aff',12,5);shine(1.6,0,3.3,'c4d4ff',15,6.5);shine(1.9,-2.4,1.9,'8fb4ff',7,3.5);stand(1.6,.0,-90,-4)
@inside('vinyl')
def pressing():
    # Yellow hydraulic presses turning pellets into records, with steam lines overhead.
    with room(2) as (w,d,t):
        hull('e6dfd3',t,'2b3038','2b3038',{'back':'e8b52e'});slabFloor(gloss('4a5054'),'e8b52e',2.2,None);trim('2b3038',t,.2,.1)
        with wall('back') as L:many(24,lambda i:B(-L/2+.15+i*L/23.5,-.02,.42,.13,.03,.5,ink if i%2 else 'e8b52e',0,(0,.5,0)))
        def press_(x,y,k):
            with local(x,y):
                B(0,0,.42,1.25,.95,.84,gloss('e8b52e'),.03);B(0,-.05,.88,1.35,1.05,.08,gun,.01)
                for q in (-1,1):C(q*.45,.12,1.45,.06,1.15,chrome,16)
                C(0,.05,.98,.3,.14,gun,32);C(0,.05,1.06,.24,.02,shiny,32);C(0,.05,1.075,.09,.01,['e8725a','1f5f63','e8b04a'][k],20)
                C(0,.05,1.42,.3,.16,gun,32);C(0,.05,1.72,.15,.5,chrome,20);B(0,.12,2.05,1.3,.75,.36,gloss('e8b52e'),.04);B(0,-.27,2.05,.9,.02,.2,ink);text(0,-.285,2.05,'NO. %d'%(k+1),.14,lemon)
                B(.52,-.42,1.25,.26,.2,.66,ink,.02);C(.52,-.53,1.42,.07,.03,[coral,glowing('5fe08a'),glowing('5fe08a')][k],16,front=True);C(.52,-.53,1.25,.06,.03,red,16,front=True);C(.52,-.525,1.06,.075,.02,cream,18,front=True);line([(.52,-.54,1.06),(.55,-.54,1.1)],.005,ink)
                with local(-.52,-.25,.92):C(0,0,.25,.14,.04,'9aa3a0',18);C(0,0,.42,.16,.34,metal('b9c2c4'),18,.2);many(16,lambda i:ball(U(-.12,.12),U(-.12,.12),.6,.025,[ink,'e8725a',ink][k],n=1))
                tube((0,.2,2.2),(0,.2,t-.5),.05,copper);B(0,-.5,.2,1.1,.06,.36,ink)
        press_(.55,1.55,0);press_(2.35,1.55,1);press_(2.55,-1.0,2)
        for z,c,r in ((3.35,copper,.05),(3.5,'b5472f',.04),(3.2,chrome,.07)):tube((-3.2,1.75,z),(3.2,1.75,z),r,c,12)
        duct(-1.2,3.35,chrome,.22)
        with local(.2,-.55):   # inspection table with stampers and biscuits
            B(0,0,.86,1.9,.85,.06,'d9b98a',.012);[B(i*.85,j*.33,.42,.07,.07,.84,gun) for i in (-1,1) for j in (-1,1)];B(0,0,.25,1.7,.7,.04,gun)
            for i,(c,l) in enumerate(((shiny,'e8725a'),(gloss('e8725a'),cream),(gloss('1d3fa8'),'e8b04a'))):C(-.62+i*.42,.06,.9+.006*i,.17,.012,c,32);C(-.62+i*.42,.06,.91+.006*i,.055,.012,l,16)
            tube((.7,.1,.88),(.7,.1,1.35),.008,chrome);[C(.7,.1,.9+k*.012,.16,.008,shiny,28) for k in range(26)];many(5,lambda i:B(-.3+i*.03,.0,.35+i*.012,.34,.34,.01,['e8725a','e8b04a','1f5f63'][i%3]))
        with wall('right') as L:
            with local(-1.35,0):shelving(1.9,2.6,5,gun,lambda j,z,w_,h:sleeves(z,w_-.1,['e8725a','1f5f63','e8b04a','f0e6d6','2b3038'],-.2,.32,.32) if j%2 else boxes(j,z,w_,h),.42,None)
        with wall('front') as L:
            text(-1.2,-.05,2.8,'HOT WAX',.6,ink);many(5,lambda i:(tube((-2.85+i*.36,-.28,.1),(-2.85+i*.36,-.28,1.15),.01,chrome),C(-2.85+i*.36,-.28,.6,.165,.9,[shiny,gloss('e8725a'),shiny,gloss('1f5f63'),gloss('e8b04a')][i],26)));B(-2.13,-.28,.06,2.0,.44,.08,gun)
            many(3,lambda i:(C(.3+i*.55,-.35,.4,.24,.8,['2b3038','e8725a','e8b04a'][i],20),C(.3+i*.55,-.35,.82,.22,.03,pick([ink,'c98a9a']),20)))
        for i in range(4):B(-1.9+i*1.3,-.5,t-.4,.9,.16,.06,gun);B(-1.9+i*1.3,-.5,t-.44,.86,.1,.02,cool)
        shine(-1.2,-.9,3.2,'fff2d8',15,6);shine(1.3,.2,3.2,'fff2d8',17,6.5);shine(2.6,-1.6,2.6,'ffd890',7,4);shine(-2.2,1.3,2.7,'ffc890',7,4);stand(-1.75,-.55,58,-6)
@inside('vinyl')
def cutting():
    # A 1940s lathe, a microscope and a voice booth that cuts your song while you wait.
    with room(3) as (w,d,t):
        hull('1f5f63',t,walnut,'20474c');herringbone(['7a4e2d','8a5a36','6b4327'],.5,.1);wedges(['e8725a','1f5f63','20474c'],.95,2.6,.48,('right',));trim('20474c',t,.12,.1);slats('8a5a36',0,t,.12,('back',),.06,'20474c')
        with local(.75,.65):   # lathe
            B(0,.05,.4,1.6,.8,.8,'3b4a45',.03);B(0,.05,.83,1.7,.9,.07,metal('8f9a94'),.01);C(-.25,0,.93,.36,.1,gun,40);C(-.25,0,.99,.33,.02,shiny,40);C(-.25,0,1.005,.08,.012,gold,18);B(-.05,.3,1.05,1.3,.09,.09,chrome);tube((-.7,.2,1.12),(.65,.2,1.12),.018,chrome);B(-.1,.16,1.13,.16,.26,.14,'b5472f',.02);tube((-.1,-.0,1.12),(-.1,-.0,1.02),.02,chrome);tube((-.1,.1,1.2),(-.14,-.14,1.42),.035,ink,14);C(.55,0,.98,.09,.2,gun,16)
        with wall('back') as L:
            [rackUnit(-1.75,-.22,.2+k*.27,k,0,.5) for k in range(7)];disc(.1,2.25,.24,shiny,'e8725a',-.07,'5a3424');disc(.85,2.25,.24,gold,'1f5f63',-.07,'5a3424');disc(1.6,2.25,.24,shiny,'e8b04a',-.07,'5a3424')
        with local(-1.75,-.35,0,pi/2):   # voice booth
            B(0,.38,1.08,1.1,.05,2.16,'e8725a');[B(q*.55,0,1.08,.05,.8,2.16,'e8725a') for q in (-1,1)];B(0,0,2.22,1.25,.9,.16,'e8b04a',.03);B(0,-.42,2.05,1.05,.04,.2,warm);text(0,-.445,2.05,'SING IT HOME',.12,ink);B(0,.32,1.4,.9,.05,.9,'20474c');C(0,.28,1.45,.13,.06,chrome,22,front=True);B(0,.2,.95,.9,.3,.05,'d9b98a');[C(-.3+i*.15,.27,1.75,.03,.02,[red,lemon,ice][i%3],10,front=True) for i in range(5)];barstool(0,.0,'1f5f63',gold,.55)
        chair(.7,-.35,pi,'20474c','office','e8725a');persian(.5,-.35,2.2,1.3,'e8725a','f0e6d6','1f5f63');nearfields(.75,1.45,0,1.15)
        flamp(2.1,1.35,0,1.6);cornerPlant(2.1,-1.35,.8);pendant(.7,.3,2.0,t,'e8725a','dome',.24)
        shine(.7,.2,1.85,'ffdcae',13,5);shine(-1.6,-.3,2.5,'ffb090',7,4);shine(1.7,-.8,2.4,'9fe0dc',6,3.6);stand(-.6,-.45,62,-8)
# ---------------------------------------------------------------- Union Depot
suite('depot',[('Waiting hall',-3.3,-4.3,3.4,2.6,4.7),('Grand concourse',3.9,-4.3,13.9,4.1,8.2),('Platform 1',3.9,4.6,13.9,9.4,5.2),('Club car',4.5,9.9,13.3,12.7,2.8),("Stationmaster's office",-8.8,-3.3,-3.8,1.9,3.5)],
 [way(3.65,-2.75,'y',1.5,2.75,'arch','c4b48f','c4b48f'),way(8.9,4.35,'x',1.9,2.9,'arch','c4b48f','c4b48f'),way(7.0,9.65,'x',1.0,2.1,'case','24463f','c9983f'),way(-3.55,1.05,'y',1.0,2.25,'leaf','2f5d56','5a3b25',1,1)])
def chandelier(x,y,z,top,r=.8,c=None,n=12):
    c=c or gold;tube((x,y,z+.2),(x,y,top),.018,c)
    for k,(rr,dz,m) in enumerate(((r,0,n),(r*.58,.42,max(6,n//2)))):
        hoop(x,y,z+dz,rr,.028,c,n=40)
        for i in range(m):
            a=i*tau/m+k*.2;px,py=x+cos(a)*rr,y+sin(a)*rr;C(px,py,z+dz+.07,.03,.12,cream,8);ball(px,py,z+dz+.17,.05,warm,1,1.3,1);tube((x,y,z+dz+.12),(px,py,z+dz),.009,c,5);ball(px,py,z+dz-.09,.028,ice,1,1.5,1)
    ball(x,y,z-.12,.13,c);ball(x,y,z-.32,.06,ice,1,1.5,1)
@inside('depot')
def concourse():
    # Barrel vault of stained glass over marble, twin limestone hearths and three great chandeliers.
    with room(1) as (w,d,t):
        lime=['ded2b8','d5c8ac','e4dac2'];hull('d9ccb0',t,'5a5648',None);checkFloor(gloss('efe6d2'),gloss('8f9f95'),.8)
        for r,c in ((1.5,'24463f'),(1.36,'c9983f'),(1.28,'efe6d2'),(.8,'7a2f2a')):C(0,-.4,.012+.002*(1.5-r)*10,r,.012,gloss(c),48)
        for i in range(16):
            a=i*tau/16;L_=1.24 if i%2==0 else .8;poly_=[(cos(a)*L_,sin(a)*L_),(cos(a+.2)*.3,sin(a+.2)*.3),(cos(a-.2)*.3,sin(a-.2)*.3)];v=[(p[0],-.4+p[1],zz) for zz in (.03,.036) for p in poly_];emit(v,[(0,1,2),(3,4,5)],gloss('24463f' if i%4==0 else 'c9983f'))
        spring,rise=5.0,3.1;n=22;W=d;barrel('c4b48f',spring,rise,5,'e4dac2',n,'x')
        glasscol=['e8b04a','2f7f78','c2492e','23546b','efe0b0','5a9460']
        for j in range(5):   # stained glass between the ribs
            bx=-w/2+(j+.5)*w/5
            for i in range(5,n-5):
                a=pi*(i+.5)/n;y=-cos(a)*(W/2-.1);z=spring+sin(a)*(rise-.1);q=(Vector((0,-(sin(a))*(W/2),-0))*0+Vector((0,sin(a)*(W/2),cos(a)*rise))).to_track_quat('Y','Z')
                for k in range(6):
                    u=bx+w/10+(k-2.5)*.24
                    if abs(u)<w/2-.2:B(u,y,z,.21,.34,.03,glowing(glasscol[(abs(k-2)+i*2+j)%6 if (i+k)%3 else 4]),0,q)
        for k in ('front','back'):
            with wall(k) as L:
                many(14,lambda j:many(int(L/.8)+1,lambda i:B(min(L/2-.38,-L/2+.4+i*.8-(j%2)*.4 if i or not j%2 else -L/2+.2),-.012,.2+j*.36,.785 if i or not j%2 else .38,.03,.348,pick(lime))))
                B(0,-.12,4.95,L,.26,.22,'c4b48f');B(0,-.06,4.7,L,.12,.12,gold)
                for i in range(6):   # pilasters
                    u=-L/2+i*L/5
                    if abs(u)<L/2+.1:B(max(-L/2+.2,min(L/2-.2,u)),-.1,2.4,.36,.2,4.6,'e4dac2',.01);B(max(-L/2+.2,min(L/2-.2,u)),-.13,4.55,.5,.28,.22,gold,.02);B(max(-L/2+.2,min(L/2-.2,u)),-.13,.2,.48,.28,.4,'8f9f95',.01)
        def hearth_(u):   # carved limestone fireplace
            for q in (-1,1):B(u+q*.72,-.2,.7,.34,.4,1.4,'e4dac2',.02);C(u+q*.72,-.42,.75,.09,1.1,'d5c8ac',14)
            B(u,-.24,1.5,2.0,.5,.24,'e4dac2',.02);B(u,-.28,1.66,2.2,.6,.08,'c4b48f',.01);B(u,-.05,.65,1.12,.1,1.3,ink);many(9,lambda i:C(u-.3+i*.075,-.22,.26+.05*(i%3),.05,.34,glowing(['ff8a2e','ffb94a','ff6a1f'][i%3]),7,.004));[tube((u-.38,-.24+q*.06,.1+q*.05),(u+.38,-.2-q*.06,.12+q*.05),.055,walnut,9) for q in (-1,0,1)]
            B(u,-.12,2.75,1.7,.2,2.0,'d5c8ac',.02);C(u,-.24,2.85,.62,.06,gold,36,front=True);C(u,-.28,2.85,.52,.04,'24463f',36,front=True)
        with wall('back') as L:
            hearth_(-3.0);hearth_(3.0)
            for s_ in (-1,1):
                with local(s_*3.0,-.33,2.85):   # locomotive relief
                    B(-.05,0,.02,.5,.04,.14,gold,.02);B(-.24,0,.1,.18,.045,.2,gold,.01);C(.12,0,.13,.03,.08,gold,8);[C(-.22+i*.13,0,-.08,.055,.05,gold,14,front=True) for i in range(4)]
        with wall('front') as L:   # front wall is mirrored
            for u in (-3.0,0,3.0):archWindow(u,1.35,1.35,2.1,'2f5d56',['e8b04a','2f7f78','c2492e','efe0b0'])
        with wall('right') as L:   # great end window over the hotel desk
            for i in range(13):
                a=pi*i/12;beam((0,-.1,4.0),(cos(a)*2.5,-.1,4.0+sin(a)*2.5),.07,'2f5d56',.08)
            for i in range(12):
                for k in range(4):
                    a0,a1=pi*i/12,pi*(i+1)/12;r0,r1=.55+k*.48,1.03+k*.48;poly([(cos(a0)*r0,4+sin(a0)*r0),(cos(a0)*r1,4+sin(a0)*r1),(cos(a1)*r1,4+sin(a1)*r1),(cos(a1)*r0,4+sin(a1)*r0)],-.04,.02,glowing(glasscol[(i+k*2)%6]))
            hoop(0,-.12,4.0,2.52,.09,gold,True,48);B(0,-.12,3.95,5.4,.2,.14,gold);C(0,-.18,4.0,.55,.08,'2f5d56',36,front=True);clock(0,4.0,.48,gold,8,50,y=-.2)
            B(0,-.12,2.9,4.6,.14,1.5,'5a3b25',.01);[B((i-3.5)*.56,-.2,2.9,.48,.03,1.3,'6e4a2e') for i in range(8)];many(40,lambda i:B((i%10-4.5)*.4,-.23,2.45+(i//10)*.28,.3,.04,.2,pick(['c9983f','e6d9bd','24463f'])))
            B(0,-1.15,.55,4.2,.6,1.1,'5a3b25',.02);B(0,-1.17,1.13,4.4,.76,.07,gloss('24463f'),.015);many(8,lambda i:B((i-3.5)*.5,-1.46,.55,.42,.03,.8,'7a5334'));bankerLamp(-1.5,-1.1,1.17);bankerLamp(1.5,-1.1,1.17);scaled(pages,.1,-1.2,1.17,0,.8,0);C(.65,-1.2,1.2,.06,.05,gold,14)
        with wall('left') as L:clock(.6,3.7,.7,gold,8,50);routeMap(1.4,-.06,2.2,2.4,1.5)
        for x in (-3.3,0,3.3):chandelier(x,-.2,4.35,8.0,.85)
        for x,a in ((-3.0,0),(3.0,0)):   # fireside lounges
            persian(x,2.35,2.6,1.9,'7a2f2a','c9983f','24463f');chair(x-.95,2.4,pi/2+.2,'7a2f2a','club','c9983f');chair(x+.95,2.4,-pi/2-.2,'24463f','club','c9983f');roundTable(x,2.35,.34,.46,'5a3b25',gold);C(x,2.35,.56,.05,.18,gloss('c2492e'),12);[ball(x+U(-.08,.08),2.35+U(-.08,.08),.7+U(0,.1),.05,pick(['e8a0a8',cream,'e8b04a']),n=1) for _ in range(8)]
        for s_ in (-1,1):   # long benches back to back
            for q in (-1,1):
                with local(s_*2.55,-2.45+q*.27,0,0 if q>0 else pi):
                    for k in range(4):B(0,-.2+k*.115,.44,2.2,.1,.045,'8a5a36')
                    for k in range(6):B(0,.25,.56+k*.11,2.2,.04,.095,'8a5a36')
                    for u in (-1.1,0,1.1):B(u,0,.3,.07,.52,.6,'5a3b25',.012);B(u,-.05,.64,.09,.46,.05,gold)
        for x,y in ((-4.45,-3.7),(-4.45,3.6),(4.45,3.6),(4.45,-3.7)):plant(x,y,0,1.7)
        suitcaseStack(1.35,-3.25,.3,['7a3b2c','2f5d56','c9983f'],3)
        for x in (-3.3,0,3.3):shine(x,-.2,4.2,'ffe0ac',30,9)
        shine(-3.0,3.0,.8,'ff9a4c',9,4);shine(3.0,3.0,.8,'ff9a4c',9,4);shine(0,0,6.6,'ffe6c0',26,8);shine(4.0,0,2.2,'ffd8a0',10,5);stand(-3.6,-1.55,78,3)
@inside('depot')
def platform1():
    # Iron canopy, steam and the green flank of the Cumberland Limited, ready to leave.
    with room(2) as (w,d,t):
        hull('5a5648',t,'5a5648',None,{'back':'10182c'});slabFloor('8f8672','6b6452',1.4,['99907b','857c69']);B(0,0,t+.1,w+.5,d+.5,.2,'10182c');B(0,1.55,.028,w,.12,.012,'e8b52e');brickwork(['8a4a35','7d4230','96543c'],0,t,('front',),.34,.115)
        for k in ('left','right'):
            with wall(k) as L:B(0,-.02,t/2,L,.03,t,glowing('16264f'));skyline(0,1.35,L-.05,2.7,'night',-.03,61+len(k),k=='right')
        with wall('back') as L:   # the carriage
            B(0,-.12,1.78,L,.24,2.96,gloss('24463f'));B(0,-.25,.5,L,.03,.34,gloss('1a302c'));[B(0,-.255,z,L,.02,.035,gold) for z in (.74,2.66)];B(0,-.26,2.86,L,.03,.3,gloss('1a302c'));text(1.2,-.285,2.86,'CUMBERLAND LIMITED',.25,gold,'georgiab')
            B(0,-.14,3.36,L,.3,.24,'8f8672',.1);B(0,-.12,.15,L,.2,.3,ink)
            for i in range(6):
                u=(-.55,.65,1.85,3.05,4.25,-4.0)[i];B(u,-.25,1.72,.98,.04,1.12,gold,.03);B(u,-.275,1.72,.86,.02,1.0,glowing('ffd28a'));B(u,-.29,2.1,.86,.012,.24,'7a2f2a');B(u+.18,-.292,1.4,.2,.01,.3,'5a2c1a');C(u+.18,-.294,1.6,.1,.01,'5a2c1a',14,front=True)
            many(60,lambda i:ball(-L/2+.1+i*L/60,-.265,2.6,.012,gold,n=1))
            for q in (-1,1):tube((-1.9+q*.68,-.36,.8),(-1.9+q*.68,-.36,2.0),.018,gold);tube((-1.9+q*.68,-.26,.8),(-1.9+q*.68,-.36,.8),.014,gold);tube((-1.9+q*.68,-.26,2.0),(-1.9+q*.68,-.36,2.0),.014,gold)
        for x in (-3.9,-1.3+.0,1.6,4.1):   # canopy ironwork
            y=-.35;C(x,y,1.8,.07,3.6,'2f5d56',14,.055);C(x,y,.18,.14,.36,'2f5d56',16,.1);C(x,y,3.0,.12,.1,gold,14)
            for q in (-1,1):line([(x,y,2.75),(x+q*.25,y,3.25),(x+q*.7,y,3.5),(x+q*1.0,y,3.55)],.028,'2f5d56');hoop(x+q*.32,y,3.38,.13,.016,'2f5d56',True,20);line([(x,y,2.75),(x,y+q*.3,3.25),(x,y+q*.8,3.5),(x,y+q*1.4,3.6)],.028,'2f5d56')
        for i in range(21):B(-w/2+i*w/20,-.35,3.72,.07,d*.92,.1,'2f5d56')
        for q in (-1,1):B(0,-.35+q*1.15,3.86,w,2.4,.05,'3f7067',0,(-q*.1,0,0));many(33,lambda i:poly([(-w/2+i*w/33,3.45),(-w/2+(i+.5)*w/33,3.28),(-w/2+(i+1)*w/33,3.45),(-w/2+(i+1)*w/33,3.7),(-w/2+i*w/33,3.7)],-.35+q*2.05 if q>0 else -.35-1.95,.02,'e4dac2'))
        with local(1.9,-.7,2.55):   # hanging clock and sign
            tube((0,0,.3),(0,0,1.0),.02,gun);[ (C(0,q*.09,0,.34,.04,gold,32,front=True),C(0,q*.115,0,.3,.02,cream,32,front=True)) for q in (-1,1)];beam((0,-.13,0),(.13,-.13,.12),.025,ink);beam((0,-.13,0),(-.05,-.13,.23),.02,ink)
        with local(-2.4,-.75,2.6):B(0,0,0,1.3,.08,.42,'24463f',.02);[text(0,-.05,.0,'PLATFORM 1',.17,cream,'georgiab')];[tube((q*.5,0,.2),(q*.5,0,1.0),.012,gun) for q in (-1,1)]
        with local(3.0,-1.2,0,.25):   # baggage wagon
            B(0,0,.55,1.9,.85,.07,'8a5a36');[ (hoop(i*.62,j*.46,.3,.29,.03,'b5472f',True,24),[beam((i*.62,j*.46,.3),(i*.62+cos(q*pi/4)*.28,j*.46,.3+sin(q*pi/4)*.28),.02,'b5472f') for q in range(8)]) for i in (-1,1) for j in (-1,1)]
            for x,y,z,ww,h,c in ((-.55,0,.59,.75,.42,'7a3b2c'),(.3,.05,.59,.8,.36,'2f5d56'),(-.4,0,1.01,.6,.3,'c9983f'),(.35,0,.95,.55,.3,'5c4a3a')):B(x,y,z+h/2,ww,.55,h,c,.03);[B(x+q*ww*.3,y,z+h/2,.045,.565,h+.01,'d9b98a') for q in (-1,1)]
            with local(.75,.0,.59):B(0,0,.5,.34,.24,.95,ink,.05)
        for x in (-3.35,):
            for k in range(4):B(x,-1.95+k*.115,.44,1.9,.1,.045,'8a5a36');B(x,-2.0+.0*k,.56+k*.11,1.9,.04,.095,'8a5a36')
            [B(x+u,-1.78,.22,.07,.5,.44,'2f5d56') for u in (-.85,.85)]
        many(16,lambda i:ball(U(3.2,4.7),U(1.35,1.9),U(.1,.55),U(.14,.3),'c4c8cc',1,.6,2))
        with wall('front') as L:poster(-3.0,1.95,1.0,1.5,'23546b',cream,'GULF','BY MORNING','sun',gold);poster(3.6,1.95,.95,1.5,'b5472f',cream,'WEST','THE LONG WAY','star',gold);sconce(1.6,2.3,warm,gold);sconce(-1.6,2.3,warm,gold)
        for x in (-3.9,-1.3,1.6,4.1):ball(x,-.95,3.05,.13,warm);tube((x,-.95,3.15),(x,-.95,3.7),.01,gun)
        for x in (-3.4,0,3.4):shine(x,-.7,2.9,'ffd8a0',17,6.5)
        shine(-1.9,1.5,2.7,'ffc27a',8,4);shine(3.2,1.4,2.4,'9fb4e8',8,5);stand(1.2,-1.3,-42,2)
@inside('depot')
def clubcar():
    # Rolling lounge: velvet chairs, brass rails, a bar, a spinet and the dark country sliding by.
    with room(3) as (w,d,t):
        hull('5a3b25',t,'5a3b25',None);barrel('efe0b0',2.2,.55,8,'c9983f',14,'x');carpet('7a2f2a','c9983f',.4,'dot');wainscot('5a3424','c9983f',.92,14);trim('5a3b25',t,.12,0)
        for k in ('back','front'):
            with wall(k) as L:
                for i in range(6):
                    u=(i-2.5)*1.32
                    if k=='front' and abs(u+(1.9))<1.05:continue
                    B(u,-.04,1.55,1.0,.08,.92,'c9983f',.03);skyline(u,1.55,.86,.78,'dusk',-.08,70+i+len(k),False);drapes(u-.56,u-.38,1.05,2.05,'24463f','2f5d56',-.14,False);drapes(u+.38,u+.56,1.05,2.05,'24463f','2f5d56',-.14,False)
                tube((-L/2,-.12,2.14),(L/2,-.12,2.14),.018,gold);[sconce((i-2)*1.32,1.75,warm,gold) for i in range(5) if not(k=='front' and abs((i-2)*1.32+1.9)<.95)]
        for i,x in enumerate((.1,1.42,2.74)):
            chair(x,.92,0,'24463f','club','c9983f');roundTable(x+.66,.98,.2,.56,'5a3424',gold);tableLamp(x+.66,.98,.58,'ffd890',gold,.8)
        chair(.55,-.95,pi,'7a2f2a','club','c9983f');chair(1.9,-.95,pi,'7a2f2a','club','c9983f')
        with local(3.75,.0,0,-pi/2):   # spinet at the far end
            scaled(keyboard,0,.05,0,0,.62)
        with wall('left') as L:   # bar
            B(0,-.03,1.6,1.9,.05,1.5,metal('c4b48f',.1));[ (B(0,-.14,z,1.9,.22,.03,gloss('5a3424')),bottles(-.8,-.14,z+.02,13,.13)) for z in (1.25,1.6,1.95)]
            B(0,-1.15,.53,1.75,.42,1.06,'5a3424',.02);B(0,-1.17,1.09,1.9,.56,.05,gloss('24463f'),.012);many(5,lambda i:B((i-2)*.34,-1.37,.53,.29,.02,.8,'7a5334'));tube((-.85,-1.48,.18),(.85,-1.48,.18),.02,gold);many(4,lambda i:C(-.5+i*.14,-1.1,1.17,.03,.1,glass,8))
        barstool(-2.75,.35,'7a2f2a',gold,.7);barstool(-2.75,.95,'7a2f2a',gold,.7)
        many(6,lambda i:C(-3.3+i*1.32,0,2.6,.16,.08,warm,18));shine(-2.4,0,2.35,'ffcf90',10,4.2);shine(.4,0,2.35,'ffd8a0',11,4.5);shine(2.9,0,2.3,'ffcf90',10,4.2);stand(-1.0,-.35,82,-5)
@inside('depot')
def stationmaster():
    # Signal levers in every colour, a telegraph key and a clock for each time zone.
    with room(4) as (w,d,t):
        hull('c9b98f',t,walnut,'d8c9a0');planksFloor(['8a5a36','7a4e2d','9a6842'],.16,'x');beadboard('2f5d56','5a3b25',1.1);trim('5a3b25',t,.0,.14);beams('5a3b25',t,4,.16)
        with wall('left') as L:   # bay window and telegraph desk
            win(0,1.95,3.2,1.45,'5a3b25','dusk',(5,2));B(0,-.4,.78,3.6,.76,.06,'8a5a36',.012);[B(u,-.4,.38,.5,.66,.76,'5a3b25',.01) for u in (-1.5,1.5)];[many(4,lambda k,u=u:(B(u,-.74,.13+k*.175,.44,.02,.155,'7a5334'),ball(u,-.76,.13+k*.175,.016,gold,n=1))) for u in (-1.5,1.5)]
            with local(-.35,-.42,.81):B(0,0,.02,.36,.2,.04,'5a3b25');B(0,0,.075,.26,.03,.02,gold);ball(-.13,0,.1,.03,ink);C(.1,0,.09,.03,.09,copper,14);C(.4,.1,.12,.08,.2,gloss('8a5a36'),4)
            bankerLamp(.75,-.32,.81);scaled(pages,.2,-.42,.81,.1,.7,0);telephones(1.35,-.4,.81,ink);typewriter(-1.2,-.4,.81,'2b3038')
        with local(.1,1.95):   # lever frame
            B(0,.15,.18,2.9,.5,.36,'3b4a45',.02);B(0,.15,.38,2.95,.55,.05,gun)
            for i,c in enumerate(('c8372d','c8372d','e8b52e','23546b','23546b',bone,'2b3038','c8372d','e8b52e','23546b','2b3038',bone)):
                u=(i-5.5)*.23;k=.18 if i in (2,5,9) else -.04;beam((u,.15,.38),(u,.15-k,1.25),.05,gloss(c),.03);tube((u,.15-k,1.25),(u,.15-k*1.3,1.48),.02,chrome);B(u,-.13,.25,.13,.02,.1,gold)
        with wall('back') as L:
            B(0,-.05,2.15,3.0,.06,.95,'24382f');line([(-1.35,-.09,2.3),(1.35,-.09,2.3)],.012,cream);line([(-1.35,-.09,2.02),(-.4,-.09,2.02),(0,-.09,2.3)],.012,cream);line([(.3,-.09,2.3),(.7,-.09,1.95),(1.35,-.09,1.95)],.012,cream);many(12,lambda i:C(-1.3+i*.235,-.1,[2.3,2.02,1.95][i%3 if i>7 or i%3!=2 else 0],.03,.02,[red,glowing('5fe08a'),lemon][i%3],12,front=True))
        with wall('front') as L:
            for i,(n_,h_) in enumerate((('EASTERN',10),('CENTRAL',9),('MOUNTAIN',8),('PACIFIC',7))):
                u=-1.75+i*.78;B(u,-.09,2.15,.42,.18,1.1,'5a3b25',.03);clock(u,2.4,.17,gold,h_,15,y=-.17);tube((u,-.2,2.1),(u,-.2,1.8),.008,gold);C(u,-.2,1.78,.06,.02,gold,18,front=True)
            B(1.75,-.12,1.75,1.05,.24,1.5,'5a3b25',.01);many(35,lambda i:(B(1.75+(i%5-2)*.2,-.24,1.18+(i//5)*.2,.18,.02,.18,'3c2417'),B(1.75+(i%5-2)*.2,-.255,1.15+(i//5)*.2,.12,.03,.09,pick(['e6d9bd','e8c060','cfe0d8','eab7a0']))))
        with wall('right') as L:   # lanterns and keys. Door sits near the back
            for i,c in enumerate(('ff5a44','5fe08a','ffd890','6fb7ff')):u=1.9-i*.42;B(u,-.1,1.9,.02,.2,.02,gun);C(u,-.2,1.6,.09,.2,glowing(c),16);C(u,-.2,1.48,.1,.05,ink,16);C(u,-.2,1.74,.1,.08,ink,16,.04);hoop(u,-.2,1.84,.06,.008,gun,True,16)
            B(.15,-.03,1.75,.6,.05,.6,'8a5a36');many(12,lambda i:(C(-.05+(i%4)*.13,-.07,1.95-(i//4)*.18,.02,.03,gold,8,front=True),tube((-.05+(i%4)*.13,-.09,1.93-(i//4)*.18),(-.05+(i%4)*.13,-.09,1.84-(i//4)*.18),.008,[gold,chrome][i%2],6)))
        with local(1.85,-1.9):C(0,0,.48,.26,.72,ink,22,.22);C(0,0,.87,.28,.06,gun,22);B(0,-.25,.45,.2,.03,.16,glowing('ff8a3c'));tube((0,.0,.9),(0,.0,t),.07,ink);[tube((dx*.16,dy*.16,.0),(dx*.16,dy*.16,.14),.025,ink) for dx,dy in ringverts(4)];C(.08,.02,.98,.09,.16,gloss('2f5d56'),16,.06)
        chair(-1.2,.1,-pi/2,'5a3b25','windsor','2f5d56');roundRug(.3,-.1,1.05,['2f5d56','c9983f','7a2f2a'])
        pendant(.2,0,2.3,t,'2f5d56','dome',.28);shine(.2,0,2.1,'ffdca8',14,5.5);shine(-1.6,-.2,1.6,'ffd890',6,3.5);shine(.2,1.5,2.7,'ffd0a0',7,4);stand(1.35,.55,-105,-6)
# ---------------------------------------------------------------- Freight house, 1990
suite('freight',[('Loading floor',-3.3,-4.3,3.4,2.6,4.3),('Warehouse',3.9,-4.3,14.1,4.1,6.2),('Dispatch office',-8.8,-4.3,-3.8,.2,3.0),('Boxcar studio',4.6,4.6,13.2,7.4,2.8)],
 [way(3.65,-3.55,'y',1.2,2.4,'steel','b5472f',gun,-1,-1),way(-3.55,-3.55,'y',1.1,2.25,'steel','d9742e',gun,1,-1),way(8.2,4.35,'x',1.4,2.3,'barn','8a4a35','5a3b25',-1,1)])
@inside('freight')
def warehouse_():
    # High bays of road cases, a forklift mid-shift and a boxcar parked against the back dock.
    with room(1) as (w,d,t):
        hull('6b7678',t,'5c5a55',None,{'back':'39403f'});slabFloor('8a867c','5f5d57',2.4,['7f7b72','94908a']);ribs(['7d8a8c','748183','87959a'],0,t,('left','right','front'),.24);gable('4a5053',5.0,t+.1,'x',6,'b5472f')
        for q in (-1,1):   # skylights
            for i in range(4):B(-3.75+i*2.5,q*2.0,5.5,1.3,1.2,.05,glowing('a9c4cc'),0,(-q*atan2(t+.1-5.0,d/2),0,0))
        with wall('back') as L:   # the boxcar's side
            B(.0,-.14,1.95,9.4,.26,3.1,'8a4a35');many(38,lambda i:B(-4.58+i*.2476,-.28,1.95,.235,.03,3.0,pick(['8a4a35','7d4230','96543c'])));[B(0,-.3,z,9.5,.05,.12,'5a3126') for z in (.42,3.48)];[B(u,-.3,1.95,.12,.05,3.1,'5a3126') for u in (-4.68,-2.35,.75,2.7,4.68)]
            text(3.0,-.3,2.55,'MUSIC CITY',.42,bone);text(3.0,-.3,2.1,'LINE',.42,bone);text(3.0,-.3,1.65,'MCL 1927',.18,bone,'georgiab');B(0,-.1,3.62,9.6,.4,.14,'5a3126',.04)
            for u in (-3.7,-3.0,3.0,3.7):C(u,-.28,.2,.3,.12,gun,26,front=True);C(u,-.35,.2,.09,.05,'b5472f',14,front=True)
            many(7,lambda i:tube((-4.3,-.36,.6+i*.38),(-3.95,-.36,.6+i*.38),.014,gun))
        def rackHigh(x,y,a,L=3.6):
            with local(x,y,0,a):
                for u in (-L/2,0,L/2):
                    for v in (-.42,.42):B(u,v,2.0,.09,.08,4.0,'23546b')
                    many(7,lambda k:beam((u,-.42,.2+k*.52),(u,.42,.6+k*.52),.025,'23546b'))
                for z in (.14,1.35,2.55,3.6):
                    for v in (-.42,.42):B(0,v,z,L,.06,.12,'d9742e')
                    B(0,0,z+.07,L,.86,.03,'9a6a42');u=-L/2+.12
                    while u<L/2-.5:
                        ww=U(.5,.85);h=U(.45,.95) if z<3.5 else U(.4,.6)
                        if u+ww>L/2:break
                        c=pick(['c89a63','b98a55','d6ac74','2b3038','23546b','5a1f1c','2b3038']);B(u+ww/2,0,z+.09+h/2,ww,U(.6,.8),h,c,.012)
                        if c in ('2b3038','23546b','5a1f1c'):[B(u+ww/2+q*(ww/2-.03),-.38,z+.09+h/2,.05,.05,h,chrome) for q in (-1,1)];B(u+ww/2,-.4,z+.09+h*.5,.2,.02,.1,chrome)
                        else:B(u+ww/2,-.39,z+.09+h*.6,ww*.4,.012,h*.25,bone)
                        u+=ww+.05
        rackHigh(4.55,-1.95,-pi/2,3.8);rackHigh(4.55,2.0,-pi/2,3.2);rackHigh(.6,-3.65,pi,3.6)
        with local(2.1,.15,0,-.6):   # forklift
            B(0,.15,.52,.95,1.35,.55,gloss('e8b52e'),.08);B(0,.85,.62,.95,.4,.8,ink,.08);B(0,.35,.88,.5,.5,.12,ink,.05);B(0,.6,1.12,.5,.12,.45,ink,.05)
            for q in (-1,1):
                tube((q*.42,.75,.9),(q*.42,.6,2.05),.03,ink);tube((q*.42,-.35,.8),(q*.42,-.1,2.05),.03,ink);B(q*.24,-.62,1.2,.09,.1,2.3,gun);B(q*.22,-1.1,.32,.12,1.0,.05,gun)
                for y_,r in ((-.35,.27),(.75,.22)):
                    with local(q*.47,y_,r,pi/2):C(0,0,0,r,.2,ink,22,front=True);C(0,0,0,r*.5,.22,'e8b52e',14,front=True)
            B(0,.25,2.08,.95,.95,.05,ink);tube((0,-.1,.9),(0,-.28,1.15),.018,ink);hoop(0,-.24,1.18,.14,.014,ink,n=18);C(0,.3,2.16,.07,.1,glowing('ffa030'),12);B(0,-1.1,.4,1.0,.9,.1,'9a6a42');B(0,-1.1,.8,.85,.75,.7,ink,.02);[B(i*.4,-1.48,.8,.05,.03,.7,chrome) for i in (-1,1)];text(0,-1.49,.85,'AMPS',.2,bone)
        for x,y,z,ww,h,c in ((-3.9,.9,0,1.1,.85,ink),(-3.9,.9,.86,.95,.6,'5a1f1c'),(-3.85,2.2,0,1.0,1.1,'23546b'),(-2.7,1.6,0,.9,.75,ink)):   # road cases
            with local(x,y,z,.08):B(0,0,.08+h/2,ww,.75,h-.06,c,.015);[B(i*ww/2,j*.37,.08+h/2,.06,.06,h-.02,chrome) for i in (-1,1) for j in (-1,1)];[B(0,j*.37,zz,ww,.05,.05,chrome) for j in (-1,1) for zz in (.1,h+.02)];B(0,-.39,.08+h/2,.24,.03,.12,chrome);[C(i*(ww/2-.12),j*.26,.04,.04,.05,gun,10,front=True) for i in (-1,1) for j in (-1,1)]
        with local(-1.2,-1.35):   # packed drum kit on a pallet
            [B(0,(i-2)*.24,.12,1.2,.14,.03,'b98352') for i in range(5)];[B(i*.5,0,.05,.1,1.15,.1,'9a6a42') for i in (-1,0,1)];C(-.2,.1,.42,.28,.5,gloss('c8372d'),28);C(.32,.2,.33,.2,.36,gloss('c8372d'),24);C(.3,-.25,.24,.18,.18,chrome,24);C(-.2,.1,.8,.2,.24,gloss('c8372d'),24)
        for y in (-2.45,2.75):B(-.4,y,.028,8.0,.1,.012,'e8b52e')
        for x in (-3.2,-.4,2.4):pendant(x,-.2,4.1,5.7,'2f5d56','dome',.42)
        with wall('left') as L:B(.7,-.05,3.7,2.6,.06,.8,'e8b52e');text(.7,-.09,3.7,'BAY 3',.5,ink);poster(1.9,1.9,.9,1.1,'b5472f',cream,'LIFT','WITH YOUR LEGS','bars',gun);C(.4,-.14,1.1,.12,.42,gloss('c8372d'),16)
        for x in (-3.2,-.4,2.4):shine(x,-.2,3.8,'ffe6c0',28,8.5)
        shine(-.8,2.9,2.6,'ffd29a',12,5);shine(3.6,-2.2,3.2,'cfe0ec',10,6);stand(-3.6,-2.0,58,1)
@inside('freight')
def dispatch():
    # Green screens, CB chatter, a pin map and coffee that has been on since Tuesday.
    with room(2) as (w,d,t):
        hull('c4b48a',t,'5c5a55','d8d2c0');checkFloor('b9ab86','7d745c',.45);boards(['8a6a48','7d5f40','957452'],0,1.15,.18,ALL,True);trim('5f4a34',t,.1,.08);gridCeiling('d8d2c0','b0a890',t,((-1.1,-.8),(1.1,-.8),(0,1.1)))
        with wall('back') as L:   # trucking map
            B(-.2,-.04,1.95,3.3,.06,1.6,'5f4a34');B(-.2,-.075,1.95,3.15,.02,1.45,'cfd8a8');many(8,lambda i:B(-1.55+i*.4,-.09,1.95,.012,.006,1.4,'a8b48a'));many(4,lambda i:B(-.2,-.09,1.5+i*.3,3.1,.006,.012,'a8b48a'))
            pts=[(-1.4,2.3),(-.8,2.0),(-.2,2.1),(.3,1.75),(.9,1.95),(1.2,1.5)];line([(x,-.1,z) for x,z in pts],.012,red);line([(-.9,-.1,1.4),(-.2,-.1,2.1),(.5,-.1,2.45)],.012,'23546b');line([(-.2,-.1,2.1),(.1,-.1,1.4)],.012,'d9742e');many(16,lambda i:(ball(U(-1.5,1.2),-.115,U(1.35,2.5),.022,pick([red,lemon,teal,cream]),n=1)));text(-.2,-.1,2.58,'TOUR FREIGHT, SPRING 1990',.13,ink)
        with wall('left') as L:   # dispatch desk
            win(.2,1.95,2.1,1.0,'5f4a34','rain',(1,0));many(13,lambda i:B(.2,-.13,2.42-i*.078,2.1,.05,.012,'d8d2c0'))
            B(0,-.45,.76,3.9,.85,.06,'9a8a6a',.012);[B(u,-.45,.37,.06,.75,.74,'6b6452') for u in (-1.85,0,1.85)]
            for u,c in ((-1.1,'5fe08a'),(.35,'ffb050')):
                B(u,-.3,.84,.5,.44,.1,'c9c0a4',.02);B(u,-.32,1.08,.46,.4,.38,'d2c9ae',.03);B(u,-.53,1.09,.36,.02,.28,'18241c');many(6,lambda i:B(u-.02*(i%3),-.545,1.19-i*.04,.26-.05*(i%3),.006,.012,glowing(c)));B(u,-.72,.8,.46,.17,.035,'c9c0a4',.008)
            with local(1.35,-.4,.79):B(0,0,.08,.36,.28,.15,ink,.02);B(-.05,-.145,.1,.14,.01,.05,coral);[C(.08+i*.05,-.15,.08,.015,.03,chrome,8,front=True) for i in range(2)];line([(.18,-.1,.06),(.28,-.2,.04),(.3,-.28,.05),(.22,-.32,.05)],.012,ink);B(.18,-.33,.05,.08,.06,.1,ink,.02)
            telephones(-.4,-.4,.79,'c9c0a4');many(3,lambda i:C(-1.75+i*.1,-.5,.84,.035,.1,cream,10))
        for x,y in ((-1.2,-1.05),(-1.2,.4)):chair(x,y,-pi/2,'5a4a3a','office','b5472f')
        with wall('right') as L:   # clipboards and time clock
            many(10,lambda i:(B(-1.5+(i%5)*.4,-.04,2.1-(i//5)*.55,.27,.02,.4,'8a5a36'),B(-1.5+(i%5)*.4,-.055,2.08-(i//5)*.55,.23,.008,.33,cream),B(-1.5+(i%5)*.4,-.065,2.28-(i//5)*.55,.1,.02,.04,chrome),many(5,lambda k:B(-1.5+(i%5)*.4,-.062,2.2-(i//5)*.55-k*.05,.16,.004,.008,ink))))
        with wall('front') as L:
            with local(.7,0):counterRun(1.8,'6b6452','9a8a6a',.9,.55,3);B(-.4,-.28,1.1,.26,.3,.36,ink,.02);C(-.4,-.3,1.0,.08,.14,glass,14);C(-.4,-.3,.97,.075,.08,'3a1c12',14);many(5,lambda i:C(.0+i*.11,-.25,.97,.04,.1,pick([cream,'b5472f','23546b']),10));B(.65,-.28,1.05,.4,.32,.26,'d2c9ae',.02)
            poster(.7,1.95,.8,1.05,'d9742e',cream,'MAY','1990','sun',gun);clock(1.65,2.3,.2,gun,6,5);B(-1.55,-.05,2.0,1.1,.06,.8,'c49a62');many(9,lambda i:B(-1.92+(i%3)*.36,-.085,2.25-(i//3)*.24,.24,.008,.18,pick([bone,'f3d98a','cfe0d8','eab7a0']),0,(0,U(-.12,.12),0)))
        for i in range(3):filing(2.12,1.85-i*.5,'6b7d72',-pi/2,4)
        shine(-1.1,-.6,2.6,'f6f2dc',13,5.5);shine(1.0,.2,2.6,'fff0d0',12,5.5);shine(-1.6,-.3,1.3,'9fe8b0',4,2.6);stand(1.35,-1.05,-48,-7)
@inside('freight')
def boxcar():
    # A retired boxcar with quilts, Christmas lights and a cassette four-track rolling.
    with room(3) as (w,d,t):
        hull('9a6a42',t,'6b4a2f',None);barrel('7d4230',2.35,.4,9,'5a3b25',10,'x');planksFloor(['7a5636','8a6240','6b4a2f'],.2,'x');boards(['9a6a42','8a5d39','a87a4e'],0,2.45,.19);
        for x in (-3.4,-1.75,1.0,2.6):
            for q in (-1,1):B(x,q*(d/2-.06),1.2,.12,.1,2.4,'5a3126')
        with wall('back') as L:quilt(-2.55,1.45,1.3,1.35,['7a2f2a','e6d9bd','23546b','c9983f'],6,-.04);quilt(1.8,1.45,1.3,1.35,['2f5d56','e6d9bd','b5472f','e8b04a'],6,-.04);neonSign(-.35,1.95,'on the rails',.34,coral)
        with wall('front') as L:poster(-1.8,1.6,.75,1.05,'e8b52e',ink,'DEMO','TAPES $5','bars',None);poster(-3.0,1.6,.75,1.05,'23546b',cream,'LOAD IN','AFTER DARK','star',None);hungGuitar(2.35,1.1,'c8372d',True,.55);hungGuitar(3.1,1.1,'e6d2a0',False,.55)
        scaled(drum,3.15,.25,0,-pi/2,.85,c='c8372d');persian(2.6,.15,2.0,2.1,'7a2f2a','c9983f','23546b');persian(-1.0,.1,3.0,1.6,'2f5d56','e6d9bd','7a2f2a')
        amp(1.55,1.0,0,0,'2b3038','9aa3a0',.66,.56);amp(.8,1.02,0,0,'c9a66b','7a5a3a',.6,.5);acoustic(.25,1.0,0,.1,'c98236')
        with local(-2.55,.95):   # four-track desk
            desk(0,0,1.7,.62,'5a3b25','8a5a36',0,.74);B(0,-.02,.81,.52,.36,.09,ink,.015);many(4,lambda i:(B(-.16+i*.1,-.08,.86,.012,.16,.01,'9aa3a0'),B(-.16+i*.1,-.1+.04*(i%3),.87,.035,.025,.02,[red,cream,lemon,ice][i])));B(.0,.1,.865,.2,.08,.012,'c9c0a4');nearfields(0,.12,0,.6);many(6,lambda i:B(.55+U(-.08,.08),.0+U(-.1,.1),.77+i*.018,.11,.07,.016,pick([ink,cream,'b5472f','23546b'])));C(-.62,.1,.8,.04,.1,cream,10);tableLamp(-.72,.12,.77,'ffb45a',gloss('b5472f'),.8)
        chair(-2.55,.25,pi,'5a4a3a','office','b5472f');mic(-.9,.35,0,1.5);barstool(-1.0,.85,'b5472f',gun,.6)
        with local(-3.85,-.55,0,pi/2):sofa(0,0,'6b7d72',0,.62)
        cc=(coral,lemon,glowing('5fe08a'),ice,pink)
        for q in (-1,1):stringLights((-4.2,q*1.3,2.3),(0,q*1.3,2.3),12,.12,cc);stringLights((0,q*1.3,2.3),(4.2,q*1.3,2.3),12,.12,cc)
        shine(-2.5,.2,2.2,'ffcf90',11,4.5);shine(.3,-.2,2.3,'ffb0a0',9,4.5);shine(3.0,0,2.2,'ffb870',10,4.5);stand(.3,-.55,-68,-5)
