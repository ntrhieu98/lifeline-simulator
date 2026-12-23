import { expect, test } from "bun:test";
import { gameDay } from "@/game/calendar";
import { settleMonths } from "@/game/money";
import { investmentRoll, investWith, monthlyReport, monthOf, redeem, stake } from "@/game/monthlyBudget";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { addNpc, makeLife } from "./helpers/life";

test("three paydays in one jump stay separate and reconcile with the wallet", () => {
  const g = makeLife(30);
  g.seed = 423;
  g.clock = { day: 88, hour: 8 };
  g.career = { id: "dev", level: 2, years: 1, xp: 0, perf: 60 };
  const before = g.money;
  settleMonths(g);
  settleMonths(g);
  const reports = [0, 1, 2].map(m => monthlyReport(g, g.year * 12 + m));
  expect(reports.map(r => r.rows.length)).toEqual([1, 1, 1]);
  expect(reports[0]?.income).toBeGreaterThan(0);
  expect(reports[2]?.tax).toBeGreaterThan(0);
  expect(reports.reduce((sum, r) => sum + r.balance, 0)).toBe(g.money - before);
  g.payrollHistory = [];
  expect(monthlyReport(g, monthOf(gameDay(g))).combined).toBe(true);
});

test("both partners must be eligible, solvent and able to wait for the closing date", () => {
  const g = makeLife(17);
  g.seed = 423;
  const n = addNpc(g, { age: 18, trust: 50 });
  const invest = () => investWith(g, n.id, investmentRoll(g)).ok;
  expect(invest()).toBe(false);
  g.age = 18;
  n.age = 17;
  expect(invest()).toBe(false);
  n.age = 18;
  n.blocked = true;
  expect(invest()).toBe(false);
  n.blocked = false;
  g.money = stake - 1;
  expect(invest()).toBe(false);
  g.money = stake;
  g.clock = { day: 0, hour: 8 };
  expect(invest()).toBe(true);
  expect(invest()).toBe(false);
  expect(g.money).toBe(0);
  const restored = migrateSave(structuredClone(g)).game;
  expect(restored.venture).toEqual(g.venture);
  restored.clock = { day: 89, hour: 8 };
  expect(redeem(restored).ok).toBe(false);
  restored.clock.day++;
  expect(redeem(restored).ok).toBe(true);
  expect(restored.money).toBe(g.venture?.proceeds);
  expect(redeem(restored).ok).toBe(false);
});

test("a failed partnership records no second withdrawal or duplicate payout", () => {
  const g = makeLife(20);
  g.seed = 44;
  g.clock = { day: 0, hour: 8 };
  const n = addNpc(g, { trust: 70 });
  const before = g.money;
  const opts = { act: "venture-invest", tx: "invest-1" };
  expect(runUpdate(g, d => investWith(d, n.id, () => 0), opts, () => 0.5).accepted).toBe(true);
  expect(runUpdate(g, d => investWith(d, n.id, () => 0), opts, () => 0.5).accepted).toBe(false);
  expect(g.money).toBe(before - stake);
  expect(g.ledger?.at(-1)?.delta).toBe(-stake);
  expect(g.venture?.proceeds).toBe(200);
});

test("the salary allocation reconciles after automatic saving", () => {
  const g = makeLife(30);
  g.seed = 13;
  g.career = { id: "dev", level: 2, years: 4, perf: 80 };
  g.bank = { savings: 0, debt: 0, credit: 500, insured: false, license: false };
  g.clock = { day: 27, hour: 8 };
  if (!g.weeklyPlan) throw new Error("Missing default plan");
  g.weeklyPlan.rate = 20;
  settleMonths(g);
  const report = monthlyReport(g, g.year * 12);
  expect(report.allocation.savings).toBeGreaterThan(0);
  expect(report.allocation.savings).toBe(g.bank.savings);
  expect(report.allocation.flexible).toBe(report.balance);
});

test("old saves recover only a matching payslip once and never reconstruct earlier taxes", () => {
  const g = makeLife(30);
  g.seed = 423;
  g.career = { id: "dev", level: 2, years: 2, perf: 60 };
  g.clock = { day: 60, hour: 8 };
  settleMonths(g);
  const expected = g.payrollHistory?.at(-1);
  if (!expected || !g.payslip) throw new Error("Missing second payslip");
  delete g.payrollHistory;
  const restored = migrateSave(structuredClone(g)).game;
  expect(restored.payrollHistory).toEqual([expected]);
  expect(migrateSave(restored).game.payrollHistory).toEqual([expected]);
  expect(monthlyReport(restored, g.year * 12).combined).toBe(true);
  expect(monthlyReport(restored, g.year * 12 + 1).tax).toBe(expected.tax);
  expect(restored.money).toBe(g.money);
  g.payslip.living++;
  expect(migrateSave(structuredClone(g)).game.payrollHistory).toEqual([]);
  g.payslip.living--;
  g.payslip.tax++;
  expect(migrateSave(g).game.payrollHistory).toEqual([]);
});
