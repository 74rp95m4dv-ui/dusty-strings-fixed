import { describe, expect, it } from "vitest";
import { INITIAL_STATE, type GameState } from "../gameLogic";
import { commitments } from "../calendar";
import { normalizeGameState } from "../stateIntegrity";
import { advanceWithSimulation } from "../useGameState";
import { forecastRecurringEconomy } from "../weeklyEconomy";
import { createSimulation } from "../simulation";
import { newFinance, masterTerms } from "./books";
import { calls, demoFee, rowAction, rowIncome, rowSlots, settleRow, staffDraw, targets } from "./musicRow";

function career(seed=71){
  const s:GameState=structuredClone(INITIAL_STATE);
  s.finance=newFinance();
  s.money=5000;
  s.energy=100;
  s.simulation=createSimulation(seed);
  return normalizeGameState(s);
}
describe("Music Row",()=>{
  it("loads old careers and keeps custom songs and bookings across saves",()=>{
    const s=career();
    expect(rowAction(s,{kind:"new",title:"  Highway 22  "})).toBe(true);
    expect(rowAction(s,{kind:"new",title:"highway 22"})).toBe(false);
    expect(rowAction(s,{kind:"new",title:"bad",writer:"unknown"})).toBe(false);
    expect(rowAction(s,{kind:"book",id:0})).toBe(true);
    const copy=normalizeGameState(JSON.parse(JSON.stringify(s)));
    expect(copy.musicRow).toEqual(s.musicRow);
    expect(copy.musicRow!.songs[0].title).toBe("Highway 22");
  });
  it("charges time and energy once and preserves co-writing splits in the vault",()=>{
    const s=career(), a={kind:"write",id:1} as const;
    expect(rowAction(s,a)).toBe(true);
    expect(commitments(s,s.week+1)).toBe(1);
    expect(rowAction(s,a)).toBe(true);
    expect(s.energy).toBe(84);
    expect(rowSlots(s)).toBe(0);
    expect(rowAction(s,{kind:"write",id:2})).toBe(false);
    expect(rowAction(s,{kind:"vault",id:1})).toBe(true);
    expect(rowAction(s,{kind:"vault",id:1})).toBe(false);
    expect(masterTerms(s,s.vault!).writer).toBe(.5);
    expect(s.vault![0].development?.stage).toBe("recording");
  });
  it("blocks unaffordable demos and invalid bookings without spending energy",()=>{
    const s=career();s.money=0;
    s.musicRow!.songs[0].stage="Written";
    expect(rowAction(s,{kind:"demo",id:1})).toBe(false);
    expect(rowAction(s,{kind:"book",id:2})).toBe(false);
    expect(rowAction(s,{kind:"book",id:90})).toBe(false);
    expect(s.energy).toBe(100);
    s.energy=0;
    expect(rowAction(s,{kind:"book",id:0})).toBe(false);
    expect(rowSlots(s)).toBe(2);
  });
  it("pays booked sessions exactly once, increases repeat rates and reduces demo costs",()=>{
    const s=career(), fee=calls(s)[0].fee, before=forecastRecurringEconomy(s).net;
    expect(rowAction(s,{kind:"book",id:0})).toBe(true);
    expect(rowAction(s,{kind:"book",id:0})).toBe(false);
    expect(forecastRecurringEconomy(s).net).toBeCloseTo(before+fee);
    const next=advanceWithSimulation(s);
    expect(next.weeklyLedger[0].incomeByCategory?.["Session work"]).toBe(fee);
    expect(next.musicRow!.fees).toBe(fee);
    expect(calls(next)[0].fee).toBeGreaterThan(fee);
    expect(demoFee(next)).toBeLessThan(demoFee(s));
    expect(rowIncome(next)).toBe(0);
    settleRow(next,s);
    expect(next.musicRow!.fees).toBe(fee);
    expect(rowSlots(next)).toBe(2);
  });
  it("integrates staff draws, delivery credits, recoupment and renewal into publishing",()=>{
    const s=career();
    expect(rowAction(s,{kind:"sign"})).toBe(false);
    for(const x of s.musicRow!.songs)x.stage="Written";
    expect(rowAction(s,{kind:"sign"})).toBe(true);
    expect(rowAction(s,{kind:"sign"})).toBe(false);
    rowAction(s,{kind:"new",title:"December",writer:s.musicRow!.songs[0].writer});
    for(let i=0;i<2;i++)rowAction(s,{kind:"write",id:6});
    expect(s.musicRow!.contract?.credits).toBe(.5);
    const next=advanceWithSimulation(s);
    expect(next.currentPublishing.advance).toBe(staffDraw(s));
    expect(next.weeklyLedger[0].incomeByCategory?.["Publishing draw"]).toBe(staffDraw(s));
    next.currentPublishing.weeksLeft=1;
    const expired=advanceWithSimulation(next);
    expect(expired.currentPublishing).toBeNull();
    expect(expired.musicRow!.contract).toBeUndefined();
    expect(rowAction(expired,{kind:"sign"})).toBe(false);
  });
  it("follows seeded pitches through actual artist releases, passes, shelving and royalty accrual",()=>{
    const results=new Set<string>();
    for(let seed=1;seed<=35;seed++){
      let s=career(seed);
      const x=s.musicRow!.songs[0];x.stage="Written";
      const artist=targets(s,x)[0];artist.next=s.week+6;
      expect(rowAction(s,{kind:"demo",id:1})).toBe(true);
      expect(rowAction(s,{kind:"pitch",id:1,artist:artist.name})).toBe(true);
      expect(rowAction(s,{kind:"vault",id:1})).toBe(false);
      for(let week=0;week<6;week++){
        s=advanceWithSimulation(s);
        results.add(s.musicRow!.songs[0].stage);
      }
      const final=s.musicRow!.songs[0];
      if(final.stage==="Released"){
        expect(final.record).toBe(s.industry!.acts.find(a=>a.name===artist.name)?.title);
        expect(final.royalties).toBeGreaterThan(0);
        expect(s.finance!.due.some(d=>d.source==="Publishing")).toBe(true);
      }else{
        expect(final.stage).toBe("Shelved");
        expect(rowAction(s,{kind:"retry",id:1})).toBe(true);
      }
      if(results.size===5)break;
    }
    expect([...results].sort()).toEqual(["Cut","On hold","Pitched","Released","Shelved"]);
  });
});
