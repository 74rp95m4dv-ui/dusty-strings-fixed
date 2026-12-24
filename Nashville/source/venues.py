def cafeTable(x,y,c=red):
    with local(x,y,.012):
        C(0,0,.079,.312,.099,iron)
        C(0,0,.462,.061,.811,iron)
        C(0,0,.893,.691,.117,tan,32)
        pages(.026,.049,.961,.37)
        mug(-.413,-.113,.963,c)
        mug(.401,.111,.963,cream)
        for j in [-1,1]:seat(j*.891,.014,c,j*pi/2)
def chalk(x,y,z,title,items,w=1.5,h=1.45,a=0):
    with local(x,y,z,a):
        B(0,0,0,w,.148,h,tan,.019)
        B(0,-.081,0,w-.113,.026,h-.113,'122b2a')
        text(0,-.111,h*.302,title,min(.275,1.676*w/len(title)),cream,'georgiaz')
        B(0,-.115,h*.171,w*.746,.01,.019,cream)
        for i,word in enumerate(items):
            text(0,-.117,(.043-i*.162)*h,word,min(h*.124,1.849*w/len(word)),cream,'georgiai')
def counter(x,y,w,c=jade,h=1.087):
    B(x,y,h/2,w,.852,h,walnut,.041)
    for j in range(12):
        xx=x+((j+.5)/12-.5)*w
        B(xx,y-.457,h/2,w/12-.026,.089,h*.871,c,.014)
    B(x,y,h,w+.271,1.085,.172,tan,.042)
    tube((x-w/2,y-.646,.251),(x+w/2,y-.646,.251),.041,brass)
    for side in [-1,1]:B(x+side*w*.433,y-.55,.249,.063,.24,.071,brass)
def cafe():
    shell('cd8950',teal,tall=3.59,tiles=True)
    pane(-1.721,w=2.046,h=1.686,sky='ffc47d')
    chalk(1.321,2.504,2.254,'The Verse',['Coffee    1.25','Pie    2.00','Writers at six'],2.357,1.739)
    counter(.583,1.422,4.179,teal)
    B(1.783,1.528,1.573,1.23,.625,.74,steel,.076)
    B(1.783,1.206,1.518,1.114,.062,.522,iron)
    for i in [-1,1]:
        C(1.784+i*.281,1.178,1.693,.046,.178,brass)
        mug(1.786+i*.281,1.126,1.191,cream)
    for i in range(3):C(-1.157+.287*i,1.362,1.395,.106,.423,[cream,tan,red][i])
    cafeTable(-1.446,-.751,jade)
    cafeTable(1.481,-1.461,rugRed)
    for x in [-1.184,1.566]:hanging(x,.657,2.614,3.573,.354,red)
    for y in [-1.278,.066,1.411]:
        framed(-3.209,y,2.111,1.027,1.287,pick([teal,red,blue]),pick(['OPEN','VERSE','FOLK']),pi/2)
    acoustic(-2.626,1.304,a=.356)
    plant(3.014,1.737,scale=.919)
def telephone(x,y,z,c=red):
    B(x,y,z+.088,.533,.453,.182,c,.045)
    C(x,y-.058,z+.191,.153,.031,ink,20)
    for i,j in ringverts(9):C(x+i*.107,y-.057+j*.107,z+.213,.025,.016,cream,9)
    B(x,y+.112,z+.296,.563,.104,.091,c,.028)
    for j in [-1,1]:B(x+j*.235,y+.092,z+.259,.174,.159,.142,c,.056)
def routeMap(x,y,z,w=2.5,h=1.71,a=0):
    with local(x,y,z,a):
        B(0,0,0,w+.12,.078,h+.146,walnut,.026)
        B(0,-.051,0,w,.034,h,cream)
        for j in range(5):
            B((j-2)*w*.181,-.071,0,.009,.012,h,ochre)
            B(0,-.072,(j-2)*h*.197,w,.012,.009,ochre)
        points=[(-.436,-.166),(-.277,.019),(-.216,.273),(.033,.111),(.175,-.244),(.271,-.013),(.437,.097)]
        line([(xx*w,-.106,zz*h) for xx,zz in points],.029,teal)
        for xx,zz in points:ball(xx*w,-.116,zz*h,.072,red)
        for j in range(3):text([-.261,0,.242][j],-.126,[-.263,.286,.211][j]*h,['TX','TN','NY'][j],.243,iron)
def office():
    label=R in ('wheel','hard')
    modern=R=='hard'
    press=R=='press'
    shell('273d44' if modern else '883b2d' if R=='wheel' else 'b68959' if press else '29736c',jade if modern else 'be8f62',walnut)
    rug(-.225,-.719,4.714,2.949,'2b6a73' if modern or press else rugRed)
    if label:
        word='HARD COUNTRY' if modern else 'BIG WHEEL'
        sign(.024,2.444,2.48,3.481,1.125,jade if modern else burnt,word,lemon,'impact')
        for j in [-1,1]:
            record(j*2.446,2.541,2.308,True,.504,True)
            if not modern:plant(j*2.661,1.576)
        if modern:
            for j in range(5):
                with local(-3.269,-2.211+j*.986,0,pi/2):
                    B(0,0,1.86,.917,.081,2.796,tv)
                    for k in range(3):
                        ht=U(.521,1.423)
                        B((k-1)*.276,-.073,.529+ht/2,.264,.053,ht,iron)
            plant(-2.684,1.914)
            bookshelf(2.683,2.185,1.249,1.29)
        else:
            for i in [-1,0,1]:record(-3.215,i*1.347,2.159,True,.433,True,pi/2)
        table(.021,.647,3.144,1.261,.87,walnut)
        B(0,.276,.418,2.858,.141,.808,walnut,.036)
        for j in range(13):B((j-6)*.211,.189,.437,.029,.041,.698,brass)
        seat(.21,1.774,ink,0,True)
        pages(.048,.582,.875)
        B(.992,.546,.985,.736,.167,.231,brass,.014)
        text(.992,.445,.994,'A & R',.175,ink)
        telephone(-1.104,.792,.871,ink)
        for i in [-1,1]:seat(i*.85,-.899,iron if modern else red,pi,True)
        flamp(-2.663,-1.77)
        acoustic(2.582,-.95,a=-.39)
    elif press:
        for j in range(3):bookshelf(-2.445+j*1.746,2.153,1.741,2.731)
        bookshelf(-2.919,1.091,1.497,2.48,pi/2)
        text(.026,2.48,3.081,'PAPER MOON',.47,bone,'georgiab')
        C(2.514,2.394,2.503,.602,.116,brass,32,front=True)
        C(2.733,2.324,2.677,.469,.055,jade,32,front=True)
        table(.072,-.161,3.468,1.481,.824,oak)
        for i in [-1,1]:
            seat(i*.901,-1.446,rugRed,pi,True)
            pages(i*.819,-.291,.831,.421*i,5)
        mug(-.38,.194,.831,jade)
        B(.081,-.361,.957,.266,.466,.241,burnt,.018)
        for j in range(5):C(.039+j*.022,-.314,1.192,.012,.324,ochre)
        plant(2.681,1.622)
        flamp(-2.486,-.76)
        acoustic(2.396,-.293,a=-.288)
    else:
        routeMap(-.293,2.459,2.181,3.039,1.832)
        bookshelf(2.458,2.197,1.329,2.112)
        framed(-2.573,2.453,2.358,1.165,1.687,red,'ON TOUR')
        for j in [-1,1]:framed(-3.217,j*.728,2.179,1.011,1.399,jade,'LIVE',pi/2)
        sofa(-2.523,-.194,tan,pi/2,.931)
        table(.481,.433,3.041,1.414,.869)
        seat(.649,1.654,ink,0,True)
        for j in [-1,1]:
            telephone(.472+j*1.073,.738,.877,red if j<0 else ink)
            seat(.411+j*.819,-.897,jade,pi,True)
        pages(.342,.307,.871)
        mug(1.456,.038,.871)
        plant(2.721,1.168)
        flamp(-2.541,1.882)
def radio():
    shell('22353d','703223',walnut,tall=3.604)
    pane(-.868,2.037,3.326,1.319,sky='5283b2')
    for j in range(8):B(-3.148,j*.61-2.125,2.169,.263,.509,2.019,foam,.077)
    sign(-.869,2.349,3.057,1.646,.516,ink,'ON AIR',coral)
    glow(-.687,2.223,3.028,12,'ff341d')
    sign(2.016,2.317,2.584,2.333,.881,red,'WDST',cream)
    text(2.018,2.251,1.896,'98.3  FM',.388,bone,'georgiab')
    rug(-.244,-.118,4.618,3.189,jade)
    table(.007,.446,4.562,1.789,.786,tan)
    mixer(.046,.191,.793,1.837,10)
    for i in [-1,1]:
        x=i*1.532
        B(x,.283,.888,.996,.931,.189,iron,.036)
        C(x,.283,1.003,.422,.081,wire,36)
        C(x,.283,1.053,.138,.031,red)
        line([(x+.375,.58,1.143),(x+.277,.221,1.188),(x+.145,.071,1.11)],.023,steel)
        speaker(x,1.046,.79,.704)
    line([(-1.966,.911,.877),(-1.966,.942,1.502),(-1.034,.361,2.153),(-.48,-.337,1.786)],.044,ink)
    for p in [(-1.966,.942,1.502),(-1.034,.361,2.153)]:ball(*p,.075,steel)
    C(-.48,-.337,1.648,.092,.261,steel)
    ball(-.48,-.337,1.487,.14,red)
    seat(-.103,-1.125,ink,pi,True)
    bookshelf(-2.746,1.892,1.055,1.72,0,True)
    vinylBin(-2.2,-1.714)
    table(2.56,1.873,1.272,.866,.663,walnut)
    reels(2.562,1.815,.669,.829,iron)
    vinylBin(2.51,-1.418,c=teal)
    record(-3.014,-.368,2.417,True,.557,True,pi/2)
def shops():
    strings=R=='guitars'
    vinyl=R=='vinyl'
    shell('c77e40' if not vinyl else teal,brick,oak,tiles=vinyl)
    sign(0,2.432,3.049,4.357,.528,walnut,{'guitars':'S I X   S T R I N G S','pawn':'SECOND CHANCE','vinyl':'S I D E   B'}[R],lemon)
    if not vinyl:
        for i in range(5 if strings else 3):
            acoustic((i-2)*1.054,2.381,.781,0,[ochre,red,'daba87',teal,oak][i])
        for j in range(3):speaker(-2.303+j*1.044,1.69,0,1.309)
        framed(-3.17,.917,2.12,1.376,1.829,teal,'STRINGS',pi/2)
        if strings:
            rug(-.972,-.917,3.26,2.529,rugRed)
            seat(-.795,-1.007,red)
            acoustic(-2.498,-.295,a=.579,c=rust)
            acoustic(-2.442,-1.756,a=.476,c=cream)
            speaker(.291,-.711,r=1.257)
            chalk(-3.129,-1.411,2.42,'REPAIRS',['Frets','Bridges','Pickups'],1.33,1.479,pi/2)
        else:
            bookshelf(2.028,2.117,2.211,2.412)
            table(-1.188,-1.046,2.976,1.021,.861,tan)
            reels(-1.839,-.998,.861,.827,teal)
            speaker(-.698,-1.042,.862,.873)
            vinylBin(-.421,-2.311)
    else:
        for i in range(5):record((i-2)*1.175,2.581,2.066,i==3,.496)
        bookshelf(-2.917,.631,2.41,2.851,pi/2,True)
        framed(-3.173,-1.663,2.043,1.155,1.664,burnt,'BLUES',pi/2)
        for i in range(3):
            for j in range(2):vinylBin(-2.019+i*1.17,.956-j*1.761,w=1.125,c=oak if j else tan)
        plant(-2.587,-2.256)
    with local(2.281,-.258,0,pi/2):
        counter(0,0,2.893,jade)
        B(.473,0,1.433,.736,.616,.476,cream,.044)
        B(.473,-.322,1.493,.618,.023,.207,ink)
        text(.473,-.35,1.493,'$ 0.00',.177,ice)
        pages(-.532,.054,1.179)
    hanging(2.206,.269,c=red)
    hanging(-1.872,.292,c=teal)

def curtains(x,y,height=3.47,w=.916):
    for j in range(9):
        C(x+(j-4)*w/9,y+.062*(j%2),height*.5,w*.131,height,[velvet,'a12c2e','911b2b'][j%3],10,w*.142)
    B(x,y-.112,1.136,w+.114,.051,.174,brass,.032)
def rigging(y,height=3.63):
    for j in [-1,1]:B(j*3.115,y,height/2,.079,.082,height,iron)
    for j in [-1,1]:B(.015,y,height+.126*j,6.327,.076,.073,iron)
    for j in range(20):beam((-3.11+j*.312,y,height+(-1)**j*.126),(-3.11+(j+1)*.312,y,height-(-1)**j*.126),.029,iron)
    for j in [-2,-1,0,1,2]:
        C(j*1.363,y,height-.241,.157,.27,ink,12)
        C(j*1.363,y,height-.377,.122,.031,[ice,pink,white,lemon,coral][j+2])
def theatre():
    shell('2a2135',velvet,brass,4.024,dado=False)
    curtaincol=velvet
    rug(0,.718,5.173,3.15,curtaincol)
    for j in [-1,1]:
        curtains(j*2.679,2.273,3.954,1.272)
        for k in range(14):ball(j*1.979,2.301,.692+k*.208,.046,lemon)
        speaker(j*2.536,-.661,.055,1.571)
        acoustic(j*1.638,1.476,.073,-j*.287,red if j>0 else ochre)
    for j in range(27):ball((j-13)*.246,-1.107,.157,.069,lamp)
    B(0,-1.167,.084,6.547,.206,.123,walnut)
    sign(.016,2.27,3.028,3.818,.936,red,'PALACE',lemon,'georgiab')
    drum(.104,1.248,.054,.124,'27646e')
    rigging(.086,3.464)
    mic(-.273,-.659,.087,1.719)
    for rowno in range(2):
        for j in range(7):
            xx=(j-3)*.894
            B(xx,-1.648-rowno*.654,.311,.731,.596,.431,rugRed,.064)
            B(xx,-1.915-rowno*.666,.599,.761,.141,.879,velvet,.066)
            B(xx+.416,-1.676-rowno*.664,.532,.094,.538,.123,oak,.034)
    glow(.256,1.838,2.35,63,'ff3856')
    glow(-1.059,-.537,2.645,38,'49aaff')
def clubs():
    rose=R=='rose';blueclub=R=='blue'
    shell(velvet if rose else '1d3f54' if blueclub else brick,'644034' if rose else jade if blueclub else '753523',walnut,tall=3.462)
    if not rose:
        for j in range(74):
            p=U(-3.06,3.126);z=1.152+int(U(0,13))*.16
            B(p,2.613,z,.342,.034,.104,'20506b' if blueclub else burnt)
    else:
        for i in range(30):C((i-14.5)*.207,2.51,2.169,.135,2.521,velvet if i%2 else '902638',10)
    B(-.061,1.178,.201,6.27,2.673,.362,walnut,.048)
    for i in range(13):
        B(-.061,-.105+i*.208,.389,6.218,.204,.05,oak,.017)
    B(-.053,-.164,.296,6.101,.041,.036,pink if rose else ice if blueclub else lemon)
    if rose:
        text(-.083,2.202,2.839,'The Rose',.803,pink,'georgiaz')
        glow(.066,1.896,2.661,28,'ff1968')
        seat(-1.257,.966,red)
        for j in [-1,1]:
            speaker(j*2.496,.731,.416,1.073)
            acoustic(j*1.439,1.56,.416,-.246*j,c=ochre)
            mic(j*.881,.618,.421,h=1.348)
        seat(1.064,.944,ink)
        framed(-3.173,-.618,2.159,1.237,1.506,velvet,'ROSE',pi/2)
        hanging(2.731,-.718,2.691,3.441,.256,brass)
    elif blueclub:
        text(-.372,2.335,2.94,'BLUE HOUR',.791,ice,'impact')
        glow(-.298,1.837,2.666,42,'2096ff')
        keyboard(-1.528,1.851,.415,w=2.176)
        drum(.886,1.229,.418,-.079,'316e8a')
        speaker(2.587,1.123,.414)
        mic(.178,.339,.421,1.547)
        for j in range(3):record(-3.147,(j-1)*1.228,2.247,j==1,.433,False,pi/2)
    else:
        sign(-.029,2.367,2.805,3.748,.907,iron,'THE STAG',lemon,'georgiab')
        glow(0,2.027,2.683,31)
        drum(-1.117,1.096,.42,.165)
        mic(.584,.361,.417,1.474,False)
        speaker(2.419,1.413,.42,1.156)
        acoustic(1.524,.997,.42,-.129,c=red)
        strings((-3.242,-.177,3.447),(3.306,-.177,3.448),17,sag=.36)
        framed(-3.177,-.14,2.129,1.376,1.719,red,'DANCE',pi/2)
    if rose or blueclub:
        cafeTable(-1.643,-1.403,rugRed if rose else blue)
        cafeTable(1.604,-1.813,rugRed if rose else blue)
    else:
        counter(-.717,-1.219,4.384,teal)
        for i in range(4):
            seat(-2.407+i*1.093,-2.351,red)
            mug(-2.319+i*1.067,-1.211,1.173,cream)
        chalk(-3.166,1.412,2.079,'Tonight',['Open mic','House band','Last call'],1.286,1.569,pi/2)
def depot():
    shell('568680','cc8b44',walnut,tiles=True)
    for x in [-1.618,1.698]:
        pane(x,1.862,1.516,1.458,False)
        counter(x,1.79,1.934,jade)
        B(x,1.631,1.652,.068,.068,1.042,brass)
        sign(x,2.334,2.931,1.993,.478,jade,'TICKETS' if x<0 else 'BAGGAGE',bone)
    C(0,2.362,2.46,.438,.147,iron,24,front=True)
    C(0,2.248,2.46,.391,.092,bone,24,front=True)
    for pt in [(-.247,2.167,2.537),(.158,2.167,2.779)]:beam((0,2.165,2.461),pt,.047,iron)
    routeMap(-3.16,.041,2.163,3.239,1.691,pi/2)
    for j in range(2):
        with local(-.548,.206-j*1.371):
            for k in range(6):
                B(0,.317-k*.108,.531,3.653,.098,.091,tan,.026)
                B(0,.391,.611+.101*k,3.653,.078,.087,oak,.02)
            for k in [-1,1]:B(k*1.166,0,.257,.156,.554,.519,iron)
    for j in range(2):
        x=2.121+j*.587;y=-1.354+j*.791
        B(x,y,.413,1.021,.384,.821,brick if j else jade,.061)
        for k in [-1,1]:B(x+k*.304,y,.414,.065,.393,.826,brass)
        B(x,y,.877,.293,.079,.116,walnut)
    plant(2.946,1.632)
def boat():
    shell('276963','8d332a',cream,tall=3.481)
    for i in [-2,0,2]:
        C(i,2.537,1.936,.706,.14,brass,36,front=True)
        C(i,2.432,1.936,.582,.107,tv,36,front=True)
        B(i,2.342,1.941,1.193,.069,.048,brass)
        C(i,2.335,2.079,.168,.041,lit,20,front=True)
    sign(.009,2.291,2.986,4.878,.586,red,'R I V E R    Q U E E N',cream)
    keyboard(-2.61,.436,a=pi/2)
    rug(.656,-.211,3.967,3.566,jade)
    mic(.741,1.061,.069)
    acoustic(2.136,1.231,a=-.342)
    strings((-3.188,-.784,3.269),(3.206,-.684,3.269),16,sag=.429)
    for j in (-1,1):cafeTable(j*1.596,-1.574,red)
    record(-3.202,-1.132,2.113,True,.589,True,pi/2)
def green():
    # Cross-section of the octagonal bandstand
    begin('Gazebo • apron')
    C(0,0,-.283,3.416,.511,brick,8)
    C(0,0,-.072,3.49,.114,brass,8)
    C(0,0,.008,3.412,.061,oak,8)
    for i,j in ringverts(8):
        if j<-.06:continue
        C(i*3.19,j*3.19,1.732,.114,3.434,cream,8)
        C(i*3.19,j*3.19,.406,.208,.783,teal,8)
        C(i*3.19,j*3.19,3.392,.21,.233,tan,8)
    for j in range(4):
        p=(3.19*cos(j*pi/4),3.19*sin(j*pi/4))
        q=(3.19*cos((j+1)*pi/4),3.19*sin((j+1)*pi/4))
        fence((*p,.086),(*q,.086),.89,cream)
        beam((*p,3.527),(*q,3.527),.224,teal)
        strings((*p,3.319),(*q,3.319),7)
    rug(.014,-.134,4.051,2.477,jade)
    drum(-.164,1.397,.11)
    mic(-.19,-1.116,.081)
    seat(1.175,-.241,tan)
    acoustic(1.678,-.568,.064,-.136)
    for j in [-1,1]:speaker(j*2.326,-.914,.061,1.32)
def warehouse():
    empty=R=='lease'
    shell('9b4937','703622',iron,tall=3.765,dado=False)
    for i in range(15):
        B(0,2.481,.217+.184*i,4.534,.169,.168,tin if i%2 else slate)
    B(0,2.379,2.98,4.698,.236,.251,iron)
    sign(0,2.221,1.712,2.976,.843,burnt,'FOR SALE' if empty else 'FREIGHT',cream)
    for i in [-1,1]:
        B(i*2.423,2.56,1.86,.243,.313,3.743,iron)
        hanging(i*1.782,1.294,2.976,3.637,.419,iron)
    for y in [-1.876,0,1.876]:
        B(-3.201,y,1.895,.161,.187,3.758,iron)
    for x,y,h in [(-2.181,.086,1.119),(1.649,1.473,.887),(2.231,-1.182,.86),(-1.731,-1.63,.757)]:
        if empty and x>0:continue
        for z in range(1 if empty else 2):
            B(x,y,h*(z+.5),1.415,1.19,h,tan,.025)
            for a in [-1,1]:
                B(x+.549*a,y,h*(z+.5),.058,1.213,h+.009,walnut)
            B(x,y-.619,h*(z+.5),.44,.021,.3,bone)
            text(x,y-.643,h*(z+.5),'TN',.2,iron)
    if empty:
        table(1.37,-.728,2.063,1.331,.924)
        pages(1.191,-.681,.941,.11,4)
        B(1.86,-1.039,1.116,.258,.447,.314,ochre,.041)
        ball(1.858,-1.273,1.133,.097,ink)
designs.update(rose=clubs,stag=clubs,blue=clubs,palace=theatre,depot=depot,green=green,queen=boat,freight=warehouse,lease=warehouse)

