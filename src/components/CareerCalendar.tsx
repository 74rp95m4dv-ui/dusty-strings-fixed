import { itinerary, type RouteEdit } from "../calendar";
import { fmtMoney, type GameState } from "../gameLogic";
import {promotionMoveTitle} from "../gameSystems/promotion";
import "./calendar.css";

type Edit=(index:number,action:RouteEdit)=>void;
const days=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

export function RouteCalendar({s,edit}:{s:GameState;edit:Edit}){
  const weeks=itinerary(s);
  const active=s.tourActive;
  if(!weeks.length)return null;
  const stops=active?.shows??s.tourQueue;
  return <section className="booking-sheet" aria-label="Tour itinerary">
    <header><strong>{weeks.length} {weeks.length===1?"week":"weeks"} on the road</strong>
      {!active && <button onClick={()=>edit(0,"optimize")}>Optimize route</button>}</header>
    <p>Up to {active?.showsPerWeek??s.tourPace} nights a week. Travel and rest can move dates.</p>
    {weeks.map((w,i)=><details key={w.week} open={i===0}>
      <summary>Week {w.week} · {w.rest?"Recovery":!w.dates.length?"Other bookings":w.dates.map(n=>n.city.split(",")[0]).join(" › ")}
        <small>{w.rest?"No shows or sessions · up to +30 energy":w.energy+" energy · "+w.free+" free days"}</small>
      </summary>
      {!!w.commitments&&<small>{w.commitments} days reserved for other commitments</small>}
      {w.rest?<button onClick={()=>edit(w.index,"rest")}>Remove break</button>:w.dates.map(n=>{
        const stop=stops[n.index];
        return <div className="night-row" key={n.index}>
          {n.travel>0&&<small>{days[n.day-n.travel-1]} · Travel · {n.travel} {n.travel===1?"day":"days"}</small>}
          <b>{days[n.day-1]}　{n.city}</b>
          <small>{stop.venueName} · {n.distance} mi · −{n.energy} energy</small>
          {n.run>=3&&<small className="text-rust">{n.run>=4?"Vocal strain risk":"Consecutive nights increase burnout"}</small>}
          <div>{!active&&<>
            <button aria-label={"Move "+n.city+" earlier"} disabled={!n.index} onClick={()=>edit(n.index,"up")}>↑</button>
            <button aria-label={"Move "+n.city+" later"} disabled={n.index===stops.length-1} onClick={()=>edit(n.index,"down")}>↓</button>
            <button onClick={()=>edit(n.index,"repeat")}>+ Night</button>
            <button onClick={()=>edit(n.index,"remove")}>Remove</button>
          </>}
          {n.index>(active?.progress??0)&&<button onClick={()=>edit(n.index,"split")}>{stop.newWeek?"Auto-group":"Start new week"}</button>}
          <button onClick={()=>edit(n.index,"rest")}>{stop.restBefore?"Undo break":"Rest week before"}</button></div>
        </div>;
      })}
    </details>)}
  </section>;
}

export function WeekReport({s}:{s:GameState}){
  const r=s.calendar?.report;
  if(!r||r.week!==s.week)return null;
  const shows=s.tourHistory.filter(h=>h.week===r.week).reverse();
  return <details className="booking-sheet">
    <summary>Week {r.week} · {shows.length} shows · {fmtMoney(r.net)} net
      <small>+{r.fans} fans · +{r.recovery} energy recovered · {s.energy} left</small>
    </summary>
    {shows.map((h,i)=><div className="night-row" key={i}>
      <b>{h.cityName} · {fmtMoney(h.net)}</b>
      <small>{h.seats}/{h.venueCap} seats · {fmtMoney(h.travelCost)} travel · {fmtMoney((h.receipt?.goods.sales??0)/100)} merch</small>
    </div>)}
    {r.missed.map((city,i)=><small key={i}>{city} · Cancelled</small>)}
    {!!s.calendar?.strain&&<p className="text-rust">Vocal strain · schedule a lighter week.</p>}
  </details>;
}

export function CalendarSummary({s}:{s:GameState}){
  const road=s.tourActive?itinerary(s)[0]:undefined;
  const launches=s.calendar?.launches??[];
  const festivals=s.festivalBookings.filter(f=>!f.completed);
  if(!road&&!launches.length&&!festivals.length&&s.calendar?.report?.week!==s.week&&!s.currentLabel&&!s.project&&!s.activeOpeningAct&&!s.activePromotion?.pendingAction)return null;
  return <section className="booking-sheet">
    <header><strong>Career calendar</strong><small>Week {s.week}</small></header>
    {s.project&&<p>Recording · {s.project.title} · {s.project.weeksLeft} weeks estimated</p>}
    {road&&<p>Week {road.week} · {road.rest?"Recovery":!road.dates.length?"Other bookings":road.dates.map(d=>d.city.split(",")[0]).join(" → ")}</p>}
    {s.activeOpeningAct&&<p>Opening for {s.activeOpeningAct.headlinerName} · {s.activeOpeningAct.showsCount-s.openingActProgress} shows left</p>}
    {s.activePromotion?.pendingAction&&<p>Week {s.week+1} · {promotionMoveTitle(s.activePromotion.pendingAction,s.currentYear)} · {s.activePromotion.releaseTitle}</p>}
    {launches.map(l=><p key={l.id}>Week {l.week} · Release · {s.unreleased.find(p=>p.id===l.id)?.title}</p>)}
    {festivals.map(f=><p key={f.festivalId}>Week {f.performanceWeek} · {f.festivalName}</p>)}
    {s.currentLabel?.deliveryDeadlineWeek && s.currentLabel.albumsDelivered<s.currentLabel.albumsCommitted&&<p>Week {s.currentLabel.deliveryDeadlineWeek} · Album due</p>}
    <WeekReport s={s}/>
  </section>;
}
