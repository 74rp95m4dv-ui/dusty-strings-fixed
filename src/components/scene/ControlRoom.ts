import { studioSurfaces } from "./StudioSurfaces";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Station="tape"|"desk"|"mic";
export interface Room { tier:number; garage:boolean; digital:boolean; ribbon:boolean; rolling:boolean; title:string }
export function mountRoom(canvas:HTMLCanvasElement, room:Room, still:boolean) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  const scale=Math.min(1,Math.max(.5,(canvas.clientWidth||1080)*Math.min(devicePixelRatio,2)/1440));
  renderer.setSize(1440*scale,660*scale,false);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1440/660,.1,32);
  const {tier,garage,digital,ribbon}=room;
  let rolling=room.rolling;
  const pro=tier>=2;
  const textures:T.Texture[]=[];
  let seed=94;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function paint(w:number,h:number,fn:(c:CanvasRenderingContext2D)=>void){
    const a=document.createElement("canvas");a.width=w;a.height=h;
    fn(a.getContext("2d",{willReadFrequently:true})!);
    const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);return t;
  }
  const art=studioSurfaces(paint,rnd);
  const plank=art.walnut(!garage),wood=art.walnut(false);
  const metal="#aaa99e",black="#151517",ivory="#f1ddae",brass="#ad8250";
  // A small studio reflection rig. Dark flags separate the softboxes on chrome.
  const reflections=new T.CubeTexture(Array.from({length:6},(_,i)=>paint(256,256,c=>{
    art.finish(c,["#171719","#35332d","#ffebb9","#29211d","#160f0a","#583921","#151618"],true);
    if(i===2){c.fillStyle="#d8dbe0";c.fillRect(0,0,256,256)}
    if(i===3){c.fillStyle="#392317";c.fillRect(0,0,256,256)}
    c.fillStyle=i%2?"#ffdd9a":"#e2f3ff";c.fillRect(46,12,24,209);c.fillRect(77,12,8,209);
    c.fillStyle="#06060b";c.fillRect(109,0,73,256);
    c.fillStyle="#fffae4";c.fillRect(196,0,18,175);
  }).image));
  reflections.colorSpace=T.SRGBColorSpace;reflections.needsUpdate=true;
  type Finish=string|T.Texture;
  const mats=new Map<Finish,T.Material>();
  function material(f:Finish){
    const shiny=f===metal||f===brass;
    if(!mats.has(f))mats.set(f,new T.MeshPhongMaterial({
      color:typeof f==="string"?f:"white",map:typeof f==="string"?null:f,
      envMap:shiny?reflections:null,combine:T.MixOperation,reflectivity:f===metal?.76:.32,
      specular:shiny?0xffffff:0x141211,shininess:shiny?64:22}));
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
    const l=new T.PointLight(color,intensity,dist,1.6);l.position.set(x,y,z);scene.add(l);return l;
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
    sp.scale.setScalar(size);sp.position.set(x,y,z);scene.add(sp);return sp;
  }
  scene.add(new T.HemisphereLight(0xc4d9ef,0xe6a580,.48));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const key=new T.DirectionalLight(0xffdfae,1.72);
  key.position.set(-4,6,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.5,far:19});
  key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.012;key.shadow.bias=-.00025;
  scene.add(key);
  lamp(-4.1,3.05,-.7,0xff9a3b,9,5);
  lamp(-4.6,1.84,1.75,0xffba7d,1.72,3.4);
  lamp(3.4,3.75,1.2,0xffcf93,5,5);
  lamp(.2,3,-1.8,0x8aceff,9,5);
  lamp(.3,1.24,.8,0xfaae54,.76,3);
  // Vertical boards, a cold window, and a pool of light at either end of the desk.
  box(0,2,-3.3,26,10,.2,plank);
  for(const side of [-1,1]){
    box(side*6.25,2.7,0,.12,6,7,plank);
    for(let i=0;i<22;i++)box(side*6.14,2.74,-2.7+i*.212,.14,5.8,.113,i%3?wood:black);
    box(side*5.12,1.47,-2.62,2.45,.09,.3,wood);
  }
  for(let i=-17;i<=17;i++)box(i*.45,2,-3,.44,8,.25+rnd()*.05,plank);
  if(garage)for(let i=0;i<10;i++)box(0,i*.55,-2.78,14,.035,.06,metal);
  const windowWidth=pro?6.3:3.85;
  box(0,2.65,-2.68,windowWidth+.32,2.95,.27,wood);
  lit(0,2.65,-2.52,windowWidth,2.65,art.night(garage));
  for(let i=0;i<(garage?9:4);i++)
    box(0,4.05-i*.138,-2.38,windowWidth,.078,.18,"#453a32").rotation.x=-.4;
  for(const i of [-1,1])box(i*windowWidth/6,2.65,-2.48,.055,2.7,.08,black);
  box(0,3.1,-2.47,windowWidth,.045,.08,black);
  for(const side of [-1,1]){
    for(let i=0;i<12;i++)box(side*(windowWidth/2+.14+i*.094),2.6,-2.25,.125,4.4,.21+rnd()*.18,pro?"#1c3939":"#772f23",.05);
    if(tier>0)for(let i=0;i<14;i++)box(side*(4.45+i*.12),2.7,-2.26,.089,4,.3+rnd()*.4,tier===4?wood:black);
  }
  // Fabric reading lamp, brass harp and pull chain.
  const lx=-4.24;
  const linen=paint(512,256,c=>{
    art.finish(c,["#8f431c","#ffb24d","#fff1ad","#ffd175","#f59038"],true);
    for(let i=0;i<512;i+=6){c.fillStyle="#53210542";c.fillRect(i,0,2,256)}
    art.wear(c,9000);
  });
  const shadeMesh=obj(new T.CylinderGeometry(.42,.74,.91,56,1,true),linen,lx,3.04,-1.32);
  shadeMesh.material=new T.MeshBasicMaterial({map:linen,side:T.DoubleSide});
  for(const [y,r] of [[2.58,.74],[3.5,.42]])disc(lx,y,-1.32,r,.042,brass).rotation.x=0;
  disc(lx,1.95,-1.32,.06,1.72,brass).rotation.x=0;
  for(let j=0;j<24;j++)disc(lx+.36,2.58-j*.028,-1.22,.015,.03,brass);
  glow(lx,2.94,-.65,2.55);
  // A framed print breaks up the narrow acoustic panels.
  const print=paint(384,512,c=>{
    art.finish(c,["#cfaf7d","#f2d7aa","#b79e73"]);
    c.fillStyle="#a73921";c.fillRect(14,14,356,484);
    c.fillStyle="#e2be7e";c.beginPath();c.arc(192,219,141,0,7);c.fill();
    c.fillStyle="#212326";c.beginPath();c.arc(192,226,102,0,7);c.fill();
    c.fillStyle="#dbb983";c.beginPath();c.arc(192,226,32,0,7);c.fill();
    art.label(c,"SATURDAY NIGHT",192,62,31,"#ffe2ac");
    art.label(c,"BLUES",192,435,96,"#fce2b7");
    art.label(c,"DOORS   8 PM    •    LIVE",192,476,23,"#fce2b7");art.wear(c,20000);
  });
  box(4.38,3.04,-1.96,1.7,2.18,.085,wood);
  box(4.38,3.04,-1.889,1.57,2.05,.028,print);
  lamp(4.78,3.24,-.8,0xffaa55,2,3);
  box(0,3.52,-2.12,1.93,.51,.23,black,.055);
  const signOff=type("O N   A I R","#421b15","#cc8e71","bold 83px Arial");
  const signOn=type("O N   A I R","#da1808","#fff0cd","bold 83px Arial");
  const sign=lit(0,3.52,-1.99,1.8,.39,signOff);
  const redGlow=glow(0,3.52,-1.95,1.6);
  const redLight=lamp(0,3.64,-1.87,0xff220c,0,1.5);
  function transport(active:boolean){
    rolling=active;
    redGlow.visible=active;
    redLight.intensity=active?2:0;
    (sign.material as T.MeshBasicMaterial).map=active?signOn:signOff;
  }
  transport(rolling);
  const table=art.walnut(true);
  box(0,-.22,0,15,.39,5.1,table);
  for(let i=0;i<3;i++)box(0,-.023,.36+i*.92,15,.003,.012,"#241510");
  // Worn record sleeves, tea rings and a spare soft pencil on the bench.
  const tea=paint(192,192,c=>{
    c.lineWidth=5;c.strokeStyle="#441b056b";c.beginPath();c.arc(94,96,80,.31,5.84);c.stroke();
    c.lineWidth=2;c.beginPath();c.arc(97,95,83,1,6.12);c.stroke();
  });
  const stain=lit(-3.64,-.016,1.46,.69,.69,tea);
  stain.rotation.x=-Math.PI/2;stain.material.transparent=true;stain.material.depthWrite=false;
  const cupX=-4.15,cupZ=1.34;
  const enamel="#b8ab8d";
  obj(new T.CylinderGeometry(.274,.248,.52,48),enamel,cupX,.247,cupZ);
  ring(cupX,.514,cupZ,.271,.016,"#203437").rotation.x=Math.PI/2;
  disc(cupX,.51,cupZ,.247,.006,"#241009").rotation.x=0;
  ring(cupX-.27,.27,cupZ,.158,.039,enamel);
  for(const h of [.09,.13,.443])disc(cupX,h,cupZ,.252+h*.05,.012,"#2e544e").rotation.x=0;
  const diner=paint(220,120,c=>{
    c.fillStyle=enamel;c.fillRect(0,0,220,120);
    c.strokeStyle="#2e544e";c.lineWidth=5;
    c.beginPath();c.ellipse(110,60,102,50,0,0,Math.PI*2);c.stroke();
    art.label(c,"DINER",110,78,48,"#2e544e");art.wear(c,2200);
  });
  obj(new T.CylinderGeometry(.266,.257,.192,32,1,true,-.23,1.38),diner,cupX,.269,cupZ);
  const notebook=paint(512,376,c=>{
    art.finish(c,["#ae9772","#f3dfb7","#d2bd96"]);
    for(let i=0;i<15;i++){c.fillStyle="#595d6e80";c.fillRect(0,35+i*24,512,2)}
    c.fillStyle="#8a241c";c.fillRect(56,0,2,376);
    c.font="italic bold 42px Georgia";c.fillStyle="#342518";c.fillText("Take 3",81,82);
    c.font="italic 31px Georgia";c.fillText("less room on the vocal",78,153);
    c.fillText("G    /    C     /    D7    /    G",76,226);
    c.fillText("hold last note...",80,321);art.wear(c,8700);
  });
  for(let i=0;i<3;i++)box(3.32,.001+i*.018,2.01,1.52,.018,1.04,i===0?"#24180f":ivory).rotation.y=.16+i*.022;
  const paper=obj(new T.PlaneGeometry(1.52,1.04),notebook,3.32,.051,2.01);
  paper.rotation.set(-Math.PI/2,.204,0,"YXZ");
  for(let i=0;i<14;i++)ring(2.58+.014*i,.067,1.69+.067*i,.049,.009,metal);
  const pencil=box(3.69,.09,2,.052,.051,1.04,"#c78622",.01);pencil.rotation.y=-.44;
  const nib=obj(new T.ConeGeometry(.033,.125,8),"#cca073",3.94,.09,1.47);
  nib.rotation.set(-Math.PI/2,-.44,0,"YXZ");

  box(0,.5,-1.32,11,1.05,1.2,black);
  box(0,1.05,-1.32,11,.1,1.3,wood);
  function ring(x:number,y:number,z:number,r:number,wire:number,f:Finish,parent?:T.Object3D){
    return obj(new T.TorusGeometry(r,wire,8,48),f,x,y,z,parent);
  }
  const cones=[art.cone(false),art.cone(pro)];
  for(const side of [-1,1]){
    const x=side*1.72;
    box(x,1.98,-1.15,1.27,1.8,.93,tier===0?wood:black,.08);
    box(x,1.98,-.68,1.18,1.72,.04,"#272321");
    for(const [y,r] of [[1.68,.505],[2.47,.236]]){
      disc(x,y,-.63,r,.07,black);
      ring(x,y,-.59,r*.93,.019,"#59544d");
      obj(new T.CircleGeometry(r*.89,48),cones[Number(y<2)],x,y,-.572);
      for(let k=0;k<6;k++)disc(x+r*.94*Math.cos(k*1.047),y+r*.94*Math.sin(k*1.047),-.56,.017,.021,metal);
    }
    box(x,1.127,-.627,.44,.066,.01,type("FIELD   MONITOR","#101212","#d7c496"));
  }
  // Recorder with machined spools and independently moving hubs.
  const meter=art.meter();
  const flange=art.reel();
  const deck=-3.31;
  const deckStart=scene.children.length;
  box(deck,1.16,.05,2.21,2.36,1.05,wood,.07);
  box(deck,1.16,.59,2.05,2.27,.1,pro?"#454845":"#998775",.035);
  box(deck,1.16,.646,2.04,2.26,.008,art.faceplate(pro));
  const reels:T.Group[]=[];
  for(const side of [-1,1]){
    const x=deck+side*.496;
    const wheel=new T.Group();scene.add(wheel);reels.push(wheel);wheel.position.set(x,1.785,.74);
    disc(0,0,0,.478,.14,black,wheel);
    obj(new T.CircleGeometry(.47,64),flange,0,0,.077,wheel);
    ring(0,0,.076,.463,.01,metal,wheel);
    disc(0,0,.109,.112,.063,black,wheel);
    ring(0,0,.14,.09,.009,metal,wheel);
    disc(0,0,.155,.048,.083,metal,wheel);
    for(let j=0;j<3;j++){
      const a=j*2.094;
      disc(Math.sin(a)*.073,Math.cos(a)*.073,.154,.013,.023,brass,wheel);
    }
    // Quarter-inch tape around the tension arm, over the guides and head block.
    const path=[[.86,1.77],[.881,1.214],[.795,1.082],[.506,1.016],[.38,1.08],[0,1.08]];
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i];
      box(deck+side*(a+u)/2,(b+v)/2,.729,Math.hypot(a-u,b-v),.018,.041,"#28150c").rotation.z=Math.atan2(v-b,side*(u-a));
    }
    disc(deck+side*.787,1.18,.717,.103,.136,metal);
    disc(deck+side*.787,1.18,.793,.067,.035,black);
    disc(deck+side*.787,1.18,.823,.031,.04,metal);
    disc(x,1.15,.69,.1,.12,black);disc(x,1.15,.76,.064,.045,metal);
    disc(deck+side*.8,.28,.74,.119,.15,black);
    disc(deck+side*.8,.28,.821,.098,.02,metal);
    box(deck+side*.8,.342,.835,.01,.066,.008,black);
    for(const x of [.631,.908])disc(deck+side*x,.923,.664,.02,.021,metal);
  }
  box(deck,1.13,.707,.72,.3,.15,black,.04);
  lit(deck,1.14,.79,.61,.12,type("S O U N D   •   4","#24221e",ivory));
  const needles:T.Mesh[]=[];
  box(deck,.921,.67,.402,.131,.02,type("0 3 1 7","#111111","#f5dec2","bold 90px monospace"));
  for(let i=0;i<2;i++){
    const x=deck+(i-.5)*.81;box(x,.687,.66,.8,.44,.06,black);
    lit(x,.687,.705,.718,.345,meter);
    const n=box(x,.515,.715,.012,.298,.008,black);n.geometry.translate(0,.149,0);needles.push(n);
  }
  for(let i=-3;i<=3;i++){
    const x=deck+i*.167;
    box(x,.28,.72,.155,.164,.12,i===3?"#992012":"#343432",.017);
    box(x,.287,.787,.14,.076,.008,type(["◀◀","▶▶","■","▶","II","◆","●"][i+3],i===3?"#a32318":"#292a26",ivory,"bold 94px Arial"));
  }
  // Turn the tape machine toward the operator.
  const deckAngle=.266;
  for(const m of scene.children.slice(deckStart)){
    m.position.x-=deck;
    m.position.applyAxisAngle(new T.Vector3(0,1,0),deckAngle);
    m.position.x+=deck;
    m.rotateOnWorldAxis(new T.Vector3(0,1,0),deckAngle);
  }

  // Hand-labelled channel strips and coloured gain knobs.
  const consoleStart=scene.children.length;
  const channels=[12,14,16,20,24][tier],width=3.57+tier*.157;

  box(0,.18,.6,width,.46,2.6,black);
  const surface=paint(1024,640,c=>{
    art.finish(c,pro?["#162027","#364854","#162027"]:["#222627","#4a5351","#252c2d"]);
    for(let i=0;i<channels;i++){
      const x=1024*(i+.5)/channels;
      c.fillStyle="#161616";c.fillRect(x-512/channels,0,3,640);
      c.fillRect(x-4,318,8,206);
      for(let j=0;j<4;j++){
        const y=48+j*57;
        c.beginPath();c.arc(x,y,18,-4,1);
        c.strokeStyle="#bcb9ab";c.lineWidth=2;c.stroke();
        c.fillStyle="#101315";c.fill();
      }
      art.label(c,"PAN",x,258,12,ivory);
      art.label(c,"SOLO",x,286,11,ivory);
      art.label(c,"MUTE",x,308,11,ivory);
      for(let j=0;j<5;j++)art.label(c,["10","5","0","5","20"][j],x-15,332+j*46,10,ivory);
      for(let j=0;j<13;j++){c.fillStyle="#dad4ba";c.fillRect(x+7,320+j*16,j%3===0?12:6,2)}
      c.fillStyle="#dacda5";c.fillRect(x-490/channels,556,985/channels,59);
      c.fillStyle="#25211b";c.font="bold 29px monospace";c.textAlign="center";c.fillText(String(i+1),x,599);
    }
  });
  const board=obj(new T.PlaneGeometry(width,2.6),surface,0,.436,.6);board.rotation.x=-Math.PI/2;
  for(const side of [-1,1])box(side*(width/2+.05),.24,.6,.13,.56,2.68,wood,.05);
  for(let i=0;i<channels;i++){
    const x=width*((i+.5)/channels-.5);
    for(let j=0;j<4;j++){
      const k=disc(x,.503,-.51+j*.24,Math.min(.079,width/channels*.36),.136,black);
      disc(x,.571,-.51+j*.24,Math.min(.071,width/channels*.325),.026,["#bc4930","#3e9693","#8c9dac","#e6dac3"][j]).rotation.x=0;
      k.rotation.x=0;
      box(x,.588,-.51+j*.24,.012,.008,.077,ivory).rotation.y=rnd()*4;
    }
    for(const side of [-1,1]){
      box(x+side*.043,.467,.44,.065,.049,.082,side===1&&i%4===0?"#ca4522":"#857f70",.008);
      box(x+side*.043,.467,.54,.065,.049,.082,side===1?black:"#bd8c4a",.01);
    }
    const z=.79+rnd()*.48;
    const capWidth=Math.min(.17,width/channels*.8);
    box(x,.465,z,capWidth+.014,.042,.192,black,.014);
    box(x,.525,z,capWidth,.08,.184,i===channels-1?"#992c1a":"#c7bca8",.016);
    for(let n=-2;n<=2;n++)box(x,.568,z+n*.031,capWidth*.93,.006,n===0?.018:.006,n===0?black:"#726957");
  }
  for(const m of scene.children.slice(consoleStart)){
    m.position.z-=1.9;m.position.applyAxisAngle(new T.Vector3(1,0,0),.132);
    m.position.z+=1.9;m.rotateOnWorldAxis(new T.Vector3(1,0,0),.132);
  }
  // The VU bridge sits behind the gain row on the raised rear rail.
  box(0,.82,-.776,2.13,.57,.18,black,.025);
  const panel=art.notes(room.title,digital);
  if(digital){
    box(0,1.68,-1.11,2.08,1.21,.5,black,.05);
    lit(0,1.69,-.84,1.92,1.03,panel);
  }else{
    box(0,1.62,-1.31,1.98,1.02,.56,black,.035);
    for(let i=0;i<9;i++)box(.84,1.24+i*.097,-.99,.195,.021,.028,metal);
    box(-.067,1.671,-.89,1.79,1.044,.038,panel).rotation.z=-.043;
    box(-.076,2.166,-.84,.391,.118,.054,metal,.017).rotation.z=-.043;
    ring(-.076,2.224,-.85,.07,.011,metal);
  }
  for(let i=0;i<4;i++){
    const x=i*.51-.76;box(x,1.025,-.787,.51,.331,.22,black);lit(x,1.032,-.669,.438,.222,meter);
  }
  // Cardioid grille on a weighted chrome desk stand.
  const mx=3.03;
  const micStart=scene.children.length;
  const base=disc(mx,.068,.65,.5,.17,black);base.rotation.x=0;
  const pole=disc(mx,1,.65,.045,1.95,metal);pole.rotation.x=0;
  for(const [y,r,h] of [[.135,.463,.062],[.18,.225,.038],[.252,.093,.14],[.89,.069,.1],[1.124,.112,.081]]){
    disc(mx,y,.65,r,h,y<.2?"#3a3836":metal).rotation.x=0;
  }
  const mesh=paint(256,384,c=>{
    art.finish(c,["#070909","#353837","#1a2021","#080808"]);
    for(let i=0;i<256;i+=6)for(let j=0;j<384;j+=5){
      c.fillStyle="#000";c.fillRect(i+(j%2)*3,j,4,4);
      c.fillStyle="#ffffff5a";c.fillRect(i+(j%2)*3,j,3,1);
    }
  });
  box(mx,1.94,.66,.83,1.38,.656,ribbon?"#29292b":metal,.28);
  box(mx,1.98,.946,.69,1.099,.095,mesh,.047);
  for(let i=0;i<14;i++){
    const y=1.48+i*.076;
    const w=.786-Math.pow(Math.abs(i-6.5)/6.5,4)*.164;
    box(mx,y,1.01,w,.034,.055,ribbon?brass:metal,.016);
  }
  box(mx,1.975,1.043,.075,1.145,.057,metal,.021);
  disc(mx,1.93,1.079,.103,.035,brass);disc(mx,1.93,1.104,.088,.025,"#561c13");
  obj(new T.CircleGeometry(.073,24),paint(100,100,c=>{
    c.fillStyle="#63170c";c.fillRect(0,0,100,100);art.label(c,"DS",50,67,47,ivory)
  }),mx,1.93,1.121);
  for(const side of [-1,1]){
    box(mx+side*.482,1.532,.66,.071,.81,.136,metal,.027);
    box(mx+side*.24,1.15,.66,.52,.07,.13,metal,.02);
    disc(mx+side*.489,1.91,.73,.089,.11,black);
    disc(mx+side*.489,1.91,.791,.063,.048,metal);
    box(mx+side*.489,1.91,.818,.077,.008,.012,black).rotation.z=.35;
  }
  for(const part of scene.children.slice(micStart)){
    const pivot=new T.Vector3(mx,0,.65),axis=new T.Vector3(0,1,0);
    part.position.sub(pivot).applyAxisAngle(axis,-.56).add(pivot);part.rotateOnWorldAxis(axis,-.56);
  }
  const cord=new T.CatmullRomCurve3([new T.Vector3(mx,1.32,.47),new T.Vector3(3.44,.11,.48),new T.Vector3(3.66,.055,1.14),new T.Vector3(3.02,.058,1.365),new T.Vector3(2.38,.06,1.61),new T.Vector3(2.31,.052,2.5),new T.Vector3(2.3,-1,2.74)]);
  obj(new T.TubeGeometry(cord,48,.031,7,false),black,0,0,0);
  const green=type("","#97cf83",black),amber=type("","#ffa433",black);
  // Record sleeves behind the mic and a stack of outboard gear in larger rooms.
  if(pro){
    for(let i=0;i<5;i++){
      const y=1.27+.32*i;
      box(3.57,y,-.93,2.08,.307,.74,black);
      const rack=paint(512,80,c=>{
        art.finish(c,i%2?["#313e3e","#566869","#192123"]:["#3a3431","#5d5853","#1e1916"],true);
        for(let n=0;n<6;n++){
          const x=n*64+48;
          c.strokeStyle="#dccdb2";c.beginPath();c.arc(x,42,22,2.3,7);c.stroke();
        }
        art.label(c,["LIMIT","COMP","DELAY","DRIVE","REVERB"][i],450,67,13,ivory);
      });
      box(3.57,y,-.547,2.07,.301,.018,rack);
      for(let j=0;j<6;j++){
        const x=2.73+j*.26;
        disc(x,y,-.5,.064,.123,black);
        box(x,y+.023,-.433,.01,.045,.008,ivory).rotation.z=rnd()*4;
      }
      for(let j=0;j<8;j++)lit(4.22+j*.033,y+.025,-.53,.021,.04,j<5?green:amber);
    }
  }else{
    for(let i=0;i<32;i++){
      const spine=paint(320,18,c=>{
        c.fillStyle=["#c2a87c","#7e4a25","#1a3538","#8d3022","#352a27","#ce9b51","#373839"][i%7];
        c.fillRect(0,0,320,18);art.label(c,["RIVER ROAD","LAST TRAIN","LIVE AT THE MILL","THE SESSIONS","HONKY TONK","MIDNIGHT","COUNTRY GOLD"][i%7]+"      /      LP  "+(221+i),153,14,12,i%7===0?black:ivory);
        c.fillStyle=ivory;c.fillRect(302,0,9,18);
      });
      const h=1.29+rnd()*.18;
      box(2.53+i*.062,1.1+h/2,-.999, .059,h,.83,black);
      obj(new T.PlaneGeometry(h,.055),spine,2.53+i*.062,1.1+h/2,-.577).rotation.z=Math.PI/2;
    }
  }
  // Contact shadows, grease-pencil tape and a scuffed patch bay.
  // Removable strips sit above the two patch rows.
  const patchLegend=paint(990,56,c=>{
    art.finish(c,["#917957","#cfbe94","#99805b"]);
    for(let i=0;i<14;i++){
      art.label(c,["L","R","AUX 1","AUX 2","ECHO","REV","MON","CUE","BUS 1","BUS 2","IN 1","IN 2","REC L","REC R"][i],36+i*70.5,38,18);
    }
    art.wear(c,3200);
  });
  box(3.616,.853,-.682,2.47,.13,.024,patchLegend);
  const shade=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,"#100600f5");g.addColorStop(.6,"#100600a8");g.addColorStop(1,"#10060000");
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function shadow(x:number,z:number,w:number,d:number){
    const plane=lit(x,-.018,z,w,d,shade);
    plane.rotation.x=-Math.PI/2;Object.assign(plane.material,{transparent:true,depthWrite:false});
  }
  shadow(cupX,cupZ,1.12,.91);shadow(3.32,2,2.25,1.57);
  shadow(deck,.28,3.9,2.55);shadow(mx,.73,2.13,1.84);shadow(0,.77,width*1.65,3.8);
  shadow(3.53,1.31,1.3,1.43);

  const strip=paint(1024,74,c=>{
    c.fillStyle="#cdb894";c.fillRect(0,0,1024,74);
    c.fillStyle="#302721";c.font="italic bold 34px Georgia";
    const names=["Vox","Gtr","Bass","Kick","Sn","OH","Keys","Room","FX","Echo","Harm","Pno","Bd","Hi","Rm","Aux","Rev","L","R","Kit","1","2","3","4"];
    const cell=1024/channels;
    for(let i=0;i<channels;i++){
      c.save();c.translate(i*cell+cell*.1,50);c.rotate(rnd()*.14-.07);c.fillText(names[i],0,0,cell*.84);c.restore();
    }
    for(let i=0;i<2800;i++){c.fillStyle="#4d321621";c.fillRect(rnd()*1024,rnd()*74,2,1)}
  });
  box(0,.216,1.951,width-.12,.214,.012,strip).rotation.x=.132;
  for(let i=0;i<14;i++){
    const x=2.49+i*.173;
    for(let j=0;j<2;j++){
      disc(x,.45+.23*j,-.695,.066,.066,brass);
      disc(x,.45+.23*j,-.651,.042,.023,black);
    }
  }
  for(let i=0;i<3;i++){
    const from=2.49+i*.173, to=4.74-i*.173;
    const color=["#9c3622","#294e55","#99521f"][i];
    for(const x of [from,to]){
      disc(x,.68,-.541,.047,.27,metal);
      disc(x,.68,-.406,.041,.09,color);
    }
    const wires=new T.CatmullRomCurve3([new T.Vector3(from,.68,-.37),new T.Vector3(from+.1,.32,-.12),
      new T.Vector3(3.7,.083+i*.093,-.04),new T.Vector3(to-.15,.27,-.14),new T.Vector3(to,.68,-.37)]);
    obj(new T.TubeGeometry(wires,32,.021,6,false),color,0,0,0);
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
  scene.traverse(o=>{if(o instanceof T.Mesh && o.material instanceof T.MeshPhongMaterial){o.castShadow=true;o.receiveShadow=true}});
  let raf=0,visible=true,previous=-100;
  const eye=new T.Vector3(0,3.22,8.54);
  camera.position.copy(eye);
  let angle=0;
  function frame(t:number){
    const move=camera.position.distanceToSquared(eye)>.00001;
    if(!visible||document.hidden)return;
    if(move||rolling&&!still)raf=requestAnimationFrame(frame);
    if(t-previous<32 && (move||rolling&&!still))return;
    const delta=previous<0?0:Math.min(120,t-previous);
    previous=t;
    camera.position.lerp(eye,still?1:.19);
    camera.lookAt(camera.position.x*.86,1.35-Math.max(0,camera.position.y-3.22)*.91,0);
    if(rolling&&!still)angle-=delta*.0016;
    reels.forEach((r,i)=>r.rotation.z=angle*(i?1.12:1)+i*.51);
    needles.forEach((n,i)=>n.rotation.set(0,deckAngle,rolling&&!still ? .35*Math.sin(i+t*.012)+.19*Math.sin(t*.032):.55,"YXZ"));
    renderer.render(scene,camera);
  }
  const start=()=>{cancelAnimationFrame(raf);previous=-100;raf=requestAnimationFrame(frame)};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});
  observer.observe(canvas);document.addEventListener("visibilitychange",start);start();
  return {
    run(active:boolean){
      if(active!==rolling){transport(active);start()}
    },
    focus(station?:Station){
      if(!station||still)eye.set(0,3.22,8.54);
      else if(station==="desk")eye.set(0,4.25,4.42);
      else eye.set(station==="mic"?3.7:-4.1,2.05,5.72);
      start();
    },
    dispose(){
      observer.disconnect();document.removeEventListener("visibilitychange",start);cancelAnimationFrame(raf);
      scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Sprite){o.geometry.dispose();o.material.dispose()}});
      mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());reflections.dispose();key.shadow.dispose();renderer.dispose();
    }
  };
}
