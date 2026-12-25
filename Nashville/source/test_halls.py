"""Validate reachable main floor, stairs, stage, balcony landings and every added room in the exported files."""
import gzip,json,struct
from pathlib import Path
for name in ('palace','queen','blue','rose','stag'):
    data=gzip.decompress((Path(__file__).resolve().parents[1]/'walk'/(name+'.gz')).read_bytes())
    nv,nf=struct.unpack_from('<II',data)
    offset=8+6*nv+16*nf
    length,=struct.unpack_from('<I',data,offset)
    meta=json.loads(data[offset+4:offset+4+length])
    plan=meta['plan'];x0,y0,nx,ny,step=plan['grid']
    grid=data[offset+4+length:len(data)-nx*ny];cells=data[len(data)-nx*ny:]
    width,depth=20*meta['w']+1,20*meta['d']+1
    assert len(grid)==width*depth
    def cell(x,y,*args):return round((x+meta['w'])*10)+width*round((y+meta['d'])*10)
    queue=[cell(*meta['views'][0])]
    seen=set(queue)
    for i in queue:
        for j in (i-1,i+1,i-width,i+width):
            if j in seen or not 0<=j<len(grid):continue
            x,y=j%width,j//width
            if not (3<=x<width-3 and 3<=y<depth-3):continue
            if grid[j]!=255 and abs(grid[j]-grid[i])<=17:
                seen.add(j)
                queue.append(j)
    print(name,round(len(seen)*.01),'walkable square metres')
    for view in meta['views']:
        if view[-1]!='Balcony':assert cell(*view) in seen,view
    if name=='palace':
        for x,y in [(0,6),(8.3,9.5),(-8.3,9.5),(0,18),(12,0),(-12,0)]:
            assert cell(x,y) in seen,(x,y)
    # The first room and the added rooms meet in the doorways.
    for x,y,ax,_ in plan['doors']:
        r=plan['rooms'][0]
        if not (r[1]-.6<x<r[3]+.6 and r[2]-.6<y<r[4]+.6):continue
        side=[(x+a,y) if ax=='y' else (x,y+a) for a in (-.75,-.65,-.55,.55,.65,.75)]
        assert any(cell(*q) in seen for q in side if abs(q[0])<meta['w'] and abs(q[1])<meta['d']),('blocked doorway',name,x,y)
def flood(cells,nx,ny,start):
    seen=set(start);todo=list(start)
    while todo:
        i=todo.pop()
        for j in (i-1,i+1,i-nx,i+nx):
            if 0<=j<nx*ny and j not in seen and not cells[j]:seen.add(j);todo.append(j)
    return seen
for path in sorted((Path(__file__).resolve().parents[1]/'walk').glob('*.gz')):
    data=gzip.decompress(path.read_bytes());nv,nf=struct.unpack_from('<II',data);offset=8+6*nv+16*nf
    if len(data)-offset==141*141:continue
    length,=struct.unpack_from('<I',data,offset);meta=json.loads(data[offset+4:offset+4+length]);plan=meta['plan']
    x0,y0,nx,ny,step=plan['grid'];cells=data[len(data)-nx*ny:]
    assert sum(plan['faces'])==nf,path.stem
    cell=lambda x,y:round((x-x0)/step)+nx*round((y-y0)/step)
    r=plan['rooms'][0];hall='w' in meta
    start=[cell(*d[:2]) for d in plan['doors'] if r[1]-.6<d[0]<r[3]+.6 and r[2]-.6<d[1]<r[4]+.6] if hall else [cell(*plan['views'][0][:2])]
    seen=flood(cells,nx,ny,start)
    for v in plan['views'][int(hall):]:
        assert any(cell(v[0]+a*step,v[1]+b*step) in seen for a in (-1,0,1) for b in (-1,0,1)),('unreachable',path.stem,v)
    print(path.stem,len(plan['rooms']),'rooms',round(len(seen)*step*step),'square metres beyond the street door' if not hall else 'square metres of added rooms')
