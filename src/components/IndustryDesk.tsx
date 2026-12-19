import MarketView from "./MarketView";
import { useState } from "react";
import { fmt, type GameState, type Genre } from "../gameLogic";
import { launchFactor, tourCity } from "../gameSystems/industry";
import "./industry.css";

export function ReleaseTraffic({s,genre,week}:{s:GameState;genre:Genre;week:number}) {
  if (!s.industry || !Number.isInteger(week) || week<s.week) return null;
  const competition = s.industry.acts.filter(a=>a.retired===null && a.genre===genre && (a.next===week || a.released===week)).sort((a,b)=>b.fame-a.fame);
  const change = Math.round(100*(launchFactor(s.industry,genre,week)-1));
  return <small>{genre} competition · {change>0?"+":""}{change}% estimated opening reach · {competition.length ?
    competition.slice(0,2).map(a=>a.name).join(", ")+(competition.length>2?" +"+(competition.length-2):"") : "No other announced albums"}</small>;
}

const pages = ["Headlines","Market","Release calendar","Artists","No. 1 history"] as const;

export function IndustryDesk({s}:{s:GameState}) {
  const [page,setPage]=useState<typeof pages[number]>("Headlines");
  const [query,setQuery]=useState("");
  const [open,setOpen]=useState(false);
  const w=s.industry;
  if (!w) return null;
  const acts=w.acts.slice().sort((a,b)=>b.reach-a.reach);
  const active=acts.filter(a=>a.retired===null);
  const touring=active.filter(a=>tourCity(a,s.week));
  const releases=active.filter(a=>a.released===s.week);
  const results=acts.filter(a=>[a.name,a.genre,a.label,a.title,tourCity(a,s.week)??"",a.retired!==null?"retired":""].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <details className="music-insight-panel industry" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary><span>Living industry</span><small>{active.length} active · {touring.length} on tour · {releases.length} new {releases.length===1?"album":"albums"}</small></summary>
    {open && <div className="music-insight-body">
      <nav aria-label="Industry sections">{pages.map(p=><button key={p} aria-pressed={page===p} onClick={()=>setPage(p)}>{p}</button>)}</nav>
      {page==="Artists" && <input type="search" aria-label="Search artists" placeholder="Artist, album, label, genre, city or retired" value={query} onChange={e=>setQuery(e.target.value)}/>}
      <div className="industry-scroll" key={page} tabIndex={0}>
        {page==="Market" && <MarketView s={s}/>}
        {page==="Headlines" && (w.news.length ? w.news.map((n,i)=><article key={i}><small>WEEK {n.week}</small><strong>{n.headline}</strong><span>{n.body}</span></article>) :
          <article><strong>Opening week</strong><span>National desk coverage begins when you advance. Check the release calendar to plan your debut.</span></article>)}
        {page==="Release calendar" && Array.from({length:9},(_,i)=>{
          const week=s.week+i;
          const drops=active.filter(a=>(i?a.next:a.released)===week);
          return <article key={week}><small>{i?"WEEK "+week:"THIS WEEK"} · {drops.length} {drops.length===1?"album":"albums"}</small>
            <strong>{drops.map(a=>a.name).join(" · ")||"Open week"}</strong>
            <ReleaseTraffic s={s} week={week} genre={s.genre}/></article>
        })}
        {page==="Artists" && (results.length ? results.map(a=><article key={a.name}>
          <small>{a.genre} · {a.label} · {a.retired!==null?"Retired":tourCity(a,s.week) || "Off the road"}</small>
          <strong>{a.name} · {fmt(a.reach)} weekly reach</strong>
          <span>“{a.title}” · {a.albums} {a.albums===1?"album":"albums"} · {a.wins} {a.wins===1?"week":"weeks"} at No. 1 · {a.trophies??0} awards</span>
          {a.retired===null && <span>Next album in week {a.next} · Fame {Math.round(a.fame)}/100</span>}
        </article>):<p>No matching artists.</p>)}
        {page==="No. 1 history" && (w.leaders.length ? w.leaders.map(n=><article key={n.week}>
          <small>WEEK {n.week} · {n.weeks} {n.weeks===1?"week":"weeks"} at No. 1</small>
          <strong>{n.artist}</strong><span>{n.title}</span>
        </article>):<p>The first chart closes when you advance a week.</p>)}
      </div>
    </div>}
  </details>;
}
