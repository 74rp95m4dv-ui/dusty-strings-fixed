"""Apply free-roaming sidewalk movement to the seven mesh pieces of each walker."""
import math
from math import sin,cos,pi
import unreal as u
from footpaths import pedestrians

def routes(night):
 # Repeatable starting poses for the map-building tools.
 return pedestrians('2025' if night else '1990',seed=90)

def proportions(i):
 # Height, jacket width, stride, swing and forward lean. The same stride drives the boot sounds.
 return ((.91,1.034,.964,.997,1.056,.95,.923,1.011,.975,1.04,.937)[i%11],
         (.93,1.02,.9,1.06,.98,1,.94)[i%7],
         (.465,.506,.447,.487,.517,.476,.494)[i%7],
         (15,21,26,17,19,23,13,24,18)[i%9],
         (-3,-1,-5,1,-2,-4,0)[i%7])
def cycle(i,walker):
 size,_,stride,_,_=proportions(i)
 return walker.distance/(stride*size)+i*.371

def pose(i,walker,t):
 return joints(i,walker,t,walker.x/8,walker.y/8,walker.z,walker.yaw,walker.motion)

def joints(i,walker,t,x,y,z,yaw,motion):
 size,width,stride,sweep,lean=proportions(i)
 phase=cycle(i,walker)*2*pi
 step=sin(phase)*motion
 # Keep the supporting boot on the road. Dimensions match Tools/people.py.
 legs=[]
 for side in (-1,1):
  lift=max(0,side*cos(phase))*motion
  thigh=27*(stride/.493)*step*side+14*lift
  shin=thigh-32*lift-3*motion
  # Lowest rotated corner of the boot sole, measured down from the hip.
  angle=math.radians(shin)
  reach=.147*cos(math.radians(thigh))+.1675*cos(angle)+.0645*abs(sin(angle))-.019*sin(angle)
  legs.append((side,thigh,shin,reach))
 hip=z+size*max(leg[3] for leg in legs)
 def transform(dx,dy,dz,pitch,twist=0):
  return (u.Vector(270*(x+size*(dx*cos(yaw)-dy*sin(yaw))),-270*(y+size*(dx*sin(yaw)+dy*cos(yaw))),270*(hip+size*dz)),u.Rotator(0,pitch,-math.degrees(yaw)+twist))
 result=[transform(0,0,0,lean*motion,(sweep*.22)*step+4*sin(.78*t+i))]
 for side,thigh,shin,_ in legs:
  swing=step*side
  rad=math.radians(thigh)
  result.extend([transform(0,side*.128*width,.186,-sweep*swing),transform(0,side*.053,0,thigh),transform(.147*sin(rad),side*.053,-.147*cos(rad),shin)])
 return result
class Crowd:
 def __init__(self,world,year):
  self.time=0.
  actors={actor.get_actor_label():actor for actor in u.GameplayStatics.get_all_actors_of_class(world,u.StaticMeshActor) if actor.get_actor_label().startswith('Walker_')}
  self.routes=pedestrians(year) if actors else []
  self.people=[[actors['Walker_%02d_%d'%(i,j)] for j in range(7)] for i in range(len(self.routes))]
  self.tick(0.)
 def tick(self,dt):
  self.time+=dt
  for i,parts in enumerate(self.people):
   walker=self.routes[i]
   walker.advance(dt,self.routes)
   for ob,(xyz,angle) in zip(parts,pose(i,walker,self.time)):
    ob.set_actor_location_and_rotation(xyz,angle,False,True)
