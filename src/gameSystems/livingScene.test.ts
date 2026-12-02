import { describe, expect, it } from "vitest";
import { CITIES, INITIAL_STATE, type GameState, type LivingScene, type SceneCity } from "../gameLogic";
import { advanceWithSimulation } from "../useGameState";
import {
  ACTS_PER_CITY,
  MAX_SCENE_CREDITS,
  MAX_SCENE_EVENTS,
  claimScenePerk,
  ensureLivingScene,
  getActRelationship,
  getBestOpenVenue,
  getSceneActionQuote,
  getSceneCredits,
  getSceneHeadlineEvents,
  getScenePerkMods,
  getScenePerkStatuses,
  getSceneShowContext,
  getSceneStandingTier,
  performSceneAction,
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

describe("scene relationships", () => {
  it("maps relationship values to actionable tiers", () => {
    expect(getActRelationship(-40).tier).toBe("hostile");
    expect(getActRelationship(0).canSitIn).toBe(true);
    expect(getActRelationship(0).canCoWrite).toBe(false);
    expect(getActRelationship(40).canCoWrite).toBe(true);
    expect(getActRelationship(90).tier).toBe("close");
  });
});

describe("scene actions", () => {
  function sceneGame(): GameState {
    const game = state();
    ensureLivingScene(game);
    return game;
  }

  it("works the hometown and cities that have hosted a show", () => {
    const game = sceneGame();
    const home = game.scene!.hometown;
    const homeAct = game.scene!.cities[home].acts[0];
    homeAct.relationship = 0;
    const other = CITIES.find(city => city.name !== home)!;
    const otherAct = game.scene!.cities[other.name].acts[0];

    expect(getSceneActionQuote(game, home, "sit_in", homeAct.id).available).toBe(true);
    const locked = getSceneActionQuote(game, other.name, "sit_in", otherAct.id);
    expect(locked.available).toBe(false);
    expect(locked.reason).toContain("Play a show");

    game.scene!.cities[other.name].lastVisitWeek = game.week;
    expect(getSceneActionQuote(game, other.name, "sit_in", otherAct.id).available).toBe(true);
  });

  it("allows one action per city per week", () => {
    const game = sceneGame();
    const home = game.scene!.hometown;
    const [first, second] = game.scene!.cities[home].acts;
    first.relationship = 0;
    second.relationship = 0;

    expect(performSceneAction(game, "sit_in", home, first.id).ok).toBe(true);
    const blocked = getSceneActionQuote(game, home, "sit_in", second.id);
    expect(blocked.available).toBe(false);
    expect(blocked.reason).toContain("already worked");

    game.week += 1;
    expect(getSceneActionQuote(game, home, "sit_in", second.id).available).toBe(true);
  });

  it("resolves actions deterministically from the simulation seed", () => {
    const first = sceneGame();
    const home = first.scene!.hometown;
    first.scene!.cities[home].acts[0].relationship = 0;
    const second = structuredClone(first);

    const originalRandom = Math.random;
    Math.random = () => {
      throw new Error("scene actions must not use Math.random");
    };
    let firstResult;
    let secondResult;
    try {
      firstResult = performSceneAction(first, "sit_in", home, first.scene!.cities[home].acts[0].id);
      secondResult = performSceneAction(second, "sit_in", home, second.scene!.cities[home].acts[0].id);
    } finally {
      Math.random = originalRandom;
    }

    expect(firstResult).toEqual(secondResult);
    expect(first.fans).toBe(second.fans);
    expect(first.scene!.cities[home].acts[0].relationship).toBe(second.scene!.cities[home].acts[0].relationship);
  });

  it("gates co-writes behind friendship and records a credit", () => {
    const game = sceneGame();
    const home = game.scene!.hometown;
    const act = game.scene!.cities[home].acts[0];
    act.relationship = 0;

    const locked = getSceneActionQuote(game, home, "co_write", act.id);
    expect(locked.available).toBe(false);
    expect(locked.reason).toContain("Friend");

    act.relationship = 45;
    expect(getSceneActionQuote(game, home, "co_write", act.id).available).toBe(true);
    const result = performSceneAction(game, "co_write", home, act.id);
    expect(result.ok).toBe(true);
    expect(result.credit?.title).toBeTruthy();
    expect(getSceneCredits(game, home)[0].title).toBe(result.credit!.title);
    expect(game.scene!.cities[home].acts[0].collabCount).toBe(1);
  });

  it("helps a closed room reopen and charges by venue tier", () => {
    const game = sceneGame();
    const home = game.scene!.hometown;
    const venue = game.scene!.cities[home].venues[1];
    venue.closedUntilWeek = game.week + 6;

    const quote = getSceneActionQuote(game, home, "lend_hand", venue.venueName);
    expect(quote.available).toBe(true);
    expect(quote.money).toBe(venue.tier * 50);

    const before = venue.closedUntilWeek;
    const result = performSceneAction(game, "lend_hand", home, venue.venueName);
    expect(result.ok).toBe(true);
    expect(venue.closedUntilWeek).toBe(before - 2);
    expect(game.scene!.cities[home].standing).toBe(2);
  });

  it("reports energy and money gates without performing the action", () => {
    const game = sceneGame();
    const home = game.scene!.hometown;
    const act = game.scene!.cities[home].acts[0];
    act.relationship = 0;

    game.energy = 3;
    const tired = getSceneActionQuote(game, home, "sit_in", act.id);
    expect(tired.available).toBe(false);
    expect(tired.reason).toContain("energy");

    game.energy = 100;
    game.money = 0;
    const broke = getSceneActionQuote(game, home, "lend_hand", game.scene!.cities[home].venues[0].venueName);
    expect(broke.available).toBe(false);
    expect(broke.reason).toContain("Need");
    expect(performSceneAction(game, "lend_hand", home, game.scene!.cities[home].venues[0].venueName).ok).toBe(false);
  });
});

describe("standing perks", () => {
  it("unlocks perks from standing and only pays a grant once", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    const city = game.scene!.cities[home];
    city.standing = 50;
    ensureLivingScene(game);

    expect(getScenePerkStatuses(city).find(item => item.perk.id === "scene_grant")!.state).toBe("claimable");
    const money = game.money;
    const fans = game.fans;
    const result = claimScenePerk(game, home, "scene_grant");
    expect(result.ok).toBe(true);
    expect(game.money).toBe(money + 400);
    expect(game.fans).toBe(fans + 200);
    expect(getScenePerkStatuses(city).find(item => item.perk.id === "scene_grant")!.state).toBe("claimed");
    expect(claimScenePerk(game, home, "scene_grant").ok).toBe(false);
  });

  it("keeps an earned tier claimable after standing falls", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    const city = game.scene!.cities[home];
    city.standing = 50;
    ensureLivingScene(game);
    city.standing = 38;

    expect(getScenePerkStatuses(city).find(item => item.perk.id === "scene_grant")!.state).toBe("claimable");
    expect(claimScenePerk(game, home, "scene_grant").ok).toBe(true);
  });

  it("applies claimed perks to action costs and show context", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    const city = game.scene!.cities[home];
    const venue = city.venues[1];
    const act = city.acts[0];
    act.relationship = 0;
    city.standing = 100;
    ensureLivingScene(game);
    const before = getSceneShowContext(game, home, venue.venueName);

    expect(claimScenePerk(game, home, "local_knowledge").ok).toBe(true);
    expect(claimScenePerk(game, home, "regulars_due").ok).toBe(true);
    expect(claimScenePerk(game, home, "key_to_city").ok).toBe(true);

    const mods = getScenePerkMods(city);
    expect(mods.energyCostMod).toBe(0.8);
    expect(mods.repBonus).toBe(1);
    expect(mods.ticketMod).toBe(1.1);
    expect(getSceneActionQuote(game, home, "sit_in", act.id).energy).toBe(10);

    const after = getSceneShowContext(game, home, venue.venueName);
    expect(after.ticketMod).toBeCloseTo(before.ticketMod * 1.1);
    expect(after.repBonus).toBe(before.repBonus + 1);
  });

  it("stops standing from fading once the city gives you its key", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    const city = game.scene!.cities[home];
    city.standing = 100;
    ensureLivingScene(game);
    expect(claimScenePerk(game, home, "key_to_city").ok).toBe(true);

    city.lastStandingWeek = 2;
    game.week = 8;
    tickLivingScene(game);
    expect(city.standing).toBe(100);
  });

  it("rejects claiming a tier that has not been reached", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    const city = game.scene!.cities[home];
    city.standing = 10;
    ensureLivingScene(game);

    const result = claimScenePerk(game, home, "key_to_city");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("100");
  });
});

describe("slice-two scene migration", () => {
  it("seeds perk unlocks while preserving relationships, standing, and credits", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    const city = game.scene!.cities[home];
    city.standing = 52;
    city.acts[0].relationship = 33;
    delete (city as Partial<SceneCity>).lastActionWeek;
    delete (city as Partial<SceneCity>).unlockedPerks;
    delete (city as Partial<SceneCity>).claimedPerks;
    delete (game.scene as Partial<LivingScene>).credits;

    ensureLivingScene(game);

    expect(city.standing).toBe(52);
    expect(city.acts[0].relationship).toBe(33);
    expect(city.unlockedPerks).toEqual(expect.arrayContaining(["local_knowledge", "scene_grant"]));
    expect(city.claimedPerks).toEqual([]);
    expect(game.scene!.credits).toEqual([]);
  });

  it("caps stored credits at the save budget", () => {
    const game = state();
    ensureLivingScene(game);
    const home = game.scene!.hometown;
    game.scene!.credits = Array.from({ length: MAX_SCENE_CREDITS + 5 }, (_, index) => ({
      id: `credit-${index}`,
      week: 1,
      cityName: home,
      actId: "act",
      actName: "A Local Act",
      title: `Song ${index}`,
      quality: 60,
      kind: "co_write" as const,
    }));

    ensureLivingScene(game);
    expect(game.scene!.credits).toHaveLength(MAX_SCENE_CREDITS);
  });
});
