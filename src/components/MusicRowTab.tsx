import { Inspect } from "./Scene";
import { useRef, useState, type ReactNode } from "react";
import { art } from "../art";
import { FEATURES, fmtMoney as money } from "../gameLogic";
import type { GameController } from "../useGameState";
import { calls, demoFee, rowSlots, rowIncome, staffDraw, staffReason, targets, writers, type Composition, type RowAction } from "../gameSystems/musicRow";

const tabs=["Songwriting","Publishing","Session work"];
const pictures:Record<string,string>={
  Notebook:"row/Notebook.png",Demo:"row/Demo.png",Writing:"row/Writing.png",Pitch:"row/Pitch.png",Vocals:"row/Session.png",Guitar:"wealth/guitar.png",
  Keys:"directory/keys.webp",Radio:"directory/radio.webp",Tape:"directory/tape.webp",
  Deck:"wealth/deck.png",Mic:"wealth/broadcast.png"
};
const picture=(key:string)=>art("/"+pictures[key]);
type Entry={
  key:string; name:string; subtitle:string; image:string; tag:string; note:string; order:number;
  song?:Composition; job?:ReturnType<typeof calls>[number];
};
type Props=Pick<GameController,"state"|"doRow">;
const author=(x:Composition)=>FEATURES.find(f=>f.id===x.writer)?.name;
const required=(x:Composition)=>x.writer?2:3;

export default function MusicRowTab({state:s,doRow}:Props){
  const r=s.musicRow!;
  const [tab,setTab]=useState(0),[filter,narrow]=useState("All"),[search,query]=useState(""),[sort,order]=useState("Featured");
  const [selected,select]=useState(""),[detail,show]=useState(false),[choice,choose]=useState("");
  const [title,name]=useState(""),[writer,partner]=useState("");
  const [confirm,review]=useState("");
  const top=useRef<HTMLDivElement>(null);
  const slots=rowSlots(s), fee=demoFee(s), pub=s.currentPublishing, deal=r.contract;
  const list:Entry[]=[];
  if(tab===2){
    for(const job of calls(s))list.push({
      key:"job"+job.id,name:job.name,subtitle:job.room.name+" · "+job.room.city.split(",")[0],
      image:job.id===4?"Radio":job.id===2?"Mic":job.type,tag:job.booked?"Booked":job.type,
      note:job.locked?"Locked":money(job.fee),order:job.fee,job
    });
  }else{
    for(const x of r.songs){
      if(tab===1 && ["Draft","Written","Vault"].includes(x.stage))continue;
      const who=author(x), original=x.title==="County Line";
      list.push({key:"song"+x.id,name:x.title,song:x,order:who?50:100,
        subtitle:tab===1 && x.artist && x.stage!=="Available" ? x.artist+" · "+(x.record||"Artist") : who?"With "+who:"Solo · "+s.genre,
        image:tab===1?(x.stage==="Released"?"Deck":original?"Pitch":"Demo"):original?"Writing":x.title==="Cold Coffee"?"Keys":x.title==="River Road"?"Deck":x.writer?"Notebook":x.passes?"Tape":"Guitar",
        tag:tab===1?x.stage:x.writer?"Co-write":"Solo",
        note:x.stage==="Draft"?x.passes+" of "+required(x):tab===1 && x.due?"Week "+x.due:x.stage==="Released"?money(x.royalties):tab===1?(x.stage==="Available"?"Pitch":"Revisit"):x.stage
      });
    }
    if(tab===0)list.push({key:"new",name:"New song",subtitle:"Solo or co-write",image:"Notebook",tag:"New",note:"+",order:0});
    else list.push({key:"deal",name:pub?.publisherName??"Cedar House Music",subtitle:pub?"Current publisher":"Staff writer offer",image:"Notebook",tag:"Deal",note:pub&&!deal?pub.weeksLeft+" wk":money(deal?.draw??staffDraw(s))+"/wk",order:0});
  }
  const filters=["All",...new Set(list.filter(e=>e.key!=="new").map(e=>e.tag))];
  const availability=slots+" slot"+(slots===1?"":"s")+" free · "+Math.floor(s.energy)+" energy";
  const visible=list.filter(e=>(filter==="All"||filter===e.tag)&&[e.name,e.subtitle,e.job?.client.name,e.tag].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  if(sort==="Name")visible.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==="Highest fee"||sort==="My share")visible.sort((a,b)=>b.order-a.order);
  const entry=visible.find(v=>v.key===selected)??visible[0]??list[0];
  const x=entry.song,j=entry.job;
  function scroll(){top.current?.closest(".ds-content")?.scrollTo(0,0)}
  function reset(){query("");narrow("All");order("Featured");review("");choose("")}
  function open(key:string){select(key);show(true);review("");choose("");if(innerWidth<=800)scroll()}
  function go(i:number,key=""){reset();setTab(i);select(key);show(!!key);scroll()}
  function act(action:RowAction){
    reset();select(entry.key);doRow(action);
  }
  function button(label:string,action:RowAction,energy=0,cost=0,reason=""){
    const block=reason||(energy&&!slots?"No open slots this week":energy>s.energy?"Needs "+energy+" energy":cost>0&&s.money<cost?"Short by "+money(cost-s.money):"");
    return <button className="commit" disabled={!!block} onClick={()=>act(action)}>{block||label}</button>;
  }
  function figures(...fields:[string,ReactNode][]){
    return <div className="figures">{fields.map(([k,v])=><div key={k}><small>{k}</small>{v}</div>)}</div>
  }
  function toVault(song:Composition){
    const ask=confirm===entry.key;
    return <button className="under" onClick={()=>ask?act({kind:"vault",id:song.id}):review(entry.key)}>
      {ask?"Confirm · Remove from pitches and send to vault":"Keep for my record · Send to Studio vault ↗"}</button>
  }
  function writing(song:Composition){
    const co=author(song),energy=co?8:6,draft=song.stage==="Draft",ready=song.stage==="Written";
    const pass=song.passes+1,last=pass===required(song);
    return <>
      <small>{s.genre} · {draft?"Writing pass "+pass+" of "+required(song):song.stage}</small>
      <h2>{song.title}</h2>
      <p>{song.result || (co?co+" brought a melody to the room. Bring the first verse and split the credit equally.":"Start with a verse, build the hook and give the lyric one last rewrite.")}</p>
      {figures(["My share",co?"50%":"100%"],["Writers",co?2:1],["Energy",draft?energy:ready?4:"—"],["Time",draft||ready?"1 slot":"—"])}
      <p><b>{entry.subtitle}</b></p>
      {draft?<><p>{last?"Finish the lyric and decide who should record it.":"Work on the "+(pass===1?"first verse.":"chorus.")}</p>
        {button(last?co?"Finish co-write":"Finish song":pass===1?"Write first verse":"Write the chorus",{kind:"write",id:song.id},energy)}</>:
        ready?<><p>Record a demo to pitch this song. Each of your first five paid sessions lowers demo costs.</p>
          {button("Record demo · "+money(fee),{kind:"demo",id:song.id},4,fee)}{toVault(song)}</>:
        song.stage==="Vault"?<p>Reserved for your own recording. Find it under Studio → Songs → Vault until you use it.</p>:
        <button className="commit" onClick={()=>go(1,entry.key)}>View in Publishing ↗</button>}
    </>
  }
  function publishing(song:Composition){
    const pool=targets(s,song),target=pool.find(t=>t.name===choice)??pool[0];
    const stages=["Demo","Pitched","On hold","Cut","Released"];
    return <>
      <small>{pub?.publisherName||"Independent"} · {s.genre}</small><h2>{song.title}</h2>
      <p>{song.result}</p>
      <div className="row-steps">{stages.map(t=><span key={t} className={(song.stage==="Available"?"Demo":song.stage)===t?"active":""}>{t}</span>)}</div>
      {figures(["Writer share",song.writer?"50%":"100%"],["Status",song.stage],["Review",song.due?"Wk "+song.due:"—"],["Gross",money(song.royalties)])}
      <p><b>{author(song)?"With "+author(song)+" · 50/50 split":"Sole writer"}</b></p>
      {song.stage==="Available" && <>
        <label>Pitch to an artist
          <select value={target?.name??""} onChange={e=>choose(e.target.value)}>
            {pool.map(t=><option key={t.name}>{t.name}</option>)}
          </select>
        </label>
        {target && <p>{target.label} · {Math.round(target.fame)} fame · Album due week {target.next}. Higher fame makes placement harder.</p>}
        {button("Send demo · 3 energy · 1 slot",{kind:"pitch",id:song.id,artist:target?.name},3,0,target?"":"No open briefs")}
        {toVault(song)}</>}
      {song.stage==="On hold" && <><p>Wait for the full review to give the song its best chance. An early decision comes next week but is more likely to be a pass.</p>
        {button("Ask "+song.artist+" for a decision",{kind:"ask",id:song.id},0,0,song.due!<=s.week+1?"Decision next week":"")}</>}
      {song.stage==="Shelved"&&<>{button("Make available to pitch again",{kind:"retry",id:song.id})}{toVault(song)}</>}
      {song.stage==="Released"&&<p>Gross reflects your writing share before label and publishing deductions. {s.finance?"Net royalties settle through Office receivables.":"Net royalties settle weekly."}</p>}
      {song.stage==="Cut"&&<p>A recorded song can still miss the final track list.</p>}
      {song.stage==="Pitched"&&<p>One artist at a time. Paid sessions improve your chances of getting a hold.</p>}
    </>
  }
  function contract(){
    return <>
      <small>Publishing · {pub?"Signed":"Staff writer offer"}</small><h2>{entry.name}</h2>
      <p>{pub?"Your publishing agreement covers your own releases and outside cuts.":"Cedar House offers a weekly draw against future royalties. Finish 12 full song credits in 52 weeks to qualify for immediate renewal."}</p>
      {figures(["My share",pub?Math.round(pub.artistSplit*100)+"%":"75%"],["Weekly draw",money(deal?.draw??(pub?0:staffDraw(s)))],["Weeks",pub?.weeksLeft??52],["Credits",deal?deal.credits+"/12":pub?"—":"12"])}
      {pub?<><p><b>{money(pub.advance-pub.advanceRecouped)} unrecouped · {money(pub.advance)} advanced</b></p>
        {deal&&<p>New solo songs count once and co-writes count half. Missing the target delays renewal by 26 weeks.</p>}</>:
      <><p>Keep 75% of publishing after label deductions. Royalties repay draws first. Solo songs count once, co-writes count half. Missing the target delays renewal by 26 weeks.</p>
        {confirm==="deal"?<><p>Signing replaces outstanding publishing offers in Office.</p>{button("Confirm 52-week agreement",{kind:"sign"})}<button className="under" onClick={()=>review("")}>Cancel</button></>:
        <button className="commit" disabled={!!staffReason(s)} onClick={()=>review("deal")}>{staffReason(s)||"Review agreement"}</button>}</>}
      {r.songs.every(x=>["Draft","Written","Vault"].includes(x.stage))&&<button className="under" onClick={()=>go(0)}>Record a demo in Songwriting to start pitching ↗</button>}
    </>
  }
  const duplicate=!title.trim()||r.songs.some(x=>x.title.toLowerCase()===title.trim().toLowerCase());
  return <div ref={top} className="dsx Team music-row"><section className="work">
    <div className="booking-head"><div><small>{s.city} / {pub?.publisherName??"Independent"}</small><h1>Music Row</h1></div>
      <div><small>Cash on hand</small><strong>{money(s.money)}</strong></div></div>
    <div className="booking-nav">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>go(i)}>{t}</button>)}</div>
    <div className={"directory"+(detail?" inspecting":"")}>
      <div className="profile">
        <button className="return" onClick={()=>{show(false);scroll()}}>‹ Browse {tabs[tab].toLowerCase()}</button>
        <div className="stage"><small>{["Writing room","Music publisher","Studio call"][tab]} / {String(list.indexOf(entry)+1).padStart(2,"0")}</small>
          <img src={picture(entry.image)} alt=""/><Inspect src={picture(entry.image)} title={entry.name}/><small className="stamp">{entry.tag}</small></div>
        <div className="sheet">
          {j?<><small>{j.time} · {j.hours} hours</small><h2>{j.name}</h2>
            <p>{j.client.name} · {j.description}</p>
            {figures(["Session fee",money(j.fee)],["Duration",j.hours+" hrs"],["Energy",j.energy],["Time","1 slot"])}
            <p><b>{entry.subtitle}</b></p><p>Paid at week close. No writing share. Repeat calls pay 5% more per session, up to 25%.</p>
            {button("Accept session · "+money(j.fee),{kind:"book",id:j.id},j.energy,0,j.booked?"Booked · "+money(j.fee)+" due":j.locked?"Complete three sessions first":"")}</>:
          x?tab===0?writing(x):publishing(x):tab===1?contract():<>
            <small>Start a composition</small><h2>New song</h2>
            <label>Song title<input value={title} maxLength={56} onChange={e=>name(e.target.value)} placeholder="Working title"/></label>
            <label>Writing partner<select value={writer} onChange={e=>partner(e.target.value)}><option value="">Solo · 100% share</option>
              {writers(s).map(w=><option key={w.id} value={w.id}>{w.name} · 50% share</option>)}</select></label>
            <p>{writer?"Two passes · 8 energy each · Better pitch odds":"Three passes · 6 energy each"}</p>
            <button className="commit" disabled={duplicate||r.songs.filter(t=>t.stage==="Draft").length>=8}
              onClick={()=>{const id=1+Math.max(0,...r.songs.map(t=>t.id));act({kind:"new",title,writer});select("song"+id);name("")}}>
              {duplicate&&title.trim()?"Title already used":r.songs.filter(t=>t.stage==="Draft").length>=8?"Finish an open draft first":"Start a draft"}</button></>}
        </div>
      </div>
      <div className="catalog">
        <div className="find"><input type="search" aria-label="Search Music Row" placeholder={["Find a song or co-writer","Find a title or publisher","Find a session or studio"][tab]} value={search} onChange={e=>{query(e.target.value);review("")}}/>
          <select aria-label="Sort by" value={sort} onChange={e=>order(e.target.value)}><option>Featured</option><option>Name</option><option>{tab===2?"Highest fee":"My share"}</option></select></div>
        <div className="filters">{filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>{narrow(f);review("")}}>{f}</button>)}
          {tab===0&&<button onClick={()=>{reset();open("new")}}>+ New song</button>}</div>
        <small>{["Writing notebook","Publisher desk","Calls this week"][tab]} · {availability}</small>
        <div className="results">{visible.filter(e=>e.key!=="new"||!!search).map(e=><button key={e.key} aria-pressed={e.key===entry.key} onClick={()=>open(e.key)}>
          <img src={picture(e.image)} alt=""/><span><strong>{e.name}</strong><span>{e.subtitle}</span></span><span>{e.note}<span>{e.tag}</span></span></button>)}
          {!visible.length&&<button onClick={reset}>No matches · Clear filters</button>}</div>
      </div>
    </div>
    <div className="row-history"><small>{detail && <span className="row-mobile">{availability} · </span>}{money(rowIncome(s))} due at week close</small>
      <p>Two Music Row slots per week. Each takes a day on your calendar and can reduce recording time.</p>
      <details><summary>Work history · {r.sessions} paid sessions · {money(r.fees)} earned</summary>
        {r.history.map((h,i)=><p key={i}><b>Week {h.week}</b> · {h.text}</p>)}</details>
    </div>
  </section></div>
}
