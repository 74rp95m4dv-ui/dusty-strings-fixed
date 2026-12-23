import {art} from "../art";
import type {GameState} from "../gameLogic";
import type {GameController} from "../useGameState";
import type {Booking} from "../gameSystems/road";
import {cashText,dollars} from "../gameSystems/prices";
import {candidate,grades,hotels,modes,positions,settings,sharing,type Operations} from "../gameSystems/tourOperations";

export function transportArt(vehicle:string){
  if(vehicle==="Car")return art("/calendar/Roadcase.png");
  return art(vehicle.toLowerCase().includes("bus")?"/wealth/coach.png":"/desk/TourVan.webp");
}

const money=(amount:number)=>cashText(dollars(amount));
const points=(value:number)=>(value>0?"+":"")+value;

export function TeamSheet({booking}:{booking:Booking}) {
  const plan=booking.terms?.operations;
  if(!plan)return null;
  return <details className="tour-team">
    <summary>Traveling party · {plan.people} {plan.people===1?"person":"people"} · {money(plan.daily)}/day</summary>
    <p>{plan.vehicle} · {plan.rooms*plan.overnight} room nights
      {plan.rooms*plan.overnight>0?" · "+plan.hotel+" · "+plan.sharing:""}</p>
    <p>Show quality {points(plan.quality)} · Team {points(plan.team.quality)} · Travel and rest {points(plan.rest)}</p>
    <dl className="book-lines">
      {plan.team.people.map(person=><div key={person.id}>
        <dt>{person.name} · {person.role}<br/>Skill {person.skill}/100 · {person.shows} prior shows</dt>
        <dd>{money(person.daily)}</dd>
      </div>)}
      {plan.drivers>0&&<div><dt>Drivers × {plan.drivers}</dt><dd>{money(plan.drivers*plan.driverRate)}</dd></div>}
    </dl>
    <p>Days off pay 65% with a five-day minimum per full week. Long drives can add overtime. Sellouts pay band and crew a 5% day-rate bonus.</p>
  </details>;
}

export function TourOperations({state,quotes,choose}:{
  state:GameState;quotes:Booking[];choose:GameController["doFinancialChoice"];
}) {
  const terms=quotes[0]?.terms;
  if(!terms?.operations)return null;
  const config=settings(state);
  const update=(change:Partial<Operations>)=>choose("operations",{...config,...change});
  const plan=terms.operations;
  const manual=config.mode==="Manual";
  const total=(key:string)=>quotes.reduce((n,b)=>n+(b.costs[key]??0),0);
  const payroll=total("Band, crew & drivers")+total("Overtime");
  const transport=total("Fuel")+total("Tolls, parking & wear")+total("Vehicle hire");
  const slotOptions=positions(terms.level);
  return <div className="tour-operations">
    <div className="road-fleet">
      <img src={transportArt(plan.vehicle)} alt=""/>
      <div><span className="road-kicker">Transportation · {plan.people} aboard</span><h3>{plan.vehicle} · {money(transport)}</h3>
      {plan.options.map(vehicle=><button type="button" className="road-chip" key={vehicle} aria-pressed={config.mode==="Automatic"?vehicle==="Automatic":vehicle===config.vehicle}
        onClick={()=>update({mode:config.mode==="Automatic"?"Assisted":config.mode,vehicle})}>{vehicle}</button>)}</div>
    </div>
    <label>Tour management
      <select value={config.mode} onChange={e=>update({mode:e.target.value as Operations["mode"]})}>
        {modes.map(mode=><option key={mode}>{mode}</option>)}
      </select>
    </label>
    <p>{config.mode==="Automatic"?"Production determines staffing and transport. The team books standard shared rooms.":manual?
      "Pick individual hires below. A vacant recommended role lowers show quality.":"Choose a pay grade and travel arrangements. Management fills the recommended roles."}</p>
    {config.mode!=="Automatic"&&<>
      <div className="road-options">
        <label>{manual?"Default hire grade":"Staff grade"}
          <select value={config.grade} onChange={e=>update({grade:e.target.value as Operations["grade"]})}>
            {grades.map(g=><option key={g}>{g}</option>)}
          </select>
        </label>
        <label>Transportation
          <select value={plan.options.includes(config.vehicle)?config.vehicle:"Automatic"}
            onChange={e=>update({vehicle:e.target.value as Operations["vehicle"]})}>
            {plan.options.map(v=><option key={v}>{v}</option>)}
          </select>
        </label>
        <label>Lodging
          <select value={config.hotel} onChange={e=>update({hotel:e.target.value as Operations["hotel"]})}>
            {hotels.map(h=><option key={h}>{h}</option>)}
          </select>
        </label>
        <label>Room sharing
          <select disabled={plan.selected==="Sleeper bus"} value={config.rooms} onChange={e=>update({rooms:e.target.value as Operations["rooms"]})}>
            {sharing.map(r=><option key={r}>{r}</option>)}
          </select>
        </label>
      </div>
      {!plan.options.includes(config.vehicle)&&<p>{config.vehicle} cannot carry this production. Using {plan.vehicle}.</p>}
      {plan.selected==="Sleeper bus"&&<p>The party sleeps on board. Each driver gets a private room.</p>}
      {manual&&<>
        <details className="tour-team" open>
          <summary>Hire band and crew · {plan.team.people.length} hired</summary>
          <p>Every four completed shows improve skill and future pay. Terms lock at booking.</p>
          {(["band","crew"] as const).map(kind=><details key={kind} className="tour-team">
            <summary>{kind==="band"?"Musicians":"Technicians and crew"} · {kind==="band"?plan.musicians:plan.crew} hired</summary>
            {slotOptions.filter(slot=>slot.kind===kind).map(slot=>
              <label key={slot.id}>{slot.role} · {slot.recommended?"Recommended":"Optional"}
                <select value={config.hires[slot.id]??""} onChange={e=>{
                  const hires={...config.hires};
                  if(e.target.value)hires[slot.id]=e.target.value as Operations["hires"][string];
                  else delete hires[slot.id];
                  update({hires});
                }}>
                  <option value="">Default · {slot.recommended?config.grade:"Vacant"}</option>
                  <option value="Vacant">Leave vacant</option>
                  {grades.map(g=>{
                    const p=candidate(state,slot,g);
                    return <option key={p.id} value={g}>{p.name} · {p.skill}/100 · {money(p.daily)}/day</option>;
                  })}
                </select>
              </label>)}
          </details>)}
          <button type="button" className="btn btn-sm" onClick={()=>update({hires:{}})}>Restore recommended hires</button>
        </details>
        {plan.team.missing>0&&<p>{plan.team.missing} recommended {plan.team.missing===1?"role":"roles"} vacant · Team effect {points(plan.team.quality)}</p>}
      </>}
    </>}
    <TeamSheet booking={quotes[0]}/>
    <dl className="book-lines">
      <div><dt>Payroll before sellout bonuses</dt><dd>{money(payroll)}</dd></div>
      <div><dt>Vehicles and travel</dt><dd>{money(transport)}</dd></div>
      <div><dt>Lodging</dt><dd>{money(total("Hotel rooms"))}</dd></div>
    </dl>
  </div>;
}
