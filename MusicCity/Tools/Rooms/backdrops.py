def stagewall(w,d,h,sw,name,neon_):
    z=min(h-.98,3.5)
    if R in ('422','416B'):
        # street-facing plate glass, lit shop windows seen beyond the band
        B(-.76,-.05,1.9,5.52,.09,3.62,glass)
        for j in range(16):
            x=-3.3+j*.326
            B(x,-.116,1.34,.3,.034,U(.7,2.21),pick([ink,iron,slate,jade]))
            for t in range(3):B(x,-.149,1.22+t*.36,.17,.021,.23,pick([lit2,glass,teal,lightblue,shiny]))
        for j in range(6):B(-3.53+j*1.085,-.201,1.94,.093,.128,3.73,walnut)
        for y in [.7,2.51,3.53]:B(-.81,-.226,y,5.56,.13,.081,walnut)
        B(-.79,-.253,2.99,4.71,.119,.827,ink)
        text(-.79,-.353,3.09,"Tootsie's" if R=='422' else "Robert's",.58,neon_,'georgiaz')
        text(-.79,-.35,2.747,'O R C H I D   L O U N G E' if R=='422' else 'W E S T E R N   W O R L D',.163,white)
        B(2.75,-.081,1.29,1.53,.158,2.58,walnut);B(2.75,-.18,1.56,1.26,.068,1.74,glass)
        B(2.75,-.241,1.01,1.32,.082,.073,gold);text(2.75,-.14,2.85,'EXIT',.22,coral)
        return
    if R=='411':
        B(0,-.105,3.67,12.78,.187,6.98,ink)
        for i in range(65):
            x=(i-32)*.192
            for j in [-1,1]:
                a=1.14+.59*cos(i*.34)+.23*sin(i*1.4)
                B(x,-.226,3.94+j*(1.16+a*.5),.143,.049,a,pick([pink,ice,lemon,coral]))
        for j in range(29):B(0,-.262,.51+j*.223,12.78,.019,.018,ink)
        text(0,-.29,4.26,'FRIENDS',1.24,lemon,'georgiab')
        text(0,-.29,3.37,'I N   L O W   P L A C E S',.455,white,'georgiab')
        return
    curtains=R in ('409','419','418')
    for i in range(49):
        x=(i-24)*sw/24
        if curtains:
            C(x,-.11,h/2,sw/43,h,pick(['751026','9a1741','af2031'] if R!='418' else ['083d45','086765','164345']),10)
        else:B(x,-.081,h/2,sw/24-.01,.15,h,pick([walnut,oak,burnt] if R!='421' else ['244568','21385d','254973']))
    if R in ('428','420'):
        for i in range(9):
            for j in range(4):disc((i-4)*.717,1.57+j*.706,.259,shiny if j%2 else gold,pick([red,teal,cream]),-.21)
        B(0,-.376,z,4.43,.11,.816,walnut)
        text(0,-.45,z,name,.505,neon_,'georgiab')
    elif R=='400':
        for i in [-1,1]:
            for t in range(5):B(i*(2.38+t*.33),-.216,2.98,.111,.14,5.58,glowing('ff8e38'))
        neonRing(0,z,1.69,'ffb442',-.25,48,.033)
        text(0,-.33,z+.27,'WR',1.46,lemon,'georgiab')
        text(0,-.33,z-.669,'WHISKEY ROW',.37,white)
    elif R in ('409','418','421','408'):
        for j in [-1,1]:
            for i in range(5):
                beam((j*.69,-.36,z-.31),(j*(sw-.39),-.36,z+(i-2)*.48),.031,neon_)
        B(0,-.414,z,4.02,.09,1.29,ink)
        title,sub={'409':("Nudie's",'HONKY TONK'),'418':("Layla's",'BROADWAY'),'421':("AJ'S",'GOOD TIME BAR'),'408':('Lucky','BASTARD SALOON')}[R]
        text(0,-.51,z+.16,title,.83,neon_,'georgiaz')
        text(0,-.51,z-.383,sub,.277,white)
        for j in [-1,1]:hungGuitar(j*(sw-.39),1.51,cream,True,.86,-.37)
    else:
        B(0,-.29,z,sw*1.68,.14,1.49,ink)
        for j in [-1,1]:
            B(0,-.367,z+j*.695,sw*1.62,.036,.024,neon_)
            for i in range(29):ball((i-14)*sw*.056,-.406,z+j*.598,.028,warm,n=1)
        text(0,-.39,z,name.upper(),min(1.29,sw*2.75/len(name)),neon_)
        for j in [-1,1]:hungGuitar(j*(sw-.32),1.76,cream,True,.78,-.25)

