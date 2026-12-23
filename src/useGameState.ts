import {pressEdition,type PressOrder} from "./gameSystems/catalog";
import {makeNight,playSet,autoSet,readRoom,Soundcheck,type Mode,type StageAction} from "./gameSystems/concert";
import {tickStories,resolveStory,remember,storyPhoto,fitsCareer} from "./gameSystems/storyBook";
import {finishBroadcast, type Response as RadioResponse} from "./gameSystems/onAirStory";
import {changePlan, horizon, type PlanAction} from "./planner";
import {calendar, commitments, itinerary, editRoute, outlook, performanceCost, type RouteEdit, type Launch} from "./calendar";
import {studioProject,cancelBooking,cohesion,runStudio,syncStudio,note,refundProducer,producerQuote,roomRestriction} from "./production";
import { chooseGear, micQuote, type StudioAction } from "./gameSystems/studioGear";
import {creditCrew,type Operations} from "./gameSystems/tourOperations";
import {productionDraw, sellable, type Production} from "./gameSystems/tourBudget";
import { quote, routeBookings, settle, stockOrder, consumeStock } from "./gameSystems/road";
import { cents, dollars, roundCash, prices, studioRate, ticketPrice } from "./gameSystems/prices";
import { newCareer, liveRecognition, managerTerms, reputationReward, fade, addMomentum, visibility, comeback, settleTaxes, type Lifestyle } from "./gameSystems/career";
import { sponsorQuote, sponsorWeek } from "./gameSystems/sponsors";
import { newFinance, commission, actionEntry, accrue, billMaster, masterTerms, payInvoices, bookWeek, updateAccount, restructure, forfeit } from "./gameSystems/books";
import { useState, useCallback } from "react";
import {
  GameState, Genre, ReleaseType, SongLifecycle,
  INITIAL_STATE, ARCHETYPES, CITIES, PRODUCERS, FEATURES, getFeature, getFeatureEffectiveCost, generateFeatureRequest,
  GRIND_ACTIONS, CRITIC_REVIEWS,
  ScenarioEffect, CatalogEntry, TourStop,
  RIVALS, RivalState, STORY_ARCS, SCENARIO_STORIES, getStoryArc, ArcInstance, StoryArc,
  TourWrapPresentation, SigningPresentation, CareerMilestonePresentation,
  CAREER_TIERS, getCareerTierIdx, getCareerReadiness, applyCareerProgressionCaps, buildChart,
  burnoutQualityPenalty, burnoutShowMult, burnoutCancelChance, getBurnoutTier, pickRivalTitle,
  effectiveStreamingRate, computeReachMultiplier, performanceActionIncome,
  computeReleaseFameGain, computeFameDecay, computeFameTicketPremium,
  weeklyLabelMerchBreakdown,
  STUDIOS, getStudio,
  THEMES, getSignatureTheme, pickTrendTheme,
  TREND_THEME_SCORE_MULT, TREND_THEME_FAN_MULT,
  PRODUCER_THEMES, PRODUCER_SPECIALTY_QUALITY_BONUS,
  getProducerRelationship, getProducerEffectiveCost,
  computeAlbumWritingMix,
  createTrackDevelopment, getTrackDevelopment, getProjectPipelineStage,
  countFocusedStages, getFocusedSessionCost, SONG_STAGES,
  getHook, getLyric,
  LABELS, MANAGERS, getLabel, getManager,
  generateLabelOffers, generateManagerOffers, counterLabelOffer, type LabelCounterFocus,
  getLabelDeliverySummary, getLabelRecoupableBalance,
  createLabelMoment, getLabelRelationshipMood,
  rnd, roll, clamp, fmt, fmtMoney,
  genAlbumName, genFanReviews, genThemedTrackName,
  // Recording time system (v2.0)
  RecordingMode, calculateRecordingWeeks, getStandardRecordingWeeks,
  STUDIO_TIME_MODIFIERS, PRODUCER_TIME_MODIFIERS, RECORDING_MODE_CONFIG,
  BASE_WEEKS_BY_FORMAT,
  // Streaming platform system (v2.0)
  STREAMING_PLATFORMS, BASE_STREAMING_RATE, GEO_RATE_MODIFIERS, PREMIUM_SPLIT, PREMIUM_MULTIPLIER,
  SPOTIFY_MIN_STREAMS, DEFAULT_GEO_DIST,
  // Touring Features v2.0
  calculateSetlistSatisfaction,
  getVenueReputation,
  getVenuePerkForVenue,
  getVenuePerkDisplay,
  generateOpeningActOffer,
  generateFestivalOffers,
  rollBusBreakdown,
  type SetlistConfig,
  type SetlistSatisfaction,
  type VenueReputation,
  type OpeningActOffer,
  type FestivalBooking,
  type BusBreakdownEvent,
  type SongStage,
  type SongDevelopmentStage,
  type SongDirection,
  type SessionInvestment,
  type TrackEntry,
  type CampaignAllocation,
  type LabelSubmission,
  type LabelMomentChoice,
  type CareerIdentity,
  type PromotionAction,
  CAREER_IDENTITIES,
  MARKET_ERAS, REST_ENERGY, getMarketEra, hasStreaming, getReleaseFormat,
  type ReleaseFormat,
  BUS_BREAKDOWN_EVENTS,
  VENUE_PERKS,
  FESTIVALS,
  OPENING_ACT_HEADLINERS,
  // Publishing & Sync
  generatePublishingOffers, generateSyncOffers, runPublishingAccounting,
  settleLabelShare, syncPayoutFor,
  type PublishingOffer, type SyncOffer,
  // Brand deals v2
  getBrandDealSellout,
} from "./gameLogic";
import { generateNashvilleTimes } from "./nashvilleTimes";
import { clearGameState, loadGameState, replaceGameState, restoreBackupToPrimary, saveGameState } from "./persistence";
import { createSimulation, normalizeSimulation, withSimulationRandom } from "./simulation";
import { rowAction, settleRow, type RowAction } from "./gameSystems/musicRow";
import {marketAction,captureShow,eligible, type MarketAction} from "./gameSystems/markets";
import { transactWealth, settleWealth, type WealthAction } from "./gameSystems/wealth";
import { awardDates, awardAction, retainAwardsEntries, tickAwards, type AwardAction } from "./gameSystems/awards";
import { recoverDemand, settleMarket } from "./gameSystems/musicMarket";
import { competingShow, ensureIndustry, launchFactor, recordLeader, tickIndustry } from "./gameSystems/industry";
import { createGameEntityId, normalizeGameState } from "./stateIntegrity";
import { getSavedSetlist, getSetlistRewards, getSetlistSlots, getTourSetlistIssue, saveSetlist } from "./gameSystems/setlist";
import { buildWeeklyEconomyLedger, calculateWeeklyOverhead, type WeeklyLedgerExtras } from "./weeklyEconomy";
import { collectLoanPayment, createLoan, getLoanEligibility, getLoanOffer, payOffLoanEarly } from "./loanSystem";
import { focusPromotion, queuePromotionAction, resolvePromotionWeek as resolvePromotionWeekSystem } from "./gameSystems/promotion";
import { getTrackRatingBounds } from "./recordingForecast";
import { PROJECT_DIRECTIONS, canChangeProjectDirection, getRegionalDemand, getLiveCatalogMultiplier, getSongStrengths } from "./gameSystems/careerDepth";
import {
  buildSongSparkContext,
  distributeReleaseStreams,
  evaluateSignatureSong,
  getSongOriginOptions,

} from "./gameSystems/songbook";
import { audience, discoveryShare, liveAffinity, updateAudience, weeklyReach, catalogExposure } from "./gameSystems/audience";
import { computeShowFill, computeShowTicket, fatigueAfterShow, showConditions, SHOW_DEMAND_VARIANCE } from "./gameSystems/liveDemand";
import { forecastRoute } from "./gameSystems/venueForecast";
import {
  claimScenePerk,
  getBestOpenVenue,
  getSceneShowContext,
  getVenueEconomy,
  performSceneAction,
  recordSceneShow,
  tickLivingScene,
  type SceneActionId,
} from "./gameSystems/livingScene";

function archHas(arch: string, bonus: string) { return ARCHETYPES[arch]?.bonus === bonus; }
function archVal(arch: string): number { const v = ARCHETYPES[arch]?.bonusVal; return typeof v === "number" ? v : 1; }

function evergreenMult(arch: string) { return archHas(arch,"evergreenBoost") ? archVal(arch) : 1; }
function featCostMult(arch: string) { return archHas(arch,"featureCostDisc") ? archVal(arch) : 1; }
function applyArchQuality(arch: string, q: number) {
  if (archHas(arch,"selfProdQuality")) q += archVal(arch);
  if (archHas(arch,"trackQualBonus"))  q += archVal(arch);
  if (archHas(arch,"acousticQBonus"))  q += archVal(arch);
  return q;
}

/** Charge an eligible recording cost from the opted-in label fund before cash. */
function payRecordingCost(state: GameState, project: NonNullable<GameState["project"]>, amount: number) {
  const label = state.currentLabel;
  const canUseFund = !!(project.labelFunding && label && !label.fundingFrozen);
  const fundAvailable = canUseFund ? Math.max(0, label!.recordingFund - label!.recordingFundUsed) : 0;
  const fromFund = Math.min(fundAvailable, Math.max(0, amount));
  const fromCash = Math.max(0, amount - fromFund);
  if (fromFund && label) label.recordingFundUsed += fromFund;
  state.money -= fromCash;
  return { fromFund, fromCash };
}

function getRecordingFundAvailable(state: GameState, project: NonNullable<GameState["project"]>) {
  if (!project.labelFunding || !state.currentLabel || state.currentLabel.fundingFrozen) return 0;
  return Math.max(0, state.currentLabel.recordingFund - state.currentLabel.recordingFundUsed);
}

/** Routes a label revenue share into recoupment and pays post-recoup royalties. */
function collectLabelShare(s: GameState, labelShare: number, accounting?: WeeklyLedgerExtras): number {
  if (!s.currentLabel || labelShare <= 0) return 0;
  if(s.finance) {
    if(s.currentLabel.crossCollateralization) updateAccount(s,cents(labelShare));
    return 0;
  }
  const wasRecouped = s.currentLabel.isRecouped;
  const settlement = settleLabelShare(s.currentLabel, labelShare);
  s.currentLabel.advanceRecouped += settlement.recoupedThisWeek;
  s.currentLabel.isRecouped = settlement.isRecouped;
  const royalty = Math.floor(settlement.royaltyBonus);
  if (royalty > 0) {
    s.money += royalty;
    s.totalEarned += royalty;
    if (accounting) accounting.royaltyIncome = (accounting.royaltyIncome ?? 0) + royalty;
  }
  if (!wasRecouped && s.currentLabel.isRecouped) {
    s.log.unshift({ week: s.week, msg: `${s.currentLabel.name}: advance recouped. Royalties are now paying.`, type: "great" });
  }
  return royalty;
}

function updateLabelDeliveryStatus(state: GameState) {
  const label = state.currentLabel;
  if (!label) return;
  const delivery = getLabelDeliverySummary(label, state.week);
  label.deliveryDeadlineWeek = delivery.deadlineWeek;
  label.deliveryStatus = delivery.status;

  if (delivery.albumsRemaining === 0) return;
  if ([12, 6, 2].includes(delivery.weeksRemaining)) {
    state.log.unshift({
      week: state.week,
      msg: `${label.name}: ${delivery.albumsRemaining} album${delivery.albumsRemaining === 1 ? "" : "s"} due in ${delivery.weeksRemaining} weeks.`,
      type: delivery.weeksRemaining <= 2 ? "bad" : "neutral",
    });
  }
  if (delivery.status !== "breach" || label.lastDeliveryPenaltyWeek === state.week) return;

  const extensionWeeks = label.suspensionRights ? 8 : 12;
  label.deliveryExtensions = (label.deliveryExtensions ?? 0) + 1;
  label.lastDeliveryPenaltyWeek = state.week;
  label.deliveryDeadlineWeek = state.week + extensionWeeks;
  label.deliveryStatus = "breach";
  label.fundingFrozen = true;
  state.rep = clamp(state.rep - (label.suspensionRights ? 5 : 3), 0, 100);
  state.log.unshift({
    week: state.week,
    msg: label.suspensionRights
      ? `${label.name} placed you on delivery notice. No new label-funded sessions until you deliver an album. ${extensionWeeks} weeks to cure the breach.`
      : `${label.name} extended your album deadline by ${extensionWeeks} weeks. Your standing with the label took a hit.`,
    type: "bad",
  });
}

const EMPTY_CAMPAIGN: CampaignAllocation = { streaming: 25, radio: 25, press: 25, live: 25 };

function isValidCampaign(allocation: CampaignAllocation) {
  const values = Object.values(allocation);
  return values.every(value => Number.isFinite(value) && value >= 0 && value <= 100) &&
    values.reduce((sum, value) => sum + value, 0) === 100;
}

function labelRequiresReleaseApproval(label: NonNullable<GameState["currentLabel"]>) {
  return label.approvalRights.includes("singles") || label.approvalRights.includes("release date");
}

function processLabelSubmissionReview(state: GameState) {
  const submission = state.pendingLabelSubmission;
  const label = state.currentLabel;
  if (!submission || !label || submission.status !== "under_review" || state.week < submission.reviewWeek) return;
  const project = state.unreleased.find(item => item.id === submission.projectId);
  const lead = project?.tracks[submission.leadTrackIndex];
  if (!project || !lead) {
    state.pendingLabelSubmission = null;
    return;
  }
  const leadAppeal = getTrackDevelopment(lead).appealRating ?? project.avgAppeal ?? 5;
  const averageAppeal = project.avgAppeal ?? 5;
  const commercialShare = (submission.allocation.streaming + submission.allocation.radio) / 100;
  const approvalScore = leadAppeal * 0.6 + averageAppeal * 0.25 + commercialShare * 2.5 + (project.avgQuality / 10) * 0.15;
  const trust = label.aRTrust ?? 55;
  const threshold = (label.creativeControl < 40 ? 7.1 : label.creativeControl < 70 ? 6.4 : 5.8) + (trust < 40 ? 0.35 : trust >= 70 ? -0.15 : 0);
  if (approvalScore >= threshold) {
    submission.status = "approved";
    submission.reviewNote = `${label.exec} approved the release and released the full campaign allocation.`;
    state.log.unshift({ week: state.week, msg: `${label.name} approved "${project.title}" for release.`, type: "great" });
    return;
  }
  if (!submission.revisionUsed) {
    submission.status = "revision_requested";
    submission.reviewNote = `${label.exec} wants a stronger lead or a more commercial campaign mix before approving the release.`;
    state.log.unshift({ week: state.week, msg: `${label.name} sent notes on "${project.title}". One revision window is open.`, type: "neutral" });
    return;
  }
  submission.status = "held";
  submission.reviewNote = `${label.exec} is holding the release. You can revise later or override the label and launch with reduced support.`;
  state.log.unshift({ week: state.week, msg: `${label.name} held "${project.title}" after final review.`, type: "bad" });
}

function queueLabelMoment(state: GameState, stage: "recording" | "release" | "campaign" | "tour" | "checkin", releaseTitle?: string) {
  const label = state.currentLabel;
  if (!label || state.pendingLabelMoment) return;
  const moment = createLabelMoment(label, stage, releaseTitle);
  if ((label.completedMomentIds ?? []).includes(moment.id)) return;
  state.pendingLabelMoment = moment;
}

function applyLabelMomentChoice(state: GameState, choice: LabelMomentChoice) {
  const label = state.currentLabel;
  const moment = state.pendingLabelMoment;
  if (!label || !moment) return;
  label.aRTrust = clamp((label.aRTrust ?? 55) + choice.trustDelta, 0, 100);
  label.relationshipMood = getLabelRelationshipMood(label.aRTrust);
  if (choice.recordingFundBonus) label.recordingFund += choice.recordingFundBonus;
  if (choice.releaseSupportBoost) label.releaseSupportBoost = choice.releaseSupportBoost;
  if (choice.campaignChannel === "radio") {
    state.campaignRadioBoost = Math.max(state.campaignRadioBoost ?? 0, 0.2);
    state.campaignRadioBoostWeeks = Math.max(state.campaignRadioBoostWeeks ?? 0, 2);
  }
  if (choice.campaignChannel === "live") {
    state.campaignLiveBoost = Math.max(state.campaignLiveBoost ?? 0, 0.18);
    state.campaignLiveBoostWeeks = Math.max(state.campaignLiveBoostWeeks ?? 0, 2);
  }
  if (choice.campaignChannel === "press") {
    state.rep = clamp(state.rep + 3, 0, 100);
    state.hype = clamp(state.hype + 8, 0, 100);
  }
  if (choice.money) {
    state.money += choice.money;
    if (choice.money > 0) state.totalEarned += choice.money;
  }
  if (choice.fans) state.fans += choice.fans;
  if (choice.fame) state.fame = clamp(state.fame + choice.fame, 0, 100);
  if (choice.rep) state.rep = clamp(state.rep + choice.rep, 0, 100);
  label.completedMomentIds = [...(label.completedMomentIds ?? []), moment.id];
  label.relationshipHistory = [{ week: state.week, type: moment.stage, outcome: choice.label, relationshipChange: choice.trustDelta }, ...(label.relationshipHistory ?? [])].slice(0, 6);
  state.log.unshift({ week: state.week, msg: `${label.name}: ${choice.label} (${choice.trustDelta >= 0 ? "+" : ""}${choice.trustDelta} A&R trust).`, type: choice.trustDelta >= 0 ? "good" : "neutral" });
  if (moment.stage === "checkin") label.lastCheckinWeek = state.week;
  state.pendingLabelMoment = null;
}

function migrateMarketState(saved: Partial<GameState>) {
  const currentYear = saved.currentYear ?? 1990 + Math.floor(((saved.week ?? 1) - 1) / 52);
  const streaming = hasStreaming(currentYear);
  const formatFor = (format?: ReleaseFormat): ReleaseFormat =>
    !streaming && (!format || format === "streaming") ? "cd" : format ?? "streaming";
  const revenueFor = (amount = 0) => ({physical: streaming ? 0 : amount, download: 0, streaming: streaming ? amount : 0});
  const era = getMarketEra(currentYear);
  return {
    currentYear,
    marketEraId: saved.marketEraId ?? era.id,
    catalog: (saved.catalog ?? []).map(item => ({
      ...item,
      format: formatFor(item.format),
      streamStats: streaming ? item.streamStats : undefined,
      playlistTier: streaming ? item.playlistTier : undefined,
      releasedEraId: item.releasedEraId ?? era.id,
      reissuedEraIds: item.reissuedEraIds ?? [],
      weeklyRevenueBreakdown: item.weeklyRevenueBreakdown ?? revenueFor(item.weeklyRevenue),
      lifetimeRevenueBreakdown: item.lifetimeRevenueBreakdown ?? revenueFor(item.lifetimeRevenue),
    })),
    discography: (saved.discography ?? []).map(item => ({ ...item, format:formatFor(item.format), releasedEraId:item.releasedEraId ?? era.id })),
  };
}

const EMPTY_IDENTITY_SCORES: Record<CareerIdentity, number> = {
  critic_darling: 0, radio_favorite: 0, road_warrior: 0, independent_spirit: 0, crossover_act: 0,
};

function addIdentityScore(s: GameState, identity: CareerIdentity, amount: number) {
  s.identityScores = { ...EMPTY_IDENTITY_SCORES, ...(s.identityScores ?? {}) };
  s.identityScores[identity] = Math.max(0, s.identityScores[identity] + amount);
  const ranked = (Object.keys(s.identityScores) as CareerIdentity[])
    .sort((a, b) => s.identityScores[b] - s.identityScores[a]);
  const leader = ranked[0];
  const runnerUp = ranked[1];
  const previous = s.currentCareerIdentity;
  const previousScore = previous ? s.identityScores[previous] : 0;
  // A title must be earned, and a challenger needs a clear lead to replace it.
  if (s.identityScores[leader] >= 10 && s.identityScores[leader] >= s.identityScores[runnerUp] + 3 &&
      (!previous || leader === previous || s.identityScores[leader] >= previousScore + 3)) {
    s.currentCareerIdentity = leader;
    if (leader !== previous) s.log.unshift({ week:s.week, msg:`Public image earned: ${CAREER_IDENTITIES[leader].title}.`, type:"great" });
  }
}


const SONG_STAGE_NEXT: Record<SongStage, SongStage> = { writing: "recording", recording: "mixing", mixing: "complete", complete: "complete" };
const SONG_DIRECTION_EFFECTS: Record<SongDirection, { quality: number; appeal: number; risky: boolean }> = {
  commercial: { quality: -0.15, appeal: 0.75, risky: false },
  balanced:   { quality: 0.20, appeal: 0.20, risky: false },
  artistic:   { quality: 0.55, appeal: -0.25, risky: true },
};

function recalculateProjectWeeks(project: NonNullable<GameState["project"]>) {
  if (project.production) return; // syncStudio handles session-based projects.
  const elapsed = project.totalWeeks - project.weeksLeft;
  const total = calculateRecordingWeeks(
    project.type,
    Math.max(project.minTracks, project.tracks.length),
    project.studioId,
    project.producerId,
    project.mode ?? "standard",
    countFocusedStages(project.tracks),
  );
  project.totalWeeks = total;
  project.weeksLeft = Math.max(0, total - elapsed);
}

function resolveTrackRating(state: GameState, project: NonNullable<GameState["project"]>, track: TrackEntry) {
  const rating = getTrackRatingBounds(state, project, track);
  return {
    quality: track.development?.qualityRating ?? rating.quality.expected,
    appeal: track.development?.appealRating ?? rating.appeal.expected,
    qualityBreakdown: rating.qualityBreakdown,
    appealBreakdown: rating.appealBreakdown,
  };
}

/** Resolves one project-wide creative pass. Returns false when a paid pass cannot run. */
function resolveProjectSongSession(state: GameState, project: NonNullable<GameState["project"]>, accounting?: WeeklyLedgerExtras): boolean {
  const stage = getProjectPipelineStage(project);
  project.pipelineStage = stage;
  if (stage === "complete") return true;
  if (project.tracks.length < project.minTracks) {
    state.pendingEvent = { msg: `Add at least ${project.minTracks} track${project.minTracks === 1 ? "" : "s"} before the ${stage} pass.`, type: "bad" };
    return false;
  }
  const studio = getStudio(project.studioId);
  const focusedTracks = project.tracks.filter(track => getTrackDevelopment(track)[stage].investment === "focused");
  const focusedCost = focusedTracks.length * getFocusedSessionCost(studio?.tier ?? 0);
  let featureCost = 0;
  if (stage === "recording") {
    for (const track of project.tracks) {
      if (!track.featId) continue;
      const feature = FEATURES.find(item => item.id === track.featId);
      if (feature) featureCost += getFeatureEffectiveCost(feature, state.featureWorkCounts, featCostMult(state.archetype));
    }
  }
  const mic = micQuote(state, project);
  const totalSessionCost = focusedCost + featureCost + (stage==="recording" ? mic.fee : 0);
  const fundAvailable = getRecordingFundAvailable(state, project);
  const cashRequired = Math.max(0, totalSessionCost - fundAvailable);
  if (state.money < cashRequired) {
    state.pendingEvent = { msg: `Need ${fmtMoney(cashRequired)} more to run this ${stage} pass after label funding.`, type: "bad" };
    return false;
  }
  const payment = payRecordingCost(state, project, totalSessionCost);
  if (accounting && payment.fromCash > 0) accounting.sessionCost = (accounting.sessionCost ?? 0) + payment.fromCash;
  if (payment.fromFund > 0) {
    state.log.unshift({ week: state.week, msg: `${fmtMoney(payment.fromFund)} of this ${stage} pass came from the label recording fund.`, type: "neutral" });
  }
  if (stage === "recording") {
    if (state.studioKit) {
      project.trackedBonus=mic.quality;
      if (mic.live && state.studioKit.ribbon) state.studioKit.ribbon.passes++;
    }
    for (const track of project.tracks) {
      if (!track.featId) continue;
      state.featureWorkCounts ??= {};
      state.featureWorkCounts[track.featId] = (state.featureWorkCounts[track.featId] ?? 0) + 1;
    }
  }
  for (const track of project.tracks) {
    const development = getTrackDevelopment(track);
    const pass = development[stage];
    if (SONG_DIRECTION_EFFECTS[pass.direction].risky && pass.riskQuality === undefined) {
      const riskScale = pass.investment === "focused" ? 0.65 : 1;
      pass.riskQuality = Number((((Math.random() * 2 - 1) * 1.5) * riskScale).toFixed(2));
      pass.riskAppeal = Number((((Math.random() * 2 - 1) * 0.65) * riskScale).toFixed(2));
    }
    pass.completed = true;
    development.stage = SONG_STAGE_NEXT[stage];
    track.development = development;
  }
  project.pipelineStage = SONG_STAGE_NEXT[stage];
  const moneyNote = focusedCost > 0 ? ` · ${fmtMoney(focusedCost)} focused work` : "";
  state.log.unshift({ week: state.week, msg: `${stage[0].toUpperCase() + stage.slice(1)} pass completed for ${project.tracks.length} track${project.tracks.length === 1 ? "" : "s"}${moneyNote}.`, type: "good" });
  return true;
}



function calcMarketRevenue(s: GameState, labelCut: number) {
  const era = getMarketEra(s.currentYear);
  let grossTotal = 0;
  let writing=0;
  let artistTotal = 0;
  for (const t of s.catalog) {
    const format = t.format ?? (hasStreaming(s.currentYear) ? "streaming" : "cd");
    const isAvailable = era.formats.includes(format);
    const isReissued = t.reissuedEraIds?.includes(era.id) ?? false;
    const availability = isReissued ? 1.25 : isAvailable ? 1 : 0.55;
    const formatInfo = getReleaseFormat(format);
    const primaryChannel = ["cassette", "vinyl", "cd"].includes(format) ? "physical" : format === "download" ? "download" : "streaming";
    const channelBoost = (channel: "physical" | "download" | "streaming") => channel === primaryChannel ? formatInfo.launchMult * availability : availability;
    const attention = t.weeklyStreams;
    const streamingRate = !hasStreaming(s.currentYear) ? 0 : s.balanceProfile === "progression_v2"
      ? effectiveStreamingRate(t.platformMix ?? s.platformMix, t.geoDist ?? s.geoDist, t.premiumRatio ?? s.premiumRatio) * (s.career ? .9+.15*Math.min(1,s.superfans/Math.max(1,s.fans))+.1*era.revenueMix.streaming : 1)
      : 0.00272;
    const breakdown = {
      physical: 0,
      download: 0,
      streaming: Math.floor(attention * era.revenueMix.streaming * streamingRate * channelBoost("streaming")),
    };
    if (t.market) {
      const physicalWeight = era.revenueMix.physical * .008 * channelBoost("physical");
      const downloadWeight = era.revenueMix.download * .0045 * channelBoost("download");
      const share = physicalWeight / (physicalWeight + downloadWeight || 1);
      breakdown.physical = Math.round(t.market.purchases * share);
      breakdown.download = t.market.purchases - breakdown.physical;
    }
    const gross = breakdown.physical + breakdown.download + breakdown.streaming;
    const statement=s.finance?billMaster(s,t,breakdown):null;
    writing+=(statement?.writing??0)+(t.master?.pendingWriting??0);
    if(t.master) t.master.pendingWriting=0;
    const artist = statement?.artist ?? roundCash(gross * (1 - labelCut));
    t.weeklyRevenueBreakdown = breakdown;
    const lifetime = t.lifetimeRevenueBreakdown ?? { physical:0, download:0, streaming:0 };
    lifetime.physical += breakdown.physical;
    lifetime.download += breakdown.download;
    lifetime.streaming += breakdown.streaming;
    t.lifetimeRevenueBreakdown = lifetime;
    t.weeklyRevenue = artist;
    if(s.finance)t.lifetimeRevenue=roundCash((t.lifetimeRevenue??0)+artist);
    if (t.streamStats) {
      t.streamStats.weeklyRevenue = breakdown.streaming;
      t.streamStats.effectiveRate = streamingRate;
      t.streamStats.totalRevenue = (t.streamStats.totalRevenue ?? 0) + breakdown.streaming;
      t.streamStats.premiumRatio = t.premiumRatio ?? t.streamStats.premiumRatio;
      t.streamStats.usShare = t.geoDist?.US ?? t.streamStats.usShare;
      t.streamStats.hitThreshold = t.streamStats.totalStreams >= SPOTIFY_MIN_STREAMS;
    }
    grossTotal += gross;
    artistTotal += artist;
  }
  return { gross: grossTotal, artist: artistTotal, writing };
}

function classifyLifecycle(quality:number, outcome:string, mkt:number, score:number, arch:string): SongLifecycle {
  const roll2 = Math.random()*100;
  const adj = roll2
    + Math.max(0,(quality-50)/10)*3
    + (({Flop:-20,Moderate:0,Hit:15,Viral:30} as Record<string,number|undefined>)[outcome] ?? 0)
    + Math.min(8,mkt/2500)
    + Math.max(0,(score-60)/4);
  const evT = archHas(arch,"evergreenBoost") ? Math.round(92/evergreenMult(arch)) : 92;
  if (adj >= evT) return "Evergreen";
  if (adj >= 72)  return "Hit";
  return "Normal";
}

type StoredGame = { state: GameState | null; message: string | null; migrated: boolean };

function readStoredGame(): StoredGame {
  if (typeof window === "undefined") return { state: null, message: null, migrated: false };
  const result = loadGameState<GameState>(window.localStorage);
  if (result.kind === "success") return { state: result.state, message: result.warning ?? null, migrated: result.migrated };
  if (result.kind === "error") return { state: null, message: result.message, migrated: false };
  return { state: null, message: null, migrated: false };
}

function saveToDisk(s:GameState) {
  if (typeof window === "undefined") return false;
  return saveGameState(window.localStorage, normalizeGameState(s));
}

// ─── RIVALS / ARCS HELPERS ─────────────────────────────────
export function seedRivals(playerFame: number): RivalState[] {
  return RIVALS.map(r => ({
    id: r.id,
    fame: clamp(playerFame + r.startFameOffset, 0, 100),
    fans: r.startFans,
    rep: 35 + Math.floor(Math.random() * 30),
    relationship: r.personality === "friendly" ? +15
                : r.personality === "hostile"  ? -20
                : 0,
    weeksSinceRelease: 4 + Math.floor(Math.random() * 12),
    releasesCount: r.personality === "friendly" ? 8 : 4,
    lastReleaseTitle: null,
    lastReleaseQuality: 60,
    lastReleaseWeek: 0,
    awardsWon: r.personality === "friendly" ? 2 : 0,
    beefHeat: r.personality === "hostile" ? 18 : 0,
  }));
}

function tickRivals(s: GameState): void {
  if (!s.rivals?.length) return;
  for (let i = 0; i < s.rivals.length; i++) {
    const r = s.rivals[i];
    const def = RIVALS.find(x => x.id === r.id);
    if (!def) continue;
    r.weeksSinceRelease++;
    // Slow fan drift — friendly/legacy rivals stay steady, climbers grow,
    // hostile road dogs erode without releases.
    const drift =
      def.personality === "friendly"    ?  0.001
    : def.personality === "competitive" ?  0.004
    : def.personality === "hostile"     ? -0.002
    :                                       0.000;
    r.fans = Math.max(500, Math.floor(r.fans * (1 + drift + (Math.random() - 0.5) * 0.01)));
    // Fame oscillates around their tier baseline (set at seed).
    r.fame = clamp(r.fame + (Math.random() - 0.5) * 0.6, 0, 100);
    // Hostile rivals occasionally take public shots — small player rep ding.
    if (def.personality === "hostile" && r.beefHeat > 30 && Math.random() < 0.04) {
      s.rep = clamp(s.rep - 1, 0, 100);
      s.log.unshift({ week: s.week, msg: `${def.name} took a shot at you in an interview. -1 rep.`, type: "bad" });
    }
    // Hostile beefHeat decays slowly.
    if (r.beefHeat > 0) r.beefHeat = Math.max(0, r.beefHeat - 0.5);
    // Releases on a 9-15 week cadence depending on personality.
    const cadence = def.personality === "competitive" ? (s.currentYear>=2012?8:11)
                  : def.personality === "friendly"    ? 14
                  :                                     12;
    if (r.weeksSinceRelease >= cadence + Math.floor(Math.random() * 4)) {
      const title = pickRivalTitle(def.genre, Math.random);
      const q = clamp(55 + def.craftBias + (Math.random() * 30 - 15), 25, 95);
      r.lastReleaseTitle = title;
      r.lastReleaseQuality = q;
      r.lastReleaseWeek = s.week;
      r.releasesCount++;
      r.weeksSinceRelease = 0;
      // Scene buzz from a strong rival drop nudges market saturation up
      // (it's noisy out there) and bumps rival fans modestly.
      const fanG = Math.floor(r.fans * (q > 75 ? 0.04 : q > 60 ? 0.02 : 0.005));
      r.fans += fanG;
      if (q > 70) {
        s.marketSaturation = Math.min(100, (s.marketSaturation ?? 0) + 4);
      }
      s.log.unshift({
        week: s.week,
        msg: `${def.name} dropped "${title}" — ${q > 75 ? "critics raving" : q > 55 ? "solid reception" : "muted reaction"}.`,
        type: q > 70 ? "neutral" : "good",
      });
      // Competitive rivals taunt you when they outchart you.
      if (def.personality === "competitive" && q > 70 && r.fans > s.fans) {
        r.beefHeat = Math.min(100, r.beefHeat + 12);
      }
    }
  }
}

function refreshInboundOffers(s: GameState): void {
  if (!s.currentManager && (!s.pendingManagerOffers || s.pendingManagerOffers.length === 0)) {
    const offers = generateManagerOffers(s);
    if(s.finance && !s.career) for(const offer of offers) {
      offer.weeklyFee=0;
      offer.showRevPct=offer.showRevPct>=.2?.2:.15;
    }
    if (offers.length) {
      s.pendingManagerOffers = offers;
      s.log.unshift({ week: s.week, msg: `${offers.length} manager${offers.length > 1 ? "s" : ""} reached out.`, type: "good" });
    }
  }
  if (!s.currentLabel && (!s.pendingLabelOffers || s.pendingLabelOffers.length === 0)) {
    const offers = generateLabelOffers(s);
    if (offers.length) {
      s.pendingLabelOffers = offers;
      s.log.unshift({ week: s.week, msg: `${offers.length} label${offers.length > 1 ? "s" : ""} sent offers.`, type: "good" });
    }
  }
  if (!s.currentPublishing && (!s.pendingPublishingOffers || s.pendingPublishingOffers.length === 0)) {
    const offers = generatePublishingOffers(s);
    if (offers.length) {
      s.pendingPublishingOffers = offers;
      s.log.unshift({ week: s.week, msg: `${offers.length} publishing offer${offers.length > 1 ? "s" : ""} on the table.`, type: "good" });
    }
  }
}

function tickArcs(s: GameState): { firedChoice: boolean } {
  if (!s.activeArcs?.length) return { firedChoice: false };
  for (const inst of s.activeArcs) {
    if (inst.currentStep < 0) continue;
    const arc = getStoryArc(inst.arcId);
    if (!arc) { inst.currentStep = -1; continue; }
    const step = arc.steps[inst.currentStep];
    if (!step) { inst.currentStep = -1; continue; }
    // Apply weekly passive effect (per week step is pending and not yet fired).
    if (step.passive && s.week < inst.fireOnWeek) {
      const e = step.passive;
      if (e.energy) s.energy = clamp(s.energy + e.energy, 0, 100);
      if (e.money) {
        s.money += e.money;
        if (e.money > 0) s.totalEarned += e.money;
      }
      if (e.rep)    s.rep   = clamp(s.rep + e.rep, 0, 100);
      if (e.fame)   s.fame  = clamp(s.fame + e.fame, 0, 100);
      if (e.fans)   s.fans  = Math.max(0, s.fans + e.fans);
      if (e.hype)   s.hype  = clamp(s.hype + e.hype, 0, 100);
    }
    // Fire the choice modal once we hit the trigger week.
    if (s.week >= inst.fireOnWeek && !s.pendingArcChoice && !s.stories?.pending && !s.pendingTourAftercare) {
      s.pendingArcChoice = { arcId: inst.arcId, stepIndex: inst.currentStep };
      return { firedChoice: true };
    }
  }
  return { firedChoice: false };
}

function arcEligible(arc: StoryArc, s: GameState): boolean {
  if (!fitsCareer(arc.id,s)) return false;
  if (!hasStreaming(s.currentYear) && ["playlist_surprise", "streaming_payout", "sync_request"].includes(arc.id)) return false;
  if (s.completedArcs?.includes(arc.id)) return false;
  if (s.activeArcs?.some(a => a.arcId === arc.id && a.currentStep >= 0)) return false;
  const t = arc.trigger;
  if (!t) return true;
  if (t.minFame     !== undefined && s.fame          < t.minFame)     return false;
  if (t.maxFame     !== undefined && s.fame          > t.maxFame)     return false;
  if (t.minReleases !== undefined && s.totalReleases < t.minReleases) return false;
  if (t.minRep      !== undefined && s.rep           < t.minRep)      return false;
  if (t.minMoney    !== undefined && s.money         < t.minMoney)    return false;
  if (t.minFans     !== undefined && s.fans          < t.minFans)     return false;
  if (t.minBurnout  !== undefined && (s.burnout ?? 0) < t.minBurnout) return false;
  if (t.minWeek     !== undefined && s.week          < t.minWeek)     return false;
  if (t.hasManager  !== undefined && t.hasManager !== !!s.currentManager) return false;
  if (t.hasLabel    !== undefined && t.hasLabel !== !!s.currentLabel) return false;
  if (t.hasEvergreen) {
    if (!s.catalog.some(c => c.lifecycle === "Evergreen")) return false;
  }
  return true;
}

function maybeSpawnStory(s: GameState): void {
  // One story at a time, and never on top of another pending modal.
  if (s.stories?.pending || s.pendingArcChoice || s.pendingTourAftercare) return;
  if (s.pendingFeatureRequests?.length) return;
  if (s.activeArcs?.some(a => a.currentStep >= 0 && a.fireOnWeek<=s.week)) return;
  // Drop finished one-shot instances so activeArcs stays bounded over long runs.
  s.activeArcs = (s.activeArcs ?? []).filter(a => a.currentStep >= 0 || !getStoryArc(a.arcId)?.repeatable);

  // Allow a standalone story between chapters while keeping one classic arc active.
  const roll = Math.random();
  const pool = roll < 0.05 && !s.activeArcs.some(a=>a.currentStep>=0) ? STORY_ARCS : roll < 0.18 ? SCENARIO_STORIES : null;
  if (!pool) return;

  const eligible = pool.filter(a => arcEligible(a, s));
  if (!eligible.length) return;
  const totalW = eligible.reduce((sum, a) => sum + a.weight, 0);
  let r = Math.random() * totalW;
  const chosen = eligible.find(a => { r -= a.weight; return r <= 0; }) ?? eligible[0];
  const firstStep = chosen.steps[0];
  const inst: ArcInstance = {
    arcId: chosen.id,
    startedWeek: s.week,
    currentStep: 0,
    fireOnWeek: s.week + (firstStep?.delay ?? 1),
    choicePath: [],
  };
  s.activeArcs = [...(s.activeArcs ?? []), inst];
  s.log.unshift({
    week: s.week,
    msg: chosen.repeatable
      ? `A moment: ${chosen.title}.`
      : `New chapter: ${chosen.title} — ${chosen.subtitle.toLowerCase()}.`,
    type: "neutral",
  });
}

// ─── TOURING ──────────────────────────────────────────────
interface TourShowSettlement {
  played: boolean;
  cancelled: boolean;
  cityName: string;
  venueName: string;
  seats: number;
  fillPct: number;
  net: number;
  fansGained: number;
  setlistLabel: string | null;
}

/**
 * Resolves one road date and returns a receipt the weekly loop can summarize.
 * The math here is the original single-show resolver, unchanged — pacing only
 * decides how many times it runs in a week.
 */
function resolveTourShow(
  s: GameState,
  show: TourStop,
  tourDate: import("./calendar").Night,
  setlistSatisfaction: SetlistSatisfaction | null,
  accounting: WeeklyLedgerExtras,
): TourShowSettlement {
  const activeTour = s.tourActive;
  const empty: TourShowSettlement = {
    played: false, cancelled: false, cityName: show.cityName, venueName: show.venueName,
    seats: 0, fillPct: 0, net: 0, fansGained: 0, setlistLabel: setlistSatisfaction?.label ?? null,
  };
  if (!activeTour) return empty;

  // ── #3 Burnout: high tiers can force cancellations on the road ──
  const cancelChance = Math.min(.9,burnoutCancelChance(s.burnout ?? 0) + (s.energy < 5 ? .18 : 0) + (s.calendar?.strain ? .05 : 0));
  if (cancelChance > 0 && Math.random() < cancelChance) {
    // Lost gig: cover travel/crew, ding rep, lose a few casual fans.
    const lost=forfeit(s,1,false);
    s.rep = clamp(s.rep - 4, 0, 100);
    // Cancelled = forced rest. Reward a burnout recovery to soften the spiral.
    s.burnout = clamp((s.burnout ?? 0) - 12, 0, 100);
    s.energy = clamp(s.energy + 8, 0, 100);
    const tier = getBurnoutTier(s.burnout ?? 0);
    s.log.unshift({ week:s.week, msg:`CANCELLED: ${show.cityName} @ ${show.venueName} — ${tier.label.toLowerCase()}. -${fmtMoney(lost)} sunk costs. Got some rest.`, type:"bad" });

    return { ...empty, cancelled: true };
  }

  // ── Living scene: the room may have changed since the date was booked ──
  const bookedVenue = show.venueName;
  const bookedEconomy = getVenueEconomy(s, show.cityName, show.venueName);
  let sceneCtx = getSceneShowContext(s, show.cityName, show.venueName);
  if (bookedEconomy && !bookedEconomy.bookable) {
    const fallback = getBestOpenVenue(s, show.cityName, show.venueTier);
    if (fallback && fallback.name !== show.venueName) {
      show.venueName = fallback.name;
      show.venueTier = fallback.tier;
      show.venueCap = fallback.cap;
      show.venueCost = fallback.cost;
      sceneCtx = getSceneShowContext(s, show.cityName, show.venueName);
      s.log.unshift({ week:s.week, msg:`${bookedVenue} was dark, so the ${show.cityName} date moved to ${show.venueName}.`, type:"neutral" });
    }
  }
  const level=show.booking?.terms?.level;
  const liveVenueCap = level?sellable(sceneCtx.capacity,level):Math.max(1,sceneCtx.capacity);
  const liveVenueCostMod = sceneCtx.costMod;

  const regionalDemand = getRegionalDemand(s, show.cityName);
  const ticketFactor=show.priceFactor??activeTour.ticketMult;
  const burnoutMult = burnoutShowMult(s.burnout ?? 0) * (s.energy<10?.82:1) * (s.calendar?.strain? .9:1);

  // ── Venue Reputation Bonus ──
  const venueRep = getVenueReputation(show.venueName, s.venueReputations);
  const venuePerk = getVenuePerkForVenue(show.venueName, venueRep.playCount);
  let venueTicketMod = 1.0;
  let venueRepMod = 0;
  let venueFanMod = 1.0;
  let venueCostMod = 1.0;
  if (venuePerk) {
    venueTicketMod = venuePerk.effect.ticketMod ?? 1.0;
    venueRepMod = venuePerk.effect.repMod ?? 0;
    venueFanMod = venuePerk.effect.fanMod ?? 1.0;
    venueCostMod = venuePerk.effect.moneyMod ?? 1.0;
  }

  // ── Setlist Satisfaction Modifier ──
  let setlistFillMod = 1.0;
  let setlistFanBonus = 0;
  let setlistRepBonus = 0;
  if (setlistSatisfaction) {
    setlistFillMod = 0.7 + (setlistSatisfaction.score / 100) * 0.6; // 0.7 to 1.3
    const rewards = getSetlistRewards(setlistSatisfaction);
    setlistFanBonus = rewards.fans;
    setlistRepBonus = rewards.rep;
  }

  const conditions = showConditions(s, regionalDemand, venueRep.playCount, tourDate.distance, tourDate.run);
  const fillResult = computeShowFill({
    supportDuo: show.supportDuo,
    competingAct: !!competingShow(s,show.cityName,s.week),
    ...conditions,
    fans: s.fans,
    fame: s.fame,
    rep: s.rep,
    genreMod: show.genreMod,
    genre: s.genre,
    decayIndex: activeTour.demandDecayIndex,
    balanceProfile: s.balanceProfile,
    regionalMultiplier: regionalDemand.multiplier * liveAffinity(s,ticketFactor),
    liveCatalogMultiplier: getLiveCatalogMultiplier(s)*(level?productionDraw(level,show.venueCap):1),
    campaignMultiplier: s.campaignLiveBoostWeeks > 0 ? 1 + s.campaignLiveBoost : 1,
    identityMultiplier: s.currentCareerIdentity === "road_warrior" ? 1.08 : 1,
    capacity: liveVenueCap,
    ticketMultiplier: ticketFactor,
    burnoutMultiplier: burnoutMult,
    setlistMultiplier: setlistFillMod,
    sceneMultiplier: sceneCtx.multiplier,
    // Night-to-night swing: the forecast shows this band, and the show lands in it.
    demandMultiplier: 1 + (Math.random() * 2 - 1) * (conditions.variance ?? SHOW_DEMAND_VARIANCE),
  });
  const fill = fillResult.fill;
  const seats = fillResult.seats;
  const fillPct = Math.floor(fill * 100);
  const night=makeNight(s,show,seats,liveVenueCap,setlistSatisfaction?.score);
  const {room,response,manual}=playSet(s,night);
  const encore=room.encore ? room.song : null;
  const reception=Math.min(1.12,Math.max(.88,1+(response-65)*.004));
  const ticket = ticketPrice(computeShowTicket({
    marketPricing:!!s.career,
    venueTier: show.venueTier,
    fame: s.fame,
    rep: s.rep,
    ticketMultiplier: ticketFactor,
    venueTicketMod: venueTicketMod * sceneCtx.ticketMod,
    balanceProfile: s.balanceProfile,
  }),show.venueTier,show.booking?.modern ? show.booking.year : undefined);
  const booking=show.booking ?? quote(s,show,s.city);
  const legacyFee=booking.modern ? 0 : show.venueTier<=2 ? Math.floor(roll(120,350))
    : show.venueTier===3 ? Math.floor(roll(200,600)) : -Math.floor(show.venueTier*180*venueCostMod*liveVenueCostMod);
  const stock=booking.terms && s.finance?.order ? s.finance.stock : undefined;
  const receipt=settle(s,show,booking,seats,ticket,legacyFee,booking.modern?roll(.85,1.15)*reception:1,stock,liveVenueCap);
  if(stock)consumeStock(stock,receipt);
  if(receipt.deferred && s.finance) {
    const week=s.week+receipt.delay;
    const existing=s.finance.due.find(d=>d.source==="Tour settlement" && d.week===week);
    if(existing) existing.amount+=receipt.deferred;
    else s.finance.due.push({source:"Tour settlement",amount:receipt.deferred,week});
  }
  const doorGross=dollars(receipt.gross), labelCut=dollars(receipt.cut), net=dollars(receipt.net);
  const crew=dollars(receipt.costs.Crew??receipt.costs["Band, crew & drivers"]??0);
  s.money=roundCash(s.money+dollars(receipt.cash));
  s.totalEarned+=Math.max(0,net);
  if (!booking.modern && labelCut>0) collectLabelShare(s,labelCut,accounting);
  if (booking.modern && booking.cross && s.currentLabel?.labelId===booking.labelId && s.currentLabel?.signedAtWeek===booking.signed) {
    collectLabelShare(s,labelCut+dollars(receipt.goods.expenses["Label merchandise"]),accounting);
  }
  const fG=seats===0?0:Math.floor(reception*seats*0.3*discoveryShare(s,regionalDemand.returnPenalty)*((show.genreMod[s.genre]??1)>1.2?1.2:1) * venueFanMod) + setlistFanBonus;
  s.fans+=fG;
  // The local scene remembers who played, how full the room was, and whether
  // the night was worth talking about.
  const sceneShow = recordSceneShow(s, show.cityName, show.venueName, fillPct);
  // Live shows convert casuals → superfans (in-person bond). ~8% of attending
  // seats become superfans, scaled by fill (a packed room makes more loyalists).
  const casualsAvail = Math.max(0, s.fans - (s.superfans ?? 0));
  const sfG = Math.min(casualsAvail, Math.floor(seats * 0.08 * discoveryShare(s,regionalDemand.returnPenalty) * Math.max(0.4, fill) * (.7+room.bond*.005)));
  s.superfans = (s.superfans ?? 0) + sfG;
  s.energy = Math.max(0, s.energy - room.cost);
  creditCrew(s,show);
  s.totalShows++; s.tourFatigue=fatigueAfterShow(s, tourDate.distance, tourDate.run);
  addIdentityScore(s, "road_warrior", fill >= 0.7 ? 2 : 1);
  activeTour.demandDecayIndex++;
  const repG=fill>=0.7?(archHas(s.archetype,"showRepBonus")?archVal(s.archetype)*3:3):fill>=0.4?1:-2;
  const baseRep=repG+venueRepMod+setlistRepBonus+(response>=77?.5:response<45?-.5:0)+sceneCtx.repBonus;
  s.rep=clamp(s.rep+reputationReward(s,show.cityName,show.venueTier,response,baseRep),0,100);
  addMomentum(s,fill>=.7?2+show.venueTier:fill<.4?-3:1);

  // ── Update Venue Reputation ──
  if (!s.venueReputations) s.venueReputations = {};
  const existingRep = s.venueReputations[show.venueName] ?? { venueName: show.venueName, playCount: 0, lastPlayedWeek: 0, perkUnlocked: null, perkTier: 0 };
  existingRep.playCount++;
  existingRep.lastPlayedWeek = s.week;
  const newPerk = getVenuePerkForVenue(show.venueName, existingRep.playCount);
  if (newPerk && newPerk.id !== existingRep.perkUnlocked) {
    existingRep.perkUnlocked = newPerk.id;
    existingRep.perkTier = newPerk.tier;
    s.log.unshift({ week: s.week, msg: `🏆 Perk unlocked at ${show.venueName}: ${newPerk.label}! ${newPerk.bonus}`, type: "great" });
  }
  s.venueReputations[show.venueName] = existingRep;

  // ── Tour Morale ──
  s.tourMorale = Math.min(100, Math.max(0, s.tourMorale + (fill >= 0.7 ? 3 : fill >= 0.4 ? 1 : -2)));

  if (!s.regional[show.region]) s.regional[show.region]=0;
  s.regional[show.region]++;
  s.cityLastPlayed = { ...s.cityLastPlayed, [show.cityName]: s.week };
  s.log.unshift({ week:s.week, msg:`${show.cityName}: regional demand ${Math.round((regionalDemand.multiplier - 1) * 100)}%; live repertoire ${Math.round((getLiveCatalogMultiplier(s) - 1) * 100)}%. Regional following grew.`, type:"neutral" });
  if (!s.tourHistory) s.tourHistory=[];
  const gross = doorGross;
  if(night.request && room.played.has(night.request.id) && seats>0){
    remember(s,"local-request","Back at "+show.venueName,night.request.title,"A listener remembered the set from week "+night.prior+" in "+show.cityName+".",3);
  }
  s.tourHistory.unshift({
    live:{tier:show.venueTier,song:room.song,moment:seats?room.moment:"Empty room. No one heard the set.",excitement:room.excitement,bond:room.bond,quality:room.quality,cost:room.cost,encore:room.encore,fans:fG,loyal:sfG,manual},
    week:s.week, cityName:show.cityName, venueName:show.venueName,
    venueCap: liveVenueCap, seats, attendancePct: fillPct,
    ticket, gross, crew, travelCost:dollars(booking.travelPaid), labelCut, net, receipt,
  });
  captureShow(s,show,fillPct,room.quality,[...night.songs].sort((a,b)=>Number(room.played.has(b.id))-Number(room.played.has(a.id))).map(x=>x.title));
  (activeTour.results??=[]).push(s.tourHistory[0]);
  if (s.tourHistory.length>50) s.tourHistory.length=50;
  const sfNote = sfG > 0 ? ` · +${fmt(sfG)} superfans` : "";
  const setlistNote = setlistSatisfaction ? ` · Setlist: ${setlistSatisfaction.label}` : "";
  const forecastNote = bookedVenue === show.venueName && show.forecastLow !== undefined && show.forecastHigh !== undefined
    ? ` · Forecast ${show.forecastLow}–${show.forecastHigh}% · Actual ${fillPct}% (${fillPct > show.forecastHigh ? "beat the band" : fillPct < show.forecastLow ? "below the band" : "in the band"})`
    : bookedVenue === show.venueName && show.forecastFill !== undefined
      ? ` · Forecast ${show.forecastFill}% · Actual ${fillPct}%`
      : "";
  const sceneNote = ` · Local scene: ${sceneShow.standingTier.label} (${Math.round(sceneShow.standing)}/100)`;
  const encoreNote = encore
    ? fill >= 0.7
      ? ` · The room sang every word of "${encore.title}."`
      : ` · A few voices knew "${encore.title}."`
    : "";
  s.log.unshift({week:s.week,msg:`Show: ${show.cityName} @ ${show.venueName} — ${fillPct}% full, ${fmtMoney(net)} net${sfNote}${setlistNote}${forecastNote}${sceneNote}${encoreNote}`,type:net>0?"good":"bad"});
  activeTour.progress++;
  s.burnout = Math.min(100, (s.burnout ?? 0) + (room.extra>=7?6:4));

  return {
    played: true, cancelled: false, cityName: show.cityName, venueName: show.venueName,
    seats, fillPct, net, fansGained: fG,
    setlistLabel: setlistSatisfaction?.label ?? null,
  };
}

/** Builds the tour wrap exactly once, when the last booked date resolves. */
function finalizeTourIfComplete(s: GameState): boolean {
  if (!s.tourActive || s.tourActive.progress < s.tourActive.shows.length) return false;
  // Build tour wrap presentation before clearing tourActive
  const tourShows = s.tourActive.shows;
  const completedCount = s.tourActive.progress;
  const recentHistory=s.tourActive.results??[];
  const totalGross=recentHistory.reduce((a,h)=>a+(h.receipt?dollars(h.receipt.revenue):h.gross),0);
  const totalNet=roundCash(recentHistory.reduce((a,h)=>a+h.net,0)-(s.tourActive.lostDeposits??0));
  const totalExp=roundCash(totalGross-totalNet);
  const avgFill    = recentHistory.length > 0 ? recentHistory.reduce((a, h) => a + h.attendancePct, 0) / recentHistory.length : 0;
  const bestH  = recentHistory.length > 0 ? recentHistory.reduce((a, b) => b.net > a.net ? b : a) : null;
  const worstH = recentHistory.length > 1 ? recentHistory.reduce((a, b) => b.attendancePct < a.attendancePct ? b : a) : null;
  const cityList = tourShows.map(sh => sh.cityName);
  const tourName = cityList.length > 3
    ? `${cityList[0]} → ${cityList[Math.floor(cityList.length / 2)]} → ${cityList[cityList.length - 1]}`
    : cityList.join(" → ");
  const wrap: TourWrapPresentation = {
    nights:recentHistory.map(h=>({city:h.cityName,venue:h.venueName,seats:h.seats,attendancePct:h.attendancePct,
      net:h.net,merch:(h.receipt?.goods.net??0)/100,crowd:h.live?.excitement})),
    tourName,
    cities: cityList,
    completedShows: recentHistory.length,
    cancelledShows: Math.max(0, completedCount - recentHistory.length),
    grossRevenue: totalGross,
    totalExpenses: totalExp,
    netProfit: totalNet,
    avgFill: Math.round(avgFill),
    bestShow: bestH ? { city: bestH.cityName, venue: bestH.venueName, attendancePct: bestH.attendancePct, net: bestH.net } : null,
    worstShow: worstH ? { city: worstH.cityName, venue: worstH.venueName, attendancePct: worstH.attendancePct, net: worstH.net } : null,
    week: s.week,
  };
  if(avgFill>=70&&recentHistory.length>=2&&!tourShows.some(q=>q.extension)){
    s.encoreOffer={expires:s.week+8,cities:cityList};
    s.log.unshift({week:s.week,msg:"Second leg offered for eight weeks. Open Live → Markets to negotiate a higher guarantee.",type:"good"});
  }
  s.tourWrapPresentation = wrap;
  s.tourActive = null;
  s.log.unshift({week:s.week,msg:"Tour complete!",type:"great"});
  return true;
}

// ─── ADVANCE WEEK ─────────────────────────────────────────
export function advanceCareerWeek(prev:GameState, accounting: WeeklyLedgerExtras = {}, fameBySource: Record<string, number> = {}): GameState {
  const s:GameState = JSON.parse(JSON.stringify(prev));
  const addFame = (source: string, amount: number) => {
    if (!Number.isFinite(amount) || Math.abs(amount) < 0.05) return;
    fameBySource[source] = Number(((fameBySource[source] ?? 0) + amount).toFixed(1));
  };
  s.pendingEvent = null; s.modal = null;
  s.peakFans=Math.max(s.peakFans??0,s.fans);
  ensureIndustry(s);
  retainAwardsEntries(s);
  s.week++; s.weeksSinceRelease++;
  tickIndustry(s,true);
  if(s.tourActive && !s.tourActive.results) {
    const tour=s.tourActive;
    tour.results=[];
    for(const stop of tour.shows.slice(0,tour.progress).reverse()) {
      const result=s.tourHistory[tour.results.length];
      if(!result||result.cityName!==stop.cityName||result.venueName!==stop.venueName) break;
      tour.results.push(result);
    }
    tour.results.reverse();
  }
  // Settle exactly the session reviewed before weekly invoices and promotions.
  const road = prev.tourActive ? itinerary(prev)[0] : undefined;
  const studioSlots = s.project?.production ? runStudio(s, accounting,prev) : 0;
  payInvoices(s);
  accounting.taxPayment=settleTaxes(s,prev);
  // Street Circuit shows are chosen during the week and settle alongside the
  // rest of the week's income, so the ledger stays fully reconciled.
  if (s.streetHustle?.pendingPerformance) {
    const performance = s.streetHustle.pendingPerformance;
    s.money += performance.income;
    s.totalEarned += performance.income;
    s.fans += performance.fans;
    s.rep = clamp(s.rep + performance.credibility, 0, 100);
    s.burnout = clamp((s.burnout ?? 0) + performance.burnout, 0, 100);
    const hometown = CITIES.find(city => city.name === s.city);
    if (hometown) s.regional[hometown.region] = (s.regional[hometown.region] ?? 0) + 1;
    s.streetHustle.credibility += performance.credibility;
    if (s.streetHustle.diyReleased && s.streetHustle.credibility >= 4 && !s.streetHustle.microRouteUsed) s.streetHustle.microRouteReady = true;
    s.streetHustle.pendingPerformance = null;
    s.log.unshift({ week:s.week, msg:`Street Circuit: ${performance.name} brought in ${fmtMoney(performance.income)} and ${fmt(performance.fans)} new listeners.`, type:"good" });
  }
  const previousEra = getMarketEra(s.currentYear ?? 2018);
  s.currentYear = 1990 + Math.floor((s.week - 1) / 52);
  const currentEra = getMarketEra(s.currentYear);
  s.marketEraId = currentEra.id;
  if (currentEra.id !== previousEra.id) {
    s.log.unshift({ week:s.week, msg:`Market shift: ${currentEra.name}. ${currentEra.marketNote}`, type:"great" });
    s.pendingEvent = { msg:`${currentEra.name} begins. ${currentEra.promotionNote}`, type:"gold" };
  }
  if (s.pendingReissue) {
    const reissue = s.pendingReissue;
    const entry = s.catalog.find(item => item.id === reissue.releaseId);
    if (entry) {
      entry.format = reissue.format;
      entry.reissuedEraIds = [...(entry.reissuedEraIds ?? []), reissue.eraId];
      entry.weeklyStreams = Math.min(Math.floor(entry.peakStreams * 1.15), Math.floor(entry.weeklyStreams * 1.5 + 50));
      s.hype = clamp(s.hype + 5, 0, 100);
      s.log.unshift({ week:s.week, msg:`Reissue arrived: "${entry.title}" is back in market on ${getReleaseFormat(reissue.format).label}.`, type:"great" });
    }
    s.pendingReissue = null;
  }
  if (s.campaignLiveBoostWeeks > 0) {
    s.campaignLiveBoostWeeks--;
    if (s.campaignLiveBoostWeeks === 0) s.campaignLiveBoost = 0;
  }
  if (s.campaignRadioBoostWeeks > 0) {
    s.campaignRadioBoostWeeks--;
    if (s.campaignRadioBoostWeeks === 0) s.campaignRadioBoost = 0;
  }
  const promotionCashBefore = s.money;
  const fameBeforePromotion = s.fame;
  const push=s.activePromotion?.pendingAction;
  resolvePromotionWeekSystem(s, Math.random, addIdentityScore);
  if((push&&push!=="hold_steady")||s.chartPosition && s.chartPosition<=20)calendar(s).visibleWeek=s.week;
  const quietWeeks=Math.min(s.weeksSinceRelease,s.week-(s.calendar?.visibleWeek??-1000));
  addFame("Promotion", s.fame - fameBeforePromotion);
  const promotionSpend = promotionCashBefore - s.money;
  if (promotionSpend > 0) accounting.promotionCost = (accounting.promotionCost ?? 0) + promotionSpend;
  for (const k of Object.keys(s.cooldowns)) if(s.cooldowns[k]>0) s.cooldowns[k]--;
  // Burnout slowly recovers each week — but only meaningfully when not actively
  // grinding (touring counters this in the show block below).
  s.burnout = Math.max(0, (s.burnout ?? 0) - (s.tourActive ? 0.5 : 2));
  if ((s.vacationCooldown ?? 0) > 0) s.vacationCooldown--;
  s.marketSaturation = Math.max(0, (s.marketSaturation??0) - 5);
  s.hype   = Math.max(0,   s.hype-5);
  if(s.career){
    const prior=s.fame;
    fade(s,quietWeeks);
    addMomentum(s,Math.max(0,s.fame-fameBeforePromotion)*1.5);
    addFame("Career decay",s.fame-prior);
  } else if (quietWeeks > 16 && !s.tourActive) {
    const fameBeforeDecay = s.fame;
    const decayed = computeFameDecay(s.fame, s.rep, s.balanceProfile);
    s.fame = decayed.fame;
    s.rep = decayed.rep;
    addFame("Career decay", s.fame - fameBeforeDecay);
  }
  processLabelSubmissionReview(s);
  // Recording: studio fee charged every active week; energy drained & progress ticks only if not exhausted.
  if (s.project && !s.project.production && s.project.weeksLeft > 0) {
    const recEnergy:Record<string,number>={Single:8,EP:10,Album:12,"Live Album":7};
    const drain = recEnergy[s.project.type] ?? 10;
    const mode = s.project.mode ?? "standard";
    const modeCfg = RECORDING_MODE_CONFIG[mode];

    // Studio fee is due regardless of whether the session makes progress
    // Mode may modify cost (Rush = 1.5× studio cost)
    const recStudio = getStudio(s.project.studioId);
    if (recStudio && recStudio.perWeek > 0) {
      const weeklyCost = Math.floor(studioRate(recStudio.perWeek,s) * modeCfg.costMult);
      const payment = payRecordingCost(s, s.project, weeklyCost);
      if (payment.fromCash > 0) accounting.studioRent = (accounting.studioRent ?? 0) + payment.fromCash;
      if (payment.fromFund > 0) {
        s.log.unshift({week:s.week,msg:`Label fund covered ${fmtMoney(payment.fromFund)} of this week's studio rent.`,type:"neutral"});
      }
      s.log.unshift({week:s.week,msg:`Studio: ${recStudio.name} — ${fmtMoney(weeklyCost)}/wk${mode !== "standard" ? ` (${mode})` : ""}.`,type:"neutral"});
    }

    if (s.project.studioBreakThisWeek) {
      s.project.studioBreakThisWeek = false;
      s.log.unshift({week:s.week,msg:"Took a studio break this week. Energy recovering.",type:"neutral"});
      // weeksLeft does NOT tick; energy recovers naturally at end of week
    } else if (s.project.pushThroughThisWeek) {
      s.project.pushThroughThisWeek = false;
      if ((s.energy ?? 0) < drain) {
        // Actually exhausted — apply push-through penalties
        if (resolveProjectSongSession(s, s.project, accounting)) {
          s.energy = Math.max(0, (s.energy ?? 0) - drain);
          s.burnout = Math.min(100, (s.burnout ?? 0) + 12);
          s.project.pushThroughCount = (s.project.pushThroughCount ?? 0) + 1;
          s.project.weeksLeft--;
          s.log.unshift({week:s.week,msg:"Pushed through exhaustion to record. Heavy burnout hit. Quality will suffer.",type:"bad"});
        }
      } else {
        // Energy recovered before the tick — record normally, no penalty
        if (resolveProjectSongSession(s, s.project, accounting)) {
          s.energy = Math.max(0, (s.energy ?? 0) - drain);
          s.burnout = Math.min(100, (s.burnout ?? 0) + 2);
          s.project.weeksLeft--;
        }
      }
    } else if ((s.energy ?? 0) < drain) {
      s.log.unshift({week:s.week,msg:"Too exhausted to record this week. Rest up.",type:"bad"});
      // Project stalls — weeksLeft does NOT tick
    } else {
      if (resolveProjectSongSession(s, s.project, accounting)) {
        s.energy = Math.max(0, (s.energy ?? 0) - drain);
        s.burnout = Math.min(100, (s.burnout ?? 0) + 2);
        s.project.weeksLeft--;
      }
    }
  }
  // Immediate actions debit energy before the tick. Studio and promotion settle above.
  // Rest still offsets lodging costs, so a broke artist can recover on the couch.
  if (!studioSlots && !commitments(prev,s.week) && !prev.spentEnergyThisWeek && s.energy >= prev.energy && !s.tourActive && !s.finance?.dayJob) {
    s.energy = Math.min(100, s.energy + REST_ENERGY + (s.career?.lifestyle==='premium'?5:s.career?.lifestyle==='lean'?-3:0));
    if (s.project?.production) syncStudio(s);
  }
  delete s.spentEnergyThisWeek;
  if (!s.tourActive) s.tourFatigue = Math.max(0, s.tourFatigue-5);

  // Catalog reach and platform activity
  const CBACK = {Normal:0.008,Hit:0.015,Evergreen:0.025};
  const CRESTORE = {Normal:[0.25,0.45],Hit:[0.40,0.70],Evergreen:[0.60,0.90]};
  const exposure = s.regularFans === undefined ? 0 : catalogExposure(s);
  const signatureReleaseId = s.signatureSong?.releaseId;
  for (const t of s.catalog) {
    recoverDemand(t);
    if(t.foldedInto){
      t.weeklyStreams=0;
      if (s.regularFans!==undefined) for (const track of t.tracks) track.weeklyReach=0;
      continue;
    }
    t.weeksActive=(t.weeksActive||0)+1;
    if (t.comebackCooldown>0) t.comebackCooldown--;
    if (t.weeksActive>=8 && t.comebackCooldown===0) {
      const ch=(CBACK as any)[t.lifecycle]??0.008;
      if (Math.random()<ch) {
        const [lo,hi]=(CRESTORE as any)[t.lifecycle]??[0.25,0.45];
        const beforeRevival=t.weeklyStreams;
        const revived=Math.floor(t.peakStreams*(lo+Math.random()*(hi-lo)));
        t.weeklyStreams=s.regularFans===undefined ? revived : Math.max(t.weeklyStreams,revived);
        if(s.week-t.releasedWeek>=26 && revived>beforeRevival && (t.type==="Album"||t.type==="Live Album")){
          t.revival={week:s.week,previous:beforeRevival,count:(t.revival?.count??0)+1};
          s.log.unshift({week:s.week,msg:t.title+" is finding new listeners. See Studio → Catalog.",type:"good"});
        }
        t.comebackCooldown=12;
      }
    }
    // Radio adds improve the pitch for finite regional rotation in settleMarket.
    const playlistSupport = !hasStreaming(s.currentYear) ? 0 : ({ none: 0, discovery: 0.008, editorial: 0.016, flagship: 0.03 } as Record<string, number>)[t.playlistTier ?? "none"] ?? 0;
    const signatureSupport = signatureReleaseId === t.id ? 0.003 : 0;
    const effectiveDecay = Math.min(0.995, t.decayRate + playlistSupport + signatureSupport);
    const age=Math.max(0.6,1-t.weeksActive*0.005);
    t.weeklyStreams = s.regularFans===undefined
      ? Math.max(t.streamFloor,Math.floor(t.weeklyStreams*effectiveDecay*age))
      : weeklyReach(t,effectiveDecay,audience(s).loyalty,exposure);
    if (signatureReleaseId === t.id) t.weeklyStreams = Math.floor(t.weeklyStreams * 1.03);
  }
  if (s.regularFans!==undefined) tickRivals(s);
  settleMarket(s);
  for(const t of s.catalog) {
    if(t.foldedInto) continue;
    t.totalStreams+=t.weeklyStreams; s.totalStreams+=t.weeklyStreams;
    // The songbook remembers where the attention went. Lead singles carry the
    // release; deep cuts build their own slower following.
    distributeReleaseStreams(t, t.weeklyStreams, s.regularFans===undefined ? undefined : t.weeksActive);

    // Legacy *Streams fields measure chart reach in all eras. Platform stats
    // count only plays since streaming became available.
    if (!hasStreaming(s.currentYear)) {
      delete t.streamStats;
      delete t.playlistTier;
      continue;
    }
    if (!previousEra.formats.includes("streaming")) delete t.streamStats;
    // ── Platform mix evolution ──
    // As fame grows, Apple Music share increases (older, wealthier demo)
    // YouTube share grows with viral hits (younger demo)
    const baseMix = s.platformMix;
    const fameBonus = Math.min(0.15, s.fame * 0.002);
    t.platformMix = {
      spotify: Math.max(0.35, (baseMix.spotify ?? 0.52) - fameBonus * 0.4),
      apple: Math.min(0.35, (baseMix.apple ?? 0.22) + fameBonus * 0.6),
      amazon: Math.max(0.03, (baseMix.amazon ?? 0.12) - fameBonus * 0.1),
      youtube: Math.min(0.20, (baseMix.youtube ?? 0.09) + fameBonus * 0.3),
      tidal: baseMix.tidal ?? 0.02,
      deezer: baseMix.deezer ?? 0.02,
      pandora: baseMix.pandora ?? 0.01,
    };
    // Normalize to sum to 1
    const mixSum = Object.values(t.platformMix).reduce((a,b)=>a+b,0);
    if (mixSum > 0) {
      for (const k of Object.keys(t.platformMix)) {
        t.platformMix[k] = t.platformMix[k] / mixSum;
      }
    }

    // ── Geographic distribution evolution ──
    // Touring in a region boosts that region's share
    const tourRegionBoost = s.regional ?? {};
    t.geoDist = {...(s.geoDist ?? DEFAULT_GEO_DIST)};
    let geoTotal = Object.values(t.geoDist).reduce((a,b)=>a+b,0);
    for (const [region, count] of Object.entries(tourRegionBoost)) {
      if (count > 0) {
        const boost = Math.min(0.08, count * 0.015);
        // Find matching country code for region
        const regionMap: Record<string, string> = {
          "South": "US", "Deep South": "US", "Southeast": "US",
          "Southwest": "US", "Midwest": "US", "Midwest-South": "US",
        };
        const country = regionMap[region] ?? "US";
        if (t.geoDist[country] !== undefined) {
          t.geoDist[country] = Math.min(0.85, t.geoDist[country] + boost);
          // Reduce "other" to compensate
          t.geoDist["other"] = Math.max(0.02, t.geoDist["other"] - boost * 0.5);
        }
      }
    }
    // Normalize
    geoTotal = Object.values(t.geoDist).reduce((a,b)=>a+b,0);
    if (geoTotal > 0) {
      for (const k of Object.keys(t.geoDist)) {
        t.geoDist[k] = t.geoDist[k] / geoTotal;
      }
    }

    // ── Premium ratio evolution ──
    // Superfans = premium subscribers. More superfans = higher premium ratio.
    const sfRatio = s.fans > 0 ? (s.superfans ?? 0) / s.fans : 0;
    t.premiumRatio = Math.min(0.85, Math.max(0.35, 0.45 + sfRatio * 0.4));

    // Initialize streamStats if missing (legacy save compatibility)
    if (!t.streamStats) {
      t.streamStats = {
        totalStreams: 0,
        weeklyStreams: 0,
        peakStreams: 0,
        totalRevenue: 0,
        weeklyRevenue: 0,
        platformBreakdown: {},
        geoBreakdown: {},
        effectiveRate: BASE_STREAMING_RATE,
        premiumRatio: t.premiumRatio,
        usShare: t.geoDist?.US ?? 0.6,
        hitThreshold: t.totalStreams >= SPOTIFY_MIN_STREAMS,
        revenueHistory: [],
      };
    }

    // Update streamStats totals
    t.streamStats.totalStreams += t.weeklyStreams;
    t.streamStats.weeklyStreams = t.weeklyStreams;
    t.streamStats.peakStreams = Math.max(t.streamStats.peakStreams, t.weeklyStreams);
  }
  // One song can become the song. Crowning happens after the week's attention
  // has been distributed, so the moment feels earned rather than declared.
  evaluateSignatureSong(s);
  const streamCutPct = s.currentLabel?.streamingCut ?? (s.labelSigned ? 0.18 : 0);
  const marketIncome = calcMarketRevenue(s, streamCutPct);
  if (!s.finance) {s.money+=marketIncome.artist; s.totalEarned+=marketIncome.artist;}
  if (s.currentLabel && !s.finance) {
    // Streaming pay is already settled by calcMarketRevenue; route the label's
    // share through recoupment and the post-recoup royalty.
    collectLabelShare(s, Math.max(0, marketIncome.gross - marketIncome.artist), accounting);
  }
  const curWeekStreams = s.catalog.reduce((t,c)=>t+c.weeklyStreams,0);
  s.streamHistory = [...(s.streamHistory??[]), curWeekStreams].slice(-104);
  s.peakWeeklyStreams = Math.max(s.peakWeeklyStreams??0, curWeekStreams);


  const chart = buildChart(s.catalog, s.week, s.regularFans===undefined ? undefined : s.rivals, s.industry);
  recordLeader(s, chart[0]);
  const chartEntry = chart.find(entry => entry.isMe);
  s.chartPosition = chartEntry?.pos ?? null;
  if (chartEntry) s.peakChart = s.peakChart === null || s.peakChart === undefined ? chartEntry.pos : Math.min(s.peakChart, chartEntry.pos);
  s.chartHistory = [...(s.chartHistory ?? []), chartEntry?.pos ?? 0].slice(-52);

  // Expenses
  s.money -= s.weeklyExpenses;
  settleWealth(s);

  if (s.streetHustle && !s.streetHustle.graduated) {
    const lodging = {
      couch: { cost: 0, energy: 8, label: "couch/crash pad" },
      room: { cost: 75, energy: 2, label: "weekly room" },
      motel: { cost: 160, energy: 0, label: "cheap motel" },
    }[s.streetHustle.lodging];
    s.money -= lodging.cost;
    s.energy = Math.max(0, s.energy - lodging.energy);
    if (lodging.cost || lodging.energy) s.log.unshift({ week:s.week, msg:`Street Hustle lodging: ${lodging.label}${lodging.cost ? ` · -${fmtMoney(lodging.cost)}` : ""}${lodging.energy ? ` · -${lodging.energy} energy` : ""}.`, type:"neutral" });
  }

  // Manager: weekly retainer + small rep accrual
  if (s.currentManager) {
    s.money -= s.currentManager.weeklyFee;
    let clashPenalty = 1.0;
    const mgr = MANAGERS.find(m => m.id === s.currentManager!.managerId);
    if (mgr) {
      if (mgr.type === "aggressive" && s.rep < 30) clashPenalty = 0.75;
      if (mgr.type === "legend" && s.fame < 60) clashPenalty = 0.85;
      if (mgr.type === "old_school" && s.themeCounts && Object.keys(s.themeCounts).some(t => t === "experimental")) clashPenalty = 0.8;
    }
    if (clashPenalty < 1.0) {
      s.rep = Math.max(0, s.rep - 0.2);
    }
    if (s.currentManager.repPerWeek > 0) {
      s.rep = clamp(s.rep + s.currentManager.repPerWeek * clashPenalty * (s.career?Math.max(0,1-s.rep/75):1), 0, 100);
    }
  }

  collectLoanPayment(s);

  // ── Publishing Deal Accounting ──
  const totalStreams = s.catalog.reduce((sum, t) => sum + t.weeklyStreams, 0);
  const grossPublishingRev = settleRow(s,prev) + (s.finance?dollars(marketIncome.writing):Math.floor(totalStreams * 0.0012));
  const labelPublishingCut = s.currentLabel ? clamp(s.currentLabel.publishingCut ?? 0, 0, 1) : 0;
  const labelPublishingShare = (s.finance ? roundCash : Math.floor)(grossPublishingRev * labelPublishingCut);
  const publishingAfterLabel = Math.max(0, grossPublishingRev - labelPublishingShare);
  let publishingArtistShare = publishingAfterLabel;
  if (s.currentPublishing) {
    const earned=roundCash(publishingAfterLabel*s.currentPublishing.artistSplit);
    const remaining=Math.max(0,s.currentPublishing.advance-s.currentPublishing.advanceRecouped);
    const acct = s.finance || s.currentPublishing.id==="row-staff" ? {artistShare:Math.max(0,roundCash(earned-remaining)),recouped:Math.min(remaining,earned),isRecouped:earned>=remaining}
      :runPublishingAccounting(s.currentPublishing, publishingAfterLabel);
    publishingArtistShare = acct.artistShare;
    s.currentPublishing.advanceRecouped = roundCash(s.currentPublishing.advanceRecouped + acct.recouped);
    if (s.finance) s.finance.weekly.withheld += cents(acct.recouped);
    s.currentPublishing.isRecouped = acct.isRecouped;
    if (acct.recouped > 0) {
      s.log.unshift({ week: s.week, msg: `Publishing recoup: ${fmtMoney(acct.recouped)} · ${fmtMoney(Math.max(0, s.currentPublishing.advance - s.currentPublishing.advanceRecouped))} remaining`, type: "neutral" });
    }
    s.currentPublishing.weeksLeft--;
    if (s.currentPublishing.weeksLeft <= 0) {
      s.log.unshift({ week: s.week, msg: `Publishing deal with ${s.currentPublishing.publisherName} expired.`, type: "neutral" });
      s.currentPublishing = null;
    }
  }
  if(s.finance) accrue(s,"Publishing",publishingArtistShare,13,4);
  else {
    s.money += Math.floor(publishingArtistShare);
    s.totalEarned += Math.floor(publishingArtistShare);
  }
  s.totalPublishingRevenue=roundCash((s.totalPublishingRevenue||0)+(s.finance?publishingArtistShare:Math.floor(publishingArtistShare)));
  collectLabelShare(s, labelPublishingShare, accounting);

  // Brand deals
  const brandInc=sponsorWeek(s);
  if(s.finance) {
    s.finance.weekly.gross+=cents(brandInc);
    accrue(s,"Sponsorship",brandInc,4,1);
  } else {s.money+=brandInc; s.totalEarned+=brandInc;}

  // Tour show
  let notifMsg:string|null=null, notifType="norm";

  // ── Bus Breakdown Check ──
  if (road?.dates.length && s.tourActive && s.tourActive.progress < s.tourActive.shows.length && s.week > s.lastBusBreakdownWeek + 2) {
    const breakdown = rollBusBreakdown(s.tourActive.progress, s.tourActive.shows.length);
    if (breakdown) {
      s.lastBusBreakdownWeek = s.week;
      const eff = breakdown.effect;

      // Apply breakdown effects
      if (eff.showsCancelled && eff.showsCancelled > 0) {
        forfeit(s,Math.min(road.dates.length,eff.showsCancelled),false);
        s.log.unshift({ week: s.week, msg: `${breakdown.emoji} ${breakdown.title}: ${eff.showsCancelled} show(s) cancelled.`, type: "bad" });
      }
      if (eff.moneyCost) {
        s.money -= eff.moneyCost;
        accounting.repairCost = (accounting.repairCost ?? 0) + eff.moneyCost;
        s.log.unshift({ week: s.week, msg: `${breakdown.emoji} ${breakdown.title}: -${fmtMoney(eff.moneyCost)} in repairs.`, type: "bad" });
      }
      if (eff.moraleHit) {
        s.tourMorale = Math.max(0, s.tourMorale - eff.moraleHit);
        s.log.unshift({ week: s.week, msg: `${breakdown.emoji} ${breakdown.title}: Band morale dropped ${eff.moraleHit}%.`, type: "bad" });
      }
      if (eff.localFansGain) {
        s.fans += eff.localFansGain;
        s.log.unshift({ week: s.week, msg: `${breakdown.emoji} ${breakdown.title}: +${fmt(eff.localFansGain)} local fans!`, type: "good" });
      }
      if (eff.repLoss) {
        s.rep = clamp(s.rep - eff.repLoss, 0, 100);
      }

      s.pendingEvent = { msg: `${breakdown.emoji} ${breakdown.title}: ${breakdown.description}`, type: eff.showsCancelled ? "bad" : "neutral" };

      // Check if tour ended due to cancellations
      if (s.tourActive.progress >= s.tourActive.shows.length) {
        finalizeTourIfComplete(s);
      }
    }
  }

  // ── Setlist Satisfaction ──
  let setlistSatisfaction: SetlistSatisfaction | null = null;
  if (s.tourActive && s.tourActive.progress < s.tourActive.shows.length && s.catalog.length > 0) {
    setlistSatisfaction = calculateSetlistSatisfaction(getSavedSetlist(s), s.catalog, getSetlistSlots(s));
  }

  if (road && !road.rest && s.tourActive && s.tourActive.progress<s.tourActive.shows.length) {
    // The route pace decides how many dates this week can hold. A long week
    // still settles each show with the same resolver as a single-show week.
    const pace = road.dates.length-(s.tourActive.progress-road.index);
    const weekTotals = { net: 0, seats: 0, fans: 0 };
    let playedThisWeek = 0;
    let cancelledThisWeek = 0;
    let lastShow: TourShowSettlement | null = null;
    let lastCancelled: TourShowSettlement | null = null;

    for (let date = 0; date < pace; date++) {
      if (!s.tourActive || s.tourActive.progress >= s.tourActive.shows.length) break;
      const show = s.tourActive.shows[s.tourActive.progress];
      const night=road.dates[s.tourActive.progress-road.index];
      s.energy=Math.max(0,s.energy-(night.energy-performanceCost(show.venueTier)));
      const result = resolveTourShow(s, show, night, setlistSatisfaction, accounting);
      if (result.cancelled) {
        cancelledThisWeek++;
        lastCancelled = result;
        // One cancelled date ends the week's run. The remaining dates stay on
        // the calendar instead of the band trying to force a death spiral.
        break;
      }
      if (!result.played) break;
      if(night.run>=3) s.burnout=clamp(s.burnout+2,0,100);
      if(night.run>=4) {
        calendar(s).strain=2;
        s.log.unshift({week:s.week,msg:"Vocal strain after "+night.run+" nights. Rest to protect your voice.",type:"bad"});
      }
      const recognition=liveRecognition(s,show.venueTier,result.fillPct/100);
      s.fame+=recognition;
      addFame("Live shows",recognition);
      playedThisWeek++;
      weekTotals.net += result.net;
      weekTotals.seats += result.seats;
      weekTotals.fans += result.fansGained;
      lastShow = result;
      if (finalizeTourIfComplete(s)) break;
    }

    if (s.tourActive) finalizeTourIfComplete(s);
    const played=s.tourHistory.filter(h=>h.week===s.week).reverse();
    const attempted=(s.tourActive?.progress??prev.tourActive!.shows.length)-road.index;
    const recovery=Math.min(100-s.energy,4*Math.max(0,road.free-studioSlots-(prev.spentEnergyThisWeek?1:0)));
    s.energy+=recovery;
    const missed=road.dates.slice(0,attempted).map(n=>n.city);
    for(const h of played) missed.splice(missed.indexOf(h.cityName),1);
    calendar(s).report={week:s.week,cities:played.map(h=>h.cityName),missed,net:roundCash(weekTotals.net),fans:weekTotals.fans,energy:s.energy,recovery};
    if(playedThisWeek) calendar(s).visibleWeek=s.week;

    // One night-in-the-city choice per week, after the last show of the run.
    if (playedThisWeek > 0 && s.tourActive && lastShow) {
      s.pendingTourAftercare = {
        cityName: lastShow.cityName,
        venueName: lastShow.venueName,
        seats: lastShow.seats,
        attendancePct: lastShow.fillPct,
        showsPlayed: playedThisWeek,
      };
      notifMsg = null;
    } else if (playedThisWeek === 0 && lastCancelled) {
      notifMsg = `Cancelled ${lastCancelled.cityName} — you couldn't go on. Rest helped a little.`;
      notifType = "bad";
    }

    if (playedThisWeek > 0 && !s.pendingTourAftercare && !s.pendingSet) {
      const cancelNote = cancelledThisWeek > 0 ? ` · ${cancelledThisWeek} date cancelled` : "";
      if (playedThisWeek === 1 && lastShow) {
        notifMsg = `${lastShow.cityName}: ${lastShow.seats} fans · ${fmtMoney(lastShow.net)} net${lastShow.setlistLabel ? ` · Setlist: ${lastShow.setlistLabel}` : ""}${cancelNote}`;
      } else {
        notifMsg = `${playedThisWeek} shows · ${weekTotals.seats} seats · ${fmtMoney(weekTotals.net)} net · +${fmt(weekTotals.fans)} fans${cancelNote}`;
      }
      notifType = weekTotals.net > 0 ? "great" : "bad";
    }
  }

  if(road?.rest && s.tourActive){
    delete s.tourActive.shows[road.index].restBefore;
    const recovery=road.commitments||prev.spentEnergyThisWeek||s.energy<prev.energy||s.finance?.dayJob?0:Math.min(30,100-s.energy);
    s.energy+=recovery;
    s.burnout=Math.max(0,s.burnout-12);
    s.tourFatigue=Math.max(0,s.tourFatigue-20);
    calendar(s).report={week:s.week,cities:[],missed:[],fans:0,net:0,energy:s.energy,recovery};
    s.log.unshift({week:s.week,msg:"Tour break · +"+recovery+" energy",type:"good"});
  }
  if(!road || road.rest || road.dates.length<4) calendar(s).strain=Math.max(0,(s.calendar?.strain??0)-1);

  // ── Opening Act Progress ──
  if (s.activeOpeningAct) {
    // expiresWeek is the deadline to accept, not the final performance date.
    const slot = s.activeOpeningAct;
    if (s.openingActProgress < slot.showsCount) {
      const net = commission(s, slot.payPerShow, true);
      accounting.openingIncome = net;
      s.money += net;
      s.totalEarned += net;
      s.openingActProgress++;
      s.energy=Math.max(0,s.energy-8);
      calendar(s).visibleWeek=s.week;
      s.log.unshift({week:s.week, msg:"Opened for "+slot.headlinerName+" ("+s.openingActProgress+"/"+slot.showsCount+") · "+fmtMoney(net), type:"good"});
    }
    if (s.openingActProgress >= slot.showsCount) {
      s.activeOpeningAct = null;
      s.openingActProgress = 0;
    }
  }

  // ── Festival Performance Check ──
  if (s.festivalBookings) {
    for (const booking of s.festivalBookings) {
      if (!booking.completed && booking.performanceWeek === s.week) {
        // Perform at festival!
        const fest = FESTIVALS.find(f => f.id === booking.festivalId);
        if (fest) {
          const festivalNet=commission(s,booking.pay,true);
          booking.artistPay=festivalNet;
          s.energy=Math.max(0,s.energy-12);
          calendar(s).visibleWeek=s.week;
          s.money += festivalNet;
          s.totalEarned += festivalNet;
          const fanGain = Math.floor(booking.fanExposure * (1 + s.fame / 100));
          s.fans += fanGain;
          const fameBeforeFestival = s.fame;
          s.fame = clamp(s.fame + 3, 0, 100);
          addFame("Festival", s.fame - fameBeforeFestival);
          s.rep = clamp(s.rep + 2, 0, 100);
          booking.completed = true;
          if (!s.completedFestivals) s.completedFestivals = [];
          s.completedFestivals.push(fest.id);
          s.log.unshift({ week: s.week, msg: `🎪 ${fest.name}: Performed on the ${booking.stage} stage! +${fmtMoney(festivalNet)} · +${fmt(fanGain)} fans`, type: "great" });
          s.pendingEvent = { msg: `Played ${fest.name}! ${fmtMoney(festivalNet)} payday.`, type: "gold" };
        }
      }
    }
    // Clean up completed bookings older than 4 weeks
    s.festivalBookings = s.festivalBookings.filter(b => !b.completed || s.week - b.performanceWeek < 4);
  }

  // ── Generate Opening Act Offers ──
  if (!s.pendingOpeningActOffers) s.pendingOpeningActOffers = [];
  // Clean expired offers
  s.pendingOpeningActOffers = s.pendingOpeningActOffers.filter(o => o.expiresWeek > s.week);
  // Generate new offers (max 2 pending)
  if (s.pendingOpeningActOffers.length < 2 && !s.activeOpeningAct && Math.random() < 0.12) {
    const offer = generateOpeningActOffer(s);
    if (offer) {
      s.pendingOpeningActOffers.push(offer);
      s.log.unshift({ week: s.week, msg: `📨 Opening act offer from ${offer.headlinerName}: ${offer.showsCount} shows, ${fmtMoney(offer.payPerShow)}/show`, type: "good" });
    }
  }

  // ── Generate Festival Offers ──
  if (!s.pendingFestivalOffers) s.pendingFestivalOffers = [];
  const newFestivals = generateFestivalOffers(s);
  if (newFestivals.length > 0) {
    s.pendingFestivalOffers = [...s.pendingFestivalOffers, ...newFestivals];
    for (const fest of newFestivals) {
      s.log.unshift({ week: s.week, msg: `🎪 Festival booking offer: ${fest.festivalName} (${fest.stage} stage) — ${fmtMoney(fest.pay)}`, type: "good" });
    }
  }
  // Clean old festival offers
  s.pendingFestivalOffers = s.pendingFestivalOffers.filter(f => f.performanceWeek > s.week && !f.completed);

  // ── Tour Morale Recovery (when not on tour) ──
  if (!s.tourActive) {
    s.tourMorale = Math.min(100, s.tourMorale + 5);
  }

  // Signed artists receive a weekly cut from the label-run storefront. There is
  // no player-managed shop: the label handles production, pricing, and sales.
  if (s.labelMerchRevenue === undefined) s.labelMerchRevenue = 0;
  const merch = weeklyLabelMerchBreakdown(s);
  if (merch.artistNet > 0 && s.currentLabel) {
    s.money += merch.artistNet;
    s.totalEarned += merch.artistNet;
    s.labelMerchRevenue += merch.artistNet;
    const effectiveRate = merch.grossProfit > 0 ? Math.round((merch.artistNet / merch.grossProfit) * 100) : 0;
    const cutRate = Math.round((s.currentLabel.merchCut ?? 0) * 100);
    s.log.unshift({
      week: s.week,
      msg: `${s.currentLabel.name} merch royalty: ${fmtMoney(merch.artistNet)} (${effectiveRate}% after the label's ${cutRate}% cut).`,
      type: "good",
    });
  }
  collectLabelShare(s, merch.labelShare, accounting);

  // Feature requests — established artists periodically reach out asking YOU to guest.
  // Cooldown prevents spamming; only one pending at a time. Decrement existing deadlines first.
  if (!s.pendingFeatureRequests) s.pendingFeatureRequests = [];
  if (s.pendingFeatureRequests.length) {
    s.pendingFeatureRequests = s.pendingFeatureRequests
      .map(r => ({ ...r, weeksToRespond: r.weeksToRespond - 1 }))
      .filter(r => {
        if (r.weeksToRespond <= 0) {
          const f = getFeature(r.featureId);
          s.log.unshift({ week:s.week, msg:`Missed feature window from ${f?.name ?? "an artist"}.`, type:"neutral" });
          return false;
        }
        return true;
      });
  }
  if (
    !s.pendingFeatureRequests.length &&
    (s.cooldowns["feat_req"] ?? 0) <= 0 &&
    !s.pendingLabelOffers.length &&
    !s.pendingManagerOffers.length &&
    Math.random() < 0.15
  ) {
    const req = generateFeatureRequest(s);
    if (req) {
      s.pendingFeatureRequests = [req];
      s.cooldowns["feat_req"] = 6; // baseline gap even if dismissed
    }
  }

  // Random one-shot stories now spawn through maybeSpawnStory with the arcs.

  // ── Sync Licensing Offers ──
  if (!s.pendingSyncOffers) s.pendingSyncOffers = [];
  s.pendingSyncOffers = s.pendingSyncOffers
    .filter(o => o.weeksToRespond > 0)
    .map(o => ({ ...o, weeksToRespond: o.weeksToRespond - 1 }));
  if (s.catalog.length > 0 && s.fame >= 15 && Math.random() < 0.15) {
    const newSyncs = generateSyncOffers(s);
    if (newSyncs.length) {
      s.pendingSyncOffers = [...s.pendingSyncOffers, ...newSyncs];
      for (const sync of newSyncs) {
        s.log.unshift({ week: s.week, msg: `📺 Sync offer: ${sync.showName} wants "${sync.songTitle}" — ${fmtMoney(sync.payout)}`, type: "good" });
      }
    }
  }

  // The local scene simulates before the paper goes out so this week's rooms,
  // releases, and moods can actually make the news.
  tickLivingScene(s);
  const fameBeforeAwards=s.fame;
  const wonAward=tickAwards(s);
  if(wonAward) {
    addFame("Awards",s.fame-fameBeforeAwards);
    accounting.awardsIncome=(accounting.awardsIncome??0)+wonAward.money;
    notifMsg="The award results are in.";
    notifType="gold";
    s.awardPresentation=wonAward;
  } else if(s.week===awardDates(s.week).ceremony){
    const results=s.awardState?.history[0];
    if(results?.year===awardDates(s.week).year && results.ballots.some(b=>b.nominees.some(n=>n.player))){
      s.awardPresentation={id:"shortlist",name:"Nominated",week:s.week,money:0,famePerk:0,repPerk:0,
        desc:"See the final scores in Career → Awards → Archive."};
    }
  }

  if (s.week%4===0) {
    s.trends.Country=0.8+Math.random()*0.5; s.trends.Blues=0.8+Math.random()*0.5;
    // Rotate the trending album theme — what Nashville is currently into.
    s.currentTrendTheme = pickTrendTheme(s.currentTrendTheme);
    try {
      const issue = generateNashvilleTimes(s);
      const press=issue.automaticRepDelta??0;
      const automaticRepDelta=s.career && press>0 ? roundCash(press*Math.exp(-s.rep/23)) : press;
      issue.automaticRepDelta=automaticRepDelta;
      if (automaticRepDelta !== 0) {
        s.rep = clamp(s.rep + automaticRepDelta, 0, 100);
        s.log.unshift({ week: s.week, msg: `Nashville Times coverage: ${automaticRepDelta > 0 ? "+" : ""}${automaticRepDelta} reputation.`, type: automaticRepDelta > 0 ? "good" : "bad" });
      }
      const json = JSON.stringify(issue);
      s.pendingNewspaperJson = json;
      if (!s.newspaperArchive) s.newspaperArchive = [];
      s.newspaperArchive.unshift(json);
      if (s.newspaperArchive.length > 36) s.newspaperArchive.length = 36;
    } catch { /* non-fatal */ }
  }

  // Career tier milestone check
  const newTierIdx = getCareerTierIdx(s.fame);
  if (newTierIdx > (s.lastCareerTierIdx ?? 0) && newTierIdx > 0) {
    s.lastCareerTierIdx = newTierIdx;
    const tierDef = CAREER_TIERS[newTierIdx];
    const mp: CareerMilestonePresentation = {
      tier: tierDef, fans: s.fans, fame: s.fame, rep: s.rep, week: s.week,
    };
    s.milestonePresentation = mp;
  }

  if (notifMsg && !s.pendingTourAftercare) s.pendingEvent={msg:notifMsg,type:notifType};

  // Casual fans drift away when there's nothing new to keep them engaged.
  // Superfans don't churn from inactivity — that's what makes them super.
  if (s.regularFans!==undefined) updateAudience(s,quietWeeks);
  else if (quietWeeks > 16 && !s.tourActive) {
    const sf = s.superfans ?? 0;
    const casuals = Math.max(0, s.fans - sf);
    const churn = Math.floor(casuals * 0.005);
    if (churn > 0) s.fans = Math.max(sf, s.fans - churn);
  }
  // Invariant: superfans can never exceed total fans (negative scenarios may
  // have reduced s.fans below s.superfans).
  s.superfans = Math.max(0, Math.min(s.superfans ?? 0, s.fans));

  if (s.regularFans!==undefined) s.regularFans=audience(s).regular;

  // ── Overdraft and financial crisis ──
  if (s.money < 0) {
    const overdraft = s.finance ? (s.money>=-250?5:s.money>=-1000?15:s.money>=-5000?35:75)
      :Math.min(250, Math.max(25, Math.round(Math.abs(s.money) * 0.01)));
    s.money -= overdraft;
    accounting.overdraftCost = (accounting.overdraftCost ?? 0) + overdraft;
    s.log.unshift({ week: s.week, msg: `Overdraft fee: -${fmtMoney(overdraft)}. The bank is watching.`, type: "bad" });

    let priorNegativeWeeks=0;
    for(const e of s.weeklyLedger.slice(0,3)){if((e.closingCash??0)>=0)break;priorNegativeWeeks++}
    if(s.finance && priorNegativeWeeks===1 && !s.pendingEvent) s.pendingEvent={msg:"Two weeks in the red. Review expenses and repayment options in Office → Finances.",type:"bad"};
    if (s.finance && priorNegativeWeeks >= 3 && !s.finance.dayJob) {
      s.finance.dayJob=true;
      if(s.career && s.weeklyExpenses>=Math.round(480*prices(s.currentYear))){
        s.career.lifestyle="lean";
        s.log.unshift({week:s.week,msg:"Switched to lean living and cut fan support expenses during day work.",type:"neutral"});
      }
      s.rep=clamp(s.rep-2,0,100);
      s.pendingEvent={msg:"Four weeks overdrawn. You picked up day work until you have two weeks of bills saved. Each working week costs 20 energy.",type:"bad"};
    }
    if (!s.finance && priorNegativeWeeks >= 3 && (s.cooldowns["financial_crisis"] ?? 0) <= 0) {
      const relief = 1000;
      s.money += relief;
      s.energy = clamp(s.energy - 20, 0, 100);
      s.rep = clamp(s.rep - 2, 0, 100);
      s.cooldowns ??= {};
      s.cooldowns["financial_crisis"] = 12;
      accounting.emergencyIncome = (accounting.emergencyIncome ?? 0) + relief;
      s.log.unshift({ week: s.week, msg: `Financial crisis: you took a week of day work to keep the lights on. +${fmtMoney(relief)}, -20 energy, -2 rep.`, type: "bad" });
      s.pendingEvent = { msg: "You were in the red for four straight weeks. Day work kept the lights on — but the scene noticed.", type: "bad" };
    }
  }

  // Sustained temporary work gives a stranded artist a way back to booking.
  if (s.finance?.dayJob) {
    const reserve=2*calculateWeeklyOverhead(s);
    if (s.money<reserve) {
      const pay=Math.round(560*prices(s.currentYear));
      s.money+=pay;
      accounting.emergencyIncome=pay;
      s.energy=clamp(s.energy-20,0,100);
      s.log.unshift({week:s.week,msg:"Day work · +"+fmtMoney(pay)+" · -20 energy",type:"neutral"});
    }
    s.finance.dayJob=s.money<reserve;
  }

  // Label contract countdown runs at the end of the week so the label still
  // receives its share of every revenue stream processed above.
  if (s.currentLabel) {
    s.currentLabel.weeksLeft -= 1;
    updateLabelDeliveryStatus(s);
    if (s.currentLabel.weeksLeft <= 0) {
      const label = s.currentLabel;
      const outstandingAlbums = Math.max(0, label.albumsCommitted - label.albumsDelivered);
      if (outstandingAlbums > 0 && (label.deliveryExtensions ?? 0) < 2) {
        label.weeksLeft = label.suspensionRights ? 8 : 12;
        label.deliveryDeadlineWeek = s.week + label.weeksLeft;
        label.deliveryStatus = "breach";
        label.fundingFrozen = true;
        label.deliveryExtensions = (label.deliveryExtensions ?? 0) + 1;
        s.log.unshift({
          week:s.week,
          msg: `${label.name} extended the term by ${label.weeksLeft} weeks for ${outstandingAlbums} undelivered album${outstandingAlbums === 1 ? "" : "s"}. Label funding is frozen until you deliver.`,
          type:"bad",
        });
      } else {
      s.log.unshift({ week:s.week, msg:`Contract with ${s.currentLabel.name} expired. You're a free agent.`, type:"neutral" });
      s.currentLabel = null;
      s.labelSigned = false;
      }
    }
    if (s.currentLabel && !s.pendingLabelMoment && s.week - (s.currentLabel.lastCheckinWeek ?? s.currentLabel.signedAtWeek) >= 8) queueLabelMoment(s, "checkin", `week ${s.week}`);
  }

  s.weeklyExpenses = calculateWeeklyOverhead(s);

  if (s.streetHustle && !s.streetHustle.graduated && s.totalReleases >= 3 && s.totalShows >= 4 && s.fans >= 500) {
    s.streetHustle.graduated = true;
    s.streetHustle.microRouteReady = false;
    s.identityScores.independent_spirit = (s.identityScores.independent_spirit ?? 0) + 4;
    s.log.unshift({ week:s.week, msg:"Street Hustle graduation: you have a real foundation now. Lodging pressure is gone; +4 Independent Spirit.", type:"great" });
    s.pendingEvent = { msg:"You built a real foundation. The Street Hustle survival arc is complete — lodging pressure is gone.", type:"great" };
  }

  // ── #4 Rivals + #5 Story Arcs (tick after all base sim updates) ──
  // Order matters: tick rivals first (may add log entries), then arcs (may
  // raise pendingArcChoice modal), then maybe spawn a new arc.
  if (s.regularFans===undefined) tickRivals(s);
  refreshInboundOffers(s);
  // Spawn first so a one-shot story can fire in the same week it appears.
  tickStories(s);
  maybeSpawnStory(s);
  const storyCashBefore = s.money;
  const storyFameBefore = s.fame;
  tickArcs(s);
  addFame("Story events", s.fame - storyFameBefore);
  const storyCashDelta = s.money - storyCashBefore;
  if (storyCashDelta > 0) accounting.storyIncome = (accounting.storyIncome ?? 0) + storyCashDelta;
  else if (storyCashDelta < 0) accounting.storyCost = (accounting.storyCost ?? 0) - storyCashDelta;
  s.money=roundCash(s.money);
  updateAccount(s);
  return s;
}

// A checkpoint stores only the choices and the last committed week. Run on
// a private copy so no charge, random draw or studio slot commits until the
// entire itinerary has settled. The saved seed reproduces each earlier date.
export function advanceWithSimulation(prev:GameState):GameState {
  if(prev.pendingSet || prev.showRecap) return prev;
  return runWeek(prev);
}
function runWeek(prev:GameState):GameState{
  const draft=structuredClone(prev);
  if(draft.showMode==="featured" && draft.tourActive){
    const dates=itinerary(draft)[0]?.dates??[];
    if(!dates.some(d=>d.index===draft.featuredStop))draft.featuredStop=dates[0]?.index;
  }
  try{
    const result=settleWeek(draft);
    if(prev.pendingSet && result.week>prev.week)result.showRecap=true;
    delete result.pendingSet;
    delete result.featuredStop;
    return result;
  }catch(error){
    if(!(error instanceof Soundcheck))throw error;
    return {...prev,pendingSet:error.pending};
  }
}

export function answerSet(prev:GameState,action:StageAction):GameState{
  const current=prev.pendingSet;
  if(!current||current.night.index!==action.index)return prev;
  const n=current.night, chosen=current.answers[n.index]??[];
  if(action.step!==chosen.length)return prev;
  const skipWeek=action.key==="week";
  const room=readRoom(n,chosen);
  const simulate=skipWeek||action.key==="sim";
  if(!simulate&&!room.options.some(m=>m.key===action.key && m.energy<=room.left))return prev;
  const moves=simulate?autoSet(n,chosen):[...chosen,action.key];
  const next={...prev,pendingSet:{night:n,answers:{...current.answers,[n.index]:moves},skipWeek}};
  return moves.length===3?runWeek(next):next;
}

function settleWeek(prev: GameState): GameState {
  if (prev.pendingTourAftercare) return JSON.parse(JSON.stringify(prev)) as GameState;
  const before = JSON.parse(JSON.stringify(prev)) as GameState;
  const loanBalanceBefore = before.activeLoan?.remainingBalance ?? 0;
  const accounting: WeeklyLedgerExtras = {};
  const fameBySource: Record<string, number> = {};
  const simulation = withSimulationRandom(prev, () => advanceCareerWeek(prev, accounting, fameBySource));
  const s = simulation.result;
  // advanceCareerWeek works on a snapshot. Carry the PRNG state updated on the
  // source snapshot onto the returned career so the next week continues the run.
  s.simulation = { ...prev.simulation };
  const fameBeforeCaps = s.fame;
  applyCareerProgressionCaps(s);
  const capDelta = Number((s.fame - fameBeforeCaps).toFixed(1));
  if (Math.abs(capDelta) >= 0.05) fameBySource["Fame cap"] = Number(((fameBySource["Fame cap"] ?? 0) + capDelta).toFixed(1));
  const fameDelta = Number((s.fame - before.fame).toFixed(1));
  const attributedFame = Object.values(fameBySource).reduce((sum, amount) => sum + amount, 0);
  const fameRemainder = Number((fameDelta - attributedFame).toFixed(1));
  if (Math.abs(fameRemainder) >= 0.05) fameBySource["Other"] = fameRemainder;
  const highlights = s.log
    .filter(entry => entry.week === s.week)
    .slice(0, 3)
    .map(entry => entry.msg);
  const entry = buildWeeklyEconomyLedger(before, s, {
    week: s.week,
    cashDelta: roundCash(s.money - before.money),
    fanDelta: Math.round(s.fans - before.fans),
    fameDelta,
    fameBySource,
    repDelta: Number((s.rep - before.rep).toFixed(1)),
    energyDelta: Math.round(s.energy - before.energy),
    burnoutDelta: Number(((s.burnout ?? 0) - (before.burnout ?? 0)).toFixed(1)),
    loanPayment: Math.max(0, loanBalanceBefore - (s.activeLoan?.remainingBalance ?? 0)),
    streetPerformanceIncome: before.streetHustle?.pendingPerformance?.income ?? 0,
    lodgingCost: before.streetHustle && !before.streetHustle.graduated ? ({ couch: 0, room: 75, motel: 160 }[before.streetHustle.lodging] ?? 0) : 0,
    rolls: simulation.rolls,
    highlights,
    ...accounting,
  });
  bookWeek(s,entry,before.activeLoan);
  s.weeklyLedger = [entry, ...(s.weeklyLedger ?? [])].slice(0, 52);
  const c=calendar(s);
  const due=c.launches.find(l=>l.week===s.week);
  if(due){
    c.launches=c.launches.filter(l=>l!==due);
    const snapshot=structuredClone(s);
    withSimulationRandom(s,()=>requestLaunch(s,due));
    if(s.catalog.length===snapshot.catalog.length){
      s.log.unshift({week:s.week,msg:"Release postponed. "+(s.pendingEvent?.msg??"Review the campaign."),type:"bad"});
    }else actionEntry(snapshot,s);
  }
  return s;
}

// ─── HOOK ─────────────────────────────────────────────────
export function useGameState() {
  const [initialLoad] = useState<StoredGame>(() => readStoredGame());
  const [saveIssue, setSaveIssue] = useState<string | null>(() => initialLoad.message);
  const [state,setState] = useState<GameState>(()=>{
    const saved=initialLoad.state;
    if (saved) return normalizeGameState({
      ...saved,
      ...migrateMarketState(saved),
      hasSave:true,
      pendingEvent:null,
      modal:null,
      // Migrate older saves that pre-date the album-theme + producer-relationship systems.
      themeCounts: saved.themeCounts ?? {},
      currentTrendTheme: saved.currentTrendTheme ?? pickTrendTheme(null),
      producerWorkCounts: saved.producerWorkCounts ?? {},
      // Migrate older saves to the rich label/manager system.
      currentLabel: saved.currentLabel ?? (saved.labelSigned ? {
        labelId:"legacy", name:"Legacy Major Label", exec:"Your A&R Rep",
        streamingCut:0.18, tourGrossCut:0.10, marketingBoost:1.3,
        advance:0, advanceRecouped:0, recordingFund:0, recordingFundUsed:0,
        royaltyRate:0.15, recoupRate:1.0, merchCut:0, syncCut:0, publishingCut:0,
        marketingCommitment:0, marketingSpendYTD:0, albumsCommitted:1, albumsDelivered:0,
        optionsRemaining:0, optionWeeks:52, weeksLeft:104, totalWeeks:104,
        signedAtWeek:saved.week ?? 0,
        crossCollateralization:false, controlledComposition:1.0, controlledCompositionCap:12,
        suspensionRights:false, keyPersonClause:false, creativeControl:50, approvalRights:[],
        isRecouped:false, perks:[], type:"indie" as const,
        approvalStrikes:0, campaignFrozen:false,
      } : null),
      currentManager: saved.currentManager ?? (saved.hasManager ? {
        managerId:"legacy", name:"Your Manager",
        weeklyFee:75, showRevPct:0.15, brandDealBoost:1.0, repPerWeek:0,
        signedAtWeek:saved.week ?? 0,
      } : null),
      pendingLabelOffers: saved.pendingLabelOffers ?? [],
      pendingManagerOffers: saved.pendingManagerOffers ?? [],
      currentPublishing: saved.currentPublishing ?? null,
      pendingPublishingOffers: saved.pendingPublishingOffers ?? [],
      pendingSyncOffers: saved.pendingSyncOffers ?? [],
      selloutScore: saved.selloutScore ?? 0,
      totalPublishingRevenue: saved.totalPublishingRevenue ?? 0,
      labelMerchRevenue: saved.labelMerchRevenue ?? 0,
      pendingLabelSubmission: saved.pendingLabelSubmission ?? null,
      pendingLabelMoment: saved.pendingLabelMoment ?? null,
      pendingReissue: saved.pendingReissue ?? null,
      activePromotion: saved.activePromotion ?? saved.activeAlbumCampaign ?? null,
      identityScores: { ...EMPTY_IDENTITY_SCORES, ...(saved.identityScores ?? {}) },
      currentCareerIdentity: saved.currentCareerIdentity ?? null,
      campaignLiveBoost: saved.campaignLiveBoost ?? 0,
      campaignLiveBoostWeeks: saved.campaignLiveBoostWeeks ?? 0,
      campaignRadioBoost: saved.campaignRadioBoost ?? 0,
      campaignRadioBoostWeeks: saved.campaignRadioBoostWeeks ?? 0,

      // Feature artist system (added in v1.x)
      pendingFeatureRequests: saved.pendingFeatureRequests ?? [],
      guestCredits: saved.guestCredits ?? [],
      featureWorkCounts: saved.featureWorkCounts ?? {},
      // Casuals/Superfans split (added in v1.x). Backfill ~5% of the existing
      // fanbase as superfans so legacy careers don't read "0 superfans" jarringly.
      superfans: saved.superfans ?? Math.floor((saved.fans ?? 0) * 0.05),
      // ── #3 Burnout / #4 Rivals / #5 Story Arcs (added in v1.x) ──
      // Legacy saves: burnout starts at 0, rivals get seeded so the scene
      // isn't empty when an old career loads in.
      burnout: saved.burnout ?? 0,
      vacationCooldown: saved.vacationCooldown ?? 0,
      rivals: (saved.rivals && saved.rivals.length) ? saved.rivals : seedRivals(saved.fame ?? 0),
      activeArcs: saved.activeArcs ?? [],
      completedArcs: saved.completedArcs ?? [],
      pendingArcChoice: saved.pendingArcChoice ?? null,
      pendingTourAftercare: saved.pendingTourAftercare ?? null,
      simulation: normalizeSimulation(saved.simulation),
      weeklyLedger: saved.weeklyLedger ?? [],
      activeLoan: saved.activeLoan ?? null,
      overheadModel: saved.overheadModel ?? "legacy",
      careerOrigin: saved.careerOrigin ?? "standard",
      streetHustle: saved.streetHustle ?? null,
    });
    return normalizeGameState({...INITIAL_STATE});
  });

  const hasSave = state.hasSave || !!initialLoad.state;

  const upd = useCallback((fn:(s:GameState)=>GameState)=>{
    setState(prev=>{
      const next = JSON.parse(JSON.stringify(prev)) as GameState;
      const updated = withSimulationRandom(next, () => fn(next)).result;
      if (updated.energy < prev.energy) updated.spentEnergyThisWeek = true;
      actionEntry(prev,updated);
      applyCareerProgressionCaps(updated);
      const result = normalizeGameState(updated);
      saveToDisk(result);
      return result;
    });
  },[]);

  const goToMenu  = useCallback(()=>setState(p=>({...p,screen:"menu"})),[]);
  const goToSetup = useCallback(()=>setState(p=>({...p,screen:"setup"})),[]);
  const beginNewCareer = useCallback(()=>setState(p=>({...p,screen:"setup"})),[]);
  const loadGame  = useCallback(()=>{ const loaded = readStoredGame(); const s=loaded.state; setSaveIssue(loaded.message); if(s) {
    if (loaded.migrated || loaded.message) saveToDisk(s);
    setState(normalizeGameState({
    ...s, hasSave:true, pendingEvent:null, modal:null,
    ...migrateMarketState(s),
    themeCounts: s.themeCounts ?? {},
    currentTrendTheme: s.currentTrendTheme ?? pickTrendTheme(null),
    producerWorkCounts: s.producerWorkCounts ?? {},
      currentLabel: s.currentLabel ?? (s.labelSigned ?? false ? {
        labelId:"legacy", name:"Legacy Major Label", exec:"Your A&R Rep",
         streamingCut:0.18, tourGrossCut:0.10, marketingBoost:1.3,
        advance:0, advanceRecouped:0, recordingFund:0, recordingFundUsed:0,
        royaltyRate:0.15, recoupRate:1.0, merchCut:0, syncCut:0, publishingCut:0,
        marketingCommitment:0, marketingSpendYTD:0, albumsCommitted:1, albumsDelivered:0,
        optionsRemaining:0, optionWeeks:52, weeksLeft:104, totalWeeks:104,
        signedAtWeek:s.week ?? 0,
        crossCollateralization:false, controlledComposition:1.0, controlledCompositionCap:12,
        suspensionRights:false, keyPersonClause:false, creativeControl:50, approvalRights:[],
        isRecouped:false, perks:[], type:"indie" as const,
        approvalStrikes:0, campaignFrozen:false,
      } : null),
    currentManager: s.currentManager ?? (s.hasManager ? {
      managerId:"legacy", name:"Your Manager",
      weeklyFee:75, showRevPct:0.15, brandDealBoost:1.0, repPerWeek:0,
      signedAtWeek:s.week ?? 0,
    } : null),
    pendingLabelOffers: s.pendingLabelOffers ?? [],
    pendingManagerOffers: s.pendingManagerOffers ?? [],
    currentPublishing: s.currentPublishing ?? null,
    pendingPublishingOffers: s.pendingPublishingOffers ?? [],
    pendingSyncOffers: s.pendingSyncOffers ?? [],
    selloutScore: s.selloutScore ?? 0,
    totalPublishingRevenue: s.totalPublishingRevenue ?? 0,
    labelMerchRevenue: s.labelMerchRevenue ?? 0,
    pendingLabelSubmission: s.pendingLabelSubmission ?? null,
    pendingLabelMoment: s.pendingLabelMoment ?? null,
    pendingReissue: s.pendingReissue ?? null,
    activePromotion: s.activePromotion ?? s.activeAlbumCampaign ?? null,
    identityScores: { ...EMPTY_IDENTITY_SCORES, ...(s.identityScores ?? {}) },
    currentCareerIdentity: s.currentCareerIdentity ?? null,
    campaignLiveBoost: s.campaignLiveBoost ?? 0,
    campaignLiveBoostWeeks: s.campaignLiveBoostWeeks ?? 0,
    campaignRadioBoost: s.campaignRadioBoost ?? 0,
    campaignRadioBoostWeeks: s.campaignRadioBoostWeeks ?? 0,

    pendingFeatureRequests: s.pendingFeatureRequests ?? [],
    guestCredits: s.guestCredits ?? [],
    featureWorkCounts: s.featureWorkCounts ?? {},
    superfans: s.superfans ?? Math.floor((s.fans ?? 0) * 0.05),
    burnout: s.burnout ?? 0,
    vacationCooldown: s.vacationCooldown ?? 0,
    rivals: (s.rivals && s.rivals.length) ? s.rivals : seedRivals(s.fame ?? 0),
    activeArcs: s.activeArcs ?? [],
    completedArcs: s.completedArcs ?? [],
    pendingArcChoice: s.pendingArcChoice ?? null,
    pendingTourAftercare: s.pendingTourAftercare ?? null,
    simulation: normalizeSimulation(s.simulation),
    weeklyLedger: s.weeklyLedger ?? [],
    activeLoan: s.activeLoan ?? null,
    overheadModel: s.overheadModel ?? "legacy",
    careerOrigin: s.careerOrigin ?? "standard",
    streetHustle: s.streetHustle ?? null,
      // ── Touring Features v2.0 migration ──
      setlistConfig: s.setlistConfig ?? { deepCutCount: 1, hitCount: 4, newMaterialCount: 1, totalSlots: 6 },
      venueReputations: s.venueReputations ?? {},
      tourMorale: s.tourMorale ?? 100,
      pendingOpeningActOffers: s.pendingOpeningActOffers ?? [],
      activeOpeningAct: s.activeOpeningAct ?? null,
      openingActProgress: s.openingActProgress ?? 0,
      festivalBookings: s.festivalBookings ?? [],
      pendingFestivalOffers: s.pendingFestivalOffers ?? [],
      completedFestivals: s.completedFestivals ?? [],
      lastBusBreakdownWeek: s.lastBusBreakdownWeek ?? 0,
    }));
  } },[]);
  const clearSave = useCallback(()=>{
    if (typeof window !== "undefined") clearGameState(window.localStorage);
    setSaveIssue(null);
    setState(normalizeGameState({...INITIAL_STATE, simulation: createSimulation(), weeklyLedger: []}));
  },[]);
  const restoreBackup = useCallback(()=>{
    if (typeof window === "undefined") return;
    const restored = restoreBackupToPrimary<GameState>(window.localStorage);
    if (restored.kind === "success") {
      setSaveIssue("Your latest backup has been restored. Continue your career to resume play.");
      setState(current => ({ ...current, hasSave: true, screen: "menu" }));
    } else if (restored.kind === "error") setSaveIssue(restored.message);
  },[]);
  const dismissSaveIssue = useCallback(() => setSaveIssue(null), []);

  const startNewGame = useCallback((name:string,genre:Genre,city:string,archetype:string,origin:"standard"|"street_hustle"="standard")=>{
    const s:GameState={...INITIAL_STATE,screen:"game",hasSave:false,balanceProfile:"progression_v2",overheadModel:"gentle_ramp",artistName:name,genre,city,archetype, simulation:createSimulation(), weeklyLedger:[],
      career:newCareer(),regularFans:0,finance:newFinance(),cashJournal:[],studioKit:{},
      qualityBase:archHas(archetype,"acousticQBonus")?35+archVal(archetype):35,
      trends:{Country:1,Blues:1},
      themeCounts:{},
      currentTrendTheme: null,
      producerWorkCounts:{},
      regional:{[city]:0},
      // Seed the scene with rival artists (#4) so the world feels populated
      // from week 1. They'll release, beef, and chart in parallel.
      rivals: [],
      currentPublishing: null,
      pendingPublishingOffers: [],
      pendingSyncOffers: [],
      selloutScore: 0,
      totalPublishingRevenue: 0,
      careerOrigin: origin,
      streetHustle: origin === "street_hustle" ? { credibility:0, lodging:"couch", lastCircuitWeek:0, pendingPerformance:null, diyReleased:false, microRouteReady:false, microRouteUsed:false, graduated:false } : null,

    };
    withSimulationRandom(s, () => {
      s.trends = { Country: 0.8 + Math.random() * 0.5, Blues: 0.8 + Math.random() * 0.5 };
      s.currentTrendTheme = pickTrendTheme(null);
      s.rivals = seedRivals(0);
    });
    if (origin === "street_hustle") {
      s.money = 750;
      s.pendingEvent = { msg:"Street Hustle start: build your crowd one legal set at a time. Choose a lodging plan and play the Street Circuit from Hustle.", type:"gold" };
    }
    s.weeklyExpenses = calculateWeeklyOverhead(s);
    const next = normalizeGameState(s);
    if (typeof window !== "undefined") replaceGameState(window.localStorage, next);
    setState({ ...next, hasSave: true });
  },[]);

  const changeSession=useCallback((action:(s:GameState,p:NonNullable<GameState["project"]>)=>void)=>upd(s=>{if(s.project?.production)action(s,s.project);return s}),[upd]);
  const doStudioGear=useCallback((action:StudioAction)=>upd(s=>{chooseGear(s,action);return s}),[upd]);
  const doFinancialChoice=useCallback((choice:Lifestyle|"agent"|"business"|"lawyer"|"restructure"|"deal"|"production"|"order"|"operations",deal?:import("./gameSystems/road").Deal|Production|number|Operations)=>upd(s=>{
    if(!s.finance)return s;
    if(choice==="lean"||choice==="standard"||choice==="premium"){
      if(s.career){s.career.lifestyle=choice;s.weeklyExpenses=calculateWeeklyOverhead(s);}
    }
    else if(choice==="restructure") restructure(s);
    else if(choice==="deal") s.finance.deal=(deal as import("./gameSystems/road").Deal)??null;
    else if(choice==="operations"){
      if(s.career && !s.tourActive && typeof deal==="object" && deal)s.finance.operations=deal;
    }
    else if(choice==="production"){if(!s.tourActive)s.finance.production=deal as Production;}
    else if(choice==="order"){if(!s.tourActive && typeof deal==="number" && [-1,0,50,200,500,2000].includes(deal))s.finance.order=deal;}
    else s.finance[choice]=!s.finance[choice];
    return s;
  }),[upd]);
  const setSpotlightSong=useCallback((slot:number,id:string)=>upd(s=>{
    const songs=s.spotlightSongs??=["","",""];
    songs[slot]=id;
    return s;
  }),[upd]);
  const configureShow=useCallback((mode:Mode,index?:number)=>upd(s=>{
    s.showMode=mode;s.featuredStop=index;return s;
  }),[upd]);
  const perform=useCallback((action:StageAction)=>setState(prev=>{
    const result=answerSet(prev,action);
    if(result===prev)return prev;
    const next=normalizeGameState(result);
    saveToDisk(next);
    return next;
  }),[]);
  const closeShow=useCallback(()=>upd(s=>{delete s.showRecap;return s}),[upd]);
  // Acknowledging a presentation must not run a simulation action or reapply caps.
  const closeBroadcast=useCallback((answer:RadioResponse)=>setState(prev=>{
    if(!prev.stories?.broadcastScene)return prev;
    const stories=finishBroadcast(prev.stories,answer);
    const next={...prev,stories};
    saveToDisk(next);
    return next;
  }),[]);
  const doAdvance = useCallback(() => setState(prev => {
    if(prev.week!==state.week || prev.pendingSet || prev.showRecap || prev.stories?.pending || prev.pendingArcChoice)return prev;
    const next = normalizeGameState(advanceWithSimulation(prev));
    saveToDisk(next);
    return next;
  }), [state.week]);
  const doDismissEvent     = useCallback(()=>upd(s=>{s.pendingEvent=null;return s;}),[upd]);
  const doResolveTourAftercare = useCallback((choice:"meet_crowd"|"work_promoter"|"cheap_room"|"rest_day")=>upd(s=>{
    const aftercare = s.pendingTourAftercare;
    if (!aftercare) return s;
    const fanBoost = Math.max(18, Math.min(180, Math.floor(aftercare.seats * 0.12)));
    if (choice === "meet_crowd") {
      const superfans = Math.max(1, Math.floor(fanBoost * 0.12));
      s.fans += fanBoost;
      s.superfans = Math.min(s.fans, (s.superfans ?? 0) + superfans);
      s.energy = clamp(s.energy - 10, 0, 100);
      s.burnout = clamp((s.burnout ?? 0) + 4, 0, 100);
      s.log.unshift({ week:s.week, msg:`After ${aftercare.venueName}: met the crowd — +${fmt(fanBoost)} fans, +${superfans} superfans. Late night, though.`, type:"good" });
    } else if (choice === "work_promoter") {
      s.money += 75;
      s.totalEarned += 75;
      s.rep = clamp(s.rep + 2, 0, 100);
      s.tourMorale = clamp(s.tourMorale + 5, 0, 100);
      s.log.unshift({ week:s.week, msg:`After ${aftercare.venueName}: worked the promoter room — +$75, +2 rep, band morale up.`, type:"good" });
    } else if (choice === "cheap_room") {
      s.money -= 120;
      s.energy = clamp(s.energy + 18, 0, 100);
      s.burnout = clamp((s.burnout ?? 0) - 8, 0, 100);
      s.tourMorale = clamp(s.tourMorale + 4, 0, 100);
      s.log.unshift({ week:s.week, msg:`After ${aftercare.venueName}: booked a cheap room — -$120, recovered for the next stop.`, type:"neutral" });
    } else {
      s.money -= 220;
      s.energy = clamp(s.energy + 30, 0, 100);
      s.burnout = clamp((s.burnout ?? 0) - 14, 0, 100);
      s.tourMorale = clamp(s.tourMorale + 8, 0, 100);
      s.log.unshift({ week:s.week, msg:`After ${aftercare.venueName}: took a real rest day — -$220, everyone reset.`, type:"great" });
    }
    s.pendingTourAftercare = null;
    return s;
  }),[upd]);
  const dismissModal       = useCallback(()=>upd(s=>{s.modal=null;return s;}),[upd]);
  const dismissNewspaper   = useCallback(()=>upd(s=>{s.pendingNewspaperJson=null;return s;}),[upd]);
  const openArchivedNewspaper = useCallback((json:string)=>upd(s=>{s.pendingNewspaperJson=json;return s;}),[upd]);
  const doResolveNewspaperResponse = useCallback((storyIndex:number, choiceIndex:number)=>upd(s=>{
    if (!s.pendingNewspaperJson) return s;
    try {
      const issue = JSON.parse(s.pendingNewspaperJson);
      const story = issue?.stories?.[storyIndex];
      const impact = story?.reputation;
      const choice = impact?.type === "choice" ? impact.choices?.[choiceIndex] : null;
      if (!choice || Number.isInteger(impact.resolvedChoice)) return s;
      impact.resolvedChoice = choiceIndex;
      s.rep = clamp(s.rep + choice.repDelta, 0, 100);
      s.log.unshift({ week: s.week, msg: `Nashville Times response: ${choice.repDelta > 0 ? "+" : ""}${choice.repDelta} reputation.`, type: choice.repDelta > 0 ? "good" : "bad" });
      const updated = JSON.stringify(issue);
      s.pendingNewspaperJson = updated;
      s.newspaperArchive = (s.newspaperArchive ?? []).map(saved => {
        try {
          const archived = JSON.parse(saved);
          return archived.week === issue.week && archived.volume === issue.volume && archived.issue === issue.issue ? updated : saved;
        } catch { return saved; }
      });
    } catch { /* malformed legacy issue: leave it untouched */ }
    return s;
  }),[upd]);

  // Project
  const doStartProject = useCallback((type:ReleaseType, mode:RecordingMode="standard", diyDemo=false, plan?:{title:string;budget:number;weeks:number})=>upd(s=>{
    if (s.project) { s.pendingEvent={msg:"Finish or scrap the current project first.",type:"bad"}; return s; }
    const canMakeDiy = !!s.streetHustle && !s.streetHustle.graduated && s.streetHustle.credibility >= 3 && !s.streetHustle.diyReleased;
    if (diyDemo && (!canMakeDiy || type !== "Single")) { s.pendingEvent={msg:"The DIY Single requires 3 Street Credibility and is available once during the Street Hustle arc.",type:"bad"}; return s; }
    if (diyDemo && s.money < 150) { s.pendingEvent={msg:"Need $150 to self-produce this DIY Single.",type:"bad"}; return s; }
    if (diyDemo) s.money -= 150;
    s.project = studioProject(s, type, mode, plan?.title.trim() || genAlbumName(s.artistName));
    s.project.diyDemo = diyDemo;
    syncStudio(s);
    if(diyDemo)note(s.project,s.week,"DIY session",150);
    if(plan){s.project.production!.target=s.week+Math.max(1,Math.floor(plan.weeks));s.project.production!.budget=Math.max(0,Math.round(plan.budget))}
    s.log.unshift({week:s.week,msg:diyDemo?"Started a self-funded DIY single for $150.":"Started recording "+s.project.title+".",type:"neutral"});
    if (type === "Album") queueLabelMoment(s, "recording", s.project.title);
    return s;
  }),[upd]);

  const doUpdateProject = useCallback((ch:Partial<GameState["project"]>)=>upd(s=>{
    if (!s.project || !ch) return s;
    const p = s.project;
    if (ch.studioId !== undefined && ch.studioId !== p.studioId) {
      const reason = roomRestriction(s, ch.studioId || "");
      if (reason) { s.pendingEvent={msg:reason,type:"bad"}; return s; }
    }
    if (ch.producerId !== undefined && !PRODUCERS.some(x=>x.id===ch.producerId)) return s;
    if (ch.creativeDirection !== undefined && (!Object.prototype.hasOwnProperty.call(PROJECT_DIRECTIONS, ch.creativeDirection) || !canChangeProjectDirection(p))) {
      s.pendingEvent = { msg: "Choose your project direction before the first writing pass.", type: "bad" };
      return s;
    }

    // ── Charge cost deltas upfront when producer or studio is swapped ──
    // Producer fees apply the relationship discount (built up from past projects).
    let delta = 0;
    let blockMsg: string | null = null;

    if (ch.producerId && ch.producerId !== p.producerId) {
      const oldProd = PRODUCERS.find(pr => pr.id === p.producerId);
      const newProd = PRODUCERS.find(pr => pr.id === ch.producerId);
      const oldEff = oldProd ? getProducerEffectiveCost(oldProd, s.producerWorkCounts) : 0;
      const newEff = newProd ? getProducerEffectiveCost(newProd, s.producerWorkCounts) : 0;
      if(p.production){
        if(!newProd || !producerQuote(s,p,newProd).affordable){s.pendingEvent={msg:"Insufficient funds for this producer.",type:"bad"};return s}
        refundProducer(s,p);p.production.hired=false;delta=newEff;
      }else delta += newEff - oldEff;
    }
    // Studio fees are paid weekly during recording — no upfront delta for studio swaps.

    const useLabelFund = !!((ch.labelFunding ?? p.labelFunding) && s.currentLabel && !s.currentLabel.fundingFrozen);
    const fundAvailable = useLabelFund && s.currentLabel
      ? Math.max(0, s.currentLabel.recordingFund - s.currentLabel.recordingFundUsed)
      : 0;
    const cashRequired = Math.max(0, delta - fundAvailable);
    if (delta > 0 && s.money < cashRequired) {
      const newProd = ch.producerId ? PRODUCERS.find(pr => pr.id === ch.producerId) : null;
      const newStudio = ch.studioId ? getStudio(ch.studioId) : null;
      const target = newProd?.name ?? newStudio?.name ?? "this upgrade";
      blockMsg = `Need ${fmtMoney(cashRequired)} more to book ${target} after label funding.`;
    }

    if (blockMsg) {
      s.pendingEvent = { msg: blockMsg, type: "bad" };
      return s;
    }
    if (delta > 0) {
      const fromFund = Math.min(fundAvailable, delta);
      if (fromFund && s.currentLabel) s.currentLabel.recordingFundUsed += fromFund;
      if(p.production){p.production.producerCash=delta-fromFund;p.production.producerFund=fromFund;note(p,s.week,"Producer",delta-fromFund,fromFund)}
      s.money -= delta - fromFund;
      if (fromFund) s.log.unshift({week:s.week,msg:`${fmtMoney(fromFund)} producer cost covered by the label recording fund.`,type:"neutral"});
    } else if (delta < 0) {
      s.money -= delta;
    }

    if(ch.studioId&&ch.studioId!==p.studioId)cancelBooking(s,p);
    // Apply the partial update first
    s.project = { ...s.project, ...ch } as GameState["project"];

    // ── Recalculate weeks if studio, producer, or mode changed ──
    const needsRecalc = ch.studioId !== undefined || ch.producerId !== undefined || ch.mode !== undefined;
    if (needsRecalc && s.project) {
      recalculateProjectWeeks(s.project);
    }

    return s;
  }),[upd]);

  const doAddTrack = useCallback((
    name:string,
    opts?: { featId?: string; cowriterId?: string }
  )=>upd(s=>{
    if (!s.project||s.project.tracks.length>=s.project.maxTracks) return s;
    name = name.trim();
    if (!name || s.project.tracks.some(track => track.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      s.pendingEvent={msg:"Choose a unique track title.",type:"bad"}; return s;
    }
    // featId and cowriterId are mutually exclusive — featId wins if both given.
    const featId = opts?.featId || undefined;
    const cowriterId = featId ? undefined : (opts?.cowriterId || undefined);
    // Every song is born with a story. The first spark is preselected so rapid
    // track entry never blocks; the player can change it until writing ends.
    const originOptions = getSongOriginOptions(buildSongSparkContext(
      s,
      `${s.project.title}|${s.project.producerId}|${s.project.studioId}|${name}|${s.week}`,
      s.project.themeId,
    ));
    s.project.tracks.push({
      name,
      featId,
      cowriterId,
      // Conservative defaults if caller doesn't pass — matches the legacy
      // fallback used in computeTrackWritingQuality so behavior is consistent.
      development: createTrackDevelopment(),
      originOptions,
      origin: originOptions[0],
      heat: 0,
      plays: 0,
    });
    recalculateProjectWeeks(s.project);
    return s;
  }),[upd]);

  const doRemoveTrack = useCallback((i:number)=>upd(s=>{
    if (!s.project || !Number.isInteger(i) || i < 0 || i >= s.project.tracks.length) return s;
    s.project.tracks.splice(i,1);
    recalculateProjectWeeks(s.project);
    return s;
  }),[upd]);

  const doAutoGenerateTracks = useCallback((titles?:string[])=>upd(s=>{
    if (!s.project) return s;
    const p = s.project;
    const remaining = Math.min(titles?.length??p.maxTracks,p.maxTracks - p.tracks.length);
    if (remaining <= 0) return s;
    for (let i = 0; i < remaining; i++) {
      const name = titles?.[i]?.trim() || genThemedTrackName(p.themeId);if(!name||p.tracks.some(t=>t.name.toLowerCase()===name.toLowerCase()))continue;
      const originOptions = getSongOriginOptions(buildSongSparkContext(
        s,
        `${p.title}|${p.producerId}|${p.studioId}|${name}|${s.week}|${i}`,
        p.themeId,
      ));
      p.tracks.push({
        name,
        development: createTrackDevelopment(),
        originOptions,
        origin: originOptions[0],
        heat: 0,
        plays: 0,
      });
    }
    recalculateProjectWeeks(p);
    s.log.unshift({week:s.week,msg:`Auto-generated ${remaining} track${remaining===1?"":"s"} for "${p.title}".`,type:"neutral"});
    return s;
  }),[upd]);

  const doConfigureTrackStage = useCallback((
    index: number,
    stage: SongDevelopmentStage,
    direction: SongDirection,
    investment: SessionInvestment,
    collaborator?: { featId?: string; cowriterId?: string },
  )=>upd(s=>{
    const project = s.project;
    if (!project || project.tracks[index]?.development?.stage!==stage) return s;
    const track = project.tracks[index];
    if (!track) return s;
    const development = getTrackDevelopment(track);
    if (development[stage].work||development[stage].completed) return s;
    development[stage] = {
      ...development[stage], direction, investment, riskQuality: undefined, riskAppeal: undefined,
    };
    track.development = development;
    if (stage === "writing" && collaborator) {
      track.cowriterId = collaborator.cowriterId || undefined;
      track.featId = track.cowriterId ? undefined : (collaborator.featId || undefined);
    }
    recalculateProjectWeeks(project);
    return s;
  }),[upd]);

  const doChooseTrackOrigin = useCallback((index:number, kind:string)=>upd(s=>{
    const project = s.project;
    const track = project?.tracks[index];
    if (!project || !track) return s;
    const development = getTrackDevelopment(track);
    // The story locks once the writing pass is complete so it can't be rerolled
    // after the player has seen the song's ratings.
    if (development.stage !== "writing" || development.writing.work || development.writing.completed) return s;
    const options = Array.isArray(track.originOptions) && track.originOptions.length
      ? track.originOptions
      : getSongOriginOptions(buildSongSparkContext(
          s,
          `${project.title}|${project.producerId}|${project.studioId}|${track.name}|${s.week}`,
          project.themeId,
        ));
    const chosen = options.find(option => option.kind === kind);
    if (!chosen) return s;
    track.originOptions = options;
    track.origin = {
      ...chosen,
      week: s.week,
      year: s.currentYear,
      eraId: s.marketEraId,
      themeId: project.themeId,
    };
    return s;
  }),[upd]);

  const doFinishProject = useCallback(()=>upd(s=>{
    if (!s.project) return s;
    const p=s.project;
    if (p.weeksLeft > 0) {
      s.pendingEvent = { msg: `Recording still in progress — ${p.weeksLeft} week${p.weeksLeft === 1 ? "" : "s"} left.`, type: "bad" };
      return s;
    }
    if (getProjectPipelineStage(p) !== "complete") {
      s.pendingEvent = { msg: "Complete writing, recording, and mix passes for every track first.", type: "bad" };
      return s;
    }
    if(p.tracks.length<p.minTracks)return s;
    cancelBooking(s,p);
    let qualitySum = 0;
    let appealSum = 0;
    let coWriteCount = 0;
    for (const track of p.tracks) {
      const rating = resolveTrackRating(s, p, track);
      const development = getTrackDevelopment(track);
      development.stage = "complete";
      development.qualityRating = rating.quality;
      development.appealRating = rating.appeal;
      development.strengths = getSongStrengths(track, p);
      development.qualityBreakdown ??= rating.qualityBreakdown;
      development.appealBreakdown ??= rating.appealBreakdown;
      track.development = development;
      track.quality = rating.quality * 10;
      qualitySum += rating.quality;
      appealSum += rating.appeal;
      if (track.cowriterId) coWriteCount++;
    }
    const avgTrackQuality = p.tracks.length ? qualitySum / p.tracks.length : 1;
    const avgTrackAppeal = p.tracks.length ? appealSum / p.tracks.length : 1;
    const avgQuality = Number((clamp(avgTrackQuality * 10 - (p.diyDemo ? 8 : 0)+(p.tracks.length>1?(cohesion(p)-50)*.06:0),10,100)).toFixed(1));
    const avgAppeal = Number(avgTrackAppeal.toFixed(1));
    const producer = PRODUCERS.find(item => item.id === p.producerId);
    if (producer && producer.id !== "self") {
      s.producerWorkCounts ??= {};
      s.producerWorkCounts[producer.id] = (s.producerWorkCounts[producer.id] ?? 0) + 1;
    }
    for (const track of p.tracks) {
      if (!track.cowriterId) continue;
      s.featureWorkCounts ??= {};
      s.featureWorkCounts[track.cowriterId] = (s.featureWorkCounts[track.cowriterId] ?? 0) + 1;
    }
    const burnAdd = p.type === "Live Album" ? 8 : p.type === "Album" ? 18 : p.type === "EP" ? 10 : 5;
    s.burnout = Math.min(100, (s.burnout ?? 0) + burnAdd + (p.mode==="rush"?8:p.mode==="deliberate"?Math.max(0,p.totalWeeks-getStandardRecordingWeeks(p.type,p.tracks.length,p.studioId,p.producerId))*3:0));
    s.qualityBase = Math.min(95, s.qualityBase + roll(1,4));
    s.unreleased.push({
      id: createGameEntityId(s, "project"), type: p.type, genre: p.genre, title: p.title,
      producerId: p.producerId, studioId: p.studioId, themeId: p.themeId, tracks: p.tracks,
      avgQuality, avgAppeal, hypeSnapshot: s.hype, marketingBudget: p.marketingBudget, diyDemo:p.diyDemo,
      leadTrackIndex:Math.max(0,p.tracks.findIndex(t=>t.studioIdKey===p.production?.lead)),
    });
    s.project = null;
    const notes = [coWriteCount ? `${coWriteCount} co-write${coWriteCount === 1 ? "" : "s"}` : "", avgTrackAppeal >= 7 ? "strong commercial pull" : ""].filter(Boolean);
    s.pendingEvent = { msg: `"${p.title}" is recorded — ${avgTrackQuality.toFixed(1)}/10 quality, ${avgAppeal.toFixed(1)}/10 appeal.${notes.length ? ` (${notes.join(" · ")})` : ""}`, type: "great" };
    return s;

    /* Legacy release-level quality calculation retained for migration reference.
    const prod=PRODUCERS.find(pr=>pr.id===p.producerId);
    const studio=getStudio(p.studioId);
    // Studio fees paid weekly during recording. Producer fees paid upfront via doUpdateProject.
    // Only feature artists are paid here, since they're per-track and added late.
    for (const t of p.tracks) {
      if (t.featId) {
        const f = FEATURES.find(x=>x.id===t.featId);
        if (f) {
          const c = getFeatureEffectiveCost(f, s.featureWorkCounts, featCostMult(s.archetype));
          if (s.money < c) { s.pendingEvent={msg:`Can't pay ${f.name}.`,type:"bad"}; return s; }
          s.money -= c;
          if (!s.featureWorkCounts) s.featureWorkCounts = {};
          s.featureWorkCounts[f.id] = (s.featureWorkCounts[f.id] ?? 0) + 1;
        }
      }
    }
    // ── PRODUCER RELATIONSHIP + SPECIALTY BONUSES ──
    // Relationship: repeated work with the same producer adds a flat quality bump.
    const rel = prod ? getProducerRelationship(prod.id, s.producerWorkCounts) : null;
    const relQ = rel?.qBonus ?? 0;
    // Specialty: producer's stylistic strengths align with the album's theme.
    let specQ = 0;
    let specNote = "";
    if (prod && p.themeId) {
      const themes = PRODUCER_THEMES[prod.id] ?? [];
      if (themes.includes(p.themeId)) {
        specQ = PRODUCER_SPECIALTY_QUALITY_BONUS;
        specNote = ` · ${prod.specialty} fits the theme`;
      }
    }

    // ── SONGWRITING QUALITY (per-track) ──
    // Each track contributes its own writing quality (hook + lyric + cowriter +
    // producer-style affinity), then we average across tracks. Per-track variance
    // means an Experimental album swings harder than a Safe one.
    let trackQSum = 0;
    let cowriteCount = 0;
    let experimentalWins = 0;
    let experimentalLosses = 0;
    for (const t of p.tracks) {
      const wq = computeTrackWritingQuality(t);
      const psb = producerStyleBonus(prod, t);
      // Symmetric variance window: -variance .. +variance
      const qRoll = (Math.random() * 2 - 1) * wq.variance;
      trackQSum += wq.delta + psb + qRoll;
      // Track experimental outcomes for the recording-event flavor text.
      if ((t.hook ?? "safe") === "experimental") {
        if (qRoll + psb >= 3) experimentalWins++;
        else if (qRoll <= -3) experimentalLosses++;
      }
      if (t.cowriterId) cowriteCount++;
    }
    const writingAvgQ = p.tracks.length ? trackQSum / p.tracks.length : 0;

    // ── #3 Burnout: drained artists make worse records ──
    const burnPenalty = burnoutQualityPenalty(s.burnout ?? 0);
    // Each week the artist pushed through exhaustion costs 2 quality points
    const pushPenalty = -2 * (p.pushThroughCount ?? 0);
    if (pushPenalty < 0) {
      s.log.unshift({ week:s.week, msg:`Grinding through exhaustion hurt the recording (${pushPenalty.toFixed(0)} quality).`, type:"bad" });
    }

    // ── Recording mode quality & burnout modifiers ──
    const modeCfg = RECORDING_MODE_CONFIG[p.mode ?? "standard"];
    const modeQualityMod = modeCfg.qualityMod;
    let modeBurnoutAdd = 0;
    if (p.mode === "rush") {
      modeBurnoutAdd = 8; // One-time rush burnout hit
    } else if (p.mode === "deliberate") {
      const standardWeeks = getStandardRecordingWeeks(p.type, p.tracks.length, p.studioId, p.producerId);
      const extraWeeks = Math.max(0, p.totalWeeks - standardWeeks);
      modeBurnoutAdd = extraWeeks * 3; // +3 burnout per extra deliberate week
    }

    const baseQ=s.qualityBase+(prod?.qB??0)+(studio?.qB??0)+relQ+specQ+writingAvgQ+burnPenalty+pushPenalty+modeQualityMod;
    const adjQ=clamp(applyArchQuality(s.archetype,baseQ)+Math.random()*15-5,0,100);
    // Studio time itself accumulates burnout (longer formats = more burnout).
    const burnAdd = p.type==="Live Album"?8 : p.type==="Album"?18 : p.type==="EP"?10 : 5;
    const burnoutMult = s.currentCareerIdentity === "independent_spirit" ? 0.80 : 1;
    s.burnout = Math.min(100, (s.burnout ?? 0) + Math.floor((burnAdd + modeBurnoutAdd) * burnoutMult));
    if (burnPenalty < 0) {
      s.log.unshift({ week:s.week, msg:`Recording while exhausted hurt the result (${burnPenalty.toFixed(0)} quality).`, type:"bad" });
    }
    if (modeQualityMod !== 0) {
      s.log.unshift({ week:s.week, msg:`${modeCfg.label} mode: ${modeQualityMod > 0 ? "+" : ""}${modeQualityMod} quality.`, type: modeQualityMod > 0 ? "good" : "bad" });
    }
    if (modeBurnoutAdd > 0) {
      s.log.unshift({ week:s.week, msg:`${modeCfg.label} mode added ${modeBurnoutAdd} burnout.`, type:"neutral" });
    }
    s.qualityBase=Math.min(95,s.qualityBase+roll(1,4));
    s.unreleased.push({id:"p"+Date.now(),type:p.type,genre:p.genre,title:p.title,producerId:p.producerId,studioId:p.studioId,themeId:p.themeId,tracks:p.tracks,avgQuality:adjQ,hypeSnapshot:s.hype,marketingBudget:p.marketingBudget});

    // Bump the relationship counter (Home Studio doesn't count).
    if (prod && prod.id !== "self") {
      if (!s.producerWorkCounts) s.producerWorkCounts = {};
      s.producerWorkCounts[prod.id] = (s.producerWorkCounts[prod.id] ?? 0) + 1;
    }
    // Co-writers also build the FEATURE relationship counter (toward the 30%
    // discount tiers). They paid nothing — the work itself is the bond.
    for (const t of p.tracks) {
      if (t.cowriterId) {
        if (!s.featureWorkCounts) s.featureWorkCounts = {};
        s.featureWorkCounts[t.cowriterId] = (s.featureWorkCounts[t.cowriterId] ?? 0) + 1;
      }
    }
    void STUDIOS;
    s.project=null;
    // Flavor text: relationship + specialty + co-write count + experimental swings.
    const flavorBits: string[] = [];
    if (relQ > 0 && rel) flavorBits.push(rel.label.toLowerCase());
    if (specNote) flavorBits.push(specNote.replace(/^ · /, ""));
    if (cowriteCount > 0) flavorBits.push(`${cowriteCount} co-write${cowriteCount===1?"":"s"}`);
    if (experimentalWins >= 2) flavorBits.push("the risks paid off");
    else if (experimentalLosses >= 2) flavorBits.push("some swings missed");
    const flavor = flavorBits.length ? ` (${flavorBits.join(" · ")})` : "";
    s.pendingEvent={msg:`"${s.unreleased[s.unreleased.length-1].title}" recorded. Release when ready.${flavor}`,type:"great"};
    return s;
    */
  }),[upd]);

  const doSubmitLabelRelease = useCallback((projectId:string, leadTrackIndex:number, allocation:CampaignAllocation, releaseFormat?:ReleaseFormat)=>upd(s=>{
    const project = s.unreleased.find(item => item.id === projectId);
    const label = s.currentLabel;
    if (!project || !label || !labelRequiresReleaseApproval(label)) return s;
    const format = releaseFormat ?? getMarketEra(s.currentYear).formats[0];
    if (!project.tracks[leadTrackIndex] || !isValidCampaign(allocation) || !getMarketEra(s.currentYear).formats.includes(format)) {
      s.pendingEvent = { msg:"Set a valid lead single and a campaign allocation totaling 100%.", type:"bad" };
      return s;
    }
    const existing = s.pendingLabelSubmission;
    if (existing && existing.projectId !== projectId) {
      s.pendingEvent = { msg:`${label.name} is already reviewing another release.`, type:"bad" };
      return s;
    }
    s.pendingLabelSubmission = {
      projectId, leadTrackIndex, releaseFormat:format, allocation: {...allocation}, submittedWeek:s.week, reviewWeek:s.week + 1,
      revisionUsed: existing?.revisionUsed ?? false, status:"under_review",
    };
    queueLabelMoment(s, "release", project.title);
    s.log.unshift({ week:s.week, msg:`Submitted "${project.title}" to ${label.name} A&R. Review returns next week.`, type:"neutral" });
    s.pendingEvent = { msg:`A&R has "${project.title}". Check back in week ${s.week + 1}.`, type:"good" };
    return s;
  }),[upd]);

  const doReviseLabelSubmission = useCallback((projectId:string, leadTrackIndex:number, allocation:CampaignAllocation, releaseFormat?:ReleaseFormat)=>upd(s=>{
    const submission = s.pendingLabelSubmission;
    const label = s.currentLabel;
    if (!submission || !label || submission.projectId !== projectId || submission.status !== "revision_requested") return s;
    if (!s.unreleased.find(item => item.id === projectId)?.tracks[leadTrackIndex] || !isValidCampaign(allocation)) {
      s.pendingEvent = { msg:"Set a valid lead single and a campaign allocation totaling 100%.", type:"bad" };
      return s;
    }
    const format = releaseFormat ?? submission.releaseFormat ?? getMarketEra(s.currentYear).formats[0];
    if (!getMarketEra(s.currentYear).formats.includes(format)) return s;
    submission.leadTrackIndex = leadTrackIndex;
    submission.releaseFormat = format;
    submission.allocation = {...allocation};
    submission.submittedWeek = s.week;
    submission.reviewWeek = s.week + 1;
    submission.revisionUsed = true;
    submission.status = "under_review";
    submission.reviewNote = undefined;
    s.log.unshift({ week:s.week, msg:`Resubmitted "${s.unreleased.find(item => item.id === projectId)?.title}" after A&R notes.`, type:"neutral" });
    s.pendingEvent = { msg:`Revision submitted. Final A&R review returns in week ${s.week + 1}.`, type:"good" };
    return s;
  }),[upd]);

  const doReleaseProject = useCallback((id:string,lead=0,allocation?:CampaignAllocation,override=false,format?:ReleaseFormat,week?:number)=>upd(s=>{
    const plan={id,lead,allocation,override,format,week:week??s.week};
    return requestLaunch(s,plan);
  }),[upd]);

  const doPlan = useCallback((a:PlanAction)=>upd(s=>{
    if(a.kind==="release")return shiftRelease(s,a.id,a.week);
    changePlan(s,a);
    return s;
  }),[upd]);

  const cancelLaunch = useCallback((id:string)=>upd(s=>{
    calendar(s).launches=calendar(s).launches.filter(l=>l.id!==id);
    return s;
  }),[upd]);

  const prepareSingle = useCallback((index:number,id?:string)=>upd(s=>{
    const p=id?s.unreleased.find(p=>p.id===id):s.project;
    const track=p?.tracks[index];
    if(!p||p.type!=="Album"||!track||track.development?.stage!=="complete")return s;
    const recordingId=track.recordingId??=createGameEntityId(s,"master");
    if([...s.unreleased,...s.catalog].some(r=>r.type==="Single"&&r.tracks[0]?.recordingId===recordingId))return s;
    s.unreleased.push({id:createGameEntityId(s,"single"),type:"Single",title:track.name,
      genre:p.genre,producerId:p.producerId,studioId:p.studioId,themeId:p.themeId,
      tracks:[structuredClone(track)],avgQuality:(track.development.qualityRating??5)*10,
      avgAppeal:track.development.appealRating??5,hypeSnapshot:s.hype,marketingBudget:0,leadTrackIndex:0});
    s.pendingEvent={msg:track.name+" is ready in Studio → Unreleased. Choose a release week there.",type:"good"};
    return s;
  }),[upd]);

  const doDeleteUnreleased = useCallback((id:string)=>upd(s=>{s.unreleased=s.unreleased.filter(p=>p.id!==id);calendar(s).launches=calendar(s).launches.filter(l=>l.id!==id);return s;}),[upd]);
  const doReissueRelease = useCallback((id:string, format:ReleaseFormat)=>upd(s=>{
    const entry = s.catalog.find(item => item.id === id);
    const era = getMarketEra(s.currentYear);
    if (!entry || entry.foldedInto || !era.formats.includes(format)) return s;
    if (s.pendingReissue) {
      s.pendingEvent = { msg:"A reissue is already in production. It will arrive next week.", type:"bad" };
      return s;
    }
    if (entry.reissuedEraIds?.includes(era.id)) {
      s.pendingEvent = { msg:"This release has already been reissued for the current era.", type:"bad" };
      return s;
    }
    const cost = getReleaseFormat(format).reissueCost;
    if (s.money < cost) {
      s.pendingEvent = { msg:`You need ${fmtMoney(cost)} to fund this reissue.`, type:"bad" };
      return s;
    }
    s.money -= cost;
    s.pendingReissue = { releaseId:id, format, eraId:era.id };
    s.log.unshift({ week:s.week, msg:`Prepared a ${getReleaseFormat(format).label} reissue of "${entry.title}" for the ${era.name}.`, type:"neutral" });
    s.pendingEvent = { msg:`Reissue in production. "${entry.title}" returns to market next week.`, type:"good" };
    return s;
  }),[upd]);
  const doScrubProject = useCallback(()=>upd(s=>{
    if (!s.project) return s;
    if(s.project.production){cancelBooking(s,s.project);refundProducer(s,s.project);s.project=null;return s}
    // Refund the upfront producer fee (studio fees were paid weekly, nothing to refund there).
    const p = s.project;
    const prod = PRODUCERS.find(pr => pr.id === p.producerId);
    const prodRefund = prod ? getProducerEffectiveCost(prod, s.producerWorkCounts) : 0;
    if (prodRefund > 0) s.money += prodRefund;
    s.project = null;
    if (prodRefund > 0) {
      s.pendingEvent = { msg:`Project scrapped. ${fmtMoney(prodRefund)} producer fee refunded.`, type:"good" };
    }
    return s;
  }),[upd]);

  // Grind
  const doGrind = useCallback((id:string)=>upd(s=>{
    const a=GRIND_ACTIONS.find(x=>x.id===id); if(!a) return s;
    if((s.cooldowns?.[a.id] ?? 0)>0){s.pendingEvent={msg:`${a.name} is on cooldown.`,type:"bad"};return s;}
    if(s.energy<a.e){s.pendingEvent={msg:"Not enough energy.",type:"bad"};return s;}
    if(a.mc&&s.money<a.mc){s.pendingEvent={msg:"Not enough money.",type:"bad"};return s;}
    s.energy-=a.e; if(a.mc)s.money-=a.mc; s.cooldowns[a.id]=a.cd;
    // ── #3 Burnout: heavy actions add fatigue beyond the energy cost ──
    // Anything 25+ energy is "real work" and contributes to burnout.
    if (a.e >= 25) {
      s.burnout = Math.min(100, (s.burnout ?? 0) + (a.e >= 35 ? 3 : 2));
    }
    const ef=a.eff; const msgs:string[]=[];
    if(ef.fame){const v=ef.fame*roll(0.7,1.4);s.fame=clamp(s.fame+v,0,100);msgs.push(`fame+${v.toFixed(1)}`);}
    if(ef.rep){const v=ef.rep*roll(0.7,1.4);s.rep=clamp(s.rep+v,0,100);msgs.push(`rep+${v.toFixed(1)}`);}
    if(ef.hype){const v=ef.hype*roll(0.7,1.3);s.hype=clamp(s.hype+v,0,100);msgs.push(`hype+${v.toFixed(1)}`);}
    if(ef.fans){const v=Math.floor(ef.fans*roll(0.5,1.6));s.fans+=v;msgs.push(`fans+${fmt(v)}`);}
    if(ef.money){const v=Math.floor(ef.money*roll(0.85,1.15));s.money+=v;msgs.push(`+${fmtMoney(v)}`);}
    if(ef.money_pct&&s.fans>0){const v=performanceActionIncome(s.fans,s.fame,ef.money_pct,roll(0.8,1.2),s.balanceProfile);s.money+=v;msgs.push(`+${fmtMoney(v)}`);}
    if(ef.satReduce){s.marketSaturation=Math.max(0,(s.marketSaturation??0)-ef.satReduce);msgs.push(`sat-${ef.satReduce}`);}
    if(!s.pendingEvent)s.pendingEvent={msg:`${a.name}: ${msgs.slice(0,3).join(" · ")}`,type:"norm"};
    s.log.unshift({week:s.week,msg:`${a.name}: ${msgs.join(", ")}`,type:"good"});
    return s;
  }),[upd]);

  // ── #3 Scene actions & perks ────────────────────────────────
  const doSceneAction = useCallback((action:SceneActionId, cityName:string, targetId:string)=>upd(s=>{
    const result = performSceneAction(s, action, cityName, targetId);
    if (!result.ok) {
      s.pendingEvent = { msg: result.reason ?? "That scene action isn't available.", type: "bad" };
      return s;
    }
    const gains: string[] = [];
    if (result.relationshipDelta) gains.push(`+${result.relationshipDelta} relationship`);
    if (result.standingDelta) gains.push(`+${result.standingDelta} standing`);
    if (result.repDelta) gains.push(`+${result.repDelta} rep`);
    if (result.fansDelta) gains.push(`+${fmt(result.fansDelta)} fans`);
    if (result.healthDelta) gains.push(`+${result.healthDelta} room health`);
    if (result.hypeDelta) gains.push(`+${result.hypeDelta} hype`);
    s.log.unshift({ week:s.week, msg:`${result.headline ?? "Worked the local scene"}${gains.length ? ` — ${gains.join(", ")}` : ""}.`, type:"good" });
    s.pendingEvent = { msg: result.headline ?? "Worked the local scene.", type:"gold" };
    return s;
  }),[upd]);

  const doClaimScenePerk = useCallback((cityName:string, perkId:string)=>upd(s=>{
    const result = claimScenePerk(s, cityName, perkId);
    if (!result.ok || !result.perk) {
      s.pendingEvent = { msg: result.reason ?? "That perk isn't available.", type:"bad" };
      return s;
    }
    const gains: string[] = [];
    if (result.money) gains.push(`+${fmtMoney(result.money)}`);
    if (result.fans) gains.push(`+${fmt(result.fans)} fans`);
    s.log.unshift({ week:s.week, msg:`Scene perk claimed: ${result.perk.label} in ${cityName.split(",")[0]}${gains.length ? ` — ${gains.join(", ")}` : ""}.`, type:"great" });
    s.pendingEvent = { msg: `${result.perk.label}: ${result.perk.description}`, type:"gold" };
    return s;
  }),[upd]);

  // Tour
  const doToggleTourCity = useCallback((cityName:string)=>upd(s=>{
    if (s.tourActive) { s.pendingEvent={msg:"Finish or abort the current tour before changing the route.",type:"bad"}; return s; }
    const city=CITIES.find(c=>c.name===cityName); if(!city) return s;
    const inQ=s.tourQueue.findIndex(q=>q.cityName===cityName);
    if(inQ>=0){s.tourQueue.splice(inQ,1);return s;}
    const v=city.venues.find(v=>v.tier===s.tourVenue)??city.venues[city.venues.length-1];
    if(!v)return s;
    const open = getBestOpenVenue(s, cityName, s.tourVenue);
    s.tourQueue.push({
      cityName,
      venueName: open?.name ?? v.name,
      venueCap: open?.cap ?? v.cap,
      venueCost: open?.cost ?? v.cost,
      venueTier: open?.tier ?? v.tier,
      travelCost: city.travelCost,
      region: city.region,
      genreMod: city.genreMod,
    });
    return s;
  }),[upd]);

  const doSetVenueTier = useCallback((tier:number)=>upd(s=>{
    if (!Number.isInteger(tier) || tier < 1 || s.tourActive) return s;
    s.tourVenue=tier;
    s.tourQueue=s.tourQueue.map(stop=>{
      const city=CITIES.find(c=>c.name===stop.cityName); if(!city) return stop;
      const v=city.venues.find(v=>v.tier===tier)??city.venues[city.venues.length-1];
      const open = getBestOpenVenue(s, stop.cityName, tier);
      return {...stop,venueName:open?.name ?? v.name,venueCap:open?.cap ?? v.cap,venueCost:open?.cost ?? v.cost,venueTier:open?.tier ?? v.tier};
    });
    return s;
  }),[upd]);

  const doSetTicketMult = useCallback((mult:number)=>upd(s=>{if(Number.isFinite(mult)) s.tourTicketMult=clamp(mult,0.5,2.5);return s;}),[upd]);

  const doEditRoute = useCallback((index:number,action:RouteEdit)=>upd(s=>{
    editRoute(s,index,action);
    return s;
  }),[upd]);

  /** Tour pace: 1–5 dates per week. Saved as a career preference and applied to a live route. */
  const doSetTourPace = useCallback((showsPerWeek:number)=>upd(s=>{
    if (!Number.isFinite(showsPerWeek)) return s;
    const pace = Math.max(1, Math.min(5, Math.round(showsPerWeek)));
    s.tourPace = pace;
    if (s.tourActive) s.tourActive.showsPerWeek = pace;
    return s;
  }),[upd]);

  const doStartTour = useCallback(()=>upd(s=>{
    if(s.tourActive){s.pendingEvent={msg:"A tour is already underway.",type:"bad"};return s;}
    if(!s.tourQueue.length) return s;
    const setlistIssue = getTourSetlistIssue(s);
    if (setlistIssue) { s.pendingEvent = { msg: setlistIssue, type: "bad" }; return s; }
    if(s.tourQueue.some(q=>q.extension&&!eligible(s,q.cityName))){
      s.pendingEvent={msg:"Second leg offer expired. Update the affected stops in Live → Markets.",type:"bad"};return s;
    }
    const booked=routeBookings(s);
    const usingMicroRoute = !!s.streetHustle?.microRouteReady && !s.streetHustle.microRouteUsed && s.tourQueue.length <= 3;
    const order=stockOrder(s);
    const upfront=dollars(booked.reduce((a,b)=>a+b.prepaid,0)+order.cost);
    if(s.money<upfront){s.pendingEvent={msg:`Need ${fmtMoney(upfront)} upfront.`,type:"bad"};return s;}
    s.money=roundCash(s.money-upfront);
    if(order.stock && s.finance){
      s.finance.stock=order.stock;
      s.finance.order=-1; // Carry inventory forward without reordering automatically.
    }
    if(s.tourQueue.some(q=>q.extension))delete s.encoreOffer;
    s.tourActive={results:[],shows:s.tourQueue.map((stop,i) => ({ ...stop,booking:booked[i] })),progress:0,ticketMult:s.tourTicketMult,demandDecayIndex:0,showsPerWeek:s.tourPace};
    // Stamp the number the player was shown. This is what the post-show log
    // compares against, so the receipt is honest even if the world drifts.
    const launchForecast = forecastRoute(s);
    launchForecast.stops.forEach((stop, index) => {
      if (s.tourActive?.shows[index]) {
        s.tourActive.shows[index].forecastFill = stop.fillPct;
        s.tourActive.shows[index].forecastLow = stop.lowPct;
        s.tourActive.shows[index].forecastHigh = stop.highPct;
      }
    });
    if (usingMicroRoute && s.streetHustle) { s.streetHustle.microRouteUsed = true; s.streetHustle.microRouteReady = false; }
    s.tourQueue=[];
    queueLabelMoment(s, "tour", `week ${s.week}`);
    s.log.unshift({week:s.week,msg:`Tour started: ${s.tourActive.shows.map(sh=>sh.cityName).join(" → ")}`,type:"good"});
    // Trigger tour intro cinematic when starting a tour
    s.pendingEvent={msg:usingMicroRoute ? "Micro Route launched — your street contacts covered the crew advance. End a week to play your first show." : "On the road! End a week to play your first show.",type:"great"};
    // Set flag to trigger tour intro - we'll need to handle this in GameScreen
    return s;
  }),[upd]);

  // Release Push — one weekly promotion decision shared by every release path.
  const doPromotionAction = useCallback((action:PromotionAction, trackIndex?:number)=>upd(s=>{
    queuePromotionAction(s, action, trackIndex);
    return s;
  }),[upd]);

  const doFocusPromotion = useCallback((releaseId:string)=>upd(s=>{
    focusPromotion(s, releaseId);
    return s;
  }),[upd]);

  const doStreetCircuit = useCallback((id:"tunnel"|"platform"|"patio")=>upd(s=>{
    const street = s.streetHustle;
    if (!street || street.graduated) return s;
    if (street.lastCircuitWeek === s.week || street.pendingPerformance) { s.pendingEvent={msg:"You have already booked a Street Circuit set this week.",type:"bad"}; return s; }
    const options = {
      tunnel: { id:"tunnel" as const, name:"Park Tunnel", income:55, fans:18, credibility:1, energy:10, burnout:0 },
      platform: { id:"platform" as const, name:"Subway Platform", income:80, fans:25, credibility:2, energy:18, burnout:1 },
      patio: { id:"patio" as const, name:"Late-night Patio", income:115, fans:30, credibility:2, energy:25, burnout:4 },
    };
    const performance = options[id];
    if (s.energy < performance.energy) { s.pendingEvent={msg:"Not enough energy for that Street Circuit set.",type:"bad"}; return s; }
    s.energy -= performance.energy;
    street.lastCircuitWeek = s.week;
    street.pendingPerformance = performance;
    s.pendingEvent={msg:`${performance.name} is booked. Tips and new listeners settle when you end the week.`,type:"gold"};
    return s;
  }),[upd]);

  const doSetStreetLodging = useCallback((lodging:"couch"|"room"|"motel")=>upd(s=>{
    if (!s.streetHustle || s.streetHustle.graduated) return s;
    s.streetHustle.lodging = lodging;
    s.pendingEvent={msg:`Lodging changed to ${lodging === "couch" ? "couch/crash pad" : lodging === "room" ? "weekly room" : "cheap motel"}. It applies when you end the week.`,type:"neutral"};
    return s;
  }),[upd]);

  // More
  const doTakeLoan = useCallback((id:string)=>upd(s=>{
    const offer = getLoanOffer(id);
    if (!offer) return s;
    const eligibility = getLoanEligibility(s, offer);
    if (!eligibility.eligible) {
      s.pendingEvent = { msg: eligibility.reason, type: "bad" };
      return s;
    }
    s.activeLoan = createLoan(offer, s.week);
    s.money += offer.principal;
    s.log.unshift({ week:s.week, msg:`Loan accepted: ${offer.lenderName} advanced ${fmtMoney(offer.principal)}. ${fmtMoney(offer.weeklyPayment)}/wk due for ${offer.termWeeks} weeks.`, type:"neutral" });
    s.pendingEvent = { msg:`${offer.lenderName} funded your career with ${fmtMoney(offer.principal)}. Read the Finance tab for repayment terms.`, type:"gold" };
    return s;
  }),[upd]);

  const doPayOffLoan = useCallback(()=>upd(s=>{
    const loan = s.activeLoan;
    if (!loan) return s;
    if (s.money < loan.remainingBalance) {
      s.pendingEvent = { msg:`You need ${fmtMoney(loan.remainingBalance - s.money)} more to pay off ${loan.lenderName}.`, type:"bad" };
      return s;
    }
    payOffLoanEarly(s);
    s.log.unshift({ week:s.week, msg:`Paid off the ${loan.lenderName} loan early.`, type:"great" });
    return s;
  }),[upd]);

  const doSignBrandDeal = useCallback((id:string,premium=false)=>upd(s=>{
    const b=sponsorQuote(s,id,premium);
    if(!b){s.pendingEvent={msg:"That sponsor is unavailable. Check your current offers.",type:"bad"};return s;}
    s.activeBrandDeals.push({id:b.id,name:b.name,weeklyIncome:b.weeklyIncome,weeksLeft:b.duration,energyCost:s.career?(premium?6:2):0});
    if(b.rep)s.rep=clamp(s.rep+Math.floor(b.rep*0.5),0,100); if(b.famePerk)s.fame=clamp(s.fame+Math.floor(b.famePerk*0.5),0,100);
    const selloutHit = getBrandDealSellout(id);
    if (selloutHit > 0) s.selloutScore = Math.min(100, (s.selloutScore || 0) + selloutHit);
    s.log.unshift({week:s.week,msg:`Brand deal: ${b.name} — ${fmtMoney(b.weeklyIncome)}/wk${selloutHit > 0 ? ` · +${selloutHit} sellout` : ""}`,type:"good"});
    s.pendingEvent={msg:`Signed with ${b.name}!${selloutHit > 0 ? " Authenticity taking a hit." : ""}`,type:"gold"};
    return s;
  }),[upd]);

  // Accept / reject a queued label offer. Accepting locks in the contract & pays the advance.
  const doAcceptLabelOffer = useCallback((labelId:string)=>upd(s=>{
    if (s.currentLabel) { s.pendingEvent={msg:"End the current label contract before signing another.",type:"bad"}; return s; }
    const offer = s.pendingLabelOffers.find(o => o.labelId === labelId);
    if (!offer) return s;
    const L = getLabel(labelId);
    if (!L) return s;
    const legalFee=s.finance?.lawyer ? roundCash(offer.advance*.05) : 0;
    if(s.finance) s.finance.weekly.fees+=cents(legalFee);
    s.money += offer.advance-legalFee;
    s.fame = clamp(s.fame + (s.career?2:10), 0, 100);
    s.currentLabel = {
      labelId: L.id, name: L.name, exec: L.exec, type: L.type,
      terms:offer.terms,
      advance: offer.advance, advanceRecouped: 0,
      recordingFund: offer.recordingFund, recordingFundUsed: 0,
      royaltyRate: offer.royaltyRate, recoupRate: offer.recoupRate,
      streamingCut: offer.streamingCut, tourGrossCut: offer.tourGrossCut,
      merchCut: offer.merchCut, syncCut: offer.syncCut, publishingCut: offer.publishingCut,
      marketingCommitment: offer.marketingCommitment, marketingBoost: offer.marketingBoost, marketingSpendYTD: 0,
      albumsCommitted: offer.albumsCommitted, albumsDelivered: 0,
      optionsRemaining: offer.options, optionWeeks: offer.optionWeeks,
      weeksLeft: offer.termWeeks, totalWeeks: offer.termWeeks, signedAtWeek: s.week, lastCheckinWeek: s.week,
      deliveryDeadlineWeek: s.week + Math.max(12, Math.floor(offer.termWeeks / Math.max(1, offer.albumsCommitted))),
      deliveryStatus: "good", deliveryExtensions: 0, fundingFrozen: false,
      approvalStrikes: 0, campaignFrozen: false,
      aRTrust: 55, relationshipMood: "neutral", relationshipHistory: [], completedMomentIds: [], releaseSupportBoost: 0,
      crossCollateralization: offer.crossCollateralization,
      controlledComposition: offer.controlledComposition,
      controlledCompositionCap: offer.controlledCompositionCap,
      suspensionRights: offer.suspensionRights, keyPersonClause: offer.keyPersonClause,
      creativeControl: offer.creativeControl, approvalRights: [...offer.approvalRights],
      isRecouped: false, perks: [...(L.perks ?? [])],
    };
    s.labelSigned = true;
    s.pendingLabelOffers = [];
    s.log.unshift({week:s.week,msg:`Signed with ${L.name}! ${fmtMoney(offer.advance)} advance.${legalFee?" Legal fee "+fmtMoney(legalFee):""}`,type:"great"});
    // Build signing presentation
    const typeColor: Record<string,string> = {
      major:"#c0442c", americana:"#d4a820", indie:"#6a8d5a", boutique:"#a47bb8", specialty:"#5a8da8",
    };
    const signing: SigningPresentation = {
      kind: "label",
      name: L.name,
      exec: L.exec,
      city: L.city,
      accentColor: typeColor[L.type] ?? "#d4a820",
      advance: offer.advance-legalFee,
      terms: [
        { label: "Master cut", value: Math.round(offer.streamingCut * 100) + "%", isGood: false },
        { label: "Tour cut", value: Math.round(offer.tourGrossCut * 100) + "% " + (offer.terms?.basis??"of profit"), isGood: false },
        { label: "Marketing boost", value: "×" + offer.marketingBoost.toFixed(2), isGood: true },
        { label: "Contract length", value: offer.termWeeks + " wk", isGood: true },
      ],
      perks: L.perks,
      quote: L.pitch,
      week: s.week,
    };
    s.signingPresentation = signing;
    return s;
  }),[upd]);

  const doCounterLabelOffer = useCallback((labelId:string, focus:LabelCounterFocus)=>upd(s=>{
    const offer = s.pendingLabelOffers.find(o => o.labelId === labelId);
    if (!offer) return s;
    const result = counterLabelOffer(offer, s, focus);
    s.pendingLabelOffers = s.pendingLabelOffers.map(o => o.labelId === labelId ? result.offer : o);
    s.pendingEvent = { msg: result.message, type: result.accepted ? "good" : "bad" };
    s.log.unshift({ week:s.week, msg:result.message, type: result.accepted ? "good" : "bad" });
    return s;
  }),[upd]);

  const doDismissLabelOffers = useCallback(()=>upd(s=>{
    if (s.pendingLabelOffers.length) {
      s.log.unshift({week:s.week,msg:"Walked away from label offers.",type:"neutral"});
    }
    s.pendingLabelOffers = [];
    return s;
  }),[upd]);

  const doResolveLabelMoment = useCallback((choiceIndex: number) => upd(s => {
    const moment = s.pendingLabelMoment;
    const choice = moment?.choices[choiceIndex];
    if (!moment || !choice) return s;
    applyLabelMomentChoice(s, choice);
    return s;
  }), [upd]);

  // Accept / reject a queued manager offer.
  const doAcceptManagerOffer = useCallback((managerId:string,incentive=false)=>upd(s=>{
    if (s.currentManager) { s.pendingEvent={msg:"Part ways with the current manager before signing another.",type:"bad"}; return s; }
    const pending = s.pendingManagerOffers.find(o => o.managerId === managerId);
    if (!pending) return s;
    const offer=managerTerms(s,pending,incentive);
    const M = getManager(managerId);
    if (!M) return s;
    s.currentManager = {
      managerId: M.id, name: M.name,
      weeklyFee: offer.weeklyFee, showRevPct: offer.showRevPct,
      brandDealBoost: offer.brandDealBoost, repPerWeek: offer.repPerWeek,
      signedAtWeek: s.week,
    };
    s.hasManager = true;
    s.rep = clamp(s.rep + (s.career?1:5), 0, 100);
    s.pendingManagerOffers = [];
    s.log.unshift({week:s.week,msg:`Signed with ${M.name} as manager.`,type:"great"});
    // Build signing presentation
    const mgrTypeColor: Record<string,string> = {
      old_school:"#8a6d3a", boutique:"#a47bb8", aggressive:"#c0442c", legend:"#d4a820",
    };
    const terms = [
      { label: "Weekly retainer", value: fmtMoney(offer.weeklyFee) + "/wk", isGood: false },
      { label: s.finance?"Management commission":"Show net bonus", value: (s.finance?"":"+") + Math.round(offer.showRevPct * 100) + "%", isGood: !s.finance },
    ];
    if (offer.brandDealBoost > 1) terms.push({ label: "Brand deal boost", value: "+" + Math.round((offer.brandDealBoost - 1) * 100) + "%", isGood: true });
    if (offer.repPerWeek > 0) terms.push({ label: "Rep accrual", value: "+" + offer.repPerWeek.toFixed(2) + "/wk", isGood: true });
    const signing: SigningPresentation = {
      kind: "manager",
      name: M.name,
      city: M.city,
      accentColor: mgrTypeColor[M.type] ?? "#6a8d5a",
      weeklyFee: offer.weeklyFee,
      terms,
      perks: M.perks,
      quote: M.pitch,
      week: s.week,
    };
    s.signingPresentation = signing;
    return s;
  }),[upd]);

  const doDismissManagerOffers = useCallback(()=>upd(s=>{
    if (s.pendingManagerOffers.length) {
      s.log.unshift({week:s.week,msg:"Walked away from manager offers.",type:"neutral"});
    }
    s.pendingManagerOffers = [];
    return s;
  }),[upd]);

  // ── FEATURE REQUESTS ─────────────────────────────────────────
  // Accept an inbound feature request: pay the cost in energy, collect the fee,
  // gain fame/rep/fans, log a guest credit, and bump the relationship counter
  // (which discounts THEIR fee on YOUR future tracks).
  const doAcceptFeatureRequest = useCallback((featureId:string)=>upd(s=>{
    if (!s.pendingFeatureRequests?.length) return s;
    const req = s.pendingFeatureRequests.find(r => r.featureId === featureId);
    if (!req) return s;
    const f = getFeature(featureId);
    if (!f) return s;
    if (s.energy < 10) {
      s.pendingEvent = { msg:"Need at least 10 energy to lay down a guest verse.", type:"bad" };
      return s;
    }
    s.energy -= 10;
    const featureNet=commission(s,req.fee);
    s.money += featureNet;
    s.totalEarned += featureNet;
    s.fame = clamp(s.fame + req.fameBonus, 0, 100);
    s.rep  = clamp(s.rep  + req.repBonus,  0, 100);
    s.fans += req.fanBonus;
    if (!s.guestCredits) s.guestCredits = [];
    s.guestCredits.unshift({
      featureId, artistName:f.name, trackTitle:req.trackTitle,
      week:s.week, fee:req.fee, themeId:req.themeId,
    });
    if (s.guestCredits.length > 24) s.guestCredits.length = 24;
    if (!s.featureWorkCounts) s.featureWorkCounts = {};
    s.featureWorkCounts[featureId] = (s.featureWorkCounts[featureId] ?? 0) + 1;
    s.log.unshift({
      week:s.week,
      msg:`Guested on ${f.name}'s "${req.trackTitle}" — ${fmtMoney(req.fee)}, +${req.fameBonus} fame.`,
      type:"good",
    });
    s.pendingFeatureRequests = [];
    s.cooldowns["feat_req"] = 8; // earned a longer breather after collaborating
    s.pendingEvent = {
      msg:`Featured on ${f.name}'s track! +${fmtMoney(req.fee)}, +${req.fameBonus} fame, +${fmt(req.fanBonus)} fans.`,
      type:"gold",
    };
    return s;
  }),[upd]);

  const doDismissFeatureRequests = useCallback(()=>upd(s=>{
    if (s.pendingFeatureRequests?.length) {
      const r = s.pendingFeatureRequests[0];
      const f = getFeature(r.featureId);
      s.log.unshift({ week:s.week, msg:`Passed on a feature offer from ${f?.name ?? "an artist"}.`, type:"neutral" });
    }
    s.pendingFeatureRequests = [];
    return s;
  }),[upd]);

  // Drop your current contracts. Breaking a label deal carries a rep penalty
  // AND blocks new label pitches for a long cooldown to prevent advance-farming.
  const doDropLabel = useCallback(()=>upd(s=>{
    if (!s.currentLabel) return s;
    s.log.unshift({week:s.week,msg:`Dropped from ${s.currentLabel.name}. -5 rep. Word travels fast.`,type:"bad"});
    s.rep = clamp(s.rep - 5, 0, 100);
    s.currentLabel = null;
    s.labelSigned = false;
    addIdentityScore(s, "independent_spirit", 4);
    // 26-week (~6 month) industry-wide cooldown — labels talk to each other.
    s.cooldowns["net_label"] = 26;
    return s;
  }),[upd]);

  const doDropManager = useCallback(()=>upd(s=>{
    if (!s.currentManager) return s;
    s.log.unshift({week:s.week,msg:`Parted ways with ${s.currentManager.name}.`,type:"neutral"});
    s.currentManager = null;
    s.hasManager = false;
    return s;
  }),[upd]);

  const doCloseReleasePresentation = useCallback(()=>upd(s=>{
    s.releasePresentation = null;
    return s;
  }),[upd]);

  const doCloseTourWrapPresentation = useCallback(()=>upd(s=>{
    s.tourWrapPresentation = null;
    return s;
  }),[upd]);

  const doCloseSigningPresentation = useCallback(()=>upd(s=>{
    s.signingPresentation = null;
    return s;
  }),[upd]);

  const doRow=useCallback((action:RowAction)=>upd(s=>{
    if(!rowAction(s,action))s.pendingEvent={msg:"That Music Row action is unavailable. Check your calendar, energy and cash.",type:"bad"};
    return s;
  }),[upd]);
  const doMarket=useCallback((action:MarketAction)=>upd(s=>{
    if(!marketAction(s,action))s.pendingEvent={msg:"That offer or recording is unavailable. Check the route and your catalog.",type:"bad"};
    return s;
  }),[upd]);
  const doWealth=useCallback((action:WealthAction)=>upd(s=>{
    if(!transactWealth(s,action))s.pendingEvent={msg:"That purchase or schedule is no longer available. Check your cash and studio bookings.",type:"bad"};
    return s;
  }),[upd]);
  const doPressEdition=useCallback((order:PressOrder)=>upd(s=>{
    pressEdition(s,order);
    return s;
  }),[upd]);
  const doAwardAction=useCallback((action:AwardAction)=>upd(s=>{
    awardAction(s,action);
    return s;
  }),[upd]);
  const doCloseAwardPresentation = useCallback(()=>upd(s=>{
    s.awardPresentation = null;
    return s;
  }),[upd]);

  const doCloseMilestonePresentation = useCallback(()=>upd(s=>{
    s.milestonePresentation = null;
    return s;
  }),[upd]);

  const doCloseSignaturePresentation = useCallback(()=>upd(s=>{
    s.signaturePresentation = null;
    return s;
  }),[upd]);


  // ── PUBLISHING ───────────────────────────────────────────
  const doAcceptPublishingOffer = useCallback((id:string)=>upd(s=>{
    if (s.currentPublishing) { s.pendingEvent={msg:"Wait for the current publishing deal to end before signing another.",type:"bad"}; return s; }
    const offer = s.pendingPublishingOffers.find(o => o.id === id);
    if (!offer) return s;
    const legalFee=s.finance?.lawyer ? roundCash(offer.advance*.05) : 0;
    if(s.finance) s.finance.weekly.fees+=cents(legalFee);
    s.money += offer.advance-legalFee;
    s.currentPublishing = {
      id: offer.id,
      publisherName: offer.publisherName,
      type: offer.type,
      advance: offer.advance,
      advanceRecouped: 0,
      artistSplit: offer.artistSplit,
      termWeeks: offer.termWeeks,
      weeksLeft: offer.termWeeks,
      isRecouped: offer.advance === 0,
      signedAtWeek: s.week,
    };
    s.pendingPublishingOffers = [];
    s.log.unshift({week:s.week,msg:`Signed publishing deal with ${offer.publisherName}! ${offer.type === "admin" ? "Copyright retained." : offer.type === "co_pub" ? "50/50 split." : "Catalog assigned."} ${fmtMoney(offer.advance)} advance.${legalFee?" Legal fee "+fmtMoney(legalFee):""}`,type:"great"});
    s.pendingEvent = {msg:`Publishing deal signed: ${offer.publisherName}`,type:"gold"};
    return s;
  }),[upd]);

  const doDismissPublishingOffers = useCallback(()=>upd(s=>{
    if (s.pendingPublishingOffers?.length) {
      s.log.unshift({week:s.week,msg:"Passed on publishing offers.",type:"neutral"});
    }
    s.pendingPublishingOffers = [];
    return s;
  }),[upd]);

  // ── SYNC LICENSING ───────────────────────────────────────
  const doAcceptSyncOffer = useCallback((id:string)=>upd(s=>{
    const offer = s.pendingSyncOffers.find(o => o.id === id);
    if (!offer) return s;
    const payout = syncPayoutFor(offer, s.currentLabel);
    const syncNet=commission(s,payout.artistNet);
    s.money+=syncNet;s.totalEarned+=syncNet;
    s.fame = clamp(s.fame + offer.fameBonus, 0, 100);
    s.rep = clamp(s.rep + offer.repBonus, 0, 100);
    s.selloutScore = Math.min(100, (s.selloutScore || 0) + offer.selloutHit);
    s.pendingSyncOffers = s.pendingSyncOffers.filter(o => o.id !== id);
    const cutNote = payout.labelShare > 0 ? ` after ${fmtMoney(payout.labelShare)} label cut` : "";
    s.log.unshift({
      week:s.week,
      msg:`Sync deal: "${offer.songTitle}" in ${offer.showName} — ${fmtMoney(syncNet)}${cutNote}${offer.showType === "embarrassing" ? " · Some fans are questioning it." : ""}`,
      type: offer.showType === "embarrassing" ? "bad" : "good"
    });
    s.pendingEvent = {
      msg:`${offer.showName} sync: ${fmtMoney(payout.artistNet)}${cutNote}${offer.showType === "embarrassing" ? " · Cred took a hit" : ""}`,
      type: offer.showType === "embarrassing" ? "bad" : "gold"
    };
    collectLabelShare(s, payout.labelShare);
    return s;
  }),[upd]);

  const doDismissSyncOffers = useCallback(()=>upd(s=>{
    if (s.pendingSyncOffers?.length) {
      s.log.unshift({ week:s.week, msg:"Passed on sync offers.", type:"neutral" });
    }
    s.pendingSyncOffers = [];
    return s;
  }),[upd]);

  // ── Setlist Builder ──
  const doSetSetlist = useCallback((config: SetlistConfig) => upd(s => saveSetlist(s, config)), [upd]);

  // ── Opening Act Offers ──
  const doAcceptOpeningAct = useCallback((offerId: string) => upd(s => {
    const offer = s.pendingOpeningActOffers.find(o => o.id === offerId);
    if (!offer) return s;
    if (s.tourActive) {
      s.pendingEvent = { msg: "Can't take an opening act while on your own tour.", type: "bad" };
      return s;
    }
    if (s.activeOpeningAct) {
      s.pendingEvent = { msg: "Finish the current opening-act run before accepting another.", type: "bad" };
      return s;
    }
    s.activeOpeningAct = offer;
    s.openingActProgress = 0;
    s.pendingOpeningActOffers = [];
    s.log.unshift({ week: s.week, msg: `Accepted opening act for ${offer.headlinerName}: ${offer.showsCount} shows`, type: "good" });
    s.pendingEvent = { msg: `Opening for ${offer.headlinerName}! Low pay, massive exposure.`, type: "great" };
    return s;
  }), [upd]);

  const doDismissOpeningActOffers = useCallback(() => upd(s => {
    if (s.pendingOpeningActOffers.length) {
      s.log.unshift({ week: s.week, msg: "Passed on opening act offers.", type: "neutral" });
    }
    s.pendingOpeningActOffers = [];
    return s;
  }), [upd]);

  // ── Festival Offers ──
  const doAcceptFestival = useCallback((festivalId: string) => upd(s => {
    const offer = s.pendingFestivalOffers.find(f => f.festivalId === festivalId);
    if (!offer) return s;
    if (!s.festivalBookings) s.festivalBookings = [];
    if (s.festivalBookings.some(booking => booking.festivalId === festivalId && !booking.completed)) {
      s.pendingEvent = { msg: "That festival is already booked.", type: "bad" };
      return s;
    }
    s.festivalBookings.push({ ...offer, completed: false });
    s.pendingFestivalOffers = s.pendingFestivalOffers.filter(f => f.festivalId !== festivalId);
    s.log.unshift({ week: s.week, msg: `Booked ${offer.festivalName}! Performing week ${offer.performanceWeek}.`, type: "great" });
    s.pendingEvent = { msg: `Festival locked: ${offer.festivalName} on the ${offer.stage} stage!`, type: "gold" };
    return s;
  }), [upd]);

  const doDismissFestivalOffers = useCallback(() => upd(s => {
    if (s.pendingFestivalOffers.length) {
      s.log.unshift({ week: s.week, msg: "Passed on festival offers.", type: "neutral" });
    }
    s.pendingFestivalOffers = [];
    return s;
  }), [upd]);


  // ── #3 Burnout: Vacation action ─────────────────────────
  // A real reset — clears most burnout, restores energy, but costs cash + time
  // off (cooldown gates spam-vacationing). Strong but not free.
  const doTakeVacation = useCallback(()=>upd(s=>{
    if ((s.vacationCooldown ?? 0) > 0) {
      s.pendingEvent = { msg:`You've vacationed recently. ${s.vacationCooldown}wk cooldown.`, type:"bad" };
      return s;
    }
    const cost = 2200;
    if (s.money < cost) {
      s.pendingEvent = { msg:`Need ${fmtMoney(cost)} for a real getaway.`, type:"bad" };
      return s;
    }
    s.money -= cost;
    const before = s.burnout ?? 0;
    s.burnout = Math.max(0, before - 45);
    s.energy  = clamp(s.energy + 35, 0, 100);
    s.vacationCooldown = 8;
    s.log.unshift({ week:s.week, msg:`Took a week off. Burnout ${before.toFixed(0)}→${s.burnout.toFixed(0)}. -${fmtMoney(cost)}.`, type:"good" });
    s.pendingEvent = { msg:"You took a real break. The studio can wait.", type:"great" };
    return s;
  }),[upd]);

  // ── #5 Story Arcs: resolve a pending choice ─────────────
  // Apply the choice's immediate effect, push the choice into the path, then
  // either advance to the next step (with its delay) or mark the arc complete.
  const doResolveStory = useCallback((id:string,index:number)=>upd(s=>resolveStory(s,id,index)),[upd]);
  const doResolveArcChoice = useCallback((arcId:string, choiceIdx:number)=>upd(s=>{
    if (!s.pendingArcChoice || s.pendingArcChoice.arcId !== arcId) return s;
    const arc = getStoryArc(arcId);
    if (!arc) { s.pendingArcChoice = null; return s; }
    const inst = (s.activeArcs ?? []).find(a => a.arcId === arcId);
    if (!inst) { s.pendingArcChoice = null; return s; }
    const step = arc.steps[inst.currentStep];
    if (!step) { s.pendingArcChoice = null; inst.currentStep = -1; return s; }
    const choice = step.choices[choiceIdx];
    if (!choice || (choice.req?.money && choice.req.money>s.money)) return s;

    // If the choice carries an inline roll (e.g. lawsuit verdict), resolve it
    // now and merge the rolled effect into the base effect before applying.
    let appliedEffect: ScenarioEffect = { ...(choice.effect ?? {}) };
    let appliedResult: string = choice.result;
    if (choice.roll) {
      const success = Math.random() < choice.roll.chance;
      appliedEffect = { ...appliedEffect, ...(success ? choice.roll.onSuccess : choice.roll.onFail) };
      appliedResult = success ? choice.roll.successResult : choice.roll.failResult;
    }

    // Apply the immediate one-shot effect.
    const e = appliedEffect;
    if (e.money) {
      s.money += e.money;
      if (e.money > 0) s.totalEarned += e.money;
    }
    if (e.fans)        s.fans  = Math.max(0, s.fans + e.fans);
    if (e.fame)        s.fame  = clamp(s.fame  + e.fame, 0, 100);
    if (e.rep)         s.rep   = clamp(s.rep   + e.rep,  0, 100);
    if (e.energy)      s.energy= clamp(s.energy+ e.energy, 0, 100);
    if (e.hype)        s.hype  = clamp(s.hype  + e.hype, 0, 100);
    if (e.burnout)     s.burnout = clamp((s.burnout ?? 0) + e.burnout, 0, 100);
    if (e.qualityBase) s.qualityBase = Math.max(20, s.qualityBase + e.qualityBase);
    if (e.superfans)   s.superfans = Math.max(0, Math.min(s.fans, (s.superfans ?? 0) + e.superfans));
    if (e.saturation)  s.marketSaturation = Math.min(100, Math.max(0, (s.marketSaturation ?? 0) + e.saturation));

    // ArcChoice has no id field — record by index for the run history.
    remember(s,arcId,step.title,choice.label,appliedResult,storyPhoto(arcId,s.currentYear));
    inst.choicePath.push(`${inst.currentStep}:${choiceIdx}`);
    s.pendingArcChoice = null;

    // One-shot stories color the log by how the night actually went.
    const netVal = (e.money ?? 0) * 0.001 + (e.fans ?? 0) * 0.01 + (e.fame ?? 0) + (e.rep ?? 0);
    const storyType: "good"|"bad"|"great"|"neutral" = !arc.repeatable
      ? "neutral"
      : netVal > 5 ? "great" : netVal > 0 ? "good" : netVal < -3 ? "bad" : "neutral";

    // Advance the arc — either next step (with delay) or finish.
    if (choice.nextStep === -1 || choice.nextStep === undefined) {
      inst.currentStep = -1;
      if (!arc.repeatable) s.completedArcs = [...(s.completedArcs ?? []), arcId];
      s.log.unshift({ week:s.week, msg: arc.repeatable ? `${arc.title}: ${appliedResult}` : `Chapter closed: ${arc.title}. ${appliedResult}`, type: storyType });
    } else {
      const nextIdx = choice.nextStep;
      const nextStep = arc.steps[nextIdx];
      if (!nextStep) {
        inst.currentStep = -1;
        if (!arc.repeatable) s.completedArcs = [...(s.completedArcs ?? []), arcId];
      } else {
        inst.currentStep = nextIdx;
        inst.fireOnWeek = s.week + (nextStep.delay ?? 1);
        s.log.unshift({ week:s.week, msg:`${arc.title}: ${appliedResult}`, type:"neutral" });
      }
    }
    s.pendingEvent = { msg: appliedResult, type: storyType };
    return s;
  }),[upd]);

  const doSignLabel = useCallback(()=>upd(s=>{
    const adv=(s as any)._pendingLabelAdvance??30000;
    s.money+=adv; s.labelSigned=true; s.fame=clamp(s.fame+5,0,100);
    delete (s as any)._pendingLabelAdvance; s.modal=null;
    s.pendingEvent={msg:`Label signed! ${fmtMoney(adv)} advance.`,type:"gold"};
    return s;
  }),[upd]);

  const doTakeStudioBreak = useCallback(()=>upd(s=>{
    if (!s.project || s.project.weeksLeft === 0) return s;
    s.project.studioBreakThisWeek = true;
    s.project.pushThroughThisWeek = false;
    return s;
  }),[upd]);

  const doPushThrough = useCallback(()=>upd(s=>{
    if (!s.project || s.project.weeksLeft === 0) return s;
    s.project.pushThroughThisWeek = true;
    s.project.studioBreakThisWeek = false;
    return s;
  }),[upd]);

  const doCancelStudioChoice = useCallback(()=>upd(s=>{
    if (!s.project) return s;
    s.project.studioBreakThisWeek = false;
    s.project.pushThroughThisWeek = false;
    return s;
  }),[upd]);

  const doAbortTour = useCallback(()=>upd(s=>{
    if (!s.tourActive) return s;
    const remaining = s.tourActive.shows.length - s.tourActive.progress;
    if (remaining === 0) { s.tourActive = null; return s; }
    // Rep penalty scales with how many shows you bail on.
    const repPenalty = Math.min(12, 2 + remaining * 2);
    s.rep = clamp(s.rep - repPenalty, 0, 100);
    // Cutting the road short means real rest — meaningful burnout + energy recovery.
    s.burnout = clamp((s.burnout ?? 0) - 20, 0, 100);
    s.energy = clamp(s.energy + 15, 0, 100);
    forfeit(s,remaining,true);
    finalizeTourIfComplete(s);
    s.log.unshift({ week: s.week, msg: `Pulled off the road. ${remaining} show${remaining===1?"":"s"} cancelled. -${repPenalty} rep. Got some rest.`, type: "bad" });
    s.pendingEvent = { msg: `Tour ended early — ${remaining} show${remaining===1?"":"s"} cut. -${repPenalty} rep.`, type: "bad" };
    return s;
  }), [upd]);

  const doSwitchGenre = useCallback((genre:Genre)=>upd(s=>{
    if (genre === s.genre) { s.pendingEvent={msg:`You're already making ${genre} music.`,type:"neutral"}; return s; }
    s.genre=genre; s.rep=clamp(s.rep-10,0,100);
    // Superfans signed up for who you were. A pivot loses ~25% of them.
    const sfLost = Math.floor((s.superfans ?? 0) * 0.25);
    if (sfLost > 0) {
      s.superfans = Math.max(0, (s.superfans ?? 0) - sfLost);
      s.fans = Math.max(0, s.fans - sfLost);
    }
    const lostNote = sfLost > 0 ? ` -${fmt(sfLost)} superfans walked.` : "";
    addIdentityScore(s, "crossover_act", 4);
    s.pendingEvent={msg:`Now making ${genre} music. -10 rep.${lostNote}`,type:"bad"};
    return s;
  }),[upd]);

  return {
    state, setSpotlightSong, configureShow, perform, closeShow, hasSave, saveIssue, restoreBackup, dismissSaveIssue, advance:doAdvance, doDismissEvent, doResolveTourAftercare, dismissModal, dismissNewspaper, openArchivedNewspaper, doResolveNewspaperResponse,
    doCloseReleasePresentation,
    doFinancialChoice,
    goToMenu, goToSetup, beginNewCareer, loadGame, clearSave, startNewGame,
    doStartProject, doUpdateProject, doAddTrack, doRemoveTrack, doConfigureTrackStage, doChooseTrackOrigin,
    changeSession,doStudioGear, doFinishProject, doReleaseProject, prepareSingle, cancelLaunch, doSubmitLabelRelease, doReviseLabelSubmission, doDeleteUnreleased, doReissueRelease, doScrubProject,
    doGrind, doSceneAction, doClaimScenePerk, doStreetCircuit, doSetStreetLodging, doToggleTourCity, doSetVenueTier, doSetTicketMult, doSetTourPace, doStartTour, doEditRoute,
    doPromotionAction, doFocusPromotion,
    doTakeLoan, doPayOffLoan, doSignBrandDeal, doSignLabel, doSwitchGenre,
    doAcceptLabelOffer, doCounterLabelOffer, doDismissLabelOffers, doAcceptManagerOffer, doDismissManagerOffers,
    doResolveLabelMoment,
    doAcceptFeatureRequest, doDismissFeatureRequests,
    doDropLabel, doDropManager,
    doTakeVacation, doResolveStory, doResolveArcChoice, doAbortTour, closeBroadcast,
    doAutoGenerateTracks,
    doTakeStudioBreak, doPushThrough, doCancelStudioChoice,
    doCloseTourWrapPresentation, doCloseSigningPresentation,
    doMarket, doPlan, doRow, doWealth, doPressEdition, doAwardAction, doCloseAwardPresentation, doCloseMilestonePresentation, doCloseSignaturePresentation,
    doSetSetlist,
    doAcceptOpeningAct, doDismissOpeningActOffers,
    doAcceptFestival, doDismissFestivalOffers,
    doAcceptPublishingOffer, doDismissPublishingOffers,
    doAcceptSyncOffer, doDismissSyncOffers,
  };
}

/** Public, type-only contract between the state hook and the primary game UI. */
export type GameController = ReturnType<typeof useGameState>;

export function shiftRelease(s:GameState,id:string,week:number){
  const c=calendar(s);
  const old=c.launches.find(l=>l.id===id);
  if(!old||!Number.isInteger(week)||week<=s.week||week>s.week+horizon||old.week===week)return s;
  const previous=c.launches;
  const moved={...old,week};
  c.launches=previous.filter(l=>l!==old);
  requestLaunch(s,moved);
  if(!c.launches.includes(moved))c.launches=previous;
  else c.reminders=c.reminders?.map(k=>k===old.week+":release:"+id?week+":release:"+id:k);
  return s;
}

export function requestLaunch(s:GameState,plan:Launch){
  const {week,id}=plan;
  const project=s.unreleased.find(p=>p.id===id);
  if(!project||!project.tracks[plan.lead]||!Number.isInteger(week)||week<s.week)return s;
  const forecast=outlook(s,project.type,week,id);
  const c=calendar(s);
  const failure= (msg:string)=>{
    s.pendingEvent={msg,type:"bad"};
    return s;
  };
  if(forecast.reason)return failure(forecast.reason);
  if(c.launches.some(l=>l.id===id))return failure("Cancel the existing date first.");
  if(project.type==="Single" && project.tracks[0].recordingId && s.catalog.some(r=>r.tracks.some(t=>t.recordingId===project.tracks[0].recordingId)))
    return failure("Already released. Promote the track from its album.");
  if(project.type==="Single" && c.launches.some(l=>l.week<=week && s.unreleased.some(p=>p.id===l.id && p.type==="Album" && p.tracks.some(t=>t.recordingId && t.recordingId===project.tracks[0].recordingId))))
    return failure("Book this single before its album.");
  if(week===s.week)return launchRecord(s,plan);
  if(s.currentLabel && labelRequiresReleaseApproval(s.currentLabel)){
    const sub=s.pendingLabelSubmission;
    if(!sub||sub.projectId!==id||!(sub.status==="approved"||plan.override&&sub.status==="held"))return failure("Get label approval before booking a release.");
  }
  const year=1990+Math.floor((week-1)/52);
  if(plan.format&&!getMarketEra(year).formats.includes(plan.format))return failure("Choose a format available in the release year.");
  c.launches.push(plan);
  c.launches.sort((a,b)=>a.week-b.week);
  const msg=project.title+" announced for week "+week+".";
  s.log.unshift({week:s.week,msg,type:"good"});
  s.pendingEvent={msg,type:"good"};
  return s;
}

function launchRecord(s:GameState,{id,lead:leadTrackIndex,allocation:campaign,override:approvalOverride=false,format:releaseFormat}:Launch){
    const idx=s.unreleased.findIndex(p=>p.id===id); if(idx<0) return s;
    const p=s.unreleased[idx];
    if (s.activePromotion?.pendingAction) {
      s.pendingEvent = { msg:`Resolve this week's push for "${s.activePromotion.releaseTitle}" before launching a new release.`, type:"bad" };
      return s;
    }
    if (leadTrackIndex === undefined || !p.tracks[leadTrackIndex]) {
      s.pendingEvent = { msg: "Choose a lead single before releasing.", type: "bad" };
      return s;
    }
    const label = s.currentLabel;
    const submission = s.pendingLabelSubmission;
    const era = getMarketEra(s.currentYear);
    const format = releaseFormat ?? submission?.releaseFormat ?? (era.formats.includes("streaming") ? "streaming" : era.formats.includes("cd") ? "cd" : era.formats[0]);
    if (!era.formats.includes(format)) {
      s.pendingEvent = { msg:`${getReleaseFormat(format).label} is not available in the ${era.name} market.`, type:"bad" };
      return s;
    }
    const allocation = campaign ?? EMPTY_CAMPAIGN;
    if (label && !isValidCampaign(allocation)) {
      s.pendingEvent = { msg:"Campaign allocation must total 100%.", type:"bad" };
      return s;
    }
    const isThisSubmission = submission?.projectId === id;
    if (label && labelRequiresReleaseApproval(label)) {
      const approved = isThisSubmission && submission?.status === "approved";
      const canOverride = isThisSubmission && (submission?.status === "revision_requested" || submission?.status === "held");
      if (!approved && !(approvalOverride && canOverride)) {
        s.pendingEvent = { msg:"Submit this release to A&R before launching.", type:"bad" };
        return s;
      }
      const campaignChanged = !!campaign && Object.keys(campaign).some(key => campaign[key as keyof CampaignAllocation] !== submission!.allocation[key as keyof CampaignAllocation]);
      if (approved && (submission!.leadTrackIndex !== leadTrackIndex || campaignChanged)) {
        s.pendingEvent = { msg:"Approved campaigns cannot be changed. Submit a new campaign for review.", type:"bad" };
        return s;
      }
    }
    p.leadTrackIndex = leadTrackIndex;

    const campaignAllocation = label && isThisSubmission ? submission!.allocation : allocation;
    const campaignBase = label ? Math.floor(label.marketingCommitment / Math.max(1, label.albumsCommitted) * (p.type==='Single' ? .1 : p.type==='EP' ? .4 : 1)) : 0;
    const plannedDeploymentPct = label && !label.campaignFrozen ? (approvalOverride ? 0.55 : 1) : 0;
    const campaignAvailable = label ? Math.max(0, label.marketingCommitment - label.marketingSpendYTD) : 0;
    const deployedCampaign = Math.min(Math.floor(campaignBase * plannedDeploymentPct), campaignAvailable);
    const deploymentPct = campaignBase > 0 ? deployedCampaign / campaignBase : 0;
    const readiness = getCareerReadiness(s);
    const relationshipSupport = label
      ? ((label.aRTrust ?? 55) >= 70 ? 0.10 : (label.aRTrust ?? 55) < 40 ? -0.08 : 0) + (label.releaseSupportBoost ?? 0)
      : 0;
    const labelMktBoost = label
      ? 1 + (label.marketingBoost - 1 + relationshipSupport) * deploymentPct
      : (s.labelSigned ? 1.3 : 1);
    const launchPush = 1 + (campaignAllocation.streaming / 100) * 0.30 * deploymentPct;
    const pressBonus = (campaignAllocation.press / 100) * 8 * deploymentPct;
    const radioFameBonus = Math.floor((campaignAllocation.radio / 25) * deploymentPct);
    const liveConversionBonus = (campaignAllocation.live / 100) * 0.012 * deploymentPct;
    if(p.marketingBudget>s.money && p.marketingBudget>0){s.pendingEvent={msg:'Not enough for marketing.',type:'bad'};return s;}
    if (label) label.releaseSupportBoost = 0;

    // ── Market Saturation gate ──
    const sat = s.marketSaturation ?? 0;
    const timing=outlook(s,p.type,s.week,p.id);

    if (p.marketingBudget>0)s.money-=p.marketingBudget;
    const trend=s.trends[p.genre]??1; const q=p.avgQuality; const hype=p.hypeSnapshot;
    const lead = p.tracks[leadTrackIndex];
    const leadAppeal = getTrackDevelopment(lead).appealRating ?? (p.avgAppeal ?? 5);
    const avgAppeal = p.avgAppeal ?? 5;
    const leadWeight = p.type === "Single" ? 0.80 : p.type === "EP" ? 0.60 : p.type === "Live Album" ? 0.50 : 0.45;
    const launchAppeal = leadAppeal * leadWeight + avgAppeal * (1 - leadWeight);
    let score=p.type==="Single"?(q*0.32)+(launchAppeal*4.5)+(hype*0.4)+(trend*25):p.type==="EP"?(q*0.46)+(launchAppeal*3.8)+(hype*0.3)+(trend*20):p.type==="Live Album"?(q*0.42)+(launchAppeal*3.5)+(hype*0.2)+(s.rep*0.6)+(trend*15):(q*0.58)+(launchAppeal*3.2)+(hype*0.22)+(trend*16);
    score *= (era.genreDemand[p.genre] ?? 1) * getReleaseFormat(format).launchMult;
    // Market noise is intentionally small and separate from the stored song ratings.
    score*=roll(0.94,1.06);

    // ── ALBUM-THEME BONUSES ──
    // (a) Signature theme: if the player has built up an identity in this theme,
    //     fans and the press lean in. Bonus tier scales with how many releases.
    // (b) Trend theme: Nashville's hot theme right now gives a small lift.
    let themeFanMult = 1;
    let themeNote = "";
    const sig = getSignatureTheme(s.themeCounts);
    if (p.themeId && sig && p.themeId === sig.themeId) {
      score *= sig.scoreMult;
      themeFanMult *= sig.fanMult;
      themeNote = ` · ${sig.theme.icon} signature ${sig.theme.name.toLowerCase()}`;
    }
    if (p.themeId && s.currentTrendTheme && p.themeId === s.currentTrendTheme) {
      score *= TREND_THEME_SCORE_MULT;
      themeFanMult *= TREND_THEME_FAN_MULT;
      themeNote += ` · 🔥 on-trend`;
    }

    // ── Saturation penalties ──
    const satAdd = ({Single:20,EP:35,Album:55,"Live Album":28} as Record<string,number>)[p.type] ?? 25;
    let scoreMult = 1, fanMult = 1, revMult2 = 1;
    let satNote = "";
    if (sat >= 75) {
      scoreMult = 0.75; fanMult = 0.70; revMult2 = 0.70;
      satNote = " (market overexposed — heavy penalty)";
      s.qualityBase = Math.max(20, s.qualityBase - 2);
    } else if (sat >= 60) {
      scoreMult = 0.90; fanMult = 0.85; revMult2 = 0.85;
      satNote = " (market saturated — reduced returns)";
      s.qualityBase = Math.max(20, s.qualityBase - 1);
    }
    fanMult*=timing.factor;
    revMult2*=timing.factor;
    score *= scoreMult;
    // cap Viral at overexposed tier
    if (sat >= 75) score = Math.min(score, 73);

    type O="Flop"|"Moderate"|"Hit"|"Viral";
    let outcome:O=score<30?"Flop":score<52?"Moderate":score<74?"Hit":"Viral";
    const outcomeRank: Record<O, number> = { Flop:0, Moderate:1, Hit:2, Viral:3 };
    if (outcomeRank[outcome] > outcomeRank[readiness.outcomeCap]) outcome = readiness.outcomeCap;
    const rm={Flop:0.1,Moderate:0.4,Hit:1,Viral:4};
    const fm={Flop:0.2,Moderate:0.6,Hit:1,Viral:3.5};
    const repD=(s.balanceProfile === "progression_v2"
      ? {Flop:-2,Moderate:0,Hit:2,Viral:3}
      : {Flop:-4,Moderate:1,Hit:4,Viral:3})[outcome];
    const bRev={Single:450,EP:1200,Album:3500,"Live Album":800}[p.type]??450;
    const bFan={Single:350,EP:1000,Album:4200,"Live Album":650}[p.type]??350;
    // ── ALBUM WRITING MIX ──
    // Aggregate the hook/lyric palette across tracks to flavor the release:
    // party-heavy = more streams + fans, literary-heavy = critic rep but slower
    // commercial pickup. Co-writers add a smaller-than-feature fan bump.
    const writingMix = computeAlbumWritingMix(p.tracks);
    let revenue=Math.floor(bRev*rm[outcome]*roll(0.7,1.4)*revMult2*readiness.releaseMultiplier);
    let fansG=Math.floor(bFan*fm[outcome]*roll(0.7,1.4)*fanMult*themeFanMult*writingMix.fanMult*readiness.releaseMultiplier);
    for(const t of p.tracks){
      if(t.recordingId && s.catalog.some(r=>r.type==='Single'&&r.tracks[0]?.recordingId===t.recordingId))continue;
      if(t.featId){
        const f=FEATURES.find(x=>x.id===t.featId);
        if(f)fansG+=Math.floor(f.fB*(outcome==="Viral"?1.8:outcome==="Hit"?1.2:0.6)*fanMult);
      } else if(t.cowriterId){
        // Co-writers get ~15% of a feature's fan boost. Free creative help —
        // they bring a slice of their audience but they aren't ON the song.
        // Tuned conservatively so co-writes don't dwarf paid features.
        const f=FEATURES.find(x=>x.id===t.cowriterId);
        if(f)fansG+=Math.floor(f.fB*0.15*(outcome==="Viral"?1.8:outcome==="Hit"?1.2:0.6)*fanMult);
      }
    }
    if (s.currentCareerIdentity === "crossover_act" && (writingMix.streamMult > 1 || p.tracks.some(track => track.featId))) fansG = Math.floor(fansG * 1.10);
    const radioMult=archHas(s.archetype,"radioBonus")?archVal(s.archetype):1;
    const bStr={Single:500,EP:1500,Album:5000,"Live Album":1200}[p.type]??500;
    const peakStr=Math.floor(
      launchFactor(s.industry,p.genre,s.week)*bStr*visibility(s)*comeback(s)*(score/50)*roll(0.8,1.3)*labelMktBoost*launchPush*radioMult*fanMult*writingMix.streamMult *
      (s.balanceProfile === "progression_v2" ? computeReachMultiplier(s.fans, s.superfans ?? 0) : 1)
    );
    const fameGain=computeReleaseFameGain(s,outcome,peakStr,fansG);
    const breakthrough=comeback(s);
    const famD=Number((fameGain*(s.career && fameGain>0 ? breakthrough*(.45+.55*readiness.releaseMultiplier) : 1)).toFixed(1));
    const lifecycle=classifyLifecycle(q,outcome,p.marketingBudget,score,s.archetype);

    // Increase saturation after release
    s.marketSaturation = Math.min(100, sat + satAdd);
    const LC={Normal:{decayRate:0.92,floorPct:0.00},Hit:{decayRate:0.96,floorPct:0.03},Evergreen:{decayRate:0.985,floorPct:0.12}};
    const lcP=LC[lifecycle];
    const criticBand=CRITIC_REVIEWS.find(b=>q>=b.min&&q<b.max)??CRITIC_REVIEWS[0];
    // Literary lyrics earn extra critic respect; party-heavy albums lose a bit
    // of it. The mix is averaged per-track so one cut won't tank the verdict.
    // We do NOT floor at 0 — bad albums' negative crit rep punishment must
    // still bite (final s.rep is clamped 0..100 downstream anyway).
    const criticReadinessMult = readiness.phase === "foundation" ? 0.25 : readiness.phase === "building" ? 0.6 : 1;
    const repFromCritic=(criticBand.rep + writingMix.critRepBonus + pressBonus) * (s.currentCareerIdentity === "critic_darling" ? 1.20 : 1) * criticReadinessMult;
    const headline=rnd(criticBand.headlines);
    const cid=createGameEntityId(s, "release");
    if(p.type==="Album"){
      const masters=new Set(p.tracks.map(t=>t.recordingId).filter(Boolean));
      const matched=(r:{type:ReleaseType;tracks:typeof p.tracks})=>r.type==="Single"&&masters.has(r.tracks[0]?.recordingId);
      for(const single of s.catalog.filter(matched)){
        const index=p.tracks.findIndex(t=>t.recordingId===single.tracks[0].recordingId);
        const track=p.tracks[index];
        if(track){
          track.heat=Math.max(track.heat??0,single.tracks[0].heat??0);
          track.plays=Math.max(track.plays??0,single.tracks[0].plays??0);
          if(s.signatureSong?.releaseId===single.id)Object.assign(s.signatureSong,{releaseId:cid,trackIndex:index});
        }
        single.foldedInto=cid;
        single.weeklyRevenueBreakdown={physical:0,download:0,streaming:0};
        single.weeklyStreams=single.weeklyRevenue=single.streamFloor=0;
        if(single.streamStats)single.streamStats.weeklyStreams=single.streamStats.weeklyRevenue=0;
      }
      const redundant=s.unreleased.filter(matched).map(r=>r.id);
      calendar(s).launches=calendar(s).launches.filter(l=>!redundant.includes(l.id));
      if(redundant.includes(s.pendingLabelSubmission?.projectId??""))s.pendingLabelSubmission=null;
      s.unreleased=s.unreleased.filter(r=>!redundant.includes(r.id));
    }
    calendar(s).visibleWeek=s.week;
    s.catalog.push({
    master:s.finance?masterTerms(s,p.tracks,!["self","none","home"].includes(p.producerId)):undefined,
    id:cid,title:p.title,type:p.type,genre:p.genre,quality:q,appeal:avgAppeal,leadTrackIndex,outcome,lifecycle,
    singleHistory:s.catalog.filter(r=>r.foldedInto===cid).map(r=>({week:r.releasedWeek,index:p.tracks.findIndex(t=>t.recordingId===r.tracks[0]?.recordingId)})),
    decayRate:lcP.decayRate,streamFloor:Math.floor(peakStr*lcP.floorPct),
    weeklyStreams:peakStr,peakStreams:peakStr,totalStreams:0,
    releasedWeek:s.week,weeksActive:0,comebackCooldown:0,
    promotion:{startedWeek:s.week,lastPushWeek:0,streak:0,totalPushes:0,actions:[]},
    tracks:p.tracks,hasMusicVideo:false,format,releasedEraId:era.id,reissuedEraIds:[],
    weeklyRevenueBreakdown:{physical:0,download:0,streaming:0}, lifetimeRevenueBreakdown:{physical:0,download:0,streaming:0},
    campaign: label ? {
      allocation: {...campaignAllocation}, deploymentPct, deployedBudget:deployedCampaign, approvalOverride,
    } : undefined,
    // Realistic streaming tracking (v2.0)
    streamStats: !hasStreaming(s.currentYear) ? undefined : {
      totalStreams: 0,
      weeklyStreams: peakStr,
      peakStreams: peakStr,
      totalRevenue: 0,
      weeklyRevenue: 0,
      platformBreakdown: {},
      geoBreakdown: {},
      effectiveRate: BASE_STREAMING_RATE,
      premiumRatio: 0.45,
      usShare: 0.62,
      hitThreshold: false,
      revenueHistory: [],
    },
    platformMix: {...s.platformMix},
    geoDist: {...s.geoDist},
    premiumRatio: 0.45,
    effectiveRate: BASE_STREAMING_RATE,
    lifetimeRevenue: 0,
    weeklyRevenue: 0,
    revenueHistory: [],
  });
    if(s.finance){
      const release=s.catalog[s.catalog.length-1];
      const launch={physical:0,download:0,streaming:0};
      launch[format==="streaming"?"streaming":format==="download"?"download":"physical"]=revenue;
      // First-week orders follow the same terms and payment calendar as catalog sales.
      const statement=billMaster(s,release,launch);
      release.lifetimeRevenueBreakdown={...launch};
      release.lifetimeRevenue=statement.artist;
      revenue=statement.artist;
      release.master!.pendingWriting=statement.writing;
    } else {s.money+=revenue; s.totalEarned+=revenue;}
    s.fans+=fansG;
    // Releases convert casuals → superfans based on outcome. A masterpiece
    // (q >= 85) converts an extra slice on top of the outcome bonus.
    const sfRate = outcome === "Viral" ? 0.030 : outcome === "Hit" ? 0.015 : outcome === "Moderate" ? 0.004 : 0;
    const sfBonus = q >= 85 ? 0.010 : 0;
    if (sfRate + sfBonus + liveConversionBonus > 0) {
      const sfPrior = s.superfans ?? 0;
      const casualsAvail = Math.max(0, s.fans - sfPrior);
      const sfConv = Math.floor(casualsAvail * (sfRate + sfBonus + liveConversionBonus));
      if (sfConv > 0) s.superfans = sfPrior + sfConv;
    }
    const fameBefore=s.fame, repBefore=s.rep;
    s.fame=clamp(s.fame+famD+radioFameBonus,0,100);
    const review=repD+Math.floor(repFromCritic*.7);
    s.rep=clamp(s.rep+review*(s.career&&review>0?Math.max(.02,(1-s.rep/100)**2):1),0,100);
    addMomentum(s,({Flop:-6,Moderate:6,Hit:18,Viral:32})[outcome]*breakthrough);
    if(breakthrough>1 && outcome!=="Flop")s.log.unshift({week:s.week,msg:"Comeback · returning listeners boosted launch reach by "+Math.round((breakthrough-1)*100)+"%.",type:"good"});
    s.hype=Math.max(0,s.hype-15); s.weeksSinceRelease=0; s.totalReleases++;
    if (p.diyDemo && s.streetHustle) {
      s.streetHustle.diyReleased = true;
      if (s.streetHustle.credibility >= 4 && !s.streetHustle.microRouteUsed) s.streetHustle.microRouteReady = true;
    }
    if (q >= 72 || writingMix.critRepBonus > 0) addIdentityScore(s, "critic_darling", q >= 82 ? 4 : 2);
    if (avgAppeal >= 7 || writingMix.streamMult > 1) addIdentityScore(s, "radio_favorite", avgAppeal >= 8 ? 3 : 1);
    if (p.tracks.some(track => track.featId)) addIdentityScore(s, "crossover_act", 2);
    if (!label || p.producerId === "self") addIdentityScore(s, "independent_spirit", 2);
    s.discography.push({id:cid,type:p.type,title:p.title,genre:p.genre,themeId:p.themeId,tracks:p.tracks,avgQuality:q,outcome,revenue,fansGained:fansG,fameDelta:roundCash(s.fame-fameBefore),repDelta:roundCash(s.rep-repBefore),releasedWeek:s.week,peakStreams:peakStr,criticHeadline:headline,lifecycle,hasMusicVideo:false,format,releasedEraId:era.id});
    s.activePromotion = { releaseId:cid, releaseTitle:p.title, focusSinceWeek:s.week,
      followUpTrackIndex:null, actionsUsed:[], actionHistory:[], pendingAction:null, actionTakenWeek:null };
    s.log.unshift({ week:s.week, msg:`"${p.title}" is ready for a release push. Open Promote to plan the week.`, type:"good" });
    if (p.type === "Album") queueLabelMoment(s, "campaign", p.title);
    if (label) {
      label.marketingSpendYTD += deployedCampaign;
      if (campaignAllocation.radio > 0 && deploymentPct > 0) {
        s.campaignRadioBoostWeeks = Math.max(s.campaignRadioBoostWeeks, 4);
        s.campaignRadioBoost = Math.max(s.campaignRadioBoost, (campaignAllocation.radio / 100) * 0.20 * deploymentPct);
      }
      if (campaignAllocation.live > 0 && deploymentPct > 0) {
        s.campaignLiveBoostWeeks = Math.max(s.campaignLiveBoostWeeks, 4);
        s.campaignLiveBoost = Math.max(s.campaignLiveBoost, (campaignAllocation.live / 100) * 0.18 * deploymentPct);
      }
      if (approvalOverride) {
        label.approvalStrikes = (label.approvalStrikes ?? 0) + 1;
        s.rep = clamp(s.rep - 2, 0, 100);
        if (label.approvalStrikes >= 2) label.campaignFrozen = true;
        s.log.unshift({ week:s.week, msg:`You overrode ${label.name}'s A&R notes. Campaign support is reduced and the relationship is strained.`, type:"bad" });
      }
    }
    if (label && p.type === "Album") {
      label.albumsDelivered = Math.min(label.albumsCommitted, label.albumsDelivered + 1);
      label.deliveryStatus = "good";
      label.fundingFrozen = false;
      label.approvalStrikes = 0;
      label.campaignFrozen = false;
      const albumsRemaining = Math.max(0, label.albumsCommitted - label.albumsDelivered);
      if (albumsRemaining > 0) {
        label.deliveryDeadlineWeek = s.week + Math.max(12, Math.floor(label.weeksLeft / albumsRemaining));
      }
      s.log.unshift({
        week:s.week,
        msg: `${label.name} accepted "${p.title}" as album ${label.albumsDelivered}/${label.albumsCommitted}. ${albumsRemaining ? `Next delivery due week ${label.deliveryDeadlineWeek}.` : "Your delivery commitment is fulfilled."}`,
        type:"great",
      });
    }
    // Record this release toward the player's theme identity.
    if (p.themeId) {
      if (!s.themeCounts) s.themeCounts = {};
      s.themeCounts[p.themeId] = (s.themeCounts[p.themeId] ?? 0) + 1;
    }
    s.criticReviews.push({week:s.week,headline,title:p.title,score:Math.floor(q)});
    s.unreleased=s.unreleased.filter(item=>item.id!==id);
    if (s.pendingLabelSubmission?.projectId === id) s.pendingLabelSubmission = null;
    const msg={Flop:`"${p.title}" flopped. Brutal.`,Moderate:`"${p.title}" did okay.`,Hit:`"${p.title}" is a HIT!`,Viral:`"${p.title}" went VIRAL!`}[outcome];
    s.log.unshift({week:s.week,msg:`${msg} ${fmtMoney(revenue)} · +${fmt(fansG)} fans · ${lifecycle}${satNote}${themeNote}`,type:outcome==="Flop"?"bad":outcome==="Viral"?"great":"good"});
    s.pendingEvent = null;
    s.releasePresentation = {
      title: p.title, type: p.type, outcome, quality: q, appeal: avgAppeal, leadTrackIndex, leadTrackName: lead.name, revenue,
      fansGained: fansG, fameDelta: roundCash(s.fame-fameBefore), repDelta: roundCash(s.rep-repBefore),
      peakStreams: peakStr, criticHeadline: headline, lifecycle,
      week: s.week, genre: p.genre, tracks: p.tracks,
      fanReviews: genFanReviews(outcome),
    };
    s.weeklyExpenses=calculateWeeklyOverhead(s);
    return s;
}
