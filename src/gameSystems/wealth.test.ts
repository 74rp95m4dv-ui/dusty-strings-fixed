import { describe, expect, it } from "vitest";
import { INITIAL_STATE, createTrackDevelopment, type GameState, type TourStop } from "../gameLogic";
import { advanceWithSimulation } from "../useGameState";
import { normalizeGameState } from "../stateIntegrity";
import { cashRunway, forecastRecurringEconomy } from "../weeklyEconomy";
import { schedule, studioProject, syncStudio } from "../production";
import { actionEntry, newFinance } from "./books";
import { newCareer, wealth } from "./career";
import { collection, rooms, studioPlan, transactWealth, wealthFlow, type WealthAction } from "./wealth";
import { operations } from "./tourOperations";
import { itinerary } from "../calendar";
import { micQuote } from "./studioGear";

function career(){
  const s:GameState=structuredClone(INITIAL_STATE);
  s.finance=newFinance();
  s.career=newCareer();
  s.money=15_000_000;
  s.regularFans=0;
  return normalizeGameState(s);
}
function transact(s:GameState,a:WealthAction){
  const before=structuredClone(s);
  const ok=transactWealth(s,a);
  actionEntry(before,s);
  return ok;
}
const full:WealthAction={kind:"build",rooms:rooms.map(r=>r.id),days:4};
describe("Career wealth",()=>{
  it("supports old saves and rejects unaffordable, duplicate and invalid orders",()=>{
    const s=career();
    expect(s.wealth).toBeUndefined();
    s.money=50;
    expect(transact(s,full)).toBe(false);
    expect(transact(s,{kind:"buy",id:"watch"})).toBe(false);
    expect(transact(s,{kind:"sell",id:"watch"})).toBe(false);
    expect(transact(s,{kind:"schedule",days:5})).toBe(false);
    expect(transact(s,{kind:"build",rooms:["piano"],days:1})).toBe(false);
    expect(s.money).toBe(50);
    expect(s.wealth).toBeUndefined();
  });
  it("conserves cost across incremental construction and exposes eight distinct configurations",()=>{
    const s=career();
    const net=wealth(s).net;
    const options=Array.from({length:8},(_,i)=>studioPlan(rooms.filter((_,j)=>!j||i&(1<<(j-1))).map(r=>r.id),4));
    expect(new Set(options.map(x=>x.image)).size).toBe(8);
    expect(options[3]).toMatchObject({cost:1025000,rate:2500,upkeep:2700,net:7300});
    expect(transact(s,{kind:"build",rooms:["shell","analog"],days:2})).toBe(true);
    expect(transact(s,full)).toBe(true);
    expect(transact(s,full)).toBe(false);
    expect(transact(s,{kind:"build",rooms:["shell"],days:1})).toBe(false);
    expect(s.money).toBe(15e6-1405000);
    expect(wealth(s).net).toBe(net);
    expect(s.finance!.annual.profit).toBe(0);
    expect(s.cashJournal).toHaveLength(2);
  });
  it("prevents resale loops, counts only resale value in net worth and survives reload",()=>{
    let s=career();
    const net=wealth(s).net;
    for(const item of collection) {
      expect(transact(s,{kind:"buy",id:item.id})).toBe(true);
      expect(transact(s,{kind:"buy",id:item.id})).toBe(false);
    }
    const loss=collection.reduce((n,i)=>n+i.price*.2,0);
    s=normalizeGameState(JSON.parse(JSON.stringify(s)));
    expect(wealth(s).net).toBe(net-loss);
    for(const item of collection) {
      expect(transact(s,{kind:"sell",id:item.id})).toBe(true);
      expect(transact(s,{kind:"sell",id:item.id})).toBe(false);
    }
    expect(s.money).toBe(15e6-loss);
    expect(s.finance!.annual.gross).toBe(0);
    expect(s.career!.taxable).toBe(0);
  });
  it("settles exactly once in the ledger and forecasts the actual recurring delta",()=>{
    const s=career();
    const baseline=forecastRecurringEconomy(s).net;
    transact(s,full);
    transact(s,{kind:"buy",id:"deck"});
    expect(forecastRecurringEconomy(s).net-baseline).toBe(10610);
    const next=advanceWithSimulation(s);
    expect(next.wealth).toMatchObject({expenses:3590,receipts:14200});
    const ledger=next.weeklyLedger[0];
    expect(ledger.incomeByCategory!["Studio rentals"]).toBe(14200);
    expect(ledger.costByCategory!["Studio upkeep"]).toBe(3550);
    expect(ledger.costByCategory!["Collection upkeep"]).toBe(40);
    expect(ledger.unclassifiedCash).toBe(0);
    expect(advanceWithSimulation(next).wealth!.receipts).toBe(28400);
    transact(s,{kind:"buy",id:"jet"});
    s.money=100;
    expect(cashRunway(s)).toBe(0);
  });
  it("reserves actual recording capacity without charging the owner rent",()=>{
    const s=career();
    transact(s,full);
    s.project=studioProject(s,"EP","standard","Summer");
    s.project.tracks=Array.from({length:3},(_,i)=>({name:"Track "+i,development:createTrackDevelopment()}));
    syncStudio(s);
    expect(s.project.studioId).toBe("ridgeline-4");
    expect(schedule(s)).toMatchObject({cap:3,used:3,rental:0});
    expect(transact(s,{kind:"schedule",days:7})).toBe(false);
    transact(s,{kind:"schedule",days:6});
    expect(schedule(s).cap).toBe(1);
    s.project=null;
    transact(s,{kind:"schedule",days:7});
    expect(studioProject(s,"Single","standard","B").studioId).toBe("home_studio");
    expect(wealthFlow(s.wealth).income).toBe(24150);
  });
  it("changes travel energy, coach hire and recording quality only while owned",()=>{
    const s=career();
    s.tourQueue=[{cityName:"Chicago",venueTier:3,booking:{distance:1000}} as TourStop];
    const energy=itinerary(s)[0].energy;
    const hire=()=>operations(s,4,2,0,1,1,1000,0).rent;
    const price=hire();
    const p=studioProject(s,"Single","standard","A");
    for(const id of ["jet","coach","guitar","broadcast"] as const)transact(s,{kind:"buy",id});
    expect(itinerary(s)[0].energy).toBe(energy-4);
    expect(hire()).toBe(price-1450);
    expect(micQuote(s,p).quality).toBeCloseTo(.25);
    transact(s,{kind:"sell",id:"guitar"});
    expect(micQuote(s,p).quality).toBeCloseTo(.1);
  });
});
