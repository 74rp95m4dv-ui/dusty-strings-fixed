import {marketAction} from "./markets";
import {it,expect,describe} from "vitest";
import {CITIES,INITIAL_STATE,generateLabelOffers,type GameState} from "../gameLogic";
import {advanceWithSimulation} from "../useGameState";
import {createSimulation} from "../simulation";
import {calculateWeeklyOverhead,forecastRecurringEconomy} from "../weeklyEconomy";
import {createLoan,LOAN_OFFERS} from "../loanSystem";
import {actionEntry,newFinance,configureOffer,updateAccount,billMaster,accrue,payInvoices,masterTerms,forfeit,restructure,commission} from "./books";
import {prices,gasoline,miles,ticketPrice} from "./prices";
import {routeBookings,quote,settle,sum,launchCost,deals} from "./road";

function career():GameState{
  const s=structuredClone(INITIAL_STATE);
  s.finance=newFinance();
  s.simulation=createSimulation(433);
  s.balanceProfile="progression_v2";
  s.overheadModel="gentle_ramp";
  s.weeklyExpenses=calculateWeeklyOverhead(s);
  s.screen="game";
  s.tourQueue=CITIES.slice(0,3).map(c=>{
    const v=c.venues[0];
    return {cityName:c.name,venueCap:v.cap,venueCost:v.cost,venueName:v.name,venueTier:v.tier,
      genreMod:c.genreMod,travelCost:c.travelCost,region:c.region};
  });
  return s;
}
it("charges the opening duo once at booking and includes it once in show profit",()=>{
  const s=career(),q=s.tourQueue[0];
  const receipt=()=>settle(s,q,routeBookings(s)[0],45,15);
  const before=receipt(),price=launchCost(s);
  expect(marketAction(s,{kind:"support",index:0})).toBe(true);
  const after=receipt();
  expect(launchCost(s)).toBeCloseTo(price+280);
  expect(after.net).toBe(before.net-28000);
  expect(after.cash).toBe(before.cash);
  expect(routeBookings(s)[1].costs["Cedar Sisters"]).toBeUndefined();
  marketAction(s,{kind:"support",index:0});
  expect(launchCost(s)).toBe(price);
});

it("shifts merch toward cheaper items and reconciles the receipt",()=>{
  const s=career();
  s.currentYear=2025;
  s.regularFans=100;
  s.fans=1000;
  const q=s.tourQueue[0], b=quote(s,q,s.city);
  const goods=(ticket:number)=>settle(s,q,b,1000,ticket).goods;
  const cheap=goods(15), expensive=goods(120);
  const ratio=(g:typeof cheap)=>g.rows.find(r=>r.name==="Hoodie")!.qty/g.rows.find(r=>r.name==="Poster")!.qty;
  expect(ratio(expensive)).toBeLessThan(ratio(cheap));
  expect(expensive.sales).toBeLessThan(cheap.sales);
  for (const g of [cheap,expensive]) {
    expect(g.rows.reduce((a,r)=>a+r.sales,0)).toBe(g.sales);
    expect(g.rows.reduce((a,r)=>a+r.qty,0)).toBeLessThanOrEqual(1000);
    expect(g.net).toBe(g.sales-sum(g.expenses));
  }
});

function launch(s:GameState) {
  const bookings=routeBookings(s);
  s.money-=launchCost(s);
  s.tourActive={progress:0,results:[],ticketMult:1,showsPerWeek:3,demandDecayIndex:0,
    shows:s.tourQueue.map((q,i)=>({...q,booking:bookings[i]}))};
  s.tourQueue=[];
}
function contract(s:GameState){
  Object.assign(s,{fame:92,rep:90,fans:100000,totalReleases:8,totalShows:24});
  const o=generateLabelOffers(s)[0];
  s.currentLabel={...o,name:'Test',exec:'Test',type:'major',marketingSpendYTD:0,albumsDelivered:0,optionsRemaining:o.options,weeksLeft:o.termWeeks,totalWeeks:o.termWeeks,perks:[],advanceRecouped:0,recordingFundUsed:0,signedAtWeek:1,
    advance:50,isRecouped:false,royaltyRate:.2};
  return s.currentLabel;
}

describe("road settlements",()=>{
  it.each(deals)("reconciles booking cash and the final %s settlement",deal=>{
    const s=career();
    s.finance!.deal=deal;
    const q=s.tourQueue[1];
    const b=quote(s,q,s.city);
    const r=settle(s,q,b,75,15);
    expect(r.cash-b.prepaid).toBe(r.net);
    expect(r.revenue-sum(r.costs)-sum(r.goods.expenses)).toBe(r.net);
    const adjusted=Math.max(0,r.gross-r.tax-sum(r.local));
    if(deal==="Guarantee vs split")expect(r.fee).toBe(Math.max(b.guarantee,Math.round(adjusted*.85)));
    if(deal==="Guarantee")expect(r.fee).toBe(b.guarantee);
    if(deal==="Self-promoted")expect(r.costs["Room hire"]).toBe(b.local["Room hire"]);
    else expect(r.costs["Room hire"]).toBeUndefined();
  });
  it("applies gross commissions on a loss but never charges negative net commission",()=>{
    const s=career(),q=s.tourQueue[1];
    const b=quote(s,q,s.city);
    const run=(basis:typeof b.basis)=>settle(s,q,{...b,basis,labelRate:.15},3,20);
    expect(run("profit").net).toBeLessThan(0);
    expect(run("profit").cut).toBe(0);
    expect(run("none").cut).toBe(0);
    expect(run("box office").cut).toBe(900);
    const fee=settle(s,q,{...b,basis:"artist fee",deal:"Guarantee",labelRate:.1},0,20);
    expect(fee.cut).toBe(Math.round(.1*b.guarantee));
  });
  it("does not double bill travel, advances or cancelled dates",()=>{
    const s=career();s.finance!.deal="Self-promoted";
    const [a,b,c]=routeBookings(s);
    launch(s);
    const bank=s.money;
    expect(forfeit(s,1,false)).toBe(a.prepaid/100);
    expect(s.money).toBeCloseTo(bank);
    forfeit(s,2,true);
    expect(s.money).toBeCloseTo(bank+(b.travelPaid+c.travelPaid)/100);
    expect(s.tourActive?.lostDeposits).toBeCloseTo(1500-s.money);
  });
  it("uses the last stop as origin and honours the Midwest perk only there",()=>{
    const s=career();s.archetype="chicago_blues";
    const route=routeBookings(s);
    expect(route[2].distance).toBe(miles(s.tourQueue[1].cityName,s.tourQueue[2].cityName));
    expect(route[0].artistBonus).toBe(0);
    expect(quote(s,{...s.tourQueue[0],region:"Midwest"},s.city).artistBonus).toBe(.2);
  });
  it("keeps an old contract on net and prevents a loss bonus",()=>{
    const s=career();s.finance=undefined;s.labelSigned=true;s.hasManager=true;
    const q=s.tourQueue[1],r=settle(s,q,quote(s,q,s.city),0,12);
    expect(r.cut).toBe(0);expect(r.bonus).toBe(0);
    expect(r.cash-r.prepaid).toBe(r.net);
  });
  it("deducts manufacturing and venue fees before label merch participation",()=>{
    const s=career(),q=s.tourQueue[0];
    const b={...quote(s,q,s.city),hallRate:.2,merchRate:.15};
    const {goods}=settle(s,q,b,80,22);
    expect(goods.expenses.Manufacturing).toBeGreaterThan(0);
    expect(goods.expenses["Venue merchandise fee"]).toBe(Math.round(.2*goods.sales));
    const label=goods.expenses["Label merchandise"];
    expect(label).toBe(Math.round(.15*(goods.net+label)));
  });
  it("wraps only this route and reconciles multiple settlements",()=>{
    const s=career();launch(s);
    forfeit(s,1,false);
    const next=advanceWithSimulation(s);
    const wrap=next.tourWrapPresentation!;
    expect(wrap.completedShows).toBe(2);
    expect(wrap.cancelledShows).toBe(1);
    expect(wrap.grossRevenue-wrap.totalExpenses).toBeCloseTo(wrap.netProfit);
    const e=next.weeklyLedger[0];
    expect(e.openingCash!+sum(e.incomeByCategory!)-sum(e.costByCategory!)).toBeCloseTo(next.money);
    expect(e.costByCategory!["Unclassified costs"]??0).toBe(0);
  });
});

describe("rights and payment calendar",()=>{
  it("preserves period prices and scales future years",()=>{
    expect(gasoline(2008)).toBe(3.246);
    expect(ticketPrice(55,6,1990)).toBe(30);
    expect(ticketPrice(55,6,2025)).toBe(125);
    expect(prices(2026)).toBeCloseTo(1.025);
    const s=career();
    expect(s.money/s.weeklyExpenses).toBeGreaterThan(10);
    expect(s.money/s.weeklyExpenses).toBeLessThan(12);
    expect(calculateWeeklyOverhead({...s,fame:100})).toBe(s.weeklyExpenses);
  });
  it("keeps 1990 labels traditional and switches participation by deal",()=>{
    const s=career();contract(s);
    const o=generateLabelOffers(s)[0];o.labelId="big_wheel";
    configureOffer(o,"major",1990);
    expect(o.tourGrossCut).toBe(0);
    expect(o.merchCut).toBe(0);
    configureOffer(o,"major",2015);
    expect(o.terms?.basis).toBe("artist fee");
  });
  it("recoups artist royalties, pays only the excess and retains terms after expiry",()=>{
    const s=career();const l=contract(s);
    l.terms={model:"Traditional",basis:"none",owns:false,fundShare:1};
    const t={tracks:[{name:"One",cowriterId:"p"}],master:masterTerms(s,[],false)} as GameState["catalog"][number];
    const bill=()=>billMaster(s,t,{streaming:200,physical:0,download:0});
    expect(bill().artist).toBe(0);
    expect(updateAccount(s)).toBe(0);
    expect(bill().artist).toBe(30);
    expect(l.advanceRecouped).toBe(50);
    s.currentLabel=null;
    expect(bill().artist).toBe(40);
    expect(s.finance?.due).toEqual([{source:"Masters",week:32,amount:7000}]);
    expect(s.money).toBe(1500);
  });
  it("pays scheduled amounts once, including after reload",()=>{
    const s=career();s.finance!.agent=true;s.finance!.business=true;
    expect(commission(s,100,true)).toBe(85);
    accrue(s,"Publishing",100,13,4);
    accrue(s,"Masters",100,1,10);
    s.week=10;
    expect(forecastRecurringEconomy(s).market).toBe(95);
    const copy=JSON.parse(JSON.stringify(s));
    copy.week=11;payInvoices(copy);payInvoices(copy);
    expect(copy.money).toBe(1595);
    copy.week=17;payInvoices(copy);
    expect(copy.money).toBe(1690);
    expect(copy.finance.due).toHaveLength(0);
  });
  it("allows one loan restructuring without increasing the outstanding balance",()=>{
    const s=career();s.activeLoan=createLoan(LOAN_OFFERS[0],1);
    restructure(s);restructure(s);
    expect(s.activeLoan.termWeeks).toBe(15);
    expect(s.activeLoan.remainingBalance).toBe(1650);
  });
});

it("pays all contracted opening shows past the offer deadline exactly once",()=>{
  let s=career();
  s.finance!.agent=true;
  s.activeOpeningAct={id:"support",headlinerName:"Host",headlinerFame:50,headlinerFans:5000,genre:"Country",cities:[],showsCount:2,payPerShow:100,exposureMultiplier:1,weeksDuration:3,offeredWeek:0,expiresWeek:1,description:"Support"};
  for (const amount of [90,90,0]) {
    s=advanceWithSimulation(s);
    expect(s.weeklyLedger[0].incomeByCategory!["Opening shows"]??0).toBe(amount);
  }
  expect(s.activeOpeningAct).toBeNull();
});

it.each([1990,2025])("lets a stranded artist rebuild a cash reserve in %i",year=>{
  let s=career();
  s.currentYear=year;
  s.week=1+52*(year-1990);
  s.weeklyExpenses=calculateWeeklyOverhead(s);
  s.money=-500;
  let paid=0;
  for(let week=0;week<26;week++){
    s=advanceWithSimulation(s);
    if(s.weeklyLedger[0].incomeByCategory?.["Emergency work"])paid++;
    if(paid && !s.finance!.dayJob)break;
  }
  expect(paid).toBeGreaterThan(1);
  expect(s.money).toBeGreaterThanOrEqual(2*s.weeklyExpenses);
  expect(s.finance!.dayJob).toBe(false);
});

it("keeps borrowed principal out of profit and expenses the fixed loan charge",()=>{
  const start=career(),draw=structuredClone(start);
  draw.activeLoan=createLoan(LOAN_OFFERS[0],1);
  draw.money+=draw.activeLoan.principal;
  actionEntry(start,draw);
  expect(draw.cashJournal![0].profit).toBe(0);
  const end=structuredClone(draw);
  end.money-=draw.activeLoan.remainingBalance;
  end.activeLoan=null;
  actionEntry(draw,end);
  expect(end.cashJournal![0].profit).toBe(-15000);
  expect(end.money).toBe(start.money-150);
});

it("honors a booked guarantee and commission even if representation changes",()=>{
  const s=career(),q=s.tourQueue[0];
  s.finance!.deal="Guarantee";
  const direct=quote(s,q,s.city);
  s.finance!.agent=true;
  const booked=quote(s,q,s.city);
  s.finance!.agent=false;
  const r=settle(s,q,booked,0,10);
  expect(r.fee).toBeGreaterThan(direct.guarantee);
  expect(r.costs["Booking agent"]).toBe(Math.round(r.fee*.1));
});
