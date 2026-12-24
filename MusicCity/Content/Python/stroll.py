import unreal as u,math
from math import sin,cos,pi
# Each route is a continuous racetrack with a separate return lane.
def routes(night):
 out=[]
 def lane(x,y,z,yaw,length,n,speed,r=.19):
  for j in range(n):out.append((x,y,z,yaw,length,r,speed,(j+.17+(len(out)%3)*.04)/n))
 for i,x in enumerate([-18,-6,6,18]):
  for j,y in enumerate([-11,0,11]):
   n=(5 if night else 3) if j==1 and i>=2 else (3 if night and j==1 else 2)
   # Leave space for the standing crowds along the curb.
   # The raised street-name inset on June Ellis Way extends into the outer lane.
   setback=4.49 if night and x==18 and y==-11 else 4.76
   lane(x,y-setback,.004,0,6.85,n,.432+.027*((j+i)%4),.225)
  # Stay on the sidewalk. Use the opposite side of the street for tight lots.
  edge={-18:-22.26,-6:-10.44,6:-13.68,18:22.29}[x]
  lane(edge,.14,.159,pi/2,4.18,1,.44,.047)
 lane(23.56,-10.56,.004,pi/2,6.41,2,.41,.22)
 return out
def proportions(i):
 # Height, jacket width, stride, swing and forward lean. The same stride drives the boot sounds.
 return ((.91,1.034,.964,.997,1.056,.95,.923,1.011,.975,1.04,.937)[i%11],
         (.93,1.02,.9,1.06,.98,1,.94)[i%7],
         (.465,.506,.447,.487,.517,.476,.494)[i%7],
         (15,21,26,17,19,23,13,24,18)[i%9],
         (-3,-1,-5,1,-2,-4,0)[i%7])
def cycle(i,route,t):
 size,width,stride,_,_=proportions(i)
 return route[6]*t/(stride*size)+route[7]+i*.371
def pose(i,route,t):
 x,y,z,a,length,r,speed,offset=route
 span=length+pi*r
 d=(t*speed+2*span*offset)%(2*span)
 sign=1 if d<span else -1
 d%=span
 bend=max(0,d-length)/r
 along=sign*(min(d,length)-length/2+r*sin(bend))
 across=-r*sign*cos(bend)
 x+=along*cos(a)-across*sin(a)
 y+=along*sin(a)+across*cos(a)
 yaw=a+bend+(pi if sign<0 else 0)
 size,width,stride,sweep,lean=proportions(i)
 phase=cycle(i,route,t)*2*pi
 step=sin(phase)
 # Keep the supporting boot on the road. Dimensions match Tools/people.py.
 legs=[]
 for side in (-1,1):
  lift=max(0,side*cos(phase))
  thigh=27*(stride/.493)*step*side+14*lift
  shin=thigh-32*lift-3
  # Lowest rotated corner of the boot sole, measured down from the hip.
  angle=math.radians(shin)
  reach=.147*cos(math.radians(thigh))+.1675*cos(angle)+.0645*abs(sin(angle))-.019*sin(angle)
  legs.append((side,thigh,shin,reach))
 hip=z+size*max(leg[3] for leg in legs)
 def transform(dx,dy,dz,pitch,twist=0):
  return (u.Vector(270*(x+size*(dx*cos(yaw)-dy*sin(yaw))),-270*(y+size*(dx*sin(yaw)+dy*cos(yaw))),270*(hip+size*dz)),u.Rotator(0,pitch,-math.degrees(yaw)+twist))
 result=[transform(0,0,0,lean,(sweep*.22)*step+4*sin(.78*t+i))]
 for side,thigh,shin,_ in legs:
  swing=step*side
  rad=math.radians(thigh)
  result.extend([transform(0,side*.128*width,.186,-sweep*swing),transform(0,side*.053,0,thigh),transform(.147*sin(rad),side*.053,-.147*cos(rad),shin)])
 return result
class Crowd:
 def __init__(self,world,year):
  self.routes=routes(year=='2025')
  self.time=0.
  actors={actor.get_actor_label():actor for actor in u.GameplayStatics.get_all_actors_of_class(world,u.StaticMeshActor) if actor.get_actor_label().startswith('Walker_')}
  self.people=[[actors['Walker_%02d_%d'%(i,j)] for j in range(7)] for i in range(len(self.routes))] if actors else []
 def tick(self,dt):
  self.time+=dt
  for i,parts in enumerate(self.people):
   for ob,(xyz,angle) in zip(parts,pose(i,self.routes[i],self.time)):
    ob.set_actor_location_and_rotation(xyz,angle,False,True)

