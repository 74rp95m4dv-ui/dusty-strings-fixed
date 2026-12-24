# A street-height keepsake at the last tour stop.
from pathlib import Path
from mathutils import Vector
import bpy as b,sys
root=Path(__file__).resolve().parent.parent
b.ops.wm.open_mainfile(filepath=str(root/'studies'/'2025-summer-night.blend'),load_ui=False)
s=b.context.scene
prefs=b.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='OPTIX'
prefs.refresh_devices()
for d in prefs.devices:
    d.use=d.type=='OPTIX'
    if d.use:s.cycles.device='GPU'
s.cycles.samples=10 if 'test' in sys.argv else 54
s.render.film_transparent=False
s.render.resolution_x=880 if 'test' in sys.argv else 2048
s.render.resolution_y=round(s.render.resolution_x*.61)
p=Vector((22.184,-14.871,2.348))
cam=s.camera
cam.location=p+Vector((1.274,-5.743,.419))
cam.rotation_euler=(p+Vector((-.598,0,.146))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='PERSP'
cam.data.lens=35
cam.data.dof.use_dof=True
cam.data.dof.focus_distance=(p-cam.location).length
cam.data.dof.aperture_fstop=.43
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.082,.194,.434,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.418
d=b.data.lights.new('Sign light','AREA');d.energy=87;d.color=(1,.73,.411);d.size=2.97
o=b.data.objects.new('Sign light',d);s.collection.objects.link(o)
o.location=p+Vector((-1.11,-1.942,2.022))
o.rotation_euler=(p-o.location).to_track_quat('-Z','Y').to_euler()
s.render.image_settings.file_format='PNG' if 'test' in sys.argv else 'WEBP'
s.render.image_settings.quality=96
s.render.filepath=str(root/('work/street.png' if 'test' in sys.argv else 'art/dedication.webp'))
b.ops.render.render(write_still=True)
