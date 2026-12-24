"""Rebuild the two live maps' street furniture without modifying the source FBXs."""
from pathlib import Path
import bpy as b,bmesh,math
from mathutils import Vector
src=Path(__file__).resolve().parents[1]/'SourceArt'
def arm(x,y,s):
 # Give the tree at Fourth and Union extra canopy clearance.
 return 1.19 if (x,y,s)==(12,5.5,-1) else .81
def corners():
 for x in (-12,0,12,24):
  for y in (-5.5,5.5,-16.5):
   for side in (-1,1):
    shared=not (side==-1 and (x==24 or y==-16.5))
    u=x-side*1.769 if shared else (25.24 if x==24 else x+1.769)
    v=y+side*1.736 if shared else (-17.77 if y==-16.5 else y-1.72)
    yield x,y,side,u,v,shared
def export(name):
 b.ops.export_scene.fbx(filepath=str(src/(name+'.fbx')),use_selection=True,object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',use_triangles=True,mesh_smooth_type='FACE',bake_anim=False)
def signs():
 # Preserve all drain covers and road markings.
 code=(Path(__file__).parent/'ornament.py').read_text(encoding='utf-8-sig')
 env={'__file__':__file__}
 exec(code.split('for x,w,z,key in')[0]+code[code.index('for x in range(-18,19,12):'):].split('for x in (-12,0,12,24):')[0],env)
 box,beam,group,ball=[env[k] for k in ('box','beam','group','ball')]
 words=[]
 for x,y,s,u,v,shared in corners():
  if not shared:
   bottom=-.006
   box(u,v,(1.48+bottom)/2,.078,.078,1.48-bottom,'Iron')
   box(u,v,bottom+.119,.147,.147,.238,'Iron')
   ball(u,v,1.49,.068,'Brass')
  if y!=-16.5:
   reach=arm(x,y,s)
   box(u+s*reach/2,v,1.423,reach+.043,.073,.076,'Iron')
   beam((u,v,1.307),(u+s*.356,v,1.42),.043,'Iron')
   box(u+s*reach,v,1.55,.081,.081,.273,'Iron')
   box(u+s*reach,v,1.654,.123,.123,.049,'Brass')
  for axis,street in enumerate(({-5.5:'BROADWAY',5.5:'UNION ST',-16.5:'SOUTH ST'}[y],{-12:'16TH AVE',0:'8TH AVE',12:'4TH AVE',24:'1ST AVE'}[x])):
   z=1.165 if not axis else .929
   a=u+(.458*s if not axis else 0)
   c=v-(.458*s if axis else 0)
   box(u,v,z,.113,.113,.088,'Brass')
   box((u+a)*.5,(c+v)*.5,z,.044 if axis else .46,.46 if axis else .044,.052,'Iron')
   box(a,c,z,.061 if axis else .787,.787 if axis else .061,.199,'Holly')
   for j in (-1,1):
    box(a,c,z+j*.077,.067 if axis else .755,.755 if axis else .067,.012,'Ivory')
    words.append((street,(a+.036*j*axis,c-.036*j*(1-axis),z),math.pi*axis/2+(math.pi if j<0 else 0)))
 group('Streetwork')
 for ob in b.context.scene.objects:ob.select_set(False)
 for word,loc,angle in words:
  curve=b.data.curves.new('Road','FONT');curve.body=word;curve.align_x='CENTER';curve.align_y='CENTER';curve.size=.113;curve.materials.append(env['mats']['Ivory'])
  ob=b.data.objects.new('Letter',curve);b.context.collection.objects.link(ob);ob.location=Vector(loc)*2.7;ob.scale=(2.7,)*3;ob.rotation_euler=(math.pi/2,0,angle);ob.select_set(True)
 b.context.view_layer.objects.active=ob
 b.ops.object.convert(target='MESH')
 b.ops.object.join()
 b.context.object.name='Lettering'
 b.ops.object.select_all(action='SELECT')
 export('StreetSigns')
def correct(ob):
 bm=bmesh.new();bm.from_mesh(ob.data)
 mat=ob.matrix_world;inv=mat.inverted()
 shafts=0;signals=0;removed=[];glass=0;extras=0
 for vtx in bm.verts:
  if vtx.tag:continue
  vtx.tag=True
  island=[vtx]
  for p in island:
   for edge in p.link_edges:
    q=edge.other_vert(p)
    if not q.tag:q.tag=True;island.append(q)
  pts=[(mat@p.co)/2.7 for p in island]
  (x,y,z),(w,d,h)=[[func(min(a),max(a)) for a in zip(*pts)] for func in (lambda a,b:(a+b)/2,lambda a,b:b-a)]
  low=z-h/2
  # Keep a clear vertical shaft of air around the lamps on tree-lined corners.
  if ob.name.startswith('Lot01') and z>.85 and ((len(pts)>32 and .52<w<2.38 and .52<d<2.38) or (len(pts)==14 and h>.48)):
   for cx in (-18,-6,6,18):
    for cy in (-11,0,11):
     lx,ly=cx-4.231,cy+3.764
     if abs(x-lx)>2 or abs(y-ly)>2:continue
     for p in pts:
      distance=(p.x-lx)*.572-(p.y-ly)*.821
      if distance<.485:
       p.x+=(.485-distance)*.572
       p.y-=(.485-distance)*.821
  elif abs(w-.09)<.001 and abs(d-.09)<.001 and abs(low-.15)<.001 and 1.36<h<1.65:
   # The old shaft extended into the glass by 0.12 city units.
   for p in pts:p.z=.56 if p.z<z else h-.075
   shafts+=1
  elif abs(w-.40)<.001 and abs(d-.4)<.001 and abs(h-.32)<.001 and any(abs(z-H-.19)<.001 for H in (1.637,1.372,1.571,1.491,1.626)):
   for p in pts:p.z=z+(.1425 if p.z>z else -.115)
   glass+=1
  elif ob.name=='Lot17':
   for ax,ay,s,u,v,_ in corners():
    if ay==-16.5:continue
    ox=ax-1.727*s;oy=ay+1.742*s
    if abs(x-ox)<.25 and abs(y-oy)<.25 and z>=1.2 and z<2.46:
     if abs(h-2.287)<.003:
      removed.extend(island);signals+=1
     else:
      for p in pts:
       p.x+=u+arm(ax,ay,s)*s-ox;p.y+=v-oy
     break
   else:
    if abs(x-20.625)<.002 and abs(y+3.763)<.002 and abs(h-3.341)<.002:
     for p in pts:
      if p.z<z:p.z=2.711
     extras+=1
    elif abs(h-3.341)<.002 and abs(y+3.763)<.002:
     for p in pts:
      if p.z<z:p.z=.159
    elif abs(h-4.094)<.002 and abs(y+7.681)<.002:
     for p in pts:
      if p.z<z:p.z=.159
    else:continue
  elif ob.name=='Lot16' and 20.61<x<23.77 and abs(y+14.871)<.135 and 1.15<z<2.55:
   for p in pts:p.x-=2.12
   extras+=1
  elif ob.name=='Lot16' and 20.87<x<23.68 and abs(y-7.087)<.13 and 1.15<z<2.55:
   for p in pts:p.x-=1.92
   extras+=1
  else:continue
  for v,p in zip(island,pts):v.co=inv@(p*2.7)
 if removed:bmesh.ops.delete(bm,geom=removed,context='VERTS')
 print('FIX',ob.name,shafts,glass,signals,extras)
 assert shafts==glass
 if ob.name=='Lot17':assert signals==16 and extras==1
 if ob.name=='Lot16':assert extras>=3
 bm.to_mesh(ob.data);bm.free()
 return shafts
signs()
for year in ['1990','2025']:
 b.ops.wm.read_factory_settings(use_empty=True)
 objects=[]
 for file,keys in [('City',('Lot12','Lot13','Lot17')+(('Lot16',) if year=='2025' else ())),('Lanes',('Lot01',))]:
  b.ops.import_scene.fbx(filepath=str(src/(file+year+'.fbx')),use_anim=False)
  objects.extend(ob for ob in b.context.selected_objects if ob.name.split('.')[0] in keys)
 b.ops.object.select_all(action='DESELECT')
 lamps=0
 for ob in objects:
  ob.select_set(True)
  lamps+=correct(ob)
 print('LAMPS',year,lamps)
 export('Fixtures'+year)
