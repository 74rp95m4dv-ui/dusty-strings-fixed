import { normalizeRow } from "./gameSystems/musicRow";
import { normalizeWealth } from "./gameSystems/wealth";
import {syncStudio} from "./production";
import { CITIES, type GameState } from "./gameLogic";
import { normalizeSimulation } from "./simulation";
import { ensureSongbookState } from "./gameSystems/songbook";
import { awardDates, tickAwards } from "./gameSystems/awards";
import { ensureIndustry } from "./gameSystems/industry";
import { ensureLivingScene } from "./gameSystems/livingScene";

const finite = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;
const wholeAtLeast = (value: unknown, minimum: number) => Math.max(minimum, Math.floor(finite(value, minimum)));
const bounded = (value: unknown, minimum: number, maximum: number) =>
  Math.max(minimum, Math.min(maximum, finite(value, minimum)));

function uniqueById<T extends { id: string }>(items: T[] | undefined): T[] {
  const seen = new Set<string>();
  return (Array.isArray(items) ? items : []).filter(item => {
    if (!item || typeof item.id !== "string" || !item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function uniqueByKey<T>(items: T[] | undefined, keyFor: (item: T) => string | undefined): T[] {
  const seen = new Set<string>();
  return (Array.isArray(items) ? items : []).filter(item => {
    const key = keyFor(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Repairs values that can be made invalid by an older save, interrupted write, or
 * stale UI callback. It intentionally does not rebalance the game's economy.
 */
import {normalizeCalendar} from "./calendar";

export function normalizeGameState(state: GameState): GameState {
  state.simulation = normalizeSimulation(state.simulation);
  // Careers created before the progression rebalance keep their established tuning.
  state.balanceProfile = state.balanceProfile === "progression_v2" ? "progression_v2" : "legacy";
  state.overheadModel = state.overheadModel === "gentle_ramp" ? "gentle_ramp" : "legacy";
  state.careerOrigin = state.careerOrigin === "street_hustle" ? "street_hustle" : "standard";
  if (state.careerOrigin !== "street_hustle") state.streetHustle = null;
  else {
    const street = state.streetHustle ?? { credibility: 0, lodging: "couch", lastCircuitWeek: 0, pendingPerformance: null, diyReleased: false, microRouteReady: false, microRouteUsed: false, graduated: false };
    state.streetHustle = {
      credibility: wholeAtLeast(street.credibility, 0),
      lodging: ["couch", "room", "motel"].includes(street.lodging) ? street.lodging : "couch",
      lastCircuitWeek: wholeAtLeast(street.lastCircuitWeek, 0),
      pendingPerformance: street.pendingPerformance ?? null,
      diyReleased: !!street.diyReleased,
      microRouteReady: !!street.microRouteReady,
      microRouteUsed: !!street.microRouteUsed,
      graduated: !!street.graduated,
    };
  }
  state.regional = Object.fromEntries(Object.entries(state.regional ?? {}).map(([region, count]) => [region, wholeAtLeast(count, 0)]));
  state.cityLastPlayed = Object.fromEntries(Object.entries(state.cityLastPlayed ?? {}).filter(([city]) => CITIES.some(item => item.name === city)).map(([city, week]) => [city, wholeAtLeast(week, 0)]));
  state.week = wholeAtLeast(state.week, 1);
  state.currentYear = wholeAtLeast(state.currentYear, 1990);
  state.money = finite(state.money, 0);
  state.fans = wholeAtLeast(state.fans, 0);
  state.peakFans = Math.max(state.fans,wholeAtLeast(state.peakFans,0));
  const c=state.career;
  if(c){
    c.momentum=bounded(c.momentum,0,100);
    c.recognition=bounded(c.recognition,0,60);
    c.credit=bounded(c.credit,0,100);
    c.taxable=Math.round(finite(c.taxable,0));
    c.paid=wholeAtLeast(c.paid,0);
    if(!["lean","standard","premium"].includes(c.lifestyle))c.lifestyle="standard";
    c.royalties=Array.isArray(c.royalties)?c.royalties.slice(-52).map(n=>wholeAtLeast(n,0)):[];
    c.renewals??={};
  }
  state.superfans = Math.min(state.fans, wholeAtLeast(state.superfans, 0));
  if (state.regularFans !== undefined) state.regularFans = Math.min(state.fans-state.superfans, wholeAtLeast(state.regularFans,0));
  state.totalStreams = wholeAtLeast(state.totalStreams, 0);
  state.totalEarned = Math.max(0,Math.round(finite(state.totalEarned,0)*100)/100);
  state.chartPosition = typeof state.chartPosition === "number" && Number.isInteger(state.chartPosition) && state.chartPosition > 0 ? state.chartPosition : null;
  state.peakChart = typeof state.peakChart === "number" && Number.isInteger(state.peakChart) && state.peakChart > 0 ? state.peakChart : null;
  state.chartHistory = (Array.isArray(state.chartHistory) ? state.chartHistory : []).slice(-52).map(value => wholeAtLeast(value, 0));
  state.energy = bounded(state.energy, 0, 100);
  state.fame = bounded(state.fame, 0, 100);
  state.rep = bounded(state.rep, 0, 100);
  state.selloutScore=bounded(state.selloutScore,0,100);
  // A pre-milestone save may already have lost fans. Preserve the phase
  // evidenced by its stats without adjusting current audience size.
  if(!state.career && state.balanceProfile==="progression_v2"){
    if(state.totalReleases>=6 && state.totalShows>=10 && (state.fame>25 || state.rep>35))
      state.peakFans=Math.max(state.peakFans,2500);
    else if(state.totalReleases>=3 && state.totalShows>=4 && (state.fame>10 || state.rep>15))
      state.peakFans=Math.max(state.peakFans,500);
  }
  state.hype = bounded(state.hype, 0, 100);
  state.burnout = bounded(state.burnout, 0, 100);
  state.marketSaturation = bounded(state.marketSaturation, 0, 100);
  state.tourMorale = bounded(finite(state.tourMorale, 100), 0, 100);
  state.tourFatigue = wholeAtLeast(state.tourFatigue, 0);
  state.tourVenue = wholeAtLeast(state.tourVenue, 1);
  state.tourTicketMult = bounded(state.tourTicketMult, 0.5, 2.5);
  // New careers default to a working pace (three nights a week); old saves that
  // never chose a pace pick it up on their next launch.
  state.tourPace = Math.max(1, Math.min(5, Math.round(finite(state.tourPace, 3))));
  state.vacationCooldown = wholeAtLeast(state.vacationCooldown, 0);
  state.lastBusBreakdownWeek = wholeAtLeast(state.lastBusBreakdownWeek, 0);
  state.cooldowns = Object.fromEntries(Object.entries(state.cooldowns ?? {}).map(([id, value]) => [id, wholeAtLeast(value, 0)]));

  state.catalog = uniqueById(state.catalog);
  // Merge the old album-only campaign into the unified release push.
  const legacyPromotion = state.activeAlbumCampaign;
  if (!state.activePromotion) {
    if (legacyPromotion) {
      const legacy = legacyPromotion as typeof legacyPromotion & { startWeek?: number; focusSinceWeek?: number };
      state.activePromotion = {
        releaseId: legacy.releaseId,
        releaseTitle: legacy.releaseTitle,
        focusSinceWeek: legacy.focusSinceWeek ?? legacy.startWeek ?? state.week,
        followUpTrackIndex: legacy.followUpTrackIndex ?? null,
        actionsUsed: legacy.actionsUsed ?? [],
        actionHistory: legacy.actionHistory ?? [],
        pendingAction: legacy.pendingAction ?? null,
        actionTakenWeek: legacy.actionTakenWeek ?? null,
      };
    } else {
      state.activePromotion = null;
    }
  }
  delete state.activeAlbumCampaign;
  if (state.activePromotion && !state.catalog.some(release => release.id === state.activePromotion!.releaseId)) {
    state.activePromotion = null;
  }
  for (const release of state.catalog) {
    if (!release.promotion && release.albumCampaign) {
      release.promotion = {
        startedWeek: release.albumCampaign.startedWeek,
        lastPushWeek: 0,
        streak: 0,
        totalPushes: release.albumCampaign.actions?.length ?? 0,
        followUpTrackIndex: release.albumCampaign.followUpTrackIndex ?? null,
        actions: release.albumCampaign.actions ?? [],
      };
    }
    if (!release.promotion) {
      release.promotion = { startedWeek: release.releasedWeek, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] };
    }
    release.promotion.lastPushWeek = wholeAtLeast(release.promotion.lastPushWeek, 0);
    release.promotion.streak = wholeAtLeast(release.promotion.streak, 0);
    release.promotion.totalPushes = wholeAtLeast(release.promotion.totalPushes, 0);
    if (release.promotion.lastRevivalWeek !== undefined) {
      release.promotion.lastRevivalWeek = wholeAtLeast(release.promotion.lastRevivalWeek, 0);
    }
    release.promotion.actions = Array.isArray(release.promotion.actions) ? release.promotion.actions : [];
    delete release.albumCampaign;
  }
  state.unreleased = uniqueById(state.unreleased);
  state.activeBrandDeals = uniqueById(state.activeBrandDeals);
  state.awardsWon = (state.awardsWon ?? []).filter(Boolean);
  state.completedArcs = [...new Set((state.completedArcs ?? []).filter(Boolean))];
  state.completedFestivals = [...new Set((state.completedFestivals ?? []).filter(Boolean))];
  state.festivalBookings = uniqueByKey(state.festivalBookings, booking => booking?.festivalId);
  state.pendingFestivalOffers = uniqueByKey(state.pendingFestivalOffers, booking => booking?.festivalId);
  state.weeklyLedger = (Array.isArray(state.weeklyLedger) ? state.weeklyLedger : []).slice(0, 52);
  if (!state.activeLoan || typeof state.activeLoan !== "object") state.activeLoan = null;
  else {
    const loan = state.activeLoan;
    loan.principal = wholeAtLeast(loan.principal, 0);
    loan.totalRepayment = wholeAtLeast(loan.totalRepayment, loan.principal);
    loan.weeklyPayment = wholeAtLeast(loan.weeklyPayment, 1);
    loan.termWeeks = wholeAtLeast(loan.termWeeks, 1);
    loan.paymentsDue = Math.min(loan.termWeeks, wholeAtLeast(loan.paymentsDue, 0));
    loan.remainingBalance = wholeAtLeast(loan.remainingBalance, 0);
    loan.arrears = Math.min(loan.remainingBalance, wholeAtLeast(loan.arrears, 0));
    loan.startedWeek = wholeAtLeast(loan.startedWeek, 1);
    if (!loan.lenderId || !loan.lenderName || loan.remainingBalance === 0) state.activeLoan = null;
  }

  if (state.project) {
    const project = state.project;
    project.minTracks = wholeAtLeast(project.minTracks, 1);
    project.maxTracks = Math.max(project.minTracks, wholeAtLeast(project.maxTracks, project.minTracks));
    const names = new Set<string>();
    project.tracks = (Array.isArray(project.tracks) ? project.tracks : []).filter(track => {
      const name = track?.name?.trim();
      if (!name || names.has(name.toLocaleLowerCase()) || names.size >= project.maxTracks) return false;
      track.name = name;
      names.add(name.toLocaleLowerCase());
      return true;
    });
    project.weeksLeft = wholeAtLeast(project.weeksLeft, 0);
    project.totalWeeks = Math.max(project.weeksLeft, wholeAtLeast(project.totalWeeks, 1));
  }

  const cityNames = new Set(CITIES.map(city => city.name));
  const queueNames=new Set<string>();
  state.tourQueue = (Array.isArray(state.tourQueue) ? state.tourQueue : []).filter(stop => {
    if (!stop || !cityNames.has(stop.cityName)||(!stop.repeatNight && queueNames.has(stop.cityName))) return false;
    queueNames.add(stop.cityName);
    return true;
  });
  if (state.tourActive) {
    const shows = state.tourActive.shows.filter(stop => stop && cityNames.has(stop.cityName));
    if (!shows.length) state.tourActive = null;
    else {
      state.tourActive.shows = shows;
      state.tourActive.progress = Math.min(shows.length - 1, wholeAtLeast(state.tourActive.progress, 0));
      state.tourActive.ticketMult = bounded(state.tourActive.ticketMult, 0.5, 2.5);
      state.tourActive.demandDecayIndex = wholeAtLeast(state.tourActive.demandDecayIndex, 0);
      // Tours already on the road before pacing shipped finish at their old
      // one-show-a-week rhythm. New launches stamp the player's chosen pace.
      state.tourActive.showsPerWeek = state.tourActive.showsPerWeek === undefined
        ? 1
        : Math.max(1, Math.min(5, Math.round(finite(state.tourActive.showsPerWeek, 1))));
    }
  }
  normalizeWealth(state);
  normalizeRow(state);
  syncStudio(state);
  if (!state.tourActive || !state.pendingTourAftercare || !cityNames.has(state.pendingTourAftercare.cityName)) state.pendingTourAftercare = null;
  else if (state.pendingTourAftercare.showsPlayed !== undefined) {
    state.pendingTourAftercare.showsPlayed = Math.max(1, Math.min(5, Math.round(finite(state.pendingTourAftercare.showsPlayed, 1))));
  }

  if (state.pendingReissue && !state.catalog.some(release => release.id === state.pendingReissue?.releaseId)) state.pendingReissue = null;
  if (state.pendingLabelSubmission && !state.unreleased.some(project => project.id === state.pendingLabelSubmission?.projectId)) state.pendingLabelSubmission = null;
  // Fill song origins, track heat, and legacy signature data without touching
  // any ratings the player has already earned.
  ensureSongbookState(state);
  // Seed or repair the living scene last: it is read-only to every other system.
  ensureLivingScene(state);
  ensureIndustry(state);
  // A pre-season save may first load during voting. Never settle prizes on load.
  const dates=awardDates(state.week);
  if(state.week>=dates.nominations && state.week<dates.ceremony && !state.awardState?.season) tickAwards(state);
  normalizeCalendar(state);
  return state;
}

/** Stable within a simulation seed/cursor while still being unique for each action. */
export function createGameEntityId(state: Pick<GameState, "week" | "simulation">, prefix: string): string {
  const entropy = Math.floor(Math.random() * 0xffffffff).toString(36);
  return `${prefix}_${state.week.toString(36)}_${state.simulation.cursor.toString(36)}_${entropy}`;
}
