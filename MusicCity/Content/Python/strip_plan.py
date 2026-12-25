"""Shared dimensions in metres. Address, business, frontage weight, half width/depth, ceiling, paint, neon."""
rows=[
('428','Legends Corner',2.65,4.5,7.2,4.6,'6d3922','ffc343'),
('422',"Tootsie's Orchid Lounge",2.46,3.68,7,3.93,'884797','ff63ce'),
('420','Second Fiddle',1.94,3.83,7.7,4.34,'744328','ff5931'),
('418',"Layla's Honky Tonk",1.97,3.79,8,4.5,'954e30','36edff'),
('416B',"Robert's Western World",2.36,3.74,8.6,4.24,'87391e','ff4227'),
('412','The Stage',2.73,5.8,9,5.9,'693b28','ffbe43'),
('410','Big Time Boots',2.12,4.45,7,4.13,'c18c59','ffca67'),
('408','Lucky Bastard',2.08,4.78,7.55,5.3,'313e39','46ffba'),
('400','Whiskey Row',2.95,5.75,9.5,6.38,'834933','ff9934'),
('421',"AJ's Good Time Bar",3.54,4.38,7.5,4.89,'27506a','3acaff'),
('419','Boogie Bar',3.47,4.63,7.8,5.22,'4b2921','ff4631'),
('411','Friends in Low Places',5.36,7.12,10,7.4,'854830','ffbc57'),
('409',"Nudie's Honky Tonk",3.88,5.29,9.4,5.7,'77243b','ff369f'),
('401','Merchants',5.01,5.28,8.3,4.56,'e9dcca','ffe4b7')]
doors=[]
for sign,row in ((1,rows[:9]),(-1,rows[9:])):
 edge=-46.51
 for item in row:
  width=21.02*item[2]/sum(t[2] for t in row)
  doors.append(((edge+width/2)*270,sign))
  edge+=width
def views(i):
 code,name,_,w,d,h,*rest=rows[i]
 side=-1 if code in ('421','419','420','408','409','401') else 1
 entry=(2.76,d-1.08,101,-3) if code in ('422','416B') else (0,-d+.94,-90,-4)
 return [entry,(0,0,-90,-2),(0,-1,0 if side==1 else -180,7),(0,1.2,90,0)]


# Stair plan in local metres, shared by geometry, controller and PIE tests.
levels={
'422': [('Orchid upstairs','band'),('Orchid rooftop','roof')],
'418': [('Stage overlook','gallery')],
'416B':[('Balcony','gallery')],
'412':[('Second floor stage','band'),('The Stage rooftop','roof')],
'410':[('Western boots','boots'),('Hats and apparel','hats')],
'408':[('Upper saloon','saloon')],
'400':[('Dance floor and DJ','dj'),('Whiskey Row rooftop','roof')],
'421':[("AJ's G.T. Bar",'sports'),('Hullbilly Karaoke','boat'),("AJ's Star Bar",'roof')],
'419':[('Boogie overlook','gallery'),('Waltrip sports bar','race'),('Boogie rooftop','roof')],
'411':[('Honky-tonk mezzanine','gallery'),("Trisha's Studio Kitchen - private",'kitchen'),('The Oasis','roof')],
'409':[('Upstairs honky-tonk','suits'),("Nudie's rooftop",'roof')],
'401':[('Upstairs dining','dine'),('Private events','event')]}
roofs=['409','421','422','412','411','400','419']
for ix,r in enumerate(rows):
 if r[0] in ('418','416B','419'):rows[ix]=r[:5]+(6.38,)+r[6:]
def center(i):
 code=rows[i][0]
 if code in roofs:
  n=roofs.index(code)
  return ((n-3)*3700,17700+abs(n-3)*780,50)
 return ((i%5-2)*4100,(i//5-1)*4300,-19500)
def floors(i):
 code,name,_,w,d,h,*rest=rows[i]
 result=[(0.,name,'main')]
 for j,(title,kind) in enumerate(levels.get(code,[])):
  z=(4.27 if code=='411' else 3.12) if kind=='gallery' else (h+.32 if j==0 or result[-1][2]=='gallery' else result[-1][0]+4.38)
  result.append((z,title,kind))
 return result
LANE=2.12
START=2.15
RUN=5.25
END=START+RUN
TURN=END+1.95
def elevation(i,x,y,last):
 _,_,_,w,d,*_=rows[i]
 fs=floors(i)
 v=-y-d
 if v<=0:
  if abs(x)>w-.245 or y>d-.245:return
  z,name,kind=min(fs,key=lambda a:abs(a[0]-last))
  if kind=='gallery' and y>-d+3.09:return
  if kind=='roof' and (abs(x)>w-.4 or y>d-.4):return
  return z
 if len(fs)==1 or not -.72<=x<=LANE+.72 or v>TURN-.26:return
 if v<=START:return min((a[0] for a in fs),key=lambda z:abs(z-last))
 if v<END and .68<x<LANE-.68:return
 options=[]
 for (z,*_),(top,*_) in zip(fs,fs[1:]):
  t=max(0,min(1,(v-START)/RUN))
  options.append(z+(top-z)*.5*(t if x<LANE/2 else 2-t))
 return min(options,key=lambda z:abs(z-last))

