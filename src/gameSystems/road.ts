import type { GameState, TourStop } from "../gameLogic";
import { cents, dollars, miles, gasoline, prices } from "./prices";

export type Basis = "none"|"profit"|"artist fee"|"box office";
export type Deal = "Guarantee"|"Door split"|"Guarantee vs split"|"Guarantee + backend"|"Self-promoted";
export const deals:Deal[]=["Guarantee","Door split","Guarantee vs split","Guarantee + backend","Self-promoted"];
export type Booking = ReturnType<typeof quote>;
export type Receipt = ReturnType<typeof settle>;
type Lines = Record<string,number>;
export const sum = (lines:Lines) => Object.values(lines).reduce((a,b)=>a+b,0);
const crewRates=[120,180,280,450,750,1500,3500];
const vehicleNames=["Car","Van","Van + trailer","Sleeper bus","Bus + truck","Two buses + two trucks","Four buses + four trucks"];
export function quote(s:GameState,q:TourStop,from:string,micro=false) {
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
  const deal:Deal=f?.deal ?? (t<=2?"Door split":t<5?"Guarantee vs split":"Guarantee + backend");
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
  return {year,modern:!!f,deal,people,vehicle:vehicleNames[i],distance,days,guarantee,local,costs,prepaid,travelPaid,
    agent:f?.agent?.1:0, business:f?.business?.05:0, manager:rate,
    artistBonus:s.archetype==="chicago_blues" && q.region==="Midwest"?.2:0,
    basis:label?.terms?.basis ?? "profit" as Basis,
    labelRate:label?.tourGrossCut ?? (s.labelSigned?.1:0), merchRate:f ? label?.merchCut??0:0,
    hallRate:[0,0,.1,.15,.2,.25,.3][i], home:q.cityName===s.city, vinyl:s.catalog.length>0,
    cross:!!label?.crossCollateralization,labelId:label?.labelId,signed:label?.signedAtWeek};
}

export function routeBookings(s:GameState) {
  const micro=!!s.streetHustle?.microRouteReady && !s.streetHustle.microRouteUsed && s.tourQueue.length<=3;
  return s.tourQueue.map((q,i)=>quote(s,q,s.tourQueue[i-1]?.cityName??s.city,micro));
}
export function launchCost(s:GameState) {
  return dollars(routeBookings(s).reduce((a,b)=>a+b.prepaid,0));
}

const products:[string,number,number,number][]=[
  ["Shirt",40,10,39],["Hoodie",75,25,9],["Hat",35,12,12],["Poster",20,4,12],
  ["Signed photo",15,3,8],["Vinyl",35,14,9],["CD",15,4,14],["Cassette",12,4,10]
];
// Ticket spend competes with merchandise for the same budget. Loyal
// collectors are less price-sensitive and prefer signed and physical goods.
export function productDemand(name:string, price:number, ticket:number, loyalty:number) {
  const collector = ["Signed photo","Vinyl","CD","Cassette"].includes(name);
  const budget = 45 + 40 * loyalty;
  const pressure = Math.min(4, Math.max(0, ticket - 25) / 110);
  return (collector ? .85 + loyalty : 1) *
    Math.exp((32 - price) / (2 * budget) - pressure * price / budget);
}

function merch(s:GameState,b:Booking,seats:number,genre:number,variance:number,ticket:number) {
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
    const qty=i===items.length-1 ? remaining : Math.round(remaining*w/weight);
    remaining-=qty; weight-=w;
    return {name,qty,sales:qty*cents(Math.round(price*prices(b.year))),production:qty*cents(cost*prices(b.year))};
  });
  const sales=b.modern?rows.reduce((a,r)=>a+r.sales,0):cents(seats*Math.floor((3.5+s.fame*.08)*(1+loyal*4)*(genre>1.2?1.15:1)));
  const expenses:Lines=b.modern?{
    Manufacturing:rows.reduce((a,r)=>a+r.production,0),
    Freight:Math.round(sales*.025), "Venue merchandise fee":Math.round(sales*b.hallRate),
    Processing:Math.round(sales*(b.year<2005?.005:.03)),Seller:seats>350?cents(200*prices(b.year)):0
  }:{};
  expenses["Label merchandise"]=Math.round(Math.max(0,sales-sum(expenses))*b.merchRate);
  return {rows:b.modern?rows:[],sales,expenses,net:sales-sum(expenses)};
}

// All amounts in a booking/receipt are integer cents. Cash includes the
// credit for money already paid, whereas profit includes the full cost.
export function settle(s:GameState,q:TourStop,b:Booking,seats:number,ticket:number,legacyFee=0,variance=1) {
  const gross=cents(ticket*seats), tax=b.modern?Math.round(gross*.05):0;
  const pool=Math.max(0,gross-tax-sum(b.local));
  const share=Math.round(pool*.85);
  const fee=!b.modern ? gross+cents(Math.max(0,legacyFee)) :
    b.deal==="Guarantee"?b.guarantee:
    b.deal==="Door split"?Math.round(pool*.8):
    b.deal==="Guarantee vs split"?Math.max(b.guarantee,share):
    b.deal==="Guarantee + backend"?b.guarantee+Math.round(Math.max(0,pool-b.guarantee)*.8):gross-tax;
  const performance=fee+Math.round(fee*b.artistBonus);
  const goods=merch(s,b,seats,q.genreMod[s.genre]??1,variance,ticket);
  const costs:Lines={...b.costs};
  if (!b.modern) costs["Room charge"]=cents(Math.max(0,-legacyFee));
  if (b.modern && b.deal==="Self-promoted") Object.assign(costs,b.local);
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
  return {gross,tax,fee,performance,bonus,costs,goods,revenue,cut,net,prepaid:b.prepaid,cash:net+b.prepaid,
    contract:b.modern?b.deal:"Legacy",basis:b.basis,local:b.local,distance:b.distance,days:b.days,people:b.people,vehicle:b.vehicle};
}
