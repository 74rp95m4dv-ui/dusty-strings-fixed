"""Repeatable pedestrian stress check without Unreal."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'Content/Python'))
from footpaths import pedestrians,block

for year,count in [('1990',32),('2025',38)]:
    walkers=pedestrians(year,111)
    assert len(walkers)==count
    assert all(w.z>=.15 for w in walkers)
    assert len({block(*w.cell) for w in walkers})==12
    idle=[0]*count
    crossing=set()
    worst=0
    for frame in range(4500):
        for i,w in enumerate(walkers):
            previous=w.distance
            w.advance(.08,walkers)
            idle[i]=idle[i]+1 if w.distance==previous else 0
            worst=max(worst,idle[i])
            if w.z<.09:
                crossing.add(i)
                dx=min(abs(w.x/8-x) for x in (-18,-6,6,18))
                dy=min(abs(w.y/8-y) for y in (-11,0,11))
                assert abs(dx-4.375)<=.55 or abs(dy-3.875)<=.55
            assert all((p.x-w.x)**2+(p.y-w.y)**2>2.949**2 for p in walkers[:i])
    assert len(crossing)==count
    assert worst*.08<10
    assert all(w.distance>100 and w.arrivals>=3 for w in walkers)
    print(year,count,'walkers passed. Longest stop',worst*.08,'seconds')
