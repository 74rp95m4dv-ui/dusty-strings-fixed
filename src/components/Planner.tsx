import { Inspect } from "./Scene";
import {useRef, useState} from "react";
import {art} from "../art";
import {fmtMoney,type GameState} from "../gameLogic";
import {planArt,bookings,dateOf,horizon,slot,type PlanAction,type Booking} from "../planner";
import "./planner.css";

const tabs=["Calendar","Agenda","Deadlines"];
const iso=(d:Date)=>d.toISOString().slice(0,10);
const label=(d:Date,monthOnly=false)=>d.toLocaleDateString("en-US",monthOnly?
  {timeZone:"UTC",month:"long",year:"numeric"}:{timeZone:"UTC",month:"short",day:"numeric"});
const picture=(e?:Booking)=>art((e?.image.startsWith("ridgeline/")?"/":"/calendar/")+(e?.image??"Planner")+".png");
const status=(e:Booking)=>e.conflict?"Conflict":e.due?"Due":e.note?"Plan":"Booked";
const when=(e:Booking)=>label(dateOf(e.week,e.day));
const color=(e:Booking)=>e.conflict?"warn":e.due?"due":"booked";

export default function Planner({s,act}:{s:GameState;act:(a:PlanAction)=>void}){
  const first=dateOf(s.week),last=dateOf(s.week+horizon,7);
  const [offset,move]=useState(0),[tab,choose]=useState(0),[day,pick]=useState("");
  const [key,select]=useState(""),[editing,edit]=useState(false);
  const [title,name]=useState(""),[date,setDate]=useState(""),[error,fail]=useState("");
  const [image,illustrate]=useState("Typewriter");
  const top=useRef<HTMLDivElement>(null);
  const month=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+offset,1));
  const next=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,1));
  const days=Array.from({length:(+next- +month)/86400000},(_,i)=>new Date(+month+i*86400000));
  const all=bookings(s);
  const entries=all.filter(e=>{
    const d=dateOf(e.week,e.day);
    return tab===2?e.due:tab===1?true:day?iso(d)===day:d>=month&&d<next;
  });
  const selected=all.find(e=>e.key===key);
  const reminders=s.calendar?.reminders??[];
  const conflicts=entries.filter(e=>e.conflict);
  const conflict=conflicts.find(e=>e.note)??conflicts[0];
  const saved=selected&&reminders.includes(selected.key);
  function focus(){if(innerWidth<=800)top.current?.scrollIntoView({block:"start"})}
  function inspect(id=""){select(id);edit(false);fail("");focus()}
  function show(i:number,d=""){choose(i);pick(d);inspect()}
  function start(e?:Booking){
    select(e?.key??"");edit(true);fail("");name(e?.title??"");
    illustrate(e?.image??"Typewriter");
    setDate(e?iso(dateOf(e.week,e.day)):day||iso(month>first?month:first));focus();
  }
  function save(){
    const target=new Date(date+"T00:00:00Z");
    const {week,day:weekday,playable}=slot(target);
    if(!playable||target<first||target>last){fail("Choose a playable date within the next 52 weeks.");return}
    if(selected?.release){
      if(week<=s.week||week===selected.week){fail("Choose a different future week.");return}
      act({kind:"release",id:selected.release,week});
    }else{
      if(!title.trim()){fail("Enter a plan title.");return}
      act({kind:"note",image,title,week,day:weekday,id:selected?.note});
    }
    move((target.getUTCFullYear()-first.getUTCFullYear())*12+target.getUTCMonth()-first.getUTCMonth());
    show(selected?.release?1:0,selected?.release?"":date);
  }
  const figures=selected?[["Date",when(selected)],["Week",selected.week],["Type",selected.due?"Due":selected.timed?"Day":"Week"],["Status",status(selected)]]:
    [["Events",entries.length],["Weeks",new Set(entries.map(e=>e.week)).size],["Deadlines",entries.filter(e=>e.due).length],["Conflicts",new Set(conflicts.map(e=>when(e)+e.week)).size]];
  return <div ref={top} className="dsx Team music-row planner"><section className="work">
    <div className="booking-head"><div><small>{s.city} / {s.currentLabel?.name??"Independent"}</small><h1>Career Calendar</h1></div>
      <div><small>Cash on hand</small><strong>{fmtMoney(s.money)}</strong></div></div>
    <div className="booking-nav">{tabs.map((t,i)=><button key={t} aria-pressed={i===tab} onClick={()=>show(i)}>{t}</button>)}</div>
    <div className={"directory"+(selected||editing?" inspecting":"")}>
      <div className="profile">
        <button className="return" onClick={()=>inspect()}>‹ Back to {tabs[tab]}</button>
        <div className="stage"><small>{selected?status(selected):"Day planner"}</small>
          <img alt="" src={editing?art("/calendar/"+image+".png"):picture(selected)}/><Inspect src={editing?art("/calendar/"+image+".png"):picture(selected)} title={selected?.title??"Day planner"}/><small className="stamp">Week {selected?.week??s.week}</small></div>
        <div className="sheet">
          {editing?<form onSubmit={ev=>{ev.preventDefault();save()}}>
            <h2>{selected?.release?"Move release":selected?"Edit plan":"New plan"}</h2>
            {selected?.release?<p>{title} will launch at the start of the selected game week, subject to release rules.</p>:
              <><p>Personal plans flag overlaps without changing bookings or spending energy.</p>
              <label>Plan title<input required maxLength={64} value={title} onChange={e=>name(e.target.value)} placeholder="Rehearsal, interview, writing…"/></label>
              <label>Activity<select value={image} onChange={e=>illustrate(e.target.value)}>
                {Object.entries(planArt).map(([id,text])=><option key={id} value={id}>{text}</option>)}
              </select></label></>}
            <label>Date<input required type="date" min={iso(first)} max={iso(last)} value={date} onChange={e=>setDate(e.target.value)}/></label>
            {error&&<p role="alert" className="warn">{error}</p>}
            <button className="commit">{selected?.release?"Move release":"Save plan"}</button>
            <button type="button" className="under" onClick={()=>inspect(key)}>Cancel</button>
          </form>:<>
          <small>{selected?when(selected)+" · "+(selected.timed?"Day booking":"Week "+selected.week):day?label(new Date(day)):"Week "+s.week+" · "+s.currentYear}</small>
          <h2>{selected?.title??(tab?tabs[tab]:day?label(new Date(day))+" plans":label(month,true))}</h2>
          <p>{selected?.detail??"Select a date or booking. Weekly commitments appear on the first day of their game week."}</p>
          <div className="figures">{figures.map(([k,v])=><div key={k}><small>{k}</small>{v}</div>)}</div>
          {selected?<>{selected.conflict&&<p className="warn">{selected.conflict}</p>}
            <p>Reminders appear on Home one game week ahead and while the event is current.</p>
            <button className="commit" onClick={()=>act({kind:"remind",key:selected.key})}>{saved?"Remove reminder":"Set reminder"}</button>
            {(selected.note||selected.release)&&<button className="under" onClick={()=>start(selected)}>{selected.note?"Edit or move plan":"Move release"}</button>}
            {selected.note&&<button className="under" onClick={()=>{act({kind:"remove",id:selected.note!});inspect()}}>Delete plan</button>}
            <button className="under" onClick={()=>inspect()}>Back to overview</button>
          </>:conflict?<><p className="warn">{when(conflict)} · {conflict.title}</p><p>{conflict.conflict}</p>
            <button className="commit" onClick={()=>inspect(conflict.key)}>Review conflict →</button></>:
            <button className="commit" onClick={()=>start()}>Add a plan</button>}
          </>}
        </div>
      </div>
      <div className="catalog">
        {tab===0&&<>
          <div className="month"><button aria-label="Previous month" disabled={!offset} onClick={()=>{move(offset-1);show(0)}}>‹</button>
            {label(month,true)}<button aria-label="Next month" disabled={next>last} onClick={()=>{move(offset+1);show(0)}}>›</button></div>
          <div className="dates">
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><small key={d}>{d}</small>)}
            {days.map((d,i)=>{
              const {week,day:n,playable}=slot(d);
              const items=all.filter(e=>e.week===week&&e.day===n);
              return <button key={iso(d)} style={!i?{gridColumnStart:d.getUTCDay()+1}:undefined}
                disabled={d<first||d>last||!playable} aria-label={label(d)+", "+items.length+" events"}
                aria-pressed={day===iso(d)||(!day&&+d===+first)} onClick={()=>show(0,day===iso(d)?"":iso(d))}>
                {i+1}<i>{[...new Set(items.map(color))].map(c=><u key={c} className={c}/>)}</i></button>
            })}
          </div>
          <small className="legend"><span className="booked">● Booked</span>　 ● Due　 <span className="warn">● Conflict</span></small>
        </>}
        <div className="strip"><small>{day?label(new Date(day)):tab?"52 weeks":label(month,true)} · {entries.length} events</small>
          {day&&<button onClick={()=>show(0)}>Full month</button>}
          {conflict&&<button className="warn" onClick={()=>inspect(conflict.key)}>Conflict →</button>}
          <button onClick={()=>start()}>+ Plan</button></div>
        <div className="results">
          {entries.map(e=><button key={e.key} aria-pressed={key===e.key} onClick={()=>inspect(e.key)}>
            <img src={picture(e)} alt="" loading="lazy"/><span><strong>{e.title}</strong><span>{e.note?"Personal plan · "+planArt[e.image as keyof typeof planArt]:e.detail}</span></span>
            <span>{when(e)}<span className={color(e)}>{e.conflict?"Conflict":reminders.includes(e.key)?"Reminder":e.due?"Due":"Wk "+e.week}</span></span>
          </button>)}
          {!entries.length&&<p>No events scheduled. Add a plan or check the agenda for upcoming bookings.</p>}
        </div>
      </div>
    </div>
  </section></div>
}
