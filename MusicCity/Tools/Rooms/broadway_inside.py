"""Blender 5.3, run with -- room=strip halls name=BroadwayRooms1 only=428,422,420,418. All dimensions in m.
Tools/Rooms/build_broadway.sh builds all four files. Without name= it is a check and writes nothing."""
from pathlib import Path
src=Path(__file__).resolve().parent
base=(src/'interiors.py').read_text(encoding='utf-8-sig')
base=base.split('\nfor R in [')[0]
exec(base)
import strip_plan as spc
def boot(x,y,z,c):
    B(x,y,z+.19,.155,.16,.34,c,.019)
    B(x,y-.076,z+.077,.158,.32,.126,c,.027)
    B(x,y-.076,z+.012,.163,.335,.023,ink)
    for j in (-1,1):beam((x+j*.065,y-.09,z+.316),(x,y-.09,z+.224),.013,sand)
def boots(L,n):
    for j in range(n):
        z=.34+.47*j
        B(0,-.228,z,L,.45,.048,walnut)
        B(0,-.46,z,L,.018,.018,gold)
        for l in range(int(L/.425)):
            c=pick([oak,walnut,'af6740','634334','b33029',ink,cream,teal])
            for t in [-1,1]:boot(-L/2+.224+l*.425+.093*t,-.17,z+.024,c)
def wing():
    for t in [-1,1]:
        for j in range(13):
            a=j/12
            beam((t*.33,-.15,2.34-a*.83),(t*(1.73-a*.97),-.16,3.49-a*2.1),.105,cool,.045)
            ball(t*(1.73-a*.97),-.16,3.49-a*2.1,.057,ice,n=1)
    hoop(0,-.18,2.53,.32,.024,lemon,False)
def jacket(x,c):
    with local(x,-.12,2):
        B(0,0,0,1.16,.18,1.49,walnut);B(0,-.12,0,1.08,.07,1.4,ink)
        B(0,-.22,0,.49,.12,.79,c,.02)
        for t in [-1,1]:
            beam((t*.24,-.22,.34),(t*.425,-.22,-.32),.133,c)
            beam((t*.2,-.29,.38),(0,-.29,.04),.043,gold)
            for j in range(9):
                ball(t*(.168+.033*sin(j)),-.298,j*.074-.32,.022,white,n=1)
                ball(t*(.405-.019*j),-.305,j*.071-.29,.02,lemon,n=1)
        flower(0,-.32,-.112,.091,red)
def cadillac():
    with local(0,-.41,3.66):
        B(0,0,0,5.48,.73,.57,gloss('f3dbb3'),.081)
        B(0,-.406,-.12,5.55,.067,.072,chrome)
        B(0,-.423,.15,5.45,.04,.035,gold)
        B(.31,0,.49,2.55,.64,.49,glass,.06)
        B(.31,0,.76,2.59,.76,.083,cream,.02)
        for j in [-1,1]:
            C(1.69*j,-.41,-.218,.424,.17,ink,28,front=True)
            hoop(1.69*j,-.51,-.218,.316,.051,cream,True)
            C(1.69*j,-.52,-.218,.212,.03,chrome,24,front=True)
            B(j*2.677,-.22,-.21,.37,.67,.18,chrome)
            beam((j*1.89+.3,-.34,.25),(j*1.24+.3,-.34,.76),.067,chrome)
        beam((-2.64,-.32,.48),(-1.43,-.32,.22),.16,cream)
        B(-2.68,-.41,.34,.12,.086,.33,coral)
        for j in range(16):C((j-7.5)*.31,-.39,0,.052,.03,gold,10,front=True)
def gallery(L):
    if R=='416B':
        boots(L,2)
        for j in range(6):poster((j-2.5)*1.22,2.18,.97,1.5,pick([teal,red,ink]),cream,['WESTERN','BOOTS','BAND','DANCE','COUNTRY','LIVE'][j])
        text(0,-.12,3.36,'FRIED BOLOGNA     •     COLD BEER',.36,lemon)
    elif R=='418':
        for j in range(8):disc((j-3.5)*.92,2.21,.336,shiny,pick([teal,red,yellow]),0,gold)
        text(0,-.21,3.03,"LAYLA'S",.49,ice,'georgiab')
    elif R=='422':
        for j in range(18):
            for t in range(5):
                x=(j-8.5)*.53;z=1.04+.534*t
                B(x,-.07,z,.492,.088,.51,pick([walnut,cream,ink]))
                B(x,-.123,z,.426,.025,.446,pick([sand,cream,tin]))
                C(x,-.147,z+.066,.089,.024,iron,10,front=True)
                B(x,-.148,z-.102,.248,.025,.137,iron)
                if j%3==0:B(x,-.17,z+.114,.33,.013,.035,ink)
        text(0,-.211,3.615,'WALL OF FAME',.226,pink)
    elif R=='428':
        for j in range(14):
            for t in range(3):disc((j-6.5)*.678,1.38+t*.83,.25,shiny if t!=1 else gold,pick([red,teal,blue]),0,walnut)
        for j in [-1,1]:hungGuitar(j*5,1.45,ochre,False,.92)
    elif R=='420':
        for x in [-3,0,3]:
            with local(x,-.14,1.73):
                for j,r in [(0,.4),(.55,.315)]:C(0,0,j,r,.126,gloss('ae4818'),32,front=True)
                B(0,-.1,1.05,.115,.11,1.43,walnut)
                C(0,-.094,1.81,.108,.08,oak,16,front=True)
                for q in [-1,1]:
                    text(q*.191,-.082,.16,'f',.35,ink,'georgiaz')
                    beam((q*.028,-.166,-.18),(q*.028,-.166,1.63),.007,cream)
                beam((.57,-.11,-.18),(.84,-.11,1.85),.027,sand)
    elif R=='408':
        wing()
        for t in [-1,1]:neonRing(t*3,2.36,.53,'44fffa');text(t*3,-.08,2.36,'777',.44,lemon)
    elif R=='409':
        cadillac()
        for j,c in enumerate([gold,red,cream,blue,teal]):jacket((j-2)*1.39,c)
    elif R=='412':
        B(0,-.043,2.87,11.1,.068,3.3,'be7545')
        for i in range(12):
            x=(i-5.5)*.887
            B(x,-.105,2,.814,.052,1.47,pick([ink,walnut,teal,iron]))
            C(x,-.126,3,.328,.06,pick([tan,sand,cream]),22,front=True)
            B(x,-.18,3.22,.91,.04,.1,ink);B(x,-.184,3.4,.51,.06,.33,ink)
            hungGuitar(x,-.03+1.75,pick([red,ochre,oak]),True,.56,-.158)
        text(0,-.2,4.02,'B R O A D W A Y     •     N A S H V I L L E',.32,cream)
    elif R=='421':
        for j in range(8):disc((j-3.5)*.976,2.64,.384,gold if j%2 else chrome,blue,0,ink)
        text(0,-.21,3.62,"KEEPIN' IT COUNTRY",.395,ice,'georgiab')
        for t in [-1,1]:hoop(t*3,-.148,1.44,.392,.092,cream,True)
    elif R=='419':
        for j in [-3,0,3]:
            hungGuitar(j,1.54,red,True,1.12)
            for t in [-1,1]:
                line([(j+t*.17,-.174,3.42),(j+t*.7,-.174,3.31),(j+t*1.04,-.174,3.86)],.073,cream)
            C(j,-.154,3.44,.19,.09,tan,14,front=True)
    elif R=='400':
        for i in range(6):
            x=(i-2.5)*1.534
            for j in range(2):
                C(x,-.42,1.69+j*1.28,.593,.84,oak,24,front=True)
                hoop(x,-.856,1.69+j*1.28,.537,.045,iron,True)
                text(x,-.884,1.69+j*1.28,'WR',.362,walnut,'georgiab')
    elif R=='401':
        for j in range(5):
            x=(j-2)*2.29
            B(x,-.045,2.56,1.71,.09,2.5,ink)
            for a in [-1,1]:
                for t in range(3):B(x+a*.402,-.1,1.8+t*.772,.747,.061,.708,glass)
            sconce(x+.976,2.21)
def retail(w,d,h):
    for k in ['left','right']:
        with side(k,w,d):boots(11.8,5);text(0,-.1,3.04,'WESTERN   •   LEATHER   •   NASHVILLE',.374,lemon)
    with side('back',w,d):
        text(0,-.16,3.22,'BIG TIME BOOTS',.672,lemon,'georgiab')
        for i in range(10):
            for j in range(3):
                x=(i-4.5)*.702;z=1.31+j*.56;c=pick([ink,cream,tan])
                C(x,-.171,z,.246,.042,c,22,front=True);C(x,-.276,z,.142,.17,c,16,front=True)
    desk(0,d-1.47,3.76,.83,walnut,sand,h=1.04);B(.65,d-1.52,1.28,.68,.145,.434,ink)
    for i in [-1,1]:
        for j in [-3.4,.7]:
            with local(i*1.96,j,0,pi/2):
                B(0,0,.51,2.8,.082,1.02,oak)
                for t in [0,pi]:
                    with local(0,0,0,t):boots(2.79,2)
    for i in [-1,0,1]:
        for j in [-4,0,4]:pendant(i*2.81,j,3.18,h,iron)
exec((src/'backdrops.py').read_text(encoding='utf-8-sig'))
def build(row):
    global R
    R,name,_,w,d,h,wallc,accent=row
    neon_=glowing(accent)
    dining=R=='401';shop=R=='410'
    house(w,d,h,wallc,ink,cream if dining else '251915')
    if R not in spc.levels:exitDoor(d,walnut,gold,'EXIT',1.02,2.24)
    if dining:
        for i in range(20):
            for j in range(31):B((i-9.5)*w/10,(j-15)*d/15.5,-.009,w/10-.006,d/15.5-.006,.022,gloss(cream if (i+j)%2 else ink))
    else:
        for i in range(int(w*9)):
            B(-w+(i+.5)*2*w/int(w*9),0,-.008,2*w/int(w*9)-.005,2*d,.021,pick(['824a28','69391f','764122','935535'] if R!='400' else ['4a342b','463735','50403c']))
    for j in range(-3,4):
        B(0,j*d/3.45,h-.104,2*w,.174,.206,gun if R in ('400','411') else walnut)
    if shop:retail(w,d,h);return
    bar='right' if R in ['421','419','420','408','409','401'] else 'left'
    other='right' if bar=='left' else 'left'
    for k in ['right','left']:
        with side(k,w,d):
            for j in range(int(h/.205)):
                B(0,-.006,.1+j*.205,2*d,.012,.013,walnut if not dining else tan)
            if k==bar or R=='411':
                with local(1 if k=='left' else -1,0):
                    barRun(d*1.24,ink if dining else walnut,gloss('eadaba' if dining else '905431'),wallc,walnut,name,neon_,ink if dining else pick([red,walnut,'814225']),n=int(d*1.19))
                    for j in range(-2,3):pendant(j*d*.21,-1.78,2.51,h,copper,'globe' if dining else 'dome',.19)
                    for j in [-1,1]:
                        pass
            else:gallery(d*1.47)
    if dining:
        with side('back',w,d):
            text(0,-.18,3.34,'MERCHANTS',.65,ink,'georgiab')
            for i in range(4):poster((i-1.5)*1.65,1.95,1.12,1.44,tan,ink,['BISTRO','BROADWAY','HOTEL','DINNER'][i],art=['star','rings','sun','bars'][i])
        for j in [-5.7,-3.4,-1.1,1.2,3.5,5.8]:
            banquette(-w+.13,j,pi/2,ink,walnut,2.26)
            lampTable(-w+1.27,j,cream,'ffd48d',ink,.52,1,0)
            lampTable(-1.51,j,cream,'fff5ce',ink,.49,2,pi/2)
            pendant(-2.7,j,2.89,h,gold,'globe')
        return
    stage=d-3.45
    height=.48 if h<5 else .73
    front=R in ('422','416B')
    sw=2.69 if front else min(w-.28,4.6)
    dx=-.81 if front else 0
    B(dx,d-1.68,height/2,2*sw,3.36,height,walnut)
    B(dx,d-3.371,height-.066,2*sw,.031,.053,neon_)
    with side('back',w,d):stagewall(w,d,h,sw,name,neon_)
    for i in range(6):
        x=(i-2.5)*sw*.33
        C(x,stage+.39,h-.37,.143,.32,gun)
        C(x,stage+.39,h-.54,.127,.025,neon_ if i%2 else ice)
    if R=='418':
        for j in range(16):
            for i in range(10):
                x=(i-4.5)*.68;y=(j-7.5)*.78
                B(x,y,h-.246,.614,.337,.045,cream)
                B(x,y,h-.276,.583,.308,.017,pick([blue,jade,red,ochre,teal]))
                with local(x,y,h-.295,pi):
                    with local(0,0):
                        text(0,0,-.012,'%s %03d'%(['TN','KY','TX','GA','AL','FL','OH','VA'][(i+j)%8],(i*219+j*41)%1000),.158,cream,'arialbd',flat=True,deep=.003)
    elif R in ['408','412','409','411']:
        chandelier(0,-1,h-1.19,h,[1.02,.74,.53],gold)
        if R=='408':
            for x,y in ringverts(18):
                C(x,y,h-1.18,.069,.267,gloss('a35521'),8);C(x,y,h-.988,.032,.111,greenGlass,8)
    if R in ('411','400'):
        for t in [-1,1]:
            B(t*(w-1.27),0,4.17,2.53,d*1.81,.223,gun)
            for j in range(33):B(t*(w-2.53),.052*d*(j-16),4.77,.034,.034,1.05,iron)
            B(t*(w-2.53),0,5.31,.082,d*1.81,.076,gold)
            for j in [-1,0,1]:B(t*(w-2.53),j*d*.72,2.16,.19,.19,4.32,gun)

    for j in range(3):
        y=-d+2.58+j*(2*d-7.72)/2
        for t in ([1,-1] if R=='411' else [1 if other=='right' else -1]):
            x=t*(w-(3.66 if R=='411' else 1.29))
            C(x,y,.531,.066,1.06,chrome)
            C(x,y,1.06,.496,.073,gloss('91451c'),28)
            C(x,y,.043,.308,.054,iron)
            for i in [-1,1]:barstool(x,y+i*.706,red if R!='400' else ochre)
            mug(x,y,1.103,cream)
    for t in [-1,1]:
        for j in range(15):
            x=t*w*.41;y=-d+.88+(2*d-4.61)*j/14
            z=h-.42-.414*abs(sin(j*pi/7))
            ball(x,y,z,.051,warm,n=1)
            if j:beam(last,(x,y,z),.016,ink)
            last=(x,y,z)
greenGlass=gloss('3a6038')
exec((src/'upstairs.py').read_text(encoding='utf-8-sig'))
exec(compile((src/'broadway_suites.py').read_text(encoding='utf-8-sig'),'broadway_suites.py','exec'))
# The back rooms use their own copy of the kit: wall() and room() mean something else on the main floors.
kit=dict(__file__=str(src/'interiors.py'),keep_scene=True)
exec(base,kit)
exec(compile((src/'backrooms.py').read_text(encoding='utf-8-sig'),'backrooms.py','exec'),kit)
only=arg('only').split(',') if arg('only') else None
for idx,row in enumerate(spc.rows):
    if only and row[0] not in only:continue
    R=row[0];interior=R
    openings[:]=kit['plan_back'](R);build(row);extend(idx,row);openings.clear()
    finish();kit['draw_back'](R)
    b.ops.object.select_all(action='DESELECT')
    parts=[o for o in s.objects if o.type in ('MESH','FONT') and not o.name.startswith('Suite_')]
    for o in parts:
        o.select_set(True)
        if o.type=='FONT':o.data.bevel_depth=0
    b.context.view_layer.objects.active=next(o for o in parts if o.type=='MESH')
    b.ops.object.convert(target='MESH')
    b.ops.object.join()
    obj=b.context.object
    obj.name='Suite_'+R
    for slot in obj.material_slots:
        m=slot.material
        if m.name.startswith('Paint_'):
            tag=m.name.split('.')[0]
            if tag!=m.name:slot.material=b.data.materials.get(tag) or m
            continue
        col=''.join('%02x'%round((1.055*v**(1/2.4)-.055)*255) for v in m.diffuse_color[:3])
        glowval=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value if m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value[0]>0 else 0
        surf=m.node_tree.nodes["Principled BSDF"].inputs
        tag="Paint_"+col+("_lit" if glowval else "_metal" if surf["Metallic"].default_value>.5 else "_gloss" if surf["Roughness"].default_value<.3 else "")
        slot.material=palette.setdefault(tag,b.data.materials.get(tag) or b.data.materials.new(tag))
    print(obj.name,len(obj.data.vertices),len(obj.material_slots),flush=True)
name=arg('name')
if name:
    # Export first. After saving, the FBX would carry this computer's folder path.
    b.ops.export_scene.fbx(filepath=str(out/(name+'.fbx')),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
    b.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
