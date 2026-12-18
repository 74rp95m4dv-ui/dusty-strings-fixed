import { describe, expect, it } from "vitest";
import { createTrackDevelopment, INITIAL_STATE, getReleasePromotionMomentum, type GameState, type ReleaseType } from "../gameLogic";
import {
  focusPromotion,
  getListenerFavorites,
  promotionActionUnavailable,
  queuePromotionAction,
  resolvePromotionWeek,
} from "./promotion";

const WEEK = 20;

function promotionState(type: ReleaseType = "Single", age = 0): GameState {
  const state = structuredClone(INITIAL_STATE) as GameState;
  state.week = WEEK;
  state.money = 5_000;
  state.energy = 100;
  state.fans = 10_000;
  state.superfans = 500;
  state.catalog = [{
    id: "release-1", title: "Test Release", type, genre: "Country", quality: 75, appeal: 7,
    outcome: "Moderate", lifecycle: "Normal", decayRate: 0.9, streamFloor: 0,
    weeklyStreams: 1_000, peakStreams: 1_000, totalStreams: 1_000,
    releasedWeek: WEEK - age, weeksActive: age, comebackCooldown: 0, hasMusicVideo: false, leadTrackIndex: 0,
    tracks: [
      { id: "lead", name: "Lead", development: createTrackDevelopment() },
      { id: "follow-up", name: "Follow-up", development: { ...createTrackDevelopment(), appealRating: 8 } },
    ],
    promotion: { startedWeek: WEEK - age, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] },
  }] as any;
  state.activePromotion = {
    releaseId: "release-1", releaseTitle: "Test Release", focusSinceWeek: WEEK,
    followUpTrackIndex: null, actionsUsed: [], actionHistory: [], pendingAction: null, actionTakenWeek: null,
  };
  return state;
}

describe("release push system", () => {
  it("reduces incremental reach and recruits when repeating a saturated pitch", () => {
    const pitch = (saturation:number, repeat:boolean) => {
      const s = promotionState();
      s.regularFans=100;
      s.marketSaturation=saturation;
      if (repeat) s.catalog[0].promotion!.actions.push({week:WEEK-1,action:"playlist_pitch",outcome:"featured"});
      queuePromotionAction(s,"playlist_pitch");
      resolvePromotionWeek(s,()=>0,()=>undefined);
      return [s.fans-10000,s.catalog[0].weeklyStreams-1000];
    };
    const fresh=pitch(0,false), repeated=pitch(0,true), crowded=pitch(80,true);
    for (const i of [0,1]) {
      expect(fresh[i]).toBeGreaterThan(repeated[i]);
      expect(repeated[i]).toBeGreaterThan(crowded[i]);
      expect(crowded[i]).toBeGreaterThan(0);
    }
  });
  it("queues exactly one weekly move and blocks a second", () => {
    const state = promotionState("Single");
    expect(queuePromotionAction(state, "playlist_pitch")).toBe("queued");
    expect(queuePromotionAction(state, "press_push")).toBe("rejected");
    expect(state.activePromotion?.pendingAction).toBe("playlist_pitch");
  });

  it("gates moves by the release's lifecycle phase", () => {
    const early = promotionState("Single", 1);
    expect(promotionActionUnavailable(early, "playlist_pitch")).toBeNull();
    expect(promotionActionUnavailable(early, "catalog_revival")).not.toBeNull();

    const late = promotionState("Single", 10);
    expect(promotionActionUnavailable(late, "catalog_revival")).toBeNull();
    expect(promotionActionUnavailable(late, "playlist_pitch")).not.toBeNull();
  });

  it("builds momentum on consecutive pushes and resets after a skipped week", () => {
    const state = promotionState("Single");
    queuePromotionAction(state, "playlist_pitch");
    resolvePromotionWeek(state, () => 0.99, () => undefined);
    expect(state.catalog[0].promotion?.streak).toBe(1);

    state.week = WEEK + 1;
    queuePromotionAction(state, "press_push");
    resolvePromotionWeek(state, () => 0.5, () => undefined);
    expect(state.catalog[0].promotion?.streak).toBe(2);
    expect(getReleasePromotionMomentum(state.week, state.catalog[0]).multiplier).toBeCloseTo(1.1);

    state.week = WEEK + 3;
    queuePromotionAction(state, "radio_push");
    resolvePromotionWeek(state, () => 0.99, () => undefined);
    expect(state.catalog[0].promotion?.streak).toBe(1);
  });

  it("does not log an idle week when no move is planned", () => {
    const state = promotionState("Single");
    const before = state.log.length;
    state.week = WEEK + 1;
    resolvePromotionWeek(state, () => 0.5, () => undefined);
    expect(state.log.length).toBe(before);
  });

  it("resolves a radio push deterministically", () => {
    const state = promotionState("Single");
    queuePromotionAction(state, "radio_push");
    resolvePromotionWeek(state, () => 0.99, () => undefined);

    expect(state.money).toBe(4_000);
    expect(state.catalog[0].weeklyStreams).toBe(1_130);
    expect(state.log[0].msg).toContain("no breakthrough");
  });

  it("pitches record stores before streaming is available", () => {
    const state = promotionState("Single", 2);
    queuePromotionAction(state, "playlist_pitch");
    expect(state.pendingEvent?.msg).toContain("Retail pitch");
    resolvePromotionWeek(state, () => 0, () => undefined);
    expect(state.catalog[0].playlistTier).toBeUndefined();
    expect(state.log[0].msg).toContain("Record stores");
  });

  it("records lasting radio adds and playlist tiers from successful pushes", () => {
    const state = promotionState("Single", 2);
    state.currentYear = 2018;
    state.money = 5_000;
    state.energy = 100;
    queuePromotionAction(state, "radio_push");
    resolvePromotionWeek(state, () => 0, () => undefined);
    const release = state.catalog[0];
    expect(release.radioAdds).toBeGreaterThan(0);

    queuePromotionAction(state, "playlist_pitch");
    resolvePromotionWeek(state, () => 0, () => undefined);
    expect(release.playlistTier).toBe("editorial");
  });

  it("opens the acoustic session late in a release and converts listeners without inventing fans", () => {
    const early = promotionState("Single", 1);
    expect(promotionActionUnavailable(early, "acoustic_session")).not.toBeNull();

    const state = promotionState("Single", 5);
    state.fans = 10_000;
    state.superfans = 50;
    expect(queuePromotionAction(state, "acoustic_session")).toBe("queued");
    resolvePromotionWeek(state, () => 0.5, () => undefined);

    expect(state.money).toBe(4_600);
    expect(state.energy).toBe(90);
    expect(state.fans).toBe(10_000);
    expect(state.superfans).toBeGreaterThan(50);
    expect(state.catalog[0].streamFloor).toBeGreaterThan(0);
    expect(promotionActionUnavailable(state, "acoustic_session")).not.toBeNull();
  });

  it("revives a catalog release and enforces its cooldown", () => {
    const state = promotionState("Single", 10);
    state.catalog[0].weeklyStreams = 200;
    expect(queuePromotionAction(state, "catalog_revival")).toBe("queued");
    resolvePromotionWeek(state, () => 0.5, () => undefined);

    expect(state.money).toBe(4_650);
    expect(state.catalog[0].weeklyStreams).toBe(500);
    expect(promotionActionUnavailable(state, "catalog_revival")).toContain("eight weeks");

    state.week += 8;
    expect(promotionActionUnavailable(state, "catalog_revival")).toBeNull();
  });

  it("only opens the follow-up single on albums and rejects the lead track", () => {
    const single = promotionState("Single", 5);
    expect(promotionActionUnavailable(single, "follow_up_single")).not.toBeNull();

    const album = promotionState("Album", 5);
    expect(promotionActionUnavailable(album, "follow_up_single")).toBeNull();
    expect(queuePromotionAction(album, "follow_up_single", 0)).toBe("rejected");
    expect(queuePromotionAction(album, "follow_up_single", 1)).toBe("queued");
  });

  it("keeps per-release history when the player switches focus", () => {
    const state = promotionState("Single");
    queuePromotionAction(state, "playlist_pitch");
    resolvePromotionWeek(state, () => 0.99, () => undefined);

    state.catalog.push({
      ...structuredClone(state.catalog[0]),
      id: "release-2",
      title: "Second Release",
      promotion: { startedWeek: WEEK, lastPushWeek: 0, streak: 0, totalPushes: 0, actions: [] },
    });

    expect(focusPromotion(state, "release-2")).toBe(true);
    expect(state.activePromotion?.releaseId).toBe("release-2");
    expect(state.activePromotion?.actionHistory).toHaveLength(0);

    expect(focusPromotion(state, "release-1")).toBe(true);
    expect(state.activePromotion?.actionHistory).toHaveLength(1);
  });

  it("derives listener favorites from song strengths without consuming randomness", () => {
    const state = promotionState("Album", 5);
    state.fans = 1_000;
    state.superfans = 0;
    expect(getListenerFavorites(state)[0].name).toBe("Follow-up");
    state.week = state.catalog[0].releasedWeek + 1;
    expect(getListenerFavorites(state)).toEqual([]);
  });
});
