from pathlib import Path
import sys
src=Path(__file__).resolve().parent
for module in ('kit','objects','rooms'):
    exec((src/(module+'.py')).read_text(encoding='utf-8-sig').removesuffix('drawRoom()\n').rstrip().removesuffix('drawRoom()'))
out=src.parents[1]/'SourceArt'
original=shell
def shell(c=teal,left=None,trim=oak,tall=3.45,tiles=False,dado=True):
    original(c,left,trim,tall,tiles,dado)
    # Close the two cutaway faces and extend the entry clear of the furniture.
    B(0,-3.61,-.09,7.12,1.58,.17,walnut)
    B(0,-.79,tall+.09,7.2,7.42,.18,'dab98f')
    B(3.52,-.79,tall/2,.18,7.42,tall,c)
    B(-3.42,-3.62,tall/2,.25,1.61,tall,left or c)
    B(0,-4.42,tall/2,7.2,.18,tall,c)
    for z,h in ((.11,.22),(.96,.11),(tall-.09,.18)):
        B(3.39,-.79,z,.11,7.1,h,trim)
        B(0,-4.29,z,6.93,.11,h,trim)
        B(-3.25,-3.56,z,.11,1.55,h,trim)
    for i in range(22):
        B(3.411,-4.08+i*.307,.52,.08,.297,.83,oak)
    for i in range(6):
        B(0,-3.016-i*.233,-.014,6.68,.228,.028,pick(planks))
    for i in (-1,1):
        B(i*.68,-4.18,1.23,.12,.16,2.46,trim,.016)
        B(i*2,-4.25,1.65,1.48,.18,1.06,trim)
        B(i*2,-4.14,1.65,1.38,.05,.96,glass)
        for j in range(12):B(i*2,-4.08,1.23+j*.077,1.38,.068,.045,tan,rot=(.41,0,0))
    B(0,-4.23,1.19,1.26,.16,2.38,walnut)
    for z in (.56,1.71):
        B(0,-4.13,z,1.02,.07,.92,oak,.03)
    B(.46,-4.025,1,.24,.14,.05,brass,.02)
    B(0,-4.18,2.45,1.51,.19,.14,trim)
    B(0,-4.22,2.73,.79,.16,.31,jade)
    with local(0,-4.119,2.73,pi):text(0,0,0,'EXIT',.235,white)
    for y in (-3.07,-1.12,.83):
        B(0,y,tall-.093,6.78,.14,.18,trim)
    for i in range(4):
        with local(3.32,-3.25+i*1.54,1.97,-pi/2):
            B(0,0,0,1.04,.075,1.29,trim)
            B(0,-.05,0,.97,.046,1.22,cream)
            B(0,-.086,0,.86,.033,1.11,[burnt,jade,iron,teal][i])
            for j in range(11):
                B((j-5)*.066,-.113,0,.039,.024,.18+.62*abs(sin(j*.6+i)),brass)
sys.path.insert(0,str(src));import room_lights
for module in ("finishes","looks","suites","parts","homes","studios","offices","shops"):
    exec(compile((src/(module+".py")).read_text(encoding="utf-8-sig"),module+".py","exec"))
palette={}
halls='halls' in sys.argv
if halls:
    for module in ('halls','stages','annexes'):exec(compile((src/(module+'.py')).read_text(encoding='utf-8-sig'),module+'.py','exec'))
for R in [r for r in plan.plans if not arg('only') or r in arg('only').split(',')] if halls else (arg("only").split(",") if arg("only") else "home90 home25 dottie guitars cafe press radio wheel hard agents smoke rose stag blue pawn vinyl palace queen depot freight ridge25".split()):
    print('BUILD',R,flush=True)
    interior=R
    lamps[:]=[[0,*l] for l in room_lights.rooms.get(R,())]
    stands.clear();stands[0]=[0,-3.58,0,-7]
    if halls:lamps[:]=[[0,*l] for l in plan.lights(R)];stands[0]=[0,plan.plans[R][7],0,3]
    now=0
    if R in plans_:clear_doors(R)
    designs[R]()
    for more in extra.get(R,()):more()
    if R in plans_:
        hang_doors(R)
        folder=src.parents[1]/'Content/Python/suites';folder.mkdir(exist_ok=True)
        rooms_=plans_[R][0]
        assert len(stands)==len(rooms_),(R,'every room needs a stand')
        (folder/(R+'.json')).write_text(json.dumps(dict(rooms=[[*r] for r in rooms_],views=[[*stands[i][:3],stands[i][3],0,rooms_[i][0]] for i in range(len(rooms_))],doors=door_list(R),lights=sorted((l for l in lamps if l[0] or not halls),key=lambda l:l[0])),separators=(',',':'))+'\n',newline='\n')
    finish()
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
        if m.name.startswith('Paint_'):continue
        col=''.join('%02x'%round((1.055*v**(1/2.4)-.055)*255) for v in m.diffuse_color[:3])
        glowval=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value if m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value[0]>0 else 0
        surf=m.node_tree.nodes["Principled BSDF"].inputs
        tag="Paint_"+col+("_lit" if glowval else "_metal" if surf["Metallic"].default_value>.5 else "_gloss" if surf["Roughness"].default_value<.3 else "")
        slot.material=palette.setdefault(tag,b.data.materials.get(tag) or b.data.materials.new(tag))
    print(obj.name,len(obj.data.vertices),len(obj.material_slots),flush=True)
b.ops.export_scene.fbx(filepath=str(out/('Halls.fbx' if halls else 'Suites.fbx')),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
