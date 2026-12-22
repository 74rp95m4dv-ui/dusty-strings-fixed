import {useState} from "react";
import {fmtMoney as money,type GameState} from "../gameLogic";
import {albums,awardWeeks,cult,editions,quoteEdition,revivalWeeks,runs,type PressOrder} from "../gameSystems/catalog";
import {Gallery,type Card} from "./Ridgeline";

const fmt=(n:number)=>n.toLocaleString("en-US");
export function BackCatalog({s,act}:{s:GameState;act:(order:PressOrder)=>void}){
  const [tab,choose]=useState(0);
  const [id,pick]=useState("");
  const [qty,size]=useState(1500);
  const records=albums(s);
  const album=records.find(t=>t.id===id)??records[0];
  const sales=s.pressings??[];
  const weeks=awardWeeks(s);
  const controls=tab===0&&album?<div>
    <select className="record-picker" aria-label="Source album" value={album.id} onChange={e=>pick(e.target.value)}>
      {records.map(t=><option key={t.id} value={t.id}>{t.title} · Week {t.releasedWeek}</option>)}
    </select>
    {weeks>0&&<p>+25% award demand for {weeks} more {weeks===1?"week":"weeks"}.</p>}
  </div>:null;
  const rows:Card[]=tab===0?album?editions.map((_,i)=>{
    const q=quoteEdition(s,album,i,qty);
    const p=q.previous;
    return {key:"edition"+i,image:q.image,title:q.title,tag:q.label,desc:q.label,
      status:p?"Released":q.reason?"Locked":"Demand",value:p?money(p.net):fmt(q.demand),copy:q.copy,
      stats:p?[["Pressed",fmt(p.qty)],["Sold",fmt(p.sold)],["Cost",money(p.cost)],["Profit",money(p.net)]]:
        [["Demand",fmt(q.demand)],["Per sale",money(q.price)],["Upfront",money(q.cost)],["Est. profit",money(q.net)]],
      body:p?<button className="commit" onClick={()=>choose(2)}>View sales history</button>:q.reason?<p>{q.reason}</p>:<>
        <small>Pressing size</small>
        <div className="filters">{runs.map(n=><button key={n} aria-pressed={n===qty} onClick={()=>size(n)}>{fmt(n)}</button>)}</div>
        <p className="pair">Expected sales <b>{fmt(q.sold)} copies</b></p>
        <p className="pair">Unsold stock <b>{fmt(qty-q.sold)}</b></p>
        {!!q.revival&&<p>Rediscovery · +30% demand</p>}
        {!!q.following&&<p>Cult following · +10% demand</p>}
        {!!q.tracks.length&&<p>{i===0?"Bonus demos":i===2?"Box set":"Featuring"} · {q.tracks.join(" · ")}</p>}
        <button className="commit" disabled={q.cost>s.money} onClick={()=>act({album:album.id,edition:i,qty})}>
          {q.cost>s.money?"Over budget":(q.net<0?"Release at a loss":"Release")+" · "+money(q.cost)}</button>
      </>};
  }):[]:tab===1?records.filter(t=>t.revival).sort((a,b)=>b.revival!.week-a.revival!.week).map(t=>{
    const r=t.revival!,left=revivalWeeks(s,t);
    return {key:t.id,image:cult(t)?"Crate":"Jukebox",title:t.title,desc:"Week "+r.week,value:fmt(t.weeklyStreams),
      status:cult(t)?"Cult classic":"Rediscovery",tag:"Weekly reach",
      copy:cult(t)?"Repeated comebacks have built a collector following. This album earns a permanent 10% demand bonus.":"Listeners are finding this album again. A second revival gives it cult classic status.",
      stats:[["Released","W"+t.releasedWeek],["Before",fmt(r.previous)],["Now",fmt(t.weeklyStreams)],["Revivals",r.count]],
      body:<>{left>0&&<p>+30% demand for {left} more weeks.</p>}<button className="commit" onClick={()=>{pick(t.id);choose(0)}}>Plan edition</button></>};
  }):sales.map(p=>({
    key:p.album+"-"+p.edition,image:editions[p.edition][0],title:p.title,desc:editions[p.edition][1],tag:"Week "+p.week,
    status:"Settled",value:money(p.net),copy:editions[p.edition][1]+" · Direct sales settled at release.",
    stats:[["Pressed",fmt(p.qty)],["Sold",fmt(p.sold)],["Stock",fmt(p.qty-p.sold)],["Profit",money(p.net)]],
    body:<><p className="pair">Revenue <b>{money(p.cost+p.net)}</b></p><p className="pair">Production <b>{money(p.cost)}</b></p>
      <p className="pair">Award lift <b>{p.lift}%</b></p><p>{p.tracks.join(" · ")}</p></>
  }));
  return <Gallery key={tab} name="Back catalog" place={s.artistName+" / "+s.currentYear} total={["Available cash",money(s.money)]}
    labels={["Editions","Rediscoveries","Sales"]} tab={tab} onTab={choose} rows={rows} controls={controls}
    stats={[["Albums",records.length],["Reissues",sales.length],["Award lift",weeks?"+25%":"—"],["Profit",money(sales.reduce((v,p)=>v+p.net,0))]]}
    list={["Available editions","Catalog activity","Released editions"][tab]}
    empty={<p>{["Release a studio or live album to plan a special pressing.","After 26 weeks, a comeback can bring an album back into demand.","Your first pressing will appear here when you release it."][tab]}</p>}
    footer="Limited pressings settle immediately. Unsold copies stay in stock and earn no further sales."/>;
}
