"""Run with Blender in background. Checks the imported geometry used in VisitLive."""
import bpy as b,sys,types,math,os
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from collections import Counter
base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'Content/Python'))
sys.modules['unreal']=types.SimpleNamespace(Vector=lambda *a:Vector(a),Rotator=lambda *a:a)
import places,stroll,tour
def mesh(year):
 b.ops.wm.read_factory_settings(use_empty=True)
 nodes=[]
 for filename in ['City'+year,'Lanes'+year,'Palace'+year,'Signs'+year,'Ornament','StreetSigns','Fixtures'+year]:
  b.ops.import_scene.fbx(filepath=str(base/'SourceArt'/(filename+'.fbx')),use_anim=False)
  for ob in b.context.selected_objects:
   if ob.type!='MESH':continue
   label=ob.name.split('.')[0]
   if filename.startswith('City') and label in ('Lot01','Lot15','Lot11','Lot12','Lot13','Lot17','Lot16' if year=='2025' else ''):continue
   if filename.startswith('Lanes') and label!='Lot15':continue
   if filename=='Ornament' and label in ('Streetwork','Lettering'):continue
   if year=='1990' and ob.name in ('RoofGarden','Porch') or year=='2025' and ob.name=='Tenement':continue
   pts=[(ob.matrix_world@v.co)/2.7 for v in ob.data.vertices]
   polys=[p.vertices[:] for p in ob.data.polygons]
   tree=BVHTree.FromPolygons(pts,polys,all_triangles=True)
   if label in ('Streetwork','Lettering'):
    # Exclude mounting collars and braces where they join the mast.
    selected=[p for p in polys if label=='Lettering' or (min(pts[i].z for i in p)>.805 and max(pts[i].z for i in p)<1.275 and max(pts[i].z for i in p)-min(pts[i].z for i in p)>.15)]
    fixtures[label]=(pts,selected,BVHTree.FromPolygons(pts,selected,all_triangles=True))
   if label=='Lot01':
    corners=[(x+side*4.231,y-side*3.764) for x in (-18,-6,6,18) for y in (-11,0,11) for side in (-1,1)]
    # Check foliage independently, since the corner trees share a mesh with the lanterns.
    import json
    colors=json.loads((base/'SourceArt'/(year+'.json')).read_text())['materials']
    leaves={i for i,m in enumerate(ob.data.materials) if colors[m.name.split('.')[0]][0] in ('406d44','72913e','8d9c3e','49764c','225844','708d42')}
    assert leaves
    bushes=BVHTree.FromPolygons(pts,[p for p,t in zip(polys,ob.data.polygons) if t.material_index in leaves],all_triangles=True)
    for x,y in corners:
     for h in (1.62,1.8,2.0,2.15):
      if bushes.find_nearest((x,y,h),.269)[0] is not None:print('FOLIAGE',year,x,y,h)
   if label=='Lot17':
    selected=[p for p in polys if min(pts[i].z for i in p)>1.67 and max(pts[i].z for i in p)<2.51 and any(abs(pts[p[0]].x-x)<.28 and abs(pts[p[0]].y-y)<.28 for x,y in heads)]
    fixtures['Signal']=(pts,selected,BVHTree.FromPolygons(pts,selected,all_triangles=True))
    for x,y in heads:assert fixtures['Signal'][2].find_nearest((x,y,2.08),.23)[0] is not None
   corner=[(ob.matrix_world@Vector(p))/2.7 for p in ob.bound_box]
   nodes.append((ob.name.split('.')[0],tree,[(min(t),max(t)) for t in zip(*corner)]))
 return nodes
def probe(p,r):
 for k,tree,bounds in nodes:
  if any(v<lo-r or v>hi+r for v,(lo,hi) in zip(p,bounds)):continue
  q,_,_,dist=tree.find_nearest(p,r)
  if q is not None:yield k,q
def coords(p):return tuple(round(float(x),2) for x in p)
def check(year):
 seen=set()
 for i,route in enumerate(stroll.routes(year=='2025')):
  x,y,z,a,length,r,speed,offset=route
  if (x,y) in seen:continue
  seen.add((x,y))
  report={}
  ground=[]
  eyehits=set()
  for akey in places.sites:
   pos=places.view(akey,year)[0]
   if abs(pos[0]-x)<length+1 and abs(pos[1]-y)<length+1:
    ground.append((akey,pos))
  for j in range(361):
   t=j/360*2*(length+math.pi*r)/speed
   v=stroll.pose(i,route,t)[0][0];v=Vector((v.x/270,-v.y/270,z))
   for target,pos in ground:
    if math.hypot(pos[0]-v.x,pos[1]-v.y)<.32:eyehits.add(target)
   if j%6==0:
    top=max((q.z for _,tree,_ in nodes if (q:=tree.ray_cast((v.x,v.y,z+.12),(0,0,-1),.28)[0]) is not None),default=-1)
    if abs(z-top)>.024:report.setdefault('floor',[]).append(coords((v.x,v.y,top)))
   for height,radius in [(.194,.17),(.38,.192),(.53,.185),(.666,.183)]:
    for name,q in probe(v+Vector((0,0,height)),radius):
     report.setdefault(name,[]).append(coords(q))
  if eyehits:print('EYE',i,eyehits)
  if report:print('ROUTE',i,x,y,[(k,len(v),coords(map(min,zip(*v))),coords(map(max,zip(*v)))) for k,v in report.items()])
 # Check opposing walkers at closest approach and while turning.
 routes=stroll.routes(year=='2025')
 for i,route in enumerate(routes):
  for j in range(i):
   other=routes[j]
   if abs(route[0]-other[0])>9 or abs(route[1]-other[1])>9:continue
   if route[:2]!=other[:2]:continue
   dist=min((stroll.pose(i,route,t/6)[0][0]-stroll.pose(j,other,t/6)[0][0]).length/270 for t in range(240))
   if dist<.395:print('PEER',i,j,dist)
 # Confirm the four Palace doorways have uninterrupted sight to the glazing.
 palace=next(t for n,t,_ in nodes if n=='Lot11')
 for dx in (-1.413,-.471,.471,1.413):
  hit=palace.ray_cast((19.192+dx,-2.95,1.15),(0,1,0),.8)[0]
  assert hit and -2.53<hit.y<-2.4,hit
 print('PALACE',year,'4 doors clear')
 for key in places.sites:
  end,focus,lens=places.view(key,year)
  hits={}
  for j in range(181):
   t=j/180
   s=tour.smooth(t)
   x,y,z=end
   eye=tour.mix(tour.mix((81,-123,111),(x+.7,y-.38,9.6),1-(1-s)**3.6),end,tour.smooth((t-.46)/.54))
   for name,q in probe(eye,.115):hits[name]=coords(q)
  if hits:print('LENS',key,hits)
  beam=Vector(focus)-Vector(end)
  for k,tree,_ in nodes:
   q,_,_,dist=tree.ray_cast(end,beam.normalized(),beam.length*.72)
   if q is not None:print('SIGHT',key,k,coords(q))
 for k,tree,bounds in nodes:
  if k in ['Lot01','Lot17','Lot09','Lot15','Lot13'] or not k.startswith('Lot'):continue
  for l,t,b2 in nodes:
   if k<l and l.startswith('Lot') and l not in ['Lot01','Lot17','Lot09','Lot15','Lot13']:
    overlaps=tree.overlap(t)
    if overlaps:print('STATIC',k,l,len(overlaps))
for year in ['1990','2025']:
 fixtures={}
 heads=[(12.579 if (x,y,s)==(12,5.5,-1) else x-s*.959 if x!=24 or s==1 else 24.43,y+s*1.736) for x in [-12,0,12,24] for y in [-5.5,5.5] for s in (-1,1)]
 nodes=mesh(year)
 for name,(v,f,meshTree) in fixtures.items():
  for n,tree,_ in nodes:
   if n in fixtures or (name=='Signal' and n=='Lot17'):continue
   touches=Counter()
   for i,j in meshTree.overlap(tree):
    p=sum((v[k] for k in f[i]),Vector())/3
    if p.z>.5:touches[tuple(round(x,1) for x in p)]+=1
   if touches:print('FIXTURE',year,name,n,len(touches),touches.most_common(4))
 print('YEAR',year,len(nodes))
 check(year)
