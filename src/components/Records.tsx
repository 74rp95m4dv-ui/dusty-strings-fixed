import { Scene, exhibits } from "./Scene";
import {art} from "../art";
import {useState} from "react";
import type {GameState} from "../gameLogic";
import {fmtMoney,hasStreaming} from "../gameLogic";

export function venuePhoto(tier:number) {
  return art("/venues/"+(tier>=7?"stadium":tier===6?"arena":tier>=4?"theater":"club")+".jpg");
}
export function Sleeve({release}:{release:{id:string;title:string}}){
  const hash=Array.from(String(release.id)).reduce((v,ch)=>(v*31+ch.charCodeAt(0))>>>0,0);
  return <div aria-hidden="true" className={"sleeve style"+(hash%4)}>
    <img src={art(["/studio/session.webp","/venues/festival.jpg","/venues/club.jpg","/venues/stadium.jpg","/studio/mic.webp","/venues/theater.jpg"][hash%6])} alt="" loading="lazy" style={{objectPosition:20+hash%60+"% center"}} />
    <b>{release.title}</b></div>
}
export function Trend({values,position=false,streaming=false}:{values:number[];position?:boolean;streaming?:boolean}) {
  if(values.length<2)return <small>Trends appear after two weeks.</small>;
  const peak=Math.max(1,...values);
  const points=values.map((v,i)=>[i*500/(values.length-1),position?(v?5+85*(v-1)/peak:98):94-88*v/peak]);
  return <svg className="trend" role="img" aria-label={(position?"Chart rank":streaming?"Weekly streams":"Weekly reach")+" · "+values.map(v=>position&&!v?"unranked":v.toLocaleString()).join(", ")} viewBox="0 0 500 100" preserveAspectRatio="none">
    <polyline fill="none" stroke="currentColor" strokeWidth="2.4" vectorEffect="non-scaling-stroke" points={points.map(p=>p.join(",")).join(" ")}/>
  </svg>
}
export function Analytics({s,onSelect}:{s:GameState;onSelect:(id:string)=>void}){
  const streaming=hasStreaming(s.currentYear);
  const [weeks,setWeeks]=useState(12);
  const [rank,setRank]=useState(false);
  const data=(rank?s.chartHistory:s.streamHistory)?.slice(-weeks)??[];
  const [cursor,setCursor]=useState<number|null>(null);
  const ix=Math.min(cursor??data.length-1,data.length-1);
  return <div className="analytics">
    <section><div className="atelier-stage" data-art="Streaming"><Scene views={exhibits.Streaming}/><small>{streaming?"Streaming":"Charts"}</small><small>Week {s.week}</small></div><header><h2>Audience</h2><select aria-label="History window" value={weeks} onChange={e=>{setWeeks(+e.target.value);setCursor(null)}}>
      {[4,12,26,52,...rank?[]:[104]].map(n=><option key={n} value={n}>{n} weeks</option>)}</select></header>
      <p>{s.fans.toLocaleString()} fans · {s.superfans?.toLocaleString()??0} superfans</p>
      <div className="metric-toggle">{[streaming?"Streams":"Reach","Chart position"].map((name,i)=><button key={name} aria-pressed={rank===!!i} onClick={()=>{setRank(!!i);setWeeks(Math.min(weeks,52));setCursor(null)}}>{name}</button>)}</div>
      <Trend values={data} position={rank} streaming={streaming}/>
      {data.length>1&&<><input aria-label="Inspect history" type="range" min={0} max={data.length-1} value={ix} onChange={e=>setCursor(+e.target.value)}/><output>{ix===data.length-1?"Latest week":(data.length-1-ix)+" wk ago"} · {rank?(data[ix]?"#"+data[ix]:"Unranked"):data[ix].toLocaleString()+(streaming?" streams":" reach")}</output></>}
    </section>
    <section><h2>Top releases</h2>
      {!s.catalog.length&&<p>Your first release will appear here.</p>}
      {[...s.catalog].sort((a,b)=>b.weeklyStreams-a.weeklyStreams).map((r,i)=><button className="ranking" onClick={()=>onSelect(r.id)} key={r.id}>
        <small>{i+1}</small><Sleeve release={r}/><span><b>{r.title}</b><small>{r.totalStreams.toLocaleString()} lifetime reach</small></span>
        <span>{r.weeklyStreams.toLocaleString()}<small>{fmtMoney(r.weeklyRevenue??0)} / wk</small></span>
      </button>)}
    </section>
  </div>
}
