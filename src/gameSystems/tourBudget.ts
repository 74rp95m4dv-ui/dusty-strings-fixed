import type {GameState, TourStop} from "../gameLogic";
import {itinerary} from "../calendar";
import {cents, gasoline, miles, prices, ticketPrice} from "./prices";

export const productions = ["Automatic","Acoustic","Basic","Standard","Professional","Premium","Spectacle"] as const;
export type Production = typeof productions[number];
export type Routing = { days:number; homeMiles:number; idle:number; position:number; count:number; size:number };
export type Stock = Record<string,{qty:number; cost:number}>;
type Lines = Record<string,number>;
export const scale = (capacity:number) => [150,400,1000,3000,10000,25000].filter(n=>capacity>n).length;
const levels = [1,2,3,4,4,5,6];
const market = (city:string) => /Chicago|Austin|Nashville|New Orleans|Dallas|Houston/.test(city)
  ? 1.2 : /Clarksdale|Muscle Shoals|Tupelo|Helena/.test(city) ? .85 : 1;

export function routing(s:GameState): Routing[] {
  const stops=s.tourQueue;
  const dates=itinerary(s).flatMap(w=>w.dates.map(d=>(w.week-s.week-1)*7+d.day));
  const size=scale(Math.max(0,...stops.map(q=>q.venueCap)));
  return stops.map((q,i)=>{
    const homeMiles=i===stops.length-1 ? miles(q.cityName,s.city) : 0;
    const drive=miles(stops[i-1]?.cityName??s.city,q.cityName);
    const gap=Math.max(1,dates[i]-(dates[i-1]??0));
    const idle=Math.max(0,gap-1-Math.floor(drive/480));
    return {position:i,count:stops.length,size,homeMiles,idle,days:gap+Math.floor(homeMiles/480)+(homeMiles>100?1:0)};
  });
}

export function productionLevel(s:GameState,size:number) {
  const chosen=productions.indexOf(s.finance?.production??"Automatic");
  return chosen>0 ? chosen : levels[size];
}
export function productionDraw(level:number,capacity:number) {
  const gap=level-levels[scale(capacity)];
  return 1+Math.max(-.32,Math.min(.09,gap*(gap<0?.08:.03)));
}
export function sellable(cap:number,level:number) {
  return Math.max(1,cap-Math.floor(cap*[0,0,.005,.01,.02,.04,.07][level]));
}

// Bookings freeze day rates, production commitments, local concessions and terms.
// Dollar assumptions are gameplay estimates in 2025 purchasing power.
export function budget(s:GameState,q:TourStop,distance:number,route?:Routing) {
  const size=scale(q.venueCap), touring=route?.size??size;
  const level=productionLevel(s,touring);
  const index=prices(s.currentYear), city=market(q.cityName);
  const homeMiles=route?.homeMiles??miles(q.cityName,s.city);
  const milesDriven=distance+homeMiles;
  const days=route?.days??1+Math.floor(distance/480)+Math.floor(homeMiles/480)+(homeMiles>100?1:0);
  const idle=route?.idle??0;
  const discount=s.archetype==="honky_tonk"?.8:1;
  const labor=index**.91;
  const money=(n:number)=>cents(n*index*discount);
  const musicians=[0,0,1,3,4,6,8][level];
  const crew=[0,0,0,1,4,12,30][level];
  const buses=[0,0,0,0,1,2,4][level], trucks=[0,0,0,0,0,2,6][level];
  const drivers=buses+trucks;
  const people=1+musicians+crew+drivers;
  const vehicle=buses ? buses+" bus(es) + "+trucks+" truck(s)" : ["","Car","Van","Van + trailer"][level];
  const fuel=milesDriven*gasoline(s.currentYear)*(drivers?buses/7+trucks/6:1/[1,26,15,11][level]);
  const overnight=q.cityName===s.city ? Math.floor(distance/480) :
    Math.max(0,days-(homeMiles>0?1:0));
  const rooms=buses ? drivers+Math.ceil(Math.max(0,people-drivers-10*buses)/2) : Math.ceil(people/2);
  const payroll=cents((musicians*250+crew*320+drivers*400)*(days-.35*idle)*labor*discount);
  const prep=money([0,0,80,500,3500,18000,85000][level]);
  const count=route?.count??1;
  const allocation=Math.floor(prep/count)+((route?.position??0)<prep%count?1:0);
  const costs:Lines={
    "Fuel":cents(fuel*discount),
    "Tolls, parking & wear":money(milesDriven*.14*Math.max(1,drivers)+[6,15,25,55,140,350,750][size]),
    "Band, crew & drivers":payroll,
    "Vehicle hire":money(days*(buses*1450+trucks*950+[0,0,125,235,0,0,0][level])),
    "Hotel rooms":cents(overnight*rooms*115*city*index**1.1*discount),
    "Meals & per diems":money(days*people*(milesDriven||q.cityName!==s.city?48:18)),
    "Touring equipment":money(days*[0,4,20,100,550,2900,9500][level]),
    "Rehearsals & setup":allocation,
    "Tour insurance":money(days*[0,3,8,22,80,300,1100][level]),
  };
  const local:Lines={
    "Room hire":cents(q.venueCost*index*(s.finance?.business?.9:1)),
    "House sound & lights":cents([0,60,280,850,3200,11000,30000][size]*index*city),
    "Stagehands":cents([0,0,1,3,10,35,100][size]*8*36*city*labor),
    "Advertising":cents([8,35,150,500,2200,8500,28000][size]*index),
    "Support act":cents([0,0,75,350,1500,5000,15000][size]*index),
    "Cleaning & utilities":cents(q.venueCap*.22*index*city),
    "Event insurance":cents([0,10,35,120,440,1600,4200][size]*index),
  };
  const past=s.tourHistory.filter(h=>h.cityName===q.cityName).slice(0,4);
  const history=past.reduce((a,h)=>a+h.seats,0)/Math.max(1,past.length);
  const following=1+Math.min(.3,(s.regional[q.region]??0)*.025);
  const base=(15+s.fans*.04+s.fame*12+s.rep*6)*following*(q.genreMod[s.genre]??1);
  const draw=Math.min(sellable(q.venueCap,level),past.length ? .55*history+.45*base : base);
  const face=ticketPrice([8,12,18,25,35,55,85][q.venueTier-1],q.venueTier,s.currentYear);
  // Keep offers independent of the ticket slider. Recent local fills and
  // cancellations influence promoter risk even when global reach stays high.
  const sellouts=past.filter(h=>h.attendancePct>=95).length;
  const cancellations=s.finance?.cancellations?.filter(week=>s.week-week<26).length??0;
  const leverage=.42+(s.finance?.agent ? .04 : 0)+(s.currentManager ? .025 : 0)
    +(s.career?.momentum??0)*.0006+sellouts*.015-Math.min(.12,cancellations*.03);
  const share=Math.min(.9,Math.max(.7,.8+(s.finance?.agent ? .025 : 0)+.01*sellouts
    +Math.floor(s.rep/25)*.01-Math.min(.08,cancellations*.02)));
  const guarantee=Math.round(Math.max(0,cents(draw*face*.92)-Object.values(local).reduce((a,b)=>a+b,0))*leverage);
  return {level,people,vehicle,days,homeMiles,costs,local,guarantee,payroll,allocation,share,musicians,crew,drivers,rooms,overnight,
    taxRate:[.055,.06,.065][Math.min(2,Math.floor(size/2))],
    facility:cents([0,.5,1,2,3,4,5][size]*index),
    security:cents(4*53*city*labor),staff:cents(4*24*city*labor),size,
    delay:size>=4?2:size>=2?1:0};
}
export type Terms=ReturnType<typeof budget>;

export function localCharges(terms:Terms,seats:number):Lines {
  const guards=terms.size===0?0:Math.ceil(seats/250);
  return {
    ...terms.local,
    Security:guards*terms.security,
    "Ushers & box office":terms.size===0?0:Math.ceil(seats/350)*terms.staff,
    "Medical coverage":seats>=1500?Math.ceil(seats/5000)*terms.security*2:0,
  };
}

export function ticketMix(seats:number,ticket:number,loyalty:number,level:number) {
  const comps=Math.floor(seats*.02);
  const paid=seats-comps;
  const early=Math.floor(paid*.12);
  const premium=Math.floor(paid*Math.min(.18,.025*level+.08*loyalty));
  const vip=Math.floor(paid*Math.min(.06,.003*level+.05*loyalty));
  const rows=[
    {name:"Early bird",qty:early,price:cents(ticket*.8)},
    {name:"General",qty:paid-early-premium-vip,price:cents(ticket)},
    {name:"Reserved",qty:premium,price:cents(ticket*1.25)},
    {name:"VIP",qty:vip,price:cents(ticket*2.5)},
  ];
  return {paid,comps,rows,gross:rows.reduce((a,row)=>a+row.qty*row.price,0)};
}
