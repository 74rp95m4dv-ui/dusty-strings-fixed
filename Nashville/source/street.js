import * as T from 'three'
import broadway from './broadway.json'
import {mountPad} from './walk.js'

const doors=[
 ['home',-17.5,-16.5],['dottie',-7.19,-17],['guitars',-4.55,-16.8],['cafe',-8.5,-6],
 ['press',-4.46,-6],['radio',-17.06,5.5],['wheel',-6.57,5.4],['hard',3.32,5.5],
 ['agents',7.22,5.5],['smoke',-18.91,-6],['rose',3.14,-6.6],['stag',6.93,-6.36],
 ['blue',9.12,-6],['pawn',14.38,-5.5],['palace',19.82,-6.43],['queen',25.72,-12.26],
 ['depot',16.18,-16.5],['ridge',17.2,5.46],
 ...broadway.map(b=>[b.id,b.x,-5.5+b.side*1.65])
]
export function startStreet(vp,grid,enter,title,done){
  const camera=new T.PerspectiveCamera(72,1,.025,225)
  camera.up.set(0,0,1)
  const p=camera.position,keys=new Set()
  const ui=document.querySelector('#streetUI'),door=ui.querySelector('#streetDoor')
  const abort=new AbortController()
  const listen=(el,key,fn)=>el.addEventListener(key,fn,{capture:true,signal:abort.signal})
  const pad=ui.querySelector('.walk-pad')
  mountPad(pad,keys)
  document.body.classList.add('roaming')
  ui.hidden=false
  let yaw=Math.PI/2,pitch=.1,drag,near,opening=false
  const floor=(x,y)=>grid[Math.round((y+53)*7)*1191+Math.round((x+85)*7)]
  p.set(-42.68,-5.05,.64)
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?91:66
    camera.updateProjectionMatrix()
  }
  function exit(){
    abort.abort();pad.replaceChildren();ui.hidden=true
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
  resize()
  return {camera,tick(dt){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    yaw+=axis('ArrowRight','ArrowLeft')*dt*1.85
    pitch=T.MathUtils.clamp(pitch+axis('ArrowUp','ArrowDown')*dt*1.3,-1.3,1.3)
    const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA')
    const step=dt*(keys.has('ShiftLeft')?3.15:1.8)/Math.max(1,Math.hypot(f,r))/4
    for(let i=0;i<4&&(f||r);i++){
      const x=p.x+step*(f*Math.sin(yaw)+r*Math.cos(yaw))
      const y=p.y+step*(f*Math.cos(yaw)-r*Math.sin(yaw))
      if(floor(x,p.y)<255)p.x=x
      if(floor(p.x,y)<255)p.y=y
    }
    p.z+=((floor(p.x,p.y)+146)/270-p.z)*(1-Math.exp(-18*dt))
    camera.lookAt(p.x+Math.sin(yaw),p.y+Math.cos(yaw),p.z+Math.tan(pitch))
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
