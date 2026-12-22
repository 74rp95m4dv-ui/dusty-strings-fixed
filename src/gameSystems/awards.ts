import { AWARDS, RIVALS, clamp, type GameState, type Genre, type AwardPresentation } from "../gameLogic";
import { addMomentum } from "./career";

export const categories = ["local_pick","breakthrough","critics_choice","country_record","blues_record","grammy"] as const;
export type Category = typeof categories[number];
export const prize = (id:Category)=>AWARDS.find(a=>a.id===id)!;
export const campaigns=[
  ["Interview","Industry interviews","Trade radio",500,4,"Tell the story behind your record on three morning shows. Stations send the tapes to academy voters."],
  ["Listening","Listening party","Academy members",2500,9,"Host a private playback in Nashville and take questions from the voting members."],
  ["Press","National press","Magazine covers",10000,12,"Bring the band to a week of cover shoots and take readers behind the scenes."],
  ["Gala","Full awards campaign","National showcase",25000,18,"Play the gala, host a press dinner and send a record to every voter."]
] as const;
export const campaignCost=campaigns[0][3];
export function campaignPlan(ids:number[]){
  const cost=ids.reduce((v,i)=>v+campaigns[i][3],0);
  const fatigue=Math.max(0,ids.length-2)*19;
  const bonus=ids.reduce((v,i)=>v+campaigns[i][4],0)-fatigue;
  return {cost,bonus,fatigue};
}
export function fundedBonus(season:Season){
  return season.events?campaignPlan(season.events).bonus:season.campaign?3:0;
}
export const rules: Record<Category,string> = {
  local_pick:"Any release. Hometown standing and quality count most.",
  breakthrough:"First three years after debut or fame below 45. Equal weight for quality and reach. One career win.",
  critics_choice:"Studio and live albums. Critics favor quality over popularity.",
  country_record:"Country releases. Reach leads, followed by quality and recognition.",
  blues_record:"Blues releases. Quality leads, followed by reach and recognition.",
  grammy:"All genres. Quality, peak reach and reputation count toward the national prize."
};

interface Entry {
  key:string;
  artist:string;
  title:string;
  genre:Genre;
  album:boolean;
  quality:number;
  reach:number;
  recognition:number;
  debut:number;
  fame:number;
  player?:boolean;
}
interface Finalist {
  artist:string;
  key:string;
  title:string;
  player?:boolean;
  merit:number;
  votes?:number;
}
interface Ballot {
  category:Category;
  nominees:Finalist[];
  missed?:string;
  streak?:number;
}
interface Season {
  year:number;
  ballots:Ballot[];
  campaign?:Category;
  events?:number[];
  closed?:boolean;
}
export interface AwardState {
  choices:Partial<Record<Category,string>>;
  previous:Entry[];
  season?:Season;
  history:Season[];
}
export type AwardAction = {kind:"enter"; category:Category; release:string} | {kind:"campaign";category:Category;events?:number[]};

function ensure(s:GameState) {
  const a:AwardState=s.awardState??={choices:{},previous:[],history:[]};
  return a;
}

export function awardDates(week:number) {
  const yearIndex=Math.floor((week+3)/52);
  const nominations=yearIndex*52+44;
  return {year:1990+yearIndex,first:Math.max(1,nominations-52),nominations,ceremony:nominations+4};
}

function eligible(s:GameState,e:Entry,c:Category) {
  switch(c) {
    case "breakthrough":return (awardDates(s.week).nominations-e.debut<=156 || e.fame<45) &&
      !(e.player?s.awardsWon.includes(c):s.awardState?.history.some(h=>h.ballots.find(b=>b.category===c)?.nominees[0]?.key===e.key));
    case "critics_choice":return e.album;
    case "country_record":return e.genre==="Country";
    case "blues_record":return e.genre==="Blues";
    default:return true;
  }
}

function merit(s:GameState,e:Entry,c:Category) {
  const q=e.quality;
  const reach=clamp(Math.log10(1+e.reach)*13,0,100);
  const rep=e.recognition;
  const home=s.scene?.cities[s.scene.hometown]?.standing??0;
  const scores:Record<Category,number>={
    local_pick:q*.4+(e.player?home:rep)*.6,
    breakthrough:q*.5+reach*.5,
    critics_choice:q*.92+reach*.08,
    country_record:q*.3+reach*.5+rep*.2,
    blues_record:q*.55+reach*.3+rep*.15,
    grammy:q*.5+reach*.25+rep*.25
  };
  return Math.round(scores[c]*10)/10;
}

export function submissions(s:GameState,c:Category) {
  const d=awardDates(s.week);
  const debut=Math.min(s.week,...s.catalog.map(t=>t.releasedWeek),...s.discography.map(t=>t.releasedWeek));
  return s.catalog.filter(t=>!t.foldedInto && t.releasedWeek>=d.first && t.releasedWeek<d.nominations && t.releasedWeek<=s.week)
    .map((t):Entry=>({artist:s.artistName,key:t.id,title:t.title,genre:t.genre,album:t.type==="Album"||t.type==="Live Album",
      quality:t.quality,reach:Math.max(t.awardPeak??0,t.peakStreams,t.streamStats?.peakStreams??0,t.weeklyStreams),recognition:s.rep,fame:s.fame,debut,player:true}))
    .filter(t=>eligible(s,t,c)).sort((a,b)=>merit(s,b,c)-merit(s,a,c));
}

function nationalEntry(s:GameState,i:number):Entry {
  const a=s.industry!.acts[i];
  return {key:"act-"+i,artist:a.name,title:a.title,genre:a.genre,album:true,quality:a.quality,
    reach:Math.max(a.awardPeak??0,a.reach),recognition:a.fame,fame:a.fame,debut:a.debut};
}

// A second release can replace an act's record before ballots close.
export function retainAwardsEntries(s:GameState) {
  const nextWeek=s.week+1;
  const dates=awardDates(nextWeek);
  if(nextWeek>dates.nominations) return;
  s.industry?.acts.forEach((a,i)=>{
    if(a.released>=dates.first && a.released<dates.nominations && a.next===nextWeek && a.retired===null)
      ensure(s).previous.push(nationalEntry(s,i));
  });
}

function field(s:GameState) {
  const d=awardDates(s.week);
  const entries=[...ensure(s).previous];
  s.industry?.acts.forEach((a,i)=>{
    if(a.released>=d.first && a.released<d.nominations) entries.push(nationalEntry(s,i));
  });
  for(const r of s.rivals??[]) {
    const a=RIVALS.find(x=>x.id===r.id);
    if(a && r.lastReleaseTitle && r.lastReleaseWeek>=d.first && r.lastReleaseWeek<d.nominations)
      entries.push({key:"rival-"+r.id,artist:a.name,title:r.lastReleaseTitle,genre:a.genre,quality:r.lastReleaseQuality,
        reach:(r.fans*4+r.fame*3000)*(r.lastReleaseQuality/65)**2,recognition:r.rep,fame:r.fame,album:false,debut:-200});
  }
  return entries;
}

function ballot(s:GameState,category:Category,entries:Entry[]):Ballot {
  const players=submissions(s,category);
  const choice=ensure(s).choices[category];
  const selected=choice?players.find(t=>t.key===choice):players[0];
  const pool:Entry[]=category==="local_pick"?(s.scene?.cities[s.scene.hometown]?.acts??[]).map(a=>({
    key:a.id,artist:a.name,title:a.lastReleaseTitle??a.residency,album:false,genre:a.genre,
    quality:a.lastReleaseQuality??a.fame,reach:0,recognition:a.buzz,fame:a.fame,debut:0
  })):entries.filter(e=>eligible(s,e,category));
  if(selected) pool.push(selected);
  const ranked=pool.map((e):Finalist=>({key:e.key,artist:e.artist,title:e.title,merit:merit(s,e,category),player:e.player}))
    .sort((a,b)=>b.merit-a.merit);
  const unique=new Set<string>();
  const nominees=ranked.filter(n=>{
    if(unique.has(n.key)) return false;
    unique.add(n.key);
    return true;
  }).slice(0,category==="local_pick"?3:5);
  const missed=selected && !nominees.some(n=>n.player)
    ?selected.title+" scored "+merit(s,selected,category)+". The shortlist cutoff was "+nominees[nominees.length-1].merit+"." :
    choice && choice!=="pass" && !selected?"Entry no longer eligible":undefined;
  return {category,nominees,missed};
}

export function awardAction(s:GameState,action:AwardAction) {
  const d=awardDates(s.week);
  const a=ensure(s);
  const c=action.category;
  if(!categories.includes(c)) return;
  if(action.kind==="enter") {
    if(s.week>=d.nominations) return;
    if(action.release && action.release!=="pass" && !submissions(s,c).some(t=>t.key===action.release)) return;
    a.choices[c]=action.release;
    return;
  }
  const ids=action.events;
  if(ids && (!ids.length || new Set(ids).size!==ids.length || ids.some(i=>!Number.isInteger(i)||!campaigns[i]))) return;
  const cost=ids?campaignPlan(ids).cost:campaignCost;
  const current=a.season;
  if(!current || current.year!==d.year || current.closed || current.campaign || s.week<d.nominations ||
    s.week>=d.ceremony || s.money<cost || !current.ballots.find(b=>b.category===c)?.nominees.some(n=>n.player)) return;
  current.campaign=c;
  if(ids) current.events=[...ids];
  s.money-=cost;
  s.log.unshift({week:s.week,msg:"Awards campaign · "+prize(c).name,type:"neutral"});
}

function jury(seed:number,key:string) {
  let x=seed;
  for(const ch of key) x=Math.imul(x^ch.charCodeAt(0),16777619);
  x=Math.imul(x^(x>>>16),0x7feb352d);
  return ((x^(x>>>15))>>>0)/4294967296;
}

export function tickAwards(s:GameState):AwardPresentation|null {
  const d=awardDates(s.week);
  if(s.week<d.nominations || s.week>d.ceremony) return null;
  const a=ensure(s);
  if(a.history[0]?.year===d.year) return null;
  if(a.season?.year!==d.year) {
    const entries=field(s);
    a.season={year:d.year,ballots:categories.map(c=>ballot(s,c,entries))};
    a.choices={};
    a.previous=[];
    const count=a.season.ballots.filter(b=>b.nominees.some(n=>n.player)).length;
    s.log.unshift({week:s.week,msg:d.year+" nominations · "+count+" for your act. See Career → Awards.",type:count?"good":"neutral"});
  }
  if(s.week!==d.ceremony) return null;
  const season=a.season;
  const wins:Category[]=[];
  for(const b of season.ballots) {
    for(const n of b.nominees) {
      const bonus=n.player && season.campaign===b.category?fundedBonus(season):0;
      const vote=jury(s.simulation.seed,d.year+b.category+n.key);
      n.votes=Math.round((n.merit+bonus+12*(vote-.5))*10)/10;
    }
    b.nominees.sort((x,y)=>y.votes!-x.votes!);
    const winner=b.nominees[0];
    if(!winner) continue;
    const last=a.history[0]?.ballots.find(item=>item.category===b.category);
    const previous=last?.nominees[0];
    if(last && previous && a.history[0].year===d.year-1 &&
      (winner.player ? previous.player : !previous.player && previous.key===winner.key))
      b.streak=(last.streak??1)+1;
    if(winner.player) wins.push(b.category);
    else {
      const rival=s.rivals?.find(r=>"rival-"+r.id===winner.key);
      if(rival) rival.awardsWon++;
      const act=s.industry?.acts.find((_,i)=>"act-"+i===winner.key);
      if(act) {
        act.trophies=(act.trophies??0)+1;
        act.awardWeek=s.week;
      }
    }
  }
  season.closed=true;
  a.history.unshift(season);
  delete a.season;
  if(!wins.length) {
    s.log.unshift({week:s.week,msg:d.year+" award results are in Career → Awards.",type:"neutral"});
    return null;
  }
  s.awardsWon.push(...wins);
  const trophies=wins.map(prize);
  const money=trophies.reduce((sum,t)=>sum+t.money,0);
  const famePerk=Math.ceil(trophies.reduce((sum,t)=>sum+t.famePerk,0)*.3);
  const repPerk=Math.ceil(trophies.reduce((sum,t)=>sum+t.repPerk,0)*.2);
  s.money+=money;
  s.totalEarned+=money;
  s.fame=clamp(s.fame+famePerk,0,100);
  s.rep=clamp(s.rep+repPerk,0,100);
  addMomentum(s,12);
  s.lastAwardWeek=s.week;
  const name=trophies.map(t=>t.name).join(" · ");
  s.log.unshift({week:s.week,msg:d.year+" awards · "+name,type:"great"});
  return {id:wins[0],week:s.week,name,desc:"The "+d.year+" jury results are in Career → Awards. New pressings in Studio → Catalog get 25% more demand for four weeks.",famePerk,repPerk,money};
}
