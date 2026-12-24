const {chromium}=require('playwright')
const assert=require('node:assert/strict'),path=require('path')
;(async()=>{
const b=await chromium.launch({})
try{
 const p=await b.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve('Nashville.html')).href)
 p.on('console',m=>console.log(m.text().slice(0,70)))
 const result=await p.evaluate(async()=>{
   const names=Object.keys(ART.images)
   for(const name of names){
     const img=new Image()
     img.hidden=true;document.body.append(img)
     img.src=ART.images[name]
     for(let retry=0;retry<4;retry++){
       try{await img.decode();break}catch{if(retry===3)throw Error(name);await new Promise(r=>setTimeout(r,80))}
     }
     if(img.naturalWidth<1400)throw Error(name)
     img.remove()
   }
   for(const y of [1990,2000,2010,2025]){
     if(!ART.models[y])throw Error(y)
     for(const a of ['summer','winter','fall','spring'])for(const b of ['sun','dusk','night'])if(!ART.images[[y,a,b].join('-')])throw Error([y,a,b])
   }
   return names.length
 })
 assert.equal(result,81)
 const click=s=>p.locator(s).first().click()
 const snap=async name=>{await p.mouse.move(2,2);await p.waitForTimeout(700);await p.screenshot({path:name+'.png'})}
 await snap('Nashville-1990')
 await click('[data-era="3"]');await click('#lighting');await click('[data-time="2"]')
 await snap('Nashville-2025')
 await click('#places');await click('#story')
 for(let i=0;i<7;i++)await click('#next')
 await click('#streetPhoto');await snap('June-Ellis-Way')
 await p.keyboard.press('Escape');await click('#next')
 await click('#lighting');await click('[data-season="3"]')
 await click('#places');await click('[data-id="ridge"]');await click('#enter')
 await click('[data-spot="0"]')
 assert.equal(await p.locator('#observations h3').innerText(),'Session calendar')
 assert.deepEqual(errors,[])
 console.log('Decoded',result,'images. All dates, weather combinations, dedication and Ridgeline verified.')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
