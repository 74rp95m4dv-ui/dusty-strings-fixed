import { describe, expect, it } from "vitest";
import { INITIAL_STATE, SCENARIO_STORIES, createTrackDevelopment, type GameState } from "../gameLogic";
import { studioProject, syncStudio, schedule, runStudio } from "../production";
import { createSaveEnvelope } from "../persistence";
import { normalizeGameState } from "../stateIntegrity";
import { advanceWithSimulation } from "../useGameState";
import { chapters } from "./storyChapters";
import { fitsCareer, resolveStory, sceneFor, tickStories } from "./storyBook";

function session() {
  const s: GameState = structuredClone(INITIAL_STATE);
  s.city = "Memphis, TN";
  s.money = 5000;
  s.energy = 100;
  s.week = 7;
  const p = (s.project = studioProject(s, "Single", "standard", "Blue hour"));
  p.tracks = [{ name: "Red sky", development: createTrackDevelopment() }];
  syncStudio(s);
  expect(schedule(s).rows[0].k).toBe("writing");
  s.week++;
  runStudio(s, {});
  expect(schedule(s).rows[0].k).toBe("recording");
  tickStories(s, 0);
  expect(s.stories?.pending?.id).toBe("wedding");
  return s;
}
function resume(s: GameState) {
  return normalizeGameState(JSON.parse(JSON.stringify(createSaveEnvelope(s))).state);
}
function follow(s: GameState) {
  s.week = s.stories!.waiting[0].due;
  tickStories(s, 1);
}
describe("connected career stories", () => {
  it("does not invent a session or an audience", () => {
    const s = structuredClone(INITIAL_STATE);
    tickStories(s, 0);
    expect(s.stories?.pending).toBeUndefined();
    for (const id of [
      "wedding_gig",
      "burnout_warning",
      "fan_letter",
      "gear_theft",
      "bootleg",
      "collab_dm",
      "festival_clash",
      "producer_feud",
    ])
      expect(fitsCareer(id, s)).toBe(false);
  });
  it("keeps a pending choice, pays once and skips exactly one production week", () => {
    const s = resume(session());
    const cash = s.money,
      target = s.project!.production!.target;
    resolveStory(s, "wedding", 0);
    const next = resume(s);
    resolveStory(next, "wedding", 0);
    expect(next.money).toBe(cash + 3000);
    expect(next.totalShows).toBe(1);
    expect(next.project!.production!.target).toBe(target);
    next.project!.studioBreakThisWeek = false;
    expect(schedule(next).used).toBe(0);
    const advanced = advanceWithSimulation(next);
    expect(schedule(advanced).rows[0].slots).toBeGreaterThan(0);
    expect(schedule(advanced).rows[0].k).toBe("recording");
  });
  it("remembers the wedding even if the recording was scrapped", () => {
    const s = session();
    resolveStory(s, "wedding", 0);
    s.project = null;
    follow(s);
    const scene = sceneFor(s, s.stories!.pending!);
    expect(scene[2]).toContain("Red sky");
    expect(scene[4][0]).toBe("Keep it private");
    resolveStory(s, "wedding", 1);
    follow(s);
    expect(s.week).toBe(60);
    expect(sceneFor(s, s.stories!.pending!)[1]).toBe("The anniversary");
    resolveStory(s, "wedding", 1);
    expect(s.stories!.waiting).toHaveLength(0);
  });
  it("does not pitch an abandoned song on the engineer branch", () => {
    const s = session();
    resolveStory(s, "wedding", 1);
    expect(schedule(s).used).toBeGreaterThan(0);
    follow(s);
    expect(s.stories?.pending).toBeUndefined();
    s.project = null;
    follow(s);
    expect(s.stories!.waiting).toHaveLength(0);
  });
  it.each([
    [0, 0],
    [0, 1],
    [1, 0],
  ])("plays the right cut once for choices %i, %i", (first, second) => {
    const s = session();
    resolveStory(s, "wedding", first);
    for (let i = 0; i < 4; i++) {
      s.week++;
      runStudio(s, {});
    }
    follow(s);
    const scene = sceneFor(s, s.stories!.pending!);
    expect(scene[1]).toBe(first ? "The engineer’s call" : "The wedding tape");
    if (!first) expect(scene[4][0]).toBe("Send the studio cut");
    const fans = s.fans;
    resolveStory(s, "wedding", second);
    const live = !first && !second;
    expect(s.fans - fans).toBe(live ? 35 : 0);
    const next = resume(s);
    next.week++;
    tickStories(next, 1);
    tickStories(next, 1);
    expect(next.fans - fans).toBe(live ? 35 : 55);
    for (let i = 0; i < 3; i++) {
      follow(next);
      resolveStory(next, "wedding", 0);
    }
    expect(next.stories?.waiting).toEqual([]);
    expect(next.stories?.history).toHaveLength(6);
  });
  it("preserves classic choices and keeps unaffordable events playable", () => {
    const s = structuredClone(INITIAL_STATE);
    s.pendingArcChoice = { arcId: "bar_bet", stepIndex: 0 };
    expect(resume(s).pendingArcChoice).toEqual(s.pendingArcChoice);
    for (const story of SCENARIO_STORIES)
      expect(
        story.steps[0].choices.some((c) => !c.req?.money),
        story.id,
      ).toBe(true);
  });
  it("finishes every binary path in every supporting thread after reloads", () => {
    for (const id of Object.keys(chapters)) {
      for (let n = 0; n < 16; n++) {
        let s: GameState = structuredClone(INITIAL_STATE);
        s.money = 9000;
        s.stories = {
          pending: { id, song: "Fire", city: "Jackson", started: 1, due: 1, path: [] },
          history: [],
          waiting: [],
          seen: {},
        };
        for (let i = 0; i < 4; i++) {
          s = resume(s);
          expect(s.stories!.pending?.id).toBe(id);
          resolveStory(s, id, (n >> i) & 1);
          if (i < 3) follow(s);
        }
        expect(s.stories!.waiting).toHaveLength(0);
        expect(s.stories!.history).toHaveLength(4);
        s = resume(s);
        s.week = s.stories!.callbacks![0].due;
        tickStories(s, 1);
        tickStories(s, 1);
        expect(s.stories!.history).toHaveLength(5);
        expect(s.stories!.pending).toBeUndefined();
      }
    }
  });
});
