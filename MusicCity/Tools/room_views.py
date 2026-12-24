from pathlib import Path
import rooms_nav as nav
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
begin=source.index('        self.queue=')
end=source.index('        self.out=',begin)
source=source[:begin]+"""        self.queue=[('2025',k) for k in ('Palace','Palace1','Palace2','Palace3','Blue','Queen','Rose','Stag')]+[('1990','Dottie'),('1990','Home')]
"""+source[end:]
begin=source.index('            ride=tour.Ride')
end=source.index('            self.target=self.out',begin)
source=source[:begin]+"""            site=key.rstrip('123')
            origin=u.Vector(*nav.center(site))
            name=nav.rooms[site]
            if name in nav.venue_plan.plans:
                x,y,yaw,tilt,z,_=nav.venue_plan.views(name)[int(key[-1]) if key[-1].isdigit() else 0]
                self.cam.set_actor_location_and_rotation(origin+u.Vector(x*100,-y*100,z*100+157),u.Rotator(0,tilt,yaw-90),False,True)
                self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(78.)
            else:
                self.cam.set_actor_location_and_rotation(origin+u.Vector(0,358,157),u.Rotator(0,-7,-90),False,True)
                self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(90.)
"""+source[end:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
