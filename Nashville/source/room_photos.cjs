// Photograph the rooms for Inspect room. Build the city first, then from the repository root:
//   node Nashville/source/room_photos.cjs [room ...]
const fs=require('fs'),path=require('path'),http=require('http')
const {chromium}=require('playwright-core')
const root=path.resolve(__dirname,'../..'),types={html:'text/html',js:'text/javascript'}
// place id, room and career year
const all=[['home',1990,'home90'],['home',2025,'home25'],['dottie',2025],['guitars',2025],['cafe',2025],['press',2025],['radio',2025],['wheel',2025],['hard',2025],['agents',2025],['smoke',2025],
  ['rose',2025],['stag',2025],['blue',2025],['pawn',1990,'pawn'],['pawn',2025,'vinyl'],['palace',2025],['queen',2025],['depot',2025],['ridge',1990,'freight'],['ridge',2025,'ridge25']].map(([id,year,room])=>({id,year,room:room||id}))
;(async()=>{
  const wanted=process.argv.slice(2),jobs=all.filter(j=>!wanted.length||wanted.includes(j.room))
  const server=http.createServer((q,r)=>fs.readFile(path.join(root,'public',q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split('?')[0].split('.').pop()]||'image/webp'});r.end(d)})).listen(0,'127.0.0.1')
  const browser=await chromium.launch({channel:'chromium',args:['--use-angle=d3d11','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1600,height:1000}})
  let year
  for(const job of jobs){
    if(year!==job.year){
      year=job.year
      await page.goto('http://127.0.0.1:'+server.address().port+'/city/index.html?year='+year)
      await page.waitForFunction(()=>!document.querySelector('#roam').disabled&&!document.querySelector('#roam').hidden,null,{timeout:60000})
      await page.addStyleTag({content:'#walkthrough>:not(canvas){display:none!important}#walkthrough{animation:none!important}'})
    }
    await page.click('#places');await page.click('[data-id="'+job.id+'"]');await page.click('#walk')
    await page.waitForSelector('#walkthrough canvas');await page.waitForTimeout(1300)
    const png=(await page.screenshot()).toString('base64')
    const webp=await page.evaluate(async data=>{
      const image=new Image();image.src='data:image/png;base64,'+data;await image.decode()
      const c=document.createElement('canvas');c.width=image.width;c.height=image.height
      c.getContext('2d').drawImage(image,0,0)
      return c.toDataURL('image/webp',.86).split(',')[1]
    },png)
    fs.writeFileSync(path.join(root,'Nashville/art/hall-'+job.room+'.webp'),Buffer.from(webp,'base64'))
    console.log(job.room,Math.round(webp.length*.75/1024)+' KB')
    await page.keyboard.press('KeyE');await page.waitForSelector('#walkthrough',{state:'detached'});await page.click('#place [data-close]')
  }
  await browser.close();server.close()
})()
