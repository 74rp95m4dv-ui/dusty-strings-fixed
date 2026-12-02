import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { INITIAL_STATE } from "../../gameLogic";
import ScenePanel from "./ScenePanel";

describe("ScenePanel", () => {
  it("renders the pulse, venue board, local chart, regulars, and scene actions", () => {
    const html = renderToStaticMarkup(createElement(ScenePanel, {
      state: structuredClone(INITIAL_STATE),
      doSceneAction: vi.fn(),
      doClaimScenePerk: vi.fn(),
    }));

    expect(html).toContain("The Scene");
    expect(html).toContain("Venue board");
    expect(html).toContain("Local chart");
    expect(html).toContain("Regulars");
    expect(html).toContain("New in Town");
    expect(html).toContain("Predicted");
    expect(html).toContain("Nashville, TN");
    expect(html).toContain("Sit in");
    expect(html).toContain("Co-write");
    expect(html).toContain("Lend a hand");
    expect(html).toContain("Local Knowledge");
  });
});
