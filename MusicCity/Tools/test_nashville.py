"""Exercise the combined PIE world and run Claude's full Broadway regression suite on it."""
import math,sys
from pathlib import Path
import nashville_city as city
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'Tools'))
import test_night
from test_night import trace,u
def city_checks(a):
 assert len(a.sets)==7
 def press(k):
  a.step({k},.035);a.step(set(),.035)
 press('M');a.step(set(),.035);assert a.overview
 a.travel(-42.67,0)
 assert not a.overview and a.nearby()==1
 press('M');a.travel(19.19,.37)
 assert not a.overview and a.nearby()=='Palace'
 press('M');a.travel(31,51.5)
 assert not a.overview and abs(a.eye.x/270-31)<.5
 press('One')
 a.jump(13);press('E');press('N')
 assert a.room and a.room.target=='Home'
 press('P');assert a.inside and a.index==13
 press('E')
 for k in city.shortcuts:
  press(k)
  x,y,_=city.shortcuts[k]
  assert math.hypot(a.eye.x/270-x,-a.eye.y/270-y)<1.5,k
 for site in city.stops:
  a.jump(site);start=a.eye.copy()
  assert a.nearby()==site,(site,a.nearby())
  press('E')
  if isinstance(site,int):assert a.inside and a.index==site
  else:
   r=a.room
   assert r.target==site and trace(r,0,-200),site
   p=r.eye.copy()
   for _ in range(12):r.walk(1,0,.04)
   assert p.y-r.eye.y>60,site
   if r.hall:
    for view in city.rooms_nav.venue_plan.views(r.hall):
     press('V');assert trace(r,0,-200),(site,view)
    _,_,_,front,_,steps,sx,_=city.rooms_nav.venue_plan.plans[r.hall]
    for side in (-1,1):
     r.visit(0);r.pan=-90
     r.eye=r.origin+u.Vector(side*sx*100,-(front-steps*.36-.6)*100,157)
     for _ in range(40):r.walk(1,0,.05)
     assert (r.eye-r.origin).z>=157+steps*16-2,(site,'stairs',side)
  press('E')
  assert not a.room and not a.inside and (a.eye-start).length()<.2
  u.log('CITYTEST door '+str(site))
 for x,y,end in [(-44,-5.5,23),(22,6,40),(22,-28.5,40),(22,29.5,40),(22,51.5,40),(-84,51.5,-60),(72,-5.5,84)]:
  assert a.warp(x,y,0)
  a.running=True
  for _ in range(650):
   if a.eye.x/270>=end:break
   before=a.eye.copy();a.move(1,0,.05)
   if (a.eye-before).length()<.01:break
  assert a.eye.x/270>=end,(x,y,end,a.eye)
  u.log('CITYTEST route '+str((x,y,end,round(a.eye.x/270,2),round(-a.eye.y/270,2))))
 for x in (-84,84):
  assert a.warp(x,-51,-90)
  for _ in range(800):
   if -a.eye.y/270>=62:break
   a.move(1,0,.05)
  assert -a.eye.y/270>=62,(x,a.eye)
  u.log('CITYTEST north-south '+str(x))
 a.street(1)
 u.log('CITYTEST checked entrances and shortcuts')
test_night.run('/Game/NashvilleCity2025',city,city_checks)
