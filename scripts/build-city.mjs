import fs from 'node:fs'
import {buildSync} from 'esbuild'
const out='public/city'
fs.mkdirSync(out,{recursive:true})
const read=file=>fs.readFileSync(file,'utf8')
const b64=file=>fs.readFileSync(file).toString('base64')
const write=(name,data)=>fs.writeFileSync(out+'/'+name,data)
const images={},map={},models={},walk={},sound={}
// Room photographs named hall-* replace the older drawing of the same room.
const art=fs.readdirSync('Nashville/art').filter(f=>f.endsWith('.webp'))
const shown=f=>!art.includes('hall-'+f.replace('-after',''))
for(const old of fs.readdirSync(out).filter(f=>/[.](webp|png)$/.test(f)))fs.rmSync(out+'/'+old)
for(const name of art.filter(shown)){
  fs.copyFileSync('Nashville/art/'+name,out+'/'+name)
  images[name.slice(0,name.lastIndexOf('.'))]=name
}
// Use classic scripts for on-demand data so the portable file edition works offline.
for(const y of [1990,2000,2010,2025]){
  map[y]=JSON.parse(read('Nashville/work/mesh-'+y+'.json'))
  write('model-'+y+'.js','window.ART.models['+y+']="'+b64('Nashville/art/model-'+y+'.gz')+'"')
}
for(const file of fs.readdirSync('Nashville/walk').filter(f=>f.endsWith('.gz'))){
  const key=file.slice(0,-3)
  walk[key]=true
  write(key+'.js','window.ART.walk['+JSON.stringify(key)+']="'+b64('Nashville/walk/'+file)+'"')
}
for(const id of ['district','grid','bend']){
  write(id+'.js','window.ART.models.'+id+'="'+b64('Nashville/art/'+id+'.gz')+'"')
}
const seconds=JSON.parse(read('Nashville/art/sound/seconds.json'))
for(const name in seconds){
  write('sound-'+name+'.js','window.ART.sound.'+name+'='+JSON.stringify({seconds:seconds[name],data:b64('Nashville/art/sound/'+name+'.mp3')}))
}
let css=read('Nashville/source/style.css')
for(const weight of [400,600]){
  const font='node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-'+weight+'-normal.woff2'
  css=css.replace('plex-'+weight,'data:font/woff2;base64,'+b64(font))
}
const code=buildSync({entryPoints:['Nashville/source/app.js'],bundle:true,write:false,format:'iife',minify:true}).outputFiles[0].text
const html=read('Nashville/source/template.html')
  .replace('/* STYLE */',()=>css)
  .replace('/* CONTENT */',()=>'window.ART='+JSON.stringify({images,map,models,walk,sound})+';')
  .replace('/* BUNDLE */',()=>code.replaceAll('</script','<\\/script'))
const licenses=['three','@fontsource/ibm-plex-sans'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n')
write('index.html',html+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->')
