import { describe, it, expect, vi } from "vitest";
import {
  INITIAL_STATE,
  PRODUCERS,
  createTrackDevelopment,
  type GameState,
  type RecordingProject,
} from "./gameLogic";
import { createSimulation, withSimulationRandom } from "./simulation";
import {
  studioProject,
  runStudio,
  schedule,
  syncStudio,
  estimate,
  reopen,
  cancelBooking,
  producerQuote,
  roomRestriction,
  refundProducer,
} from "./production";
import { emptyWealth } from "./gameSystems/wealth";
import { cashRunway, forecastRecurringEconomy } from "./weeklyEconomy";
import { advanceWithSimulation } from "./useGameState";
import { normalizeGameState } from "./stateIntegrity";
function project(size = 3) {
  const s = structuredClone(INITIAL_STATE) as GameState;
  s.money = 5000;
  s.energy = 100;
  s.week = 1;
  s.burnout = 0;
  s.simulation = createSimulation(73);
  s.project = {
    type: "EP",
    genre: "Country",
    studioId: "home_studio",
    title: "Reference",
    mode: "standard",
    producerId: "self",
    tracks: Array.from({ length: size }, (_, i) => ({
      name: "Take " + i,
      development: createTrackDevelopment(),
    })),
    minTracks: size,
    maxTracks: 16,
    weeksLeft: 0,
    totalWeeks: 3,
    marketingBudget: 0,
    pipelineStage: "writing",
  };
  syncStudio(s);
  return s;
}
describe("Studio production", () => {
  it("forecasts only artist cash including partial funding and reserved time",()=>{
    const s=project();
    s.project!.production!.rate=400;
    s.project!.labelFunding=true;
    s.currentLabel={recordingFund:300,recordingFundUsed:50,fundingFrozen:false} as GameState["currentLabel"];
    s.money=500;
    s.weeklyExpenses=0;
    s.project!.production!.reserved=2;
    expect(cashRunway(s)).toBe(1);
    const before=s.money;
    const predicted=forecastRecurringEconomy(s).studio;
    expect(predicted).toBe(150);
    runStudio(s,{});
    expect(before-s.money).toBe(predicted);
  });
  it.each([8, 12, 16])("keeps a %i-track album moving between rest weeks", count => {
    const s = project(count), p = s.project!;
    p.type = "Album";
    const forecast = estimate(s, p);
    const random = vi.spyOn(Math, "random").mockReturnValue(0.99);
    let breaks = 0, weeks = 0;
    try {
      while (p.pipelineStage !== "complete" && weeks < 60) {
        const plan = schedule(s);
        const before = s.energy;
        s.week++;
        weeks++;
        if (!runStudio(s, {})) {
          breaks++;
          s.energy += 20;
        } else {
          expect(s.energy).toBe(before - plan.energy);
        }
      }
    } finally {
      random.mockRestore();
    }
    expect(p.pipelineStage).toBe("complete");
    expect(weeks).toBe(forecast.weeks);
    expect(breaks).toBe(count === 16 ? 2 : 0);
  });
  it("charges more for tracking and focused work without changing short singles", () => {
    const s = project(8), p = s.project!;
    p.type = "Album";
    expect(schedule(s).energy).toBe(4);
    for (const song of p.tracks) song.development!.stage = "recording";
    expect(schedule(s).energy).toBe(8);
    for (const song of p.tracks) song.development!.recording.investment = "focused";
    expect(schedule(s).energy).toBe(12);
    const single = project(1);
    single.project!.type = "Single";
    expect(schedule(single).energy).toBe(12);
  });
  it.each(["standard", "rush", "deliberate"] as const)("counts down a %s album through work and recovery", mode => {
    const s = project(8);
    const songs = s.project!.tracks;
    const p = s.project = studioProject(s, "Album", mode, "Reference");
    syncStudio(s);
    const initial = p.weeksLeft;
    expect(p.production!.target).toBe(s.week + initial);
    p.tracks = songs;
    syncStudio(s);
    expect(p.weeksLeft).toBe(initial);
    const random = vi.spyOn(Math, "random").mockReturnValue(0.99);
    try {
      for (let week = 1; week <= initial; week++) {
        expect(p.pipelineStage).not.toBe("complete");
        s.week++;
        if (!runStudio(s, {})) s.energy = Math.min(100, s.energy + 20);
        syncStudio(s);
        expect(p.weeksLeft).toBe(initial - week);
      }
      expect(p.pipelineStage).toBe("complete");
    } finally {
      random.mockRestore();
    }
  });
  it("applies a planned break only once and leaves the save untouched", () => {
    const s = project(8), p = s.project!;
    p.studioBreakThisWeek = true;
    const before = structuredClone(s);
    expect(estimate(s,p).weeks).toBe(p.weeksLeft + 1);
    expect(s).toEqual(before);
  });
  it("charges the quoted energy for writing and recording, then recovers on a break", () => {
    let s = project(1);
    for (const stage of ["writing", "recording"]) {
      const plan = schedule(s);
      expect(plan.rows[0].k).toBe(stage);
      expect(plan.energy).toBeGreaterThan(0);
      const next = advanceWithSimulation(s);
      expect(next.energy).toBe(s.energy - plan.energy);
      s = next;
    }
    s.project!.studioBreakThisWeek = true;
    expect(advanceWithSimulation(s).energy).toBe(Math.min(100, s.energy + 20));
  });
  it("accounts for rest in estimates and gives no free recovery when pushing through", () => {
    const s = project(1);
    const p = s.project!;
    const full = estimate(s, p).weeks;
    s.energy = 0;
    expect(estimate(s, p).weeks).toBeGreaterThan(full);
    expect(advanceWithSimulation(s).energy).toBe(20);
    p.pushThroughThisWeek = true;
    expect(advanceWithSimulation(s).energy).toBe(0);
  });
  it("keeps immediate action costs for one week and recovers when idle", () => {
    const s = project();
    s.project = null;
    s.energy = 82;
    s.spentEnergyThisWeek = true;
    const next = advanceWithSimulation(s);
    expect(next.energy).toBe(82);
    expect(advanceWithSimulation(next).energy).toBe(100);
  });
  it("migrates without restarting a paid phase or changing an existing master", () => {
    const s = project(),
      p = s.project!;
    delete p.production;
    p.weeksLeft = 0;
    p.tracks[1].development!.stage = "mixing";
    p.tracks[0].development!.stage = "complete";
    p.tracks[0].development!.qualityRating = 9;
    normalizeGameState(s);
    expect(p.tracks[1].featurePaid).toBe(true);
    expect(p.weeksLeft).toBeGreaterThan(0);
    const snapshot = JSON.stringify(p);
    syncStudio(s);
    expect(JSON.stringify(p)).toBe(snapshot);
    expect(p.tracks[0].development!.qualityRating).toBe(9);
  });
  it("advances separate stages and preserves pin identity after a reorder", () => {
    const s = project(),
      p = s.project!,
      r = p.production!,
      t = p.tracks[2];
    r.pins[t.studioIdKey!] = 1;
    p.tracks.reverse();
    expect(schedule(s).warnings.join()).toContain("writing");
    runStudio(s, {});
    expect(t.development!.writing.work).toBe(1);
    expect(p.tracks[1].development!.stage).toBe("recording");
    expect(r.locked).toBe(true);
    expect(p.tracks[0].development!.stage).toBe("writing");
  });
  it("agrees with actual expenses, even on split sessions", () => {
    const s = project(1),
      p = s.project!;
    p.studioId = "garage";
    p.tracks[0].development!.writing.investment = "focused";
    const f = schedule(s);
    expect(f.cash).toBe(125);
    const next = advanceWithSimulation(s);
    expect(next.project!.production!.recap!.cash).toBe(f.cash);
    expect(schedule(next).cash).toBe(75);
    expect(next.weeklyLedger[0].costByCategory?.["Session costs"]).toBe(50);
  });
  it("pays from label first, charges reserved rent on a break, and releases the remaining booking once", () => {
    const s = project(),
      p = s.project!,
      r = p.production!;
    r.reserved = 3;
    r.rate = 100;
    p.labelFunding = true;
    s.currentLabel = { recordingFund: 70, recordingFundUsed: 0 } as any;
    p.studioBreakThisWeek = true;
    s.burnout = 20;
    expect(schedule(s)).toMatchObject({ used: 0, fromFund: 70, cash: 30 });
    runStudio(s, {});
    expect(s.burnout).toBe(12);
    cancelBooking(s, p);
    cancelBooking(s, p);
    expect(s.money).toBe(4870);
    expect(r.spent).toBe(200);
  });
  it("refuses work below minimum and skips unaffordable paid slots", () => {
    const s = project(),
      p = s.project!;
    p.tracks.pop();
    expect(schedule(s).used).toBe(0);
    p.minTracks = 2;
    s.money = 0;
    p.tracks[0].development!.writing.investment = "focused";
    const plan = schedule(s);
    expect(plan.used).toBe(2);
    expect(plan.cash).toBe(0);
    expect(plan.warnings.join()).toContain("Short");
  });
  it("pushes only the selected tracks and can reopen finished work", () => {
    const s = project(),
      p = s.project!;
    s.energy = 0;
    p.pushThroughThisWeek = true;
    runStudio(s, {});
    expect(p.tracks[0].studioPenalty).toBe(0.2);
    expect(p.tracks[2].studioPenalty).toBeUndefined();
    const t = p.tracks[0];
    t.development!.stage = "complete";
    t.development!.mixing.completed = true;
    reopen(t, "mixing");
    expect(t.development!.stage).toBe("mixing");
    expect(t.development!.mixing.revisions).toBe(1);
  });
  it("finishes 1000 seeded projects across formats, strategies, budgets and production speeds", () => {
    const ranges: Record<string, number[]> = {};
    for (let i = 0; i < 1000; i++) {
      const count = [1, 3 + ((i % 5) % 4), 8 + (i % 9), 4 + (i % 5)][i % 4];
      const s = project(count),
        p = s.project!,
        r = p.production!;
      p.type = (["Single", "EP", "Album", "Live Album"] as const)[i % 4];
      p.mode = (["standard", "deliberate", "rush"] as const)[i % 3];
      r.strategy = (
        ["Balanced", "Deadline first", "Quality first", "Budget first"] as const
      )[Math.floor(i / 4) % 4];
      s.money = [0, 8000, 100000][Math.floor(i / 7) % 3];
      s.simulation = createSimulation(i + 1);
      if (s.money >= 8000) {
        p.studioId = "garage";
        p.tracks[0].development!.writing.investment = "focused";
      }
      let weeks = 0;
      while (estimate(s, p).units && weeks < 70) {
        s.week++;
        weeks++;
        const before = s.energy;
        withSimulationRandom(s, () => runStudio(s, {}));
        if (s.energy === before) s.energy = Math.min(100, s.energy + 20);
        s.burnout = Math.max(0, s.burnout - 2);
      }
      if (p.pipelineStage !== "complete" || p.weeksLeft !== 0)
        throw Error("stalled project " + i);
      (ranges[p.type] ??= []).push(weeks);
    }
    console.log(
      Object.entries(ranges).map(([k, v]) => [
        k,
        Math.min(...v),
        Math.max(...v),
      ]),
    );
    expect(Object.keys(ranges)).toHaveLength(4);
  }, 30000);
});

describe("Booking directory", () => {
  const earl = PRODUCERS.find(v => v.id === "earl")!;
  it("credits cash and label separately and uses relationship pricing", () => {
    const s = project(), p = s.project!, r = p.production!;
    p.labelFunding = true;
    s.money = 70;
    s.producerWorkCounts = {earl: 2};
    s.currentLabel = {recordingFund:400, recordingFundUsed:400} as GameState["currentLabel"];
    r.producerCash = 100;
    r.producerFund = 400;
    expect(producerQuote(s,p,earl)).toMatchObject({fee:570, label:400, due:70, affordable:true});
    s.currentLabel!.fundingFrozen = true;
    expect(producerQuote(s,p,earl)).toMatchObject({label:0, due:470, affordable:false});
    refundProducer(s,p);
    expect(s.money).toBe(170);
    expect(s.currentLabel!.recordingFundUsed).toBe(0);
    refundProducer(s,p);
    expect(s.money).toBe(170);
  });
  it("stops offering refunds after work begins", () => {
    const s = project(), p = s.project!;
    Object.assign(p.production!, {producerCash:600,hired:true});
    expect(producerQuote(s,p,earl)).toMatchObject({cash:0,due:600});
  });
  it("requires fame and fans for iconic rooms and free days at Ridgeline", () => {
    const s = project();
    s.fame = 79;
    s.fans = 59999;
    expect(roomRestriction(s,"blackbird")).toContain("80 fame");
    expect(roomRestriction(s,"garage")).toBe("");
    s.fame = 80;
    expect(roomRestriction(s,"blackbird")).toContain("60,000 fans");
    s.fans++;
    expect(roomRestriction(s,"blackbird")).toBe("");
    expect(roomRestriction(s,"ridgeline-2")).toBeTruthy();
    s.wealth = {...emptyWealth(),rooms:["shell"],days:7};
    expect(roomRestriction(s,"ridgeline-2")).toBeTruthy();
    s.wealth.days = 0;
    expect(roomRestriction(s,"ridgeline-2")).toBe("");
  });
});
