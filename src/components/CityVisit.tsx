import {useRef, useState} from "react";

export default function CityVisit({year}:{year:number}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const [ready,setReady]=useState(false);
  return <>
    <button className="visit-city" aria-haspopup="dialog" onClick={()=>{
      setReady(false);
      setOpen(true);
      dialog.current?.showModal();
    }}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>
      </svg>Explore Nashville
    </button>
    <dialog ref={dialog} className="city-visit" aria-label="Explore Nashville" onClose={()=>setOpen(false)}>
      <header>
        <button onClick={()=>dialog.current?.close()}>← Back to career</button>
        <span>{ready?"Nashville, TN":"Opening Nashville…"}</span>
      </header>
      {open&&<iframe title="Nashville city" src={`./city/index.html?year=${year}`} onLoad={()=>setReady(true)}/>}
    </dialog>
  </>;
}
