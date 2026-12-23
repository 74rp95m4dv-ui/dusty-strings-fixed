import { Heading, Showcase, useSectionStart } from "./Showcase";
import {BackCatalog} from "./BackCatalog";
import { IndustryDesk, ReleaseTraffic } from "./IndustryDesk";
import {outlook} from "../calendar";
import {Analytics,Sleeve} from "./Records";
import StudioRoom from "./scene/StudioRoom";
import Dial from "./ui/Dial";
import { useState } from "react";
import { buildChart, fmt, fmtMoney, getTrackDevelopment, SPOTIFY_MIN_STREAMS, STREAMING_PLATFORMS, BASE_STREAMING_RATE, getMarketEra, getReleaseFormat, RELEASE_FORMATS, CAREER_IDENTITIES, type CampaignAllocation, type GameState, type ReleaseFormat, type TrackEntry, type UnreleasedProject } from "../gameLogic";
import { formatOriginEffect, getSignatureSongView } from "../gameSystems/songbook";
import type { GameController } from "../useGameState";

const DEFAULT_ALLOCATION: CampaignAllocation = { streaming: 25, radio: 25, press: 25, live: 25 };

type MusicTabProps = Pick<GameController,
  "state" | "doPressEdition" | "doStudioGear" | "doReleaseProject" |
  "doSubmitLabelRelease" | "doReviseLabelSubmission" | "doDeleteUnreleased" |
  "doReissueRelease" | "doFocusPromotion"
> & Partial<Pick<GameController,"prepareSingle"|"cancelLaunch">> & { initialView?:"workspace"|"songbook"|"insights"; selectedId?:string; showRelease?:(id:string)=>void; navigate?:(tab:"music"|"streaming",sub?:"songbook")=>void; studioOpen?: boolean; onOpenDrawer: (drawer: "promote"|"studio") => void };

type MusicSelection = { kind: "unreleased"; id: string } | { kind: "release"; id: string };

export default function MusicTab(game: MusicTabProps) {
  const { state, doReleaseProject, doSubmitLabelRelease, doReviseLabelSubmission, doDeleteUnreleased, doReissueRelease, doFocusPromotion, onOpenDrawer } = game;
  const [view, setView] = useState<"workspace" | "insights" | "songbook" | "catalog">(game.initialView??"workspace");
  useSectionStart(view);
  const [selection, setSelection] = useState<MusicSelection | null>(game.selectedId?{kind:"release",id:game.selectedId}:null);
  const [releaseTarget, setReleaseTarget] = useState<UnreleasedProject | null>(null);
  const weeklyStreams = state.catalog.reduce((sum, item) => sum + (item.weeklyStreams || 0), 0);
  const weeklyRevenue = state.catalog.reduce((sum, item) => sum + (item.weeklyRevenue || 0), 0);
  const chart = buildChart(state.catalog, state.week, state.regularFans===undefined ? undefined : state.rivals, state.industry);
  const mySongs = chart.filter((item) => item.isMe);
  const label = state.currentLabel;
  const era = getMarketEra(state.currentYear);
  const streaming = era.formats.includes("streaming");
  const identity = state.currentCareerIdentity ? CAREER_IDENTITIES[state.currentCareerIdentity as keyof typeof CAREER_IDENTITIES] : null;
  const launch = (projectId: string, leadIndex: number, allocation?: CampaignAllocation, override = false, format?: ReleaseFormat, week?:number) => {
    doReleaseProject(projectId, leadIndex, allocation, override, format,week);
    setReleaseTarget(null);
  };

  const releasedItems = [
    ...state.discography,
    ...state.catalog.filter(item => !state.discography.some(release => release.id === item.id)),
  ];
  const selectedProject = selection?.kind === "unreleased" ? state.unreleased.find(item => item.id === selection.id) ?? null : null;
  const selectedRelease = selection?.kind === "release" ? releasedItems.find(item => item.id === selection.id) ?? null : null;
  const activeProject = selectedProject ?? (!selection ? state.unreleased[0] ?? null : null);
  const activeRelease = selectedRelease ?? (!selection ? releasedItems[0] ?? null : null);
  const activeCatalog = activeRelease ? state.catalog.find(item => item.id === activeRelease.id) ?? null : null;
  const activeSubmission = activeProject && state.pendingLabelSubmission?.projectId === activeProject.id ? state.pendingLabelSubmission : null;
  const activeLocked = activeSubmission?.status === "under_review";
  const canReissue = activeCatalog ? !activeCatalog.reissuedEraIds?.includes(era.id) && !state.pendingReissue : false;
  const sales = activeCatalog?.weeklyRevenueBreakdown || { physical: 0, download: 0, streaming: 0 };
  const lead = activeCatalog && activeCatalog.leadTrackIndex !== undefined ? activeCatalog.tracks?.[activeCatalog.leadTrackIndex] : null;
  const booked=state.calendar?.launches.find(l=>l.id===activeProject?.id);
  const historyRevenue = activeRelease && "revenue" in activeRelease ? activeRelease.revenue : 0;

  return <div className="animate-fadeIn music-workspace">
    <Heading s={state} title={view==="insights"?(streaming?"Streaming":"Charts"):"Studio"} note={era.name+" / "+state.genre}/>
    <div className="music-switcher" role="tablist" aria-label="Studio views"><button role="tab" aria-selected={view === "workspace"} className={view === "workspace" ? "active" : ""} onClick={() => game.navigate && view==="insights" ? game.navigate("music") : setView("workspace")}>Sessions</button><button role="tab" aria-selected={view === "insights"} className={view === "insights" ? "active" : ""} onClick={() => game.navigate ? game.navigate("streaming") : setView("insights")}>{streaming ? "Streaming" : "Charts"}</button><button role="tab" aria-selected={view === "songbook"} className={view === "songbook" ? "active" : ""} onClick={() => game.navigate && view==="insights" ? game.navigate("music","songbook") : setView("songbook")}>Songbook</button><button role="tab" aria-selected={view==="catalog"} className={view==="catalog"?"active":""} onClick={()=>setView("catalog")}>Catalog</button></div>
    {view==="workspace" && !selection && <Showcase room="Studio" label="Recording desk" status={state.project?"In session":"Available"}
      title={state.project?.title??"New session"} description={state.project?state.project.type+" · "+state.project.weeksLeft+" weeks remaining":"Choose a studio, set a budget and start recording."}
      facts={[["Energy",Math.round(state.energy)+"%"],["Hype",Math.round(state.hype)],["Unreleased",state.unreleased.length],["Released",releasedItems.length]]}
      action={[state.project?"Resume session":"Open recording desk",()=>onOpenDrawer("studio")]} list="Sessions" rows={[
        {label:"Control room",detail:"Inspect equipment and upgrades",image:"/ridgeline/Console.png",run:()=>document.querySelector(".soundroom")?.scrollIntoView()},
        {label:"Your music",detail:"Unreleased projects and discography",image:"/calendar/Single.png",run:()=>document.querySelector(".music-workspace-grid")?.scrollIntoView()},
        {label:"Browse songbook",detail:"Tracks and signature songs",image:"/row/Notebook.png",run:()=>setView("songbook")},
        {label:"Back catalog",detail:"Pressings and editions",image:"/ridgeline/Crate.png",run:()=>setView("catalog")}
      ]}/>}
    <div className="music-header">{view!=="insights"&&<><div className="deck"><Dial label="Energy" value={state.energy} /><Dial label="Hype" value={state.hype} /></div>
      <div className="music-header-stat"><span>This week</span><strong>{fmt(weeklyStreams)}</strong><small>{fmtMoney(weeklyRevenue)}</small></div></>}
      <details className="market-notes"><summary>{era.name} · {state.currentYear}</summary><p>{era.marketNote} {era.promotionNote}</p><p>{era.formats.map(format => RELEASE_FORMATS[format].short).join(" · ")}</p></details>
    </div>
    {identity && <div className="tip-text">Public identity · <b>{identity.title}</b> · {identity.perk}</div>}
    {view==="catalog" && <BackCatalog s={state} act={game.doPressEdition}/>}

    {view === "workspace" && !selection && !game.studioOpen && <StudioRoom state={state} doStudioGear={game.doStudioGear} open={()=>game.onOpenDrawer("studio")}/>}
    {view === "workspace" && <div className="music-workspace-grid stagger-1">
      <aside className="music-master-list" aria-label="Your music">
        {selection&&<button className="btn btn-block" onClick={()=>setSelection(null)}>Back to session</button>}
        <section className="music-list-section">
          <div className="music-list-heading"><span>Unreleased</span><small>{state.unreleased.length}</small></div>
          {state.unreleased.length === 0 ? <div className="tip-text">No unfinished projects.</div> : state.unreleased.map(project => {
            const submission = state.pendingLabelSubmission?.projectId === project.id ? state.pendingLabelSubmission : null;
            const selected = selection?.kind === "unreleased" && selection.id === project.id || (!selection && activeProject?.id === project.id);
            return <button key={project.id} className={`music-list-row ${selected ? "selected" : ""}`} onClick={() => setSelection({ kind: "unreleased", id: project.id })}>
              <span><b>{project.title}</b><small>{project.type} · Q {(project.avgQuality / 10).toFixed(1)} · A {(project.avgAppeal ?? 5).toFixed(1)}</small></span>
              <span className="music-list-meta">{submission?.status === "under_review" ? "Review" : `${project.tracks.length} trk`}</span>
            </button>;
          })}
        </section>
        <section className="music-list-section">
          <div className="music-list-heading"><span>Discography</span><small>{releasedItems.length}</small></div>
          {releasedItems.length === 0 ? <div className="tip-text">No releases yet.</div> : releasedItems.map(release => {
            const catalog = state.catalog.find(item => item.id === release.id);
            const selected = selection?.kind === "release" && selection.id === release.id || (!selection && activeRelease?.id === release.id);
            return <button key={release.id} className={`music-list-row ${selected ? "selected" : ""}`} onClick={() => setSelection({ kind: "release", id: release.id })}>
              <Sleeve release={release}/><span><b>{release.title}</b><small>{release.type} · {release.outcome}{catalog ? ` · ${fmt(catalog.weeklyStreams)}/wk` : ""}</small></span>
              <span className={`tag ${release.outcome === "Viral" ? "t-gold" : release.outcome === "Hit" ? "t-lime" : release.outcome === "Moderate" ? "t-orange" : "t-red"}`}>{release.outcome}</span>
            </button>;
          })}
        </section>
      </aside>

      <section className="music-detail-panel card" aria-label="Selected music detail">
        {activeProject ? <>
          <div className="music-detail-head">
            <div><div className="music-section-kicker">Unreleased project</div><h2>{activeProject.title}</h2></div>
            <span className="tag">{activeProject.type}</span>
          </div>
          <div className="music-detail-metrics">
            <span>Quality {(activeProject.avgQuality / 10).toFixed(1)}</span>
            <span>Appeal {(activeProject.avgAppeal ?? 5).toFixed(1)}</span>
            <span>{activeProject.tracks.length} track{activeProject.tracks.length === 1 ? "" : "s"}</span>
          </div>
          {activeSubmission && <div className={`card-sm ${activeSubmission.status === "held" ? "text-rust" : "text-muted"}`}>
            {activeSubmission.status === "under_review" ? `A&R review returns week ${activeSubmission.reviewWeek}.` : activeSubmission.status === "approved" ? "A&R approved — ready to launch." : activeSubmission.status === "revision_requested" ? "A&R requested one revision." : "A&R has put this release on hold."}
          </div>}
          <details className="music-nested-detail"><summary>Songs and origins</summary><div className="music-origin-list">{activeProject.tracks.map(track => <div key={track.name}><b>{track.name}</b><small>{track.origin?.label ?? "No story yet"}</small></div>)}</div></details>
          {activeProject.type==="Album" && <details className="music-nested-detail"><summary>Advance singles</summary>
          {activeProject.tracks.map((t,i)=>{
            const linked=[...state.catalog,...state.unreleased].find(r=>r.type==="Single" && t.recordingId && r.tracks[0]?.recordingId===t.recordingId);
            return <button className="btn btn-block" key={i} disabled={!!linked} onClick={()=>game.prepareSingle?.(i,activeProject.id)}>{t.name} · {linked?"Single prepared":"Prepare single"}</button>;
          })}</details>}
          <div className="music-detail-actions">
            {booked ? <button className="btn" onClick={()=>game.cancelLaunch?.(activeProject.id)}>Week {booked.week} · Cancel date</button> : activeSubmission?.status === "approved" ? <button className="btn btn-sm btn-lime" onClick={() => setReleaseTarget(activeProject)}>Plan approved release</button>
              : activeSubmission?.status === "held" ? <><button className="btn btn-sm btn-danger" onClick={() => launch(activeProject.id, activeSubmission.leadTrackIndex, activeSubmission.allocation, true, activeSubmission.releaseFormat)}>Override & release</button><button className="btn btn-sm" onClick={() => setReleaseTarget(activeProject)}>View campaign</button></>
                : <button className="btn btn-sm btn-lime" disabled={activeLocked} onClick={() => setReleaseTarget(activeProject)}>{activeSubmission?.status === "revision_requested" ? "Revise campaign" : activeLocked ? "Under review" : label ? "Release campaign" : "Choose lead"}</button>}
            <button className="btn btn-sm btn-danger" disabled={!!activeSubmission || !!booked} onClick={() => doDeleteUnreleased(activeProject.id)}>Delete</button>
          </div>
          <p className="tip-text">The campaign builder chooses the lead single, format, and label allocation.</p>
        </> : activeCatalog ? <>
          <div className="music-detail-head">
            <div><div className="music-section-kicker">{activeCatalog.type} · {getReleaseFormat(activeCatalog.format || (streaming ? "streaming" : "cd")).short}</div><h2>{activeCatalog.title}</h2></div>
            <span className={`tag ${activeCatalog.outcome === "Viral" ? "t-gold" : activeCatalog.outcome === "Hit" ? "t-lime" : activeCatalog.outcome === "Moderate" ? "t-orange" : "t-red"}`}>{activeCatalog.outcome}</span>
          </div>
          <div className="music-detail-metrics">
            <span>Quality {(activeCatalog.quality / 10).toFixed(1)}</span>
            <span>Appeal {(activeCatalog.appeal ?? 5).toFixed(1)}</span>
            <span>Lifecycle {activeCatalog.lifecycle}</span>
            <span>{fmt(activeCatalog.weeklyStreams)} / wk</span>
            <span>Peak {fmt(activeCatalog.peakStreams)}</span>
            <span>{fmtMoney(activeCatalog.weeklyRevenue || 0)} this week</span>
            {streaming && <><span>Lifetime streaming {fmtMoney(activeCatalog.streamStats?.totalRevenue ?? 0)}</span>
            <span>Rate ${(activeCatalog.streamStats?.effectiveRate ?? BASE_STREAMING_RATE).toFixed(4)}/stream</span>
            <span>Premium {Math.round((activeCatalog.streamStats?.premiumRatio ?? activeCatalog.premiumRatio ?? 0.45) * 100)}%</span>
            <span>US {Math.round((activeCatalog.streamStats?.usShare ?? activeCatalog.geoDist?.US ?? 0.62) * 100)}%</span></>}
            <span>Radio {activeCatalog.radioAdds ?? 0} adds</span>
            {streaming && <span>Playlist {activeCatalog.playlistTier ?? "—"}</span>}
          </div>
          <div className="text-muted">Gross market: {fmtMoney(sales.physical)} physical{era.revenueMix.download > 0 && <> · {fmtMoney(sales.download)} downloads</>}{streaming && <> · {fmtMoney(sales.streaming)} streaming</>}</div>
          {lead && <div className="tip-text">Lead: <b>{lead.name}</b></div>}
          {lead?.origin && <div className="song-origin-line"><span>{lead.origin.label}</span><p>{lead.origin.text}</p><small>{formatOriginEffect(lead.origin)}</small></div>}
          <details className="music-nested-detail"><summary>Songs and origins</summary><div className="music-origin-list">{activeCatalog.tracks.map(track => <div key={track.name}><b>{track.name}</b><small>{track.origin?.label ?? "No story recorded"}{track.weeklyReach!==undefined ? ` · ${fmt(track.weeklyReach)} this week` : ""}{track.heat ? ` · ${fmt(track.heat)} heat` : ""}</small></div>)}</div></details>
          {state.pendingReissue?.releaseId === activeCatalog.id && <div className="text-sage">Reissue arrives next week.</div>}
          {activeCatalog.campaign && <div className="text-muted">Campaign: {activeCatalog.campaign.allocation.streaming}% {streaming ? 'streaming' : 'retail'} · {activeCatalog.campaign.allocation.radio}% radio · {activeCatalog.campaign.allocation.press}% press · {activeCatalog.campaign.allocation.live}% live {activeCatalog.campaign.approvalOverride ? "· overridden label notes" : ""}</div>}
          {streaming && (activeCatalog.streamStats?.totalStreams ?? 0) < SPOTIFY_MIN_STREAMS && <div className="text-rust">{fmt(SPOTIFY_MIN_STREAMS - (activeCatalog.streamStats?.totalStreams ?? 0))} to streaming threshold</div>}
          <div className="music-detail-actions">
            <button disabled={!!activeCatalog.foldedInto} className="btn btn-sm btn-lime" onClick={() => { doFocusPromotion(activeCatalog.id); onOpenDrawer("promote"); }}>{activeCatalog.foldedInto?"Included on album":"Push this release"}</button>
            {!activeCatalog.foldedInto && canReissue && <button className="btn btn-sm btn-lime" disabled={state.money < RELEASE_FORMATS[era.formats[0]].reissueCost} onClick={() => doReissueRelease(activeCatalog.id, era.formats.includes("streaming") ? "streaming" : era.formats.includes("cd") ? "cd" : era.formats[0])}>Reissue for {era.name}</button>}
          </div>
          {streaming && <details className="music-nested-detail"><summary>Platform and audience breakdown</summary><div className="music-detail-metrics">{STREAMING_PLATFORMS.map(platform => <span key={platform.id}>{platform.name}: {Math.round((activeCatalog.platformMix?.[platform.id] || 0) * 100)}%</span>)}</div></details>}
        </> : activeRelease ? <>
          <div className="music-detail-head"><div><div className="music-section-kicker">{activeRelease.type}</div><h2>{activeRelease.title}</h2></div><span className={`tag ${activeRelease.outcome === "Viral" ? "t-gold" : activeRelease.outcome === "Hit" ? "t-lime" : activeRelease.outcome === "Moderate" ? "t-orange" : "t-red"}`}>{activeRelease.outcome}</span></div>
          <div className="music-detail-metrics"><span>Peak reach {fmt(activeRelease.peakStreams)}</span><span>{fmtMoney(historyRevenue)} release revenue</span></div>
          <p className="tip-text">Catalog performance data is unavailable for this older release.</p>
        </> : <div className="empty-state">Select a project or release to see details.</div>}
      </section>
    </div>}

    {view === "insights" && <div className="music-insights stagger-1"><section className="music-insight-summary"><div><span>Weekly {streaming ? "streams" : "reach"}</span><strong>{fmt(weeklyStreams)}</strong></div><div><span>Weekly revenue</span><strong className="text-sage">{fmtMoney(weeklyRevenue)}</strong></div><div><span>Charting songs</span><strong>{mySongs.length}</strong></div></section>
      <Analytics s={state} onSelect={id=>{if(game.showRelease)return game.showRelease(id);setSelection({kind:"release",id});setView("workspace")}}/>
      <IndustryDesk s={state}/>
      <details className="music-insight-panel"><summary><span>Charts</span><small>{mySongs.length ? `${mySongs.length} of your songs charting` : "No songs charting"}</small></summary><div className="music-insight-body">{mySongs.map(item => <div key={item.id} className="chart-row me"><div className="chart-pos">#{item.pos}</div><div style={{ flex: 1 }}>{item.title}</div><div>{fmt(item.streams)}</div></div>)}<details className="music-nested-detail"><summary>Top 20 chart</summary>{chart.slice(0, 20).map(item => <div className={`chart-row ${item.isMe ? "me" : ""}`} key={`${item.pos}-${item.title}`}><div className="chart-pos">#{item.pos}</div><div style={{ flex: 1 }}>{item.title}</div><div className="text-muted">{item.artist}</div></div>)}</details></div></details>
    </div>}
    {view === "songbook" && <SongbookView state={state} />}
    {releaseTarget && <ReleaseCampaignBuilder project={releaseTarget} state={state} onClose={() => setReleaseTarget(null)} onLaunch={(index: number, allocation?: CampaignAllocation, override?: boolean, format?: ReleaseFormat,week?:number) => launch(releaseTarget.id, index, allocation, override, format,week)} onSubmit={(index: number, allocation: CampaignAllocation, format: ReleaseFormat) => { doSubmitLabelRelease(releaseTarget.id, index, allocation, format); setReleaseTarget(null); }} onRevise={(index: number, allocation: CampaignAllocation, format: ReleaseFormat) => { doReviseLabelSubmission(releaseTarget.id, index, allocation, format); setReleaseTarget(null); }} />}
  </div>;
}

type SongbookFilter = "all" | "signature" | "live" | "deep";

function SongbookView({ state }: { state: GameState }) {
  const [filter, setFilter] = useState<SongbookFilter>("all");
  const signature = getSignatureSongView(state);
  const signatureKey = signature ? `${signature.release.id}:${signature.trackIndex}` : null;
  const catalogGroups = state.catalog.filter(r=>!r.foldedInto)
    .sort((a, b) => (b.releasedWeek ?? 0) - (a.releasedWeek ?? 0))
    .map(release => ({
      id: release.id,
      title: release.title,
      type: release.type,
      inVault: false,
      leadTrackIndex: release.leadTrackIndex,
      tracks: release.tracks ?? [],
    }));
  const vaultGroups = state.unreleased.map(project => ({
    id: project.id,
    title: project.title,
    type: project.type,
    inVault: true,
    leadTrackIndex: project.leadTrackIndex,
    tracks: project.tracks ?? [],
  }));
  const groups = [...vaultGroups, ...catalogGroups].filter(group => group.tracks.length > 0);
  const visibleGroups = groups.map(group => ({
    ...group,
    rows: group.tracks
      .map((track, index) => ({ track, index }))
      .filter(({ track, index }) => {
        const isSignature = signatureKey === `${group.id}:${index}`;
        if (filter === "signature") return isSignature;
        if (filter === "live") return isSignature || (track.plays ?? 0) >= 3;
        if (filter === "deep") return !isSignature && index !== group.leadTrackIndex;
        return true;
      }),
  })).filter(group => group.rows.length > 0);

  return <div className="songbook stagger-1">
    {signature && <section className="songbook-signature" aria-label="Signature song">
      <div className="music-section-kicker">Your signature song</div>
      <h2>{signature.title}</h2>
      <p>{signature.origin?.text ?? "The one they know you for."}</p>
      <div className="songbook-signature-meta">
        {signature.origin?.label && <span>{signature.origin.label}</span>}
        <span>{signature.release.title}</span>
        {state.signatureSong?.sinceWeek && <span>Since week {state.signatureSong.sinceWeek}</span>}
        <span>{fmt(signature.heat)} heat</span>
        <span>{signature.plays} live plays</span>
      </div>
    </section>}
    <div className="songbook-filters" role="group" aria-label="Songbook filter">
      {([
        ["all", "All songs"],
        ["signature", "Signature"],
        ["live", "Live staples"],
        ["deep", "Deep cuts"],
      ] as Array<[SongbookFilter, string]>).map(([id, label]) => <button key={id} className={`btn btn-sm ${filter === id ? "btn-lime" : ""}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
    </div>
    {groups.length === 0 ? <div className="empty-state">Your songbook is empty. Write your first song.</div>
      : visibleGroups.length === 0 ? <div className="empty-state">No songs match this filter yet.</div>
        : visibleGroups.map(group => <section className="songbook-release" key={group.id}>
          <header className="songbook-release-head"><div><strong>{group.title}</strong><small>{group.type} · {group.inVault ? "In the vault" : `${group.tracks.length} song${group.tracks.length === 1 ? "" : "s"}`}</small></div></header>
          {group.rows.map(({ track, index }) => {
            const isSignature = signatureKey === `${group.id}:${index}`;
            return <details className={`songbook-song ${isSignature ? "is-signature" : ""}`} key={`${group.id}-${track.name}-${index}`}>
              <summary><b>{track.name}{isSignature && <span className="songbook-badge">Signature</span>}</b><span className="songbook-song-meta">{track.origin?.label ?? "No story recorded"}<br />{group.inVault ? "Unreleased" : `${fmt(track.heat ?? 0)} heat · ${track.plays ?? 0} plays`}</span></summary>
              <div className="songbook-song-body">
                {track.origin ? <><p>{track.origin.text}</p><small>{formatOriginEffect(track.origin)}</small></> : <p>No origin recorded for this song.</p>}
              </div>
            </details>;
          })}
        </section>)}
  </div>;
}

interface ReleaseCampaignBuilderProps {
  project: UnreleasedProject;
  state: GameState;
  onClose: () => void;
  onLaunch: (index: number, allocation?: CampaignAllocation, override?: boolean, format?: ReleaseFormat,week?:number) => void;
  onSubmit: (index: number, allocation: CampaignAllocation, format: ReleaseFormat) => void;
  onRevise: (index: number, allocation: CampaignAllocation, format: ReleaseFormat) => void;
}

export function ReleaseCampaignBuilder({ project, state, onClose, onLaunch, onSubmit, onRevise }: ReleaseCampaignBuilderProps) {
  const submission = state.pendingLabelSubmission?.projectId === project.id ? state.pendingLabelSubmission : null;
  const label = state.currentLabel;
  const needsApproval = !!label && (label.approvalRights.includes("singles") || label.approvalRights.includes("release date"));
  const [leadIndex, setLeadIndex] = useState(submission?.leadTrackIndex ?? project.leadTrackIndex ?? 0);
  const [allocation, setAllocation] = useState<CampaignAllocation>(submission?.allocation ?? DEFAULT_ALLOCATION);
  const era = getMarketEra(state.currentYear);
  const streaming = era.formats.includes("streaming");
  const [format, setFormat] = useState<ReleaseFormat>(submission?.releaseFormat ?? project.releaseFormat ?? (era.formats.includes("cd") ? "cd" : era.formats[0]));
  const [date,setDate]=useState(String(state.week));
  const week=Number(date);
  const forecast=outlook(state,project.type,week,project.id);
  const review=needsApproval && (!submission || submission.status==="revision_requested" || submission.status==="under_review");
  const [confirmLaunch, setConfirmLaunch] = useState(false);
  const total = Object.values(allocation).reduce((sum, value) => sum + value, 0);
  const perAlbum = label ? Math.floor(label.marketingCommitment / Math.max(1, label.albumsCommitted) * (project.type==='Single' ? .1 : project.type==='EP' ? .4 : 1)) : 0;
  const setShare = (channel: keyof CampaignAllocation, value: string) => setAllocation(current => ({ ...current, [channel]: Math.max(0, Math.min(100, Number(value) || 0)) }));
  const canSubmit = total === 100 && !submission?.status?.includes("under_review");

  const action = () => {
    if (!label) return onLaunch(leadIndex, undefined, false, format,week);
    if (submission?.status === "revision_requested") return onRevise(leadIndex, allocation, format);
    if (submission?.status === "held") return onLaunch(leadIndex, submission.allocation, true, submission.releaseFormat ?? format,week);
    if (submission?.status === "approved") return onLaunch(submission.leadTrackIndex, submission.allocation, false, submission.releaseFormat ?? format,week);
    if (needsApproval) return onSubmit(leadIndex, allocation, format);
    return onLaunch(leadIndex, allocation, false, format,week);
  };
  const actionLabel = !label ? "Release now" : submission?.status === "revision_requested" ? "Resubmit for final review" : submission?.status === "held" ? "Override & release (55% support)" : submission?.status === "approved" ? "Launch approved release" : needsApproval ? "Submit to A&R" : "Launch campaign";

  return <div className="modal-overlay" onClick={onClose}><div className="modal-box lead-single-picker" onClick={event => event.stopPropagation()}><div className="modal-title">{label ? "Release campaign" : "Choose the lead single"}</div><div className="tip-text">{submission?.reviewNote ?? (label ? `Label allocation: ${fmtMoney(perAlbum)} per committed album.` : "Quality drives critics. Commercial appeal gives the launch its lift.")}</div><div className="lead-single-list">{project.tracks.map((track, index: number) => { const development = getTrackDevelopment(track); const quality = development.qualityRating ?? (track.quality ? track.quality / 10 : project.avgQuality / 10); const appeal = development.appealRating ?? project.avgAppeal ?? 5; return <button className={`lead-single-option ${leadIndex === index ? "active" : ""}`} key={`${track.name}-${index}`} onClick={() => setLeadIndex(index)} disabled={submission?.status === "approved" || submission?.status === "held"}><span><b>{index + 1}. {track.name}</b><small>{track.featId ? "Guest feature" : "Original cut"}</small></span><span><i>Q {quality.toFixed(1)}</i><i>A {appeal.toFixed(1)}</i></span></button>; })}</div><div style={{ margin: "14px 0" }}><div className="contract-section-title">{era.name} distribution</div><label style={{ display: "flex", gap: 8, alignItems: "center" }}><span>Primary format</span><select value={format} onChange={event => setFormat(event.target.value as ReleaseFormat)} disabled={submission?.status === "approved" || submission?.status === "held"}>{era.formats.map(option => <option key={option} value={option}>{getReleaseFormat(option).label}</option>)}</select></label><small className="text-muted">{era.promotionNote}</small></div>
    {label && <div style={{ margin: "14px 0" }}><div className="contract-section-title">Campaign allocation <span className={total === 100 ? "text-sage" : "text-rust"}>({total}/100%)</span></div>{(["streaming", "radio", "press", "live"] as Array<keyof CampaignAllocation>).map(channel => <label key={channel} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, textTransform: "capitalize" }}><span style={{ width: 84 }}>{channel === 'streaming' && !streaming ? 'Retail' : channel}</span><input type="number" min="0" max="100" value={allocation[channel]} onChange={event => setShare(channel, event.target.value)} disabled={submission?.status === "approved" || submission?.status === "held"} style={{ width: 72 }} /><small>% {channel === "streaming" ? (streaming ? "launch streams" : "retail displays") : channel === "radio" ? "fame + radio pitch" : channel === "press" ? "critic reputation" : "fan conversion + tour demand"}</small></label>)}</div>}
    {label?.campaignFrozen && <div className="text-rust">Campaign support is frozen until the next accepted album delivery.</div>}
    {submission?.status === "held" && <div className="text-rust" style={{ marginBottom: 8 }}>Override: release now with 55% campaign support, -2 rep, and one approval strike.</div>}
    {!review && <section className="action-impact" aria-label="Release calendar">
      <label>Release week <input style={{width:100,fontSize:16}} type="number" min={state.week} value={date} onChange={e=>setDate(e.target.value)}/></label>
      <button className="btn btn-sm" onClick={()=>setDate(String(forecast.recommended))}>Use recommended week {forecast.recommended}</button>
      <span>{label?label.name+" · Earliest week "+forecast.earliest:"Independent · You choose the date"}</span>
      <strong>{forecast.reason || (forecast.percent>0?"+":"")+forecast.percent+"% projected launch impact"}</strong>
      <ReleaseTraffic s={state} genre={project.genre} week={week}/>
      <small>Audience fatigue {Math.round(state.marketSaturation??0)}/100 · {forecast.percent>0?'Anticipation building':forecast.percent<0?'Overexposure risk':'Clear window'}</small>
      {project.type==="Album"&&<small>Release advance singles first. Unused single drafts from this album will close on launch.</small>}
    </section>}
    <section className="action-impact" aria-label="Release impact"><strong>{review?"Next week":"Week "+date}</strong><span>{needsApproval && !submission ? "A&R reviews the campaign; release waits for approval." : `The release launches as ${getReleaseFormat(format).label}; quality, appeal, and campaign choices set its first-week result.`}</span></section>
    <button className="btn btn-lime btn-block" disabled={!canSubmit||(!review&&(!!forecast.reason||!Number.isInteger(week)||week<state.week))} onClick={() => setConfirmLaunch(true)}>{!review&&week>state.week?"Announce for week "+week:actionLabel}</button><button className="btn btn-ghost btn-block" onClick={onClose}>Back</button>
    {confirmLaunch && <div className="modal-overlay"><section className="modal-box" role="dialog" aria-modal="true" aria-labelledby="release-confirm-title"><div className="modal-title" id="release-confirm-title">Confirm release plan</div><p className="tip-text">Lead: <b>{project.tracks[leadIndex]?.name}</b> · Format: {getReleaseFormat(format).label}{label ? ` · Campaign: ${total}% allocated` : ""}. {needsApproval && !submission ? "This submits the plan to A&R for review." : week>state.week?"Announce for week "+week+". Cancel from the vault before launch.":"This commits the release and removes it from your unreleased vault."}</p><div className="modal-footer"><button className="btn btn-lime" onClick={() => { action(); setConfirmLaunch(false); }}>Confirm</button><button className="btn btn-ghost" onClick={() => setConfirmLaunch(false)}>Keep editing</button></div></section></div>}
    </div></div>;
}
