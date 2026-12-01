import { describe, expect, it } from "vitest";
import { INITIAL_STATE, createTrackDevelopment, type GameState } from "./gameLogic";
import { advanceWithSimulation } from "./useGameState";
import { createSimulation } from "./simulation";
import { calculateWeeklyOverhead } from "./weeklyEconomy";

const clone = () => structuredClone(INITIAL_STATE) as GameState;

function catalogRelease(index: number) {
  return {
    id: `release-${index}`,
    title: `Release ${index}`,
    type: "Single",
    genre: "Country",
    quality: 70,
    appeal: 7,
    outcome: "Hit",
    lifecycle: "Hit",
    decayRate: 0.96,
    streamFloor: 100,
    weeklyStreams: 1_000_000,
    peakStreams: 1_000_000,
    totalStreams: 1_000_000,
    releasedWeek: 1,
    weeksActive: 4,
    comebackCooldown: 0,
    hasMusicVideo: false,
    leadTrackIndex: 0,
    tracks: [{ name: "Lead", development: createTrackDevelopment() }],
    format: "streaming",
    reissuedEraIds: [],
    promotion: { startedWeek: 1, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] },
  };
}

describe("long-run career balance", () => {
  it("survives a year in the red without NaN or runaway values", () => {
    const state = clone();
    state.screen = "game";
    state.artistName = "Balance Test";
    state.balanceProfile = "progression_v2";
    state.simulation = createSimulation(123);
    state.money = -250;
    state.weeklyExpenses = 0;

    let current = state;
    for (let week = 0; week < 52; week++) {
      current = advanceWithSimulation(current);
      expect(Number.isFinite(current.money)).toBe(true);
      expect(current.money).toBeLessThan(1_000_000);
      expect(current.fame).toBeGreaterThanOrEqual(0);
      expect(current.fame).toBeLessThanOrEqual(100);
      expect(current.fans).toBeGreaterThanOrEqual(0);
      expect(current.chartHistory.length).toBeGreaterThanOrEqual(1);

      const entry = current.weeklyLedger[0];
      const income = Object.values(entry.incomeByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
      const costs = Object.values(entry.costByCategory ?? {}).reduce((sum, amount) => sum + amount, 0);
      expect(entry.openingCash! + income - costs).toBe(entry.closingCash);
    }
  });

  it("keeps a mid-career catalog and chart stable over a year", () => {
    const state = clone();
    state.screen = "game";
    state.artistName = "Catalog Test";
    state.balanceProfile = "progression_v2";
    state.simulation = createSimulation(456);
    state.money = 50_000;
    state.fans = 50_000;
    state.superfans = 3_000;
    state.fame = 45;
    state.rep = 50;
    state.weeklyExpenses = calculateWeeklyOverhead(state);
    state.catalog = Array.from({ length: 5 }, (_, index) => catalogRelease(index)) as any;

    let current = state;
    for (let week = 0; week < 52; week++) {
      current = advanceWithSimulation(current);
      expect(Number.isFinite(current.money)).toBe(true);
      expect(current.fame).toBeGreaterThanOrEqual(0);
      expect(current.fame).toBeLessThanOrEqual(100);
      expect(current.chartHistory.length).toBeGreaterThanOrEqual(1);
    }

    expect(current.totalStreams).toBeGreaterThan(state.totalStreams);
    expect(current.chartHistory.length).toBe(52);
    expect(current.fame).toBeLessThan(state.fame);
    expect(current.money).toBeGreaterThan(-1_000_000);

    const entry = current.weeklyLedger[0];
    expect(entry.incomeByCategory?.["Music market"] ?? 0).toBeGreaterThan(0);
    expect(entry.costByCategory?.["Recurring overhead"] ?? 0).toBeGreaterThan(0);
  });
});
