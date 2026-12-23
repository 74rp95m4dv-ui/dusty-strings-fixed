import { Heading, Showcase, useSectionStart } from "./Showcase";
import { TourMarkets } from "./TourMarkets";
import {ShowControls} from "./Concert";
import {RouteCalendar,WeekReport} from "./CareerCalendar";
import {liveSongs} from "../gameSystems/concert";
import {TeamSheet} from "./TourOperations";
import { RouteBudget, ShowSlip } from "./Accounts";
import { useMemo, useState } from "react";
import {
  CITIES, VENUES, fmtMoney, fmt,
  calculateSetlistSatisfaction,
  getVenuePerkDisplay,
  FESTIVALS,
  TOUR_PACES,
  type SetlistConfig,
} from "../gameLogic";
import Dialog from "./ui/Dialog";
import { getTourRouteSnapshot, regionalDemandLabel } from "../gameSystems/careerDepth";
import { getBestOpenVenue } from "../gameSystems/livingScene";
import { forecastRoute, forecastStop } from "../gameSystems/venueForecast";
import type { GameController } from "../useGameState";
import { getSavedSetlist, getSetlistIssue, getSetlistRewards, getSetlistSlots, getTourSetlistIssue } from "../gameSystems/setlist";

const signed = (value: number) => `${value >= 0 ? "+" : ""}${value}`;
const bandClass = (lowPct: number, highPct: number) => {
  const mid = (lowPct + highPct) / 2;
  return mid >= 80 ? "hot" : mid < 35 ? "cold" : "";
};

type LiveTabProps = {initialView?:"tour"|"offers"|"festivals"} & Pick<GameController,
  "state" | "doMarket" | "setSpotlightSong" | "configureShow" | "doToggleTourCity" | "doSetVenueTier" | "doSetTicketMult" | "doSetTourPace" |
  "doFinancialChoice" | "doEditRoute" | "doStartTour" | "doSetSetlist" | "doAcceptOpeningAct" |
  "doDismissOpeningActOffers" | "doAcceptFestival" | "doDismissFestivalOffers"
>;

export default function LiveTab(game: LiveTabProps) {
  const {
    state, doToggleTourCity, doSetVenueTier, doSetTicketMult, doSetTourPace, doStartTour, doEditRoute,
    doSetSetlist, doAcceptOpeningAct, doDismissOpeningActOffers,
    doAcceptFestival, doDismissFestivalOffers,
  } = game;
  const [sub, setSub] = useState<"tour" | "markets" | "setlist" | "offers" | "festivals" | "reputation">(game.initialView??"tour");
  useSectionStart(sub);
  const [confirmTour, setConfirmTour] = useState(false);
  const [draftEdits, setDraftEdits] = useState<SetlistConfig | null>(null);

  const inQueue = new Set(state.tourQueue.map((q) => q.cityName));
  const totalSlots = getSetlistSlots(state);
  const savedSetlist = getSavedSetlist(state);
  const draft = { ...(draftEdits ?? savedSetlist), totalSlots };
  const currentTotal = draft.deepCutCount + draft.hitCount + draft.newMaterialCount;
  const setlistValid = !getSetlistIssue(draft, totalSlots);
  const hasChanges = draft.deepCutCount !== savedSetlist.deepCutCount ||
    draft.hitCount !== savedSetlist.hitCount || draft.newMaterialCount !== savedSetlist.newMaterialCount ||
    draft.totalSlots !== savedSetlist.totalSlots;
  const launchSetlistIssue = state.tourQueue.length > 0 ? getTourSetlistIssue(state) : null;
  const route = getTourRouteSnapshot(state);
  const routeForecast = forecastRoute(state);
  const activeStop = state.tourActive ? state.tourActive.shows[state.tourActive.progress] : null;
  const activeForecast = activeStop ? forecastStop(state, activeStop) : null;
  // 38 cities × several rooms is too much to recompute on tab switches.
  const cityForecasts = useMemo(() => {
    const map = new Map<string, { open: ReturnType<typeof getBestOpenVenue>; forecast: ReturnType<typeof forecastStop> }>();
    for (const city of CITIES) {
      const open = getBestOpenVenue(state, city.name, state.tourVenue);
      const forecast = open ? forecastStop(state, state.tourQueue.find(q=>q.cityName===city.name)??{ cityName: city.name, venueName: open.name, venueTier: open.tier }) : null;
      map.set(city.name, { open, forecast });
    }
    return map;
  }, [state]);
  const setlistPreview = state.catalog?.length > 0
    ? calculateSetlistSatisfaction(draft, state.catalog, totalSlots)
    : null;
  const savedSetlistPreview = state.catalog?.length > 0
    ? calculateSetlistSatisfaction(savedSetlist, state.catalog, totalSlots)
    : null;
  const previewRewards = setlistPreview ? getSetlistRewards(setlistPreview) : null;

  const editSetlist = (field: "deepCutCount" | "hitCount" | "newMaterialCount", value: number) => {
    setDraftEdits(previous => ({ ...(previous ?? savedSetlist), [field]: value, totalSlots }));
  };

  return (
    <div className="animate-fadeIn">
      {sub!=="markets"&&<Heading s={state} title="Live" note={activeStop?.cityName??state.city}/>}
      {(state.tourActive?.shows??state.tourQueue).length>0&&<ol className="route-line">{(state.tourActive?.shows??state.tourQueue).map((stop,i)=><li key={i} aria-current={state.tourActive?.progress===i?"step":undefined}>{stop.cityName}</li>)}</ol>}
      <div className="subtabs">
        {(["tour", "markets", "setlist", "offers", "festivals", "reputation"] as const).map((t) => (
          <button key={t} className={`subtab-btn ${sub === t ? "active" : ""}`} onClick={() => setSub(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {sub==="markets"&&<TourMarkets s={state} act={game.doMarket} remove={i=>doEditRoute(i,"remove")} review={()=>setSub("tour")}/>}
      {/* TOUR */}
      {sub === "tour" && (
        <div className="stagger-1">
          <Showcase room="Live" label={activeStop?"On tour":"Tour planner"} status={activeStop?.cityName??state.city}
            title={activeStop?.venueName??VENUES.find(v=>v.tier===state.tourVenue)?.name??"Plan a tour"}
            description={activeStop?"Next show in "+activeStop.cityName:"Choose your stops and check local demand before booking."}
            facts={[["Stops",state.tourActive?.shows.length??state.tourQueue.length],["Set slots",totalSlots],["Energy",Math.round(state.energy)+"%"],["Fans",fmt(state.fans)]]}
            action={["Explore markets",()=>setSub("markets")]} list="On the road" rows={[
              {label:"Opening slots",detail:"Review support offers",image:"/calendar/Tickets.png",run:()=>setSub("offers"),meta:String(state.pendingOpeningActOffers?.length??0)},
              {label:"Festival dates",detail:"Invitations and bookings",image:"/calendar/Showcase.png",run:()=>setSub("festivals")},
              {label:"Edit setlist",detail:totalSlots+" song slots",image:"/calendar/Roadcase.png",run:()=>setSub("setlist")},
              {label:"Live reputation",detail:"Review your track record",image:"/ridgeline/Truck.png",run:()=>setSub("reputation")}
            ]}/>
          <ShowControls state={state} configureShow={game.configureShow}/>
          <WeekReport s={state}/>
          {state.tourActive ? (
            <div className="card card-active">
              <div className="card-title">On the road</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>
                Show {state.tourActive.progress + 1} of {state.tourActive.shows.length}
              </div>
              <div className="tip-text" style={{ marginTop: 4 }}>
                Next: {state.tourActive.shows[state.tourActive.progress]?.cityName ?? "Finishing up..."}
              </div>
              <div className="tip-text" style={{ marginTop: 6 }}>
                Pace: {(state.tourActive.showsPerWeek ?? 1)} show{(state.tourActive.showsPerWeek ?? 1) === 1 ? "" : "s"} per week. Slow it down if the band is fried.
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                {TOUR_PACES.map((pace) => (
                  <button
                    key={pace.showsPerWeek}
                    className={`btn btn-sm ${(state.tourActive?.showsPerWeek ?? 1) === pace.showsPerWeek ? "btn-lime" : ""}`}
                    onClick={() => doSetTourPace(pace.showsPerWeek)}
                    title={pace.blurb}
                  >
                    {pace.showsPerWeek}/wk · {pace.label}
                  </button>
                ))}
              </div>
              {activeStop?.booking&&<TeamSheet booking={activeStop.booking}/>}
              <RouteCalendar s={state} edit={doEditRoute}/>
              {activeForecast && (
                <div className="scene-forecast">
                  <span className={`scene-fill ${bandClass(activeForecast.lowPct, activeForecast.highPct)}`}>
                    Expected {activeForecast.lowPct}–{activeForecast.highPct}%
                  </span>
                  <span className="tip-text">
                    {activeForecast.venueName}
                    {activeForecast.substitutedFrom ? ` (moved from ${activeForecast.substitutedFrom})` : ""}
                    {" · "}~{fmt(activeForecast.lowSeats)}–{fmt(activeForecast.highSeats)} of {fmt(activeForecast.capacity)} seats · {activeForecast.rating}
                  </span>
                </div>
              )}
              {state.pendingTourAftercare && <div className="card-sm" style={{ marginTop: 10, color: "var(--amber)" }}>🌃 Choose your after-show move before the next week.</div>}
              <div className="sbar-track" style={{ marginTop: 10 }}>
                <div className="sbar-fill f-gold" style={{
                  width: `${(state.tourActive.progress / Math.max(1, state.tourActive.shows.length)) * 100}%`,
                }} />
              </div>
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                  <span>Band Morale</span>
                  <span>{state.tourMorale}%</span>
                </div>
                <div className="sbar-track" style={{ marginTop: 4 }}>
                  <div className="sbar-fill" style={{
                    width: `${state.tourMorale}%`,
                    background: state.tourMorale > 70 ? "var(--sage)" : state.tourMorale > 40 ? "var(--amber)" : "var(--rust)",
                  }} />
                </div>
              </div>
              {savedSetlistPreview && (
                <div className="card-sm" style={{ marginTop: 10 }}>
                  <div style={{ fontWeight: 600 }}>Saved setlist: {savedSetlistPreview.label} ({savedSetlistPreview.score}/100)</div>
                  <div className="tip-text">{savedSetlistPreview.feedback}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="tour-layout">
              <div className="tour-controls">
              <div className="card">
                <div className="card-title">Venue Tier</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {VENUES.map((v) => (
                    <button key={v.tier} className={`btn btn-sm ${state.tourVenue === v.tier ? "btn-lime" : ""}`} onClick={() => doSetVenueTier(v.tier)}>
                      {v.tier}: {v.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="card-title">Ticket Price</div>
                <input aria-label="Ticket price multiplier" type="range" min={0.5} max={2.5} step={0.1} value={state.tourTicketMult} onChange={(e) => doSetTicketMult(parseFloat(e.target.value))} />
                <div style={{ textAlign: "center", fontSize: 12, marginTop: 4 }}>×{state.tourTicketMult.toFixed(1)}</div>
                {state.tourQueue.some(q=>q.offer)&&<p className="tip-text">Market offers keep their own ticket prices and contracts. Edit them in Markets.</p>}
              </div>
              <div className="card">
                <div className="card-title">Route Pace</div>
                <div className="tip-text" style={{ marginBottom: 8 }}>How many nights the band plays each week. Faster runs finish sooner but burn the band down.</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {TOUR_PACES.map((pace) => (
                    <button key={pace.showsPerWeek} className={`btn btn-sm ${state.tourPace === pace.showsPerWeek ? "btn-lime" : ""}`} onClick={() => doSetTourPace(pace.showsPerWeek)} title={pace.blurb}>
                      {pace.showsPerWeek}/wk · {pace.label}
                    </button>
                  ))}
                </div>
                <div className="tip-text" style={{ marginTop: 6 }}>{TOUR_PACES.find(pace => pace.showsPerWeek === state.tourPace)?.blurb}</div>
              </div>
              </div>
              <div className="card city-list">
                <div className="card-title">Cities ({state.tourQueue.length} selected)</div>
                <div style={{ maxHeight: 320, overflowY: "auto" }}>
                  {CITIES.map((c) => {
                    const v = c.venues.find((v) => v.tier === state.tourVenue) ?? c.venues[c.venues.length - 1];
                    const { open, forecast } = cityForecasts.get(c.name) ?? { open: null, forecast: null };
                    const isIn = inQueue.has(c.name);
                    return (
                      <button key={c.name} type="button" className={`city-row ${isIn ? "booked" : ""}`} onClick={() => doToggleTourCity(c.name)} aria-pressed={isIn}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{c.name}</div>
                          <div className="tip-text">{open?.name ?? v.name} • {fmt(forecast?.capacity ?? v.cap)} cap</div>
                          <div className="tip-text">{regionalDemandLabel(state, c.name)}</div>
                          {forecast && (
                            <div className="scene-forecast">
                              <span className={`scene-fill ${bandClass(forecast.lowPct, forecast.highPct)}`}>Expected {forecast.lowPct}–{forecast.highPct}%</span>
                              <span className="tip-text">~{fmt(forecast.lowSeats)}–{fmt(forecast.highSeats)} seats · {forecast.rating}</span>
                            </div>
                          )}
                          {open?.movedFromPreferred && <div className="tip-text text-rust">Preferred room is closed — {open.name} instead.</div>}
                        </div>
                        <div style={{ fontSize: 18 }}>{isIn ? "✓" : "+"}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="card-sm" style={{ marginBottom: 8 }}>
                {state.tourQueue.length > 0 && (
                  <RouteCalendar s={state} edit={doEditRoute}/>
                )}
                <div className="tip-text">{route.stops} stops · {fmt(route.seats)} seats · base door {fmtMoney(route.soldOutDoor)}</div>
                <div className="tip-text">Launch {fmtMoney(route.launchCost)} · projected fatigue {route.fatigue>=0?"+":""}{route.fatigue} · ≈{route.weeks} week{route.weeks === 1 ? "" : "s"} at this pace</div>
                {routeForecast.stops.length > 0 && (
                  <div className="tip-text">
                    Projected {routeForecast.lowFillPct}–{routeForecast.highFillPct}% full · {fmt(routeForecast.lowSeats)}–{fmt(routeForecast.highSeats)} attendees · {fmtMoney(routeForecast.lowDoor)}–{fmtMoney(routeForecast.highDoor)} door
                  </div>
                )}
                {routeForecast.stops[0] && (
                  <details className="scene-why">
                    <summary>How the next stop is calculated</summary>
                    <ul>
                      {routeForecast.stops[0].factors.map(factor => (
                        <li key={factor.label} className={`scene-factor ${factor.tone}`}>
                          <span>{factor.label}</span><strong>{factor.value}</strong>
                        </li>
                      ))}
                    </ul>
                    {routeForecast.stops[0].warnings.map(warning => (
                      <div className="tip-text text-rust" key={warning}>{warning}</div>
                    ))}
                    <div className="tip-text">Based on this week's draw, setlist, room health, and reputation. Audience reach, releases, and burnout before the show can still move it.</div>
                  </details>
                )}
              </div>
              {routeForecast.stops.length > 0 && (
                <div className="card-sm" style={{ marginBottom: 8 }} aria-label="Forecast by stop">
                  <div className="card-title">Forecast by stop</div>
                  {routeForecast.stops.map((stop, index) => (
                    <div className="scene-forecast" key={`${stop.cityName}-${index}`}>
                      <span className="scene-fill">{index + 1}. {stop.cityName.split(",")[0]} {stop.lowPct}–{stop.highPct}%</span>
                      <span className="tip-text">
                        {state.tourQueue[index]?.offer&&<>{state.tourQueue[index].offer} · {fmtMoney(stop.ticket)} · </>}{state.tourQueue[index]?.capture&&"Recording · "}{stop.venueName}{stop.substitutedFrom ? ` (moved from ${stop.substitutedFrom})` : ""} · ~{fmt(stop.lowSeats)}–{fmt(stop.highSeats)} seats · {stop.rating}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="tip-text" style={{ marginBottom: 8 }}>Upfront route cost: {fmtMoney(route.launchCost)}. Up to {state.tourPace} stops resolve each week — every one builds fatigue.</div>
              {state.streetHustle?.microRouteReady && !state.streetHustle.microRouteUsed && <div className="tip-text" style={{ marginBottom: 8 }}>Street Hustle Micro Route ready: choose up to 3 stops and your street contacts cover the crew advance.</div>}
              <RouteBudget state={state} choose={game.doFinancialChoice}/>
              {launchSetlistIssue && <div className="card-sm" role="status">
                <p className="tip-text">{launchSetlistIssue}</p>
                <button type="button" className="btn btn-sm" onClick={() => setSub("setlist")}>Edit Setlist</button>
              </div>}
              <button className="btn btn-lime btn-block" disabled={state.tourQueue.length === 0 || !!launchSetlistIssue} onClick={() => setConfirmTour(true)}>
                Launch Tour ({fmtMoney(route.launchCost)})
              </button>
              {confirmTour && <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmTour(false); }}><Dialog titleId="live-tour-confirm" onClose={() => setConfirmTour(false)}><div className="modal-title" id="live-tour-confirm">Launch this tour?</div><p className="tip-text">You will pay {fmtMoney(route.launchCost)} now and commit to {state.tourQueue.length} stop{state.tourQueue.length === 1 ? "" : "s"}. You can still abort later at a reputation cost.</p><div className="modal-footer"><button data-dialog-initial className="btn btn-lime" onClick={() => { doStartTour(); setConfirmTour(false); }}>Launch tour</button><button className="btn btn-ghost" onClick={() => setConfirmTour(false)}>Review route</button></div></Dialog></div>}
            </div>
          )}
        </div>
      )}

      {/* SETLIST */}
      {sub === "setlist" && (
        <div className="stagger-1">
          <div className="card">
            <div className="card-title">Setlist Builder</div>
            <div className="tip-text" style={{ marginBottom: 10 }}>
              Required set length: {totalSlots} songs
              <br />Deep cuts vs hits vs new material affects fan satisfaction
              <br />Edit your mix, then save it to use it at shows. Unsaved edits are discarded when you leave Live.
            </div>

            <div className="gig-picks">
              {["Opener","Feature","Closer"].map((label,i)=><label key={label}>{label}
                <select value={state.spotlightSongs?.[i]??""} onChange={e=>game.setSpotlightSong(i,e.target.value)}>
                  <option value="">Band’s choice</option>
                  {liveSongs(state).map(song=><option key={song.id} value={song.id}>{song.title} · {song.source}</option>)}
                </select>
              </label>)}
              <p>Song picks save immediately. Your band fills the remaining slots. Requests and onstage choices can change the running order.</p>
            </div>
            <SetlistSlider
              label="🎵 Deep Cuts"
              desc="Earns rep with diehard fans"
              value={draft.deepCutCount}
              onChange={v => editSetlist("deepCutCount", v)}
              max={totalSlots}
            />
            <SetlistSlider
              label="🔥 Hits"
              desc="Maximizes fan satisfaction"
              value={draft.hitCount}
              onChange={v => editSetlist("hitCount", v)}
              max={totalSlots}
            />
            <SetlistSlider
              label="✨ New Material"
              desc="Can win new fans, but too much risks alienating casuals"
              value={draft.newMaterialCount}
              onChange={v => editSetlist("newMaterialCount", v)}
              max={totalSlots}
            />

            <div role="status" aria-live="polite" style={{
              padding: 10,
              background: setlistValid ? "var(--sage-d)" : "var(--rust-d)",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 600,
              color: setlistValid ? "var(--sage)" : "var(--rust)",
              marginTop: 10,
            }}>
              Total: {currentTotal} / {totalSlots} songs {setlistValid ? "✓" : "⚠"}
            </div>
            {!setlistValid && <p className="tip-text">Adjust the mix to exactly {totalSlots} songs before saving.</p>}
            {hasChanges && <p className="tip-text">Changes have not been saved.</p>}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
              <button type="button" className="btn btn-lime" disabled={!setlistValid || !hasChanges}
                onClick={() => { doSetSetlist(draft); setDraftEdits(null); }}>Save Setlist</button>
              <button type="button" className="btn btn-ghost" disabled={!draftEdits}
                onClick={() => setDraftEdits(null)}>Reset Changes</button>
            </div>

            {setlistPreview && previewRewards && (
              <div className="card-sm" style={{ marginTop: 12 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Preview: {setlistPreview.label}</div>
                {!setlistValid && <div className="tip-text">Provisional preview — this draft has an incorrect song count.</div>}
                <div style={{ fontSize: 20, fontWeight: 700, margin: "4px 0" }}>{setlistPreview.score}/100</div>
                <div className="tip-text" style={{ fontStyle: "italic" }}>"{setlistPreview.feedback}"</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, fontSize: 11 }}>
                  <span style={{ color: previewRewards.rep < 0 ? "var(--rust)" : "var(--sage)" }}>{signed(previewRewards.rep)} rep</span>
                  <span style={{ color: previewRewards.fans < 0 ? "var(--rust)" : "var(--amber)" }}>{signed(previewRewards.fans)} fans</span>
                </div>
                <div className="tip-text">Additive setlist bonuses per show. Audience satisfaction also affects attendance.</div>
              </div>
            )}
            {!setlistPreview && <p className="tip-text">Release music to see audience satisfaction and show rewards.</p>}
          </div>
        </div>
      )}

      {/* OPENING ACTS */}
      {sub === "offers" && (
        <div className="stagger-1">
          <div className="card">
            <div className="card-title">Opening Act Offers</div>
            {(!state.pendingOpeningActOffers || state.pendingOpeningActOffers.length === 0) && !state.activeOpeningAct && (
              <div className="empty-state">No offers. Keep building your rep!</div>
            )}
            {state.activeOpeningAct && (
              <div className="card-sm" style={{ background: "var(--sage-d)", marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>🎤 Currently Opening For</div>
                <div style={{ fontSize: 16, fontWeight: 700, margin: "4px 0" }}>{state.activeOpeningAct.headlinerName}</div>
                <div className="tip-text">
                  {state.activeOpeningAct.showsCount} shows · {fmtMoney(state.activeOpeningAct.payPerShow)}/show
                  <br />Exposure: ×{state.activeOpeningAct.exposureMultiplier.toFixed(1)} fan multiplier
                </div>
              </div>
            )}
            {state.pendingOpeningActOffers?.map((offer) => (
              <div key={offer.id} className="card" style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{offer.headlinerName}</div>
                <div className="tip-text">
                  {offer.showsCount} shows · {fmtMoney(offer.payPerShow)}/show · ×{offer.exposureMultiplier.toFixed(1)} exposure
                </div>
                <div className="tip-text">{offer.description}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button className="btn btn-sm btn-lime" onClick={() => doAcceptOpeningAct(offer.id)}>Accept</button>
                  <button className="btn btn-sm" onClick={doDismissOpeningActOffers}>Decline</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FESTIVALS */}
      {sub === "festivals" && (
        <div className="stagger-1">
          <div className="card">
            <div className="card-title">Festival Bookings</div>

            {state.festivalBookings?.filter((b) => !b.completed).length > 0 && (
              <>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: "var(--sage)" }}>📅 Upcoming</div>
                {state.festivalBookings.filter((b) => !b.completed).map((booking) => {
                  const fest = FESTIVALS.find((f) => f.id === booking.festivalId);
                  return (
                    <div key={booking.festivalId} className="card" style={{ marginBottom: 8, borderColor: "var(--sage)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div style={{ fontWeight: 600 }}>{fest?.emoji} {booking.festivalName}</div>
                        <span className={`tag ${booking.stage === "main" ? "t-gold" : booking.stage === "secondary" ? "t-lime" : "t-gray"}`}>
                          {booking.stage} stage
                        </span>
                      </div>
                      <div className="tip-text" style={{ marginTop: 4 }}>
                        Week {booking.performanceWeek} · {fmtMoney(booking.pay)} · +{fmt(booking.fanExposure)} fans
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {state.pendingFestivalOffers?.length > 0 && (
              <>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, marginTop: 12, color: "var(--amber)" }}>📨 Offers</div>
                {state.pendingFestivalOffers.map((offer) => {
                  const fest = FESTIVALS.find((f) => f.id === offer.festivalId);
                  return (
                    <div key={offer.festivalId} className="card" style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div style={{ fontWeight: 600 }}>{fest?.emoji} {offer.festivalName}</div>
                        <span className={`tag ${offer.stage === "main" ? "t-gold" : offer.stage === "secondary" ? "t-lime" : "t-gray"}`}>
                          {offer.stage} stage
                        </span>
                      </div>
                      <div className="tip-text" style={{ marginTop: 4 }}>
                        {fmtMoney(offer.pay)} · +{fmt(offer.fanExposure)} fans · Week {offer.performanceWeek}
                      </div>
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button className="btn btn-sm btn-lime" onClick={() => doAcceptFestival(offer.festivalId)}>Accept</button>
                        <button className="btn btn-sm" onClick={doDismissFestivalOffers}>Decline All</button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {state.completedFestivals?.length > 0 && (
              <>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, marginTop: 12, color: "var(--muted)" }}>✓ Completed</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {state.completedFestivals.map((fid: string) => {
                    const fest = FESTIVALS.find((f) => f.id === fid);
                    return (
                      <span key={fid} className="tag t-gray">{fest?.emoji} {fest?.name}</span>
                    );
                  })}
                </div>
              </>
            )}

            {(!state.pendingFestivalOffers || state.pendingFestivalOffers.length === 0) &&
             (!state.festivalBookings || state.festivalBookings.filter((b) => !b.completed).length === 0) &&
             (!state.completedFestivals || state.completedFestivals.length === 0) && (
              <div className="empty-state">No festival bookings yet. Build fame and rep!</div>
            )}
          </div>
        </div>
      )}

      {/* VENUE REPUTATION */}
      {sub === "reputation" && (
        <div className="stagger-1">
          <div className="card">
            <div className="card-title">Venue Reputation</div>
            <div className="tip-text" style={{ marginBottom: 10 }}>
              Play the same venues repeatedly to unlock perks.
            </div>
            {Object.keys(state.venueReputations || {}).length === 0 && (
              <div className="empty-state">No venue reputation yet. Start touring!</div>
            )}
            {Object.values(state.venueReputations || {}).map((rep) => {
              const perk = getVenuePerkDisplay(rep.venueName, rep.playCount);
              return (
                <div key={rep.venueName} className="card" style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{rep.venueName}</div>
                    <span className="tag t-lime">{rep.playCount} plays</span>
                  </div>
                  <div className="tip-text" style={{ marginTop: 4 }}>
                    {perk.label !== "No perks" && perk.label !== "No perk yet" ? (
                      <span className="text-sage">🏆 {perk.label}</span>
                    ) : (
                      <span>{perk.nextTier}</span>
                    )}
                  </div>
                  <div className="tip-text">Last played: Week {rep.lastPlayedWeek}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tour History (always visible at bottom) */}
      <div className="sec-div">Tour History</div>
      {(!state.tourHistory || state.tourHistory.length === 0) && <div className="empty-state">No shows yet.</div>}
      {state.tourHistory?.slice(0, 10).map((h, i: number) => (
        <div className="news-item" key={i}>
          <div className="news-week">W{h.week}</div>
          <div>{h.venueCap > 0 && h.seats >= h.venueCap && <span className="ink-stamp">Sold out</span>}<b>{h.cityName}</b> @ {h.venueName} — {h.attendancePct}% full • {fmtMoney(h.net)} net{h.live&&<p className="tip-text">{h.live.encore?"Encore":"Closer"} · {h.live.song.title} · Crowd {h.live.excitement} · Bond {h.live.bond}</p>}{h.receipt && <ShowSlip r={h.receipt}/>}</div>
        </div>
      ))}
    </div>
  );
}

function SetlistSlider({ label, desc, value, onChange, max }: {
  label: string; desc: string; value: number; onChange: (v: number) => void; max: number;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600 }}>
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="tip-text" style={{ marginBottom: 4 }}>{desc}</div>
      <div style={{ display: "flex", gap: 4 }}>
        <button type="button" className="btn btn-sm" aria-label={`Decrease ${label}`} disabled={value <= 0} onClick={() => onChange(Math.max(0, value - 1))}>−</button>
        <button type="button" className="btn btn-sm" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>+</button>
      </div>
    </div>
  );
}
