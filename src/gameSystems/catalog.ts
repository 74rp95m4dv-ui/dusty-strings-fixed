import type {CatalogEntry, GameState} from "../gameLogic";

export const editions=[
  ["Deluxe","Deluxe edition",3600,6,16,1,"Pair the original album with a bonus disc of unreleased session demos."],
  ["Gold","10th anniversary",5500,9,23,1.2,"Remaster the original tapes for numbered gold vinyl with a reproduction tour poster."],
  ["Hits","Greatest hits",8700,16,36,.75,"Collect the most popular songs from your independently controlled albums in a boxed set."],
  ["Strings","Acoustic sessions",2100,4,13,.65,"Bring the players back for stripped-down versions of the original songs."]
] as const;
export const runs=[500,1500,3000];
export type PressOrder={album:string;edition:number;qty:number};
export type Pressing=PressOrder & {week:number;title:string;cost:number;sold:number;net:number;lift:number;tracks:string[]};
export const albums=(s:GameState)=>s.catalog.filter(t=>!t.foldedInto&&(t.type==="Album"||t.type==="Live Album"));
export const awardWeeks=(s:GameState)=>s.lastAwardWeek===undefined?0:Math.max(0,s.lastAwardWeek+4-s.week);
export const revivalWeeks=(s:GameState,t:CatalogEntry)=>t.revival?Math.max(0,t.revival.week+4-s.week):0;
export const cult=(t:CatalogEntry)=>(t.revival?.count??0)>=2;
export function quoteEdition(s:GameState,t:CatalogEntry,edition:number,qty:number){
  const [image,label,fee,unit,price,scale,copy]=editions[edition];
  const hits=edition===2;
  const sources=hits?albums(s).filter(a=>a.master?.owns!==false):[t];
  const tracks=sources.flatMap(a=>a.tracks).sort((a,b)=>(b.heat??0)-(a.heat??0))
    .slice(0,hits?16:3).map(r=>r.name);
  const previous=s.pressings?.find(p=>p.edition===edition&&(hits||p.album===t.id));
  const age=s.week-t.releasedWeek;
  const reason=previous?"Already released":hits&&sources.length<2?"Requires two artist-owned albums":
    !hits&&t.master?.owns===false?"Label owns this master":
    edition===1&&age<520?"Unlocks in week "+(t.releasedWeek+520):"";
  const lift=awardWeeks(s)?25:0;
  const revival=sources.some(a=>revivalWeeks(s,a))?30:0;
  const following=sources.some(cult)?10:0;
  const reach=sources.reduce((v,a)=>v+Math.sqrt(a.totalStreams)*.15+Math.sqrt(a.weeklyStreams),0);
  const base=Math.min(3800,(s.fans*.012+s.superfans*.12+reach)*scale);
  const demand=Math.round(base*(100+lift+revival+following)/100);
  const cost=fee+unit*qty;
  const sold=Math.min(qty,demand);
  const net=sold*price-cost;
  return {image,label,copy,price,cost,sold,net,demand,reason,previous,lift,revival,following,tracks,
    title:hits?"Greatest Hits":t.title};
}

// Limited direct sales settle once, separately from ongoing format royalties.
export function pressEdition(s:GameState,order:PressOrder){
  const {album,edition,qty}=order;
  const t=albums(s).find(a=>a.id===album);
  if(!t||!Number.isInteger(edition)||!editions[edition]||!runs.includes(qty))return;
  const {reason,cost,net,sold,lift,title,tracks,label}=quoteEdition(s,t,edition,qty);
  if(reason||cost>s.money||!Number.isFinite(net))return;
  (s.pressings??=[]).unshift({album,edition,qty,week:s.week,title,cost,net,sold,lift,tracks});
  s.money+=net;
  s.totalEarned+=net+cost;
  s.log.unshift({week:s.week,type:net>=0?"good":"neutral",msg:title+" · "+label+" sold "+sold+" of "+qty+" copies."});
}
