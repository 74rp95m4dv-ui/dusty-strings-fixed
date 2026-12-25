"""Extra rooms for the browser: which faces belong to each room, and where the floor between them is clear.
Reads the plans in MusicCity/Content/Python/suites, written by Tools/Rooms/interiors.py and broadway_inside.py."""
import json
from pathlib import Path
import numpy as np
plans=Path(__file__).resolve().parents[2]/'MusicCity/Content/Python/suites'
def load(name):
    path=plans/(name+'.json')
    return json.loads(path.read_text()) if path.exists() else None
def pack(plan,verts,faces,tree,first,step):
    """first is 0 for a shop. Venues and Broadway already have a floor map of room 0, so they pass 1.
    Returns the plan for the file header, the floor map and the order that puts each room's faces together."""
    middle=np.asarray(verts)[np.asarray(faces)].mean(1)[:,:2]
    away=[]
    for _,x0,y0,x1,y1,_ in plan['rooms']:
        dx=np.maximum(np.maximum(x0-middle[:,0],middle[:,0]-x1),0);dy=np.maximum(np.maximum(y0-middle[:,1],middle[:,1]-y1),0)
        away.append(np.hypot(dx,dy))
    room=np.argmin(np.round(away,2),0)
    order=np.argsort(room,kind='stable')
    zones=[(x0+.2,y0+.2,x1-.2,y1-.2) for _,x0,y0,x1,y1,_ in plan['rooms'][first:]]
    for x,y,ax,w in plan['doors']:
        a,b=(w/2,.9) if ax=='x' else (.9,w/2);zones.append((x-a,y-b,x+a,y+b))
    x0,y0=(min(z[i] for z in zones) for i in (0,1));x1,y1=(max(z[i] for z in zones) for i in (2,3))
    nx,ny=round((x1-x0)/step)+1,round((y1-y0)/step)+1
    cells=np.ones((ny,nx),np.uint8)
    for a,b,c,d in zones:
        for j in range(max(0,round((b-y0)/step)),min(ny,round((d-y0)/step)+1)):
            for i in range(max(0,round((a-x0)/step)),min(nx,round((c-x0)/step)+1)):
                if cells[j,i]==1:
                    x,y=x0+i*step,y0+j*step
                    cells[j,i]=2 if any(tree.find_nearest((x,y,z),.23)[0] is not None for z in (.38,.65,.92,1.19,1.46,1.66)) else 0
    cells=np.minimum(cells,1)
    # Everything must be reachable on foot. Flood from the street, or from the doors of the first room, to each arrival point.
    def cell(x,y):return round((y-y0)/step),round((x-x0)/step)
    x2,y2,x3,y3=plan['rooms'][0][1:5]
    seen={cell(x,y) for x,y,*_ in plan['doors'] if x2-.6<x<x3+.6 and y2-.6<y<y3+.6} if first else {cell(*plan['views'][0][:2])}
    assert not any(cells[q] for q in seen),'blocked doorway'
    todo=list(seen)
    while todo:
        j,i=todo.pop()
        for q in ((j+1,i),(j-1,i),(j,i+1),(j,i-1)):
            if 0<=q[0]<ny and 0<=q[1]<nx and q not in seen and not cells[q]:seen.add(q);todo.append(q)
    for v in plan['views'][first:]:
        j,i=cell(*v[:2])
        if not any((j+a,i+b) in seen for a in (-1,0,1) for b in (-1,0,1)):
            off,q,k=min((np.hypot(q-j,k-i),q,k) for q,k in seen)
            print('MOVE',v[-1],v[:2],'to',round(x0+k*step,2),round(y0+q*step,2),flush=True)
            assert off*step<.5,('cannot reach',v)
            v[:2]=round(x0+k*step,3),round(y0+q*step,3)
    rounded=lambda q:round(q,2) if isinstance(q,float) else q
    head=dict(rooms=[[rounded(q) for q in r] for r in plan['rooms']],views=[[rounded(q) for q in v] for v in plan['views']],
        doors=plan['doors'],lights=plan['lights'],faces=np.bincount(room,minlength=len(plan['rooms'])).tolist(),grid=[round(x0,3),round(y0,3),nx,ny,step])
    return head,cells.tobytes(),order
