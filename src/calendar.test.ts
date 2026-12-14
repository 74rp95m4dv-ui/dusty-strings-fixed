import {describe,it,expect} from "vitest";
import {CITIES,INITIAL_STATE,createTrackDevelopment,type GameState,type TourStop,type UnreleasedProject} from "./gameLogic";
import {calendar,itinerary,studioLimit,outlook,editRoute} from "./calendar";
import {advanceWithSimulation,requestLaunch} from "./useGameState";
import {createSimulation,withSimulationRandom} from "./simulation";
import {normalizeGameState} from "./stateIntegrity";
import {queuePromotionAction,resolvePromotionWeek} from "./gameSystems/promotion";

function game(seed=17){
  const s=structuredClone(INITIAL_STATE);
  s.money=100000;
  s.fans=10000;
  s.simulation=createSimulation(seed);
  return s;
}
function project(id:string,type:"Album"|"Single"):UnreleasedProject {
  return {id,title:id,type,genre:"Country",producerId:"self",marketingBudget:0,hypeSnapshot:25,
    avgQuality:80,avgAppeal:8,tracks:Array.from({length:type==="Album"?8:1},(_,i)=>({
      name:"Cut "+i,recordingId:"recording-"+i,development:createTrackDevelopment()
    }))};
}
function stop(i:number):TourStop{
  const c=CITIES[i],v=c.venues[0];
  return {cityName:c.name,region:c.region,travelCost:c.travelCost,genreMod:c.genreMod,
    venueName:v.name,venueTier:v.tier,venueCap:v.cap,venueCost:v.cost};
}
describe("Career calendar",()=>{
  it("retains the master across an advance single, album and distinct follow-ups",()=>{
    let s=game();
    s.unreleased=[project("Advance","Single"),project("Record","Album")];
    requestLaunch(s,{id:"Advance",lead:0,week:2});
    requestLaunch(s,{id:"Record",lead:1,week:4});
    expect(calendar(s).launches).toHaveLength(2);
    s=advanceWithSimulation(normalizeGameState(JSON.parse(JSON.stringify(s))));
    expect(s.catalog[0].type).toBe("Single");
    s=advanceWithSimulation(advanceWithSimulation(s));
    expect(s.catalog[0].foldedInto).toBe(s.catalog[1].id);
    const reach=s.catalog[0].totalStreams;
    expect(s.catalog[0].weeklyStreams).toBe(0);
    expect(queuePromotionAction(s,"follow_up_single",0)).toBe("rejected");
    for(const index of [2,3]){
      s.week+=12;
      expect(queuePromotionAction(s,"follow_up_single",index)).toBe("queued");
      resolvePromotionWeek(s,()=>0,()=>undefined);
      expect(queuePromotionAction(s,"follow_up_single",index)).toBe("rejected");
    }
    expect(s.catalog[1].singleHistory?.map(h=>h.index)).toEqual([0,2,3]);
    expect(advanceWithSimulation(s).catalog[0].totalStreams).toBe(reach);
    expect(s.totalReleases).toBe(2);
  });
  it("rechecks cash at launch and preserves postponed masters",()=>{
    let s=game();
    s.unreleased=[{...project("Later","Single"),marketingBudget:1_000_000}];
    requestLaunch(s,{id:"Later",lead:0,week:2});
    s=advanceWithSimulation(s);
    expect(s.unreleased).toHaveLength(1);
    expect(s.calendar?.launches).toHaveLength(0);
    expect(s.log[0].msg).toContain("postponed");
  });
  it("enforces label windows while leaving independents a risk choice",()=>{
    const s=game();
    s.discography=[{type:"Single",releasedWeek:1},{type:"Album",releasedWeek:2}] as GameState["discography"];
    s.week=6;
    expect(outlook(s,"Single").reason).toBe("");
    expect(outlook(s,"Single").factor).toBeLessThan(1);
    s.currentLabel={type:"major"} as GameState["currentLabel"];
    expect(outlook(s,"Album").earliest).toBe(42);
    expect(outlook(s,"Single").earliest).toBe(13);
    expect(outlook(s,"Single",13).reason).toBe("");
    s.currentLabel!.type="indie";
    expect(outlook(s,"Album").earliest).toBe(28);
    expect(outlook(s,"Single").earliest).toBe(9);
  });
  it("packs regional dates, reserves travel and preserves repeat nights on reload",()=>{
    const s=game();
    s.city=CITIES[0].name;
    s.tourQueue=[stop(0),stop(1),stop(2),stop(3)];
    expect(itinerary(s)[0].dates.length).toBe(3);
    editRoute(s,0,"repeat");
    editRoute(s,2,"rest");
    editRoute(s,3,"split");
    normalizeGameState(s);
    expect(s.tourQueue.length).toBe(5);
    expect(itinerary(s).map(w=>w.dates.length)).toEqual([2,0,1,2]);
    expect(studioLimit(4,itinerary(s)[0])).toBe(2);
    expect(studioLimit(4,itinerary(s)[1])).toBe(0);
    s.tourPace=5;
    const far=CITIES.findIndex(c=>c.name.includes("Austin"));
    expect(far).toBeGreaterThan(0);
    s.tourQueue=[stop(0),stop(far),stop(0),stop(far),stop(0)];
    expect(itinerary(s).length).toBeGreaterThan(1);
    expect(itinerary(s).every(w=>w.days<=7)).toBe(true);
  });
  it("takes one recovery week then plays five nights with vocal strain",()=>{
    let s=game();
    s.energy=60;
    s.tourActive={progress:0,showsPerWeek:5,shows:Array.from({length:5},()=>stop(0)),ticketMult:1,demandDecayIndex:0};
    editRoute(s,0,"rest");
    s=advanceWithSimulation(s);
    expect(s.energy).toBe(90);
    expect(s.tourActive?.progress).toBe(0);
    s=advanceWithSimulation(s);
    expect(s.tourHistory.length).toBe(5);
    expect(s.calendar?.strain).toBe(2);
    expect(s.energy).toBe(58);
    expect(s.calendar?.report?.net).toBeCloseTo(s.tourHistory.reduce((a,h)=>a+h.net,0));
  });
  it("simulates 1,000 seeded three-year release calendars across contract types",()=>{
    for(let i=1;i<=1000;i++){
      const s=game(i);
      if(i%3)s.currentLabel={type:i%3===1?"major":"indie"} as GameState["currentLabel"];
      withSimulationRandom(s,()=>{
        for(s.week=1;s.week<=156;s.week++){
          if(Math.random()>.25)continue;
          const type=Math.random()<.3?"Album":"Single";
          const forecast=outlook(s,type);
          if(forecast.reason)continue;
          if(!(forecast.factor>0&&forecast.factor<=1.16))throw Error("Invalid demand");
          if(s.currentLabel && type==="Album" && s.discography.filter(d=>d.type==="Album"&&s.week-d.releasedWeek<52).length>=2)throw Error("Album limit");
          s.discography.push({type,releasedWeek:s.week} as GameState["discography"][number]);
        }
      });
      expect(s.discography.length).toBeGreaterThan(0);
    }
  });
});
