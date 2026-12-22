import { createTrackDevelopment, FEATURES, fmtMoney, PRODUCERS, getStudio, type GameState } from "../gameLogic";
import { commitments, itinerary } from "../calendar";
import { prices, cents } from "./prices";

const stages = ["Draft","Written","Available","Pitched","On hold","Cut","Released","Shelved","Vault"] as const;
type Stage = typeof stages[number];
export type Composition = {
  id:number; title:string; writer?:string; stage:Stage; passes:number; pitches:number;
  artist?:string; due?:number; record?:string; released?:number; royalties:number;
  result?:string; followed?:boolean; single?:boolean; base?:number;
};
export type MusicRow = {
  songs:Composition[]; used:number; booked:number[]; sessions:number; fees:number; draws:number;
  contacts:Record<string,number>; history:{week:number;text:string}[];
  contract?:{draw:number;credits:number;target:number;start:number};
  retry:number; lastWeek:number;
};
export type RowAction =
  | {kind:"new";title:string;writer?:string}
  | {kind:"sign"}
  | {kind:"book"|"write"|"demo"|"vault"|"retry"|"ask";id:number}
  | {kind:"pitch";id:number;artist:string};

export function writers(s:GameState) {
  return FEATURES.filter(f=>f.tier===1 && f.genres.includes(s.genre)).slice(0,5);
}
function draft(id:number,title:string,writer?:string):Composition {
  return {id,title,writer,stage:"Draft",passes:0,pitches:0,royalties:0};
}
export function normalizeRow(s:GameState) {
  const r=s.musicRow;
  if(!r || !Array.isArray(r.songs)) {
    const partners=writers(s);
    s.musicRow={songs:[
      {...draft(1,"County Line",partners[0]?.id),result:"Two people pass the same county sign going opposite ways. Give each one a verse."},
      {...draft(2,"Sunday Shoes"),result:"A church bell, a borrowed suit and a pair of worn-out shoes. Start with the walk home."},
      {...draft(3,"Porch Light"),passes:1,result:"The first verse is on tape. Is the light a welcome or a warning?"},
      {...draft(4,"Cold Coffee",partners[1]?.id),result:"Your co-writer has a piano part. Find the words for the morning after a fight."},
      {...draft(5,"River Road"),passes:1,result:"A slow shuffle about a bridge that washed out in spring. Give the guitar a line to answer."}
    ],
      used:0,booked:[],sessions:0,fees:0,draws:0,contacts:{},history:[],retry:0,lastWeek:s.week};
    return;
  }
  r.songs=r.songs.filter(x=>x && Number.isInteger(x.id) && typeof x.title==="string" && stages.includes(x.stage));
  r.used=Math.min(2,Math.max(0,Math.floor(r.used)||0));
  r.booked=Array.isArray(r.booked)?[...new Set(r.booked.filter(i=>Number.isInteger(i)&&i>=0&&i<jobs.length))].slice(0,2):[];
  r.history=Array.isArray(r.history)?r.history.filter(h=>typeof h?.text==="string").slice(0,40):[];
  r.contacts??={};
  for(const key of ["sessions","fees","draws","retry","lastWeek"] as const)
    if(!Number.isFinite(r[key]))r[key]=0;
}
const jobs = [
  ["Demo vocals","Vocals","Tuesday · 10 AM","holler_room","earl",150,3,10,"Sing two guide vocals and double the last chorus."],
  ["Acoustic guitar","Guitar","Monday · 2 PM","garage","dottie",85,2,6,"Bring a capo. The writer wants two stripped-down takes."],
  ["Backing vocals","Vocals","Thursday · 9 AM","rca_studio_b","cassie_bloom",225,4,14,"Sing the low harmony on three new songs."],
  ["Piano overdubs","Keys","Friday · 1 PM","ardent_studio","beau_hardin",180,3,9,"Replace a scratch part with a sparse take and a gospel arrangement."],
  ["Radio jingle","Vocals","Saturday · 10 AM","east_nash_porch","porch_house",95,1,4,"Record two versions of a local radio spot."],
  ["Slide guitar","Guitar","Wednesday · 4 PM","bayou_tape","ray_lee",170,3,10,"Play a bottleneck solo and fills for a blues single."]
] as const;
const rate=(s:GameState,n:number)=>Math.round(n*prices(s.currentYear)/prices(1994));
export function calls(s:GameState) {
  const r=s.musicRow!;
  return jobs.map(([name,type,time,place,producer,pay,hours,energy,description],id)=>{
    const room=getStudio(place)!;
    const client=PRODUCERS.find(x=>x.id===producer)!;
    const repeats=r.contacts[producer]||0;
    const fee=rate(s,pay*(1+Math.min(5,repeats)*.05));
    const locked=id===2 && r.sessions<3;
    return {id,name,type,time,room,client,fee,hours,energy,description,repeats,locked,booked:r.booked.includes(id)};
  }).filter(j=>j.id!==1+(s.week%5));
}
export function rowIncome(s:GameState,offset=1) {
  const r=s.musicRow;
  if(!r)return 0;
  const fees=offset===1 && r.booked.length ? calls(s).reduce((n,j)=>n+(j.booked?j.fee:0),0):0;
  return fees+(r.contract && s.currentPublishing?.id==="row-staff" && s.currentPublishing.weeksLeft>=offset?r.contract.draw:0);
}
export function rowSlots(s:GameState) {
  const road=s.tourActive?itinerary(s)[0]:undefined;
  if(road?.rest)return 0;
  return Math.max(0,Math.min(2-(s.musicRow?.used||0),road?road.free:7-commitments(s,s.week+1)));
}
export function demoFee(s:GameState){return rate(s,Math.max(40,65-5*Math.min(5,s.musicRow!.sessions)))}
export function staffDraw(s:GameState){return rate(s,180)}
export function staffReason(s:GameState) {
  if(s.currentPublishing)return "Already signed";
  if(s.musicRow!.retry>s.week)return "Reapply week "+s.musicRow!.retry;
  return s.musicRow!.songs.filter(x=>x.stage!=="Draft").length<2?"Finish two songs first":"";
}
export function targets(s:GameState,song:Composition) {
  return (s.industry?.acts??[]).filter(a=>a.genre===s.genre && a.retired===null && a.name!==song.artist && a.next>=s.week+6 &&
    !s.musicRow!.songs.some(x=>x.artist===a.name && ["Pitched","On hold","Cut"].includes(x.stage)))
    .sort((a,b)=>a.next-b.next).slice(0,5);
}
function report(s:GameState,text:string) {
  const r=s.musicRow!;
  r.history.unshift({week:s.week,text});
  r.history.length=Math.min(40,r.history.length);
  s.log.unshift({week:s.week,msg:text,type:"neutral"});
}
export function rowAction(s:GameState,a:RowAction):boolean {
  const r=s.musicRow!;
  function spend(energy:number,fee=0) {
    if(!rowSlots(s)||s.energy<energy||(fee>0 && s.money<fee))return false;
    r.used++;s.energy-=energy;s.money-=fee;s.spentEnergyThisWeek=true;
    return true;
  }
  if(a.kind==="new"){
    const title=a.title.trim();
    if(!title || title.length>56 || r.songs.some(x=>x.title.toLowerCase()===title.toLowerCase()) ||
       (a.writer && !writers(s).some(x=>x.id===a.writer)) || r.songs.filter(x=>x.stage==="Draft").length>=8)return false;
    r.songs.unshift(draft(1+Math.max(0,...r.songs.map(x=>x.id)),title,a.writer));
    return true;
  }
  if(a.kind==="sign"){
    if(staffReason(s))return false;
    r.contract={draw:staffDraw(s),credits:0,target:12,start:s.week};
    s.currentPublishing={id:"row-staff",publisherName:"Cedar House Music",type:"co_pub",
      artistSplit:.75,advance:0,advanceRecouped:0,isRecouped:false,termWeeks:52,weeksLeft:52,signedAtWeek:s.week};
    s.pendingPublishingOffers=[];
    report(s,"Signed with Cedar House Music for 52 weeks. Deliver 12 writing credits.");
    return true;
  }
  if(a.kind==="book"){
    const j=calls(s).find(x=>x.id===a.id);
    if(!j||j.locked||j.booked||!spend(j.energy))return false;
    r.booked.push(j.id);
    report(s,j.name+" booked at "+j.room.name+" · "+fmtMoney(j.fee)+" on week close.");
    return true;
  }
  const x=r.songs.find(v=>v.id===a.id);
  if(!x)return false;
  const log=(msg:string)=>{x.result=msg;report(s,"“"+x.title+"” · "+msg)};
  switch(a.kind){
    case "write":
      if(x.stage!=="Draft" || !spend(x.writer?8:6))return false;
      if(++x.passes>=(x.writer?2:3)){
        x.stage="Written";
        if(r.contract)r.contract.credits+=x.writer ? .5 : 1;
        log("Writing complete. Cut a demo or keep it for your own record.");
      }else if(x.id===1 && x.writer)log("The verse tells his side of the story. Your co-writer wants the last chorus to tell hers.");
      else log(x.passes===1?"Verse finished. The chorus needs a hook.":"Chorus finished. One last rewrite.");
      return true;
    case "demo":
      if(x.stage!=="Written"||!spend(4,demoFee(s)))return false;
      x.stage="Available";log("Demo recorded for "+fmtMoney(demoFee(s))+". Ready to pitch.");
      return true;
    case "vault":{
      if(!["Written","Available","Shelved"].includes(x.stage))return false;
      const development=createTrackDevelopment();
      development.writing={...development.writing,completed:true,work:2};
      development.stage="recording";
      (s.vault??=[]).push({name:x.title,cowriterId:x.writer,development});
      x.stage="Vault";log("Sent to the Studio song vault for your own record.");
      return true;
    }
    case "retry":
      if(x.stage!=="Shelved")return false;
      x.stage="Available";log("Back on the pitch list.");return true;
    case "pitch":{
      const artist=targets(s,x).find(t=>t.name===a.artist);
      if(x.stage!=="Available"||!artist||!spend(3))return false;
      x.stage="Pitched";x.artist=artist.name;x.due=s.week+2;x.pitches++;x.followed=false;
      log("Demo sent to "+artist.name+". Review in week "+x.due+".");return true;
    }
    case "ask":
      if(x.stage!=="On hold"||x.followed||!x.due||x.due<=s.week+1)return false;
      x.due=s.week+1;x.followed=true;log(x.artist+" will decide next week.");return true;
  }
  return false;
}

// Stable per submission. Reopening a save or changing tabs never rerolls a pitch.
function roll(s:GameState,x:Composition) {
  let h=s.industry!.seed;
  for(const c of [x.id,x.pitches,x.artist,x.stage].join("/"))h=Math.imul(h^c.charCodeAt(0),16777619);
  return (h>>>0)%100;
}
export function settleRow(s:GameState,prev:GameState) {
  const r=s.musicRow;
  if(!r||r.lastWeek>=s.week)return 0;
  r.lastWeek=s.week;
  if(r.booked.length && prev.musicRow){
    for(const j of calls(prev).filter(x=>x.booked)){
      r.sessions++;r.fees+=j.fee;s.money+=j.fee;s.totalEarned+=j.fee;
      r.contacts[j.client.id]=j.repeats+1;
      report(s,j.client.name+" paid "+fmtMoney(j.fee)+" for "+j.name.toLowerCase()+" at "+j.room.name+".");
    }
  }
  r.booked=[];r.used=0;
  const d=r.contract,p=s.currentPublishing;
  if(d&&p?.id==="row-staff"){
    p.advance+=d.draw;p.isRecouped=false;s.money+=d.draw;r.draws+=d.draw;
    if(p.weeksLeft===1){
      const met=d.credits>=d.target;
      r.retry=s.week+(met?0:26);
      report(s,met?"Cedar House accepted your deliveries. Renewal available.":"Short of 12 credits. Cedar House will reconsider in 26 weeks.");
      delete r.contract;
    }
  }else if(d)delete r.contract;
  let writing=0;
  for(const x of r.songs){
    if(!x.artist)continue;
    const act=s.industry?.acts.find(a=>a.name===x.artist);
    if(x.due && x.due<=s.week){
      const score=roll(s,x);
      delete x.due;
      if(!act||act.retired!==null){
        x.stage="Shelved";x.result="The artist left the circuit. Your demo is available again.";
      }else if(x.stage==="Pitched" && score<55+s.qualityBase*.3+Math.min(12,r.sessions*2)+(x.writer?10:0)-act.fame*.35){
        x.stage="On hold";x.due=s.week+3;
        x.result=act.name+" requested a three-week hold.";
      }else if(x.stage==="On hold" && score<(x.followed?52:72)){
        x.stage="Cut";x.due=act.next;
        x.result=act.name+" recorded the song. Final track list due week "+x.due+".";
      }else if(x.stage==="Cut" && act.released===s.week && score<82){
        x.stage="Released";x.record=act.title;x.released=s.week;x.single=score<22;
        x.base=act.reach;x.result=act.name+" released it on “"+act.title+"”"+(x.single?" as a single.":".");
        s.rep=Math.min(100,s.rep+(x.single?3:1));
        s.industry!.news.unshift({week:s.week,headline:act.name+" records “"+x.title+"”",body:s.artistName+" earns a writing credit on “"+act.title+"”."});
        s.industry!.news.length=Math.min(s.industry!.news.length,80);
      }else{
        x.result=act.name+(x.stage==="Cut"?" left it off the album.":" passed on the song.");
        x.stage="Shelved";
      }
      report(s,"“"+x.title+"” · "+x.result);
    }
    if(x.stage==="Released"&&x.released){
      const reach=act?.released===x.released?act.reach:(x.base||0)*.95**(s.week-x.released);
      const income=Math.round(reach*(x.single ? .00032 : .000082)*(x.writer ? .5 : 1));
      x.royalties+=income;writing+=income;
    }
  }
  if(s.finance)s.finance.weekly.gross+=cents(writing);
  return writing;
}
