const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
const b=await chromium.launch({})
try{
const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
await p.goto(require('url').pathToFileURL(path.resolve('Nashville.html')).href)
const click=sel=>p.locator(sel).first().click({timeout:3000}),esc=()=>p.keyboard.press('Escape')
const shot=async(name)=>{await p.waitForTimeout(200);await p.mouse.move(1,1);await p.screenshot({path:'work/'+name+'.png'})}
const era=i=>click('[data-era="'+i+'"]'),visit=async id=>{await click('#places');await click('button[data-id="'+id+'"]')}
const check=async(w,ids)=>{
 await p.setViewportSize({width:w,height:w<701?820:900})
 await p.waitForTimeout(326)
 for(const id of ids){
  await visit(id)
  if(await p.locator('#enter').count()){
    await click('#enter');await p.locator('.room-art img').evaluate(i=>i.decode())
    let n=await p.locator('.spot').count()
    for(let j=0;j<n;j++){
      const sel='[data-spot="'+j+'"]'
      assert.ok((await p.locator(sel).getAttribute('aria-label')).length>3)
      await click(sel)
      assert.ok((await p.locator('#observations p').innerText()).length>30)
      assert.equal(await p.locator('#observations h3').innerText(),await p.locator(sel).getAttribute('aria-label'))
      if(['dottie','smoke','home','blue','ridge'].includes(id)&&j===0)await shot(id+w)
    }
    await click('#roomAction');await click('#backRoom')
    await esc()
  }
  await click('#inspect');await esc()
  assert.equal(await p.locator('#place').isHidden(),true)
 }
}
await click('#places')
const places=await p.locator('button[data-id]').evaluateAll(a=>a.map(b=>b.dataset.id))
assert.equal(places.length,19)
await esc()
await check(1440,places)
await era(1);await check(390,['home','pawn','ridge'])
await era(2);await check(390,['home','pawn','ridge'])
await era(3);await click('#lighting');await click('[data-time="2"]')
await check(390,places)
await check(320,['home','ridge','dottie','blue'])
await check(1160,['ridge','blue'])
console.log('Room visits, click targets and Escape OK',errors)
assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
