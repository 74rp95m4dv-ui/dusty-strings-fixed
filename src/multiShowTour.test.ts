import { describe, expect, it } from "vitest";
import { CITIES, INITIAL_STATE, type GameState, type TourStop } from "./gameLogic";
import { createSimulation } from "./simulation";
import { advanceWithSimulation } from "./useGameState";

function state(): GameState {
  const s = structuredClone(INITIAL_STATE);
  s.simulation = createSimulation(123);
  s.week = 1;
  // Keep the bus breakdown out of these assertions; touring pace is the subject.
  s.lastBusBreakdownWeek = 0;
  s.fans = 100_000;
  s.superfans = 5_000;
  s.money = 100_000;
  s.energy = 100;
  s.fame = 40;
  s.rep = 50;
  s.burnout = 0;
  return s;
}

function stop(index: number): TourStop {
  const city = CITIES[index % CITIES.length];
  const venue = city.venues[0];
  return {
    cityName: city.name,
    region: city.region,
    genreMod: city.genreMod,
    travelCost: city.travelCost,
    venueName: venue.name,
    venueTier: venue.tier,
    venueCap: venue.cap,
    venueCost: venue.cost,
  };
}

function route(count: number): TourStop[] {
  return Array.from({ length: count }, (_, index) => stop(index));
}

describe("tour pacing", () => {
  it("settles three stops in one week at working pace", () => {
    const s = state();
    const shows = route(5);
    s.tourActive = { shows, progress: 0, ticketMult: 1, demandDecayIndex: 0, showsPerWeek: 3 };

    const next = advanceWithSimulation(s);

    expect(next.week).toBe(2);
    expect(next.tourActive?.progress).toBe(3);
    expect(next.tourHistory).toHaveLength(3);
    expect(next.tourHistory.every(show => show.week === 2)).toBe(true);
    expect(next.pendingTourAftercare?.cityName).toBe(shows[2].cityName);
    expect(next.pendingTourAftercare?.showsPlayed).toBe(3);
    // Four burnout per show, and no recovery while the tour is running.
    expect(next.burnout).toBeCloseTo(12);
  });

  it("keeps legacy tours on the old one-show-a-week rhythm", () => {
    const s = state();
    s.tourActive = { shows: route(4), progress: 0, ticketMult: 1, demandDecayIndex: 0 };

    const next = advanceWithSimulation(s);

    expect(next.tourActive?.progress).toBe(1);
    expect(next.tourHistory).toHaveLength(1);
    expect(next.pendingTourAftercare?.showsPlayed).toBe(1);
  });

  it("plays out the remaining dates without overflowing a short route", () => {
    const s = state();
    s.tourActive = { shows: route(3), progress: 0, ticketMult: 1, demandDecayIndex: 0, showsPerWeek: 4 };

    const next = advanceWithSimulation(s);

    expect(next.tourActive).toBeNull();
    expect(next.tourHistory).toHaveLength(3);
    expect(next.tourWrapPresentation?.completedShows).toBe(3);
    expect(next.pendingTourAftercare).toBeNull();
  });

  it("leaves the rest of the week queued when a date is cancelled", () => {
    // Burnout cancellations are rolled from the simulation PRNG. Search seeds
    // for the exact shape: date one plays, date two cancels, date three waits.
    let found: GameState | null = null;
    for (let seed = 1; seed <= 80 && !found; seed++) {
      const s = state();
      s.simulation = createSimulation(seed);
      s.burnout = 90;
      s.tourActive = { shows: route(4), progress: 0, ticketMult: 1, demandDecayIndex: 0, showsPerWeek: 3 };
      const next = advanceWithSimulation(s);
      if (next.tourActive?.progress === 2 && next.pendingTourAftercare?.showsPlayed === 1) found = next;
    }

    expect(found).not.toBeNull();
    expect(found!.tourActive?.progress).toBe(2);
    expect(found!.tourHistory).toHaveLength(1);
    expect(found!.tourActive?.shows).toHaveLength(4);
  });
});
