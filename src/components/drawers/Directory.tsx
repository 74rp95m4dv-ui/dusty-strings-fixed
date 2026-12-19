import { useState, useRef } from "react";
import { art } from "../../art";
import {
  PRODUCERS, STUDIOS, PRODUCER_THEMES, THEMES, getStudio,
  getProducerRelationship, fmtMoney as money, type GameState,
} from "../../gameLogic";
import { privateRoom, isPrivate, wealthFlow } from "../../gameSystems/wealth";
import { estimate, schedule, rent, cancelFee, producerQuote, roomRestriction } from "../../production";
import type { GameController } from "../../useGameState";

export function roomArt(s: GameState, id: string) {
  return art(isPrivate(id) ? "/wealth/"+wealthFlow(s.wealth).image+".png" : "/directory/"+id+".webp");
}

const kits: Record<string,string[]> = {
  guitar: ["earl","junebug","ray_lee","lila_h","jed","frank_l","dave_cobb"],
  broadcast: ["cassie_bloom","mama_reed","della","joe_h","grace"],
  deck: ["porch_house","shoals","ardent","don_was"],
  amp: ["clarence","otis_mae","roxy","rusty_t","lonesome","shooter"],
  keys: ["dottie","two_step","pres_hall","nora_v","rca_b","tbone"],
  tape: ["beau_hardin","silas_b","vance","dowd_mem","muddy"],
  radio: ["cyrus_tate","hank_prod","buddy_c","auggie"],
  pads: ["marigold","harlan","ramsey_k","jay_joyce"],
};
function producerArt(id: string) {
  const kit = Object.keys(kits).find(k => kits[k].includes(id)) || "desk";
  return art(["guitar","broadcast","deck"].includes(kit) ? "/wealth/"+kit+".png" : "/directory/"+kit+".webp");
}

type Props = Pick<GameController,"state"|"doUpdateProject"> & {
  rooms:boolean;
  ask:(message:string, action:()=>void)=>void;
};
export function Directory({state:s, rooms, ask, doUpdateProject}: Props) {
  const p = s.project!, r = p.production!;
  const active = rooms ? p.studioId : p.producerId;
  const [selected, select] = useState(active);
  const [search, query] = useState("");
  const [filter, narrow] = useState("All");
  const [order, sort] = useState("Price");
  const [detail, show] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const mine = privateRoom(s);
  const entries = rooms ? [...(mine ? [getStudio(mine)!] : []), ...STUDIOS] : PRODUCERS;
  const rows = entries.map(item => {
    const {id,tier,qB,bio} = item;
    const current = id===active;
    const name = id==="self" ? "Self-produced" : item.name;
    if ("city" in item) {
      const rate = current && r.reserved ? r.rate : rent(s,{...p,studioId:id});
      const lock = roomRestriction(s,id);
      return {id,name,tier,qB,bio,current,price:rate,lock,art:roomArt(s,id),caption:item.city,
        description:item.vibe,match:isPrivate(id),discount:0,
        tags:[!lock && "Open",tier<=1 ? "Local" : tier===2 ? "Regional" : "Iconic"]};
    }
    const quote = producerQuote(s,p,item);
    const rel = getProducerRelationship(id,s.producerWorkCounts);
    const themes = THEMES.filter(t => PRODUCER_THEMES[id]?.includes(t.id));
    const match = themes.some(t=>t.id===p.themeId);
    return {id,name,tier,qB,bio,current,price:quote.fee,art:producerArt(id),
      lock:current || quote.affordable ? "" : "Short by "+money(quote.due-s.money),
      caption:item.specialty,description:item.genres.join(" / "), match,
      discount:Math.round(rel.discountPct*100),
      tags:[...item.genres, (quote.affordable || current) && "Affordable", match && "Theme fit", rel.count>0 && "Past hires"]};
  });
  const filters = rooms ? ["All","Open","Local","Regional","Iconic"] : ["All","Affordable","Country","Blues","Past hires",...(p.themeId?["Theme fit"]:[])];
  const list = rows.filter(x => (filter==="All" || x.tags.includes(filter)) &&
    [x.name,x.caption,x.description,x.bio].join(" ").toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b)=> Number(b.current)-Number(a.current) ||
      (order==="Price" ? a.price-b.price : order==="Quality" ? b.qB-a.qB : a.name.localeCompare(b.name)));
  const x = list.find(row=>row.id===selected) ?? list[0] ?? rows.find(row=>row.current) ?? rows[0];
  const copy = rooms ? {...p,studioId:x.id,production:x.current ? r : {...r,reserved:0,rate:0}} : {...p,producerId:x.id};
  const forecast = estimate(s,copy);
  const baseline = x.current ? forecast : estimate(s,p);
  const slots = schedule({...s,project:copy}).cap;
  const originalSlots = schedule(s).cap;
  const rel = getProducerRelationship(x.id,s.producerWorkCounts);
  const themes = THEMES.filter(t=>PRODUCER_THEMES[x.id]?.includes(t.id));
  const quote = rooms ? null : producerQuote(s,p,PRODUCERS.find(a=>a.id===x.id)!);
  const penalty = rooms && !x.current ? cancelFee(p) : 0;
  const cash = quote ? quote.due : penalty;
  const change = forecast.cost-baseline.cost + (x.current ? 0 : quote ? quote.fee-quote.cash-quote.restore : penalty);
  const cost = money(x.price)+(rooms?"/wk":"");
  const action = rooms ? "Book studio" : x.id==="self" ? "Self-produce" : "Hire producer";
  const amount = money(Math.abs(cash))+(cash<0?" cash back":" cash now");
  function confirm() {
    if (rooms) ask("Switch to "+x.name+" for "+cost+"? "+(r.reserved?"Cancelling your reservation costs "+money(penalty)+".":"Rent is charged during recording."),
      ()=>doUpdateProject({studioId:x.id}));
    else ask(x.name+" · "+cost+" fee · "+amount+". Producer fees are final once work begins.",
      ()=>doUpdateProject({producerId:x.id}));
  }
  function open(id: string) {
    select(id);
    show(true);
    if (window.matchMedia("(max-width: 800px)").matches) top.current?.closest(".dsx")?.scrollTo(0,0);
  }
  const suffix = rooms ? "studios" : "producers";
  return <div ref={top} className={"directory"+(detail?" inspecting":"")}>
    <div className="profile" aria-live="polite">
      <button className="return" onClick={()=>{show(false); top.current?.closest(".dsx")?.scrollTo(0,0)}}>‹ Browse {suffix}</button>
      <div className="stage">
        <small>{isPrivate(x.id)?"Your studio":(rooms?["Home","Local","Regional","Legendary","Flagship"]:["Independent","Local","Regional","Veteran","Elite"])[x.tier]} / {String(x.tier).padStart(2,"0")}</small>
        <img src={x.art} alt={rooms?x.name+" cutaway":""}/>
        {x.current && <small className="stamp">On project</small>}
      </div>
      <div className="sheet">
        <small>{x.caption} · {x.description}</small>
        <h2>{x.name}</h2>
        <p>{x.bio}</p>
        {rooms && isPrivate(x.id) && <p>{7-(s.wealth?.days??0)} personal days per week · Manage rentals in Wealth</p>}
        {!rooms && x.id!=="self" && <>
          {themes.length>0 && <p><b>{x.match?"Theme fit +0.35":"Best themes"}</b> · {themes.map(t=>t.name).join(", ")}</p>}
          <p>{rel.label || (rel.count ? "Returning collaborator" : "First collaboration")} · {rel.count} past projects
            {rel.tier>0 && " · "+x.discount+"% off · +"+rel.qBonus+" quality"}
            {rel.tier<3 && " · Next perk at "+[2,5,10][rel.tier]}</p>
        </>}
        <div className="figures">
          <div><small>{rooms?"Weekly":"Fee"}</small>{money(x.price)}</div>
          <div><small>Quality</small>+{x.qB}</div>
          <div><small>Slots</small>{slots!==originalSlots && originalSlots+" → "}{slots}</div>
          <div><small>Weeks est.</small>{forecast.weeks!==baseline.weeks && baseline.weeks+" → "}{forecast.weeks}</div>
        </div>
        <p>Remaining sessions · {money(forecast.cost)} est.{!x.current && <b> · {change===0?"Same total":money(Math.abs(change))+(change<0?" less":" more")+" overall"}</b>}</p>
        {quote && !x.current && <p>{r.hired ? "Previous fee is final · " : ""}
          {quote.cash>0 && "Cash credit "+money(quote.cash)+" · "}
          {quote.restore>0 && "Returned to label fund "+money(quote.restore)+" · "}
          {quote.label>0 && "Label pays "+money(quote.label)+" · "}{amount}</p>}
        {rooms && !!r.reserved && <p>{x.current ? r.reserved+" weeks reserved" : "Cancellation fee "+money(penalty)}</p>}
        <button className="commit" disabled={x.current || !!x.lock} onClick={confirm}>
          {x.current ? rooms?"Current studio":"Current producer" : x.lock || action+" · "+cost}
        </button>
        {rooms && x.price>0 && !x.lock && !r.reserved && <p>Reserve 2 or 4 weeks at 10% off in Budget &amp; direction.</p>}
      </div>
    </div>
    <div className="catalog">
      <div className="find">
        <input type="search" aria-label={"Search "+suffix} placeholder={rooms?"Find a room or city":"Find a name or specialty"} value={search} onChange={e=>query(e.target.value)}/>
        <select aria-label="Sort by" value={order} onChange={e=>sort(e.target.value)}>
          <option>Price</option><option>Quality</option><option>Name</option>
        </select>
      </div>
      <div className="filters">{filters.map(t=><button key={t} aria-pressed={filter===t} onClick={()=>narrow(t)}>{t}</button>)}</div>
      <small>{list.length} {list.length===1?suffix.slice(0,-1):suffix} · {rooms?"Weekly rent":"One-time fee"}</small>
      <div className="results">
        {list.map(row=><button key={row.id} aria-pressed={row.id===x.id} onClick={()=>open(row.id)}>
          <img src={row.art} alt="" loading="lazy"/>
          <span><strong>{row.name}</strong><span>{row.caption}</span></span>
          <span>{money(row.price)}{rooms?"/wk":""}<span>{row.current?"On project":row.lock ? rooms?"Locked":row.lock : row.match ? rooms?"Owned":"Theme fit" : row.discount ? row.discount+"% off" : "+"+row.qB+" quality"}</span></span>
        </button>)}
        {!list.length && <button onClick={()=>{query(""); narrow("All")}}>No matches · Clear filters</button>}
      </div>
    </div>
  </div>;
}
