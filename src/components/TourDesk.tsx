import {transportArt} from "./TourOperations";
import type {routeStatement} from "../gameSystems/routeStatement";
import {cashText,dollars,cities,miles as distance} from "../gameSystems/prices";
import {useState} from "react";
import {art} from "../art";
import {itinerary} from "../calendar";
import {CITIES,fmt,fmtMoney} from "../gameLogic";
import {canRecord} from "../gameSystems/markets";
import type {forecastRoute} from "../gameSystems/venueForecast";
import type {LiveTabProps} from "./LiveTab";
import {venuePhoto} from "./Records";
import {RiverMap} from "./RiverMap";

type Props={game:LiveTabProps;markets:()=>void};
type Sheet=Record<string,[number,number]>;
const plates:Record<string,Sheet>={
  "River Road":{Nashville:[418,83],Memphis:[215,139],Tupelo:[315,218],Jackson:[233,310],"New Orleans":[302,397],Birmingham:[467,238],Atlanta:[625,208],Knoxville:[611,80],"Little Rock":[76,174]},
  "Gulf Coast":{Memphis:[270,51],Helena:[91,110],Clarksdale:[216,165],"Muscle Shoals":[481,127],Jackson:[305,252],Shreveport:[91,264],Lafayette:[161,388],"Baton Rouge":[300,345],"New Orleans":[450,391],Birmingham:[601,210]},
  "Plains":{Lubbock:[96,186],"Oklahoma City":[351,121],Tulsa:[493,59],Dallas:[444,207],"Fort Worth":[289,233],Houston:[520,360],"San Antonio":[231,390],Austin:[324,311],Shreveport:[635,262]},
  "Atlantic":{Knoxville:[108,92],Asheville:[302,107],Charlotte:[472,140],Raleigh:[606,72],Greenville:[339,183],Atlanta:[112,193],Athens:[217,214],Macon:[164,276],Savannah:[426,278],Jacksonville:[358,345],Tampa:[251,402]},
  "North":{Chicago:[387,51],"Kansas City":[97,161],"St. Louis":[263,205],Louisville:[467,255],Lexington:[580,208],Bristol:[641,333],Nashville:[377,354],Memphis:[174,394],"London":[626,83]}
};
const short=(name:string)=>name.split(",")[0];
const names=new Map(CITIES.map(c=>[short(c.name),c.name]));
const jump=(id:string)=>document.getElementById(id)?.scrollIntoView({block:"start"});
function overview(route:string[]){
  const points:Sheet={};
  for(const city of route){
    if(points[city])continue;
    const coords=cities[city];
    const x=coords?62+(coords[1]+102)*23:667;
    const y=coords?44+(42-coords[0])*23:50;
    // Separate nearby markets on the overview without changing route mileage.
    const labels=new Set(route).size<8;
    for(let i=0;i<400;i++){
      const u=x+12*Math.sqrt(i)*Math.cos(2.4*i),v=y+12*Math.sqrt(i)*Math.sin(2.4*i);
      if(u<60||v<26||u>700||v>402)continue;
      if(Object.values(points).every(([a,b])=>Math.abs(a-u)>(labels?142:44)||Math.abs(b-v)>(labels?70:44))){
        points[city]=[u,v];
        break;
      }
    }
    points[city]??=[x,y];
  }
  return points;
}
export function TourDesk({game,markets,statement}:Props&{statement?:ReturnType<typeof routeStatement>}){
  const {state:s,doEditRoute:edit}=game;
  const active=s.tourActive;
  const stops=active?.shows??s.tourQueue;
  const route=stops.map(q=>short(q.cityName));
  const [region,setRegion]=useState(active&&route.some(city=>!plates["River Road"][city])?"Full route":"River Road");
  const sheet=plates[region]??overview(route);
  const weeks=itinerary(s);
  const dates=weeks.flatMap(w=>w.dates.map(d=>({...d,week:w.week})));
  const miles=dates.reduce((n,d)=>n+d.distance,0);
  const pins=Object.entries(sheet);
  const quote=statement?.quotes[0];
  const cost=(n:number)=>fmtMoney(dollars(n));
  const fuel=statement?.quotes.reduce((sum,b)=>sum+(b.costs["Fuel"]??0),0)??0;
  const title=route.length>1?(route.every(city=>plates["River Road"][city])?"River Road Tour":route[0]+" → "+route[route.length-1]):"Build your route";
  const offMap=route.filter(city=>!sheet[city]).length;
  return <section className="road-desk">
    <header><div><div className="road-kicker">{active?"On the road":"Tour planner"} · {s.city}</div>
      <h2>{active?stops[active.progress]?.venueName??"Tour complete":title}</h2></div>
      {statement&&statement.stops.every(Boolean)&&<div className="road-profit"><span className="road-kicker">Projected net</span><strong style={{color:statement.net<0?"var(--rust)":"var(--sage)"}}>{cost(statement.net)}</strong></div>}
      <nav aria-label="Tour sections">
        {!active&&<><button onClick={()=>jump("road-cities")}>All cities</button>
        <button disabled={!stops.length} onClick={()=>jump("road-budget")}>Road budget</button>
        <button disabled={!stops.length} onClick={()=>jump("box-office")}>Box office</button></>}
        <button onClick={()=>jump("show-night")}>Show night</button>
        <button onClick={()=>jump("road-history")}>Settlement</button>
      </nav>
    </header>
    <div className="road-grid">
      <div className="road-map">
        <div className="road-bar"><select aria-label="Map region" value={region} onChange={e=>setRegion(e.target.value)}>
          {[...Object.keys(plates),"Full route"].map(key=><option key={key}>{key}</option>)}
        </select><span>{offMap?<button onClick={()=>setRegion("Full route")}>{offMap} off map ↗</button>:active?"Booked dates":region==="Full route"?"Route overview":"Select a city"}</span></div>
        <svg viewBox="0 0 760 452" role="group" aria-label="Schematic tour map">
          {region==="River Road"?<RiverMap/>:<><pattern id="atlas" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" stroke="#eeddb11a" fill="none"/></pattern><rect width="760" height="452" fill="url(#atlas)"/></>}
          {pins.map(([name,[x,y]])=>pins.filter(([b])=>b>name&&name!=="London"&&b!=="London").map(([b,[u,v]])=>Math.hypot(x-u,y-v)<253&&<path key={name+b} d={`M${x} ${y} Q${(x+u)/2+18} ${(y+v)/2+13} ${u} ${v}`} fill="none" stroke="#ae956159" strokeWidth="2"/>))}
          {route.slice(1).map((name,i)=>sheet[name]&&sheet[route[i]]&&<line key={i} x1={sheet[route[i]][0]} y1={sheet[route[i]][1]} x2={sheet[name][0]} y2={sheet[name][1]} stroke="#ffcb75" strokeWidth="5" strokeDasharray="10 5"/>)}
          {pins.map(([name,[x,y]])=>{
            const number=route.indexOf(name)+1;
            const toggle=()=>!active&&game.doToggleTourCity(names.get(name)!);
            return <g key={name} transform={`translate(${x} ${y})`} role={active?"img":"button"} tabIndex={active?undefined:0} aria-label={name} aria-pressed={active?undefined:!!number}
              onClick={toggle} onKeyDown={e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();toggle()}}}>
              <title>{names.get(name)}{number?" · Stop "+number:""}</title>
              <circle r="26" fill="transparent"/><circle r={number?19:10} fill={number?"#ffcb75":"#ece0bd"} stroke="#11211e" strokeWidth="4"/>
              {!number&&<text textAnchor="middle" y="6" fontSize="17" fontWeight="bold">+</text>}
              {number>0&&<text textAnchor="middle" y="7" fontSize="20" fontWeight="bold">{number}</text>}
              {(region!=="Full route"||pins.length<8)&&<text className="road-label" textAnchor="middle" y="41">{name}</text>}
            </g>
          })}
        </svg>
        <footer className="road-metrics">
          <span>{active?"Ahead":"Shows"}<b>{dates.length}</b></span>
          <span>{statement?"Round trip":"To shows"}<b>{fmt(statement?.miles??miles)} mi</b></span>
          <span>Weeks<b>{weeks.length}</b></span>
          <span>{statement?"Upfront":"Energy"}<b>{statement?cost(statement.upfront):Math.round(s.energy)+"%"}</b></span>
        </footer>
        {quote&&statement&&<div className="road-transport">
          <img src={transportArt(quote.vehicle)} alt=""/>
          <span><strong>{quote.vehicle}</strong><small>{fuel?cost(fuel)+" fuel · ":""}{statement.days} road days</small></span>
          <button onClick={()=>jump("road-budget")}>Change</button>
        </div>}
      </div>
      <div className="road-list">
        <div className="road-bar"><strong>Itinerary</strong><span>{stops.length} dates</span></div>
        <div className="road-scroll">
          {!stops.length&&<><p>Pick your first room on the map or start with a short drive.</p>
            {[...CITIES].sort((a,b)=>distance(s.city,a.name)-distance(s.city,b.name)).slice(0,4).map(c=>
              <button className="road-add" key={c.name} onClick={()=>game.doToggleTourCity(c.name)}><span>{c.name}<small>{(c.venues.find(v=>v.tier===s.tourVenue)??c.venues[c.venues.length-1]).name}</small></span>＋</button>)}</>}
          {stops.map((q,i)=>{
            const d=dates.find(date=>date.index===i);
            return <div className="road-stop" key={i} aria-current={active?.progress===i?"step":undefined}>
              <b>{i+1}</b><span>{q.cityName}<small>{q.venueName}</small>
              <small>{d?(q.restBefore?"Rest week · ":"")+"W"+d.week+" / Day "+d.day+" · "+d.distance+" mi":"Played"}{q.supportDuo?" · Duo":""}{q.capture?" · REC":""}</small></span>
              {!active&&<div>{(["up","down","remove"] as const).map((key,j)=><button key={key} disabled={j===0&&!i||j===1&&i===stops.length-1} aria-label={key+" stop "+(i+1)} onClick={()=>edit(i,key)}>{["↑","↓","×"][j]}</button>)}</div>}
            </div>
          })}
        </div>
        <footer><button onClick={markets}>Explore markets ↗</button>
        {!active&&stops.length>1&&<button onClick={()=>edit(0,"optimize")}>Optimize route</button>}{!active&&!!stops.length&&<button onClick={()=>jump("road-launch")}>Review ↗</button>}</footer>
      </div>
    </div>
  </section>
}

export function BoxOffice({game,forecast,markets,statement}:Props&{statement:ReturnType<typeof routeStatement>;forecast:ReturnType<typeof forecastRoute>}){
  const [selected,select]=useState(0);
  const index=Math.min(selected,forecast.stops.length-1);
  const f=forecast.stops[index],s=game.state,q=s.tourQueue[index];
  const estimate=statement.stops[index];
  if(!f||!q||forecast.stops.length!==s.tourQueue.length)return <p id="box-office">A room is unavailable. Choose another venue tier or remove that stop.</p>;
  return <section id="box-office" className="road-box">
    <div className="road-kicker">Box office · Forecast by stop</div>
    <div className="road-tabs">{forecast.stops.map((stop,i)=><button className="road-chip" key={i} aria-pressed={index===i} onClick={()=>select(i)}>{i+1} · {short(stop.cityName)} · {stop.fillPct}%</button>)}</div>
    <div className="road-grid"><img src={f.venueTier<=2?art("/venues/honky-tonk.webp"):venuePhoto(f.venueTier)} alt=""/>
    <div><h2>{f.venueName}</h2><p>{f.cityName} · Week {f.showWeek} · {fmtMoney(f.ticket)} per ticket</p>
    <meter min="0" max="100" value={f.fillPct} aria-label="Forecast occupancy"/>
    <p>{fmt(f.lowSeats)}–{fmt(f.highSeats)} of {fmt(f.capacity)} seats · {f.rating}</p>
    {q.offer?<button className="road-chip" onClick={markets}>{q.offer} · Edit in Markets ↗</button>:<label>Ticket price for this date
      <select value={q.priceFactor??""} onChange={e=>game.doMarket({kind:"price",index,price:Number(e.target.value)})}>
        <option value="">Tour rate ×{s.tourTicketMult.toFixed(1)}</option>
        {[.5,.75,1,1.25,1.5,2,2.5].map(v=><option key={v} value={v}>×{v}</option>)}
      </select></label>}
    {s.finance&&!q.offer&&<label>Agreement for this date
      <select value={q.dateDeal??""} onChange={e=>game.doMarket({kind:"agreement",index,deal:(e.target.value||undefined) as typeof q.dateDeal})}>
        <option value="">Tour terms{!q.dateDeal?" · "+statement.quotes[index].deal:""}</option>
        {["Guarantee","Door split","Guarantee vs split"].map(deal=><option key={deal}>{deal}</option>)}
      </select></label>}
    {estimate&&<p className="road-kicker">Est. net {cashText(dollars(estimate.expected.net))} · Merch {cashText(dollars(estimate.expected.goods.net))}</p>}
    {f.warnings.map(w=><p key={w}>{w}</p>)}</div></div>
    <div className="road-extras">
      {s.finance&&<button aria-pressed={!!q.supportDuo} onClick={()=>game.doMarket({kind:"support",index})}>{q.supportDuo?"✓ ":"＋ "}The Cedar Sisters · $280<small>Opening duo · Boost local draw and invite them onstage.</small></button>}
      <button disabled={!q.capture&&!canRecord(s)} aria-pressed={!!q.capture} onClick={()=>game.doMarket({kind:"capture",index})}>{q.capture?"✓ ":"＋ "}Record this show · $2,400<small>{canRecord(s)?"Send a live master to Markets.":"Release three distinct songs to unlock."}</small></button>
      <button aria-pressed={!!q.restBefore} onClick={()=>game.doEditRoute(index,"rest")}>{q.restBefore?"✓ ":"＋ "}Rest week<small>Give the band a week off before this date.</small></button>
    </div>
  </section>
}
