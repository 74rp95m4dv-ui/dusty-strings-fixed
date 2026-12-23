import { Inspect } from "./Scene";
import {useRef,useState,type ReactNode} from "react";
import {art} from "../art";
import "./ridgeline.css";

type Figures=[string,ReactNode][];
export type Card={key:string;image:string;title:string;desc:string;value:string;status:string;tag:string;
  copy:string;stats:Figures;body:ReactNode};
export function Stats({values}:{values:Figures}){
  return <div className="figures">{values.map(([name,value])=><div key={name}><small>{name}</small>{value}</div>)}</div>
}
const pic=(image:string)=>art("/ridgeline/"+image+".png");
export function Gallery({name,place,total,labels,tab,onTab,stats,controls,list,rows,empty,footer,back}:{
  name:string;place:string;total:[string,string];labels:string[];tab:number;onTab:(i:number)=>void;
  back?:()=>void;stats:Figures;controls?:ReactNode;list:string;rows:Card[];empty?:ReactNode;footer?:ReactNode;
}){
  const [selected,select]=useState("");
  const top=useRef<HTMLDivElement>(null);
  const item=rows.find(r=>r.key===selected)??rows[0];
  const inspect=!!selected&&item?.key===selected;
  function show(key:string){
    select(key);
    if(innerWidth<=800)top.current?.scrollIntoView({block:"start"});
  }
  return <div ref={top} className="dsx Team music-row ridgeline"><section className="work">
    {back&&<button className="under" onClick={back}>‹ Back to Wealth</button>}
    <div className="booking-head"><div><small>{place}</small><h1>{name}</h1></div>
      <div><small>{total[0]}</small><strong>{total[1]}</strong></div></div>
    <div className="booking-nav">{labels.map((label,i)=><button key={label} aria-pressed={i===tab} onClick={()=>{onTab(i);show("")}}>{label}</button>)}</div>
    <div className={"directory"+(!item?" vacant":"")+(inspect?" inspecting":"")}>
      {item&&<div className="profile">
        <button className="return" onClick={()=>show("")}>‹ Back to list</button>
        <div className="stage"><small>{item.tag}</small><img alt="" src={pic(item.image)}/><Inspect src={pic(item.image)} title={item.title}/><small className="stamp">{item.status}</small></div>
        <div className="sheet"><div className="mobile-options">{controls}</div>
          <h2>{item.title}</h2><p>{item.copy}</p><Stats values={item.stats}/>{item.body}
        </div>
      </div>}
      <div className="catalog"><Stats values={stats}/>{controls}<small className="rule">{list}</small>
        <div className="results">{rows.map(r=><button key={r.key} aria-pressed={r===item} onClick={()=>show(r.key)}>
          <img alt="" src={pic(r.image)}/><span><strong>{r.title}</strong><span>{r.desc}</span></span>
          <span>{r.value}<span>{r.status}</span></span></button>)}{!rows.length&&empty}</div>
      </div>
    </div>
    {footer&&<div className="rule">{footer}</div>}
  </section></div>
}
