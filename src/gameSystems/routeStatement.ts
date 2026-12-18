import type {GameState} from "../gameLogic";
import {consumeStock,routeBookings,settle,stockOrder,type Receipt} from "./road";
import {forecastRoute} from "./venueForecast";

// Labor and seller fees jump at attendance thresholds. Search each interval
// separately so a staffing step doesn't hide an earlier profitable turnout.
export function breakEven(cap:number,profit:(seats:number)=>number) {
  const edges=new Set([0,1,351,1500,cap,cap+1]);
  for(const step of [250,350,5000]) for(let n=step+1;n<=cap;n+=step)edges.add(n);
  const sorted=[...edges].filter(n=>n<=cap+1).sort((a,b)=>a-b);
  for(let i=1;i<sorted.length;i++){
    let lo=sorted[i-1],hi=sorted[i]-1;
    if(profit(lo)>=0)return lo;
    if(profit(hi)<0)continue;
    while(lo<hi){
      const mid=Math.floor((lo+hi)/2);
      if(profit(mid)>=0)hi=mid;else lo=mid+1;
    }
    return lo;
  }
  return null;
}

export function routeStatement(s:GameState) {
  const quotes=routeBookings(s);
  const projections=forecastRoute(s).stops;
  const order=stockOrder(s);
  const upfront=quotes.reduce((a,b)=>a+b.prepaid,order.cost);
  const stock=order.stock,light=structuredClone(stock),full=structuredClone(stock);
  let cash=-upfront,required=upfront,net=0,revenue=0,goods=0,days=0,miles=0,guaranteed=0;
  const due=new Map<number,number>();
  const stops=quotes.map((b,i)=>{
    const q=s.tourQueue[i], forecast=projections[i];
    if(!forecast || forecast.cityName!==q.cityName)return null;
    const legacy=q.venueTier<3?235:q.venueTier===3?400:-180*q.venueTier;
    const calc=(n:number)=>settle(s,q,b,n,forecast.ticket,legacy,1,stock,forecast.capacity);
    const expected=calc(forecast.seats);
    const low=settle(s,q,b,forecast.lowSeats,forecast.ticket,legacy,b.terms ? .85 : 1,light,forecast.capacity);
    const high=settle(s,q,b,forecast.highSeats,forecast.ticket,legacy,b.terms?1.15:1,full,forecast.capacity);
    const threshold=breakEven(forecast.capacity,n=>calc(n).net);
    if(stock)consumeStock(stock,expected);
    if(light)consumeStock(light,low);
    if(full)consumeStock(full,high);
    for(const [week,value] of due) if(week<=forecast.showWeek){cash+=value;due.delete(week)}
    cash+=expected.cash;
    required=Math.max(required,-cash);
    const week=forecast.showWeek+expected.delay;
    if(expected.deferred)due.set(week,(due.get(week)??0)+expected.deferred);
    net+=expected.net;
    revenue+=expected.revenue;
    goods+=expected.goods.net;
    days+=b.days;
    miles+=b.distance+(b.terms?.homeMiles??0);
    if(b.modern && b.deal!=="Self-promoted" && b.deal!=="Door split")guaranteed+=b.guarantee;
    return {expected,low:low.net,high:high.net,threshold};
  });
  const total=(select:(p:{expected:Receipt;low:number;high:number})=>number)=>
    stops.reduce((n,p)=>n+(p?select(p):0),0);
  return {quotes,stops,upfront,net,revenue,goods,days,miles,required,cash,guaranteed,
    pending:[...due.values()].reduce((a,b)=>a+b,0),purchase:order.cost,
    min:Math.min(net,total(p=>p.low),total(p=>p.high)),max:Math.max(net,total(p=>p.low),total(p=>p.high))};
}
