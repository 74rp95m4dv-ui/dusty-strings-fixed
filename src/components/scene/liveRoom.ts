import {art} from "../../art";

export type Station="desk"|"tape"|"mic";
export type Lens={focus?:Station; rolling:boolean; room:string; ribbon:boolean; reduced:boolean; cover:boolean};
let model:Promise<ArrayBuffer>|undefined;
function geometry(){
  return model??=(async()=>{
    const response=await fetch(art("/studio/mobile.bin"));
    if(!response.ok||!response.body)throw Error("Studio unavailable");
    return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  })().catch(e=>{model=undefined;throw e});
}

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec4 surface;
uniform vec3 eye,forward,right,up;
uniform vec2 lens;
uniform float clock,run,racks,ribbon;
out vec3 N,P,base;
out float metal,light,ambient;
void main(){
  P=position*.0001;N=normal;base=color;
  metal=surface.x/255.;light=surface.y;ambient=surface.w/255.;
  float joint=surface.z;
  if(joint>=30. && joint>=30.+racks){gl_Position=vec4(2,2,2,1);return;}
  if(joint>0. && joint<5.){
    bool reel=joint<3.;
    float signX=mod(joint,2.)>.5?-1.:1.;
    vec2 center=vec2(.46+signX*(reel?.154:.077),reel?.49:.1045);
    float angle=reel?clock*(signX>0.?3.065:2.13):.32+run*(.29*sin(11.*clock+signX)+.16*sin(23.*clock)-.36);
    mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    P.xz=center+spin*(P.xz-center); N.xz=spin*N.xz;
  }
  if(joint>=5. && joint<30.){
    float level=(P.z-.217)*125.;
    float signal=4.+2.*sin(joint*2.7)+run*(3.+2.4*sin(clock*12.+joint)+1.6*cos(clock*21.+joint*.3));
    if(floor(level+.5)<signal){base=level>8.5?vec3(1.,.44,.1):vec3(.06,.89,.80);light=2.8;}
  }
  if(ribbon>.5&&distance(P.xy,vec2(.211,-.345))<.028&&P.z>.185&&P.z<.270)base=vec3(.02,.027,.03);
  vec3 r=P-eye;
  float z=dot(r,forward);
  gl_Position=vec4(dot(r,right)*lens.x,dot(r,up)*lens.y,z*1.008032-.08032,z);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 N,P,base;
in float metal,light,ambient;
uniform vec3 eye;
out vec4 pixel;
void main(){
 vec3 v=normalize(eye-P),n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 vec3 c=base;
 if(c.r>.27&&c.r<.35&&c.g<.11){
   c*=.18+.033*sin(P.z*480.+sin(P.x*14.)*3.+P.y*165.);
   if(P.y>.86)c*=.38+.21*cos(P.x*5.);
   if(P.z<.002)c*=.13+.8*smoothstep(0.,.23,max(P.x-.813,-P.y-.02));
 }
 vec3 key=normalize(vec3(.91,-.65,1.38)-P);
 vec3 fill=normalize(vec3(-.7,-.26,1.05)-P);
 vec3 irradiance=vec3(.045,.058,.085)
  +vec3(1.16,.82,.60)*max(dot(n,key),0.)*smoothstep(-.74,.48,P.x)
  +vec3(.088,.56,.82)*max(dot(n,fill),0.)*(1.-smoothstep(.1,1.15,P.x))
  +vec3(.02,.34,.55)*max(dot(n,normalize(vec3(.35,.42,.9)-P)),0.);
 float reflection=smoothstep(.48,.54,r.z)*.58+smoothstep(.79,.88,dot(r,normalize(vec3(-.3,-1.,.2))))*.84;
 vec3 softbox=vec3(.22,.71,1.)*pow(max(dot(r,fill),0.),22.)+vec3(1.,.74,.53)*pow(max(dot(r,key),0.),16.);
 vec3 col=c*irradiance*(1.-.55*metal)+(vec3(reflection)+softbox)*mix(vec3(.045),c,metal);
 col=col*ambient*ambient+base*light;
 if(light==0.) {
    float falloff=1.-.61*smoothstep(.36,1.7,length(P-vec3(.12,-.15,.44)));
    col*=falloff;
    if(metal>.75){
      float strip=exp(-13.*abs(r.z-.38-.15*r.x));
      col+=vec3(.48,.62,.76)*strip*ambient;
    }
    if(P.z<.002){
      float shade=smoothstep(-.18,.02,P.y)*(1.-smoothstep(.78,.93,P.x));
      col*=1.-.71*shade;
      if(P.z<0.)col*=mix(.24,1.,smoothstep(.081,.114,distance(P.xy,vec2(.211,-.345))));
    }
    col+=vec3(.02,.10,.135)*pow(1.-max(dot(n,v),0.),3.)*ambient;
    col+=vec3(1.,.38,.08)*.08*exp(-15.*distance(P,vec3(.46,-.06,.13)));
  }
  col=col/(.87+col*.67);
 pixel=vec4(pow(max(col,vec3(0.)),vec3(.46)),1.);
}`;

export async function mount(canvas:HTMLCanvasElement,initial:Lens,inspect:(s?:Station)=>void,abort:AbortSignal,fail:()=>void){
  const data=await geometry();
  if(abort.aborted)return;
  const gl=canvas.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"low-power",preserveDrawingBuffer:false});
  if(!gl)throw Error("WebGL2 unavailable");
  const program=gl.createProgram()!;
  const buffers:WebGLBuffer[]=[];
  let frame=0;
  abort.addEventListener("abort",()=>{
    cancelAnimationFrame(frame);
    buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  },{once:true});
  canvas.addEventListener("webglcontextlost",fail,{signal:abort});
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const sh=gl.createShader(type)!;gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh)??"Invalid shader");
    gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)??"Link failed");
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  const [count,indexCount]=new Uint32Array(data,0,2);
  function upload(target:number,bytes:Uint8Array){
    const buffer=gl!.createBuffer()!;buffers.push(buffer);gl!.bindBuffer(target,buffer);gl!.bufferData(target,bytes,gl!.STATIC_DRAW);
  }
  upload(gl.ARRAY_BUFFER,new Uint8Array(data,8,count*16));
  upload(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(data,8+count*16,indexCount*4));
  const attributes=[[gl.SHORT,3,0],[gl.BYTE,3,6],[gl.UNSIGNED_BYTE,3,9],[gl.UNSIGNED_BYTE,4,12]];
  attributes.forEach(([type,size,offset],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i===1||i===2,16,offset)});
  const u=Object.fromEntries(["eye","forward","right","up","lens","clock","run","racks","ribbon"].map(k=>[k,gl.getUniformLocation(program,k)]));
  const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
  let state=initial,visible=true,last=0,clock=0,yaw=0,pitch=0,zoom=1,dirty=true;
  let current:number[]=[];
  let pick:(x:number,y:number)=>Station|undefined=()=>undefined;
  function draw(t:number){
    frame=0;
    if(abort.aborted||!visible||document.hidden)return;
    const playing=state.rolling&&!state.reduced;
    if(!dirty&&last&&t-last<32){schedule();return}
    const dt=last?Math.min(65,t-last):33;last=t;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.65,1100/w,Math.sqrt(440000/(w*h)));
    const W=Math.round(w*scale),H=Math.round(h*scale);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    gl!.viewport(0,0,W,H);
    gl!.clearColor(.033,.044,.055,1);gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT);
    const ratio=w/h;
    // Target, framing width, azimuth and elevation, in Blender coordinates.
    const base=state.focus==="tape"?[.46,-.05,.336,.83,.25,.09]:
      state.focus==="mic"?[.211,-.345,.18,.51,.14,.35]:
      state.focus==="desk"?[-.47,-.285,.201,1.29,.19,.91]:
      state.cover?[.18,0,.335,1.70,-.32,.22]:[.015,-.02,.278,2.26,.10,.35];
    if(state.cover && ratio>2.6)base[0]=-.094;
    const width=Math.max(base[3],ratio*(state.focus==="mic"?.49:state.focus==="desk"?.65:.75));
    const target=[...base.slice(0,3),width*.9/zoom,base[4]+yaw,clamp(base[5]+pitch,.032,1.23)];
    if(!current.length||state.reduced)current=target;
    let moving=false;
    current=current.map((v,i)=>{
      const diff=target[i]-v;
      if(Math.abs(diff)<.0003)return target[i];
      moving=true;return v+diff*(1-Math.exp(-dt/82));
    });
    const [x,y,z,d,a,e]=current,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
    const eye=[x+d*sa*ce,y-d*ca*ce,z+d*se];
    const right=[ca,sa,0],up=[-sa*se,ca*se,ce],forward=[-sa*ce,ca*ce,-se];
    gl!.uniform3fv(u.eye,eye);gl!.uniform3fv(u.right,right);gl!.uniform3fv(u.up,up);gl!.uniform3fv(u.forward,forward);
    gl!.uniform2f(u.lens,1.8,1.8*ratio);
    if(playing)clock+=dt*.001;
    gl!.uniform1f(u.clock,clock);gl!.uniform1f(u.run,playing?1:0);
    gl!.uniform1f(u.ribbon,state.ribbon?1:0);
    gl!.uniform1f(u.racks,({home:0,garage:2,indie:1,regional:3,legend:5,flagship:7} as Record<string,number>)[state.room]??0);
    gl!.drawElements(gl!.TRIANGLES,indexCount,gl!.UNSIGNED_INT,0);
    pick=(px,py)=>{
      const ray=forward.map((v,i)=>v+right[i]*(px*2-1)/1.8+up[i]*(1-py*2)/(1.8*ratio));
      const hit=(lo:number[],hi:number[])=>{
        let near=0,far=10;
        ray.forEach((r,i)=>{const l=(lo[i]-eye[i])/(r||1e-8),h=(hi[i]-eye[i])/(r||1e-8);near=Math.max(near,Math.min(l,h));far=Math.min(far,Math.max(l,h))});
        return near<=far;
      };
      if(hit([.167,-.389,.018],[.255,-.301,.38])||hit([.127,-.429,-.001],[.295,-.261,.018]))return "mic";
      if(hit([.116,-.125,0],[.809,.22,.645]))return "tape";
      if(hit([-1.08,-.71,0],[.115,.22,.35]))return "desk";
    };
    dirty=moving;
    if(moving||playing)schedule();
  }
  function schedule(){if(!frame&&!abort.aborted&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
  function refresh(){dirty=true;schedule()}
  const ro=new ResizeObserver(refresh);ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});io.observe(canvas);
  abort.addEventListener("abort",()=>{ro.disconnect();io.disconnect()},{once:true});
  document.addEventListener("visibilitychange",refresh,{signal:abort});
  const pointers=new Map<number,number[]>();
  const distance=()=>{const [a,b]=Array.from(pointers.values());return Math.hypot(a[0]-b[0],a[1]-b[1])};
  let moved=0;
  canvas.addEventListener("pointerdown",ev=>{
    if(pointers.size===0)moved=0;
    canvas.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,[ev.clientX,ev.clientY]);
    if(pointers.size>1)moved=99;
  },{signal:abort});
  canvas.addEventListener("pointermove",ev=>{
    const p=pointers.get(ev.pointerId);if(!p)return;
    const span=pointers.size===2?distance():0;
    const dx=ev.clientX-p[0],dy=ev.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);
    pointers.set(ev.pointerId,[ev.clientX,ev.clientY]);
    if(span)zoom=clamp(zoom*distance()/span,.82,1.75);
    else {yaw=clamp(yaw-dx*.005,-.64,.86);pitch=clamp(pitch+dy*.004,-.28,.62)}
    refresh();
  },{signal:abort});
  canvas.addEventListener("pointerup",ev=>{
    if(!pointers.delete(ev.pointerId)||moved>6)return;
    const r=canvas.getBoundingClientRect();
    const selected=pick((ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height);
    inspect(state.focus?undefined:selected);
  },{signal:abort});
  canvas.addEventListener("lostpointercapture",ev=>pointers.delete(ev.pointerId),{signal:abort});
  function reset(){yaw=0;pitch=0;zoom=1;refresh()}
  draw(performance.now());
  if(gl.getError()!==gl.NO_ERROR)throw Error("WebGL render failed");
  return {reset,update(next:Lens){if(state.focus!==next.focus)reset();state=next;refresh()}};
}
