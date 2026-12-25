import * as T from 'three'
import broadway from './broadway.json'
import nightlife from './nightlife.json'
import {mountPad} from './walk.js'
import {createPeople,Track} from './people.js'
import {mix,silence,footstep,soundButton} from './sound.js'

const doors=[
 ['home',-17.5,-16.5],['dottie',-7.19,-17],['guitars',-4.55,-16.8],['cafe',-8.5,-6],
 ['press',-4.46,-6],['radio',-17.06,5.5],['wheel',-6.57,5.4],['hard',3.32,5.5],
 ['agents',7.22,5.5],['smoke',-18.91,-6],['rose',3.14,-6.6],['stag',6.93,-6.36],
 ['blue',9.12,-6],['pawn',14.38,-5.5],['palace',19.82,-6.43],['queen',25.72,-12.26],
 ['depot',16.18,-16.5],['ridge',17.2,5.46],
 ...broadway.map(b=>[b.id,b.x,-5.5+b.side*1.65])
]
export const hasDoor=id=>doors.some(d=>d[0]===id)
const lines=broadway.map(({address})=>{
  const {street,trail}=nightlife.broadway[address]
  return {outside:new Track(street,2.7),inside:new Track(trail)}
})
// Everyone on foot at a given time, in city units. Same line-up as gig.py.
function passersby(t,strollers,ground){
  const cast=[],wrap=(v,p)=>((v%p)+p)%p
  for(let i=0;i<16;i++){
    const side=i%2?-1:1,lane=Math.floor(i/2)%2?-1:1
    const x=-126+wrap(t*(1.16+i%3*.11)*lane+3.69*i+.5,57.2)
    cast.push([860+i,'walk',x/2.7,-5.5+side*(lane<0?4.49:5.49)/2.7,.174,lane===1?0:180,1,0,t*(5.67+i%3*.5)+i])
  }
  broadway.forEach((b,i)=>{
    if(i%2===0)cast.push([900+i,'sip',b.x+.585,-5.5+b.side*2.3,.174,-91*b.side])
    const {outside,inside}=lines[i],period=outside.duration+inside.duration,n=Math.max(2,Math.round(period/10.5))
    for(let j=0;j<n;j++){
      const time=(t+period*j/n+3.413*i)%period
      if(time<outside.duration)cast.push([i*32+j,'walk',...outside.sample(time)])
    }
  })
  strollers.forEach((path,i)=>{
    const [x,y,yaw]=path(t)
    cast.push([1000+i,'walk',x,y,ground(x,y),yaw,1,0,t*6.96])
  })
  return cast
}
export function startStreet(vp,{grid,scene,strollers,start,hour,still,enter,title,clock,done}){
  const camera=new T.PerspectiveCamera(72,1,.025,225)
  camera.up.set(0,0,1)
  const p=camera.position,keys=new Set()
  const ui=document.querySelector('#streetUI'),door=ui.querySelector('#streetDoor')
  const abort=new AbortController()
  const listen=(el,key,fn)=>el.addEventListener(key,fn,{capture:true,signal:abort.signal})
  const pad=ui.querySelector('.walk-pad'),mute=soundButton()
  ui.querySelector('#leaveStreet').after(mute)
  mountPad(pad,keys)
  document.body.classList.add('roaming')
  ui.hidden=false
  let yaw=Math.PI/2,pitch=.1,drag,near,opening=false
  const floor=(x,y)=>grid[Math.round((y+53)*7)*1191+Math.round((x+85)*7)]
  const height=(x,y)=>(floor(x,y)+146)/270,ground=(x,y)=>Math.max(0,floor(x,y)===255?0:height(x,y)-1.66/2.7)
  const people=createPeople(scene,1/270,innerWidth<701?20:36)
  let reach=0,stride=0
  // Stand on the closest open ground and face the entrance.
  function visit(id,center){
    const spot=doors.find(d=>d[0]===id)
    if(!spot)return false
    let [,x,y]=spot
    const target=center||{x,y}
    if(id.startsWith('bway')){
      const side=broadway.find(b=>b.id===id).side
      y=-5.5+side*.35;target.x=x;target.y=-5.5+side*4
    }
    search:for(let r=0;r<4;r+=.25)for(let a=0;a<16;a++){
      const px=x+r*Math.cos(a*Math.PI/8),py=y+r*Math.sin(a*Math.PI/8)
      if(floor(px,py)<255){p.set(px,py,height(px,py));break search}
    }
    yaw=Math.atan2(target.x-p.x,target.y-p.y);pitch=.1
    return true
  }
  if(!start||!visit(start.id,start.center))p.set(-42.68,-5.05,.64)
  // Traffic, the strip, the river and morning birds, by neighbourhood.
  function ambience(){
    const dark=hour()===2,strip=p.x<-24.9&&p.x>-47.5&&Math.abs(p.y+5.5)<5,river=p.x>23
    const near=Math.max(0,1-Math.max(0,-24.9-p.x,p.x+24.9)/16)
    mix({
      Traffic:strip?.2:river?.12:.21,
      Broadway:(strip?.5:river?.04:.09+.16*near)*(dark?1:.7),
      Water:river?.49:p.x>14?.12:.001,
      Birds:(strip?.03:.14)*(dark?.08:1)
    })
  }
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?91:66
    camera.updateProjectionMatrix()
  }
  function exit(){
    abort.abort();pad.replaceChildren();ui.hidden=true;mute.remove()
    people.dispose();silence()
    document.body.classList.remove('roaming')
    done()
  }
  async function inside(){
    if(opening||!near)return
    keys.clear();opening=true
    try{await enter(near)}
    catch(e){console.error(e);door.textContent='Tap to retry'}
    finally{opening=false}
  }
  listen(window,'resize',resize)
  listen(window,'blur',()=>keys.clear())
  listen(window,'keydown',e=>{
    if(document.querySelector('dialog[open]'))return
    if(e.code==='Escape'||e.code==='KeyM')return exit()
    if(e.code==='KeyE'&&!e.repeat)return inside()
    if((e.code==='KeyN'||e.code==='KeyP')&&!e.repeat){
      reach=(reach+(e.code==='KeyN'?1:-1)+doors.length)%doors.length
      return visit(doors[reach][0])
    }
    if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){e.preventDefault();keys.add(e.code)}
  })
  listen(window,'keyup',e=>keys.delete(e.code))
  listen(vp,'pointerdown',e=>{
    e.stopImmediatePropagation();vp.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
  })
  listen(vp,'pointermove',e=>{
    e.stopImmediatePropagation()
    if(!drag)return
    yaw-=(e.clientX-drag[0])*.006;pitch+=(e.clientY-drag[1])*.006
    drag=[e.clientX,e.clientY]
  })
  listen(vp,'pointerup',e=>{e.stopImmediatePropagation();drag=null})
  listen(vp,'lostpointercapture',()=>drag=null)
  listen(vp,'wheel',e=>e.stopImmediatePropagation())
  ui.querySelector('#leaveStreet').onclick=exit
  door.onclick=inside
  let ticks=0,beat=0
  resize();ambience()
  return {camera,tick(dt){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    yaw+=axis('ArrowRight','ArrowLeft')*dt*1.85
    pitch=T.MathUtils.clamp(pitch+axis('ArrowUp','ArrowDown')*dt*1.3,-1.3,1.3)
    const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA')
    const step=dt*(keys.has('ShiftLeft')?3.15:1.8)/Math.max(1,Math.hypot(f,r))/4
    const from=[p.x,p.y]
    for(let i=0;i<4&&(f||r);i++){
      const x=p.x+step*(f*Math.sin(yaw)+r*Math.cos(yaw))
      const y=p.y+step*(f*Math.cos(yaw)-r*Math.sin(yaw))
      if(floor(x,p.y)<255)p.x=x
      if(floor(p.x,y)<255)p.y=y
    }
    p.z+=(height(p.x,p.y)-p.z)*(1-Math.exp(-18*dt))
    stride+=Math.hypot(p.x-from[0],p.y-from[1])*2.7
    if(stride>.86){stride=0;footstep(beat++,.2)}
    camera.lookAt(p.x+Math.sin(yaw),p.y+Math.cos(yaw),p.z+Math.tan(pitch))
    const away=x=>Math.hypot(x[2]-p.x,x[3]-p.y)
    const cast=passersby(still?0:clock(),strollers,ground).filter(x=>away(x)<27).sort((a,b)=>away(a)-away(b))
    people.update(cast,still?0:clock(),camera,2)
    if(++ticks%20===0)ambience()
    let next=null,best=3.2
    for(const [id,x,y] of doors){
      const d=Math.hypot(x-p.x,y-p.y)-.57*((x-p.x)*Math.sin(yaw)+(y-p.y)*Math.cos(yaw))
      if(d<best&&Math.hypot(x-p.x,y-p.y)<3.8){next=id;best=d}
    }
    if(next!==near){
      near=next;door.hidden=!near
      door.textContent=near?'Enter '+title(near):''
    }
  }}
}
