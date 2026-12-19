import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { INITIAL_STATE } from "../gameLogic";
import CareerTab from "./CareerTab";

describe("CareerTab", () => {
  it("renders the career overview with phase, fanbase, and legacy entry points", () => {
    const html = renderToStaticMarkup(createElement(CareerTab, {
      state: structuredClone(INITIAL_STATE),
      openArchivedNewspaper: vi.fn(),
      doSceneAction: vi.fn(),
      doClaimScenePerk: vi.fn(),
      doAwardAction: vi.fn(),
    }));

    expect(html).toContain("Career");
    expect(html).toContain("Career phase");
    expect(html).toContain("Fanbase");
    expect(html).toContain("Hall of Fame");
    expect(html).toContain("Scene");
    expect(html).toContain("Ledger");
    expect(html).toContain("Press");
    expect(html).toContain("Legacy");
  });
});
