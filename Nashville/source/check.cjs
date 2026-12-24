const {chromium}=require('playwright')
const path=require('path')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.setDefaultTimeout(5000)
p.on('pageerror',e=>console.error(e.message))
p.on('console',e=>{if(['warning','error'].includes(e.type()))console.log(e.text().slice(0,400))})
await p.goto(require('url').pathToFileURL(path.resolve('Nashville.html')).href)
const wait=t=>p.waitForTimeout(t),click=sel=>p.locator(sel).first().click(),shot=async(n,t=710)=>{await wait(t);await p.mouse.move(4,6);await p.screenshot({path:'work/'+n+'.png'})}
await shot('overview')
await p.mouse.click(315,445)
console.log(await p.locator('#place').innerText({timeout:1500}).catch(()=>'?'))
await shot('block')
await p.keyboard.press('Escape');await wait(520)
await click('[data-era="3"]')
await click('#lighting');await click('[data-time="2"]')
await shot('late')
if(!process.argv.includes('skip3d')){
 await click('#mode')
 await shot('orbit',2500)
 console.log('3D',await p.locator('#mode').getAttribute('aria-pressed'),await p.locator('#msg').textContent())
 await click('#places');await click('[data-id="dottie"]');await shot('orbital',1200)
 await p.keyboard.press('Escape');await click('#mode')
}
await p.setViewportSize({width:390,height:844})
await click('[data-era="0"]')
await click('#lighting');await click('[data-time="0"]')
await shot('mobile')
await click('#places');await click('[data-id="home"]')
await shot('mobilePlace')
}finally{await b.close()}
})().catch(e=>{console.log(e.message);process.exitCode=1})
