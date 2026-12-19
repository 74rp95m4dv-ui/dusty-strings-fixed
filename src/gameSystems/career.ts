import { wealthFlow } from "./wealth";
import type { GameState, ManagerOffer } from "../gameLogic";
import { cents, dollars, prices, roundCash } from "./prices";

export type Lifestyle = "lean" | "standard" | "premium";
export interface Career {
  momentum:number;
  recognition:number;
  credit:number;
  lifestyle:Lifestyle;
  // Tax and royalty balances use integer cents, like the finance journal.
  taxable:number;
  paid:number;
  royalties:number[];
  renewals:Record<string,number>;
}
export const newCareer = ():Career=>({
  momentum:0, recognition:0, credit:65, lifestyle:"standard",
  taxable:0, paid:0, royalties:[], renewals:{}
});
const limit=(n:number)=>Math.min(100,Math.max(0,n));
export const authenticity=(s:GameState)=>100-limit(s.selloutScore||0);
export function visibility(s:GameState) {
  return s.career ? 1+s.career.momentum*.002 : 1;
}
export function comeback(s:GameState) {
  return s.career && s.totalReleases>0 && s.weeksSinceRelease>=26
    ? 1+Math.min(.3,s.weeksSinceRelease/260)*s.career.recognition/60 : 1;
}
export function addMomentum(s:GameState,n:number) {
  if(s.career) s.career.momentum=limit(s.career.momentum+n);
}
export function reputationReward(s:GameState,city:string,tier:number,response:number,base:number,week=s.week) {
  if(!s.career || base<=0) return base;
  const repeats=s.tourHistory.filter(h=>h.cityName===city && week-h.week<12).length;
  const expectation=45+s.fame*.25;
  const quality=Math.max(-.4,Math.min(1.4,.65+(response-expectation)/40));
  const prestige=Math.min(1.25,.09+tier*.14);
  // A familiar small room provides less new evidence as an act grows.
  const novelty=Math.exp(-Math.max(0,s.rep-tier*10)/12);
  return base*quality*prestige*novelty/(1+repeats*.85);
}
export function liveRecognition(s:GameState,tier:number,fill:number) {
  if(!s.career || fill<.7)return 0;
  return .3*Math.max(0,1-s.fame/(10+tier*5));
}
export function fade(s:GameState,quiet:number) {
  const c=s.career;
  if(!c) return;
  const reach=s.catalog.reduce((a,t)=>a+(t.foldedInto?0:t.weeklyStreams),0);
  const relevance=Math.min(1,reach/Math.max(5000,s.fans));
  const floor=Math.min(60,s.fame*.35+Math.min(12,s.awardsWon.length*3)+Math.min(10,s.totalShows/25));
  c.recognition=Math.max(c.recognition,floor);
  c.momentum=limit(c.momentum*.88+relevance*3+(s.chartPosition && s.chartPosition<=20?5:0));
  // National visibility needs a wider audience than a regular local booking.
  const breadth=new Set(s.tourHistory.filter(h=>s.week-h.week<=26).map(h=>h.cityName)).size;
  const reachTarget=Math.min(100,25+breadth*4+relevance*30+c.momentum*.3);
  s.fame-=Math.max(0,s.fame-Math.max(c.recognition,reachTarget))*.006;
  if(quiet>16 && !s.tourActive) {
    s.fame-=Math.max(0,s.fame-c.recognition)*.012*(1-.8*relevance);
    if(quiet>52) s.rep-=Math.max(0,s.rep-50)*.001;
  }
}
export function managerTerms(s:GameState,offer:ManagerOffer,incentive:boolean) {
  if(!s.career || !incentive) return offer;
  return {...offer,weeklyFee:Math.round(offer.weeklyFee*.4),
    showRevPct:roundCash(offer.showRevPct+(s.rep>=70?.03:.05))};
}
export function leverage(s:GameState) {
  const streams=s.catalog.reduce((a,t)=>a+(t.foldedInto?0:t.weeklyStreams),0);
  return Math.min(1,s.rep*.003+(s.career?.momentum??0)*.002+
    Math.min(.25,s.fans/200000)+Math.min(.25,streams/400000));
}
export function livingAdjustment(s:Pick<GameState,"career"|"fans"|"currentYear"|"streetHustle">,base:number) {
  if(!s.career || (s.streetHustle&&!s.streetHustle.graduated))return 0;
  const scale={lean:-.18,standard:0,premium:.55}[s.career.lifestyle];
  // Lean mode lets a stranded act suspend outsourced fan services.
  const operations=Math.min(s.career.lifestyle==="lean"?100:2200,Math.max(0,s.fans-5000)*.006);
  return Math.round(base*scale+operations*prices(s.currentYear));
}
// Fictional progressive game rates on positive annual operating profit.
export function liability(s:GameState) {
  const profit=s.career?.taxable??0;
  const index=prices(s.currentYear);
  return Math.round(Math.max(0,profit-cents(10000*index))*.12+
    Math.max(0,profit-cents(80000*index))*.10);
}
export function taxDue(s:GameState) {
  return s.career && s.week%13===0 ? dollars(liability(s)-s.career.paid) : 0;
}
export function settleTaxes(s:GameState,prior:GameState) {
  const c=s.career;
  if(!c)return 0;
  const amount=taxDue(prior);
  c.paid+=cents(amount);
  if(prior.week%52===0) c.taxable=c.paid=0;
  s.money=roundCash(s.money-amount);
  if(amount)s.log.unshift({week:s.week,msg:(amount>0?"Estimated tax payment":"Tax refund")+" $"+Math.abs(amount).toFixed(2),type:"neutral"});
  return amount;
}
export function wealth(s:GameState) {
  const c=s.career!;
  const invoices=(s.finance?.due??[]).reduce((a,d)=>a+d.amount,0);
  const passive=dollars(c.royalties.reduce((a,n)=>a+n,0));
  // Only owned master interests have resale value. Exclude unpaid receivables.
  const catalog=s.catalog.reduce((sum,t)=>{
    const m=t.master;
    if(!m?.owns || t.foldedInto)return sum;
    return sum+dollars(m.artist)*104/Math.max(52,t.weeksActive||0);
  },0);
  const tax=dollars(liability(s)-c.paid);
  const inventory=Object.values(s.finance?.stock??{}).reduce((n,item)=>n+item.cost,0);
  const {cost:studio,resale:collection}=wealthFlow(s.wealth);
  const net=roundCash(s.money+studio+collection+dollars(invoices+inventory)+catalog-(s.activeLoan?.remainingBalance??0)-tax);
  return {net,catalog,passive,tax,inventory,studio,collection};
}
