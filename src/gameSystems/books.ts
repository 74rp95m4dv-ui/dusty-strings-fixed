import type { CatalogEntry, GameState, LabelOffer, SignedLabel, WeeklyLedgerEntry } from "../gameLogic";
import { quote, type Basis, type Deal } from "./road";
import { cents, dollars, prices, roundCash } from "./prices";

type Model="Independent"|"Distribution"|"Traditional"|"Profit share"|"Limited 360"|"Full 360"|"Aggressive 360";
export interface Terms {model:Model; basis:Basis; owns:boolean; fundShare:number}
export interface Master {
  model:Model; owns:boolean; account?:string; rate:number; producer:number; writer:number;
  physicalCarry?:number; pendingWriting?:number; gross:number; units:number; retail:number; manufacturing:number; returns:number; distribution:number;
  produced:number; recouped:number; artist:number; publishing:number;
}
type Source="Tour settlement"|"Masters"|"Publishing"|"Sponsorship";
export interface Entry {week:number; memo:string; cash:number; profit:number; closing:number}
export interface Finance {
  cancellations?:number[];
  operations?:import("./tourOperations").Operations;
  crewShows?:Record<string,number>;
  production?:import("./tourBudget").Production;
  order?:number;
  stock?:import("./tourBudget").Stock;
  version:1; dayJob?:boolean; agent:boolean; business:boolean; lawyer:boolean; deal:Deal|null;
  accounts:Record<string,number>;
  due:{week:number; source:Source; amount:number}[];
  weekly:{gross:number; earned:number; received:number; withheld:number; losses:number; fees:number};
  annual:{year:number; gross:number; profit:number};
}
const emptyWeek=()=>({gross:0,earned:0,received:0,withheld:0,losses:0,fees:0});
export const newFinance=():Finance=>({version:1,agent:false,business:false,lawyer:false,deal:null,accounts:{},
  due:[],weekly:emptyWeek(),annual:{year:1990,gross:0,profit:0}});

export function configureOffer(o:LabelOffer,type:string,year:number) {
  const model:Model=o.labelId==="front_porch" && year>=2005?"Distribution":
    o.labelId==="coal_holler"?"Profit share":year<2005?"Traditional":
    o.labelId==="hard_country"&&year>=2012&&Math.random()<.15?"Aggressive 360":
    type==="major"?"Full 360":type==="boutique"?"Limited 360":"Traditional";
  const basis:Basis=model==="Limited 360"?"profit":model==="Full 360"?"artist fee":model==="Aggressive 360"?"box office":"none";
  o.terms={model,basis,owns:model==="Distribution"||model==="Profit share",fundShare:1};
  o.tourGrossCut=basis==="none"?0:basis==="box office"?.15:basis==="artist fee"?.12:.06;
  o.merchCut=basis==="none"?0:basis==="box office"?.25:basis==="artist fee"?.15:.08;
  if (basis==="none") {o.syncCut=0;o.publishingCut=0;o.crossCollateralization=false}
  o.royaltyRate=model==="Distribution"?.85:model==="Profit share"?.5:Math.min(.25,Math.max(.12,o.royaltyRate));
  o.streamingCut=1-o.royaltyRate;
  if(model==="Distribution"){o.advance=0;o.recordingFund=0}
  o.recoupRate=1;
}
const key=(l:SignedLabel)=>l.labelId+"-"+l.signedAtWeek;
export function updateAccount(s:GameState,credit=0) {
  const l=s.currentLabel,f=s.finance;
  if(!l||!f)return 0;
  const balance=Math.max(0,cents(l.advance+l.recordingFundUsed*(l.terms?.fundShare??1)-l.advanceRecouped));
  const applied=Math.min(balance,credit);
  f.accounts[key(l)]=balance-applied;
  l.advanceRecouped=roundCash(l.advanceRecouped+dollars(applied));
  l.isRecouped=applied===balance;
  f.weekly.withheld+=applied;
  return applied;
}
export function commission(s:GameState,gross:number,agent=false) {
  if(!s.finance)return gross;
  const amount=cents(gross);
  const fee=Math.round(amount*(s.currentManager?.showRevPct??0))+
    Math.round(amount*(s.finance.business?.05:0))+Math.round(amount*(agent&&s.finance.agent?.1:0));
  s.finance.weekly.fees+=fee;
  return dollars(amount-fee);
}
export function accrue(s:GameState,source:Source,amount:number,period:number,delay:number) {
  const f=s.finance!;
  const fee=cents(commission(s,amount));
  if(fee<=0)return;
  const week=Math.ceil(s.week/period)*period+delay;
  const existing=f.due.find(d=>d.week===week&&d.source===source);
  if(existing)existing.amount+=fee;
  else f.due.push({source,week,amount:fee});
  f.weekly.earned+=fee;
}
export function payInvoices(s:GameState) {
  const f=s.finance;
  if(!f)return;
  f.weekly=emptyWeek();
  let royalties=0, tour=0;
  f.due=f.due.filter(d=>{
    if(d.week>s.week)return true;
    if(d.source==="Tour settlement")tour+=d.amount;
    else if(d.source!=="Sponsorship") royalties+=d.amount;
    f.weekly.received+=d.amount;
    return false;
  });
  if(s.career)s.career.royalties=[...s.career.royalties,royalties].slice(-52);
  s.money=roundCash(s.money+dollars(f.weekly.received));
  s.totalEarned=roundCash(s.totalEarned+dollars(f.weekly.received-tour));
}

export function masterTerms(s:GameState,tracks:CatalogEntry["tracks"],producer=true):Master {
  const label=s.currentLabel;
  updateAccount(s);
  return {model:label?.terms?.model??"Independent",owns:label?.terms?.owns??true,
    account:label?key(label):undefined,rate:label?.royaltyRate??1,producer:producer?.03:0,
    writer:tracks.length?tracks.reduce((a,t)=>a+(t.cowriterId?.5:1),0)/tracks.length:1,
    gross:0,units:0,retail:0,manufacturing:0,returns:0,distribution:0,produced:0,recouped:0,artist:0,publishing:0};
}
export function billMaster(s:GameState,t:CatalogEntry,b:{physical:number;download:number;streaming:number}) {
  const f=s.finance!, m=t.master??(t.master=masterTerms(s,t.tracks));
  const factor=prices(s.currentYear);
  const vinyl=t.format==="vinyl", tape=t.format==="cassette";
  const wholesale=cents((vinyl?19:tape?7:11)*factor);
  const demand=cents(b.physical)+(m.physicalCarry??0);
  const units=Math.floor(demand/wholesale);
  const physical=units*wholesale;
  m.physicalCarry=demand-physical;
  const returns=Math.round(physical*.08);
  const manufacturing=units*cents((vinyl?7:tape?1.5:2)*factor);
  const digital=cents(b.streaming+b.download);
  const gross=physical+digital;
  const eligible=Math.max(0,gross-returns-manufacturing);
  const production=Math.round(eligible*m.producer);
  const royalty=Math.max(0,Math.round(eligible*m.rate)-production);
  const account=m.account;
  let applied=0;
  if(account && s.currentLabel && account===key(s.currentLabel)) applied=updateAccount(s,royalty);
  else if(account) {
    applied=Math.min(royalty,f.accounts[account]??0);
    f.accounts[account]-=applied;
    f.weekly.withheld+=applied;
  }
  const payable=royalty-applied;
  const direct=m.model==="Distribution"||m.model==="Independent";
  accrue(s,"Masters",dollars(payable),direct?1:26,direct?10:6);
  m.units+=units;m.retail+=units*cents((vinyl?35:tape?12:18)*factor);
  m.manufacturing+=manufacturing;m.returns+=returns;m.gross+=gross;
  m.distribution+=eligible-Math.round(eligible*m.rate);
  m.produced+=production;m.recouped+=applied;m.artist+=payable;
  // Mechanical and streaming publishing are separate rights from the master.
  const writing=Math.round((units*9*Math.max(1,t.tracks.length)+cents(b.streaming*.22+b.download*.1))*m.writer);
  m.publishing+=writing;
  f.weekly.gross+=gross+writing;
  b.physical=dollars(physical);
  return {artist:dollars(payable),writing};
}

export function forfeit(s:GameState,count:number,abort:boolean) {
  const tour=s.tourActive!;
  let lost=0;
  for(const q of tour.shows.slice(tour.progress,tour.progress+count)) {
    const b=q.booking??quote(s,q,s.city);
    const refund=abort?b.travelPaid:0;
    lost+=b.prepaid-refund;
    if(s.finance && b.terms){
      const history=s.finance.cancellations??=[];
      history.push(s.week);
      s.finance.cancellations=history.slice(-4);
    }
    s.money=roundCash(s.money+dollars(refund));
    tour.progress++;
  }
  tour.lostDeposits=roundCash((tour.lostDeposits??0)+dollars(lost));
  if(s.finance)s.finance.weekly.losses+=lost;
  return dollars(lost);
}
function post(s:GameState,memo:string,cash:number,profit:number,gross:number) {
  const f=s.finance;
  s.money=roundCash(s.money);
  if(f){
    if(f.annual.year!==s.currentYear) f.annual={year:s.currentYear,gross:0,profit:0};
    f.annual.gross+=gross;f.annual.profit+=profit;
    if(s.career)s.career.taxable+=profit;
  }
  s.cashJournal=[{week:s.week,memo,cash,profit,closing:cents(s.money)},...(s.cashJournal??[])].slice(0,156);
}
// Allocate fixed loan charges proportionally, rounding cumulative principal once.
function principalPaid(loan:GameState["activeLoan"],payment:number) {
  if (!loan || !loan.totalRepayment) return cents(payment);
  const principal = (balance:number) => Math.round(cents(loan.principal)*balance/loan.totalRepayment);
  return principal(loan.remainingBalance)-principal(Math.max(0,loan.remainingBalance-payment));
}
export function actionEntry(before:GameState,s:GameState) {
  const change=cents(s.money-before.money);
  // Purchases and resales exchange assets for cash, outside operating profit.
  if(change && (before.wealth?.rooms.length!==s.wealth?.rooms.length || before.wealth?.owned.length!==s.wealth?.owned.length)){
    post(s,s.log[0].msg,change,0,0);
    return;
  }
  const launch=!before.tourActive&&s.tourActive, abort=before.tourActive&&!s.tourActive;
  if(!change&&!launch&&!abort&&s.catalog.length===before.catalog.length)return;
  const debt=(s.activeLoan?.remainingBalance??0)-(before.activeLoan?.remainingBalance??0);
  const advance=(!before.currentLabel&&s.currentLabel?.advance)||(!before.currentPublishing&&s.currentPublishing?.advance)||0;
  const earned=(s.finance?.weekly.earned??0)-(before.finance?.weekly.earned??0);
  const sales=(s.finance?.weekly.gross??0)-(before.finance?.weekly.gross??0);
  const cancelled=before.tourActive?.shows.slice(before.tourActive.progress)??[];
  const lost=abort?cancelled.reduce((n,q)=>{
    const b=q.booking??quote(before,q,before.city);
    return n+b.prepaid-b.travelPaid;
  },0):0;
  const profit=launch||debt>0?0:debt<0?change+principalPaid(before.activeLoan,-debt):abort?-lost:change-cents(advance)+earned;
  const memo=launch?"Tour prepayment":abort?"Tour cancellation":debt?"Loan transaction":advance?"Contract advance":s.log[0]?.msg!==before.log[0]?.msg?s.log[0]?.msg:"Career transaction";
  post(s,memo||"Career transaction",change,profit,sales||Math.max(0,profit));
  updateAccount(s);
}
export function bookWeek(s:GameState,entry:WeeklyLedgerEntry,loan:GameState['activeLoan']) {
  const f=s.finance;
  const receipts=s.tourHistory.filter(h=>h.week===s.week).map(h=>h.receipt);
  const credit=receipts.reduce((a,r)=>a+(r?.prepaid??0),0);
  const sales=receipts.reduce((a,r)=>a+(r?.revenue??0),0);
  const cash=cents(entry.cashDelta);
  const deferred=receipts.reduce((a,r)=>a+(r?.deferred??0),0);
  const profit=cash-credit+deferred+(f?f.weekly.earned-f.weekly.received-f.weekly.losses:0)+principalPaid(loan,entry.loanPayment??0);
  const other=Object.entries(entry.incomeByCategory??{}).filter(([k])=>!["Tour net","Receivables"].includes(k)).reduce((a,[,v])=>a+cents(v),0);
  const refund=cents(entry.incomeByCategory?.["Tax refund"]??0);
  post(s,"Weekly settlement",cash,profit,sales+other-refund+(f?.weekly.gross??0));
  // Prior-quarter payments and refunds do not change this year's tax base.
  if(s.career)s.career.taxable+=cents(entry.costByCategory?.["Estimated taxes"]??0)-refund;
}
export function restructure(s:GameState) {
  const loan=s.activeLoan;
  if(!s.finance||!loan||loan.restructured)return;
  const remaining=Math.max(1,loan.termWeeks-loan.paymentsDue);
  loan.termWeeks=loan.paymentsDue+Math.ceil(remaining*1.5);
  loan.weeklyPayment=Math.ceil(loan.remainingBalance/(loan.termWeeks-loan.paymentsDue));
  loan.arrears=0;loan.restructured=true;
  if(s.career)s.career.credit=Math.max(0,s.career.credit-8);
}
