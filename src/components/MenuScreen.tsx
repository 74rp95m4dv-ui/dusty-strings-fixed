import { Scene } from "./Scene";
import RoomView from "./scene/RoomView";
import { useEffect, useRef, useState } from "react";
import type { useGameState } from "../useGameState";
import { soundKey } from "./jukeboxSound";
import SettingsModal from "./SettingsModal";

import {Transport} from "./scene/Transport";
export default function MenuScreen(game: ReturnType<typeof useGameState>) {
  const [backdrop,setBackdrop] = useState(0);
  const rooms = ["Live studio","Analog studio","Flagship studio","Studio suite"];
  const [settings, setSettings] = useState(false);
  const [selected, setSelected] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function select(title: string, action: () => void) {
    if (timer.current !== undefined) return;
    const leaving = title !== "Settings";
    soundKey(leaving);
    const still = document.documentElement.classList.contains("still-room") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!leaving || still) return action();
    setSelected(title);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      setSelected("");
      action();
    }, 180);
  }
  const keys = [
    ...(game.hasSave ? [{ title: "Continue Career", action: game.loadGame }] : []),
    { title: "New Career", action: game.goToSetup },
    { title: "Settings", action: () => setSettings(true) },
  ];

  return (
    <main className="title-screen">
      {backdrop===0?<RoomView cover rolling={false} loadingFallback={null}><Transport/></RoomView>:
        <div className="menu-display"><Scene key={backdrop} views={[[rooms[backdrop],"/wealth/"+["","analog-piano","flagship-piano","suite"][backdrop]+".png"]]}/></div>}
      <div className="title-copy">
        <h1 className="wordmark">Dusty Strings</h1>
        <p>Country &amp; Blues Career Simulator</p>
        <nav aria-label="Main menu">{keys.map(k=><button key={k.title} onClick={()=>select(k.title,k.action)} className={selected===k.title?"selected":""}>{k.title}<span aria-hidden>→</span></button>)}</nav>
        <button className="backdrop-choice" onClick={()=>setBackdrop((backdrop+1)%rooms.length)}>Backdrop · {rooms[backdrop]}　→</button>
        <details><summary>How saves work</summary><p>Your career and its backup live in this browser. Clearing browser data removes both copies.</p></details>
        {(game.hasSave && !game.saveIssue) && <button className="reset-save" onClick={game.clearSave}>Reset Local Save</button>}
      </div>
      {game.saveIssue && (
        <section className="save-notice" role="alert">
          <strong>Save recovery</strong>
          <p>{game.saveIssue}</p>
          <div className="save-notice-actions">
            <button className="btn btn-sm" onClick={game.restoreBackup}>Restore backup</button>
            <button className="btn btn-sm btn-danger" onClick={game.clearSave}>Reset Local Save</button>
            <button className="btn btn-sm btn-ghost" onClick={game.dismissSaveIssue}>Dismiss</button>
          </div>
        </section>
      )}
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </main>
  );
}
