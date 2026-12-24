import CityVisit from "./CityVisit";
import { Scene, exhibits } from "./Scene";

import RoomView from "./scene/RoomView";
import { useRef, useState } from "react";
import {CalendarSummary} from "./CareerCalendar";
import {hasStreaming} from "../gameLogic";
import {Transport,isRecording} from "./scene/Transport";
import {Sleeve,Trend,venuePhoto} from "./Records";
import { getStudio,getProjectPipelineStage,fmt, fmtMoney, getCareerTierIdx, getCareerReadiness, CAREER_TIERS, getBurnoutTier, getFeature } from "../gameLogic";
import type { FestivalBooking } from "../gameLogic";
import type { GameController } from "../useGameState";
import { getSignatureSongView } from "../gameSystems/songbook";
import type { DrawerType, TabId } from "./GameScreen";
import Dialog from "./ui/Dialog";
import Icon from "./ui/Icon";
import PageHead from "./ui/PageHead";
import Section from "./ui/Section";
import StatBand from "./ui/StatBand";
import Meter from "./ui/Meter";

import EmptyState from "./ui/EmptyState";

type DashboardProps = Pick<GameController,
  "state" | "advance" | "doTakeVacation" | "doAbortTour" | "doFinishProject" |
  "doScrubProject" | "doDismissLabelOffers" | "doDismissManagerOffers" |
  "doAcceptManagerOffer" | "doAcceptFeatureRequest" | "doDismissFeatureRequests" |
  "doAcceptOpeningAct" | "doDismissOpeningActOffers" | "doAcceptFestival" |
  "doDismissFestivalOffers" | "doAcceptPublishingOffer" | "doDismissPublishingOffers" |
  "doAcceptSyncOffer" | "doDismissSyncOffers" | "doStreetCircuit" | "doSetStreetLodging"
> & {
  obscured?:boolean;
  onOpenDrawer: (d: DrawerType) => void;
  onSwitchTab: (tab: TabId,sub?:"offers"|"festivals"|"finances"|"songbook"|"calendar") => void;
};

export default function DashboardTab(props: DashboardProps) {
  const s = props.state;
  const [confirmation, setConfirmation] = useState<"scrub" | "abort" | null>(null);
  const tier = CAREER_TIERS[getCareerTierIdx(s.fame)];
  const fameCap = getCareerReadiness(s).fameCap;
  const burn = getBurnoutTier(s.burnout ?? 0);
  const signature = getSignatureSongView(s);
  const street = s.streetHustle && !s.streetHustle.graduated ? s.streetHustle : null;
  const streetSetBooked = !!street?.pendingPerformance || street?.lastCircuitWeek === s.week;
  const focusStreetHustle = () => document.getElementById("street-hustle-command")?.scrollIntoView({ behavior: "auto", block: "center" });

  const nextTier = CAREER_TIERS[(tier?.idx ?? 0) + 1];
  const tierPct = nextTier
    ? Math.max(0, Math.min(100, ((s.fame - (tier?.fameReq ?? 0)) / Math.max(1, nextTier.fameReq - (tier?.fameReq ?? 0))) * 100))
    : 100;

  const totalPending =
    (s.pendingLabelOffers?.length || 0) +
    (s.pendingManagerOffers?.length || 0) +
    (s.pendingFeatureRequests?.length || 0) +
    (s.pendingOpeningActOffers?.length || 0) +
    (s.pendingFestivalOffers?.length || 0) +
    (s.pendingPublishingOffers?.length || 0) +
    (s.pendingSyncOffers?.length || 0);
  const p=s.project;
  const upcoming=s.calendar?.launches.find(l=>l.id===s.unreleased[0]?.id);
  const stop=s.tourActive?.shows[s.tourActive.progress];
  const stage=p?getProjectPipelineStage(p):null;
  const latest=[...s.discography,...s.catalog].sort((a,b)=>b.releasedWeek-a.releasedWeek)[0];
  const record=s.catalog.find(r=>r.id===latest?.id);
  const festival=s.festivalBookings?.find(b=>!b.completed);
  const [room,setRoom]=useState<boolean | null>(null);
  const showRoom=room??isRecording(p);
  const studio=()=>props.onOpenDrawer("studio");
  const review=()=>s.pendingOpeningActOffers?.length?props.onSwitchTab("live","offers"):
    s.pendingFestivalOffers?.length?props.onSwitchTab("live","festivals"):s.pendingFeatureRequests?.length?props.onOpenDrawer("offers"):props.onSwitchTab("office");
  const lead=p? [p.weddingHold?"Wedding gig":p.studioBreakThisWeek?"Studio break":stage==="recording"?"Recording session":stage==="complete"?"Session complete":stage+" session",p.title,
    [p.type,p.tracks.length+" "+(p.tracks.length===1?"track":"tracks"),getStudio(p.studioId)?.name].join("  ·  "),"Continue recording"] :
    stop?["On tour",stop.cityName,stop.venueName,"View next show"]:
    street?["Street circuit",s.city,street.pendingPerformance?.name??"Build a following, one set at a time.","View street circuit"]:
    upcoming?["Release scheduled",s.unreleased[0].title,"Launch · Week "+upcoming.week,"View release plan"]:
    s.unreleased.length?["Ready to release",s.unreleased[0].title,"Choose a lead track and plan your launch.","Plan release"]:
    [latest?"Back in the studio":"First session",latest?"Your next record":"Cut your first record",latest?"Choose a studio and start a new track.":"Choose a studio and start writing your first track.","Start a session"];
  const openLead=()=>p?studio():stop?props.onSwitchTab("live"):street?focusStreetHustle():s.unreleased.length?props.onOpenDrawer("unreleased"):studio();
  const wk=p?Math.min(p.totalWeeks,Math.max(1,p.totalWeeks-p.weeksLeft+1)):0;
  const activeDeals = s.activeBrandDeals.length + (s.currentLabel ? 1 : 0) + (s.currentManager ? 1 : 0) + (s.currentPublishing ? 1 : 0);

  const menu=useRef<HTMLDialogElement>(null);
  const calendar=()=>props.onSwitchTab("career","calendar");
  const tour=()=>props.onSwitchTab("live");
  const promote=()=>props.onOpenDrawer("promote");
  const restBlocked=(s.vacationCooldown??0)>0;
  const view=()=>{setRoom(!showRoom);document.querySelector(".ds-content")?.scrollTo(0,0)};
  const actions=[
    {label:"Calendar",run:calendar,icon:"calendar"},
    {label:"Tour",run:tour,icon:"tour"},
    {label:"Promote",run:promote,icon:"promote"}
  ] as const;
  return (
    <div className="ds-dash">
      <section className="home-lead">
        <div className="home-copy">
          <small>{p||stop||street||s.unreleased.length?lead[0]:"This week"}</small>
          <h1>{lead[1]}</h1>
          <p>{lead[2]}</p>
          {p&&<div className="pass"><span>{Array.from({length:Math.max(1,p.totalWeeks)},(_,i)=><i key={i} className={i<wk?"filled":""}/>)}</span>Week {wk} of {p.totalWeeks}</div>}
          <button onClick={openLead}>{lead[3]} <span aria-hidden="true">→</span></button>
          <CityVisit year={s.currentYear}/>
        </div>
        <div className="atelier-stage home-art" data-art="Home">
          {!showRoom&&!p&&stop?<img className="show-photo" src={venuePhoto(stop.venueTier)} alt=""/>:
          showRoom?<div className="session-hero">{props.obscured?<Transport/>:<RoomView cover rolling={isRecording(p)} inspect={station=>{if(station)props.onSwitchTab("music")}}><Transport rolling={isRecording(p)}/></RoomView>}</div>:
            <Scene views={[[s.awardsWon.length?"Award collection":s.totalReleases?"Record collection":"First apartment",
              s.awardsWon.length?"/desk/Legend.webp":s.totalReleases?"/desk/Established.webp":"/desk/Flat.webp"],...exhibits.Home]}
              pins={[[66,55,"Record at the desk",studio],[67,25,"View career",()=>props.onSwitchTab("career")],
                [36,56,"Open calendar",()=>props.onSwitchTab("career","calendar")]]}/>}
        </div>
      </section>
      <dl className="home-facts">
        {[["Fans",fmt(s.fans)],["Superfans",fmt(s.superfans??0)],["Energy",Math.round(s.energy)+"%"],["Burnout",Math.round(s.burnout??0)+"%"]].map(([label,value])=>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <section className="home-actions">
        <h2>Weekly actions</h2>
        {actions.map(a=><button key={a.label} onClick={a.run}><Icon name={a.icon}/>{a.label}</button>)}
        <button aria-haspopup="dialog" onClick={()=>menu.current?.showModal()}>
          <Icon name="more"/><span>More</span><b>Weekly actions</b><i aria-hidden="true">›</i>
        </button>
      </section>
      <dialog className="game-menu weekly-menu" ref={menu} aria-label="Weekly actions"
        onClick={e=>{if(e.target===e.currentTarget||(e.target as Element).closest("button"))menu.current?.close()}}>
        <header>Weekly actions<button aria-label="Close">×</button></header>
        <p>{s.city} · {s.genre} · {s.currentLabel?.name??"Independent"}</p>
        {actions.map(a=><button className="mobile-action" key={a.label} onClick={a.run}>{a.label}</button>)}
        <button onClick={studio}>Record</button>
        <button onClick={()=>props.onOpenDrawer("unreleased")}>Release <span>{s.unreleased.length} ready</span></button>
        <button onClick={()=>props.onOpenDrawer("offers")}>Deals</button>
        <button onClick={()=>props.onOpenDrawer("grind")}>Hustle</button>
        <button disabled={restBlocked||s.money<2200} onClick={props.doTakeVacation}>Rest <span>{restBlocked?"On cooldown":"$2,200"}</span></button>
        <button onClick={view}>{showRoom?"Overview":"Studio view"}</button>
      </dialog>
      <div className="desk-body">
      <CalendarSummary s={s}/>
      {s.money < 0 && (
        <div className="ds-alert" role="alert">
          <div>
            <strong>You're in the red</strong>
            <p>Trim costs, take a loan, or book income before the next week.</p>
          </div>
          <button className="ds-link" onClick={() => props.onSwitchTab("office","finances")}>Open office</button>
        </div>
      )}

      <div className="week-grid">
      <section className="week">
        <h2>Up next</h2>
        {totalPending>0&&<button onClick={review}><b>Offer</b><span>{s.pendingOpeningActOffers?.[0]?.headlinerName?"Opening slot for "+s.pendingOpeningActOffers[0].headlinerName:totalPending+" pending offer"+(totalPending===1?"":"s")}</span>Review →</button>}
        {festival&&<button onClick={()=>props.onSwitchTab("live","festivals")}><b>Show</b><span>{festival.festivalName}</span>Week {festival.performanceWeek}</button>}
        {stop&&<button onClick={()=>props.onSwitchTab("live")}><b>Tour</b><span>{stop.venueName}</span>Itinerary →</button>}
        {p&&<button onClick={studio}><b>Studio</b><span>{p.title}</span>{p.weeksLeft} wk left</button>}
        {!!s.unreleased.length&&<button onClick={()=>props.onOpenDrawer("unreleased")}><b>Master</b><span>{s.unreleased[0].title}</span>{upcoming?"Week "+upcoming.week:"Release →"}</button>}
        {latest&&<button onClick={()=>props.onOpenDrawer("promote")}><b>Release</b><span>{s.activePromotion?.releaseTitle??latest.title}</span>Promote →</button>}
        {!p&&!stop&&!latest&&!s.unreleased.length&&<button onClick={openLead}><b>{street?"Street":"Studio"}</b><span>{street?"Choose a set":"Write your first song"}</span>Open →</button>}
        {!stop&&!festival&&<button onClick={()=>props.onSwitchTab("live")}><b>Live</b><span>Build a route</span>Plan →</button>}
        {!latest&&<button onClick={()=>props.onSwitchTab("office","finances")}><b>Office</b><span>Weekly expenses</span>{fmtMoney(s.weeklyExpenses)}</button>}
      </section>
      <section className="latest">
        <h2>{latest?"Latest release":"Next milestone"}</h2>
        {latest?<button onClick={()=>props.onSwitchTab("streaming")}><Sleeve release={latest}/>
          <span><strong>{latest.title}</strong>{latest.type}
          <span>{record? <>{hasStreaming(s.currentYear) ? "Streams" : "Reach"} this week · <b>{record.weeklyStreams.toLocaleString()}</b></>:latest.outcome}</span>
          {(s.streamHistory?.length??0)>1&&<span className="micro">Catalog {hasStreaming(s.currentYear) ? "streams" : "reach"}<Trend streaming={hasStreaming(s.currentYear)} values={s.streamHistory.slice(-12)}/></span>}</span>
        </button>:<button onClick={()=>props.onSwitchTab("career")}><span><strong>{nextTier?.name??tier.name}</strong>
          <span>{tier.name} · {Math.round(s.fame)} fame</span><span className="ds-progress"><i style={{width:tierPct+"%"}}/></span>
          <span>{nextTier?.flavor??tier.flavor}</span></span></button>}
      </section>
      </div>


      {street && (
        <section id="street-hustle-command" className="ds-board" tabIndex={-1} aria-label="Street Hustle command center">
          <div className="ds-board__head">
            <span className="ds-kicker">Street Hustle</span>
            <h2>Make this week count.</h2>
            <p className="ds-board__copy">
              {street.pendingPerformance
                ? `${street.pendingPerformance.name} is booked. Tips and listeners settle when you end the week.`
                : street.lastCircuitWeek === s.week
                  ? "You already played a Street Circuit set this week. Take care of your lodging and settle up at week’s end."
                  : "Pick one legal set. Each crowd builds cash, listeners, and your name."}
            </p>
            <div className="ds-cred">
              <strong>{street.credibility}</strong>
              <span>Street Cred</span>
            </div>
          </div>

          <div className="ds-board__grid">
            <div>
              <span className="ds-board__label">Tonight's set</span>
              <div className="ds-picks">
                {([
                  ["tunnel", "Park Tunnel", "$55", "+18 listeners", "-10 energy"],
                  ["platform", "Subway Platform", "$80", "+25 listeners", "-18 energy"],
                  ["patio", "Late-night Patio", "$115", "+30 listeners", "-25 energy · burnout"],
                ] as const).map(([id, name, cash, listeners, cost]) => (
                  <button key={id} className="ds-pick" disabled={streetSetBooked} onClick={() => props.doStreetCircuit(id)}>
                    <strong>{name}</strong>
                    <span>{cash} · {listeners}</span>
                    <small>{cost}</small>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="ds-board__label">This week's lodging</span>
              <div className="ds-picks">
                {([
                  ["couch", "Couch", "$0 · -8 energy"],
                  ["room", "Weekly room", "$75 · -2 energy"],
                  ["motel", "Cheap motel", "$160 · rested"],
                ] as const).map(([id, name, terms]) => (
                  <button key={id} className={`ds-pick ${street.lodging === id ? "is-selected" : ""}`} onClick={() => props.doSetStreetLodging(id)}>
                    <strong>{name}</strong>
                    <span>{terms}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="ds-board__note">
              {!street.diyReleased ? street.credibility >= 3 ? <><strong>DIY Single unlocked.</strong> Self-produce one track for $150 in <button className="ds-link" onClick={() => props.onOpenDrawer("studio")}>Studio</button>.</> : <>Next unlock: earn <strong>{3 - street.credibility} more Street Cred</strong> for a $150 DIY Single.</> : !street.microRouteUsed && street.credibility >= 4 ? <><strong>Micro Route ready.</strong> Your street contacts cover the crew advance for a three-stop route in <button className="ds-link" onClick={() => props.onSwitchTab("live")}>Live</button>.</> : !street.microRouteUsed ? <>Next unlock: earn <strong>{4 - street.credibility} more Street Cred</strong> for a contact-backed Micro Route.</> : <>Keep building toward graduation: 3 releases, 4 shows, and 500 fans ends survival lodging.</>}
            </p>
          </div>
        </section>
      )}

      <PageHead
        kicker={`Weekly planner · Week ${s.week}`}
        title={tier?.name || "Independent Artist"}
        dek={burn.desc}
        aside={
          <div className="ds-tierprogress">
            <div className="ds-tierprogress__row">
              <span>{nextTier ? `Tier ${tier?.idx + 1} — ${tier?.name}` : "Top of the bill"}</span>
              <span>{nextTier ? `Next: ${nextTier.name}` : "No higher tier"}</span>
            </div>
            <div className="ds-progress">
              <i style={{ width: `${tierPct}%` }} />
            </div>
            <div className="ds-tierprogress__row">
              <span>Fame {Math.round(s.fame)}</span>
              <span>{nextTier ? `${Math.max(0, Math.round(nextTier.fameReq - s.fame))} to go` : "Maxed"}</span>
            </div>
            {fameCap < 100 && (
              <p className="ds-tierprogress__note">
                Fame is capped at {fameCap} until your foundation grows. Extra fame converts to hype.
              </p>
            )}
          </div>
        }
      />

      <div className="ds-spread">
        <div className="ds-col">
          <Section title="In the works" meta={s.project || s.tourActive ? "Active" : "Open calendar"}>
            {s.project && (
              <div className="ds-manifest__row is-active">
                <span className="ds-manifest__index">01</span>
                <div className="ds-manifest__body">
                  <div className="ds-manifest__title">{s.project.title}</div>
                  <div className="ds-manifest__meta">
                    {s.project.type} · {s.project.tracks.length} track{s.project.tracks.length === 1 ? "" : "s"} · {s.project.weeksLeft} week{s.project.weeksLeft === 1 ? "" : "s"} left
                    {s.project.mode && s.project.mode !== "standard" ? ` · ${s.project.mode}` : ""}
                  </div>
                  <div className="ds-manifest__progress">
                    <i style={{ width: `${((s.project.totalWeeks - s.project.weeksLeft) / Math.max(1, s.project.totalWeeks)) * 100}%` }} />
                  </div>
                  <div className="ds-manifest__actions">
                    <button className="ds-link" onClick={studio}>Review masters</button>
                    <button className="ds-link ds-link--danger" onClick={studio}>Manage project</button>
                  </div>
                </div>
                <span className="ds-tag is-amber">Session</span>
              </div>
            )}

            {s.tourActive && (
              <div className="ds-manifest__row is-active">
                <span className="ds-manifest__index">02</span>
                <div className="ds-manifest__body">
                  <div className="ds-manifest__title">On tour</div>
                  <div className="ds-manifest__meta">
                    Show {s.tourActive.progress + 1} of {s.tourActive.shows.length} · next: {s.tourActive.shows[s.tourActive.progress]?.cityName ?? "wrapping up"}
                  </div>
                  {s.pendingTourAftercare && <div className="ds-manifest__note">Choose your after-show move before the next week.</div>}
                  <div className="ds-manifest__progress">
                    <i style={{ width: `${(s.tourActive.progress / Math.max(1, s.tourActive.shows.length)) * 100}%` }} />
                  </div>
                  <div className="ds-manifest__actions">
                    <button className="ds-link ds-link--danger" onClick={() => setConfirmation("abort")}>Abort tour</button>
                  </div>
                </div>
                <span className="ds-tag is-sage">Route</span>
              </div>
            )}

            {!s.project && !s.tourActive && (
              <EmptyState>The calendar is open. Book a session, cut a release, or map a route.</EmptyState>
            )}
          </Section>

          <Section title="This week" meta={`Week ${s.week}`}>
            <div className="ds-facts">
              {s.project && <div className="ds-facts__row"><span>Studio</span><p>{s.project.pipelineStage ?? "writing"} pass for <i>{s.project.title}</i> · {s.project.weeksLeft} week{s.project.weeksLeft === 1 ? "" : "s"} remaining.</p></div>}
              {s.tourActive && <div className="ds-facts__row"><span>Live</span><p>{s.tourActive.shows[s.tourActive.progress]?.cityName ?? "tour wrap"} is next · show {s.tourActive.progress + 1} of {s.tourActive.shows.length}.</p></div>}
              {s.activePromotion && <div className="ds-facts__row"><span>Push</span><p>{s.activePromotion.pendingAction ? `${s.activePromotion.releaseTitle} has a move locked in` : `choose a release push for "${s.activePromotion.releaseTitle}" or hold steady`} before ending the week.</p></div>}
              {!s.project && !s.tourActive && !s.activePromotion && <div className="ds-facts__row"><span>Open week</span><p>Choose a recording, release, live, or business action before advancing.</p></div>}
              <div className="ds-facts__row"><span>End week</span><p>Pays recurring income and expenses, advances active work, and may trigger industry events.</p></div>
            </div>
          </Section>

          <Section title="Condition" meta={burn.label ?? undefined}>
            <div className="ds-condition">
              <Meter label="Fame" value={s.fame} max={100} tone="amber" />
              <Meter label="Reputation" value={s.rep} max={100} tone="sage" />
              <Meter label="Energy" value={s.energy} max={100} tone="steel" />
              <Meter label="Hype" value={s.hype} max={100} tone="copper" />
              <Meter label="Burnout" value={s.burnout ?? 0} max={100} tone="oxblood" />
            </div>
            <p className="ds-caption">{burn.desc}</p>
            <details className="ds-note">
              <summary>How fame works</summary>
              <p>Fame grows from releases, radio, festivals, awards, and story moments. It decays after a stretch without a release. {s.career?"Recognition cushions that decline. Strong live performances in new markets build reputation.":"Early-career caps convert extra fame into hype."}</p>
            </details>
          </Section>
        </div>

        <div className="ds-col">
          {totalPending > 0 && (
            <Section title="Waiting on you" meta={`${totalPending} open`}>
              <div className="ds-list">
                {s.pendingLabelOffers?.length > 0 && <OfferRow label="Label offer" detail="Review terms in Office" count={s.pendingLabelOffers.length} onClick={() => props.onSwitchTab("office")} />}
                {s.pendingManagerOffers?.length > 0 && <OfferRow label="Manager offer" detail="Review terms in Office" count={s.pendingManagerOffers.length} onClick={() => props.onSwitchTab("office")} />}
                {s.pendingFeatureRequests?.length > 0 && <OfferRow label="Feature request" detail={`From ${getFeature(s.pendingFeatureRequests[0]?.featureId ?? "")?.name ?? "an artist"}`} onClick={() => props.onOpenDrawer("offers")} />}
                {s.pendingOpeningActOffers?.length > 0 && <OfferRow label="Opening act offer" detail={s.pendingOpeningActOffers[0]?.headlinerName ?? "Support slot"} onClick={() => props.onSwitchTab("live","offers")} />}
                {s.pendingFestivalOffers?.length > 0 && <OfferRow label="Festival offer" detail={s.pendingFestivalOffers[0]?.festivalName ?? "Festival"} onClick={() => props.onSwitchTab("live","festivals")} />}
                {s.pendingPublishingOffers?.length > 0 && <OfferRow label="Publishing offer" detail={s.pendingPublishingOffers[0]?.publisherName ?? "Publisher"} onClick={() => props.onSwitchTab("office")} />}
                {s.pendingSyncOffers?.length > 0 && <OfferRow label="Sync offer" detail={s.pendingSyncOffers[0]?.showName ?? "Placement"} onClick={() => props.onSwitchTab("office")} />}
              </div>
            </Section>
          )}

          {s.festivalBookings?.filter((b: FestivalBooking) => !b.completed).length > 0 && (
            <Section title="Festival calendar" meta={`${s.festivalBookings.filter((b: FestivalBooking) => !b.completed).length} booked`}>
              <div className="ds-list">
                {s.festivalBookings.filter((b: FestivalBooking) => !b.completed).map((b: FestivalBooking) => (
                  <div className="ds-list__row" key={b.festivalId}>
                    <div className="ds-list__main">
                      <span className="ds-list__title">{b.festivalName}</span>
                      <span className="ds-list__sub">{b.stage} stage</span>
                    </div>
                    <span className="ds-list__value">Wk {b.performanceWeek}</span>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title="Business" meta={activeDeals ? `${activeDeals} active` : "No deals"}>
            {activeDeals === 0 ? (
              <EmptyState>No active deals. Build your rep to get offers.</EmptyState>
            ) : (
              <div className="ds-list">
                {s.activeBrandDeals.map((d) => (
                  <div className="ds-list__row" key={d.id}>
                    <div className="ds-list__main">
                      <span className="ds-list__title">{d.name} <span className="ds-tag is-amber">Brand</span></span>
                      <span className="ds-list__sub">{d.weeksLeft} wk left</span>
                    </div>
                    <span className="ds-list__value">{fmtMoney(d.weeklyIncome)}/wk</span>
                  </div>
                ))}
                {s.currentLabel && (
                  <div className="ds-list__row">
                    <div className="ds-list__main">
                      <span className="ds-list__title">{s.currentLabel.name} <span className="ds-tag is-sage">Label</span></span>
                      <span className="ds-list__sub">{s.currentLabel.weeksLeft} wk left</span>
                    </div>
                  </div>
                )}
                {s.currentManager && (
                  <div className="ds-list__row">
                    <div className="ds-list__main">
                      <span className="ds-list__title">{s.currentManager.name} <span className="ds-tag is-steel">Manager</span></span>
                    </div>
                  </div>
                )}
                {s.currentPublishing && (
                  <div className="ds-list__row">
                    <div className="ds-list__main">
                      <span className="ds-list__title">{s.currentPublishing.publisherName} <span className="ds-tag">Publishing</span></span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Section>

          {signature && (
            <Section title="Signature song" meta="Songbook">
              <blockquote className="ds-quote">
                <p>{signature.title}</p>
                <small>{signature.origin?.text ?? "The one they know you for."}</small>
                <button className="ds-link" onClick={() => props.onSwitchTab("music","songbook")}>Open songbook</button>
              </blockquote>
            </Section>
          )}

          <Section title="Dispatch" meta={s.log.length ? `Latest ${Math.min(3, s.log.length)}` : "Quiet"}>
            {s.log.length === 0 ? (
              <EmptyState>No events yet. Start your career!</EmptyState>
            ) : (
              <div className="ds-dispatch">
                {s.log.slice(0, 3).map((entry, i: number) => (
                  <div className={`ds-dispatch__item ${entry.type === "good" || entry.type === "great" ? "is-good" : entry.type === "bad" ? "is-bad" : ""}`} key={i}>
                    <span className="ds-dispatch__week">W{entry.week}</span>
                    <p className="ds-dispatch__text">
                      {/^Paid off the .* loan early\./.test(entry.msg) && <span className="ink-stamp">Paid</span>}
                      {entry.msg}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <div className="ds-inline-link">
              <button className="ds-link" onClick={() => props.onSwitchTab("career")}>All news in Career</button>
            </div>
          </Section>
        </div>
      </div>

      </div>
      {confirmation && <div className="modal-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmation(null); }}>
        <Dialog titleId="confirm-action-title" onClose={() => setConfirmation(null)}>
          <div className="modal-title" id="confirm-action-title">{confirmation === "scrub" ? "Scrub this project?" : "Abort this tour?"}</div>
          <p className="tip-text">{confirmation === "scrub"
            ? "This permanently deletes the current recording project and all of its unfinished tracks. No cash is refunded."
            : `This cancels the remaining ${Math.max(0, (s.tourActive?.shows.length ?? 0) - (s.tourActive?.progress ?? 0))} show(s). You will lose reputation but recover energy and burnout.`}</p>
          <div className="modal-footer">
            <button data-dialog-initial className="btn btn-danger" onClick={() => { if (confirmation === "scrub") props.doScrubProject(); else props.doAbortTour(); setConfirmation(null); }}>Confirm</button>
            <button className="btn btn-ghost" onClick={() => setConfirmation(null)}>Keep playing</button>
          </div>
        </Dialog>
      </div>}
    </div>
  );
}

function OfferRow({ label, detail, count, onClick }: { label: string; detail: string; count?: number; onClick: () => void }) {
  return (
    <button className="ds-list__row ds-list__row--action" onClick={onClick}>
      <div className="ds-list__main">
        <span className="ds-list__title">{label}</span>
        <span className="ds-list__sub">{detail}</span>
      </div>
      <span className="ds-list__value">{count ?? 1} →</span>
    </button>
  );
}
