import { expect, test } from "bun:test";
import { ACTIONS } from "../src/game/actionMeta";
import { gameDay } from "../src/game/calendar";
import { repeatGuardKey, runUpdate } from "../src/game/runUpdate";
import { NOT_ENOUGH_DAYS } from "../src/game/time";
import { makeLife } from "./helpers/life";

const rnd = () => 0.5;
const withCooldown = Object.keys(ACTIONS).find(k => ACTIONS[k]?.cd) ?? "";

test("a paid action is written to the ledger", () => {
  const g = makeLife(30);
  const result = runUpdate(g, x => { x.money -= 50; return "Đã mua."; }, { tx: "buy-1", hours: 1 }, rnd);
  expect(result.accepted).toBe(true);
  expect(g.ledger?.at(-1)).toMatchObject({ delta: -50, balance: 19950, tx: "buy-1" });
});

test("a transaction id is accepted only once", () => {
  const g = makeLife(30);
  const pay = () => runUpdate(g, x => { x.money -= 50; return "Đã mua."; }, { tx: "buy-1" }, rnd);
  expect(pay().accepted).toBe(true);
  expect(pay().accepted).toBe(false);
  expect(g.money).toBe(19950);
});

test("a refused action gets its energy and time back, and starts no cooldown", () => {
  const g = makeLife(30);
  g.clock = { day: 10, hour: 9, min: 0, sec: 0 };
  runUpdate(g, () => "Bạn không đủ tiền học buổi này.", { cost: 1, act: withCooldown, tx: "t" }, rnd);
  expect(g.actionsLeft).toBe(5);
  expect(g.clock).toEqual({ day: 10, hour: 9, min: 0, sec: 0 });
  expect(g.actCd?.[withCooldown]).toBeUndefined();
  expect(g.txDone).not.toContain("t");
});

test("a finished action starts its cooldown and is refused until then", () => {
  const g = makeLife(30);
  expect(runUpdate(g, () => "Xong.", { act: withCooldown }, rnd).accepted).toBe(true);
  expect(g.actCd?.[withCooldown]).toBeGreaterThan(gameDay(g));
  expect(runUpdate(g, () => "Xong.", { act: withCooldown }, rnd).accepted).toBe(false);
});

test("a week-long activity is refused when the year has fewer days left", () => {
  const g = makeLife(30);
  g.clock = { day: 363, hour: 10, min: 0, sec: 0 };
  expect(runUpdate(g, () => "Xong.", { cost: 1 }, rnd)).toEqual({ accepted: false, notice: NOT_ENOUGH_DAYS });
});

test("fast actions are not guarded against repeats", () => {
  expect(repeatGuardKey({ act: "chat" })).toBe("");
  expect(repeatGuardKey({ act: "gym" })).toBe("gym");
  expect(repeatGuardKey({ cost: 1 })).toBe("cost");
});
