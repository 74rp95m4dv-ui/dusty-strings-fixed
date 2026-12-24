const { chromium }=require('playwright'),fs=require('fs'),path=require('path')
const page=process.argv[2]||'1',keys=[
  ['home90','home00','home10','home25','smoke','dottie','ridge10','ridge25','cafe','press','guitars','agents'],
  ['hard','wheel','depot','radio','rose','blue','stag','palace','pawn','vinyl','green','queen','freight','lease'],['rose-after','stag-after','blue-after','palace-after','radio-after','queen-after']
][page-1]
;(async()=>{
const b=await chromium.launch({})
try{
const p=await b.newPage({viewport:{width:1320,height:300}})
await p.setContent('<body style="margin:0;background:#201914;color:wheat;display:grid;grid-template-columns:repeat(4,1fr);font:16px Georgia">'+keys.map(k=>fs.existsSync('art/'+k+'.webp')?'<figure style="margin:0;text-align:center;padding:10px"><img style="width:100%" src="data:image/webp;base64,'+fs.readFileSync('art/'+k+'.webp').toString('base64')+'"><figcaption>'+k+'</figcaption></figure>':'').join(''))
await p.screenshot({fullPage:true,path:'work/gallery'+page+'.png'})
}finally{await b.close()}
})()
