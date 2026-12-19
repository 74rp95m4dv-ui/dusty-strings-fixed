import { useState } from "react";
import { fmtMoney, type GameState } from "../gameLogic";
import { awardDates, campaignCost, categories, prize, rules, submissions, type AwardAction, type AwardState } from "../gameSystems/awards";
import "./awards.css";

type Props={s:GameState; act:(action:AwardAction)=>void};

function Results({s,season,act}:Props & {season:AwardState["history"][number]}) {
  return <div className="awards-grid">{season.ballots.map(b=>{
    const c=b.category;
    const me=b.nominees.find(n=>n.player);
    const first=b.nominees[0];
    const upset=season.closed && b.nominees.some(n=>n.merit>first.merit);
    const funded=season.campaign===c;
    return <section className="card" key={c}>
      <div className="home-eyebrow">{prize(c).name}</div>
      <h3>{season.closed?first?.artist??"No eligible entries":me?"Nominated · "+me.title:b.missed??"Nominees"}</h3>
      {season.closed && first && <p>{first.title}{upset?" · Upset win":""}{first.player?" · "+fmtMoney(prize(c).money)+" won":""}</p>}
      {b.streak && <p className="text-sage">{b.streak} consecutive wins</p>}
      {season.closed && b.missed && <p>{b.missed}</p>}
      <ol>{b.nominees.map(n=><li key={n.key} className={n.player?"text-sage":""}>
        <b>{n.artist}{n.player?" (you)":""}</b> · {n.title} <span>{(n.votes??n.merit).toFixed(1)}</span>
      </li>)}</ol>
      {funded && <p className="text-sage">Campaign funded · +3 jury points</p>}
      {!season.closed && me && !season.campaign && <button className="btn btn-sm" disabled={s.money<campaignCost}
        onClick={()=>act({kind:"campaign",category:c})}>Campaign for {prize(c).name} · {fmtMoney(campaignCost)}</button>}
    </section>;
  })}</div>;
}

export default function Awards({s,act}:Props) {
  const dates=awardDates(s.week);
  const history=s.awardState?.history??[];
  const [year,setYear]=useState<number>();
  const archive=history.find(h=>h.year===year)??history[0];
  const open=s.week<dates.nominations;
  const current=s.awardState?.season;
  const campaigns=current?.ballots.filter(b=>b.nominees.some(n=>n.player)).length??0;
  return <div className="awards-desk">
    <section className="card">
      <div className="home-eyebrow">{dates.year} season · Week {s.week}</div>
      <h2>{open?"Submit your records":current?campaigns+(campaigns===1?" nomination":" nominations"):"Awards night"}</h2>
      <p>Eligible releases from weeks {dates.first}–{dates.nominations-1} · Nominations in week {dates.nominations} · Ceremony in week {dates.ceremony}</p>
      {open?<p>Your highest-scoring eligible record enters each category automatically. Choose another record or sit out before nominations close. Releases after the cutoff enter next season.</p>:
       current?<p>Shortlist scores are shown below. The jury can shift each score by up to six points. Spend {fmtMoney(campaignCost)} once this season to add three points to one nomination.</p>:
       <p>{archive?.year===dates.year?"Results are in the archive below.":"Voting is closed. Your next submission window opens after the ceremony."}</p>}
    </section>
    {open && <div className="awards-grid">{categories.map(c=>{
      const options=submissions(s,c);
      const selection=s.awardState?.choices[c]??"";
      const missing=selection && selection!=="pass" && !options.some(t=>t.key===selection);
      return <section className="card" key={c}>
        <div className="home-eyebrow">{fmtMoney(prize(c).money)} prize</div>
        <h3>{prize(c).name}</h3>
        <p>{rules[c]}</p>
        <select aria-label={prize(c).name} value={selection} onChange={e=>act({kind:"enter",category:c,release:e.target.value})}>
          <option value="">{options.length?"Automatic · "+options[0].title:"Automatic · No eligible record"}</option>
          {missing && <option value={selection}>Unavailable · Choose another entry</option>}
          {options.map(t=><option key={t.key} value={t.key}>{t.title}</option>)}
          <option value="pass">Sit out this season</option>
        </select>
      </section>;
    })}</div>}
    {current && <Results s={s} season={current} act={act}/>}
    {archive && <section className="card">
      <div className="home-eyebrow">Awards archive</div>
      <select aria-label="Awards year" value={archive.year} onChange={e=>setYear(Number(e.target.value))}>
        {history.map(h=><option key={h.year} value={h.year}>{h.year} · Wins {h.ballots.filter(b=>b.nominees[0]?.player).length}</option>)}
      </select>
      <p>Final jury scores include campaigning. An upset means the winner overtook a higher-ranked nominee.</p>
      <Results s={s} season={archive} act={act}/>
    </section>}
  </div>;
}
