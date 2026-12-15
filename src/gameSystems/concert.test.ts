import { it, describe, expect } from "vitest";
import { CITIES, INITIAL_STATE, type GameState, type CatalogEntry } from "../gameLogic";
import { advanceWithSimulation, answerSet } from "../useGameState";
import { normalizeGameState } from "../stateIntegrity";
import { createSaveEnvelope } from "../persistence";
import { createSimulation } from "../simulation";
import { autoSet, readRoom, practice, makeNight, playSet, type Mode } from "./concert";

function route(mode: Mode = "every", count = 3) {
  const s = structuredClone(INITIAL_STATE);
  Object.assign(s, {
    screen: "game",
    city: "Nashville, TN",
    money: 20000,
    fans: 50000,
    rep: 40,
    fame: 38,
    superfans: 420,
    energy: 100,
    showMode: mode,
    simulation: createSimulation(123),
  });
  const shows = CITIES.slice(0, count).map((city) => {
    const v = city.venues[0];
    return {
      cityName: city.name,
      region: city.region,
      genreMod: city.genreMod,
      travelCost: city.travelCost,
      venueName: v.name,
      venueTier: v.tier,
      venueCap: v.cap,
      venueCost: v.cost,
    };
  });
  s.tourActive = { shows, progress: 0, ticketMult: 1, demandDecayIndex: 0, showsPerWeek: 3 };
  return normalizeGameState(s);
}
function choose(s: GameState, key: string) {
  const { night, answers } = s.pendingSet!;
  return answerSet(s, { index: night.index, step: answers[night.index]?.length ?? 0, key });
}
function reload(s: GameState): GameState {
  return normalizeGameState(JSON.parse(JSON.stringify(createSaveEnvelope(s))).state);
}
describe("Under the Lights", () => {
  it("saves each decision without prematurely charging, rewarding or advancing", () => {
    const original = route("every", 1);
    let s = advanceWithSimulation(original);
    expect(advanceWithSimulation(s)).toBe(s);
    for (const key of ["hit", "sing", "big"]) {
      s = reload(s);
      expect(s.money).toBe(original.money);
      expect(s.week).toBe(original.week);
      expect(s.simulation).toEqual(original.simulation);
      expect(s.tourHistory).toHaveLength(0);
      s = choose(s, key);
    }
    expect(s.tourHistory).toHaveLength(1);
    expect(s.tourHistory[0].live?.encore).toBe(true);
    expect(s.weeklyLedger).toHaveLength(1);
    expect(s.totalShows).toBe(1);
    expect(s.showRecap).toBe(true);
    expect(s.week).toBe(2);
    expect(answerSet(s, { index: 0, step: 2, key: "big" })).toBe(s);
    expect(s.tourWrapPresentation?.completedShows).toBe(1);
  });
  it("runs automatic and simulated weeks through the same finances and random stream", () => {
    const a = advanceWithSimulation(route("auto"));
    const b = choose(reload(advanceWithSimulation(route())), "week");
    expect(b.tourHistory.map((h) => h.net)).toEqual(a.tourHistory.map((h) => h.net));
    expect(b.money).toBe(a.money);
    expect(b.energy).toBe(a.energy);
    expect(b.simulation).toEqual(a.simulation);
    expect(b.weeklyLedger).toEqual(a.weeklyLedger);
    expect(b.totalShows).toBe(3);
  });
  it("honors the featured stop and resolves the remaining shows", () => {
    const s = route("featured", 4);
    s.featuredStop = 1;
    const first = advanceWithSimulation(s);
    expect(first.pendingSet!.night.index).toBe(1);
    const end = choose(first, "sim");
    expect(end.pendingSet).toBeUndefined();
    expect(end.tourActive?.progress).toBe(3);
    expect(end.pendingTourAftercare?.showsPlayed).toBe(3);
  });
  it("keeps earlier decisions when skipping and rejects stale actions", () => {
    let s = advanceWithSimulation(route());
    s = choose(s, "new");
    expect(answerSet(s, { index: 0, step: 0, key: "new" })).toBe(s);
    expect(choose(s, "nope")).toBe(s);
    const next = choose(reload(s), "sim");
    expect(next.pendingSet?.night.index).toBe(1);
    const end = choose(reload(next), "week");
    expect(end.tourHistory[2]?.live?.cost).toBe(10);
    expect(end.tourHistory).toHaveLength(3);
  });
  it("carries encore energy costs into the next date and holds ticket sales fixed", () => {
    const s = choose(choose(advanceWithSimulation(route()), "hit"), "sing");
    const big = choose(s, "big"),
      stop = choose(s, "close");
    expect(big.pendingSet!.night.energy).toBe(stop.pendingSet!.night.energy - 7);
    expect(choose(big, "week").tourHistory[2].seats).toBe(choose(stop, "week").tourHistory[2].seats);
  });
  it("ignores rest weeks, limits exhausted performers and makes practice free", () => {
    const s = route();
    s.tourActive!.shows[0].restBefore = true;
    expect(advanceWithSimulation(s).pendingSet).toBeUndefined();
    const copy = structuredClone(s);
    const n = practice(s, false);
    expect(readRoom(n, ["soft"]).bond).toBeGreaterThan(readRoom(n, ["hit"]).bond);
    expect(readRoom(n, autoSet(n, [])).cost).toBe(8);
    expect(s).toEqual(copy);
    const tired = route();
    tired.energy = 7;
    const pending = advanceWithSimulation(tired);
    expect(choose(pending, "new")).toBe(pending);
  });
  it("remembers the local song, honors named picks and counts each performed track once", () => {
    const s = route("auto");
    s.catalog = [
      {
        id: "record",
        title: "EP",
        tracks: ["A", "B", "C", "D"].map((name) => ({ name, recordingId: name, plays: 0 })),
      } as unknown as CatalogEntry,
    ];
    s.spotlightSongs = ["D", "B", "C"];
    const show = s.tourActive!.shows[0];
    const n = makeNight(s, show, 400, 400);
    const { room } = playSet(s, n);
    expect(room.song.title).toBe("C");
    expect(s.catalog[0].tracks.map((t) => t.plays)).toEqual([0, 1, 1, 1]);
    s.tourHistory = [
      {
        cityName: show.cityName,
        venueName: show.venueName,
        week: 5,
        live: { song: room.song, bond: 75 },
      } as GameState["tourHistory"][number],
    ];
    expect(makeNight(s, show, 40, 400).request).toBeUndefined();
    s.week = 12;
    expect(makeNight(s, show, 40, 400).request?.title).toBe("C");
    expect(makeNight(s, s.tourActive!.shows[1], 40, 400).request).toBeUndefined();
    s.catalog = [];
    expect(makeNight(s, show, 40, 400).request).toBeUndefined();
  });
});
