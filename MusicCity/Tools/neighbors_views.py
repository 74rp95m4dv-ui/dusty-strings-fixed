from pathlib import Path
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
begin=source.index('        self.queue=')
end=source.index('        self.out=',begin)
import stroll,math
angles={'Broadway':((8.3,-5.97,.7),(6.3,-3.7,.81),77),'Club':((15.9,-5.5,.66),(18,-4,.63),68),'Cafe':((-3,-5.67,.59),(-5.8,-4.1,.64),72),'Cast':((6,-6.52,.52),(6,-4.92,.46),90)}
source=source[:begin]+"""        self.queue=[(year,k) for year in ('2025','1990') for k in angles]
"""+source[end:]
begin=source.index('            ride=tour.Ride')
end=source.index('            self.target=self.out',begin)
source=source[:begin]+"""            if key=='Cast':
                obs={o.get_actor_label():o for o in actors.get_all_level_actors()}
                cast=[2,19,10,18,20,21,16] if year=='2025' else [2,17,9,22,18,23,15]
                for i,walker in enumerate(stroll.routes(year=='2025')):
                    x=6.01+(cast.index(i)-3)*.416 if i in cast else 32
                    for j,(pos,rot) in enumerate(stroll.joints(i,walker,0,x,-4.92,.004,-math.pi/2,0)):
                        obs['Walker_%02d_%d'%(i,j)].set_actor_location_and_rotation(pos,rot,False,True)
            eye,at,fov=angles[key]
            self.cam.set_actor_location_and_rotation(point(*eye),u.MathLibrary.find_look_at_rotation(point(*eye),point(*at)),False,True)
            self.cam.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
"""+source[end:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
