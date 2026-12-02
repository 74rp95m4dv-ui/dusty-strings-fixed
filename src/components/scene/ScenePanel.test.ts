import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { INITIAL_STATE } from "../../gameLogic";
import ScenePanel from "./ScenePanel";

describe("ScenePanel", () => {
  it("renders the pulse, venue board, local chart, and regulars", () => {
    const html = renderToStaticMarkup(createElement(ScenePanel, {
      state: structuredClone(INITIAL_STATE),
    }));

    expect(html).toContain("The Scene");
    expect(html).toContain("Venue board");
    expect(html).toContain("Local chart");
    expect(html).toContain("Regulars");
    expect(html).toContain("New in Town");
    expect(html).toContain("Predicted");
    expect(html).toContain("Nashville, TN");
  });
});
