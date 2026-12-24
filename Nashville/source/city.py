# The long axis of each lot runs east-west. All era changes use the same street grid.
sites={}
def site(key,x,y,w,d,h):
    sites[key]=([pos(x+w*i/2,y+d*j/2,z) for i in (-1,1) for j in (-1,1) for z in (.15,h)],pos(x,y,h),pos(x,y-d/2-.48,.16))
def sign(x,y,z,w,h,bg,word,col=cream,f='impact',s=.77):
    B(x,y,z,w,.18,h,bg,.038)
    text(x,y-.106,z,word,h*s,col,f)
def storefront(w,d,h,wall,name,accent,awningcol=None,f='impact',cornice=cream,light=lemon):
    boxbuilding(w,d,h,wall,cornice)
    bricks(w,d,h,wall if wall==cream else pick([burnt,rust,sand]),int(w*h*1.4))
    y=-d/2
    B(0,y,1.042,w-.19,.11,1.796,accent)
    door(-w*.19,y-.08,c=accent,glasspane=lit)
    window(w*.17,y-.074,1.036,w*.399,1.22,cornice,lit if night or dusk else glass)
    if w>4.3:window(-w*.389,y-.073,1.03,w*.126,1.12,cornice,bars=0)
    for side in (-1,1):
        B(side*(w/2-.145),y-.04,1.256,.23,.219,2.28,cornice,.019)
    sign(0,y-.09,2.244,w-.145,.713,accent,name,light,f,min(.788,w/(len(name)*.398)))
    if awningcol:awning(0,y-.13,1.86,w-.145,awningcol)
    if h>3.39:
        for k in range(int((h-2.52)/1.45)):
            n=max(2,int(w/1.025))
            for i in range(n):window(((i+.5)/n-.5)*(w-.34),y,3.382+k*1.45,.57,.873,cornice)
        B(0,y,h-.05,w+.08,.26,.116,cornice)
    for i in (-1,0,1):
        with local(w/2,i*d*.302,0,pi/2):window(0,0,1.069,.71,.91,cornice)
    glow(0,y-.87,1.34,19,'ff922e',.7)
def patio(x,y,c=red):
    C(x,y,.42,.056,.56,iron)
    C(x,y,.73,.45,.09,oak)
    C(x,y,1,.028,1.6,cream)
    for i in range(8):
        a=i*pi/4
        emit([(x,y,2.01),(x+.83*cos(a),y+.83*sin(a),1.71),(x+.83*cos(a+pi/4),y+.83*sin(a+pi/4),1.71)],[(0,1,2)],c if i%2==0 else cream)
    for j in (-1,1):
        C(x+j*.67,y,.334,.082,.37,iron)
        C(x+j*.67,y,.519,.201,.062,c)
def waterTank(x,y,z,r=.79,word=''):
    for i,j in ringverts(4):
        tube((x+i*r*.91,y+j*r*.91,z),(x+i*r*.78,y+j*r*.78,z+1.7),.058,iron)
    for i,j in [(-1,0),(0,1)]:
        for k in [-1,1]:beam((x+i*r*.9,y+j*r*.9,z+.83+k*.71),(x-j*r*.9,y-i*r*.9,z+.83-k*.71),.042,iron)
    C(x,y,z+2.3,r,1.42,oak,20)
    for i,j in ringverts(22):C(x+r*i,y+r*j,z+2.3,.029,1.37,tan,6)
    for k in (1.59,1.82,2.77,3):C(x,y,z+k,r+.046,.081,iron)
    C(x,y,z+3.196,r+.17,.41,snow if winter else slate,20,.055)
    if word:sign(x,y-r,z+2.3,1.46,.623,cream,word,burnt)
def guitar(x,y,z,scale=1,ang=.35):
    with local(x,y,z,0,scale):
        for k in (0,1):
            xx=sin(ang)*k*.59;zz=cos(ang)*k*.59
            C(xx,0,zz,.68-.19*k,.281,red,24,front=True)
            hoop(xx,-.152,zz,.63-.19*k,.048,lemon,True)
        beam((0,0,0),(sin(ang)*3,0,cos(ang)*3),.26,walnut)
        C(.084,-.196,.2,.224,.036,ink,20,front=True)
        for i in (-1,1):
            tube((i*.077,-.22,-.22),(sin(ang)*3+i*.075,-.22,cos(ang)*3),.021,lemon)
            for j in range(3):
                t=2.63+j*.144
                ball(sin(ang)*t+i*.199,0,cos(ang)*t,.079,cream)
        B(sin(ang)*2.819,0,cos(ang)*2.819,.36,.29,.564,red,.036,(0,ang,0))
        glow(0,-.54,.12,9,'ff4324')
def stairs(x,y,w=1.4,n=3):
    for i in range(n):
        B(x,y+i*.19,.191+.067*i,w,.24,.137+i*.139,sand,.018)
def apt():
    begin('01   •   First keys')
    with local(-18,-11):
        site('home',0,.35,6.68,4.41,4.6)
        if year<2000:
            with local(-.5,.37):
                boxbuilding(6.1,4.52,4.22,burnt,tan)
                bricks(6.1,4.52,4.22,brick,130)
                for j in range(2):
                    for i in range(5):
                        x=(i-2)*1.17
                        if i==1 and j==0:door(x,-2.26,c=teal,h=1.47)
                        else:window(x,-2.26,1.23+j*1.925,.71,1.184,sand,lit if (j,i)==(1,3) else None)
                    with local(3.05,0,0,pi/2):
                        for i in [-1,0,1]:window(i*1.31,0,1.239+j*1.925,.64,1.18,sand)
                awning(-1.17,-2.29,1.91,1.79,teal,jade)
                # iron fire escape and rooftop aerial
                for i in range(9):
                    z=.266+i*.213
                    B(2.156-i*.25,-2.689,z,.28,.66,.074,iron)
                    beam((2.156-i*.25,-3,z),(2.156-i*.25,-3,z+.45),.029,iron)
                for y in (-3,-2.37):beam((2.156,y,.716),(.156,y,2.42),.041,iron)
                B(.921,-2.682,2.149,3.35,.82,.098,iron)
                for i in range(14):B(i*.242-.66,-3.074,2.384,.031,.031,.48,iron)
                B(.92,-3.074,2.64,3.37,.041,.053,iron)
                B(2,.83,4.9,.574,.58,1.1,brick)
                B(2,.83,5.49,.674,.674,.15,sand)
                C(-.05,-1.35,5.44,.026,2.1,steel)
                for i in range(4):B(-.051,-1.35,6.04+i*.12,1.041-.169*i,.026,.029,steel)
                blade(-2.5,-2.24,3.13,'RENT',cream,jade,.445)
            car(3.29,-1.36,.02,'b56332','truck',.163)
            for x in (-2,-.37):C(x,-3.09,.45,.243,.58,jade,10)
            strings((-3.17,.39,4.785),(2.17,.39,4.753),14,cream)
            for i in range(6):
                B(-2.43+i*.692,.391,4.15,.419,.047,.53,pick([cream,teal,red,blue]))
        else:
            with local(-.6,.722):
                w=5.4 if year<2010 else 6.2
                h=2.43 if year<2010 else 3.94
                B(0,0,.16+h/2,w,4.01,h,'75a5a1' if year<2010 else cream,.044)
                roof(0,0,h+.16,w,4,slate,1.66)
                for j in range(15):
                    if .26*j<h:B(0,-2.011,.22+.26*j,w,.036,.04,sand)
                for i in [-1,1]:
                    for j in range(1 if year<2010 else 2):
                        window(i*w*.279,-2,1.47+1.762*j,.896,1.11,bone)
                        with local(w/2,i,0,pi/2):window(0,0,1.4+j*1.77,.81,1.14,bone)
                door(0,-2,.54,teal,lit,h=1.53)
                if h>3:window(0,-2,3.241,.81,1.07)
                C(0,-2.056,h+.747,.286,.14,jade,20,front=True)
                B(0,-2.621,.358,w+.07,1.423,.43,oak)
                for i in (-.475,-.161,.161,.475):
                    C(w*i,-3.156,1.501,.103,2.23,bone,8)
                B(0,-2.644,2.634,w+.386,1.551,.19,teal,.019,(.23,0,0))
                stairs(0,-3.71)
                for i in (-1,1):
                    B(i*1.697,-3.444,.491,1.1,.315,.557,oak)
                    for k in range(5):bush(i*1.697-.439+k*.22,-3.444,.846,.19)
                B(1.517,.94,h+1.43,.666,.66,2.21,brick)
                if year>2010:
                    with local(3.806,.83):
                        B(0,0,1.22,1.694,3.3,2.15,cream)
                        roof(0,0,2.29,1.694,3.28,slate,.72)
            car(3.51,-2.3,c=ink,z=.163)
        tree(-3.45,-2.419,2.56)
        tree(3.48,2.421,3.6)
        for i in (-1,1):fence((i*.28-1.483,-3.599,.17),(i*1.094-1.483,-3.599,.17),.4)
        person(-1.48,-3.91,hat=cream)
def row():
    begin('02   •   Tape and strings')
    with local(-6,-11):
        with local(-1.953,.22):
            site('dottie',0,0,4.308,4.876,3.53)
            boxbuilding(4.379,4.88,2.98,'408f85',cream)
            for i in range(7):
                B(0,-2.443,.37+i*.351,4.323,.062,.036,mint)
            for i in (-1.3,1.3):window(i,-2.441,1.205,1.013,.887,bone,glass)
            door(0,-2.457,c=red,glasspane=lit,h=1.371)
            B(0,-2.91,1.978,4.576,1.052,.172,cream,.026)
            B(0,-3.439,1.985,4.62,.057,.095,red)
            sign(0,-2.51,2.637,3.926,.811,jade,'DOTTIE MAE',cream)
            C(-1.001,-.6,3.985,.866,.17,ink,32,front=True)
            for r in (.777,.73,.68):hoop(-1.001,-.705,3.985,r,.015,slate,True,32)
            C(-1.001,-.706,3.985,.335,.023,red,24,front=True)
            C(-1.001,-.731,3.985,.067,.025,cream,front=True)
            blade(1.75,-2.438,2.722,'TAPE',ice,jade,.394)
            glow(0,-2.967,1.41,14)
        with local(2.28,.642):
            site('guitars',0,0,3.317,4.24,4.55)
            storefront(3.317,4.24,4.317,rust,'STRINGS',iron,red,light=cream)
            guitar(.887,-2.48,3.232,.831,.246)

        bench(1.853,-3.47)
        crowd(0,-3.842,5.91,.536,5)
        tree(3.486,3.152,2.85)
    begin('03   •   Songs on paper')
    with local(-6,0):
        with local(-1.913,.49):
            site('cafe',0,0,4.151,4.01,3.709)
            storefront(4.151,4.01,3.887,ochre,'VERSE',jade,teal,'georgiab',light=bone)
            blade(-1.603,-2,3.12,'CAFE',lemon,jade,.438)
            for i in (-1,1):patio(i*1.117,-3.428,red)
        with local(2.311,.73):
            site('press',0,0,3.411,4.58,4.32)
            storefront(3.411,4.58,4.265,cream,'PAPER MOON',burnt,None,light=cream)
            C(.048,-1.068,4.98,.646,.147,ochre,32,front=True)
            C(.275,-1.159,5.144,.518,.041,iron,32,front=True)
            sign(.02,-2.396,1.769,2.927,.348,cream,'P U B L I S H I N G',iron)
        tree(3.307,-2.864,2.57)
        crowd(-1.091,-3.893,5,.51,6)
    begin('04   •   Airwaves')
    with local(-18,11):
        site('radio',0,.52,5.5,4.1,4)
        with local(-.21,.52):
            boxbuilding(5.587,4.126,3.651,'dd9a58',bone)
            for i in range(2):
                for j in [-1,0,1]:
                    window(1.702*j,-2.066,1.061+i*1.842,1.413,.762,cream)
            with local(2.79,0,0,pi/2):
                for i in (-1,1):window(i*1.027,0,1.125,1.39,.77,bone)
            B(-.54,-2.398,1.278,1.936,1.325,2.243,red,.11)
            door(-.54,-3.067,c=iron)
            sign(-.54,-3.098,1.986,1.947,.554,ink,'ON AIR',coral)
            sign(.351,-1.74,4.654,4.861,1.155,red,'W D S T',bone)
            for i in [-1,1]:B(1.972*i,-1.74,4.138,.123,.12,.731,iron)
            with local(-1.524,1.079,3.892):
                for i in range(8):
                    c=bone if i%2 else red
                    for j,k in ringverts(4):
                        r=.712-.078*i;rr=r-.078
                        a=(r*j,r*k,i*.806);b1=(rr*j,rr*k,(i+1)*.806)
                        beam(a,b1,.081,c);beam(a,(-rr*k,rr*j,(i+1)*.806),.049,c)
                        beam(a,(-r*k,r*j,i*.806),.066,c)
                C(0,0,6.792,.044,1.082,steel)
                ball(0,0,7.343,.103,coral)
            for i in [0,1]:
                car(3.646,1.561-i*2.84,0,cream,'van',.168)
        tree(-3.672,-2.113,3.51)
        crowd(.841,-3.422,2,.417,3)

def blocks():
    begin('Streets   •   curbs and paving')
    ground=snow if winter else '74934e'
    asphalt=material('Asphalt','394250' if not rain else '253147',.16 if rain else 0,.19 if rain else .78,grain=11)
    B(4,1,-1.446,61.42,41.84,1.17,walnut,.28)
    B(4,1,-.937,61.26,41.67,.102,brass,.039)
    B(-.37,1,-.493,52.245,41.489,.853,oak,.18)
    B(-.21,1,-.133,51.99,41.37,.254,asphalt,.085)
    for x in range(-18,19,12):
        for y in [-11,0,11]:
            B(x,y,.068,9.183,8.207,.181,'bcae96' if not winter else 'a7a5a0',.078)
            park=(x,y) in [(-18,-11),(6,-11),(-18,0)]
            B(x,y,.154,7.96,7.063,.056,ground if park else ('dad9d5' if winter else 'ae9981'),.021)
            for i in [-1,1]:
                for j in range(-4,5):
                    B(x+j,y+3.82*i,.161,.019,.481,.007,'786960')
                for j in range(-3,4):B(x+4.28*i,y+j,.161,.481,.019,.007,'786960')
            for i,j in [(1,-1),(-1,1)]:
                lampPost(x+i*4.231,y+j*3.764,1.637)
            if (x,y)!=(6,-11):tree(x-3.74,y+3.06,U(2.24,3.68))
            for i in range(4):bush(x-2.604+i*.472,y+3.296,.323,.32)
    for x in range(-24,25,12):
        for y in [-11,0,11]:
            for i in range(-3,4):
                B(x,y+i,.018,.064,.537,.012,cream)
            for j in [-1,1]:
                for i in range(-3,4):B(x+.321*i,y+j*3.929,.016,.177,.448,.011,bone)
                B(x,y+2.624*j,.016,.064,1.63,.011,ochre)
    for y in (-16.5,-5.5,5.5,16.5):
        for x in range(-18,19,12):
            for j in (-1,1):
                for i in range(-3,4):B(x+j*4.39,y+.321*i,.016,.448,.177,.011,bone)
                B(x,y+.065*j,.018,7.872,.049,.015,ochre)
    B(-.282,-18.701,.011,51.526,1.343,.161,ground,.068)
    for x in range(-25,26):
        if x<(-19 if year>=2010 else -16) or x>(23 if year>=2010 else 16):
            tree(x,20.17+U(-.45,.45),U(2.673,4.81),0,rnd.random()<.57)
            bush(x+.31,20.793,.33,.557)
        if x%6==1:tree(x,-18.691,U(1.759,2.584),.087)
        if x%8 in (1,2,3,4):bush(x+.19,-18.752,.21,U(.289,.61))
        if x%9==1:lampPost(x-3,-18.319,1.372)
    for y in range(-18,19,3):tree(-25.81,y,U(2.31,3.72),0)
    for y in (-16.5,-5.5,5.5,16.5):
        for j in range(4):
            if year>=2025 and y==-16.5 and j==3:continue
            t=pick([-1,1])
            if 'mesh' not in cli:car(-18+j*12+U(-2.71,2.71),y-.639*t,t*pi/2,kind=pick(['sedan','truck','sedan','van']))
    for x in range(-24,25,12):
        for y in [-10.88,.614,11.27]:
            j=pick([-1,1])
            if 'mesh' not in cli:car(x-.68*j,y+U(-1.84,1.84),0 if j==1 else pi)
    rnd.seed(2288)
    water=material('River','277d90',.14,.236,grain=2.89)
    B(30.025,1,-.678,9.011,41.211,.638,water,.122)
    for i in range(400):
        x=U(25.893,34.069);y=U(-19.28,21.36)
        B(x,y,-.351,.031,U(.15,.622),.016,pick(['6bbeb7','3c99ac','2b8994']))
def rig():
    begin('Sky   •   color script')
    bg.inputs[0].default_value=(*rgb('80a1f7' if night else 'afc8ff' if dusk else 'c5e1ff'),1)
    bg.inputs[1].default_value=.338 if night else .527 if dusk else .641
    main=light('SUN',(-24,-35,38),(0,0,0),.403 if night else 1.83 if dusk else 1.093 if rain else 3.53,'9cc2ff' if night else 'ff9a57' if dusk else 'd9ecff' if rain else 'ffe0b5',.42 if rain else .104)
    light('AREA',(24,13,29),(0,0,0),4141 if night else 7604 if dusk else 10900,'61b2ff' if night else 'ffc998',22)
    light('AREA',(12,-26,18),(0,0,0),1560 if night else 3895,'77a8ff' if night else 'ffd7b1',18)
    s.view_settings.exposure=.51 if night else .36 if rain else .1
def city():
    blocks()
    rnd.seed(1180)
    apt()
    rnd.seed(944)
    row()
    districts()
    rig()
    finish()
    width=int(arg('width',1800))
    target=Vector((3,.4,2.25))
    view(target+Vector((52,-83,69)),target,float(arg('span',78)),width,round(width*.776))
    data={id:dict(corners=[project(p) for p in corners],roof=project(top),entry=project(entry)) for id,(corners,top,entry) in sites.items()}
    data['origin']=[project((0,0,0)),project((1,0,0)),project((0,1,0)),project((0,0,1))]
    name=arg('out','trial')
    (work/(name+'.json')).write_text(json.dumps(data))
    if 'mesh' in cli:exec(compile((src/'export.py').read_text(encoding='utf-8-sig'),'export.py','exec'),globals())
    else:render(work/name,'save' in cli)


def tower(x,y,z,w,d,levels,c,trim,glasscol=glass,step=1.18):
    with local(x,y,z):
        h=levels*step
        B(0,0,h/2,w,d,h,c,.056)
        for q in range(levels):
            B(0,0,(q+.535)*step,w+.037,d+.036,step*.70,glasscol)
            B(0,0,(q+.966)*step,w+.14,d+.14,step*.094,trim)
            if night or dusk:
                for j in range(int(w/.61)):
                    if rnd.random()<.38:B(-w/2+.41+j*.593,-d/2-.027,(q+.53)*step,.459,.032,step*.63,pick([lit,lit2,lightblue]))
                for j in range(int(d/.61)):
                    if rnd.random()<.34:B(w/2+.027,-d/2+.41+j*.593,(q+.53)*step,.032,.431,step*.643,pick([lit,lit2]))
        for i in [-1,1]:
            for j in range(int(w/.61)+1):B(-w/2+j*w/int(w/.61),i*d/2,h/2,.078,.115,h,trim)
            for j in range(int(d/.61)+1):B(i*w/2,-d/2+j*d/int(d/.61),h/2,.115,.078,h,trim)
        B(0,0,h,w+.139,d+.117,.19,snow if winter else c,.041)
        hvac(0,0,h+.102,w*.253)
def music_business():
    begin('05   •   Big Wheel Records')
    with local(-6,11):
        site('wheel',0,.27,6.327,4.761,6.08)
        boxbuilding(6.426,4.856,4.52,'842d23',cream)
        bricks(6.426,4.856,4.52,brick,92)
        for level in range(2):
            for side in (-1,1):
                for i in range(2):
                    window((1.621+i*.971)*side,-2.434,1.274+2.145*level,.63,1.25,cream)
                with local(side*3.212,.04,0,pi/2*side):
                    for i in (-1,0,1):window(i*1.53,0,1.273+2.147*level,.792,1.3,cream)
        for i in [-1,1]:
            for j in [-1,1]:
                B(i*3.081,j*2.337,2.616,.383,.371,5.02,sand)
                B(i*3.081,j*2.337,5.173,.473,.482,.195,bone)
        B(0,-2.575,2.821,2.416,.773,5.298,cream,.07)
        for i in (-1,1):
            door(i*.372,-2.986,c=iron,w=.629,h=1.689)
            C(i*1.075,-3.119,2.831,.13,5.516,sand,10)
        B(0,-3.193,2.121,2.468,.789,.163,iron,.038)
        sign(0,-3.109,2.624,2.104,.76,burnt,'BIG WHEEL',cream)
        text(0,-2.993,3.319,'R E C O R D S',.247,walnut)
        for i in (-1,1):B(1.104*i,-1.616,5.57,.137,.225,1.993,iron)
        # rotating-wheel silhouette
        C(0,-1.61,6.327,1.49,.283,red,40,front=True)
        hoop(0,-1.79,6.327,1.324,.064,lemon,True,36)
        for x,z in ringverts(12):tube((0,-1.78,6.327),(1.29*x,-1.78,6.327+1.29*z),.044,lemon)
        C(0,-1.859,6.327,.468,.186,brass,24,front=True)
        text(0,-1.99,6.327,'W',.691,bone,'georgiab')
        glow(0,-2.861,6.65,21)
        if year>=2000:
            tower(-.515,1.04,4.93,4.657,2.72,4,iron,slate)
        for x in [-3.68,3.71]:tree(x,-2.72,2.528,.16,True)
        for i in [-1,1]:
            for j in range(3):bush(i*(1.735+j*.513),-2.865,.52,.409)
        crowd(.271,-3.747,3.46,.57,4)
    begin('06   •   Hard Country and talent office')
    with local(6,11):
        with local(-1.961,.39):
            site('hard',0,0,4.31,5.095,6.74)
            boxbuilding(4.275,5.056,2.128,iron,brass,units=False)
            tower(0,.132,2.669,4.236,4.694,4 if year<2010 else 6,jade,'629891')
            for i in [-1,1]:door(i*.417,-2.534,c=iron,glasspane=lit,h=1.43)
            sign(0,-2.631,2.16,4.456,.84,jade,'HARD COUNTRY',lemon)
            for i in [-1,1]:B(1.638*i,-2.183,4.04,.2,.995,7.66,sand)
            B(0,-2.169,7.12,4.099,.664,.66,sand)
            C(0,-2.475,7.414,.879,.238,jade,8,front=True)
            text(0,-2.626,7.422,'HC',.83,lemon,'georgiab')
            awning(0,-2.561,1.736,2.917,teal,teal)
            glow(0,-3.49,2.56,21)
        with local(2.336,-.46):
            site('agents',0,0,3.426,3.983,4.381)
            storefront(3.426,3.983,4.238,'c36c39','BOOKING',jade,ochre,light=bone)
            blade(1.335,-1.976,3.608,'AGENT',ice,jade,.425)
            B(.299,.384,4.931,.82,.701,.741,tan)
        crowd(0,-3.559,5.237,.71,7)
        if year>=2000:
            with local(2.229,2.571):tower(0,0,.155,3.138,2.138,6,slate,iron)
    begin('07   •   Smokehouse chapel')
    with local(-18,.24):
        site('smoke',-.72,.016,4.746,5.391,5.11)
        with local(-.691,.018):
            B(0,0,1.889,4.663,5.279,3.526,'8f3528',.051)
            bricks(4.663,5.279,3.526,rust,122)
            roof(0,0,3.632,4.676,5.318,slate,1.991,cream)
            for j in [-1,1]:
                with local(j*2.331,0,0,j*pi/2):
                    for i in (-1,0,1):
                        window(i*1.496,0,1.816,.853,1.681,sand,lit)
                        C(i*1.496,-.024,2.702,.489,.11,sand,16,front=True)
                        C(i*1.496,-.095,2.702,.402,.043,lit,16,front=True)
                window(1.597*j,-2.648,1.961,.686,1.73,cream,lit)
            B(0,-2.66,2.592,1.941,.911,4.845,burnt)
            sign(0,-3.189,2.691,2.883,.686,ink,'SMOKEHOUSE',lemon)
            door(0,-3.13,.404,teal,lit,1.241,1.81)
            stairs(0,-3.722)
            C(0,-3.15,3.981,.617,.284,cream,24,front=True)
            C(0,-3.32,3.981,.517,.141,teal,24,front=True)
            text(0,-3.429,3.991,'S',.939,bone,'georgiaz')
            B(0,-2.523,5.1,2.193,1.731,.22,cream)
            B(0,-2.523,5.681,1.281,1.281,1.106,cream)
            for j in (-1,0,1):B(j*.309,-3.174,5.704,.196,.056,.856,jade)
            C(0,-2.523,7.129,1.279,1.94,slate,4,.031)
            ball(0,-2.523,8.117,.148,brass)
            glow(0,-3.762,3.67,19)
        for i in [-1,1]:
            tree(2.974,i*2.317,3.338)
        bench(3.123,-.379,pi/2)
        fence((1.58,-3.58,.166),(3.821,-3.58,.166))
        crowd(-.328,-4.09,4,.17,4)
def skyline():
    begin('City silhouette   •   bank towers')
    # Skyline is built up gradually behind the original blocks
    for x,w,h,c in [(-14.42,3.17,5,brick),(-10.641,3.394,7,slate),(-7.45,2.491,4,tan),(.31,3.97,6,slate),(5.938,3.281,7,burnt),(10.023,3.126,5,slate),(14.072,3.119,3,brick)]:
        tower(x,19.675,.026,w,2.93,h,c,tin if c==slate else sand,step=.971)
        if x==-10.641:
            with local(x,19.647,6.851):
                B(0,0,.587,2.913,2.497,1.208,tan,.042)
                for i in (-1,1):
                    for j in (-1,1):B(1.321*i,1.119*j,.787,.237,.245,1.774,cream,.031)
                B(0,0,1.91,2.073,1.93,1.631,sand,.035)
                C(0,0,3.334,1.425,1.591,jade,4,.343)
                C(0,0,4.452,.048,1.442,brass)
                for a in (0,pi/2):
                    with local(0,0,0,a):
                        C(0,-1.066,2.024,.657,.197,iron,28,front=True)
                        C(0,-1.177,2.024,.542,.053,lit,24,front=True)
                        beam((0,-1.221,2.024),(-.307,-1.221,2.158),.075,iron)
                        beam((0,-1.221,2.024),(.162,-1.221,2.426),.057,iron)
        if x==.31:
            with local(x,19.672,h*.971):
                B(0,0,.539,2.998,2.7,1.122,brick,.081)
                B(0,0,1.514,1.789,2.13,.934,sand,.05)
                sign(0,-1.421,.692,3.487,1.149,red,'HOTEL',lemon)
        if x==5.938:
            C(x,19.677,h*.971+.606,1.161,1.185,tan,12)
            C(x,19.677,h*.971+1.596,1.417,.941,jade,12,.461)
            C(x,19.677,h*.971+2.176,.119,1.31,brass)
    if year>=2000:
        with local(-3.225,19.512):
            tower(0,0,.036,4.441,3.022,10,'466479',tin,step=1.037)
            B(0,0,11.257,3.701,2.594,1.657,glass)
            for side in (-1,1):
                B(side*1.883,0,6.201,.631,3.274,12.419,'d3baa2')
                B(side*1.883,0,12.631,.623,.793,1.537,'ac9b87')
                C(side*1.883,0,14.973,.183,3.592,iron,8,.049)
                ball(side*1.883,0,16.815,.088,coral)
            C(0,0,11.961,1.447,1.369,tin,8,.273)
    else:
        with local(-3.482,19.36):
            tower(0,0,.026,3.329,2.879,5,brick,tan,step=.971)
            waterTank(.321,0,4.901,.801)
    if year>=2010:
        for x,h in [(-17.822,6),(17.818,8),(21.779,7),(2.958,10)]:
            tower(x,19.8,.011,2.514,2.76,h,iron,tin,step=1.14)
    if year>=2025:
        tower(10.174,18.97,5.089,2.712,2.128,7,jade,'568a93')
def broadway():
    begin('08   •   Lower Broadway')
    with local(6,0):
        with local(-2.771,.12):
            site('rose',0,0,2.787,5.238,5.465)
            storefront(2.773,5.236,5.291,'bf5350','ROSE',burnt,None,'georgiab',cream,pink)
            blade(-1.097,-2.633,4.061,'ROSE',pink,burnt,.739)
            B(0,-3.135,1.769,2.811,1.123,.193,red)
            B(0,-3.679,1.77,2.852,.077,.086,pink)
            glow(.401,-3.69,2.221,29,'ff3478')
        with local(.044,-.21):
            site('stag',0,0,2.694,4.61,4.42)
            storefront(2.711,4.623,4.282,ochre,'STAG',iron,red,light=lemon)
            guitar(-.162,-2.812,4.102,1.166,.237)
            blade(1.047,-2.319,3.325,'BAR',coral,iron,.473)
        with local(2.799,.091):
            site('blue',0,0,2.72,5.194,5.91)
            storefront(2.724,5.212,5.737,'327b87','BLUE',iron,teal,'georgiab',cream,ice)
            blade(1.051,-2.656,4.474,'BLUE',ice,iron,.769)
            B(0,-2.814,2.769,2.706,.715,.126,iron)
            B(0,-3.148,2.821,2.745,.103,.084,ice)
            glow(.83,-3.043,3.941,34,'00f5ff')
            with local(1.36,-.231,0,pi/2):
                for i in [-1,0,1]:
                    window(1.364*i,0,4.641,.779,1.241)
                sign(0,-.232,2.61,3.829,.729,iron,'LIVE MUSIC',ice)
            if year>=2010:
                for j in (-1,1):strings((j,-2,7.435),(j,2,7.435),9)
                for j in (-1,1):
                    for k in (-1,1):C(j,k*2,6.889,.043,1.646,iron)
                crowd(0,0,2,3,9,5.987)
        crowd(.02,-3.716,7.912,.63,22 if night else 10)
        for x in (-3.719,3.811):
            C(x,-3.85,1.847,.063,3.575,iron)
        strings((-3.719,-3.85,3.631),(3.811,-3.85,3.631),19,sag=.649)
    begin('09   •   The Palace')
    with local(18,0):
        with local(-2.853,.431):
            site('pawn',0,0,2.622,5.019,3.875)
            storefront(2.621,5.031,3.697,brick,'VINYL' if year>=2010 else 'PAWN',teal,ochre,light=bone)
            blade(-1.011,-2.506,3.45,'VINYL' if year>=2010 else 'CASH',lemon,red,.453)
        with local(1.192,.368):
            site('palace',0,0,5.291,5.419,5.747)
            boxbuilding(5.289,5.429,4.967,'bb4c30',sand)
            bricks(5.289,5.429,4.967,rust,98)
            for j in [-1,1]:
                with local(2.654*j,.1,0,pi/2*j):
                    for i in range(5):
                        B(i-2,0,2.687,.258,.179,4.819,sand)
                    sign(0,-.126,3,4.252,1.139,burnt,'PALACE',cream,'georgiab')
                for i in range(3):
                    B(j*(1.394+i*.471),-2.851,3.02,.387,.39,6.467-.538*i,ochre,.051)
                    B(j*(1.394+i*.471),-3.058,4.297,.066,.06,3.66-.44*i,lemon)
                for i in range(2):door((i+.5)*.942*j,-2.747,c=walnut,glasspane=lit,w=.792,h=1.49)
            B(0,-2.804,3.634,2.67,.412,6.25,cream,.039)
            B(0,-3.046,4.761,2.232,.169,3.756,'812222',.039)
            C(0,-3.182,5.467,.927,.185,iron,24,front=True)
            hoop(0,-3.301,5.467,.831,.047,lemon,True)
            text(0,-3.315,5.437,'P',1.526,lemon,'georgiaz')
            B(0,-3.315,2.177,5.77,1.79,.867,cream,.087)
            for k in (-1,1):
                B(0,-3.315,2.172+k*.461,5.933,1.951,.156,red,.034)
                for i in range(23):ball(-2.786+i*.252,-4.309,2.179+k*.451,.059,lemon,n=1)
            text(0,-4.231,2.345,'JUNE ELLIS' if year>=2010 else 'WRITERS NIGHT',.454,ink)
            text(0,-4.231,1.994,'SOLD OUT' if year>=2010 else 'DOORS AT SEVEN',.31,burnt)
            sign(0,-3.642,3.281,5.213,1.083,red,'PALACE',lemon,'georgiab',.824)
            glow(0,-4.568,3.401,42,'ff5824')
            glow(0,-3.557,1.41,31)
            crowd(.027,-3.519,5,.74,13 if night else 7)

def riverfront():
    begin('10   •   Cumberland iron bridge')
    with local(29.37,5.5):
        for i in (-1,1):
            for j in (-1,1):
                B(3.826*i,1.191*j,-.107,.691,.623,.81,sand,.056)
                lampPost(3.831*i,1.193*j,1.571)
            B(0,1.043*i,.101,10.174,.334,.159,tin)
            # bowstring iron truss
            outline=[]
            for k in range(11):
                x=(k-5)*.761
                z=2.513*(1-(x/3.812)**2)+.215
                outline.append((x,i*1.239,z))
                beam((x,i*1.239,.151),(x,i*1.239,z),.091,'993924')
                if k:
                    beam(outline[-2],outline[-1],.164,red)
                    beam(outline[-2],(x,i*1.239,.157),.059,'993924')
                if 3<=k<=7 and i==1:beam((x,-1.239,z),(x,1.239,z),.08,red)
            B(0,i*1.239,.269,10.178,.161,.203,red)
        B(0,0,.004,10.203,2.654,.15,slate)
        B(0,0,.085,10.24,.069,.019,cream)
        if 'mesh' not in cli:car(-1.726,-.493,pi/2,cream,z=.103)
    begin('11   •   River Queen')
    with local(29.521,-8.88):
        site('queen',0,0,3.014,7.737,2.716)
        B(0,.297,-.096,3.216,6.57,.634,iron,.219)
        C(0,-2.843,-.087,1.584,.616,iron,24)
        for i in (0,1):
            z=.274+i*1.16
            B(0,.168,z,3.367,6.89,.181,bone,.087)
            C(0,-2.927,z,1.657,.179,bone,24)
            B(0,0,z+.583,2.359,5.417,1.072,bone,.128)
            for side in (-1,1):
                for k in range(11):
                    y=-3.242+.641*k
                    C(1.569*side,y,z+.582,.044,1.124,red)
                    if k>0 and k<10:
                        B(side*1.179,y,z+.634,.062,.392,.691,glass if not night else lit)
                for k in range(28):C(side*1.63,-3.307+k*.242,z+.235,.024,.45,cream,6)
                B(side*1.631,0,z+.463,.055,6.699,.065,red)
                B(side*1.681,0,z+.051,.052,6.81,.082,red)
        B(0,.172,2.621,3.229,6.914,.164,cream,.073)
        B(0,-1.56,3.024,1.53,1.297,.734,cream,.059)
        B(0,-1.621,3.133,1.589,1.332,.324,glass)
        B(0,-1.59,3.456,1.781,1.519,.129,red,.034)
        for j in [-1,1]:
            C(.811*j,.35,3.764,.218,2.367,ink)
            for i in range(3):C(.811*j,.35,4.43+i*.165,.255,.097,ochre)
            C(.811*j,.35,4.976,.284,.179,iron,10,.361)
            strings((.811*j,.35,4.756),(j*1.588,3.599,2.741),12)
        tube((-1.49,3.743,.394),(1.491,3.743,.394),.783,red,16)
        for j,k in ringverts(12):B(0,3.743+j*.748,.394+k*.748,2.878,.171,.133,oak)
        with local(1.659,.277,0,pi/2):sign(0,0,1.491,4.76,.551,red,'R I V E R   Q U E E N',bone)
        C(0,-3.991,1.484,.046,2.19,iron)
        strings((0,-3.991,2.544),(.81,.35,4.876),12)
        for i in range(8):person(1.462,U(-2.9,2.9),pi/2,1.556)
        glow(1.841,-1.1,2.05,19)
    begin('12   •   Riverside landing')
    for y in [-12.263,-6.211,12.435,17.116]:
        B(26.68,y,-.029,2.464,1.27,.181,walnut)
        for i in range(10):B(25.601+i*.237,y,.069,.215,1.256,.064,tan)
        for i in (-1,1):C(27.717,y+i*.536,-.061,.109,1.346,oak)
    for k in range(23):
        y=-18.896+k*1.738
        if abs(y-5.5)>1.64:
            C(25.474,y,-.091,.123,1.16,oak)
            C(25.474,y,.464,.123,.13,bone)
    with local(18,-11):
        site('depot',-.738,.21,6.134,4.443,3.64)
        with local(-.611,.892):
            B(0,0,1.383,5.598,3.733,2.49,brick)
            bricks(5.598,3.733,2.49,burnt,51)
            for i in (-2,-1,1,2):window(i*1.051,-1.879,1.217,.639,1.336,bone)
            door(0,-1.889,c=jade,glasspane=lit)
            B(0,-2.52,1.819,6.02,1.341,.165,jade,.032,(.155,0,0))
            for i in [-1,1]:C(i*2.717,-3.091,.975,.074,1.637,iron)
            roof(0,0,2.638,5.743,3.827,jade,1.847,bone)
            sign(0,-2.006,2.755,4.861,.981,cream,'NASHVILLE',red,'georgiab')
            with local(2.794,0,0,pi/2):
                sign(0,0,1.956,3.679,.656,burnt,'TOURS',cream)
                door(0,0,c=jade)
            glow(.002,-2.638,1.124,17)
        waterTank(2.763,2.19,.164,.806,'TN')
        car(.272,-3.011,pi/2,jade,'bus',.168)
        for i in range(2):bench(3.486,-2.647+1.456*i,pi/2)
        crowd(.61,-1.764,4.159,.384,5)
        tree(-3.689,-2.141,2.672)
def park():
    begin('13   •   Union green')
    with local(6,-11):
        site('green',-.467,1.137,5.22,3.437,3.196)
        B(0,-.719,.195,3.326,6.174,.052,'c9af82')
        B(0,-1.916,.203,8.601,1.447,.049,'c9af82')
        with local(-.214,1.339):
            C(0,0,.434,2.681,.527,brick,8)
            C(0,0,.727,2.719,.103,tan,8)
            for i,j in ringverts(8):
                C(i*2.428,j*2.428,1.746,.082,2.01,cream,8)
                C(i*2.428,j*2.428,.947,.139,.416,cream,8)
                if i<.99 and i>-.99:
                    B(i*2.233,j*2.233,1.479,.397,.439,1.36,ink)
            C(0,0,2.764,2.828,.221,bone,8)
            C(0,0,3.349,2.941,1.069,snow if winter else teal,8,.592)
            C(0,0,3.871,.541,.439,cream,8)
            C(0,0,4.291,.744,.522,teal,8,.031)
            ball(0,0,4.577,.102,brass)
            for i in [-1,1]:person(.744*i,-.938,0,.79,cream)
            strings((-1.661,-1.781,2.671),(1.661,-1.781,2.671),11)
            glow(0,-1.086,2.14,21)
        if winter:
            tree(2.563,-1.061,4.021,.16,True)
            for j in range(30):
                a=j*2.2;r=.95-.021*j;ball(2.563+r*cos(a),-1.061+r*sin(a),1.383+.076*j,.085,pick([coral,ice,lemon]),n=1)
        for j in (-1,1):
            tree(3.405*j,2.496,3.543)
            tree(3.492*j,-3.068,2.322)
            bench(2.457*j,-2.734,pi)
            lampPost(j*1.91,-.783,1.491)
            for k in range(6):bush(j*3.71,-.635+k*.463,.396,.363)
        crowd(-.592,-2.193,3.671,1.509,16 if not rain else 4,.24)
def complex_lot():
    begin('14   •   Ridgeline parcel')
    with local(18,11):
        site('ridge',0,0,7.154,5.01,4.198 if year<2010 else 6.098)
        if year<2010:
            with local(-1.022,.253):
                boxbuilding(5.61,4.316,2.849,'9d6442',tan)
                bricks(5.61,4.316,2.849,burnt,80)
                for x in [-1.309,1.309]:
                    B(x,-2.237,1.093,2.233,.16,1.842,slate)
                    for j in range(10):B(x,-2.325,.36+j*.171,2.164,.055,.035,iron)
                sign(0,-2.317,2.632,4.935,.669,cream,'FREIGHT' if year<2000 else 'FOR SALE',burnt)
                waterTank(-1.146,1.019,3.099,.709)
            if year<2000:car(2.878,-1.271,0,red,'truck',.158)
            for i in range(8):
                B(U(2.306,3.391),U(.61,2.725),.477,.535,.56,.609,tan,.024)
            fence((-3.889,-3.311,.159),(-1.723,-3.311,.159),.73,iron)
            tree(3.287,2.831,2.63)
        else:
            boxbuilding(7.56,4.946,3.176,walnut,brass,units=False)
            B(0,-2.497,1.979,7.421,.207,2.978,glass,.064)
            for j in range(-7,8):B(.493*j,-2.611,1.824,.075,.125,3.269,brass)
            tower(-1.323,.788,3.539,4.928,3.451,2,'3e6866',cream)
            if year>=2025:
                tower(2.316,.024,3.569,2.999,4.671,3,iron,tin)
                for i in range(6):B(1.116+i*.47,-2.51,3.854,.174,.56,7.368,oak,.047)
                C(2.264,-2.908,5.929,1.364,.189,iron,32,front=True)
                hoop(2.264,-3.019,5.929,1.243,.043,lemon,True)
                text(2.264,-3.063,5.916,'JE',1.193,lemon,'georgiaz')
                glow(2.287,-3.633,5.433,26)
            for i in [-1,1]:door(-1.019+i*.432,-2.619,c=jade,glasspane=lit,h=1.67)
            sign(-1.241,-2.927,2.713,5.574,1.014,iron,'RIDGELINE',lemon,'georgiab')
            for i in range(5):bush(1.301+i*.535,-3.051,.576,.447)
            crowd(-1.47,-3.617,3.064,.596,5)
            glow(-1.21,-3.626,2.312,35)
            if year>=2025:
                B(-2.21,-27.498,.041,7.579,1.254,.039,slate)
                text(-2.21,-27.498,.068,'JUNE ELLIS WAY',1.117,cream,flat=True)
                C(4.184,-25.871,1.263,.062,2.281,iron)
                sign(4.184,-25.871,2.348,3.071,.572,jade,'JUNE ELLIS WAY',bone)
                C(4.279,-3.913,1.167,.049,2.151,iron)
                sign(4.279,-3.913,2.249,2.681,.45,jade,'JUNE ELLIS WAY',bone)
def districts():
    rnd.seed(943)
    music_business()
    rnd.seed(1992)
    skyline()
    rnd.seed(566)
    broadway()
    rnd.seed(373)
    park()
    rnd.seed(481)
    riverfront()
    complex_lot()
    details()
def details():
    rnd.seed(118)
    begin('15   •   Sidewalk stories')
    # corner lights and cast iron signal poles
    for x in [-12,0,12,24]:
        for y in [-5.5,5.5]:
            for sx,sy in [(-1,1),(1,-1)]:
                with local(x+sx*1.727,y+sy*1.742,0,pi if sy<0 else 0):
                    C(0,0,1.232,.041,2.287,iron)
                    B(0,0,2.086,.32,.317,.806,ochre,.039)
                    for a in (0,pi/2):
                        with local(0,0,0,a):
                            B(0,-.162,2.093,.267,.041,.736,iron)
                            for j in range(3):C(0,-.204,2.32-j*.229,.08,.061,(coral if j==0 else ice) if (j==0 and a==0 or j==2 and a!=0) else ink,9,front=True)
    for x,y in [(-2,-3.46),(9.91,-3.583),(-9.812,-14.45),(14.013,-14.38),(9.81,7.952),(-21.891,7.469),(-13.862,3.613)]:
        C(x,y,.413,.123,.492,red)
        C(x,y,.722,.166,.133,red,10,.051)
        B(x,y,.542,.427,.148,.141,red)
        B(x,y,.63,.314,.314,.031,cream)
    for x,y in [(-6.357,3.118),(5.821,3.19),(18.644,3.303),(-17.537,14.319)]:
        B(x,y,.591,1.673,.823,.851,jade,.035)
        B(x,y,1.051,1.699,.879,.118,iron)
        B(x,y+.027,.593,1.742,.279,.396,teal)
    # hand painted wall ads, roof access, roof gardens
    with local(-18,-11):
        if year<2000:
            C(-2.243,-3.872,.587,.174,.771,blue)
            B(-2.243,-3.872,.892,.38,.315,.417,blue,.067)
            B(-2.243,-4.043,.979,.326,.031,.044,ink)
            B(-.269,-3.315,2.872,.768,.057,.408,cream)
            text(-.269,-3.355,2.868,'3B',.416,burnt)
            glow(1.173,-2.716,3.116,7)
        else:
            for j in range(7):
                C(-3.112+.726*j,-2.869,1.041,.114,.157,brick)
                bush(-3.112+.726*j,-2.869,1.189,.147)
            if year>=2025:
                for i in (-1,1):
                    C(i*2.144-.573,-3.455,2.176,.213,.362,walnut,10,.256)
                    bush(i*2.144-.573,-3.455,2.408,.34)
    with local(-2.016,-10.183,0,pi/2):
        sign(0,-.041,2.769,3.489,1.034,burnt,'REPAIRS',sand,'georgiab')
    with local(-1.956,.657,0,pi/2):
        sign(.044,-.05,2.746,3.719,.794,jade,'SONGS',cream,'georgiab')
        window(.81,.001,3.653,.656,.667,jade)
        window(-.81,.001,3.653,.656,.667,jade)
    with local(20.217,10.93,0,pi/2):
        if year<2010:sign(0,-.117,1.447,3.461,1.152,burnt,'COTTON',cream)
    for x,y,h in [(-3.281,.37,4.561),(3.497,1.189,5.623),(6.346,.85,4.576),(-19,10.813,3.961),(19.912,.559,5.229),(-4.331,-10.991,3.327)]:
        for j in range(2):
            C(x+.377*j,y,h+.192,.136,.486,tin)
            C(x+.377*j,y,h+.452,.183,.083,iron)
        B(x-.318,y-.633,h+.218,.562,.693,.678,brick,.023)
        B(x-.318,y-.633,h+.584,.712,.797,.074,sand)
    for j in range(4):
        with local(12.38,-11.06):
            bush(1.096+j*.38,3.087,.353,.268)
    for y in (-5.5,5.5):
        for x in [-18,-6,6,18]:
            if x==18 and y>0:continue
            for j in (-1,1):
                B(x,y+j*1.24,.013,8.109,.032,.012,sand)
    for x in [3.749,8.327,15.993,20.625]:
        C(x,-7.681,2.059,.044,4.094,iron)
        strings((x,-7.681,4.121),(x,-3.763,3.619),9,lamp,.5)
        C(x,-3.763,1.953,.049,3.341,iron)
    # riverside promenade
    for j in (-16.82,-13.972,-9.391,-3.146,1.326,9.328,15.168,19.156):
        lampPost(25.441,j,1.626)
    for x in (25.63,33.089):
        glow(x,4.19,.941,37,'ff8344')
    for x,y in [(-20.451,-14.881),(-5.91,-14.812),(7.686,-4.653),(20.531,-3.962),(-18.689,-3.871),(4.161,8.019)]:
        glow(x,y,.933,7,'ffae66',.493)
    # Stage lighting
    glow(7.127,-10.913,2.051,23,'45a8ff')
    glow(4.866,-10.913,2.051,24,'ff474b')
    for x in [-2.52,3.514,7.71,14.692,20.88]:
        glow(x,-4.257,1.543,17,pick(['ff5030','ff3c92','54d4ff']),.62)
    if winter:
        begin('Season   •   December')
        for x in range(-23,24,3):
            ball(x,-18.715,.15,.631,snow, .77,.41,jitter=.087)
        for x,y,h,w in [(-7.946,-13.242,2.311,4),(-3.757,-12.567,2.428,3),(-7.901,-1.684,2.449,4),(19.245,-3.748,3.936,5.729),(-6,7.553,3.247,3.044)]:
            strings((x-w/2,y,h),(x+w/2,y,h),14,sag=.393)
        for x in [-12,0,12,24]:
            for y in [-11,0,11]:
                for j in range(5):
                    ball(x+1.419,y+j*1.16-2.391,.113,.363,snow,1.71,.591,jitter=.103)
        for x,y in [(-20.686,-13.772),(8.623,-13.143),(-15.68,-2.174)]:
            for j in range(3):ball(x,y,.452+.376*j,.347-.064*j,bone)
            C(x,y,1.364,.261,.062,ink)
            C(x,y,1.519,.163,.266,ink)
            C(x,y-.224,1.203,.058,.184,'fc6e25',8,.003,True)
            C(x,y,1.008,.271,.087,red)
    if autumn:
        begin('Season   •   October')
        for j in range(185):
            x=pick([-24,-12,0,12,24])+pick([-1,1])*U(.932,1.329)
            y=U(-17.3,17.3)
            B(x,y,.033,.131,.085,.009,pick(foliage),rot=(0,0,U(0,pi)))
        for x,y in [(-18,-14.538),(6,-14.131),(-6,7.604),(-4.495,-3.419),(-15.163,-3.144)]:
            for j in range(3):
                ball(x+j*.384,y,.398,.216,'f97c1a',1,.933)
                C(x+j*.384,y,.633,.036,.183,jade)
    if spring:
        begin('Season   •   April')
        for x in range(-18,19,12):
            for j in range(7):
                ball(x+j*.294,-18.796,.487,.154,pick(['f5b0c1',bone,red]),n=1)
city()
