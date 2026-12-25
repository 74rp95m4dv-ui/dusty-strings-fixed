"""Sixteen individual interiors. Every room owns its floor, walls, ceiling, doorway and lighting."""
def attic():
    # 1990 rented room under the eaves: faded wallpaper, quilt, kitchenette and a four-track.
    hull('e6d3a3',3.7,walnut,'d9cba8')
    planksFloor(['8a5a36','7c4f30','946340','85552f'],.17)
    motif('c98a5b','a9572b',.35,3.2,.36)
    trim('f1e6cb',3.7,.2,0)
    for s_ in (-1,1):   # sloping eaves with exposed rafters
        beam((.05+s_*3.5,-.85,1.98),(.05+s_*1.05,-.85,3.72),6.9,'efe4c8',.08)
        for j in range(8):beam((.05+s_*3.42,-4+j*.9,1.95),(.05+s_*1,-4+j*.9,3.66),.09,'9a6a42',.12)
    B(.05,-.85,3.58,.2,6.9,.16,'8a5a36')
    entry('panel','7f9a86','f1e6cb')
    with wall('back'):
        win(-.1,1.95,1.5,1.35,'f1e6cb','dusk',curtain='e8d9ae')
        poster(-1.35,2.2,.55,.78,'b6432f',cream,'OPRY','SATURDAY','star');poster(1.33,2.25,.5,.72,'2f6470',cream,'TWANG','LIVE 1989','guitar',tilt=.05)
        for i in range(9):B(1.15+(i%3)*.17,-.02,1.62-(i//3)*.2,.14,.012,.16,pick([bone,'e8c878','b9d3cf']),rot=(0,U(-.12,.12),0))
    desk(-.05,2.2,1.9,.62,'9a6a42','b98352',h=.74)
    with local(-.35,2.2,.77):   # cassette four-track, tapes and lamp
        B(0,0,.05,.62,.4,.1,'2b3038',.012)
        for i in range(4):B(-.2+i*.11,-.06,.11,.02,.16,.012,ink);B(-.2+i*.11,-.06+U(-.05,.05),.12,.05,.03,.02,[red,ochre,teal,cream][i])
        B(.22,.05,.105,.14,.1,.012,'6e7a80')
        for i in range(5):B(.62,.02,.02+i*.03,.12,.08,.026,pick([cream,teal,red,ochre]),rot=(0,0,U(-.2,.2)))
    bankerLamp(.55,2.3,.77,'c26a2e');mug(-.85,2.2,.77,red)
    seat(-.05,1.55,'b5622f',0)
    with local(-2.15,.95,0,0,.93):bed(0,0,'6d8a7c')
    for i in range(5):
        for j in range(4):B(-2.9+i*.36,-.15+j*.36,.735,.34,.34,.03,['b6432f','e8c878','2f6470','f1e6cb'][(i+j*2)%4],.006)
    crate(-.95,1.75,0,.42,.36);crt(-2.75,-1.28,.37,pi/2+.25,.95);crate(-2.75,-1.28,0,.52,.36)
    with wall('left'):
        poster(-1.05,1.5,.5,.68,'e19c33',ink,'HONKY','TONK','boot',tilt=-.04)
        line([(-2.8,-.04,1.75),(-1.9,-.04,1.68),(-.6,-.04,1.72)],.006,ink)
        for i in range(8):B(-2.7+i*.27,-.05,1.61+.02*(i%2),.13,.008,.16,bone);B(-2.7+i*.27,-.056,1.62+.02*(i%2),.1,.006,.1,pick(['7c97a5','b98352','55705d','a3604a']))
    # Kitchenette
    for i,(y,h,c) in enumerate(((1.6,1.62,'a9cdb9'),)):
        B(2.98,y,h/2,.66,.7,h,gloss(c),.05);B(2.63,y,1.12,.02,.66,.02,ink);tube((2.6,y-.25,.55),(2.6,y-.25,1),.014,chrome);tube((2.6,y-.25,1.2),(2.6,y-.25,1.45),.014,chrome)
        for k in range(5):B(2.62,y+U(-.18,.22),U(.5,1.45),.008,.08,.1,pick([red,bone,ochre,teal]))
    B(3.02,.1,.43,.62,2.1,.86,'e9dcb9',.012);B(3,.1,.88,.68,2.14,.045,'b5622f')
    for y in (-.6,.1,.8):B(2.7,y,.46,.02,.6,.62,'d6c79f');ball(2.68,y+.2,.55,.022,gold,n=1)
    B(3,.75,.92,.5,.6,.04,gun)
    for x in (2.88,3.12):
        for y in (.6,.9):hoop(x,y,.945,.075,.012,ink,n=14)
    C(2.9,.6,1.02,.1,.12,gloss(red),16);B(3,-.35,.905,.46,.55,.02,chrome);line([(3.25,-.35,.9),(3.25,-.35,1.18),(3.08,-.35,1.2),(3.05,-.35,1.1)],.016,chrome)
    with wall('right'):
        B(-.95,-.14,1.62,1.6,.26,.04,'9a6a42')
        for i in range(8):C(-1.6+i*.19,-.14,1.72,.05,.16,pick([red,cream,teal,ochre]),12)
    # Dressing at the front of the room
    acoustic(2.75,-1.55,0,-1.1,'c98236');openCase(1.55,-3.72,pi/2,'2b3038','7a2f3d');radiator(1.75,-4.08,0,8)
    flamp(-1.05,-3.85,0,1.65)
    for i in range(7):   # shoebox of cassettes and a row of paperbacks under the eaves
        B(-2.4+i*.09,1.98,.02+.024*(i%3),.08,.12,.022,pick([cream,teal,red,ochre]),0,(0,0,U(-.4,.4)))
    with wall('back'):
        B(2.55,-.13,1.98,1.05,.22,.035,'9a6a42');bookRow(2.45,-.13,2.0,.8,['7a3b2c','c9a66b','2f6470','e6d9bd','a8483a'],.24)
        stringLights((-3.1,-.1,2.35),(3.1,-.1,2.6),16,.25)
    for x,y,z,a in ((-2.95,-2.0,0,.05),(-2.95,-2.0,.42,-.08),(-1.75,-3.95,0,-.1)):
        B(x,y,z+.21,.62,.46,.4,'c89a63',.008,rot=(0,0,a));B(x,y,z+.415,.1,.46,.006,'e9d8ae',rot=(0,0,a))
    with local(-2.95,-2.24,.22,.05):text(0,0,0,'KITCHEN',.1,ink)
    roundRug(.35,-.35,1.15,['a9472f','e8c878','2f6470','f1e6cb','a9472f','d99a4e'])
    pages(.35,-.35,.045,.4,4);pendant(.05,-.9,2.75,3.55,gun,'bulb')
def hilltop():
    # 2025 success: moss green, travertine fireplace, black grand and a glass wall over the city.
    hull('2f4a3e',3.9,walnut,'3a2a20')
    herringbone(['a8743f','b57f49','9a6836','c08a52'])
    for i in range(20):B(-3.3+(i+.5)*.335,-.85,3.87,.31,6.9,.05,pick(['7a4e2d','845634','70462a']))
    beams('4a2f1e',3.86,4,.24)
    trim('24382f',3.9,.16,.1)
    slats('8a5a36',0,3.75,.12,('left',),.06,'3b2719')
    with wall('back'):   # stone chimney flanked by night windows
        for j in range(17):
            u=-1.05
            while u<1.05:
                w=U(.24,.5);e=min(1.05,u+w);B((u+e)/2,-.2,j*.225+.11,e-u-.012,U(.38,.44),.212,pick(['cfc2a8','bfb096','d8ccb4','b3a58c']),.012);u=e
        B(0,-.42,.72,1.15,.12,.8,ink);B(0,-.45,1.27,1.7,.36,.12,'5a3822',.012);B(0,-.4,.13,1.9,.8,.16,'9b8f7a',.02)
        for i in range(5):tube((-.32+i*.13,-.55,.28),(-.2+i*.1,-.5,.42+.05*(i%2)),.045,walnut,8)
        for i in range(9):C((i-4)*.085,-.5,.5+.05*(i%3),.05,.28+.1*(i%2),glowing(['ff8a2e','ffb94a','ff6a1f'][i%3]),7,.004)
        for s_ in (-1,1):win(s_*2.2,1.95,1.75,2.9,ink,'night',(2,1),False)
        for i in (-1,0,1):disc(i*.6,2.45,.24,gold,'8d2f2a',-.42)
        B(-.6,-.5,1.44,.09,.09,.24,cream);B(.62,-.5,1.4,.2,.1,.16,gold)
    with wall('left'):
        for i in range(4):disc(-1.9+i*.95,2.45,.29,gold if i%2==0 else chrome,['8d2f2a','23546b'][i%2],-.06,walnut)
        framed(2.35,-.11,1.9,.95,1.3,'8d5a2b','JUNE')
    entry('glass','4a2f1e','24382f')
    with wall('front'):
        for s_ in (-1,1):poster(s_*1.85,1.75,.85,1.25,['e8dcc0','b5472f'][s_>0],ink if s_<0 else cream,'TOUR','ONE NIGHT ONLY','sun' if s_<0 else 'rings','8a5a36')
    with wall('right'):
        shelving(2.3,2.7,5,'4a2f1e',lambda j,z,w,h:(sleeves(z,w,['c2492e','2f6470','e8c878','f1e6cb','55705d','22303c']) if j in (1,2) else bookRow(0,-.15,z,w*.8,['7a3b2c','c9a66b','24382f','e6d9bd','354a5c'],.3)),.34,'33241a')
    persian(-1.75,.15,2.6,2.5,'7a2f2a','c9a45c','22303c')
    scaled(sofa,-2.45,.2,0,pi/2,.92,'d8c7a6');table(-1.35,.2,.7,1.25,.42,'5a3822')
    pages(-1.35,.05,.43,.3);bottles(-1.3,.55,.43,3)
    grand(2.05,.45,-.45);flamp(-2.85,1.75,0,1.75);cornerPlant(2.95,-2.9,.95);cornerPlant(-2.9,-3.3,.8)
    acoustic(-2.85,-2.1,0,.7,'a8562a');ringLamp(.05,-.9,2.85,3.7,.62,gold,12)
def dottieRoom():
    # Mint and coral 1960s tracking room, quilts for baffles and a lit control booth.
    hull('a9d6c4',3.35,'5b3b2a','f0e6cf',{'left':'e8806a'})
    checkFloor('e9dfc6','c9685a',.56)
    boards(['a9d6c4','b1dbca','a2d0be'],1,3.2,.24,('right','front'),True)
    wainscot('f3ead2','d9a45c',.95,8)
    trim('f3ead2',3.35,.14,.12)
    for i in range(6):   # floating ceiling baffles
        for j in range(5):
            if (i+j)%2:B(-2.7+i*1.1,-3.6+j*1.35,3.2,.86,1.05,.07,['f3ead2','e8806a','8cc6b1'][(i+2*j)%3],.02)
    with wall('back'):   # control booth recessed behind glass
        B(-.2,-.03,1.85,3.7,.1,1.6,'8a5534');B(-.2,-.085,1.85,3.5,.02,1.4,'3b241c')
        for i in range(3):
            with local(-1.35+i*1.15,-.1,1.35,0,.62):reels(0,.12,0,1,['2f7f78','c9685a','d9a45c'][i])
        for i in range(24):C(-1.75+i*.135,-.11,2.42,.018,.02,[coral,lemon,ice][i%3],8,front=True)
        text(-.2,-.1,2.86,'Dottie Mae',.44,pink,'segoescb')
        neonLine([(-1.7,2.68),(1.3,2.68)],'44fffa');clock(2.3,2.35,.3,'e8806a',4,20)
        for q in range(12):beam((2.3,-.02,2.35),(2.3+cos(q*pi/6)*.52,-.02,2.35+sin(q*pi/6)*.52),.02,gold)
    with local(-.15,1.75):   # vintage console with wooden cheeks
        B(0,0,.38,2.9,.6,.76,'8a5534',.03);B(0,-.05,.84,2.9,.85,.14,'8cc6b1',.03,rot=(.14,0,0))
        for s_ in (-1,1):B(s_*1.48,0,.55,.08,.95,1.1,'5b3b2a',.03)
        for i in range(16):
            u=(i-7.5)*.17
            C(u,-.28,.87,.032,.05,ink,12);C(u,-.08,.9,.028,.05,['e8806a',cream,'d9a45c'][i%3],12);C(u,.1,.92,.022,.05,ink,10)
        for i in range(5):B((i-2)*.52,.3,1.06,.36,.1,.24,ink,.01);B((i-2)*.52,.245,1.06,.31,.012,.19,warm);beam(((i-2)*.52,.235,.99),((i-2)*.52+U(-.09,.09),.235,1.12),.008,ink)
    scaled(seat,-.15,.95,0,pi,.95,'c9685a',0,True)
    with wall('left'):
        quilt(-1.25,2.05,1.35,1.6,['f3ead2','2f7f78','d9a45c','8a3b52']);quilt(.6,2.05,1.35,1.6,['f3ead2','c9685a','23546b','e8c060']);quilt(2.3,2.05,1.1,1.6,['f3ead2','8a3b52','8cc6b1','d9a45c'])
    with wall('right'):
        for i in range(3):poster(-1.8+i*1.05,2.1,.78,1.1,['e8806a','23546b','e8c060'][i],[cream,cream,ink][i],['MAE','SOUL','GOLD'][i],'45 RPM','rings','8a5534')
        for i in range(4):disc(1.65+(i%2)*.62,2.4-(i//2)*.68,.26,shiny,['e8806a','e8c060','8cc6b1','f3ead2'][i])
    entry('panel','e8806a','f3ead2','TAKE ONE')
    goboPanel(3.18,.15,-pi/2,'8a5534','e8c060',1.15,1.45);goboPanel(-2.65,-2.5,1.1,'8a5534','8cc6b1',1.1,1.45)
    roundRug(1.75,-.95,1.05,['8a3b52','e8c060','f3ead2','c9685a','8a3b52']);mic(1.75,-.75,.04,1.45);barstool(1.75,-.2,'e8806a')
    scaled(drum,-2.3,.55,0,.75,.85,c='e8c060');amp(2.95,-1.75,0,-pi/2,'d9a45c','7a4b33');acoustic(2.95,-1.12,0,-1.2,'c9685a')
    amp(-2.85,2.15,0,.35,'2f7f78','c9b58c',.8,.7)
    pendant(-1.2,-1.9,2.45,3.3,'e8806a','drum',.3);pendant(1.75,-.9,2.35,3.3,'2f7f78','drum',.34);pendant(-2.3,.6,2.55,3.3,'d9a45c','dome',.2)
    cable([(1.7,-.7,.03),(1.1,-.3,.02),(.8,.5,.02),(.7,1.4,.02)])
def luthier():
    # Six Strings: brick workshop, tool wall, half-built guitars and tonewood overhead.
    hull('9c4f36',3.45,walnut,'6e4527')
    planksFloor(['a06a3c','8f5c33','ab7546','7f5230'],.24)
    brickwork(['a8563a','9a4b33','b5633f','8d432e'],0,3.45,('back','front'))
    boards(['c9925a','bf8850','d29c64'],0,3.45,.21,('left','right'))
    trim('5a3822',3.45,.16,.14);beams('5a3822',3.45,5,.2)
    with wall('back'):
        B(0,-.06,2.83,3.9,.1,.6,'2a1d16',.02);text(0,-.13,2.84,'SIX STRINGS',.46,lemon,'georgiab')
        for i in range(7):hungGuitar(-2.85+i*.95,1.38,['c98236','a8291f','e6d2a0','1f6f72','5a2c1a','d9a441','22456b'][i],i%2==1,.62)
        B(0,-.05,2.46,6.4,.1,.09,'5a3822')
        B(0,-.24,.44,6.3,.46,.07,'7f5230')
        for i in range(6):amp(-2.6+i*1.04,-.27,0,0,['c9a66b','2b3038','7a2f2a'][i%3],['7a5a3a','9aa3a0','c9b58c'][i%3],.72,.41)
        for i in range(12):B(-2.8+i*.5,-.24,.55,.3,.3,.14,pick(['2b3038','7a2f2a','c9a66b','1f6f72']),.01)
    with wall('left'):   # pegboard with silhouettes of real tools
        B(.3,-.03,2.05,3.9,.04,1.5,'e0c48e')
        for i in range(24):
            for j in range(9):C(-1.55+i*.16,-.053,1.42+j*.16,.01,.006,'8a6a3c',6,front=True)
        for i in range(6):   # saws, chisels, files, clamps
            B(-1.35+i*.17,-.08,2.55,.035,.03,.26,chrome);C(-1.35+i*.17,-.08,2.36,.028,.14,red if i%2 else ochre,10)
        for i in range(3):
            u=.15+i*.52;poly([(u-.2,2.62),(u+.18,2.5),(u+.2,2.6),(u-.2,2.72)],-.07,.012,chrome);B(u-.25,-.08,2.67,.1,.04,.16,walnut,.015)
        for i in range(4):
            u=-1.25+i*.36;tube((u,-.08,1.55),(u,-.08,2.12),.014,gun);B(u+.06,-.08,2.1,.16,.05,.05,red);B(u+.06,-.08,1.68,.16,.05,.05,red);C(u+.12,-.08,1.6,.03,.1,walnut,8)
        for i in range(5):hoop(.45+i*.33,-.08,1.95,.12,.009,[gold,chrome][i%2],True,18)
        for i in range(3):B(.55+i*.42,-.075,1.6,.36,.03,.06,'c9925a')
    # Workbench with guitar body in clamps
    B(-2.85,.2,.84,.85,3.3,.1,'b98352',.015)
    for y in (-1.25,.2,1.65):
        for x in (-3.15,-2.55):B(x,y,.4,.11,.11,.8,'8f5c33')
    B(-2.85,.2,.25,.7,3.1,.05,'8f5c33')
    for i in range(5):B(-2.85,-1+i*.6,.4,.5,.42,.25,pick(['7a5a3a','2b3038','a06a3c']),.01)
    with local(-2.8,.1,.96,.25):
        for dy,r in ((-.2,.25),(.2,.19)):C(0,dy,0,r,.1,'dcb878',28)
        C(0,.02,.055,.07,.01,ink,18);B(0,0,.02,.3,.3,.09,'dcb878')
        for s_ in (-1,1):B(s_*.26,-.18,.03,.05,.2,.2,gun)
    B(-2.8,1.15,.95,.34,.2,.12,gun,.01);tube((-2.8,1.15,.95),(-2.45,1.15,.95),.02,chrome)
    for i in range(14):C(-2.85+U(-.35,.35),U(-1.3,1.7),.897,U(.02,.05),.012,'e8cf9a',7)
    for i in range(60):B(U(-2.3,-1.2),U(-1.3,1.6),.006,U(.02,.07),.02,.008,'e0bf85',rot=(0,0,U(0,3)))
    pendant(-2.75,-.6,2.15,3.3,'1f6f72','dome',.24);pendant(-2.75,.95,2.15,3.3,'1f6f72','dome',.24)
    # Counter and string cabinet
    with wall('right'):
        for i in range(9):
            for j in range(6):B(-1.8+i*.24,-.06,1.55+j*.2,.21,.09,.16,['c2492e','e8c060','1f6f72','f1e6cb','22456b'][(i+j)%5]);B(-1.8+i*.24,-.108,1.55+j*.2,.12,.006,.03,ink)
        poster(.75,2.1,.75,1.1,'1f6f72',cream,'RESTRING','WHILE YOU WAIT','guitar','5a3822');poster(1.6,2.1,.75,1.1,'e8c060',ink,'FRETS','SETUPS $25','bars','5a3822')
    B(2.6,.75,.5,.75,2.5,1,'7f5230',.015);B(2.6,.75,1.03,.9,2.65,.07,'c9925a',.015)
    for i in range(9):B(2.21,-.38+i*.28,.5,.03,.24,.8,'9a6a42')
    with local(2.65,1.2,1.07,-pi/2):B(0,0,.13,.42,.36,.26,'c9c1a8',.03);B(0,-.14,.33,.36,.06,.16,ink);text(0,-.175,.33,'8.50',.1,ice);B(0,-.2,.08,.34,.12,.04,ink)
    mug(2.5,.35,1.07,teal);pages(2.6,.02,1.07,1.4)
    acoustic(1.75,-1.2,0,-.5,'5a2c1a');barstool(1.45,-.15,'a8291f',gun,.6);amp(2.85,-1.55,0,-1.2);openCase(2.75,-2.3,.2)
    for i in range(6):B(-2.95+U(-.1,.1),-1.75-i*.12,.85+U(-.1,.15),.3,.04,1.7+U(-.2,.3),pick(['d9b276','c18a4e','8a4a2a','e6cfa0']),rot=(0,-.08,0))
    for i in range(5):B(-.9+i*.45,-1.6,3.08,.3,3.2,.04,pick(['d9b276','c18a4e','e6cfa0']))
    persian(.35,.1,2.1,1.9,'7a2f2a','e8c060','22456b');entry('panel','1f6f72','5a3822')
    with wall('front'):
        for s_ in (-1,1):win(s_*2.05,1.75,1.35,1.4,'5a3822','dusk',(3,1))
def verse():
    # Writers' cafe: sage walls, brick stage corner, marble bar, poems and hanging green.
    hull('8fa183',3.55,walnut,'efe5cf',{'back':'a65c3f'})
    hexFloor('ece3cf','3c5148',.17,5)
    brickwork(['a65c3f','b26a49','985036','bd7853'],1.32,3.55,('back',))
    tiled(['f2ecdb','ebe4d0','f7f2e4'],0,1.3,.24,.12,ALL,'3c5148')
    tinCeiling('efe5cf','e3d7bb',3.55);trim('f2ecdb',3.55,0,.14)
    with wall('back'):
        B(.55,-.05,2.42,3.4,.07,1.2,'8a5a36');B(.55,-.09,2.42,3.24,.02,1.06,'1f2b27')
        text(.55,-.108,2.78,'The Verse',.34,cream,'georgiaz')
        for i,(a,p) in enumerate((('Coffee','1.25'),('Chess pie','2.00'),('Biscuit','1.75'),('Sweet tea','1.00'))):
            x=-.35 if i<2 else 1.4;z=2.42-(i%2)*.24;text(x-.12,-.105,z,a,.15,cream,'georgiai');text(x+.56,-.105,z,p,.14,'e8c060','georgiab')
        B(.55,-.105,2.0,2.7,.01,.012,'e8c060')
        for z in (1.45,1.72):
            B(.55,-.16,z,3.3,.28,.035,'8a5a36')
            for i in range(17):
                if z<1.6:C(-1+i*.19,-.17,z+.08,.05,.11,pick([cream,'c2694a','3c5148','e8c060']),12)
        for i in range(10):C(-.9+i*.32,-.17,1.8,.06,.14,pick(['6b3f24','8a5a36','c49a5a']),12);
        neonRing(-2.35,2.45,.42,'ffca46');text(-2.35,-.07,2.45,'OPEN MIC',.17,coral)
    B(.6,1.72,.52,3.5,.62,1.04,'3c5148',.012)
    for i in range(7):B(-.9+i*.5,1.4,.52,.42,.03,.78,'4a6458');B(-.9+i*.5,1.38,.52,.3,.02,.62,'3c5148')
    B(.6,1.68,1.07,3.7,.82,.07,gloss('efe9dc'),.012)
    for i in range(9):beam((-1.1+i*.42,1.4,1.108),(-.95+i*.42+U(-.1,.1),1.95,1.108),.012,'b9b2a2',.002)
    with local(1.55,1.75,1.11):   # espresso machine
        B(0,0,.3,.95,.48,.34,copper,.05);B(0,-.05,.06,.95,.5,.08,chrome,.01);B(0,.02,.5,.9,.4,.03,chrome)
        for i in (-1,0,1):C(i*.28,-.29,.2,.04,.1,ink,12);tube((i*.28,-.29,.17),(i*.28,-.46,.16),.016,walnut);C(i*.28,-.29,.12,.035,.05,cream,12)
        for i in range(6):C(-.35+i*.14,.02,.56,.045,.08,cream,12)
        C(-.38,-.25,.34,.05,.02,bone,14,front=True)
    with local(-.35,1.7,1.11):   # pastry case
        B(0,0,.2,1.05,.46,.03,chrome);B(0,0,.4,1.05,.46,.02,chrome);B(0,.22,.2,1.05,.02,.4,glass)
        for s_ in (-1,1):B(s_*.52,0,.2,.02,.46,.4,chrome)
        for z in (.02,.22):
            for i in range(6):ball(-.42+i*.165,-.06,z+.05,.06,pick(['c9803d','a55b2c','e3b36b','7a3b2c']),1,.7)
        B(0,0,.02,1.05,.46,.02,warm)
    for i in range(3):barstool(-.55+i*.95,.98,'c2694a',gold,.7)
    def cafeSet(x,y,c):
        C(x,y,.03,.24,.05,gun,16);C(x,y,.38,.03,.7,gun,8);C(x,y,.74,.36,.04,gloss('efe9dc'),24);mug(x-.12,y+.05,.76,c);scaled(pages,x+.12,y-.05,.765,0,.45,0,.3)
        C(x+.02,y+.2,.8,.035,.09,glass,8);ball(x+.02,y+.2,.89,.05,'c2694a')
    for x,y,c in ((-1.75,-1,'c2694a'),(2.3,-.75,'3c5148'),(1.0,-1.75,'e8c060')):
        cafeSet(x,y,c)
        for s_ in (-1,1):scaled(seat,x,y+s_*.62,0,0 if s_>0 else pi,.72,c,0,True)
    # small songwriter corner
    C(-2.55,1.55,.07,.95,.14,'8a5a36',28);C(-2.55,1.55,.145,.9,.012,'a8743f',28);mic(-2.4,1.15,.15,1.4);barstool(-2.6,1.65,walnut,gun,.68);amp(-3,2.15,.15,.6);acoustic(-1.85,2.15,0,.2,'c98236')
    with wall('left'):
        for i in [q for q in range(12) if q%4>1]:B(-2.5+(i%4)*.44,-.02,2.75-(i//4)*.48,.32,.012,.4,pick([bone,'f3e2b8','dfe6d3']),rot=(0,U(-.09,.09),0))
        for i in [q for q in range(12) if q%4>1]:
            for k in range(5):B(-2.5+(i%4)*.44,-.03,2.86-(i//4)*.48-k*.05,.2-.05*(k%2),.004,.008,ink)
        for i in range(3):poster(.05+i*.85,2.3,.66,.95,['3c5148','c2694a','e8c060'][i],[cream,cream,ink][i],['VERSE','CHORUS','BRIDGE'][i],'WRITERS ROUND','rings' if i%2 else 'sun','8a5a36')
    with wall('right'):
        for u in (-1.9,.35):win(u,2.2,1.35,1.55,'3c5148','dusk',(2,1))
        for i in range(4):fern(-3+i*1.95,-.18,2.95,.38)
        B(0,-.18,2.86,6.4,.22,.03,'8a5a36')
    entry('glass','3c5148','f2ecdb','WRITERS AT SIX')
    for x,y in ((-1.75,-1),(2.3,-.75),(1.0,-1.75)):pendant(x,y,2.25,3.5,gold,'globe',.2)
    for x in (-1.35,2.6):pendant(x,1.5,2.15,3.5,copper,'dome',.19)
    cornerPlant(-2.85,-2.35,.8)
    fern(-1.6,-.2,2.75,.42);tube((-1.6,-.2,2.8),(-1.6,-.2,3.5),.006,cream)
def paperMoon():
    # Publisher's library at midnight: lacquer blue, brass stars, a crescent moon and song files.
    hull('1c2b52',3.7,'2a1c18','141f3f')
    herringbone(['3f2a20','4a3226','38241b','553a2b'])
    wainscot('16223f','c9983f',.9,8,ALL,'22325c');trim('16223f',3.7,.2,.18)
    motif('c9983f','c9983f',1.25,3.3,.52,('left','right','front'),'star')
    for _ in range(90):   # star map ceiling
        x,y=U(-3.1,3.2),U(-4.1,2.4);ball(x,y,3.685,U(.012,.034),warm,1,.4,1)
    pts=[(-2.2,-2.8),(-1.5,-2.1),(-.6,-2.3),(.2,-1.6),(1.1,-1.9),(1.6,-1.1),(2.4,-.4)]
    line([(x,y,3.68) for x,y in pts],.008,gold)
    for x,y in pts:ball(x,y,3.67,.055,warm,1,.5,1)
    with wall('back'):
        C(0,-.02,2.35,1.05,.04,'0f1836',48,front=True)
        n=30;out=[(cos(a)*.92,sin(a)*.92+2.35) for a in [pi*.32+i*(pi*1.62)/n for i in range(n+1)]]
        inn=[(cos(a)*.74+.3,sin(a)*.74+2.42) for a in [pi*.29+i*(pi*1.62)/n for i in range(n+1)]]
        for i in range(n):poly([out[i],out[i+1],inn[i+1],inn[i]],-.07,.04,glowing('ffe2a0'))
        text(.32,-.09,2.45,'PAPER',.25,cream,'georgiab');text(.32,-.09,2.16,'MOON',.25,cream,'georgiab')
        for s_ in (-1,1):
            with local(s_*2.25,0):shelving(2.05,3.35,8,'5a3424',lambda j,z,w,h:(bookRow(0,-.15,z,w*.95,['8d2f2a','c9983f','e6d9bd','2d4a7a','5c3a5e','365e58'],.3) if j%3 else [B(-w/2+(i+.5)*w/7,-.15,z+.1,w/7-.03,.24,.2,['c9a66b','e6d9bd'][i%2]) for i in range(7)]),.32,'2e1c17')
    tube((-2.35,2.02,.02),(-2.35,2.25,3.05),.022,gold);tube((-1.9,2.02,.02),(-1.9,2.25,3.05),.022,gold)
    for j in range(10):tube((-2.35,2.04+j*.022,.28+j*.29),(-1.9,2.04+j*.022,.28+j*.29),.016,gold)
    with wall('left'):   # pigeonholes full of rolled songs
        B(-.2,-.17,1.95,3.2,.3,1.7,'5a3424',.01)
        for i in range(12):
            for j in range(6):
                u=-1.7+(i+.5)*.25;z=1.17+(j+.5)*.262
                B(u,-.325,z,.21,.012,.22,'20130f')
                for q in range(rnd.randint(1,3)):C(u+U(-.05,.05),-.34,z-.06+q*.05,.032,.07,pick([bone,'e8d6a8','cfd8d2']),9,front=True)
        text(-.2,-.2,2.95,'SONGS IN THE DRAWER',.17,gold,'georgiai')
    with wall('right'):
        for i in range(3):framed(-1.7+i*1.25,-.05,2.15,.9,1.25,['8d2f2a','c9983f','365e58'][i],['SONG','NO.1','HYMN'][i])
        sconce(-2.35,2.1);sconce(1.45,2.1)
        win(2.45,2.05,1.1,1.8,'16223f','night',(2,2),curtain='7a2f3d')
    persian(.1,-.15,3.4,2.5,'6e2436','d8ab55','1c2b52')
    desk(.1,.85,2.3,.95,'5a3424','365e58',0,.78);typewriter(.1,.7,.81);bankerLamp(-.8,1,.81);bankerLamp(1,1,.81)
    for i in range(4):scaled(pages,-.45+i*.42-(.2 if i<2 else -.1),.95,.81,U(-.3,.3),.55,0,0,4)
    scaled(seat,.1,1.6,0,0,1,'7a2f3d',0,True)
    keyboard(2.75,.1,0,-pi/2,1.75)
    scaled(sofa,-2.55,-1.35,0,pi/2,.68,'7a2f3d');C(-2.2,-.2,.55,.22,.04,'5a3424',20);C(-2.2,-.2,.28,.03,.55,gold,10);mug(-2.2,-.2,.57,cream)
    with local(2.75,-1.75):C(0,0,.25,.03,.5,gold,10);C(0,0,.02,.2,.04,gold,16);ball(0,0,.82,.3,'365e58',n=3);hoop(0,0,.82,.33,.014,gold,True,30)
    flamp(-1.35,-3.95,0,1.7);entry('arch','5a3424','c9983f')
    for x,y,r in ((-.95,-.5,.2),(1.15,-.2,.24),(-1.9,.9,.26)):ball(x,y,2.75+.2*r,r,glowing('ffe9bf'),1,.92,2);tube((x,y,2.9),(x,y,3.68),.006,gold)
def onAir():
    # WDST: cream and signal-red deco air studio with circular lights and a curved desk.
    hull('ead9b5',3.5,'5a1f1c','e8dcc2')
    carpet('5f2320','7a302a',.42,'cross')
    wedges(['b83a2c','d9b98a','8f2a22'],1.15,3,.46,('left','right'))
    wainscot('7a4a2c','d9a45c',1.05,10);trim('7a4a2c',3.5,.14,.12)
    for r,c in ((2.35,'d9c49c'),(1.75,'ead9b5'),(1.15,'b83a2c')):C(.05,-.6,3.5-.03*(3.2-r),r,.07,c,48);hoop(.05,-.6,3.43-.03*(3.2-r)+.02,r,.02,warm,n=48)
    with wall('back'):
        B(-.1,-.04,2.05,3.5,.12,1.35,'7a4a2c',.02);B(-.1,-.105,2.05,3.3,.02,1.15,'16323d')
        for i in range(6):rackUnit(-1.45+i*.54,-.02,1.5,7,0,.42) if i in (0,5) else B(-1.45+i*.54,-.12,1.75,.4,.02,.44,['23546b','1b3c4b'][i%2])
        for i in range(4):B(-.9+i*.53,-.14,2.35,.42,.02,.28,glowing(['ff9d4a','6fd0d8','ffd08a','e86a5a'][i]))
        B(-.1,-.1,3.0,1.6,.16,.36,ink,.04);text(-.1,-.19,3,'ON AIR',.27,coral)
        for s_ in (-1,1):C(s_*.98-.1,-.12,3,.07,.12,coral,14,front=True)
        for i,(n,h) in enumerate((('NASHVILLE',10),('NEW YORK',11),('L.A.',8))):clock(2.45,2.98-i*.75,.24,'b83a2c',h,12,n)
        text(-2.6,-.03,2.75,'98.3',.55,'b83a2c');text(-2.6,-.03,2.4,'WDST',.36,'7a4a2c','georgiab')
        for q in range(3):
            for a in range(9):t=-pi/3+a*pi/12;ball(-2.6+sin(t)*(.35+q*.2),-.03,1.55+cos(t)*(.35+q*.2),.02,gold,n=1)
        beam((-2.75,-.03,1.12),(-2.6,-.03,1.72),.03,'b83a2c');beam((-2.45,-.03,1.12),(-2.6,-.03,1.72),.03,'b83a2c')
        for k in range(4):B(-2.6,-.03,1.2+k*.13,.24-.05*k,.02,.022,'b83a2c')
    # Curved desk facing the visitor
    for i in range(13):
        a=pi+(i-0)*pi/12;x=.05+cos(a)*1.55;y=1.05+sin(a)*1.05
        with local(x,y,0,atan2(sin(a)/1.05,cos(a)/1.55)+pi/2):
            B(0,0,.42,.52,.1,.84,'7a4a2c' if i%2 else '8f5a36');B(0,-.06,.5,.46,.02,.05,gold);B(0,.16,.86,.56,.62,.06,'ead9b5',.012)
    with local(.05,.45,.89):
        B(0,.05,.05,1.2,.5,.1,ink,.02)
        for i in range(10):B(-.5+i*.11,.02,.105,.018,.26,.01,slate);B(-.5+i*.11,U(-.08,.1),.12,.055,.05,.03,[cream,'b83a2c',ochre][i%3]);C(-.5+i*.11,.23,.11,.016,.03,[coral,ice][i%2],8)
    for s_ in (-1,1):
        with local(.05+s_*1.18,.75,.9):
            B(0,0,.05,.52,.46,.1,chrome,.015);C(-.03,0,.115,.19,.025,ink,28);C(-.03,0,.13,.17,.01,shiny,28);C(-.03,0,.137,.06,.006,'b83a2c',16);line([(.2,.16,.13),(.18,-.02,.16),(.07,-.06,.14)],.009,chrome)
    line([(.85,.9,.9),(.85,.9,1.75),(.3,.35,1.95),(.1,.15,1.55)],.018,gun);C(.1,.15,1.42,.075,.24,chrome,16);ball(.1,.15,1.3,.085,'b83a2c');hoop(.1,.15,1.42,.15,.01,gun,True,20)
    scaled(seat,.05,1.45,0,0,1,'b83a2c',0,True)
    with wall('left'):
        for i in range(5):disc(-2.4+i*1.2,2.05,.28,gold if i%2 else shiny,['b83a2c','23546b'][i%2],-.12,'7a4a2c')
    with wall('right'):
        with local(-1.6,0):shelving(2.6,2.35,6,'5a3424',lambda j,z,w,h:(sleeves(z,w,['b83a2c','23546b','d9b98a','365e58','ead9b5'],-.14,.27,.19) if j in (2,3) else bookRow(0,-.15,z,w*.97,['b83a2c','ead9b5','23546b','d9a45c','2b3038'],.31)),.32,'33201a')
        poster(1.25,2.1,.85,1.2,'23546b',cream,'WDST','REQUEST LINE','bars','7a4a2c');poster(2.35,2.1,.85,1.2,'d9a45c',ink,'LIVE','EVERY DAWN','sun','7a4a2c')
    scaled(reels,-2.75,1.1,0,pi/2,.95,0,1,'b83a2c');scaled(reels,-2.75,-.35,0,pi/2,.95,0,1,'23546b')
    scaled(vinylBin,2.7,-1.5,0,-pi/2,.9);scaled(sofa,-2.6,-2.4,0,pi/2,.68,'8f2a22')
    entry('steel','7a4a2c','d9a45c','QUIET',cream)
def bigWheel():
    # 1970s label suite: supergraphic stripes, a bulb-lit wagon wheel, smoked mirrors and shag.
    hull('7a3d1f',3.6,walnut,'4a2717')
    carpet('8a3a1c','a34c25',.3,'dot')
    boards(['6e3b20','7a4425','653419'],0,3.6,.3,('left','right','front'),True)
    cols=['e8b04a','d9742e','b5422a','6e2436']
    for k in ('back','left','right'):   # one ribbon turns through the whole room
        with wall(k) as w:
            for i,c in enumerate(cols):B(0,-.04,1.62-i*.19,w,.03,.185,c)
    for i,c in enumerate(cols):B(-3.0+i*.3+.35,-.85,3.57,.29,6.9,.03,c)
    trim('4a2717',3.6,.16,.1)
    with wall('back'):
        with local(0,-.1,2.18):
            for r,t in ((1.22,.09),(.98,.03)):hoop(0,0,0,r,t,'c9803d' if t>.05 else gold,True,48)
            for i in range(12):
                a=i*tau/12;beam((sin(a)*.2,0,cos(a)*.2),(sin(a)*1.18,0,cos(a)*1.18),.07,'a8622e',.07);ball(sin(a+.26)*1.22,-.11,cos(a+.26)*1.22,.05,warm)
                ball(sin(a)*1.22,-.11,cos(a)*1.22,.05,warm)
            C(0,-.05,0,.34,.14,gold,28,front=True);text(0,-.14,.06,'BIG',.24,'6e2436');text(0,-.14,-.13,'WHEEL',.17,'6e2436')
        for s_ in (-1,1):
            for j in range(2):disc(s_*2.05,2.72-j*.95,.29,gold,['b5422a','365e58'][j],-.05,'4a2717')
            disc(s_*2.85,2.25,.24,chrome,'d9742e',-.05,'4a2717')
    desk(0,1.05,2.6,1,'5a2c17','8a4a22',0,.8);B(0,.5,.42,2,.06,.6,gold)
    for i in range(18):B(-.92+i*.108,.455,.42,.06,.04,.56,'8a4a22')
    telephones(-.85,1.05,.83,'d9742e');scaled(pages,.1,1,.83,.1,.7,0,0,5);B(.85,.95,.93,.34,.08,.14,gold,.01);text(.85,.9,.93,'BOSS',.09,ink)
    C(.45,1.3,.9,.12,.12,gloss('365e58'),20);scaled(seat,0,1.85,0,0,1.12,'4a2717',0,True)
    # Conversation pit and bar
    scaled(sofa,-2.5,-.55,0,pi/2,.88,'d9742e');C(-1.55,-.55,.3,.42,.05,gloss('4a2717'),28);C(-1.55,-.55,.15,.12,.3,gold,16);C(-1.62,-.5,.4,.13,.14,glass,14);scaled(pages,-1.45,-.7,.33,.4,.4,0,0)
    with local(2.85,-.55,0,-pi/2):
        B(0,.12,.52,2.3,.5,1.04,'5a2c17',.03);B(0,.06,1.07,2.5,.66,.07,gloss('4a2717'),.02)
        for i in range(12):B(-1.05+i*.19,-.15,.52,.15,.05,.84,'d9742e' if i%2 else 'e8b04a',.02)
        bottles(-.55,.1,1.1,7);bottles(.6,.15,1.1,5);[C(.05+i*.12,-.05,1.15,.035,.1,glass,10) for i in range(3)]
        for i in (-1,0,1):barstool(i*.7,-.62,'e8b04a',gold,.7)
    with wall('left'):
        for i in range(4):disc(-2.1+i*1.15,2.55,.3,gold,cols[i],-.05,'4a2717')
    with wall('right'):
        for i in range(5):
            for j in range(3):B(-1.55+i*.56,-.05,2.05+j*.46,.5,.02,.4,gloss('5e4a3c'),.0);B(-1.55+i*.56,-.065,2.05+j*.46,.44,.01,.34,metal('9c7f63',.12))
    entry('panel','5a2c17','c9803d')
    with wall('front'):
        for s_ in (-1,1):poster(s_*1.9,2.35,.95,1.25,cols[1 if s_>0 else 3],cream,'BIG WHEEL','NASHVILLE 1974','rings','4a2717');sconce(s_*2.8,2.3)
    for x,y,z in ((-1.55,-.55,2.35),(-1.95,-.25,2.65),(-1.3,-.95,2.75),(2.3,-1.2,2.35),(2.3,.1,2.35)):pendant(x,y,z,3.55,gold,'globe',.24)
    cornerPlant(2.9,1.9,1);cornerPlant(-2.9,1.75,1.05);cornerPlant(-2.7,-2.45,.8)
    acoustic(2.95,-2.35,0,-1.2,'b5422a')
def hardCountry():
    # Contemporary label: board-formed concrete, black steel, a cyan data wall and a neon steer.
    hull('8f9496',3.9,'4b5054','23282c',{'right':'1b2024'})
    slabFloor(gloss('6e7477'),'55595c',1.72)
    for k in ('back','left','front'):
        with wall(k) as w:
            for i in range(5):
                for j in range(3):
                    x=(i+.5)*w/5-w/2;z=.65+j*1.3;B(x,-.008,z,w/5-.015,.02,1.285,pick(['969b9d','8b9092','a0a5a6']))
                    for a in (-1,1):
                        for b_ in (-1,1):C(x+a*w*.075,-.02,z+b_*.45,.022,.012,'5c6164',8,front=True)
    duct(-2.6,3.45,chrome);duct(.9,3.55,chrome,.15)
    for i in range(3):B(-3.3+1.2+i*2.2,-.85,3.72,.1,6.9,.16,gun)
    for x in (-1.6,1.7):B(x,-.85,3.3,.05,6,.05,gun);B(x,-.85,3.27,.035,5.9,.02,cool)
    with wall('back'):   # live chart wall
        for i in range(6):
            for j in range(3):B(-2.6+i*1.04,-.05,1.35+j*.72,1.02,.08,.7,ink);B(-2.6+i*1.04,-.095,1.35+j*.72,.99,.012,.67,'0d2a33')
        for i in range(34):
            h=.15+.95*abs(sin(i*.42)+.45*sin(i*1.3))/1.45;B(-3+i*.182,-.108,1.05+h/2,.11,.01,h,glowing('2fd3d8') if i%5 else glowing('ffb03a'))
        text(-1.5,-.11,2.92,'HARD COUNTRY',.36,white);text(1.85,-.11,2.9,'#1',.6,glowing('ffb03a'))
        line([(-3+i*.3,-.12,2.2+.22*sin(i*.7)+.012*i) for i in range(21)],.012,neon('ff4295'))
        for i in range(3):text(1.95,-.11,2.42-i*.19,['STREAMS 41M','RADIO +12','TOUR 38'][i],.12,ice,'bahnschrift')
    with wall('right'):   # neon steer skull
        for i in range(48):B(-3.4+i*.143,-.03,1.95,.07,.06,3.9,'2a3136')
        c='ff3834';y=-.12
        neonLine([(-.28,2.55),(-.5,2.62),(-.9,2.66),(-1.25,2.85),(-1.35,3.15)],c,.022,y);neonLine([(.28,2.55),(.5,2.62),(.9,2.66),(1.25,2.85),(1.35,3.15)],c,.022,y)
        neonLine([(-.28,2.55),(-.2,2.2),(-.13,1.75),(0,1.62),(.13,1.75),(.2,2.2),(.28,2.55),(0,2.68),(-.28,2.55)],'fff2c2',.02,y)
        for s_ in (-1,1):neonRing(s_*.13,2.32,.055,c,y,16,.012)
        for s_ in (-1,1):disc(s_*2.3,2.35,.33,chrome,'2fd3d8',-.07)
    with wall('left'):
        for i in range(5):poster(-2.3+i*1.12,2.25,.85,1.25,['1b2024','d8402f','e9e4d8','2fa5ab','e19c33'][i],[cream,cream,ink,ink,ink][i],['MUDTOWN','JUNE ELLIS','LOUD','DIESEL','WIDE OPEN'][i],'OUT NOW',['boot','star','bars','rings','sun'][i],None)
        for i in range(5):C(-2.3+i*1.12,-.18,3.12,.05,.14,ink,12)
    # Glass meeting table and slung chairs
    B(-.05,.75,.74,2.7,1.05,.035,metal('2d5058',.12),.01)
    for s_ in (-1,1):
        for y in (.35,1.15):tube((-.05+s_*1.15,y,0),(-.05+s_*.95,.75,.73),.025,gun)
    for i in range(3):B(-.85+i*.8,.65,.765,.36,.24,.018,chrome,.005);B(-.85+i*.8,.8,.89,.36,.012,.23,ink,rot=(-.2,0,0));B(-.85+i*.8,.79,.89,.32,.012,.19,ice,rot=(-.2,0,0))
    for x in (-.85,-.05,.75):
        with local(x,1.7,0,0,.95):B(0,0,.45,.5,.5,.07,ink,.02);B(0,.24,.82,.5,.06,.62,ink,.02);C(0,0,.22,.025,.42,chrome);[beam((0,0,.05),(dx*.28,dy*.28,.04),.03,chrome) for dx,dy in ringverts(5)]
    with local(-2.55,-1.15,0,pi/2):
        for u in (-.62,.62):
            B(u,0,.36,1.02,.85,.16,'6b2f22',.04);B(u,.36,.7,1.02,.14,.62,'6b2f22',.04,rot=(-.18,0,0))
            for q in range(3):
                for p in range(3):ball(u+(q-1)*.3,-.2+p*.2,.445,.014,'3f1a13',n=1)
            for s_ in (-1,1):tube((u+s_*.46,-.38,0),(u+s_*.46,.42,.55),.018,chrome)
    B(-1.5,-1.15,.22,.7,1,.32,'7d8385',.01);scaled(pages,-1.5,-1.05,.39,.4,.5,0,0)
    B(2.75,1.75,.95,.75,.7,1.9,ink,.01)
    for j in range(14):B(2.75,1.395,.2+j*.125,.64,.012,.1,'2a3136');[C(2.52+q*.07,1.385,.2+j*.125,.012,.012,[ice,lemon,ice,coral][(j+q)%4],6,front=True) for q in range(4)]
    B(2.75,-1.8,.45,.8,1.8,.9,ink,.01);B(2.75,-1.8,.92,.9,1.9,.05,'969b9d');C(2.7,-1.4,1.02,.09,.18,chrome,16);[C(2.6,-1.9-i*.13,.99,.04,.09,cream,12) for i in range(3)]
    cornerPlant(-2.85,1.85,1.15);cornerPlant(-2.85,-3.2,.9);entry('steel','23282c','2a3136','A & R',ice)
def bookingLine():
    # Phone room: pistachio paint, route map, rotary phones, cork, carbon paper and city clocks.
    hull('b9c79a',3.3,'5d5a48','ecebdc')
    checkFloor('d9d2b8','8f9f7c',.46);beadboard('e9e2c8','8a6a42',1.05)
    trim('8a6a42',3.3,0,.08);gridCeiling('ecebdc','c9c8b8',3.3)
    with wall('back'):
        routeMap(-.35,-.05,1.98,3.1,1.45)
        for i,(n,h,m) in enumerate((('MEMPHIS',9,15),('AUSTIN',9,15),('NEW YORK',10,15),('L.A.',7,15))):clock(-1.55+i*.82,2.95,.17,'2b3038',h,m)
        B(2.42,-.03,1.95,1.6,.05,1.45,'8a6a42');B(2.42,-.06,1.95,1.48,.02,1.33,'c49a62')
        for i in range(16):B(1.9+(i%4)*.34,-.078,2.42-(i//4)*.32,.24,.008,.24,pick([bone,'f3d98a','cfe0d8','eab7a0']),rot=(0,U(-.15,.15),0));ball(1.9+(i%4)*.34,-.09,2.52-(i//4)*.32,.014,red,n=1)
        line([(1.9,-.1,2.52),(2.58,-.1,2.2),(2.24,-.1,1.88),(2.92,-.1,1.56)],.005,red)
        text(-2.65,-.02,2.35,'BOOKING',.26,'35513d');text(-2.65,-.02,2.05,'LINE',.36,'b5472f');telephones(-2.65,-.17,1.46,'b5472f');B(-2.65,-.17,1.44,.5,.34,.04,'8a6a42')
    for i,(x,c) in enumerate(((-1.25,'b5472f'),(1.35,'2b3038'))):   # facing desks
        desk(x,.95,1.7,.8,'6f7d62','8a6a42',0,.76)
        telephones(x-.5,.95,.79,c);telephones(x+.05,1.05,.79,['35513d','d9a441'][i]);scaled(pages,x+.5,.85,.79,.2,.5,0,0,6)
        bankerLamp(x+.65,1.15,.79);scaled(seat,x,1.7,0,0,.95,'8a4a2a',0,True);mug(x+.22,.72,.79,cream)
        with local(x-.05,.72,.79):C(0,0,.05,.05,.1,gun,14)
    with wall('left'):   # letterpress show posters, floor to rail
        T=[('TULSA','star'),('MACON','guitar'),('BOISE','boot'),('RENO','sun'),('WACO','bars'),('MOBILE','rings')]
        for i in range(12):
            t,a=T[i%6];poster(-1.85+(i%6)*.9,(2.6 if i<6 else 1.62),.8,.92 if i<6 else .82,['e8c060','b5472f','e9e2c8','35513d','23546b','d9742e'][(i*5+i//6)%6],[ink,cream,'b5472f',cream,cream,ink][(i*5+i//6)%6],t,'SOLD OUT' if i%3==0 else 'ON SALE',a,None)
    with wall('right'):
        B(-.6,-.05,2.0,3.1,.08,1.75,'8a6a42');B(-.6,-.095,2.0,2.95,.02,1.6,'f2efe0');text(-.6,-.11,2.68,'WEEK OF THE 14TH',.17,'b5472f','georgiab')
        for i in range(6):
            B(-1.9+i*.52,-.108,1.92,.008,.006,1.28,'8f9f7c')
            for j in range(5):
                if (i*3+j*2)%4:B(-1.64+i*.52 if i<5 else .7,-.112,2.42-j*.26,.4,.006,.17,['e8c060','b9d3cf','eab7a0','cfe0a8'][(i+j)%4]);text(-1.64+i*.52 if i<5 else .7,-.118,2.42-j*.26,['TX','GA','OK','FL','NY'][j],.1,ink)
        for j in range(5):B(-.6,-.108,2.54-j*.26,2.7,.006,.008,'8f9f7c')
    for i in range(5):filing(3.08,1.95-i*.5,['6f7d62','5f6d55'][i%2],-pi/2,3)
    B(3.05,.95,1.07,.6,2.5,.03,'8a6a42');fern(3.05,1.7,1.15,.35);[B(3.05,.2+i*.3,1.17,.3,.22,U(.12,.22),pick([bone,'c49a62'])) for i in range(4)]
    scaled(sofa,-2.6,-1.35,0,pi/2,.8,'8a4a2a');radiator(-3.05,.6,pi/2,10);cornerPlant(-1.5,-3.9,.7)
    B(2.8,-2.5,.42,.7,1.1,.84,'8a6a42',.01);C(2.75,-2.3,.98,.12,.28,chrome,16);C(2.75,-2.3,1.13,.09,.04,ink,16);[C(2.7,-2.75-i*.1,.89,.035,.08,cream,10) for i in range(3)]
    B(2.75,-1.45,.45,.4,.4,.9,'d8d5c4',.02);C(2.75,-1.45,1.12,.17,.42,glass,18);C(2.75,-1.45,1.35,.06,.06,cool,12)
    entry('glass','8a6a42','e9e2c8','AGENTS')
def chapel():
    # Smokehouse: a converted chapel, stained glass, organ pipes, trusses and pews used as gobos.
    tall=4.6;hull('e9e1cd',tall,'3f281c','5a3a26',{})
    planksFloor(['6b4329','75492d','5f3b24','7e5233'],.26)
    boards(['ece5d2','e4dcc6','f0eada'],1.15,tall,.19);beadboard('4a6157','7e5233',1.15)
    trim('5f3b24',tall,.16,0)
    for y in (-3.6,-1.85,-.1,1.65):   # hammerbeam trusses
        B(.05,y,4.42,6.7,.2,.24,'5f3b24')
        for s_ in (-1,1):
            x=.05+s_*3.2;B(x,y,2.3,.2,.22,4.6,'5f3b24');B(x-s_*.55,y,3.35,1.1,.18,.18,'5f3b24')
            pr=(x,y,2.35)
            for k in range(1,6):
                a=k*pi/10;p=(x-s_*1.0*(1-cos(a)),y,2.35+1.0*sin(a));beam(pr,p,.13,'6b4329',.14);pr=p
            tube((x-s_*1.02,y,3.4),(x-s_*1.02,y,4.4),.05,'6b4329',10)
            C(x-s_*1.02,y,3.22,.07,.12,gold,10)
    glassA=['c8372d','e8a63a','2f7fa8','3f9a6b','7a4a9a'];glassB=['2f7fa8','e8c860','c8372d','2f5f9a']
    with wall('back'):
        archWindow(0,2.75,1.7,2.7,'4a3020',glassA)
        for s_ in (-1,1):   # organ cases
            B(s_*2.05,-.22,.75,1.9,.44,1.5,'5f3b24',.02);B(s_*2.05,-.46,1.5,2,.06,.1,gold)
            for i in range(11):
                k=abs(i-5);h=2.55-.17*k;C(s_*2.05+(i-5)*.165,-.27,1.55+h/2,.066,h,metal('d6b15e',.25),14);C(s_*2.05+(i-5)*.165,-.34,1.78,.03,.05,ink,8,front=True)
            for i in range(3):B(s_*2.05+(i-1)*.6,-.455,.72,.5,.03,1,'7e5233');C(s_*2.05+(i-1)*.6,-.475,.95,.13,.02,gold,16,front=True)
    for k,g in (('left',glassB),('right',glassA)):
        with wall(k):
            for u in ((-.1,1.65) if k=='left' else (-1.85,-.1)):archWindow(u,2.35,1,2,'4a3020',g)
    B(.05,1.55,.07,3.2,1.6,.14,'5f3b24');B(.05,.74,.12,3.2,.03,.04,gold);persian(.05,1.5,2.6,1.3,'7a2a26','d8ab55','1f3f4f')
    scaled(drum,.05,1.55,.15,0,.92,c='7a2a26')
    keyboard(-2.6,.55,0,pi/2,1.7);mic(.95,.35,0,1.5)
    for s_,ys in ((-1,(-1.2,)),(1,(-.45,-1.35))):   # pews turned to face centre
        for y in ys:
            with local(s_*2.35,y,0,-s_*pi/2*0):
                B(0,0,.44,1.5,.44,.06,'7e5233',.012);B(0,-.2,.75,1.5,.05,.62,'7e5233',.012);[B(q*.75,-.02,.5,.07,.52,1,'5f3b24',.02) for q in (-1,1)];B(0,.05,.49,1.36,.36,.05,'7a2a26',.02)
    amp(1.75,1.6,0,-.3,'7e5233','c9b58c',.7,.62);acoustic(1.65,.5,0,-.35,'a8562a');goboPanel(2.85,.75,-1.1,'5f3b24','4a6157',1.1,1.35)
    ringLamp(.05,-1.7,2.95,4.35,.85,gun,14);ringLamp(.05,.95,3.15,4.35,.55,gun,10)
    for x in (-1.25,1.35):
        C(x,1.05,.6,.02,1.2,gold,10);C(x,1.05,.03,.16,.05,gold,14);[(C(x+q*.13,1.05,1.24,.03,.16,cream,8),ball(x+q*.13,1.05,1.36,.022,warm,1,1.8,1)) for q in (-1,0,1)];B(x,1.05,1.15,.34,.03,.02,gold)
    entry('arch','7a2a26','5f3b24',h=2.7,w=1.4)
    with wall('front'):
        for s_ in (-1,1):disc(s_*1.7,2.2,.32,gold,'7a2a26',-.03,'5f3b24')
        text(0,-.05,3.35,'SMOKEHOUSE',.36,'5f3b24','georgiab')
def secondChance():
    # Pawn shop: caged counter, crowded glass cases, tube televisions and hand-painted offers.
    hull('c9b25c',3.3,'4f4a3a','d8d2b8')
    checkFloor('b8a883','6e6752',.5);boards(['c9b25c','c1a952','d0ba68'],0,3.3,.32);gridCeiling('d8d2b8','a8a288',3.3,((-1.6,-2.6),(1.7,-2.6),(.05,.3)))
    with wall('back'):
        B(0,-.05,2.95,4.4,.12,.52,'8d2f2a',.02);text(0,-.125,2.95,'SECOND CHANCE',.4,lemon)
        with local(-1.75,0):shelving(2.9,2.55,4,'6b5a3a',lambda j,z,w,h:[crt(-w/2+(i+.5)*w/4,-.2,z,0,.8,pick(['6b4a33','2b3038','8a8470']),pick(['6fb7c9','9ad0a0','d98a5a'])) if j in (1,2) else B(-w/2+(i+.5)*w/4,-.18,z+.13,.5,.24,.26,pick(['2b3038','8d2f2a','8a8470','365e58']),.02) for i in range(4)],.42,'4a3e28')
        for i in range(4):hungGuitar(.35+i*.8,1.38,['c98236','8d2f2a','e6d2a0','2b3038'][i],i%2==1,.6)
        B(1.55,-.05,2.46,3.2,.08,.08,'6b5a3a')
    def case(x,y,w,a,kind):
        with local(x,y,0,a):
            B(0,0,.3,w,.55,.6,'6b4a2c',.01);B(0,0,.62,w,.55,.03,'7a2f3d');B(0,.26,.8,w,.02,.36,'2a3a3c')
            for s_ in (-1,1):B(s_*w/2,0,.8,.025,.55,.4,chrome);B(0,s_*.265,.99,w,.025,.025,chrome)
            tube((-w/2,-.26,.64),(-w/2,-.26,1),.012,chrome);tube((w/2,-.26,.64),(w/2,-.26,1),.012,chrome);B(0,.2,.97,w-.1,.03,.02,cool)
            for i in range(int(w/.17)):
                u=-w/2+.12+i*.17
                if kind=='gold':
                    C(u,-.05,.68,.045,.07,bone,10);hoop(u,-.05,.72,.05,.008,gold,n=12);hoop(u,.12,.66,.035,.007,chrome,n=10)
                elif kind=='camera':
                    if i%2==0:B(u+.05,0,.71,.2,.12,.14,ink,.01);C(u+.05,-.09,.71,.05,.08,chrome,14,front=True);B(u+.05,0,.8,.07,.08,.04,chrome)
                else:B(u,-.02,.665,.12,.3,.05,pick([red,teal,ochre,bone,blue]),.006)
    case(-2.75,-.35,2,pi/2,'camera');case(-2.75,-2.25,1.6,pi/2,'tapes')
    # Barred cashier
    with local(2.45,.35,0,-pi/2):
        B(0,0,.52,2.9,.6,1.04,'6b4a2c',.012);B(0,-.02,1.07,3,.72,.06,'8a6a42')
        for i in range(8):B(-1.25+i*.357,-.32,.52,.3,.03,.78,'7d5a36')
        for i in range(25):tube((-1.44+i*.12,-.2,1.1),(-1.44+i*.12,-.2,2.35),.011,gun,6)
        for z in (1.1,1.72,2.35):B(0,-.2,z,3,.04,.04,gun)
        B(.1,-.21,1.3,.62,.05,.36,'2a2f2a');B(.1,-.23,2.55,2,.06,.34,'365e58');text(.1,-.27,2.55,'LOANS',.26,lemon)
        with local(-.9,.02,1.1):B(0,0,.16,.42,.34,.32,metal('8a6a3a'),.03);B(0,-.05,.38,.34,.1,.14,gold);[C(-.12+q*.08,-.18,.12+.06*p,.02,.03,bone,8,front=True) for q in range(4) for p in range(2)]
    with wall('right'):
        poster(.75,2.05,1,1.1,'e8c060','8d2f2a','WE BUY','GOLD  SILVER  STRINGS','star','6b5a3a');poster(1.8,2.05,1,1.1,'365e58',cream,'NO LEMONS','ALL SALES FINAL','sun','6b5a3a')
        clock(-2.55,2.55,.24,ink,5,40)
    B(2.8,2.05,.55,.8,.75,1.1,gun,.03);C(2.8,1.655,.62,.13,.05,chrome,20,front=True);[beam((2.8,1.62,.62),(2.8+cos(q*tau/3)*.17,1.62,.62+sin(q*tau/3)*.17),.022,chrome) for q in range(3)]
    with wall('left'):
        for i in range(1,6):
            u=-2.6+i*1.02;B(u,-.05,2.6,.05,.1,.05,gun)
            if i%3==0:hoop(u,-.09,2.28,.31,.022,ink,True,28);[beam((u,-.09,2.28),(u+cos(q*pi/4)*.3,-.09,2.28+sin(q*pi/4)*.3),.008,chrome) for q in range(8)]
            elif i%3==1:hungGuitar(u,1.72,['2f6470','8d2f2a'][i//3],True,.52)
            else:C(u,-.1,2.15,.16,.1,bone,24,front=True);hoop(u,-.16,2.15,.165,.014,chrome,True,24);B(u,-.1,2.5,.05,.05,.55,walnut);C(u,-.15,2.15,.02,.03,ink,8,front=True)
        B(1.55,-.03,1.35,.9,.03,.42,'f1e6cb');text(1.55,-.055,1.35,'CASH TODAY',.15,'8d2f2a')
    scaled(speaker,-1.95,1.75,0,0,.95);scaled(speaker,-1.95,1.75,.86,0,.8);amp(-1.15,1.95,0,0);amp(-1.12,1.95,.53,0,'2b3038','8a8470',.55,.42)
    scaled(drum,1.1,1.75,0,-.15,.78,c='365e58');acoustic(-.25,1.95,0,0,'e6d2a0')
    with local(2.75,-2.0,0,-pi/2-.1):   # bicycle
        for s_ in (-1,1):hoop(s_*.52,0,.34,.32,.02,ink,True,28);[beam((s_*.52,0,.34),(s_*.52+cos(q*pi/5)*.31,0,.34+sin(q*pi/5)*.31),.005,chrome) for q in range(10)]
        for p,q in (((-.52,.34),(-.2,.82)),((-.2,.82),(.36,.8)),((.36,.8),(.52,.34)),((0,.32),(.36,.78)),((0,.32),(-.2,.82)),((-.52,.34),(0,.32))):tube((p[0],0,p[1]),(q[0],0,q[1]),.018,gloss('b5472f'),8)
        B(-.22,0,.92,.24,.13,.05,ink,.02);tube((.36,-.22,.98),(.36,.22,.98),.014,chrome)
    scaled(vinylBin,1.25,-.9,0,0,.7);entry('steel','6b5a3a','8d2f2a','THANK YOU')
    with wall('front'):
        for s_ in (-1,1):
            win(s_*2.05,1.75,1.4,1.45,'6b5a3a','day',(1,0))
            for i in range(9):B(s_*2.05+(i-4)*.16,-.14,1.75,.018,.02,1.5,gun)
def sideB():
    # Modern record shop: terrazzo, peach arches, sleeve wall, listening bar and a mirror ball.
    hull('f0c3a4',3.6,'d8d0c4','20474c',{'back':'1f5f63'})
    slabFloor(gloss('e6dfd3'),'c9a45c',1.72,['1f5f63','e8725a','e8b04a','2b3038','c98a9a'])
    trim('1f5f63',3.6,.12,.1)
    for i in range(7):   # concentric grooves overhead
        hoop(.05,-.7,3.55,.5+i*.32,.03,['e8725a','e8b04a','f0e6d6'][i%3],n=48)
    with wall('back'):
        for r,c in ((1.5,'e8725a'),(1.24,'e8b04a'),(.98,'f0e6d6'),(.74,ink)):C(0,-.03-(1.5-r)*.03,2.02,r,.03,c,56,front=True)
        for q in range(4):hoop(0,-.075,2.02,.36+q*.1,.004,slate,True,40)
        C(0,-.075,2.02,.28,.03,'e8725a',28,front=True);text(0,-.1,2.06,'SIDE B',.17,cream)
        neonRing(0,2.02,1.56,'ff4295',-.07,56,.016)
        for s_ in (-1,1):
            for i in range(3):
                for j in range(5):
                    u=s_*(1.95+i*.5);z=.72+j*.5;c=['e8725a','e8b04a','2b3038','f0e6d6','c98a9a','4f9a94'][(i*2+j*3)%6];d=['f0e6d6','1f5f63','e8725a','2b3038'][(i+j)%4]
                    B(u,-.05,z-.225,.46,.1,.02,'d9b98a');B(u,-.05,z,.41,.02,.41,c,rot=(-.06,0,0))
                    if (i+j)%3==0:C(u,-.068,z,.13,.01,d,20,front=True)
                    elif (i+j)%3==1:B(u,-.068,z-.05,.3,.01,.14,d)
                    else:B(u,-.068,z,.2,.01,.2,d,rot=(0,pi/4,0))
    for k in ('left','right'):
        with wall(k):
            for u in (-2.15,0,2.15):   # arched niches
                B(u,-.03,1.05,1.5,.05,2.1,'1f5f63' if k=='left' else 'e8725a');C(u,-.03,2.1,.75,.05,'1f5f63' if k=='left' else 'e8725a',36,front=True)
                for i in range(15):a=i*pi/14;ball(u+cos(a)*.79,-.05,2.1+sin(a)*.79,.026,warm,n=1)
    with wall('left'):   # listening stations
        for u in (2.15,):
            B(u,-.25,.93,1.2,.5,.05,'d9b98a',.01);B(u,-.25,.99,.46,.36,.07,ink,.01);C(u-.04,-.25,1.035,.15,.015,shiny,28);C(u-.04,-.25,1.045,.05,.006,'e8b04a',14);line([(u+.17,-.12,1.04),(u+.15,-.26,1.07),(u+.06,-.32,1.05)],.008,chrome)
            hoop(u,-.1,1.85,.12,.018,'f0e6d6',True,20);[B(u+s_*.13,-.1,1.8,.045,.07,.12,ink,.012) for s_ in (-1,1)];C(u,-.05,2.0,.02,.1,gold,8,front=True);text(u,-.07,2.42,['LISTEN','CLOSE','TWICE'][int(u/2.15)+1],.19,cream)
            C(u,-.85,.3,.18,.6,'e8b04a',20);C(u,-.85,.63,.2,.06,'1f5f63',20)
    def bin_(x,y,a=0):
        with local(x,y,0,a):
            for s_ in (-1,1):B(s_*.62,0,.3,.05,.62,.6,'d9b98a')
            B(0,0,.62,1.3,.72,.08,'e9d2ac',.01);B(0,-.36,.76,1.3,.03,.24,'e9d2ac');B(0,.36,.76,1.3,.03,.24,'e9d2ac')
            for c in range(3):
                for i in range(10):B(-.42+c*.42,-.29+i*.06,.84,.37,.016,.36,pick(['e8725a','1f5f63','e8b04a','2b3038','f0e6d6','c98a9a','4f9a94']),rot=(.2,0,0))
                B(-.42+c*.42,-.385,.78,.3,.012,.13,'1f5f63');text(-.42+c*.42,-.395,.78,pick(['SOUL','TWANG','BLUES','LOCAL','GOSPEL']),.075,cream)
    bin_(-1.2,.75);bin_(1.05,.75);bin_(-1.45,-.75);bin_(1.25,-.75)
    with local(-2.6,-2.95,0,pi/2):   # checkout
        B(0,0,.5,2,.62,1,'20474c',.02);B(0,0,1.03,2.1,.74,.06,'e9d2ac',.012)
        for i in range(17):C(-.92+i*.115,-.32,.5,.05,.92,'2a6c70',10)
        B(-.4,0,1.22,.36,.03,.26,ink,rot=(-.2,0,0));B(-.4,-.02,1.22,.32,.02,.22,ice,rot=(-.2,0,0));[B(.4+q*.03,0,1.1+q*.012,.32,.32,.01,pick(['e8725a','e8b04a'])) for q in range(5)]
    with wall('right'):
        for u,t in ((-2.15,'NEW'),(0,'USED')):
            text(u,-.07,2.42,t,.26,cream)
            for j in range(3):
                B(u,-.12,.95+j*.46,1.3,.18,.03,'d9b98a');with_at(u,sleeves,.97+j*.46,1.25,['f0e6d6','1f5f63','e8b04a','2b3038'],-.12,.32,.4)
    ball(.05,-.7,2.95,.26,chrome,n=3);tube((.05,-.7,3.2),(.05,-.7,3.58),.008,ink)
    for z in range(-3,4):
        r=.262*cos(z*.4);[B(.05+cos(q*tau/16)*r,-.7+sin(q*tau/16)*r,2.95+.262*sin(z*.4),.055,.055,.055,metal(pick(['e6eef2','b9c6cc','f4dcc0']),.1),rot=(0,0,q*tau/16)) for q in range(16)]
    for x,y in ((-1.3,.7),(1.15,.7),(-2.35,-2.95)):pendant(x,y,2.4,3.5,'e8725a','dome',.2)
    cornerPlant(2.9,2.1,.9);entry('glass','1f5f63','e8725a','FLIP IT')
def unionDepot():
    # Waiting hall: limestone arches, vault ribs, departure board, brass wickets and long benches.
    tall=4.7;stone=['ded2b8','d5c8ac','e4dac2']
    hull('d9ccb0',tall,'5a5648','2f5d56')
    checkFloor(gloss('e8dfca'),gloss('3b4a45'),.62)
    for k in ALL:
        with wall(k) as w:
            for j in range(15):
                x=-w/2-(j%2)*.35
                while x<w/2:
                    lo=max(x,-w/2);hi=min(x+.7,w/2)
                    if hi-lo>.05:B((lo+hi)/2,-.012,.15+j*.3+.0,hi-lo-.012,.026,.288,pick(stone))
                    x+=.7
            B(0,-.05,.95,w,.1,.1,'2f5d56');B(0,-.03,.47,w,.06,.9,'3f7067')
    trim('c4b48f',tall,.2,.2)
    for y in (-3.7,-1.8,.1,2.0):   # segmental ceiling ribs
        pr=(-3.3,y,3.5)
        for k in range(1,17):
            a=pi*k/16;p=(.05-3.35*cos(a),y,3.5+1.1*sin(a));beam(pr,p,.16,'c4b48f',.2);pr=p
        for s_ in (-1,1):B(.05+s_*3.25,y,1.75,.24,.34,3.5,'c4b48f');B(.05+s_*3.2,y,3.4,.34,.44,.18,gold)
        for k in range(1,8):a=pi*k/8;ball(.05-3.2*cos(a),y-.12,3.42+1.05*sin(a),.035,warm,n=1)
    with wall('back'):
        for s_,t in ((-1,'TICKETS'),(1,'BAGGAGE')):   # arched wickets
            u=s_*2.05;B(u,-.05,1.55,1.75,.12,1.5,'2f5d56');C(u,-.05,2.3,.875,.12,'2f5d56',36,front=True);B(u,-.12,1.6,1.45,.02,1.2,warm);C(u,-.12,2.2,.72,.02,warm,36,front=True)
            for i in range(9):tube((u-.64+i*.16,-.16,1.1),(u-.64+i*.16,-.16,2.2+.6*sqrt(max(0,1-((i-4)/4.6)**2))),.014,gold,8)
            for z in (1.1,1.75,2.2):B(u,-.16,z,1.45,.04,.045,gold)
            B(u,-.3,1.02,1.9,.6,.09,'6e4a2e',.012);B(u,-.2,.5,1.7,.36,.95,'5a3b25',.01)
            for i in range(4):B(u+(i-1.5)*.4,-.39,.5,.33,.03,.7,'7a5334')
            B(u,-.1,3.35,1.5,.1,.3,'2f5d56');text(u,-.16,3.35,t,.21,cream,'georgiab')
        clock(0,3.55,.5,gold,8,50);B(0,-.06,2.25,1.7,.14,1.55,ink,.02);text(0,-.14,2.88,'DEPARTURES',.15,lemon)
        for i,(t,c,p) in enumerate((('8:50','MEMPHIS','1'),('9:15','ATLANTA','3'),('10:05','CHICAGO','2'),('11:30','AUSTIN','4'),('12:10','ST LOUIS','1'))):
            z=2.65-i*.21;B(0,-.135,z,1.55,.01,.17,'232c33');text(-.55,-.145,z,t,.12,cream,'courbd');text(.05,-.145,z,c,.12,cream,'courbd');text(.66,-.145,z,p,.12,lemon,'courbd')
    def benchLong(x,y,L):
        for s_ in (-1,1):
            with local(x+s_*.27,y,0,s_*pi/2):
                for k in range(4):B(0,-.2+k*.115,.44,L,.1,.045,'8a5a36')
                for k in range(5):B(0,.25,.56+k*.11,L,.04,.095,'8a5a36')
                for u in (-L/2,0,L/2):B(u,0,.3,.07,.52,.6,'5a3b25',.012);B(u,-.05,.64,.09,.46,.05,gold)
        B(x,y,1.13,.14,L,.05,'5a3b25')
    benchLong(-1.75,-.45,2.4);benchLong(1.85,-.45,2.4)
    for s_ in (-1,1):C(.05+s_*1.8,-1.95,.9,.035,1.8,gold,10);C(.05+s_*1.8,-1.95,.03,.18,.06,gold,16);ball(.05+s_*1.8,-1.95,1.92,.16,warm)
    # luggage barrow
    with local(2.8,1.0,0,pi/2+.05):
        B(0,0,.3,1.4,.62,.05,'8a5a36');[hoop(s_*.45,-.33,.16,.15,.025,gun,True,18) for s_ in (-1,1)];line([(-.7,-.28,.32),(-.7,-.28,1.25),(-.7,.28,1.25),(-.7,.28,.32)],.022,gold)
        for x,y,z,w,h,c in ((-.3,0,.33,.7,.42,'7a3b2c'),(.4,0,.33,.6,.34,'2f5d56'),(-.25,0,.75,.58,.3,'c9983f'),(.38,0,.67,.5,.26,'5c4a3a')):
            B(x,y,z+h/2,w,.44,h,c,.03);[B(x+q*w*.3,y,z+h/2,.04,.455,h+.01,'d9b98a') for q in (-1,1)];B(x,y-.23,z+h*.62,.14,.03,.04,gold)
    with wall('left'):
        routeMap(-.9,-.05,2.2,2.1,1.35)
    with wall('right'):
        for u in (-1.9,.05):win(u,2.35,1.3,2,'2f5d56','dusk',(3,3));
        for u in (-.93,):poster(u,2.1,.5,1.0,'e8c060',ink,'RAIL','UNION DEPOT','bars',gold)
    with local(-2.75,-2.75,0,pi/2):B(0,.1,1.05,.85,.75,2.1,'6e4a2e',.02);B(0,-.25,1.25,.65,.06,1.5,glass);B(0,-.29,2.0,.7,.04,.2,warm);text(0,-.32,2,'PHONE',.13,ink);[B(q*.36,-.28,1.05,.07,.05,2,gold) for q in (-1,1)]
    entry('glass','5a3b25','c4b48f','TO TRAINS',lemon,1.5,2.5)
    pendant(.05,-2.2,3.65,4.6,gold,'globe',.34)
def freight():
    # 1990 loading floor: corrugated steel, hazard paint, dock doors, racks and a chain hoist.
    tall=4.3;hull('7d8a8c',tall,'5c5a55','4a5053',{'back':'8a4a35'})
    slabFloor('85827a','5f5d57',2.2,['77746c','92908a'])
    ribs(['7d8a8c','748183','87959a'],0,tall,('left','right','front'),.2)
    brickwork(['8a4a35','7d4230','96543c','a05e44'],0,tall,('back',),.36,.125)
    for i in range(12):B(.05+(i-5.5)*.56,-.85,4.27,.34,6.9,.05,'5d6467')
    for y in (-2.78,-1.2,.8):   # steel trusses
        for z in (3.55,4.05):B(.05,y,z,6.7,.1,.09,'b5472f')
        for i in range(12):beam((-3.3+i*.56,y,3.55 if i%2 else 4.05),(-3.3+(i+1)*.56,y,4.05 if i%2 else 3.55),.05,'b5472f')
        for s_ in (-1,1):B(.05+s_*3.24,y,2,.14,.2,4,'b5472f')
    with wall('back'):   # roll-up door raised on a trailer
        B(0,-.05,1.55,3.1,.16,3.1,gun);B(0,-.14,1.35,2.75,.03,2.7,'171c20')
        for i in range(7):B(0,-.16,2.98-i*.14,2.75,.04,.125,['98a3a5','8a9597'][i%2]);
        for i in range(8):B(-1.2+i*.34,-.158,1.05,.3,.015,2,pick(['9a6a42','8a5d39']))
        for x,z,w,h in ((-.75,.45,.8,.8),(.15,.4,.85,.7),(.95,.5,.6,.9),(-.6,1.15,.6,.55),(.35,1.05,.7,.55)):B(x,-.19,z+.05,w,.05,h,pick(['c89a63','b98a55','d6ac74']));B(x,-.22,z+.05,.08,.01,h,'e9d8ae')
        for s_ in (-1,1):
            for k in range(8):B(s_*1.62,-.12,.2+k*.36,.17,.06,.18,'e8b52e' if k%2 else ink)
            B(s_*1.95,-.06,3.45,.3,.1,.3,ink);C(s_*1.95,-.13,3.45,.1,.06,coral if s_<0 else glowing('5fe08a'),16,front=True)
        text(0,-.04,3.5,'DOCK 3',.44,cream);poster(-2.55,2.2,.8,1.05,'e8b52e',ink,'STOP','CHOCK WHEELS','',gun)
        clock(2.55,2.5,.28,gun,6,5)
    for i in range(17):
        c='e8b52e' if i%2 else ink;B(-1.35+i*.17,1.55,.006,.15,.26,.01,c,rot=(0,0,-.5))
    for x in (-.75,.85):B(x,-1.25,.005,.09,5,.01,'e8b52e')
    def rack(x,y,a,L=3.1):
        with local(x,y,0,a):
            for u in (-L/2,0,L/2):
                for v in (-.32,.32):B(u,v,1.45,.07,.06,2.9,'23546b')
                for k in range(5):beam((u,-.32,.2+k*.55),(u,.32,.6+k*.55),.022,'23546b')
            for z in (.12,1.1,2.1):
                for v in (-.32,.32):B(0,v,z,L,.05,.1,'d9742e')
                B(0,0,z+.06,L,.66,.03,'9a6a42')
                u=-L/2+.12
                while u<L/2-.45:
                    w=U(.4,.68);h=U(.38,.72)
                    if u+w>L/2:break
                    B(u+w/2,0,z+.08+h/2,w,U(.46,.6),h,pick(['c89a63','b98a55','d6ac74','6b7d72','8a4a35']),.008);B(u+w/2,-.3,z+.08+h*.6,w*.4,.012,h*.25,bone);u+=w+.05
    rack(-2.8,.35,pi/2);rack(2.9,.55,-pi/2,2.7)
    # crates, drum barrels, hand truck
    for x,y,z,s_,a in ((-2.45,-2.15,0,.95,.05),(-2.5,-2.12,.96,.7,-.1),(2.6,-2.33,0,.85,-.05)):
        with local(x,y,z,a):
            B(0,0,s_/2,s_,s_,s_,'b98352',.01)
            for q in (-1,1):
                for f in (0,pi/2,pi,-pi/2):
                    with local(0,0,0,f):B(q*s_*.44,-s_/2-.015,s_/2,.09,.03,s_,'8f5c33');B(0,-s_/2-.015,s_/2+q*s_*.44,s_,.03,.09,'8f5c33')
            for f in (0,pi/2,-pi/2,pi):
                with local(0,0,0,f):text(0,-s_/2-.01,s_/2,'FRAGILE' if s_>.8 else 'AMPS',s_*.17,'5a1f1c')
    for x,y,c in ((2.95,-1.6,'23546b'),(2.45,-1.45,'b5472f')):
        C(x,y,.44,.27,.88,c,24);[hoop(x,y,z,.275,.016,gun,n=24) for z in (.05,.3,.58,.86)]
    with local(1.65,1.75,0,-.35):   # hand truck with amp cases
        for s_ in (-1,1):tube((s_*.2,.12,.08),(s_*.2,.3,1.35),.02,gloss('b5472f'));tube((s_*.24,.2,.13),(s_*.32,.2,.13),.13,ink,16)
        B(0,-.08,.05,.5,.4,.03,gun);B(0,-.05,.33,.62,.4,.52,ink,.02);B(0,-.05,.83,.56,.38,.42,'5a1f1c',.02);[B(q*.27,-.26,z,.06,.02,.06,chrome) for q in (-1,1) for z in (.12,.54,.66,1.0)]
    B(.05,-.35,3.42,5.6,.24,.2,'e8b52e');B(-.95,-.35,3.2,.42,.5,.34,'e8b52e',.03);line([(-.95,-.35,3.05),(-.95,-.35,2.5)],.02,chrome);hoop(-.95,-.35,2.38,.1,.03,'b5472f',True,14)
    with wall('left'):poster(-2.4,2.75,1,.7,'e9e2c8','b5472f','SAFETY','DAYS: 41','',gun);[C(2.75,-.14,1.0,.12,.42,gloss('c8372d'),16) for q in (0,)]
    with wall('right'):
        for u in (-2.1,.0,2.1):B(u,-.06,3.05,1.3,.08,.75,gun);[B(u+(q-1.5)*.31,-.11,3.05+(p-.5)*.34,.28,.02,.31,glowing('a9c4cc')) for q in range(4) for p in range(2)]
    for x,y in ((-1.4,-1.9),(1.5,-1.9),(-1.4,.3),(1.5,.3)):pendant(x,y,3,3.9,'2f5d56','dome',.33)
    entry('steel','d9742e',gun,'OFFICE')
def ridgeline():
    # 2025 flagship control room: walnut diffusers, soffit mains, glass live room and light lines.
    hull('23272b',3.75,'1b1512','15181b')
    planksFloor(['4b3325','553a2a','432d20'],.16,'x')
    carpetIn=[(-.05,.1,4.6,2.7)]
    for x,y,w,d in carpetIn:B(x,y,.006,w,d,.02,'32454b');B(x,y,.012,w-.16,d-.16,.016,'3a5058')
    tones=['6b4327','8a5a36','a8743f','5a3822','c08a52']
    for k in ('left','right'):   # quadratic-residue wood diffusers
        with wall(k):
            for i in range(44):
                for j in range(5):
                    q=((i*i+j*7)%11)/11;B(-3.2+(i+.5)*.146,-.03-q*.08,.75+j*.56,.138,.06+q*.16,.545,tones[(i*i+j)%5])
            for z in (.4,3.38):B(0,-.12,z,6.7,.02,.025,glowing('ffbf7a'))
    for i,(w,d,z) in enumerate(((5.2,4.6,3.55),(4.2,3.6,3.42),(3,2.4,3.3))):   # stepped cloud
        B(.05,-.5,z,w,d,.1,['2b3034','6b4327','8a5a36'][i],.03);[B(.05+s_*(w/2+.015),-.5,z,.02,d,.03,glowing('ffbf7a')) for s_ in (-1,1)];[B(.05,-.5+s_*(d/2+.015),z,w,.02,.03,glowing('ffbf7a')) for s_ in (-1,1)]
    for x in (-.9,.05,1):
        for y in (-1.2,.1):C(x,y,3.24,.06,.03,warm,16)
    with wall('back'):
        B(0,-.08,1.85,3.3,.2,1.5,'15181b',.02);B(0,-.19,1.85,3.1,.02,1.32,'24414b')   # view into live room
        for i in range(12):B(-1.42+i*.26,-.2,2.05,.12,.012,.85,'5a3822')
        B(0,-.205,1.32,3.1,.012,.26,'6b4327')
        with local(-.1,-.33,1.2,0,.42):drum(0,.0,0,0,'b5472f')
        for x in (-1.1,.95):C(x,-.23,1.6,.012,.75,chrome,8);C(x,-.24,2,.04,.14,ink,10)
        with local(.62,-.25,1.2,0,.5):acoustic(0,0,0,0,'c98236')
        for s_ in (-1,1):   # soffit monitors in stone
            for j in range(12):
                u=0
                while u<1.45:
                    w=U(.2,.45);e=min(1.45,u+w);B(s_*2.52-.725+(u+e)/2,-.1,.16+j*.3,e-u-.01,U(.16,.24),.29,pick(['565c5f','4b5154','62696c']),.008);u=e
            B(s_*2.5,-.24,2.15,.92,.12,1.25,ink,.03);C(s_*2.5,-.32,1.85,.32,.05,'8a5a36',30,front=True);C(s_*2.5,-.35,1.85,.25,.03,gun,30,front=True);C(s_*2.5,-.37,1.85,.09,.04,gold,18,front=True);C(s_*2.5,-.32,2.5,.13,.04,chrome,22,front=True);hoop(s_*2.5,-.31,1.85,.34,.012,ice,True,30)
        text(0,-.05,3.02,'R I D G E L I N E',.27,glowing('ffd9a0'),'georgiab')
    with local(-.05,1.15):   # large-format console
        B(0,.12,.36,3.3,.6,.72,'5a3822',.02);B(0,-.08,.8,3.3,.95,.12,'2b3034',.02,rot=(.12,0,0));[B(s_*1.7,0,.6,.09,1.15,1.05,'8a5a36',.03) for s_ in (-1,1)]
        for i in range(30):
            u=-1.58+i*.109;B(u,-.32,.845,.012,.26,.008,ink);B(u,U(-.42,-.24),.86,.05,.045,.03,[cream,cream,'b5472f',cream][i%4])
            for q in range(4):C(u,-.1+q*.085,.875+q*.011,.018,.03,[ice,'b5472f',cream,'e8b04a'][q],8)
        B(0,.4,1.02,3.3,.1,.3,'2b3034',.01)
        for i in range(30):h=U(.05,.2);B(-1.58+i*.109,.34,.92+h/2,.05,.012,h,glowing('4fd08a') if h<.14 else glowing('ffb03a'))
    for s_ in (-1,1):scaled(speaker,-.05+s_*1.05,1.72,1.12,0,.42)
    for x in (-.75,.7):
        with local(x,.1,0,pi,.95):B(0,0,.48,.56,.54,.12,'6b2f22',.04);B(0,.26,.9,.54,.12,.72,'6b2f22',.05);[B(q*.32,.02,.68,.07,.4,.05,ink,.02) for q in (-1,1)];C(0,0,.24,.03,.44,chrome);[beam((0,0,.06),(dx*.32,dy*.32,.05),.035,chrome) for dx,dy in ringverts(5)]
    for i,x in enumerate((2.75,)):rackUnit(x,.35,.0,9,-pi/2-.15,.55);rackUnit(x,-.45,.0,9,-pi/2-.05,.55);B(x,-.05,1.02,.55,1.5,.05,'8a5a36');C(2.8,.2,1.12,.05,.16,gold,12);scaled(pages,2.75,-.4,1.05,1.5,.6,0,0)
    scaled(sofa,-2.5,-.9,0,pi/2,.92,'9a6238');B(-1.6,-.9,.2,.62,1.1,.28,'5a3822',.02);scaled(pages,-1.6,-.75,.35,.3,.5,0,0);bottles(-1.55,-1.2,.34,2)
    with wall('front'):
        for s_ in (-1,1):[disc(s_*(1.55+i*.8),2.15,.29,gold if i==0 else chrome,['b5472f','2f7f88'][i],-.03,'5a3822') for i in range(2)]
    cornerPlant(-2.75,1.3,.95);cornerPlant(-2.35,-3.85,.85);flamp(2.95,-3.75,0,1.55);entry('glass','5a3822','2b3034','RECORDING',coral)
designs.update(home90=attic,home25=hilltop,dottie=dottieRoom,guitars=luthier,cafe=verse,press=paperMoon,radio=onAir,wheel=bigWheel,hard=hardCountry,agents=bookingLine,smoke=chapel,pawn=secondChance,vinyl=sideB,depot=unionDepot,freight=freight,ridge25=ridgeline)
