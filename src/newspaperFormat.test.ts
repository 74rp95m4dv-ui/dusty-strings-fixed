import { describe, expect, it } from "vitest";
import { formatNewspaperDate, newspaperIssueYear } from "./newspaperFormat";

describe("newspaper dates", () => {
  it("maps absolute weeks to stable in-game dates", () => {
    expect(newspaperIssueYear(1)).toBe(1990);
    expect(newspaperIssueYear(53)).toBe(1991);
    expect(formatNewspaperDate(1)).toBe("January 1, 1990");
    expect(formatNewspaperDate(12)).toBe("March 19, 1990");
    expect(formatNewspaperDate(53)).toBe("January 1, 1991");
  });
});
