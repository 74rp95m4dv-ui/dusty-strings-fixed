import { useState } from "react";
import Dialog from "./ui/Dialog";

const motionKey = "dusty-reduced-motion";
export function loadMotion() {
  try { return localStorage.getItem(motionKey) === "on"; } catch { return false; }
}

export default function SettingsModal({ beginNewCareer, onClose }: { beginNewCareer?: () => void; onClose: () => void }) {
  const [confirmNewCareer, setConfirmNewCareer] = useState(false);
  const [reduced, setReduced] = useState(() => document.documentElement.classList.contains("still-room"));
  function toggleMotion() {
    document.documentElement.classList.toggle("still-room", !reduced);
    try { localStorage.setItem(motionKey, reduced ? "off" : "on"); } catch { /* Session only */ }
    setReduced(!reduced);
  }
  return (
    <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <Dialog titleId="settings-title" className="radio" onClose={onClose}>
        <div className="modal-title" id="settings-title">Settings</div>
        <div className="radio-scale" aria-hidden="true">54　 70　 90　 110　 140　 160</div>
        {confirmNewCareer ? (
          <>
            <p className="tip-text">Your current career is safe while you set up the new act. Selecting Start Career on the next screen permanently replaces this career and its recovery backup.</p>
            <div className="modal-footer">
              <button className="btn btn-danger" data-dialog-initial onClick={() => { setConfirmNewCareer(false); beginNewCareer?.(); }}>Continue to Setup</button>
              <button className="btn btn-ghost" onClick={() => setConfirmNewCareer(false)}>Keep Current Career</button>
            </div>
          </>
        ) : (
          <>
            <button className="radio-switch" role="switch" aria-checked={reduced} onClick={toggleMotion}>
              Reduce menu motion <i aria-hidden="true" />
            </button>
            <p className="tip-text">Dusty Strings keeps one active local career on this device.</p>
            <div className="modal-footer">
              {beginNewCareer && <button className="btn btn-danger" onClick={() => setConfirmNewCareer(true)}>Start New Career</button>}
              <button className="btn btn-ghost" onClick={onClose}>Close</button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
