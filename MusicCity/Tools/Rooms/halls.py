"""Full-size performance spaces, built with the Nashville geometry kit."""
sys.path.insert(0,str(src.parents[1]/'Content/Python'))
import venue_plan as plan
def bulbs(a,b,count,r=.064,c=lemon):
    for k in range(count):
        ball(*Vector(a).lerp(Vector(b),k/max(1,count-1)),r,c,n=1)

def fanlight(x,y,z,size):
    # Folded brass sunburst over an Art Deco shell
    for j in range(-7,8):
        angle=j*pi/16
        beam((x,y,z),(x+size*sin(angle),y,z+size*cos(angle)),size*.045,brass)
    C(x,y-.04,z,size*.25,.12,lemon,24,front=True)

def seats(y,z,rows):
    for row in range(rows):
        v=y-row*1.02
        for side in (-1,1):
            for bank in (1.58,7.22):
                for i in range(7):
                    u=side*(bank+i*.64)
                    B(u,v,z+.24,.38,.28,.48,iron)
                    B(u,v,z+.46,.56,.5,.13,'ae293b')
                    B(u,v-.242,z+.72,.56,.14,.65,velvet,rot=(-.09,0,0))
                    B(u,v-.326,z+.929,.464,.025,.034,brass)
                    B(u+side*.3,v,z+.625,.071,.56,.1,walnut)
                B(side*(bank-.36),v,z+.55,.08,.56,.42,walnut)
                B(side*(bank-.41),v,z+.42,.03,.16,.05,lit)

def concert():
    w,d,h,f,half,n,stairs,spawn=plan.plans[R]
    big=R=='palace'
    wall,trim,accent,title={
      'palace':('3e2035','88263b',lemon,'P A L A C E'),
      'blue':('11283f','21466d',ice,'BLUE HOUR'),
      'stag':('743426',oak,lemon,'THE STAG'),
      'rose':('571a32',velvet,pink,'The Rose'),
      'queen':('18454b',teal,white,'RIVER QUEEN')}[R]
    begin('House '+R)
    B(0,0,-.12,2*w,2*d,.22,walnut)
    for j in range(8*d):
        B(0,-d+.125+j*.25,0,2*w,.244,.016,pick(['43202b','502130','492132'] if big else planks))
    B(0,0,h+.12,2*w,.3+2*d,.24,'201a29')
    for i in (-1,1):
        B(0,i*(d+.12),h/2,2*w+.5,.24,h,wall)
        B(i*(w+.12),0,h/2,.24,2*d,h,wall)
        for z in (.22,1.15,h-.56):
            B(i*(w-.05),0,z,.15,2*d,.145,brass)
        for j in range(-d+2,d,4):
            with local(i*(w-.15),j,0,-i*pi/2):
                B(0,0,h*.5,.47,.43,h,trim)
                for a in (-1,1):B(a*.175,-.228,h*.5,.048,.051,h,brass)
                C(0,-.36,2.61,.125,1.21,lit,10)
                for z in (2,3.22):C(0,-.36,z,.18,.116,brass)
                if big:
                    fanlight(0,-.29,9.5,1.64)
                    B(0,-.39,8.46,.31,.19,1.95,lemon)
                elif R=='queen':
                    C(1.84,0,2.34,.765,.14,brass,32,front=True)
                    C(1.84,-.1,2.34,.66,.15,tv,32,front=True)
                    B(1.84,-.2,2.34,1.36,.07,.056,brass)
                    B(1.84,-.2,2.34,.056,.07,1.36,brass)
                elif j<d-3:
                    record(1.8,-.04,2.44,True,.58,True)
    for j in range(-d+1,d,4):
        B(0,j,h-.17,2*w,.29,.36,trim)
        B(0,j,h-.36,2*w,.14,.05,brass)
    # Stage deck with wide stairs on both sides and a backstage crossover.
    z=n*.16
    B(0,(d+f)/2,z/2,2*half,d-f,z,trim)
    B(0,f-.01,z-.055,2*half,.045,.095,brass)
    for j in range(int(4*(d-f))):
        B(0,f+.125+j*.25,z,2*half,.245,.019,pick([walnut,'543026','4f2d23']))
    for i in (-1,1):
        for j in range(n):
            v=f-(n-j-.5)*.36
            B(i*stairs,v,(j+1)*.08,1.8,.36,(j+1)*.16,oak)
            B(i*stairs,v-.17,(j+1)*.16,1.79,.03,.025,lit)
        for j in range(3 if big else 2):
            speaker(i*(half-.7),f+.64,z+j*1.15,1.14)
        mic(i*half*.35,f+1.15,z,1.65)
        acoustic(i*half*.48,f+2.22,z,-i*.29,red if i>0 else ochre)
        for j in range(2):
            B(i*(1.75+j*1.39),f+.52,z+.235,.915,.53,.43,iron,.03,rot=(.27,0,0))
    mic(0,f+.9,z,1.72)
    B(0,f+3.87,z+.135,3.34,2.04,.27,iron)
    drum(0,f+3.73,z+.28,0,teal if R!='rose' else red)
    keyboard(-half*.47,f+3.58,z,.28,w=2.08)
    rear=d-(3.8 if big else 1.24)
    for j in range(-int((half-1.6)*4),int((half-1.6)*4)+1):
        C(j*.25,rear+.095*(j%2),(h-1+z)*.5,.19,h-1-z,[trim,wall,trim][j%3],8)
    if big:
        for a in range(-20,21):
            t=a*.071
            beam((0,rear-.4,3.6),(8.55*sin(t),rear-.4,3.6+7.3*cos(t)),.11,brass)
        B(0,rear-.57,6,12.9,.39,2.98,'20192f',.19)
        for k in (-1,1):
            B(0,rear-.8,6+k*1.34,12.5,.12,.074,brass)
            bulbs((-6,rear-.89,6+k*1.14),(6,rear-.89,6+k*1.14),35,.063)
        text(0,rear-.84,6,title,1.92,lemon,'georgiab')
        text(0,rear-.78,3.95,'N A S H V I L L E',.45,white,'georgiab')
        # A stepped elliptical proscenium and illuminated ribs.
        for radius,mat,thick in [(10.72,brass,.32),(10.41,trim,.39),(10.08,lemon,.085),(9.84,brass,.19)]:
            arc=[(radius*cos(j*pi/48),f+.23,7.55+radius*.43*sin(j*pi/48)) for j in range(49)]
            for a,b in zip(arc,arc[1:]):beam(a,b,thick,mat,.49)
            for i in (-1,1):B(i*radius,f+.23,4.22,thick,.49,6.71,mat)
        for i in (-1,1):
            B(i*12.41,f+.37,7,3.18,.76,14,trim)
            for j in range(5):
                B(i*(11.22+.57*j),f-.06,6.7,.146,.25,12.65,brass)
            curtains(i*9.38,f+1.4,8.68,1.82)
            bulbs((i*8.33,f+1,1.5),(i*8.33,f+1,8.53),24,.087)
            # Flown line arrays.
            for j in range(6):
                B(i*7.21,f+.38,7.7-.42*j,1.03,.73,.397,ink,.043)
                B(i*7.21,f,7.7-.42*j,.86,.05,.27,iron)
        for i in (-1,0,1):
            with local(i*6.25,f+2.6,6.4):rigging(0,3.47)
        for i in range(-3,4):
            B(i*3,19.86,1.52,1.85,.81,1.11,iron)
            for a in (-1,1):B(i*3+a*.78,19.43,1.52,.068,.06,1.1,steel)
        text(0,20.77,3.48,'S T A G E   D O O R',.47,cream)
        palace_house()
    else:
        sign(0,rear-.37,h-1.63,half*1.28,1.32,ink,title,accent,'georgiaz' if R=='rose' else 'impact')
        with local(0,f+.15,h-4.1):rigging(0)
        club_house(w,d,h,f,trim,accent)
    with local(0,-d+.16,0,pi):
        for i in (-1,1):
            B(i*.8,0,1.47,1.57,.19,2.94,walnut)
            B(i*.8,-.12,1.9,1.17,.08,1.42,glass)
            B(i*.8,-.21,1.04,1.27,.105,.093,brass)
        sign(0,-.1,3.22,1.45,.46,jade,'EXIT',white)

def palace_house():
    seats(5.2,0,16)
    for x in (-6.22,0,6.22):
        width=2.29 if not x else 1.25
        B(x,-7.46,.022,width,26.9,.027,'8b192e')
        for i in (-1,1):
            B(x+i*(width/2-.075),-7.46,.04,.037,26.9,.012,brass)
    # Mezzanine, front parapet and five additional rows behind the gallery walk.
    B(0,-15.46,5.12,28,11.08,.56,walnut)
    seats(-12.85,5.4,5)
    B(0,-10.08,5.91,27.92,.26,1.02,velvet)
    for z in (4.88,5.43,6.46):B(0,-9.92,z,28,.19,.12,brass)
    bulbs((-13.6,-9.85,5.12),(13.6,-9.85,5.12),61)
    # Side boxes, each with a decorated curved front.
    for i in (-1,1):
        for j in (-7.3,-2.1,3.1):
            with local(i*13.56,j,0,-i*pi/2):
                B(0,-.69,5.09,5.08,1.86,.38,walnut)
                for k in range(-6,7):
                    with local(k*.38,-1.59-.45*cos(k*.244),5.69,-k*.076):
                        B(0,0,0,.425,.185,1.31,'822239')
                        for z in (-.61,.64):B(0,-.1,z,.428,.142,.091,brass)
                        C(0,-.11,0,.107,.087,lemon,8,front=True)
                for k in (-1,1):
                    C(k*2.32,-1.44,6.85,.15,3.14,brass)
                B(0,-1.44,8.49,5.13,.52,.23,brass)
                for k in range(9):C((k-4)*.51,-.59,6.82,.33,3.03,velvet,10)
                framed(0,-.32,2.1,1.93,2.81,pick([teal,burnt,iron]),'PALACE')
    for v in (-5.15,3.38):
        for rad,z in ((2.15,10.89),(1.55,10.32),(.94,9.76)):
            hoop(0,v,z,rad,.071,brass,n=40)
            for x,y in ringverts(24):
                C(x*rad,v+y*rad,z-.216,.065,.49,lit,6)
                if rad>2:beam((0,v,13.9),(x*rad,v+y*rad,z),.027,brass)
        ball(0,v,9.51,.29,lemon)
    for i in (-1,1):
        for j in (3.42,10.48):
            C(i*j,-14.85,2.42,.345,4.84,'852039',14)
            for z in (.24,4.54):C(i*j,-14.85,z,.46,.35,brass,14)
        B(i*8.15,-14.85,4.28,11.7,.54,1.13,'852039')
        text(i*7.3,-15.16,4.25,'O R C H E S T R A',.5,lemon,'georgiab')
        with local(i*9.42,-18.05,0,-i*pi/2):
            counter(0,0,4.31,velvet)
            sign(0,2,2.65,4.37,.74,iron,'BOX OFFICE' if i<0 else 'MERCH',lemon)
            for j in range(4):framed((j-1.5)*1.03,2,1.42,.88,1.38,pick([teal,brick]),'LIVE')
        table(i*3.55,-11.99,3.4,1.21,.89)
        mixer(i*3.55,-11.99,.9,3.13,19)
        for j in range(4):hanging(i*(2+j*3),-17.7,3.94,4.82,.365,brass)

def club_house(w,d,h,f,trim,accent):
    for i in (-1,1):
        for y in range(-d+2,int(f),4):
            hanging(i*(w*.5),y,3.36,h,.44,brass)
        if R in ('queen','stag'):
            strings((i*.01,-d+1,h-.51),(i*(w-1),f,h-.51),20,sag=.87)
    with local(-w+2.24,-2.25,0,pi/2):
        counter(0,0,8.7,trim)
        for i in range(-3,4):
            seat(i*1.19,-1.15,trim)
            mug(i*1.19,-.22,1.19,cream if i%2 else teal)
        for z in (1.31,2.14):
            B(0,1.83,z,8.26,.39,.1,oak)
            for i in range(-14,15):
                c=pick([teal,jade,ochre,brick,glass])
                C(i*.269,1.81,z+.217,.089,.333,c,8)
                C(i*.269,1.81,z+.442,.043,.14,c,8)
                C(i*.269,1.81,z+.218,.092,.12,cream,8)
        sign(0,1.85,3.28,6.4,.66,iron,'THE LONG BAR' if R=='stag' else 'REFRESHMENTS',accent)
    if R in ('rose','blue'):
        for y in (-6.1,-3.23,-.36,2.51):
            for x in (-1.92,1.92,w-1.89):
                if x<0 and R=='rose':continue
                cafeTable(x,y,trim)
        if R=='rose':
            for y in (-5,-1,2):seat(-1.79,y,velvet,pi,True)
        else:
            for i in (-1,1):curtains(i*5.36,7.53,5.54,1.08)
    else:
        for j in range(5):
            y=-8.28+2.72*j
            sofa(w-1.21,y,trim,-pi/2,.78)
            table(w-2.55,y,1.03,1.47,.73)
            mug(w-2.55,y,.741,teal)
        for i in (-1,1):
            B(i*3.35,-.6,.022,.105,10.4,.015,brass)
            B(0,-.6+i*5.2,.022,6.8,.105,.015,brass)
        if R=='queen':
            for y in (-10.56,5.92):
                for x in (-2.17,2.17):cafeTable(x,y,teal)
        else:
            for y in (-9,-5,-1,3):
                C(4.26,y,.51,.095,1.02,iron)
                C(4.26,y,1.03,.55,.107,walnut)
                mug(4.26,y,1.09,cream)
    for i in (-1,1):
        with local(i*(w-2.73),-d+.34,0,pi):
            framed(0,0,2,1.81,2.37,trim,'TONIGHT')
            plant(1.34,-.37)

designs.update({name:concert for name in plan.plans})
