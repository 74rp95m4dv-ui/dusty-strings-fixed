import bpy as b,sys
from pathlib import Path
base=Path(__file__).resolve().parents[1]
folder=base/'Views'/sys.argv[-1]
frames=sorted(folder.glob('2025-Film*.png'))
assert len(frames)==58,len(frames)
scene=b.context.scene
scene.render.resolution_x=1600
scene.render.resolution_y=1000
scene.render.resolution_percentage=100
scene.render.fps=24
scene.view_settings.view_transform='Standard'
scene.render.use_sequencer=True
seq=scene.sequence_editor_create().strips
order=[frames[0]]*17+frames+[frames[-1]]*36+[frames[round(57*(1-i/40))] for i in range(1,41)]+[frames[0]]*13
clip=seq.new_image('Broadway',str(order[0]),1,1)
for f in order[1:]:clip.elements.append(f.name)
scene.frame_start=1;scene.frame_end=len(order)
print('LENGTH',clip.frame_duration,scene.frame_end)
if hasattr(scene.render.image_settings,'media_type'):scene.render.image_settings.media_type='VIDEO'
else:scene.render.image_settings.file_format='FFMPEG'
ff=scene.render.ffmpeg
ff.format='MPEG4';ff.codec='H264';ff.constant_rate_factor='HIGH';ff.audio_codec='NONE'
scene.render.filepath=str(base/'Broadway.mp4')
b.ops.render.render(animation=True)
