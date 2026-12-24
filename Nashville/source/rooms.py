"""Cutaway rooms. One scene unit here is one metre."""
R=interior
rnd.seed(364)
planks=['b87542','af6136','be743f','ce8651','a9572b','b86939','a95a30']
pine='d8975d'
rugRed='9f3529'
iron2='13202c'
velvet='751729'
ivory='f8e4bc'
wire='15161b'
foam='32343b'
tv=material('Screen','23697c',.3,.23,.59)
def shell(c=teal,left=None,trim=oak,tall=3.45,tiles=False,dado=True):
    begin('Shell • '+R)
    B(0,0,-.276,7.24,5.904,.392,walnut,.127)
    B(0,0,-.137,7.149,5.837,.056,brass,.023)
    B(0,0,-.067,7.084,5.793,.114,oak,.026)
    if tiles:
        for i in range(15):
            for j in range(12):B((i-7)*.467,(j-5.5)*.477,-.019,.459,.468,.036,cream if (i+j)%2 else jade)
    else:
        for i in range(19):
            a=-3.502
            while a<3.48:
                end=min(3.501,a+U(1.527,3.12))
                B((a+end)/2,.301*(i-9),-.023,end-a-.008,.295,.046,pick(planks),.014)
                a=end
    B(0,2.728,tall/2,7.128,.231,tall,c,.059)
    B(-3.424,0,tall/2,.249,5.718,tall,left or c,.052)
    for x,y,l,a in [(0,2.636,7.168,0),(-3.35,-.06,5.662,pi/2)]:
        with local(x,y,0,a):
            B(0,.031,tall,l,.319,.149,trim,.032)
            B(0,-.072,.119,l,.167,.22,trim,.018)
            if dado:
                for j in range(23):
                    B((j-11)*l/23,-.056,.529,l/23-.012,.105,.851,oak,.012)
                B(0,-.109,.991,l,.165,.116,tan,.024)
                B(0,-.131,.914,l,.118,.043,brass)
    for x,y in [(-3.37,-2.735),(3.453,2.73),(-3.309,2.602)]:
        B(x,y,tall/2,.237,.256,tall+.033,trim,.029)
def pane(x,z=2.029,w=2.41,h=1.97,curtains=False,sky='f29e5f'):
    with local(x,2.581,z):
        B(0,0,0,w+.189,.123,h+.215,trim:=walnut,.023)
        skycol=material('Soft daylight',sky,e=1.57)
        B(0,-.072,0,w,.034,h,skycol)
        for i in range(8):
            h1=U(.132,h*.393)
            B((i-3.5)*w/8,-.1,(h1-h)*.5,w/8+.002,.016,h1,pick(['ad624c','9c5755','81465c','cc7e57']))
        for i in (-1,0,1):
            B(i*w/2,-.143,0,.059,.088,h+.067,cream,.009)
            B(0,-.143,i*h/2,w,.081,.062,cream,.009)
        B(0,-.151,-h/2-.086,w+.259,.36,.136,tan,.023)
        if curtains:
            tube((-w*.65,-.274,h*.56),(w*.65,-.274,h*.56),.037,brass)
            for i in (-1,1):
                for j in range(4):
                    xx=i*(w*.5+.126-.125*j)
                    C(xx,-.271+.036*(j%2),-.125,.098,h+.43,red if j%2 else brick,12,.081)
        glow(0,-.541,.17,28,'ffb461',.851)
def framed(x,y,z,w,h,col=teal,label='LIVE',a=0):
    with local(x,y,z,a):
        B(0,0,0,w,.087,h,walnut,.019)
        B(0,-.047,0,w-.067,.023,h-.071,cream)
        B(0,-.068,0,w-.143,.026,h-.151,col)
        text(0,-.089,h*.283,label,min(h*.231,w/max(1,len(label)) * 1.83),bone)
        C(0,-.094,-.029,w*.238,.017,ochre,24,front=True)
        for j in range(7):
            ht=U(.113,.367)*h
            B((j-3)*w*.114,-.111,-h*.367+ht/2,w*.112,.008,ht,iron)
        B(0,-.127,-h*.343,w*.784,.012,h*.037,cream)
def record(x,y,z,gold=False,r=.39,frame=False,a=0):
    with local(x,y,z,a):
        if frame:
            B(0,0,-r*.171,2.497*r,.081,r*2.993,brass,.019)
            B(0,-.051,-r*.169,2.273*r,.041,2.793*r,ink)
            B(0,-.078,-1.269*r,1.476*r,.03,.302*r,brass,.009)
        C(0,-.108,0,r,.066,brass if gold else shiny,40,front=True)
        for j in range(4):hoop(0,-.144,0,r*(.517+j*.116),.005,ochre if gold else slate,True,32)
        C(0,-.151,0,r*.34,.022,red if not gold else iron,24,front=True)
        C(0,-.172,0,r*.081,.025,cream,12,front=True)
def acoustic(x,y,z=0,a=0,c=ochre):
    with local(x,y,z,a):
        for j in [-1,1]:
            tube((j*.211,-.111,0),(0,.051,.723),.029,iron)
        B(0,0,.516,.436,.166,.391,c,.078)
        for k in range(2):
            r=.322-k*.079
            C(0,0,.353+k*.386,r,.18,c,36,front=True)
            hoop(0,-.096,.353+k*.386,r-.021,.009,cream,True,34)
        C(0,-.114,.598,.116,.037,walnut,24,front=True)
        hoop(0,-.14,.598,.125,.009,cream,True)
        B(0,-.074,1.251,.136,.133,.901,walnut,.015)
        B(0,-.078,.316,.241,.118,.065,walnut,.009)
        for j in range(13):B(0,-.145,.848+.061*j,.129,.013,.007,steel)
        B(0,-.064,1.773,.177,.118,.328,tan,.018)
        for i in [-1,1]:
            for j in range(3):ball(.105*i,-.061,1.691+.084*j,.029,steel)
        for i in range(5):B((i-2)*.023,-.156,.997,.006,.008,1.343,cream)
def table(x,y,w,d,h,c=oak,z=0):
    with local(x,y,z):
        B(0,0,h-.059,w,d,.118,c,.035)
        for i in (-1,1):
            for j in (-1,1):
                B((w/2-.112)*i,(d/2-.112)*j,h/2,.094,.104,h-.094,walnut,.018)
def seat(x,y,c=red,a=0,back=False):
    with local(x,y,0,a):
        for i,j in ringverts(4):
            tube((.313*i,.315*j,.031),(.181*i,.181*j,.621),.032,walnut)
        hoop(0,0,.251,.257,.024,brass)
        C(0,0,.592,.31,.081,walnut)
        C(0,0,.687,.308,.124,c,24,.291)
        if back:
            B(0,.26,.943,.544,.091,.64,walnut,.027)
            B(0,.187,1.06,.504,.135,.375,c,.041)
def plant(x,y,z=0,scale=1):
    with local(x,y,z,0,scale):
        C(0,0,.242,.18,.479,brick,12,.261)
        C(0,0,.478,.29,.083,tan,12)
        C(0,0,.53,.227,.031,walnut)
        for i in range(13):
            a=i*2.412;l=U(.26,.459);h=U(.725,1.404)
            d=Vector((l*cos(a),l*sin(a),h))
            tube((0,0,.496),d,.013,jade,6)
            q=Vector((.094*sin(a),-.094*cos(a),0))
            emit([(.0,.0,.549),d*.91+q,d*1.136,d*.91-q,d*.966],[(0,1,4),(4,1,2),(4,2,3),(4,3,0)],pick(['37714a','6c913e','598648','2c6753']))
def rug(x,y,w,d,c=rugRed):
    for i,mat in enumerate((c,cream,c,ochre,c)):
        B(x,y,.019+.007*i,w-i*.102,d-i*.102,.014,mat,.005)
    for j in range(5):
        xx=x+(j-2)*w*.145
        for i in range(2):
            k=(w*.079-i*.091)
            B(xx,y,.056+i*.008,k,k,.009,cream if not i else c,rot=(0,0,.785))
    for i in [-1,1]:
        for j in range(18):B(x+i*(w/2+.036),y+(j-8.5)*d/18,.031,.141,.025,.024,cream)
def flamp(x,y,z=0,height=1.79,c=cream):
    C(x,y,z+.051,.261,.092,iron)
    C(x,y,z+height/2,.026,height,brass)
    C(x,y,z+height,.372,.429,lit if c==cream else c,24,.221)
    ball(x,y,z+height-.14,.142,lamp)
    glow(x,y,z+height-.286,17,'ffb258',.23)
def pages(x,y,z,angle=.14,qty=3):
    with local(x,y,z,angle):
        for i in range(qty):B(.02*i,.015*i,.014*i,.435,.556,.019,cream,rot=(0,0,i*.041))
        for j in range(7):B(.02*qty,.211-.057*j,.014*qty+.003,.317-.061*(j%2),.011,.004,ink)
        B(.198,-.057,.014*qty+.017,.032,.34,.029,ochre,rot=(0,0,-.284))
def mug(x,y,z,c=red):
    C(x,y,z+.122,.096,.244,c)
    C(x,y,z+.245,.079,.01,walnut)
    hoop(x+.097,y,z+.132,.071,.017,c,True,12)
def vinylBin(x,y,z=0,w=1.032,c=oak):
    with local(x,y,z):
        B(0,0,.261,w,.945,.501,c,.021)
        for i in range(12):
            B(.01,-.363+.063*i,.597,w-.147,.051,U(.538,.765),pick([gold:=ochre,teal,rust,bone,red,blue,jade,sand,ink]),.008,(.162,0,0))
        B(0,-.48,.271,w*.544,.024,.189,cream)
        text(0,-.507,.269,'LOCAL',.167,iron)
def speaker(x,y,z=0,r=1):
    with local(x,y,z,0,r):
        B(0,0,.448,.58,.488,.895,ink,.041)
        B(0,-.237,.448,.539,.039,.824,slate,.012)
        for k,z in [(.224,.301),(.104,.683)]:
            C(0,-.269,z,k,.038,wire,24,front=True)
            C(0,-.296,z,k*.81,.03,iron,24,front=True)
            C(0,-.314,z,k*.382,.041,brass,20,front=True)
def reels(x,y,z,r=1,c=teal):
    with local(x,y,z,0,r):
        B(0,0,.654,1.42,.447,1.304,walnut,.041)
        B(0,-.219,.664,1.324,.056,1.231,c,.022)
        for j in [-1,1]:
            xx=.322*j
            C(xx,-.312,.898,.319,.157,iron,32,front=True)
            C(xx,-.403,.898,.283,.042,steel,32,front=True)
            for dx,dz in ringverts(3):C(xx+dx*.15,-.429,.898+dz*.15,.084,.016,ink,12,front=True)
            C(xx,-.455,.898,.058,.057,brass,12,front=True)
            B(.391*j,-.273,.396,.362,.051,.223,lit,.018)
            B(.391*j,-.31,.396,.017,.021,.163,iron,rot=(0,j*.4,0))
        for i in range(7):B((i-3)*.164,-.281,.163,.127,.075,.111,red if i==0 else cream,.011)
def mixer(x,y,z,w=2.38,rows=12):
    with local(x,y,z):
        B(0,0,.131,w,.984,.263,iron,.036)
        for i in (-1,1):B(i*w*.499,0,.17,.097,1.052,.331,oak,.02)
        for j in range(rows):
            xx=(j-(rows-1)/2)*(w-.122)/rows
            B(xx,-.202,.267,.027,.397,.017,wire)
            B(xx,U(-.351,-.041),.301,.097,.069,.059,cream if j%4 else red,.009)
            for i in range(3):C(xx,.039+i*.103,.31,.035,.076,[steel,red,ice][i])
        for i in range(4):B((i-1.5)*w*.219,.412,.297,w*.191,.117,.056,lit,.017)
def mic(x,y,z=0,h=1.62,classic=True):
    with local(x,y,z):
        C(0,0,.052,.243,.067,ink)
        C(0,0,h/2,.024,h,steel)
        C(0,0,h*.65,.051,.136,iron)
        if classic:
            B(0,0,h+.146,.209,.171,.356,steel,.066)
            for j in range(7):B(0,-.087,h+.029+j*.039,.161,.013,.02,ink)
            B(0,-.099,h+.148,.029,.018,.271,steel)
        else:
            tube((0,.186,h-.081),(0,-.114,h+.071),.047,ink)
            ball(0,-.135,h+.09,.086,tin)
        line([(0,0,h),(.079,.023,.131),(.165,.15,.067),(.534,.281,.061),(.651,.529,.053)],.012,wire)
def sofa(x,y,c=teal,a=0,scale=1):
    with local(x,y,0,a,scale):
        for i in [-1,1]:
            for j in [-1,1]:C(i*1.081,j*.419,.151,.071,.284,walnut)
        B(0,0,.333,2.709,1.109,.397,c,.104)
        for j in [-1,0,1]:
            B(j*.75,-.134,.577,.741,.851,.221,c,.089)
            B(j*.748,.358,.937,.747,.277,.871,c,.106,(-.104,0,0))
        for i in [-1,1]:
            B(i*1.271,.01,.651,.316,1.12,.543,c,.115)
            B(i*.791,.018,.933,.583,.247,.554,pick([ochre,sand,rugRed]),.101,(-.14,.25*i,0))
def bookshelf(x,y,w=1.28,h=2.382,a=0,vinyl=False):
    with local(x,y,0,a):
        B(0,.136,h/2,w,.313,h,walnut,.034)
        for side in (-1,1):B(side*(w/2-.04),0,h/2,.081,.569,h,oak,.018)
        for j in range(5):
            B(0,0,.071+j*(h-.126)/4,w,.606,.086,oak,.018)
            if j==4:break
            xx=-w*.5+.109
            while xx<w*.5-.169:
                ww=.046 if vinyl else U(.068,.142)
                hh=(h-.23)*U(.134,.204)
                B(xx+ww/2,-.139,.123+j*(h-.126)/4+hh/2,ww-.006,.285,hh,pick([cream,teal,tan,red,iron,slate,brick,jade]))
                xx+=ww

def keyboard(x,y,z=.012,a=0,w=2.281):
    with local(x,y,z,a):
        B(0,0,.699,w,.746,1.373,walnut,.051)
        B(0,-.31,1.188,w-.151,.224,.294,oak,.043)
        B(0,0,1.481,w+.149,.922,.116,oak,.024)
        B(0,-.57,.754,w+.094,.594,.163,walnut,.027)
        for i in range(25):
            dx=w/26
            B((i-12)*dx,-.649,.869,dx-.009,.391,.071,bone)
            if i%7 not in (2,6) and i!=24:B((i-11.5)*dx,-.556,.934,dx*.619,.245,.081,ink)
        for j in [-1,1]:
            C(j*w*.47,-.736,.369,.053,.722,walnut)
            B(j*.112,-.551,.114,.094,.297,.044,brass)
        B(0,-.49,1.191,.746,.066,.428,cream)
        for j in range(5):B(0,-.527,1.137+j*.038,.641,.009,.011,walnut)
        table(0,-1.445,1.011,.447,.547,walnut)
        B(0,-1.445,.601,1.036,.488,.137,ink,.046)
def drum(x,y,z=0,a=0,c=red):
    with local(x,y,z,a):
        C(0,0,.491,.491,.622,c,32,front=True)
        for j in (-1,1):
            C(0,j*.32,.491,.496,.041,cream,32,front=True)
            hoop(0,j*.345,.491,.495,.021,steel,True)
        text(0,-.361,.534,'D • S',.239,iron,'georgiab')
        for i in (-1,1):
            C(i*.261,.012,1.097,.234,.294,c)
            C(i*.261,.012,1.249,.241,.035,cream)
            C(i*.686,.364,.507,.022,.877,steel)
            C(i*.686,.364,.85,.306,.261,c)
            C(i*.686,.364,.991,.312,.039,cream)
            C(i*.843,-.096,.775,.019,1.477,steel)
            C(i*.843,-.096,1.525+i*.091,.361,.064,brass,24,.131)
            for dx,dy in ringverts(3):
                tube((i*.843,-.096,.336),(i*.843+dx*.246,-.096+dy*.246,.079),.021,steel)
def hanging(x,y,z=2.457,top=3.351,r=.343,c=teal):
    tube((x,y,z),(x,y,top),.017,ink)
    C(x,y,z,r,.274,c,20,.106)
    C(x,y,z-.139,r*.94,.035,lit)
    ball(x,y,z-.189,.083,lamp)
    glow(x,y,z-.259,17,'ffbb66',.194)
def bed(x,y,c):
    with local(x,y):
        B(0,0,.205,1.949,2.658,.358,oak,.051)
        B(0,0,.461,1.869,2.56,.317,cream,.131)
        B(0,1.306,.745,1.969,.116,1.267,walnut,.033)
        for side in [-1,1]:
            B(.434*side,.81,.723,.796,.623,.233,bone,.101,(.16,0,side*.051))
        B(0,-.486,.641,1.93,1.69,.206,c,.078)
        B(0,.303,.747,1.936,.351,.121,cream,.052)
        B(0,-1.279,.503,1.927,.107,.411,c,.035)
        for j in range(3):B(0,-1.014+j*.103,.752,1.908,.032,.016,cream)
def apartment():
    shell('668b80','3c736d',oak,dado=False)
    pane(-1.272,w=2.648,h=2.063,curtains=True)
    bed(-1.991,.527,teal)
    flamp(-2.702,-1.101)
    rug(.218,-1.616,3.858,1.724)
    table(1.569,1.869,3.085,1.011,.831,tan)
    reels(2.219,1.924,.831,.839,teal)
    pages(.724,1.816,.849,-.18)
    mug(.452,2.226,.836,red)
    speaker(1.315,2.139,.836,.73)
    seat(1.528,.618,tan)
    for j in range(2):record(1.171+1.036*j,2.553,2.546,False,.419)
    with local(-3.278,.12,1.738,pi/2):
        for j in range(4):
            xx=.597*j-1.217
            B(xx,0,0,.469,.034,.69,pick([cream,red,sand,blue]),rot=(0,U(-.1,.1),0))
            B(xx,-.029,.344,.19,.014,.068,sand,rot=(0,.117,0))
            for k in range(4):B(xx,-.027,.204-.069*k,.338-.041*(k%2),.011,.015,iron)
        line([(-2.373,-.015,1.63),(-2.327,-.015,1.347),(-2.471,-.015,1.156),(-2.283,-.015,.871),(-2.428,-.015,.497)],.012,jade)
        line([(-2.327,-.015,1.347),(-2.059,-.015,1.207),(-2.181,-.015,1.004)],.012,jade)
    for i in range(19):
        B(2.989+U(-.26,.26),2.596,1.134+U(-.279,.279),U(.059,.221),.037,U(.054,.15),'b28e67')
    for i in range(13):
        B(-2.219+U(-.627,.681),-1.912+U(-.721,.371),.006,U(.08,.371),.021,.008,walnut)
    B(-2.211,-1.986,.269,.761,.573,.524,'be854a',.027)
    B(-2.211,-1.986,.532,.153,.558,.014,sand)
    text(-2.211,-2.288,.285,'TAPES',.169,walnut)
    for k in range(2):B(-2.211,-1.982,.59+.084*k,.574,.297,.071,[jade,iron][k],.008,rot=(0,0,.075*k))
    table(-.276,1.962,.856,.742,.619,oak)
    C(-.276,1.961,.676,.256,.095,iron)
    C(-.276,1.961,.907,.031,.42,brass)
    C(-.276,1.961,1.246,.314,.362,lit,18,.175)
    glow(-.276,1.881,1.024,18)
    for j in range(7):B(-3.1,-2.412+.115*j,.436,.237,.093,.823,tin,.044)
    B(-3.112,-2.032,.64,.127,.987,.091,steel)
    vinylBin(2.717,-1.716,w=.925)
    acoustic(2.768,-.181,a=-.374)
    B(.061,-1.626,.103,.612,.394,.081,iron,.026,rot=(0,0,.177))
    B(.056,-1.626,.151,.49,.253,.021,cream,rot=(0,0,.177))
    for i in (-1,1):C(i*.117+.042,-1.612+.024*i,.169,.059,.026,walnut)
def house():
    last=R=='home25'
    shell('3d6b61' if last else '829c95','397977',walnut)
    pane(-1.404,w=2.653,h=1.704,curtains=not last)
    rug(.036,-.89,4.369,2.866,rugRed if not last else jade)
    sofa(-1.483,1.573,cream if last else 'a33728',scale=1.066)
    plant(-2.911,1.496,scale=.916)
    flamp(.169,1.894,c=cream)
    table(-.686,-.666,1.726,1.069,.528,tan)
    pages(-.912,-.642,.531,.12)
    mug(-.237,-.602,.531,teal)
    framed(-3.204,-.137,2.213,1.075,1.446,teal,'TOUR',pi/2)
    bookshelf(-2.864,-1.619,1.528,1.988,pi/2)
    if R=='home00':
        bed(1.944,1.086,red)
        record(1.773,2.549,2.138,False,.535)
    else:
        keyboard(1.855,2.02,w=2.155)
        record(1.775,2.56,2.548,True,.414,True)
        if last:
            for j in [-1,1]:record(1.771+j*1.013,2.549,2.452,True,.349,True)
            table(2.536,-1.671,1.166,.932,.744,walnut)
            reels(2.536,-1.681,.754,.633)
            plant(3.042,1.166,scale=.856)
    acoustic(1.21,-1.617,a=-.452)
def dottie():
    shell('236d69',brick,walnut,dado=True)
    pane(-.189,w=3.184,h=1.347,sky='ff985a')
    framed(-3.209,.898,2.061,1.263,1.663,teal,'MAE',pi/2)
    framed(-3.209,-.494,2.021,.98,1.236,brick,'DOTTIE',pi/2)
    rug(.44,-.122,4.718,3.428)
    table(-.118,1.393,3.119,1.146,.699)
    mixer(-.107,1.383,.699,2.813,15)
    for j in [-1,1]:
        table(-.079+j*1.129,2.176,.693,.551,1.061)
        speaker(-.079+j*1.129,2.176,1.062,.881)
    seat(-.146,.079,iron,pi,True)
    table(2.521,1.775,1.413,.758,.712,oak)
    reels(2.521,1.73,.712,1,jade)
    record(2.421,2.551,2.664,False,.497)
    acoustic(-2.475,.283,a=.546)
    speaker(-2.679,1.447,0,1.458)
    plant(-2.973,2.128)
    flamp(-2.616,-1.429)
    mic(1.472,-1.131,h=1.692)
    seat(2.428,-.618,red)
    vinylBin(-1.314,-2.044,c=oak)
    text(-.083,2.495,3.018,'DOTTIE MAE',.397,cream,'georgiab')
def smoke():
    shell('92533e',burnt,walnut,4.449)
    for i in [-2.231,0,2.231]:
        B(i,2.509,2.294,.262,.266,4.397,walnut)
    for i in (-1.081,1.066):
        pane(i,2.361,1.387,2.438,sky='f6af62')
        C(i,2.407,3.436,.711,.154,brass,24,front=True)
        C(i,2.301,3.441,.632,.141,lit,24,front=True)
        for dx,dz in ringverts(8):tube((i,2.218,3.443),(i+dx*.633,2.218,3.442+dz*.631),.027,walnut)
    for y in [-2.322,.025,2.441]:
        beam((-3.197,y,4.451),(-.727,y,5.694),.186,oak)
        beam((-3.196,y,3.114),(-2.116,y,4.893),.156,oak)
        B(-3.196,y,2.217,.174,.214,4.446,walnut)
    B(-.732,.021,5.656,.216,5.072,.287,walnut)
    hanging(-.774,-1.896,3.324,5.61,.43,brass)
    rug(-.118,-.014,5.238,3.938,'376c60')
    drum(.91,1.178,.076,-.172,brick)
    keyboard(-2.658,.353,a=pi/2,w=2.284)
    acoustic(-.231,-1.761,a=.24)
    mic(1.345,-1.458,.062,h=1.851)
    seat(.468,-.953,c=oak)
    speaker(2.809,1.472,0,1.683)
    record(-3.174,1.226,2.972,True,.538,True,pi/2)
    plant(2.531,-.583)
def ridge():
    premium=R=='ridge25'
    shell('213843',jade,oak,3.784)
    for j in range(12):
        B(-3.196,-2.407+j*.422,2.233,.201,.17,2.248,oak)
    pane(-.446,2.37,3.486,1.567,sky='609ace')
    for i in (-1,1):
        for j in range(3):B(-.432+i*2.104+j*.14,2.471,2.414,.073,.216,2.163,brass)
    text(-.442,2.432,3.42,'R I D G E L I N E',.331,lemon,'georgiab')
    rug(.172,-.514,5.238,3.66,jade if premium else '85362c')
    table(-.464,.974,4.423,1.562,.701,walnut)
    mixer(-.422,.791,.704,3.937,26)
    for i in [-1,1]:
        table(-.473+1.644*i,1.939,.943,.791,1.049)
        speaker(-.473+1.644*i,1.92,1.059,1.167)
    B(-.381,1.743,1.551,1.739,.154,.86,ink,.056)
    B(-.381,1.654,1.551,1.612,.031,.763,tv,.012)
    for i in range(24):
        hh=U(.068,.514)
        B(-1.126+i*.065,1.616,1.556,.038,.03,hh,ice if i<17 else lemon)
    B(-.38,1.614,1.552,1.593,.01,.016,bone)
    seat(-.316,-.585,ink,pi,True)
    table(2.42,1.423,1.373,.839,.839,walnut)
    reels(2.428,1.4,.849,.91,iron)
    record(2.644,2.529,2.742,True,.461,True)
    mic(1.792,-1.248,.07)
    if premium:
        for i in range(3):record(-3.029,-1.491+i*1.242,2.448,True,.41,True,pi/2)
        sofa(-2.541,-1.373,'945338',pi/2,.801)
        plant(2.853,-1.858)
        hanging(-2.886,1.633,2.863,3.74,.319,brass)
    else:acoustic(-2.446,-1.736,a=.386)
    glow(-.299,1.369,1.838,15,'52e1ff',.414)
    glow(1.12,-.884,1.414,9,'44c8ff',.4)
def lightRoom():
    begin('Light rig')
    bg.inputs[0].default_value=(*rgb('b5d6ff'),1)
    if 'after' in cli and R in ('blue','rose','palace','stag','radio','queen'):
        # The listening rooms have a late set, lit from the stage and the bar.
        key={'rose':'ff6887','blue':'43c9ff','palace':'e63633','stag':'ff6228','radio':'ff6448','queen':'fead50'}[R]
        fill={'rose':'995fff','blue':'c055fc','palace':'446aff','stag':'36bdde','radio':'26a8de','queen':'37bfed'}[R]
        bg.inputs[1].default_value=.154
        light('AREA',(-2.75,-3.27,6.03),(0,0,.83),201,'ffd3ad',3.23)
        light('AREA',(4.72,1.25,4.33),(0,0,1),268,fill,3.16)
        light('AREA',(0,3.11,4.82),(0,0,.781),363,key,2.379)
        light('AREA',(4,-5,1),(0,0,.8),92,'9ec6ff',5)
        glow(1.834,1.839,2.135,41,key,.571)
        glow(-2.255,1.491,1.904,41,fill,.49)
        for j in [-1,1]:
            spot=light('SPOT',(j*1.224,-1.75,4.187),(j*.433,.592,.4),393,'fff3cf' if j==1 else key,.133,'Stage spot')
            spot.data.spot_size=1.01
            spot.data.spot_blend=.58
        s.view_settings.exposure=.177
        return
    bg.inputs[1].default_value=.416
    light('AREA',(-3,-4,7),(0,0,1),654,'ffdeba',5)
    light('AREA',(5,1,6),(0,0,1),521,'ffe4cd',4)
    light('AREA',(0,4,6),(0,0,1),968,'ffa66b',3)
    light('AREA',(4,-5,1),(0,0,.8),215,'b0d7ff',5)
    s.view_settings.exposure=-.347
def drawRoom():
    designs[R]()
    lightRoom()
    finish()
    width=int(arg('width',1320))
    high=R=='smoke'
    target=Vector((0,.016,1.979 if high else 1.534))
    view(target+Vector((7.6,-14.81,9.414)),target,11.49 if high else 10.316,width,round(width*.828))
    render(work/arg('out',R),'save' in cli)
designs={'home90':apartment,'home00':house,'home10':house,'home25':house,'dottie':dottie,'smoke':smoke,'ridge10':ridge,'ridge25':ridge}
exec(compile((src/'venues.py').read_text(encoding='utf-8-sig'),'venues.py','exec'))
designs.update(cafe=cafe,press=office,hard=office,wheel=office,agents=office,radio=radio,guitars=shops,vinyl=shops,pawn=shops)
drawRoom()
