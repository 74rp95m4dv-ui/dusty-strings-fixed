import {art} from "../art";
import {Sleeve,venuePhoto} from "./Records";
import React from "react";
import { fmt, fmtMoney, getTrackDevelopment } from "../gameLogic";

export function getCinematicCloseHandler(
  isTourWrap: boolean,
  doCloseReleasePresentation: (() => void) | undefined,
  doCloseTourWrapPresentation: (() => void) | undefined,
) {
  return isTourWrap ? doCloseTourWrapPresentation : doCloseReleasePresentation;
}

export function ReleaseCinematic({ state, doCloseReleasePresentation, doCloseTourWrapPresentation, isTourWrap = false }: any) {
  const presentation = isTourWrap ? state.tourWrapPresentation : state.releasePresentation;
  const onClose = getCinematicCloseHandler(isTourWrap, doCloseReleasePresentation, doCloseTourWrapPresentation);
  if (!presentation) return null;
  if (isTourWrap) {
    const pres:import("../gameLogic").TourWrapPresentation=presentation;
    const tier=state.tourHistory?.[0]?.venueTier??state.tourVenue;
    return <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={event=>event.stopPropagation()}>
        <img className="wrap-photo" src={tier<=2?art("/venues/honky-tonk.webp"):venuePhoto(tier)} alt=""/>
        <div className="modal-title">Tour Complete</div>
        <div className="signing-title">{pres.tourName}</div>
        <div className="release-result-grid">
          <ResultStat label="Shows" value={String(pres.completedShows)}/>
          <ResultStat label="Net" value={fmtMoney(pres.netProfit)}/>
          <ResultStat label="Revenue" value={fmtMoney(pres.grossRevenue)}/>
          <ResultStat label="Expenses" value={fmtMoney(pres.totalExpenses)}/>
        </div>
        {!!pres.nights?.length&&<section className="road-receipt">
          <div className="road-kicker">Settlement · Night by night</div>
          {pres.nights.map((n,i)=>
            <div key={i}><span>{n.city} · {n.venue}<small>{n.seats} tickets · {n.attendancePct}% full · {fmtMoney(n.merch)} merch{n.crowd!=null?" · Crowd "+n.crowd:""}</small></span><b>{fmtMoney(n.net)}</b></div>)}
        </section>}
        <button className="btn btn-lime btn-block" onClick={onClose}>Continue</button>
      </div>
    </div>;
  }

  const lead = presentation.leadTrackIndex !== undefined ? presentation.tracks?.[presentation.leadTrackIndex] : null;
  const leadDevelopment = lead ? getTrackDevelopment(lead) : null;
  const leadQuality = leadDevelopment?.qualityRating ?? (lead?.quality !== undefined ? lead.quality / 10 : 0);
  const leadAppeal = leadDevelopment?.appealRating ?? presentation.appeal ?? 5;
  return <div className="modal-overlay" onClick={doCloseReleasePresentation}><div className="modal-box release-results-modal" onClick={event => event.stopPropagation()}><div className="modal-title">Release Results</div><Sleeve release={state.discography.find((r:{title:string})=>r.title===presentation.title)??{id:presentation.title,title:presentation.title}}/><div className="signing-title">{presentation.title}</div><div className="tip-text">{presentation.type} · {presentation.genre} · Week {presentation.week}</div><div className="release-result-grid"><ResultStat label="Outcome" value={presentation.outcome} /><ResultStat label="Avg quality" value={`${(presentation.quality / 10).toFixed(1)} / 10`} /><ResultStat label="Revenue" value={fmtMoney(presentation.revenue)} /><ResultStat label="Fans" value={`+${fmt(presentation.fansGained)}`} /></div>{lead && <div className="lead-single-result"><span>Lead single</span><b>{lead.name}</b><small>Quality {leadQuality.toFixed(1)} · Appeal {leadAppeal.toFixed(1)}</small></div>}{lead?.origin && <div className="song-origin-line"><span>{lead.origin.label}</span><p>{lead.origin.text}</p></div>}{presentation.criticHeadline && <div className="card-sm"><div className="tip-text">Critic review</div><div style={{ fontStyle: "italic" }}>“{presentation.criticHeadline}”</div></div>}<button className="btn btn-lime btn-block" onClick={doCloseReleasePresentation} style={{ marginTop: 14 }}>Continue</button></div></div>;
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return <div className="card-sm"><div className="tip-text">{label}</div><strong>{value}</strong></div>;
}
