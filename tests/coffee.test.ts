import { expect, test } from "bun:test";
import { gameDay } from "@/game/calendar";
import { updateRelationship } from "@/game/relationshipActions";
import { allowTap, runUpdate } from "@/game/runUpdate";
import type { Game, UpdateFn } from "@/game/types";
import { addNpc, makeLife } from "./helpers/life";

function session(game: Game) {
  const last: Record<string, number> = {};
  return (id: string, now = 1000) => {
    const update: UpdateFn = (apply, opts) => {
      if (!allowTap(last, opts, now)) return false;
      const draft = structuredClone(game);
      const result = runUpdate(draft, apply, opts, () => 0.5);
      if (result.accepted) Object.assign(game, draft);
      return result.accepted;
    };
    return updateRelationship(game, id, "coffee", update, () => {}, {
      question: "Cà phê nhé?", t: "Ừ", reply: "Được", fx: { money: -80, trust: 4 },
    }).kind === "done";
  };
}

test("coffee combines dialogue and meeting, keeping start-day limits across payday", () => {
  const g = makeLife(30);
  g.seed = 42;
  const npc = addNpc(g, { id: "lan", name: "Chưa có nhẫn" });
  g.clock = { day: 26, hour: 10, min: 0, sec: 0 };
  g.energyDay = { day: 26, used: 12, hours: 1 };
  const before = structuredClone(g);
  const start = gameDay(g);
  expect(session(g)(npc.id)).toBe(true);
  expect(g.actionsLeft).toBe(5);
  expect(gameDay(g)).toBe(start + 2);
  expect(g.relCooldown?.["lan:coffee"]).toBe(start + 1);
  expect(g.relDay).toEqual({ day: start, total: 1, perNpc: { lan: 1 } });
  expect(g.yearPaid).toEqual(before.yearPaid);
  expect(g.energyDay).toEqual(before.energyDay);
  expect(g.rels[0]?.chats?.at(-1)?.t).toBe("Được");
  expect(g.money).toBeLessThan(before.money - 80);
  expect(g.ledger?.length).toBe((before.ledger?.length ?? 0) + 1);
  expect(g.ledger?.at(-1)).toMatchObject({ act: "rel-coffee", cat: "quan hệ", delta: g.money - before.money });
});

test("a refused coffee discards dialogue, expenses, clock and social changes", () => {
  const cases: ((g: Game) => void)[] = [
    g => { g.clock = { day: 364, hour: 9, min: 0, sec: 0 }; },
    g => { g.age = 5; },
    g => { g.rels = []; },
    g => { g.relCooldown = { "lan:coffee": gameDay(g) + 1 }; },
    g => { g.relDay = { day: gameDay(g), total: 12, perNpc: {} }; },
    g => { g.relDay = { day: gameDay(g), total: 3, perNpc: { lan: 3 } }; },
    g => { const npc = g.rels[0]; if (npc) npc.endReason = "breakup"; },
    g => { const npc = g.rels[0]; if (npc) npc.endReason = "deceased"; },
  ];
  for (const setup of cases) {
    const g = makeLife(30);
    g.seed = 42;
    addNpc(g, { id: "lan" });
    setup(g);
    const before = structuredClone(g);
    expect(session(g)("lan")).toBe(false);
    expect(g).toEqual(before);
  }
});

test("coffee taps are scoped to each NPC for exactly 500 ms", () => {
  const g = makeLife(6);
  g.seed = 42;
  addNpc(g, { id: "lan", age: 6 });
  addNpc(g, { id: "mai", age: 6 });
  const start = gameDay(g);
  const tap = session(g);
  expect(tap("lan")).toBe(true);
  const after = structuredClone(g);
  expect(tap("lan", 1499)).toBe(false);
  expect(g).toEqual(after);
  expect(tap("mai", 1499)).toBe(true);
  expect(tap("lan", 1500)).toBe(true);
  expect(gameDay(g)).toBe(start + 6);
  expect(g.actionsLeft).toBe(5);
});
