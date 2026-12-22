import {rentalDesk} from "./gameSystems/business";
import {studioPlan} from "./gameSystems/wealth";
import {getLoanDue} from "./loanSystem";
import { itinerary, calendar, commitments } from "./calendar";
import { fmtMoney, getLabelDeliverySummary, type GameState } from "./gameLogic";
import { calls } from "./gameSystems/musicRow";
import { awardDates } from "./gameSystems/awards";
import { newspaperIssueYear } from "./newspaperFormat";

export const planArt={Typewriter:"Writing",OnAir:"Interview",Showcase:"Radio",Reels:"Studio",Roadcase:"Rehearsal",Tickets:"Concert",Single:"Release",Sponsor:"Sponsor",Delivery:"Delivery",Payment:"Payment",Award:"Awards"};
export type Note = {id:string; title:string; week:number; day:number; image?:string};
export type PlanAction =
  | {kind:"remind"; key:string}
  | {kind:"note"; image?:string; title:string; week:number; day:number; id?:string}
  | {kind:"remove"; id:string}
  | {kind:"release"; id:string; week:number};
export type Booking = {
  key:string; title:string; detail:string; week:number; day:number; image:string;
  due?:boolean; timed?:boolean; conflict?:string; note?:string; release?:string;
};
export const horizon=52;
// Match the newspaper's Jan 1 anchor. The extra day(s) after week 52 are outside play.
export function dateOf(week:number,day=1){
  return new Date(Date.UTC(newspaperIssueYear(week),0,7*((week-1)%52)+day));
}
export function slot(date:Date){
  const year=date.getUTCFullYear();
  const index=(date.getTime()-Date.UTC(year,0,1))/86400000;
  return {week:(year-1990)*52+1+Math.floor(index/7), day:index%7+1, playable:index<364};
}
export function bookings(s:GameState){
  const events:Booking[]=[];
  const next=s.week+1, end=s.week+horizon;
  function add(id:string,week:number,image:string,title:string,detail:string,options:Partial<Booking>={}){
    if(week>=s.week && week<=end)events.push({key:week+":"+id,week,day:1,image,title,detail,...options});
  }
  for(const n of s.calendar?.notes??[])add("note:"+n.id,n.week,n.image&&Object.prototype.hasOwnProperty.call(planArt,n.image)?n.image:"Typewriter",n.title,"Personal plan only. This does not spend energy or reserve a studio.",{day:n.day,note:n.id,timed:true});
  for(const l of s.calendar?.launches??[]){
    const p=s.unreleased.find(p=>p.id===l.id);
    if(p)add("release:"+l.id,l.week,"Single",p.title,p.type+" release · Studio",{release:l.id});
  }
  if(s.wealth?.business?.managed){
    const w=s.wealth;
    const {offers,rate}=rentalDesk(s,studioPlan(w.rooms,0,w.owned.includes("deck")).rate);
    for(const o of offers.filter(o=>o.booked)){
      add("rental:"+o.id,next,"ridgeline/"+o.image,"Ridgeline · "+o.name,
        o.when+" · "+o.kind+" · "+fmtMoney(rate*o.days),{day:o.id===5?5:o.slots[0]});
    }
  }
  if(s.encoreOffer)add("extension",s.encoreOffer.expires,"ridgeline/Hall","Second leg offer","Launch the extension in Live by this week.",{due:true});
  const stops=s.tourActive?.shows??s.tourQueue;
  const road=itinerary(s);
  for(const w of road){
    if(w.rest)add("rest",w.week,"Roadcase","Recovery week","Tour break · No shows or sessions");
    for(const d of w.dates){
      const stop=stops[d.index];
      add("tour:"+d.index+":"+d.city,w.week,d.index%2?"Tickets":"Roadcase",stop.venueName,
        d.city+" · "+(stop.capture?"Live recording · ":"")+(s.tourActive?"On tour":"Proposed route")+" · "+d.energy+" energy",{day:d.day,timed:true});
      for(let i=1;i<=d.travel;i++)add("travel:"+d.index+":"+i,w.week,"Roadcase","Travel to "+d.city,
        d.distance+" miles · "+(s.tourActive?"On tour":"Proposed route"),{day:d.day-i,timed:true});
    }
  }
  for(const f of s.festivalBookings)if(!f.completed)add("fest:"+f.festivalId,f.performanceWeek,"Tickets",f.festivalName,f.stage+" · "+fmtMoney(f.artistPay??f.pay));
  const opening=s.activeOpeningAct;
  if(opening)for(let i=s.openingActProgress;i<Math.min(opening.showsCount,s.openingActProgress+horizon);i++)
    add("open:"+opening.id,next+i-s.openingActProgress,"Tickets","Opening for "+opening.headlinerName,opening.cities[i]??"Opening slot");
  if(s.musicRow){
    for(const j of calls(s).filter(j=>j.booked)){
      const day=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].findIndex(d=>j.time.startsWith(d))+1;
      add("job:"+j.id,next,j.id===4?"Showcase":"Reels",j.name,j.room.name+" · "+j.time+" · "+fmtMoney(j.fee),{day,timed:true});
    }
    for(const x of s.musicRow.songs)if(x.due)add("pitch:"+x.id,x.due,"Delivery",x.title,x.stage+" · "+x.artist);
  }
  const push=s.activePromotion?.pendingAction;
  if(push==="radio_push"||push==="live_appearance")add("promo",next,push==="radio_push"?"OnAir":"Showcase",push==="radio_push"?"Radio push":"Live appearance","Promotion · One day reserved");
  if(s.project){
    const w=road[0];
    const blocked=w?.rest||(w?.dates.length??0)+commitments(s,next)>=4;
    add("studio:"+s.project.title,next,"Reels",s.project.title,"Studio · "+(s.project.production?"Production in progress":s.project.weeksLeft+" recording weeks left"),
      {conflict:blocked?"A break or four bookings can block studio work. Review the route in Live.":undefined});
  }
  if(s.currentPublishing){
    const d=s.musicRow?.contract;
    add("pub",s.week+s.currentPublishing.weeksLeft,"Delivery",s.currentPublishing.publisherName,
      d?d.credits+" of "+d.target+" credits delivered":"Publishing term ends",{due:true});
  }
  if(s.currentLabel){
    const d=getLabelDeliverySummary(s.currentLabel,s.week);
    if(d.albumsRemaining)add("label",Math.max(s.week,d.deadlineWeek),"Delivery",s.currentLabel.name,
      d.albumsRemaining+" albums outstanding · "+d.status.replace("_"," "),{due:true});
  }
  for(const deal of s.activeBrandDeals)for(let i=1;i<=Math.min(horizon,deal.weeksLeft);i++)
    add("brand:"+deal.id,s.week+i,"Sponsor",deal.name,(i===deal.weeksLeft?"Final appearance":"Sponsorship")+" · "+(deal.energyCost??0)+" energy · "+fmtMoney(deal.weeklyIncome),{due:true});
  const loan=s.activeLoan;
  if(loan){
    const forecast={...loan};
    for(let i=1;i<=horizon;i++){
      const due=getLoanDue(forecast);
      if(!due)break;
      add("loan:"+loan.startedWeek,s.week+i,"Payment",loan.lenderName,"Scheduled payment · "+fmtMoney(due),{due:true});
      forecast.remainingBalance-=due;
      forecast.arrears=0;
      forecast.paymentsDue++;
    }
  }
  for(const year of [s.week,s.week+52]){
    const a=awardDates(year);
    add("entry",a.nominations-1,"Award","Award submissions","Last week to enter · Career / Awards",{due:true});
    add("ballot",a.nominations,"Award","Nominations","Check the shortlist in Career / Awards");
    add("show",a.ceremony,"Award","Awards ceremony","Annual results · "+a.year);
  }
  const occupied=new Map<string,Booking>();
  for(const e of events.filter(e=>e.timed)){
    const k=e.week+"-"+e.day, other=occupied.get(k);
    if(other){
      e.conflict="Also planned that day: "+other.title;
      other.conflict="Also planned that day: "+e.title;
    }
    occupied.set(k,e);
  }
  return events.sort((a,b)=>a.week-b.week||a.day-b.day);
}
export function changePlan(s:GameState,a:Exclude<PlanAction,{kind:"release"}>){
  const c=calendar(s);
  const reminders=new Set(c.reminders);
  if(a.kind==="remind"){
    if(reminders.has(a.key))reminders.delete(a.key);
    else if(bookings(s).some(e=>e.key===a.key))reminders.add(a.key);
  }else{
    const old=c.notes?.find(n=>n.id===a.id);
    if(a.id&&!old)return;
    const notes=(c.notes??[]).filter(n=>n!==old);
    if(a.kind==="note"){
      if(!a.title.trim()||!Number.isInteger(a.week)||a.week<s.week||a.week>s.week+horizon||
        !Number.isInteger(a.day)||a.day<1||a.day>7)return;
      const id=old?.id??String(1+Math.max(0,...notes.map(n=>Number(n.id))));
      notes.push({id,image:a.image,title:a.title.trim().slice(0,64),week:a.week,day:a.day});
      if(old&&reminders.has(old.week+":note:"+id))reminders.add(a.week+":note:"+id);
    }
    if(old&&(a.kind==="remove"||a.week!==old.week))reminders.delete(old.week+":note:"+old.id);
    c.notes=notes;
  }
  c.reminders=[...reminders];
}
export function alerts(s:GameState){
  const r=s.calendar?.reminders;
  return r?.length?bookings(s).filter(e=>e.week<=s.week+1&&r.includes(e.key)):[];
}
