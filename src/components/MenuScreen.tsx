import { useEffect, useRef, useState } from "react";
import type { useGameState } from "../useGameState";
import SettingsModal from "./SettingsModal";

function SongCard({ number, title }: { number: number; title: string }) {
  return <span className="song-card" aria-hidden="true"><b>{number}</b>{title}</span>;
}

// A spring key, the changer motor, then the needle settling into the groove.
function soundKey(changeRecord: boolean) {
  if (!window.AudioContext) return;
  try {
    const ctx = new AudioContext();
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const start = ctx.currentTime;
    function strike(delay: number, hz: number, volume: number, duration: number) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = hz;
      const gain = ctx.createGain();
      const t = start + delay;
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start(t, 0, duration);
    }
    strike(0, 2100, .34, .045);
    strike(.04, 510, .55, .12);
    if (changeRecord) {
      strike(.12, 360, .21, .62);
      strike(.39, 820, .38, .14);
      strike(.49, 3100, .09, .25);
    }
    window.setTimeout(() => void ctx.close(), changeRecord ? 850 : 250);
  } catch { /* Audio availability never blocks a selection. */ }
}

export default function MenuScreen(game: ReturnType<typeof useGameState>) {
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
    }, 650);
  }
  const keys = [
    ...(game.hasSave ? [{ title: "Continue Career", action: game.loadGame }] : []),
    { title: "New Career", action: game.goToSetup },
    { title: "Settings", action: () => setSettings(true) },
  ];

  return (
    <main className="saloon">
      <div className={selected ? "roadhouse changing" : "roadhouse"}>
        <div className="jukebox-frame">
          <nav className="song-keys" aria-label="Main menu">
            <div className="song-column">
              {["Long Way Home", "No Regrets", "After Midnight", "Second Chances"].map((title, i) =>
                <SongCard key={title} number={i + 1} title={title} />)}
            </div>
            <div className="song-column">
              {!game.hasSave && <SongCard number={5} title="Last Train Out" />}
              {keys.map(({ title, action }, i) => (
                <button key={title} type="button" data-selected={selected === title} onClick={() => select(title, action)}>
                  <b aria-hidden="true">{8 - keys.length + i}</b>{title}
                </button>
              ))}
              <SongCard number={8} title="Sunday Morning" />
            </div>
            <div className="song-column">
              {["One More Dance", "The Last Waltz", "Blue Horizon", "Back to You"].map((title, i) =>
                <SongCard key={title} number={i + 9} title={title} />)}
            </div>
          </nav>
        </div>
        <div className="roadhouse-title">
          <h1 aria-label="Dusty Strings">
            <span>Dusty</span> <span>Strings</span>
            <svg viewBox="0 0 400 234" aria-hidden="true">
              <path d="M47 212 Q178 171 359 211 Q205 190 47 221Z"/>
              <path d="M46 64 L52 91 76 96 52 101 46 129 40 101 16 96 40 91Z M329 18 L334 42 354 47 334 51 329 73 324 51 304 47 324 42Z"/>
              <path d="M351 68l3 11 10 3-10 3-3 11-3-11-10-3 10-3z M69 39l3 11 10 3-10 3-3 11-3-11-10-3 10-3z"/>
            </svg>
          </h1>
          <p>Country &amp; Blues Career Simulator</p>
          <div className="roadhouse-links">
            <details>
              <summary>How saves work</summary>
              <p>Your career and its backup live in this browser. Clearing browser data removes both copies.</p>
            </details>
            {(game.hasSave || game.saveIssue) && <button onClick={game.clearSave}>Reset Local Save</button>}
          </div>
        </div>
      </div>
      {game.saveIssue && (
        <section className="save-notice" role="alert">
          <strong>Save recovery</strong>
          <p>{game.saveIssue}</p>
          <div className="save-notice-actions">
            <button className="btn btn-sm" onClick={game.restoreBackup}>Restore backup</button>
            <button className="btn btn-sm btn-ghost" onClick={game.dismissSaveIssue}>Dismiss</button>
          </div>
        </section>
      )}
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </main>
  );
}
