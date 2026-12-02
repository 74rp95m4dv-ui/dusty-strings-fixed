import { describe, expect, it } from "vitest";
import { resolveArrivalTheme, splitCityName } from "./arrivalThemes";

describe("arrival themes", () => {
  it("maps signature destinations to their landmarks and bridges", () => {
    const nashville = resolveArrivalTheme("Nashville, TN");
    expect(nashville.id).toBe("nashville");
    expect(nashville.skyline.landmark).toBe("spires");
    expect(nashville.bridge).toBe("truss");

    expect(resolveArrivalTheme("Memphis, TN").skyline.landmark).toBe("pyramid");
    expect(resolveArrivalTheme("New Orleans, LA").skyline.landmark).toBe("steeple");
    expect(resolveArrivalTheme("Austin, TX").skyline.landmark).toBe("capitol");
    expect(resolveArrivalTheme("St. Louis, MO").skyline.landmark).toBe("arch");
    expect(resolveArrivalTheme("Atlanta, GA").bridge).toBe("cable");
  });

  it("falls back to a stable theme for destinations without a signature", () => {
    const first = resolveArrivalTheme("Nowhere, ZZ");
    const second = resolveArrivalTheme("Nowhere, ZZ");
    expect(first).toBe(second);
    expect(["heartland", "delta", "pine"]).toContain(first.id);
  });

  it("splits city and state for the title card", () => {
    expect(splitCityName("Nashville, TN")).toEqual({ city: "Nashville", state: "TN" });
    expect(splitCityName("Bristol, TN")).toEqual({ city: "Bristol", state: "TN" });
    expect(splitCityName("Somewhere")).toEqual({ city: "Somewhere", state: "" });
  });
});
