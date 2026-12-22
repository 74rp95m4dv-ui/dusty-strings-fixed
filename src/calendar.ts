import type {CampaignAllocation, GameState, ReleaseFormat, ReleaseType, TourStop, CatalogEntry} from "./gameLogic";
import {miles} from "./gameSystems/prices";

export type Launch = {id:string; week:number; lead:number; allocation?:CampaignAllocation; override?:boolean; format?:ReleaseFormat};
export type CareerCalendar = {
  launches: Launch[];
  notes?: import("./planner").Note[];
  reminders?: string[];
  visibleWeek?: number;
  strain?: number;
  report?: {week:number; cities:string[]; missed:string[]; fans:number; energy:number; net:number; recovery:number};
};

export function calendar(s:GameState) {
  return s.calendar ??= {launches:[]} as CareerCalendar;
}

export function normalizeCalendar(s:GameState) {
  const c=calendar(s);
  if(c.notes)c.notes=Array.isArray(c.notes)?c.notes.filter(n=>n&&typeof n.id==="string"&&/^\d{1,12}$/.test(n.id)&&
    typeof n.title==="string"&&n.title.trim()&&Number.isInteger(n.week)&&n.week>=s.week&&n.week<=s.week+52&&
    Number.isInteger(n.day)&&n.day>=1&&n.day<=7):[];
  if(c.reminders)c.reminders=Array.isArray(c.reminders)?c.reminders.filter(k=>typeof k==="string"&&Number(k.split(":")[0])>=s.week):[];
  const ids=new Set<string>();
  c.launches=(Array.isArray(c.launches)?c.launches:[]).filter(l=>{
    if(!l || !Number.isInteger(l.week) || l.week<=s.week || ids.has(l.id) ||
        !s.unreleased.some(p=>p.id===l.id && p.tracks[l.lead])) return false;
    ids.add(l.id);
    return true;
  });
  for(const p of [...s.catalog,...s.discography,...s.unreleased]){
    p.tracks?.forEach((t,i)=>t.recordingId ??= p.id+"-"+i);
  }
  s.project?.tracks.forEach((t,i)=>t.recordingId ??= t.studioIdKey ?? "session-"+s.week+"-"+i);
  for(const r of s.catalog){
    const i=r.promotion?.followUpTrackIndex;
    if(!r.singleHistory && i!=null) r.singleHistory=[{index:i,week:r.promotion?.actions.find(a=>a.action==="follow_up_single")?.week??r.releasedWeek}];
  }
}

const family=(type:ReleaseType)=>type==="Live Album"?"Album":type;
export function outlook(s:GameState,type:ReleaseType,week=s.week,id="",follow=false) {
  const group=family(type);
  const major=s.currentLabel?.type==="major";
  const signed=!!s.currentLabel;
  const gap=group==="Album"?(major?40:26):group==="EP"?(major?24:16):(major?12:8);
  const ideal=type==="Live Album"?78:group==="Album"?52:group==="EP"?26:s.currentYear>=2018?8:s.currentYear>=2012?10:12;
  const history=s.discography.map(p=>({type:p.type,week:p.releasedWeek}));
  for(const r of s.catalog){
    if(!s.discography.some(p=>p.id===r.id)) history.push({type:r.type,week:r.releasedWeek});
    for(const h of r.singleHistory??[]) history.push({type:"Single",week:h.week});
  }
  const dates=history.filter(h=>family(h.type)===group).map(h=>h.week).sort((a,b)=>b-a);
  const last=dates[0]??-1000;
  const earliest=Math.max(last+gap,group==="Album" && dates.length>1?dates[1]+52:0);
  const queued=(s.calendar?.launches??[]).filter(l=>l.id!==id);
  const same=queued.filter(l=>family(s.unreleased.find(p=>p.id===l.id)?.type??"Single")===group);
  const albums=[...dates,...same.map(l=>l.week),week].sort((a,b)=>a-b);
  const crowded=group==="Album" && albums.some((d,i)=>i>=2 && d-albums[i-2]<52 && d>=week && albums[i-2]<=week);
  let reason="";
  if(queued.some(l=>l.week===week)||(!follow && history.some(h=>h.week===week))) reason="Choose a different launch week.";
  else if(signed && week<earliest) reason="Label window opens in week "+earliest+".";
  else if(signed && (crowded||same.some(l=>Math.abs(l.week-week)<gap))) reason="Conflicts with your label calendar.";
  const interval=week-last;
  const pressure=Math.max(0,1-interval/ideal);
  const fatigue=Math.max(0,(s.marketSaturation??0)-5*(week-s.week));
  const extra=group==="Album" && dates.filter(d=>week-d<52).length>=2?0.35:0;
  const penalty=Math.min(.8,pressure*.6+extra+Math.max(0,fatigue-45)/170);
  const active=Math.max(s.calendar?.visibleWeek??0,...history.map(h=>h.week));
  const anticipation=history.length && active>0 ? Math.min(.15,Math.max(0,interval-4)*.008)*(Math.max(0,1-(week-active)/40)) : 0;
  const factor=1-penalty+(penalty?0:anticipation);
  return {reason,earliest:Math.max(s.week,earliest),recommended:Math.max(s.week,last+ideal,signed?earliest:0),factor,percent:Math.round((factor-1)*100)};
}

export function usedSingle(r:CatalogEntry,index:number){
  return index===r.leadTrackIndex || r.singleHistory?.some(h=>h.index===index);
}

export type RouteEdit="up"|"down"|"repeat"|"remove"|"split"|"rest"|"optimize";
export function editRoute(s:GameState,index:number,action:RouteEdit){
  const tour=s.tourActive, stops=tour?.shows??s.tourQueue;
  if(index<(tour?.progress??0)||!stops[index]) return;
  const stop=stops[index];
  if(action==="rest"){stop.restBefore=!stop.restBefore;return}
  if(action==="split"){stop.newWeek=!stop.newWeek;return}
  // Deposits and crew costs belong to the contracted route.
  if(tour)return;
  if(action==="remove") stops.splice(index,1);
  if(action==="repeat"){stop.repeatNight=true;stops.splice(index+1,0,{...stop,newWeek:false,restBefore:false})}
  if(action==="optimize"){
    let from=s.city;
    const pool=stops.splice(0);
    while(pool.length){
      pool.sort((a,b)=>miles(from,a.cityName)-miles(from,b.cityName));
      const next=pool.shift()!;
      stops.push(next);
      from=next.cityName;
    }
  }
  if(action==="up"||action==="down"){
    const target=index+(action==="up"?-1:1);
    if(stops[target]) [stops[target],stops[index]]=[stops[index],stops[target]];
  }
}

export function performanceCost(tier:number){
  return tier<=2?8:tier<=4?10:tier<=6?12:15;
}
export type Night={index:number;city:string;day:number;distance:number;travel:number;energy:number;run:number};
export type RoadWeek={commitments:number;week:number;dates:Night[];rest:boolean;index:number;days:number;energy:number;free:number};
export function commitments(s:GameState,week:number) {
  const opening=s.activeOpeningAct && week-s.week<=s.activeOpeningAct.showsCount-s.openingActProgress ? 1 : 0;
  const appearance=week===s.week+1 && ["live_appearance","radio_push"].includes(s.activePromotion?.pendingAction??"") ? 1 : 0;
  return Math.min(7,(week===s.week+1?s.musicRow?.used??0:0)+opening+appearance+(s.festivalBookings??[]).filter(f=>!f.completed&&f.performanceWeek===week).length);
}
export function itinerary(s:GameState):RoadWeek[]{
  const active=s.tourActive, stops=active?.shows??s.tourQueue;
  const first=active?.progress??0;
  const pace=active?(active.showsPerWeek??1):(s.tourPace??3);
  const weeks:RoadWeek[]=[];
  function add(index:number,rest=false){
    const week=s.week+weeks.length+1;
    const booked=commitments(s,week);
    const w:RoadWeek={week,commitments:booked,dates:[],rest,index,days:0,energy:0,free:7-booked};
    weeks.push(w);
    return w;
  }
  let w:RoadWeek|undefined;
  for(let i=first;i<stops.length;i++){
    const stop=stops[i];
    const distance=stop.booking?.distance??miles(stops[i-1]?.cityName??s.city,stop.cityName);
    const travel=Math.min(6,Math.floor(distance/480));
    if(stop.restBefore){add(i,true);w=undefined}
    if(!w||stop.newWeek)w=add(i);
    while(w.dates.length>=pace||w.free<travel+1) w=add(i);
    const prior=w.dates[w.dates.length-1];
    const run=prior&&!travel?prior.run+1:1;
    const energy=performanceCost(stop.venueTier)+travel*(s.wealth?.owned.includes("jet")?2:4)+(distance>=150&&!travel&&prior?2:0);
    w.days+=travel+1;
    w.energy+=energy;
    w.free=7-w.days-w.commitments;
    w.dates.push({index:i,city:stop.cityName,day:w.days,distance,travel,energy,run});
  }
  return weeks;
}

export function studioLimit(base:number,w?:RoadWeek,other=0){
  const workload=w?w.dates.length+w.commitments:other;
  if(!workload&&!w?.rest)return base;
  if(w?.rest||workload>=4)return 0;
  return Math.min(w?.free??7-other,Math.max(1,Math.floor(base*(4-workload)/4)));
}
