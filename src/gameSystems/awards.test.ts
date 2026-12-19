import {describe, expect, it} from "vitest";
import {INITIAL_STATE, type CatalogEntry, type GameState} from "../gameLogic";
import {advanceWithSimulation} from "../useGameState";
import {normalizeGameState} from "../stateIntegrity";
import {awardAction,awardDates,campaignCost,categories,prize,submissions,tickAwards} from "./awards";
import {retainAwardsEntries} from "./awards";
import {tickIndustry} from "./industry";

function album(id:string,releasedWeek=10):CatalogEntry {
  return {id,title:id,type:"Album",genre:"Country",quality:100,appeal:10,outcome:"Hit",lifecycle:"Hit",
    decayRate:.95,streamFloor:500,weeklyStreams:1e6,peakStreams:5e7,totalStreams:1e7,
    releasedWeek,weeksActive:1,comebackCooldown:0,hasMusicVideo:false,tracks:[]};
}

function career(){
  const s:GameState=structuredClone(INITIAL_STATE);
  s.artistName="River";
  s.week=43;
  s.fame=s.rep=95;
  s.money=2000;
  s.catalog=[album("Fields"),{...album("Summer"),type:"Single",quality:85}];
  normalizeGameState(s);
  return s;
}

describe("Annual awards",()=>{
  it("sets rolling deadlines, album and genre rules, and respects submissions and withdrawals",()=>{
    const s=career();
    expect(awardDates(48)).toEqual({year:1990,first:1,nominations:44,ceremony:48});
    expect(awardDates(49)).toEqual({year:1991,first:44,nominations:96,ceremony:100});
    expect(submissions(s,"critics_choice").length).toBe(1);
    expect(submissions(s,"blues_record")).toEqual([]);
    awardAction(s,{kind:"enter",category:"country_record",release:"Summer"});
    awardAction(s,{kind:"enter",category:"grammy",release:"pass"});
    s.week=44;
    tickAwards(s);
    const ballots=s.awardState!.season!.ballots;
    expect(ballots.find(b=>b.category==="country_record")?.nominees.find(n=>n.player)?.title).toBe("Summer");
    expect(ballots.find(b=>b.category==="grammy")?.nominees.some(n=>n.player)).toBe(false);
    awardAction(s,{kind:"enter",category:"grammy",release:"Fields"});
    expect(s.awardState!.choices).toEqual({});
    s.catalog.push(album("Late",44));
    s.week=49;
    expect(submissions(s,"grammy").map(t=>t.title)).toEqual(["Late"]);
  });

  it("locks nominations, charges once, and adds exactly three votes across a reload",()=>{
    const s=career();
    s.week=44;
    tickAwards(s);
    const other=structuredClone(s);
    const campaign={kind:"campaign",category:"critics_choice"} as const;
    s.money=campaignCost-1;
    awardAction(s,campaign);
    expect(s.awardState!.season!.campaign).toBeUndefined();
    s.money=2000;
    awardAction(s,{kind:"campaign",category:"blues_record"});
    awardAction(s,campaign);
    awardAction(s,campaign);
    expect(s.money).toBe(2000-campaignCost);
    const loaded=normalizeGameState(JSON.parse(JSON.stringify(s)));
    const votes=[s,loaded,other].map(state=>{
      state.week=48;
      tickAwards(state);
      return state.awardState!.history[0].ballots.find(b=>b.category==="critics_choice")!.nominees.find(n=>n.player)!.votes!;
    });
    expect(votes[0]).toBe(votes[1]);
    expect(votes[0]-votes[2]).toBeCloseTo(3);
  });

  it("pays multiple wins once, preserves repeat trophies and keeps breakthrough a one-time prize",()=>{
    const s=career();
    s.industry!.acts.forEach(a=>a.quality=10);
    s.awardsWon=["grammy","breakthrough","cma_nom"];
    expect(submissions(s,"breakthrough")).toEqual([]);
    s.week=44;
    tickAwards(s);
    expect(s.awardsWon.length).toBe(3);
    const before=s.money;
    s.week=48;
    const result=tickAwards(s)!;
    expect(result.money).toBeGreaterThanOrEqual(prize("grammy").money+prize("critics_choice").money);
    expect(tickAwards(s)).toBeNull();
    expect(s.money).toBe(before+result.money);
    expect(normalizeGameState(s).awardsWon.filter(a=>a==="grammy")).toHaveLength(2);
    expect(s.awardState!.history).toHaveLength(1);
  });

  it("posts the real nominees and winners in the paper and balances the ceremony ledger",()=>{
    const s=career();
    let n=advanceWithSimulation(s);
    expect(n.awardState!.season!.ballots).toHaveLength(categories.length);
    expect(n.newspaperArchive![0]).toContain("Awards desk");
    expect(n.awardsWon).toEqual([]);
    for(const b of n.awardState!.season!.ballots) for(const nominee of b.nominees) if(!nominee.player) nominee.merit=1;
    while(n.week<48) n=advanceWithSimulation(n);
    expect(n.newspaperArchive![0]).toContain("River wins");
    expect(n.awardPresentation!.money).toBe(n.weeklyLedger[0].incomeByCategory!.Awards);
    expect(n.lastAwardWeek).toBe(48);
    expect(n.awardState!.history[0].closed).toBe(true);
    expect(n.awardState!.season).toBeUndefined();
  });

  it("retains overwritten industry records, and simulates thirty ceremonies without player input",()=>{
    const s=career();
    s.catalog=[];
    const star=s.industry!.acts[0];
    Object.assign(star,{quality:100,reach:5e7,released:1,next:44,title:"Early favorite"});
    for(let week=44;week<=52*30;week++){
      retainAwardsEntries(s);
      s.week=week;
      tickIndustry(s);
      tickAwards(s);
      if(week===44) expect(s.awardState!.season!.ballots.find(b=>b.category==="critics_choice")!.nominees.some(n=>n.title==="Early favorite")).toBe(true);
    }
    expect(s.awardsWon).toEqual([]);
    expect(s.awardState!.history).toHaveLength(30);
    for(const season of s.awardState!.history) expect(season.ballots.every(b=>b.nominees.length>0)).toBe(true);
    expect(s.industry!.acts.some(a=>a.trophies)).toBe(true);
    expect(JSON.stringify(s.awardState).length).toBeLessThan(160000);
  });
});
