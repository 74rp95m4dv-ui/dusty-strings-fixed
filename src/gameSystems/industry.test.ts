import { describe, expect, it } from "vitest";
import { INITIAL_STATE, buildChart, type GameState } from "../gameLogic";
import { normalizeGameState } from "../stateIntegrity";
import { advanceWithSimulation } from "../useGameState";
import { generateNashvilleTimes } from "../nashvilleTimes";
import { competingShow, ensureIndustry, launchFactor, recordLeader, tickIndustry, tourCity } from "./industry";

const career=()=>structuredClone(INITIAL_STATE) as GameState;

describe("national industry",()=>{
  it("migrates without using the career RNG, saves all acts and resumes exactly",()=>{
    const s=career();
    s.week=73;
    const before={...s.simulation};
    normalizeGameState(s);
    expect(s.simulation).toEqual(before);
    expect(new Set(s.industry!.acts.map(a=>a.name)).size).toBe(216);
    const restored=normalizeGameState(JSON.parse(JSON.stringify(s)));
    const next=advanceWithSimulation(s);
    expect(advanceWithSimulation(restored).industry).toEqual(next.industry);
    expect(next.industry!.week).toBe(74);
    const leader=buildChart(next.catalog,next.week,undefined,next.industry)[0];
    expect(next.industry!.leaders[0].artist).toBe(leader.artist);
    expect(generateNashvilleTimes(next).stories.some(n=>n.headline.includes(leader.artist))).toBe(true);
    const snapshot=JSON.stringify(next.industry);
    tickIndustry(next);
    recordLeader(next,leader);
    expect(JSON.stringify(next.industry)).toBe(snapshot);
  });

  it("competes by genre and city, with bounded opening pressure",()=>{
    const s=career();
    const w=ensureIndustry(s);
    const act=w.acts[0];
    for(const a of w.acts) a.next=100;
    act.next=2;
    act.fame=100;
    act.genre=s.genre="Country";
    expect(launchFactor(w,"Country",2)).toBeLessThan(launchFactor(w,"Blues",2));
    expect(launchFactor(w,"Country",100)).toBe(.82);
    s.week++;
    tickIndustry(s);
    act.tour=0;
    const city=tourCity(act,4)!;
    expect(competingShow(s,city,4)).toBe(act);
    expect(tourCity(act,12)).toBeNull();
    expect(act.released).toBe(2);
  });

  it("keeps a changing, bounded market for 30 years",()=>{
    const s=career();
    const w=ensureIndustry(s);
    const champions=new Set<string>();
    const headlines=new Set<string>();
    for(let i=0;i<30*52;i++){
      s.week++;
      tickIndustry(s);
      const chart=buildChart([],s.week,[],w);
      if(chart.length!==100 || !(chart[99].streams>0)) throw Error("Invalid chart in week "+s.week);
      champions.add(chart[0].artist);
      recordLeader(s,chart[0]);
      for(const item of w.news) {
        if(item.week!==s.week) break;
        headlines.add(item.headline);
      }
    }
    expect(champions.size).toBeGreaterThan(30);
    for(const event of ["returns to the studio","bows out","signs with","opens in","releases"]) {
      expect([...headlines].some(h=>h.includes(event))).toBe(true);
    }
    expect(w.acts.reduce((n,a)=>n+a.wins,0)).toBe(1560);
    expect(w.leaders.length).toBeLessThanOrEqual(520);
    expect(w.news).toHaveLength(80);
    expect(JSON.stringify(w).length).toBeLessThan(150000);
    console.log("30-year market",champions.size,"chart leaders,",w.acts.filter(a=>a.retired!==null).length,"retired,",JSON.stringify(w).length,"save characters");
  });
});
