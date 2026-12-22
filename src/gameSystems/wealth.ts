import {manageStudio,studioBooks,closeStudio,type Business,type BusinessAction} from "./business";
import type {GameState, Studio} from "../gameLogic";

export const collection = [
  {id:"jet",name:"Meridian S8",kind:"Private jet",price:8500000,weekly:21500,info:"Fly ahead of the crew. Long transfers cost half the usual travel energy. The equipment still travels by road."},
  {id:"watch",name:"Meridian No. 7",kind:"Timepiece",price:72000,weekly:65,info:"A numbered chronograph with a deep green dial and two-tone bracelet. A collector’s piece with insured storage."},
  {id:"guitar",name:"Cumberland ’58",kind:"Vintage acoustic",price:185000,weekly:155,info:"A spruce-top acoustic. Adds 0.15 quality to new recordings. Includes climate-controlled storage."},
  {id:"coach",name:"Highway Monarch",kind:"Sleeper coach",price:1250000,weekly:2400,info:"Covers the hire of one sleeper bus on new tour bookings. Drivers, fuel and additional vehicles still cost extra."},
  {id:"deck",name:"Walnut Reference",kind:"Turntable",price:38000,weekly:40,info:"Brass platter and hand-finished walnut plinth. Adds $100 per booked rental day at Ridgeline."},
  {id:"broadcast",name:"Bell 55",kind:"Broadcast microphone",price:28000,weekly:35,info:"A restored brass vocal microphone. Adds 0.10 quality to new recordings, including sessions away from home."},
] as const;
export type Item = typeof collection[number]["id"];
export const rooms = [
  {id:"shell",name:"Studio shell",info:"Land, acoustic treatment, workstation and nearfield monitors.",price:625000,weekly:1750,rate:1350},
  {id:"analog",name:"Analog equipment",info:"40-channel console, two tape machines and a vocal mic.",price:245000,weekly:600,rate:700},
  {id:"lounge",name:"Live room & lounge",info:"Drum kit, leather seating and a listening area for guests.",price:155000,weekly:350,rate:450},
  {id:"piano",name:"Piano wing",info:"A dedicated tracking room with a grand piano and a tuned acoustic wall.",price:380000,weekly:850,rate:950}
] as const;
export type Room=typeof rooms[number]["id"];
export interface Wealth {
  business?:Business;
  rooms:Room[];
  owned:Item[];
  days:number;
  receipts:number;
  expenses:number;
}
export type WealthAction = BusinessAction | {kind:"build";rooms:Room[];days:number}|{kind:"schedule";days:number}|{kind:"buy"|"sell";id:Item};
export function emptyWealth():Wealth {return {rooms:[],owned:[],days:0,receipts:0,expenses:0}}
export const isPrivate=(id?:string)=>id?.startsWith("ridgeline-")??false;
export function studioPlan(list:Room[],days:number,deck=false) {
  const selected=rooms.filter(r=>list.includes(r.id));
  const sum=(key:"price"|"weekly"|"rate")=>selected.reduce((n,r)=>n+r[key],0);
  const analog=list.includes("analog"), lounge=list.includes("lounge"), piano=list.includes("piano");
  const image=(analog?(lounge?"flagship":"analog"):lounge?"lounge":"suite")+(piano?"-piano":"");
  const tier=2+Number(analog||piano)+Number(analog&&lounge&&piano);
  const rate=sum("rate")+(deck&&list.includes("shell")?100:0);
  const income=rate*days, upkeep=sum("weekly");
  return {tier,image,rate,income,upkeep,cost:sum("price"),net:income-upkeep};
}
export function privateRoom(s:GameState) {
  const w=s.wealth;
  if(!w?.rooms.includes("shell"))return;
  return "ridgeline-"+studioPlan(w.rooms,w.days).tier;
}
export function roomDefinition(id:string):Studio|undefined {
  if(!/^ridgeline-[234]$/.test(id))return;
  const tier=Number(id.slice(-1));
  return {id,name:"Ridgeline Studios",city:"Nashville, TN",tier,perWeek:0,qB:[0,0,10,15,20][tier],
    vibe:"Your private studio",bio:"Rent-free sessions on your own schedule.",repReq:0,fanReq:0};
}
export function wealthFlow(w=emptyWealth()) {
  const plan=studioPlan(w.rooms,w.days,w.owned.includes("deck"));
  if(w.business?.managed){
    const report=studioBooks(w.business,plan.upkeep,0);
    plan.income=report.income;
    plan.upkeep=report.income-report.net;
    plan.net=report.net;
  }
  const items=collection.filter(i=>w.owned.includes(i.id));
  const upkeep=items.reduce((n,i)=>n+i.weekly,0);
  const resale=items.reduce((n,i)=>n+Math.floor(i.price*.8),0);
  return {...plan,items,collectionUpkeep:upkeep,resale,totalUpkeep:upkeep+plan.upkeep,net:plan.net-upkeep};
}
export function normalizeWealth(s:GameState) {
  const w=s.wealth;
  if(w) {
    w.rooms=Array.isArray(w.rooms)&&w.rooms.includes("shell")?rooms.filter(r=>w.rooms.includes(r.id)).map(r=>r.id):[];
    w.owned=Array.isArray(w.owned)?collection.filter(i=>w.owned.includes(i.id)).map(i=>i.id):[];
    w.days=w.rooms.length&&Number.isInteger(w.days)?Math.max(0,Math.min(isPrivate(s.project?.studioId)?6:7,w.days)):0;
    const b=w.business;
    if(b){
      if(!w.rooms.length||!Array.isArray(b.booked)||!Array.isArray(b.staff)||!Array.isArray(b.history))delete w.business;
      else{
        b.booked=[...new Set(b.booked.filter(i=>Number.isInteger(i)&&i>=0&&i<6))];
        b.staff=[...new Set(b.staff.filter(i=>Number.isInteger(i)&&i>=0&&i<4))];
        if(!Number.isFinite(b.rate)||b.rate<0)b.rate=0;
      }
    }
    for(const k of ["receipts","expenses"] as const) if(!Number.isFinite(w[k])||w[k]<0)w[k]=0;
  }
  if(s.project && isPrivate(s.project.studioId)) s.project.studioId=privateRoom(s)??"home_studio";
}
export function transactWealth(s:GameState,a:WealthAction) {
  const w=s.wealth??emptyWealth();
  if(a.kind==="business"){
    const ok=manageStudio(s,w,a,studioPlan(w.rooms,0,w.owned.includes("deck")).rate);
    if(ok)normalizeWealth(s);
    return ok;
  }
  let cash=0, memo="";
  if("days" in a){
    if(w.business?.managed&&(a.kind==="schedule"||a.days!==w.days))return false;
    if(!Number.isInteger(a.days)||a.days<0||a.days>(isPrivate(s.project?.studioId)?6:7))return false;
    if(a.kind==="build"){
      if(!a.rooms.includes("shell")||w.rooms.some(r=>!a.rooms.includes(r)))return false;
      const next=rooms.filter(r=>a.rooms.includes(r.id)).map(r=>r.id);
      const price=studioPlan(next,0).cost-studioPlan(w.rooms,0).cost;
      if(price<=0||s.money<price)return false;
      cash=-price;
      memo=w.rooms.length?"Upgraded Ridgeline Studios":"Built Ridgeline Studios";
      w.rooms=next;
    }else if(!w.rooms.length||a.days===w.days)return false;
    w.days=a.days;
  }else{
    const item=collection.find(i=>i.id===a.id);
    if(!item)return false;
    if(a.kind==="buy"){
      if(w.owned.includes(a.id)||s.money<item.price)return false;
      cash=-item.price;
      w.owned.push(a.id);
      memo="Bought "+item.name;
    }else{
      if(!w.owned.includes(a.id))return false;
      cash=Math.floor(item.price*.8);
      w.owned=w.owned.filter(i=>i!==a.id);
      memo="Sold "+item.name;
    }
  }
  s.wealth=w;
  normalizeWealth(s);
  s.money+=cash;
  if(cash) s.log.unshift({week:s.week,type:"neutral",msg:memo+" · "+(cash<0?"−":"+")+"$"+Math.abs(cash).toLocaleString("en-US")});
  return true;
}
export function settleWealth(s:GameState){
  if(!s.wealth)return;
  const f=wealthFlow(s.wealth);
  s.money+=f.net;
  s.totalEarned+=f.income;
  closeStudio(s.wealth,s.week,studioPlan(s.wealth.rooms,0).upkeep);
  s.wealth.receipts+=f.income;
  s.wealth.expenses+=f.totalUpkeep;
}
