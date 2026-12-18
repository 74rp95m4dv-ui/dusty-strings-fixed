import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {RouteBudget} from "../components/Accounts";
import {describe,expect,it} from "vitest";
import {CITIES,INITIAL_STATE,type GameState,type TourStop} from "../gameLogic";
import {createSimulation} from "../simulation";
import {advanceWithSimulation} from "../useGameState";
import {newFinance,payInvoices,forfeit} from "./books";
import {newCareer,wealth} from "./career";
import {cents,dollars,ticketPrice} from "./prices";
import {routeStatement,breakEven} from "./routeStatement";
import {performanceFee,routeBookings,launchCost,stockOrder,consumeStock,settle,sum,deals,extraDeals} from "./road";
import {candidate,defaults,positions,operations,creditCrew,grades,vehicles,modes,hotels} from "./tourOperations";
import {makeNight} from "./concert";
import {normalizeGameState} from "../stateIntegrity";
import {productions,sellable,ticketMix} from "./tourBudget";

function stop(city=0,index=2):TourStop {
  const c=CITIES[city],v=c.venues[index%c.venues.length];
  return {cityName:c.name,region:c.region,genreMod:c.genreMod,travelCost:c.travelCost,
    venueName:v.name,venueCap:v.cap,venueTier:v.tier,venueCost:v.cost};
}
function artist():GameState {
  return {...structuredClone(INITIAL_STATE),city:CITIES[0].name,balanceProfile:"progression_v2",
    currentYear:2025,week:1821,simulation:createSimulation(17),money:50000,
    fans:12000,fame:35,rep:44,regularFans:2100,superfans:500,energy:100,
    career:newCareer(),finance:newFinance(),tourQueue:[stop()]};
}
describe("Tour operations",()=>{
  it("keeps management automatic until explicitly overridden",()=>{
    const s=artist(),f=s.finance!;
    const base=routeBookings(s)[0];
    f.operations={...defaults,vehicle:"Sleeper bus",grade:"Veteran",hires:{band0:"Vacant"}};
    expect(routeBookings(s)[0]).toEqual(base);
    f.operations.mode="Assisted";
    const premium=routeBookings(s)[0];
    expect(premium.terms!.operations.team.missing).toBe(0);
    expect(premium.terms!.operations.team.quality).toBeGreaterThan(0);
    expect(premium.terms!.payroll).toBeGreaterThan(base.terms!.payroll);
    expect(premium.terms!.drivers).toBe(1);
    f.operations.mode="Manual";
    expect(routeBookings(s)[0].terms!.operations.team.missing).toBe(1);
  });
  it("prices individual choices and applies the booked lineup to the actual performance",()=>{
    const s=artist(),q=s.tourQueue[0];
    s.finance!.operations={...defaults,mode:"Manual",hires:{band0:"Veteran",crew0:"Veteran"}};
    const booked=routeBookings(s)[0];
    s.finance!.operations.hires={band0:"Vacant",crew0:"Vacant"};
    const reduced=routeBookings(s)[0];
    const quality=(booking:typeof booked)=>makeNight(s,{...q,booking},200,500).quality;
    expect(quality(booked)).toBeGreaterThan(quality(reduced));
    expect(booked.people-reduced.people).toBe(2);
    const plan=booked.terms!.operations;
    expect(plan.daily).toBe(plan.team.people.reduce((a,p)=>a+p.daily,0));
    const r=settle(s,q,booked,495,40,0,1,undefined,495);
    expect(r.costs["Sellout bonus"]).toBe(Math.round(plan.daily*.05));
    expect(r.net).toBe(r.cash+r.deferred-r.prepaid);
    expect(settle(s,q,booked,494,40,0,1,undefined,495).costs["Sellout bonus"]).toBeUndefined();
  });
  it("charges for private rooms, automatically sizes vehicles and observes payroll minimums",()=>{
    const s=artist();
    s.finance!.operations={...defaults,mode:"Assisted",vehicle:"Sprinter"};
    const shared=operations(s,3,7,6,5,1,300,0);
    expect(shared.wages).toBe(5*shared.daily);
    expect(shared.overtime).toBeGreaterThan(0);
    s.finance!.operations.rooms="Private";
    const single=operations(s,3,7,6,5,1,300,0);
    expect(single.lodging).toBeGreaterThan(shared.lodging);
    expect(single.rest).toBeGreaterThan(shared.rest);
    const full=operations(s,6,1,0,0,1,0,0);
    expect(full.vehicles).toBe(10);
    expect(full.lodging).toBe(0);
    s.finance!.operations.vehicle="Car";
    expect(operations(s,6,1,0,0,1,0,0).selected).toBe("Sleeper bus");
  });
  it("locks daily rates and credits completed dates only, including after reload",()=>{
    const s=artist();
    const b=routeBookings(s)[0],stop={...s.tourQueue[0],booking:b};
    const member=b.terms!.operations.team.people[0];
    s.tourActive={shows:[stop],progress:0,ticketMult:1,demandDecayIndex:0};
    s.tourQueue=[];
    const cancelled=structuredClone(s);
    forfeit(cancelled,1,false);
    expect(cancelled.finance!.crewShows).toBeUndefined();
    const saved=normalizeGameState(JSON.parse(JSON.stringify(s)));
    const next=advanceWithSimulation(saved);
    expect(next.finance!.crewShows![member.id]).toBe(1);
    for(let i=0;i<3;i++)creditCrew(next,stop);
    const trained=candidate(next,positions(b.terms!.level)[0],member.grade);
    expect(trained.shows).toBe(4);
    expect(trained.skill).toBe(member.skill+1);
    expect(trained.daily).toBeGreaterThan(member.daily);
    expect(saved.tourActive!.shows[0].booking!.terms!.operations.team.people[0]).toEqual(member);
  });
  it("renders named hires and travel controls in manual mode without modifying the roster",()=>{
    const s=artist();
    s.finance!.operations={...defaults,mode:"Manual",hires:{crew0:"Veteran"}};
    const before=structuredClone(s);
    const html=renderToStaticMarkup(createElement(RouteBudget,{state:s,choose:()=>undefined}));
    for(const text of ["Tour management","Room sharing","Sound engineer","Hire band and crew","Transportation","Leave vacant"])
      expect(html).toContain(text);
    expect(s).toEqual(before);
  });
});

describe("Tour accounting",()=>{
  it("reproduces the reported Los Campesinos! versus payment using the implied profit pool",()=>{
    // $21,743.80 / 80% = $27,179.75. The inferred pool tests the payout rule,
    // not an independent estimate of the unknown local costs.
    expect(performanceFee("Guarantee vs split",1700000,.8,2717975,0,0)).toBe(2174380);
    expect(performanceFee("Guarantee vs split",1700000,.8,1000000,0,0)).toBe(1700000);
  });
  it("splits the house once and honors negotiated backends",()=>{
    const s=artist(),q=s.tourQueue[0];
    s.finance!.deal="Guarantee + backend";
    const b=routeBookings(s)[0],r=settle(s,q,b,450,40);
    const box=r.gross-r.tax-r.facility;
    expect(r.fee).toBe(b.guarantee+Math.round(r.rate*Math.max(0,box-sum(r.local)-b.guarantee-r.promoterAllowance)));
    expect(r.costs["Room hire"]).toBeUndefined();
    const self=settle(s,q,{...b,deal:"Self-promoted"},450,40);
    expect(self.performance).toBe(box);
    expect(self.costs["Room hire"]).toBe(r.local["Room hire"]);
    expect(r.local.Security).toBeGreaterThan(settle(s,q,b,200,40).local.Security);
    expect(settle(s,q,b,0,40).fee).toBe(b.guarantee);
  });
  it("renders quotes without changing live stock, and retains cancellations across reloads",()=>{
    const s=artist();
    s.finance!.order=200;
    s.finance!.deal="Guarantee vs split";
    const before=structuredClone(s);
    const html=renderToStaticMarkup(createElement(RouteBudget,{state:s,choose:()=>undefined}));
    for(const row of ["Tour production","Guaranteed performance fees","Merchandise supply","Settlement cash","Cash needed"])
      expect(html).toContain(row);
    expect(s).toEqual(before);
    const b=routeBookings(s)[0];
    s.tourActive={shows:[{...s.tourQueue[0],booking:b}],progress:0,ticketMult:1,demandDecayIndex:0};
    forfeit(s,1,false);
    s.tourActive=null;
    expect(routeBookings(JSON.parse(JSON.stringify(s)))[0].guarantee).toBeLessThan(b.guarantee);
    s.week+=26;
    expect(routeBookings(s)[0].guarantee).toBe(b.guarantee);
  });
  it("counts holds, guest tickets and tier sales separately",()=>{
    const limit=sellable(1000,4),mix=ticketMix(limit,40,.4,4);
    expect(limit).toBe(980);
    expect(mix.comps+mix.paid).toBe(limit);
    expect(mix.rows.reduce((n,t)=>n+t.qty,0)).toBe(mix.paid);
    expect(mix.rows.reduce((n,t)=>n+t.qty*t.price,0)).toBe(mix.gross);
    expect(ticketMix(limit,40,.8,4).gross).toBeGreaterThan(mix.gross);
  });
  it("shares setup once, includes the ride home and charges days off",()=>{
    const s=artist();
    s.tourQueue=[stop(0),stop(1),stop(2)];
    s.finance!.production="Professional";
    const base=routeBookings(s);
    expect(base.reduce((a,b)=>a+b.terms!.allocation,0)).toBe(350000);
    expect(base[0].terms!.homeMiles).toBe(0);
    expect(base[2].terms!.homeMiles).toBeGreaterThan(0);
    s.tourQueue[1].restBefore=true;
    const rested=routeBookings(s);
    expect(rested[1].days).toBeGreaterThan(base[1].days);
    expect(sum(rested[1].costs)).toBeGreaterThan(sum(base[1].costs));
  });
  it("consumes paid inventory once, caps units and retains the remainder after cancellation",()=>{
    const s=artist();
    s.finance!.order=50;
    const order=stockOrder(s),b=routeBookings(s)[0],q=s.tourQueue[0];
    const r=settle(s,q,b,120,30,0,1,order.stock);
    consumeStock(order.stock!,r);
    s.finance!.stock=order.stock;
    expect(wealth(s).inventory+r.goods.expenses.Manufacturing).toBe(order.cost);
    expect(r.cash+r.deferred-b.prepaid-order.cost+wealth(s).inventory).toBe(r.net);
    const last=settle(s,q,b,5000,30,0,1,order.stock);
    expect([...r.goods.rows,...last.goods.rows].reduce((n,t)=>n+t.qty,0)).toBe(50);
    s.tourActive={shows:[{...q,booking:b}],progress:0,ticketMult:1,demandDecayIndex:0};
    const held=wealth(s).inventory;
    forfeit(s,1,true);
    expect(wealth(s).inventory).toBe(held);
  });
  it("collects deferred fees just once after a saved show, without counting them as royalties",()=>{
    const s=artist();
    const forecast=routeStatement(s);
    expect(forecast.upfront).toBe(cents(launchCost(s)));
    expect(forecast.cash+forecast.pending).toBe(forecast.net);
    expect(forecast.required).toBeGreaterThanOrEqual(forecast.upfront);
    s.money-=launchCost(s);
    s.tourActive={shows:[{...s.tourQueue[0],booking:forecast.quotes[0]}],progress:0,results:[],ticketMult:1,demandDecayIndex:0};
    s.tourQueue=[];
    const next=advanceWithSimulation(s);
    const r=next.tourHistory[0].receipt!;
    expect(r.deferred).toBeGreaterThan(0);
    expect(r.net).toBe(r.cash+r.deferred-r.prepaid);
    expect(next.finance!.due.find(d=>d.source==="Tour settlement")?.amount).toBe(r.deferred);
    const saved:GameState=JSON.parse(JSON.stringify(next));
    const earned=saved.totalEarned;
    saved.finance!.due=saved.finance!.due.filter(d=>d.source==="Tour settlement");
    saved.week+=r.delay;
    payInvoices(saved);
    payInvoices(saved);
    expect(saved.money).toBeCloseTo(next.money+dollars(r.deferred));
    expect(saved.totalEarned).toBeCloseTo(earned);
    expect(saved.career!.royalties.slice(-1)[0]).toBe(0);
  });
  it("finds profitable attendance before a staffing jump",()=>{
    expect(breakEven(600,n=>n-249-(n>250?500:0))).toBe(249);
    expect(breakEven(600,()=>-1)).toBeNull();
  });
  it("reconciles 10,000 varied tour budgets to the cent",()=>{
    const s=artist(),agreements=[...deals,...extraDeals];
    let gains=0,losses=0,selloutLosses=0,merchRescues=0;
    for(let i=0;i<10000;i++){
      s.currentYear=[1990,2005,2018,2025,2040][i%5];
      s.finance!.production=productions[i%productions.length];
      s.finance!.operations={...defaults,mode:modes[i%3],vehicle:vehicles[Math.floor(i/11)%vehicles.length],
        grade:grades[Math.floor(i/7)%3],hotel:hotels[Math.floor(i/5)%3],rooms:i%2?"Private":"Shared",
        hires:{band0:"Veteran",crew0:"Vacant"}};
      s.finance!.deal=agreements[i%agreements.length];
      s.fans=100+(i*137)%90000;
      s.tourQueue=Array.from({length:2+i%3},(_,j)=>stop((i+j)%CITIES.length,Math.floor(i/7)+j));
      if(s.finance!.deal==="Residency")s.tourQueue=s.tourQueue.map(()=>({...s.tourQueue[0]}));
      const quotes=routeBookings(s);
      let profit=0,cash=0;
      for(const [j,b] of quotes.entries()){
        const q=s.tourQueue[j],cap=sellable(q.venueCap,b.terms!.level);
        const seats=Math.floor(cap*((i+j)%11)/10);
        const r=settle(s,q,b,seats,ticketPrice([8,12,18,25,35,55,85][q.venueTier-1],q.venueTier,s.currentYear),0,1,undefined,cap);
        profit+=r.revenue-sum(r.costs)-sum(r.goods.expenses);
        cash+=r.cash+r.deferred-b.prepaid;
        if(seats===cap&&r.net<0)selloutLosses++;
        if(r.net>0&&r.net<r.goods.net)merchRescues++;
      }
      if(!Number.isSafeInteger(profit)||profit!==cash)throw Error("Route "+i+" failed reconciliation");
      if(profit>0)gains++;
      if(profit<0)losses++;
    }
    console.log({gains,losses,selloutLosses,merchRescues});
    for(const n of [gains,losses,selloutLosses,merchRescues])expect(n).toBeGreaterThan(0);
  },30000);
});
