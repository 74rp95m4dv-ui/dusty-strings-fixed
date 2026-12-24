import wave,numpy as np
from pathlib import Path
base=Path(__file__).resolve().parents[1]/'SourceArt'
out=base/'Ambience';out.mkdir(exist_ok=True)
for sec,name in [(34,'Traffic'),(27,'Broadway'),(24,'Water'),(26,'Birds'),(7,'Boot')]:
 with wave.open(str(next((base/'Sound').glob('music-%ds-*.wav'%sec)))) as f:
  x=np.frombuffer(f.readframes(f.getnframes()),'<i2').astype(float).reshape(-1,2)/32768
 def write(n,v):
  with wave.open(str(out/(n+'.wav')),'wb') as o:
   o.setparams((2,2,48000,0,'NONE',''));o.writeframes((v*32767).astype('<i2').tobytes())
 if sec==7:
  a=np.max(abs(x.reshape(-1,480,2)),axis=(1,2))
  for i in range(3):
   j=a.argmax();a[max(0,j-49):j+50]=0
   v=x[(j-4)*480:(j+30)*480].copy()
   v[:500]*=np.linspace(0,1,500)[:,None];v[-2000:]*=np.linspace(1,0,2000)[:,None]
   write(name+str(i),.65*v/abs(v).max())
 else:
  k=48000
  ramp=np.linspace(0,np.pi/2,k)[:,None]
  x=np.concatenate((x[k:-k],x[-k:]*np.cos(ramp)+x[:k]*np.sin(ramp)))
  write(name,x*min(.09/np.std(x),.92/abs(x).max()))

