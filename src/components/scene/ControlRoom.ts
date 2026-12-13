import * as T from "three";
import {buildKit} from "./StudioKit";
import {architecture} from "./StudioArchitecture";
import {desk} from "./StudioDesk";
import {microphone,transport} from "./StudioEquipment";

export type Station="tape"|"desk"|"mic";
export interface Room { tier:number; garage:boolean; digital:boolean; ribbon:boolean; rolling:boolean; title:string }

function illuminate(renderer:T.WebGLRenderer, scene:T.Scene){
  // Dim reflected ceiling, windows and two strip lights. The environment
  // is filtered for the different roughnesses of leather, nickel and steel.
  const pixels=new Uint8Array(256*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<256;x++){
    const v=y/128;
    const light=v>.48&&v<.77&&((x>24&&x<50)||(x>131&&x<138)||(x>178&&x<195));
    const c=light?245:v<.47?12:v>.86?67:27;
    pixels.set([c,light?232:c,c*(light ? .9 : 1.16),255],4*(y*256+x));
  }
  const sky=new T.DataTexture(pixels,256,128);
  sky.mapping=T.EquirectangularReflectionMapping;sky.needsUpdate=true;
  const pm=new T.PMREMGenerator(renderer);
  const env=pm.fromEquirectangular(sky);sky.dispose();pm.dispose();
  scene.environment=env.texture;scene.environmentIntensity=.52;
  scene.add(new T.HemisphereLight(0xb2d1f1,0x807160,.43));
  const key=new T.SpotLight(0xffedd8,11.6,6,1.06,.68,2);
  key.position.set(-1.27,2.73,1.14);key.target.position.set(-.27,.75,.04);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.near=.2;key.shadow.camera.far=5.7;
  key.shadow.normalBias=.002;key.shadow.bias=-.00019;
  scene.add(key,key.target);
  const windowFill=new T.DirectionalLight(0xb9dcff,1.1);
  windowFill.position.set(2.6,1.7,-2.32);
  scene.add(windowFill);
  const rim=new T.SpotLight(0xcadffb,1.26,2.5,.78,.9,2);
  rim.position.set(1.46,1.86,.73);rim.target.position.set(1.02,1.39,.29);
  scene.add(rim,rim.target);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  return ()=>{key.shadow.dispose();env.dispose()};
}

// Small depth-aware contact pass. Opposing depth samples cancel on a flat
// surface. The fixed sample count keeps the cost bounded on phones.
function film(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,scene:T.Scene){
  const {width,height}=renderer.domElement;
  const buffer=new T.WebGLRenderTarget(width,height,{
    depthTexture:new T.DepthTexture(width,height),
    type:renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,
    samples:Math.min(2,renderer.capabilities.maxSamples)
  });
  const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=new T.ShaderMaterial({
    uniforms:{focal:{value:2.5},colorTex:{value:buffer.texture},depthTex:{value:buffer.depthTexture},px:{value:new T.Vector2(1/width,1/height)}},
    depthWrite:false,depthTest:false,
    vertexShader:"varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D colorTex,depthTex;
      uniform vec2 px;
      uniform float focal;
      float distanceAt(vec2 p){return 1.6/(20.0-texture2D(depthTex,p).r*19.92);}
      float occlusion(float delta){
        return smoothstep(.001,.027,delta)*(1.-smoothstep(.05,.22,delta));
      }
      void main(){
        float z=distanceAt(v);
        float ao=0.;
        vec2 dir=vec2(.86,.5);
        for(int i=0;i<7;i++){
          vec2 offset=dir*px*(1.4+float(i)*1.1)*min(1.8,2.4/z);
          float a=z-distanceAt(v+offset),b=z-distanceAt(v-offset);
          ao+=max(0.,occlusion(a)+occlusion(b)-max(occlusion(-a),occlusion(-b)));
          dir=mat2(.42,.907,-.907,.42)*dir;
        }
        vec3 c=texture2D(colorTex,v).rgb;
        // A short lens falloff separates the live room from the controls.
        // Only pixels behind the focal plane take additional samples.
        float blur=smoothstep(.25,1.25,(z-focal)/focal);
        if(blur>.02){
          vec2 d=vec2(.72,.69)*px.y/vec2(2.1818,1.);
          vec3 sum=c;
          for(int i=0;i<8;i++){
            sum+=texture2D(colorTex,v+d*blur*(1.1+.22*float(i))).rgb;
            d=mat2(-.737,.676,-.676,-.737)*d;
          }
          c=sum/9.;
        }
        c*=1.-min(.5,.088*ao);
        c*=1.-.76*dot(v-.5,v-.5);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        gl_FragColor.rgb+=(grain-.5)*.019;
      }`
  });
  const quad=new T.PlaneGeometry(2,2);
  pass.add(new T.Mesh(quad,mat));
  return {
    draw(focal:number){
      mat.uniforms.focal.value=focal;
      renderer.setRenderTarget(buffer);renderer.render(scene,camera);
      renderer.setRenderTarget(null);renderer.render(pass,ortho);
    },
    dispose(){buffer.dispose();mat.dispose();quad.dispose()}
  };
}

export function mountRoom(canvas:HTMLCanvasElement,room:Room,still:boolean){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:"low-power"});
  const w=Math.round(Math.min(1552,Math.max(720,(canvas.clientWidth||1080)*Math.min(2,devicePixelRatio))));
  renderer.setSize(w,Math.round(w*11/24),false);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,24/11,.08,20);
  const lights=illuminate(renderer,scene);
  const kit=buildKit(scene),sign=architecture(kit,room);
  const meters=desk(kit,room);
  const tape=transport(kit,room);
  microphone(kit,room.ribbon);
  kit.batch();
  const render=film(renderer,camera,scene);
  const needles=[...meters,...tape.needles];
  const views={
    wide:[1.014,1.63,2.27,-.061,1.028,-.085],
    tape:[-.823,1.32,1.162,-1.376,1.038,-.026],
    desk:[.34,1.867,1.108,0,.85,.015],
    mic:[.678,1.461,.907,1.021,1.447,.29]
  };
  const target=new T.Vector3().fromArray(views.wide,3);
  const eye=new T.Vector3().fromArray(views.wide),look=target.clone();
  camera.position.copy(eye);
  let rolling=room.rolling,angle=0,raf=0,last=-1,visible=true;
  sign(rolling);
  function frame(t:number){
    if(document.hidden||!visible)return;
    const moving=eye.distanceToSquared(camera.position)+look.distanceToSquared(target)>.000001;
    if(!still&&(moving||rolling))raf=requestAnimationFrame(frame);
    const dt=last<0?33:Math.min(t-last,90);
    if(!still&&(moving||rolling)&&dt<31)return;
    last=t;
    const step=still||!moving?1:1-Math.exp(-dt*.009);
    camera.position.lerp(eye,step);target.lerp(look,step);camera.lookAt(target);
    if(rolling&&!still)angle+=dt*.0014;
    tape.reels.forEach((r,i)=>r.rotation.z=angle*(i?1.18:1)+i*.78);
    needles.forEach((n,i)=>n.rotation.z=rolling&&!still ? .32*Math.sin(t*.012+i)+.14*Math.sin(.033*t+i*.3):.68);
    render.draw(camera.position.distanceTo(target));
  }
  function start(){cancelAnimationFrame(raf);last=-1;raf=requestAnimationFrame(frame)}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});
  observer.observe(canvas);document.addEventListener("visibilitychange",start);start();
  return {
    run(active:boolean){if(active!==rolling){rolling=active;sign(active);start()}},
    focus(station?:Station){
      const view=views[station??"wide"];eye.fromArray(view);look.fromArray(view,3);start();
    },
    dispose(){
      observer.disconnect();document.removeEventListener("visibilitychange",start);cancelAnimationFrame(raf);
      kit.dispose();render.dispose();lights();renderer.dispose();
    }
  };
}
