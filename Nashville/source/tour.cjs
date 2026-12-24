const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1366,height:800}})
const errors=[]
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,255))})
await p.goto(require('url').pathToFileURL(path.resolve('Nashville.html')).href)
const wait=t=>p.waitForTimeout(t),click=sel=>p.locator(sel).first().click({timeout:7000})
const shot=async name=>{await wait(650);await p.mouse.move(2,2);await p.screenshot({path:'work/'+name+'.png'})}
for(const width of [1366,390]){
 await p.setViewportSize({width,height:width<701?844:800})
 await click('#places');await click('#story')
 for(let n=0;n<8;n++){
   await wait(500)
   const check=await p.locator('#place h2').innerText()
   console.log(width,n,check)
   if(n===7){assert.equal(check,'June Ellis Way');await shot('sign'+width)}
   if(n===3||n===5)await shot('tour'+n+width)
   await click('#next')
 }
 assert.ok(await p.locator('#place').isHidden())
}
if(!process.argv.includes('map')){
 await p.setViewportSize({width:1280,height:800})
 await click('#mode')
 await p.waitForFunction(()=>document.querySelector('#orbit canvas')&&document.querySelector('#msg').textContent==='')
 await wait(1700)
 await click('#places');await click('#story')
 for(let n=0;n<8;n++){
  await wait(650)
  if(n===7){await wait(1700);await shot('street3d')}
  await click('#next')
 }
 await click('#mode')
 assert.ok(await p.locator('#orbit').isHidden())
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
