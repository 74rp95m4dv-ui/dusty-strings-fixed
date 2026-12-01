import { describe, expect, it, vi } from "vitest";
import {
  INITIAL_STATE, calculateRecordingWeeks, clamp, createLabelMoment, getLabelRelationshipMood,
  counterLabelOffer, fmtMoney, getLegacySummary, labelMerchRoyalty, recoupProgress, runLabelAccounting, runPublishingAccounting, settleLabelShare,
  syncPayoutFor, weeklyLabelMerchBreakdown, weeklyLabelMerchRoyalty, type LabelOffer, type SignedLabel, type SignedPublishing,
} from "./gameLogic";

function signedLabel(overrides: Partial<SignedLabel> = {}): SignedLabel {
  return {
    labelId: "test", name: "Test Records", exec: "A&R", type: "indie",
    advance: 1000, advanceRecouped: 0, recordingFund: 0, recordingFundUsed: 0,
    royaltyRate: 0.15, recoupRate: 1,
    streamingCut: 0.2, tourGrossCut: 0, merchCut: 0, syncCut: 0, publishingCut: 0,
    marketingCommitment: 0, marketingBoost: 1, marketingSpendYTD: 0,
    albumsCommitted: 0, albumsDelivered: 0, optionsRemaining: 0, optionWeeks: 52,
    weeksLeft: 104, totalWeeks: 104, signedAtWeek: 1,
    crossCollateralization: false, controlledComposition: 1, controlledCompositionCap: 12,
    suspensionRights: false, keyPersonClause: false, creativeControl: 50,
    approvalRights: [], isRecouped: false, perks: [],
    ...overrides,
  };
}

describe("core career economy", () => {
  it("keeps recording schedules within the three-week minimum", () => {
    expect(calculateRecordingWeeks("Single", 1, "home_studio", "self", "rush")).toBeGreaterThanOrEqual(3);
  });

  it("formats small negative amounts without a negative zero", () => {
    expect(fmtMoney(-0.4)).toBe("$0");
    expect(fmtMoney(-1.6)).toBe("−$2");
    expect(fmtMoney(0)).toBe("$0");
  });

  it("scores Hall of Fame progress", () => {
    const hall = structuredClone(INITIAL_STATE);
    hall.fame = 95;
    hall.rep = 75;
    hall.awardsWon = ["a", "b", "c"];
    hall.totalEarned = 1_200_000;
    hall.totalStreams = 6_000_000;
    const summary = getLegacySummary(hall);
    expect(summary.eligible).toBe(true);
    expect(summary.score).toBeGreaterThan(80);

    const early = structuredClone(INITIAL_STATE);
    early.fame = 10;
    early.rep = 10;
    expect(getLegacySummary(early).eligible).toBe(false);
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
    signed.currentLabel = { labelId: "test", name: "Test Records", exec: "A&R", type: "indie", merchCut: 0 } as SignedLabel;
    signed.fans = 10_000;
    signed.superfans = 500;
    signed.fame = 40;
    signed.hype = 20;

    const indie = weeklyLabelMerchRoyalty(signed);
    expect(indie).toBeGreaterThan(0);
    expect(labelMerchRoyalty("indie")).toBe(0.30);

    signed.currentLabel = { ...signed.currentLabel, type: "major", merchCut: 0.15 };
    expect(weeklyLabelMerchRoyalty(signed)).toBeLessThan(indie);
  });

  it("splits label-run merch between the artist royalty and the 360 cut", () => {
    const signed = structuredClone(INITIAL_STATE);
    signed.currentLabel = { labelId: "test", name: "Test Records", exec: "A&R", type: "major", merchCut: 0.15 } as SignedLabel;
    signed.fans = 10_000;
    signed.superfans = 500;
    signed.fame = 40;
    signed.hype = 20;

    const merch = weeklyLabelMerchBreakdown(signed);
    expect(merch.artistRoyalty).toBeGreaterThan(0);
    expect(merch.labelShare).toBe(Math.floor(merch.artistRoyalty * 0.15));
    expect(merch.artistNet).toBe(merch.artistRoyalty - merch.labelShare);
  });
});

describe("label negotiation", () => {
  it("allows one counter-offer and can improve or weaken the deal", () => {
    const offer: LabelOffer = {
      labelId: "test", advance: 10_000, recordingFund: 20_000, royaltyRate: 0.15, recoupRate: 1,
      streamingCut: 0.2, tourGrossCut: 0.1, merchCut: 0.1, syncCut: 0.1, publishingCut: 0.1,
      marketingCommitment: 10_000, marketingBoost: 1.1, albumsCommitted: 1, options: 2, optionWeeks: 52, termWeeks: 104,
      crossCollateralization: false, controlledComposition: 1, controlledCompositionCap: 12,
      suspensionRights: false, keyPersonClause: false, creativeControl: 50, approvalRights: [],
      fitNote: "", riskLevel: "moderate", dealScore: 50, lawyerNote: "",
    };
    const state = structuredClone(INITIAL_STATE);
    state.fame = 50;
    state.rep = 50;
    state.fans = 100_000;

    const acceptSpy = vi.spyOn(Math, "random").mockReturnValue(0);
    const accepted = counterLabelOffer(offer, state, "advance");
    expect(accepted.accepted).toBe(true);
    expect(accepted.offer.advance).toBeGreaterThan(offer.advance);
    expect(accepted.offer.counterUsed).toBe(true);
    acceptSpy.mockRestore();

    const rejectSpy = vi.spyOn(Math, "random").mockReturnValue(0.99);
    const rejected = counterLabelOffer(offer, state, "advance");
    expect(rejected.accepted).toBe(false);
    expect(rejected.offer.advance).toBeLessThan(offer.advance);
    expect(rejected.offer.counterUsed).toBe(true);
    rejectSpy.mockRestore();
  });
});

describe("label royalty and sync accounting", () => {
  it("recoups the advance before paying a royalty", () => {
    const acct = runLabelAccounting(signedLabel(), 500, 0, 0, 0, 0);
    expect(acct.totalLabelShare).toBe(100);
    expect(acct.recoupedThisWeek).toBe(100);
    expect(acct.isRecouped).toBe(false);
    expect(acct.royaltyBonus).toBe(0);
  });

  it("pays a royalty only on the amount that clears recoupment", () => {
    const acct = runLabelAccounting(signedLabel({ advanceRecouped: 950 }), 500, 0, 0, 0, 0);
    expect(acct.recoupedThisWeek).toBe(50);
    expect(acct.isRecouped).toBe(true);
    expect(acct.royaltyBonus).toBeCloseTo(7.5);
  });

  it("settles a single label share against the advance", () => {
    const settlement = settleLabelShare(signedLabel({ advanceRecouped: 950 }), 100);
    expect(settlement.recoupedThisWeek).toBe(50);
    expect(settlement.isRecouped).toBe(true);
    expect(settlement.royaltyBonus).toBeCloseTo(7.5);
  });

  it("pays a royalty on the full label share once the advance is clear", () => {
    const acct = runLabelAccounting(signedLabel({ advanceRecouped: 1000, isRecouped: true }), 500, 0, 0, 0, 0);
    expect(acct.recoupedThisWeek).toBe(0);
    expect(acct.isRecouped).toBe(true);
    expect(acct.royaltyBonus).toBeCloseTo(15);
  });

  it("does not pay a royalty on the share that exactly finishes recoupment", () => {
    const acct = runLabelAccounting(signedLabel({ advanceRecouped: 900 }), 500, 0, 0, 0, 0);
    expect(acct.recoupedThisWeek).toBe(100);
    expect(acct.isRecouped).toBe(true);
    expect(acct.royaltyBonus).toBe(0);
  });

  it("applies the sync cut only while signed", () => {
    expect(syncPayoutFor({ payout: 10000 }, null)).toEqual({ gross: 10000, labelShare: 0, artistNet: 10000 });
    expect(syncPayoutFor({ payout: 10000 }, signedLabel({ syncCut: 0.15 }))).toEqual({ gross: 10000, labelShare: 1500, artistNet: 8500 });
  });

  it("handles a zero recoupable balance without NaN", () => {
    const progress = recoupProgress(signedLabel({ advance: 0, advanceRecouped: 0 }));
    expect(progress.pct).toBe(1);
    expect(progress.status).toContain("FULLY RECOUPED");
  });
});
