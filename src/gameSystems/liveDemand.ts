import { clamp, computeFameTicketPremium, type GameState, type Genre } from "../gameLogic";

/**
 * The one place that turns an artist's draw into a room's fill.
 *
 * Both the show resolver and the tour forecast call `computeShowFill`. The
 * central result is the expected draw; on show night the resolver rolls a
 * demand multiplier inside the projected range, so the actual lands within
 * the band the forecast shows. Anything the resolver adds after this point
 * (encore fans, superfan conversion, merch) happens after the doors open and is
 * not a forecast input.
 */

/** Default demand swing for legacy saves. */
export const SHOW_DEMAND_VARIANCE = 0.10;

export function fatigueAfterShow(state: GameState, distance:number, run:number) {
  const load = state.currentCareerIdentity === "independent_spirit" ? 8 : 10;
  const extra = state.regularFans === undefined ? 0 :
    Math.min(8, Math.floor(distance / 300)) + 2 * (run - 1);
  return Math.min(100, (state.tourFatigue ?? 0) + load + extra);
}

// Keep the old curve for careers without audience tracking.
export function showConditions(state: GameState, region: {shows:number; multiplier:number},
  visits: number, distance: number, run: number, rep = state.rep) {
  if (state.regularFans === undefined) return {};
  const familiarity = Math.min(1, region.shows / 10 + visits / 5);
  const travel = Math.min(.12, distance / 16000);
  const recent = (state.tourHistory ?? []).slice(0, 6).flatMap(show => show.live && Number.isFinite(show.live.quality) ? [show.live.quality] : []);
  const spread = recent.length >= 2 ? Math.max(...recent) - Math.min(...recent) : 25;
  const fatigue = Math.min(.3, (state.tourFatigue ?? 0) * .001 + travel + Math.max(0, run - 1) * .035);
  return {
    roadMultiplier: 1 - fatigue,
    priceSensitivity: clamp(.64 - state.fame * .002 - (region.multiplier - 1) * .35, .26, .8),
    variance: clamp(.14 + spread * .0008 - familiarity * .055 - rep * .0005 + fatigue * .1, .055, .19),
  };
}

export function ticketResponse(mult: number, sensitivity?: number) {
  if (sensitivity === undefined) return mult <= .7 ? 1.15 : 1 - Math.max(0, mult - 1) * .2;
  const delta = mult - 1;
  return Math.exp(-sensitivity * delta - .16 * delta * delta);
}

export interface ShowFillInput {
  competingAct?: boolean;
  roadMultiplier?: number;
  priceSensitivity?: number;
  variance?: number;
  fans: number;
  fame: number;
  rep: number;
  genreMod: Record<string, number>;
  genre: Genre;
  /** 0 for the next show; the resolver increments this per resolved stop. */
  decayIndex: number;
  balanceProfile: GameState["balanceProfile"];
  regionalMultiplier?: number;
  liveCatalogMultiplier?: number;
  campaignMultiplier?: number;
  identityMultiplier?: number;
  /** Dynamic venue capacity after scene health. */
  capacity: number;
  ticketMultiplier: number;
  burnoutMultiplier?: number;
  setlistMultiplier?: number;
  /** Local scene draw: standing + venue status + city mood. */
  sceneMultiplier?: number;
  /** Night-to-night demand swing (1 = expected). */
  demandMultiplier?: number;
  supportDuo?: boolean;
}

export interface ShowFillResult {
  demand: number;
  fill: number;
  seats: number;
}

/** Raw demand before regional, repertoire, campaign, and scene adjustments. */
export function calcTourDemand(
  fans: number,
  fame: number,
  rep: number,
  genreMod: Record<string, number>,
  genre: Genre,
  decayIdx: number,
  balanceProfile: GameState["balanceProfile"],
) {
  const base = balanceProfile === "progression_v2"
    ? 15 + fans * 0.04 + fame * 12 + rep * 6
    : fans * 0.06 + fame * 50 + rep * 20;
  const gMod = genreMod[genre] ?? 1.0;
  return Math.floor(base * gMod * Math.max(0.5, 1 - decayIdx * 0.04));
}

/** Demand as a share of capacity, with the ticket-price elasticity curve. */
export function calcFill(demand: number, cap: number, mult: number) {
  return Math.min(1, (demand / cap) * ticketResponse(mult));
}

export function computeShowFill(input: ShowFillInput): ShowFillResult {
  const capacity = Math.max(1, Math.floor(input.capacity));
  const base = calcTourDemand(
    input.fans,
    input.fame,
    input.rep,
    input.genreMod,
    input.genre,
    input.roadMultiplier === undefined ? input.decayIndex : 0,
    input.balanceProfile,
  );
  const demand = Math.floor(
    (base + (input.supportDuo ? Math.min(90, Math.round(capacity * .09)) : 0)) *
    (input.regionalMultiplier ?? 1) *
    (input.liveCatalogMultiplier ?? 1) *
    (input.campaignMultiplier ?? 1) *
    (input.identityMultiplier ?? 1) *
    (input.competingAct ? .92 : 1) * (input.roadMultiplier ?? 1) * (input.demandMultiplier ?? 1),
  );
  const fill = clamp(
    (input.priceSensitivity === undefined
      ? calcFill(demand, capacity, input.ticketMultiplier)
      : demand / capacity * ticketResponse(input.ticketMultiplier, input.priceSensitivity)) *
    (input.burnoutMultiplier ?? 1) *
    (input.setlistMultiplier ?? 1) *
    (input.sceneMultiplier ?? 1),
    0,
    1,
  );
  return { demand, fill, seats: Math.floor(fill * capacity) };
}

/** The expected night-to-night range around the central projection. */
export function computeShowFillBand(input: ShowFillInput): { low: number; high: number } {
  return {
    low: computeShowFill({ ...input, demandMultiplier: 1 - (input.variance ?? SHOW_DEMAND_VARIANCE) }).fill,
    high: computeShowFill({ ...input, demandMultiplier: 1 + (input.variance ?? SHOW_DEMAND_VARIANCE) }).fill,
  };
}

export interface ShowTicketInput {
  marketPricing?:boolean;
  venueTier: number;
  fame: number;
  rep: number;
  ticketMultiplier: number;
  venueTicketMod?: number;
  balanceProfile: GameState["balanceProfile"];
}

/** Base ticket price for a show, shared by the resolver and the forecast. */
export function computeShowTicket(input: ShowTicketInput): number {
  const baseTicketByTier = [8, 12, 18, 25, 35, 55, 85];
  const tierBase = baseTicketByTier[Math.min(input.venueTier - 1, 6)] || 10;
  const famePrem = computeFameTicketPremium(input.fame, input.venueTier, input.balanceProfile);
  const repPrem = Math.floor(input.rep * 0.15);
  if(input.marketPricing) {
    const premium=1+input.fame*.006+input.rep*.0015;
    return Math.max(1,Math.floor(tierBase*premium*input.ticketMultiplier*(input.venueTicketMod??1)));
  }
  return Math.max(
    tierBase,
    Math.floor((tierBase + famePrem + repPrem) * input.ticketMultiplier * (input.venueTicketMod ?? 1)),
  );
}
