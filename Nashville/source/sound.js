import {loadData} from './load.js'
// Street ambience from the Unreal project. Loops load the first time they are heard.
// Each file repeats its opening half second, so the loop points skip the padding that MP3 adds.
const key='nashville-city-sound'
let context,master,muted=false,level={}
const layers={},buffers={},buttons=new Set()
try{muted=localStorage.getItem(key)==='off'}catch{}
async function buffer(name){
  buffers[name]??=(async()=>{
    if(!window.ART.sound[name])await loadData('sound-'+name)
    const {data,seconds}=window.ART.sound[name]
    const audio=await context.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
    delete window.ART.sound[name]
    return {audio,seconds}
  })()
  return buffers[name]
}
async function layer(name){
  if(layers[name])return
  const gain=context.createGain()
  gain.gain.value=0;gain.connect(master)
  layers[name]=gain
  try{
    const {audio,seconds}=await buffer(name),source=context.createBufferSource()
    source.buffer=audio;source.loop=true;source.loopStart=.2;source.loopEnd=.2+seconds
    source.connect(gain);source.start(0,.2)
    apply()
  }catch(e){delete buffers[name];console.warn('Sound unavailable',e)}
}
function apply(){
  if(!context)return
  for(const [name,gain] of Object.entries(layers))gain.gain.setTargetAtTime(level[name]||0,context.currentTime,.35)
}
// Levels by loop name. Call from a click the first time so the browser allows sound.
export function mix(next){
  level=next
  if(!Object.keys(next).length){apply();return}
  if(muted)return
  try{
    if(!context){
      context=new (window.AudioContext||window.webkitAudioContext)()
      master=context.createGain();master.gain.value=.8;master.connect(context.destination)
    }
    if(context.state==='suspended')context.resume()
    for(const name in next)if(next[name]>.004)layer(name)
    apply()
  }catch(e){console.warn('Sound unavailable',e)}
}
export function silence(){mix({})}
let lastStep=0
export async function footstep(i,volume){
  if(muted||!context||context.currentTime-lastStep<.05)return
  lastStep=context.currentTime
  try{
    const {audio}=await buffer('Boot'+i%3),source=context.createBufferSource(),gain=context.createGain()
    source.buffer=audio;source.playbackRate.value=.94+.038*(i%4)
    gain.gain.value=volume
    source.connect(gain).connect(master);source.start()
  }catch{}
}
const icon=on=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9ZM'+(on?'16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11':'16.500 9.500l5 5m0-5-5 5')+'"/></svg>'
function show(b){
  b.innerHTML=icon(!muted)
  b.title=muted?'Turn sound on':'Turn sound off'
  b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',!muted)
}
export function soundButton(){
  for(const b of buttons)if(!b.isConnected&&b.used)buttons.delete(b)
  const b=document.createElement('button')
  b.type='button';b.className='icon sound'
  b.onclick=()=>{
    muted=!muted;b.used=true
    try{localStorage.setItem(key,muted?'off':'on')}catch{}
    if(context)muted?context.suspend():context.resume()
    if(!muted)mix(level)
    buttons.forEach(show)
  }
  buttons.add(b);show(b)
  return b
}
document.addEventListener('visibilitychange',()=>{
  if(!context||muted)return
  document.hidden?context.suspend():context.resume()
})
