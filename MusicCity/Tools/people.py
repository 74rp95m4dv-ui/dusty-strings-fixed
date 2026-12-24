from pathlib import Path
exec((Path(__file__).parent/'ornament.py').read_text(encoding='utf-8-sig').split('for x,w,z,key in')[0])
def roundel(z,r,half,k,sx=1):
 ps=[Vector((r*sx*math.cos(i*math.pi/8),r*math.sin(i*math.pi/8),z+j*half)) for j in [-1,1] for i in range(16)]
 solid(ps,[tuple(reversed(range(16))),tuple(range(16,32))]+[(i,(i+1)%16,(i+1)%16+16,i+16) for i in range(16)],k)
for style in ['Ranch','Fan','Local','Student']:
 roundel(.104,.115,.109,'Coat',.77)
 roundel(.014,.111,.023,'Belt',.77)
 box(.088,0,.015,.013,.052,.028,'Buckle')
 roundel(.216,.055,.029,'Skin')
 ball(.003,0,.317,.107,'Skin')
 for s in [-1,1]:
  ball(.093,s*.039,.326,.011,'Boot')
  ball(-.009,s*.097,.304,.021,'Skin')
  box(.08,s*.048,.154,.012,.055,.049,'Trim')
 box(.089,0,.12,.008,.012,.166,'Trim')
 for j in range(4):ball(.093,0,.046+j*.036,.006,'Buckle')
 ball(-.016,0,.367,.101,'Hair')
 if style=='Ranch':
  roundel(.381,.162,.011,'Hat',1.09);roundel(.424,.104,.044,'Hat');roundel(.409,.105,.011,'Belt')
 elif style=='Fan':
  roundel(.386,.113,.034,'Coat');box(.123,0,.376,.102,.163,.016,'Trim')
 elif style=='Student':
  box(-.109,0,.108,.092,.168,.189,'Hat')
  box(-.16,0,.077,.033,.133,.082,'Trim')
  for s in (-1,1):beam((-.12,.064*s,.175),(.076,.062*s,.21),.024,'Hat')
 else:
  ball(-.082,0,.306,.084,'Hair')
  for s in (-1,1):ball(-.043,.079*s,.318,.047,'Hair')
 group(style)
ball(0,0,0,.042,'Coat')
beam((0,0,0),(0,0,-.12),.076,'Coat')
beam((0,0,-.104),(.032,0,-.195),.062,'Skin')
ball(.036,0,-.207,.036,'Skin')
group('Arm')
box(0,0,-.074,.091,.084,.169,'Jeans')
group('Thigh')
box(0,0,-.062,.082,.077,.142,'Jeans')
box(.019,0,-.138,.128,.084,.048,'Boot')
box(.019,0,-.161,.129,.085,.013,'Belt')
group('Shin')
b.ops.export_scene.fbx(filepath=str(out/'People.fbx'),object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
