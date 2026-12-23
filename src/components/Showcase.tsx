import { Scene, exhibits } from "./Scene";
import { useLayoutEffect, type ReactNode } from "react";
import { art } from "../art";
import { fmtMoney, type GameState } from "../gameLogic";

type Room = "Home" | "Studio" | "Streaming" | "Live" | "Career" | "Office";
type Action = {
  label: string;
  detail: string;
  image: string;
  run: () => void;
  meta?: string;
};

export function Heading({s, title, note}: {s: GameState; title: string; note: string}) {
  return <div className="atelier-heading">
    <div><small>{note}</small><h1>{title}</h1></div>
    <div><small>Cash on hand</small><strong>{fmtMoney(s.money)}</strong></div>
  </div>;
}

export function Showcase({room, label, status, title, description, facts, action, rows, list, children, visual}: {
  room: Room;
  label: string;
  status: string;
  title: string;
  description: string;
  facts: [string,ReactNode][];
  action: [string,()=>void];
  rows: Action[];
  list: string;
  children?: ReactNode;
  visual?: ReactNode;
}) {
  return <div className="atelier-grid">
    <section className="atelier-sheet">
      <div className="atelier-stage" data-art={room}>
        {visual ?? <Scene views={exhibits[room]}/>}
        <small>{label}</small><small>{status}</small>
      </div>
      <div className="atelier-copy">
        <h2>{title}</h2><p>{description}</p>
        {children}
        <dl>{facts.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <button onClick={action[1]}>{action[0]} <span aria-hidden="true">→</span></button>
      </div>
    </section>
    <section className="atelier-list">
      <h2>{list}</h2>
      {rows.map(row=><button key={row.label} onClick={row.run} aria-label={row.label}>
        <img src={art(row.image)} alt=""/>
        <span><b>{row.label}</b><span>{row.detail}</span></span>
        <em>{row.meta ?? "→"}</em>
      </button>)}
    </section>
  </div>;
}

// A shortcut can replace an entire section while the user is scrolled down on a phone.
export function useSectionStart(view: string) {
  useLayoutEffect(() => {
    document.querySelector(".ds-content")?.scrollTo(0, 0);
  }, [view]);
}
