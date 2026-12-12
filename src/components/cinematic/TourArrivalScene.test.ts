import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { TourCinematicDetails } from "../CinematicFramework";
import { TourArrivalScene } from "./TourArrivalScene";

const tour: TourCinematicDetails = {
  artistName: "Eric Nelson",
  cityName: "Nashville, TN",
  venueName: "Ryman Auditorium",
  showNumber: 1,
  totalShows: 12,
  week: 7,
};

function render(overrides: Partial<TourCinematicDetails> = {}, stage = 5) {
  return renderToStaticMarkup(createElement(TourArrivalScene, {
    tour: { ...tour, ...overrides },
    stage,
    isLeaving: false,
    onSkip: vi.fn(),
  }));
}

describe("TourArrivalScene", () => {
  it("renders the city title, marquee billing, and live stage layers", () => {
    const html = render();

    expect(html).toContain('data-theme="nashville"');
    expect(html).toContain("Nashville");
    expect(html).toContain("TN");
    expect(html).toContain("Ryman Auditorium");
    expect(html).toContain("Eric Nelson");
    expect(html).toContain("Show 1 of 12");
    expect(html).toContain("Week 7");
    expect(html).toContain("Skip intro");
    expect(html).toContain("house-billing");
    expect(html).toContain("arrival-skyline");
    expect(html).toContain("arrival-bridge");
    expect(html).toContain("arrival-guardrail");
    expect(html).toContain("is-lit");
  });

  it("supports a billing band name and long artist names", () => {
    const html = render({
      artistName: "The Extremely Long and Winding Road Revue of East Tennessee",
      bandName: "The Bear River",
    });

    expect(html).toContain("The Bear River");
    expect(html).toContain("lengthAdjust");
  });

  it("holds billing until the bulbs have finished, then brings in fans and the coach", () => {
    expect(render({}, 3)).toContain('data-shot="dark"');
    expect(render({}, 4)).not.toContain("house-billing");
    expect(render({}, 5)).toContain("February 12, 1990");
    expect(render({}, 6)).toContain("house-fan");
    expect(render({}, 6)).not.toContain("house-coach");
    expect(render({}, 7)).toContain("house-coach");
    expect(render({}, 8)).toContain('data-shot="push"');
  });

  it.each([
    ["Bluebird Cafe", 1, "club"], ["Ryman Auditorium", 5, "theater"],
    ["Forum", 6, "arena"], ["Field", 7, "stadium"], ["River Fest", 7, "festival"]
  ] as const)("selects the setting for %s", (venueName, venueTier, kind) => {
    expect(render({venueName, venueTier})).toContain('data-venue="' + kind + '"');
  });

  it("bills confirmed achievements and booking details", () => {
    expect(render({ hometown: true })).toContain("Welcome Home");
    expect(render({ grammy: true })).toContain("Grammy Winner");
    expect(render({ secondShow: true })).toContain("Second Show Added");
    expect(render({ numberOne: true })).toContain("#1 on the Charts");
    expect(render({ soldOut: true })).toContain("Sold Out");
    expect(render()).not.toContain("Sold Out");
  });

  it("switches the environment theme and landmark per destination", () => {
    const html = render({ cityName: "Memphis, TN", venueName: "Lafayette's Music Room" });

    expect(html).toContain('data-theme="memphis"');
    expect(html).toContain("arrival-landmark--pyramid");
  });

  it("keeps a stable fallback theme for an unknown destination", () => {
    const html = render({ cityName: "Nowhere, ZZ" });
    expect(html).toMatch(/data-theme="(heartland|delta|pine)"/);
  });
});
