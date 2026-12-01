import { describe, expect, it } from "vitest";
import {
  INITIAL_STATE,
  createTrackDevelopment,
  type CatalogEntry,
  type GameState,
  type RecordingProject,
  type SongOrigin,
  type TrackEntry,
} from "../gameLogic";
import { getSongStrengths } from "./careerDepth";
import { getTrackRatingBounds } from "../recordingForecast";
import {
  SIGNATURE_MIN_HEAT,
  SIGNATURE_MIN_WEEKS,
  buildSongSparkContext,
  distributeReleaseStreams,
  ensureSongbookState,
  evaluateSignatureSong,
  getSignatureSongView,
  getSongOriginOptions,
} from "./songbook";

function state(): GameState {
  return structuredClone(INITIAL_STATE);
}

/** Reads through a call so TypeScript's flow narrowing doesn't hide mutations made by the engine. */
function presentationOf(value: GameState) {
  return value.signaturePresentation;
}

function makeTrack(name: string): TrackEntry {
  return { name, development: createTrackDevelopment() };
}

function makeRelease(overrides: Partial<CatalogEntry> = {}): CatalogEntry {
  return {
    id: "rel-1",
    title: "Test Record",
    type: "Album",
    genre: "Country",
    quality: 70,
    outcome: "Moderate",
    lifecycle: "Normal",
    decayRate: 0.96,
    streamFloor: 0,
    weeklyStreams: 1_000,
    peakStreams: 100_000,
    totalStreams: 50_000,
    releasedWeek: 1,
    weeksActive: 10,
    comebackCooldown: 0,
    tracks: [makeTrack("Lead"), makeTrack("Deep Cut")],
    hasMusicVideo: false,
    ...overrides,
  };
}

function project(): RecordingProject {
  return {
    type: "Single",
    title: "New story",
    genre: "Country",
    producerId: "self",
    studioId: "home_studio",
    tracks: [makeTrack("First")],
    weeksLeft: 3,
    totalWeeks: 3,
    minTracks: 1,
    maxTracks: 1,
    marketingBudget: 0,
  };
}

function customOrigin(overrides: Partial<SongOrigin> = {}): SongOrigin {
  return {
    kind: "loss",
    label: "The one about your father",
    text: "Written at 3 a.m. in a Tulsa motel.",
    stat: "lyrics",
    effect: { quality: 0.3, appeal: 0, lyrics: 0.5, hook: 0, live: 0 },
    week: 1,
    year: 1990,
    ...overrides,
  };
}

describe("song origins", () => {
  it("offers three deterministic, unique sparks without touching Math.random", () => {
    const context = buildSongSparkContext(state(), "album|self|home_studio|Song|12", "loss");
    const first = getSongOriginOptions(context);
    const second = getSongOriginOptions(context);
    expect(second).toEqual(first);
    expect(new Set(first.map(origin => origin.kind)).size).toBe(3);
    expect(first.every(origin => origin.label.length > 0 && origin.text.length > 0)).toBe(true);

    const originalRandom = Math.random;
    Math.random = () => {
      throw new Error("origin generation must not use Math.random");
    };
    try {
      expect(getSongOriginOptions(context)).toEqual(first);
    } finally {
      Math.random = originalRandom;
    }
  });

  it("applies a small, visible tilt to quality and song strengths", () => {
    const s = state();
    const p = project();
    const track = p.tracks[0];
    const baseRating = getTrackRatingBounds(s, p, track);
    const baseStrengths = getSongStrengths(track, p);

    track.origin = customOrigin();
    const originRating = getTrackRatingBounds(s, p, track);
    const originStrengths = getSongStrengths(track, p);

    expect(originRating.qualityBreakdown.origin).toBe(0.3);
    expect(originRating.quality.expected).toBeGreaterThanOrEqual(baseRating.quality.expected);
    expect(originStrengths.lyrics).toBeCloseTo(baseStrengths.lyrics + 0.5, 1);
  });
});

describe("signature song", () => {
  it("splits release attention unevenly, favoring the lead track", () => {
    const release = makeRelease({ leadTrackIndex: 0 });
    distributeReleaseStreams(release, 10_000);
    const [lead, deep] = release.tracks;
    expect(lead.heat).toBeGreaterThan(deep.heat ?? 0);
    expect((lead.heat ?? 0) + (deep.heat ?? 0)).toBeLessThanOrEqual(10_000);
  });

  it("crowns an eligible song and exposes it to the UI", () => {
    const s = state();
    const release = makeRelease();
    release.tracks[0].heat = SIGNATURE_MIN_HEAT + 5_000;
    release.tracks[1].heat = 1_000;
    s.catalog = [release];

    evaluateSignatureSong(s);

    expect(s.signatureSong).toMatchObject({ releaseId: "rel-1", trackIndex: 0 });
    expect(s.signaturePresentation?.reason).toBe("crowned");
    expect(s.signaturePresentation?.title).toBe("Lead");
    expect(getSignatureSongView(s)?.title).toBe("Lead");
  });

  it("does not crown before the release has had time to prove itself", () => {
    const s = state();
    const release = makeRelease({ weeksActive: SIGNATURE_MIN_WEEKS - 1 });
    release.tracks[0].heat = SIGNATURE_MIN_HEAT + 5_000;
    s.catalog = [release];

    evaluateSignatureSong(s);

    expect(s.signatureSong).toBeNull();
  });

  it("lets a much bigger song pass the torch", () => {
    const s = state();
    const first = makeRelease();
    first.tracks[0].heat = SIGNATURE_MIN_HEAT + 5_000;
    first.tracks[1].heat = 1_000;
    s.catalog = [first];
    evaluateSignatureSong(s);
    expect(s.signatureSong?.releaseId).toBe("rel-1");
    s.signaturePresentation = null;

    const second = makeRelease({
      id: "rel-2",
      title: "Bigger Record",
      peakStreams: 130_000,
      tracks: [makeTrack("New Anthem"), makeTrack("Deep Cut")],
    });
    second.tracks[0].heat = SIGNATURE_MIN_HEAT * 2;
    second.tracks[1].heat = 1_000;
    s.catalog = [first, second];
    evaluateSignatureSong(s);

    expect(s.signatureSong).toMatchObject({ releaseId: "rel-2", trackIndex: 0 });
    expect(presentationOf(s)?.reason).toBe("eclipsed");
  });
});

describe("songbook migration", () => {
  it("fills origins and heat for old saves, then leaves them untouched", () => {
    const s = state();
    const release = makeRelease({ id: "rel-old", totalStreams: 50_000 });
    release.tracks[0].heat = undefined;
    release.tracks[1].heat = undefined;
    s.catalog = [release];

    ensureSongbookState(s);
    const firstOrigins = release.tracks.map(track => track.origin);
    const firstHeat = release.tracks.map(track => track.heat);

    ensureSongbookState(s);

    expect(firstOrigins.every(Boolean)).toBe(true);
    expect(release.tracks.map(track => track.origin)).toEqual(firstOrigins);
    expect(release.tracks.map(track => track.heat)).toEqual(firstHeat);
    expect(release.tracks[0].heat).toBeGreaterThan(0);
    expect(release.tracks[0].plays).toBe(0);
  });

  it("does not overwrite a chosen origin or a released song's ratings", () => {
    const s = state();
    const release = makeRelease({ id: "rel-saved" });
    const track = release.tracks[0];
    track.origin = customOrigin();
    track.development = {
      ...createTrackDevelopment(),
      stage: "complete",
      qualityRating: 7.2,
      appealRating: 6.1,
    };
    track.quality = 72;
    s.catalog = [release];

    ensureSongbookState(s);

    expect(track.origin).toEqual(customOrigin());
    expect(track.development.qualityRating).toBe(7.2);
    expect(track.quality).toBe(72);
  });
});
