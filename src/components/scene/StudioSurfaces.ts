import type { CanvasTexture } from "three";

type Pen = CanvasRenderingContext2D;
type Paint = (w:number,h:number,draw:(c:Pen)=>void)=>CanvasTexture;

// All legends are drawn at instrument scale. The same artwork holds up at
// the three inspection positions without a network font or texture request.
export function studioSurfaces(paint:Paint, random:()=>number) {
  function wear(c:Pen,count:number) {
    for(let i=0;i<count/3;i++){
      c.fillStyle=random()<.55?"#1d0d0844":"#fff9ed38";
      c.fillRect(random()*c.canvas.width,random()*c.canvas.height,random()*1.8,.8);
    }
  }
  function label(c:Pen,text:string,x:number,y:number,size:number,color="#231e1c",width=600) {
    c.fillStyle=color;c.font="bold "+size+"px Arial";c.textAlign="center";c.fillText(text,x,y,width);
  }
  function finish(c:Pen,colors:string[],vertical=false){
    const {width:w,height:h}=c.canvas;
    const g=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));
    c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  function walnut(dark:boolean){
    return paint(1024,512,c=>{
      finish(c,dark?["#321e16","#704730","#4c2719"]:["#6e391e","#97542b","#5a2b18"],true);
      for(let i=0;i<950;i++){
        const x=random()*1024,y=random()*512;
        c.beginPath();c.lineWidth=.35+random()*2;
        c.strokeStyle=random()<.5?"#ffcc7a23":"#1905014b";
        for(let k=x-470;k<x+300;k+=12){
          c.lineTo(k,y+7*Math.sin(k*.008+y*.04)+4*Math.cos(y*.13+k*.019)+random()*.8);
        }
        c.stroke();
      }
      wear(c,24000);
    });
  }
  function reel(){
    return paint(512,512,c=>{
      const g=c.createConicGradient(.31,256,256);
      const stops=["#706961","#fbf7e9","#aaa59b","#57524c","#ded8ca","#fff6de","#777675","#4b5153","#b9b8b3","#e3d1b3","#706961"];
      stops.forEach((color,i)=>g.addColorStop(i/10,color));
      c.fillStyle=g;c.fillRect(0,0,512,512);
      for(let i=0;i<400;i++){
        c.strokeStyle=i%2?"#221b141c":"#ffffed2a";c.lineWidth=.65;
        c.beginPath();c.arc(256,256,random()*256,0,Math.PI*2);c.stroke();
      }
      c.translate(256,256);
      for(let i=0;i<3;i++){
        c.rotate(2*Math.PI/3);
        c.beginPath();c.arc(0,0,217,-2.16,-.98);
        c.quadraticCurveTo(148,-162,62,-91);
        c.quadraticCurveTo(0,-38,-62,-91);
        c.quadraticCurveTo(-148,-162,-121,-180);c.closePath();
        c.fillStyle="#120f0c";c.fill();c.lineWidth=4;c.strokeStyle="#ddd7cc";c.stroke();
        c.save();c.clip();
        for(let r=70;r<187;r+=2){
          c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=r%4?"#48352c":"#281914";c.lineWidth=2;c.stroke();
        }
        c.restore();
        label(c,["OXIDE","1800 FT","DS • 7"][i],0,181,21);
        label(c,"◆",0,205,14);
        for(const r of [65,234,245,253]){
          c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle="#30271f88";c.lineWidth=2;c.stroke();
        }
      }
      c.resetTransform();wear(c,12000);
    });
  }
  function faceplate(pro:boolean){
    return paint(800,900,c=>{
      finish(c,pro?["#302f2b","#73726d","#373738"]:["#938574","#ddd4c2","#b0a99f","#d3c9b6","#978f80"]);
      for(let i=0;i<3200;i++){
        c.fillStyle=i%2?"#23161314":"#fffff719";c.fillRect(random()*800,random()*900,random()*350,1);
      }
      c.fillStyle="#141617";c.fillRect(0,513,800,387);
      c.strokeStyle="#c8b99488";c.strokeRect(20,531,760,342);
      for(const x of [206,594]){
        label(c,x===206?"1   •   LEFT":"2   •   RIGHT",x,390,12);
        label(c,x===206?"CH  1":"CH  2",x,742,13,"#dfd0ae");
      }
      for(const x of [88,712]){
        for(let i=0;i<=20;i++){
          c.save();c.translate(x,811);c.rotate((i-10)*.245);
          c.fillStyle="#e1d8c3";c.fillRect(-1,-64,2,i%2===0?10:5);c.restore();
        }
      }
      label(c,"STEREO   TAPE   RECORDER       •       MODEL   702",400,557,13,"#decaa5");
      label(c,"OUTPUT",88,867,11,ivory);label(c,"REC LEVEL",712,867,11,ivory);
      wear(c,38000);
    });
  }
  const ivory="#e3c997";
  function meter(){
    return paint(352,168,c=>{
      finish(c,["#995731","#f6c277","#ffe0a2","#ffe6ae","#b57340"],true);
      for(let i=0;i<=40;i++){
        c.save();c.translate(176,184);c.rotate((i-20)*.038);
        c.fillStyle=i>=30?"#a71c0b":"#2d211b";
        c.fillRect(-1,-146,2,i%5===0?20:10);
        if(i%5===0)label(c,["20","10","7","5","3","1","0","+1","+3"][i/5],0,-151,16,c.fillStyle);
        c.restore();
      }
      label(c,"V U",176,112,25);label(c,"D.S.  •  200 μA",176,137,11);
      c.fillStyle="#fff7cf45";c.beginPath();c.moveTo(0,0);c.lineTo(178,0);c.lineTo(0,76);c.fill();wear(c,2400);
    });
  }
  function cone(pale:boolean){
    return paint(384,384,c=>{
      const g=c.createRadialGradient(160,158,4,192,192,190);
      const shades=["#88847b","#2c2c2a","#0c0c0d",pale?"#928d7e":"#252423",pale?"#ddd9c9":"#3e3e3c",pale?"#f7edd0":"#565855","#0d0d0e","#494744","#1b1b1b"];
      shades.forEach((s,i)=>g.addColorStop([0,.18,.29,.32,.58,.78,.81,.91,1][i],s));
      c.fillStyle=g;c.fillRect(0,0,384,384);
      for(let i=65;i<151;i+=3){
        c.beginPath();c.arc(192,192,i,0,Math.PI*2);c.strokeStyle="#0d080727";c.stroke();
      }
      wear(c,21000);
    });
  }
  function night(garage:boolean){
    return paint(1024,512,c=>{
      finish(c,garage?["#090b0c","#253c43","#28342a"]:["#081222","#284351","#ba785b"],true);

      for(let i=0;i<36;i++){
        const x=i*32,h=110+random()*222;
        c.fillStyle=i%3?"#0b1720":"#15212a";c.fillRect(x,512-h,52,h);
        for(let j=510;j>520-h;j-=18)if(random()<.35){
          c.fillStyle=random()>.33?"#ffc579":"#89c7da";c.fillRect(x+4,j,10,6);
        }
      }
      for(let i=0;i<85;i++){
        c.fillStyle=random()>.4?"#ffb056ac":"#8bc9ff79";
        c.beginPath();c.arc(random()*1024,270+random()*228,random()*10,0,Math.PI*2);c.fill();
      }
      // Blur the distant city once, then lay the rain on the near pane.
    const city=document.createElement("canvas");
    city.width=1024;city.height=512;
    city.getContext("2d")!.drawImage(c.canvas,0,0);
    c.filter="blur(5px)";c.clearRect(0,0,1024,512);
    c.drawImage(city,0,0);c.filter="none";
      for(let i=0;i<3400;i++){
        const x=random()*1024,y=random()*512,r=random()**3*3;
        c.fillStyle="#06162977";c.beginPath();c.ellipse(x,y,r,1.4*r,0,0,7);c.fill();
        c.fillStyle="#f4fbff80";c.fillRect(x-r/2,y+r*.5,r,.7);
      }
      finish(c,["#061521d9","#0b0b0c00","#10233217","#110d0fba"]);
    });
  }
  function notes(title:string,digital:boolean){
    return paint(768,384,c=>{
      if(digital){
        finish(c,["#1a2429","#0c1519"],true);
        for(let i=0;i<42;i++){c.fillStyle="#98b2b420";c.fillRect(101+i*18,42,1,327)}
        for(let j=0;j<6;j++){
          const color=["#75cabd","#de9954","#8db9db"][j%3],y=75+52*j;
          label(c,["VOX","GTR","PIANO","BASS","KIT","ROOM"][j],50,y+4,16,ivory);
          for(let x=104;x<750;x+=2){
            const h=(Math.sin(x*.04+j)**2*.65+.35)*random()*41;
            c.fillStyle=color;c.fillRect(x,y-h/2,2,h);
          }
        }
        label(c,title,384,30,23,"#e9d6a7",680);c.fillStyle="#e99b75";c.fillRect(460,42,2,325);
      }else{
        finish(c,["#bbaa87","#e7d7b3","#efe0be","#b5a27e"]);
        c.fillStyle="#99412a";c.fillRect(34,87,700,5);
        label(c,"DUSTY STRINGS",181,66,34,"#7e2d1b");
        label(c,"SESSION   LOG     /     MASTER",545,62,24);
        for(let i=0;i<5;i++){c.fillStyle="#47381f77";c.fillRect(34,174+i*41,700,2)}
        c.font="italic 56px Georgia";c.fillStyle="#242a32";c.fillText(title,385,155,670);
        for(const [i,l] of ["01    LEAD VOCAL      •      CLOSE","02    ACOUSTIC         •      BRIDGE","03    ROOM               •      PAIR"].entries()){
          c.font="24px monospace";c.textAlign="left";c.fillText(l,52,206+i*41);
        }
        c.save();c.translate(630,264);c.rotate(-.12);c.strokeStyle="#a23b29";c.lineWidth=4;c.strokeRect(-80,-30,160,60);
        label(c,"REEL  01",0,9,28,"#a23b29");c.restore();wear(c,13000);
      }
    });
  }
  return {walnut,reel,faceplate,meter,cone,night,notes,wear,label,finish};
}
