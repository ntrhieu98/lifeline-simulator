import { expect, test } from "bun:test";
import { progressFamilies } from "@/game/aging/npcFamilies";
import { ageNpcNetwork } from "@/game/aging/npcNetwork";
import { npcDecision } from "@/game/npc";
import { hasNpcPartner } from "@/game/npcFamilies";
import { initialNpcLife } from "@/game/npcLife";
import { performRelationshipAction } from "@/game/relationshipActions";
import { mainRel } from "@/game/relationships";
import { migrateSave } from "@/game/save";
import type { Npc, Orientation } from "@/game/types";
import { addNpc, makeLife } from "./helpers/life";

function link(a: Npc, b: Npc, since: number) {
  for (const [n, friend] of [[a, b], [b, a]] as const) {
    n.life ??= initialNpcLife(n);
    n.life.peer = { id: friend.id, since, status: "friends" };
  }
}

function group() {
  const g = makeLife(30);
  g.seed = 1;
  const orientation: Orientation = { to: "tất cả", lookingFor: "quan hệ nghiêm túc", pace: "vừa" };
  const base = { country: "VN", city: "Hà Nội", age: 30, stage: 1, kind: "bạn" as const };
  const a = addNpc(g, { ...base, name: "An", id: "an", female: false, orientation: { ...orientation } });
  const b = addNpc(g, { ...base, name: "Linh", id: "linh", female: true, orientation: { ...orientation } });
  link(a, b, g.year - 1);
  return { g, a, b };
}

const agree = () => () => 0.2;

test("a mutual friendship can lead to dating, marriage after two years and adoption later", () => {
  const { g, a, b } = group();
  const start = g.year;
  const tree = structuredClone(g.familyTree);
  const wallet = g.money;
  progressFamilies(g, agree);
  expect(g.npcFamilies).toEqual([{ a: a.id, b: b.id, since: start }]);
  expect(a.life?.peer).toBeUndefined();
  expect(b.life?.peer).toBeUndefined();
  g.year++;
  progressFamilies(g, agree);
  expect(g.npcFamilies?.[0]?.married).toBeUndefined();
  g.year++;
  progressFamilies(g, agree);
  expect(g.npcFamilies?.[0]?.married).toBe(g.year);
  expect(g.npcFamilies?.[0]?.adopted).toBeUndefined();
  g.year++;
  progressFamilies(g, agree);
  const adoption = g.year;
  g.year++;
  progressFamilies(g, agree);
  expect(g.npcFamilies?.[0]?.adopted).toBe(adoption);
  expect(g.familyTree).toEqual(tree);
  expect(g.money).toBe(wallet);
  expect(a.life?.history.filter(h => h.text.includes("Nhận con nuôi"))).toHaveLength(1);
});

test("both adults must be eligible, compatible and agree", () => {
  for (const change of [{ age: 17 }, { stage: 2 }, { kind: "yêu" }, { blocked: true }, { ex: true }, { city: "Huế" }]) {
    const { g, a } = group();
    Object.assign(a, change);
    progressFamilies(g, agree);
    expect(g.npcFamilies).toEqual([]);
  }
  for (const orientation of [{ aro: true }, { to: "nam" }, { lookingFor: "không tìm quan hệ lúc này" }]) {
    const { g, a } = group();
    Object.assign(a.orientation ?? {}, orientation);
    progressFamilies(g, agree);
    expect(g.npcFamilies).toEqual([]);
  }
  const { g, b } = group();
  g.rating = "safe";
  progressFamilies(g, agree);
  expect(g.npcFamilies).toEqual([]);
  g.rating = "romance";
  const rolls = [0.1, 0.9];
  progressFamilies(g, () => () => rolls.shift() ?? 0.9);
  expect(g.npcFamilies).toEqual([]);
  b.age = 17;
  progressFamilies(g, agree);
  expect(g.npcFamilies).toEqual([]);
});

test("country marriage limits and adoption thresholds apply to both partners", () => {
  const { g, a, b } = group();
  g.npcFamilies = [{ a: a.id, b: b.id, since: g.year - 2 }];
  a.age = 19;
  progressFamilies(g, agree);
  expect(g.npcFamilies[0]?.married).toBeUndefined();
  a.age = 20;
  progressFamilies(g, agree);
  expect(g.npcFamilies[0]?.married).toBe(g.year);
  g.year++;
  progressFamilies(g, agree);
  expect(g.npcFamilies[0]?.adopted).toBeUndefined();
  a.age = 21;
  b.age = 20;
  progressFamilies(g, agree);
  expect(g.npcFamilies[0]?.adopted).toBeUndefined();
});

test("a paired NPC can still chat, but refuses dates without time or money being charged", () => {
  const { g, a } = group();
  progressFamilies(g, agree);
  expect(mainRel(g)).toBeUndefined();
  expect(npcDecision(g, a, "serious").verdict).toBe("bạn");
  const before = structuredClone(g);
  expect(performRelationshipAction(g, a.id, "date", () => 0.1, () => {}).kind).toBe("refused");
  expect(g).toEqual(before);
  expect(performRelationshipAction(g, a.id, "chat", () => 0.1, () => {}).kind).toBe("done");
  expect(a.stage).toBe(1);
  g.year++;
  progressFamilies(g, () => () => 0.01);
  expect(hasNpcPartner(g, a.id)).toBe(false);
});

function wedding() {
  const { g, a, b } = group();
  progressFamilies(g, agree);
  const friend = addNpc(g, { id: "minh", name: "Minh", age: 26, country: a.country, city: a.city });
  link(a, friend, g.year);
  g.year += 2;
  return { g, a, b, friend };
}

test("one witness can report a wedding, the next year follows up once using actual locations", () => {
  for (const move of [true, false]) {
    const { g, a, b, friend } = wedding();
    const notes: string[] = [];
    ageNpcNetwork(g, notes, agree);
    expect(g.social?.chats[0]?.who).toBe(friend.name);
    expect(g.social?.unread).toBe(1);
    expect(notes.some(n => n.includes("Tin chưa xác nhận từ Minh"))).toBe(true);
    expect(g.npcFamilies?.[0]?.moveRumor?.sourceId).toBe(friend.id);
    const saved = migrateSave(JSON.parse(JSON.stringify(g))).game;
    expect(saved.npcFamilies).toEqual(g.npcFamilies);
    saved.year++;
    const next = progressFamilies(saved, id => () => id.startsWith("relocate/") && move ? 0.1 : 0.9);
    expect(next.updates.find(s => s.startsWith("Tin từ Minh"))).toContain(move ? "đã chuyển" : "chưa cùng chuyển");
    expect(saved.rels.find(n => n.id === a.id)?.city).toBe(saved.rels.find(n => n.id === b.id)?.city);
    expect(saved.npcFamilies?.[0]?.moveRumor).toBeUndefined();
    saved.year++;
    expect(progressFamilies(saved, agree).updates.some(t => t.includes("Tin từ Minh"))).toBe(false);
  }
});

test("no witness report without a local, adult, reciprocal, established contact", () => {
  for (const change of [{ city: "Huế" }, { blocked: true }, { life: undefined }, { age: 17 }, { endReason: "deceased" }]) {
    const { g, friend } = wedding();
    Object.assign(friend, change);
    expect(progressFamilies(g, agree).rumor).toBeUndefined();
    expect(g.npcFamilies?.[0]?.married).toBe(g.year);
  }
});

test("deceased partners keep their shared history and never progress", () => {
  const { g, a, b } = wedding();
  b.endReason = "deceased";
  b.deceasedYear = g.year;
  expect(progressFamilies(g, agree).updates).toEqual([]);
  expect(hasNpcPartner(g, a.id)).toBe(false);
  expect(g.npcFamilies?.[0]?.married).toBeUndefined();
});

test("seeded yearly family updates replay exactly", () => {
  const { g } = wedding();
  const copy = structuredClone(g);
  ageNpcNetwork(g, []);
  ageNpcNetwork(copy, []);
  expect(copy).toEqual(g);
});
