"""Validate reachable main floor, stairs, stage and balcony landings in exported venues."""
import gzip,json,struct
from pathlib import Path
for name in ('palace','queen','blue','rose','stag'):
    data=gzip.decompress((Path(__file__).resolve().parents[1]/'walk'/(name+'.gz')).read_bytes())
    nv,nf=struct.unpack_from('<II',data)
    offset=8+6*nv+16*nf
    length,=struct.unpack_from('<I',data,offset)
    meta=json.loads(data[offset+4:offset+4+length])
    grid=data[offset+4+length:]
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
