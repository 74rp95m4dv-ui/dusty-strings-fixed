import * as T from 'three'
import {loadData,inflate} from './load.js'
import {mountPad} from './walk.js'
import {createPeople,Track} from './people.js'
import {createSky} from './sky.js'
import {mix,silence,footstep,soundButton} from './sound.js'
// Crescent Bend, the New Orleans level from Unreal. Metres, x east and y north.
// Views and walking limits match bend_walk.py.
const stops=[['Gallery Row',-24,-1.6,14,8],['Second Line Social',39,-4,63,6],['River Walk',86,0,0,2]]
const glow={ember:1.05,bulb:2.6,pink:2.2,ice:1.9,wave:.4}
const lamps=[]
for(let i=0,x=-26;x<54;x+=5,i++)for(const y of [-2.69,2.69])lamps.push([x,y,2.95,[[1,.41,.12],[.99,.13,.32],[.27,.54,1]][i%3]])
for(const x of [55,69,83])for(const y of [-8,8])lamps.push([x,y,3.2,[1,.55,.2]])
function open(x,y){
  if(!(x>-28.9&&x<93.5&&Math.abs(y)<(x<30?2.26:7.5)))return false
  return !(x>37.65&&x<48.35&&y>1.78)
}
// A second line parade up the gallery street, dancers by the bandstand and people along the river.
const parade=new Track([[-27,-1.1,.08],[32,-1.1,.08],[36,-3.4,.08],[60,-3.8,.08],[61,-5.1,.08],[33,-5,.08],[29,1.15,.08],[-27,1.15,.08],[-27,-1.1,.08]])
const river=new Track([[52,5.6,.08],[91,5.6,.08],[92,-6.4,.08],[52,-6.4,.08],[52,5.6,.08]])
const still=[['dance',40.4,.35,80],['dance',42.1,-.4,250],['dance',44.3,.4,100],['dance',46,-.3,290],['dance',43.2,-1.6,95],['sip',38.6,-1.2,55],['sip',47.6,-1.5,125],
  ['sip',-19.4,1.8,-80],['sip',-11,-1.85,75],['browse',-3.2,1.75,95],['sip',6.5,-1.8,110],['bass',16.8,1.75,-95],['sip',18.4,.9,160],['sip',88.6,3.1,15],['sip',89.4,-1.8,-20]]
async function town(){
  if(!window.ART.models.bend)await loadData('bend')
  const data=await inflate(window.ART.models.bend),length=new DataView(data).getUint32(0,true)
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,length)))
  const paint=header.palette.map(([key,hex])=>{
    const c=[0,2,4].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2)
    return {c,e:c.map(v=>v*(glow[key]??.05))}
  })
  const group=new T.Group(),material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 aLamp;varying vec3 lampColor;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlampColor=aLamp;')
    shader.fragmentShader='varying vec3 lampColor;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lampColor;')
  }
  let offset=4+length
  for(const [name,n,ni] of header.groups){
    const v=new Int16Array(data,offset,n*4);offset+=n*8
    const index=new Uint32Array(data,offset,ni);offset+=ni*4
    const position=new Float32Array(n*3),color=new Float32Array(n*3),light=new Float32Array(n*3)
    for(let i=0;i<n;i++){
      const {c,e}=paint[v[i*4+3]],p=[0,1,2].map(k=>v[i*4+k]/160)
      const sum=[0,0,0]
      if(!name.startsWith('Ward'))for(const [x,y,z,rgb] of lamps){
        const d=(x-p[0])**2+(y-p[1])**2+(z-p[2])**2
        if(d<110)for(let k=0;k<3;k++)sum[k]+=rgb[k]*(1-d/110)**2*3.1/(d+2.2)
      }
      for(let k=0;k<3;k++){position[i*3+k]=p[k];color[i*3+k]=c[k];light[i*3+k]=e[k]+c[k]*sum[k]}
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(position,3))
    geometry.setAttribute('color',new T.BufferAttribute(color,3))
    geometry.setAttribute('aLamp',new T.BufferAttribute(light,3))
    geometry.setIndex(new T.BufferAttribute(index,1))
    group.add(new T.Mesh(geometry,material))
  }
  return {group,dispose(){for(const m of group.children)m.geometry.dispose();material.dispose()}}
}
export async function visitBend(onClose){
  const city=await town()
  const dialog=document.createElement('dialog')
  dialog.id='walkthrough'
  dialog.setAttribute('aria-label','Crescent Bend, New Orleans')
  dialog.innerHTML='<header><button>← Nashville</button><strong>New Orleans</strong></header><nav class="venue-areas" aria-label="Jump to a place"></nav><div class="walk-help">WASD to walk · Shift to run · Drag to look · E to go back</div><div class="walk-pad"></div>'
  dialog.querySelector('header').append(soundButton())
  let renderer
  try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}
  catch(e){city.dispose();throw e}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  renderer.toneMapping=T.ACESFilmicToneMapping
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.05,400),sky=createSky(380)
  scene.fog=new T.FogExp2(0x4d3a5e,.0075)
  sky.set(1,0,renderer.getPixelRatio())
  scene.add(sky.group,city.group)
  const ambient=new T.HemisphereLight(0xb39ad6,0x8a5a56,1.05);ambient.position.set(0,0,1)
  const sun=new T.DirectionalLight(0xffb26b,1.5);sun.position.set(-21,24,23)
  const cool=new T.DirectionalLight(0x9fbaff,.7);cool.position.set(26,-11,24)
  scene.add(ambient,sun,cool)
  camera.up.set(0,0,1)
  const people=createPeople(scene,.01,innerWidth<701?20:34),canvas=renderer.domElement,keys=new Set()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Drag to look around')
  dialog.prepend(canvas)
  document.body.append(dialog)
  const p=camera.position,areas=dialog.querySelector('.venue-areas')
  let yaw=0,pitch=0,drag=null,frame,last=performance.now(),clock=0,travelled=0,steps=0,ticks=0,here=-1
  function place(i){
    const [,x,y,a,t]=stops[i]
    p.set(x,y,1.72);yaw=Math.PI/2-a*Math.PI/180;pitch=t*Math.PI/180
    keys.clear();canvas.focus()
  }
  stops.forEach(([name],i)=>{
    const b=document.createElement('button')
    b.textContent=name;b.onclick=()=>place(i)
    areas.append(b)
  })
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?88:62
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight)
  }
  function listen(){
    // The band carries down the street, as in the level.
    const band=.055+.77/(1+(Math.hypot(p.x-43,p.y-4)/16)**2)
    mix({SecondLine:band,Water:p.x>55?.05+.3*Math.min(1,(p.x-55)/35):0})
    const now=p.x<30?0:p.x<61?1:2
    if(now!==here){here=now;areas.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===now))}
  }
  function crowd(){
    const cast=still.map(([role,x,y,yaw],i)=>[4000+i,role,x,y,.08,yaw])
    for(let i=0;i<14;i++)cast.push([4100+i,'walk',...parade.sample(clock+parade.duration*i/14)])
    for(let i=0;i<6;i++)cast.push([4200+i,'walk',...river.sample(clock+river.duration*i/6)])
    const far=c=>Math.hypot(c[2]-p.x,c[3]-p.y)
    return cast.filter(c=>far(c)<60).sort((a,b)=>far(a)-far(b))
  }
  function draw(now){
    frame=requestAnimationFrame(draw)
    if(document.hidden||now-last<30&&!keys.size&&!drag)return
    const dt=Math.min((now-last)/1000,.05);last=now
    if(!reduced)clock+=dt
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    yaw+=axis('ArrowRight','ArrowLeft')*dt*1.65
    pitch=T.MathUtils.clamp(pitch+axis('ArrowUp','ArrowDown')*dt*1.2,-1.13,1.22)
    const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA')
    const step=dt*(keys.has('ShiftLeft')?7.2:4.53)/Math.max(1,Math.hypot(f,r)),from=[p.x,p.y]
    const x=p.x+step*(f*Math.sin(yaw)+r*Math.cos(yaw)),y=p.y+step*(f*Math.cos(yaw)-r*Math.sin(yaw))
    if(open(x,p.y))p.x=x
    if(open(p.x,y))p.y=y
    travelled+=Math.hypot(p.x-from[0],p.y-from[1])
    if(travelled>1.1){travelled=0;footstep(steps++,.18)}
    camera.lookAt(p.x+Math.sin(yaw),p.y+Math.cos(yaw),p.z+Math.tan(pitch))
    sky.follow(camera)
    people.update(crowd(),clock,camera,ticks?2:40)
    if(ticks++%15===0)listen()
    renderer.render(scene,camera)
  }
  dialog.onkeydown=e=>{
    if(e.code==='KeyE'&&!e.repeat){e.stopPropagation();dialog.close();return}
    if(e.code==='KeyV'&&!e.repeat)place((here+1)%stops.length)
    if(/^(Arrow|Key[WASD]|Shift)/.test(e.code)){e.preventDefault();keys.add(e.code)}
  }
  dialog.onkeyup=e=>keys.delete(e.code)
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw-=(e.clientX-drag[0])*.006
    pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.006,-1.13,1.22)
    drag=[e.clientX,e.clientY]
  }
  mountPad(dialog.querySelector('.walk-pad'),keys)
  const clear=()=>keys.clear()
  window.addEventListener('blur',clear);window.addEventListener('resize',resize)
  dialog.querySelector('header button').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    window.removeEventListener('blur',clear);window.removeEventListener('resize',resize)
    cancelAnimationFrame(frame)
    silence();people.dispose();sky.dispose();city.dispose()
    renderer.dispose();renderer.forceContextLoss()
    dialog.remove();onClose?.()
  }
  dialog.showModal()
  resize();place(0);draw(performance.now()+40)
}
