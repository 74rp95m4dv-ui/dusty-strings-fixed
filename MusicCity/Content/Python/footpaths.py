"""Sidewalk navigation. Cell coordinates are eighths of a city unit (33.75 cm)."""
import heapq
import json
import math
import random
from functools import lru_cache
from pathlib import Path

def block(x,y):
    return round((x-48)/96),round(y/88)

@lru_cache(maxsize=2)
def network(year):
    rows=json.loads(Path(__file__).with_name('pavement'+year+'.json').read_text())
    height={(x,y):h/100 for x,y,h in rows}
    # Flood from the largest connected pavement. Ignore pockets behind fences.
    unseen=set(height)
    main=[]
    while unseen:
        group=[unseen.pop()]
        for x,y in group:
            for n in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if n in unseen:
                    group.append(n)
                    unseen.remove(n)
        if len(group)>len(main):
            main=group
    main=set(main)
    edges={}
    goals=[]
    for x,y in sorted(main):
        links=[]
        for dx,dy in ((1,0),(-1,0),(0,-1),(0,1),(1,1),(-1,-1),(1,-1),(-1,1)):
            q=x+dx,y+dy
            if q not in main or (x+dx,y) not in main or (x,y+dy) not in main:
                continue
            # Prefer keeping right and leave space beside walls.
            cost=(1.4142 if dx*dy else 1.)
            if (x+dy,y-dx) not in main:cost+=.09
            if (x-dy,y+dx) not in main:cost+=.23
            if height[q]<.1:cost+=.16
            links.append((q,cost))
        edges[x,y]=links
        if height[x,y]>.1 and len(links)==8 and x%2==0 and y%2==0:
            goals.append((x,y))
    return height,edges,goals

def path(edges,start,end,blocked):
    # Weighted A*. Disallow cutting diagonally through an occupied corner.
    queue=[(0,0,start)]
    prev={start:None}
    costs={start:0}
    closed=set()
    while queue:
        _,g,node=heapq.heappop(queue)
        if node in closed:continue
        if node==end:
            result=[]
            while node!=start:
                result.append(node)
                node=prev[node]
            return result
        closed.add(node)
        for q,cost in edges[node]:
            if q in closed or q in blocked:continue
            val=g+cost
            if val>=costs.get(q,1e9):continue
            dx,dy=abs(end[0]-q[0]),abs(end[1]-q[1])
            estimate=max(dx,dy)+.4142*min(dx,dy)
            heapq.heappush(queue,(val+1.16*estimate,val,q))
            costs[q]=val
            prev[q]=node
    return []

@lru_cache(maxsize=2)
def starts(year):
    _,_,goals=network(year)
    rng=random.Random(int(year))
    result=[]
    for i in range(38 if year=='2025' else 32):
        bx,by=i%4-2,i//4%3-1
        candidates=[p for p in goals if block(*p)==(bx,by) and all(math.dist(p,s)>9 for s in result)]
        result.append(rng.choice(candidates))
    return result

class Walker:
    def __init__(self,year,start,rng):
        self.height,self.edges,self.goals=network(year)
        self.rng=rng
        self.cell=self.last=start
        self.x,self.y=start
        self.z=self.height[start]
        self.speed=rng.uniform(.40,.57)
        self.patience=rng.uniform(.28,.95)
        self.yaw=self.distance=self.motion=self.wait=self.stuck=0.
        self.arrivals=0
        self.route=[]
        self.choose()
        x,y=self.route[-1]
        self.yaw=math.atan2(y-self.y,x-self.x)

    def choose(self):
        # Mix local errands with trips across one or more streets.
        cross=self.rng.random()<.60
        for _ in range(80):
            goal=self.rng.choice(self.goals)
            if math.dist(goal,self.last)<18:continue
            if not 26<math.dist(goal,self.cell)<125:continue
            if (block(*goal)!=block(*self.cell))==cross:break
        self.route=path(self.edges,self.cell,goal,set())
        if not self.route:
            self.wait=.4

    def avoid(self,others):
        near=[p for p in others if p!=self and math.hypot(p.x-self.x,p.y-self.y)<10]
        blocked=set()
        for p in near:
            for i in range(round(p.x)-3,round(p.x)+4):
                for j in range(round(p.y)-3,round(p.y)+4):
                    if (i-p.x)**2+(j-p.y)**2<3.05**2:blocked.add((i,j))
        # Search only the immediate neighbourhood for a way past or a retreat.
        prev={self.cell:None}
        queue=[self.cell]
        goal=self.route[0]
        for n in queue:
            if math.dist(n,self.cell)>10:continue
            for q,_ in self.edges[n]:
                if q not in prev and q not in blocked:
                    queue.append(q)
                    prev[q]=n
        options=[q for q in queue if math.dist(q,self.cell)>5]
        if options:
            target=min(options,key=lambda q:math.dist(q,goal)+self.rng.random()*2)
            # A one-person passage needs someone to yield all the way out.
            if math.dist(target,goal)>=math.dist(self.cell,goal)-1:
                target=max(options,key=lambda q:math.dist(q,self.cell)+self.rng.random())
                self.route=[]
            else:
                self.route=path(self.edges,target,goal,set())
            while target!=self.cell:
                self.route.append(target)
                target=prev[target]
            if (self.x,self.y)!=self.cell:self.route.append(self.cell)
        else:
            self.wait=self.rng.uniform(.15,.5)
        self.stuck=0

    def advance(self,seconds,others):
        self.wait=max(0,self.wait-seconds)
        if not self.route and not self.wait:self.choose()
        moved=0.
        budget=seconds*self.speed*8
        while budget>1e-6 and self.route and not self.wait:
            target=self.route[-1]
            dx,dy=target[0]-self.x,target[1]-self.y
            remaining=math.hypot(dx,dy)
            step=min(budget,remaining)
            if remaining>1e-7:
                x,y=self.x+dx*step/remaining,self.y+dy*step/remaining
                if any(p is not self and abs(p.x-x)<2.95 and (p.x-x)**2+(p.y-y)**2<2.95**2 for p in others):
                    self.stuck+=seconds
                    if self.stuck>self.patience:self.avoid(others)
                    break
                self.stuck=0
                self.x,self.y=x,y
                self.z+=(self.height[target]-self.z)*step/remaining
                moved+=step
                budget-=step
                # Look slightly ahead through the turn.
                tx,ty=self.route[-min(3,len(self.route))]
                angle=math.atan2(ty-y,tx-x) if (tx,ty)!=(x,y) else math.atan2(dy,dx)
                limit=step*1.35
                self.yaw+=max(-limit,min(limit,math.remainder(angle-self.yaw,math.tau)))
            if remaining<=step:
                self.cell=self.route.pop()
                self.x,self.y=self.cell
                self.z=self.height[self.cell]
                if not self.route:
                    self.arrivals+=1
                    self.last=self.cell
                    if self.z>.1:
                        self.wait=self.rng.uniform(.6,3.5)
        self.distance+=moved/8
        self.motion+=max(-seconds*6,min(seconds*6,float(moved>0)-self.motion))

def pedestrians(year,seed=None):
    rng=random.Random(seed)
    return [Walker(year,p,rng) for p in starts(year)]
