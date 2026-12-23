import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryArt } from "@/features/profile/MemoryArt";
import { monthlyReport, recoverPayroll } from "@/game/monthlyBudget";
import { settleMonths } from "@/game/money";
import { neighborhoodLayout } from "@/game/neighborhood";
import { snapshot } from "@/game/pastimes";
import { recordLedger, runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { serializeGame } from "@/services/localdb";
import { makeLife } from "./helpers/life";

test("geographic sectors use north, nearest landmarks, aliases and wrap at the date line", () => {
  const center = { name: "Hà Nội", lat: 0, lon: 179.99 };
  const points = [
    { name: "Hanoi", lat: 0.02, lon: 179.99 },
    { name: "Xa", lat: 0.2, lon: 179.99 },
    { name: "Bắc", lat: 0.1, lon: 179.99 },
    { name: "Đông", lat: 0, lon: -179.99 },
    { name: "Ngoài vùng", lat: -1, lon: 179.99 },
  ];
  const layout = neighborhoodLayout(center, points);
  expect(layout[1]?.landmark?.name).toBe("Bắc");
  expect(layout[5]?.landmark?.km).toBe(2);
  expect(layout[7]?.landmark).toBeUndefined();
  expect(new Set(layout.map(slot => slot.venue)).size).toBe(9);
  expect(neighborhoodLayout(center, points.toReversed())).toEqual(layout);
});

test("album illustrations keep the original people, place and time after migration", () => {
  const g = makeLife(25);
  g.seed = 435;
  g.clock = { day: 10, hour: 20 };
  snapshot(g, "music", "Buổi diễn", "Huế", "Mai");
  const photo = g.album?.[0];
  if (!photo) throw new Error("Missing photo");
  const art = renderToStaticMarkup(createElement(MemoryArt, { photo }));
  g.name = "Khánh";
  g.city = "Tokyo";
  g.clock.hour = 10;
  g.appearance.skin = "#000000";
  const saved = migrateSave(JSON.parse(serializeGame(g))).game.album?.[0];
  if (!saved) throw new Error("Missing serialized photo");
  expect(renderToStaticMarkup(createElement(MemoryArt, { photo: saved }))).toBe(art);
  expect(art).toContain("Mai");
  expect(art).toContain("Huế");
  expect(art).not.toContain("<img");
  delete saved.scene;
  expect(renderToStaticMarkup(createElement(MemoryArt, { photo: saved }))).toContain("<svg");
});

function paidLife() {
  const g = makeLife(28);
  g.seed = 83;
  g.clock = { day: 27, hour: 8 };
  g.career = { id: "dev", years: 3, level: 2, perf: 60 };
  settleMonths(g);
  return g;
}

test("rollups preserve 36 months of totals through transaction eviction, large saves and reload", () => {
  const g = paidLife();
  const month = g.year * 12;
  const first = monthlyReport(g, month);
  for (let index = 0; index < 650; index++) {
    const before = g.money;
    g.money -= 2;
    recordLedger(g, before, "Đi chợ", { cat: "Chợ" }, () => 0.5);
  }
  g.avatar = "x".repeat(1800000);
  const restored = migrateSave(JSON.parse(serializeGame(g))).game;
  const report = monthlyReport(restored, month);
  expect(report.archived).toBe(351);
  expect(report.rows).toHaveLength(300);
  expect(report.tax).toBe(first.tax);
  expect(report.income).toBe(first.income);
  expect(report.balance).toBe(first.balance - 1300);
  expect(report.spending).toContainEqual(["Chợ", 1300]);
  expect(monthlyReport(migrateSave(structuredClone(restored)).game, month)).toEqual(report);
  restored.year += 3;
  recordLedger(restored, restored.money + 1, "Chi", {}, () => 0.5);
  expect(restored.archivedMonths).toEqual([]);
});

test("reconcile one missing period, then verify matching source without changing the wallet or clock", () => {
  const g = paidLife();
  const source = structuredClone(g);
  const month = g.year * 12;
  const original = monthlyReport(g, month);
  g.clock = { day: 60, hour: 8 };
  settleMonths(g);
  delete g.payrollHistory;
  const restored = migrateSave(g).game;
  const report = monthlyReport(restored, month);
  expect(report.reconciled).toBe(true);
  expect(report.unknownTax).toBe(true);
  expect(report.allocation).toEqual(original.allocation);
  const before = structuredClone(restored);
  const other = structuredClone(source);
  other.branch = "khác";
  expect(recoverPayroll(restored, other, month).ok).toBe(false);
  other.branch = restored.branch;
  const payment = other.ledger?.[0];
  if (!payment) throw new Error("Missing ledger");
  payment.balance++;
  expect(recoverPayroll(restored, other, month).ok).toBe(false);
  expect(restored).toEqual(before);
  const result = runUpdate(restored, d => recoverPayroll(d, source, month), { act: "restore-payroll" }, () => 0.5);
  expect(result.accepted).toBe(true);
  expect(restored.money).toBe(before.money);
  expect(restored.clock).toEqual(before.clock);
  expect(restored.ledger).toEqual(before.ledger);
  expect(monthlyReport(restored, month).tax).toBe(original.tax);
  expect(recoverPayroll(restored, source, month).ok).toBe(false);
});

test("two unknown periods cannot be split using a single annual sum", () => {
  const g = paidLife();
  g.clock = { day: 60, hour: 8 };
  settleMonths(g);
  delete g.payrollHistory;
  delete g.payslip;
  const report = monthlyReport(migrateSave(g).game, g.year * 12);
  expect(report.reconciled).toBe(false);
  expect(report.unknownTax).toBe(true);
});
