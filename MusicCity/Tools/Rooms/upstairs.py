"""Stairways, balconies and furnished upper floors for the 400 block."""
from strip_plan import START,RUN,END,TURN,LANE
def frontwall(w,d,H,paint):
    for a,b_ in [(-w-.15,-1.05),(3.17,w+.15)]:B((a+b_)/2,-d-.113,H/2,b_-a,.226,H,paint)
    edge=(4.27 if R=='411' else 3.12) if H>6 and R in ('418','416B','419','411') else H
    B(1.06,-d-.115,(edge+2.41)/2,4.22,.23,edge-2.41,paint)
    if edge<H:B(1.06,-d-.115,(H+edge+2.41)/2,4.22,.23,H-edge-2.41,paint)
    for x in (-1.01,3.13):B(x,-d,1.24,.111,.16,2.48,gold)
def house(w,d,h,wallc,floorc,ceilc):
    begin('House '+R)
    B(0,0,-.13,2*w+.4,2*d+.4,.24,floorc);B(0,0,h+.12,2*w+.4,2*d+.4,.24,ceilc)
    B(0,d+.12,h/2,2*w+.5,.24,h,wallc)
    for t in (-1,1):B(t*(w+.12),0,h/2,.24,2*d,h,wallc)
    if R in spc.levels:frontwall(w,d,h,wallc)
    else:B(0,-d-.12,h/2,2*w+.5,.24,h,wallc)
def stairs(i,d,fs,accent):
    top=fs[-1][0]+3.05
    for x in (-1.11,LANE+1.11):B(x,-d-TURN/2,top/2,.18,TURN,top,spc.rows[i][6])
    B(1.06,-d-TURN-.09,top/2,4.64,.18,top,walnut)
    B(1.06,-d-TURN/2,top+.08,4.64,TURN+.31,.16,iron)
    for j,(z,title,kind) in enumerate(fs):
        B(1.06,-d-START/2,z-.085,4.22,START+.015,.17,oak)
        for t in range(8):B(1.06,-d-.147-t*.266,z+.002,4.18,.012,.008,walnut)
        with local(1.06,-d+.034,z,pi):
            B(0,0,2.584,4.25,.159,.379,ink)
            word='STAIRS   /   UP' if j==0 else ('STAIRS   /   DOWN' if j==len(fs)-1 else 'DOWN      /      UP')
            text(0,-.104,2.587,word,.256,warm,'arialbd')
            for t in [-1,1]:
                B(t*2.069,-.062,1.24,.034,.031,2.43,accent)
        with local(1.06,-d-START+.04,z,pi):
            if j==0 or j==len(fs)-1:
                x=-1.06 if j==0 else 1.06
                B(x,0,1.21,2.01,.14,2.42,walnut)
                text(x,-.091,1.5,'FLOOR  '+str(j+1) if kind!='roof' else 'ROOFTOP',.21,warm)
                text(x,-.096,1.07,'UP  >' if j==0 else '<  DOWN',.3,accent)
        if not j:continue
        bottom=fs[j-1][0];rise=(z-bottom)*.5;mid=bottom+rise
        steps=math.ceil(rise/.176);run=RUN/steps
        B(1.06,-d-(TURN+END)/2,mid-.082,4.22,TURN-END,.164,oak)
        with local(1.06,-d-TURN+.076,mid,pi):
            B(0,0,1.63,3.88,.097,.98,ink)
            text(0,-.07,1.83,'<   UP TO   '+str(j+1),.236,accent,'arialbd')
            text(0,-.07,1.452,title,min(.34,5.6/len(title)),warm,'georgiab')
            for t in [-1,1]:B(0,-.09,1.627+t*.464,3.83,.037,.028,gold)
        for lane in [0,1]:
            x=LANE*lane
            def height(q):return bottom+rise*(2-q if lane else q)
            for m in range(steps):
                step=height((m+(0 if lane else 1))/steps)
                y=-d-START-(m+.5)*run
                B(x,y,step-.106,2.034,run+.008,.212,'74432c')
                B(x,y,step-.019,2.04,run,.038,oak)
                B(x,y+(1-2*lane)*(run*.5-.024),step+.003,2,.026,.011,warm if m%3==0 else gold)
            for t in [-1,1]:
                xx=x+t*.935
                for lift in [.24,.95]:
                    beam((xx,-d-START,height(0)+lift),(xx,-d-END,height(1)+lift),.054,gold if lift>.4 else iron)
                for m in range(11):B(xx,-d-START-RUN*m/10,height(m/10)+.464,.041,.041,1,iron)
            for m in [1,3,5]:
                q=m/6
                B(x+(-.99 if not lane else .99),-d-START-RUN*q,height(q)+1.54,.111,.32,.066,warm)
def guard(L,z=0):
    for y in [.12,.6,1.02]:B(0,0,z+y,L,.064,.055,iron if y<1 else gold)
    for l in range(int(L/.205)+1):B(-L/2+l*L/int(L/.205),0,z+.52,.03,.036,1.04,iron)
def terrace(w,d,c,kind,title,H):
    B(0,0,-.106,2*w+.18,2*d+.18,.212,walnut)
    for j in range(46):B((j-22.5)*w/23,0,.002,w/23-.009,2*d,.016,pick([oak,'8f5439','73412c','a96d43']))
    if kind=='roof':
        with local(0,d-.12):guard(2*w)
        B(0,d-.195,1.10,2*w,.354,.088,oak)
        for j in [-1,1]:
            with local(j*(w-.11),0,0,pi/2):guard(2*d)
            B(j*(w-.18),-d*.31,1.02,.12,d*1.35,2.04,walnut)
            for l in range(14):B(j*(w-.247),-d*.31,l*.146+.084,.032,d*1.35,.026,oak)
            for yy in [-d+.35,0,d-.42]:
                B(j*(w-.32),yy,1.694,.098,.098,3.389,iron)
                B(j*(w-.32),yy,3.44,.165,.165,.087,warm)
            for yy in [d-1.04,d*.57,-d+1.21]:
                x=j*(w-.66)
                B(x,yy,.318,.64,.91,.631,walnut)
                for a in [-.22,.22]:fern(x,yy+a,.78,.6)
        for j in [-1,0,1]:
            for a in range(19):
                q=a/18;xyz=((w-.32)*(q*2-1),j*(d-.42),3.35-.48*sin(pi*q))
                if a:beam(last,xyz,.016,ink)
                ball(*xyz,.063,warm if a%4 or R!='411' else pink,n=1)
                last=xyz
        B(1.06,-d-.12,2.795,4.33,.24,.61,walnut)
        # Keep the stairhead open. The wall above is a lintel only.
        for a,b1 in [(-w,-1.04),(3.16,w)]:B((a+b1)/2,-d,1.04,b1-a,.12,2.08,walnut)
        return
    B(0,0,H+.086,w*2+.24,2*d+.24,.172,ink if kind!='dine' else cream)
    frontwall(w,d,H,c)
    for t in [-1,1]:B(t*(w+.1),0,H/2,.2,2*d+.25,H,c)
    B(0,d+.092,H/2,2*w+.28,.184,H,c)
    for j in [-2,-1,0,1,2]:B(0,j*d*.41,H-.091,w*2,.19,.183,walnut)
    for t in [-1,1]:
        with side('right' if t==1 else 'left',w,d):
            B(0,-.046,.47,d*2,.088,.94,walnut);B(0,-.102,.958,d*2,.128,.054,gold)
            for j in range(7):B(0,-.025,1.1+j*.39,d*2,.052,.021,'43282b')
def canopy(x,y,L,c,tiki):
    for a in [-1,1]:
        for q in [-1,1]:B(x+a*1.23,y+q*(L/2-.19),1.55,.113,.113,3.1,walnut if tiki else iron)
    B(x,y,3.12,2.87,L,.162,oak if tiki else ink)
    for m in range(int(L/.125)):
        B(x+1.384,y-L/2+.0625+m*.125,2.995,.123,.111,U(.27,.56) if tiki else .212,pick([tan,sand,oak]) if tiki else c)
def palm(x,y):
    C(x,y,1.48,.116,2.96,oak,10,.084)
    for j in range(11):
        a=j*tau/11;length=U(.96,1.54)
        for m in range(6):
            t=m/6
            with local(x,y,2.86,a):
                beam((t*length,0,.48*sin(t*3.68)),((t+.169)*length,0,.48*sin((t+.169)*3.68)),.21*(1-t)+.07,pick(['235c36','48a15d','287f56']),.054)
def upper(i,row,k,level):
    code,name,_,w,d,h,wallc,accent=row
    z,title,kind=level;c=glowing(accent)
    if kind=='gallery':
        B(0,-d+1.67,-.103,w*2,3.34,.206,walnut)
        with local(0,-d+3.31):guard(w*2)
        B(0,-d+3.16,1.04,w*2,.29,.073,oak)
        for t in [-1,1]:
            for m in range(3):
                x=t*(w-1.02-.66*m)
                barstool(x,-d+2.52,red if R=='418' else teal)
                C(x,-d+3.18,1.154,.044,.16,glass)
            if w>4.6:sofa(t*(w-2),-d+.79,teal,pi,.88)
        return
    roof=kind=='roof'
    wall={'kitchen':'274162','event':'cab089','dine':'e0cba4','race':'71372a','boat':'12476b','sports':'23422f','boots':'d2a166','hats':'bf8753','dj':'242036'}.get(kind,wallc)
    terrace(w,d,wall,kind,title,4.15)
    if kind in ('dine','event','kitchen'):
        with side('back',w,d):
            text(0,-.19,3.11,'STUDIO KITCHEN' if kind=='kitchen' else 'MERCHANTS',.594,gold if kind!='kitchen' else cream,'georgiab')
            if kind=='kitchen':
                B(0,-.54,.512,8.7,.96,1.02,cream)
                B(0,-.54,1.06,8.9,1.02,.102,shiny)
                for j in range(-4,5):
                    B(j*.938,-.236,2.116,.897,.42,1.05,cream);B(j*.938,-.45,2.116,.76,.025,.916,glass)
                    B(j*.938,-.192,2.626,.9,.46,.086,gold)
                table(0,-2.7,4.46,1.29,1.04,cream)
                for j in range(5):barstool(j-2,-3.61,teal)
            else:
                for j in [-2,0,2]:poster(j,1.79,1.28,1.81,ink,sand,['FOURTH','BROADWAY','NASHVILLE'][int(j/2)+1],art='sun')
        for t in [-1,1]:
            with side('left' if t<0 else 'right',w,d):
                for j in range(-2,3):
                    win(j*2.49,2.07,1.88,2.29,walnut)
                    sconce(j*2.49+1.087,2.33)
            x=t*w*.596
            if kind=='event':
                table(x,0,1.58,9.38,.81,walnut)
                for j in range(-3,4):
                    for a in [-1,1]:
                        seat(x+a*1.16,j*1.247,ink,a*pi/2,True)
                        C(x+a*.532,j*1.247,.835,.182,.026,cream)
                    fern(x,j*1.247,.935,.27)
            else:
                for j in [-4.73,-1.62,1.49,4.6]:
                    lampTable(x,j,cream if kind=='dine' else oak,'ffcd82',teal if kind=='kitchen' else walnut,.79,4)
            for j in [-4,0,4]:chandelier(x,j,3.03,4.13,[.512,.343],gold)
        return
    if kind in ('boots','hats'):
        with side('back',w,d):
            text(0,-.144,3.07,title.upper(),.616,lemon)
            for j in range(-3,4):jacket(j*1.131,pick([red,cream,blue,teal,oak]))
        for t in [-1,1]:
            with side('left' if t<0 else 'right',w,d):
                if kind=='boots':boots(12.25,6)
                else:
                    for j in range(4):
                        B(0,-.29,.68+j*.6,11.84,.58,.056,walnut)
                        for l in range(19):
                            x=(l-9)*.612;cc=pick([ink,walnut,cream,tan])
                            C(x,-.29,.751+j*.6,.258,.064,cc,19)
                            C(x,-.29,.85+j*.6,.151,.199,cc,16,.107)
                            C(x,-.29,.809+j*.6,.161,.031,gold)
            for j in [-3.4,0,3.4]:
                banquette(t*2,j,-t*pi/2,walnut,oak,2.4)
                pendant(t*2,j,3.18,4.14,iron)
        return
    tiki=roof and R=='411'
    L=min(7.95,d*.846)
    with local(-w+.35 if roof else -w,-.15,0,pi/2):
        barRun(L,teal if tiki else walnut,gloss('9f6232'),wall,walnut,'' if roof else title,c,teal if roof else red,n=6)
    if roof:
        canopy(-w+1.49,-.15,L+.69,c,tiki)
        with side('left',w,d):
            text(0,-3.022,3.48,'THE OASIS' if tiki else title.upper(),min(.53,9/len(title)),c)
        if tiki:
            for t in [-1,1]:palm(t*(w-1.35),d-2.59);palm(t*(w-1.28),-d+1.73)
        for j in [-.54,-.19,.18,.55]:
            sofa(w-1.02,d*j,teal if tiki else wallc,-pi/2,.82)
            table(w-2.037,d*j,.65,1.42,.49,oak);fern(w-2.037,d*j,.62,.214)
        for j in [-1,1]:
            for n in range(3):barstool(j*(1.24+n*.639),d-.92,walnut)
        if R in ('411','412','422','409','419'):
            with local(-w+1.66,d-2.57,0,-pi/2,.72):
                B(0,0,.167,4.23,3.82,.334,walnut)
                pass
                pass
        else:
            for j in [-1,1]:
                lampTable(j*1.61,d*.54,oak,'ffc673',teal,.52,2,pi/2)
        for a in [-1,1]:
            pass
        return
    with side('right',w,d):
        for a in [-1,0,1]:
            banquette(a*3.13,-.19,0,teal if R=='421' else red,walnut,2.76)
            table(a*3.13,-1.29,1.56,.72,.771,oak)
            if kind in ('sports','race'):
                B(a*3.13,-.152,2.62,2.76,.123,1.67,ink)
                B(a*3.13,-.231,2.62,2.55,.048,1.48,'277353' if kind=='sports' else slate)
                for j in range(-4,5):B(a*3.13+j*.264,-.267,2.62,.017,.021,1.31,cream)
                text(a*3.13,-.303,2.57,['07   14','21   17','10   07'][a+1] if kind=='sports' else 'LAP  '+str(28+a*3),.43,white)
            elif kind=='suits':jacket(a*3.13,pick([teal,gold,red]))
            elif kind=='boat':
                hoop(a*3.13,-.16,2.54,.521,.126,cream,True)
                C(a*3.13,-.113,2.54,.412,.073,glass,24,front=True)
            elif kind=='saloon' and not a:wing()
            else:poster(a*3.13,2.54,1.35,1.68,ink,cream,['COUNTRY','NASHVILLE','BROADWAY'][a+1],art='rings')
    with side('back',w,d):
        B(0,-.152,2.03,2*w,.25,4.02,ink)
        for t in [-1,1]:
            for j in range(7):
                B(t*(1.23+j*.35),-.311,2.14,.14,.052,1.94+.83*cos(j),c if j%2 else ice)
        B(0,-.427,2.69,2*w-.64,.1,1.13,blackPaint)
        text(0,-.514,2.69,title.upper(),min(.77,2.77*w/len(title)),c)
        if kind=='race':
            for j in range(18):
                for m in range(3):B((j-8.5)*.404,-.325,.364+m*.403,.404,.108,.403,cream if (j+m)%2 else ink)
        elif kind=='dj':
            B(0,-1.72,.609,3.38,.85,1.218,iron)
            mixer(0,-1.69,1.22,w=2.31,rows=5)
            for j in [-1,1]:speaker(j*2.41,-1.12,0,1.33)
        else:
            B(0,-1.51,.174,w*1.64,2.98,.348,walnut)
            pass
            if kind=='boat':
                for j in [-1,1]:speaker(j*2.28,-1.2,.35)
                B(0,-.61,1.48,2.19,.09,1.01,blue);text(0,-.702,1.53,'KARAOKE',.312,white)
            else:
                pass
    if kind=='dj':
        for i_ in range(9):
            for j in range(9):B((i_-4)*.56,(j-4)*.56,.021,.54,.54,.016,pick([ink,gloss('692844'),gloss('213e70')]))
        ball(0,0,3.39,.48,chrome,n=3)
    for j in [-1,0,1]:pendant(1.13,j*3.47,3.33,4.15,gold,'globe',.257)
blackPaint=gloss('0d1626')
def extend(i,row):
    code,_,_,w,d,h,_,accent=row
    fs=spc.floors(i)
    if len(fs)==1:return
    stairs(i,d,fs,glowing(accent))
    for k,level in enumerate(fs[1:],1):
        with local(0,0,level[0]):upper(i,row,k,level)



