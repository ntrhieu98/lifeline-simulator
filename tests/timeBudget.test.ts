import { expect, test } from "bun:test";
import { clockAt } from "@/game/calendar";
import { performMainAction } from "@/game/mainActions";
import { performRelationshipAction } from "@/game/relationshipActions";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { energyOf } from "@/game/schedule";
import { daysLeft, spendAction } from "@/game/time";
import { todayChoices } from "@/game/today";
import { addNpc, makeLife } from "./helpers/life";

const fixed = () => 0.5;

test.each([0, 5, undefined])("legacy actionsLeft=%s cannot prevent play", actions => {
  const raw = makeLife(30);
  raw.seed = 42;
  raw.actionsLeft = actions;
  raw.clock = { day: 0, hour: 8, min: 0, sec: 0 };
  addNpc(raw, { id: "lan" });
  const { game } = migrateSave(JSON.parse(JSON.stringify(raw)));
  expect(todayChoices(game)).toHaveLength(3);
  expect(performMainAction(game, "rest", fixed).kind).toBe("done");
  expect(performRelationshipAction(game, "lan", "coffee", fixed, () => {}).kind).toBe("done");
  expect(game.clock?.day).toBe(9);
  const result = runUpdate(game, () => "Xong.", { act: "gym-session", cost: 1 }, fixed);
  expect(result.accepted).toBe(true);
  expect(energyOf(game).hours).toBe(2);
  expect(energyOf(game).used).toBe(34);
  expect(game.actionsLeft).toBe(actions);
  const reloaded = migrateSave(JSON.parse(JSON.stringify(game))).game;
  expect(reloaded.energyDay).toEqual(game.energyDay);
  expect(reloaded.money).toBe(game.money);
  expect(reloaded.clock).toEqual(game.clock);
});

test("the exact last day fits without rolling the hour back", () => {
  const game = makeLife(30);
  game.clock = { day: 357, hour: 22, min: 30, sec: 0 };
  expect(daysLeft(game)).toBe(7);
  expect(spendAction(game, 7)).toBe(true);
  expect(game.clock).toEqual({ day: 364, hour: 22, min: 30, sec: 0 });
  expect(spendAction(game, 1)).toBe(false);
  expect(daysLeft(game)).toBe(0);
});

test("the third term is refused before spending days or tuition", () => {
  const game = makeLife(18);
  game.edu = 2;
  game.eduProgress = 0;
  expect(performMainAction(game, "study", fixed).kind).toBe("done");
  expect(performMainAction(game, "study", fixed).kind).toBe("done");
  const before = structuredClone(game);
  expect(performMainAction(game, "study", fixed).kind).toBe("refused");
  expect(game).toEqual(before);
});

test("hourly activities with a legacy cost cannot bypass exhaustion at year-end", () => {
  const game = makeLife(30);
  game.clock = { day: 364, hour: 8, min: 0, sec: 0 };
  game.energyDay = { day: 364, used: energyOf(game).max, hours: 4 };
  const before = structuredClone(game);
  const result = runUpdate(game, () => "Xong.", { cost: 1, act: "gym-session", tx: "gym" }, fixed);
  expect(result.accepted).toBe(false);
  expect(game).toEqual(before);
});

test("the live clock rolls into a new day at midnight", () => {
  expect(clockAt(86399.9)).toEqual({ day: 0, hour: 23, min: 59, sec: 59 });
  expect(clockAt(86400)).toEqual({ day: 1, hour: 0, min: 0, sec: 0 });
});
