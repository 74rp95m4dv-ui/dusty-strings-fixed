import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { INITIAL_STATE } from "../gameLogic";
import MusicTab from "./MusicTab";

describe("MusicTab", () => {
  it("renders the workspace master-detail layout", () => {
    const html = renderToStaticMarkup(createElement(MusicTab, {
      state: structuredClone(INITIAL_STATE),
      doStudioGear: vi.fn(), doReleaseProject: vi.fn(),
      doSubmitLabelRelease: vi.fn(),
      doReviseLabelSubmission: vi.fn(),
      doDeleteUnreleased: vi.fn(),
      doReissueRelease: vi.fn(), doPressEdition: vi.fn(),
      doFocusPromotion: vi.fn(),
      onOpenDrawer: vi.fn(),
    }));

    expect(html).toContain("Charts");
    expect(html).not.toContain("Streaming");
    expect(html).toContain("Sessions");
    expect(html).toContain("Unreleased");
    expect(html).toContain("Discography");
    expect(html).toContain("Select a project or release");
  });
});
