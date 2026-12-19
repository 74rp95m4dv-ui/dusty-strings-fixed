import { useState } from "react";
import { fmt, fmtMoney, type GameState, type Genre } from "../gameLogic";
import { rotationSize, seasonAt } from "../gameSystems/musicMarket";

function share(n:number,total:number) {
  const p=total ? n/total*100 : 0;
  return p>0 && p<.01 ? "<0.01%" : p.toFixed(2)+"%";
}

export default function MarketView({s}:{s:GameState}) {
  const [genre,setGenre]=useState<Genre>(s.genre);
  const report=s.industry?.market;
  if(!report) return <article><strong>{seasonAt(s.week).name}</strong>
    <span>End the week to see the first market report. You can scout both genres before releasing a record.</span></article>;
  const market=report.genres[genre];
  const rotation=market.regions.reduce((n,r)=>n+r.slots,0);
  const releases=s.catalog.filter(t=>t.market && t.genre===genre && !t.foldedInto).sort((a,b)=>b.market!.reach-a.market!.reach);
  const strongest=Math.max(...market.regions.map(r=>r.yours/r.pool));
  return <div className="market-view">
    <nav aria-label="Market genre">
      {(["Country","Blues"] as const).map(g=><button key={g} aria-pressed={genre===g} onClick={()=>setGenre(g)}>{g}</button>)}
    </nav>
    <article>
      <small>WEEK {report.week} · {report.season}</small>
      <strong>{share(market.yours,market.pool)} of {genre} listening</strong>
      <span>Your reach was {fmt(market.yours)} out of {fmt(market.pool)}. The leading record belongs to {market.leader} ({fmt(market.leaderReach)}).</span>
      <span>Your record and download sales earned {fmtMoney(market.purchases)} of {fmtMoney(market.budget)} before fees and splits.</span>
    </article>
    <article>
      <strong>Regional radio · {rotation} of {market.regions.length*rotationSize} slots</strong>
      <span>Open a region for its rotation. Playing shows there and pitching radio can help you win a slot.</span>
      {market.regions.map(r=><details key={r.name}>
        <summary>{r.name} · {share(r.yours,r.pool)} share · {r.slots}/{rotationSize} slots</summary>
        <span>{fmt(r.yours)} of {fmt(r.pool)} plays{strongest>0 && r.yours/r.pool===strongest?" · Your strongest market":""}</span>
        <ol>{r.station.map((artist,i)=><li key={i}>{artist}</li>)}</ol>
      </details>)}
    </article>
    <article><strong>Listening by age</strong>
      {market.ages.map(a=><span key={a.name}>{a.name} · {fmt(a.yours)} of {fmt(a.pool)} plays ({share(a.yours,a.pool)})</span>)}
    </article>
    {!!releases.length && <article><strong>Your records</strong>
      {releases.map(t=>{
        const m=t.market!;
        const delta=m.reach-m.demand;
        return <span key={t.id}>{t.title} · {fmt(m.reach)} plays ({delta>=0?"+":"−"}{fmt(Math.abs(delta))} vs. baseline) · {m.rotation} slots · {fmtMoney(m.purchases)} sales{m.surge?" · "+m.surge:""}</span>;
      })}
      <small>Baseline includes promotion and normal catalog aging, before this week’s market competition.</small>
    </article>}
    {!!report.highlights.length && <article><strong>National breakouts</strong>
      {report.highlights.map((h,i)=><span key={i}>{h}</span>)}</article>}
  </div>;
}
