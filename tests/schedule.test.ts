import { expect, test } from "bun:test";
import { runUpdate } from "@/game/runUpdate";
import { ageUp } from "@/game/aging/ageUp";
import { energyOf, fmtHour, freeHoursOf, routineFor } from "@/game/schedule";
import { makeLife } from "./helpers/life";

test("remaining free time excludes past minutes and fixed blocks", () => {
  const game = makeLife(2);
  expect(freeHoursOf(game, 0)).toBe(5.5);
  expect(freeHoursOf(game, 0, 10.25)).toBe(4.25);
  expect(freeHoursOf(game, 0, 12)).toBe(3.5);
  expect(freeHoursOf(game, 0, 17)).toBe(0);
  expect(fmtHour(10.25)).toBe("10:15");
  expect(fmtHour(16.75)).toBe("16:45");
});

test("daily energy expires at midnight and cannot carry over to the same day next year", () => {
  const game = makeLife(18);
  game.energyDay = { day: 0, used: 28, hours: 2 };
  expect(energyOf(game, 0).used).toBe(28);
  expect(energyOf(game, 1).used).toBe(0);
  ageUp(game);
  expect(energyOf(game).used).toBe(0);
});

test.each([0, 3, 6, 17, 18, 30, 65])("routine covers each hour once at age %i", age => {
  const game = makeLife(age);
  for (let day = 0; day < 7; day++) {
    let end = 0;
    for (const block of routineFor(game, day)) {
      expect(block.from).toBe(end);
      expect(block.to).toBeGreaterThan(block.from);
      end = block.to;
    }
    expect(end).toBe(24);
  }
});

test("a full energy budget moves an hourly action to the next available day", () => {
  const game = makeLife(30);
  game.clock = { day: 0, hour: 10, min: 0, sec: 0 };
  game.energyDay = { day: 0, used: energyOf(game).max, hours: 3 };
  const result = runUpdate(game, () => "Xong.", { hours: 1 }, () => 0.5);
  expect(result.accepted).toBe(true);
  expect(game.clock.day).toBe(1);
  expect(game.energyDay).toEqual({ day: 1, used: 9, hours: 1 });
});

test("long activities fit around fixed blocks without using meal time", () => {
  const game = makeLife(30);
  game.year = 2026;
  game.clock = { day: 2, hour: 8, min: 0, sec: 0 };
  const result = runUpdate(game, () => "Xong.", { hours: 5 }, () => 0.5);
  expect(result.accepted).toBe(true);
  expect(game.clock).toEqual({ day: 2, hour: 16, min: 30, sec: 0 });
  expect(energyOf(game).used).toBe(45);
});

test.each([1, 24])("unavailable %i-hour action cannot run for free or rewind the clock", hours => {
  const game = makeLife(30);
  game.clock = { day: 364, hour: 23, min: 45, sec: 0 };
  const before = structuredClone(game);
  const result = runUpdate(game, () => {
    throw new Error("The action must not start");
  }, { hours, tx: "late" }, () => 0.5);
  expect(result.accepted).toBe(false);
  expect(game).toEqual(before);
});
