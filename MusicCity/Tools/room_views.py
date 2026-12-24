from pathlib import Path
import rooms_nav as nav
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
begin=source.index('        self.queue=')
end=source.index('        self.out=',begin)
source=source[:begin]+"""        self.queue=[('2025',k) for k in ('Strings','Blue','Verse','Home','Palace','Rose','Ridgeline','Vinyl')]+[('1990','Dottie'),('1990','Home')]
"""+source[end:]
begin=source.index('            ride=tour.Ride')
end=source.index('            self.target=self.out',begin)
source=source[:begin]+"""            origin=u.Vector(*nav.center(key)
            )
            self.cam.set_actor_location_and_rotation(origin+u.Vector(0,358,157),u.Rotator(0,-7,-90),False,True)
            self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(90.)
"""+source[end:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
