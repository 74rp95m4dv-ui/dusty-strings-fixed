import {describe,it,expect} from "vitest";
import {INITIAL_STATE,type GameState,type CatalogEntry} from "../gameLogic";
import {normalizeGameState} from "../stateIntegrity";
import {awardAction,tickAwards,campaignPlan} from "./awards";
import {awardWeeks,pressEdition,quoteEdition} from "./catalog";

function setup(){
  const s:GameState=structuredClone(INITIAL_STATE);
  const t:CatalogEntry={id:"a",title:"Dust",type:"Album",genre:"Country",quality:95,outcome:"Hit",lifecycle:"Hit",
    decayRate:.95,streamFloor:500,weeklyStreams:10000,peakStreams:500000,totalStreams:1000000,
    releasedWeek:1,weeksActive:43,comebackCooldown:0,hasMusicVideo:false,tracks:[{name:"Home",heat:4}]};
  s.catalog=[t];s.money=55000;s.week=44;s.fans=10000;s.superfans=500;
  normalizeGameState(s);
  return s;
}

describe("Awards and catalog",()=>{
  it("keeps funded events through saves and applies voter fatigue once",()=>{
    const s=setup();
    s.catalog[0].quality=100;s.catalog[0].peakStreams=1e8;
    delete s.awardState;tickAwards(s);
    const other=structuredClone(s);
    const plan={kind:"campaign",category:"critics_choice"} as const;
    for(const events of [[],[0,0],[-1],[4]])awardAction(s,{...plan,events});
    expect(s.money).toBe(55000);
    expect(campaignPlan([0,1]).bonus).toBe(13);
    awardAction(s,{...plan,events:[0,1,2]});
    awardAction(s,{...plan,events:[3]});
    expect(s.money).toBe(42000);
    const votes=[normalizeGameState(JSON.parse(JSON.stringify(s))),other].map(state=>{
      state.week=48;tickAwards(state);
      return state.awardState!.history[0].ballots.find(b=>b.category===plan.category)!.nominees.find(n=>n.player)!.votes!;
    });
    expect(votes[0]-votes[1]).toBeCloseTo(6);
  });
  it("prices a finite run once and keeps its actual sales through a reload",()=>{
    const s=setup(),order={album:"a",edition:0,qty:1500};
    const q=quoteEdition(s,s.catalog[0],0,1500);
    pressEdition(s,{...order,qty:1});pressEdition(s,{...order,edition:1});pressEdition(s,{...order,edition:2});
    expect(s.pressings).toBeUndefined();
    pressEdition(s,order);
    const loaded=normalizeGameState(JSON.parse(JSON.stringify(s)));
    pressEdition(loaded,{...order,qty:500});
    expect(loaded.money).toBe(55000+q.net);
    expect(loaded.pressings).toEqual([expect.objectContaining({sold:q.sold,cost:12600,tracks:["Home"]})]);
  });
  it("expires award and comeback demand and retains a cult following",()=>{
    const s=setup(),t=s.catalog[0],demand=()=>quoteEdition(s,t,0,500).demand;
    const base=demand();
    s.lastAwardWeek=s.week;
    expect(demand()).toBe(Math.round(base*1.25));
    t.revival={week:s.week,previous:1,count:2};
    s.week+=3;expect(awardWeeks(s)).toBe(1);
    expect(demand()).toBe(Math.round(base*1.65));
    s.week++;expect(demand()).toBe(Math.round(base*1.1));
  });
  it("checks cash and unlocks anniversary vinyl at ten years and one compilation across albums",()=>{
    const s=setup(),order={album:"a",edition:1,qty:500};
    s.week=521;s.money=1;pressEdition(s,order);expect(s.pressings).toBeUndefined();
    s.money=55000;pressEdition(s,order);
    s.catalog.push({...s.catalog[0],id:"b",tracks:[{name:"Road",heat:90}]});
    pressEdition(s,{...order,edition:2});pressEdition(s,{...order,edition:2,album:"b"});
    expect(s.pressings).toHaveLength(2);
    expect(s.pressings![0].tracks).toEqual(["Road","Home"]);
  });
});
