import * as T from 'three'
import nightlife from './nightlife.json'
import {loadData,inflate} from './load.js'
import {createPeople,Track} from './people.js'
import {mix,silence,footstep,soundButton} from './sound.js'

// Unreal lamps are set in candelas. These match its exposure.
const GAIN={shop:1.15,broadway:.62}
async function unpack(name){
  if(window.ART.walk[name]===true)await loadData(name)
  const data=await inflate(window.ART.walk[name])
  const [nv,nf]=new Uint32Array(data,0,2)
  const vertices=new Int16Array(data,8,nv*3)
  const faces=new DataView(data,8+nv*6,nf*12)
  const rgb=new Uint8Array(data,8+nv*6+nf*12,nf*4)
  let grid=new Uint8Array(data,8+nv*6+nf*16),hall=null,plan=null
  if(grid.length!==141*141){
    const length=new DataView(data,grid.byteOffset).getUint32(0,true)
    const meta=JSON.parse(new TextDecoder().decode(grid.subarray(4,4+length)))
    grid=grid.subarray(4+length)
    plan=meta.plan
    if(meta.w)hall=meta
    if(plan){
      // The map of the added rooms and doorways follows the main floor.
      const main=grid.length-plan.grid[2]*plan.grid[3]
      plan.cells=grid.subarray(main);grid=grid.subarray(0,main)
    }
    if(hall&&!hall.broadway&&grid.length!==(20*hall.w+1)*(20*hall.d+1))throw Error('Invalid venue floor')
  }
  const pos=new Float32Array(nf*9),colors=new Float32Array(nf*9),finish=new Uint8Array(nf*3),color=new T.Color()
  for(let f=0;f<nf;f++){
    color.setRGB(rgb[4*f]/255,rgb[4*f+1]/255,rgb[4*f+2]/255,T.SRGBColorSpace)
    finish.fill(rgb[4*f+3],f*3,f*3+3)
    for(let k=0;k<3;k++){
      const idx=faces.getUint32(f*12+k*4,true)*3
      for(let d=0;d<3;d++)pos[9*f+3*k+d]=vertices[idx+d]/1000
      color.toArray(colors,9*f+3*k)
    }
  }
  // Faces are stored room by room.
  let start=0
  const shells=(plan?.faces||[nf]).map(count=>{
    const geometry=new T.BufferGeometry(),end=start+count
    geometry.setAttribute('position',new T.BufferAttribute(pos.subarray(9*start,9*end),3))
    geometry.setAttribute('color',new T.BufferAttribute(colors.subarray(9*start,9*end),3))
    geometry.setAttribute('finish',new T.BufferAttribute(finish.subarray(3*start,3*end),1))
    geometry.computeVertexNormals()
    start=end
    return geometry
  })
  return {shells,grid,hall,plan}
}

// Finish 0 is matt paint, 1 glows, 2 is metal and 3 is polished.
function surfaces(){
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish;varying float vFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;')
    shader.fragmentShader='varying float vFinish;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vFinish>2.5)roughnessFactor=.27;else if(vFinish>1.5)roughnessFactor=.34;')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(vFinish>1.5&&vFinish<2.5)metalnessFactor=.42;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vFinish>.5&&vFinish<1.5)totalEmissiveRadiance+=vColor*1.35;')
  }
  return material
}
// Six pictures of the city around a rooftop, drawn behind the room.
function hangSkyline(scene,faces,turn){
  const sky=new T.Group(),geometry=new T.PlaneGeometry(2,2)
  for(const {canvas,direction,quaternion} of faces){
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
    const face=new T.Mesh(geometry,new T.MeshBasicMaterial({map,toneMapped:false,depthWrite:false,depthTest:false,fog:false}))
    face.position.set(...direction);face.quaternion.copy(quaternion)
    face.renderOrder=-10;face.frustumCulled=false
    sky.add(face)
  }
  sky.rotation.z=turn
  scene.add(sky)
  return {sky,dispose(){for(const {material} of sky.children){material.map.dispose();material.dispose()}geometry.dispose()}}
}
// Who is on a Broadway floor right now. Same casting as gig.py.
function roster(show,level,types,t){
  const cast=[]
  const add=k=>show.cast[k].forEach((p,i)=>cast.push([2000+k*40+i,...p]))
  add(level)
  if(types[level]==='gallery')add(0)
  if(level===0&&types[1]==='gallery')add(1)
  const {inside,outside}=show,period=inside.duration+outside.duration,n=Math.max(2,Math.round(period/10.5))
  for(let j=0;j<n;j++){
    const time=(t+period*j/n)%period
    if(time>=outside.duration)cast.push([j,'walk',...inside.sample(time-outside.duration)])
  }
  return cast
}
export async function visitRoom(place,{skyline}={}){
  const {shells,grid,hall,plan}=await unpack(place.room)
  const design=nightlife.rooms[place.room]||{},address=hall?.broadway&&place.room.slice(4)
  const show=address&&{...nightlife.broadway[address]}
  if(show){show.inside=new Track(show.trail);show.outside=new Track(show.street,2.7)}
  const dialog=document.createElement('dialog')
  dialog.id='walkthrough'
  dialog.setAttribute('aria-label',place.name+' walkthrough')
  dialog.innerHTML='<header><button>← Exit room</button><strong></strong></header><div class="walk-help">WASD to walk · Drag or use arrows to look · E to exit</div><div class="walk-pad"></div>'
  dialog.querySelector('strong').textContent=place.name
  dialog.querySelector('header').append(soundButton())
  const renderer=new T.WebGLRenderer({antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.autoClear=false
  renderer.toneMapping=T.ACESFilmicToneMapping
  const scene=new T.Scene()
  const material=surfaces()
  // Each room is a scene of its own, so its lamps stop at the walls.
  const rooms=shells.map((geometry,i)=>{
    const place=i?new T.Scene():scene,mesh=new T.Mesh(geometry,material)
    mesh.castShadow=mesh.receiveShadow=true
    place.add(mesh)
    return {scene:place,mesh,shaded:false}
  })
  const ambient=new T.HemisphereLight(0xffedda,0xe9bfa3,1.18)
  ambient.position.set(0,0,1)
  // Seated guests stay in their room. Bands and crowds use the first one.
  const roomAt=(x,y)=>{
    const near=plan?plan.rooms.map(([,x0,y0,x1,y1])=>Math.hypot(Math.max(x0-x,x-x1,0),Math.max(y0-y,y-y1,0))):[0]
    return near.indexOf(Math.min(...near))
  }
  const seated=rooms.map(()=>[])
  for(const [i,[role,x,y,z,yaw,seat]] of (design.cast||[]).entries())
    seated[roomAt(x,y)].push([3000+place.room.length*131+place.room.charCodeAt(0)*17+i,role,x,y,z,yaw,0,0,0,seat])
  const people=rooms.map((r,i)=>i===0||seated[i].length?createPeople(r.scene,.01):null)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let sky=null,clock=0
  const lamp=new T.PointLight(0xffdfae,26,8)
  lamp.position.set(-.87,-.76,2.88)
  lamp.castShadow=true
  lamp.shadow.mapSize.set(512,512)
  lamp.shadow.normalBias=.015
  const fill=new T.PointLight(({blue:0x4b99ff,rose:0xff547d,stag:0xff934a})[place.room]||0xa6d5ff,15,7)
  fill.position.set(1.69,1.05,2.42)
  const entry=new T.PointLight(0xffce91,12,6)
  entry.position.set(.96,-3.01,2.63)
  const camera=new T.PerspectiveCamera(65,1,.035,hall||plan?75:25)
  scene.add(ambient)
  // Broadway floors share one set of lights that moves to the floor you are on.
  const pool=show?Array.from({length:Math.min(10,Math.max(...show.lights.map(l=>l.length))+1)},()=>{
    const light=new T.PointLight(0xffffff,0,8.6);scene.add(light);return light
  }):[]
  function relight(level){
    if(!show)return
    const lamps=[...show.lights[level],...(show.lights[level+1]||[]).slice(-2,-1)]
    if(hall.types[level]==='gallery')lamps.push(...show.lights[0].slice(0,pool.length-lamps.length))
    pool.forEach((light,i)=>{
      const lamp=lamps[i]
      light.intensity=lamp?lamp[4]*GAIN.broadway:0
      if(lamp){light.position.set(lamp[0],lamp[1],lamp[2]);light.color.set('#'+lamp[3])}
    })
  }
  if(hall){
    ambient.intensity=hall.broadway?.62:.83
    if(hall.broadway){
      scene.background=new T.Color(0x242047)
      renderer.shadowMap.enabled=false
    }
    for(const [x,y,z,color,power,radius] of hall.lights){
      const light=new T.PointLight('#'+color,power*1.55,radius)
      light.position.set(x,y,z)
      scene.add(light)
    }
  }else if(plan||design.lights){
    ambient.intensity=.8
    ;(plan?plan.lights.filter(l=>l[0]===0).map(l=>l.slice(1)):design.lights).forEach(([x,y,z,color,power,reach],i)=>{
      const light=i?new T.PointLight():lamp
      light.color.set('#'+color);light.intensity=power*GAIN.shop;light.distance=reach
      light.position.set(x,y,z);scene.add(light)
    })
  }else scene.add(lamp,fill,entry)
  rooms.slice(1).forEach(({scene},i)=>{
    const sky=ambient.clone()
    sky.intensity=.8
    scene.add(sky)
    plan.lights.filter(l=>l[0]===i+1).forEach(([,x,y,z,color,power,reach],j)=>{
      const light=new T.PointLight('#'+color,power*GAIN.shop,reach)
      light.position.set(x,y,z)
      if(!j&&!hall?.broadway){light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.normalBias=.015}
      scene.add(light)
    })
  })

  camera.up.set(0,0,1)
  camera.position.set(0,-3.58,1.57)
  const canvas=renderer.domElement
  canvas.tabIndex=0
  canvas.setAttribute('aria-label','Drag to look around')
  dialog.prepend(canvas)
  document.body.append(dialog)
  const keys=new Set()
  let yaw=0,pitch=-.12,drag=null,last=performance.now(),frame,dirty=true
  let area=0,room=0,floor=0,travelled=0,steps=0
  // Everywhere the buttons and V go: the floors or areas of the first room, then the rooms beyond it.
  const stops=(hall?hall.views.map((view,index)=>({view,index,room:0})):[])
    .concat((plan?.views||[]).map((view,room)=>({view,index:0,room})).slice(hall?1:0))
  function here(){return stops.findIndex(s=>s.room===room&&(room>0||s.index===area))}
  function mark(){
    const now=here()
    dialog.querySelectorAll('.venue-areas button').forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===now)
      if(i===now&&dialog.open)b.scrollIntoView({block:'nearest',inline:'center'})
    })
  }
  function enter(next){
    room=next
    mark()
    // The band is muffled from the rooms behind it.
    if(hall&&room)mix({Broadway:.14,Traffic:.016})
    else if(hall)arrive(area)
  }
  function arrive(index){
    area=index
    mark()
    relight(area)
    // Look at the city from the top floors only. The pictures take a moment to draw.
    if(!sky&&skyline&&[area,area+1].some(k=>hall.types?.[k]==='roof')){
      const top=hall.views[hall.types.indexOf('roof')][4],view=skyline(place.id,top)
      if(view)sky=hangSkyline(scene,view.faces,view.turn)
    }
    // A band is louder than a jukebox. The street stays a murmur behind the door.
    const roof=hall.types?.[area]==='roof'
    const band=show?show.cast[area].some(p=>p[0]==='lead'||p[0]==='mix')?.62:hall.types[area]==='gallery'?.5:.2:area===3?.08:.55
    mix({Broadway:band,Traffic:roof?.12:.016,Water:place.room==='queen'?.14:0})
  }
  function visit(stop){
    const {view:[x,y,a,t,z],index,room:next}=stops[stop]
    camera.position.set(x,y,z+1.57)
    yaw=a*Math.PI/180
    pitch=t*Math.PI/180
    floor=z
    room=next
    if(hall)arrive(index)
    if(!hall||room)enter(room)
    dirty=true
    keys.clear()
    canvas.focus()
  }
  if(stops.length>1){
    const places=document.createElement('nav')
    places.className=stops.length>5?'venue-areas many':'venue-areas'
    places.setAttribute('aria-label',hall?'Jump to venue area':'Jump to room')
    for(const [stop,{view,index,room}] of stops.entries()){
      const button=document.createElement('button')
      button.textContent=hall?.broadway&&!room?(index===0?'Main':hall.types[index]==='roof'?'Rooftop':'Floor '+(index+1)):view[5]
      button.title=view[5]
      button.onclick=()=>visit(stop)
      places.append(button)
    }
    dialog.append(places)
    dialog.querySelector('.walk-help').textContent='WASD to walk · Drag or use arrows to look · V for the next room · E to exit'
    visit(0)
  }
  if(!hall)mix({Broadway:['cafe','radio','smoke','ridge25'].includes(place.room)?.2:.03,Traffic:.02,Birds:.004})
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?85:hall?57:65
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight)
    dirty=true
  }
  function beyond(x,y){
    if(!plan||Math.abs(floor)>.17)return false
    const [x0,y0,nx,ny,step]=plan.grid,i=Math.round((x-x0)/step),j=Math.round((y-y0)/step)
    return i>=0&&j>=0&&i<nx&&j<ny&&plan.cells[j*nx+i]===0
  }
  function free(x,y){
    if(plan&&beyond(x,y)&&!(hall&&area===3&&hall.views[3]?.[5]==='Balcony'&&!room)){
      const next=roomAt(x,y)
      floor=0
      if(next!==room)enter(next)
      return true
    }
    if(plan&&!hall)return false
    if(hall){
      if(room&&roomAt(x,y))return false
      if(!inHall(x,y))return false
      if(room)enter(0)
      return true
    }
    const i=Math.round((x+3.5)*20),j=Math.round((y+4.25)*20)
    return i>0&&i<140&&j>0&&j<140&&grid[j*141+i]===0
  }
  function inHall(x,y){
    if(hall.broadway){
      const {w,d,views,types}=hall
      const v=-y-d
      // Same switchback stair dimensions and floor heights as strip_plan.py.
      if(v>0){
        if(views.length===1||x<-.72||x>2.84||v>9.09)return false
        if(v<=2.15)return views.some(a=>Math.abs(a[4]-floor)<.17)
        if(v>2.15&&v<7.4&&x>.68&&x<1.44)return false
        const t=T.MathUtils.clamp((v-2.15)/5.25,0,1)
        let best=Infinity
        for(let j=1;j<views.length;j++){
          const z=views[j-1][4],top=views[j][4]
          const next=z+(top-z)*.5*(x<1.06?t:2-t)
          if(Math.abs(next-floor)<Math.abs(best-floor))best=next
        }
        if(Math.abs(best-floor)>.17)return false
        floor=best;return true
      }
      const j=views.findIndex(a=>Math.abs(a[4]-floor)<.17)
      if(j<0||Math.abs(x)>w-.24||y>d-.24||(types[j]==='gallery'&&y>-d+3.09))return false
      const nx=Math.round(20*w)+1,ny=Math.round(20*d)+1
      if(grid[(j*ny+Math.round((y+d)*10))*nx+Math.round((x+w)*10)])return false
      if(area!==j)arrive(j)
      floor=views[j][4];return true
    }
    if(hall.views[area][5]==='Balcony')return Math.abs(x)<12.6&&y>-12.26&&y<-10.56
    const {w,d}=hall
    if(Math.abs(x)>w-.3||Math.abs(y)>d-.3)return false
    const z=grid[Math.round((y+d)*10)*(20*w+1)+Math.round((x+w)*10)]/100
    if(!Number.isFinite(z)||z>2||Math.abs(z-floor)>.17)return false
    floor=z
    return true
  }
  function draw(now){
    frame=requestAnimationFrame(draw)
    // Thirty frames a second is plenty for the band. Moving around uses the full rate.
    if(now-last<30&&!keys.size&&!drag&&!dirty)return
    const dt=Math.min((now-last)/1000,.04)
    last=now
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const turn=axis('ArrowRight','ArrowLeft'),tilt=axis('ArrowUp','ArrowDown')
    const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA')
    const crowd=show?roster(show,area,hall.types,clock):seated[0]
    const lively=!reduced&&(crowd.length>0||seated.some(a=>a.length))
    if(lively)clock+=dt
    if(lively||turn||tilt||f||r||dirty||Math.abs(camera.position.z-floor-1.57)>.001){
      yaw+=turn*dt*1.85
      pitch=T.MathUtils.clamp(pitch+tilt*dt*1.2,-1.34,1.34)
      const delta=(hall?2.4:1.65)*dt/Math.max(1,Math.hypot(f,r)),p=camera.position
      const from=[p.x,p.y]
      const x=p.x+delta*(f*Math.sin(yaw)+r*Math.cos(yaw))
      const y=p.y+delta*(f*Math.cos(yaw)-r*Math.sin(yaw))
      if(free(x,p.y))p.x=x
      if(free(p.x,y))p.y=y
      p.z+=(1.57+floor-p.z)*(1-Math.exp(-18*dt))
      travelled+=Math.hypot(p.x-from[0],p.y-from[1])
      if(travelled>.72){travelled=0;footstep(steps++,.16)}
      camera.lookAt(p.x+Math.sin(yaw),p.y+Math.cos(yaw),p.z+Math.tan(pitch))
      sky?.sky.position.copy(p)
      people.forEach((group,i)=>group?.update(i?seated[i]:crowd,clock,camera,dirty?40:3))
      renderer.clear()
      rooms.forEach((r,i)=>{
        if(i&&area)return
        // Furniture never moves, so each room's shadows are drawn once.
        renderer.shadowMap.needsUpdate=!r.shaded&&!hall?.broadway
        r.shaded=true
        renderer.render(r.scene,camera)
      })
      dirty=false
    }
  }
  dialog.onkeydown=e=>{
    if(stops.length>1&&e.code==='KeyV'&&!e.repeat)visit((here()+1)%stops.length)
    if(e.code==='KeyE'&&!e.repeat){e.stopPropagation();dialog.close();return}
    if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();keys.add(e.code)}
  }
  dialog.onkeyup=e=>keys.delete(e.code)
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw-=(e.clientX-drag[0])*.006
    pitch+=(e.clientY-drag[1])*.006
    drag=[e.clientX,e.clientY]
    dirty=true
  }
  mountPad(dialog.querySelector('.walk-pad'),keys)
  const clear=()=>keys.clear()
  window.addEventListener('blur',clear)
  window.addEventListener('resize',resize)
  dialog.querySelector('header button').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    window.removeEventListener('resize',resize)
    window.removeEventListener('blur',clear)
    cancelAnimationFrame(frame)
    shells.forEach(geometry=>geometry.dispose())
    material.dispose()
    rooms.forEach(r=>r.scene.traverse(o=>o.isPointLight&&o.shadow.dispose()))
    lamp.shadow.dispose()
    people.forEach(group=>group?.dispose());sky?.dispose();silence()
    renderer.dispose()
    renderer.forceContextLoss()
    dialog.remove()
  }
  dialog.showModal()
  canvas.focus()
  resize()
  draw(performance.now())
}

export function mountPad(pad,keys){
  // Pointer capture drives movement. Keep native long-press actions off this pad only.
  const suppress=e=>e.preventDefault()
  pad.addEventListener('touchstart',suppress,{passive:false})
  pad.addEventListener('contextmenu',suppress)
  pad.addEventListener('selectstart',suppress)
  for(const [key,label,angle] of [['W','Forward',0],['A','Left',-90],['S','Backward',180],['D','Right',90]]){
    const b=document.createElement('button')
    b.type='button'
    b.draggable=false
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20V4M5 11l7-7 7 7"/></svg>'
    b.firstElementChild.style.transform='rotate('+angle+'deg)'
    b.setAttribute('aria-label','Walk '+label.toLowerCase())
    b.onpointerdown=e=>{
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      keys.add('Key'+key)
    }
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete('Key'+key)
    pad.append(b)
  }
}
