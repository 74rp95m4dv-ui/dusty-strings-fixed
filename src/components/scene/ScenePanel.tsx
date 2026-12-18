import { useState } from "react";
import { CITIES, RIVALS, fmt, fmtMoney, type GameState } from "../../gameLogic";
import {
  getActRelationship,
  getBestOpenVenue,
  getSceneActionQuote,
  getSceneChart,
  getSceneCity,
  getSceneCredits,
  getSceneEvents,
  getScenePerkStatuses,
  getSceneStandingTier,
  getVenueEconomy,
  scenePulseLine,
  venueStatusLabel,
  type SceneActionId,
} from "../../gameSystems/livingScene";
import { computeVenueForecast } from "../../gameSystems/venueForecast";

const REGIONS = Array.from(new Set(CITIES.map(city => city.region)));

function statusClass(status: string): string {
  return status === "thriving" ? "scene-status thriving"
    : status === "struggling" ? "scene-status struggling"
    : status === "closed" ? "scene-status closed"
    : "scene-status steady";
}

function bandClass(lowPct: number, highPct: number): string {
  const mid = (lowPct + highPct) / 2;
  return mid >= 80 ? "hot" : mid < 35 ? "cold" : "";
}

export interface ScenePanelProps {
  state: GameState;
  doSceneAction: (action: SceneActionId, cityName: string, targetId: string) => void;
  doClaimScenePerk: (cityName: string, perkId: string) => void;
}

/** #3 The living scene, as seen from the Career tab. */
export default function ScenePanel({ state, doSceneAction, doClaimScenePerk }: ScenePanelProps) {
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
  const perks = getScenePerkStatuses(scene);
  const credits = getSceneCredits(state, cityName, 5);
  const workedThisWeek = (scene?.lastActionWeek ?? 0) === state.week;
  const canWorkCity = cityName === (state.scene?.hometown ?? hometown)
    || (scene?.showsPlayed ?? 0) > 0
    || (scene?.lastVisitWeek ?? 0) > 0;
  const keyToCity = perks.some(item => item.perk.id === "key_to_city" && item.state === "claimed");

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
          {" "}{keyToCity
            ? "The city gave you its key — your standing here no longer fades."
            : "Play shows here to earn standing; it fades after two quiet weeks."}
        </div>
        <div className="scene-perks" aria-label="Standing perks">
          {perks.map(({ perk, state: perkState }) => (
            <div className={`scene-perk ${perkState}`} key={perk.id}>
              <div className="scene-perk-main">
                <span className="scene-perk-name">{perk.label}</span>
                <span className="tip-text">{perk.description}</span>
              </div>
              {perkState === "claimed" ? (
                <span className="scene-perk-tag claimed">Claimed ✓</span>
              ) : perkState === "claimable" ? (
                <button className="btn btn-sm btn-lime" onClick={() => doClaimScenePerk(cityName, perk.id)}>Claim</button>
              ) : (
                <span className="scene-perk-tag locked">Unlocks at {perk.minStanding}</span>
              )}
            </div>
          ))}
        </div>
        <div className="tip-text">
          {state.tourActive
            ? "Finish the tour before working the local scene."
            : !canWorkCity
              ? `Play a show in ${cityName.split(",")[0]} first to work this scene.`
              : workedThisWeek
                ? "You already worked the scene here this week."
                : "One scene action available in this city this week."}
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
            const lendQuote = getSceneActionQuote(state, cityName, "lend_hand", venue.name);
            return (
              <div className={`scene-venue-row ${status}`} key={venue.name}>
                <div className="scene-venue-top">
                  <span className="scene-venue-name">{venue.name}</span>
                  <span className={statusClass(status)}>{venueStatusLabel(status)}</span>
                </div>
                <div className="tip-text">
                  Tier {venue.tier} · {fmt(forecast?.capacity ?? economy?.capacity ?? venue.cap)} cap · {state.career && state.finance ? "See tour budget for terms" : venue.tier <= 2 ? "house pays you" : `book ${fmtMoney(forecast?.bookingCost ?? venue.tier * 180)}`}
                  {playCount > 0 ? ` · you've played it ${playCount}×` : ""}
                </div>
                {status === "closed" ? (
                  <div className="tip-text text-rust">
                    Closed until week {economy?.closedUntilWeek}.{fallback ? ` Next open room: ${fallback.name}.` : ""}
                  </div>
                ) : forecast ? (
                  <div className="scene-forecast">
                    <span className={`scene-fill ${bandClass(forecast.lowPct, forecast.highPct)}`}>
                      Expected {forecast.lowPct}–{forecast.highPct}%
                    </span>
                    <span className="tip-text">~{fmt(forecast.lowSeats)}–{fmt(forecast.highSeats)} of {fmt(forecast.capacity)} seats · {forecast.rating}</span>
                  </div>
                ) : null}
                <div className="scene-action-row">
                  <button
                    className="btn btn-sm"
                    disabled={!lendQuote.available}
                    title={lendQuote.reason}
                    onClick={() => doSceneAction("lend_hand", cityName, venue.name)}
                  >
                    {status === "closed" ? "Help reopen" : "Lend a hand"} · {lendQuote.energy} energy · {fmtMoney(lendQuote.money)}
                  </button>
                </div>
                {!lendQuote.available && lendQuote.reason && <div className="tip-text">{lendQuote.reason}</div>}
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
              <div className="tip-text">A show at {focusForecast.venueName} would land in a {focusForecast.lowPct}–{focusForecast.highPct}% band.</div>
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
          {acts.map(act => {
            const relationship = getActRelationship(act.relationship);
            const sitQuote = getSceneActionQuote(state, cityName, "sit_in", act.id);
            const writeQuote = getSceneActionQuote(state, cityName, "co_write", act.id);
            const reason = !sitQuote.available ? sitQuote.reason : !writeQuote.available ? writeQuote.reason : undefined;
            return (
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
                <div className="scene-rel">
                  <span className={`scene-rel-tier ${relationship.tier}`}>{relationship.label}</span>
                  <span className="tip-text">{act.relationship >= 0 ? "+" : ""}{Math.round(act.relationship)} · {act.residency}</span>
                </div>
                <div className="recoup-bar-bg">
                  <div className="recoup-bar-fill" style={{ width: `${Math.max(0, act.relationship)}%`, background: "var(--sage)" }} />
                </div>
                <div className="scene-action-row">
                  <button
                    className="btn btn-sm"
                    disabled={!sitQuote.available}
                    title={sitQuote.reason}
                    onClick={() => doSceneAction("sit_in", cityName, act.id)}
                  >
                    Sit in · {sitQuote.energy} energy
                  </button>
                  <button
                    className="btn btn-sm btn-lime"
                    disabled={!writeQuote.available}
                    title={writeQuote.reason}
                    onClick={() => doSceneAction("co_write", cityName, act.id)}
                  >
                    Co-write · {writeQuote.energy} energy
                  </button>
                </div>
                {reason && <div className="tip-text">{reason}</div>}
              </article>
            );
          })}
        </div>
      </div>

      <div className="scene-block" aria-label="Your co-writes">
        <div className="scene-block-title">Your credits</div>
        {credits.length === 0 ? (
          <p className="tip-text">No co-writes yet. Become a Friend and write with the locals.</p>
        ) : credits.map(credit => (
          <div className="scene-credit" key={credit.id}>
            <div className="scene-credit-title">“{credit.title}”</div>
            <div className="tip-text">with {credit.actName} · week {credit.week} · {credit.quality}/100</div>
          </div>
        ))}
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
