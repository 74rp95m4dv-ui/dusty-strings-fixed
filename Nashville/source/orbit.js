import * as T from 'three'
import {loadData} from './walk.js'
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const rad=Math.PI/180
export function createOrbit(el,models,mark){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.setClearColor(0,0)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  el.replaceChildren(renderer.domElement)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,30,-30,.05,400)
  cam.up.set(0,0,1)
  const sky=new T.HemisphereLight(0xfff9ee,0xffcc9c,1.69)
  sky.position.set(0,0,10)
  scene.add(sky)
  const sun=new T.DirectionalLight(0xffd9a7,2.63)
  sun.position.set(-24,-35,42)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-40,right:40,bottom:-40,top:40,near:.5,far:124})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00016;sun.shadow.normalBias=.018
  scene.add(sun)
  const rim=new T.DirectionalLight(0x8ecfff,1)
  rim.position.set(15,27,23)
  scene.add(rim)
  const material=new T.MeshStandardMaterial({flatShading:true,roughness:.81,vertexColors:true,side:T.DoubleSide})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 aLamp; varying vec3 lampColor;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlampColor=aLamp;')
    shader.fragmentShader='varying vec3 lampColor;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lampColor;')
  }
  const center=new T.Vector3(3,.4,2.25)
  const initial=()=>({cx:3,cy:.4,cz:2.25,yaw:32.1,elev:35.17,zoom:1,ox:0,oy:0})
  let current=initial(),end=initial(),cameraBefore=null,selected=null,model=null,ticket=0,playing=false,frame=0,last=0,dt=0,span=78
  const objects=new T.Group(),traffic=new T.Group()
  scene.add(objects,traffic)
  const ray=new T.Raycaster()
  let halos,pools,boxes={},geos=[],parts={},motion=[],boat=null,cachedHour=-1,cachedSeason=-1
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<720?1.6:1.4))
    renderer.setSize(innerWidth,innerHeight)
    span=Math.max(innerWidth<701?53:76,45*innerWidth/Math.max(260,innerHeight-102))
    sync()
    dirty()
  }
  function sync(){
    const {yaw,elev,zoom,ox,oy,cx,cy,cz}=current
    const w=span/zoom,h=w*innerHeight/innerWidth
    const a=yaw*rad,t=elev*rad,dist=106
    center.set(cx,cy,cz)
    cam.position.set(dist*Math.sin(a)*Math.cos(t),-dist*Math.cos(a)*Math.cos(t),dist*Math.sin(t)).add(center)
    cam.lookAt(center);cam.updateMatrixWorld()
    const px=w/innerWidth
    if(halos)halos.material.uniforms.px.value=renderer.getPixelRatio()/px
    cam.left=-w*.5-ox*px;cam.right=w*.5-ox*px;cam.top=h*.5+oy*px;cam.bottom=-h*.5+oy*px
    cam.updateProjectionMatrix()
    if(selected==='street'){
      const p=new T.Vector3(15.8,-16.5,.2).project(cam);mark((p.x+1)*.5*innerWidth,(1-p.y)*.5*innerHeight)
    }else if(selected&&boxes[selected]){
      let p=boxes[selected].getCenter(new T.Vector3())
      p.z=boxes[selected].max.z+.36;p.project(cam)
      mark((p.x+1)*.5*innerWidth,(1-p.y)*.5*innerHeight)
    }
  }
  function dirty(){renderer.shadowMap.needsUpdate=true}
  // These are the lamp positions and colors from the Blender scene, in world space.
  function lightSprites(lights){
    if(halos)for(const o of [halos,pools]){
      scene.remove(o);o.geometry.dispose();o.material.dispose()
    }
    const positions=[],colors=[],radii=[]
    pools=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
      vertexShader:'varying vec2 vUv; varying vec3 tint; void main(){tint=instanceColor;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 vUv;varying vec3 tint;uniform float scale;void main(){float d=length(vUv-.5)*2.;gl_FragColor=vec4(tint,scale*.24*pow(max(0.,1.-d*d),3.));}',
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{scale:{value:0}}
    }),lights.length)
    let i=0
    for(const [x,y,z,p,r,g,b] of lights){
      const spread=Math.sqrt(p)*1.35
      positions.push(x,y,z+.078);colors.push(r,g,b);radii.push(.42*spread)
      const m=new T.Matrix4().makeScale(spread,spread,1)
      m.setPosition(x,y,.202)
      pools.setMatrixAt(i,m);pools.setColorAt(i++,new T.Color(r,g,b))
    }
    const h=new T.BufferGeometry()
    h.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    h.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
    h.setAttribute('radius',new T.Float32BufferAttribute(radii,1))
    halos=new T.Points(h,new T.ShaderMaterial({
      vertexShader:'attribute float radius; attribute vec3 tint;uniform float px; varying vec3 c;void main(){c=tint; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=min(220.,radius*px);}',
      fragmentShader:'uniform float scale; varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,scale*.38*pow(max(0.,1.-d),3.));}',
      uniforms:{px:{value:1},scale:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }))
    scene.add(pools,halos)
  }
  function lightField(buffer,lights){
    const result=new Float32Array(buffer.length)
    const cells=new Map()
    for(const lamp of lights){
      const cx=Math.floor(lamp[0]/4),cy=Math.floor(lamp[1]/4)
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
        const id=cx+dx+100*(cy+dy)
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push(lamp)
      }
    }
    for(let j=0;j<buffer.length;j+=3){
      const x=buffer[j],y=buffer[j+1],z=buffer[j+2]
      const list=cells.get(Math.floor(x/4)+100*Math.floor(y/4))
      if(!list||z<0)continue
      for(const l of list){
        const d=(l[0]-x)**2+(l[1]-y)**2+(l[2]-z)**2
        if(d>14)continue
        const a=(1-d/14)**2*l[3]*.071/(d+.64)
        result[j]+=l[4]*a;result[j+1]+=l[5]*a;result[j+2]+=l[6]*a
      }
    }
    return result
  }
  function clear(){
    objects.clear();traffic.clear();motion=[]
    for(const {geo} of geos)geo.dispose()
    parts={};geos=[];boat=null;boxes={}
  }
  function decode(bytes){
    clear()
    const len=new DataView(bytes).getUint32(0,true)
    const header=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,len)))
    let off=len+4
    for(const [id,points] of Object.entries(header.sites))boxes[id]=new T.Box3().setFromPoints(points.map(p=>new T.Vector3(...p)))
    for(const [id,n,ni] of header.groups){
      const v=new Int16Array(bytes,off,n*4);off+=n*8
      const idx=new Uint32Array(bytes,off,ni);off+=ni*4
      const pos=new Float32Array(n*3),key=new Uint16Array(n)
      for(let i=0;i<n;i++){
        pos[i*3]=v[i*4]/800;pos[i*3+1]=v[i*4+1]/800;pos[i*3+2]=v[i*4+2]/800
        key[i]=v[i*4+3]
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.BufferAttribute(pos,3))
      geo.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3))
      geo.setAttribute('aLamp',new T.BufferAttribute(new Float32Array(n*3),3))
      geo.setIndex(new T.BufferAttribute(idx,1))
      const ob=new T.Mesh(geo,material)
      ob.castShadow=ob.receiveShadow=true;ob.name=id
      if(['Car','Van','Coach','Truck','Patron','Guest'].includes(id))parts[id]=ob
      else objects.add(ob)
      if(id.startsWith('11 '))boat=ob
      geos.push({geo,key,field:lightField(pos,parts[id]?[]:header.lights)})
    }
    lightSprites(header.lights)
    addLife()
    cachedHour=cachedSeason=-1
    return header
  }
  function paint(hour,season){
    if(cachedHour===hour&&cachedSeason===season)return
    cachedHour=hour;cachedSeason=season
    const dark=hour===2,late=hour===1
    sky.color.setHex([0xfff9f1,0xf6dcff,0x89baff][hour])
    sky.groundColor.setHex([0xe9ae84,0xfd8967,0x695e94][hour])
    sky.intensity=[1.76,1.21,.83][hour]
    sun.color.setHex([season===3?0xebf2ff:0xffe0ae,0xff924d,0x92baff][hour])
    sun.intensity=[season===3?1.38:3.14,2.88,.79][hour]
    sun.position.set(late?-42:-24,-35,late?16:42)
    rim.intensity=[.73,.83,.76][hour]
    rim.color.setHex([0xffe4c4,0xffbb8a,0x6da8ff][hour])
    renderer.toneMappingExposure=dark?1.13:1.02
    const pal=model.palette.map(([i,code,r,g,b])=>{
      let c=new T.Color(r/65535,g/65535,b/65535)
      let emit=new T.Color(0)
      if(code===2||code===3){
        if(code===2&&hour===0)c.setHex(i%3?0x354e5c:0x935932)
        else emit.copy(c).multiplyScalar(code===3?[.28,1.39,3.01][hour]:[0,.55,1.65][hour])
      }
      if(code===4&&season!==0){
        const shades=[null,[0xca4419,0xe69724,0xcf6819,0x933321,0xd5ad32],[0x8da3b6,0xc9d7e8,0x496f70,0xb6cbcc],[0x77aa55,0xe8a8ac,0x91b846,0x468043]][season]
        c.setHex(shades[i%shades.length])
      }
      if(code===6&&season===3)c.setHex(0x1e2c38)
      return [...c.toArray(),...emit.toArray()]
    })
    const scale=dark?1:late?.63:0
    pools.material.uniforms.scale.value=halos.material.uniforms.scale.value=scale
    pools.visible=halos.visible=scale!==0
    for(const {geo,key,field} of geos){
      const a=geo.attributes
      for(let i=0;i<key.length;i++){
        const p=pal[key[i]]
        a.color.setXYZ(i,p[0],p[1],p[2])
        a.aLamp.setXYZ(i,p[3]+p[0]*scale*field[3*i],p[4]+p[1]*scale*field[3*i+1],p[5]+p[2]*scale*field[3*i+2])
      }
      a.color.needsUpdate=a.aLamp.needsUpdate=true
    }
    dirty()
  }
  function addLife(){
    function actor(id,path){
      const mesh=parts[id].clone();mesh.castShadow=false
      traffic.add(mesh);motion.push(t=>path(mesh,t));path(mesh,0)
    }
    // Stagger east-west and north-south crossings on a shared signal cycle.
    const loop=(v,p)=>((v%p)+p)%p
    function lane(t,offset=0){
      const u=(t+offset)/9,part=loop(u,1)
      const phase=clamp((part-.036)/.443,0,1)
      return Math.floor(u)+phase*phase*(3-2*phase)
    }
    for(let j=0;j<4;j++){
      for(let k=0;k<4;k++){
        const f=k%2===0?1:-1
        actor(['Car','Van','Truck','Coach','Car'][(j*3+k)%5],(o,t)=>{
          const q=lane(t)
          o.position.set(f*(loop(q*12+Math.floor(k/2)*24+26.69,60)-30),-16.5+11*j-f*.655,0)
          o.rotation.z=f*Math.PI/2
          o.visible=Math.abs(o.position.x)<(j===2?25:24.2)
        })
      }
    }
    for(let j=0;j<5;j++)for(let d of [-1,1]){
      actor(['Van','Car','Truck'][j%3],(o,t)=>{
        const pos=d*(loop((lane(t,4.5)+j)*11+13.48,44)-22)
        o.position.set(-24+12*j+d*.634,pos,0)
        o.rotation.z=d>0?Math.PI:0
        o.visible=pos>-17.11&&pos<16.92
      })
    }
    actor('Car',(o,t)=>{o.position.set(25.9+loop(t*1.3,9),4.943,.071);o.rotation.z=Math.PI/2;o.visible=o.position.x<33.52})
    for(let i=0;i<18;i++){
      const x=-18+(i%4)*12,y=-11+(Math.floor(i/4)%3)*11
      actor(i%2?'Guest':'Patron',(o,t)=>{
        const a=loop(t*.063+i*.37,4),s=Math.floor(a),d=(a-s)*2-1
        o.position.set(x+[d,1,-d,-1][s]*4.145,y+[-1,d,1,-d][s]*3.858,.011+.019*Math.abs(Math.sin(t*6+i)))
        o.rotation.z=(s+1)*Math.PI/2
      })
    }
  }
  function animate(now){
    if(!playing)return
    frame=requestAnimationFrame(animate)
    if(document.hidden||now-last<22)return
    const delta=Math.min(.09,(now-last)*.001);last=now
    const ease=reduced.matches?1:1-Math.exp(-delta*13)
    for(const k in end)current[k]+=(end[k]-current[k])*ease
    sync()
    if(!reduced.matches){
      dt+=delta
      for(const update of motion)update(dt)
      if(boat)boat.position.z=.042*Math.sin(dt*1.57)
    }
    renderer.render(scene,cam)
  }
  function show(on){
    playing=on;cancelAnimationFrame(frame)
    if(on){last=performance.now()-42;animate(performance.now())}
  }
  function reset(){
    end=initial();selected=null;cameraBefore=null;mark(-1,-1)
    if(!playing)current={...end}
  }
  resize()
  return {
    get year(){return model?.year},
    async update({year,hour,season}){
      const id=++ticket
      if(model?.year!==year){
        if(!models[year])await loadData('model-'+year)
        const str=atob(models[year])
        const raw=Uint8Array.from(str,c=>c.charCodeAt(0))
        const buf=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
        if(id!==ticket)return
        model={...decode(buf),year}
      }
      paint(hour,season)
    },
    show,reset,resize,
    hit(x,y){
      ray.setFromCamera(new T.Vector2(x*2/innerWidth-1,1-y*2/innerHeight),cam)
      let near=Infinity,which
      for(const [id,box] of Object.entries(boxes)){
        const p=ray.ray.intersectBox(box,new T.Vector3())
        if(!p)continue
        const d=ray.ray.origin.distanceTo(p)
        if(d<near){near=d;which=id}
      }
      return which
    },
    rotate(dx,dy){end.yaw-=dx*.33;end.elev=clamp(end.elev+dy*.28,13,83)},
    zoom(f){end.zoom=clamp(end.zoom*f,.62,6.5)},
    pan(dx,dy){
      const factor=span/innerWidth/end.zoom,a=end.yaw*rad
      dy/=Math.max(.32,Math.sin(end.elev*rad))
      end.cx=clamp(end.cx-(dx*Math.cos(a)+dy*Math.sin(a))*factor,-27,35)
      end.cy=clamp(end.cy+(-dx*Math.sin(a)+dy*Math.cos(a))*factor,-20,23)
    },
    focus(id,a,street=false){
      if(!boxes[id])return
      if(!selected)cameraBefore={...end}
      selected=street?'street':id
      const p=street?new T.Vector3(15.8,-16.5,.06):boxes[id].getCenter(new T.Vector3())
      Object.assign(end,{cx:p.x,cy:p.y,cz:p.z,elev:street?62:33,yaw:Math.round(end.yaw/360)*360+(street?3:26),
        zoom:clamp(span/innerWidth*Math.min(a.width/17,a.height/14),.93,5.3),ox:a.cx-innerWidth*.5,oy:a.cy-innerHeight*.5})
    },
    unfocus(restore){if(restore&&cameraBefore)end=cameraBefore;else{end.ox=end.oy=0}selected=null;cameraBefore=null;mark(-1,-1)}
  }
}

