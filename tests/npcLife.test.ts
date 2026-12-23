import { test, expect } from "bun:test";
import { ageNpcNetwork } from "@/game/aging/npcNetwork";
import { receiveMessages } from "@/game/aging/people";
import { ageSurroundings } from "@/game/aging/surroundings";
import { activePeer, initialNpcLife, progressNpc } from "@/game/npcLife";
import { conversationFor } from "@/game/npcMemory";
import { ensureExtra, migrateSave } from "@/game/save";
import { addNpc, makeLife } from "./helpers/life";

function contacts() {
  const g = makeLife(30);
  g.seed = 196;
  const base = { city: "Hà Nội", country: "VN", job: "Cảnh sát", stage: 1, goal: "mở tiệm riêng", fear: "mất tự do" };
  const a = addNpc(g, { ...base, id: "linh", name: "Linh" });
  const b = addNpc(g, { ...base, id: "an", name: "An" });
  return { g, a, b };
}

test("school, university and adult jobs respect age boundaries and retirement", () => {
  const { a } = contacts();
  a.age = 5;
  a.job = "Mẫu giáo";
  progressNpc(a, 2027, () => 0.1);
  expect(a.job).toBe("Học sinh");
  expect(a.life?.income).toBe(0);
  a.age = 17;
  progressNpc(a, 2039, () => 0.2);
  expect(a.job).toBe("Sinh viên");
  expect(a.life?.income).toBe(0);
  a.age = 21;
  progressNpc(a, 2043, () => 0.8);
  expect(a.life?.graduate).toBe(true);
  expect(a.life?.income).toBeGreaterThan(0);
  a.age = 66;
  progressNpc(a, 2088, () => 0.1);
  expect(a.job).toBe("Nghỉ hưu");
  expect(a.life?.income).toBe(0);
  progressNpc(a, 2089, () => 0.01);
  expect(a.job).toBe("Nghỉ hưu");
});

test("a saved seed reproduces a job loss, friendship and dialogue regardless of contact order", () => {
  const { g, a, b } = contacts();
  g.year = 2027;
  const wallet = g.money;
  const copy = structuredClone(g);
  copy.rels.reverse();
  const notes: string[] = [];
  ageSurroundings(g, notes);
  ageSurroundings(copy, []);
  expect(copy.rels.reverse()).toEqual(g.rels);
  expect(a.job).toBe("Đang tìm việc");
  expect(a.life?.income).toBe(0);
  expect(a.life?.savings).toBeLessThan(initialNpcLife({ ...a, job: "Cảnh sát" }).savings);
  expect(g.money).toBe(wallet);
  expect(activePeer(g, a)).toBe(b);
  expect(notes.some(t => t.includes("Mất việc"))).toBe(true);
  expect(conversationFor(g, a)?.mood).toBe("Đang tìm việc");
  a.trust = 49;
  expect(conversationFor(g, a)).toBeNull();
  receiveMessages(g, notes, () => 0.2);
  expect(a.chats?.at(-1)?.t).toContain("tìm việc");
  expect(a.chats?.at(-1)?.t).not.toBe(b.chats?.at(-1)?.t);
});

test("collaboration, conflict and reconciliation stay reciprocal across saves", () => {
  const { g, a, b } = contacts();
  const advance = (roll: number) => {
    g.year++;
    ageNpcNetwork(g, [], id => () => id.startsWith("pair/") ? roll : 0.8);
    expect(a.life?.peer?.status).toBe(b.life?.peer?.status);
  };
  advance(0.2);
  expect(a.life?.peer?.status).toBe("friends");
  advance(0.2);
  expect(a.life?.peer?.status).toBe("partners");
  advance(0.05);
  expect(a.life?.peer?.status).toBe("conflict");
  advance(0.2);
  expect(a.life?.peer).toEqual({ id: b.id, status: "friends", since: 2027 });
  const loaded = migrateSave(JSON.parse(JSON.stringify(g))).game;
  expect(loaded.rels[0]?.life).toEqual(a.life);
  expect(loaded.rels[1]?.life).toEqual(b.life);
});

test("an employed friend helps find work without touching player finances", () => {
  const { g, a, b } = contacts();
  const wallet = g.money;
  ageNpcNetwork(g, [], () => () => 0.3);
  a.job = "Đang tìm việc";
  g.year++;
  ageNpcNetwork(g, [], id => () => id.startsWith("pair/") ? 0.35 : 0.9);
  expect(a.life?.income).toBeGreaterThan(0);
  expect(a.life?.history.at(-1)?.text).toContain(b.name);
  expect(b.life?.history.at(-1)?.text).toContain(a.name);
  expect(g.money).toBe(wallet);
});

test("no new links across cities, with minors, blocked, former or deceased contacts", () => {
  for (const changes of [{ city: "Huế" }, { country: "JP" }, { age: 16 }, { blocked: true }, { ex: true }, { endReason: "deceased" }]) {
    const { g, a, b } = contacts();
    Object.assign(b, changes);
    const before = structuredClone(b);
    ageNpcNetwork(g, [], () => () => 0.25);
    expect(activePeer(g, a)).toBeUndefined();
    expect(a.life?.peer).toBeUndefined();
    if (b.endReason === "deceased") expect(b).toEqual(before);
  }
});

test("a move updates location while a shared household stays put", () => {
  const { a, b } = contacts();
  b.stage = 4;
  progressNpc(a, 2027, () => 0.13);
  progressNpc(b, 2027, () => 0.13);
  expect(a.city).not.toBe("Hà Nội");
  expect(a.life?.history[0]?.text).toContain(a.city);
  expect(b.city).toBe("Hà Nội");
});

test("old and invalid profiles initialize safely and history stays bounded", () => {
  const { g, a } = contacts();
  ensureExtra(g);
  expect(a.life?.history).toEqual([]);
  const copy = structuredClone(g);
  ensureExtra(g);
  expect(g.rels).toEqual(copy.rels);
  const malformed = { ...g, rels: [{ ...a, life: { savings: -1, history: "broken" } }] };
  const loaded = migrateSave(malformed).game;
  expect(loaded.rels[0]?.life).toEqual(initialNpcLife(a));
  for (let i = 1; i <= 10; i++) progressNpc(a, g.year + i, () => 0.08);
  expect(a.life?.history).toHaveLength(6);
});
