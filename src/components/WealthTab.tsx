import { useState, useEffect, useRef } from "react";
import { StudioBusiness } from "./StudioBusiness";
import { art } from "../art";
import { fmtMoney as money } from "../gameLogic";
import type { GameController } from "../useGameState";
import { collection, emptyWealth, isPrivate, rooms, studioPlan, wealthFlow, type Room, type WealthAction } from "../gameSystems/wealth";

type Choice={title:string;image?:string;copy?:string;button?:string;action?:WealthAction};
const asset=(name:string)=>art("/wealth/"+name+".png");

export default function WealthTab({state:s,doWealth}:Pick<GameController,"state"|"doWealth">){
  const w=s.wealth??emptyWealth();
  const built=!!w.rooms.length;
  const [selected,setRooms]=useState<Room[]>(built?w.rooms:["shell","analog","lounge"]);
  const [days,setDays]=useState(built?w.days:4);
  const [business,open]=useState(false);
  const managed=!!w.business?.managed;
  useEffect(()=>{if(built)setDays(w.days)},[built,w.days,business]);
  const [shop,setShop]=useState(false);
  const [choice,choose]=useState<Choice>();
  const dialog=useRef<HTMLDialogElement>(null);
  const flow=wealthFlow(w);
  const plan=studioPlan(selected,days,w.owned.includes("deck"));
  const cost=plan.cost-flow.cost;
  const personal=isPrivate(s.project?.studioId);
  const changed=!managed&&days!==w.days;
  const maxDays=personal?6:7;
  const reschedule=()=>{doWealth({kind:"schedule",days});setRooms(w.rooms)};
  const label=cost>0?(built?"Build upgrades":"Build studio"):changed?"Save rental schedule":"Studio ready";
  const reset=()=>{setRooms(built?w.rooms:["shell","analog","lounge"]);setDays(built?w.days:4)};
  useEffect(()=>{if(choice) dialog.current?.showModal()},[choice]);
  function build(){
    if(!cost){reschedule();return}
    choose({title:built?"Upgrade Ridgeline":"Build Ridgeline",button:"Confirm build",
      copy:"Spend "+money(cost)+" and keep "+money(s.money-cost)+" in cash. Construction is permanent. The studio costs "+money(plan.upkeep)+" per week. "+(managed?"Manage client rates under Studio business.":days+" rental days will bring in "+money(plan.income)+" per week."),
      action:{kind:"build",days,rooms:selected}});
  }
  function deal(item:typeof collection[number]){
    const sell=w.owned.includes(item.id);
    const offer=Math.floor(item.price*.8);
    choose({title:item.name,image:item.id,button:sell?"Sell item":"Buy item",
      copy:(sell?"Resell for "+money(offer)+" (80% of cost) and remove "+money(item.weekly)+" in weekly upkeep.":"Spend "+money(item.price)+" now and add "+money(item.weekly)+" in weekly upkeep.")+
        " Cash afterward · "+money(s.money+(sell?offer:-item.price)),
      action:{kind:sell?"sell":"buy",id:item.id}});
  }
  if(business)return <StudioBusiness s={s} act={doWealth} back={()=>open(false)}/>;
  return <div className="wealth">
    <header>
      <div className="ws-row"><div className="ws-logo"><span className="ws-star">✦</span> Dusty Strings</div><small className="ws-crumb">Wealth &nbsp; / &nbsp; Nashville</small></div>
      <div className="ws-funds">
        <div className="ws-wide"><small>Asset value</small><b>{money(flow.cost+flow.resale)}</b></div>
        <div className="ws-cost"><small>Weekly upkeep</small><b>{money(flow.totalUpkeep)}</b></div>
        <div><small>Available cash</small><b className="ws-green">{money(s.money)}</b></div>
      </div>
    </header>
    <nav aria-label="Wealth">
      <button className={!shop?"ws-active":""} aria-pressed={!shop} onClick={()=>setShop(false)}>Studio builder</button>
      <button onClick={()=>open(true)}>Studio business</button>
      <button className={shop?"ws-active":""} aria-pressed={shop} onClick={()=>setShop(true)}>Luxury purchases</button>
    </nav>
    <div className="ws-between ws-title">
      <div><h1>{shop?"Private collection":"Ridgeline Studios"}</h1>
      <p>{shop?w.owned.length+" of "+collection.length+" owned · "+money(flow.collectionUpkeep)+" weekly upkeep · "+money(flow.resale)+" resale value":
        "Music Row, Nashville · "+(built?"Owner-operated studio":"New construction")+" · "+(selected.includes("piano")?"2,650":"1,850")+" sq ft"}</p></div>
      {!shop && <button className="ws-plain" onClick={reset}>↻ Reset preview</button>}
    </div>
    {shop?<div className="ws-goods">{collection.map(item=>{
      const own=w.owned.includes(item.id);
      return <section className="ws-panel ws-item" key={item.id}>
        <button className="ws-showroom" aria-label={"Inspect "+item.name} onClick={()=>choose({title:item.name,image:item.id})}>
          <span className="ws-tag">{own?"✓ Owned":item.kind}</span>
          <img src={asset(item.id)} alt={item.name}/>
        </button>
        <div className="ws-desc"><h2>{item.name}</h2><p>{item.info}</p>
          <div className="ws-between"><strong>{money(own?item.price*.8:item.price)}</strong><span className="ws-figure">{money(item.weekly)} / week</span></div>
          <button className={(own?"ws-plain":"ws-btn")+" ws-full"} disabled={!own&&s.money<item.price} onClick={()=>deal(item)}>
            {own?"Review resale →":s.money<item.price?"Short by "+money(item.price-s.money):"Review purchase →"}
          </button>
        </div>
      </section>
    })}</div>:
    <div className="ws-grid">
      <section className="ws-panel ws-visual">
        <div className="ws-scene">
          <small>{cost||changed?"Design preview":"Your studio"}　/　Tier {plan.tier}</small>
          <button className="ws-expand" aria-label="Enlarge studio" onClick={()=>choose({title:"Ridgeline Studios",image:plan.image})}>⛶</button>
          <img src={asset(plan.image)} alt="Ridgeline Studios cutaway"/>
        </div>
        {managed?<p>Managed bookings · {w.days} rental days · {money(flow.income)} booked this week</p>:<div className="ws-summary" aria-live="polite">
          <div><small>Rent / week</small><strong>{money(plan.income)}</strong></div>
          <div><small>Upkeep / week</small><strong>{money(plan.upkeep)}</strong></div>
          <div><small>Studio net</small><strong className={plan.net<0?"ws-error":"ws-green"}>{money(plan.net)}</strong></div>
        </div>}
      </section>
      <section className="ws-panel ws-build">
        <small className="ws-tag">Build sheet　/　01</small><h2>Configure your studio</h2>
        {rooms.map(r=>{
          const owned=w.rooms.includes(r.id);
          const locked=owned||r.id==="shell";
          const on=selected.includes(r.id);
          return <button key={r.id} className={"ws-option"+(locked?" ws-fixed":"")} aria-pressed={on} disabled={locked}
            onClick={()=>setRooms(on?selected.filter(x=>x!==r.id):[...selected,r.id])}>
            <span className="ws-check">{on?"✓":""}</span><span><b>{r.name}</b><em>{r.info}</em></span>
            <span className={"ws-figure "+(owned?"ws-green":"ws-gold")}>{owned?"Built":money(r.price)}</span>
          </button>
        })}
        {managed?<button className="ws-link" onClick={()=>open(true)}>Manage sessions in Studio business →</button>:<div className="ws-days">
          <div className="ws-between"><label htmlFor="rentalDays">Rent to other artists</label><span className="ws-figure ws-gold">{days} {days===1?"day":"days"} / wk</span></div>
          <input id="rentalDays" type="range" min="0" max={maxDays} value={days} onChange={e=>setDays(+e.target.value)}/>
          <p>{7-days} personal {days===6?"day":"days"} · {money(plan.rate)} per rental day</p>
          {personal && <p>Your current project needs at least one personal day.</p>}
          {built&&changed&&cost>0&&<button className="ws-link" onClick={reschedule}>Save rental days without upgrades</button>}
        </div>}
        <div className="ws-between ws-due"><small>{built?"Upgrade cost":"Total build cost"}</small><strong>{money(cost)}</strong></div>
        <button className="ws-btn ws-full" disabled={(!cost&&!changed)||(cost>0&&s.money<cost)} onClick={build}>
          {cost>0&&s.money<cost?"Short by "+money(cost-s.money):label}
        </button>
      </section>
    </div>}
    <div className="ws-bottom">
      <p><b>Current weekly cash flow</b>　{money(flow.income)} rent − {money(flow.totalUpkeep)} upkeep = <strong className={flow.net<0?"ws-error":"ws-green"}>{money(flow.net)}</strong></p>
      {built && <p>Lifetime rent {money(w.receipts)} · Total studio and collection upkeep {money(w.expenses)}</p>}
      {!shop && <p>Ridgeline is rent-free for your own projects. Leave a personal day open to use it for new records, or switch rooms in Studio → Team. Each rental day reserves one day of the week.</p>}
    </div>
    <dialog ref={dialog} className={choice?.image&&!choice.action?"ws-big":""} aria-labelledby="wealthTitle" onClose={()=>choose(undefined)}>
      <div className="ws-between"><small className="ws-tag">Dusty Strings　/　Wealth</small><button className="ws-x" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <h2 id="wealthTitle">{choice?.title}</h2>
      {choice?.image&&<img src={asset(choice.image)} alt={choice.title}/>}
      {choice?.copy&&<p>{choice.copy}</p>}
      {choice?.action&&<div className="ws-actions"><button className="ws-plain" onClick={()=>dialog.current?.close()}>Cancel</button>
        <button className="ws-btn" onClick={()=>{if(choice.action)doWealth(choice.action);dialog.current?.close()}}>{choice.button}</button>
      </div>}
    </dialog>
  </div>
}
