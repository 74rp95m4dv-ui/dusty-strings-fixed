import { useState } from "react";
import type { useGameState } from "../useGameState";
import SettingsModal from "./SettingsModal";

export default function MenuScreen(game: ReturnType<typeof useGameState>) {
  const [settings, setSettings] = useState(false);
  const keys = [
    ...(game.hasSave ? [{ title: "Continue Career", action: game.loadGame }] : []),
    { title: "New Career", action: game.goToSetup },
    { title: "Settings", action: () => setSettings(true) },
  ];

  return (
    <main className="saloon">
      <div className="roadhouse">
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
          <nav className="song-keys" aria-label="Main menu">
            {keys.map(({ title, action }, i) => (
              <button key={title} type="button" onClick={action}>
                <span aria-hidden="true">A{i + 1}</span>{title}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l12 8-12 8z"/></svg>
              </button>
            ))}
          </nav>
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
