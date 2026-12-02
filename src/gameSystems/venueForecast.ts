import {
  CITIES,
  burnoutShowMult,
  calculateSetlistSatisfaction,
  clamp,
  fmt,
  getVenuePerkForVenue,
  getVenueReputation,
  type GameState,
  type TourStop,
} from "../gameLogic";
import { getLiveCatalogMultiplier, getRegionalDemand } from "./careerDepth";
import { getSetlistSlots, getSavedSetlist } from "./setlist";
import { computeShowFill, computeShowTicket } from "./liveDemand";
import {
  getBestOpenVenue,
  getSceneShowContext,
  getVenueEconomy,
  venueStatusLabel,
  type VenueEconomy,
} from "./livingScene";

/**
 * Venue fill forecast.
 *
 * This is not an estimate bolted onto the show math — it calls the same
 * `computeShowFill` and `computeShowTicket` helpers the resolver uses, with the
 * same regional, repertoire, setlist, burnout, and local-scene modifiers. If a
 * show happened right now with no intervening state change, the forecast and
 * the result are identical.
 */

export type ForecastRating = "Sold out" | "Strong" | "Solid" | "Toss-up" | "Long shot";

export interface VenueForecastFactor {
  label: string;
  value: string;
  tone: "up" | "down" | "flat";
}

export interface VenueFillForecast {
  cityName: string;
  venueName: string;
  venueTier: number;
  showWeek: number;
  status: VenueEconomy;
  venueStatus: string;
  bookable: boolean;
  closedUntilWeek: number;
  capacity: number;
  demand: number;
  seats: number;
  fillPct: number;
  lowPct: number;
  highPct: number;
  ticket: number;
  bookingCost: number;
  projectedDoor: number;
  rating: ForecastRating;
  factors: VenueForecastFactor[];
  warnings: string[];
}

export interface ForecastOverrides {
  fans?: number;
  rep?: number;
  burnout?: number;
  decayIndex?: number;
  week?: number;
}

function signedPercent(value: number): string {
  const pct = Math.round((value - 1) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

function toneFor(value: number): "up" | "down" | "flat" {
  if (value > 1.001) return "up";
  if (value < 0.999) return "down";
  return "flat";
}

export function ratingForFill(fillPct: number): ForecastRating {
  if (fillPct >= 100) return "Sold out";
  if (fillPct >= 80) return "Strong";
  if (fillPct >= 55) return "Solid";
  if (fillPct >= 35) return "Toss-up";
  return "Long shot";
}

function buildForecast(
  state: GameState,
  cityName: string,
  venueName: string,
  overrides: ForecastOverrides,
): VenueFillForecast | null {
  const city = CITIES.find(item => item.name === cityName);
  const venue = city?.venues.find(item => item.name === venueName);
  if (!city || !venue) return null;

  const economy = getVenueEconomy(state, cityName, venueName);
  if (!economy) return null;

  const week = overrides.week ?? ((state.week ?? 1) + 1);
  const fans = Math.max(0, overrides.fans ?? state.fans ?? 0);
  const rep = clamp(overrides.rep ?? state.rep ?? 0, 0, 100);
  const burnout = clamp(overrides.burnout ?? state.burnout ?? 0, 0, 100);
  const decayIndex = Math.max(0, overrides.decayIndex ?? 0);

  const regional = getRegionalDemand(state, cityName, week);
  const live = getLiveCatalogMultiplier(state);
  const campaign = (state.campaignLiveBoostWeeks ?? 0) > 0 ? 1 + (state.campaignLiveBoost ?? 0) : 1;
  const identity = state.currentCareerIdentity === "road_warrior" ? 1.08 : 1;
  const scene = getSceneShowContext(state, cityName, venueName);
  // The resolver freezes the price when the tour launches, so read the active
  // tour first and fall back to the planner slider only between tours.
  const ticketMultiplier = state.tourActive?.ticketMult ?? state.tourTicketMult ?? 1;
  const venueRep = getVenueReputation(venueName, state.venueReputations ?? {});
  const venuePerk = getVenuePerkForVenue(venueName, venueRep.playCount);
  const venueTicketMod = (venuePerk?.effect.ticketMod ?? 1) * scene.ticketMod;

  const hasSetlist = (state.catalog?.length ?? 0) > 0;
  const setlist = hasSetlist
    ? calculateSetlistSatisfaction(getSavedSetlist(state), state.catalog, getSetlistSlots(state))
    : null;
  const setlistMultiplier = setlist ? 0.7 + (setlist.score / 100) * 0.6 : 1;
  const burnoutMultiplier = burnoutShowMult(burnout);

  const fillInput = {
    fans,
    fame: state.fame ?? 0,
    rep,
    genreMod: city.genreMod,
    genre: state.genre,
    decayIndex,
    balanceProfile: state.balanceProfile,
    regionalMultiplier: regional.multiplier,
    liveCatalogMultiplier: live,
    campaignMultiplier: campaign,
    identityMultiplier: identity,
    capacity: economy.capacity,
    ticketMultiplier,
    burnoutMultiplier,
    setlistMultiplier,
    sceneMultiplier: scene.multiplier,
  };
  const result = computeShowFill(fillInput);
  const fillPct = Math.floor(result.fill * 100);

  // Honest band: a fortnight of venue drift and standing cooling, in both directions.
  const lowerScene = getSceneShowContext(state, cityName, venueName, { health: scene.health - 6, standing: scene.standing - 2 });
  const upperScene = getSceneShowContext(state, cityName, venueName, { health: scene.health + 6, standing: scene.standing + 2 });
  const lowPct = Math.floor(computeShowFill({ ...fillInput, sceneMultiplier: lowerScene.multiplier }).fill * 100);
  const highPct = Math.floor(computeShowFill({ ...fillInput, sceneMultiplier: upperScene.multiplier }).fill * 100);

  const ticket = computeShowTicket({
    venueTier: venue.tier,
    fame: state.fame ?? 0,
    rep,
    ticketMultiplier,
    venueTicketMod,
    balanceProfile: state.balanceProfile,
  });
  const bookingCost = venue.tier <= 2
    ? 0
    : Math.max(0, Math.floor(venue.tier * 180 * (venuePerk?.effect.moneyMod ?? 1) * scene.costMod));

  const ticketElasticity = ticketMultiplier <= 0.7
    ? 1.15
    : 1 - Math.max(0, ticketMultiplier - 1) * 0.2;

  const factors: VenueForecastFactor[] = [
    { label: "Demand", value: `${fmt(result.demand)} tickets`, tone: result.demand >= economy.capacity ? "up" : "flat" },
    { label: "Regional demand", value: signedPercent(regional.multiplier), tone: toneFor(regional.multiplier) },
    { label: "Live repertoire", value: signedPercent(live), tone: toneFor(live) },
    {
      label: "Local scene",
      value: `${signedPercent(scene.multiplier)} · ${scene.standingTierLabel}`,
      tone: toneFor(scene.multiplier),
    },
    { label: "Room", value: `${venueStatusLabel(scene.status)} · ${fmt(economy.capacity)} cap`, tone: scene.status === "thriving" ? "up" : scene.status === "struggling" ? "down" : "flat" },
    { label: "Ticket price", value: `×${ticketMultiplier.toFixed(1)} · ${ticketElasticity >= 1 ? "+" : ""}${Math.round((ticketElasticity - 1) * 100)}% demand`, tone: toneFor(ticketElasticity) },
  ];
  if (setlist) factors.push({ label: "Setlist", value: `${setlist.label} · ${Math.round((setlistMultiplier - 1) * 100)}%`, tone: toneFor(setlistMultiplier) });
  if (burnoutMultiplier < 0.999) factors.push({ label: "Burnout", value: signedPercent(burnoutMultiplier), tone: "down" });
  if (campaign > 1) factors.push({ label: "Campaign", value: signedPercent(campaign), tone: "up" });
  if (identity > 1) factors.push({ label: "Road warrior", value: signedPercent(identity), tone: "up" });
  if (scene.claimedPerks.includes("regulars_due")) factors.push({ label: "Regular's Due", value: "+1 rep", tone: "up" });
  if (scene.claimedPerks.includes("key_to_city")) factors.push({ label: "Key to the City", value: "+10% tickets", tone: "up" });

  const warnings: string[] = [];
  if (!economy.bookable) warnings.push(`${venueName} is closed until week ${economy.closedUntilWeek}.`);
  if (scene.status === "struggling") warnings.push("The room is struggling: less capacity, cheaper booking, a quieter draw.");
  if (regional.returnPenalty > 0.08) warnings.push("You played here recently. Demand is still recovering.");
  if (!hasSetlist) warnings.push("No saved setlist yet — this assumes a neutral show.");
  if (burnout >= 55) warnings.push("Burnout is cutting into your draw.");
  if (result.demand > economy.capacity * 1.4) warnings.push("Demand far exceeds this room. A bigger venue would earn more.");

  return {
    cityName,
    venueName,
    venueTier: venue.tier,
    showWeek: week,
    status: economy as VenueFillForecast["status"],
    venueStatus: scene.status,
    bookable: economy.bookable,
    closedUntilWeek: economy.closedUntilWeek,
    capacity: economy.capacity,
    demand: result.demand,
    seats: result.seats,
    fillPct,
    lowPct: Math.min(lowPct, fillPct),
    highPct: Math.max(highPct, fillPct),
    ticket,
    bookingCost,
    projectedDoor: result.seats * ticket,
    rating: ratingForFill(fillPct),
    factors,
    warnings,
  };
}

/** Forecast for one room. Returns null only for an unknown city or venue. */
export function computeVenueForecast(
  state: GameState,
  cityName: string,
  venueName: string,
  overrides: ForecastOverrides = {},
): VenueFillForecast | null {
  return buildForecast(state, cityName, venueName, overrides);
}

export interface StopForecast extends VenueFillForecast {
  /** Set when the requested room was closed and a nearby one took the date. */
  substitutedFrom?: string;
}

function forecastStopInternal(state: GameState, stop: Pick<TourStop, "cityName" | "venueName" | "venueTier">, overrides: ForecastOverrides): StopForecast | null {
  let venueName = stop.venueName;
  let substitutedFrom: string | undefined;
  const economy = getVenueEconomy(state, stop.cityName, venueName);
  if (!economy?.bookable) {
    const fallback = getBestOpenVenue(state, stop.cityName, stop.venueTier);
    if (fallback) {
      substitutedFrom = venueName;
      venueName = fallback.name;
      overrides = { ...overrides };
    }
  }
  const forecast = buildForecast(state, stop.cityName, venueName, overrides);
  if (!forecast) return null;
  return substitutedFrom ? { ...forecast, substitutedFrom } : forecast;
}

/** Forecast for a queued or active stop, including the closed-room fallback. */
export function forecastStop(
  state: GameState,
  stop: Pick<TourStop, "cityName" | "venueName" | "venueTier">,
  overrides: ForecastOverrides = {},
): StopForecast | null {
  return forecastStopInternal(state, stop, overrides);
}

export interface RouteForecast {
  stops: StopForecast[];
  seats: number;
  capacity: number;
  fillPct: number;
  door: number;
}

/**
 * Projects a whole run in order. Each stop adds the fans and reputation the
 * previous stop would produce, so a long tour reads hotter at the end than the
 * start. Burnout is projected at +4 per show, matching the resolver.
 */
export function forecastRoute(state: GameState): RouteForecast {
  const active = state.tourActive;
  const stops = active
    ? active.shows.slice(active.progress)
    : state.tourQueue;
  const result: StopForecast[] = [];
  let fans = state.fans ?? 0;
  let rep = state.rep ?? 0;
  let burnout = state.burnout ?? 0;
  let decayIndex = active ? active.demandDecayIndex : 0;
  let week = (state.week ?? 1) + 1;
  // Stops pack into weeks at the route's pace; the projected week should only
  // advance once the week's dates are used up.
  const showsPerWeek = Math.max(1, Math.min(4, Math.round(active?.showsPerWeek ?? state.tourPace ?? 1)));

  for (const stop of stops) {
    const forecast = forecastStopInternal(state, stop, { fans, rep, burnout, decayIndex, week });
    if (!forecast) continue;
    result.push(forecast);
    fans += Math.floor(forecast.seats * 0.3);
    rep = clamp(rep + (forecast.fillPct >= 70 ? 3 : forecast.fillPct >= 40 ? 1 : -2) + (forecast.venueStatus === "thriving" ? 1 : 0), 0, 100);
    burnout = clamp(burnout + 4, 0, 100);
    decayIndex += 1;
    if (result.length % showsPerWeek === 0) week += 1;
  }

  const seats = result.reduce((sum, stop) => sum + stop.seats, 0);
  const capacity = result.reduce((sum, stop) => sum + stop.capacity, 0);
  return {
    stops: result,
    seats,
    capacity,
    fillPct: capacity > 0 ? Math.floor((seats / capacity) * 100) : 0,
    door: result.reduce((sum, stop) => sum + stop.projectedDoor, 0),
  };
}
