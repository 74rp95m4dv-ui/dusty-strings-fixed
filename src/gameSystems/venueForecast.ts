import { competingShow } from "./industry";
import {productionLevel,productionDraw,scale,sellable,ticketMix} from "./tourBudget";
import {audience} from "./audience";
import {miles, ticketPrice} from "./prices";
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
import { liveRecognition, reputationReward } from "./career";
import { liveAffinity, discoveryShare } from "./audience";
import { computeShowFill, computeShowFillBand, computeShowTicket, fatigueAfterShow, showConditions, ticketResponse, SHOW_DEMAND_VARIANCE } from "./liveDemand";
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
 * same regional, repertoire, setlist, burnout, and local-scene modifiers.
 * The central fill is the expected draw; the low/high band combines that
 * night-to-night variance with a plausible venue drift, so the actual show
 * lands inside the range the player was shown.
 */

export type ForecastRating = "Sold out" | "Could sell out" | "Strong" | "Solid" | "Toss-up" | "Long shot";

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
  /** Expected fill at the central draw; the band spans lowPct..highPct. */
  fillPct: number;
  lowPct: number;
  highPct: number;
  lowSeats: number;
  highSeats: number;
  ticket: number;
  bookingCost: number;
  projectedDoor: number;
  lowDoor: number;
  highDoor: number;
  rating: ForecastRating;
  factors: VenueForecastFactor[];
  warnings: string[];
}

export interface ForecastOverrides {
  supportDuo?:boolean;
  priceFactor?:number;
  fans?: number;
  rep?: number;
  burnout?: number;
  decayIndex?: number;
  night?: import("../calendar").Night;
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

/** A range reads honestly: a room that might sell out is not a certainty. */
export function ratingForBand(lowPct: number, highPct: number): ForecastRating {
  if (lowPct >= 100) return "Sold out";
  if (highPct >= 100) return "Could sell out";
  return ratingForFill(Math.round((lowPct + highPct) / 2));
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

  const level=state.tourActive ? state.tourActive.shows[overrides.night?.index??state.tourActive.progress]?.booking?.terms?.level
    : state.career && state.finance ? productionLevel(state,scale(Math.max(venue.cap,...state.tourQueue.map(q=>q.venueCap)))) : undefined;
  const capacity=level?sellable(economy.capacity,level):economy.capacity;
  const production=level?productionDraw(level,venue.cap):1;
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
  const ticketMultiplier = overrides.priceFactor ?? state.tourActive?.ticketMult ?? state.tourTicketMult ?? 1;
  const venueRep = getVenueReputation(venueName, state.venueReputations ?? {});
  const venuePerk = getVenuePerkForVenue(venueName, venueRep.playCount);
  const venueTicketMod = (venuePerk?.effect.ticketMod ?? 1) * scene.ticketMod;

  const hasSetlist = (state.catalog?.length ?? 0) > 0;
  const setlist = hasSetlist
    ? calculateSetlistSatisfaction(getSavedSetlist(state), state.catalog, getSetlistSlots(state))
    : null;
  const setlistMultiplier = setlist ? 0.7 + (setlist.score / 100) * 0.6 : 1;
  const burnoutMultiplier = burnoutShowMult(burnout);

  const night = overrides.night;
  const conditions = showConditions(state, regional, venueRep.playCount,
    night?.distance ?? miles(state.city, cityName), night?.run ?? 1, rep);
  const competitor = competingShow(state,cityName,week);
  const fillInput = {
    supportDuo: overrides.supportDuo,
    competingAct: !!competitor,
    ...conditions,
    fans,
    fame: state.fame ?? 0,
    rep,
    genreMod: city.genreMod,
    genre: state.genre,
    decayIndex,
    balanceProfile: state.balanceProfile,
    regionalMultiplier: regional.multiplier * liveAffinity(state,ticketMultiplier),
    liveCatalogMultiplier: live*production,
    campaignMultiplier: campaign,
    identityMultiplier: identity,
    capacity,
    ticketMultiplier,
    burnoutMultiplier,
    setlistMultiplier,
    sceneMultiplier: scene.multiplier,
  };
  const result = computeShowFill(fillInput);
  const fillPct = Math.floor(result.fill * 100);

  // Honest band: a night-to-night demand swing, widened by a plausible
  // fortnight of venue drift and standing cooling in both directions.
  const demandBand = computeShowFillBand(fillInput);
  const lowerScene = getSceneShowContext(state, cityName, venueName, { health: scene.health - 6, standing: scene.standing - 2 });
  const upperScene = getSceneShowContext(state, cityName, venueName, { health: scene.health + 6, standing: scene.standing + 2 });
  const lowScene = computeShowFill({ ...fillInput, sceneMultiplier: lowerScene.multiplier }).fill;
  const highScene = computeShowFill({ ...fillInput, sceneMultiplier: upperScene.multiplier }).fill;
  const lowFill = Math.min(demandBand.low, lowScene, result.fill);
  const highFill = Math.max(demandBand.high, highScene, result.fill);
  const lowPct = Math.floor(lowFill * 100);
  const highPct = Math.floor(highFill * 100);
  const lowSeats = Math.floor(lowFill * capacity);
  const highSeats = Math.floor(highFill * capacity);

  const ticket = ticketPrice(computeShowTicket({
    marketPricing:!!state.career,
    venueTier: venue.tier,
    fame: state.fame ?? 0,
    rep,
    ticketMultiplier,
    venueTicketMod,
    balanceProfile: state.balanceProfile,
  }),venue.tier,state.finance ? state.currentYear : undefined);
  const bookingCost = venue.tier <= 2
    ? 0
    : Math.max(0, Math.floor(venue.tier * 180 * (venuePerk?.effect.moneyMod ?? 1) * scene.costMod));

  const ticketElasticity = ticketResponse(ticketMultiplier, conditions.priceSensitivity);

  const factors: VenueForecastFactor[] = [
    { label: "Demand", value: `${fmt(result.demand)} tickets`, tone: result.demand >= capacity ? "up" : "flat" },
    { label: "Regional demand", value: signedPercent(regional.multiplier), tone: toneFor(regional.multiplier) },
    { label: "Live repertoire", value: signedPercent(live), tone: toneFor(live) },
    {
      label: "Local scene",
      value: `${signedPercent(scene.multiplier)} · ${scene.standingTierLabel}`,
      tone: toneFor(scene.multiplier),
    },
    { label: "Room", value: `${venueStatusLabel(scene.status)} · ${fmt(capacity)} cap`, tone: scene.status === "thriving" ? "up" : scene.status === "struggling" ? "down" : "flat" },
    { label: "Ticket price", value: `×${ticketMultiplier.toFixed(1)} · ${ticketElasticity >= 1 ? "+" : ""}${Math.round((ticketElasticity - 1) * 100)}% demand`, tone: toneFor(ticketElasticity) },
    { label: "Night-to-night", value: `±${Math.round((conditions.variance ?? SHOW_DEMAND_VARIANCE) * 100)}% demand`, tone: "flat" },
  ];
  if (setlist) factors.push({ label: "Setlist", value: `${setlist.label} · ${Math.round((setlistMultiplier - 1) * 100)}%`, tone: toneFor(setlistMultiplier) });
  if (burnoutMultiplier < 0.999) factors.push({ label: "Burnout", value: signedPercent(burnoutMultiplier), tone: "down" });
  if (campaign > 1) factors.push({ label: "Campaign", value: signedPercent(campaign), tone: "up" });
  if(level) factors.push({label:"Production",value:signedPercent(production)+" · "+(economy.capacity-capacity)+" holds",tone:toneFor(production)});
  if (identity > 1) factors.push({ label: "Road warrior", value: signedPercent(identity), tone: "up" });
  if (scene.claimedPerks.includes("regulars_due")) factors.push({ label: "Regular's Due", value: "+1 rep", tone: "up" });
  if (state.regularFans!==undefined) {
    const affinity = liveAffinity(state,ticketMultiplier);
    factors.push({label:"Audience loyalty & price",value:signedPercent(affinity),tone:toneFor(affinity)});
  }
  if (conditions.roadMultiplier !== undefined && conditions.roadMultiplier < 1)
    factors.push({label:"Travel and consecutive nights",value:signedPercent(conditions.roadMultiplier),tone:"down"});
  if (scene.claimedPerks.includes("key_to_city")) factors.push({ label: "Key to the City", value: "+10% tickets", tone: "up" });

  const warnings: string[] = [];
  if (competitor) warnings.push(competitor.name + ' plays here the same week. Expected demand falls 8%.');
  if (!economy.bookable) warnings.push(`${venueName} is closed until week ${economy.closedUntilWeek}.`);
  if (scene.status === "struggling") warnings.push("The room is struggling: less capacity, cheaper booking, a quieter draw.");
  if (regional.returnPenalty > 0.08) warnings.push("You played here recently. Demand is still recovering.");
  if (!hasSetlist) warnings.push("No saved setlist yet — this assumes a neutral show.");
  if (burnout >= 55) warnings.push("Burnout is cutting into your draw.");
  if (result.demand > capacity * 1.4) warnings.push("Demand exceeds this room. Compare costs at a larger venue.");

  const boxOffice=(n:number)=>level?ticketMix(n,ticket,audience(state).loyalty,level).gross/100:n*ticket;
  return {
    cityName,
    venueName,
    venueTier: venue.tier,
    showWeek: week,
    status: economy as VenueFillForecast["status"],
    venueStatus: scene.status,
    bookable: economy.bookable,
    closedUntilWeek: economy.closedUntilWeek,
    capacity,
    demand: result.demand,
    seats: result.seats,
    fillPct,
    lowPct,
    highPct,
    lowSeats,
    highSeats,
    ticket,
    bookingCost,
    projectedDoor: boxOffice(result.seats), lowDoor:boxOffice(lowSeats), highDoor:boxOffice(highSeats),
    rating: ratingForBand(lowPct, highPct),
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

function forecastStopInternal(state: GameState, stop: Pick<TourStop, "cityName" | "venueName" | "venueTier" | "priceFactor" | "supportDuo">, overrides: ForecastOverrides): StopForecast | null {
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
  const forecast = buildForecast(state, stop.cityName, venueName, {...overrides,supportDuo:stop.supportDuo,priceFactor:stop.priceFactor??overrides.priceFactor});
  if (!forecast) return null;
  return substitutedFrom ? { ...forecast, substitutedFrom } : forecast;
}

/** Forecast for a queued or active stop, including the closed-room fallback. */
export function forecastStop(
  state: GameState,
  stop: Pick<TourStop, "cityName" | "venueName" | "venueTier" | "priceFactor" | "supportDuo">,
  overrides: ForecastOverrides = {},
): StopForecast | null {
  return forecastStopInternal(state, stop, overrides);
}

export interface RouteForecast {
  stops: StopForecast[];
  seats: number;
  capacity: number;
  /** Expected aggregate fill across the route. */
  fillPct: number;
  lowSeats: number;
  highSeats: number;
  lowFillPct: number;
  highFillPct: number;
  door: number;
  lowDoor: number;
  highDoor: number;
}

/**
 * Projects a whole run in order. Each stop adds the fans and reputation the
 * previous stop would produce, so a long tour reads hotter at the end than the
 * start. Burnout is projected at +4 per show, matching the resolver.
 */
import {itinerary} from "../calendar";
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
  const schedule = itinerary(state);
  const breaks = new Set(schedule.filter(w => w.rest).map(w => w.index));
  const dates = schedule.flatMap(w=>w.dates.map(d=>({...d,week:w.week})));

  const projected = {...state, regional:{...state.regional}, cityLastPlayed:{...state.cityLastPlayed}};
  for (const [i,stop] of stops.entries()) {
    week=dates[i]?.week??week;
    if (state.regularFans !== undefined && dates[i] && breaks.has(dates[i].index)) {
      projected.tourFatigue = Math.max(0, projected.tourFatigue - 20);
      burnout = Math.max(0, burnout - 12);
    }
    const forecast = forecastStopInternal(projected, stop, { fans, rep, burnout, decayIndex, week, night: dates[i] });
    if (!forecast) continue;
    result.push(forecast);
    const regional = getRegionalDemand(projected,stop.cityName,week);
    fans += Math.floor(forecast.seats * 0.3 * discoveryShare(projected,regional.returnPenalty));
    if (state.regularFans!==undefined) {
      projected.tourFatigue = fatigueAfterShow(projected,dates[i]?.distance ?? 0,dates[i]?.run ?? 1);
      projected.regional[stop.region] = (projected.regional[stop.region] ?? 0) + 1;
      projected.cityLastPlayed[stop.cityName] = week;
      projected.fans = fans;
      projected.fame+=liveRecognition(projected,stop.venueTier,forecast.fillPct/100);
    }
    const baseRep=(forecast.fillPct>=70?3:forecast.fillPct>=40?1:-2)+(forecast.venueStatus==="thriving"?1:0);
    rep=clamp(rep+reputationReward({...projected,rep},stop.cityName,stop.venueTier,70,baseRep,week),0,100);
    burnout = clamp(burnout + 4, 0, 100);
    decayIndex += 1;
    if(dates[i]?.run>=3) burnout=clamp(burnout+2,0,100);
  }

  const seats = result.reduce((sum, stop) => sum + stop.seats, 0);
  const capacity = result.reduce((sum, stop) => sum + stop.capacity, 0);
  const lowSeats = result.reduce((sum, stop) => sum + stop.lowSeats, 0);
  const highSeats = result.reduce((sum, stop) => sum + stop.highSeats, 0);
  const lowDoor = result.reduce((sum, stop) => sum + stop.lowDoor, 0);
  const highDoor = result.reduce((sum, stop) => sum + stop.highDoor, 0);
  return {
    stops: result,
    seats,
    capacity,
    fillPct: capacity > 0 ? Math.floor((seats / capacity) * 100) : 0,
    lowSeats,
    highSeats,
    lowFillPct: capacity > 0 ? Math.floor((lowSeats / capacity) * 100) : 0,
    highFillPct: capacity > 0 ? Math.floor((highSeats / capacity) * 100) : 0,
    door: result.reduce((sum, stop) => sum + stop.projectedDoor, 0),
    lowDoor,
    highDoor,
  };
}
