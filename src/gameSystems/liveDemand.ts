import { clamp, computeFameTicketPremium, type GameState, type Genre } from "../gameLogic";

/**
 * The one place that turns an artist's draw into a room's fill.
 *
 * Both the show resolver and the tour forecast call `computeShowFill`. The
 * central result is the expected draw; on show night the resolver rolls a
 * demand multiplier inside ±`SHOW_DEMAND_VARIANCE`, so the actual lands within
 * the band the forecast shows. Anything the resolver adds after this point
 * (encore fans, superfan conversion, merch) happens after the doors open and is
 * not a forecast input.
 */

/** Night-to-night demand swing. The forecast band spans 1 ± this value. */
export const SHOW_DEMAND_VARIANCE = 0.10;

export interface ShowFillInput {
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
  return Math.min(1, (demand / cap) * (mult <= 0.7 ? 1.15 : 1.0 - Math.max(0, mult - 1.0) * 0.2));
}

export function computeShowFill(input: ShowFillInput): ShowFillResult {
  const capacity = Math.max(1, Math.floor(input.capacity));
  const base = calcTourDemand(
    input.fans,
    input.fame,
    input.rep,
    input.genreMod,
    input.genre,
    input.decayIndex,
    input.balanceProfile,
  );
  const demand = Math.floor(
    base *
    (input.regionalMultiplier ?? 1) *
    (input.liveCatalogMultiplier ?? 1) *
    (input.campaignMultiplier ?? 1) *
    (input.identityMultiplier ?? 1) *
    (input.demandMultiplier ?? 1),
  );
  const fill = clamp(
    calcFill(demand, capacity, input.ticketMultiplier) *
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
    low: computeShowFill({ ...input, demandMultiplier: 1 - SHOW_DEMAND_VARIANCE }).fill,
    high: computeShowFill({ ...input, demandMultiplier: 1 + SHOW_DEMAND_VARIANCE }).fill,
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
