import { useState } from "react";
import { CITIES, RIVALS, fmt, fmtMoney, type GameState } from "../../gameLogic";
import {
  getBestOpenVenue,
  getSceneChart,
  getSceneCity,
  getSceneEvents,
  getSceneStandingTier,
  getVenueEconomy,
  scenePulseLine,
  venueStatusLabel,
} from "../../gameSystems/livingScene";
import { computeVenueForecast } from "../../gameSystems/venueForecast";

const REGIONS = Array.from(new Set(CITIES.map(city => city.region)));

function statusClass(status: string): string {
  return status === "thriving" ? "scene-status thriving"
    : status === "struggling" ? "scene-status struggling"
    : status === "closed" ? "scene-status closed"
    : "scene-status steady";
}

export interface ScenePanelProps {
  state: GameState;
}

/** #3 The living scene, as seen from the Career tab. */
export default function ScenePanel({ state }: ScenePanelProps) {
  const hometown = state.city || CITIES[0].name;
  const [selectedCity, setSelectedCity] = useState(hometown);
  const cityName = CITIES.some(city => city.name === selectedCity) ? selectedCity : hometown;
  const city = CITIES.find(item => item.name === cityName) ?? CITIES[0];
  const scene = getSceneCity(state, cityName);
  const acts = getSceneChart(state, cityName);
  const events = getSceneEvents(state, cityName, 6);
  const standing = scene?.standing ?? 0;
  const tier = getSceneStandingTier(standing);
  const nextTier = tier.next;
  const nextProgress = nextTier === null ? 100 : Math.max(0, Math.min(100, ((standing - tier.min) / Math.max(1, nextTier - tier.min)) * 100));
  const focusVenue = city.venues.find(venue => venue.tier === state.tourVenue) ?? city.venues[0];
  const focusForecast = focusVenue ? computeVenueForecast(state, cityName, focusVenue.name) : null;

  return (
    <section className="card span-full scene-panel" aria-label="Living scene">
      <div className="scene-panel-head">
        <div>
          <div className="card-title">The Scene</div>
          <div className="tip-text">{scenePulseLine(state, cityName)}</div>
        </div>
        <label className="scene-city-picker">
          <span className="tip-text">City</span>
          <select value={cityName} onChange={event => setSelectedCity(event.target.value)} aria-label="Scene city">
            {REGIONS.map(region => (
              <optgroup key={region} label={region}>
                {CITIES.filter(item => item.region === region).map(item => (
                  <option key={item.name} value={item.name}>{item.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      <div className="scene-standing">
        <div className="scene-standing-top">
          <span>{tier.label}</span>
          <strong>{Math.round(standing)}<small>/100</small></strong>
        </div>
        <div className="recoup-bar-bg">
          <div className="recoup-bar-fill" style={{ width: `${nextProgress}%`, background: "var(--amber)" }} />
        </div>
        <div className="tip-text">
          {nextTier === null ? "You are the hometown hero. The scene plays your songs back to you." : `${nextTier - Math.round(standing)} standing to the next tier.`}
          {" "}Play shows here to earn standing; it fades after two quiet weeks.
        </div>
      </div>

      <div className="scene-grid">
        <div className="scene-block" aria-label="Venue board">
          <div className="scene-block-title">Venue board</div>
          {city.venues.map(venue => {
            const economy = getVenueEconomy(state, cityName, venue.name);
            const forecast = computeVenueForecast(state, cityName, venue.name);
            const status = economy?.status ?? "steady";
            const playCount = state.venueReputations?.[venue.name]?.playCount ?? 0;
            const fallback = status === "closed" ? getBestOpenVenue(state, cityName, venue.tier) : null;
            return (
              <div className={`scene-venue-row ${status}`} key={venue.name}>
                <div className="scene-venue-top">
                  <span className="scene-venue-name">{venue.name}</span>
                  <span className={statusClass(status)}>{venueStatusLabel(status)}</span>
                </div>
                <div className="tip-text">
                  Tier {venue.tier} · {fmt(economy?.capacity ?? venue.cap)} cap · book {fmtMoney(economy?.cost ?? venue.cost)}
                  {playCount > 0 ? ` · you've played it ${playCount}×` : ""}
                </div>
                {status === "closed" ? (
                  <div className="tip-text text-rust">
                    Closed until week {economy?.closedUntilWeek}.{fallback ? ` Next open room: ${fallback.name}.` : ""}
                  </div>
                ) : forecast ? (
                  <div className="scene-forecast">
                    <span className={`scene-fill ${forecast.fillPct >= 80 ? "hot" : forecast.fillPct < 35 ? "cold" : ""}`}>
                      Predicted {forecast.fillPct}%
                    </span>
                    <span className="tip-text">range {forecast.lowPct}–{forecast.highPct}% · ~{fmt(forecast.seats)} of {fmt(forecast.capacity)} seats · {forecast.rating}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
          {focusForecast && (
            <details className="scene-why">
              <summary>How the {focusForecast.venueName} forecast is built</summary>
              <ul>
                {focusForecast.factors.map(factor => (
                  <li key={factor.label} className={`scene-factor ${factor.tone}`}>
                    <span>{factor.label}</span><strong>{factor.value}</strong>
                  </li>
                ))}
              </ul>
              {focusForecast.warnings.map(warning => (
                <div className="tip-text text-rust" key={warning}>{warning}</div>
              ))}
              <div className="tip-text">A show at {focusForecast.venueName} would land near {focusForecast.fillPct}% ({focusForecast.lowPct}–{focusForecast.highPct}% band).</div>
            </details>
          )}
        </div>

        <div className="scene-block" aria-label="Local chart">
          <div className="scene-block-title">Local chart</div>
          {acts.map((act, index) => (
            <div className="scene-act-row" key={act.id}>
              <span className="scene-act-rank">{index + 1}</span>
              <div className="scene-act-main">
                <div className="scene-act-top">
                  <span className="scene-act-name">{act.name}</span>
                  <span className="tip-text">{Math.round(act.buzz)} buzz</span>
                </div>
                <div className="recoup-bar-bg">
                  <div className="recoup-bar-fill" style={{ width: `${act.buzz}%`, background: "var(--sage)" }} />
                </div>
                <div className="tip-text">{act.archetype} · {act.residency}</div>
              </div>
            </div>
          ))}
          <div className="scene-act-row">
            <span className="scene-act-rank">—</span>
            <div className="scene-act-main">
              <div className="scene-act-top">
                <span className="scene-act-name">You</span>
                <span className="tip-text">{tier.label}</span>
              </div>
              <div className="recoup-bar-bg">
                <div className="recoup-bar-fill" style={{ width: `${standing}%`, background: "var(--amber)" }} />
              </div>
              <div className="tip-text">{Math.round(standing)} local standing · {scene?.showsPlayed ?? 0} shows played here</div>
            </div>
          </div>
        </div>
      </div>

      <div className="scene-block" aria-label="Scene regulars">
        <div className="scene-block-title">Regulars</div>
        <div className="scene-regulars">
          {acts.map(act => (
            <article className="card-sm scene-regular" key={act.id}>
              <div className="scene-act-top">
                <span className="scene-act-name">{act.name}</span>
                <span className="tag">{act.genre}</span>
              </div>
              <p className="tip-text">{act.bio}</p>
              <div className="tip-text">
                {act.lastReleaseTitle
                  ? <>Last drop: <i>{act.lastReleaseTitle}</i>{typeof act.lastReleaseQuality === "number" ? ` · ${Math.round(act.lastReleaseQuality)}/100` : ""}</>
                  : "No release yet."}
              </div>
              <div className="tip-text">Relationship {act.relationship >= 0 ? "+" : ""}{Math.round(act.relationship)} · {act.residency}</div>
            </article>
          ))}
        </div>
      </div>

      <div className="scene-block" aria-label="Recent scene news">
        <div className="scene-block-title">Recent</div>
        {events.length === 0 ? (
          <p className="tip-text">A quiet few weeks in {cityName.split(",")[0]}. The regulars are still playing.</p>
        ) : events.map(event => (
          <article className={`scene-event ${event.tone}`} key={event.id}>
            <div className="scene-event-week">Week {event.week}</div>
            <div>
              <div className="scene-event-headline">{event.headline}</div>
              <p className="tip-text">{event.body}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="scene-block" aria-label="Named rivals">
        <div className="scene-block-title">Named rivals</div>
        {state.rivals.length === 0 ? <div className="empty-state">No rivals yet. The scene will find you.</div> : state.rivals.map(rival => {
          const def = RIVALS.find(item => item.id === rival.id);
          return (
            <div className="card-sm" key={rival.id} style={{ marginBottom: 6 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{def?.name ?? rival.id}</div>
              <div className="tip-text">Fame {rival.fame.toFixed(0)} · Fans {fmt(rival.fans)} · Rel {rival.relationship > 0 ? "+" : ""}{rival.relationship}</div>
              {rival.lastReleaseTitle && <div className="tip-text" style={{ marginTop: 2 }}>Last drop: <i>{rival.lastReleaseTitle}</i></div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
