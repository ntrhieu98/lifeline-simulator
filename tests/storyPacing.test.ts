import { CONTEXTS } from "@/data/contexts";
import { expect, test } from "bun:test";
import { LIFE, type Scenario } from "@/data/content";
import { STORYLETS } from "@/data/storylets";
import { BEATS, pickBeat } from "@/features/story/beatPool";
import { gameDay } from "@/game/calendar";
import { applyChoice, eligible, pickEvent } from "@/game/events";
import { migrateSave } from "@/game/save";
import { automaticStory, availableStories, callbackStorylet, storyletEligible } from "@/game/storyPacing";
import type { Game } from "@/game/types";
import { otherStories } from "@/services/storyHistory";
import { addNpc, makeLife } from "./helpers/life";

function life(age: number) {
  const g = makeLife(age);
  g.seed = 4812;
  return g;
}

function find<T extends Scenario>(pool: T[], id: string) {
  const scene = pool.find(s => s.id === id);
  if (!scene) throw Error(id);
  return scene;
}

function choose(g: Game, scene: Scenario | undefined | null, index: number) {
  const ch = scene?.choices[index];
  if (!scene || !ch) throw Error("Missing scene or choice");
  return applyChoice(g, scene, ch);
}

const neighbor = find(STORYLETS, "st-neighbor");

test("a shared meal leads to a recipe after three years and a second choice two years later", () => {
  const g = life(16);
  choose(g, neighbor, 0);
  g.year += 2;
  expect(callbackStorylet(g)).toBeNull();
  g.year++;
  expect(callbackStorylet(g)).toBeNull();
  g.age = 19;
  expect(automaticStory(g, "jump", () => 0.99)).toBe("life");
  const scene = pickEvent(g, "life")?.s;
  expect(scene?.title).toBe("Trang sổ dính đường");
  choose(g, scene, 0);
  const snapshot = structuredClone(g);
  choose(g, scene, 0);
  expect(g).toEqual(snapshot);
  g.age += 2;
  g.year += 2;
  const saved = migrateSave(JSON.parse(JSON.stringify(g))).game;
  const next = callbackStorylet(saved);
  expect(next?.title).toBe("Hai tiếng gõ thìa");
  choose(saved, next, 1);
  expect(saved.memories?.filter(m => !m.resolved)).toEqual([]);
});

test("declining the meal or the recipe closes that branch", () => {
  for (const first of [0, 1]) {
    const g = life(30);
    choose(g, neighbor, first);
    g.year += 3;
    if (!first) choose(g, callbackStorylet(g), 1);
    g.year += 10;
    expect(callbackStorylet(g)).toBeNull();
  }
});

test("scholarship depends on funds and follows up five years later", () => {
  const g = life(28);
  const s = find(STORYLETS, "st-rich-emptiness");
  expect(storyletEligible(g, s)).toBe(false);
  g.money = 130000;
  expect(storyletEligible(g, s)).toBe(true);
  choose(g, s, 2);
  g.year += 4;
  g.age += 5;
  expect(callbackStorylet(g)).toBeNull();
  g.year++;
  expect(callbackStorylet(g)?.title).toBe("Lá thư thứ hai");
});

test("old promises respect pending scenes, resolve individually and leave a pause", () => {
  const g = life(30);
  delete g.recentStories;
  g.memories = ["a", "b"].map(id => ({
    id, year: g.year - 1, what: "lời hẹn", who: "Bạn", emotion: "day dứt", importance: 3, kind: "promise",
  }));
  g.pending = ["l01", "l19"];
  const saved = migrateSave(g).game;
  expect(saved.recentStories).toEqual([]);
  expect(pickEvent(saved)?.s.id).toBe("l19");
  const scene = pickEvent(saved);
  expect(scene?.s.id).toBe("callback-a");
  choose(saved, scene?.s, 1);
  expect(callbackStorylet(saved)).toBeNull();
  saved.year++;
  expect(callbackStorylet(saved)?.id).toBe("callback-b");
});

test("special events stay unique, ordinary ones cool down and other topics take priority", () => {
  const g = life(30);
  const gift = find(LIFE, "l19");
  const call = find(LIFE, "l08");
  const trip = find(LIFE, "l14");
  choose(g, gift, 0);
  expect(availableStories(g, [call, trip], new Set())).toEqual([trip]);
  choose(g, call, 0);
  expect(availableStories(g, [gift, call], new Set())).toEqual([]);
  g.year++;
  expect(availableStories(g, [gift, call], new Set())).toEqual([call]);
});

test("a different save influences suggestions without blocking the last option", () => {
  const g = life(30);
  const rows = ["invalid", JSON.stringify({ lifeId: g.lifeId, seen: ["l08"] }),
    JSON.stringify({ lifeId: "other", seen: ["l19"], flags: ["beat-hist:x@20"] })];
  const ids = otherStories(g, rows.map(state => ({ state })));
  expect(ids).toEqual(new Set(["l19", "x"]));
  const gift = find(LIFE, "l19");
  const call = find(LIFE, "l08");
  expect(availableStories(g, [gift, call], ids)).toEqual([call]);
  expect(availableStories(g, [gift], ids)).toEqual([gift]);
});

test("reload keeps the selected story and beat, depleted pools stay quiet", () => {
  const g = life(5);
  expect(pickEvent(g, "life")?.s.id).toBe(pickEvent(structuredClone(g), "life")?.s.id);
  const first = pickBeat(g);
  expect(first).toBeTruthy();
  expect(pickBeat(structuredClone(g))?.id).toBe(first?.id);
  g.flags = ["beat-hist:" + BEATS.map(b => `${b.id}@${gameDay(g)}`).join(",")];
  expect(pickBeat(g)).toBeNull();
  g.year++;
  expect(pickBeat(g)).toBeTruthy();
});

test("age zero upper bounds, adult NPC checks and safe-only storylets", () => {
  const g = life(30);
  expect(eligible(g, { ...neighbor, minAge: 0, maxAge: 0 })).toBe(false);
  expect(storyletEligible(g, { ...neighbor, rating: "adult" })).toBe(false);
  expect(storyletEligible(life(15), neighbor)).toBe(false);
  const npc = addNpc(g, { age: 17 });
  const s: Scenario = { ...neighbor, rating: "adult" };
  expect(eligible(g, s)).toBe(false);
  const ch = s.choices[0];
  if (!ch) throw Error("Missing choice");
  applyChoice(g, s, ch, npc);
  expect(g.seen).toEqual([]);
});

test("a legacy meal memory can open the recipe branch without an arc field", () => {
  const g = life(30);
  choose(g, neighbor, 0);
  for (const m of g.memories ?? []) delete m.arc;
  g.year += 3;
  expect(callbackStorylet(migrateSave(g).game)?.title).toBe("Trang sổ dính đường");
});

test("travel, housing and retirement events require matching circumstances", () => {
  const g = life(61);
  const train = find(CONTEXTS, "x10");
  const rent = find(CONTEXTS, "x11");
  g.travelLog = [];
  expect(eligible(g, train)).toBe(false);
  g.travelLog.push({ year: g.year, kind: "Du lịch", place: {
    id: 1, name: "Huế", country: "VN", lat: 16, lon: 107, pop: 0, admin: "", tz: "", feat: "PPL",
  } });
  expect(eligible(g, train)).toBe(true);
  g.year++;
  expect(eligible(g, train)).toBe(false);
  g.home = { id: "tro", rented: true, style: "modern", condition: 80, decor: [], boughtYear: g.year };
  expect(eligible(g, rent)).toBe(true);
  g.home.rented = false;
  expect(eligible(g, rent)).toBe(false);
  g.career = null;
  expect(eligible(g, find(LIFE, "l17"))).toBe(false);
});
