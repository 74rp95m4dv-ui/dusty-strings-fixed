import { describe, expect, it } from "vitest";
import { applyCareerProgressionCaps, getCareerReadiness, INITIAL_STATE, type GameState } from "../gameLogic";
import { createSimulation } from "../simulation";
import { normalizeGameState } from "../stateIntegrity";
import { advanceWithSimulation } from "../useGameState";
import { calculateWeeklyOverhead, forecastRecurringEconomy } from "../weeklyEconomy";
import { collectLoanPayment, createLoan, getLoanEligibility, LOAN_OFFERS } from "../loanSystem";
import { newFinance, payInvoices, restructure } from "./books";
import { comeback, fade, leverage, liability, managerTerms, newCareer, reputationReward, settleTaxes, wealth } from "./career";
import { sponsorQuote, sponsorWeek } from "./sponsors";
import { computeShowTicket } from "./liveDemand";
import { cents } from "./prices";

function career():GameState {
  return {...structuredClone(INITIAL_STATE),balanceProfile:"progression_v2",career:newCareer(),
    finance:newFinance(),fans:2500,regularFans:400,totalShows:10,totalReleases:6,fame:80,rep:70,
    week:1821,currentYear:2025,simulation:createSimulation(11),money:50000,weeklyExpenses:314};
}
describe("career progression",()=>{
  it("preserves industry access and hard-earned stats after losing a fan, including older saves",()=>{
    for(const modern of [false,true]){
      const s=career();
      if(!modern)delete s.career;
      normalizeGameState(s);
      s.fans--;
      applyCareerProgressionCaps(s);
      expect([s.fame,s.rep,getCareerReadiness(s).phase]).toEqual([80,70,"established"]);
    }
  });
  it("protects an older established save loaded just below the threshold",()=>{
    const s=career();
    delete s.career;
    s.fans=2499;
    applyCareerProgressionCaps(normalizeGameState(s));
    expect([s.fans,s.fame,s.rep]).toEqual([2499,80,70]);
  });
  it("allows early recognition without unlocking established offers",()=>{
    const s=career();
    s.totalShows=0;
    applyCareerProgressionCaps(s);
    expect(s.fame).toBe(80);
    expect(sponsorQuote(s,"boot_barn")).toBeUndefined();
  });
  it("lets momentum fade faster than fame and preserves recognition and comeback reach",()=>{
    const s=career();
    s.career!.momentum=90;
    s.weeksSinceRelease=52;
    for(let i=0;i<52;i++)fade(s,i+1);
    expect(s.career!.momentum).toBeLessThan(1);
    expect(s.fame).toBeLessThan(80);
    expect(s.fame).toBeGreaterThanOrEqual(s.career!.recognition);
    expect(s.rep).toBe(70);
    expect(comeback(s)).toBeGreaterThan(1);
    s.weeksSinceRelease=0;
    expect(comeback(s)).toBe(1);
  });
  it("rewards new markets and performance quality while retaining cancellation losses",()=>{
    const s=career();
    const high=reputationReward(s,"A",5,95,3);
    expect(high).toBeGreaterThan(reputationReward(s,"A",1,95,3));
    s.tourHistory=[{cityName:"A",week:s.week-1} as GameState["tourHistory"][number]];
    expect(reputationReward(s,"A",5,95,3)).toBeLessThan(high);
    expect(reputationReward(s,"B",5,95,3)).toBe(high);
    expect(reputationReward(s,"A",5,20,3)).toBeLessThan(0);
    expect(reputationReward(s,"A",5,95,-2)).toBe(-2);
  });
  it("keeps small room prices proportional to the base",()=>{
    const args={venueTier:1,fame:100,rep:100,ticketMultiplier:1,balanceProfile:"progression_v2" as const};
    expect(computeShowTicket({...args,marketPricing:true})).toBe(14);
    expect(computeShowTicket(args)).toBeGreaterThan(14);
  });
  it("replays a saved career with the same weekly results",()=>{
    const s=normalizeGameState( career() );
    const restored=normalizeGameState(JSON.parse(JSON.stringify(s)));
    const next=advanceWithSimulation(s);
    const copy=advanceWithSimulation(restored);
    expect(copy.career).toEqual(next.career);
    expect(copy.money).toBe(next.money);
    expect(copy.simulation).toEqual(next.simulation);
  });
});
describe("sponsorships",()=>{
  it("pays the final installment once, never divides by zero and permits renewal after eight weeks",()=>{
    const s=career();
    s.selloutScore=5;
    s.activeBrandDeals=[{id:"boot_barn",name:"Test",weeklyIncome:300,weeksLeft:1}];
    expect(sponsorWeek(s)).toBe(300);
    expect(s.selloutScore).toBe(4.75);
    expect(sponsorWeek(s)).toBe(0);
    expect(sponsorQuote(s,"boot_barn")).toBeUndefined();
    s.week+=8;
    expect(sponsorQuote(s,"boot_barn")).toBeDefined();
  });
  it("enforces category exclusivity and total capacity on the signing path",()=>{
    const s=career();
    expect(sponsorQuote(s,"gibson",true)!.weeklyIncome).toBeGreaterThan(sponsorQuote(s,"gibson")!.weeklyIncome);
    s.activeBrandDeals=[{id:"gibson",name:"G",weeklyIncome:500,weeksLeft:3}];
    expect(sponsorQuote(s,"martin_guitar")).toBeUndefined();
    expect(sponsorQuote(s,"boot_barn")).toBeDefined();
    s.activeBrandDeals.push({id:"chevy_trucks",name:"C",weeklyIncome:500,weeksLeft:3});
    expect(sponsorQuote(s,"boot_barn")).toBeUndefined();
  });
  it("withholds missed appearance pay and charges reputation",()=>{
    const s=career();
    s.energy=5;
    s.activeBrandDeals=[{id:"gibson",name:"G",weeklyIncome:500,weeksLeft:3,energyCost:6}];
    expect(sponsorWeek(s)).toBe(0);
    expect(s.rep).toBe(69);
    expect(s.energy).toBe(5);
  });
});
describe("money and contracts",()=>{
  it("collects quarterly taxes once and reconciles an overpayment at year end",()=>{
    const s=career();
    s.week+=12;
    s.career!.taxable=cents(100000);
    expect(liability(s)).toBe(cents(12800));
    expect(forecastRecurringEconomy(s).tax).toBe(12800);
    const next=advanceWithSimulation(s);
    expect(next.weeklyLedger[0].costByCategory?.["Estimated taxes"]).toBe(12800);
    expect(next.weeklyLedger[0].unclassifiedCash).toBe(0);
    expect(next.career!.taxable).toBe(cents(100000-314));
    expect(forecastRecurringEconomy(next).tax).toBe(0);
    next.week=1872;
    next.career!.taxable=0;
    const after=structuredClone(next);
    expect(settleTaxes(after,next)).toBe(-12800);
    expect(after.career!.paid).toBe(0);
    expect(after.money).toBe(next.money+12800);
  });
  it("does not count sponsor invoices as retirement income or count receivables twice",()=>{
    const s=career();
    s.finance!.due=[{source:"Masters",week:s.week,amount:10000},{source:"Sponsorship",week:s.week,amount:20000}];
    const before=wealth(s).net;
    payInvoices(s);
    expect(wealth(s).net).toBe(before);
    expect(wealth(s).passive).toBe(100);
  });
  it("ties lifestyle to bills and management terms to leverage",()=>{
    const s=career();
    const standard=calculateWeeklyOverhead(s);
    s.career!.lifestyle="lean";
    expect(calculateWeeklyOverhead(s)).toBeLessThan(standard);
    const baseline=leverage(s);
    s.career!.momentum=80;
    expect(leverage(s)).toBeGreaterThan(baseline);
    const offer={managerId:"m",weeklyFee:100,showRevPct:.15,repPerWeek:0,brandDealBoost:1,fitNote:""};
    expect(managerTerms(s,offer,true)).toMatchObject({weeklyFee:40,showRevPct:.18});
  });
  it("limits borrowing after delinquency and charges restructuring once",()=>{
    const s=career();
    s.activeLoan=createLoan(LOAN_OFFERS[0],s.week);
    s.money=0;
    collectLoanPayment(s);
    restructure(s);
    restructure(s);
    expect(s.career!.credit).toBe(51);
    s.activeLoan=null;
    expect(getLoanEligibility(s,LOAN_OFFERS[2]).eligible).toBe(false);
    expect(getLoanEligibility(s,LOAN_OFFERS[0]).eligible).toBe(true);
  });
  it("leaves room for emergency earnings when fan support costs grow",()=>{
    const s=career();
    s.fans=500000;
    s.career!.lifestyle="lean";
    expect(calculateWeeklyOverhead(s)).toBeLessThan(560-75);
  });
  it("excludes temporary employment from Hall of Fame earnings",()=>{
    const s=career();
    s.finance!.dayJob=true;
    s.money=100;
    const next=advanceWithSimulation(s);
    expect(next.weeklyLedger[0].incomeByCategory?.["Emergency work"]).toBeGreaterThan(0);
    expect(next.totalEarned).toBe(0);
  });
});
