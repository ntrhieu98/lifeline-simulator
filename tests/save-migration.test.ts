import { expect, test } from "vitest";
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

test("NPC families default safely and invalid or duplicate pairings do not overwrite a valid family", () => {
  const g = makeLife(30);
  g.seed = 685;
  addNpc(g, { id: "an", age: 31, stage: 1, kind: "bạn" });
  addNpc(g, { id: "linh", age: 32, stage: 1, kind: "bạn" });
  delete g.npcFamilies;
  delete g.saveVersion;
  const old = migrateSave(structuredClone(g)).game;
  expect(old.npcFamilies).toEqual([]);
  expect(old.money).toBe(g.money);
  expect(old.age).toBe(g.age);
  expect(old.log).toEqual(g.log);
  expect(old.rels.map(n => n.id)).toEqual(["an", "linh"]);
  const pair = { a: "an", b: "linh", since: g.year - 4, married: g.year - 2, adopted: g.year - 1 };
  const raw = { ...g, npcFamilies: [null, {}, { ...pair, since: NaN }, { ...pair, a: "linh" },
    { ...pair, b: "missing" }, { ...pair, since: g.year - 20 }, pair, pair] };
  const loaded = migrateSave(raw).game;
  expect(loaded.npcFamilies).toEqual([pair]);
  expect(migrateSave(structuredClone(loaded)).game).toEqual(loaded);
});

test("legacy jobs keep rank, XP and money while invalid specialization data is sanitized", () => {
  const g = makeLife(32);
  g.seed = 423;
  g.career = { id: "ai", years: 4, perf: 88, level: 2, xp: 93 };
  delete g.saveVersion;
  const old = migrateSave(structuredClone(g)).game;
  expect(old.career).toEqual({ ...g.career, specialization: { progress: {} } });
  expect(old.money).toBe(g.money);
  expect(old.age).toBe(g.age);
  expect(old.log).toEqual(g.log);
  const invalid = { active: "clinic", progress: { expert: 2, mentor: -1, lead: "bad", clinic: 3 } };
  const imported = migrateSave({ ...old, career: { ...old.career, specialization: invalid } }).game;
  expect(imported.career?.specialization).toEqual({ progress: { expert: 2 } });
  expect(migrateSave(structuredClone(imported)).game).toEqual(imported);
});

test("legacy and malformed finance, album and challenge fields migrate idempotently", () => {
  for (const version of [undefined, 3, SAVE_VERSION]) {
    const g = makeLife(31);
    g.seed = 210;
    g.saveVersion = version;
    const money = g.money;
    const name = addNpc(g).name;
    const log = structuredClone(g.log);
    Object.assign(g, { payrollHistory: [null], venture: "x", generation: -1, challenge: "?", pastimes: { music: 7 }, album: [3] });
    const migrated = migrateSave(g).game;
    expect(migrated.money).toBe(money);
    expect(migrated.age).toBe(31);
    expect(migrated.rels[0]?.name).toBe(name);
    expect(migrated.log).toEqual(log);
    expect(migrated.generation).toBe(1);
    expect(migrated.pastimes).toEqual({});
    expect(migrated.album).toEqual([]);
    expect(migrated.venture).toBeNull();
    expect(migrated.challenge).toBeNull();
    expect(migrated.payrollHistory).toEqual([]);
    expect(migrateSave(structuredClone(migrated)).game).toEqual(migrated);
  }
});

test.each([undefined, 3, SAVE_VERSION])("apartment defaults survive migration from %s", version => {
  const g = makeLife(30);
  g.home = { id: "canho", style: "modern", condition: 80, boughtYear: g.year, rented: true, decor: ["Đèn cũ"] };
  delete g.apartmentRevision;
  const raw = { ...g, saveVersion: version };
  const { game } = migrateSave(structuredClone(raw));
  expect(game.apartmentRevision).toBe(0);
  expect(game.home?.furnishings).toEqual([]);
  expect(game.home?.decor).toEqual(["Đèn cũ"]);
  expect(game.money).toBe(g.money);
  expect(game.age).toBe(g.age);
  expect(game.rels).toEqual(g.rels);
  expect(game.log).toEqual(g.log);
  expect(migrateSave(structuredClone(game)).game).toEqual(game);
});

test("invalid apartment fields default without replacing the home", () => {
  const g = makeLife(30);
  const raw = { ...g, apartmentRevision: -1, home: {
    id: "canho", style: "modern", condition: 88, boughtYear: g.year, rented: false, decor: [], furnishings: "invalid",
  }};
  const { game } = migrateSave(structuredClone(raw));
  expect(game.apartmentRevision).toBe(0);
  expect(game.home?.id).toBe("canho");
  expect(game.home?.furnishings).toEqual([]);
});
