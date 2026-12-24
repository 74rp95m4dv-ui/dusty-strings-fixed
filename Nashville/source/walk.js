import * as T from 'three'

export function loadData(file){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src=file+'.js'
    script.onload=()=>{script.remove();resolve()}
    script.onerror=()=>{script.remove();reject(new Error('Missing city data '+file))}
    document.head.append(script)
  })
}

async function unpack(name){
  if(window.ART.walk[name]===true)await loadData(name)
  const bytes=Uint8Array.from(atob(window.ART.walk[name]),c=>c.charCodeAt(0))
  const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [nv,nf]=new Uint32Array(data,0,2)
  const vertices=new Int16Array(data,8,nv*3)
  const faces=new DataView(data,8+nv*6,nf*12)
  const rgb=new Uint8Array(data,8+nv*6+nf*12,nf*4)
  const grid=new Uint8Array(data,8+nv*6+nf*16)
  const pos=new Float32Array(nf*9),colors=new Float32Array(nf*9),color=new T.Color()
  for(let f=0;f<nf;f++){
    color.setRGB(rgb[4*f]/255,rgb[4*f+1]/255,rgb[4*f+2]/255,T.SRGBColorSpace)
    if(rgb[4*f+3])color.multiplyScalar(4)
    for(let k=0;k<3;k++){
      const idx=faces.getUint32(f*12+k*4,true)*3
      for(let d=0;d<3;d++)pos[9*f+3*k+d]=vertices[idx+d]/1000
      color.toArray(colors,9*f+3*k)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  return {geometry,grid}
}

export async function visitRoom(place){
  const {geometry,grid}=await unpack(place.room)
  const dialog=document.createElement('dialog')
  dialog.id='walkthrough'
  dialog.setAttribute('aria-label',place.name+' walkthrough')
  dialog.innerHTML='<header><button>← Exit room</button><strong></strong></header><div class="walk-help">WASD to walk · Drag or use arrows to look · E to exit</div><div class="walk-pad"></div>'
  dialog.querySelector('strong').textContent=place.name
  const renderer=new T.WebGLRenderer({antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  renderer.toneMapping=T.ACESFilmicToneMapping
  const scene=new T.Scene()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide})
  const mesh=new T.Mesh(geometry,material)
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  const ambient=new T.HemisphereLight(0xffedda,0xe9bfa3,1.18)
  ambient.position.set(0,0,1)
  const lamp=new T.PointLight(0xffdfae,26,8)
  lamp.position.set(-.87,-.76,2.88)
  lamp.castShadow=true
  lamp.shadow.mapSize.set(512,512)
  lamp.shadow.normalBias=.015
  const fill=new T.PointLight(({blue:0x4b99ff,rose:0xff547d,stag:0xff934a})[place.room]||0xa6d5ff,15,7)
  fill.position.set(1.69,1.05,2.42)
  const entry=new T.PointLight(0xffce91,12,6)
  entry.position.set(.96,-3.01,2.63)
  scene.add(ambient,lamp,fill,entry)
  const camera=new T.PerspectiveCamera(65,1,.035,25)
  camera.up.set(0,0,1)
  camera.position.set(0,-3.58,1.57)
  const canvas=renderer.domElement
  canvas.tabIndex=0
  canvas.setAttribute('aria-label','Drag to look around')
  dialog.prepend(canvas)
  document.body.append(dialog)
  const keys=new Set()
  let yaw=0,pitch=-.12,drag=null,last=performance.now(),frame,dirty=true
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?85:65
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight)
    dirty=true
  }
  function free(x,y){
    const i=Math.round((x+3.5)*20),j=Math.round((y+4.25)*20)
    return i>0&&i<140&&j>0&&j<140&&grid[j*141+i]===0
  }
  function draw(now){
    const dt=Math.min((now-last)/1000,.04)
    last=now
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const turn=axis('ArrowRight','ArrowLeft'),tilt=axis('ArrowUp','ArrowDown')
    const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA')
    if(turn||tilt||f||r||dirty){
      yaw+=turn*dt*1.85
      pitch=T.MathUtils.clamp(pitch+tilt*dt*1.2,-1.34,1.34)
      const delta=1.65*dt/Math.max(1,Math.hypot(f,r)),p=camera.position
      const x=p.x+delta*(f*Math.sin(yaw)+r*Math.cos(yaw))
      const y=p.y+delta*(f*Math.cos(yaw)-r*Math.sin(yaw))
      if(free(x,p.y))p.x=x
      if(free(p.x,y))p.y=y
      camera.lookAt(p.x+Math.sin(yaw),p.y+Math.cos(yaw),p.z+Math.tan(pitch))
      renderer.render(scene,camera)
      dirty=false
    }
    frame=requestAnimationFrame(draw)
  }
  dialog.onkeydown=e=>{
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
  for(const [key,label,arrow] of [['W','Forward','↑'],['A','Left','←'],['S','Backward','↓'],['D','Right','→']]){
    const b=document.createElement('button')
    b.textContent=arrow
    b.setAttribute('aria-label','Walk '+label.toLowerCase())
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add('Key'+key)}
    b.onlostpointercapture=()=>keys.delete('Key'+key)
    dialog.querySelector('.walk-pad').append(b)
  }
  const clear=()=>keys.clear()
  window.addEventListener('blur',clear)
  window.addEventListener('resize',resize)
  dialog.querySelector('header button').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    window.removeEventListener('resize',resize)
    window.removeEventListener('blur',clear)
    cancelAnimationFrame(frame)
    geometry.dispose()
    material.dispose()
    lamp.shadow.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    dialog.remove()
  }
  dialog.showModal()
  canvas.focus()
  resize()
  draw(performance.now())
}
