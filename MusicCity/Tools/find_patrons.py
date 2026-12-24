from pathlib import Path
import bpy as b, numpy as np,json
base=Path(__file__).resolve().parents[1]
for stem in ('1990-summer-sun','2025-summer-night'):
 b.ops.wm.open_mainfile(filepath=str(base.parent/'Nashville'/'studies'/(stem+'.blend')),load_ui=False)
 people=[]
 for ob in b.context.scene.objects:
  if ob.type!='MESH':continue
  p=np.empty((len(ob.data.vertices),3),dtype='f')
  ob.data.vertices.foreach_get('co',p.ravel())
  # Each figure starts with two groups of trouser, boot, sleeve and hand.
  for i in np.flatnonzero((np.diff(p[:,2],n=1,append=0)==0)&(np.roll(p[:,2],-4)-p[:,2]>.249)&(np.roll(p[:,2],-4)-p[:,2]<.329)):
   if i+142>len(p):continue
   s=float((p[i+4,2]-p[i,2])/.29)
   if abs(np.linalg.norm(p[i+1]-p[i])/s-.087)>.0001:continue
   if abs(np.linalg.norm(p[i+2]-p[i])/s-.105)>.0001:continue
   if abs((p[i+46,2]-p[i+42,2])/s-.29)>.0001:continue
   origin=(p[i:i+8].mean(0)+p[i+42:i+50].mean(0))/2
   origin[2]-=s*.155
   head=p[i+100:i+142].mean(0)
   if abs((head[2]-origin[2])/s-.57)>.0001:continue
   hat=i+174<=len(p) and abs((p[i+142:i+174,2].max()-origin[2])/s-.6455)<.0001
   d=p[i+1]-p[i]
   people.append([*origin.tolist(),float(np.arctan2(d[1],d[0])),s,bool(hat)])
 print('PATRONS',stem,len(people),sum(row[-1] for row in people))
 (base/'SourceArt'/('Patrons'+stem[:4]+'.json')).write_text(json.dumps(people))

