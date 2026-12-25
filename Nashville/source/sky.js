import * as T from 'three'
// Top, middle and horizon colours for noon, dusk and night.
const palettes=[['#3f86cf','#8fbfe6','#e6eef0'],['#0a1743','#734574','#f29276'],['#050818','#111a3c','#39345f']]
const srgb=hex=>new T.Vector3(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255))
export function createSky(radius){
  const group=new T.Group()
  const dome=new T.Mesh(new T.SphereGeometry(radius,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,depthTest:false,
    uniforms:{top:{value:srgb(palettes[2][0])},middle:{value:srgb(palettes[2][1])},low:{value:srgb(palettes[2][2])}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 d;uniform vec3 top,middle,low;void main(){float h=normalize(d).z;gl_FragColor=vec4(mix(mix(low,middle,smoothstep(-.02,.24,h)),top,smoothstep(.18,.85,h)),1.);}'
  }))
  dome.renderOrder=-20
  // Round stars, evenly spread over the sky with a few bright ones.
  const position=[],size=[],tint=[]
  let seed=7
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<950;i++){
    const z=.05+.95*next(),a=next()*Math.PI*2,r=Math.sqrt(1-z*z)
    position.push(r*Math.cos(a)*radius*.97,r*Math.sin(a)*radius*.97,z*radius*.97)
    size.push(next()>.94?4.6:1.5+1.6*next())
    const warm=next()
    tint.push(warm>.8?1:.8,.88,warm>.8?.78:1)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('size',new T.Float32BufferAttribute(size,1))
  geometry.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
  const stars=new T.Points(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{ratio:{value:1},strength:{value:1}},
    vertexShader:'attribute float size;attribute vec3 tint;varying vec3 c;varying float a;uniform float ratio;void main(){c=tint;a=smoothstep(.04,.3,normalize(position).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*ratio;}',
    fragmentShader:'varying vec3 c;varying float a;uniform float strength;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,a*strength*smoothstep(1.,.35,d));}'
  }))
  stars.renderOrder=-19;stars.frustumCulled=dome.frustumCulled=false
  group.add(dome,stars)
  return {
    group,
    // Rain and snow clouds cover the stars.
    set(hour,season,ratio=1){
      const u=dome.material.uniforms
      ;['top','middle','low'].forEach((key,i)=>u[key].value.copy(srgb(palettes[hour][i])))
      stars.material.uniforms.strength.value=[0,.35,1][hour]*(season>1?.12:1)
      stars.material.uniforms.ratio.value=ratio
      stars.visible=hour>0
    },
    follow(camera){group.position.copy(camera.position)},
    dispose(){dome.geometry.dispose();dome.material.dispose();geometry.dispose();stars.material.dispose()}
  }
}
