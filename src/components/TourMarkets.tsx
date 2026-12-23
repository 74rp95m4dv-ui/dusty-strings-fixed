import {art} from "../art";
import {useState} from "react";
import {type GameState,fmtMoney as money} from "../gameLogic";
import {getRegionalDemand} from "../gameSystems/careerDepth";
import {canRecord,eligible,factors,markets,offerStop,type MarketAction} from "../gameSystems/markets";
import {forecastRoute} from "../gameSystems/venueForecast";
import {routeBookings,settle,splitRate} from "../gameSystems/road";
import {routeStatement} from "../gameSystems/routeStatement";
import {dollars} from "../gameSystems/prices";
import {Gallery,type Card} from "./Ridgeline";

const amount=(n:number)=>money(dollars(n));
type Terms={price:number;deal:"Guarantee"|"Door split"};
export function TourMarkets({s,act,remove,review}:{s:GameState;act:(a:MarketAction)=>void;remove:(i:number)=>void;review:()=>void}){
  const [tab,choose]=useState(0);
  const [choices,set]=useState<Record<string,Terms>>({});
  const active=s.tourActive;
  const queue=active?.shows??s.tourQueue;
  const route=active?null:routeStatement(s);
  const outlook=forecastRoute(s);
  const extension=tab===1;
  const rows:Card[]=[];
  const available=s.encoreOffer&&s.week<=s.encoreOffer.expires;
  if(tab!==2&&!active){
    for(const [city,image] of markets){
      const index=queue.findIndex(q=>q.cityName===city);
      const old=queue[index];
      const terms=choices[city]??{price:old?.offer?old.priceFactor??1:1,deal:old?.offer??"Guarantee"};
      const {price,deal}=terms;
      const update=(patch:Partial<Terms>)=>set({...choices,[city]:{...terms,...patch}});
      const ok=eligible(s,city);
      const q=offerStop(s,city,price,deal,extension&&ok);
      if(!q)continue;
      const draft={...s,tourQueue:[...queue]};
      const pos=old?index:queue.length;
      draft.tourQueue[pos]={...old,...q};
      const forecast=forecastRoute(draft).stops[pos];
      if(!forecast)continue;
      const quote=routeBookings(draft)[pos];
      const receipt=settle(draft,q,quote,forecast.seats,forecast.ticket,0,1,undefined,forecast.capacity);
      const region=getRegionalDemand(s,city,forecast.showWeek);
      const last=s.cityLastPlayed?.[city];
      const abroad=city==="London, UK";
      const blocked=extension&&!ok;
      const status=blocked?"Locked":old?"Queued":abroad?"Overseas":region.returnPenalty?"Cooling off":region.requests?"Return requests":"Open";
      const same=old?.offer===deal&&old.priceFactor===price&&!!old.extension===extension;
      const share=Math.round(splitRate({...quote,deal:"Door split"})*100);
      rows.push({key:tab+city,title:city,image,desc:q.venueName+" · "+forecast.capacity.toLocaleString()+" seats",
        tag:"Week "+forecast.showWeek+" / "+q.venueName,status,value:amount(quote.guarantee),
        copy:(last?"Last played "+(s.week-last)+" weeks ago. ":"First visit. ")+(region.returnPenalty?"Recent shows reduce demand by "+Math.round(region.returnPenalty*100)+"%. ":"")+
          (abroad?"Includes $12,400 for flights, permits and freight. ":"")+(region.requests?region.requests.toLocaleString()+" fan requests.":forecast.rating+" · "+forecast.capacity.toLocaleString()+" capacity."),
        stats:[["Seats",forecast.seats],["Fill",forecast.fillPct+"%"],["Show fee",amount(receipt.fee)],["Est. net",amount(receipt.net)]],
        body:<>
          <div className="pair"><small>Ticket price · {money(forecast.ticket)}</small><small>{forecast.lowPct}–{forecast.highPct}% fill</small></div>
          <div className="filters">{factors.map(f=><button key={f} aria-pressed={price===f} onClick={()=>update({price:f})}>{Math.round(f*100)}%</button>)}</div>
          <div className="filters">{(["Guarantee","Door split"] as const).map(d=><button key={d} aria-pressed={d===deal} onClick={()=>update({deal:d})}>{d}</button>)}</div>
          <p>{deal==="Guarantee"?"Fixed fee of "+amount(quote.guarantee)+" regardless of turnout.":share+"% after taxes, facility fees and local costs."} Deposit {amount(quote.prepaid)}. Net includes estimated merchandise.</p>
          {old&&<p>Queued · {old.offer??old.dateDeal??"Tour terms"} · {Math.round((old.priceFactor??s.tourTicketMult)*100)}% price{old.capture?" · Recording":""}</p>}
          <button className="commit" disabled={blocked||same} onClick={()=>act({kind:"offer",city,price,deal,extension})}>
            {blocked?"Second leg unavailable":same?"Added to route":old?"Update offer":"Add to route · "+amount(receipt.net)+" net"}</button>
          {old&&<button className="under" onClick={()=>remove(index)}>Remove this stop</button>}
        </>});
    }
  }else{
    if(tab===2)for(const m of s.concertMasters??[]){
      rows.push({key:m.id,title:"Live at "+m.venue,image:"Master",tag:"Recorded · Week "+m.week,status:"Master",
        desc:m.city,value:m.quality+"/100",copy:m.titles.join(" · "),
        stats:[["Songs",m.titles.length],["Quality",m.quality],["Fill",m.fill+"%"],["Week",m.week]],
        body:<><p>Use this tape once to prepare a live album. Choose release terms in Studio.</p>
          <button className="commit" onClick={()=>act({kind:"album",id:m.id})}>Send album to Studio</button></>});
    }
    queue.forEach((q,index)=>{
      if(index<(active?.progress??0))return;
      const f=outlook.stops[index-(active?.progress??0)];
      if(!f)return;
      const bill=route?.stops[index]?.expected;
      const image=markets.find(([c])=>c===q.cityName)?.[1]??"Truck";
      rows.push({key:"date"+index,title:q.cityName,image:tab===2?"Truck":image,tag:"Week "+f.showWeek,
        status:q.capture?"Recording":active?"On tour":"Queued",value:money(f.ticket),desc:q.venueName,copy:tab===2?
          "Record the performance with a mobile rig. Performance quality and crowd turnout shape the master. Cancelled or empty shows produce no tape.":
          "The route is locked until the tour ends. "+(q.offer??q.booking?.deal??"")+" · "+q.venueName,
        stats:[["Seats",f.seats],["Fill",f.fillPct+"%"],["Ticket",money(f.ticket)],bill?["Net",amount(bill.net)]:["Week",f.showWeek]],
        body:tab===2&&!active?<><p>The $2,400 recording fee is paid at launch and included in the route budget.</p>
          <button className="commit" disabled={!q.capture&&!canRecord(s)} onClick={()=>act({kind:"capture",index})}>
          {q.capture?"Remove recording":canRecord(s)?"Record this night · $2,400":"Release three different songs first"}</button></>:
          <button className="commit" onClick={review}>View tour</button>});
    });
  }
  return <Gallery name="Tour markets" place={s.artistName+" / Live"} total={route?["Tour forecast",amount(route.net)]:["Cash",money(s.money)]}
    labels={["Cities","Second leg","Live album"]} tab={tab} onTab={choose} rows={rows}
    stats={[["Shows",queue.length-(active?.progress??0)],["Tickets",outlook.seats.toLocaleString()],["Recording",queue.slice(active?.progress??0).filter(q=>q.capture).length],["Upfront",route?amount(route.upfront):"Paid"]]}
    list={tab===2?"Recordings & dates":active?"Remaining dates":"Promoter offers · Guaranteed fees"}
    controls={<>{extension&&<p>{available?"Through week "+s.encoreOffer!.expires+" · 15% higher guarantees in new cities.":"Finish at least two shows with 70% average attendance to unlock an eight-week extension offer in new markets."}</p>}
      <button className="under" onClick={review}>{active?"View active tour →":"Review route, venue tier & launch →"}</button></>}
    empty={<><div className="stage"><img src={art("/ridgeline/Master.png")} alt="Live master tape"/></div><p>Add a show to your route first, then choose a night to record before launch.</p><button className="commit" onClick={()=>choose(0)}>Browse markets</button></>}/>;
}
