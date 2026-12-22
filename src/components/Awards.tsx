import {useState} from "react";
import {fmtMoney as money,type GameState} from "../gameLogic";
import {awardDates,campaigns,campaignPlan,categories,fundedBonus,prize,rules,submissions,type AwardAction,type Category} from "../gameSystems/awards";
import {Gallery,type Card} from "./Ridgeline";

type Props={s:GameState;act:(action:AwardAction)=>void};
export default function Awards(props:Props){
  const d=awardDates(props.s.week);
  return <Desk key={d.year+"-"+(props.s.awardState?.season?"vote":props.s.week>=d.ceremony?"closed":"entry")} {...props}/>;
}

function Desk({s,act}:Props){
  const d=awardDates(s.week);
  const current=s.awardState?.season;
  const history=s.awardState?.history??[];
  const open=s.week<d.nominations;
  const [tab,choose]=useState(open?0:current?1:2);
  const [year,setYear]=useState<number>();
  const [focus,setFocus]=useState<Category>();
  const [selection,select]=useState<number[]>([]);
  const nominations=current?.ballots.filter(b=>b.nominees.some(n=>n.player))??[];
  const category=current?.campaign??focus??nominations[0]?.category;
  const nominee=nominations.find(b=>b.category===category)?.nominees.find(n=>n.player);
  const funded=!!current?.campaign;
  const ids=funded?current?.events??[]:selection;
  const plan=campaignPlan(ids);
  const cost=funded&&!current?.events?500:plan.cost;
  const bonus=funded?fundedBonus(current!):plan.bonus;
  const archive=history.find(h=>h.year===year)??history[0];
  const season=tab===3?archive:current??(!open?history[0]:undefined);
  const controls=tab===1&&category?<select className="record-picker" aria-label="Campaign category" value={category} disabled={funded}
    onChange={e=>setFocus(e.target.value as Category)}>{nominations.map(b=><option key={b.category} value={b.category}>
      {prize(b.category).name} · {b.nominees.find(n=>n.player)?.title}</option>)}</select>:
    tab===3&&archive?<select className="record-picker" aria-label="Awards year" value={archive.year} onChange={e=>setYear(Number(e.target.value))}>
      {history.map(h=><option key={h.year} value={h.year}>{h.year} · Wins {h.ballots.filter(b=>b.nominees[0]?.player).length}</option>)}</select>:null;
  const rows:Card[]=tab===0?open?categories.map(c=>{
    const options=submissions(s,c);
    const choice=s.awardState?.choices[c]??"";
    const entry=choice?options.find(t=>t.key===choice):options[0];
    return {key:c,image:"Ballot",title:prize(c).name,tag:"Submissions",status:choice==="pass"?"Sitting out":entry?"Entered":"No entry",
      value:money(prize(c).money),copy:rules[c],desc:entry?.title??"No entry",
      stats:[["Eligible",options.length],["Quality",entry?Math.round(entry.quality):"—"],["Deadline","W"+(d.nominations-1)],["Prize",money(prize(c).money)]],
      body:<><select className="record-picker" aria-label={prize(c).name} value={choice} onChange={e=>act({kind:"enter",category:c,release:e.target.value})}>
        <option value="">Automatic · {options[0]?.title??"No eligible record"}</option>
        {choice&&choice!=="pass"&&!entry&&<option value={choice}>Unavailable · Choose another entry</option>}
        {options.map(t=><option key={t.key} value={t.key}>{t.title}</option>)}
        <option value="pass">Sit out this season</option></select>
        <p>The highest scoring eligible release enters automatically. Change your pick before week {d.nominations}.</p></>};
  }):[]:tab===1?campaigns.map(([image,title,desc,price,gain,copy],i)=>{
    const selected=ids.includes(i);
    const next=selected?ids.filter(n=>n!==i):[...ids,i];
    const preview=funded?plan:campaignPlan(next);
    return {key:image,image,title,desc,tag:category?prize(category).name:"Campaign preview",status:selected?funded?"Funded":"Selected":"+"+gain+" reach",
      value:money(price),copy,stats:[["Cost",money(price)],["Reach","+"+gain],["Plan bonus",bonus],["Fatigue",plan.fatigue?"−"+plan.fatigue:"None"]],
      body:<>
        <p className="pair">{nominee?.title??"Jury bonus"}<b>{((nominee?.merit??0)+bonus).toFixed(1)}{!funded&&" → "+((nominee?.merit??0)+preview.bonus).toFixed(1)}</b></p>
        <div className="meter">{campaigns.map((a,j)=><i key={a[0]} className={ids.includes(j)?"filled":!funded&&i===j?"proposed":""}/>)}</div>
        <p>{funded?"Campaign funded · "+money(cost)+". Results in week "+d.ceremony+".":!category?"A nomination is required. Voting opens in week "+d.nominations+".":"Each event after the second costs 19 points in voter fatigue. Fund one plan per season."}</p>
        {!funded&&category&&<>
          <button className="under" onClick={()=>select(next)}>{selected?"Remove from plan":"Add to plan · "+money(price)}</button>
          <button className="commit" disabled={!ids.length||cost>s.money} onClick={()=>{act({kind:"campaign",category,events:ids});choose(2)}}>
            {!ids.length?"Select events to fund":cost>s.money?"Over budget":"Fund plan · "+money(cost)}</button>
        </>}
      </>};
  }):season?[...season.ballots].sort((a,b)=>Number(b.category===season.campaign)-Number(a.category===season.campaign)).map(b=>{
    const first=b.nominees[0],me=b.nominees.find(n=>n.player);
    const boost=season.campaign===b.category?fundedBonus(season):0;
    const won=season.closed&&first?.player;
    const upset=season.closed&&b.nominees.some(n=>n.merit>first.merit);
    return {key:season.year+"-"+b.category,image:won?"Laurel":"Ballot",title:prize(b.category).name,tag:season.year+" · "+(season.closed?"Final":"Shortlist"),
      status:won?"You won":season.closed?"Final":me?"Nominated":"Ballot",value:money(prize(b.category).money),
      desc:(season.closed?first?.artist:me?.title)??"No entry",
      copy:season.closed?(first?first.artist+" · "+first.title+(upset?" · Upset win":"")+(b.streak?" · "+b.streak+" straight wins":""):"No eligible entries"):
        "The jury can shift each score by up to six points. Funded bonuses are included below.",
      stats:[["Nominees",b.nominees.length],["Your merit",me?.merit??"—"],["Campaign",boost],["Prize",money(prize(b.category).money)]],
      body:<>{b.nominees.map(n=><p className="pair" key={n.key}><span>{n.player?"You":n.artist} · {n.title}</span><b>{(n.votes??n.merit+(n.player?boost:0)).toFixed(1)}</b></p>)}
        {b.missed&&<p>{b.missed}</p>}
        {season.campaign===b.category&&<p>{season.events?.map(i=>campaigns[i][1]).join(" · ")??"Campaign funded"}</p>}
        {won&&<p>+25% pressing demand for four weeks after the ceremony in Studio → Catalog.</p>}
        {!season.closed&&me&&!funded&&<button className="commit" onClick={()=>{setFocus(b.category);choose(1)}}>Plan campaign</button>}</>};
  }):[];
  return <Gallery key={tab} name="Awards season" place={d.year+" / Week "+s.week} total={["Available cash",money(s.money)]}
    labels={["Entries","Campaign","Ballot","Archive"]} tab={tab} onTab={choose} controls={controls} rows={rows}
    stats={tab===1?[["Merit",nominee?.merit??"—"],["Bonus",bonus],["Events",ids.length+"/4"],[funded?"Spent":"Planned",money(cost)]]:
      tab===3?[["Year",archive?.year??"—"],["Seasons",history.length],["Wins",archive?.ballots.filter(b=>b.nominees[0]?.player).length??0],["Career",s.awardsWon.length]]:
      [["Shortlist","W"+d.nominations],["Ceremony","W"+d.ceremony],["Nominated",season?.ballots.filter(b=>b.nominees.some(n=>n.player)).length??0],["Wins",s.awardsWon.length]]}
    list={["Award categories","Campaign options",season?.closed?"Final vote":"Shortlist","Past results"][tab]}
    empty={<p>{tab===0?"Entries are closed. Check the ballot for results.":tab===3?"Your first ceremony is in week "+d.ceremony+".":"Nominations arrive in week "+d.nominations+"."}</p>}
    footer={"Eligible releases · Weeks "+d.first+"–"+(d.nominations-1)+" · Ceremony in week "+d.ceremony}/>;
}
