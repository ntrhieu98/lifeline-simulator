import { expect, test } from "bun:test";
import { performMainAction } from "../src/game/mainActions";
import { todayChoices } from "../src/game/today";
import { makeLife } from "./helpers/life";

test("suggestions respect preschool age and annual study limit", () => {
  const game = makeLife(2);
  const study = () => todayChoices(game).some(choice => choice.id === "study");
  expect(study()).toBe(false);
  game.age = 3;
  expect(study()).toBe(true);
  game.age = 18;
  game.edu = 3;
  game.flags.push(`edu-term-${game.year}-0`, `edu-term-${game.year}-1`);
  expect(study()).toBe(false);
});

test("no multi-day suggestion fits at year-end", () => {
  const game = makeLife(30);
  game.clock = { day: 364, hour: 10, min: 0, sec: 0 };
  expect(todayChoices(game)).toEqual([]);
});

test("prioritize health and stress and preview actual expenses and duration", () => {
  for (const age of [17, 18]) {
    const game = makeLife(age);
    game.stats.health = 30;
    game.stats.stress = 70;
    game.edu = 3;
    const choices = todayChoices(game);
    expect(choices.map(choice => choice.id)).toEqual(["doctor", "rest", "study"]);
    for (const { id, fee, days } of choices) {
      const copy = structuredClone(game);
      expect(performMainAction(copy, id, () => 0.5).kind).toBe("done");
      expect(copy.money).toBe(game.money - fee);
      expect(copy.clock?.day).toBe((game.clock?.day ?? 0) + days);
      expect(copy.actionsLeft).toBe(game.actionsLeft);
      if (age < 18 || id === "rest") expect(fee).toBe(0);
      else expect(fee).toBeGreaterThan(0);
    }
  }
});
