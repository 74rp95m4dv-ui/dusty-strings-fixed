import {preview} from "vite"
import {chromium} from '@playwright/test'
import assert from "node:assert/strict"
import {pathToFileURL} from "node:url"
const browser=await chromium.launch({executablePath:process.env.PW_BINARY})
const server=process.env.OFFLINE?null:await preview({preview:{host:'127.0.0.1',port:5198,strictPort:true}})
const url=server?'http://127.0.0.1:5198/':pathToFileURL('dist/Dusty-Strings.html').href
try {
const screening=await browser.newPage({viewport:{width:390,height:844},isMobile:true})
await screening.goto(pathToFileURL("dist/On-the-Air.html").href)
await screening.getByText("Play scene",{exact:false}).click({timeout:6000})
await screening.waitForFunction(()=>document.querySelector("video")?.currentTime>.7)
await screening.getByText("Skip").click()
await screening.getByText("Keep listening",{exact:true}).click()
await screening.getByText("Continue",{exact:true}).click()
await screening.getByText("Play scene",{exact:false}).waitFor({timeout:5000})
const storyClick=async text=>screening.getByText(text,{exact:true}).click({timeout:6000})
for(const route of ["wedding","engineer","master","decline"]){
 await screening.getByText("Play the story",{exact:false}).click({timeout:5000})
 if(route==="wedding")await screening.screenshot({path:"frames/opening.png"})
 const engineer=route==="engineer"||route==="decline"
 await storyClick(engineer?"Keep the session":"Play the wedding")
 await storyClick(route==="decline"?"Keep it back":engineer?"Send the master":route==="master"?"Send the studio cut":"Play the live version")
 if(route!=="decline"){
   await storyClick("Skip")
   await storyClick("Read scene")
   const transcript=await screening.locator(".air-after").innerText()
   assert.ok(transcript.includes(engineer?"engineer called":route==="master"?"studio cut":"recorder running"))
   await storyClick("Back to the radio")
   await storyClick(engineer?"Call home":"Keep listening")
   await storyClick("Continue")
   await screening.getByText("The phone lines",{exact:true}).waitFor({timeout:5000})
   if(route==="master")await screening.screenshot({path:"frames/lines.png"})
   await storyClick("Take calls live")
   await storyClick("Talk about the writing")
   await storyClick(engineer?"Share the stems":"Call in to June")
 }
 await screening.getByText("Back to the start",{exact:false}).click({timeout:5000})
 console.log(route,"story passed")
}
await screening.close()
console.log("Screening, skip and replay passed")
if(!process.env.STORY_ONLY) await Promise.all([['desktop',1440,880],['phone',390,844],['compact',320,568]].map(async ([name,width,height])=>{
 const page=await browser.newPage({viewport:{width,height},isMobile:name!=='desktop',reducedMotion:name==='compact'?'reduce':'no-preference'})
 const errors=[]
 page.on('pageerror',e=>console.log(e.message)||errors.push(e.message))
 const click=label=>page.getByRole('button',{name:label,exact:true}).click({timeout:9000})
 const snap=label=>page.screenshot({path:'frames/'+name+'-'+label+'.png'})
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("dusty_strings_v1")).state)
 await page.goto(url)
 await click("New Career")
 await page.getByRole("textbox",{name:"Artist Name"}).fill("June Ellis")
 await click("Start Career")
 await page.waitForFunction(()=>!!localStorage.getItem("dusty_strings_v1"))
 await page.evaluate(()=>{
  const key='dusty_strings_v1'
  const save=JSON.parse(localStorage.getItem(key))
  save.state.week=18
  save.state.stories={history:[],seen:{},waiting:[],pending:{id:"wedding",city:"Memphis",song:"County Line",path:[0],started:12,due:18,track:"test"}}
  localStorage.setItem(key,JSON.stringify(save))
 })
 await page.reload()
 if(await page.getByText("Continue Career",{exact:false}).count())await click("Continue Career")
 const fans=(await state()).fans
 await page.getByText("Play the live version",{exact:true}).click({timeout:5000})
 await page.waitForSelector('.air-film')
 assert.equal((await state()).fans,fans+35)
 if(name!=="compact"){
  await page.waitForFunction(()=>document.querySelector('.air-film video')?.currentTime>1.1,null,{timeout:10000})
  await snap('intro')
  assert.equal(await page.locator('video').evaluate(v=>v.videoWidth),name==='phone'?840:1620)
  if(name==='desktop'){
    await click("Mute radio")
    await click("Enable radio sound")
    await click("Pause scene")
    assert.ok(await page.locator("video").evaluate(v=>v.paused))
    await click("Resume scene")
  }
  console.log(name,await page.evaluate(()=>[document.querySelector('video').currentSrc.slice(0,60),document.querySelector('audio').currentTime]))
  if(name==='phone'){
   await page.reload()
   if(await page.getByText("Continue Career",{exact:false}).count())await click("Continue Career")
   await page.waitForSelector('.air-film')
  }
  await page.waitForFunction(()=>document.querySelector('.air-film video')?.currentTime>6)
  await snap('tape')
  await page.waitForFunction(()=>document.querySelector('.air-film video')?.currentTime>12.3)
  await snap('song')
  await page.getByText("Who do you tell?").waitFor()
  await page.waitForTimeout(900)
 }
 await snap('decision')
 await click(name==='desktop'?'Call home':'Keep listening')
 await page.waitForTimeout(850)
 await snap('ending')
 await click('Continue')
 await page.locator('.air-film').waitFor({state:'detached',timeout:5000})
 const after=await state()
 assert.equal(after.fans,fans+35)
 assert.equal(after.stories.broadcastScene,undefined)
 assert.deepEqual(after.stories.waiting[0].path,[0,0])
 assert.equal(after.stories.waiting[0].radioAnswer,name==='desktop'?'call':'listen')
 assert.deepEqual(errors,[])
 console.log(name,'passed')
}))
}finally{await browser.close();server?.httpServer.close()}
