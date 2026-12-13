import * as T from "three";
import type {Kit} from "./StudioKit";
import type {Room} from "./ControlRoom";

export function desk(k:Kit, room:Room){
  const {scene,group,box,panel,cylinder,disc,finish,paint,art,black,steel,rubber,fabric,walnut,leather,random,luminous,screw}=k;
  const count=[16,20,24,28,32][room.tier];
  const pitch=1.58/count, master=.314, width=1.58+master;
  const chassis=finish("#344149",.46,.42);
  const face=finish("#6e7878",.49,.4);
  const ivory=finish("#ddd8c5",.48);
  const bus=finish("#284859",.42,.3);
  const oxblood=finish("#893c30",.48),grey=finish("#8b979b",.46);
  const green=luminous("#abc97b",1.22),red=luminous("#f58147",1.7);
  const furniture=group(scene);
  // A raked modular frame with flush inserts and a padded bolster.
  box(furniture,black,0,.56,.04,width,.39,1.11,.026);
  box(furniture,walnut,0,.633,.588,width+.09,.216,.056,.01);
  for(const side of [-1,1]){
    box(furniture,walnut,side*.766,.325,.038,.37,.65,1.08,.014);
    box(furniture,black,side*.766,.35,.582,.321,.491,.021,.008);
    for(let i=0;i<5;i++)box(furniture,rubber,side*.766,.524-i*.023,.594,.257,.012,.008);
  }
  const deck=group(furniture,0,.826,.025);deck.rotation.x=.173;
  box(deck,black,0,-.086,0,width+.015,.163,1.096,.016);
  for(const side of [-1,1]){
    box(deck,walnut,side*(width/2+.03),-.07,-.024,.069,.199,1.17,.014);
    box(deck,steel,side*(width/2+.001),.006,-.024,.006,.022,1.119);
    box(deck,walnut,side*(width/2+.03),.108,-.515,.069,.208,.193,.014);
  }
  box(deck,leather,0,.006,.558,width+.094,.082,.133,.036);
  box(deck,"#685746",0,.043,.534,width+.082,.003,.003);
  // Each bank shares a silkscreen and varies its switch state and pot settings.
  const silkscreen=paint(156,1536,c=>{
    art.finish(c,["#656f71","#8a9392","#717b7c"]);
    c.fillStyle="#34474d";c.fillRect(0,0,156,802);
    c.fillStyle="#1c2326";c.fillRect(0,0,4,1536);
    for(let j=0;j<6;j++){
      const y=92+j*116;
      art.label(c,["GAIN","12 kHz","3.2 kHz","110 Hz","AUX","PAN"][j],78,y+65,16,"#e4e0d0");
      for(let l=-5;l<=5;l++){
        c.save();c.translate(78,y);c.rotate(l*.46);
        c.fillStyle="#e3ded2";c.fillRect(-1,-48,3,l%5?6:12);c.restore();
      }
    }
    art.label(c,"CUT       SOLO",78,892,15);
    c.fillStyle="#121a1f";c.fillRect(72,941,12,440);
    for(let j=0;j<=20;j++){
      c.fillStyle="#ece5d1";c.fillRect(94,949+j*21,j%4?14:24,3);
      if(j%4===0)art.label(c,["10","5","0","5","15","∞"][j/4],43,956+j*21,23,"#e1ded0");
    }
    art.wear(c,5000);
  });
  const printed=finish("#fff",.51,.25,silkscreen);
  const faderColors=[oxblood,bus,bus,grey,grey,black];
  const y=.011;
  const stripZ=(px:number)=>-.433+px/1536*.928;
  const split=Math.floor(count*.67);
  for(let i=0;i<count;i++){
    const x=-width/2+(i+.5)*pitch+(i>=split?master:0);
    panel(deck,printed,x,y,.031,pitch-.001,.928).rotation.x=-Math.PI/2;
    for(let j=0;j<6;j++){
      const z=stripZ(92+j*116),r=Math.min(.0195,pitch*.29);
      cylinder(deck,rubber,x,.02,z,r+.002,.018);
      cylinder(deck,faderColors[j],x,.039,z,r,.032,r*.82,16);
      const angle=(random()-.5)*(j===5?.6:3.9);
      box(deck,ivory,x+.41*r*Math.sin(angle),.0556,z+.41*r*Math.cos(angle),.002,.0016,r*.83).rotation.y=angle;
    }
    for(const side of [-1,1]){
      const on=random()<.17;
      box(deck,black,x+side*pitch*.186,.015,.076,pitch*.32,.01,.026);
      box(deck,on?(side===1?green:red):side===1?grey:oxblood,x+side*pitch*.186,.021,.076,pitch*.251,.012,.021);
    }
    const z=.197+random()*.108+(i%7===0?.088:0);
    const cap=Math.min(.039,pitch*.82);
    box(deck,rubber,x,.024,z,cap*.81,.021,.038);
    box(deck,i===count-1?oxblood:ivory,x,.036,z,cap,.018,.045,.005);
    box(deck,black,x,.0455,z,cap*.96,.002,.003);
    for(const t of [-1,1])box(deck,grey,x,.0455,z+.013*t,cap*.94,.001,.001);
  }
  const center=-width/2+split*pitch+master/2;
  box(deck,chassis,center,.001,.018,master-.006,.024,.95,.004);
  for(let i=0;i<3;i++){
    const x=center+(i-1)*.086;
    for(let j=0;j<4;j++){
      cylinder(deck,black,x,.026,-.36+j*.078,.03,.03);
      cylinder(deck,j===3?grey:steel,x,.048,-.36+j*.078,.024,.02);
      box(deck,black,x,.059,-.37+j*.078,.002,.002,.02);
    }
    for(let j=0;j<5;j++)for(let n=0;n<3;n++){
      box(deck,j===2&&n===i?red:j===4?oxblood:j%2?ivory:grey,x+(n-1)*.025,.023,-.04+j*.033,.021,.016,.026);
    }
  }
  cylinder(deck,black,center,.034,.231,.075,.048);
  cylinder(deck,steel,center,.067,.231,.06,.024,.055,40);
  box(deck,black,center,.08,.197,.004,.001,.035);
  for(const side of [-1,1]){
    const x=center+side*.112;
    box(deck,rubber,x,.014,.282,.008,.006,.274);
    box(deck,oxblood,x,.039,.235,.046,.048,.055,.006);
    box(deck,ivory,x,.064,.235,.045,.002,.005);
  }
  const trackNames=["KICK","SN","HAT","TOM","OH L","OH R","BASS","GTR","AC","STEEL","KEYS","PIANO","LD","DBL","BVs","ROOM"];
  for(const [n,start] of [[split,0],[count-split,split]]){
    const tape=paint(n*96,58,c=>{
      art.finish(c,["#bbaf92","#ded3b5","#d3c5a8"]);
      for(let i=0;i<n;i++){
        c.save();c.translate(i*96+48,39);c.rotate((random()-.5)*.1);
        c.font="italic 27px Georgia";c.fillStyle="#263644";c.textAlign="center";
        c.fillText(trackNames[start+i]??String(start+i+1),0,0,87);c.restore();
      }
      art.wear(c,2600);
    });
    panel(deck,finish("#ffffff",.9,0,tape),-width/2+(start+n/2)*pitch+(start?master:0),.012,.444,n*pitch-.006,.038).rotation.x=-Math.PI/2;
  }
  // A continuous recessed meter bridge. Two of its meters follow the tape transport.
  const bridge=group(furniture,0,1.005,-.436);bridge.rotation.x=-.163;
  box(bridge,black,0,0,0,width,.222,.184,.009);
  box(bridge,chassis,0,0,.09,width-.026,.186,.013);
  const meter=luminous("#ffefdb",1.45,art.meter());
  const needles=[];
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.181;
    box(bridge,rubber,x,.019,.102,.17,.109,.024,.006);
    panel(bridge,meter,x,.019,.115,.149,.078);
    const needle=group(bridge,x,-.018,.116,true);
    box(needle,black,0,.032,0,.0019,.064,.001);
    needles.push(needle);
    for(let j=0;j<4;j++)box(bridge,j===1&&i%3===0?green:black,x-.042+j*.028,-.056,.099,.015,.009,.006);
  }
  for(const side of [-1,1])screw(bridge,side*.924,.06,.097);
  box(bridge,walnut,0,.114,.002,width+.009,.019,.212,.005);
  // Nearfields on isolation wedges, toed in towards the engineer.
  const cone=finish("#ededed",.8,.02,art.cone(room.tier>=2));
  const tweeter=finish("#d6d6d6",.51,.11,art.cone(false));
  for(const side of [-1,1]){
    const m=group(scene,side*.716,1.145,-.645);m.rotation.y=-side*.267;
    box(m,black,0,-.241,0,.19,.45,.15);
    box(m,rubber,0,0,0,.304,.052,.264,.012);
    box(m,room.tier===0?walnut:black,0,.169,-.018,.358,.297,.277,.017);
    box(m,room.tier===0&&room.garage?black:fabric,0,.172,.119,.332,.266,.011,.009);
    for(const [x,r] of [[side*.061,.089],[-side*.097,.038]]){
      disc(m,rubber,x,.174,.13,r+.011,.013);
      disc(m,face,x,.174,.137,r,.003);
      k.mesh(m,new T.CircleGeometry(r*.958,48),r>.05?cone:tweeter,x,.174,.14);
      for(let a=0;a<4;a++){
        const angle=.785+a*Math.PI/2;
        disc(m,black,x+(r+.005)*Math.cos(angle),.174+(r+.005)*Math.sin(angle),.138,.003,.003);
      }
    }
  }
  const log=group(scene,-.066,1.218,-.54);log.rotation.x=-.32;
  const card=art.notes(room.title,room.digital);
  box(log,room.digital?black:leather,0,0,0,.35,.2,.014,.006);
  panel(log,room.digital?luminous("#eefaff",1.1,card):finish("#fff",.9,0,card),0,0,.008,.334,.182);
  if(!room.digital)box(log,steel,0,.088,.012,.063,.021,.009,.003);
  return needles;
}
