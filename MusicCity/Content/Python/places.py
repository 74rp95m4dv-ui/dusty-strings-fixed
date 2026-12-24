# city units, 270 cm. Each record contains bounds followed by eye X/Y and gaze height.
sites={
'Home':(-18.4,-10.54,6.6,4.5,4.6,-17.52,-16.51,1.94),
'Dottie':(-7.953,-10.78,4.31,4.88,3.65,-7.19,-17.15,1.61),
'Strings':(-3.72,-10.36,3.32,4.24,4.55,-4.55,-16.87,2.03),
'Verse':(-7.913,.49,4.15,4.01,4.1,-8.54,-6.09,1.69),
'PaperMoon':(-3.689,.73,3.41,4.58,4.55,-4.46,-5.97,1.78),
'Radio':(-18.21,11.52,5.5,4.1,4.2,-17.06,5.51,2.16),
'Wheel':(-6,11.27,6.33,4.76,6.08,-6.57,5.4,1.91),
'HardCountry':(4.039,11.39,4.31,5.095,6.74,3.32,5.51,2.26),
'Agents':(8.336,10.54,3.43,3.98,4.38,7.22,5.51,1.94),
'Smokehouse':(-18.72,.256,4.75,5.39,5.11,-18.91,-6.03,2.04),
'Rose':(3.229,.12,2.787,5.24,5.46,3.14,-6.68,1.92),
'Stag':(6.044,-.21,2.694,4.61,4.46,6.93,-6.36,2.28),
'Blue':(8.799,.091,2.72,5.2,6.05,9.12,-5.96,1.98),
'Vinyl':(15.147,.431,2.62,5.02,3.88,14.38,-5.51,1.94),
'Palace':(19.192,.368,5.29,5.42,6.68,19.82,-6.43,2.12),
'Queen':(29.521,-8.88,3.4,7.74,3.48,25.72,-12.26,1.73),
'Depot':(17.262,-10.79,6.13,4.44,3.64,16.18,-16.51,1.84),
'Green':(5.533,-9.863,5.22,3.44,3.19,6.39,-14.61,1.51),
'Ridgeline':(18,11,7.15,5.01,6.1,17.2,5.46,2.02)
}
def view(key,year):
 x,y,w,d,h,u,v,z=sites[key]
 if key=='Queen':return (u,v,.74),(x-1.58,y,z),91
 if key=='Home' and year=='1990':u=-19.14
 return (u,v,.79 if key=='Green' else .64),(x,y-d*.5,z),94 if w>4.9 else 86
def pick(origin,direction,year):
 hits=[]
 for key,(x,y,w,d,h,*_) in sites.items():
  if key=='Ridgeline' and year=='1990':h=4.2
  lo,hi=0.,1e9
  for a,b,c,r in zip(origin,direction,(x,y,h*.5),(w*.5,d*.5,h*.5)):
   if abs(b)<1e-9:
    if abs(c-a)>r:hi=-1
   else:
    p,q=(c-r-a)/b,(c+r-a)/b
    lo=max(lo,min(p,q));hi=min(hi,max(p,q))
  if hi>=lo:hits.append((lo,key))
 return min(hits)[1] if hits else None

