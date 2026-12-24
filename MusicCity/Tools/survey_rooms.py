"""Photograph every interior: -Year=2025|1990, -Out=folder, -Only=Site,Site. Closes its editor session."""
import re,unreal as u
from pathlib import Path
import rooms_nav as nav
cmd=u.SystemLibrary.get_command_line()
def option(k,default):
    m=re.search('-'+k+r'=([^\s"]+)',cmd);return m.group(1) if m else default
year=option('Year','2025');out=option('Out','Survey');only=[x for x in option('Only','').split(',') if x]
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
queue=[]
for site in only or nav.rooms:
    hall=nav.rooms[site] in nav.venue_plan.plans
    if year=='1990' and not only and nav.model(site,'1990')==nav.model(site,'2025'):continue
    queue+=[(year,site+str(i)) for i in range(len(nav.venue_plan.views(nav.rooms[site])) if hall else 2)]
a=source.index('        self.queue=');b=source.index('        self.out=',a)
source=source[:a]+'        self.queue=%r\n'%queue+source[b:]
source=source.replace("time.strftime('%Y%m%d-%H%M%S')",repr(out)).replace('1600,1000','1120,700')
a=source.index('            ride=tour.Ride');b=source.index('            self.target=self.out',a)
source=source[:a]+"""            site,n=key[:-1],int(key[-1])
            label=key
            origin=u.Vector(*nav.center(site));name=nav.rooms[site]
            if name in nav.venue_plan.plans:
                x,y,yaw,tilt,z,_=nav.venue_plan.views(name)[n];fov=78.
            else:
                x,y,yaw,tilt,z=((0,-3.58,0,-7,0),(1.9,1.5,155,-9,0))[n];fov=90.
            self.cam.set_actor_location_and_rotation(origin+u.Vector(x*100,-y*100,z*100+157),u.Rotator(0,tilt,yaw-90),False,True)
            self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
"""+source[b:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
