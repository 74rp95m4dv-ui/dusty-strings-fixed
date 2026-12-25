world=u.EditorLoadingAndSavingUtils.new_blank_map(False)
paint={}
for k,col in json.loads((root/'NewOrleans/palette.json').read_text()).items():
 rgb=[(v/255.)**2.2 for v in bytes.fromhex(col)]
 paint[k]=instance('Bend_'+k,rgb,.35 if k in ('water','glass') else .73,0,dict(ember=1.55,bulb=7,pink=5,ice=4,wave=.45).get(k,.18))
for sm in models:
 ob=spawn(u.StaticMeshActor,V(),sm.get_name(),'Crescent Bend')
 c=ob.static_mesh_component;c.set_static_mesh(sm)
 for i,slot in enumerate(sm.get_editor_property('static_materials')):
  c.set_material(i,paint[str(slot.get_editor_property('material_slot_name'))])
 c.set_mobility(u.ComponentMobility.STATIC)
task=put(u.AssetImportTask(),automated=True,replace_existing=True,filename=str(root/'NewOrleans/SecondLine.wav'),destination_path='/Game/Crescent',save=True)
assets.import_asset_tasks([task])
wave=task.get_objects()[0]
put(wave,looping=True)
eal.save_directory('/Game/Crescent')
sun('Evening',(-21,-24,23),(1,.65,.39),3.6,True)
sun('Sky',(26,11,24),(.39,.58,1),1.65,False)
sun('Fill',(-4,35,13),(.74,.48,.66),1.25,False)
for i,x in enumerate(range(-26,54,5)):
 for s in [-1,1]:bulb(i*2+(s==1),(x,s*2.69,2.95),[(1,.41,.12),(.99,.13,.32),(.27,.54,1)][i%3],22)
fog=spawn(u.ExponentialHeightFog,V(),'Twilight','Atmosphere')
fc=fog.get_component_by_class(u.ExponentialHeightFogComponent)
put(fc,fog_density=.035,fog_height_falloff=.18,fog_inscattering_luminance=L(.28,.21,.4,1))
pp=spawn(u.PostProcessVolume,V(),'Exposure','Atmosphere')
put(pp,unbound=True)
settings=pp.get_editor_property('settings')
for k,v in [('auto_exposure_method',u.AutoExposureMethod.AEM_MANUAL),('auto_exposure_apply_physical_camera_exposure',False),('auto_exposure_bias',0.),('bloom_intensity',.34),('vignette_intensity',.21),('motion_blur_amount',0.)]:
 put(settings,**{'override_'+k:True,k:v})
put(pp,settings=settings)
hero=photo('Gallery',(-24,1.6,1.72),(-12,-1.4,3.55),83)
photo('Social',(39,4,1.83),(43,-4,2.5),77)
photo('Bend',(106,63,72),(7,0,1),67)
spawn(u.PlayerStart,point(-23,0,1.4),'Walk','Views')
actors.set_selected_level_actors([])
key=level.get_active_viewport_config_key()
level.set_level_viewport_camera_info(hero.get_actor_location(),hero.get_actor_rotation(),key)
level.set_level_viewport_fov(83,key)
assert u.EditorLoadingAndSavingUtils.save_map(world,'/Game/NewOrleans')
info('BEND SAVED')
