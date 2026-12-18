import {
  PROMOTION_MOVES, hasStreaming,
  clamp,
  fmt,
  getPromotionPhaseFor,
  getReleasePromotionMomentum,
  getTrackDevelopment,
  type CareerIdentity,
  type GameState,
  type PromotionAction,
  type PromotionHistory,
  type PromotionPhase,
} from "../gameLogic";
import { getSongStrengths } from "./careerDepth";

// Consecutive pushes overlap. A break resets the streak, while market
// saturation subsides independently in the weekly simulation.
export function campaignEfficiency(streak:number, saturation:number, repeats:number) {
  return (1 - .004 * clamp(saturation, 0, 100)) /
    (1 + .12 * Math.max(0, streak - 2) + .18 * repeats);
}

export type PromotionResult = "queued" | "rejected";

type AwardIdentity = (state: GameState, identity: CareerIdentity, amount: number) => void;

function activeRelease(state: GameState) {
  return state.catalog.find(item => item.id === state.activePromotion?.releaseId) ?? null;
}

import {outlook,usedSingle} from "../calendar";
export function getPromotionPhase(state: GameState): PromotionPhase {
  const release = activeRelease(state);
  return release ? getPromotionPhaseFor(release, state.week) : "discovery";
}

export function getListenerFavorites(state: GameState) {
  const release = activeRelease(state);
  if (!release || state.week - release.releasedWeek < 2) return [];
  return release.tracks.map((track, index) => {
    const strengths = getSongStrengths(track);
    const loyalty = state.fans ? Math.min(1, state.superfans / state.fans) : 0;
    const score = strengths.hook * (1 - loyalty) + strengths.lyrics * loyalty + (state.tourActive ? strengths.live * 0.3 : 0);
    return { index, name: track.name, score };
  }).sort((a, b) => b.score - a.score || a.index - b.index);
}

export function promotionMoveTitle(action: PromotionAction | null, year: number) {
  if (action === "playlist_pitch" && !hasStreaming(year)) return "Retail pitch";
  return PROMOTION_MOVES.find(move => move.action === action)?.title ?? "Push";
}

/** Focus a release without spending the weekly slot. */
export function focusPromotion(state: GameState, releaseId: string): boolean {
  const release = state.catalog.find(item => item.id === releaseId);
  if (!release || release.foldedInto) return false;
  if (state.activePromotion?.pendingAction) {
    state.pendingEvent = { msg: "End the week to resolve this week's push before switching focus.", type: "bad" };
    return false;
  }
  const record = release.promotion;
  const history = [...(record?.actions ?? [])];
  state.activePromotion = {
    releaseId: release.id,
    releaseTitle: release.title,
    focusSinceWeek: state.week,
    followUpTrackIndex: record?.followUpTrackIndex ?? null,
    actionsUsed: [...new Set(history.map(entry => entry.action).filter(action => action !== "hold_steady"))],
    actionHistory: history,
    pendingAction: null,
    actionTakenWeek: null,
  };
  return true;
}

/** Validates a move without consuming the week. */
export function promotionActionUnavailable(state: GameState, action: PromotionAction): string | null {
  const promotion = state.activePromotion;
  if (!promotion) return "Focus a release to push.";
  const release = activeRelease(state);
  if (!release || release.foldedInto) return "Promote the album instead.";
  if (promotion.pendingAction) return "This week's push is already planned.";
  if (state.week < release.releasedWeek) return "That release has not come out yet.";

  const move = PROMOTION_MOVES.find(item => item.action === action);
  if (!move) return "Unknown push.";
  const phase = getPromotionPhaseFor(release, state.week);
  if (!move.phases.includes(phase)) return "That move belongs to a different phase of the release.";

  const last = [...promotion.actionHistory].reverse().find(entry => entry.action === action);
  const usedOnce = promotion.actionsUsed.includes(action);
  const isAlbum = release.type === "Album";
  const followUpReady = !isAlbum || !!release.tracks[release.leadTrackIndex??0];

  switch (action) {
    case "playlist_pitch":
      if (state.energy < 8) return "A pitch needs 8 energy.";
      if (last && state.week - last.week < 2) return "Wait two weeks between pitches.";
      return null;
    case "radio_push":
      if (!followUpReady) return "Choose a follow-up single before promoting it.";
      if (state.money < 1_000) return "Radio promotion needs $1,000.";
      if (last && state.week - last.week < 3) return "Wait three weeks between radio pushes.";
      return null;
    case "music_video":
      if (release.hasMusicVideo || usedOnce) return "This release already has a video.";
      if (!followUpReady) return "Choose a follow-up single before promoting it.";
      if (state.money < 1_200) return "A music video needs $1,200.";
      return null;
    case "live_appearance":
      if (state.energy < 15) return "A live appearance needs 15 energy.";
      if (last && state.week - last.week < 3) return "Wait three weeks between live appearances.";
      return null;
    case "press_push":
      if (state.energy < 10) return "A press push needs 10 energy.";
      if (last && state.week - last.week < 3) return "Wait three weeks between press pushes.";
      return null;
    case "acoustic_session":
      if (usedOnce) return "This release already had its acoustic session.";
      if (state.money < 400 || state.energy < 10) return "An acoustic session needs $400 and 10 energy.";
      return null;
    case "follow_up_single":
      if (!isAlbum) return "Only albums have a follow-up single.";
      if (release.tracks.length < 2) return "This album has no other track to promote.";
      if(release.tracks.every((_,i)=>usedSingle(release,i)))return "All tracks have been singles.";
      return outlook(state,"Single",state.week+1,"",true).reason || null;
    case "catalog_revival": {
      const lastRevival = release.promotion?.lastRevivalWeek;
      if (lastRevival !== undefined && state.week - lastRevival < 8) return "Wait eight weeks before reviving this release again.";
      if (state.money < 350) return "A catalog revival needs $350.";
      return null;
    }
    case "hold_steady":
      return null;
  }
}

/** Locks one move into the single weekly promotion slot. Resolution happens during the weekly tick. */
export function queuePromotionAction(state: GameState, action: PromotionAction, trackIndex?: number): PromotionResult {
  const promotion = state.activePromotion;
  const unavailable = promotionActionUnavailable(state, action);
  if (!promotion || unavailable) {
    state.pendingEvent = { msg: unavailable ?? "Focus a release to push.", type: "bad" };
    return "rejected";
  }
  const release = activeRelease(state);
  if (action === "follow_up_single") {
    if (!release || trackIndex === undefined || usedSingle(release,trackIndex) || !release.tracks[trackIndex]) {
      state.pendingEvent = { msg: "Choose a non-lead album track as the follow-up single.", type: "bad" };
      return "rejected";
    }
    promotion.followUpTrackIndex = trackIndex;
  }
  promotion.pendingAction = action;
  promotion.actionTakenWeek = state.week;
  state.pendingEvent = { msg: `${promotionMoveTitle(action, state.currentYear)} locked in. It resolves when you end the week.`, type: "good" };
  return "queued";
}

/** Applies the week's queued push. Randomness is injected for deterministic tests. */
export function resolvePromotionWeek(state: GameState, random: () => number, awardIdentity: AwardIdentity): void {
  const promotion = state.activePromotion;
  if (!promotion) return;
  const release = activeRelease(state);
  if (!release) {
    state.activePromotion = null;
    return;
  }
  const action = promotion.pendingAction;
  if (!action) return;

  const momentum = getReleasePromotionMomentum(state.week, release);
  const streamMult = momentum.multiplier;
  const record = release.promotion ?? (release.promotion = {
    startedWeek: release.releasedWeek,
    lastPushWeek: 0,
    streak: 0,
    totalPushes: 0,
    actions: [],
  });

  const followUp = promotion.followUpTrackIndex === null ? null : release.tracks[promotion.followUpTrackIndex];
  const lead = release.tracks[release.leadTrackIndex ?? 0] ?? release.tracks[0];
  const focusTrack = followUp ?? lead;
  const appealOf = (track: typeof lead | null) => track ? (getTrackDevelopment(track).appealRating ?? release.appeal ?? 5) : (release.appeal ?? 5);
  const appeal = appealOf(focusTrack);
  const modern = state.regularFans !== undefined;
  const repeats = record.actions.filter(h => h.action === action && state.week - h.week <= 6).length;
  const efficiency = modern ? campaignEfficiency(momentum.streak, state.marketSaturation ?? 0, repeats) : 1;
  const newFans = (base:number) => Math.floor(base * efficiency);
  const boostStreams = (mult: number, flat: number) => {
    const current = release.weeklyStreams;
    const next = modern
      ? Math.floor(current + (current * (mult - 1) * streamMult + flat) * efficiency)
      : Math.floor(current * mult * streamMult + flat);
    // A year-long album campaign must not compound a boost without limit.
    release.weeklyStreams = Math.min(next,Math.max(release.weeklyStreams,release.peakStreams*4,5000));
  };

  let applied = false;
  let outcome = "";
  let logType: "good" | "great" | "neutral" | "bad" = "good";

  switch (action) {
    case "playlist_pitch": {
      if (state.energy < 8) { outcome = "There was no energy left for a pitch."; logType = "bad"; break; }
      state.energy -= 8;
      applied = true;
      const chance = clamp(0.42 + appeal * 0.035 + (state.currentCareerIdentity === "radio_favorite" ? 0.08 : 0), 0.25, 0.85);
      if (random() < chance) {
        boostStreams(1.22, 0);
        state.hype = clamp(state.hype + 8, 0, 100);
        const fans = newFans(160 + appeal * 90);
        state.fans += fans;
        const tier = appeal >= 8 ? "flagship" : appeal >= 6.5 ? "editorial" : "discovery";
        const rank = { none: 0, discovery: 1, editorial: 2, flagship: 3 } as const;
        if (hasStreaming(state.currentYear) && rank[tier] > rank[release.playlistTier ?? "none"]) release.playlistTier = tier;
        awardIdentity(state, "radio_favorite", 1);
        outcome = !hasStreaming(state.currentYear) ? `Record stores featured "${release.title}" (+${fmt(fans)} fans).` : `"${release.title}" landed on ${tier === "editorial" ? "an" : "a"} ${tier} playlist (+${fmt(fans)} fans).`;
        logType = "great";
      } else {
        boostStreams(1.06, 0);
        state.hype = clamp(state.hype + 3, 0, 100);
        outcome = !hasStreaming(state.currentYear) ? `Stores ordered a few copies of "${release.title}" but passed on a display.` : `Playlist pitch for "${release.title}" got a few saves but no feature.`;
      }
      break;
    }
    case "radio_push": {
      if (release.type === "Album" && !focusTrack) { outcome = "Radio needed a follow-up single; the team held steady."; logType = "bad"; break; }
      if (state.money < 1_000) { outcome = "Radio push could not be funded; the team held steady."; logType = "bad"; break; }
      state.money -= 1_000;
      applied = true;
      const chance = clamp(0.28 + (state.career?.momentum??0)*.001 + appeal * 0.045 + (state.currentCareerIdentity === "radio_favorite" ? 0.14 : 0) + (state.campaignRadioBoostWeeks > 0 ? state.campaignRadioBoost : 0), 0.15, 0.88);
      const name = focusTrack?.name ?? release.title;
      if (random() < chance) {
        boostStreams(1.6, 500);
        state.fame = clamp(state.fame + 4, 0, 100);
        state.hype = clamp(state.hype + 10, 0, 100);
        release.radioAdds = Math.min(40, (release.radioAdds ?? 0) + 1 + Math.floor(appeal));
        outcome = `Radio broke for "${name}" — ${release.radioAdds} station adds, reach and fame climbed.`;
        awardIdentity(state, "radio_favorite", 3);
        logType = "great";
      } else {
        boostStreams(1.13, 0);
        outcome = `Radio push for "${name}" found some spins, but no breakthrough.`;
        awardIdentity(state, "radio_favorite", 1);
      }
      break;
    }
    case "music_video": {
      if (release.hasMusicVideo) { outcome = "This release already has a music video."; logType = "bad"; break; }
      if (release.type === "Album" && !focusTrack) { outcome = "A video needed a follow-up single; the team held steady."; logType = "bad"; break; }
      if (state.money < 1_200) { outcome = "Video could not be funded; the team held steady."; logType = "bad"; break; }
      state.money -= 1_200;
      applied = true;
      release.hasMusicVideo = true;
      boostStreams(1.35, 250);
      state.fame = clamp(state.fame + 3, 0, 100);
      state.rep = clamp(state.rep + 2, 0, 100);
      state.hype = clamp(state.hype + 22, 0, 100);
      const fans = newFans(900);
      state.fans += fans;
      const sfPrior = state.superfans ?? 0;
      const casuals = Math.max(0, state.fans - sfPrior);
      const sfBump = Math.min(casuals, 50 + Math.floor(casuals * 0.02));
      if (sfBump > 0) state.superfans = sfPrior + sfBump;
      const disc = state.discography.find(item => item.id === release.id);
      if (disc) disc.hasMusicVideo = true;
      outcome = `Music video for "${focusTrack?.name ?? release.title}" landed (+${fmt(fans)} fans).`;
      awardIdentity(state, "radio_favorite", 2);
      logType = "great";
      break;
    }
    case "live_appearance": {
      if (state.energy < 15) { outcome = "Too drained for a live appearance; the team held steady."; logType = "bad"; break; }
      state.energy -= 15;
      applied = true;
      const live = release.tracks.length ? release.tracks.reduce((sum, track) => sum + getSongStrengths(track).live, 0) / release.tracks.length : 5;
      const fans = newFans((state.currentCareerIdentity === "crossover_act" ? 850 : 700) * (1 + (live - 5) * 0.04));
      state.fans += fans;
      state.hype = clamp(state.hype + 14, 0, 100);
      state.campaignLiveBoost = Math.max(state.campaignLiveBoost, 0.10);
      state.campaignLiveBoostWeeks = Math.max(state.campaignLiveBoostWeeks, 4);
      outcome = `Live appearance brought ${fmt(fans)} new fans and lifted tour demand.`;
      awardIdentity(state, "road_warrior", 2);
      logType = "great";
      break;
    }
    case "press_push": {
      if (state.energy < 10) { outcome = "There was no energy left to work the press."; logType = "bad"; break; }
      state.energy -= 10;
      applied = true;
      state.rep = clamp(state.rep + 4, 0, 100);
      state.fame = clamp(state.fame + 2, 0, 100);
      state.hype = clamp(state.hype + 6, 0, 100);
      boostStreams(1.08, 0);
      outcome = `Press push put "${release.title}" in front of critics and new listeners.`;
      awardIdentity(state, "critic_darling", 1);
      break;
    }
    case "acoustic_session": {
      if (state.money < 400 || state.energy < 10) { outcome = "The acoustic session could not be funded or performed; try again when rested."; logType = "bad"; break; }
      state.money -= 400;
      state.energy -= 10;
      applied = true;
      const lyrics = release.tracks.length ? release.tracks.reduce((sum, track) => sum + getSongStrengths(track).lyrics, 0) / release.tracks.length : 5;
      const lift = Math.floor(lyrics * 100);
      boostStreams(1.2, lift);
      release.streamFloor = Math.max(release.streamFloor, lift);
      const loyal = Math.min(Math.max(0, state.fans - state.superfans), Math.floor(lyrics * 20));
      state.superfans += loyal;
      outcome = `Acoustic session gave "${release.title}" a second life: ${loyal} listeners became loyal fans.`;
      awardIdentity(state, "critic_darling", 2);
      logType = "great";
      break;
    }
    case "follow_up_single": {
      if (!followUp) { outcome = "No follow-up single was chosen; the team held steady."; logType = "bad"; break; }
      applied = true;
      const timing=outlook(state,"Single",state.week,"",true);
      if(timing.reason){outcome=timing.reason;applied=false;break}
      (release.singleHistory??=[]).push({index:promotion.followUpTrackIndex!,week:state.week});
      const followAppeal = appealOf(followUp)*timing.factor;
      boostStreams(1.12 + followAppeal * 0.055, followAppeal * 90);
      const favoriteBonus = getListenerFavorites(state)[0]?.index === promotion.followUpTrackIndex ? 1.15 : 1;
      const fans = newFans((180 + followAppeal * 95) * favoriteBonus * timing.factor);
      state.fans += fans;
      outcome = `"${followUp.name}" became the follow-up single (+${fmt(fans)} fans).`;
      awardIdentity(state, "radio_favorite", followAppeal >= 7 ? 2 : 1);
      logType = "great";
      break;
    }
    case "catalog_revival": {
      if (state.money < 350) { outcome = "A catalog revival could not be funded."; logType = "bad"; break; }
      state.money -= 350;
      applied = true;
      const pct = ({ Normal: 0.50, Hit: 0.65, Evergreen: 0.80 } as Record<string, number>)[release.lifecycle] ?? 0.50;
      release.weeklyStreams = Math.max(release.weeklyStreams, Math.floor(release.peakStreams * pct * streamMult * efficiency));
      release.promoted = true;
      if (hasStreaming(state.currentYear) && release.platformMix) {
        release.platformMix.spotify = Math.min(0.65, (release.platformMix.spotify ?? 0.5) + 0.08);
        release.platformMix.youtube = Math.min(0.15, (release.platformMix.youtube ?? 0.08) + 0.04);
        const sum = Object.values(release.platformMix).reduce((a, b) => a + b, 0);
        for (const key of Object.keys(release.platformMix)) release.platformMix[key] /= sum;
      }
      state.hype = clamp(state.hype + 4, 0, 100);
      record.lastRevivalWeek = state.week;
      outcome = `Catalog revival pushed "${release.title}" back to ${Math.floor(pct * 100)}% of its peak.`;
      break;
    }
    case "hold_steady": {
      applied = true;
      state.burnout = Math.max(0, (state.burnout ?? 0) - 3);
      state.marketSaturation = Math.max(0, (state.marketSaturation ?? 0) - 8);
      outcome = `Held steady and let "${release.title}" breathe.`;
      logType = "neutral";
      break;
    }
  }

  if (action === "hold_steady") {
    record.streak = 0;
    record.lastPushWeek = 0;
  } else if (applied) {
    record.streak = record.lastPushWeek === state.week - 1 ? record.streak + 1 : 1;
    record.lastPushWeek = state.week;
    record.totalPushes += 1;
  }
  if (promotion.followUpTrackIndex !== null) record.followUpTrackIndex = promotion.followUpTrackIndex;

  const entry: PromotionHistory = { week: state.week, action, outcome };
  record.actions.push(entry);
  promotion.actionHistory.push(entry);
  if (applied && !promotion.actionsUsed.includes(action)) promotion.actionsUsed.push(action);
  promotion.pendingAction = null;
  promotion.actionTakenWeek = null;
  state.log.unshift({ week: state.week, msg: `Release push: ${outcome}`, type: logType });
}
