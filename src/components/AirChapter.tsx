import { useEffect, useRef } from "react";
import { sceneFor, rewardText } from "../gameSystems/storyBook";
import type { GameState } from "../gameLogic";
import "./airChapter.css";

export function AirChapter({state,choose}:{state:GameState;choose:(index:number)=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const thread=state.stories!.pending!;
  const [photo,title,body,left,right]=sceneFor(state,thread);
  useEffect(()=>{
    const node=dialog.current!;
    node.showModal();
    node.querySelector("h1")?.focus({preventScroll:true});
    node.scrollTop=0;
    return ()=>node.close();
  },[title]);
  return <dialog ref={dialog} className="air-chapter" aria-labelledby="air-chapter-title"
    aria-describedby="air-chapter-story" onCancel={event=>event.preventDefault()}>
    <article>
      <div className="chapter-photo" aria-hidden><div style={{
        backgroundPosition:(photo%3)*50+"% "+(Math.floor(photo/3)*100)/3+"%"
      }}/></div>
      <section>
        <small>On the Air <i/> Week {state.week}</small>
        <h1 id="air-chapter-title" tabIndex={-1}>{title}</h1>
        <p id="air-chapter-story">{body}</p>
        <div className="chapter-options">
          {[left,right].map(([name,reward,hint],i)=>
            <button key={name} disabled={state.money < -(reward.money??0) && (reward.money??0)<0}
              onClick={()=>choose(i)}>
              <strong>{name}</strong>
              <span>{[rewardText(reward),hint].filter(Boolean).join(" · ")}</span>
              <b aria-hidden>›</b>
            </button>)}
        </div>
        <footer>{thread.city}　·　{thread.song}</footer>
      </section>
    </article>
  </dialog>
}
