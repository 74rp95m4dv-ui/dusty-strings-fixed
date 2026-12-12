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
      <h1 className="sr-only">Dusty Strings</h1>
      <div className="saloon-stage">
        <div className="saloon-room">
          <div className="selector">
            {keys.map(({ title, action }, i) => (
              <button key={title} type="button" onClick={action}>
                <span aria-hidden="true">A{i + 1}</span>{title}<i aria-hidden="true">✦</i>
              </button>
            ))}
          </div>
        </div>
        <div className="saloon-foot">
          <span>★ &nbsp; Country &amp; Blues Career Simulator &nbsp; ★</span>
          <details>
            <summary>How saves work</summary>
            <p>Your career and its backup live in this browser. Clearing browser data removes both copies.</p>
          </details>
          {(game.hasSave || game.saveIssue) && <button onClick={game.clearSave}>Reset Local Save</button>}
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
