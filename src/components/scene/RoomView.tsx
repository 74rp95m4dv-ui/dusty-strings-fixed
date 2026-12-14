import {useEffect,useRef,useState,type ReactNode} from "react";
import type {Station,mount} from "./liveRoom";

type Props={rolling:boolean;room?:string;focus?:Station;ribbon?:boolean;cover?:boolean;inspect?:(station?:Station)=>void;children:ReactNode;loadingFallback?:ReactNode};
type Engine=NonNullable<Awaited<ReturnType<typeof mount>>>;

export default function RoomView({children,loadingFallback=children,rolling,room="home",focus,ribbon=false,cover=false,inspect}:Props){
  const canvas=useRef<HTMLCanvasElement>(null);
  const engine=useRef<Engine>();
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [light,setLight]=useState(()=>{try{return localStorage.getItem("dusty-light-room")==="1"}catch{return false}});
  const [reduced,setReduced]=useState(false);
  const [small,setSmall]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-width: 900px), (pointer: coarse)").matches);
  const active=!failed&&!light&&(!cover||small);
  const handler=useRef(inspect);handler.current=inspect;
  const options={rolling,room,focus,ribbon,cover,reduced};
  const latest=useRef(options);latest.current=options;
  useEffect(()=>{
    const mobile=matchMedia("(max-width: 900px), (pointer: coarse)");
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>{setReduced(motion.matches||document.documentElement.classList.contains("still-room"));setSmall(mobile.matches)};
    sync();
    const observer=new MutationObserver(sync);observer.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    mobile.addEventListener("change",sync);motion.addEventListener("change",sync);
    return ()=>{observer.disconnect();mobile.removeEventListener("change",sync);motion.removeEventListener("change",sync)};
  },[]);
  useEffect(()=>{
    if(!active||!canvas.current)return;
    const el=canvas.current, controller=new AbortController();
    const fail=()=>{if(!controller.signal.aborted){setFailed(true);setReady(false)}};
    import("./liveRoom").then(m=>m.mount(el,latest.current,s=>handler.current?.(s),controller.signal,fail))
      .then(room=>{if(room&&!controller.signal.aborted){engine.current=room;room.update(latest.current);setReady(true)}}).catch(fail);
    return ()=>{controller.abort();engine.current=undefined;setReady(false)};
  },[active]);
  useEffect(()=>engine.current?.update(latest.current),[rolling,room,focus,ribbon,cover,reduced]);
  function toggle(){
    const next=!light&&!failed;
    setFailed(false);setLight(next);
    try{localStorage.setItem("dusty-light-room",next?"1":"0")}catch{}
  }
  return <>
    {!active ? children : !ready && loadingFallback}
    {active&&<canvas ref={canvas} data-playing={rolling&&ready&&!reduced} className={"room-gl"+(cover?" room-cover":"")} style={{opacity:ready?1:0}} aria-label="3D studio. Drag to look around, pinch to zoom."/>}
    {!cover&&<div className="view-tools">
      {ready&&<span>Drag · Pinch to zoom</span>}
      {ready&&<button onClick={()=>{engine.current?.reset();if(focus)inspect?.()}}>Reset view</button>}
      <button aria-pressed={active&&ready} onClick={toggle}>{failed?"Retry 3D":light?"Enable 3D":ready?"3D on":"Loading 3D…"}</button>
    </div>}
  </>;
}
