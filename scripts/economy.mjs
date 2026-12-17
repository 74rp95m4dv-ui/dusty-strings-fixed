// Run with node scripts/economy.mjs [number of matched career sets].
// Scripted stress test, not a model of typical player decisions.
import {buildSync} from "esbuild";
import {Worker,isMainThread,parentPort,workerData} from "node:worker_threads";
import {createRequire} from "node:module";
if(isMainThread){
 const count=Number(process.argv[2]||1000);
 const bundle=buildSync({stdin:{contents:`
 export * from "./src/gameLogic";
 export * from "./src/gameSystems/road";
 export * from "./src/gameSystems/books";
 export * from "./src/weeklyEconomy";
 export * from "./src/useGameState";
 export * from "./src/simulation";`,resolveDir:process.cwd()},platform:"node",format:"cjs",bundle:true,write:false}).outputFiles[0].text;
 const threads=Math.min(count,8);
 const runs=await Promise.all(Array.from({length:threads},(_,start)=>new Promise((resolve,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:{bundle,count,start,threads}});
  worker.once("message",resolve);worker.once("error",reject);
 })));
 for(const model of ["existing","previous","new"]){
  const rows=runs.flat().filter(row=>row.model===model);
  for(const year of [1,5,10]){
   const values=rows.map(row=>row[year]).sort((a,b)=>a-b);
   console.log({model,year,count:rows.length,median:(values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2,negative:values.filter(v=>v<0).length,unclassifiedWeeks:rows.reduce((sum,r)=>sum+r["unknown"+year],0)});
  }
 }
} else {
 const {bundle,count,start,threads}=workerData;
 const module={exports:{}};
 new Function("module","require",bundle)(module,createRequire(import.meta.url));
 const g=module.exports;
 const rows=[];
 for(let i=start;i<count;i+=threads)for(const model of ["existing","previous","new"]){
  let s=structuredClone(g.INITIAL_STATE);
  const row={model,unknown:0};
  const year=[1990,2005,2018,2025][i%4];
  const arch=Object.values(g.ARCHETYPES)[i%12];
  Object.assign(s,{screen:"game",simulation:g.createSimulation(i+1),balanceProfile:"progression_v2",overheadModel:"gentle_ramp",
   city:"Nashville, TN",archetype:arch.id,genre:arch.genre,artistName:"Road test",currentYear:year,week:1+(year-1990)*52,
   regularFans:model==="new"?0:undefined, finance:model!=="existing"?g.newFinance():undefined});
  s.weeklyExpenses=g.calculateWeeklyOverhead(s);
  for(let k=1;k<=520;k++){
   // One active catalog title, refreshed annually. Vary audience and touring frequency by seed.
   if(k%52===1){
    s.catalog=[{id:String(k),title:"Test",type:"Single",genre:s.genre,quality:65,appeal:6.5,tracks:[{name:"Test",development:g.createTrackDevelopment()}],
     lifecycle:"Normal",outcome:"Moderate",releasedWeek:s.week,peakStreams:5000*(1+i%17),weeklyStreams:5000*(1+i%17),totalStreams:0,
     streamFloor:100,decayRate:.97,format:g.getMarketEra(s.currentYear).formats[0],weeksActive:0,hasMusicVideo:false,comebackCooldown:0}];
    s.totalReleases++;s.weeksSinceRelease=0;
   }
   if(k%(2+i%5)===0 && s.money>=0){
    const city=g.CITIES[k%3===0?1:0],v=city.venues[Math.min(3,Math.floor(s.fans/3500))];
    const q={cityName:city.name,region:city.region,genreMod:city.genreMod,travelCost:city.travelCost,venueName:v.name,venueTier:v.tier,venueCost:v.cost,venueCap:v.cap};
    const booking=g.quote(s,q,s.city);
    if(s.money>=booking.prepaid/100){
     s.money-=booking.prepaid/100;
     s.tourActive={shows:[{...q,booking}],results:[],progress:0,ticketMult:1,demandDecayIndex:0,showsPerWeek:1};
    }
   }
   const previousWeek=s.week;
   s=g.advanceWithSimulation(s);
   if(s.week!==previousWeek+1)throw Error("Simulation stalled at week "+previousWeek);
   const e=s.weeklyLedger[0];
   if(e.unclassifiedCash) row.unknown++;
   const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
   if(!Number.isFinite(s.money)||Math.abs(e.openingCash+sum(e.incomeByCategory)-sum(e.costByCategory)-e.closingCash)>.005)
     throw Error(JSON.stringify({i,k,model,e}));
   if([52,260,520].includes(k)){row[k/52]=Math.round(s.money);row["unknown"+k/52]=row.unknown;}
   // Trim presentation history between weeks to bound cloning costs.
   s.weeklyLedger.length=Math.min(3,s.weeklyLedger.length);s.cashJournal=[];s.log.length=Math.min(s.log.length,5);
   s.tourHistory=s.tourHistory.slice(0,3);
  }
  rows.push(row);
 }
 parentPort.postMessage(rows);
}
