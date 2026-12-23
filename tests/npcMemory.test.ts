import { expect, test } from "bun:test";
import { receiveMessages } from "@/game/aging/people";
import { gameDay } from "@/game/calendar";
import { canMessage, conversationFor, keepPromise, makePromise, promiseAge, remember, sendCheckIns, sharedMemories } from "@/game/npcMemory";
import { performRelationshipAction, updateRelationship } from "@/game/relationshipActions";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { addNpc, makeLife } from "./helpers/life";

function pair(age = 30) {
  const g = makeLife(age);
  g.seed = 421;
  g.clock = { day: 10, hour: 10, min: 0, sec: 0 };
  const n = addNpc(g, { id: "linh", name: "Linh", age, chats: [] });
  return { g, n };
}

test("promise transactions use time once, refund duplicates and show the capped trust gain", () => {
  const { g, n } = pair();
  const make = () => runUpdate(g, d => makePromise(d, n.id, "Đi dạo"), { act: "rel-promise" }, () => 0.5);
  const keep = () => runUpdate(g, d => keepPromise(d, n.id), { act: "rel-promise-keep" }, () => 0.5);
  const time = () => structuredClone([g.clock, g.energyDay]);
  make();
  expect(n.promise).toBe("Đi dạo");
  expect(g.clock?.min).toBe(30);
  const start = time();
  expect(make().notice).toContain("Cần hoàn thành");
  expect(time()).toEqual(start);
  n.trust = 99;
  expect(keep().notice).toContain("Tin tưởng +1");
  expect(n.trust).toBe(100);
  expect(n.promise).toBeUndefined();
  expect(n.lastContact).toBe(gameDay(g));
  const end = time();
  expect(end).not.toEqual(start);
  keep();
  expect(time()).toEqual(end);
  expect(sharedMemories(g, n)).toHaveLength(1);
  expect(g.ledger ?? []).toHaveLength(0);
});

test("inaccessible contacts cannot receive promises or initiate conversations", () => {
  for (const state of [{ blocked: true }, { ex: true }, { endReason: "deceased" }, { note: "Đã qua đời" }]) {
    const { g, n } = pair();
    Object.assign(n, state);
    const before = structuredClone(g);
    makePromise(g, n.id, "Đi dạo");
    keepPromise(g, n.id);
    sendCheckIns(g);
    expect(g).toEqual(before);
    expect(conversationFor(g, n)).toBeNull();
  }
});

test("a seven day promise takes priority, multiple visits do not spam or fulfill it", () => {
  const { g, n } = pair();
  addNpc(g, { trust: 95, attraction: 95 });
  addNpc(g, { trust: 98, attraction: 98 });
  makePromise(g, n.id, "Đi dạo");
  n.promiseDay = gameDay(g) - 6;
  expect(conversationFor(g, n)).toBeNull();
  n.promiseDay--;
  expect(promiseAge(g, n)).toBe(7);
  const copy = structuredClone(g);
  sendCheckIns(g);
  sendCheckIns(copy);
  expect(copy).toEqual(g);
  sendCheckIns(g);
  expect(n.chats).toHaveLength(1);
  expect(n.chats?.[0]?.t).toContain("Đi dạo");
  const scene = conversationFor(g, n);
  const opening = scene?.choices[1];
  const answer = opening?.responses[0];
  if (!scene || !opening || !answer) throw Error("Missing conversation");
  const result = updateRelationship(g, n.id, "chat", (fn, opts) => runUpdate(g, fn, opts, () => 0.5).accepted, () => {}, {
    ...answer, question: opening.followUp, opening: { question: scene.question, t: opening.t },
  });
  expect(result.kind).toBe("done");
  expect(n.chats?.slice(-5).map(c => c.t)).toEqual([scene.question, opening.t, opening.followUp, answer.t, answer.reply]);
  expect(n.promise).toBe("Đi dạo");
  expect(conversationFor(g, n)).toBeNull();
  expect(keepPromise(g, n.id)).toContain("Mình đã nghĩ bạn quên");
});

test("messages require both characters to be old enough and in the same age group", () => {
  for (const [age, other, allowed] of [[9, 9, false], [10, 17, true], [17, 18, false], [18, 17, false], [18, 18, true]] as const) {
    const { g, n } = pair(age);
    n.age = other;
    expect(canMessage(g, n)).toBe(allowed);
    sendCheckIns(g, () => 0.5);
    expect(n.chats?.length).toBe(Number(allowed));
    receiveMessages(g, [], () => 0.5);
    expect(n.chats?.length).toBe(allowed ? 2 : 0);
  }
});

test("namesakes never share new memories, legacy entries appear only for a unique name", () => {
  const { g, n } = pair();
  g.memories = [{ id: "old", who: n.name, year: g.year, what: "một ngày", kind: "kindness", emotion: "ấm áp", importance: 4 }];
  expect(sharedMemories(g, n)).toHaveLength(1);
  const other = addNpc(g, { name: n.name, id: "other" });
  remember(g, n, "conflict", "chuyện cũ");
  expect(sharedMemories(g, other)).toHaveLength(0);
  expect(sharedMemories(g, n)).toHaveLength(1);
  expect(conversationFor(g, n)?.mood).toBe("Còn tổn thương");
  const restored = migrateSave(JSON.parse(JSON.stringify(g))).game;
  expect(sharedMemories(restored, n)[0]?.npcId).toBe(n.id);
});

test("a coffee fades from conversation after two years, financial help lasts", () => {
  const { g, n } = pair();
  expect(performRelationshipAction(g, n.id, "coffee", () => 0.9, () => {}).kind).toBe("done");
  expect(conversationFor(g, n)?.question).toContain("cà phê");
  g.year += 2;
  expect(sharedMemories(g, n)).toHaveLength(0);
  expect(performRelationshipAction(g, n.id, "money", () => 0.9, () => {}).kind).toBe("done");
  g.year += 15;
  expect(conversationFor(g, n)?.question).toContain("hỗ trợ");
});

test("stress dialogue depends on trust, mood and personality", () => {
  const { g, n } = pair();
  g.stats.stress = 69;
  expect(conversationFor(g, n)).toBeNull();
  g.stats.stress = 70;
  n.trust = 49;
  expect(conversationFor(g, n)).toBeNull();
  n.trust = 50;
  n.personality = "Tham vọng, kỷ luật";
  n.mood = "Mệt";
  expect(conversationFor(g, n)?.question).toContain("quá nhiều việc");
  expect(conversationFor(g, n)?.mood).toBe("Cũng đang mệt");
  n.personality = "Điềm tĩnh";
  expect(conversationFor(g, n)?.question).toContain("ít cười");
});

test("a friendly conversation keeps trust and excludes romantic effects", () => {
  for (const age of [16, 30]) {
    const { g, n } = pair(age);
    n.kind = age === 30 ? "bạn" : "quen";
    const reply = { question: "Khỏe không?", t: "Khỏe", reply: "Tốt rồi", fx: { attraction: 5, intimacy: 5 } };
    const result = updateRelationship(g, n.id, "chat", (fn, opts) => runUpdate(g, fn, opts, () => 0.5).accepted, () => {}, reply);
    expect(result.kind).toBe("done");
    expect(n.trust).toBeGreaterThan(50);
    expect(n.attraction).toBe(50);
    expect(n.intimacy).toBe(50);
  }
});

test("a blocked conversation leaves time and the transcript intact", () => {
  const { g, n } = pair();
  n.blocked = true;
  const before = structuredClone(g);
  expect(performRelationshipAction(g, n.id, "chat", () => 0.5, () => {}).kind).toBe("refused");
  expect(g).toEqual(before);
});
