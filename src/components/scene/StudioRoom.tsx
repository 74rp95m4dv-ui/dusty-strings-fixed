import {useEffect,useRef,useState} from "react";
import {getProjectPipelineStage,getStudio,fmtMoney,type GameState} from "../../gameLogic";
import {micQuote,type StudioAction} from "../../gameSystems/studioGear";
import type {Station,mountRoom} from "./ControlRoom";
import "./room.css";

type Props={state:GameState; doStudioGear:(a:StudioAction)=>void; open?:()=>void};
export default function StudioRoom({state:s,doStudioGear:act,open}:Props){
  const canvas=useRef<HTMLCanvasElement>(null);
  const room=useRef<ReturnType<typeof mountRoom>>();
  const [focus,setFocus]=useState<Station>();
  const [confirm,setConfirm]=useState<StudioAction>();
  const [running,setRunning]=useState(false);
  const [silent,setSilent]=useState(true);
  const [flat,setFlat]=useState(false);
  const p=s.project, studio=getStudio(p?.studioId??"home_studio");
  const tier=studio?.tier??0,garage=studio?.id==="garage",digital=s.currentYear>=2005;
  const stage=p?getProjectPipelineStage(p):undefined;
  const q=p?micQuote(s,p):null;
  const ribbon=!!q?.live||!!(p?.trackedBonus&&p.trackedBonus>=.25);
  const title=p?.tracks[0]?.name||p?.title||s.artistName;
  const rolling=running||stage==="recording";
  const transport=useRef(rolling);
  useEffect(()=>{transport.current=rolling;room.current?.run(rolling)},[rolling]);
  const costDue=confirm==="rent"?q?.rent??0:(q?.service??0)+(confirm==="buy"?q?.buy??0:0);
  const owned=s.studioKit?.ribbon;
  const locked=stage!=="writing"&&stage!=="recording";
  useEffect(()=>{
    if(flat)return;
    let dead=false;
    const still=document.documentElement.classList.contains("still-room")||matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./ControlRoom").then(({mountRoom})=>{
      if(dead||!canvas.current)return;
      room.current=mountRoom(canvas.current,{tier,garage,digital,ribbon,rolling:transport.current,title},still);
      room.current.focus(focus);
    }).catch(()=>{if(!dead)setFlat(true)});
    return ()=>{dead=true;room.current?.dispose();room.current=undefined};
  },[tier,garage,digital,ribbon,title,flat]);
  useEffect(()=>{room.current?.focus(focus);setConfirm(undefined)},[focus,p?.studioId]);
  useEffect(()=>{
    if(silent||!window.AudioContext)return;
    const ctx=new AudioContext();
    const hum=ctx.createOscillator(),gain=ctx.createGain();
    hum.frequency.value=60;gain.gain.value=.021;hum.connect(gain).connect(ctx.destination);hum.start();
    const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const samples=buf.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*(.018+.005*Math.sin(i/5300));
    const hiss=ctx.createBufferSource();hiss.buffer=buf;hiss.loop=true;
    const filter=ctx.createBiquadFilter();filter.frequency.value=rolling?3800:550;
    hiss.connect(filter).connect(ctx.destination);hiss.start();
    const click=ctx.createGain();click.gain.setValueAtTime(7,ctx.currentTime);click.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.07);
    hiss.connect(click).connect(ctx.destination);
    const pause=()=>{if(document.hidden)void ctx.suspend();else void ctx.resume()};
    document.addEventListener("visibilitychange",pause);
    return ()=>{document.removeEventListener("visibilitychange",pause);void ctx.close()};
  },[silent,rolling]);
  function jump(selector:string){
    const el=canvas.current?.closest(".drawer")?.querySelector<HTMLElement>(selector);
    if(el instanceof HTMLDetailsElement)el.open=true;
    el?.scrollIntoView({block:"start"});
  }
  const stations=[["tape","Tape deck"],["desk","Console"],["mic","Vocal mic"]] as const;
  return <section className="soundroom" aria-label="Control room">
    <header><strong>{studio?.name}</strong><span>{s.currentYear} · {digital?"Digital":"Analog"}</span>
      <button aria-pressed={!silent} onClick={()=>setSilent(!silent)}>Sound {silent?"off":"on"}</button>
    </header>
    <div className="soundview">
      {flat?<img alt="Studio control room" src={garage?"/honky/studio-garage.jpg":tier>=2?"/honky/studio-pro.jpg":"/honky/studio-home.jpg"}/>:<canvas ref={canvas} aria-hidden="true"/>}
      {focus?<button aria-label="Return to full room" onClick={()=>setFocus(undefined)}/>:stations.map(([k,v])=><button key={k} aria-label={"Inspect "+v} onClick={()=>setFocus(k)}/>)}
    </div>
    <nav aria-label="Studio equipment">{stations.map(([k,v])=><button key={k} aria-pressed={focus===k} onClick={()=>setFocus(focus===k?undefined:k)}>{v}</button>)}</nav>
    {(open||focus||s.studioKit&&stage==="recording"&&!p?.takeChosen)&&<div className="take-sheet">
      {focus==="tape"&&<><p>{title} · {rolling?"Tape rolling":"Transport stopped"}</p>
        {stage!=="recording"&&<button onClick={()=>setRunning(!running)}>{running?"Stop":"Test transport"}</button>}
        {!open&&<button onClick={()=>jump(".studio-forecast")}>Session sheet</button>}</>}
      {focus==="desk"&&!open&&<><button onClick={()=>jump(".studio-project-setup")}>Change studio / producer</button><button onClick={()=>jump(".studio-track-workspace")}>Work on tracks</button></>}
      {focus==="mic"&&(!s.studioKit||!p)&&<p>{p?"Open your tracks to set the vocal direction.":"Start a project to set up the vocal chain."}</p>}
      {focus==="mic"&&!open&&<button onClick={()=>jump(".studio-track-workspace")}>Track settings</button>}
      {focus==="mic"&&s.studioKit&&p&&q&&<>
        <p>{q.included?"Matched mic supplied by the studio.":locked?"Vocals printed to tape.":(q.live?"Ribbon selected. ":"House mic selected. ")+"Ribbon adds 0.25 to recording quality out of 10. One fee per completed recording pass."}</p>
        {!locked&&!q.included&&<>
          {q.live?<button onClick={()=>act("house")}>House mic · free</button>:<button onClick={()=>setConfirm(owned?"use":"rent")}>{owned?"Use ribbon · "+fmtMoney(q.service):"Rent · "+fmtMoney(q.rent)}</button>}
          {!owned&&<button onClick={()=>setConfirm("buy")}>Buy · {fmtMoney(q.buy)}</button>}
        </>}
        {owned&&<button onClick={()=>setConfirm("sell")}>Trade in · {fmtMoney(q.resale)}</button>}
        {confirm&&<div role="group" aria-label="Confirm microphone choice">
          {confirm==="sell"?<p>Return the ribbon for {fmtMoney(q.resale)}. Recorded takes stay intact.</p>:<p>{confirm==="buy"?fmtMoney(q.buy)+" now plus ":""}{fmtMoney(confirm==="rent"?q.rent:q.service)} {confirm==="rent"?"rental":"maintenance"} on the recording pass. Cash after both charges before other bills · {fmtMoney(s.money-(confirm==="buy"?q.buy:0)-(confirm==="rent"?q.rent:q.service))}. {s.money-costDue<s.weeklyExpenses?"Warning — little left for weekly bills.":""}</p>}
          <button disabled={confirm==="buy"&&s.money<q.buy} onClick={()=>{act(confirm);setConfirm(undefined)}}>Confirm {confirm}</button>
          <button onClick={()=>setConfirm(undefined)}>Cancel</button></div>}
      </>}
      {s.studioKit&&stage==="recording"&&!p?.takeChosen&&<div><p>One more vocal? Keep the first take for free or rehearse a double for +0.15 quality. Skipping keeps the original.</p>
        <button onClick={()=>act("single")}>Keep take</button><button disabled={s.energy<8} onClick={()=>act("double")}>Double · −8 energy</button></div>}
      {open&&<button onClick={open}>{p?"Open session":"Start a session"}</button>}
    </div>}
  </section>
}
