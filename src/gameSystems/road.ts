import {budget,localCharges,routing,ticketMix,type Routing,type Stock} from "./tourBudget";
import {audience} from "./audience";
import type { GameState, TourStop } from "../gameLogic";
import { cents, dollars, miles, gasoline, prices } from "./prices";

export type Basis = "none"|"profit"|"artist fee"|"box office";
export type Deal = "Guarantee"|"Door split"|"Guarantee vs split"|"Guarantee + backend"|"Self-promoted"|"Support slot"|"Festival"|"Residency";
export const extraDeals=["Support slot","Festival","Residency"] as const;
export const deals:Deal[]=["Guarantee","Door split","Guarantee vs split","Guarantee + backend","Self-promoted"];
export type Booking = ReturnType<typeof quote>;
export type Receipt = ReturnType<typeof settle>;
type Lines = Record<string,number>;
export const sum = (lines:Lines) => Object.values(lines).reduce((a,b)=>a+b,0);
const crewRates=[120,180,280,450,750,1500,3500];
const vehicleNames=["Car","Van","Van + trailer","Sleeper bus","Bus + truck","Two buses + two trucks","Four buses + four trucks"];
export function availableDeals(s:GameState):Deal[] {
  if(!s.career || !s.finance)return deals;
  const residency=s.tourQueue.length>=2 && s.tourQueue.every(q=>q.venueName===s.tourQueue[0].venueName && q.cityName===s.tourQueue[0].cityName);
  const festival=s.fame>=25 && s.tourQueue.every(q=>q.venueCap>=1000);
  return [...deals,...extraDeals.filter(d=>d==="Support slot"||(d==="Festival"?festival:residency))];
}
export function quote(s:GameState,q:TourStop,from:string,micro=false,route?:Routing) {
  const t=q.venueTier, i=t-1, f=s.finance, label=s.currentLabel;
  const year=s.currentYear, index=prices(year);
  const discount=s.archetype==="honky_tonk" ? .8 : 1;
  const distance=miles(from,q.cityName);
  const days=1+Math.floor(distance/480);
  const nights=distance>100 ? days : 0;
  const vehicles=[1,1,1,1,2,4,8][i];
  const musicians=[0,1,3,4,5,6,8][i];
  const hands=[0,0,1,3,6,12,25][i];
  const drivers=t>=4 ? vehicles : 0;
  const people=1+musicians+hands+drivers;
  const requested=q.offer??q.dateDeal??f?.deal;
  const valid=requested && availableDeals(s).includes(requested);
  const deal:Deal=(valid?requested:null) ?? (t<=2?"Door split":t<5?"Guarantee vs split":"Guarantee + backend");
  const daily=(n:number)=>cents(n*index*discount*days);
  const payroll=f ? daily(musicians*250+hands*320+drivers*400) : cents(2*crewRates[i]);
  const travel=f ? cents((distance*vehicles*(gasoline(year)/[26,15,12,7,6,6,6][i]+.12*index)+12*index)*discount) : cents(q.travelCost);
  const venue=f ? cents(q.venueCost*index*discount*(f.business ? .9 : 1)) : cents(q.venueCost);
  const costs:Lines=f ? {
    ...(s.career?{"Equipment maintenance":daily(Math.min(350,s.totalShows*.3))}:{}),
    "Fuel, tolls & wear":travel, "Band, crew & drivers":payroll,
    "Fleet rental":daily([0,140,220,1400,2300,4600,9200][i]),
    "Hotel rooms":cents(nights*Math.ceil(people/2)*115*index*discount*(drivers ? .35 : 1)),
    "Meals":daily(people*45), "Equipment, rehearsal & insurance":daily([12,40,100,320,800,2800,7600][i]),
    "Support act":deal==="Self-promoted"?daily([0,60,180,400,700,2000,4000][i]):0
  } : {Travel:travel,Crew:payroll,Lodging:cents(3*(t<=2?55:t<=4?85:120)),Food:8400,Vehicle:2600};
  // Promoter pays local costs unless the act rents the room.
  const local:Lines=f ? {
    "Room hire":venue,"Local production":Math.round(venue*.32),
    "Security & staffing":Math.round(venue*.16),"Advertising":Math.round(venue*.12)
  } : {};
  const travelPaid=f ? travel : cents(Math.floor(q.travelCost*discount));
  const prepaid=f ? travelPaid+(micro?0:Math.round(payroll*.25))+(deal==="Self-promoted"?Math.round(venue*.3):0)
    : cents(Math.floor((q.travelCost+Math.floor(q.venueCost*.3)+(micro?0:Math.floor(crewRates[i]*.5)))*discount));
  const rate=s.currentManager?.showRevPct ?? (s.hasManager?.15:0);
  const guarantee=cents((1+(s.career?.momentum??0)*.001)*Math.min(q.venueCap*(2+Math.min(8,s.fame*.11)),80+s.fans*.8+s.rep*8)*index*(s.currentManager?1.12:1)*(f?.agent ? 1.15 : 1));
  const terms=f && s.career ? budget(s,q,distance,route) : undefined;
  const extras:Lines={};
  if(q.supportDuo)extras["Cedar Sisters"]=cents(280);
  if(q.capture)extras["Mobile recording"]=cents(2400);
  if(q.cityName==="London, UK"&&from!==q.cityName)extras["Flights, permits & freight"]=cents(12400);
  const advance=sum(extras);
  Object.assign(costs,extras);
  if(terms)Object.assign(terms.costs,extras);
  const base = {year,modern:!!f,deal,people,vehicle:vehicleNames[i],distance,days,guarantee,local,costs,prepaid:prepaid+advance,travelPaid,
    agent:f?.agent?.1:0, business:f?.business?.05:0, manager:rate,
    artistBonus:s.archetype==="chicago_blues" && q.region==="Midwest"?.2:0,
    basis:label?.terms?.basis ?? "profit" as Basis,
    labelRate:label?.tourGrossCut ?? (s.labelSigned?.1:0), merchRate:f ? label?.merchCut??0:0,
    hallRate:[0,0,.1,.15,.2,.25,.3][i], home:q.cityName===s.city, vinyl:s.catalog.length>0,
    cross:!!label?.crossCollateralization,labelId:label?.labelId,signed:label?.signedAtWeek,terms};
  if(!terms)return base;
  const travelDeposit=terms.costs.Fuel+terms.costs["Tolls, parking & wear"];
  const deposit=travelDeposit+terms.allocation+(micro?0:Math.round(terms.payroll*.25))+
    (deal==="Self-promoted"?Math.round(terms.local["Room hire"]*.3):0);
  const factor=q.extension?1.15:deal==="Support slot"?.25:deal==="Festival"?1.15:deal==="Residency"?.9:1;
  return {...base,people:terms.people,vehicle:terms.vehicle,days:terms.days,
    guarantee:Math.round(terms.guarantee*factor),local:terms.local,costs:terms.costs,
    prepaid:deposit+advance,travelPaid:travelDeposit};
}

export function routeBookings(s:GameState) {
  const micro=!!s.streetHustle?.microRouteReady && !s.streetHustle.microRouteUsed && s.tourQueue.length<=3;
  const plan=s.career && s.finance ? routing(s) : [];
  return s.tourQueue.map((q,i)=>quote(s,q,s.tourQueue[i-1]?.cityName??s.city,micro,plan[i]));
}
export function launchCost(s:GameState) {
  return dollars(routeBookings(s).reduce((a,b)=>a+b.prepaid,0)+stockOrder(s).cost);
}

const products:[string,number,number,number][]=[
  ["Shirt",40,10,39],["Hoodie",75,25,9],["Hat",35,12,12],["Poster",20,4,12],
  ["Signed photo",15,3,8],["Vinyl",35,14,9],["CD",15,4,14],["Cassette",12,4,10]
];
// Optional bulk purchases are assets until sold. Keep the cents left over
// from average-cost rounding in the balance of unsold stock.
export function stockOrder(s:GameState) {
  const qty=s.finance?.order??0;
  if(!s.career || qty===0)return {stock:undefined,cost:0};
  const stock:Stock=structuredClone(s.finance?.stock??{});
  let cost=0;
  const available=products.filter(([name])=>name==="Cassette"?s.currentYear<2005&&s.catalog.length:
    name==="Vinyl"||name==="CD"?s.catalog.length:true);
  const total=available.reduce((a,p)=>a+p[3],0);
  let remaining=Math.max(0,qty);
  available.forEach(([name,,price,weight],i)=>{
    const count=i===available.length-1?remaining:Math.min(remaining,Math.round(Math.max(0,qty)*weight/total));
    remaining-=count;
    const charge=count*cents(price*prices(s.currentYear)*(qty>=500?.8:.9));
    const item=stock[name]??={qty:0,cost:0};
    item.qty+=count;
    item.cost+=charge;
    cost+=charge;
  });
  return {stock,cost};
}
export function consumeStock(stock:Stock,receipt:Receipt) {
  for(const row of receipt.goods.rows) if(row.qty) {
    stock[row.name].qty-=row.qty;
    stock[row.name].cost-=row.production;
  }
}

// Ticket spend competes with merchandise for the same budget. Loyal
// collectors are less price-sensitive and prefer signed and physical goods.
export function productDemand(name:string, price:number, ticket:number, loyalty:number) {
  const collector = ["Signed photo","Vinyl","CD","Cassette"].includes(name);
  const budget = 45 + 40 * loyalty;
  const pressure = Math.min(4, Math.max(0, ticket - 25) / 110);
  return (collector ? .85 + loyalty : 1) *
    Math.exp((32 - price) / (2 * budget) - pressure * price / budget);
}

function merch(s:GameState,b:Booking,seats:number,genre:number,variance:number,ticket:number,stock?:Stock) {
  const loyal=Math.min(1,(s.superfans??0)/Math.max(1,s.fans));
  const buyers=seats*(.08+.27*loyal+.09*Math.min(1,(s.regularFans??0)/Math.max(1,s.fans)))*(s.career?1-s.selloutScore*.004:1)*(b.home?1.25:1)*(1+s.fame/250)*variance;
  const items=products.filter(([name])=>name==="Cassette"?b.year<2005&&b.vinyl:name==="Vinyl"||name==="CD"?b.vinyl:true);
  const modern = b.modern && s.regularFans !== undefined;
  const baseWeight = items.reduce((a,p)=>a+p[3],0);
  const loyalty = Math.min(1,loyal + .4*(s.regularFans??0)/Math.max(1,s.fans));
  const weights = items.map(([name,price,,w]) => modern
    ? w * productDemand(name,price,ticket/prices(b.year),loyalty) : w);
  let weight = weights.reduce((a,w)=>a+w,0);
  const units = Math.min(seats, Math.round(buyers * (weight / baseWeight)));
  let remaining = units;
  const rows=items.map(([name,price,cost],i)=>{
    const w = weights[i];
    const wanted=i===items.length-1 ? remaining : Math.round(remaining*w/weight);
    remaining-=wanted; weight-=w;
    const item=stock?.[name];
    const qty=stock?Math.min(wanted,item?.qty??0):wanted;
    if(item && item.qty) return {name,qty,sales:qty*cents(Math.round(price*prices(b.year))),production:Math.round(item.cost*qty/item.qty)};
    return {name,qty,sales:qty*cents(Math.round(price*prices(b.year))),production:qty*cents(cost*prices(b.year))};
  });
  const sales=b.modern?rows.reduce((a,r)=>a+r.sales,0):cents(seats*Math.floor((3.5+s.fame*.08)*(1+loyal*4)*(genre>1.2?1.15:1)));
  const expenses:Lines=b.modern?{
    Manufacturing:rows.reduce((a,r)=>a+r.production,0),
    Freight:Math.round(sales*.025), "Venue merchandise fee":b.terms ? Math.round(rows.reduce((n,r)=>n+r.sales*b.hallRate*(["Vinyl","CD","Cassette"].includes(r.name)?.5:1),0)) : Math.round(sales*b.hallRate),
    Processing:Math.round(sales*(b.year<2005?.005:.03)),Seller:seats>350?cents(200*prices(b.year)):0
  }:{};
  expenses["Label merchandise"]=Math.round(Math.max(0,sales-sum(expenses))*b.merchRate);
  return {rows:b.modern?rows:[],sales,expenses,net:sales-sum(expenses)};
}

export function splitRate(b:Booking) {
  if(b.deal==="Residency")return .75;
  if(b.deal==="Guarantee vs split")return b.terms?.share??.85;
  if(b.deal==="Door split" || b.deal==="Guarantee + backend")return b.terms?.share??.8;
  return 0;
}

export function performanceFee(deal:Deal, guarantee:number, share:number, box:number, local:number, allowance:number) {
  const pool=Math.max(0,box-local);
  switch(deal){
    case "Guarantee": case "Festival": case "Support slot": return guarantee;
    case "Residency": case "Guarantee vs split": return Math.max(guarantee,Math.round(pool*share));
    case "Door split": return Math.round(pool*share);
    case "Guarantee + backend": return guarantee+Math.round(Math.max(0,pool-guarantee-allowance)*share);
    case "Self-promoted": return box;
  }
}

// All amounts in a booking/receipt are integer cents. Cash includes the
// credit for money already paid, whereas profit includes the full cost.
export function settle(s:GameState,q:TourStop,b:Booking,seats:number,ticket:number,legacyFee=0,variance=1,stock?:Stock,capacity=q.venueCap) {
  const terms=b.terms;
  const tickets=terms?ticketMix(seats,ticket,audience(s).loyalty,terms.level):undefined;
  const gross=tickets?.gross??cents(ticket*seats);
  const tax=b.modern?Math.round(gross*(terms?.taxRate??.05)):0;
  const facility=Math.min(gross-tax,(terms?.facility??0)*(tickets?.paid??0));
  const local=terms?localCharges(terms,seats):b.local;
  const rate=splitRate(b);
  const promoterAllowance=terms && b.deal==="Guarantee + backend"?Math.round((sum(local)+b.guarantee)*.1):0;
  const fee=b.modern ? performanceFee(b.deal,b.guarantee,rate,gross-tax-facility,sum(local),promoterAllowance)
    : gross+cents(Math.max(0,legacyFee));
  const performance=fee+Math.round(fee*b.artistBonus);
  const goods=merch(s,b,seats,q.genreMod[s.genre]??1,variance,ticket,stock);
  const costs:Lines={...b.costs};
  if(terms?.operations && capacity>0 && seats>=capacity) {
    costs["Sellout bonus"]=Math.round(terms.operations.team.people.reduce((n,p)=>n+p.daily,0)*.05);
  }
  if (!b.modern) costs["Room charge"]=cents(Math.max(0,-legacyFee));
  if (b.modern && b.deal==="Self-promoted") Object.assign(costs,local);
  const bonus=b.modern?0:Math.round(Math.max(0,performance+goods.net-sum(costs))*b.manager);
  costs["Booking agent"]=Math.round(performance*b.agent);
  costs["Management"]=b.modern?Math.round(performance*b.manager):0;
  costs["Business management"]=Math.round(performance*b.business);
  const base=b.basis==="box office"?gross:b.basis==="artist fee"?performance:b.basis==="profit"?
    Math.max(0,performance+bonus-sum(costs)+(b.modern?0:goods.net)):0;
  const cut=Math.round(base*b.labelRate);
  costs["Label touring"]=cut;
  const revenue=performance+bonus+goods.sales;
  const net=revenue-sum(costs)-sum(goods.expenses);
  const prepaid=b.prepaid+(stock?goods.expenses.Manufacturing:0);
  const delay=terms && b.deal!=="Self-promoted" ? terms.delay : 0;
  const deferred=delay?Math.round(performance*.25):0;
  return {gross,tax,fee,performance,bonus,costs,goods,revenue,cut,net,prepaid,cash:net+prepaid-deferred,
    tickets,rate,facility,promoterAllowance,delay,deferred,homeMiles:terms?.homeMiles,level:terms?.level,guarantee:b.guarantee,
    contract:b.modern?b.deal:"Legacy",basis:b.basis,local,distance:b.distance,days:b.days,people:b.people,vehicle:b.vehicle};
}
