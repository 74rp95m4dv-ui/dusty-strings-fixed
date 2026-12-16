// Render stereo cab ambience and a mono, small-speaker fingerstyle cue.
// node scripts/broadcast.mjs, then encode frames/radio.pcm with FFmpeg.
import {writeFileSync} from "node:fs";
const rate=44100, size=32*rate, music=new Float32Array(size)
let seed=93451
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
function pluck(at,note,level){
 const hz=440*2**((note-69)/12)*(1+.0012*(rnd()-.5))
 const start=Math.round((at+.012*rnd())*rate)
 const angle=2*Math.PI*hz/rate
 const position=.155+.045*rnd()
 for(let h=1;h<=14;h++){
   const amp=level*Math.sin(Math.PI*position*h)/h**1.34
   const drag=Math.exp(-(.93+.21*h+.001*hz)/rate)
   const delta=angle*h*(1+.00004*h*h)
   let env=amp
   for(let i=0;i<rate*3;i++,env*=drag)
     music[(start+i)%size]+=env*Math.sin(delta*i)*Math.min(1,i/160)
 }
 for(let i=0;i<900;i++)music[(start+i)%size]+=(rnd()-.5)*.1*level*(1-i/900)**5
}
const chords=[
 [43,50,55,59,62,67],[38,45,54,57,62,66],[40,47,52,55,59,64],[36,43,52,55,60,64],
 [43,50,55,59,62,67],[36,43,52,55,60,64],[38,45,54,57,62,66],[43,50,55,59,62,67]
]
chords.forEach((notes,i)=>{
 const t=i*4
 const sequence=i%2?[0,3,4,3,1,2,4,3,0,2,3,4]:[0,2,3,5,1,3,4,2,0,2,4,3]
 sequence.forEach((n,j)=>pluck(t+j/3,notes[n],j%4===0?.26:.134))
 if(i!==7){
 pluck(t,notes[5],.185);pluck(t+1.5,notes[4],.146)
 pluck(t+2.67,notes[5],.159)
 }
})
const intro=rate*11
// Taps of the player's knuckles on the body, with two short resonances.
function tap(t){
 return t<0||t>.32?0:Math.exp(-t*30)*(.21*Math.sin(2*Math.PI*186*t)+.11*Math.sin(2*Math.PI*310*t)+.091*(rnd()-.5))
}
const pcm=Buffer.alloc((size+intro)*4)
for(let channel=0;channel<2;channel++){
 let low=0,mid=0,roof=0,traffic=0
 const rain=new Float32Array(size)
 for(let j=0;j<1850;j++){
  const k=Math.floor(rnd()*size),w=.02+.27*rnd(),a=.005+.053*rnd()**4
  for(let i=0;i<2100;i++)rain[(k+i)%size]+=a*Math.exp(-i/360)*(.68*Math.sin(i*w)+rnd()-.5)
 }
 for(let i=0;i<size+intro;i++){
   const t=i/rate
   low+=.32*((music[i-intro]||0)-low); mid+=.019*(low-mid)
   roof+=.105*(rnd()-.5-roof)
   const wash=Math.exp(-(((t-2.72-channel*.35)/1.17)**2))
   traffic+=.045*(roof-traffic)
   const street=rain[i%size]+roof*(.24+wash*.16)+traffic*wash*.62
   const tuning=(rnd()-.5)*.079*Math.exp(-(((t-6.69)/.21)**2))
   const guitar=(low-mid+.17*(music[i-intro-1643-channel*107]||0))
   const mix=street+tuning+tap(t-10.32)+tap(t-10.655)+guitar*(t>15.2 && t<19?.51:.93)
   pcm.writeInt16LE(Math.round(32767*Math.tanh(mix)),4*i+channel*2)
 }
}
writeFileSync("frames/radio.pcm",pcm)
