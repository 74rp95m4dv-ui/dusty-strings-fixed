import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Station="tape"|"desk"|"mic";
export interface Room { tier:number; garage:boolean; digital:boolean; ribbon:boolean; rolling:boolean; title:string }
export function mountRoom(canvas:HTMLCanvasElement, room:Room, still:boolean) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setSize(1440,660,false);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1440/660,.1,32);
  const {tier,garage,digital,ribbon,rolling}=room;
  const pro=tier>=2;
  const textures:T.Texture[]=[];
  let seed=94;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function paint(w:number,h:number,fn:(c:CanvasRenderingContext2D)=>void){
    const a=document.createElement("canvas");a.width=w;a.height=h;
    fn(a.getContext("2d")!);
    const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);return t;
  }
  function grain(base:string){
    return paint(512,512,c=>{
      c.fillStyle=base;c.fillRect(0,0,512,512);
      for(let i=0;i<5200;i++){
        c.fillStyle=rnd()<.52?"#260e0820":"#ffda9220";
        c.fillRect(rnd()*512,rnd()*512,.3+rnd()*1.6,rnd()*110);
      }
    });
  }
  const plank=grain(tier>=3?"#583020":garage?"#574e41":"#8a4929");
  const wood=grain("#713719");
  const metal="#aaa99e",black="#151517",ivory="#f1ddae";
  type Finish=string|T.Texture;
  const mats=new Map<Finish,T.Material>();
  function material(f:Finish){
    if(!mats.has(f))mats.set(f,new T.MeshPhongMaterial({color:typeof f==="string"?f:"white",map:typeof f==="string"?null:f,
      specular:f===metal?0x999999:0x191511,shininess:f===metal?32:12}));
    return mats.get(f)!;
  }
  function obj(g:T.BufferGeometry,f:Finish,x:number,y:number,z:number,parent:T.Object3D=scene){
    const o=new T.Mesh(g,material(f));o.position.set(x,y,z);parent.add(o);return o;
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,f:Finish,r=0){
    return obj(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),f,x,y,z);
  }
  function disc(x:number,y:number,z:number,r:number,d:number,f:Finish,parent?:T.Object3D){
    const o=obj(new T.CylinderGeometry(r,r,d,40),f,x,y,z,parent);o.rotation.x=Math.PI/2;return o;
  }
  function lamp(x:number,y:number,z:number,color:number,intensity:number,dist:number){
    const l=new T.PointLight(color,intensity,dist,1.6);l.position.set(x,y,z);scene.add(l);
  }
  function lit(x:number,y:number,z:number,w:number,h:number,map:T.Texture){
    const o=obj(new T.PlaneGeometry(w,h),map,x,y,z);o.material=new T.MeshBasicMaterial({map});return o;
  }
  function type(text:string,bg:string,ink:string,face="bold 74px Georgia"){
    return paint(640,128,c=>{c.fillStyle=bg;c.fillRect(0,0,640,128);c.fillStyle=ink;c.font=face;c.textAlign="center";c.fillText(text,320,89,606)});
  }
  const halo=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,63);
    g.addColorStop(0,"#ffbc60aa");g.addColorStop(.28,"#ff803835");g.addColorStop(1,"#ff5a0000");c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function glow(x:number,y:number,z:number,size:number){
    const sp=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    sp.scale.setScalar(size);sp.position.set(x,y,z);scene.add(sp);
  }
  scene.add(new T.HemisphereLight(0xffebd6,0xc59b87,.64));
  lamp(-4,2.35,1,0xffae5a,8,6);lamp(3.9,2.8,1.5,0xffbd6d,10,6);
  lamp(0,3,3,0xffebd0,5,7);lamp(0,3,-1.8,0x8ac6ff,6,4);
  // Vertical boards, a cold window, and a pool of light at either end of the desk.
  box(0,2,-3.3,20,10,.2,black);
  for(let i=-17;i<=17;i++)box(i*.45,2,-3,.44,8,.25+rnd()*.05,plank);
  if(garage)for(let i=0;i<10;i++)box(0,i*.55,-2.78,14,.035,.06,metal);
  const windowWidth=pro?6.3:3.85;
  box(0,2.65,-2.68,windowWidth+.32,2.95,.27,wood);
  lit(0,2.65,-2.52,windowWidth,2.65,paint(900,400,c=>{
    const g=c.createLinearGradient(0,0,0,400);g.addColorStop(0,"#0b1723");g.addColorStop(.8,"#43657a");g.addColorStop(1,"#d69a71");c.fillStyle=g;c.fillRect(0,0,900,400);
    for(let i=0;i<45;i++){
      const x=i*21,h=80+rnd()*160;c.fillStyle="#111c28";c.fillRect(x,400-h,28,h);
      for(let j=390;j>410-h;j-=12)if(rnd()<.26){c.fillStyle=rnd()<.6?"#ffca77":"#89b4c9";c.fillRect(x+5,j,6,4)}
    }
    for(let i=0;i<1400;i++){c.fillStyle="#e1ffff22";c.fillRect(rnd()*900,rnd()*400,1,rnd()*11)}
  }));
  for(const i of [-1,1])box(i*windowWidth/6,2.65,-2.48,.055,2.7,.08,black);
  box(0,3.1,-2.47,windowWidth,.045,.08,black);
  for(const side of [-1,1]){
    for(let i=0;i<12;i++)box(side*(windowWidth/2+.14+i*.094),2.6,-2.25,.125,4.4,.21+rnd()*.18,pro?"#1c3939":"#772f23",.05);
    if(tier>0)for(let i=0;i<14;i++)box(side*(4.45+i*.12),2.7,-2.26,.089,4,.3+rnd()*.4,tier===4?wood:black);
    box(side*4.5,2.25,-1.9,.88,.12,.45,wood);
    obj(new T.CylinderGeometry(.27,.53,.63,32,1,true),ivory,side*4.5,2.78,-1.8);
    lamp(side*4.5,2.51,-1.65,0xff9933,3,2.8);glow(side*4.5,2.74,-1.22,2.3);
  }
  box(0,3.71,-2.12,1.93,.51,.23,black,.055);
  lit(0,3.71,-1.99,1.8,.39,type("O N   A I R",rolling?"#bd180d":"#3b1713",rolling?"#fff0cd":"#cc8e71","bold 83px Arial"));
  if(rolling){glow(0,3.71,-1.95,1.6);lamp(0,3.64,-1.87,0xff220c,2,1.5)}
  box(0,-.22,0,15,.39,4.6,wood);
  box(0,.5,-1.32,11,1.05,1.2,black);
  box(0,1.05,-1.32,11,.1,1.3,wood);
  for(const side of [-1,1]){
    const x=side*1.72;
    box(x,1.98,-1.15,1.27,1.8,.93,tier===0?wood:black,.08);
    box(x,1.98,-.68,1.18,1.72,.04,"#272321");
    for(const [y,r] of [[1.68,.505],[2.47,.236]]){
      disc(x,y,-.63,r,.07,black);disc(x,y,-.58,r*.86,.04,pro&&y<2?ivory:"#494039");
      disc(x,y,-.54,r*.38,.075,black);
    }
  }
  // Recorder with machined spools and independently moving hubs.
  const deck=-3.06;
  box(deck,1.16,.05,2.21,2.36,1.05,wood,.07);
  box(deck,1.16,.59,2.05,2.27,.1,pro?"#454845":"#998775",.035);
  const reels:T.Group[]=[];
  for(const side of [-1,1]){
    const x=deck+side*.496;
    const wheel=new T.Group();scene.add(wheel);reels.push(wheel);wheel.position.set(x,1.785,.74);
    disc(0,0,0,.478,.14,black,wheel);disc(0,0,.08,.47,.03,metal,wheel);
    for(let i=0;i<3;i++){
      const a=i*2*Math.PI/3;disc(.284*Math.cos(a),.284*Math.sin(a),.102,.135,.025,"#241914",wheel);
    }
    disc(0,0,.125,.1,.08,black,wheel);disc(0,0,.17,.05,.06,metal,wheel);
    disc(x,1.15,.69,.1,.12,black);disc(x,1.15,.76,.064,.045,metal);
    disc(deck+side*.8,.28,.7,.12,.15,black);
  }
  box(deck,1.13,.707,.72,.3,.15,black,.04);
  lit(deck,1.14,.79,.61,.12,type("S O U N D   •   4","#24221e",ivory));
  const needles:T.Mesh[]=[];
  const meter=paint(220,106,c=>{
    c.fillStyle="#ffda86";c.fillRect(0,0,220,106);
    for(let i=-10;i<=10;i++){c.save();c.translate(110,112);c.rotate(i*.079);c.fillStyle=i>5?"#bd200a":"#30180b";c.fillRect(-1,-101,3,i%5?9:17);c.restore()}
    c.fillStyle="#462d13";c.font="bold 23px Georgia";c.fillText("VU",91,76);
  });
  for(let i=0;i<2;i++){
    const x=deck+(i-.5)*.81;box(x,.687,.66,.8,.44,.06,black);
    lit(x,.687,.705,.718,.345,meter);
    const n=box(x,.515,.715,.012,.298,.008,black);n.geometry.translate(0,.149,0);needles.push(n);
  }
  for(let i=-3;i<=3;i++)box(deck+i*.167,.28,.702,.14,.16,.12,i===3?"#ae3020":ivory,.016);

  // Hand-labelled channel strips and coloured gain knobs.
  const channels=[8,12,16,20,24][tier],width=3.2+tier*.24;
  box(0,.18,.6,width,.46,2.6,black);
  const surface=paint(1024,640,c=>{
    c.fillStyle=pro?"#283538":"#504937";c.fillRect(0,0,1024,640);
    for(let i=0;i<channels;i++){
      const x=1024*(i+.5)/channels;
      c.fillStyle="#161616";c.fillRect(x-512/channels,0,3,640);
      c.fillRect(x-4,300,8,230);
      for(let j=0;j<13;j++){c.fillStyle="#dad4ba";c.fillRect(x+7,310+j*18,j%3===0?12:6,2)}
      c.fillStyle="#dacda5";c.fillRect(x-490/channels,556,985/channels,59);
      c.fillStyle="#25211b";c.font="bold 29px monospace";c.textAlign="center";c.fillText(String(i+1),x,599);
    }
  });
  const board=obj(new T.PlaneGeometry(width,2.6),surface,0,.436,.6);board.rotation.x=-Math.PI/2;
  for(const side of [-1,1])box(side*(width/2+.05),.24,.6,.13,.56,2.68,wood,.05);
  for(let i=0;i<channels;i++){
    const x=width*((i+.5)/channels-.5);
    for(let j=0;j<4;j++){
      const k=disc(x,.51,-.51+j*.24,Math.min(.077,width/channels*.35),.145,["#a03724","#286263",black,"#d3c596"][j]);
      k.rotation.x=0;
      box(x,.588,-.51+j*.24,.012,.008,.077,ivory).rotation.y=rnd()*4;
    }
    box(x,.49,.56, .1,.08,.135,i%5===0?"#b5220f":"#e6b666");
    box(x,.52,.72+rnd()*.61,Math.min(.19,width/channels*.77),.15,.21,i===channels-1?"#bf3923":ivory,.023);
  }
  const panel=paint(540,260,c=>{
    c.fillStyle=digital?"#10232a":"#e2bf82";c.fillRect(0,0,540,260);
    if(digital){
      for(let j=0;j<6;j++)for(let x=5;x<530;x+=2){const h=rnd()*31;c.fillStyle=["#63c5ac","#cd9c60","#8ebdd7"][j%3];c.fillRect(x,25+j*42-h/2,2,h)}
    } else {
      c.fillStyle="#552708";c.textAlign="center";c.font="bold 34px monospace";c.fillText("SESSION   /   01",270,57);
      c.font="italic bold 54px Georgia";c.fillText(room.title,270,148,510);c.fillRect(30,185,480,3);
      c.font="24px monospace";c.fillText("D U S T Y   S T R I N G S",270,228);
    }
  });
  box(0,1.68,-1.11,2.08,1.21,.5,digital?black:wood,.05);
  lit(0,1.69,-.84,1.92,1.03,panel);
  for(let i=0;i<4;i++){
    const x=i*.51-.76;box(x,.822,-.48,.49,.29,.22,black);lit(x,.82,-.36,.415,.2,meter);
  }
  // Cardioid grille on a weighted chrome desk stand.
  const mx=2.93;
  const base=disc(mx,.068,.65,.5,.17,black);base.rotation.x=0;
  const pole=disc(mx,1,.65,.045,1.95,metal);pole.rotation.x=0;
  box(mx,1.94,.66,.84,1.38,.64,ribbon?"#232322":metal,.29);
  box(mx,1.98,.955,.65,1.07,.09,black,.045);
  for(let i=0;i<11;i++)box(mx,1.51+i*.094,1.014,.698,.042,.04,ribbon?"#b29053":metal,.015);
  box(mx,1.975,1.04,.095,1.1,.041,metal);
  disc(mx,1.93,1.07,.104,.035,"#8e2516");disc(mx,1.93,1.098,.055,.025,ivory);
  for(const side of [-1,1]){
    box(mx+side*.486,1.55,.66,.068,.78,.12,metal);
    box(mx+side*.24,1.2,.66,.52,.07,.13,metal);
    disc(mx+side*.496,1.91,.73,.086,.11,black);
  }
  const cord=new T.CatmullRomCurve3([new T.Vector3(mx,1.32,.47),new T.Vector3(3.44,.11,.48),new T.Vector3(3.8,.09,1.14),new T.Vector3(3.42,.089,1.63),new T.Vector3(2.28,.09,1.98),new T.Vector3(1.88,-1,2.5)]);
  obj(new T.TubeGeometry(cord,48,.031,7,false),black,0,0,0);
  // Record sleeves behind the mic and a stack of outboard gear in larger rooms.
  if(pro){
    for(let i=0;i<5;i++){
      box(3.46,1.27+.32*i,-.93,1.81,.307,.74,black);
      for(let j=0;j<6;j++)disc(2.79+j*.242,1.27+.32*i,-.51,.072,.103,j===5?"#dc7121":metal);
    }
  }else{
    for(let i=0;i<23;i++)box(2.65+i*.066,1.78,-1,.06,1.25+rnd()*.19,.83,[ivory,wood,"#1e4b53","#8d2e1b",black][i%5]);
  }
  // Contact shadows, grease-pencil tape and a scuffed patch bay.
  const shade=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,"#100600f5");g.addColorStop(.6,"#100600a8");g.addColorStop(1,"#10060000");
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function shadow(x:number,z:number,w:number,d:number){
    const plane=lit(x,-.018,z,w,d,shade);
    plane.rotation.x=-Math.PI/2;Object.assign(plane.material,{transparent:true,depthWrite:false});
  }
  shadow(deck,.28,3.9,2.55);shadow(mx,.73,2.13,1.84);shadow(0,.77,width*1.65,3.8);
  shadow(3.53,1.31,1.3,1.43);
  for(const x of [deck-.95,deck+.95]) for(const y of [.12,2.21]){
    disc(x,y,.655,.038,.033,metal);box(x,y,.68,.046,.008,.013,black).rotation.z=rnd()*3;
  }
  const strip=paint(1024,74,c=>{
    c.fillStyle="#cdb894";c.fillRect(0,0,1024,74);
    c.fillStyle="#302721";c.font="italic bold 36px Georgia";
    ["Vox","Gtr","Bass","Kit","Keys","Room","Echo","Mix"].forEach((v,i)=>{
      c.save();c.translate(i*128+16,50);c.rotate(rnd()*.12-.06);c.fillText(v,0,0);c.restore();
    });
    for(let i=0;i<2800;i++){c.fillStyle="#4d321621";c.fillRect(rnd()*1024,rnd()*74,2,1)}
  });
  box(0,.23,1.91,width-.12,.258,.012,strip).rotation.z=-.009;
  for(let i=0;i<14;i++){
    const x=2.49+i*.173;
    for(let j=0;j<2;j++){
      disc(x,.45+.23*j,-.695,.066,.066,metal);
      disc(x,.45+.23*j,-.651,.042,.023,black);
    }
  }
  // Batch static meshes by finish. Moving parts stay separate.
  const batches=new Map<T.Material,T.BufferGeometry[]>();
  for(const m of [...scene.children]){
    if(!(m instanceof T.Mesh)||needles.includes(m)||m.material instanceof T.MeshBasicMaterial)continue;
    m.updateMatrix();
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
    if(g!==m.geometry)m.geometry.dispose();
    g.applyMatrix4(m.matrix);scene.remove(m);
    if(!batches.has(m.material))batches.set(m.material,[]);
    batches.get(m.material)!.push(g);
  }
  batches.forEach((items,mat)=>{
    scene.add(new T.Mesh(mergeGeometries(items),mat));
    items.forEach(g=>g.dispose());
  });
  let raf=0,visible=true,previous=-100;
  const eye=new T.Vector3(0,2.95,8.3), target=new T.Vector3(0,1.35,0);
  camera.position.copy(eye);
  function frame(t:number){
    const move=camera.position.distanceToSquared(eye)>.00001;
    if(!visible||document.hidden)return;
    if(move||rolling&&!still)raf=requestAnimationFrame(frame);
    if(t-previous<32 && (move||rolling&&!still))return;
    previous=t;
    camera.position.lerp(eye,still?1:.19);
    camera.lookAt(camera.position.x*.88,1.35,0);
    reels.forEach((r,i)=>r.rotation.z=rolling&&!still?-t*.0016+i*.51:i*.51);
    needles.forEach((n,i)=>n.rotation.z=rolling&&!still?.35*Math.sin(i+t*.012)+.19*Math.sin(t*.032):.55);
    renderer.render(scene,camera);
  }
  const start=()=>{cancelAnimationFrame(raf);previous=-100;raf=requestAnimationFrame(frame)};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});
  observer.observe(canvas);document.addEventListener("visibilitychange",start);start();
  return {
    focus(station?:Station){
      if(!station||still)eye.set(0,2.95,8.3);
      else if(station==="desk")eye.set(0,4.7,5.5);
      else eye.set(station==="mic"?3.12:-3.24,2.27,6.2);
      start();
    },
    dispose(){
      observer.disconnect();document.removeEventListener("visibilitychange",start);cancelAnimationFrame(raf);
      scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Sprite){o.geometry.dispose();o.material.dispose()}});
      mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();
    }
  };
}
