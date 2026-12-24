const fs=require('fs'),assert=require('assert');
process.chdir(require('path').join(__dirname,'..'));
const node=()=>({style:{},setAttribute(){}}),nav={children:[],append(x){this.children.push(x)}},links=[{},{}],years=[node(),node()],img={},button=node();
const document={querySelectorAll:s=>s==='a'?links:years,querySelector:s=>s==='nav'?nav:s==='#toggle'?button:img,createElement:node};
eval(fs.readFileSync('District.html','utf8').split('<script>')[1].split('</script>')[0]);
const files=new Set();
function verify(old){
 const f=fs.readFileSync(img.src);
 assert(f.readUInt32BE(16)===(old?1920:2560)&&f.readUInt32BE(20)===(old?1200:1600));
 assert(links.every(a=>a.href===img.src));files.add(img.src)
}
for(const y of years){
 y.onclick();
 for(const [i,x] of nav.children.entries()){
  x.onclick();verify(false);
  if(i<7){button.onclick();verify(true);button.onclick();verify(false)}
 }
}
assert(files.size===36);
console.log(files.size,'unique views checked');
