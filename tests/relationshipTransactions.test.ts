import { expect, test } from "bun:test";
import { gameDay } from "@/game/calendar";
import { performRelationshipAction, updateRelationship } from "@/game/relationshipActions";
import { allowTap, runUpdate } from "@/game/runUpdate";
import type { Game, UpdateFn } from "@/game/types";
import { addNpc, makeLife } from "./helpers/life";

const actions: [string, number, number][] = [
  ["chat", 2, 0], ["date", 2, 2], ["gift", 2, 7], ["giftItem", 2, 7],
  ["trip", 6, 14], ["official", 2, 14], ["live", 2, 14], ["propose", 2, 30],
  ["baby", 2, 0], ["money", 2, 14], ["intro", 2, 30], ["reconcile", 2, 3],
  ["sex", 1, 1], ["safeSex", 2, 1], ["pillSex", 2, 0], ["riskSex", 2, 7],
  ["open", 2, 30], ["babyPlan", 28, 30], ["breakup", 2, 0],
];

function life(age = 30) {
  const g = makeLife(age);
  g.seed = 42;
  g.clock = { day: 26, hour: 10, min: 0, sec: 0 };
  g.inventory = ["first", "second"].map(id => ({
    id, catalogId: id, name: "Nhẫn", kind: "trang sức", year: g.year,
    price: 100, color: "vàng", condition: 100, upgrades: [],
  }));
  const npc = addNpc(g, {
    id: "lan", name: "Lan", stage: 4, female: true, trust: 65, commit: 60,
    jealousy: 20, mood: "vui", red: "",
  });
  return { g, npc };
}

function session(g: Game) {
  const taps: Record<string, number> = {};
  const checkpoints: Game[] = [];
  const update: UpdateFn = (apply, opts) => {
    if (!allowTap(taps, opts, 1000)) return false;
    const draft = structuredClone(g);
    const result = runUpdate(draft, apply, opts, () => 0.5);
    if (result.accepted) Object.assign(g, draft);
    return result.accepted;
  };
  const act = (kind: string) => updateRelationship(
    g, "lan", kind, update, at => checkpoints.push(structuredClone(at)),
    { question: "Đi nhé?", t: "Ừ", reply: "Được", fx: { money: -81, attraction: 4 } },
  );
  return { act, checkpoints };
}

test.each(actions)("%s merges dialogue and respects its own timing without spending old turns", (kind, days, cooldown) => {
  const { g, npc } = life();
  if (kind === "official") npc.stage = 2;
  if (kind === "live") npc.stage = 3;
  const before = structuredClone(g);
  const start = gameDay(g);
  const { act, checkpoints } = session(g);
  const result = act(kind);
  expect(result.kind).toBe(kind === "sex" ? "event" : "done");
  if (result.kind === "event") expect(result).toMatchObject({ npcId: "lan", scenario: { id: "d22" } });
  expect(g.actionsLeft).toBe(before.actionsLeft);
  expect(gameDay(g)).toBe(start + days);
  expect(g.yearPaid).toEqual(before.yearPaid);
  expect(g.energyDay).toEqual(before.energyDay);
  expect(g.relCooldown?.[`lan:${kind}`]).toBe(cooldown ? start + cooldown : undefined);
  expect(g.relDay?.total).toBe(kind === "chat" ? 0 : 1);
  expect(g.ledger?.length).toBe((before.ledger?.length ?? 0) + 1);
  expect(g.ledger?.at(-1)).toMatchObject({ act: `rel-${kind}`, cat: "quan hệ", delta: g.money - before.money });
  expect(g.rels[0]?.chats?.at(-1)?.t).toBe("Được");
  if (kind === "propose") {
    expect(checkpoints).toEqual([before]);
    expect(g.inventory?.map(item => item.id)).toEqual(["second"]);
  }
  if (kind === "breakup") expect(result).toMatchObject({ closeSheet: true });
  const after = structuredClone(g);
  expect(act(kind).kind).toBe("ignored");
  expect(g).toEqual(after);
});

test.each(actions)("%s discards paid answers on cooldown and when out of days", kind => {
  for (const blocked of ["cooldown", "yearEnd"]) {
    const { g } = life();
    if (blocked === "yearEnd") g.clock = { day: 364, hour: 9, min: 0, sec: 0 };
    else g.relCooldown = { [`lan:${kind}`]: gameDay(g) + 1 };
    const before = structuredClone(g);
    const { act, checkpoints } = session(g);
    act(kind);
    expect(g).toEqual(before);
    expect(checkpoints).toHaveLength(0);
  }
});

test.each(["sex", "safeSex", "pillSex", "riskSex", "open", "babyPlan"])("%s requires both adult settings", kind => {
  for (const disabled of ["rating", "verification"]) {
    const { g } = life();
    if (disabled === "rating") g.rating = "safe";
    else g.ageVerified = false;
    const before = structuredClone(g);
    expect(performRelationshipAction(g, "lan", kind, () => 0, () => {}).kind).toBe("refused");
    expect(g).toEqual(before);
  }
});

test.each(["propose", "giftItem", "money", "babyPlan"])("%s refuses unmet prerequisites without charging", kind => {
  const { g, npc } = life();
  g.inventory = [];
  g.money = 100;
  npc.female = g.female;
  const before = structuredClone(g);
  const { act, checkpoints } = session(g);
  act(kind);
  expect(checkpoints).toHaveLength(0);
  expect(g).toEqual(before);
});

test("an existing pregnancy blocks planning before any roll", () => {
  const { g } = life();
  g.pregnancy = { npcId: "lan", npcName: "Lan", sinceDay: gameDay(g), checks: 0, planned: true, twins: false };
  const before = structuredClone(g);
  const result = performRelationshipAction(g, "lan", "babyPlan", () => { throw new Error("unexpected roll"); }, () => {});
  expect(result.kind).toBe("refused");
  expect(g).toEqual(before);
});

test("declining an open relationship leaves trust unchanged", () => {
  const { g, npc } = life();
  npc.trust = 40;
  expect(session(g).act("open").kind).toBe("done");
  expect(g.rels[0]?.trust).toBe(40);
  expect(g.openRelationship).toBeFalsy();
});

test("adoption starts at 21", () => {
  const young = life(20).g;
  const before = structuredClone(young);
  session(young).act("baby");
  expect(young).toEqual(before);
  const adult = life(21).g;
  const count = adult.children;
  expect(session(adult).act("baby").kind).toBe("done");
  expect(adult.children).toBe(count + 1);
});

test("a contact name cannot bypass cooldown", () => {
  const { g, npc } = life();
  npc.name = "Chưa có";
  const start = gameDay(g);
  expect(session(g).act("gift").kind).toBe("done");
  expect(g.relCooldown?.["lan:gift"]).toBe(start + 7);
});
