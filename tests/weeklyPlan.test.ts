import { expect, test } from "bun:test";
import { ageUp } from "@/game/aging/ageUp";
import { gameDay } from "@/game/calendar";
import { performMainAction } from "@/game/mainActions";
import { settleMonths } from "@/game/money";
import { routineDue, saveWeek, settleRoutines } from "@/game/routines";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { energyOf, freeHoursOf, routineFor, weekdayOf } from "@/game/schedule";
import { passTime } from "@/game/time";
import type { Habit } from "@/game/types";
import { makeLife } from "./helpers/life";

const daily = (id: Habit | null) => Array.from({ length: 7 }, () => id);
const fixed = () => 0.5;
function life(age = 30) {
  const game = makeLife(age);
  game.seed = 42;
  game.year = 2026;
  game.clock = { day: 0, hour: 8, min: 0, sec: 0 };
  game.bank = { savings: 0, debt: 0, credit: 70, insured: false, license: false };
  return game;
}

test("weekly editor reserves a free hour only on the chosen weekday without advancing time", () => {
  const game = life();
  const week = daily(null);
  week[weekdayOf(game, 0)] = "exercise";
  const free = freeHoursOf(game);
  const before = structuredClone(game.clock);
  const next = freeHoursOf(game, 1);
  const result = runUpdate(game, draft => saveWeek(draft, week, 0), { act: "weekly-plan" }, fixed);
  expect(result.accepted).toBe(true);
  expect(game.clock).toEqual(before);
  expect(freeHoursOf(game)).toBe(free - 1);
  expect(freeHoursOf(game, 1)).toBe(next);
  expect(freeHoursOf(game, 7)).toBe(free - 1);
  expect(saveWeek(game, daily(null), 0).ok).toBe(true);
  expect(freeHoursOf(game)).toBe(free);
});

test("live clock, reload and editing cannot count the same day twice", () => {
  const game = life();
  saveWeek(game, daily("language"), 0);
  const slot = routineFor(game).find(block => block.habit);
  if (!slot) throw new Error("Expected a scheduled block");
  const end = { day: 0, hour: Math.floor(slot.to), min: slot.to % 1 * 60 };
  expect(routineDue(game, end)).toBe(true);
  runUpdate(game, draft => { draft.clock = end; }, { silent: true }, fixed);
  expect(game.weeklyPlan?.counts.language).toBe(1);
  expect(energyOf(game).used).toBe(9);
  const loaded = migrateSave(JSON.parse(JSON.stringify(game))).game;
  expect(routineDue(loaded, end)).toBe(false);
  expect(settleRoutines(loaded)).toBe(0);
  saveWeek(loaded, daily("family"), 0);
  expect(settleRoutines(loaded)).toBe(0);
  expect(loaded.weeklyPlan?.counts.family).toBe(0);
});

test("an hourly activity respects the reserved hour and its energy", () => {
  const game = life();
  saveWeek(game, daily("exercise"), 0);
  const slot = routineFor(game).find(block => block.habit);
  if (!slot) throw new Error("Expected a scheduled block");
  const result = runUpdate(game, () => "Xong.", { hours: 1 }, fixed);
  expect(result.accepted).toBe(true);
  expect(energyOf(game).used).toBe(24);
  expect(game.clock?.hour).toBe(Math.floor(slot.to + 1));
  expect(game.weeklyPlan?.counts.exercise).toBe(1);
});

test("starting late cannot backfill; a week-long action and a jump each count once", () => {
  const game = life();
  game.clock = { day: 100, hour: 23, min: 50 };
  saveWeek(game, daily("family"), 0);
  expect(settleRoutines(game)).toBe(0);
  expect(performMainAction(game, "rest", fixed).kind).toBe("done");
  expect(game.weeklyPlan?.counts.family).toBe(7);
  game.clock.day += 7;
  passTime(game, 7, "");
  expect(game.weeklyPlan?.counts.family).toBe(14);
  expect(settleRoutines(game)).toBe(0);
});

test("30 sessions apply a capped effect, then age-up finishes the remaining days", () => {
  const game = life();
  const smart = game.stats.smart;
  saveWeek(game, daily("language"), 0);
  game.clock = { day: 29, hour: 23 };
  expect(settleRoutines(game)).toBe(30);
  expect(game.stats.smart).toBe(smart + 1);
  ageUp(game);
  expect(game.weeklyPlan?.counts.language).toBe(365);
  expect(game.weeklyPlan?.through).toBe(gameDay(game) - 1);
});

test("invalid plans and locked habits are refused without changing the save", () => {
  const child = life(5);
  const before = structuredClone(child);
  expect(saveWeek(child, daily("exercise"), 0).ok).toBe(false);
  expect(saveWeek(child, daily("family"), 20).ok).toBe(false);
  expect(saveWeek(child, [], 0).ok).toBe(false);
  expect(saveWeek(child, daily("family"), 98).ok).toBe(false);
  expect(child).toEqual(before);
  expect(saveWeek(life(6), daily("exercise"), 0).ok).toBe(true);
  const adult = life();
  adult.bank = undefined;
  expect(saveWeek(adult, daily(null), 20).ok).toBe(false);
});

test("monthly deposits conserve funds, never overdraw, and cannot be duplicated", () => {
  const game = life();
  const control = structuredClone(game);
  saveWeek(game, daily(null), 20);
  game.clock = control.clock = { day: 27, hour: 8 };
  settleMonths(game);
  settleMonths(control);
  const saved = Math.round((game.payslip?.net ?? 0) * 0.2);
  expect(saved).toBeGreaterThan(0);
  expect(game.bank?.savings).toBe(saved);
  expect(game.money + saved).toBe(control.money);
  expect(game.ledger?.at(-1)).toMatchObject({ delta: -saved, balance: game.money });
  const reloaded = migrateSave(structuredClone(game)).game;
  expect(settleMonths(reloaded)).toBe("");
  expect(reloaded.bank?.savings).toBe(saved);
  game.money = -100000;
  game.clock.day = 59;
  settleMonths(game);
  expect(game.bank?.savings).toBe(saved);
});

test("year-end salary can be saved even without monthly settlement", () => {
  const game = life();
  saveWeek(game, daily(null), 20);
  ageUp(game);
  expect(game.bank?.savings).toBeGreaterThan(0);
  expect(game.ledger?.at(-1)?.balance).toBe(game.money);
});

test("missing and malformed schedules migrate safely and idempotently", () => {
  const game = life();
  delete game.weeklyPlan;
  delete game.saveVersion;
  const loaded = migrateSave(game).game;
  expect(loaded.weeklyPlan?.week).toEqual(daily(null));
  const raw = { ...loaded, weeklyPlan: { week: ["invalid"], rate: 999 } };
  const cleaned = migrateSave(raw).game;
  expect(cleaned.weeklyPlan?.rate).toBe(0);
  const before = structuredClone(cleaned.weeklyPlan);
  expect(migrateSave(cleaned).game.weeklyPlan).toEqual(before);
});

test("milestones have the same stat impact when a year is processed in smaller steps", () => {
  const game = life();
  game.stats.smart = 50;
  saveWeek(game, daily("language"), 0);
  const another = structuredClone(game);
  for (let day = 0; day < 365; day++) {
    another.clock = { day, hour: 23 };
    settleRoutines(another);
  }
  settleRoutines(game, true);
  expect(game.stats.smart).toBe(62);
  expect(game.stats).toEqual(another.stats);
  expect(game.weeklyPlan).toEqual(another.weeklyPlan);
});

test("an exhausted character skips a session without making it up on reload", () => {
  const game = life();
  saveWeek(game, daily("exercise"), 0);
  game.energyDay = { day: 0, used: energyOf(game).max, hours: 4 };
  game.clock = { day: 0, hour: 23 };
  expect(settleRoutines(game)).toBe(0);
  expect(game.weeklyPlan?.through).toBe(gameDay(game));
  game.energyDay = undefined;
  expect(settleRoutines(migrateSave(game).game)).toBe(0);
});

test("saving is opt-in and never applies retroactively to earlier paydays", () => {
  const game = life();
  game.clock = { day: 28, hour: 8 };
  saveWeek(game, daily(null), 20);
  settleMonths(game);
  expect(game.bank?.savings).toBe(0);
  game.clock.day = 59;
  settleMonths(game);
  const saved = game.bank?.savings;
  expect(saved).toBeGreaterThan(0);
  saveWeek(game, daily(null), 0);
  game.clock.day = 90;
  settleMonths(game);
  expect(game.bank?.savings).toBe(saved);
});

test("the editor returns a structured refusal if the bank is unavailable", () => {
  const game = life();
  game.bank = undefined;
  const before = structuredClone(game);
  const outcome = runUpdate(game, draft => saveWeek(draft, daily(null), 20), { act: "weekly-plan" }, fixed);
  expect(outcome.accepted).toBe(false);
  expect(game).toEqual(before);
});
