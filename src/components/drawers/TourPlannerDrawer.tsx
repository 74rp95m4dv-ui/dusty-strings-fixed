import {RouteCalendar} from "../CareerCalendar";
import { RouteBudget } from "../Accounts";
import { useState } from "react";
import { CITIES, VENUES, TOUR_PACES, fmt, fmtMoney } from "../../gameLogic";
import { getTourRouteSnapshot, regionalDemandLabel } from "../../gameSystems/careerDepth";
import { getBestOpenVenue } from "../../gameSystems/livingScene";
import { forecastRoute, forecastStop } from "../../gameSystems/venueForecast";

const bandClass = (lowPct: number, highPct: number) => {
  const mid = (lowPct + highPct) / 2;
  return mid >= 80 ? "hot" : mid < 35 ? "cold" : "";
};

export default function TourPlannerDrawer({ state, doToggleTourCity, doSetVenueTier, doSetTicketMult, doSetTourPace, doStartTour, doEditRoute, doFinancialChoice, onClose, onSwitchTab }: any) {
  const [confirmLaunch, setConfirmLaunch] = useState(false);
  const inQueue = new Set(state.tourQueue.map((q: any) => q.cityName));
  const route = getTourRouteSnapshot(state);
  const upfront = route.launchCost;
  const routeForecast = forecastRoute(state);

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()} style={{ maxHeight: "90vh" }}>
        <div className="drawer-handle" />
        <div className="drawer-title">Quick Tour Planner</div>
        <div className="tip-text" style={{ marginBottom: 12 }}>Pick cities and launch. Full planner is in the Live tab.</div>

        <div className="card" style={{ marginBottom: 10 }}>
          <div className="card-title">Venue Tier</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {VENUES.map((v: any) => (
              <button key={v.tier} className={`btn btn-sm ${state.tourVenue === v.tier ? "btn-lime" : ""}`} onClick={() => doSetVenueTier(v.tier)}>
                {v.tier}: {v.name}
              </button>
            ))}
          </div>
        </div>

        <div className="card" style={{ marginBottom: 10 }}>
          <div className="card-title">Ticket Price</div>
          <input aria-label="Ticket price multiplier" type="range" min={0.5} max={2.5} step={0.1} value={state.tourTicketMult} onChange={(e) => doSetTicketMult(parseFloat(e.target.value))} />
          <div style={{ textAlign: "center", fontSize: 12, marginTop: 4 }}>×{state.tourTicketMult.toFixed(1)}</div>
        </div>

        <div className="card" style={{ marginBottom: 10 }}>
          <div className="card-title">Route Pace</div>
          <div className="tip-text" style={{ marginBottom: 8 }}>Nights per week. Faster runs finish sooner and burn the band down faster.</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {TOUR_PACES.map((pace: any) => (
              <button key={pace.showsPerWeek} className={`btn btn-sm ${state.tourPace === pace.showsPerWeek ? "btn-lime" : ""}`} onClick={() => doSetTourPace(pace.showsPerWeek)} title={pace.blurb}>
                {pace.showsPerWeek}/wk · {pace.label}
              </button>
            ))}
          </div>
        </div>

        <div className="card" style={{ marginBottom: 10 }}>
          <div className="card-title">Route Snapshot</div>
          <div className="tip-text">{route.stops} stops · {fmt(route.seats)} seats · base door {fmtMoney(route.soldOutDoor)}</div>
          <div className="tip-text">Launch {fmtMoney(route.launchCost)} · projected fatigue {route.fatigue>=0?"+":""}{route.fatigue} · ≈{route.weeks} week{route.weeks === 1 ? "" : "s"} at this pace</div>
          {routeForecast.stops.length > 0 && (
            <div className="tip-text">Projected {routeForecast.lowFillPct}–{routeForecast.highFillPct}% full · {fmt(routeForecast.lowSeats)}–{fmt(routeForecast.highSeats)} attendees · {fmtMoney(routeForecast.lowDoor)}–{fmtMoney(routeForecast.highDoor)} door</div>
          )}
        </div>

        <div className="card" style={{ marginBottom: 10, maxHeight: 300, overflowY: "auto" }}>
          <div className="card-title">Cities ({state.tourQueue.length} selected)</div>
          {CITIES.map((c: any) => {
            const v = c.venues.find((v: any) => v.tier === state.tourVenue) ?? c.venues[c.venues.length - 1];
            const open = getBestOpenVenue(state, c.name, state.tourVenue);
            const forecast = open ? forecastStop(state, { cityName: c.name, venueName: open.name, venueTier: open.tier }) : null;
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

        <RouteCalendar s={state} edit={doEditRoute}/>
        <RouteBudget state={state} choose={doFinancialChoice}/>
        <div className="tip-text" style={{ marginBottom: 8 }}>Launch cost: {fmtMoney(upfront)} now. Up to {state.tourPace} stops resolve each week — each one adds fatigue. ≈{route.weeks} week{route.weeks === 1 ? "" : "s"} for this route.</div>
        <button className="btn btn-lime btn-block" disabled={state.tourQueue.length === 0} onClick={() => setConfirmLaunch(true)}>
          Launch Tour ({fmtMoney(upfront)})
        </button>
        <button className="btn btn-ghost btn-block" onClick={() => { onSwitchTab("live"); onClose(); }} style={{ marginTop: 8 }}>
          Open Full Planner →
        </button>
        <button className="btn btn-ghost btn-block" onClick={onClose} style={{ marginTop: 8 }}>Close</button>
        {confirmLaunch && <div className="modal-overlay"><section className="modal-box" role="dialog" aria-modal="true" aria-labelledby="tour-confirm-title"><div className="modal-title" id="tour-confirm-title">Launch this tour?</div><p className="tip-text">Pay {fmtMoney(upfront)} up front for {state.tourQueue.length} booked stop{state.tourQueue.length === 1 ? "" : "s"}. The route will start when you end the week.</p><div className="modal-footer"><button className="btn btn-lime" onClick={() => { doStartTour(); onClose(); }}>Launch tour</button><button className="btn btn-ghost" onClick={() => setConfirmLaunch(false)}>Review route</button></div></section></div>}
      </div>
    </div>
  );
}
