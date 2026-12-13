import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { studioSurfaces } from "./StudioSurfaces";

export type Finish = T.Material | string;
type Point = [number,number,number];

// Metres throughout. Static parts with a common finish are submitted together.
export function buildKit(scene:T.Scene) {
  let seed=184;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const textures=new Set<T.Texture>(),materials=new Set<T.Material>();
  const colors=new Map<string,T.MeshStandardMaterial>();
  function paint(w:number,h:number,fn:(c:CanvasRenderingContext2D)=>void){
    const a=document.createElement("canvas");a.width=w;a.height=h;
    fn(a.getContext("2d",{willReadFrequently:true})!);
    const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    textures.add(t);return t;
  }
  function finish(color:string,roughness=.65,metalness=.05,map:T.Texture|null=null){
    const mat=new T.MeshStandardMaterial({color,roughness,metalness,map});
    materials.add(mat);return mat;
  }
  function luminous(color:string,scale=1,map:T.Texture|null=null){
    const mat=new T.MeshBasicMaterial({color,map});
    mat.color.multiplyScalar(scale);materials.add(mat);return mat;
  }
  function mat(f:Finish){
    if(typeof f!=="string")return f;
    if(!colors.has(f))colors.set(f,finish(f));
    return colors.get(f)!;
  }
  const art=studioSurfaces(paint,random);
  function grain(f:T.MeshStandardMaterial,intensity:number,horizontal=false){
    const noise=paint(256,256,c=>{
      const img=c.createImageData(256,256);
      for(let i=0;i<img.data.length;i+=4){
        const n=120+random()*110;
        img.data.set([n,n,n,255],i);
      }
      c.putImageData(img,0,0);
    });
    noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(horizontal ? .22 : 3,3);
    noise.colorSpace=T.NoColorSpace;f.bumpMap=noise;f.bumpScale=intensity;
    return f;
  }
  const steel=grain(finish("#d0d3d0",.315,.73),.011,true);
  const chrome=finish("#d8d8d3",.19,.92),brass=finish("#b59561",.36,.83);
  const walnut=finish("#ba9e86",.41,.03,art.walnut(true));
  walnut.bumpMap=walnut.map;walnut.bumpScale=.009;
  const black=finish("#15181a",.53,.25),rubber=finish("#161718",.84,0);
  const leather=grain(finish("#282321",.52),.03);
  const grille=paint(256,256,c=>{
    c.fillStyle="#181918";c.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){
      c.fillStyle=random()>.5?"#595751":"#424342";c.fillRect(x+(y%8)/2,y,2,3);
    }
  });
  grille.wrapS=grille.wrapT=T.RepeatWrapping;grille.repeat.set(2,2);
  const fabric=finish("#cec5ad",.92,0,grille);fabric.bumpMap=grille;fabric.bumpScale=.008;
  const dynamic=new Set<T.Object3D>();
  function group(p:T.Object3D,x=0,y=0,z=0,moving=false){
    const g=new T.Group();p.add(g);g.position.set(x,y,z);if(moving)dynamic.add(g);return g;
  }
  function mesh(p:T.Object3D,geo:T.BufferGeometry,f:Finish,x:number,y:number,z:number){
    const m=new T.Mesh(geo,mat(f));m.position.set(x,y,z);p.add(m);return m;
  }
  function box(p:T.Object3D,f:Finish,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    return mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),f,x,y,z);
  }
  function panel(p:T.Object3D,f:Finish,x:number,y:number,z:number,w:number,h:number){
    return mesh(p,new T.PlaneGeometry(w,h),f,x,y,z);
  }
  function cylinder(p:T.Object3D,f:Finish,x:number,y:number,z:number,r:number,h:number,top=r,n=r<.02?12:36){
    return mesh(p,new T.CylinderGeometry(top,r,h,n),f,x,y,z);
  }
  function disc(p:T.Object3D,f:Finish,x:number,y:number,z:number,r:number,h:number){
    const d=cylinder(p,f,x,y,z,r,h);d.rotation.x=Math.PI/2;return d;
  }
  function ring(p:T.Object3D,f:Finish,x:number,y:number,z:number,r:number,t:number){
    return mesh(p,new T.TorusGeometry(r,t,6,40),f,x,y,z);
  }
  function wire(p:T.Object3D,f:Finish,r:number,points:Point[]){
    const line=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    return mesh(p,new T.TubeGeometry(line,points.length*5,r,7,false),f,0,0,0);
  }
  function screw(p:T.Object3D,x:number,y:number,z:number){
    disc(p,rubber,x,y,z,.005,.001);
    disc(p,steel,x,y,z+.0006,.0038,.001);
    box(p,black,x,y,z+.0012,.006,.001,.0005).rotation.z=random()*3;
  }
  function bulb(p:T.Object3D,x:number,y:number,z:number,color:number,power:number,reach:number){
    const l=new T.PointLight(color,power,reach,2);p.add(l);l.position.set(x,y,z);return l;
  }
  function batch(){
    scene.updateMatrixWorld();
    const batches=new Map<T.Material,T.BufferGeometry[]>();
    const parts:T.Mesh<T.BufferGeometry,T.Material>[]=[];
    function walk(o:T.Object3D){
      if(dynamic.has(o))return;
      if(o instanceof T.Mesh && !o.material.transparent)parts.push(o);
      o.children.forEach(walk);
    }
    walk(scene);
    for(const m of parts){
      const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
      if(g!==m.geometry)m.geometry.dispose();
      g.applyMatrix4(m.matrixWorld);m.removeFromParent();
      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material)!.push(g);
    }
    batches.forEach((items,material)=>{
      const m=mesh(scene,mergeGeometries(items),material,0,0,0);
      m.castShadow=m.receiveShadow=material instanceof T.MeshStandardMaterial;
      items.forEach(g=>g.dispose());
    });
  }
  function dispose(){
    scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});
    materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
  }
  return {scene,paint,art,random,finish,luminous,grain,steel,chrome,brass,walnut,black,rubber,leather,fabric,
    group,mesh,box,panel,cylinder,disc,ring,wire,screw,bulb,batch,dispose};
}
export type Kit=ReturnType<typeof buildKit>;
