import venue_plan
rooms=dict(Home='home25',Dottie='dottie',Strings='guitars',Verse='cafe',PaperMoon='press',Radio='radio',
           Wheel='wheel',HardCountry='hard',Agents='agents',Smokehouse='smoke',Rose='rose',Stag='stag',
           Blue='blue',Vinyl='vinyl',Palace='palace',Queen='queen',Depot='depot',Ridgeline='ridge25')
def model(site,year):
    if year=='1990':
        return {'Home':'home90','Vinyl':'pawn','Ridgeline':'freight'}.get(site,rooms[site])
    return rooms[site]
def center(site):
    if rooms[site] in venue_plan.plans:
        return ((list(venue_plan.plans).index(rooms[site])-2)*4500,0,-12000)
    i=list(rooms).index(site)
    return ((i%6-3)*1800,(i//6-1)*1800,-6000)
