from pathlib import Path
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
begin=source.index('        self.queue=')
end=source.index('        self.out=',begin)
angles={'Row':((6.61,-6.88,2.06),(6.04,-2.6,2.27),94),'Cafe':((-6.97,-6.98,3.34),(-5.94,-1.68,2.61),82),'Palace':((15.11,-5.88,1.79),(15.8,-2.26,2.09),65),'Bills':((6.34,-4.03,.932),(6.5,-2.78,.927),55),'Strings':((-4.31,-16.39,2.77),(-3.65,-12.69,2.57),71),'Booking':((7.47,5.28,2.11),(8.37,8.38,2.22),73),'Broadway':((11.16,-10.6,7.66),(6.44,-2.33,3.45),69),'Coffee':((-7.04,-3.49,1.04),(-7.19,-1.72,.904),46),'Rose':((3.45,-4.83,1.1),(3.64,-2.72,.98),44)}
source=source[:begin]+"""        self.queue=[(year,k) for year in ('2025','1990') for k in angles]
"""+source[end:]
begin=source.index('            ride=tour.Ride')
end=source.index('            self.target=self.out',begin)
source=source[:begin]+"""            eye,at,fov=angles[key]
            self.cam.set_actor_location_and_rotation(point(*eye),u.MathLibrary.find_look_at_rotation(point(*eye),point(*at)),False,True)
            self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
"""+source[end:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
