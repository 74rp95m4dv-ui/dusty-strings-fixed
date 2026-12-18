import { describe, expect, it } from "vitest";
import { CITIES, INITIAL_STATE, type GameState, type TourStop } from "../gameLogic";
import { advanceWithSimulation } from "../useGameState";
import { ensureLivingScene, claimScenePerk } from "./livingScene";
import { computeVenueForecast, forecastRoute, forecastStop, ratingForBand, ratingForFill } from "./venueForecast";

function state(): GameState {
  const game = structuredClone(INITIAL_STATE);
  game.fans = 2_000;
  game.fame = 12;
  game.rep = 10;
  game.money = 100_000;
  game.burnout = 0;
  game.weeksSinceRelease = 0;
  game.activePromotion = null;
  game.energy = 100;
  return game;
}

function tourStop(overrides: Partial<TourStop> = {}): TourStop {
  const city = CITIES.find(item => item.name === "Nashville, TN") ?? CITIES[0];
  const venue = city.venues[1];
  return {
    cityName: city.name,
    venueName: venue.name,
    venueTier: venue.tier,
    venueCap: venue.cap,
    venueCost: venue.cost,
    travelCost: city.travelCost,
    region: city.region,
    genreMod: city.genreMod,
    ...overrides,
  };
}

import { computeShowFill, showConditions, ticketResponse, fatigueAfterShow } from "./liveDemand";

describe("venue fill forecast", () => {
  it("smooths discounts and applies the capacity limit last", () => {
    const game = state();
    game.regularFans = 300;
    const conditions = showConditions(game,{shows:0,multiplier:1},0,0,1);
    const curve = Array.from({length:21},(_,i)=>ticketResponse(.5+i/10,conditions.priceSensitivity));
    expect(curve[5]).toBe(1);
    expect(curve.every((v,i)=>!i || v < curve[i-1])).toBe(true);
    expect(ticketResponse(.701,conditions.priceSensitivity)).toBeCloseTo(ticketResponse(.7,conditions.priceSensitivity),2);
    const result = computeShowFill({...game,...conditions,genreMod:{},decayIndex:0,capacity:40,
      ticketMultiplier:1,burnoutMultiplier:.7,sceneMultiplier:.8});
    expect(result.seats).toBe(40);
    expect(showConditions(state(),{shows:0,multiplier:1},0,0,1)).toEqual({});
  });

  it("projects a rest week without changing the artist's fatigue or regional history", () => {
    const game = state();
    game.regularFans = 200;
    game.tourFatigue = 80;
    game.tourQueue = [tourStop(), tourStop()];
    const region = {...game.regional};
    const roadFactor = () => forecastRoute(game).stops[1].factors.find(f=>f.label==="Travel and consecutive nights")!.value;
    const consecutive = parseInt(roadFactor());
    game.tourQueue[1].restBefore = true;
    expect(parseInt(roadFactor())).toBeGreaterThan(consecutive);
    expect(game.tourFatigue).toBe(80);
    expect(game.regional).toEqual(region);
  });

  it("widens the band in unfamiliar rooms and charges for road load", () => {
    const game = state();
    game.regularFans = 100;
    const local = showConditions(game,{shows:12,multiplier:1.3},5,0,1);
    const away = showConditions(game,{shows:0,multiplier:1},0,1400,3);
    expect(away.variance!).toBeGreaterThan(local.variance!);
    expect(away.roadMultiplier!).toBeLessThan(local.roadMultiplier!);
    expect(away.priceSensitivity!).toBeGreaterThan(local.priceSensitivity!);
    expect(fatigueAfterShow(game,1400,3)).toBeGreaterThan(fatigueAfterShow(game,0,1));
  });
  it.each([undefined,300])("lands the actual show inside the forecast band with %s regulars", regulars => {
    const game = state();
    game.regularFans = regulars;
    game.balanceProfile = "progression_v2";
    // Use a mid-size room so the band is not clamped at a sellout.
    const city = CITIES.find(item => item.name === "Nashville, TN") ?? CITIES[0];
    const venue = city.venues[2];
    const stop = tourStop({ venueName: venue.name, venueTier: venue.tier, venueCap: venue.cap, venueCost: venue.cost });
    game.tourActive = { shows: [stop], progress: 0, ticketMult: 1, demandDecayIndex: 0 };
    game.lastBusBreakdownWeek = 0;

    const forecast = forecastStop(game, stop);
    expect(forecast).not.toBeNull();
    expect(forecast!.highPct).toBeGreaterThan(forecast!.lowPct);
    game.tourActive.shows[0].forecastFill = forecast!.fillPct;
    game.tourActive.shows[0].forecastLow = forecast!.lowPct;
    game.tourActive.shows[0].forecastHigh = forecast!.highPct;

    const next = advanceWithSimulation(game);
    const actual = next.tourHistory[0];

    expect(actual.attendancePct).toBeGreaterThanOrEqual(forecast!.lowPct);
    expect(actual.attendancePct).toBeLessThanOrEqual(forecast!.highPct);
    expect(actual.seats).toBeGreaterThanOrEqual(forecast!.lowSeats);
    expect(actual.seats).toBeLessThanOrEqual(forecast!.highSeats);
    expect(forecast!.venueName).toBe(actual.venueName);
    expect(forecast!.ticket).toBe(actual.ticket);
    expect(next.log.some(entry => entry.msg.includes(`Forecast ${forecast!.lowPct}–${forecast!.highPct}% · Actual ${actual.attendancePct}%`))).toBe(true);
  });

  it("sells out a small room with a big draw", () => {
    const game = state();
    game.fans = 500_000;
    game.fame = 70;
    game.rep = 70;
    const stop = tourStop();
    const forecast = forecastStop(game, stop)!;
    expect(forecast.fillPct).toBe(100);
    expect(forecast.rating).toBe("Sold out");
    expect(forecast.seats).toBe(forecast.capacity);
  });

  it("shows a lower fill for a larger room and a higher ticket price", () => {
    const game = state();
    const city = CITIES.find(item => item.name === game.city) ?? CITIES[0];
    const small = city.venues[0];
    const big = city.venues[Math.min(4, city.venues.length - 1)];
    const smallForecast = computeVenueForecast(game, city.name, small.name)!;
    const bigForecast = computeVenueForecast(game, city.name, big.name)!;
    expect(smallForecast.fillPct).toBeGreaterThan(bigForecast.fillPct);
    expect(smallForecast.bookingCost).toBe(0);
    expect(bigForecast.bookingCost).toBeGreaterThan(0);

    game.tourTicketMult = 2.5;
    const pricey = computeVenueForecast(game, city.name, small.name)!;
    expect(pricey.fillPct).toBeLessThanOrEqual(smallForecast.fillPct);
  });

  it("projects later stops hotter as the tour builds an audience", () => {
    const game = state();
    ensureLivingScene(game);
    const stop = tourStop();
    game.tourQueue = [stop, { ...stop }, { ...stop }];
    const route = forecastRoute(game);
    expect(route.stops).toHaveLength(3);
    expect(route.stops[1].demand).toBeGreaterThanOrEqual(route.stops[0].demand);
    expect(route.seats).toBe(route.stops.reduce((sum, item) => sum + item.seats, 0));
    expect(route.lowSeats).toBeLessThanOrEqual(route.seats);
    expect(route.highSeats).toBeGreaterThanOrEqual(route.seats);
    expect(route.lowFillPct).toBeLessThanOrEqual(route.highFillPct);
  });

  it("packs projected stops into weeks at the route pace", () => {
    const game = state();
    const stop = tourStop();
    game.tourQueue = Array.from({ length: 5 }, () => ({ ...stop }));

    game.tourPace = 3;
    expect(forecastRoute(game).stops.map(item => item.showWeek)).toEqual([
      game.week + 1, game.week + 1, game.week + 1, game.week + 2, game.week + 2,
    ]);

    game.tourPace = 1;
    expect(forecastRoute(game).stops.map(item => item.showWeek)).toEqual([
      game.week + 1, game.week + 2, game.week + 3, game.week + 4, game.week + 5,
    ]);
  });

  it("substitutes an open room when the booked one is dark", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const sceneCity = game.scene!.cities[city];
    const stop = tourStop({ cityName: city });
    const booked = sceneCity.venues.find(venue => venue.venueName === stop.venueName) ?? sceneCity.venues[1];
    booked.closedUntilWeek = game.week + 6;
    booked.health = 20;

    const forecast = forecastStop(game, { ...stop, venueName: booked.venueName, venueTier: booked.tier });
    expect(forecast).not.toBeNull();
    expect(forecast!.substitutedFrom).toBe(booked.venueName);
    expect(forecast!.venueName).not.toBe(booked.venueName);
    expect(forecast!.bookable).toBe(true);
  });

  it("labels fill bands consistently", () => {
    expect(ratingForFill(100)).toBe("Sold out");
    expect(ratingForFill(85)).toBe("Strong");
    expect(ratingForFill(60)).toBe("Solid");
    expect(ratingForFill(40)).toBe("Toss-up");
    expect(ratingForFill(10)).toBe("Long shot");
    expect(ratingForBand(100, 100)).toBe("Sold out");
    expect(ratingForBand(88, 100)).toBe("Could sell out");
    expect(ratingForBand(60, 72)).toBe("Solid");
  });
});

describe("claimed scene perks in forecasts", () => {
  it("lifts the ticket and names the claimable perks in the breakdown", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const venue = game.scene!.cities[city].venues[1];
    const baseline = computeVenueForecast(game, city, venue.venueName)!;

    game.scene!.cities[city].standing = 100;
    ensureLivingScene(game);
    expect(claimScenePerk(game, city, "regulars_due").ok).toBe(true);
    expect(claimScenePerk(game, city, "key_to_city").ok).toBe(true);

    const boosted = computeVenueForecast(game, city, venue.venueName)!;
    expect(boosted.ticket).toBeGreaterThan(baseline.ticket);
    expect(boosted.factors.some(factor => factor.label === "Key to the City")).toBe(true);
    expect(boosted.factors.some(factor => factor.label === "Regular's Due")).toBe(true);
  });

  it("keeps the next show inside the band after claiming Key to the City", () => {
    const game = state();
    ensureLivingScene(game);
    const city = game.scene!.hometown;
    const venue = game.scene!.cities[city].venues[1];
    game.scene!.cities[city].standing = 100;
    ensureLivingScene(game);
    expect(claimScenePerk(game, city, "key_to_city").ok).toBe(true);

    const stop = tourStop({ cityName: city, venueName: venue.venueName, venueTier: venue.tier });
    game.tourActive = { shows: [stop], progress: 0, ticketMult: 1, demandDecayIndex: 0 };
    game.lastBusBreakdownWeek = 0;

    const forecast = forecastStop(game, stop)!;
    game.tourActive.shows[0].forecastLow = forecast.lowPct;
    game.tourActive.shows[0].forecastHigh = forecast.highPct;
    const next = advanceWithSimulation(game);
    const actual = next.tourHistory[0];

    expect(forecast.ticket).toBe(actual.ticket);
    expect(actual.attendancePct).toBeGreaterThanOrEqual(forecast.lowPct);
    expect(actual.attendancePct).toBeLessThanOrEqual(forecast.highPct);
  });
});
