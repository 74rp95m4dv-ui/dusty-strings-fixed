import { expect, it } from "vitest";
import { INITIAL_STATE, buildChart, type GameState, type RivalState } from "../gameLogic";
import { advanceWithSimulation } from "../useGameState";
import { ensureIndustry, tickIndustry } from "./industry";
import { recoverDemand, regions, rotationSize, settleMarket } from "./musicMarket";

function career() {
  const s:GameState=structuredClone(INITIAL_STATE);
  s.artistName="Elm Grove";
  s.regularFans=0;
  s.trends={Country:1,Blues:1};
  s.catalog=[{id:"test",title:"Round Trip",genre:"Country",type:"Single",quality:82,appeal:8,
    weeklyStreams:1_000_000,peakStreams:1_000_000,totalStreams:0,streamFloor:500,decayRate:.92,
    weeksActive:1,releasedWeek:1,comebackCooldown:0,tracks:[],format:"cd",lifecycle:"Hit",hasMusicVideo:false,outcome:"Hit"}];
  ensureIndustry(s);
  return s;
}

it("shares each audience exactly across national acts, player releases and chart rivals",()=>{
  const s=career();
  s.rivals=[{id:"jolene_marie",lastReleaseTitle:"Spring",fame:80,fans:3e6,lastReleaseWeek:1,lastReleaseQuality:90} as RivalState];
  settleMarket(s);
  const w=s.industry!, market=w.market!;
  expect(regions.length).toBe(6);
  for(const genre of ["Country","Blues"] as const) {
    const r=market.genres[genre];
    expect(r.ages.reduce((n,a)=>n+a.pool,0)).toBe(r.pool);
    expect(r.regions.reduce((n,a)=>n+a.yours,0)).toBe(r.yours);
    expect(r.ages.reduce((n,a)=>n+a.yours,0)).toBe(r.yours);
    expect(r.regions.every(a=>a.station.length===rotationSize)).toBe(true);
    const national=w.acts.filter(a=>a.genre===genre).reduce((n,a)=>n+a.reach,0);
    expect(national+r.yours+(genre==="Country"?market.rivals.jolene_marie:0)).toBe(r.pool);
  }
  expect(buildChart(s.catalog,1,s.rivals,w).find(e=>e.title==="Spring")?.streams).toBe(market.rivals.jolene_marie);
  expect(market.genres.Country.yours).toBe(s.catalog[0].weeklyStreams);
  const snapshot=structuredClone(w);
  settleMarket(s);
  expect(w).toEqual(snapshot);
});

it("makes releases compete for sales without taking listeners from another genre",()=>{
  const solo=career(),crowded=career();
  crowded.catalog.push({...crowded.catalog[0],id:"other",title:"Other",weeklyStreams:400e6});
  settleMarket(solo);
  settleMarket(crowded);
  expect(crowded.catalog[0].weeklyStreams).toBeLessThan(solo.catalog[0].weeklyStreams);
  expect(crowded.catalog[0].market!.purchases).toBeLessThan(solo.catalog[0].market!.purchases);
  const {Country,Blues}=crowded.industry!.market!.genres;
  expect(Country.purchases).toBeLessThanOrEqual(Country.budget);
  expect(Blues).toEqual(solo.industry!.market!.genres.Blues);
});

it("rewards local shows and successful pitches, keeping temporary swings out of next week's baseline",()=>{
  const base=career(), road=career(), pitch=career();
  road.regional.South=10;
  pitch.catalog[0].radioAdds=30;
  for(const s of [base,road,pitch]) settleMarket(s);
  const south=(s:GameState)=>s.industry!.market!.genres.Country.regions.find(r=>r.name==="South")!.yours;
  expect(south(road)).toBeGreaterThan(south(base));
  const release=pitch.catalog[0];
  expect(release.market!.rotation).toBe(6);
  expect(release.weeklyStreams).toBeGreaterThan(base.catalog[0].weeklyStreams);
  release.weeklyStreams+=1234;
  recoverDemand(release);
  expect(release.weeklyStreams).toBe(1001234);
});

it("reconciles weekly settlement before and after streaming and ignores folded singles",()=>{
  for(const week of [1,52*16,52*27]){
    const s=career();
    s.week=week;
    s.catalog.push({...s.catalog[0],id:"old",foldedInto:"test"});
    const next=advanceWithSimulation(s);
    const t=next.catalog[0];
    const gross=t.weeklyRevenueBreakdown!;
    expect(gross.physical+gross.download).toBe(next.industry!.market!.genres.Country.purchases);
    expect(gross.streaming>0).toBe(week>=52*22);
    expect(t.totalStreams).toBe(t.market!.reach);
    expect(next.catalog[1].weeklyStreams).toBe(0);
    expect(next.catalog[1].market).toBeUndefined();
    expect(advanceWithSimulation(JSON.parse(JSON.stringify(next))).industry!.market).toEqual(advanceWithSimulation(next).industry!.market);
  }
});

it("cycles seasonal budgets and organic breakouts over thirty years without exceeding either pool",()=>{
  const s=career();
  const events=new Set<string>();
  let winter=0,holiday=0;
  for(let i=0;i<1560;i++) {
    s.week++;
    s.currentYear=1990+Math.floor((s.week-1)/52);
    tickIndustry(s,true);
    recoverDemand(s.catalog[0]);
    s.catalog[0].weeksActive++;
    settleMarket(s);
    const report=s.industry!.market!;
    const g=report.genres.Country;
    if(s.week===2) winter=g.budget;
    if(s.week===50) holiday=g.budget;
    if(!(g.yours>=0 && g.yours<=g.pool && g.purchases>=0 && g.purchases<=g.budget)) throw Error("Allocation failed in week "+s.week);
    for(const h of report.highlights) events.add(h.split(" · ")[0]);
  }
  expect(holiday).toBeGreaterThan(winter);
  expect(events).toEqual(new Set(["Viral breakout","Catalog revival","Word of mouth"]));
},15000);
