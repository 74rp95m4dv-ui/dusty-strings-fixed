import json,functools
from pathlib import Path
import venue_plan
rooms=dict(Home='home25',Dottie='dottie',Strings='guitars',Verse='cafe',PaperMoon='press',Radio='radio',
           Wheel='wheel',HardCountry='hard',Agents='agents',Smokehouse='smoke',Rose='rose',Stag='stag',
           Blue='blue',Vinyl='vinyl',Palace='palace',Queen='queen',Depot='depot',Ridgeline='ridge25')
def model(site,year):
    if year=='1990':
        return {'Home':'home90','Vinyl':'pawn','Ridgeline':'freight'}.get(site,rooms[site])
    return rooms[site]
def center(site):
    # Wide enough for the biggest floor plans: 25 m for the shops and 46 m for the Palace.
    if rooms[site] in venue_plan.plans:
        return ((list(venue_plan.plans).index(rooms[site])-2)*6000,0,-12000)
    i=list(rooms).index(site)
    return ((i%6-3)*4000,(i//6-1)*3500,-6000)
@functools.lru_cache(None)
def suite(name):
    """Rooms, doorways, arrival views and lights written by Tools/Rooms/interiors.py. Metres, +y away from the street."""
    path=Path(__file__).parent/'suites'/(name+'.json')
    return json.loads(path.read_text()) if path.exists() else None
def areas(name):
    """Everywhere V takes you: x, y, yaw, tilt, floor height, label."""
    own=suite(name)['views']
    return venue_plan.views(name)+own[1:] if name in venue_plan.plans else own
def within(name,x,y,first=0):
    """True on the floor of a room from number first onward, or in a doorway."""
    plan=suite(name)
    return any(x0+.22<x<x1-.22 and y0+.22<y<y1-.22 for _,x0,y0,x1,y1,_ in plan['rooms'][first:]) or any(
        abs((x-a) if ax=='x' else (y-b))<w/2 and abs((y-b) if ax=='x' else (x-a))<.9 for a,b,ax,w in plan['doors'])
