const fs=require('fs'),path=require('path')
process.chdir(path.join(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8')
const b64=f=>fs.readFileSync(f).toString('base64')
const {buildSync}=require('esbuild')
const images={},map={},models={}
let css=read('source/style.css')
for(const weight of [400,600]){
 const p='node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-'+weight+'-normal.woff2'
 css=css.replace('plex-'+weight,'data:font/woff2;base64,'+b64(p))
}
for(const y of [1990,2000,2010,2025]){
 map[y]=JSON.parse(read('work/mesh-'+y+'.json'))
 models[y]=b64('art/model-'+y+'.gz')
}
for(const file of fs.readdirSync('art'))if(file.endsWith('.webp')&&file[0]!=='.'){
  if(!fs.statSync('art/'+file).size)continue
  images[file.slice(0,-5)]='data:image/webp;base64,'+b64('art/'+file)
}
const code=buildSync({entryPoints:['source/app.js'],bundle:true,write:false,format:'iife',minify:true,legalComments:'inline'}).outputFiles[0].text
let html=read('source/template.html').replace('/* STYLE */',()=>css)
 .replace('/* BUNDLE */',()=>code.replaceAll('</script','<\\/script'))
 .replace('/* CONTENT */',()=>('window.ART='+JSON.stringify({images,map,models})+';'))
html+='\n<!--\n'+['three','@fontsource/ibm-plex-sans'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n').replaceAll('--','—')+'\n-->'
fs.writeFileSync('Nashville.html',html)
console.log('Packed',Object.keys(images).length,'views',Math.round(html.length/1e6),'MB')
