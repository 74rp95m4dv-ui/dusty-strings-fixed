import { useEffect, useState } from "react";
import {
  PROMOTION_MOVES, hasStreaming,
  fmt,
  fmtMoney,
  getPromotionPhaseFor,
  getReleasePromotionMomentum,
  type GameState,
  type PromotionAction,
} from "../../gameLogic";
import {usedSingle,outlook} from "../../calendar";
import { getListenerFavorites, promotionActionUnavailable, promotionMoveTitle } from "../../gameSystems/promotion";

const PHASE_LABEL = {
  discovery: "Discovery",
  momentum: "Momentum",
  secondLife: "Second life",
} as const;

function heatLabel(heat: number) {
  return heat >= 60 ? "Hot" : heat >= 20 ? "Warm" : "Cooling";
}

export default function PromotionDrawer({ state, doPromotionAction, doFocusPromotion, onClose }: {
  state: GameState;
  doPromotionAction: (action: PromotionAction, trackIndex?: number) => void;
  doFocusPromotion: (releaseId: string) => void;
  onClose: () => void;
}) {
  const [choosing, setChoosing] = useState(false);
  const [followUpIndex, setFollowUpIndex] = useState(-1);
  const promotion = state.activePromotion;
  const release = state.catalog.find(item => item.id === promotion?.releaseId);
  const phase = release ? getPromotionPhaseFor(release, state.week) : "discovery";
  const momentum = release ? getReleasePromotionMomentum(state.week, release) : { streak: 0, heat: 0, multiplier: 1 };
  const favorites = getListenerFavorites(state);

  useEffect(() => {
    setChoosing(false);
    setFollowUpIndex(-1);
  }, [release?.id]);

  const lockFollowUp = () => {
    if (followUpIndex < 0) return;
    doPromotionAction("follow_up_single", followUpIndex);
    setChoosing(false);
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={event => event.stopPropagation()}>
        <div className="drawer-handle" />
        <div className="drawer-title">Release Push</div>
        <div className="tip-text" style={{ marginBottom: 12 }}>
          One promotion move per week. Keep a release hot, or let it breathe.
        </div>

        {state.catalog.length === 0 ? <div className="empty-state">Release something before you promote it.</div> : <>
          <div className="promotion-release-strip">
            {state.catalog.filter(item=>!item.foldedInto).map(item => {
              const itemPhase = getPromotionPhaseFor(item, state.week);
              const itemMomentum = getReleasePromotionMomentum(state.week, item);
              const focused = item.id === release?.id;
              return <button
                key={item.id}
                className={`promotion-release ${focused ? "active" : ""}`}
                onClick={() => doFocusPromotion(item.id)}
                aria-pressed={focused}
              >
                <span className="promotion-release__title">{item.title}</span>
                <span className="promotion-release__meta">{item.type} · {PHASE_LABEL[itemPhase]}</span>
                <span className={`promotion-release__heat ${itemMomentum.heat >= 20 ? "warm" : ""}`}>{heatLabel(itemMomentum.heat)}</span>
              </button>;
            })}
          </div>

          {!release ? <div className="empty-state">Choose a release to push.</div> : <section className="campaign-panel promotion-panel" aria-label="Release push">
            <header className="campaign-panel__header">
              <div><span className="campaign-panel__eyebrow">{PHASE_LABEL[phase]} phase</span><h2>{release.title}</h2></div>
              <span className="campaign-panel__week">{heatLabel(momentum.heat)} · {momentum.streak} wk streak</span>
            </header>

            <div className="promotion-momentum">
              <div className="promotion-momentum__row"><span>Momentum</span><strong>{momentum.heat}/100</strong></div>
              <div className="sbar-track"><div className="sbar-fill" style={{ width: `${momentum.heat}%` }} /></div>
              <small>{momentum.multiplier > 1 ? `+${Math.round((momentum.multiplier - 1) * 100)}% reach boost this week` : "Push in back-to-back weeks to build a reach boost."}</small>
            </div>

            <div className="campaign-panel__brief">
              <span>{fmt(release.weeklyStreams)} weekly reach · peak {fmt(release.peakStreams)}</span>
              {favorites.length ? <span>Listener favorite: <b>{favorites[0].name}</b></span> : <span>Listener feedback arrives after two weeks.</span>}
              {promotion?.followUpTrackIndex !== null && promotion?.followUpTrackIndex !== undefined && <span>Follow-up: <b>{release.tracks[promotion.followUpTrackIndex]?.name}</b></span>}
              {promotion?.actionHistory.length ? <span>Last result: {promotion.actionHistory[promotion.actionHistory.length - 1].outcome}</span> : null}
            </div>

            {promotion?.pendingAction ? <div className="campaign-panel__locked">
              <span>Planned this week</span>
              <strong>{promotionMoveTitle(promotion.pendingAction, state.currentYear)}</strong>
              <small>End the week to resolve it.</small>
            </div> : <button className="btn btn-lime btn-block" onClick={() => setChoosing(open => !open)} aria-expanded={choosing}>
              {choosing ? "Close push moves" : "Choose this week's push"}
            </button>}

            {choosing && !promotion?.pendingAction && <section className="campaign-picker" aria-label="Release push moves">
              {release.type === "Album" && <div className="campaign-picker__follow-up">
                <label htmlFor="promotion-follow-up">Follow-up single</label>
                {release.singleHistory?.map(h=><small key={h.index}>Week {h.week} · {release.tracks[h.index]?.name}</small>)}
                <p className="tip-text">{promotionActionUnavailable(state,"follow_up_single") || "Recommended week "+outlook(state,"Single",state.week+1,"",true).recommended}</p>
                <div>
                  <select id="promotion-follow-up" value={followUpIndex} onChange={event => setFollowUpIndex(Number(event.target.value))} disabled={!!promotionActionUnavailable(state, "follow_up_single")}>
                    <option value={-1}>Choose an album track</option>
                    {release.tracks.map((track, index) => !usedSingle(release,index) && <option key={index} value={index}>{track.name}</option>)}
                  </select>
                  <button className="btn btn-sm btn-lime" disabled={!!promotionActionUnavailable(state, "follow_up_single") || followUpIndex < 0} onClick={lockFollowUp}>Lock follow-up</button>
                </div>
              </div>}

              <div className="campaign-picker__moves">
                {PROMOTION_MOVES.filter(move => move.action !== "follow_up_single").map(move => {
                  const unavailable = promotionActionUnavailable(state, move.action);
                  return <button
                    className="campaign-move"
                    key={move.action}
                    disabled={!!unavailable}
                    onClick={() => { doPromotionAction(move.action); setChoosing(false); }}
                  >
                    <span><b>{promotionMoveTitle(move.action, state.currentYear)}</b><small>{move.action === 'playlist_pitch' && !hasStreaming(state.currentYear) ? '8 energy · Pitch record stores' : move.detail}</small></span>
                    <em>{unavailable ?? "Choose"}</em>
                  </button>;
                })}
              </div>
            </section>}
          </section>}
        </>}

        <div className="promotion-drawer-foot">
          <span className="tip-text">{release ? `${fmtMoney(state.money)} cash · ${Math.floor(state.energy)} energy` : "Pick a release to begin."}</span>
          <button className="btn btn-ghost btn-block" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
