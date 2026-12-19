import { getProjectPipelineStage, getStudio, type GameState, type RecordingProject } from "../gameLogic";
import { prices } from "./prices";

export type StudioAction = "buy"|"rent"|"sell"|"house"|"use"|"double"|"single";
export type StudioKit = { ribbon?: { paid:number; week:number; passes:number } };

export function micQuote(s:GameState, p:RecordingProject) {
  const owned=s.studioKit?.ribbon;
  const price=(base:number)=>Math.round(base*prices(s.currentYear));
  const included=(getStudio(p.studioId)?.tier??0)>=2;
  const live=!!s.studioKit && !included && !!p.ribbonSelected;
  const resale=owned?Math.floor(owned.paid*Math.max(.2,.7-(s.week-owned.week)*.001-owned.passes*.02)):0;
  const extras=(s.wealth?.owned.includes("guitar") ? .15 : 0)+(s.wealth?.owned.includes("broadcast") ? .10 : 0);
  return {included,live,buy:price(680),rent:price(65),service:price(9),resale,
    fee:live?price(owned?9:65):0, quality:extras+(live ? .25 : 0)+(p.doubleTake ? .15 : 0)};
}

export function chooseGear(s:GameState, action:StudioAction){
  const p=s.project, kit=s.studioKit;
  if(!p||!kit)return;
  const stage=p.tracks.some(t=>t.development?.stage==="recording")?"recording":getProjectPipelineStage(p);
  const q=micQuote(s,p);
  if(action==="sell" && kit.ribbon){
    s.money+=q.resale;
    delete kit.ribbon;
    p.ribbonSelected=false;
    s.log.unshift({week:s.week,msg:"Sold ribbon microphone for $"+q.resale,type:"neutral"});
    return;
  }
  if(stage!=="writing"&&stage!=="recording")return;
  if(action==="double"||action==="single"){
    if(stage==="recording"&&!p.takeChosen&&!p.doubleTake&&action==="double"&&s.energy>=8){
      s.energy-=8;
      p.doubleTake=true;
      s.log.unshift({week:s.week,msg:"Rehearsed a double vocal · −8 energy",type:"neutral"});
    }
    if(stage==="recording" && (action==="single" || p.doubleTake))p.takeChosen=true;
    return;
  }
  if(q.included)return;
  if(action==="buy"&&!kit.ribbon&&s.money>=q.buy){
    kit.ribbon={week:s.week,paid:q.buy,passes:0};
    s.money-=q.buy;
    p.ribbonSelected=true;
    s.log.unshift({week:s.week,msg:"Bought a ribbon microphone for $"+q.buy,type:"neutral"});
  }
  if(action==="house")p.ribbonSelected=false;
  if((action==="rent"&&!kit.ribbon)||(action==="use"&&kit.ribbon))p.ribbonSelected=true;
}
