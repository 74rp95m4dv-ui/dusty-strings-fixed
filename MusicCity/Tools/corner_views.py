from pathlib import Path
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
begin=source.index('        self.queue=')
end=source.index('        self.out=',begin)
angles={'BlueCorner':((12.62,-6.76,2.72),(10.21,-3.68,1.55),54),
'ParkCorner':((-.46,-5.83,2.81),(1.75,-7.28,1.63),64),
'June':((24.8,4.7,2.24),(22.18,7.2,1.68),65),
'Palace':((22.7,-6.13,2.84),(20.45,-3.71,2.06),70),
'Row':((-10.22,-6.21,2.97),(-13.72,-3.68,1.74),52),
'Fourth':((11.24,5.88,2.64),(13.01,3.75,1.53),64),
'South':((11.75,-15.48,1.61),(13.69,-17.72,.87),57)}
source=source[:begin]+"""        self.queue=[(year,k) for year in ('2025','1990') for k in angles]
"""+source[end:]
begin=source.index('            ride=tour.Ride')
end=source.index('            self.target=self.out',begin)
source=source[:begin]+"""            eye,at,fov=angles[key]
            self.cam.set_actor_location_and_rotation(point(*eye),u.MathLibrary.find_look_at_rotation(point(*eye),point(*at)),False,True)
            self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
"""+source[end:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
