import unreal as u,math,stroll
class StreetMix:
 def __init__(self,w):
  self.world=w
  self.layers=[]
  self.boots=[u.load_asset('/Game/Ambience/Boot'+str(i)) for i in range(3)]
  self.last={}
  for name in ('Traffic','Broadway','Water','Birds'):
   wave=u.load_asset('/Game/Ambience/'+name)
   self.layers.append(u.GameplayStatics.spawn_sound2d(w,wave,.005))
  u.log('SOUNDS | Active loops '+str(sum(bool(c) for c in self.layers)))
 def update(self,ride,crowd):
  t=ride.t**2
  key=ride.target
  night=ride.year=='2025'
  busy=key in ('Blue','Rose','Stag','Palace','Vinyl')
  dock=key in ('Queen','Depot')
  park=key in ('Home','Green','Smokehouse','Verse','Radio')
  city=[.254,.117 if night else .054,.025,.008 if night else .076]
  local=[.12 if park or dock else .204,.43 if busy else .043 if dock or park else .21,.49 if dock else .075 if key in ('Palace','Ridgeline') else .001,.23 if park else .055]
  if night:local[3]*=.08
  else:local[1]*=.7
  for c,a,b in zip(self.layers,city,local):
   if c:c.set_volume_multiplier((a+(b-a)*t)*(.09 if ride.inside else 1))
  if ride.inside:return
  if t<.65:return
  cam=ride.camera.get_actor_location()
  for i,parts in enumerate(crowd.people):
   p=parts[0].get_actor_location()
   distance=math.hypot(p.x-cam.x,p.y-cam.y)/270
   if distance>3.1:continue
   route=crowd.routes[i]
   if route.motion<.1:continue
   cycle=int(2*stroll.cycle(i,route)+.5)
   if self.last.get(i)!=cycle:
    self.last[i]=cycle
    u.GameplayStatics.play_sound2d(self.world,self.boots[(i+cycle)%3],.33*(1-distance/3.1)*t,.94+.038*(i%4))
