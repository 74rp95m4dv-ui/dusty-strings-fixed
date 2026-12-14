import {art} from "../../art";
import {useEffect, useId, useRef, useState} from "react";
import {getProjectPipelineStage,type RecordingProject} from "../../gameLogic";
import menuProjection from "./projection.json";
import studioProjection from "./studioProjection.json";

export function isRecording(p?: RecordingProject | null) {
  return !!p && !p.studioBreakThisWeek && (getProjectPipelineStage(p)==="recording" || p.tracks.some(t=>t.development?.stage==="recording"));
}

// All coordinates are exported from the same Blender camera as the plate.
const matrix=(m:number[])=>"matrix("+m.join(" ")+")";
export function Transport({rolling=false,room="session"}:{rolling?:boolean;room?:string}) {
  const projection=room==="session"?menuProjection:studioProjection;
  const ref=useRef<SVGSVGElement>(null);
  const id=useId().replace(/:/g,"");
  const [visible,setVisible]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    if (!rolling || !ref.current || failed) return;
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[rolling,failed]);
  useEffect(()=>setFailed(false),[room]);
  if(failed)return <div className="transport missing" aria-hidden="true"/>;
  return <svg ref={ref} viewBox="0 0 1468 430" className={"transport"+(rolling&&visible?" running":"")} aria-hidden="true">
    <image onError={()=>setFailed(true)} href={art(`/studio/${room}.webp`)} width="1468" height="430"/>
    <defs><linearGradient id={id} x2=".65" y2=".95"><stop stopColor="#e2ecf0"/><stop offset=".55" stopColor="#b9b7b7"/><stop offset="1" stopColor="#797472"/></linearGradient></defs>
    {projection.reels.map((m,i)=><g key={i} transform={matrix(m)}>
      <g transform={"rotate("+(i? -54:-8)+")"}>
        <g className="spokes" style={{animationDuration:i?"2.05s":"2.95s"}}>
          {[0,120,240].map(a=><path key={a} transform={"rotate("+a+")"} fill={"url(#"+id+")"} d="M.416 -.174 L.934 -.39 A1.012 1.012 0 0 1 .934 .39 L.416 .174 A.451 .451 0 0 0 .416 -.174"/>)}
        </g>
      </g>
    </g>)}
    {projection.needles.map((m,i)=><g key={i} transform={matrix(m)}><path className="needle" style={{animationDuration:i?"1.31s":"1.05s"}} d="M0 0V-1.04" stroke="#332216" strokeWidth=".038"/></g>)}
    {projection.meters.map((m,i)=><g key={i} transform={matrix(m)}>
      <path className="levels" style={{animationDelay:-(i*1.37)+"s",animationDuration:(.64+i%6*.103)+"s"}} strokeDasharray=".55 .45" strokeWidth="1.42" stroke="#73fff1" d="M0 .25V-11.5"/>
    </g>)}
  </svg>
}
