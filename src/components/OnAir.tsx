import { useEffect, useRef, useState } from "react";
import { art } from "../art";
import "./onAir.css";

import {broadcastLines,broadcastEnding,type Cut,type Response as End} from "../gameSystems/onAirStory";

type Props = { week:number; song:string; artist:string; cut:Cut; finish:(end:End)=>void };
const paths = {
  pause:"M8 5v14m8-14v14",
  resume:"M6 4l13 8-13 8Z",
  call:"M6 3H3.5A1.5 1.5 0 0 0 2 4.5 18 18 0 0 0 19.5 22a1.5 1.5 0 0 0 1.5-1.5V17l-5-2-2.2 2.2a14 14 0 0 1-7-7L9 8 7 3Z",
  listen:"M4 11v2m4-6v10m4-14v18m4-14v10m4-6v2",
  sound:"M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14",
  mute:"M3 9v6h4l5 4V5L7 9H3Zm13 1 5 5m0-5-5 5",
  skip:"M6 6l8 6-8 6zm12 0v12",
};
function Mark({name}:{name:keyof typeof paths}){
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={paths[name]}/>
  </svg>;
}

export function OnAir({week,song,artist,cut,finish}:Props){
  const [still] = useState(()=>document.documentElement.classList.contains("still-room")
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [fallback,setFallback] = useState(still);
  const [portrait] = useState(()=>window.matchMedia("(max-aspect-ratio: 4/5)").matches);
  const view=portrait?"portrait":"cab";
  const [time,setTime] = useState(0);
  const [sound,setSound] = useState(false);
  const [end,setEnd] = useState<End>();
  const [skip,setSkip] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const root = useRef<HTMLElement>(null);
  const [paused,setPaused]=useState(false);
  const wasAudible=useRef(false);
  const [reading,setReading]=useState(false);
  const [leaving,setLeaving]=useState(false);
  const [ended,setEnded]=useState(false);
  const lines=broadcastLines(cut,song,artist);
  const caption=lines.filter(line=>line.at<=time).pop();
  const ending=end && broadcastEnding(cut,end);
  const choice=ended || skip || fallback;
  const copy=useRef<HTMLElement>(null);

  useEffect(()=>{
    if(copy.current)copy.current.scrollTop=0;
  },[end,reading,choice]);

  useEffect(()=>{
    root.current?.focus({preventScroll:true});
    const track=audio.current!;
    const take=video.current;
    // Some mobile browsers allow only muted autoplay. Keep controls available.
    void track.play().catch(()=>{});
    if(take) void take.play().catch(error=>{
      if(error.name!=="AbortError")setFallback(true);
    });
    let last=-1;
    const watchdog=window.setInterval(()=>{
      if(!take || take.ended || take.paused || document.hidden)return;
      if(take.currentTime===last)setFallback(true);
      last=take.currentTime;
    },8000);
    return ()=>{
      clearInterval(watchdog);
      take?.pause();
      track.pause();
    };
  },[]);
  useEffect(()=>{
    if(!leaving || !end)return;
    const track=audio.current!;
    const start=performance.now();
    const fade=window.setInterval(()=>{
      const ratio=(performance.now()-start)/(still?80:550);
      track.volume=Math.max(0,1-ratio);
      if(ratio>=1){
        clearInterval(fade);
        finish(end);
      }
    },30);
    return ()=>clearInterval(fade);
  },[leaving,end,still,finish]);
  function togglePause(){
    const take=video.current;
    if(!take)return;
    if(paused){
      void take.play().catch(()=>setFallback(true));
      if(wasAudible.current)void audio.current?.play().catch(()=>{});
    }else {
      wasAudible.current=sound;
      take.pause();
      audio.current?.pause();
    }
    setPaused(!paused);
  }

  function jump(){
    if(reading){setReading(false);return;}
    if(choice)return;
    if(paused && wasAudible.current)void audio.current?.play().catch(()=>{});
    setPaused(false);
    const take=video.current;
    if(take && Number.isFinite(take.duration) && take.readyState>=2) {
      take.currentTime=Math.max(0,take.duration-.05);
      take.pause();
    } else setFallback(true);
    setSkip(true);
  }
  return <main className={"air-film"+(leaving?" air-out":"")+(reading || end?" air-reading":"")+(still?" air-still":"")+(portrait?" air-portrait":"")}
    ref={root} tabIndex={-1} aria-label="On the Air" onKeyDown={event=>{
      if(event.key==="Escape")jump();
    }}>
    <div className="air-footage" aria-hidden>
      {fallback ? <img src={art(portrait?"/air/portrait-dial.webp":"/air/dial.webp")} alt=""/> :
        <video ref={video} playsInline muted preload="auto" poster={art("/air/"+view+".webp")}
          onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
          onEnded={()=>setEnded(true)} onError={()=>setFallback(true)}>
          <source src={art("/air/"+view+".mp4")} type="video/mp4"/>
          <source src={art("/air/cab.webm")} type="video/webm" onError={()=>setFallback(true)}/>
        </video>}
    </div>
    <audio ref={audio} loop src={art("/air/radio.mp3")} onPlaying={()=>setSound(true)}
      onPause={()=>setSound(false)}/>
    <div className="air-tools">
      {!paused && <button aria-label={sound?"Mute radio":"Enable radio sound"}
        onClick={()=>{
          const track=audio.current!;
          if(sound)track.pause();
          else {
            if(!choice && Number.isFinite(track.duration))track.currentTime=time;
            void track.play().catch(()=>{});
          }
        }}>
        <Mark name={sound?"sound":"mute"}/>{!sound && "Sound"}
      </button>}
      {!choice && <button aria-label={paused?"Resume scene":"Pause scene"} onClick={togglePause}>
        <Mark name={paused?"resume":"pause"}/>
      </button>}
      {!choice && <button onClick={jump}>Skip <Mark name="skip"/></button>}
      {choice && !end && <button onClick={()=>setReading(!reading)}>{reading?"Back":"Read scene"}</button>}
    </div>
    <section className="air-copy" ref={copy} aria-live="polite" aria-atomic>
      {ending ? <div className="air-after">
        <small>{end==="call"?"Call home":"Keep listening"}</small>
        <h1>{ending.heading}</h1>
        <p>{ending.body}</p>
        <div className="air-options"><button autoFocus disabled={leaving} onClick={()=>setLeaving(true)}>Continue <Mark name="resume"/></button></div>
      </div> : reading ? <div className="air-after">
        {lines.map(l=><div key={l.at}><small>{l.who}</small><p>{l.text}</p></div>)}
        <button onClick={()=>setReading(false)}>Back to the radio</button>
      </div> : choice ? <div className="air-answer">
        <p className="air-recap">{lines[3].text}</p>
        <h1>Who do you tell?</h1>
        <div className="air-options">
          <button onClick={()=>setEnd("call")}><Mark name="call"/>Call home</button>
          <button onClick={()=>setEnd("listen")}><Mark name="listen"/>Keep listening</button>
        </div>
      </div>
      : caption ? <p className="air-caption" key={caption.at}><small>{caption.who}</small>{caption.text}</p>
      :  <div className="air-title">
        <small>Week {week} <i/> 98.1 FM</small>
        <h1>On the Air</h1>
      </div>}
    </section>
  </main>;
}
