import {ticketPrice} from "./prices";
import {fatigueAfterShow} from "./liveDemand";
import {productionLevel,scale,sellable,ticketMix} from "./tourBudget";
import {audience} from "./audience";
import { launchCost } from "./road";
import { CITIES, clamp, getTrackDevelopment, type GameState, type ProjectDirection, type RecordingProject, type SongStrengths, type TrackEntry } from "../gameLogic";

export const PROJECT_DIRECTIONS: Record<ProjectDirection, { label: string; description: string; quality: number; appeal: number; lyrics: number; hook: number; live: number }> = {
  balanced: { label: "Balanced", description: "Keep the existing sound and let each song lead.", quality: 0, appeal: 0, lyrics: 0, hook: 0, live: 0 },
  intimate: { label: "Intimate", description: "Stronger lyrics and craft; less radio appeal.", quality: 0.35, appeal: -0.35, lyrics: 1.5, hook: -0.5, live: 0.3 },
  polished: { label: "Polished", description: "Stronger hooks and radio appeal; less raw live character.", quality: -0.15, appeal: 0.45, lyrics: -0.3, hook: 1.5, live: -0.7 },
  experimental: { label: "Experimental", description: "More craft, less immediate appeal. Artistic passes retain their risk.", quality: 0.55, appeal: -0.65, lyrics: 0.7, hook: -0.8, live: 0.5 },
  crowd_pleasing: { label: "Crowd-pleasing", description: "Built for the stage; stronger live connection, less studio finesse.", quality: -0.3, appeal: 0.1, lyrics: -0.5, hook: 0.5, live: 1.5 },
};

export function getProjectDirection(project: RecordingProject) {
  return PROJECT_DIRECTIONS[project.creativeDirection ?? "balanced"] ?? PROJECT_DIRECTIONS.balanced;
}

export function canChangeProjectDirection(project: RecordingProject): boolean {
  return !project.production?.locked && project.tracks.every(track => {
    const development = getTrackDevelopment(track);
    return development.stage === "writing" && !development.writing.work && !development.writing.completed;
  });
}

/** Deterministic strengths derived from the creative choices, without extra rolls. */
export function getSongStrengths(track: TrackEntry, project?: RecordingProject): SongStrengths {
  const development = getTrackDevelopment(track);
  if (development.strengths) return development.strengths;
  // Existing released tracks retain neutral strengths and their original ratings.
  if (!project) return { lyrics: development.qualityRating ?? 5, hook: development.appealRating ?? 5, live: 5 };
  const direction = getProjectDirection(project);
  const origin = track.origin?.effect;
  const score = (value: number) => Number(clamp(value, 1, 10).toFixed(1));
  return {
    lyrics: score(5 + (development.writing.flavor==="Personal"?1.1:0) + direction.lyrics + (development.writing.direction === "artistic" ? 1.5 : development.writing.direction === "commercial" ? -0.5 : 0.3) + (track.cowriterId ? 0.5 : 0) + (origin?.lyrics ?? 0)),
    hook: score(5 + direction.hook + (development.writing.direction === "commercial" ? 1.5 : 0) + (development.mixing.direction === "commercial" ? 0.7 : 0) + (origin?.hook ?? 0)),
    live: score(5 + (development.mixing.flavor==="Raw"?.9:0) + direction.live + (development.recording.direction === "balanced" ? 0.7 : development.recording.direction === "artistic" ? 0.4 : -0.2) + (origin?.live ?? 0)),
  };
}

export function getRegionalDemand(state: GameState, cityName: string, week = state.week) {
  const city = CITIES.find(item => item.name === cityName);
  const shows = city ? Math.max(0, state.regional?.[city.region] ?? 0) : 0;
  const homeRegion = CITIES.find(item => item.name === state.city)?.region;
  const homeBonus = city && city.region === homeRegion ? 0.08 : 0;
  const followingBonus = Math.min(0.3, shows * 0.025);
  const lastPlayed = state.cityLastPlayed?.[cityName];
  const weeksAway = lastPlayed === undefined ? 8 : Math.max(0, week - lastPlayed);
  const returnPenalty = Math.max(0, (8 - weeksAway) / 8) * 0.3;
  const prior=state.tourHistory?.find(h=>h.cityName===cityName);
  const requests=prior?Math.round(prior.seats*Math.min(.35,weeksAway*.02)*prior.attendancePct/100):0;
  const lift=Math.min(.12,requests/Math.max(1,prior?.venueCap??0)*.4);
  return { requests, multiplier: 1 + homeBonus + followingBonus + lift - returnPenalty, shows, homeBonus, followingBonus, returnPenalty };
}

export function getLiveCatalogMultiplier(state: GameState): number {
  const tracks = state.catalog.flatMap(release => release.tracks).filter(track => track.development?.strengths);
  if (!tracks.length) return 1;
  const average = tracks.reduce((sum, track) => sum + getSongStrengths(track).live, 0) / tracks.length;
  return clamp(1 + (average - 5) * 0.025, 0.9, 1.125);
}

export interface TourRouteSnapshot {
  stops: number;
  seats: number;
  travel: number;
  venue: number;
  launchCost: number;
  fatigue: number;
  soldOutDoor: number;
  /** Whole weeks the route should take at the current pace. */
  weeks: number;
}

/** Rough route totals before show-by-show demand and costs resolve. */
import {itinerary} from '../calendar';
export function getTourRouteSnapshot(state: GameState): TourRouteSnapshot {
  const stops = state.tourQueue.length;
  const level=state.career && state.finance ? productionLevel(state,scale(Math.max(0,...state.tourQueue.map(q=>q.venueCap)))) : 0;
  const seats = state.tourQueue.reduce((sum, stop) => sum + (level?sellable(stop.venueCap,level):stop.venueCap), 0);
  const schedule=itinerary(state);
  let fatigue=state.tourFatigue;
  for(const week of schedule) {
    if(week.rest)fatigue=Math.max(0,fatigue-20);
    for(const night of week.dates)fatigue=fatigueAfterShow({...state,tourFatigue:fatigue},night.distance,night.run);
  }
  const travel = state.tourQueue.reduce((sum, stop) => sum + stop.travelCost, 0);
  const venue = state.tourQueue.reduce((sum, stop) => sum + stop.venueCost, 0);
  const baseTicketByTier = [8, 12, 18, 25, 35, 55, 85];
  const tierBase = baseTicketByTier[Math.min(state.tourVenue - 1, 6)] || 10;

  return {
    stops,
    seats,
    travel,
    venue,
    launchCost: launchCost(state),
    fatigue: level?fatigue-state.tourFatigue:stops * 10,
    soldOutDoor: level ? state.tourQueue.reduce((a,q)=>{
      const ticket=ticketPrice(Math.max(1,Math.floor(baseTicketByTier[q.venueTier-1]*(q.priceFactor??state.tourTicketMult))),q.venueTier,state.currentYear);
      return a+ticketMix(sellable(q.venueCap,level),ticket,audience(state).loyalty,level).gross/100;
    },0) : state.finance ? state.tourQueue.reduce((a,q)=>a+q.venueCap*ticketPrice(Math.floor(baseTicketByTier[q.venueTier-1]*(q.priceFactor??Math.max(1,state.tourTicketMult))),q.venueTier,state.currentYear),0):Math.floor(seats * tierBase * state.tourTicketMult),
    weeks: stops > 0 ? schedule.length : 0,
  };
}

export function regionalDemandLabel(state: GameState, cityName: string): string {
  const demand = getRegionalDemand(state, cityName);
  const percent = Math.round((demand.multiplier - 1) * 100);
  return `Regional demand ${percent >= 0 ? "+" : ""}${percent}% · ${demand.shows} regional shows${demand.returnPenalty ? " · Recent visit: let demand recover" : demand.homeBonus ? " · Home region" : ""}`;
}
