import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NewspaperModal } from "./Modals";

const issue = {
  volume: 12,
  issue: 4,
  week: 12,
  weather: "Clear, 61°",
  stories: [
    {
      section: "Front Page",
      headline: "A New Voice on Music Row",
      byline: "By June Carter",
      body: "The room went quiet when the first chord landed. By the second verse, the whole town was listening.",
      isPlayer: true,
      reputation: {
        type: "choice",
        choices: [
          { label: "Thank the room", repDelta: 2, detail: "A gracious quote for the morning edition." },
          { label: "Say nothing", repDelta: -1, detail: "Let the music do the talking." },
        ],
      },
    },
    {
      section: "Country",
      headline: "A Honky-Tonk Revival",
      byline: "By Staff",
      body: "The clubs are full again, and the old songs are finding new ears.",
      reputation: { type: "automatic", repDelta: 1 },
    },
  ],
  letters: [
    {
      signature: "A Fan",
      city: "Nashville",
      body: "That was the best set I have heard on Lower Broadway in years.",
      tone: "praise",
    },
  ],
};

describe("NewspaperModal", () => {
  it("renders the broadsheet masthead, lead story, response choices, and letters", () => {
    const html = renderToStaticMarkup(createElement(NewspaperModal, {
      state: {
        pendingNewspaperJson: JSON.stringify(issue),
        currentYear: 1992,
        week: 12,
      },
      dismissNewspaper: vi.fn(),
      doResolveNewspaperResponse: vi.fn(),
    }));

    expect(html).toContain("newspaper-dateline");
    expect(html).toContain("The Nashville Times");
    expect(html).toContain("newspaper-lead-body");
    expect(html).toContain("newspaper-choice");
    expect(html).toContain("Artist Edition");
    expect(html).toContain("Letters to the Editor");
    expect(html).toContain("A1");
    expect(html).toContain("March");
    expect(html).toContain("Fold the paper");
  });

  it("renders special editions, chart watch, and the issue reputation summary", () => {
    const special = {
      ...issue,
      edition: "special",
      chartWatch: [
        { pos: 1, title: "Big Song", artist: "Someone Else" },
        { pos: 7, title: "My Song", artist: "You", isPlayer: true },
      ],
      stories: [
        { ...issue.stories[0], reputation: { type: "automatic", repDelta: 2 } },
        { ...issue.stories[1], reputation: undefined },
      ],
    };
    const html = renderToStaticMarkup(createElement(NewspaperModal, {
      state: {
        pendingNewspaperJson: JSON.stringify(special),
        currentYear: 1992,
        week: 12,
      },
      dismissNewspaper: vi.fn(),
      doResolveNewspaperResponse: vi.fn(),
    }));

    expect(html).toContain("Special Edition");
    expect(html).toContain("Chart Watch");
    expect(html).toContain("#7");
    expect(html).toContain("This issue");
    expect(html).toContain("+2 rep");
  });

  it("renders archive navigation when the issue is in the archive", () => {
    const first = JSON.stringify(issue);
    const second = JSON.stringify({ ...issue, week: 16 });
    const html = renderToStaticMarkup(createElement(NewspaperModal, {
      state: {
        pendingNewspaperJson: first,
        currentYear: 1992,
        week: 12,
        newspaperArchive: [first, second],
      },
      dismissNewspaper: vi.fn(),
      doResolveNewspaperResponse: vi.fn(),
      openArchivedNewspaper: vi.fn(),
    }));

    expect(html).toContain("← Older");
    expect(html).toContain("Newer →");
    expect(html).toContain("1 / 2");
  });
});
