import { BRAND_DEALS, BRAND_DEALS_V2, getBrandDealV2, getCareerReadiness, type GameState } from "../gameLogic";
import { authenticity } from "./career";
import { prices } from "./prices";

export function sponsorQuote(s:GameState,id:string,premium=false){
  const b=getBrandDealV2(id);
  if(!b || (!s.career&&!BRAND_DEALS.some(x=>x.id===id)))return;
  if(!getCareerReadiness(s).canAccessIndustry || s.fame<b.fameReq || s.rep<b.repReq)return;
  if(s.activeBrandDeals.some(d=>d.id===id))return;
  if(!s.career)return {...b,weeklyIncome:BRAND_DEALS.find(x=>x.id===id)!.weeklyIncome};
  if(s.activeBrandDeals.length>=2 || (s.career.renewals[id]??0)>s.week ||
     s.activeBrandDeals.some(d=>getBrandDealV2(d.id)?.category===b.category))return;
  const loyalty=(s.superfans+.4*(s.regularFans??0))/Math.max(1,s.fans);
  // Domestic advertisers use the share of recent reach in their market.
  const records=s.catalog.filter(t=>!t.foldedInto && t.streamStats);
  const plays=records.reduce((a,t)=>a+t.weeklyStreams,0);
  const domestic=plays?records.reduce((a,t)=>a+t.weeklyStreams*(t.streamStats?.usShare??.62),0)/plays:.62;
  const marketFit=b.category==="guitar"?1:1+(domestic-.62)*.4;
  const fit=.3+Math.min(.3,s.fans/150000)+.2*loyalty+.002*s.career.momentum+.002*authenticity(s);
  const weeklyIncome=Math.round(b.weeklyIncome*prices(s.currentYear)*fit*marketFit*(premium?1.25:1));
  return {...b,weeklyIncome};
}
export function sponsorOffers(s:GameState){
  return BRAND_DEALS_V2.flatMap(b=>sponsorQuote(s,b.id)??[]);
}
export function sponsorWeek(s:GameState){
  let income=0;
  const c=s.career;
  s.selloutScore=Math.max(0,(s.selloutScore??0)-.5);
  s.activeBrandDeals=s.activeBrandDeals.filter(d=>{
    if(d.weeksLeft<=0)return false;
    const b=getBrandDealV2(d.id);
    const deliver=!c || s.energy>=(d.energyCost??0);
    if(deliver){
      if(c)s.energy-=d.energyCost??0;
      income+=Math.floor(d.weeklyIncome*(s.currentManager?.brandDealBoost??1));
    }else{
      s.rep=Math.max(0,s.rep-1);
      s.log.unshift({week:s.week,msg:d.name+" missed appearance. No payment this week, −1 reputation.",type:"bad"});
    }
    if(b)s.selloutScore=Math.min(100,s.selloutScore+b.selloutHit*(d.energyCost===6?2:1)/b.duration);
    if(--d.weeksLeft>0)return true;
    if(c)c.renewals[d.id]=s.week+8;
    s.log.unshift({week:s.week,msg:"Brand deal ended · "+d.name,type:"neutral"});
    return false;
  });
  if(s.selloutScore>60)s.rep=Math.max(0,s.rep-.3);
  return income;
}
