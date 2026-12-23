import { expect, test } from "bun:test";
import { addChild } from "../src/game/family/aging";
import { continueAsHeir, heirsOf } from "../src/game/heirs";
import { createLife } from "../src/game/newLife";
import { advanceDays, passTime, skipYears, spendAction } from "../src/game/time";
import { makeLife, newLifeInput } from "./helpers/life";

const rnd = () => 0.5;

test("a newborn starts with no money, job or documents", () => {
  const g = createLife(newLifeInput({ age: 0, bornInGame: true }), rnd);
  expect(g).toMatchObject({ age: 0, money: 0, career: null, docs: {}, edu: 0 });
  expect(g.rels).toHaveLength(0);
  expect(g.birthInfo?.weightKg).toBe(3.3);
  expect(g.flags).toContain("opening-pending");
});

test("an adult start has a job, and a partner from 25", () => {
  expect(createLife(newLifeInput({ age: 21 }), rnd).career).toBeNull();
  expect(createLife(newLifeInput({ age: 22 }), rnd).career).not.toBeNull();
  expect(createLife(newLifeInput({ age: 24 }), rnd).rels).toHaveLength(0);
  expect(createLife(newLifeInput({ age: 25 }), rnd).rels).toHaveLength(1);
});

test("the clock stops at the end of the year", () => {
  const g = makeLife(30);
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };
  advanceDays(g, 14);
  expect(g.clock).toEqual({ day: 14, hour: 8, min: 0, sec: 0 });
  advanceDays(g, 1000);
  expect(g.clock).toMatchObject({ day: 364, hour: 20 });
});

test("a multi-day action fails unchanged when the year is too short", () => {
  const g = makeLife(30);
  g.clock = { day: 363, hour: 10, min: 0, sec: 0 };
  const before = structuredClone(g);
  expect(spendAction(g)).toBe(false);
  expect(g).toEqual(before);
});

test.each([[0, 1], [2, 2], [7, 4], [14, 6], [30, 7]])("a jump of %i days brings %i decisions", (days, decisions) => {
  expect(passTime(makeLife(30), days, "").decisions).toBe(decisions);
});

test("skipping years stops at 18", () => {
  const g = makeLife(17);
  g.stats.health = 100;
  const notes = skipYears(g, 10);
  expect(g.age).toBe(18);
  expect(notes.at(-1)).toContain("⏸");
});

test("an heir continues the family with 60% of the money", () => {
  const g = makeLife(30);
  if (!g.familyTree) throw new Error("expected a family tree");
  const child = addChild(g.familyTree, 2026);
  g.year = 2050;
  expect(heirsOf(g).map(p => p.id)).toContain(child.id);
  continueAsHeir(g, child);
  expect(g).toMatchObject({ name: child.name, age: 24, alive: true, money: 16000, career: null, rels: [] });
  expect(g.familyTree.selfId).toBe(child.id);
});
