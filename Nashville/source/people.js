import * as T from 'three'
// Performers and guests from the Unreal night shift (gig.py and gig_mesh.py).
// Local axes are X forward, Y right and Z up in centimetres. Each person is one skinned mesh with twelve rigid parts.
const {sin,cos,abs,sqrt,hypot,PI,atan2,max,min}=Math
const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const black='191927',bone='ffebc7',steel='b9cbd5',brass='f8b448',sand='e5b679'
// Seated roles borrow the arms of a standing one.
const upper={toast:'sip',strum:'bass',beat:'drum',sit:'sit'}
function random(seed){
  let a=(10783+seed*97)>>>0
  return ()=>{
    a=(a+0x6d2b79f5)>>>0
    let t=Math.imul(a^a>>>15,1|a)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
const pigments=new Map()
function pigment(key){
  if(!pigments.has(key))pigments.set(key,[0,2,4].map(i=>(parseInt(key.slice(i,i+2),16)/255)**1.85))
  return pigments.get(key)
}
class Shape{
  constructor(){this.p=[];this.n=[];this.c=[];this.b=[];this.t=[]}
  part(j){this.j=j;return this}
  form(x,y,z,key,profile,n=8,axis=2){
    const start=this.p.length/3,color=pigment(key)
    profile.forEach(([h,w,d],j)=>{
      for(let i=0;i<n;i++){
        const a=cos(2*PI*i/n+PI/n),b=sin(2*PI*i/n+PI/n)
        let v=[a*w,b*d,h],m=[a,b,0]
        if(axis===0){v=[v[2],v[0],v[1]];m=[0,a,b]}
        if(axis===1){v=[v[1],v[2],v[0]];m=[b,0,a]}
        // Mirror Y so the figure fits a right-handed scene.
        this.p.push(x+v[0],-(y+v[1]),z+v[2]);this.n.push(m[0],-m[1],m[2]);this.c.push(...color);this.b.push(this.j)
        if(j){
          const p=start+j*n+i,k=start+j*n+(i+1)%n
          this.t.push(p-n,p,k,k,k-n,p-n)
        }
      }
    })
    const end=this.p.length/3-n
    for(let i=1;i<n-1;i++)this.t.push(start,start+i,start+i+1,end,end+i+1,end+i)
  }
  tube(x,y,z,r,h,k,n=10,axis=2){this.form(x,y,z,k,[[-h/2,r,r],[h/2,r,r]],n,axis)}
  block(x,y,z,w,d,h,k){this.form(x,y,z,k,[[-h/2,w*.7071,d*.7071],[h/2,w*.7071,d*.7071]],4)}
  oval(x,y,z,w,d,h,k,n=8){this.form(x,y,z,k,[[-1,.28],[-.58,.86],[.16,1],[.71,.79],[1,.32]].map(([q,r])=>[q*h,r*w,r*d]),n)}
  geometry(){
    const g=new T.BufferGeometry(),count=this.b.length
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    const index=new Uint16Array(count*4),weight=new Float32Array(count*4)
    for(let i=0;i<count;i++){index[i*4]=this.b[i];weight[i*4]=1}
    g.setAttribute('skinIndex',new T.BufferAttribute(index,4))
    g.setAttribute('skinWeight',new T.BufferAttribute(weight,4))
    g.setIndex(this.t)
    return g
  }
}
function body(seed,name){
  const role=upper[name]||name,r=random(seed)
  const uniform=(a,b)=>a+(b-a)*r(),choose=p=>{p=p.split(' ');return p[Math.floor(r()*p.length)]}
  const m=new Shape()
  const skin=choose('73422c 9f5e3b c97850 e89c70 ffc18b edb083 a05a40 563630')
  let shirt=choose('d83054 18738f f39542 277a60 4e507e af425d 432349 168e94 4a659c 394d75 c34830 e4bb84 713c52 e4dcc5 18548a a15534')
  const hair=choose('35242a 181822 603622 8d4630 d7903c f6c16c dfd7b9 532e24')
  const pants=choose('293354 252639 3a5690 586c83 312530 613e35 346391')
  const boot=choose('2c1c20 5a3326 9b5731 e7d3ae 231e29')
  const accent=choose('ffd594 f1e2c0 ffa742 5ce3ce e5685a e5e7f3')
  if(role==='pour')shirt=choose('303446 532e47 226770 351f29')
  const w=uniform(.87,1.12),style=Math.floor(r()*7)
  m.part(0)
  m.form(0,0,0,shirt,[[-7,12,17*w],[10,10,14*w],[33,13,19*w],[45,11,20*w],[50,9,12*w]],10)
  m.form(0,0,0,pants,[[-10,11,16*w],[0,12,17*w]],10)
  m.tube(0,0,52,5.7,14,skin)
  m.block(11,0,1,4,32*w,4,boot);m.block(13.4,0,1.3,1.8,7,4.6,brass)
  if(style<3){
    for(let i=0;i<4;i++)m.block(12.2,0,13+i*8,2,34*w,1.4,accent)
    for(const y of [-12,-4,4,12])m.block(12.6,y*w,25,1.8,1.45,35,black)
  }else if(style===3){
    for(let i=0;i<12;i++)m.block(12,(i-5.5)*2.32,29,2,1.6,3+10*abs(sin(i*1.62)),accent)
  }else{
    for(const j of [-1,1]){
      m.block(10.8,j*10*w,26,4,10,37,style===4?choose('252435 34374e'):shirt)
      m.block(13,j*10*w,34,1,9,1.7,accent)
    }
    for(let i=0;i<5;i++)m.tube(12.7,0,10+i*7,.93,2,brass,7,0)
  }
  if(role==='pour'){m.block(13.4,0,18,2,25,49,black);m.block(14.6,0,26,1,12,4,brass)}
  else if(style===6&&!upper[name])m.form(0,0,0,shirt,[[-20,15,23],[-2,12,16]],12)
  m.part(1)
  m.form(0,0,0,skin,[[-11,6,6],[-6,9,8],[5,10,9],[11,8,8],[13,4,5]],10)
  m.oval(-2,0,7,10.7,10.1,8,hair)
  m.oval(9.7,0,-2,1.74,1.89,2.28,skin)
  m.block(8.57,0,-6.2,1.32,4.12,.79,'743733')
  for(const j of [-1,1]){
    m.oval(0,9*j,-1,2.51,1.77,3.44,skin,6)
    m.block(9.12,3.78*j,1.24,1.24,1.61,2.16,black)
    m.block(9.32,3.78*j,3.64,1.21,3.8,.88,hair)
    if(style%2)m.tube(.78,j*9.8,-4,1.14,2,brass)
  }
  if(seed%6===0){m.block(10,0,1.3,1.38,17,4.85,black);m.block(10.9,0,3.41,.9,17,.74,brass)}
  const hat=choose('edbd79 37282a f9e4b5 996337 252433')
  if(seed%4===1||role==='lead'){
    m.form(0,0,12,hat,[[-1,17,16],[1,18,16],[2,12,11],[10,10,9]],12)
    m.tube(0,0,15,11.4,2.6,boot,12)
  }else if(seed%4===2){
    m.block(10,0,8,15,19,1.45,shirt);m.oval(0,0,9,11,10.33,6,shirt)
  }else if(seed%4===3){
    m.oval(-7,0,-5,7,11.25,19,hair)
    for(const j of [-1,1])m.oval(-1,j*8,-6,5,3.4,17,hair)
  }else{
    for(let j=0;j<8;j++)m.oval(uniform(-6,5),uniform(-7,7),uniform(9,13),4.97,4,4.92,hair)
    if(seed%3)m.oval(5,0,-8,5.21,6.8,4.27,hair)
  }
  for(let side=0;side<2;side++){
    m.part(2+side*4).form(0,0,0,pants,[[-44,6.28,5.91],[-32,7.41,7.1],[-6,9.42,8.78],[3,7,7]])
    m.part(3+side*4)
    m.form(0,0,0,pants,[[-38,6.71,6.28],[-14,7.21,6.71],[1,6.2,5.81]])
    m.form(0,0,0,boot,[[-40,7.46,6.75],[-29,7.55,6.96]])
    m.block(4,0,-39.5,23,12.5,8.38,boot);m.block(4,0,-44,24,13,2.5,black)
    m.part(4+side*4)
    m.form(0,0,0,shirt,[[-31,5.47,5.4],[-8,7.55,7.4],[2,6,6],[5,3,3]])
    m.tube(0,0,-24,6.57,2.63,style%2?accent:shirt)
    m.part(5+side*4)
    m.form(0,0,0,style%3?skin:shirt,[[-27,3.42,3.47],[-7,5.36,5.24],[1,5.36,5.4]])
    m.tube(0,0,-23,4.24,2.54,side?boot:brass)
    m.oval(0,0,-29,4.53,4.52,6.27,skin)
    if(role==='drum')m.tube(0,0,-44,1,43,sand,7)
  }
  m.part(10)
  if(role==='sip'||role==='pour'){
    const k=choose('c78433 9c411d f2b343 31959c a32a4a')
    m.form(0,0,0,k,[[-7,3.4,3.4],[8,4.24,4.24],[9,4.22,4.22]],12)
    m.tube(0,0,9,4.32,1.8,bone,12);m.tube(0,0,1.1,4.07,3.42,accent)
  }
  if(role==='lead'||role==='bass'){
    const paint=choose('e95e22 33beba e8b03d a42e34 246ca6 f2d7b4 743958')
    for(const [y,z,rad] of [[13,0,17],[-2,2,12]]){
      m.tube(0,y,z,rad,8,paint,20,0)
      m.tube(4.14,y,z,rad*.89,1.31,role==='bass'?paint:'e2a452',20,0)
    }
    m.tube(5,3,1,5.46,1.48,black,14,0)
    m.block(1,-34,3,5,59,6.6,boot);m.block(1,-65,3,5,14,9,paint)
    for(let i=0;i<10;i++)m.block(3.8,-9-i*5.16,3,1.1,.49,6.43,steel)
    for(const j of [-1,1]){
      for(let i=0;i<3;i++)m.tube(1,-62-i*4,3+j*5,1.39,2.4,steel)
      m.block(6,-24,2+j*1.36,1,82,.42,bone)
    }
    m.block(6.7,17,0,1.32,3.37,13,black)
    if(role==='lead'){
      m.part(11)
      m.tube(44,0,69,1.21,138,steel);m.tube(44,0,1,14,2,black)
      m.block(32,0,144,29,2.46,2.42,steel)
      m.tube(20,0,151,3.1,13,black,10,0);m.oval(13.7,0,151,3.4,3.4,3.4,steel)
    }
  }
  if(name==='drum'){
    m.part(11)
    const k=choose('96284b 296490 92322c 2e9085 e08b2e')
    m.tube(47,0,30,31,32,k,20,0);m.tube(64,0,30,30,2,bone,20,0);m.tube(66,0,30,9,3,black,14,0)
    for(const j of [-1,1]){
      m.tube(43,j*23,71,19,23,k,14);m.tube(43,j*23,83,19.7,2,steel,14)
      m.tube(36,j*60,62,1.3,124,steel)
      m.form(36,j*60,121,brass,[[0,24,24],[2,22,22],[5,4,4]],16)
      m.tube(24,j*47,46,19,32,k,14);m.tube(24,j*47,63,19.52,1.68,bone,14)
    }
    m.tube(0,0,37,3,74,steel);m.tube(0,0,75,19,8,black)
  }
  return {geometry:m.geometry(),width:w}
}
class Person{
  constructor(seed,role,unit,material){
    this.seed=seed;this.role=role
    const {geometry,width}=body(seed,role)
    this.width=width
    this.k=unit*(['bass','lead','drum','beat'].includes(role)?.973+(seed%6)*.009:.913+(seed*37%126)*.001)
    this.bones=Array.from({length:12},()=>new T.Bone())
    this.mesh=new T.SkinnedMesh(geometry,material)
    this.mesh.bindMode='detached'
    this.mesh.bind(new T.Skeleton(this.bones,this.bones.map(()=>new T.Matrix4())),new T.Matrix4())
    this.mesh.frustumCulled=false
  }
  dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.skeleton.dispose()}
  // yaw in degrees counterclockwise from +x. seat is the seat height in scene units.
  pose(t,x,y,z,yaw,motion=0,slope=0,phase=0,seat=0){
    const {k,seed,bones}=this,name=this.role,role=upper[name]||name
    const c=cos(yaw*PI/180)*k,s=sin(yaw*PI/180)*k
    const put=(j,a,b,h,pitch=0,turn=0,roll=0)=>{
      // The Unreal rotator, mirrored across Y with the point.
      const cp=cos(pitch*PI/180),sp=sin(pitch*PI/180),cy=cos(turn*PI/180),sy=sin(turn*PI/180),cr=cos(roll*PI/180),sr=sin(roll*PI/180)
      const xx=cp*cy,xy=-cp*sy,xz=sp
      const yx=-(sr*sp*cy-cr*sy),yy=sr*sp*sy+cr*cy,yz=sr*cp
      const zx=-(cr*sp*cy+sr*sy),zy=-(cy*sr-cr*sp*sy),zz=cr*cp
      bones[j].matrixWorld.set(
        xx*c-xy*s,yx*c-yy*s,zx*c-zy*s,x+a*c+b*s,
        xx*s+xy*c,yx*s+yy*c,zx*s+zy*c,y+a*s-b*c,
        xz*k,yz*k,zz*k,z+h*k,
        0,0,0,1)
    }
    const line=(j,a,b,h,ex,ey,ez)=>{
      const dx=ex-a,dy=ey-b,dz=ez-h
      put(j,a,b,h,atan2(dz,hypot(dx,dy))*180/PI+90,atan2(dy,dx)*180/PI)
    }
    const dance=role==='dance',play=['lead','bass','drum','mix'].includes(role)
    let beat=t*2*PI+seed*.68
    if(dance)beat=t*PI*(1.32+.143*(seed%6))+seed*1.877
    const slow=t*(1.38+.053*(seed%9))+seed*5.647
    const step=motion?phase+seed*1.741:slow
    const swing=sin(step),lift=cos(step)
    let hip=84-5.8*motion-2.6*abs(lift)*motion,shift=2.1*sin(slow)*(motion?.21:.8)
    if(dance){hip=78+3.6*sin(beat*2);shift=10.8*sin(beat)}
    if(play){hip=81+1.84*cos(beat*2);shift=3.9*sin(beat)}
    if(role==='drum'){hip=79+1.9*cos(beat*2);shift=2*sin(beat)}
    const sitting=seat>0
    if(sitting){hip=seat/k+9;shift*=.3}
    const sip=role==='sip'?smooth((sin(slow*.72)-.43)*2.7):0
    const nod=play?7.2*sin(beat*2):3.2*cos(slow)
    put(0,0,shift,hip,-motion*4)
    put(1,2+motion*3,shift,hip+62,nod+12*sip,(play?6:19)*sin(slow*.76),dance?4*sin(beat):0)
    for(let i=0;i<2;i++){
      const sg=i?1:-1,j=2+i*4
      // Two-link legs with a foot arc on the swing phase. Boot height follows the stairs.
      let ax=27*motion*swing*sg,ay=sg*(11+(dance||play?9:0))
      let az=5+motion*max(0,lift*sg)*(14+9*abs(slope))+ax*slope
      if(dance){ax=sg*10*cos(beat);az+=max(0,sg*cos(beat))*10}
      if(role==='drum'){ax=29;ay=sg*22;az+=max(0,sg*sin(beat*2))*7}
      if(sitting){ax=37+(role==='drum'?4:3*sin(seed+i));ay=sg*(role==='drum'?21:12);az=max(5,hip-52)+(play?max(0,sg*sin(beat*2))*4:0)}
      const ay0=shift+sg*9.4,dz=hip-az
      const length=max(.1,hypot(ax,dz)),bend=sqrt(max(0,41.65**2-(length*.5)**2))
      const kx=ax*.5+dz*bend/length,ky=(ay+ay0)*.5,kz=(az+hip)*.5+ax*bend/length
      line(j,0,ay0,hip,kx,ky,kz)
      put(j+1,kx,ky,kz,sitting?min(12,atan2(ax-kx,kz-az)*180/PI):atan2(ax-kx,kz-az)*180/PI)
      const sx=3+motion*3,sy=shift+sg*(17*this.width+3),sz=hip+42
      let wx=11-24*sg*swing*motion+4*cos(slow+sg),wy=shift+sg*24,wz=hip-10+5*abs(swing)*motion
      if(sitting){wx=27+2*cos(slow+sg);wy=shift+sg*13;wz=hip+9}
      if(role==='sip'&&sg===1){
        wx=33-13*sip;wy=shift+13-11*sip;wz=hip+24+27*sip
        put(10,wx+2,wy-3,wz,40*sip)
      }
      if(role==='browse'&&sg>0){wx=34+11*sin(slow);wy=shift+sg*22;wz=hip+21+27*sin(slow)}
      if(role==='pour'){
        wx=39+4*cos(slow);wy=shift+sg*(16+7*sin(slow));wz=hip+32+6*cos(slow*2)
        if(sg===1)put(10,wx+3,wy,wz,-32+18*cos(slow))
      }
      if(dance){
        wx=24+16*sin(beat+sg*.7);wy=shift+sg*(34+12*cos(beat))
        wz=hip+((seed+i)%3===0?77:39)+13*cos(beat+sg)+9*sin(beat*2)
      }
      if(role==='mix'){wx=42;wy=sg*(23+12*sin(beat*.31+sg));wz=hip+(sitting?26:44)+5*sin(beat*.5+sg)}
      if(role==='lead'||role==='bass'){
        wx=27;wy=shift+(sg<0?-38-7*sin(beat*.5):8+6*cos(beat*2))
        wz=hip+(sg<0?26:22+10*sin(beat*2))
      }
      if(role==='drum'){wx=30+6*sin(beat*2+sg);wy=sg*(22+8*cos(beat));wz=hip+22+19*sin(beat*2+sg*1.6)}
      let dx=wx-sx,dy=wy-sy,dh=wz-sz,len=max(.01,sqrt(dx*dx+dy*dy+dh*dh))
      if(len>58){dx*=58/len;dy*=58/len;dh*=58/len;len=58}
      // Bend elbows away from the ribs and below the wrists.
      let vx=-.66,vy=sg*.51,vz=-.9
      const dot=(vx*dx+vy*dy+vz*dh)/(len*len)
      vx-=dot*dx;vy-=dot*dy;vz-=dot*dh
      const f=sqrt(max(0,29.5**2-.25*len**2))/max(.01,sqrt(vx*vx+vy*vy+vz*vz))
      const ex=sx+.5*dx+vx*f,ey=sy+.5*dy+vy*f,ez=sz+.5*dh+vz*f
      line(j+2,sx,sy,sz,ex,ey,ez);line(j+3,ex,ey,ez,sx+dx,sy+dy,sz+dh)
    }
    if(role==='lead'||role==='bass')put(10,18,shift,hip+19,0,0,7+3*sin(beat))
    if(name==='lead'||name==='drum')put(11,0,0,0)
  }
}
// Walkers cover the ground at 1.31 metres a second.
export class Track{
  constructor(points,metres=1){
    this.points=points;this.times=[0]
    for(let i=1;i<points.length;i++)this.times.push(this.times[i-1]+max(.15,hypot(...points[i].map((v,k)=>v-points[i-1][k]))*metres/1.31))
    this.duration=this.times.at(-1)
  }
  sample(t){
    t%=this.duration
    const {points,times}=this
    let i=0
    while(i<times.length-2&&times[i+1]<=t)i++
    const a=points[i],b=points[i+1],u=(t-times[i])/(times[i+1]-times[i])
    const [dx,dy,dz]=b.map((v,k)=>v-a[k])
    let yaw=atan2(dy,dx)*180/PI
    if(i&&t-times[i]<.24){
      const old=atan2(a[1]-points[i-1][1],a[0]-points[i-1][0])*180/PI
      yaw=old+((yaw-old+540)%360-180)*smooth((t-times[i])/.24)
    }
    return [a[0]+u*dx,a[1]+u*dy,a[2]+u*dz,yaw,1,dz/max(.01,hypot(dx,dy)),t*2*PI*1.03]
  }
}
// unit is the scene size of one centimetre.
export function createPeople(scene,unit,limit=44){
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const group=new T.Group(),active=new Map(),frustum=new T.Frustum(),matrix=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),130*unit)
  const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float d=length(v-.5)*2.;gl_FragColor=vec4(0.,0.,.02,.42*pow(max(0.,1.-d),1.4));}',
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }),limit)
  shade.frustumCulled=false;shade.count=0
  group.add(shade);scene.add(group)
  return {
    group,
    get count(){return active.size},
    // Each entry is [id, role, x, y, z, yaw, motion, slope, phase, seat].
    update(cast,t,camera,load=limit){
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      const wanted=new Set(cast.map(p=>p[0])),eye=camera.position
      for(const [id,person] of active)if(!wanted.has(id)){person.dispose();active.delete(id)}
      let shades=0
      for(const [id,role,x,y,z,yaw,motion=0,slope=0,phase=0,seat=0] of cast){
        let person=active.get(id)
        if(!person){
          if(!load||active.size>=limit)continue
          person=new Person(id,role,unit,material)
          active.set(id,person);group.add(person.mesh);load--
        }
        ball.center.set(x,y,z+85*unit)
        // Nobody walks through the camera.
        const near=abs(z+150*unit-eye.z)<180*unit&&hypot(x-eye.x,y-eye.y)<(motion?95:52)*unit
        person.mesh.visible=!near&&frustum.intersectsSphere(ball)
        if(!person.mesh.visible)continue
        person.pose(t,x,y,z,yaw,motion,slope,phase,seat)
        const size=(role==='drum'?210:92)*unit
        if(shades<limit)shade.setMatrixAt(shades++,matrix.makeScale(size,size,1).setPosition(x,y,z+1.6*unit))
      }
      shade.count=shades;shade.instanceMatrix.needsUpdate=true
    },
    dispose(){
      for(const person of active.values())person.dispose()
      active.clear();group.removeFromParent()
      material.dispose();shade.geometry.dispose();shade.material.dispose();shade.dispose()
    }
  }
}
