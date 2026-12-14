import { describe, expect, it } from "vitest";
import {
  DEFAULT_GEO_DIST, DEFAULT_PLATFORM_MIX, DEFAULT_PREMIUM_RATIO, INITIAL_STATE, STREAMING_REVENUE_BASE,
  applyCareerProgressionCaps, computeFameDecay, computeFameTicketPremium, computeReachMultiplier,
  computeReleaseFameGain, computeStreamingRate, createTrackDevelopment, effectiveStreamingRate,
  performanceActionIncome, type GameState,
} from "./gameLogic";
import { advanceWithSimulation } from "./useGameState";
import { createSimulation } from "./simulation";

const clone = () => structuredClone(INITIAL_STATE) as GameState;

function streamingRelease() {
  return {
    id: "r1", title: "Rate Test", type: "Single", genre: "Country", quality: 70, appeal: 7,
    outcome: "Hit", lifecycle: "Normal", decayRate: 1, streamFloor: 0,
    weeklyStreams: 100_000, peakStreams: 100_000, totalStreams: 100_000,
    releasedWeek: 1, weeksActive: 0, comebackCooldown: 0, hasMusicVideo: false, leadTrackIndex: 0,
    tracks: [{ name: "Lead", development: createTrackDevelopment() }],
    format: "streaming", reissuedEraIds: [],
    promotion: { startedWeek: 1, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] },
  };
}

describe("phase 3 streaming economy", () => {
  it("keeps the legacy streaming rate at the default audience mix", () => {
    expect(effectiveStreamingRate(DEFAULT_PLATFORM_MIX, DEFAULT_GEO_DIST, DEFAULT_PREMIUM_RATIO)).toBeCloseTo(STREAMING_REVENUE_BASE, 6);
  });

  it("raises premium/US-heavy mixes and lowers video-heavy global mixes", () => {
    const base = effectiveStreamingRate(DEFAULT_PLATFORM_MIX, DEFAULT_GEO_DIST, DEFAULT_PREMIUM_RATIO);
    const premiumApple = effectiveStreamingRate(
      { spotify: 0.2, apple: 0.5, amazon: 0.12, youtube: 0.02, tidal: 0.1, deezer: 0.05, pandora: 0.01 },
      { US: 0.8, UK: 0.05, CA: 0.03, DE: 0.02, AU: 0.01, FR: 0.01, BR: 0.01, MX: 0.01, IN: 0.01, other: 0.05 },
      0.8,
    );
    const videoGlobal = effectiveStreamingRate(
      { spotify: 0.2, apple: 0.05, amazon: 0.08, youtube: 0.6, tidal: 0.01, deezer: 0.05, pandora: 0.01 },
      { US: 0.1, UK: 0.03, CA: 0.02, DE: 0.02, AU: 0.01, FR: 0.01, BR: 0.2, MX: 0.1, IN: 0.4, other: 0.11 },
      0.35,
    );
    expect(premiumApple).toBeGreaterThan(base);
    expect(videoGlobal).toBeLessThan(base);
    expect(computeStreamingRate(DEFAULT_PLATFORM_MIX, DEFAULT_GEO_DIST, 0.8))
      .toBeGreaterThan(computeStreamingRate(DEFAULT_PLATFORM_MIX, DEFAULT_GEO_DIST, 0.35));
  });

  it("pays only physical royalties in 1990 and starts streaming counts in 2012", () => {
    const state = clone();
    state.simulation = createSimulation(42);
    state.catalog = [{...streamingRelease(), format:"cd"}] as GameState["catalog"];
    const early = advanceWithSimulation(state);
    const record = early.catalog[0];
    expect(record.weeklyRevenueBreakdown?.physical).toBeGreaterThan(0);
    expect(record.weeklyRevenueBreakdown?.download).toBe(0);
    expect(record.weeklyRevenueBreakdown?.streaming).toBe(0);
    expect(record.streamStats).toBeUndefined();
    early.week = (2012 - 1990) * 52 - 1;
    const last = advanceWithSimulation(early);
    expect(last.currentYear).toBe(2011);
    expect(last.catalog[0].streamStats).toBeUndefined();
    const first = advanceWithSimulation(last);
    expect(first.currentYear).toBe(2012);
    expect(first.catalog[0].weeklyRevenueBreakdown?.streaming).toBeGreaterThan(0);
    expect(first.catalog[0].streamStats?.totalStreams).toBe(first.catalog[0].weeklyStreams);
  });

  it("uses the normalized rate in a real week and leaves legacy careers on the old rate", () => {
    const state = clone();
    state.balanceProfile = "progression_v2";
    state.simulation = createSimulation(42);
    state.money = 1000;
    state.weeklyExpenses = 0;
    state.week = (2018 - 1990) * 52 + 1;
    state.catalog = [streamingRelease()] as any;
    const next = advanceWithSimulation(state);
    expect(next.catalog[0].streamStats?.effectiveRate).toBeCloseTo(STREAMING_REVENUE_BASE, 6);
    expect(next.catalog[0].streamStats?.totalRevenue).toBeGreaterThan(0);
    expect(next.catalog[0].streamStats?.premiumRatio).toBeCloseTo(0.45);
    expect(next.catalog[0].streamStats?.usShare).toBeCloseTo(0.62);
    expect(next.catalog[0].streamStats?.hitThreshold).toBe(true);

    const legacy = clone();
    legacy.simulation = createSimulation(42);
    legacy.money = 1000;
    legacy.weeklyExpenses = 0;
    legacy.week = (2018 - 1990) * 52 + 1;
    legacy.catalog = [streamingRelease()] as any;
    const legacyNext = advanceWithSimulation(legacy);
    expect(legacyNext.catalog[0].streamStats?.effectiveRate).toBe(0.00272);
  });

  it("persists weekly chart position, peak, and history", () => {
    const state = clone();
    state.balanceProfile = "progression_v2";
    state.simulation = createSimulation(42);
    state.money = 1000;
    state.weeklyExpenses = 0;
    const release = streamingRelease();
    release.weeklyStreams = 10_000_000;
    release.peakStreams = 10_000_000;
    release.totalStreams = 10_000_000;
    state.catalog = [release] as any;
    const next = advanceWithSimulation(state);
    expect(next.chartPosition).toBeGreaterThan(0);
    expect(next.chartHistory[next.chartHistory.length - 1]).toBe(next.chartPosition);
    expect(next.peakChart).not.toBeNull();
    expect(next.peakChart!).toBeLessThanOrEqual(next.chartPosition!);
  });

  it("raises the effective rate when the audience is premium and Apple-heavy", () => {
    const state = clone();
    state.balanceProfile = "progression_v2";
    state.simulation = createSimulation(42);
    state.money = 1000;
    state.weeklyExpenses = 0;
    state.fans = 1000;
    state.superfans = 1000;
    state.platformMix = { spotify: 0.2, apple: 0.5, amazon: 0.12, youtube: 0.02, tidal: 0.1, deezer: 0.05, pandora: 0.01 };
    state.week = (2018 - 1990) * 52 + 1;
    state.catalog = [streamingRelease()] as any;
    const next = advanceWithSimulation(state);
    expect(next.catalog[0].streamStats?.effectiveRate).toBeGreaterThan(STREAMING_REVENUE_BASE);
  });
});

describe("phase 3 reach and action income", () => {
  it("scales peak-stream reach with audience size and superfan loyalty", () => {
    expect(computeReachMultiplier(0, 0)).toBe(1);
    expect(computeReachMultiplier(1000, 0)).toBeGreaterThan(1);
    expect(computeReachMultiplier(100_000, 0)).toBeGreaterThan(computeReachMultiplier(1000, 0));
    expect(computeReachMultiplier(1_000_000, 0)).toBeGreaterThan(computeReachMultiplier(100_000, 0));
    expect(computeReachMultiplier(100_000, 20_000)).toBeGreaterThan(computeReachMultiplier(100_000, 0));
  });

  it("caps fan-scaled action income for large audiences", () => {
    expect(performanceActionIncome(1000, 0, 0.12, 1, "progression_v2")).toBe(120);
    expect(performanceActionIncome(1_000_000, 100, 0.12, 1, "progression_v2")).toBe(5500);
    expect(performanceActionIncome(1_000_000, 100, 0.12, 1, "legacy")).toBe(120_000);
  });
});

describe("phase 3 fame curve", () => {
  it("scales release fame by reach and remaining headroom", () => {
    const low = computeReleaseFameGain({ fame: 0, balanceProfile: "progression_v2" }, "Hit", 1000, 500);
    const highReach = computeReleaseFameGain({ fame: 0, balanceProfile: "progression_v2" }, "Hit", 100_000, 10_000);
    const famous = computeReleaseFameGain({ fame: 80, balanceProfile: "progression_v2" }, "Hit", 100_000, 10_000);
    expect(low).toBeGreaterThan(0);
    expect(highReach).toBeGreaterThan(low);
    expect(famous).toBeLessThan(highReach);
    expect(computeReleaseFameGain({ fame: 0, balanceProfile: "legacy" }, "Viral", 1000, 500)).toBe(15);
  });

  it("decays fame proportionally for new careers and flat for legacy", () => {
    expect(computeFameDecay(100, 100, "progression_v2")).toEqual({ fame: 97, rep: 98.5 });
    expect(computeFameDecay(20, 20, "progression_v2").fame).toBeCloseTo(19.4);
    expect(computeFameDecay(100, 100, "legacy")).toEqual({ fame: 99.4, rep: 99.8 });
  });

  it("scales fame ticket premiums by venue tier", () => {
    expect(computeFameTicketPremium(100, 1, "progression_v2")).toBe(42);
    expect(computeFameTicketPremium(100, 7, "progression_v2")).toBe(114);
    expect(computeFameTicketPremium(100, 1, "legacy")).toBe(80);
  });

  it("turns capped fame into hype", () => {
    const state = clone();
    state.balanceProfile = "progression_v2";
    state.fame = 12;
    state.hype = 0;
    state.rep = 20;
    state.totalReleases = 0;
    state.totalShows = 0;
    state.fans = 0;
    applyCareerProgressionCaps(state);
    expect(state.fame).toBe(10);
    expect(state.hype).toBe(3);
    expect(state.rep).toBe(15);
  });
});
