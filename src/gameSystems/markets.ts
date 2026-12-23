import {CITIES,createTrackDevelopment,type GameState,type TourStop} from "../gameLogic";
import {getBestOpenVenue} from "./livingScene";
import {liveSongs} from "./concert";
import {getSetlistSlots} from "./setlist";

export const markets=[
  ["Memphis, TN","Hall"],["Austin, TX","BlueCat"],["Atlanta, GA","Ballroom"],
  ["Tulsa, OK","OilCity"],["London, UK","Passport"]
] as const;
export const factors=[.75,1,1.25,1.5];
export type ConcertMaster={id:string;city:string;venue:string;week:number;quality:number;titles:string[];fill:number};
export type MarketAction=
  | {kind:"offer";city:string;price:number;deal:"Guarantee"|"Door split";extension:boolean}
  | {kind:"capture";index:number}
  | {kind:"price";index:number;price:number}
  | {kind:"agreement";index:number;deal:TourStop["dateDeal"]}
  | {kind:"support";index:number}
  | {kind:"album";id:string};

export function offerStop(s:GameState,cityName:string,priceFactor:number,offer:TourStop["offer"],extension:boolean):TourStop|undefined{
  const city=CITIES.find(c=>c.name===cityName);
  if(!city||!markets.some(([name])=>name===cityName)||!factors.includes(priceFactor))return;
  const venue=getBestOpenVenue(s,cityName,s.tourVenue);
  if(!venue)return;
  return {cityName,venueName:venue.name,venueCap:venue.cap,venueTier:venue.tier,venueCost:venue.cost,
    travelCost:city.travelCost,region:city.region,genreMod:city.genreMod,offer,priceFactor,extension};
}
export function eligible(s:GameState,city:string){
  return !!s.encoreOffer&&s.week<=s.encoreOffer.expires&&!s.encoreOffer.cities.includes(city);
}
export function captureShow(s:GameState,q:TourStop,fill:number,quality:number,titles:string[]){
  if(!q.capture||fill<=0||!titles.length)return;
  const id="concert-"+s.week+"-"+s.totalShows;
  const score=Math.min(100,Math.max(1,Math.round(quality*.7+fill*.3)));
  (s.concertMasters??=[]).unshift({id,week:s.week,city:q.cityName,venue:q.venueName,quality:score,
    titles:[...new Set(titles)].slice(0,getSetlistSlots(s)),fill});
  s.log.unshift({week:s.week,msg:"Live recording ready · "+q.venueName+" · Live / Markets / Live album",type:"good"});
}
export function marketAction(s:GameState,a:MarketAction){
  if(a.kind==="album"){
    const m=s.concertMasters?.find(x=>x.id===a.id);
    if(!m||m.titles.length<3)return false;
    s.unreleased.push({id:m.id,title:"Live at "+m.venue+" · Week "+m.week,type:"Live Album",genre:s.genre,
      producerId:"self",avgQuality:m.quality,hypeSnapshot:s.hype,marketingBudget:0,
      tracks:m.titles.map((name,i)=>({name:name+" (Live)",recordingId:m.id+"-"+i,quality:m.quality,development:createTrackDevelopment()}))});
    s.concertMasters=s.concertMasters!.filter(x=>x.id!==a.id);
    s.pendingEvent={type:"good",msg:"Live album sent to Studio. Choose a lead track and release date."};
    return true;
  }
  if(s.tourActive)return false;
  if(a.kind==="agreement"){
    const stop=s.tourQueue[a.index];
    if(!s.finance||!stop||stop.offer||!Number.isInteger(a.index))return false;
    if(a.deal!==undefined&&!["Guarantee","Door split","Guarantee vs split"].includes(a.deal))return false;
    stop.dateDeal=a.deal;
    return true;
  }
  if(a.kind==="price"){
    const stop=s.tourQueue[a.index];
    if(!stop||stop.offer||!Number.isInteger(a.index)||![0,.5,.75,1,1.25,1.5,2,2.5].includes(a.price))return false;
    stop.priceFactor=a.price||undefined;
    return true;
  }
  if(a.kind==="support"){
    const stop=s.tourQueue[a.index];
    if(!s.finance||!stop||!Number.isInteger(a.index))return false;
    stop.supportDuo=!stop.supportDuo;
    return true;
  }
  if(a.kind==="capture"){
    const q=s.tourQueue[a.index];
    if(!q||!Number.isInteger(a.index)||!q.capture&&!canRecord(s))return false;
    q.capture=!q.capture;
    return true;
  }
  if(!["Guarantee","Door split"].includes(a.deal)||a.extension&&!eligible(s,a.city))return false;
  const q=offerStop(s,a.city,a.price,a.deal,a.extension);
  if(!q)return false;
  const old=s.tourQueue.find(x=>x.cityName===a.city);
  if(old)Object.assign(old,q);
  else s.tourQueue.push(q);
  return true;
}
export function canRecord(s:GameState){
  return new Set(liveSongs(s).map(x=>x.title)).size>=3;
}
