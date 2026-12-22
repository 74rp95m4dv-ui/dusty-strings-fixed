import {art} from "../art";
import { useEffect, useRef, useState } from "react";
import { fmt, fmtMoney, type GameState } from "../gameLogic";
import type { LetterToEditor, NewspaperIssue, NewspaperStory } from "../nashvilleTimes";
import { formatNewspaperDate } from "../newspaperFormat";
import SignComponent from "./SignComponent";
import { ReleaseCinematic } from "./CinematicModals";

import {prize} from "../gameSystems/awards";
import {WeekReport} from "./CareerCalendar";
export function TourAftercareModal({ state, doResolveTourAftercare }: any) {
  const aftercare = state.pendingTourAftercare;
  if (!aftercare) return null;
  const crowdFans = Math.max(18, Math.min(180, Math.floor(aftercare.seats * 0.12)));
  const showsPlayed = aftercare.showsPlayed ?? 1;
  const choices = [
    { id:"meet_crowd", icon:"🤝", label:"Meet the crowd", detail:`+${fmt(crowdFans)} fans · a few superfans · -10 energy · +4 burnout` },
    { id:"work_promoter", icon:"🎟️", label:"Work the promoter room", detail:"+$75 · +2 rep · +5 band morale" },
    { id:"cheap_room", icon:"🛏️", label:"Book a cheap room", detail:"-$120 · +18 energy · -8 burnout · +4 morale" },
    { id:"rest_day", icon:"🌙", label:"Take a real rest day", detail:"-$220 · +30 energy · -14 burnout · +8 morale" },
  ];
  return <div className="modal-overlay"><section className="modal-box tour-aftercare-modal" role="dialog" aria-modal="true" aria-labelledby="tour-aftercare-title">
    <div className="label-moment-kicker">After the show</div>
    
    <WeekReport s={state}/>
    <div className="modal-title" id="tour-aftercare-title">{aftercare.cityName} is still awake.</div>
    <p style={{ fontSize: 14, lineHeight: 1.6, margin: "12px 0 16px" }}>{aftercare.venueName} was {aftercare.attendancePct}% full. {showsPlayed > 1 ? `That closes a ${showsPlayed}-night run this week.` : "The next stop is waiting"}{showsPlayed > 1 ? " How do you spend the night?" : "—how do you spend the night?"}</p>
    <div className="label-moment-choices">
      {choices.map(choice => <button className="label-moment-choice" key={choice.id} onClick={() => doResolveTourAftercare(choice.id)}><span><b>{choice.icon} {choice.label}</b><small>{choice.detail}</small></span></button>)}
    </div>
  </section></div>;
}

export function LabelMomentModal({ state, doResolveLabelMoment }: any) {
  const moment = state.pendingLabelMoment;
  const label = state.currentLabel;
  if (!moment || !label) return null;
  return (
    <div className="modal-overlay">
      <section className="modal-box" role="dialog" aria-modal="true" aria-labelledby="label-moment-title">
        <div className="label-moment-kicker">{moment.supportLabel}</div>
        
        <div className="modal-title" id="label-moment-title">{moment.title}</div>
        <div className="signing-title" style={{ fontSize: 17 }}>{label.name}</div>
        <p style={{ fontSize: 14, lineHeight: 1.6, margin: "12px 0 16px" }}>{moment.description}</p>
        <div className="label-moment-trust">A&amp;R trust <b>{label.aRTrust ?? 55}/100</b> · {label.relationshipMood ?? "neutral"}</div>
        <div className="label-moment-choices">
          {moment.choices.map((choice: any, index: number) => (
            <button className="label-moment-choice" key={choice.label} onClick={() => doResolveLabelMoment(index)}>
              <span><b>{choice.label}</b><small>{choice.sub}</small></span>
              <em>{choice.trustDelta >= 0 ? "+" : ""}{choice.trustDelta} trust</em>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ReleaseModal({ state, doCloseReleasePresentation }: any) {
  const pres = state.releasePresentation;
  if (!pres) return null;
  return (
    <div className="modal-overlay" onClick={doCloseReleasePresentation}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Release Results</div>
        
        <div className="signing-title">"{pres.title}"</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
          {pres.type} • {pres.genre} • Week {pres.week}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Outcome</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: pres.outcome === "Viral" ? "var(--gold)" : pres.outcome === "Hit" ? "var(--sage)" : pres.outcome === "Flop" ? "var(--rust)" : "var(--text)" }}>
              {pres.outcome}
            </div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Quality</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{pres.quality?.toFixed(0)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Revenue</div>
            <div className="text-sage" style={{ fontSize: 18, fontWeight: 700 }}>{fmtMoney(pres.revenue)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Fans</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>+{fmt(pres.fansGained)}</div>
          </div>
        </div>
        {pres.criticHeadline && (
          <div className="card-sm" style={{ marginBottom: 12, borderLeft: "3px solid var(--amber)" }}>
            <div className="tip-text">Critic Review</div>
            <div style={{ fontStyle: "italic", fontSize: 13 }}>"{pres.criticHeadline}"</div>
          </div>
        )}
        {pres.fanReviews && pres.fanReviews.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div className="tip-text" style={{ marginBottom: 4 }}>Fan Reviews</div>
            {pres.fanReviews.slice(0, 3).map((review: string, i: number) => (
              <div key={i} style={{ fontSize: 12, fontStyle: "italic", color: "var(--muted2)", marginBottom: 2 }}>
                "{review}"
              </div>
            ))}
          </div>
        )}
        <div className="modal-footer">
          <button className="btn btn-lime btn-block" onClick={doCloseReleasePresentation}>Continue</button>
        </div>
      </div>
    </div>
  );
}

export function TourWrapModal({ state, doCloseTourWrapPresentation }: any) {
  const pres = state.tourWrapPresentation;
  if (!pres) return null;
  return (
    <div className="modal-overlay" onClick={doCloseTourWrapPresentation}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Tour Complete</div>
        
        <div className="signing-title">{pres.tourName || "Tour Wrap"}</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
          {pres.completedShows} shows • {pres.cancelledShows > 0 ? `${pres.cancelledShows} cancelled • ` : ""}Week {pres.week}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Gross</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{fmtMoney(pres.grossRevenue)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Expenses</div>
            <div className="text-rust" style={{ fontSize: 16, fontWeight: 700 }}>{fmtMoney(pres.totalExpenses)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Net Profit</div>
            <div className={pres.netProfit >= 0 ? "text-sage" : "text-rust"} style={{ fontSize: 16, fontWeight: 700 }}>
              {fmtMoney(pres.netProfit)}
            </div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Avg Fill</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{pres.avgFill}%</div>
          </div>
        </div>
        {pres.bestShow && (
          <div className="card-sm" style={{ marginBottom: 8, borderColor: "var(--sage)" }}>
            <div className="tip-text">🏆 Best Show</div>
            <div style={{ fontSize: 13 }}>{pres.bestShow.city} @ {pres.bestShow.venue} -- {pres.bestShow.attendancePct}% full</div>
          </div>
        )}
        {pres.worstShow && (
          <div className="card-sm" style={{ marginBottom: 12, borderColor: "var(--rust)" }}>
            <div className="tip-text">💀 Worst Show</div>
            <div style={{ fontSize: 13 }}>{pres.worstShow.city} @ {pres.worstShow.venue} -- {pres.worstShow.attendancePct}% full</div>
          </div>
        )}
        <div className="modal-footer">
          <button className="btn btn-lime btn-block" onClick={doCloseTourWrapPresentation}>Continue</button>
        </div>
      </div>
    </div>
  );
}

export function SigningModal({ state, doCloseSigningPresentation }: any) {
  const pres = state.signingPresentation;
  if (!pres) return null;
  return (
    <div className="modal-overlay" onClick={doCloseSigningPresentation}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{pres.kind === "label" ? "Label Signed" : "Manager Signed"}</div>
        
        <div className="signing-title">{pres.name}</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
          {pres.exec || pres.city || ""} • Week {pres.week}
        </div>
        {pres.advance !== undefined && pres.advance > 0 && (
          <div className="signing-money-block" style={{ marginBottom: 12 }}>
            <div className="signing-money-label">Advance</div>
            <div className="signing-money-amount">{fmtMoney(pres.advance)}</div>
          </div>
        )}
        {pres.weeklyFee !== undefined && pres.weeklyFee > 0 && (
          <div className="signing-money-block" style={{ marginBottom: 12 }}>
            <div className="signing-money-label">Weekly Fee</div>
            <div className="signing-money-amount">{fmtMoney(pres.weeklyFee)}/wk</div>
          </div>
        )}
        {pres.terms && pres.terms.length > 0 && (
          <div className="card" style={{ marginBottom: 12 }}>
            <div className="card-title">Terms</div>
            {pres.terms.map((term: any, i: number) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "4px 0", borderBottom: i < pres.terms.length - 1 ? "1px dashed var(--border)" : "none" }}>
                <span className="tip-text">{term.label}</span>
                <span style={{ color: term.isGood ? "var(--sage)" : term.isGood === false ? "var(--rust)" : "var(--text)", fontWeight: 600 }}>
                  {term.value}
                </span>
              </div>
            ))}
          </div>
        )}
        {pres.perks && pres.perks.length > 0 && (
          <div className="card" style={{ marginBottom: 12 }}>
            <div className="card-title">Perks</div>
            {pres.perks.map((perk: string, i: number) => (
              <div key={i} style={{ fontSize: 12, color: "var(--sage)", marginBottom: 2 }}>✓ {perk}</div>
            ))}
          </div>
        )}
        {pres.quote && (
          <div className="card-sm" style={{ marginBottom: 12, fontStyle: "italic" }}>
            "{pres.quote}"
          </div>
        )}
        <div className="modal-footer">
          <button className="btn btn-lime btn-block" onClick={doCloseSigningPresentation}>Continue</button>
        </div>
      </div>
    </div>
  );
}

export function AwardModal({ state, doCloseAwardPresentation }: any) {
  const [opened,reveal]=useState(false);
  const pres = state.awardPresentation;
  const awards=(state as GameState).awardState?.history[0];
  const wins=awards?.ballots.filter(b=>b.nominees[0]?.player)??[];
  const nominated=awards?.ballots.filter(b=>b.nominees.some(n=>n.player))??[];
  if (!pres) return null;
  if(!opened&&nominated.length)return <div className="modal-overlay">
    <div className="modal-box" role="dialog" aria-label="Awards night" style={{background:"#191510",color:"#f5e9d1",textAlign:"center"}}>
      <div className="home-eyebrow">{awards?.year} · Awards night</div>
      <img alt="" src={art("/ridgeline/Ballot.png")} style={{width:"100%",height:"24vh",objectFit:"contain"}}/>
      <h2>{nominated.length} {nominated.length===1?"nomination":"nominations"}</h2>
      <p>{nominated.map(b=>prize(b.category).name).join(" · ")}</p>
      <button className="btn btn-block" style={{background:"#edbd73",color:"#191510",marginTop:16}} onClick={()=>reveal(true)}>Open envelope</button>
    </div>
  </div>;
  return (
    <div className="modal-overlay" onClick={doCloseAwardPresentation}>
      <div className="modal-box" style={{background:"#191510",color:"#f5e9d1",maxHeight:"85dvh",overflowY:"auto"}} onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{awards?.year} · {!wins.length?"Final results":wins.length>1?wins.length+" awards won":"Award Won"}</div>
        
        {wins.length>0&&<img alt="" src={art("/ridgeline/Laurel.png")} style={{width:"100%",height:"19vh",objectFit:"contain"}}/>}
        {wins.length?wins.map(b=><div className="card-sm" key={b.category} style={{marginBottom:8}}>
          <div className="home-eyebrow">{prize(b.category).name}</div>
          <strong>{b.nominees[0].title}</strong>
          <div className="tip-text">{b.nominees[0].votes} jury points{b.streak?" · "+b.streak+" years running":""}</div>
        </div>):nominated.map(b=><div className="card-sm" key={b.category}>
          <div className="home-eyebrow">{prize(b.category).name}</div>
          <strong>{b.nominees[0].artist} · {b.nominees[0].title}</strong>
        </div>)}
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12, fontStyle: "italic" }}>
          {pres.desc}
        </div>
        {wins.length>0&&<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Cash Prize</div>
            <div className="text-sage" style={{ fontSize: 18, fontWeight: 700 }}>{fmtMoney(pres.money)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Fame Boost</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--amber)" }}>+{pres.famePerk}</div>
          </div>
        </div>}
        <div className="modal-footer">
          <button className="btn btn-lime btn-block" onClick={doCloseAwardPresentation}>Continue</button>
        </div>
      </div>
    </div>
  );
}

export function MilestoneModal({ state, doCloseMilestonePresentation }: any) {
  const pres = state.milestonePresentation;
  if (!pres) return null;
  return (
    <div className="modal-overlay" onClick={doCloseMilestonePresentation}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Career Milestone</div>
        
        <div className="signing-title">{pres.tier?.name || "New Tier"}</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
          {pres.tier?.tagline || ""}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Fans</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{fmt(pres.fans)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Fame</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{pres.fame?.toFixed(0)}</div>
          </div>
          <div className="card-sm" style={{ textAlign: "center" }}>
            <div className="tip-text">Rep</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{pres.rep?.toFixed(0)}</div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-lime btn-block" onClick={doCloseMilestonePresentation}>Continue</button>
        </div>
      </div>
    </div>
  );
}

export function SignatureSongModal({ state, doCloseSignaturePresentation }: any) {
  const pres = state.signaturePresentation;
  if (!pres) return null;
  return (
    <div className="modal-overlay" onClick={doCloseSignaturePresentation}>
      <div className="modal-box signature-song-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{pres.reason === "eclipsed" ? "A New Signature Song" : "Your Signature Song"}</div>
        
        <div className="signing-title">{pres.title}</div>
        <div className="tip-text" style={{ marginBottom: 12 }}>
          {pres.releaseTitle} · {pres.reason === "eclipsed" ? "the torch has passed" : "the one they'll remember"}
        </div>
        {pres.originLabel && (
          <div className="song-origin-line" style={{ marginBottom: 12 }}>
            <span>{pres.originLabel}</span>
            <p>{pres.originText}</p>
          </div>
        )}
        <div className="music-detail-metrics" style={{ marginBottom: 12 }}>
          <span>{fmt(pres.heat)} heat</span>
          <span>Week {pres.week}</span>
        </div>
        <button className="btn btn-lime btn-block" onClick={doCloseSignaturePresentation}>Keep writing</button>
      </div>
    </div>
  );
}

type NewspaperStoryVariant = "lead" | "column";

function NewspaperStoryArticle({ story, index, variant, onResolve }: {
  story: NewspaperStory;
  index: number;
  variant: NewspaperStoryVariant;
  onResolve: (storyIndex: number, choiceIndex: number) => void;
}) {
  const rep = story.reputation;
  const resolved = rep?.resolvedChoice;
  const resolvedChoice = typeof resolved === "number" ? rep?.choices?.[resolved] : undefined;
  return (
    <article className={`newspaper-story newspaper-story--${variant}${story.isPlayer ? " newspaper-story--player" : ""}`}>
      {story.section && <div className="newspaper-section">{story.section}{variant === "lead" && <span className="newspaper-page-mark">A1</span>}</div>}
      <h2 className="newspaper-headline">{story.headline || "Untitled"}</h2>
      {story.byline && <div className="newspaper-byline">{story.byline}</div>}
      {variant === "lead"
        ? <div className="newspaper-lead-body">{story.body || ""}</div>
        : <p className="newspaper-body">{story.body || ""}</p>}
      {rep?.type === "automatic" && rep.repDelta ? (
        <div className={`newspaper-rep ${rep.repDelta > 0 ? "newspaper-rep--up" : "newspaper-rep--down"}`}>
          Rep {rep.repDelta > 0 ? "+" : ""}{rep.repDelta}
        </div>
      ) : null}
      {rep?.type === "choice" && (
        <div className="newspaper-response">
          {typeof resolved === "number" ? (
            <div className="newspaper-editor-note">
              <span className="newspaper-stamp">Printed</span>
              <p>
                {resolvedChoice?.detail ?? "Your response ran in the next edition."}
                {resolvedChoice ? ` · Rep ${resolvedChoice.repDelta > 0 ? "+" : ""}${resolvedChoice.repDelta}` : ""}
              </p>
            </div>
          ) : (
            rep.choices?.map((choice, choiceIndex) => (
              <button key={choice.label} className="newspaper-choice" onClick={() => onResolve(index, choiceIndex)}>
                <span className="newspaper-choice-kicker">Reply</span>
                <span className="newspaper-choice-label">{choice.label}</span>
                <span className="newspaper-choice-detail">{choice.detail} · {choice.repDelta > 0 ? "+" : ""}{choice.repDelta} rep</span>
              </button>
            ))
          )}
        </div>
      )}
    </article>
  );
}

type NewspaperModalProps = {
  state: Pick<GameState, "pendingNewspaperJson" | "currentYear" | "week"> & Partial<Pick<GameState, "newspaperArchive">>;
  dismissNewspaper: () => void;
  doResolveNewspaperResponse: (storyIndex: number, choiceIndex: number) => void;
  openArchivedNewspaper?: (json: string) => void;
};

export function NewspaperModal({ state, dismissNewspaper, doResolveNewspaperResponse, openArchivedNewspaper }: NewspaperModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const isOpen = Boolean(state.pendingNewspaperJson);

  useEffect(() => {
    if (!state.pendingNewspaperJson) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissNewspaper();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [state.pendingNewspaperJson, dismissNewspaper]);

  useEffect(() => {
    modalRef.current?.scrollTo({ top: 0 });
  }, [state.pendingNewspaperJson]);

  useEffect(() => {
    if (!isOpen) return;
    const modal = modalRef.current;
    if (!modal) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.focus();
    const selector = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = Array.from(modal.querySelectorAll<HTMLElement>(selector));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    modal.addEventListener("keydown", handleTab);
    return () => {
      modal.removeEventListener("keydown", handleTab);
      previous?.focus();
    };
  }, [isOpen]);

  if (!state.pendingNewspaperJson) return null;
  let news: Partial<NewspaperIssue> = {};
  try {
    news = JSON.parse(state.pendingNewspaperJson) as Partial<NewspaperIssue>;
  } catch {
    return null;
  }

  const stories = news.stories ?? [];
  const letters: LetterToEditor[] = news.letters ?? [];
  const week = news.week ?? state.week;
  const lead = stories[0];
  const rest = stories.slice(1);
  const sections = [...new Set(stories.map(story => story.section))];
  const hasPlayerStory = stories.some(story => story.isPlayer);
  const weather = news.weather || "No weather report";
  const issueDate = formatNewspaperDate(week);
  const chartWatch = news.chartWatch ?? [];
  const editionLabel = news.edition === "extra"
    ? "Extra"
    : news.edition === "special"
      ? "Special Edition"
      : news.edition === "final"
        ? "Final Edition"
        : hasPlayerStory
          ? "Artist Edition"
          : null;
  const editionClass = news.edition ?? (hasPlayerStory ? "artist" : "standard");
  const appliedRep = stories.reduce((total, story) => {
    const rep = story.reputation;
    if (rep?.type === "automatic") return total + (rep.repDelta ?? 0);
    if (rep?.type === "choice") {
      const resolved = rep.resolvedChoice;
      if (typeof resolved === "number") return total + (rep.choices?.[resolved]?.repDelta ?? 0);
    }
    return total;
  }, 0);
  const pendingChoices = stories.some(story => story.reputation?.type === "choice" && typeof story.reputation.resolvedChoice !== "number");
  const archive = (state.newspaperArchive ?? []).filter(json => {
    try { JSON.parse(json); return true; } catch { return false; }
  });
  const archiveIndex = archive.indexOf(state.pendingNewspaperJson);
  const olderIssue = archiveIndex >= 0 ? archive[archiveIndex + 1] ?? null : null;
  const newerIssue = archiveIndex > 0 ? archive[archiveIndex - 1] : null;
  const canBrowseArchive = !!openArchivedNewspaper && archiveIndex >= 0 && archive.length > 1;

  return (
    <div className="modal-overlay" onClick={dismissNewspaper}>
      <div
        ref={modalRef}
        className="modal-box newspaper-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="newspaper-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="newspaper-masthead">
          <div className="newspaper-dateline">
            <span>Nashville, Tenn.</span>
            <span>{issueDate}</span>
            <span>25¢</span>
          </div>
          <div className="newspaper-rule newspaper-rule--thick" />
          <div className="newspaper-kicker">Music Row · Country · Blues · The South</div>
          <h1 className="newspaper-name" id="newspaper-title">The Nashville Times</h1>
          <div className="newspaper-tagline">Music Row's Paper of Record Since 1952</div>
          <div className="newspaper-rule newspaper-rule--double" />
          <div className="newspaper-meta">
            <div><span>Vol.</span><strong>{news.volume ?? 1}</strong></div>
            <div><span>No.</span><strong>{news.issue ?? 1}</strong></div>
            <div className="newspaper-weather"><span>Weather</span><strong>{weather}</strong></div>
          </div>
          {sections.length > 0 && <div className="newspaper-index">Inside: {sections.join(" · ")}</div>}
          {editionLabel && <div className={`newspaper-edition-stamp newspaper-edition-stamp--${editionClass}`}>{editionLabel}</div>}
        </header>

        {lead ? (
          <div className="newspaper-body-grid">
            <NewspaperStoryArticle story={lead} index={0} variant="lead" onResolve={doResolveNewspaperResponse} />
            {chartWatch.length > 0 && (
              <aside className="newspaper-chart-watch" aria-label="Chart watch">
                <div className="newspaper-chart-title">Chart Watch</div>
                <ol className="newspaper-chart-list">
                  {chartWatch.map(entry => (
                    <li key={`${entry.pos}-${entry.title}`} className={entry.isPlayer ? "is-player" : undefined}>
                      <span className="newspaper-chart-pos">#{entry.pos}</span>
                      <span className="newspaper-chart-song">{entry.title}</span>
                      <span className="newspaper-chart-artist">{entry.artist}</span>
                    </li>
                  ))}
                </ol>
              </aside>
            )}
            {rest.length > 0 && (
              <div className="newspaper-columns">
                {rest.map((story, index) => (
                  <NewspaperStoryArticle key={`${story.headline}-${index}`} story={story} index={index + 1} variant="column" onResolve={doResolveNewspaperResponse} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="newspaper-empty">No article content available.</div>
        )}

        {letters.length > 0 && (
          <section className="newspaper-opinion" aria-label="Letters to the editor">
            <div className="newspaper-opinion-header">
              <span>Opinion</span>
              <span>Letters to the Editor · A2</span>
            </div>
            <div className="newspaper-letters">
              {letters.map((letter, index) => (
                <article key={`${letter.signature}-${index}`} className={`newspaper-letter newspaper-letter--${letter.tone}`}>
                  {letter.tone && <div className="newspaper-letter-tone">{letter.tone}</div>}
                  <p className="newspaper-letter-body">{letter.body}</p>
                  <div className="newspaper-letter-signature">— {letter.signature}, {letter.city}</div>
                </article>
              ))}
            </div>
          </section>
        )}

        {stories.length > 0 && (
          <section className="newspaper-issue-summary" aria-label="Issue reputation summary">
            <span className="newspaper-summary-label">This issue</span>
            <span className={`newspaper-summary-value ${appliedRep >= 0 ? "up" : "down"}`}>{appliedRep > 0 ? "+" : ""}{appliedRep} rep</span>
            {pendingChoices && <span className="newspaper-summary-note">Reader replies pending</span>}
          </section>
        )}

        <footer className="newspaper-footer">
          <span className="newspaper-footer-line">A1 · The Nashville Times · {issueDate} · Week {week}</span>
          <div className="newspaper-footer-actions">
            {canBrowseArchive && (
              <div className="newspaper-archive-nav" aria-label="Issue archive navigation">
                <button type="button" className="newspaper-nav-btn" disabled={!olderIssue} onClick={() => olderIssue && openArchivedNewspaper?.(olderIssue)}>← Older</button>
                <span className="newspaper-nav-position">{archiveIndex + 1} / {archive.length}</span>
                <button type="button" className="newspaper-nav-btn" disabled={!newerIssue} onClick={() => newerIssue && openArchivedNewspaper?.(newerIssue)}>Newer →</button>
              </div>
            )}
            <button type="button" className="newspaper-nav-btn" onClick={() => window.print()} aria-label="Print newspaper">Print edition</button>
            <button type="button" className="newspaper-close" onClick={dismissNewspaper} aria-label="Close newspaper">Fold the paper</button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function FeatureModal({ state, doAcceptFeatureRequest, doDismissFeatureRequests }: any) {
  if (!state.pendingFeatureRequests?.length) return null;
  const req = state.pendingFeatureRequests[0];
  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-title">Feature Request</div>
        <div style={{ fontSize: 14, lineHeight: 1.6 }}>
          <b>{req.featureName || req.artistName || "An artist"}</b> wants to feature on <b>"{req.trackTitle || "your track"}"</b>
          <div className="tip-text" style={{ marginTop: 8 }}>
            Fee: {fmtMoney(req.fee || 0)} • {req.weeksToRespond || 3} weeks to respond
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-lime" onClick={() => doAcceptFeatureRequest(req.featureId)}>Accept</button>
          <button className="btn btn-ghost" onClick={doDismissFeatureRequests}>Decline</button>
        </div>
      </div>
    </div>
  );
}

export function ManagerOfferModal({ state, doAcceptManagerOffer, doDismissManagerOffers }: any) {
  if (!state.pendingManagerOffers?.length) return null;
  const offer = state.pendingManagerOffers[0];
  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-title">Manager Offer</div>
        <div style={{ fontSize: 14, lineHeight: 1.6 }}>
          <b>{offer.name || offer.managerName || "A manager"}</b> wants to manage you.
          <div className="tip-text" style={{ marginTop: 8 }}>
            {state.finance?Math.round(offer.showRevPct*100)+"% commission on eligible income · "+fmtMoney(offer.weeklyFee || 0)+"/wk":fmtMoney(offer.weeklyFee || 0)+"/wk • +"+Math.round((offer.showRevPct || 0) * 100)+"% show bonus"}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-lime" onClick={() => doAcceptManagerOffer(offer.managerId || offer.id)}>Sign</button>
          <button className="btn btn-ghost" onClick={doDismissManagerOffers}>Decline</button>
        </div>
      </div>
    </div>
  );
}

export { SignComponent, ReleaseCinematic };
