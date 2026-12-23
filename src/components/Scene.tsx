import {useState} from "react";
import {createPortal} from "react-dom";
import {art} from "../art";

type Pin = [number, number, string, () => void];
type ObjectView = [string, string];
export const exhibits = {
  Home: [["Four-track recorder","/desk/Home.webp"],["Writing desk","/row/Notebook.png"]],
  Studio: [["Live room","/wealth/lounge-piano.png"],["Ribbon microphone","/desk/Studio.webp"],["Mixing desk","/ridgeline/Console.png"]],
  Streaming: [["Tabletop radio","/desk/Streaming.webp"],["Jukebox","/ridgeline/Jukebox.png"],["Turntable","/wealth/deck.png"]],
  Live: [["Tour coach","/wealth/coach.png"],["Stage marquee","/desk/Live.webp"],["Equipment truck","/ridgeline/Truck.png"]],
  Career: [["Artist award","/desk/Career.webp"],["Gold record","/ridgeline/Gold.png"],["Press camera","/ridgeline/Press.png"]],
  Office: [["Contract folio","/desk/Office.webp"],["Booking line","/ridgeline/Phone.png"],["Weekly ledger","/ridgeline/Ledger15.png"]],
} satisfies Record<string,ObjectView[]>;

export function Inspect({src,title}:{src:string;title:string}) {
  const [open,setOpen]=useState(false);
  return <>
    <button type="button" className="art-inspect" aria-label={"Inspect "+title} onClick={()=>setOpen(true)}>Inspect　⤢</button>
    {open && createPortal(<dialog className="art-lightbox" ref={node=>{if(node && !node.open)node.showModal()}} onClose={()=>setOpen(false)} aria-label={title}
      onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
      <header><strong>{title}</strong><button onClick={e=>e.currentTarget.closest("dialog")?.close()} aria-label="Close">×</button></header>
      <img src={src} alt={title}/>
    </dialog>, document.body)}
  </>;
}

export function Scene({views,pins=[]}:{views:ObjectView[];pins?:Pin[]}) {
  const [index,setIndex]=useState(0);
  const [name,path]=views[index];
  return <>
    <div className="art-scene">
      <div className="art-frame">
        <img key={path} src={art(path)} alt={name}/>
        {index===0 && pins.map(([x,y,label,run])=><button type="button" className="art-pin" key={label}
          style={{left:x+"%",top:y+"%"}} aria-label={label} title={label} onClick={run}>+</button>)}
      </div>
      <Inspect src={art(path)} title={name}/>
    </div>
    {views.length>1 && <div className="art-switch">
      <button aria-label="Previous object" onClick={()=>setIndex((index+views.length-1)%views.length)}>‹</button>
      <span aria-live="polite">{name}　{index+1}/{views.length}</span>
      <button aria-label="Next object" onClick={()=>setIndex((index+1)%views.length)}>›</button>
    </div>}
  </>;
}
