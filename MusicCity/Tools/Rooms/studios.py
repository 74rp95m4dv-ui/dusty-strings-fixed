"""Recording rooms: Dottie Mae, WDST, the Smokehouse and Ridgeline."""
suite('dottie',[('Studio floor',-3.3,-4.3,3.4,2.6,3.35),('Control room',-3.3,3.1,3.4,7.2,2.9),('Piano room',3.9,-4.3,9.3,1.2,3.6),('Echo chamber',3.9,1.7,9.3,4.6,3.1),('Lounge',-8.6,-4.3,-3.8,.6,2.8)],
 [way(2.55,2.85,'x',1.0,2.2,'leaf','e8806a','f3ead2',1,1),way(3.65,-3.2,'y',1.3,2.4,'case','8a5534','f3ead2'),way(6.9,1.45,'x',1.0,2.1,'steel','3f7f78','5b3b2a',1,1),way(-3.55,-3.3,'y',1.05,2.2,'beads','8a5534','f3ead2')])
@inside('dottie')
def dottie_control():
    # Where the Nashville Sound was balanced: rounded desk, three-track machines and a wide window.
    with room(1) as (w,d,t):
        hull('d9a45c',t,'5b3b2a','f0e6cf',{'front':'2f7f78'});carpet('7a3b2c','8c4a35',.4,'dot');trim('f3ead2',t,.14,.1);tiled(['e6ddc6','dcd2b8'],1.0,t,.46,.46,('left','right'));wainscot('8a5534','5b3b2a',1,7,('left','right','back'))
        with wall('front'):   # window over the studio floor
            B(.35,-.06,1.7,3.5,.14,1.35,'5b3b2a',.015);B(.35,-.14,1.7,3.25,.02,1.12,'8cc6b1')
            for i in range(5):B(.35-1.3+i*.65,-.152,1.55,.52,.008,.8,['f3ead2','e8806a','d9a45c','2f7f78','f3ead2'][i])
            with local(.35,-.2,1.15,0,.42):mic(.3,0,0,1.5);mic(-1.6,0,0,1.6);acoustic(1.8,0,0,.2,'c98236')
            for q in (-1,1):B(.35+q*2.05,-.3,2.15,.5,.42,.72,'8a5534',.03);C(.35+q*2.05,-.525,2.05,.19,.03,ink,24,front=True);C(.35+q*2.05,-.54,2.05,.07,.02,gold,14,front=True);B(.35+q*2.05,-.52,2.4,.36,.02,.1,gold)
        desk_console(-.35,-.85,pi,2.5,'2f7f78','3a918a','8a5534',['e8806a',cream,'d9a45c',ink],14)
        chair(-.35,.25,0,'c9685a','office')
        for i in range(3):tapeMachine(-2.75,-.75+i*.95-.1,pi/2,['b9bdb8','e6ddc6','b9bdb8'][i],['2f7f78','3b3f44','8a5534'][i])
        with wall('back'):
            shelving(3.4,2.35,6,'8a5534',lambda j,z,w_,h:tapes(j,z,w_,h),.34,'5b3b2a')
            clock(2.35,2.2,.26,'e8806a',2,15);disc(-2.4,2.1,.3,gold,'c9685a',-.02,'5b3b2a')
        with wall('right'):
            for i in range(2):rackUnit(-.9+i*.75,-.25,0,11,0,.55)
            poster(1.05,1.85,.7,1.0,'2f7f78',cream,'TAKE 9','KEEP IT','rings','5b3b2a');studioClock(-.55,1.75)
        roundTable(2.1,1.0,.3,.5,'8a5534');mug(2.05,1.0,.52,'e8806a');pages(2.2,1.0,.52,.4,3)
        pendant(-.35,-.4,2.3,t,'e8806a','drum',.3);shine(-.35,-.3,2.1,'ffd49a',15,6);shine(-2.2,1.2,2.2,'ffb890',6,3.5);shine(2.0,.8,2.2,'9fe0d0',6,3.5);stand(1.2,1.25,-145,-10)
@inside('dottie')
def dottie_piano():
    # The grand sits on taped marks under blue and red work lights, as it did on hit sessions.
    with room(2) as (w,d,t):
        hull('8cc6b1',t,'5b3b2a','f0e6cf',{'back':'2f7f78'});checkFloor('e9dfc6','8cb8a6',.45);trim('f3ead2',t,.16,.12)
        for k in ('left','right'):   # curved plywood sound traps
            with wall(k) as L:
                for i in range(2 if k=='left' else 0,6):
                    u=(i-2.5)*.86
                    for q in range(7):a=(q-3)*.36;B(u+sin(a)*.36,-.05-.17*cos(a),2.0,.15,.03,1.9,['c98a4e','d9a45c'][i%2],0,(0,0,a))
                    B(u,-.05,1.0,.86,.1,.06,'8a5534');B(u,-.05,3.0,.86,.1,.06,'8a5534')
        with wall('back'):
            for i in range(4):
                if i!=2:B(-1.95+i*1.3,-.04,1.9,1.1,.08,1.7,['e8806a','d9a45c','f3ead2','e8806a'][i],.02);many(12,lambda k:ball(-1.95+i*1.3-.4+(k%4)*.27,-.09,1.35+(k//4)*.5,.02,gold,n=1))
            neonSign(1.95,3.05,'quiet, please',.22,ice)
        with wall('front'):headshots(-2.4,.9,1.35,2.75,7,3,'8a5534')
        grand(-.6,.35,-.5,'14161c');boom(-1.7,.85,-1.0,1.05,1.32,gold)
        for x,y in ((.2,-.95),(-1.6,-.3),(1.3,.9)):beam((x-.12,y,.006),(x+.12,y,.006),.045,'2f6fa8',.006);beam((x,y-.12,.006),(x,y+.12,.006),.045,'2f6fa8',.006)
        with local(1.65,1.3,0,-pi/2-.4):   # vibraphone
            B(0,0,.82,1.35,.06,.05,gold);B(0,.4,.82,1.0,.05,.05,gold);many(15,lambda i:B((i-7)*.088,.16,.86,.07,.5-.012*i,.016,chrome));many(15,lambda i:C((i-7)*.088,.16,.6-.0*i,.032,.42-.016*i,gold,10));[tube((q*.66,.2,0),(q*.66,.2,.82),.022,gun) for q in (-1,1)];tube((-.66,.2,.15),(.66,.2,.15),.016,gun)
        uprightBass(2.0,-1.9,-.9);barstool(1.35,-1.5,'e8806a',gun,.62);musicStand(.75,-1.35,.5);chair(1.25,-.55,-1.2,'2f7f78','folding')
        for i in range(3):pendant(-1.6+i*1.6,-.2+.3*(i%2),2.75,t,['b5472f','2f5fa8','b5472f'][i],'dome',.26)
        shine(-.4,-.2,2.55,'ffe0b8',18,6.5);shine(1.7,.2,2.4,'7fb4ff',10,4.5);shine(-1.9,1.6,2.5,'ff7a62',9,4.2);stand(.2,-2.1,-8,-8)
@inside('dottie')
def dottie_echo():
    # A bare plaster chamber with one speaker, one microphone, plate reverbs and springs.
    with room(3) as (w,d,t):
        hull('e6dfd0',t,'8a867c',None);slabFloor(gloss('9a968a'),'6e6a60',1.4,None);B(0,0,t+.1,w+.5,d+.5,.2,'cfc8b8')
        for k in ALL:
            with wall(k) as L:
                n=int(L/.9)
                for i in range(n):B((i+.5)*L/n-L/2,-.04-.05*(i%2),t/2,L/n+.02,.08+.1*(i%2),t,pick(['ece5d6','e2dac8']),.03)
        for i in range(2):   # plate reverbs in long wooden cases
            with local(.35,1.12) if i==0 else local(2.4,-.05,0,-pi/2):
                B(0,0,.72,2.1,.3,1.25,'7a5634',.02);B(0,-.16,.72,1.95,.02,1.1,'3f7f78');[B(q*.9,-.0,.06,.14,.4,.12,ink) for q in (-1,1)];B(.6,-.18,1.05,.42,.03,.26,chrome);many(3,lambda q:C(.47+q*.13,-.2,1.05,.035,.03,ink,12,front=True));text(-.3,-.175,.85,['PLATE A','PLATE B'][i],.17,cream,'georgiab')
        speaker(-2.2,.85,0,1);mic(-1.55,-.55,0,1.5);boom(.0,-.35,-.45,.0,1.25,chrome);cable([(-1.55,-.55,.02),(-.8,-.8,.02),(.2,-.6,.02),(1.0,-.2,.02),(2.3,-.2,.02)])
        C(-.0,0,t-.08,.09,.06,gun,12);pendant(0,0,2.35,t,gun,'bulb');shine(0,0,2.2,'ffd9a0',10,5);shine(-1.9,.2,.5,'ff9a5a',6,4);shine(2.0,.3,2.2,'9fc8e0',4,3);stand(-.0,-.9,-62,-8)
@inside('dottie')
def dottie_lounge():
    # Coffee, a jukebox and the wall of every singer who cut a side here.
    with room(4) as (w,d,t):
        hull('c9685a',t,'5b3b2a','f0e6cf',{'back':'f0e6cf'});planksFloor(['9a6238','8a5534','a87044'],.18);boards(['8a5534','96603c','7d4c2e'],0,1.1,.16,ALL,True);trim('5b3b2a',t,.12,.1);B(0,-.0,1.12,.01,.01,.01,ink)
        with wall('back'):headshots(-2.2,2.2,1.25,2.6,9,3,gold)
        with wall('left'):
            for i in range(3):disc(-1.4+i*.75,2.0,.27,[gold,shiny,gold][i],['2f7f78','c9685a','d9a45c'][i],-.02,'5b3b2a')
            win(1.55,1.75,1.15,1.15,'f3ead2','dusk',(2,1),True,'d9a45c')
        with wall('front'):
            with local(1.35,0):counterRun(1.7,'2f7f78','f3ead2',.9,.55,3);upperRun(1.6,'2f7f78',1.6,.6,.3,3);C(-.4,-.25,1.06,.11,.26,chrome,16);C(-.4,-.25,1.2,.08,.05,ink,14);dishes(.9,.93,.2)
            poster(-.35,1.85,.7,.95,'e8c060',ink,'MOON PIE','5 CENTS','sun','5b3b2a')
        jukebox(-1.85,-.15-.0,pi/2);sofa(.35,1.75,'2f7f78',0,.82);chair(1.75,.45,-pi/2-.2,'d9a45c','club','f3ead2');roundTable(.35,.55,.42,.4,gloss('8a5534'),gold);C(.35,.55,.45,.13,.05,gloss('c9685a'),20);pages(.5,.65,.43,.3,2);roundRug(.35,.45,1.2,['8a3b52','e8c060','f3ead2','c9685a'])
        ringLamp(.2,.2,2.25,t,.36,gold,8);shine(.2,.2,2.05,'ffd2a0',13,5.5);shine(-1.5,-.1,1.2,'ff8a5a',6,3);shine(1.3,-1.7,2.0,'ffe0b8',4,2.6);stand(.9,-1.35,-18,-9)
suite('radio',[('On-air studio',-3.3,-4.3,3.4,2.6,3.5),('Barn dance studio',3.9,-5.6,12.4,1.8,4.6),('Record library',-8.2,-4.3,-3.8,.4,3.1),('Transmitter room',-8.2,.9,-3.8,4.6,3.2)],
 [way(3.65,-3.55,'y',1.2,2.35,'steel','b83a2c','7a4a2c',-1,-1),way(-3.55,-3.6,'y',1.05,2.25,'case','7a4a2c','d9a45c'),way(-6.4,.65,'x',1.05,2.2,'steel','4a5a5c','7a4a2c',1,1)])
@inside('radio')
def barn_dance():
    # Live broadcast hall: red curtain, painted barn, church pews and applause lights, in the manner of the old WSM studios.
    with room(1) as (w,d,t):
        hull('ead9b5',t,walnut,'d9c49c',{'back':'7a2a22'});planksFloor(['a8743f','b57f49','9a6836'],.2,'x');wainscot('7a4a2c','d9a45c',1.1,12,('left','right','front'));trim('7a4a2c',t,0,.16)
        for k in ('left','right'):
            with wall(k) as L:
                for i in range(7):B((i-3)*L/7,-.06,2.6,L/7-.14,.1,2.3,['b83a2c','d9b98a','8f2a22'][i%3],.03);[B((i-3)*L/7,-.12,1.75+q*.42,L/7-.3,.03,.05,'d9a45c') for q in range(5)]
        for i in range(4):   # stepped acoustic coves
            B(0,-2.9+i*1.55,t-.12-.06*i,w,.9,.12,['ead9b5','d9b98a'][i%2],.03);B(0,-3.36+i*1.55,t-.2-.06*i,w-.3,.03,.03,warm)
        B(0,2.25,.18,7.4,2.6,.36,'7a4a2c',.01);B(0,.93,.32,7.4,.05,.07,gold);many(24,lambda i:ball(-3.5+i*.305,.9,.2,.035,warm,n=1));many(30,lambda i:B(-3.65+i*.252,2.25,.368,.24,2.55,.014,pick(['a8622e','9a5628','b56f38'])))
        with wall('back'):
            drapes(-4.1,-2.5,.36,4.2,'b5322a','8f241f',-.25);drapes(2.5,4.1,.36,4.2,'b5322a','8f241f',-.25)
            many(20,lambda i:C(-2.4+i*.253,-.14-.03*(i%2),3.95,.13,.6,['b5322a','8f241f'][i%2],10))
            B(0,-.05,2.1,5,.03,3.4,'8fc4d0');poly([(-2.5,.4),(2.5,.4),(2.5,1.25),(1.2,1.6),(0,1.3),(-1.4,1.7),(-2.5,1.35)],-.075,.02,'6f9a52')
            B(0,-.12,1.35,2.2,.06,1.7,'b5322a');poly([(-1.25,2.15),(1.25,2.15),(.75,2.85),(0,3.1),(-.75,2.85)],-.12,.06,'8a5a36');B(0,-.16,1.0,.95,.03,1.0,'8f241f');beam((-.45,-.18,.52),(.45,-.18,1.48),.07,cream,.02);beam((.45,-.18,.52),(-.45,-.18,1.48),.07,cream,.02);B(0,-.165,2.4,.5,.03,.4,cream);B(0,-.18,2.4,.4,.02,.3,ink)
            text(0,-.16,3.42,'DAWN BARN DANCE',.36,cream,'georgiab')
        with local(.0,1.5,.375):mic(0,0,0,1.55);mic(-1.5,.3,0,1.4);mic(1.4,.3,0,1.4);B(.0,-.02,1.78,.36,.04,.16,'b83a2c');text(0,-.045,1.78,'WDST',.11,cream)
        with local(0,0,.375):uprightBass(-2.6,2.5,.3);scaled(drum,2.5,2.55,0,-.25,.8,c='e8dcc0');acoustic(-1.0,2.75,0,.1,'c98236');acoustic(1.0,2.8,0,-.15,'a8291f');pedalSteel(1.95,1.55,-.1)
        for r in range(4):   # pews with a centre aisle
            for q in (-1,1):
                with local(q*1.95,-.55-r*.88):
                    B(0,0,.43,2.5,.42,.05,'8a5a36',.01);B(0,-.22,.72,2.5,.05,.58,'7a4a2c',.01,(.1,0,0));[B(e*1.25,-.04,.5,.06,.5,.98,'5a3425',.02) for e in (-1,1)];many(5,lambda i:C((i-2)*.56,.02,.47,.17,.03,'b83a2c',16)) if r<2 else None
        for q in (-1,1):   # lit audience signs
            B(q*3.3,2.9,3.35,1.3,.14,.42,ink,.03);text(q*3.3,2.82,3.35,'APPLAUSE',.24,coral if q<0 else lemon);tube((q*3.3,2.9,3.5),(q*3.3,2.9,4.3),.015,gun)
        with wall('right') as L:   # producer's window
            B(-1.2,-.08,1.95,2.1,.16,1.2,'7a4a2c',.02);B(-1.2,-.165,1.95,1.85,.01,.96,warm);[B(-1.2+q*.62,-.18,1.75,.4,.02,.5,['23546b','b83a2c','5a3425'][q+1]) for q in (-1,0,1)];text(-1.2,-.18,2.72,'BOOTH B',.18,'7a4a2c','georgiab')
        with wall('front') as L:
            for i in range(3):poster(1.0+i*1.0,2.6,.78,1.1,['23546b','d9a45c','b83a2c'][i],[cream,ink,cream][i],['HOEDOWN','JUBILEE','SUNRISE'][i],'98.3 FM',['star','sun','bars'][i],'7a4a2c')
            many(3,lambda i:B(-2.4+i*.8,-.05,2.6,.68,.06,.95,'7a4a2c'));many(3,lambda i:text(-2.4+i*.8,-.09,2.6,['5','KW','AM'][i],.34,cream))
        for x in (-2.6,0,2.6):
            for y in (-2.6,-.4):pendant(x,y,3.35,4.2,'b83a2c','globe',.24)
        shine(0,1.2,3.6,'fff0d0',36,8);shine(-2.8,2.0,3.1,'ff8a5a',18,5.5);shine(2.8,2.0,3.1,'ffc07a',18,5.5);shine(-2.4,-1.7,3.0,'ffd6a0',16,6);shine(2.4,-1.7,3.0,'ffd6a0',16,6);stand(0,-3.2,0,-3)
@inside('radio')
def record_library():
    # Floor-to-ceiling discs on rolling ladders, card drawers and a green-lamp listening desk.
    with room(2) as (w,d,t):
        hull('7a4a2c',t,'5a1f1c','e8dcc2');carpet('23404a','2f5561',.5,'diamond');trim('5a3425',t,0,.12)
        cols=['b83a2c','23546b','d9b98a','365e58','ead9b5','8a5a36','2b3038']
        with wall('left') as L:shelving(L-.1,2.9,9,'5a3425',lambda j,z,w_,h:bookRow(0,-.16,z,w_,cols,.31,.28),.34,'33201a')
        with wall('back') as L:
            with local(1.35,0):shelving(1.55,2.9,9,'5a3425',lambda j,z,w_,h:bookRow(0,-.16,z,w_,cols,.31,.28),.34,'33201a')
        with wall('front') as L:
            shelving(3.9,1.15,3,'5a3425',lambda j,z,w_,h:sleeves(z,w_,cols,-.18,.28,.16),.38,'33201a')
            for i in range(4):canvas_(-1.5+i*1.0,1.9,.72,.8,[pick(cols),pick(cols),pick(cols)],20+i,gold)
        with wall('right') as L:   # card index
            with local(-.55,0):
                B(0,-.25,.62,1.9,.5,1.24,'8a5a36',.012);B(0,-.25,1.27,2,.56,.05,'5a3425',.01)
                for i in range(6):
                    for j in range(5):B(-.78+i*.312,-.51,.2+j*.22,.28,.02,.19,'a8743f');C(-.78+i*.312,-.53,.17+j*.22,.018,.03,gold,8,front=True);B(-.78+i*.312,-.524,.24+j*.22,.12,.008,.05,bone)
                bankerLamp(-.6,-.25,1.3);bookRow(.4,-.22,1.3,.7,cols,.26);clock(0,2.25,.24,'b83a2c',10,42)
        tube((-1.62,.2,.02),(-1.95,.2,2.8),.02,gold);tube((-1.62,.65,.02),(-1.95,.65,2.8),.02,gold);many(9,lambda j:tube((-1.65-j*.033,.2,.3+j*.28),(-1.65-j*.033,.65,.3+j*.28),.016,gold))
        with local(.25,-.1,0,0):   # listening table
            B(0,0,.74,1.5,.8,.05,'8a5a36',.012);B(0,0,.768,1.3,.6,.008,'365e58');[C(i*.64,j*.3,.36,.035,.72,'5a3425',10,.05) for i in (-1,1) for j in (-1,1)]
            for q in (-1,1):B(q*.38,0,.8,.42,.38,.07,ink,.012);C(q*.38-.04,0,.842,.155,.014,shiny,26);C(q*.38-.04,0,.852,.055,.006,['b83a2c','d9a45c'][q>0],14);line([(q*.38+.16,.12,.85),(q*.38+.14,-.02,.87),(q*.38+.05,-.07,.86)],.008,chrome)
        chair(-.15,.72,0,'5a3425','windsor','b83a2c');chair(.65,-.75,pi,'5a3425','windsor','b83a2c')
        pendant(.25,-.1,2.05,t,'2f6b52','dome',.3);shine(.25,-.1,1.9,'ffd79a',14,5.5);shine(-1.3,1.2,2.5,'ffc890',6,3.5);shine(1.2,-1.5,2.4,'ffc890',5,3.5);stand(1.35,-1.45,-48,-7)
@inside('radio')
def transmitter():
    # Steel cabinets, glowing tubes, big dials and a patch bay that keeps the station on the air.
    with room(3) as (w,d,t):
        hull('6f8286',t,'4a4a44','56666a');slabFloor('7d7a70','5a584f',1.1,None);ribs(['6f8286','677a7e','778a8e'],0,t,('left','right'),.24);trim('3a4a4e',t,.14,0)
        with wall('back'):
            for i in range(4):
                u=-1.65+i*1.1;k='3f5a5e' if i%2 else '486468'
                B(u,-.35,1.15,1.04,.7,2.2,k,.03);B(u,-.71,1.75,.8,.02,.55,ink);B(u,-.71,.72,.84,.02,.9,'5a767a')
                many(9,lambda q:B(u,-.725,.4+q*.075,.7,.01,.03,ink))
                if i%2==0:
                    for q in range(5):C(u-.3+q*.15,-.75,1.68,.05,.24,glowing('ff9a4a'),12);C(u-.3+q*.15,-.75,1.83,.035,.06,chrome,10);C(u-.3+q*.15,-.75,1.54,.055,.05,gun,10)
                else:
                    for q in (-1,1):C(u+q*.19,-.73,1.78,.15,.03,bone,26,front=True);hoop(u+q*.19,-.745,1.78,.155,.014,chrome,True,26);beam((u+q*.19,-.755,1.7),(u+q*.19+q*.05,-.755,1.87),.01,red)
                for q in range(4):C(u-.27+q*.18,-.735,1.3,.035,.05,[coral,lemon,glowing('5fe08a'),ink][(q+i)%4],14,front=True)
                B(u,-.72,2.15,.6,.02,.14,gold);text(u,-.735,2.15,['EXCITER','DRIVER','FINAL','ANTENNA'][i],.085,ink)
        with wall('left'):
            B(-.55,-.12,1.45,1.7,.24,1.5,'2b3438',.02)
            for i in range(16):
                for j in range(8):C(-1.3+i*.1,-.245,.9+j*.15,.018,.015,chrome if (i*j)%5 else gold,8,front=True)
            for i in range(7):u=-1.2+i*.2;line([(u+k*.05,-.27-.16*sin(k*pi/6),1.75-.28*sin(k*pi/6)) for k in range(7)],.013,[red,ochre,teal,cream][i%4])
            text(-.55,-.25,2.35,'PATCH',.15,cream)
        with wall('right'):routeMap(-.1,-.05,1.9,1.7,1.2);B(-.1,-.06,2.65,1.0,.03,.2,'b83a2c');text(-.1,-.08,2.65,'50,000 WATTS',.12,cream)
        with local(.75,.35-.55,0,pi):B(0,0,.74,1.3,.62,.05,'8a5a36',.01);[B(q*.55,0,.36,.06,.55,.72,gun) for q in (-1,1)];B(-.2,.08,.92,.5,.3,.32,'3a4246',.02);C(-.3,-.08,.95,.1,.02,glowing('5fe08a'),20,front=True);many(4,lambda i:C(-.12+i*.055,-.08,.84,.016,.03,cream,8,front=True));bankerLamp(.42,.08,.77);pages(.2,-.12,.77,.2,4)
        for q in range(5):tube((-2.2+q*.12,1.0,2.4),(-2.2+q*.12,1.0,t),.03,copper,10)
        duct(.3,2.85,'8fa2a6',.16);pendant(-.4,-.6,2.35,t,'b83a2c','dome',.24);shine(-.4,-.6,2.15,'ffe2b8',12,5.5);shine(-.9,.4,1.7,'ff8a44',9,3.8);shine(1.5,.2,2.0,'9fe0d0',5,3.5);stand(-.6,-1.15,12,-6)
suite('smoke',[('Chapel',-3.3,-4.3,3.4,2.6,4.6),('Vestry control room',-9.0,-4.3,-3.8,.7,3.5),('Bell tower booth',-9.0,1.2,-5.4,4.6,5.6),('Fellowship kitchen',3.9,-4.3,9.9,1.0,3.2),('Smoke yard',3.9,1.5,9.9,6.2,3.4)],
 [way(-3.55,-2.72,'y',1.1,2.3,'arch','4a3020','5f3b24'),way(-7.2,.95,'x',1.0,2.2,'arch','4a3020','5f3b24'),way(3.65,-2.72,'y',1.1,2.3,'arch','4a3020','5f3b24'),way(7.6,1.25,'x',1.2,2.25,'barn','7a2a26','5f3b24',-1,1)])
@inside('smoke')
def vestry():
    # A walnut console where the choir robes hung, with robes, hymn boards and the old safe still here.
    with room(1) as (w,d,t):
        hull('4a6157',t,'3f281c',None);planksFloor(['6b4329','75492d','5f3b24'],.2);boards(['e9e1cd','e2d8c0'],1.1,t,.18,('left','right','front'),True);wainscot('4a6157','7e5233',1.1,6);gable('5f3b24',2.55,t-.05,'y',5,'5f3b24',['7e5233','8a5c39','75492d'])
        boards(['e9e1cd','e2d8c0'],1.1,t,.18,('back',),True)
        with wall('left') as L:
            archWindow(0,1.95,1.05,1.75,'4a3020',['c8372d','e8a63a','2f7fa8','3f9a6b'])
            for q in (-1,1):B(q*1.35,-.26,1.75,.62,.46,1.0,'5f3b24',.03);C(q*1.35,-.5,1.55,.24,.03,ink,26,front=True);C(q*1.35,-.52,1.55,.09,.03,gold,14,front=True);C(q*1.35,-.5,2.02,.1,.03,chrome,18,front=True)
        desk_console(-1.35,0,pi/2,2.5,'5f3b24','2b3034','7e5233',['c8372d','e8a63a',cream,'4a90a0'],16);chair(-.25,0,-pi/2,'7a2a26','office')
        with wall('front') as L:
            for i in range(3):rackUnit(-1.3+i*.62,-.25,0,13,0,.48)
            B(1.45,-.03,1.85,.75,.05,1.05,'5f3b24');text(1.45,-.07,2.2,'HYMNS',.13,cream,'georgiab')
            for i,n in enumerate(('124','88','309')):B(1.45,-.06,1.95-i*.25,.5,.02,.2,ink);text(1.45,-.075,1.95-i*.25,n,.15,cream,'georgiab')
        with wall('right') as L:
            with local(-1.35,0):clothesRail(1.5,['7a2a26','e9e1cd','7a2a26','4a6157'],1.6,-.3,1.15)
        with wall('back') as L:tapeMachine(1.9,-.45,0,'b9bdb8','5f3b24');tapeMachine(1.0,-.45,0,'b9bdb8','5f3b24')
        persian(-.35,0,2.2,2.8,'7a2a26','d8ab55','1f3f4f');ringLamp(.1,0,2.35,3.4,.5,gun,8);shine(.1,0,2.15,'ffcf96',15,6);shine(-2.0,.0,1.9,'ff9a5a',5,3.2);shine(-1.0,-1.9,1.9,'8fc4e0',5,3.2);stand(1.25,-1.15,-62,-8)
@inside('smoke')
def belltower():
    # Singers stand under the bell: a tall stone shaft with a ribbon mic hung from the rope.
    with room(2) as (w,d,t):
        hull('a39a86',t,'5a5248','3f281c');slabFloor('8a8274','5f584c',.8,None);brickwork(['a89e88','9a907c','b3aa94','8f8672'],0,t,ALL,.5,.24)
        for k in ('left','right'):
            with wall(k):archWindow(0,3.6,.75,1.5,'4a3020',['e8c860','2f7fa8','c8372d','2f5f9a'])
        with wall('back'):archWindow(0,2.1,1.1,1.9,'4a3020',['2f7fa8','e8c860','c8372d','3f9a6b'])
        for z in (2.95,4.5):
            for q in (-1,1):B(q*w*.32,0,z,.16,d,.18,'5f3b24');B(0,q*d*.32,z+.17,w,.16,.18,'5f3b24')
        bell=[(.46,4.02),(.42,4.12),(.33,4.3),(.27,4.52),(.2,4.68),(.06,4.74)]
        for (r0,z0),(r1,z1) in zip(bell,bell[1:]):C(0,0,(z0+z1)/2,r0,z1-z0,metal('b8843a'),28,r1)
        ball(0,0,4.0,.08,gun);tube((0,0,4.74),(0,0,5.2),.05,gun);B(0,0,5.05,1.6,.16,.2,'5f3b24');tube((.4,.2,5.0),(.4,.2,.9),.016,'d9b98a');ball(.4,.2,.9,.05,'7a2a26')
        tube((0,0,3.9),(0,0,2.0),.006,ink);C(0,0,1.72,.05,.26,gold,16);ball(0,0,1.57,.055,gun);hoop(0,0,1.75,.12,.007,gun,n=18)
        musicStand(.0,.55,0);roundRug(0,0,.75,['7a2a26','d8ab55','1f3f4f','7a2a26']);barstool(-1.0,.65,'7a2a26',gun,.6)
        for x in (-1.35,1.35):many(5,lambda i:candle(x+U(-.1,.1),1.1+i*.1-.2,.02+0*i,cream))
        for q in (-1,1):B(q*1.62,-.35,1.5,.1,1.4,1.9,'4a6157',.03)
        shine(0,0,3.3,'ffd9a0',16,6);shine(0,.8,1.3,'ff9a4c',6,3.2);shine(0,-.9,2.3,'9fc8ff',5,3.5);stand(.55,-1.05,-22,6)
@inside('smoke')
def fellowship():
    # Church supper room: gingham tables, a pie counter, a wood stove and sauce on every shelf.
    with room(3) as (w,d,t):
        hull('e8d9b4',t,walnut,'f1ead6');checkFloor('efe4c8','4a6157',.42);beadboard('7a2a26','f1ead6',1.0);trim('f1ead6',t,0,.14);beams('5f3b24',t,5,.18)
        with wall('right') as L:
            counterRun(3.6,'f1ead6','7e5233',.92,.62,7);B(0,-.16,1.65,3.6,.26,.04,'7e5233');B(0,-.16,2.05,3.6,.26,.04,'7e5233')
            for z in (1.67,2.07):many(18,lambda i:(C(-1.65+i*.194,-.16,z+.09,.04,.18,gloss(pick(['a8281a','7a2a16','c9803d'])),10),C(-1.65+i*.194,-.16,z+.21,.018,.06,ink,8),C(-1.65+i*.194,-.16,z+.09,.042,.08,cream,10)))
            for i in range(4):u=-1.3+i*.62;C(u,-.33,.955,.17,.02,cream,24);C(u,-.33,.99,.15,.055,'d9a05a',24,.16);C(u,-.33,1.02,.125,.01,['7a2a4a','c9803d','a8281a','e8c060'][i],24);[B(u,-.33+(q-1)*.07,1.03,.24,.02,.008,'d9a05a') for q in range(3)]
            menu(0,2.62,2.0,.6,'Sunday Supper',(('Brisket','4'),('Greens','1'),('Pie','2')),'1f2b27')
        for x,y in ((-1.2,1.2),(-1.2,-.55),(.85,-.7)):
            with local(x,y):
                B(0,0,.73,1.15,.8,.03,cream);n=8
                for i in range(n):
                    for j in range(6):
                        if (i+j)%2:B(-.575+(i+.5)*1.15/n,-.4+(j+.5)*.8/6,.747,1.15/n,.8/6,.004,'c8372d')
                for q in (-1,1):B(q*.575,0,.62,.012,.8,.22,'c8372d');B(0,q*.4,.62,1.15,.012,.22,'c8372d')
                C(0,0,.36,.05,.7,gun,10);C(0,0,.02,.3,.04,gun,18);C(0,0,.79,.045,.08,glass,10);ball(0,0,.88,.06,'e8c060',n=1);C(.16,0,.8,.03,.12,gloss('a8281a'),8)
                for q in (-1,1):chair(q*.28,.62,0,'7e5233');chair(q*.28,-.62,pi,'7e5233')
        with wall('back') as L:   # wood stove
            with local(-2.2,-.6):B(0,0,.5,.72,.6,.62,gun,.04);[tube((i*.28,j*.22,0),(i*.28,j*.22,.2),.03,gun) for i in (-1,1) for j in (-1,1)];B(0,-.31,.5,.44,.03,.36,glowing('ff8a3a'),.01);[B(-.2+i*.1,-.33,.5,.015,.02,.38,ink) for i in range(5)];tube((0,.1,.8),(0,.1,t),.085,gun,16);C(.1,-.1,.92,.12,.18,gloss('2f5f6a'),16)
            quilt(-.75,1.95,1.5,1.3,['f1ead6','7a2a26','4a6157','e8c060','2f5f6a'],4)
        with wall('front') as L:
            for i in range(4):poster(-1.8+i*1.05,1.9,.8,1.1,['7a2a26','e8c060','4a6157','f1ead6'][i],[cream,ink,cream,'7a2a26'][i],['REVIVAL','PICNIC','SINGING','RIBS'][i],'ALL WELCOME',['star','sun','bars','boot'][i],'7e5233')
        for x,y in ((-1.2,1.2),(-1.2,-.55),(.85,-.7)):pendant(x,y,2.05,t,gloss('7a2a26'),'dome',.22)
        shine(-1.2,1.2,1.85,'ffd29a',9,4.5);shine(-1.2,-.55,1.85,'ffd29a',10,5);shine(1.4,.4,2.3,'ffdcae',10,5);shine(2.0,2.0,.7,'ff8a3a',5,3);stand(-1.9,-1.95,48,-8)
@inside('smoke')
def smokeyard():
    # Walled yard with a brick pit, hickory stacks and folding chairs round the fire.
    with room(4) as (w,d,t):
        hull('8a4a35',t,'5a5248',None);slabFloor('7a7264','5c5548',.95,['6f6758','847b6a']);brickwork(['8a4a35','7d4230','96543c'],0,2.5,ALL);B(0,0,t+.1,w+.5,d+.5,.2,'141b38')
        for k in ALL:
            with wall(k) as L:B(0,-.02,2.95,L,.03,.9,'1c2650');B(0,-.08,2.5,L,.2,.08,'5f584c')
        with wall('back'):skyline(0,2.95,w-.1,.88,'dusk',-.02,51)
        many(60,lambda i:ball(U(-w/2,w/2),U(-d/2,d/2),t-.02,U(.01,.024),warm,1,.4,1))
        with local(-1.2,1.55):   # brick pit with a steel lid and chimney
            for j in range(8):many(9,lambda i:B(-1.1+i*.275+(.13 if j%2 else 0)*(1 if i<8 else 0),0,.06+j*.115,.26,.95,.105,pick(['a65c3f','985036','b26a49']),.006))
            B(0,-.485,.45,.7,.03,.5,ink);B(0,-.5,.42,.6,.02,.36,glowing('ff7a2a'));tube((-1.05,0,1.12),(1.05,0,1.12),.42,gun,20);B(0,-.46,1.2,.9,.04,.05,chrome);tube((1.35,.1,.0),(1.35,.1,3.2),.13,gun,14);C(1.35,.1,3.25,.2,.1,gun,14,.05);C(-.5,-.43,1.25,.06,.03,bone,16,front=True)
        for j in range(5):many(8-j%2,lambda i:C(1.5+i*.17+(.08 if j%2 else 0),1.85,.1+j*.16,.085,.9,pick(['7a5634','8a6240','6b4a2c']),9,front=True))
        with local(.9,-.55):
            many(11,lambda i:B(cos(i*tau/11)*.52,sin(i*tau/11)*.52,.14,.24,.2,.28,pick(['8f8672','7d7564']),.04));many(9,lambda i:C(cos(i*2.4)*.05*(i%5),sin(i*2.4)*.05*(i%5),.32+.05*(i%3),.06,.36,glowing(['ff8a2e','ffb94a','ff6a1f'][i%3]),7,.004));[tube((cos(i)*.3,sin(i)*.3,.08),(-cos(i)*.1,-sin(i)*.1,.3),.05,walnut,8) for i in range(5)]
        for a in (.1,1.0,2.0,2.9):chair(.9+cos(a)*1.35,-.55+sin(a)*1.35,a-pi/2,pick(['7a2a26','4a6157','e8c060']),'folding')
        acoustic(2.45,-1.75,0,-.6,'c98236');[(C(-2.4,-.6+i*.75,.45,.3,.9,'8a5430',20),hoop(-2.4,-.6+i*.75,.2,.31,.015,gun,n=20),hoop(-2.4,-.6+i*.75,.7,.31,.015,gun,n=20)) for i in range(2)];crate(-2.35,-1.6,0,.5,.34)
        for q in (-1,0,1):stringLights((-2.8,q*1.5,3.1),(2.8,q*1.5+.3,3.1),12,.3)
        shine(.9,-.55,.9,'ff9a4c',18,6);shine(-1.2,.8,.7,'ff7a2a',9,3.8);shine(-1.4,-1.2,2.7,'ffd8a0',10,5);shine(1.8,1.0,2.7,'ffd8a0',9,5);stand(-1.1,-1.75,28,-6)
suite('ridge25',[('Control room',-3.3,-4.3,3.4,2.6,3.75),('Lounge',-9.2,-4.3,-3.8,2.6,3.3),('Forest live room',-9.2,3.1,3.4,11.2,5.6),('Microphone locker',3.9,-4.3,8.7,-.4,3.1),('Drum booth',3.9,.1,8.7,6.2,3.4)],
 [way(-3.55,-3.05,'y',1.15,2.35,'glass','5a3822','2b3034',1,1),way(-7.5,2.85,'x',1.4,2.5,'steel','5a3822','2b3034',1,1),way(3.65,-2.45,'y',1.1,2.35,'steel','5a3822','2b3034',-1,1),way(6.3,-.15,'x',1.05,2.25,'steel','5a3822','2b3034',1,1),way(3.65,4.8,'y',1.3,2.4,'glass','2b3034','2b3034',-1,1)])
@inside('ridge25')
def ridge_lounge():
    # Artist lounge: boucle curves, a stone bar and a wall of plaques above a slow fire.
    with room(1) as (w,d,t):
        hull('2b3034',t,walnut,'1b1512',{'left':'3a2a20'});planksFloor(['6b4327','7a4e2d','5a3822'],.18);slats('8a5a36',0,t,.12,('left',),.06,'2a1c15')
        for i in range(7):B(0,-d/2+(i+.5)*d/7,t-.09,w,.32,.12,['6b4327','7a4e2d'][i%2],.02)
        with wall('back') as L:   # long fireplace ledge
            for j in range(14):
                u=-L/2
                while u<L/2:
                    q=U(.3,.7);e=min(L/2,u+q);B((u+e)/2,-.06,.12+j*.235,e-u-.01,U(.1,.16),.225,pick(['565c5f','4b5154','62696c','6d7477']),.008);u=e
            B(1.45,-.24,.75,2.0,.12,.42,ink);many(16,lambda i:C(.6+i*.115,-.31,.68,.04,.12+.12*abs(sin(i*1.7)),glowing(['ff8a2e','ffb94a'][i%2]),7,.004));B(1.45,-.3,.45,2.3,.55,.1,'c9bfa8',.012)
        with wall('left') as L:
            for i in range(6):disc(-2.2+(i%3)*1.0-.2,2.45-(i//3)*.95,.3,[gold,chrome,gold][i%3],['b5472f','2f7f88','e8b04a'][i%3],-.06,'2b3034')
            with local(2.05,0):fridgeCase(0,1.2,2.1)
        with wall('front') as L:
            with local(1.1,0):
                counterRun(2.6,'32454b',gloss('c9bfa8'),.95,.6,5,gold);B(0,-.16,1.6,2.5,.28,.04,'8a5a36');dishes(2.2,1.62);C(.75,-.3,1.12,.17,.3,copper,20);C(.75,-.3,1.3,.05,.12,chrome,12);many(3,lambda i:mug(.2+i*.16,-.35,.975,['b5472f','2f7f88','e8b04a'][i]))
        for i in range(8):   # curved sofa
            a=pi*.68+i*pi/8.2
            with local(.25+cos(a)*1.75,-.05+sin(a)*1.75,0,a-pi/2):B(0,0,.24,.78,.86,.4,'d8cbb4',.08);B(0,.31,.62,.78,.24,.5,'d8cbb4',.08)
        C(.1,.15,.2,.6,.4,'5a3822',32);C(.1,.15,.42,.66,.05,gloss('3a2a20'),32);pages(.2,.25,.445,.4,3);C(-.2,0,.5,.1,.12,gloss('2f7f88'),16);roundRug(.1,.15,1.35,['3a5058','32454b','8a5a36','32454b']);chair(1.75,-1.0,-2.2,'9a6238','sling');chair(1.95,1.35,-.7,'9a6238','sling')
        acoustic(-2.2,2.2,0,.3,'c98236');cornerPlant(-2.2,-1.35+.0,1.05)
        for x,y,z in ((.1,.15,2.1),(-.35,.55,2.35),(.5,-.2,2.5)):pendant(x,y,z,t,cream,'globe',.22)
        shine(.1,.15,1.95,'ffd6a0',16,6);shine(1.2,2.6,.95,'ff8a3c',8,3.8);shine(-1.2,-2.6,2.2,'ffc890',7,4);shine(-2.2,1.0,2.4,'ffb070',6,3.5);stand(1.3,-2.3,-22,-7)
@inside('ridge25')
def forest():
    # Thousands of cut timbers scatter the sound here, after the famous diffuser room in Berry Hill.
    with room(2) as (w,d,t):
        hull('1f2326',t,'2a1c15','14171a');planksFloor(['a8743f','b57f49','9a6836','c08a52'],.2)
        tones=['6b4327','8a5a36','a8743f','5a3822','c08a52','7a4e2d']
        for k in ALL:
            with wall(k) as L:
                n=int(L/.24);m=20
                for i in range(n):
                    for j in range(m):
                        q=((i*i*3+j*j+i*j)%13)/13;z=.55+(j+.5)*(t-.6)/m
                        B((i+.5)*L/n-L/2,-.05-q*.17,z,L/n-.02,.1+q*.34,(t-.6)/m-.02,tones[(i*5+j*3+i*j)%6])
                B(0,-.12,.27,L,.24,.5,'3a2a20',.01);B(0,-.25,.5,L,.02,.03,glowing('ffbf7a'))
        for i in range(26):   # hanging timber cloud
            for j in range(16):
                q=((i*i+j*j*2+i*j)%11)/11;B(-w*.36+i*w*.72/25,-d*.34+j*d*.68/15,t-.2-q*.38,.17,.17,.35+q*.76,tones[(i*3+j)%6])
        persian(0,.4,4.6,3.4,'7a2f2a','c9a45c','22303c')
        grand(-4.15,.9,.55);boom(-5.3,2.0,-4.3,1.7,1.4,gold);scaled(drum,3.9,1.75,0,-.55,1.05,c='b5472f');goboPanel(2.35,2.55,.5,'5a3822','3a5058',1.2,1.5);goboPanel(5.2,.35,-1.3,'5a3822','3a5058',1.2,1.5)
        for a in range(5):   # writers and players in a ring of chairs
            q=a*tau/5+.32;x,y=cos(q)*1.45,.4+sin(q)*1.25;chair(x,y,q-pi/2,'5a3822','windsor',['b5472f','2f7f88','e8b04a','7a2f2a','55705d'][a]);boom(x*1.45,.4+(y-.4)*1.35+.25,x*.72,.4+(y-.4)*.72,1.08,[gold,chrome][a%2])
        acoustic(.55,.95,0,2.9,'c98236');acoustic(-.75,-.2,0,.5,'a8291f');uprightBass(-1.95,2.6,.2);hammond(1.4,3.0,-.1)
        for i in range(4):amp(-5.6+.0,-2.6+i*.75,0,pi/2,['c9a66b','2b3034','7a2f2a','c9a66b'][i],['7a5a3a','9aa3a0','c9b58c','7a5a3a'][i],.66,.55)
        cable([(1.0,.2,.03),(2.4,-1.4,.03),(4.9,-2.6,.03)]);cable([(-1.2,.6,.03),(-2.2,-1.6,.03),(-4.8,-1.9,.03)])
        for x in (-3.3,0,3.3):
            for y in (-1.5,1.9):tube((x,y,3.55),(x,y,t-1.1),.01,ink);hoop(x,y,3.5,.62,.035,gun,n=36);hoop(x,y,3.465,.62,.022,warm,n=36)
        shine(0,.4,3.2,'ffd8ac',34,8);shine(-4,.6,3.1,'ffc890',24,7);shine(4,.8,3.1,'ffc890',24,7);shine(-4.2,-2.6,2.5,'ffb070',12,5.5);shine(3.6,-2.5,2.6,'8fc4e0',14,6);shine(0,3.5,2.2,'ff9a5a',10,5);stand(.9,-3.1,-10,-2)
@inside('ridge25')
def locker():
    # Glass-front cases hold ribbon and tube microphones, each on its own velvet peg.
    with room(3) as (w,d,t):
        hull('32454b',t,'2a1c15','1b1512');carpet('2b3034','3a4145',.4,'diamond');trim('5a3822',t,.14,.1)
        def cabinet(L,h=2.3):
            B(0,-.02,h/2,L,.04,h,'1b2226');n=max(1,int(L/.95))
            for i in range(n+1):B(-L/2+i*L/n,-.2,h/2,.05,.4,h,'8a5a36')
            for j in range(6):B(0,-.2,.05+j*(h-.05)/5,L,.4,.035,'8a5a36');B(0,-.385,.03+j*(h-.05)/5,L,.012,.012,glowing('ffd9a0'))
            for j in range(5):
                m=int(L/.22)
                for i in range(m):
                    u=(i+.5)*L/m-L/2;z=.09+j*(h-.05)/5;k=rnd.randint(0,3);c=pick([gold,chrome,gun,metal('8a8f8a')])
                    if min(abs(u+L/2-q*L/n) for q in range(n+1))<.07:continue
                    C(u,-.2,z+.02,.05,.03,'7a2f2a',12)
                    if k==0:C(u,-.2,z+.16,.036,.2,c,14);ball(u,-.2,z+.27,.037,gun,n=1)
                    elif k==1:B(u,-.2,z+.18,.085,.06,.2,c,.025);many(4,lambda q:B(u,-.235,z+.12+q*.035,.07,.008,.012,ink))
                    elif k==2:C(u,-.2,z+.2,.06,.045,c,18,front=True);C(u,-.2,z+.09,.014,.13,c,8)
                    else:C(u,-.2,z+.12,.02,.18,c,10);ball(u,-.2,z+.23,.034,c,n=1)
        with wall('right') as L:cabinet(L-.2)
        with wall('front') as L:cabinet(L-.2)
        with local(.35,.55):   # felt-topped bench
            B(0,0,.45,1.6,.7,.86,'5a3822',.012);B(0,0,.9,1.7,.8,.05,'8a5a36',.012);B(0,0,.93,1.5,.62,.01,'2f6b52')
            many(5,lambda i:(B(-.55+i*.27,0,.96,.2,.34,.05,ink,.012),C(-.55+i*.27,0,1.0,.03,.2,pick([gold,chrome]),12,front=True)))
            [B(-.52+i*.52,-.36,.5+0*i,.46,.02,.3,'8a5a36') for i in range(3)]
        bankerLamp(.95,.65,.93);pendant(.35,.55,2.1,t,gold,'drum',.28)
        shine(.35,.5,1.95,'ffd9a8',13,5);shine(1.6,-.6,1.5,'ffcf96',6,3);shine(-1.2,-1.2,2.1,'ffcf96',6,3);stand(-1.65,-.35,102,-9)
@inside('ridge25')
def drumbooth():
    # Stone on one side, cedar on the other: two different rooms for one kick drum.
    with room(4) as (w,d,t):
        hull('4b5154',t,'2a1c15','1b1512');planksFloor(['8a5a36','9a6836','7a4e2d'],.18,'x')
        with wall('right') as L:
            for j in range(12):
                u=-L/2
                while u<L/2:
                    q=U(.25,.6);e=min(L/2,u+q);B((u+e)/2,-.08,.14+j*.28,e-u-.012,U(.12,.26),.268,pick(['565c5f','4b5154','62696c','7a8184']),.01);u=e
        ribs(['a8743f','b57f49','9a6836'],0,t,('left','back'),.16);wedges(['32454b','2b3b41','3a5058'],1.0,t-.2,.55,('front',))
        B(.15,.7,.09,3.0,2.5,.18,'3a2a20',.02);persian(.15,.7,2.6,2.1,'7a2f2a','c9a45c','22303c')
        with local(.15,.75,.2):scaled(drum,0,.1,0,pi,1.1,c='e8b04a')
        for x,y,tx,ty,z in ((-1.55,1.6,-.6,.9,1.5),(1.75,1.7,.8,.9,1.5),(-1.45,-.8,-.25,.0,.75)):boom(x,y,tx,ty,z,pick([gold,chrome]))
        with wall('left') as L:many(4,lambda i:(B(1.0+i*.42,-.18,2.1,.05,.3,.05,gun),hoop(1.0+i*.42,-.22,1.95,.17,.02,[gold,'b5472f',chrome,'2f7f88'][i],True,24),C(1.0+i*.42,-.22,1.95,.16,.1,['e8b04a','b5472f','c9bfa8','2f7f88'][i],24,front=True)))
        with wall('front') as L:many(5,lambda i:C(1.5+i*.05,-.09-.012*i,1.7,.26-.03*i,.012,metal('d9a441'),28,front=True))
        for i in range(3):B(-.9+i*1.0,.4,t-.2,.7,2.6,.14,['8a5a36','32454b','8a5a36'][i],.03)
        shine(.15,.4,2.7,'ffe0b8',18,6);shine(-1.3,-1.9,2.3,'ffb070',7,4);shine(1.5,2.1,1.8,'8fc4e0',7,4);stand(-.85,-2.2,24,-6)
