import * as T from "three";
import type {Kit} from "./StudioKit";
import type {Room} from "./ControlRoom";

export function transport(k:Kit,room:Room){
  const {scene,group,box,wire,panel,mesh,steel,black,brass,rubber,walnut,finish,ring,disc,art,luminous,screw}=k;
  const stand=group(scene,-1.365,0,-.098);stand.rotation.y=.53;
  const enamel=finish("#404746",.52,.4);
  for(const side of [-1,1]){
    box(stand,black,side*.314,.534,0,.044,1.05,.063,.006);
    box(stand,black,side*.321,.059,0,.053,.056,.501,.004);
    disc(stand,steel,side*.315,1.04,.041,.021,.009);
  }
  box(stand,enamel,0,.62,0,.59,.26,.39,.006);
  for(let n=0;n<3;n++){
    const y=.537+n*.083;
    box(stand,black,0,y,.197,.562,.073,.012,.003);
    for(let i=0;i<9;i++)disc(stand,i===8?steel:enamel,(i-4)*.056,y,.21,.018,.023);
  }
  const deck=group(stand,0,1.066,.006);deck.rotation.x=-.214;
  box(deck,black,0,0,-.039,.627,.646,.257,.012);
  for(const side of [-1,1])box(deck,walnut,side*.305,0,-.018,.029,.65,.255,.009);
  box(deck,steel,0,0,.09,.58,.627,.009,.004);
  panel(deck,finish("#e6e5df",.47,.39,art.faceplate(room.tier>2)),0,0,.095,.572,.619);
  const reels:T.Group[]=[],meterArms:T.Group[]=[];
  const aluminum=k.grain(finish("#b5b7b6",.294,.86),.009,true);
  const spool=new T.Shape();
  spool.absarc(0,0,.136,0,Math.PI*2,false);
  for(let j=0;j<3;j++){
    const slot=new T.Path(),a=j*Math.PI*2/3;
    const polar=(r:number,b:number)=>new T.Vector2(r*Math.cos(a+b),r*Math.sin(a+b));
    const points=[polar(.065,-.2),polar(.105,-.53),polar(.119,-.45),polar(.122,0),polar(.119,.45),polar(.105,.53),polar(.065,.2),polar(.063,0)];
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(v.x,v.y,0)),true);
    slot.setFromPoints(curve.getPoints(48).map(v=>new T.Vector2(v.x,v.y)));spool.holes.push(slot);
  }
  for(const side of [-1,1]){
    const x=side*.143;
    const wheel=group(deck,x,.161,.111,true);reels.push(wheel);
    disc(wheel,black,0,0,0,.134,.009);
    disc(wheel,"#3d2920",0,0,.011,side===1?.085:.118,.016);
    for(let i=0;i<9;i++)ring(wheel,"#231b18",0,0,.019,.065+i*(side===1?.002:.006),.0006);
    mesh(wheel,new T.ExtrudeGeometry(spool,{depth:.0018,bevelSize:.0006,bevelThickness:.0006,bevelSegments:1,curveSegments:40}),aluminum,0,0,.024);
    ring(wheel,steel,0,0,.026,.132,.0014);
    disc(wheel,black,0,0,.033,.049,.013);
    disc(wheel,steel,0,0,.042,.034,.007);
    disc(wheel,rubber,0,0,.049,.025,.01);
    for(let n=0;n<3;n++){
      const a=2.094*n;
      box(wheel,black,.031*Math.sin(a),.031*Math.cos(a),.047,.014,.028,.014,.003).rotation.z=-a;
      screw(wheel,.043*Math.sin(a+1),.043*Math.cos(a+1),.041);
    }
    for(const [u,v,r] of [[.248,-.012,.023],[.171,-.056,.019],[.114,-.054,.025]]){
      disc(deck,rubber,u*side,v,.114,r,.036);
      disc(deck,steel,u*side,v,.134,r*.8,.006);screw(deck,u*side,v,.138);
    }
    const track=[[side===1?.227:.26,.171],[.272,-.013],[.262,-.032],[.174,-.075],[.111,-.079],[.082,-.052],[0,-.052]];
    for(let i=1;i<track.length;i++){
      const [a,b]=track[i-1],[u,v]=track[i];
      box(deck,"#352019",side*(u+a)/2,(v+b)/2,.122,Math.hypot(a-u,b-v),.002,.012).rotation.z=Math.atan2(v-b,side*(u-a));
    }
    for(const y of [-.298,.289])screw(deck,.276*side,y,.096);
    disc(deck,black,side*.222,-.236,.116,.031,.041);
    disc(deck,steel,side*.222,-.236,.139,.025,.008);
    box(deck,black,side*.222,-.22,.145,.002,.015,.002);
    box(deck,black,side*.116,-.157,.102,.192,.092,.014);
    panel(deck,luminous("#ffe4ba",1.33,art.meter()),side*.116,-.157,.11,.177,.078);
    const needle=group(deck,side*.116,-.194,.112,true);
    box(needle,black,0,.035,0,.0015,.07,.001);
    meterArms.push(needle);
  }
  box(deck,enamel,0,-.041,.126,.17,.079,.069,.008);
  box(deck,steel,0,-.034,.163,.138,.006,.004);
  const legends=k.paint(512,72,c=>{
    c.fillStyle="#141617";c.fillRect(0,0,512,72);
    ["REW","FWD","STOP","PLAY","REC"].forEach((v,i)=>art.label(c,v,51+i*102,45,24,"#eddfc5"));
  });
  panel(deck,finish("#ffffff",.55,.1,legends),0,-.279,.099,.257,.034);
  for(let j=-2;j<=2;j++){
    box(deck,j===2?"#9c3726":steel,j*.051,-.247,.113,.043,.036,.029,.004);
    if(j===2)disc(deck,"#491607",j*.051,-.246,.13,.006,.002);
    else if(j===0)box(deck,black,0,-.246,.13,.011,.011,.002);
    else for(let i=0;i<(j<0?2:1);i++){
      const icon=mesh(deck,new T.CircleGeometry(.007,3),black,j*.051+(j<0?i*.011-.005:0),-.246,.13);
      icon.rotation.z=j===-2?Math.PI:0;
    }
  }
  wire(stand,black,.006,[[-.18,.66,-.199],[-.29,.32,-.225],[-.38,.054,-.26],[-.71,.012,-.21]]);
  return {reels,needles:meterArms};
}

export function microphone(k:Kit,ribbon:boolean){
  const {scene,box,wire,cylinder,group,disc,steel,black,brass,chrome,ring,finish,mesh}=k;
  // Overhead suspension keeps the microphone isolated from console vibration.
  const boom=group(scene,1.019,1.505,.342);
  const housing=ribbon?finish("#3c4140",.34,.73):steel;
  const nickel=ribbon?brass:chrome;
  const mic=group(boom);mic.rotation.set(-.08,-.61,.128);
  const body=new T.LatheGeometry([[0,-.074],[.027,-.073],[.031,-.069],[.032,.026],[.031,.031],[.029,.037],[.026,.041],[0,.041]].map(([x,y])=>new T.Vector2(x,y)),48);
  mesh(mic,body,housing,0,-.014,0);
  cylinder(mic,black,0,.041,0,.017,.04);
  cylinder(mic,nickel,0,.068,0,.012,.027);
  const weave=k.paint(256,256,c=>{
    c.fillStyle="#242628";c.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=6)for(let x=0;x<256;x+=6){
      c.fillStyle="#d7d5cd";c.fillRect(x+(y%12)/2,y,4,2);c.fillStyle="#a4a5a2";c.fillRect(x,y,2,5);
    }
  });
  weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(2,1.5);
  const basket=finish("#eee9df",.42,.4,weave);basket.bumpMap=weave;basket.bumpScale=.0015;
  const basketMesh=mesh(mic,new T.CapsuleGeometry(.034,.057,12,48),basket,0,-.136,0);basketMesh.scale.z=.79;
  // Use cylindrical coordinates along the basket's straight section.
  const coords=basketMesh.geometry.getAttribute("position");
  const uv=basketMesh.geometry.getAttribute("uv");
  for(let i=0;i<coords.count;i++)uv.setY(i,coords.getY(i)/.126+.5);
  for(const y of [-.082,-.173]){
    ring(mic,nickel,0,y,0,.034,.002).rotation.x=Math.PI/2;
  }
  wire(mic,nickel,.002,[[-.034,-.081,0],[-.034,-.164,0],[-.025,-.188,0],[0,-.199,0],[.025,-.188,0],[.034,-.164,0],[.034,-.081,0]]);
  disc(mic,brass,0,-.047,.032,.009,.002);disc(mic,"#5d2422",0,-.047,.034,.007,.001);
  for(const y of [.012,-.045]){
    ring(mic,steel,0,y,0,.073,.0023).rotation.x=Math.PI/2;
    ring(mic,nickel,0,y,0,.035,.002).rotation.x=Math.PI/2;
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const rib=group(mic);rib.rotation.y=a;
    cylinder(rib,black,0,-.017,.073,.002,.059);
    for(const dir of [-1,1]){
      wire(rib,"#434447",.0011,[[0,.013,.073],[dir*.024,-.044,.026],[dir*.05,.012,.052]]);
    }
  }
  wire(boom,chrome,.009,[[.074,-.02,-.019],[.098,-.02,-.014],[.14,.023,-.016],[.57,.338,.002]]);
  wire(boom,black,.004,[[0,.073,0],[-.017,.152,0],[.06,.193,0],[.181,.074,-.011],[.285,.124,-.021],[.64,.39,.012]]);
  disc(boom,black,.111,-.011,0,.021,.039);disc(boom,steel,.111,-.011,.023,.011,.009);
}
