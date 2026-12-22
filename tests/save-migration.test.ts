import { expect, test } from "bun:test";
import { ensureExtra, migrateSave, SAVE_VERSION } from "../src/game/save";
import type { Game } from "../src/game/types";
import { addNpc, makeLife } from "./helpers/life";

test("migrateSave fills missing packs, seen, inventory, and properties safely", () => {
  const g = makeLife(25) as Partial<Game>;
  delete g.packs;
  delete g.seen;
  delete g.inventory;
  delete g.properties;
  g.saveVersion = 3;

  const { game } = migrateSave(g);
  expect(game.packs).toEqual([]);
  expect(game.seen).toEqual([]);
  expect(game.inventory).toEqual([]);
  expect(game.properties).toEqual([]);
  expect(game.saveVersion).toBe(SAVE_VERSION);
});

test("migrateSave rejects objects missing country", () => {
  const g = makeLife(25) as Partial<Game>;
  delete g.country;
  expect(() => migrateSave(g)).toThrow();
});

test("migrateSave preserves v3 data and infers relationship endReason in v4", () => {
  const g = makeLife(35);
  g.saveVersion = 3;
  g.money = 12345;
  const exBreakup = addNpc(g, { id: "ex-1", ex: true, note: "Chia tay năm 2025" });
  const exDivorce = addNpc(g, { id: "ex-2", ex: true, note: "Ly hôn năm 2024" });
  const deceased = addNpc(g, { id: "ex-3", ex: true, note: "Qua đời năm 2026 vì tuổi già" });
  g.rels = [exBreakup, exDivorce, deceased];

  const { game } = migrateSave(g);
  expect(game.money).toBe(12345);
  expect(game.age).toBe(35);
  expect(game.rels.find(r => r.id === "ex-1")?.endReason).toBe("breakup");
  expect(game.rels.find(r => r.id === "ex-2")?.endReason).toBe("divorce");
  expect(game.rels.find(r => r.id === "ex-3")?.endReason).toBe("deceased");
});

test("migrateSave handles saves without saveVersion and is idempotent", () => {
  const g = makeLife(22);
  delete g.saveVersion;
  const first = migrateSave(g);
  expect(first.game.saveVersion).toBe(SAVE_VERSION);
  const second = migrateSave(structuredClone(first.game));
  expect(second.game.saveVersion).toBe(SAVE_VERSION);
  expect(second.notes).toEqual([]);
});

test("ensureExtra does not force rating to adult or ageVerified to true", () => {
  const g = makeLife(25);
  g.rating = "safe";
  g.ageVerified = false;
  ensureExtra(g);
  expect(g.rating).toBe("safe");
  expect(g.ageVerified).toBe(false);
});
