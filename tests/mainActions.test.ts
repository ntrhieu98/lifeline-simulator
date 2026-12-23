import { expect, test } from "bun:test";
import { performMainAction } from "../src/game/mainActions";
import { NOT_ENOUGH_DAYS } from "../src/game/time";
import { makeLife } from "./helpers/life";

const rnd = () => 0.5;

test("a main action advances the clock and is logged without using legacy turns", () => {
  const g = makeLife(30);
  const before = JSON.stringify(g.clock ?? null);
  const result = performMainAction(g, "rest", rnd);
  expect(result.kind).toBe("done");
  expect(g.actionsLeft).toBe(5);
  expect(g.clock?.day).toBe(7);
  expect(JSON.stringify(g.clock)).not.toBe(before);
  if (result.kind === "done") expect(g.log[0]?.text).toBe(result.notice);
});

test("without enough days the action is refused and nothing changes", () => {
  const g = makeLife(30);
  g.clock = { day: 363, hour: 10, min: 0, sec: 0 };
  const before = structuredClone(g);
  expect(performMainAction(g, "rest", rnd)).toEqual({ kind: "refused", notice: NOT_ENOUGH_DAYS });
  expect(g).toEqual(before);
});

test.each([["gym", 5, 6], ["club", 9, 10], ["ai", 11, 12], ["beauty", 12, 13]])("%s is refused at %i and allowed at %i", (id, tooYoung, allowed) => {
  const child = makeLife(tooYoung);
  const before = structuredClone(child);
  expect(performMainAction(child, id, rnd).kind).toBe("refused");
  expect(child).toEqual(before);
  expect(performMainAction(makeLife(allowed), id, rnd).kind).toBe("done");
});

test("minors cannot open the dating app; adults get a dating event to pick", () => {
  expect(performMainAction(makeLife(14), "dating", rnd).kind).toBe("refused");
  expect(performMainAction(makeLife(30), "dating", rnd)).toMatchObject({ kind: "pickEvent", prefer: "dating" });
});

test("investing needs 800 and the result follows the random source", () => {
  const poor = makeLife(30);
  poor.money = 799;
  expect(performMainAction(poor, "invest", rnd).kind).toBe("refused");

  const lucky = makeLife(30);
  performMainAction(lucky, "invest", () => 0.95);
  expect(lucky.money).toBeGreaterThan(20000);

  const unlucky = makeLife(30);
  performMainAction(unlucky, "invest", () => 0.05);
  expect(unlucky.money).toBeLessThan(20000);
});
