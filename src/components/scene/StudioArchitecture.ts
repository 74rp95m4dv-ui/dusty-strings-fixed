import * as T from "three";
import type {Kit} from "./StudioKit";
import type {Room} from "./ControlRoom";

// The partition is open behind the glass. The piano, floor and acoustic panels
// stay in place as the operator moves between equipment.
export function architecture(k:Kit,room:Room){
  const {scene,group,finish,luminous,box,mesh,disc,cylinder,wire,bulb,panel,walnut,brass,steel,black,fabric,leather,art,random}=k;
  const dark=finish("#17181a",.74), linen=finish("#857f70",.9), teal=finish("#334747",.85);
  const oak=finish("#9e8b75",.57,.04,art.walnut(false));
  const ivory=luminous("#fff1cb",2.6);
  const partition=group(scene,-.55,0,-1.83);
  const w=room.tier>=2?3.85:room.garage?2.45:3.24;
  box(scene,teal,0,-.04,-.5,12,.08,6);
  box(scene,dark,0,3,-2,12,.1,12);
  box(partition,teal,0,.431,0,12,.86,.22);
  box(partition,teal,0,2.74,0,12,.72,.22);
  for(const side of [-1,1]){
    box(partition,room.garage?linen:teal,side*(w/2+2.5),1.62,0,5,1.55,.23);
    box(partition,walnut,side*(w/2+.03),1.62,0,.087,1.64,.36,.007);
    box(partition,black,side*(w/2-.025),1.62,0,.043,1.52,.18);
    for(let i=0;i<8;i++){
      const x=side*(w/2+.285+i*.48);
      box(partition,fabric,x,1.66,.154,.452,2.08,.109,.018);
      box(partition,walnut,x+.236,1.66,.196,.017,2.08,.051);
    }
    box(scene,dark,side*3.01,1.49,.07,.16,3,3.91);
  }
  for(const y of [.86,2.385])box(partition,walnut,0,y,.043,w+.152,.097,.446,.008);
  box(partition,black,0,.928,.018,w,.047,.207);
  const glass=finish("#a6bdcb",.13,.33);
  glass.transparent=true;glass.opacity=.166;glass.depthWrite=false;
  panel(partition,glass,0,1.637,-.025,w-.07,1.484).rotation.x=-.046;
  // Thin mullions and a second gasket give the control-room glass depth.
  box(partition,steel,0,.956,.009,w,.009,.046);
  box(partition,black,0,2.304,.015,w,.012,.109);
  const shine=luminous("#abc9da");
  shine.transparent=true;shine.opacity=.048;shine.depthWrite=false;
  panel(partition,shine,-w*.245,1.62,.024,.36,1.28).rotation.z=-.22;
  panel(partition,shine,-w*.18,1.62,.024,.028,1.28).rotation.z=-.22;
  // A few low-contrast meter reflections in the double glazing.
  const bounce=luminous("#f5d29b");bounce.transparent=true;bounce.opacity=.045;bounce.depthWrite=false;
  for(let i=0;i<9;i++)panel(partition,bounce,-.71+i*.182,1.12,.012,.139,.051);
  const back=group(scene,-1.08,0,-4.45);
  box(back,oak,0,-.03,0,12,.06,5.12);
  box(back,dark,0,1.56,-2.45,13,3.12,.21);
  for(let i=-9;i<10;i++){
    const x=i*.58;
    box(back,room.garage?teal:i%4===0?teal:linen,x,1.7,-2.26,.542,2.08,.15,.017);
    box(back,walnut,x,.33,-2.16,.576,.642,.21);
    if(i%4===0)for(let j=-3;j<=3;j++)box(back,oak,x+j*.074,1.71,-2.157,.032,2.02,.052);
    box(back,walnut,x,.853,-2.092,.579,.036,.084);
  }
  for(const side of [-1,1]){
    box(back,teal,side*3.38,1.54,0,.25,3.08,5);
    for(let i=0;i<24;i++)box(back,oak,side*3.2,1.5,i*.191-2.27,.12,2.9,.061);
    box(back,walnut,side*2.05,1.87,-2.07,.072,.9,.09);
    box(back,ivory,side*2.05,1.87,-2,.043,.68,.053);
    bulb(back,side*2.05,1.84,-1.72,0xffc380,1.82,3.31);
  }

  // Baby grand. Curved bent rim, prop, raised lid and a cutaway keybed.
  const piano=group(back,-.848,0,.12);piano.rotation.y=.29;
  const lacquer=finish("#11181b",.43,.12);
  const rim=new T.Shape();
  rim.moveTo(-.72,.4);rim.lineTo(.72,.4);rim.lineTo(.72,-.19);
  rim.bezierCurveTo(.72,-.84,.13,-.49,.03,-1.09);
  rim.bezierCurveTo(-.04,-1.59,-.72,-1.59,-.72,-1.08);
  rim.closePath();
  for(const [height,d] of [[.933,.256],[.97,.032]]){
    const pivot=group(piano,-.72,height,0);
    if(d<.1)pivot.rotation.z=.46;
    const slab=mesh(pivot,new T.ExtrudeGeometry(rim,{depth:d,bevelThickness:.007,bevelSize:.006,bevelSegments:2}),lacquer,.72,0,0);
    slab.rotation.x=Math.PI/2;
  }
  box(piano,lacquer,0,.703,.53,1.43,.087,.29,.011);
  box(piano,brass,0,.787,.409,1.38,.011,.013);
  for(let i=0;i<46;i++){
    box(piano,"#e3dcc6",i*.029-.654,.756,.53,.028,.022,.216);
    if(![2,6].includes(i%7))box(piano,black,i*.029-.641,.774,.49,.014,.021,.135);
  }
  box(piano,brass,.343,1.166,-.077,.019,.565,.022).rotation.z=-.126;
  for(let i=0;i<8;i++)box(piano,brass,i*.124-.424,.947,-.018,.006,.009,.722);
  box(piano,black,0,.992,.285,.562,.094,.031).rotation.x=-.27;
  box(piano,linen,-.116,1.059,.298,.177,.202,.007).rotation.x=-.26;
  box(piano,linen,.066,1.059,.298,.179,.202,.007).rotation.x=-.26;
  for(const x of [-.62,.62])box(piano,black,x,.358,.39,.073,.7,.076);
  box(piano,leather,0,.471,.96,.804,.11,.35,.036);
  for(const x of [-.342,.342])box(piano,black,x,.216,.96,.047,.43,.044);

  const vocal=group(back,.924,0,.22);
  cylinder(vocal,steel,0,.743,0,.011,1.48);
  cylinder(vocal,black,0,1.42,0,.022,.086);
  box(vocal,steel,-.213,1.541,0,.699,.012,.018).rotation.z=-.41;
  cylinder(vocal,steel,-.521,1.549,0,.035,.207);
  disc(vocal,black,-.442,1.532,.074,.084,.012);
  wire(vocal,black,.006,[[-.521,1.65,0],[-.402,1.734,0],[-.134,1.52,0],[.029,1.38,0],[.046,.46,0]]);
  bulb(back,-.23,2.04,.82,0xffdfaf,3.4,3.5);
  bulb(back,.34,1.48,1.36,0x91b8de,1.22,2.82);

  // Absorption on the side return, and a shelf for the current reels.
  for(let i=0;i<7;i++){
    const z=-1.49+.47*i;
    for(const side of [-1,1]){
      box(scene,fabric,side*2.899,1.63,z,.092,1.97,.444,.012);
      box(scene,oak,side*2.847,1.64,z+.228,.055,1.97,.015);
    }
  }
  const shelf=group(scene,-2.664,0,-.524);shelf.rotation.y=Math.PI/2;
  box(shelf,walnut,0,.75,0,1.84,.079,.384,.012);
  box(shelf,black,0,.378,0,1.75,.741,.333);
  for(let i=0;i<18;i++){
    const x=i*.047-.795;
    const card=i%5===0?teal:i%6===0?oak:linen;
    box(shelf,card,x,.952,.006,.045,.329,.31,.003);
    box(shelf,i%5===0?linen:teal,x,1.057,.162,.044,.035,.003);
    box(shelf,linen,x,.932,.163,.028,.154,.003);
  }
  bulb(scene,-2.119,1.721,.086,0xffd69e,.72,1.78);
  // Floor lamp, set back from the transport to leave its controls in shadow.
  const practical=group(scene,-2.04,0,-1.16);
  cylinder(practical,brass,0,.804,0,.012,1.605);
  const parchment=k.paint(256,256,c=>{
    art.finish(c,["#915e3a","#ffdda6","#fff3cc","#efc487","#9a6235"],true);
    for(let i=0;i<128;i++){
      c.fillStyle=random()<.5?"#552e1026":"#ffffec22";
      c.fillRect(i*2,0,1,256);
    }
  });
  const shade=luminous("#fff0d5",1.6,parchment);shade.side=T.DoubleSide;
  mesh(practical,new T.CylinderGeometry(.143,.21,.289,48,1,true),shade,0,1.603,0);
  for(const [r,y] of [[.211,1.459],[.145,1.748]])cylinder(practical,brass,0,y,0,r,.006);
  bulb(practical,0,1.446,.082,0xffc283,1.08,1.82);
  // Low side rack, with a different patch layout for each studio level.
  const rack=group(scene,1.393,0,-.64);rack.rotation.y=-.48;
  const cases=room.tier+3;
  box(rack,walnut,0,.64,0,.586,1.28,.56,.018);
  box(rack,black,0,.662,.28,.536,1.168,.017);
  const led=luminous("#e79742",2);
  for(let i=0;i<cases;i++){
    const y=1.17-i*.123;
    box(rack,i%3===1?steel:black,0,y,.298,.515,.119,.019);
    for(let j=0;j<6;j++){
      disc(rack,j%3===1?steel:dark,-.215+.049*j,y,.321,.016,.025);
    }
    if(i%2===0)panel(rack,luminous("#ffdfc2",1,art.meter()),.119,y,.312,.131,.068);
    else for(let j=0;j<12;j++)panel(rack,j<6?led:dark,.052+j*.013,y,.312,.008,.018);
  }
  bulb(rack,-.13,1.68,.48,0xffd194,.872,1.7);
  // A perforated blanking plate fills unpopulated rack space.
  const lower=1.1-cases*.123;
  if(lower>.18){
    box(rack,fabric,0,lower/2+.07,.299,.507,lower-.134,.018);
    for(let j=0;j<6;j++)box(rack,dark,0,lower-.06-j*.026,.314,.39,.009,.012);
  }
  for(let i=0;i<cases;i++)for(const x of [-.245,.245])k.screw(rack,x,1.17-i*.123,.309);
  const rec=luminous("#ff5734",2);
  box(partition,black,w/2+.346,1.696,.258,.341,.128,.07,.011);
  const legend=k.paint(392,96,c=>{
    c.fillStyle="#370e08";c.fillRect(0,0,392,96);art.label(c,"ON AIR",196,73,66,"#fff4df");
  });
  rec.map=legend;
  panel(partition,rec,w/2+.346,1.696,.296,.29,.073);
  return (on:boolean)=>{rec.color.set(on?"#ff461e":"#451e19").multiplyScalar(on?2:1)};
}
