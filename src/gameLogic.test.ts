import { describe, expect, it } from "vitest";
import { INITIAL_STATE, calculateRecordingWeeks, clamp, createLabelMoment, getLabelRelationshipMood, labelMerchRoyalty, runPublishingAccounting, weeklyLabelMerchRoyalty, type SignedLabel, type SignedPublishing } from "./gameLogic";

describe("core career economy", () => {
  it("keeps recording schedules within the three-week minimum", () => {
    expect(calculateRecordingWeeks("Single", 1, "home_studio", "self", "rush")).toBeGreaterThanOrEqual(3);
  });

  it("caps player-facing values to their requested bounds", () => {
    expect(clamp(-4, 0, 100)).toBe(0);
    expect(clamp(104, 0, 100)).toBe(100);
    expect(clamp(45, 0, 100)).toBe(45);
  });

  it("uses publishing income to recoup advances before paying the artist share", () => {
    const publishing: SignedPublishing = {
      id: "test", publisherName: "Test Music", type: "co_pub", advance: 1000, advanceRecouped: 900,
      artistSplit: 0.5, termWeeks: 52, weeksLeft: 52, isRecouped: false, signedAtWeek: 1,
    };
    expect(runPublishingAccounting(publishing, 400)).toEqual({ artistShare: 200, recouped: 100, isRecouped: true });
  });

  it("gives each label type a release-cycle support playbook", () => {
    const label = { labelId: "test", name: "Test Records", exec: "A&R", type: "major" } as SignedLabel;
    const moment = createLabelMoment(label, "release", "First Light");
    expect(moment.supportLabel).toBe("Radio & national reach");
    expect(moment.choices.some(choice => choice.releaseSupportBoost === 0.18)).toBe(true);
    expect(getLabelRelationshipMood(75)).toBe("supportive");
    expect(getLabelRelationshipMood(35)).toBe("strained");
  });

  it("pays merch royalties only while signed, scaled by label type", () => {
    const unsigned = structuredClone(INITIAL_STATE);
    expect(weeklyLabelMerchRoyalty(unsigned)).toBe(0);

    const signed = structuredClone(INITIAL_STATE);
    signed.currentLabel = { labelId: "test", name: "Test Records", exec: "A&R", type: "indie" } as SignedLabel;
    signed.fans = 10_000;
    signed.superfans = 500;
    signed.fame = 40;
    signed.hype = 20;

    const indie = weeklyLabelMerchRoyalty(signed);
    expect(indie).toBeGreaterThan(0);
    expect(labelMerchRoyalty("indie")).toBe(0.30);

    signed.currentLabel = { ...signed.currentLabel, type: "major" };
    expect(weeklyLabelMerchRoyalty(signed)).toBeLessThan(indie);
  });
});
