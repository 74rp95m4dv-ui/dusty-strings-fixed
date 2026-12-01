import { useState } from "react";
import Dialog from "./ui/Dialog";

export default function SettingsModal({ beginNewCareer, onClose }: { beginNewCareer?: () => void; onClose: () => void }) {
  const [confirmNewCareer, setConfirmNewCareer] = useState(false);

  return (
    <div className="modal-overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <Dialog titleId="settings-title" onClose={onClose}>
        <div className="modal-title" id="settings-title">Settings</div>
        {confirmNewCareer ? (
          <>
            <p className="tip-text">Your current career is safe while you set up the new act. Selecting Start Career on the next screen permanently replaces this career and its recovery backup.</p>
            <div className="modal-footer">
              <button className="btn btn-danger" data-dialog-initial onClick={() => { setConfirmNewCareer(false); beginNewCareer?.(); }}>
                Continue to Setup
              </button>
              <button className="btn btn-ghost" onClick={() => setConfirmNewCareer(false)}>Keep Current Career</button>
            </div>
          </>
        ) : (
          <>
            <p className="tip-text">Dusty Strings keeps one active local career on this device.</p>
            <button className="btn btn-danger" data-dialog-initial onClick={() => setConfirmNewCareer(true)}>Start New Career</button>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={onClose}>Close</button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
