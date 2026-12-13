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
      label(c,"STEREO       •       15   IPS",400,557,13,"#decaa5");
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
        for(const [i,l] of ["1     4     1     1","4     4     1     1","5     4     1     5"].entries()){
          c.font="24px monospace";c.textAlign="left";c.fillText(l,52,206+i*41);
        }
        c.save();c.translate(630,264);c.rotate(-.12);c.strokeStyle="#a23b29";c.lineWidth=4;c.strokeRect(-80,-30,160,60);
        label(c,"REEL  01",0,9,28,"#a23b29");c.restore();wear(c,13000);
      }
    });
  }
  return {walnut,faceplate,meter,cone,notes,wear,label,finish};
}
