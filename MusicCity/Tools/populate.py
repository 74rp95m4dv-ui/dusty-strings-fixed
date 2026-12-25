"""Builds BroadwayWalkLevelsLive2025 from LowerBroadway2025. Use it on a copy of the project.
Add -Parts=1,3 to swap only those BroadwayRooms files in the finished maps, and -Fronts to swap the street fronts too.
Add -Lights to redo only the room lamps in the finished map from Tools/Rooms/broadway_lights.py."""
from pathlib import Path
import re,json
import unreal as u, strip_plan as sp,traceback,sys
root=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(root/'Tools'),str(root/'Tools/Rooms')]
import broadway_lights as mood,install_fronts
cmd=u.SystemLibrary.get_command_line();pick=re.search(r'-Parts=([\d,]+)',cmd);lamps='-Lights' in cmd;part_only=pick or lamps
def install():
    env={'__file__':__file__}
    src=(root/'Tools/import_neighbors.py').read_text(encoding='utf-8-sig')
    found=[]
    for part in ([int(x) for x in pick.group(1).split(',')] if pick else () if lamps else range(1,5)):
        exec(src.replace("'/Game/Fine/'+year","'/Game/Interiors/BroadwayRooms'").replace('Neighbors.fbx','BroadwayRooms%d.fbx'%part).replace('save=True)','save=False)').replace('eal.save_directory(path)','pass'),env)
        found+=env['models']
    env['models']=found
    assert part_only or len(found)==14
    prep=(root/'Tools/install_rooms.py').read_text(encoding='utf-8-sig')
    prep=prep.replace('/Game/Interiors/Paints','/Game/RisePaint').replace("save_directory('/Game/Interiors')","save_directory('/Game/RisePaint')")
    if not lamps:exec(prep[prep.index('ml=u.MaterialEditingLibrary'):prep.index("if not halls and eal")],env)
    def put(obj,**props):
        for k,v in props.items():obj.set_editor_property(k,v)
        return obj
    def place(map_):
        actors=u.get_editor_subsystem(u.EditorActorSubsystem)
        level=u.get_editor_subsystem(u.LevelEditorSubsystem)
        assert level.load_level('/Game/'+map_)
        built=[row[0] for row in sp.rows] if lamps else [m.get_name().split('Suite_')[-1] for m in found]
        for a in actors.get_all_level_actors() if part_only else []:
            f=str(a.get_folder_path())
            if f.startswith('Broadway Rooms/') and f.split('/')[1].split(' ')[0] in built and (not lamps or isinstance(a,u.PointLight)):actors.destroy_actor(a)
        for i,(code,name,_,w,d,h,paint,glow) in enumerate(sp.rows):
            if code not in built:continue
            origin=u.Vector(*sp.center(i))
            def add(cls,x,y,z,label):
                a=actors.spawn_actor_from_class(cls,origin+u.Vector(100*x,-100*y,100*z))
                a.set_actor_label(code+' '+name+' '+label);a.set_folder_path('Broadway Rooms/'+code+' '+name)
                return a
            if not lamps:
                sm=next(m for m in env['models'] if m.get_name().endswith('Suite_'+code))
                c=add(u.StaticMeshActor,0,0,0,'Main').static_mesh_component
                c.set_static_mesh(sm)
                for j,slot in enumerate(sm.get_editor_property('static_materials')):
                    c.set_material(j,env['paints'][str(slot.get_editor_property('material_slot_name'))])
                c.set_collision_profile_name('BlockAll')
                c.set_mobility(u.ComponentMobility.STATIC)
            house_,bar_,far,left_,right_,door_,gain=mood.ground[code]
            t=1 if code in ('421','419','420','408','409','401') else -1
            lights=[(0,-d*.53,3.02,house_,34),(0,d*.24,3.13,house_,36),
                    (t*w*.59,-.81,2.63,bar_,30),(-t*w*.59,-.72,2.69,far,33),
                    (-1.84,d-2.85,3.24,left_,47),(1.95,d-2.44,3.31,right_,48),(0,-d+1.45,2.87,door_,20)]
            if h>6.5:lights.extend([(0,-d*.4,h-1.3,house_,40),(0,d*.35,h-1.3,house_,40)])
            lights=[(*l[:4],l[4]*gain) for l in lights]
            fs=sp.floors(i)
            for k,(z,title,kind) in enumerate(fs[1:],1):
                mid=(fs[k-1][0]+z)/2
                lights.extend([(1,-d-sp.END-.72,mid+2.24,'ffc077',26),(1,-d-.95,z+2.22,'ffdd9c',18)])
                if kind=='gallery':
                    lights.append((0,-d+1.62,z+2.4,far,18))
                else:
                    a_,b_,c_,s_,e_,g=mood.upstairs[(code,k)]
                    lights.extend([(0,-d*.54,z+2.89,a_,41*g),(-w*.54,.34,z+2.82,b_,41*g),
                        (w*.51,-.56,z+2.79,c_,46*g),(0,d*.54,z+3.08,s_,45*g),(-w*.54,d*.65,z+2.74,e_,29*g)])
            if len(fs)>1:lights.append((1,-d-.9,2.35,'ffcb8e',21))
            ours=len(lights)
            lights.extend((x,y,z,rgb,1.8*power,reach) for _,x,y,z,rgb,power,reach in json.loads((root/'Content/Python/suites'/('bw'+code+'.json')).read_text())['lights'])
            for j,(x,y,z,rgb,power,*reach) in enumerate(lights):
                lamp=add(u.PointLight,x,y,z,'Light '+str(j)).get_component_by_class(u.PointLightComponent)
                lamp.set_mobility(u.ComponentMobility.MOVABLE);lamp.set_cast_shadows(j in (0,1,3) or j>=ours)   # these reach the back room's wall
                put(lamp,intensity_units=u.LightUnits.CANDELAS,source_radius=26.,attenuation_radius=100.*reach[0] if reach else 860.)
                lamp.set_light_color(u.LinearColor(*[(int(rgb[k:k+2],16)/255)**2.2 for k in (0,2,4)],1));lamp.set_intensity(power)
        if not part_only or '-Fronts' in cmd:install_fronts.dress(actors)
        if part_only:
            assert level.save_current_level();u.log('DOORS | SAVED '+map_);return
        obs={a.get_actor_label():a for a in actors.get_all_level_actors()}
        for label in ('Sidewalks','NorthWalk'):   # pavements, modelled in Tools/broadway.py
            sm=u.EditorAssetLibrary.load_asset('/Game/Night/Fronts/NightStrip_'+label)
            c=obs[label].static_mesh_component;c.modify();c.set_static_mesh(sm)
            for j,slot in enumerate(sm.get_editor_property('static_materials')):
                m=u.EditorAssetLibrary.load_asset('/Game/Paint/Study_'+str(slot.get_editor_property('material_slot_name')))
                assert m,slot
                c.set_material(j,m)
        part=u.EditorAssetLibrary.load_blueprint_class('/Game/Night/BP_Part')
        for i in range(52):
            for j in range(12):
                actor=actors.spawn_actor_from_class(part,u.Vector(0,0,-32000))
                actor.set_actor_label('Gig%02d_%02d'%(i,j))
                actor.set_folder_path('Night/Players/%02d'%i)
                actor.set_actor_enable_collision(False)
        cam=next(a for a in actors.get_all_level_actors() if a.get_actor_label()=='Study Avenue')
        actors.set_selected_level_actors([])
        key=level.get_active_viewport_config_key()
        level.set_level_viewport_camera_info(cam.get_actor_location(),cam.get_actor_rotation(),key)
        level.set_level_viewport_fov(74,key)
        assert u.EditorLoadingAndSavingUtils.save_map(u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world(),'/Game/BroadwayWalkLevelsLive2025')
        u.log('DOORS | SAVED')
    # The finished rooms are in Broadway's own map and in the combined city.
    for map_ in ('BroadwayWalkLevelsLive2025','NashvilleCity2025') if part_only else ('LowerBroadway2025',):place(map_)

try:install()
except Exception:u.log_error(traceback.format_exc())
install_fronts.leave_later()

