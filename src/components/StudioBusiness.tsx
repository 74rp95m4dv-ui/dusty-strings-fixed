import {useState} from "react";
import {fmtMoney as money,type GameState} from "../gameLogic";
import {emptyWealth,studioPlan,type WealthAction} from "../gameSystems/wealth";
import {team,rentalDesk,studioBooks,type BusinessAction} from "../gameSystems/business";
import {Gallery,type Card} from "./Ridgeline";

export function StudioBusiness({s,act,back}:{s:GameState;act:(a:WealthAction)=>void;back:()=>void}){
  const [tab,choose]=useState(0);
  const own=!!s.wealth?.rooms.length;
  const w=own?s.wealth!:emptyWealth();
  if(!own)w.rooms=["shell","analog","lounge"];
  const plan=studioPlan(w.rooms,0,w.owned.includes("deck"));
  const {b,rate,rates,market,offers,needsEngineer}=rentalDesk({...s,wealth:w},plan.rate);
  const bill=studioBooks(b,plan.upkeep,s.week+1);
  const enabled=b.managed&&own;
  const send=(op:BusinessAction["op"],value=0)=>act({kind:"business",op,value});
  const active=(i:number)=>b.staff.includes(i);
  const toggle=<button className="commit" onClick={own?()=>send("manage"):back} disabled={enabled&&!!(b.booked.length||b.staff.length)}>
    {!own?"Open studio builder":enabled?"Restore automatic rentals":"Manage bookings myself"}</button>;
  const intro=!enabled&&<><p>{own?"Managing replaces the automatic rental schedule. Choose your clients each week.":"Preview only. Build Ridgeline in Wealth to accept bookings."}</p>{toggle}</>;
  const controls=tab===0?<><div className="pair"><small>Set your day rate</small><small>Nashville avg. {money(market)}</small></div>
    <div className="filters">{rates.map(n=><button disabled={!enabled||!!b.booked.length} key={n} aria-pressed={rate===n} onClick={()=>send("rate",n)}>{money(n)}</button>)}</div>
    <p>{b.booked.length?"Day rate locked until week close.":offers.filter(o=>o.budget>=rate&&(o.id!==5||active(1))).length+" clients can afford this rate."}</p></>:null;
  const rows:Card[]=tab===0?offers.filter(o=>o.id!==5||active(1)).map(o=>{
    const yes=o.booked;
    const supply=o.days*(active(3)||b.calibration?120:180);
    return {key:"client"+o.id,image:o.image,title:o.name,desc:o.kind+" · "+o.when,tag:o.when,
      status:yes?"Confirmed":o.reason?"On hold":"Request",value:money(o.budget)+"/day",copy:o.copy,
      stats:[["Rental",o.id===5?"1 night":o.days+"d"],["Budget",money(o.budget)],["Supplies",money(supply)],["Gross",money(o.days*rate)]],
      body:<><div className="pair"><small>Rental slots</small><small>{bill.slots} / {bill.capacity} filled</small></div>
        <div className="meter">{Array.from({length:bill.capacity},(_,i)=><i key={i} className={i<bill.slots?"filled":!yes&&!o.reason&&i<bill.slots+o.days?"proposed":""}/>)}</div>
        {intro||<><p>{yes?"Booked for week close.":o.reason||<>Accepting adds <b>{money(o.days*rate-supply)}</b> after supplies.</>}</p>
        <button className="commit" disabled={!yes&&!!o.reason} onClick={()=>send("book",o.id)}>{yes?"Cancel booking":o.reason||"Accept booking · "+money(o.days*rate)}</button></>}</>};
  }):tab===1?team.map(([image,title,desc,price,copy],i)=>{
    const locked=i===0&&needsEngineer||i===1&&b.booked.includes(5);
    const done=i===3&&b.calibration>0;
    return {key:"team"+i,image,title,desc,tag:desc,copy,value:money(price),status:active(i)?"Active":done?"Aligned":i<2?"Weekly":"One time",
      stats:[["Cost",money(price)],["Term",i<2?"Weekly":"Once"],["Payroll",money(bill.payroll)],["Service",money(bill.service)]],
      body:intro||<><p>{locked?"Cancel the dependent session first.":done?b.calibration+" weeks of alignment left.":"Billed at week close. Staff stay on payroll until released."}</p>
        <button className="commit" disabled={done||locked} onClick={()=>send("team",i)}>{active(i)?i<2?"Release staff member":"Cancel service":i<2?"Hire · "+money(price)+" / week":"Book service · "+money(price)}</button></>};
  }):[bill,...b.history.slice(0,3)].map((h,i)=>({
    key:"week"+h.week,image:"Ledger"+(18-i),title:"Week "+h.week,tag:"Ridgeline",value:money(h.net),status:i?"Settled":"Forecast",
    desc:h.slots+" rental slots · "+money(h.income)+" gross",copy:"Studio statement · Excludes luxury collection upkeep.",
    stats:[["Slots",h.slots],["Revenue",money(h.income)],["Costs",money(h.income-h.net)],["Profit",money(h.net)]],
    body:<>{[["Room upkeep",h.rent],["Staff",h.payroll],["Supplies",h.supplies],["Service",h.service]].map(([k,v])=><p key={k} className="pair">{k}<b>{money(+v)}</b></p>)}{intro}</>
  }));
  const history=b.history;
  return <Gallery name="Ridgeline Studio" place={enabled?"Nashville, TN / Wealth":"Studio business preview"} back={back} total={[enabled?"Weekly net":"Sample net",money(bill.net)]}
    labels={["Bookings","Team & gear","Statement"]} tab={tab} onTab={choose} rows={rows} controls={controls}
    stats={[["Reputation",b.rep+"/100"],["Occupancy",Math.round(100*bill.slots/bill.capacity)+"%"],["Day rate",money(rate)],["Condition",b.condition+"%"]]}
    list={["Requests · Week "+s.week,"Staff & maintenance","Weekly statements"][tab]}
    footer={<><div className="pair"><small>Studio history</small>
    {history.length>0&&<p>Last {history.length} settled weeks · {money(history.reduce((a,h)=>a+h.net,0))} net · {Math.round(100*history.reduce((a,h)=>a+h.slots,0)/history.reduce((a,h)=>a+h.capacity,0))}% occupancy</p>}</div>
    {enabled&&<details><summary>Rental settings</summary><p>Clear bookings, staff and scheduled service before restoring your previous rental schedule.</p>{toggle}</details>}</>}/>;
}
