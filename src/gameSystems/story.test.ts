import { describe, expect, it } from "vitest";
import {
  RANDOM_SCENARIOS,
  SCENARIO_STORIES,
  STORY_ARCS,
  getStoryArc,
  scenarioToArc,
} from "../gameLogic";

describe("story engine", () => {
  it("resolves both multi-week arcs and one-shot stories by id", () => {
    for (const arc of STORY_ARCS) expect(getStoryArc(arc.id)).toBe(arc);
    for (const story of SCENARIO_STORIES) expect(getStoryArc(story.id)).toBe(story);
  });

  it("converts every random scenario into a single-step repeatable story", () => {
    expect(SCENARIO_STORIES).toHaveLength(RANDOM_SCENARIOS.length);
    for (const [i, scenario] of RANDOM_SCENARIOS.entries()) {
      const story = scenarioToArc(scenario);
      expect(story.id).toBe(scenario.id);
      expect(story.title).toBe(scenario.title);
      expect(story.emoji).toBe(scenario.emoji);
      expect(story.weight).toBe(scenario.weight);
      expect(story.repeatable).toBe(true);
      expect(story.steps).toHaveLength(1);
      expect(story.steps[0].choices).toHaveLength(scenario.choices.length);
      expect(SCENARIO_STORIES[i]).toEqual(story);
    }
  });

  it("carries scenario triggers over to the story trigger", () => {
    const scenario = RANDOM_SCENARIOS.find(s => s.trigger?.hasLabel !== undefined)
      ?? RANDOM_SCENARIOS.find(s => s.trigger)!;
    const story = scenarioToArc(scenario);
    expect(story.trigger?.minMoney).toBe(scenario.trigger?.minMoney);
    expect(story.trigger?.minFans).toBe(scenario.trigger?.minFans);
    expect(story.trigger?.hasLabel).toBe(scenario.trigger?.hasLabel);
    expect(story.trigger?.minFame).toBe(scenario.trigger?.minFame);
  });

  it("maps scenario rolls onto arc rolls and ends the story after one choice", () => {
    const scenario = RANDOM_SCENARIOS.find(s => s.choices.some(c => c.roll))!;
    const story = scenarioToArc(scenario);
    const choiceIndex = scenario.choices.findIndex(c => c.roll);
    const source = scenario.choices[choiceIndex];
    const choice = story.steps[0].choices[choiceIndex];
    expect(choice.roll?.chance).toBe(source.roll!.chance);
    expect(choice.roll?.onSuccess).toEqual(source.roll!.onSuccess);
    expect(choice.roll?.onFail).toEqual(source.roll!.onFail);
    expect(choice.roll?.successResult).toBe(source.roll!.successMsg);
    expect(choice.roll?.failResult).toBe(source.roll!.failMsg);
    expect(choice.nextStep).toBe(-1);
    expect(choice.finale).toBe(true);
  });

  it("keeps multi-week arcs one-shot unless explicitly repeatable", () => {
    for (const arc of STORY_ARCS) expect(arc.repeatable).not.toBe(true);
  });
});
