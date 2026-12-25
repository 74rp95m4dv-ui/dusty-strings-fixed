"""Run in Blender 5.3 from the repository root. Compress the Unreal ambience to MP3 for the browser.
Each loop repeats its first half second at the end so sound.js can loop inside the padding."""
import aud,json,wave
from pathlib import Path
out=Path('Nashville/art/sound');out.mkdir(exist_ok=True)
lengths={}
def convert(path,name,loop=True,rate=64000):
    with wave.open(str(path)) as w:lengths[name]=w.getnframes()/w.getframerate()
    sound=aud.Sound(str(path.resolve()))
    if loop:sound=sound.join(aud.Sound(str(path.resolve())).limit(0,.5))
    sound.write(str((out/(name+'.mp3')).resolve()),aud.RATE_44100,aud.CHANNELS_STEREO if loop else aud.CHANNELS_MONO,aud.FORMAT_S16,aud.CONTAINER_MP3,aud.CODEC_MP3,rate,1024)
for name in ('Traffic','Broadway','Water','Birds'):convert(Path('MusicCity/SourceArt/Ambience')/(name+'.wav'),name,rate=80000 if name=='Broadway' else 56000)
for i in range(3):convert(Path('MusicCity/SourceArt/Ambience/Boot%d.wav'%i),'Boot%d'%i,False)
convert(Path('MusicCity/Tools/NewOrleans/SecondLine.wav'),'SecondLine',rate=96000)
(out/'seconds.json').write_text(json.dumps(lengths,indent=1)+'\n',newline='\n')
