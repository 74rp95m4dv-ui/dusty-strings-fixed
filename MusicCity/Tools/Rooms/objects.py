# Street furniture and scale figures
foliage=['406d44','72913e','8d9c3e','49764c','225844','708d42']
if autumn:foliage=['ca491d','b73518','ee922a','efb52f','983b23','647635']
if spring:foliage=['93be51','efbac1','78ab52','50955a','f9d5d2']
if winter:foliage=['668383','446163','476565','608184']
def bush(x,y,z,r):
    ball(x,y,z,r,pick(foliage),1,.86,jitter=.12)
    if winter:ball(x,y,z+.45*r,r*.88,snow,1,.56,jitter=.07)
def tree(x,y,h=3,z=.16,pine=False):
    c=pick(foliage)
    tube((x,y,z),(x,y,z+h*.83),h*.047,walnut,8,.033)
    if pine:
        for j in range(3):
            r=h*(.24-.04*j)
            C(x,y,z+h*(.44+.19*j),r,h*.43,[jade,'1e5647','297259'][j],10,.018)
            if winter:C(x,y,z+h*(.49+.19*j),r*.86,h*.37,snow,10,.018)
    else:
        for i in range(4):
            a=i*2.4
            ax=x+cos(a)*h*.18;ay=y+sin(a)*h*.18;az=z+h*(.61+.043*i)
            tube((x,y,z+h*.31),(ax,ay,az),h*.023,walnut,7,.026)
            if not winter or i%2==0:
                ball(ax,ay,az,h*.206,c,1,1.18,2,.125)
                if winter:ball(ax,ay,az+h*.13,h*.187,snow,1,.61,2,.09)
        ball(x,y,z+.85*h,h*.225,c,1,1.18,2,.14)
        if winter:ball(x,y,z+.98*h,h*.2,snow,1,.72,2,.09)
def bench(x,y,a=0):
    with local(x,y,.15,a):
        for i in (-.4,.4):
            B(i,0,.12,.06,.37,.25,iron)
            B(i,.15,.32,.05,.05,.47,iron)
        for k in range(3):B(0,k*.112-.112,.27,1.2,.094,.043,tan)
        for k in range(2):B(0,.14,.42+.11*k,1.2,.055,.09,oak)
def lampPost(x,y,h=1.95):
    C(x,y,.34,.11,.44,iron,10,.077)
    C(x,y,h/2+.15,.045,h,iron)
    C(x,y,h,.2,.15,iron,8,.06)
    C(x,y,h+.19,.14,.32,lamp,8,.2)
    C(x,y,h+.4,.25,.135,iron,8,.055)
    ball(x,y,h+.5,.05,brass,n=1)
    glow(x,y,h+.14,18,'ffba62',.33)
def fence(a,b,h=.54,c=cream):
    a=Vector(a);b=Vector(b);n=max(1,round((b-a).length/.25))
    for i in range(n+1):
        x,y,z=a.lerp(b,i/n)
        B(x,y,z+h/2,.09,.09,h,c)
        C(x,y,z+h+.038,.063,.08,c,4,.001)
    for k in (.25,.74):
        beam(a+Vector((0,0,h*k)),b+Vector((0,0,h*k)),.054,c)
def person(x,y,a=0,z=.165,hat=None):
    with local(x,y,z,a,U(.87,1.13)):
        skin=pick(['f4b68a','b76a41','914d31','612f1d'])
        shirt=pick([red,teal,ochre,cream,blue,iron,'d47268',jade])
        pants=pick([ink,slate,'395473',walnut])
        for j in (-1,1):
            B(.055*j,.035*j,.155,.087,.105,.29,pants)
            B(.055*j,.035*j-.021,.03,.098,.156,.06,ink)
            tube((j*.117,0,.43),(j*.153,-j*.071,.28),.044,shirt,7)
            ball(j*.153,-j*.071,.25,.043,skin,n=1)
        C(0,0,.37,.12,.234,shirt,8,.134)
        ball(0,0,.57,.111,skin,1,1.08)
        if hat or rnd.random()<.4:
            col=hat or pick([cream,walnut,tan])
            C(0,0,.632,.187,.027,col)
            C(0,0,.675,.108,.097,col,12,.092)
            C(0,0,.66,.11,.021,walnut)
        else:ball(0,.022,.625,.119,pick([walnut,tan,ink]),1,.76)
        if rain:
            C(.21,0,.65,.013,.65,iron,6)
            C(.06,0,.96,.43,.16,shirt,8,.09)
def crowd(x,y,w,d,n,z=.16):
    used=[]
    for _ in range(n):
        px=x+U(-w,w)/2;py=y+U(-d,d)/2
        if all((px-i)**2+(py-j)**2>.129 for i,j in used):
            used.append((px,py));person(px,py,U(0,tau),z)
def car(x,y,a=0,c=None,kind='sedan',z=.045):
    with local(x,y,z,a):
        c=c or pick(['95332b',cream,'225169',teal,'ba4d22',iron,ochre,slate])
        bus=kind=='bus';truck=kind=='truck';van=kind=='van'
        w=1.03 if bus else .79
        l=3.85 if bus else 1.97 if truck or van else 1.75
        B(0,0,.34,w,l,.33,c,.065)
        B(0,0,.171,w*.94,l+.05,.08,steel,.02)
        for j in (-1,1):
            for end in (-1,1):
                cy=end*l*.328
                tube((j*(w/2-.12),cy,.17),(j*(w/2+.03),cy,.17),.17,ink,14)
                tube((j*(w/2+.03),cy,.17),(j*(w/2+.045),cy,.17),.089,steel,12)
                B(.28*j,end*l/2,.345,.16,.04,.095,lamp if end<0 else red,.015)
        if bus or van:
            B(0,0,.73,w*.99,l*.975,.65,c,.055)
            B(0,0,.804,w+.015,l*.98,.357,glass,.035)
            for i in range(8 if bus else 4):
                B(0,(i/(7 if bus else 3)-.5)*(l*.94),.803,w+.022,.046,.396,c)
            B(0,0,1.031,w,l*.98,.106,cream,.04)
            B(0,0,.49,w+.024,l+.01,.093,ochre)
            if bus:
                for i in (-1,0,1):B(0,i,1.12,.63,.49,.11,tin,.023)
        else:
            cy=-.16 if truck else .08
            h=.35 if truck else .292
            d=.63 if truck else .97
            B(0,cy,.49+h/2,w*.88,d,h,glass,.055)
            B(0,cy,.5+h,w*.89,d-.04,.071,c,.029)
            for i in (-1,0,1):B(0,cy+i*(d/2-.05),.49+h/2,w*.89,.048,h,c)
            if truck:
                B(0,.539,.506,.6,.739,.025,ink)
                for j in [-1,1]:B(j*.362,.53,.547,.074,.8,.115,c)
        B(0,-l/2,.337,.32,.045,.12,iron)
def hvac(x,y,z,siz=.81):
    with local(x,y,z,0,siz):
        B(0,0,.2,1,.8,.4,tin,.028)
        for i in range(5):B(0,-.405,.084+i*.055,.75,.02,.024,iron)
        C(0,0,.41,.31,.035,slate)
        for j in range(-3,4):B(0,j*.076,.437,.55,.018,.019,iron)
        if winter:B(0,0,.48,1,.81,.1,snow,.025)
def window(x,y,z,w,h,c=cream,pane=None,bars=1,ledge=True):
    pane=pane or (pick([lit,lit,lit2,glass,lightblue,lit]) if night or dusk else pick([glass,glass,glass,'374f5a','426976']))
    B(x,y,z,w+.116,.105,h+.12,c,.012)
    B(x,y-.057,z,w,.041,h,pane)
    if bars:
        for i in range(bars):B(x+(i+1)*w/(bars+1)-w/2,y-.089,z,.039,.038,h,c)
        B(x,y-.089,z+h*.15,w,.036,.044,c)
    if ledge:B(x,y-.05,z-h/2-.044,w+.21,.205,.084,c,.014)
def door(x,y,z=.16,c=jade,glasspane=glass,w=.74,h=1.19):
    B(x,y,z+h/2,w+.116,.12,h+.084,cream)
    B(x,y-.064,z+h/2,w,.06,h,c)
    B(x,y-.101,z+h*.652,w*.76,.031,h*.54,glasspane)
    B(x,y-.103,z+h*.22,w*.74,.031,h*.19,iron)
    ball(x+w*.38,y-.14,z+h*.389,.033,brass,n=1)
    B(x,y-.18,z+.031,w+.28,.45,.066,sand,.016)
def awning(x,y,z,w,c,alt=cream,depth=.74):
    n=max(3,round(w/.28)|1)
    for i in range(n):
        k=c if i%2==0 else alt;t=x+(i+.5)*w/n-w/2
        B(t,y-depth*.5,z,w/n,depth*1.1,.08,k,rot=(.396,0,0))
        B(t,y-depth,z-depth*.3,w/n,.065,.2,k,.019)
    if winter:B(x,y-depth*.5,z+.06,w,depth*1.05,.08,snow,.018,rot=(.396,0,0))
def roof(x,y,z,w,d,c=slate,rise=1.26,trim=bone):
    # Painted standing-seam roof
    poly([(x-w/2,z),(x+w/2,z),(x,z+rise)],y,d,trim)
    for side in (-1,1):
        a=(x,y,z+rise+.046);b=(x+side*(w/2+.22),y,z-.064)
        beam(a,b,d+.47,snow if winter else c,.125)
        for i in range(int(d/.44)+1):
            yy=y-d/2+i*.44
            beam((x,yy,z+rise+.119),(b[0],yy,z+.009),.031,snow if winter else iron)
        beam((x,y-d/2-.24,z+rise+.03),(b[0],y-d/2-.24,z-.08),.135,trim)
def boxbuilding(w,d,h,c,trim=cream,z=.16,units=True):
    B(0,0,z+h/2,w,d,h,c,.038)
    B(0,0,z+.144,w+.112,d+.1,.287,trim,.014)
    for k in [-1,1]:
        B(k*(w/2-.07),0,h+z+.151,.155,d,.36,c)
        B(0,k*(d/2-.075),h+z+.152,w,.154,.36,c)
        B(k*(w/2-.07),0,h+z+.34,.231,d+.061,.078,snow if winter else trim)
        B(0,k*(d/2-.075),h+z+.34,w+.076,.231,.078,snow if winter else trim)
    B(0,0,h+z-.03,w+.18,d+.18,.153,trim,.017)
    B(0,0,z+h+.064,w-.24,d-.24,.038,snow if winter else slate)
    if units:hvac(-w*.235,d*.22,z+h+.086,min(1,w*.22))
def bricks(w,d,h,c=burnt,n=46):
    for i in range(n):
        z=.4+int(U(0,(h-.45)/.145))*.145
        x=U(-w/2+.176,w/2-.176)
        B(x,-d/2,z,.298,.024,.103,c)
        B(w/2,U(-d/2+.176,d/2-.176),z,.026,.287,.11,c)
def blade(x,y,z,name,c=coral,bg=ink,size=.5):
    with local(x,y,z,pi/2):
        h=len(name)*size*.816+.29
        B(-.52,0,0,.88,.29,h,bg,.067)
        for side in (-1,1):
            B(-.52+side*.374,-.15,0,.029,.04,h-.075,c)
            B(-.52,-.15,side*(h/2-.063),.73,.04,.031,c)
            B(-.16,0,side*h*.37,.38,.193,.104,iron)
        for j,ch in enumerate(name):
            text(-.52,-.164,(len(name)/2-j-.5)*size*.816,ch,size,c)
        glow(-.6,-.59,0,7,'ff5036')
def strings(a,b,count=11,col=lamp,sag=.35):
    a=Vector(a);b=Vector(b)
    pts=[]
    for j in range(count+1):
        t=j/count;p=a.lerp(b,t);p.z-=sin(pi*t)*sag;pts.append(p)
        if j and j<count:ball(*p,.054,pick([coral,ice,lemon]) if winter else col,n=1)
    line(pts,.015,iron,5)


def sign(x,y,z,w,h,bg,word,col=cream,f='impact',s=.77):
    B(x,y,z,w,.18,h,bg,.038)
    text(x,y-.106,z,word,h*s,col,f)
