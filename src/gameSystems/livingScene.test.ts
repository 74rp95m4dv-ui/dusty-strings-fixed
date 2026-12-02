import { describe, expect, it } from "vitest";
import { CITIES, INITIAL_STATE, type GameState } from "../gameLogic";
import { advanceWithSimulation } from "../useGameState";
import {
  ACTS_PER_CITY,
  MAX_SCENE_EVENTS,
  ensureLivingScene,
  getBestOpenVenue,
  getSceneHeadlineEvents,
  getSceneShowContext,
  getSceneStandingTier,
  readLivingScene,
  recordSceneShow,
  tickLivingScene,
  venueStatus,
} from "./livingScene";

function state(): GameState {
  return structuredClone(INITIAL_STATE);
}

describe("living scene seeding", () => {
  it("seeds every city deterministically without touching Math.random", () => {
    const first = state();
    const second = state();
    const originalRandom = Math.random;
    Math.random = () => {
      throw new Error("scene generation must not use Math.random");
    };
    try {
      ensureLivingScene(first);
      ensureLivingScene(second);
    } finally {
      Math.random = originalRandom;
    }

    expect(first.scene).toBeDefined();
    expect(Object.keys(first.scene!.cities)).toHaveLength(CITIES.length);
    for (const city of CITIES) {
      expect(first.scene!.cities[city.name].acts).toHaveLength(ACTS_PER_CITY);
      expect(first.scene!.cities[city.name].venues).toHaveLength(city.venues.length);
    }
    expect(first.scene).toEqual(second.scene);
  });

  it("never overwrites stored standing, health, or acts on a later pass", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const sceneCity = game.scene!.cities[city];
    sceneCity.standing = 61;
    sceneCity.venues[1].health = 12;
    sceneCity.acts[0].buzz = 77;

    ensureLivingScene(game);

    expect(game.scene!.cities[city].standing).toBe(61);
    expect(game.scene!.cities[city].venues[1].health).toBe(12);
    expect(game.scene!.cities[city].acts[0].buzz).toBe(77);
    expect(game.scene!.version).toBe(1);
  });

  it("keeps the serialized scene within a sane save budget", () => {
    const game = state();
    ensureLivingScene(game);
    expect(JSON.stringify(game.scene).length).toBeLessThan(100_000);
  });
});

describe("living scene weekly tick", () => {
  it("stays bounded and lets local acts release over a year", () => {
    const game = state();
    ensureLivingScene(game);
    for (let week = 2; week <= 60; week++) {
      game.week = week;
      tickLivingScene(game);
    }

    expect(game.scene!.events.length).toBeGreaterThan(0);
    expect(game.scene!.events.length).toBeLessThanOrEqual(MAX_SCENE_EVENTS);
    const home = game.scene!.cities[game.scene!.hometown];
    expect(home.acts.some(act => !!act.lastReleaseTitle)).toBe(true);

    for (const city of CITIES) {
      const sceneCity = game.scene!.cities[city.name];
      expect(sceneCity.standing).toBeGreaterThanOrEqual(0);
      expect(sceneCity.standing).toBeLessThanOrEqual(100);
      for (const act of sceneCity.acts) {
        expect(act.buzz).toBeGreaterThanOrEqual(0);
        expect(act.buzz).toBeLessThanOrEqual(100);
      }
      for (const venue of sceneCity.venues) {
        expect(venue.health).toBeGreaterThanOrEqual(0);
        expect(venue.health).toBeLessThanOrEqual(100);
      }
    }
  });

  it("does not tick twice in the same week", () => {
    const game = state();
    ensureLivingScene(game);
    game.week = 5;
    tickLivingScene(game);
    const events = game.scene!.events.length;
    tickLivingScene(game);
    expect(game.scene!.events.length).toBe(events);
    expect(game.scene!.lastTickWeek).toBe(5);
  });

  it("cools standing after two quiet weeks", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const sceneCity = game.scene!.cities[city];
    sceneCity.standing = 50;
    sceneCity.lastStandingWeek = 2;

    game.week = 3;
    tickLivingScene(game);
    expect(sceneCity.standing).toBe(50);

    game.week = 5;
    tickLivingScene(game);
    expect(sceneCity.standing).toBe(49);

    game.week = 6;
    tickLivingScene(game);
    expect(sceneCity.standing).toBe(48);
  });
});

describe("living scene shows", () => {
  it("awards standing and health for a packed room", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const venue = game.scene!.cities[city].venues[1];
    const before = venue.health;

    const result = recordSceneShow(game, city, venue.venueName, 90);

    expect(result.standingDelta).toBe(2);
    expect(result.standing).toBe(2);
    expect(venue.health).toBe(Math.min(100, before + 5));
    expect(result.standingTier.label).toBe("New in Town");
  });

  it("closes a struggling room but never the tier-one room", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const sceneCity = game.scene!.cities[city];
    const room = sceneCity.venues[2];
    room.health = 2;

    const result = recordSceneShow(game, city, room.venueName, 10);
    expect(result.closed).toBe(true);
    expect(room.closedUntilWeek).toBeGreaterThan(game.week);
    expect(venueStatus(room.health, room.closedUntilWeek, game.week)).toBe("closed");

    const tiny = sceneCity.venues[0];
    for (let show = 0; show < 20; show++) recordSceneShow(game, city, tiny.venueName, 5);
    expect(tiny.health).toBeGreaterThanOrEqual(5);
    expect(venueStatus(tiny.health, tiny.closedUntilWeek, game.week)).not.toBe("closed");
    expect(getBestOpenVenue(game, city, 3)).not.toBeNull();
  });

  it("caps standing and reports the top tier", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const room = game.scene!.cities[city].venues[1];
    for (let show = 0; show < 80; show++) recordSceneShow(game, city, room.venueName, 95);
    expect(game.scene!.cities[city].standing).toBe(100);
    expect(getSceneStandingTier(100).label).toBe("Hometown Hero");
  });

  it("keeps the combined scene modifier inside its advertised band", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const sceneCity = game.scene!.cities[city];
    const room = sceneCity.venues[1];

    sceneCity.standing = 100;
    sceneCity.mood = { genre: game.genre, themeId: "hometown", label: "Everything is working", untilWeek: game.week + 5 };
    for (const venue of sceneCity.venues) venue.health = 95;
    expect(getSceneShowContext(game, city, room.venueName).multiplier).toBeLessThanOrEqual(1.1);

    sceneCity.standing = 0;
    sceneCity.mood = { genre: game.genre === "Country" ? "Blues" : "Country", themeId: "loss", label: "A quiet month", untilWeek: game.week + 5 };
    for (const venue of sceneCity.venues) venue.health = 10;
    expect(getSceneShowContext(game, city, room.venueName).multiplier).toBeGreaterThanOrEqual(0.9);
  });
});

describe("scene news", () => {
  it("surfaces at most two recent headlines", () => {
    const game = state();
    ensureLivingScene(game);
    for (let week = 2; week <= 20; week++) {
      game.week = week;
      tickLivingScene(game);
    }
    const headlines = getSceneHeadlineEvents(game, 2);
    expect(headlines.length).toBeLessThanOrEqual(2);
    expect(headlines.every(event => event.week >= game.week - 1)).toBe(true);
    expect(readLivingScene(game).cities[game.scene!.hometown]).toBeDefined();
  });
});

describe("living scene on the road", () => {
  it("moves a date to an open room when the booked room goes dark", () => {
    const game = state();
    game.artistName = "Dark Room Test";
    game.fans = 5_000;
    game.fame = 20;
    game.rep = 20;
    game.money = 50_000;
    game.energy = 100;
    ensureLivingScene(game);

    const cityName = game.scene!.hometown;
    const city = CITIES.find(item => item.name === cityName)!;
    const booked = game.scene!.cities[cityName].venues[1];
    game.tourActive = {
      shows: [{
        cityName,
        venueName: booked.venueName,
        venueCap: city.venues[1].cap,
        venueCost: city.venues[1].cost,
        venueTier: city.venues[1].tier,
        travelCost: city.travelCost,
        region: city.region,
        genreMod: city.genreMod,
      }],
      progress: 0,
      ticketMult: 1,
      demandDecayIndex: 0,
    };
    booked.closedUntilWeek = game.week + 6;
    booked.health = 10;

    const next = advanceWithSimulation(game);

    expect(next.tourHistory[0].venueName).not.toBe(booked.venueName);
    expect(next.log.some(entry => entry.msg.includes("was dark"))).toBe(true);
    expect(next.log.some(entry => entry.msg.includes("Local scene:"))).toBe(true);
    expect(next.scene!.cities[cityName].showsPlayed).toBe(1);
  });
});
