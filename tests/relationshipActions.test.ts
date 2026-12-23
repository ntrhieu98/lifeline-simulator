import { expect, test } from "bun:test";
import type { Game } from "../src/game/types";
import { performRelationshipAction } from "../src/game/relationshipActions";
import { addNpc, makeLife } from "./helpers/life";

const act = (g: Game, id: string, kind: string, rnd = () => 0.99, milestones: string[] = []) =>
  performRelationshipAction(g, id, kind, rnd, (_, label) => { milestones.push(label); });

const ADULT_KINDS = ["sex", "safeSex", "pillSex", "riskSex", "open", "babyPlan", "baby", "live", "trip", "money"];

test("coffee costs money and time, then waits for its cooldown", () => {
  const g = makeLife(30);
  const npc = addNpc(g);
  expect(act(g, npc.id, "coffee").kind).toBe("done");
  expect(g.actionsLeft).toBe(5);
  expect(g.clock?.day).toBe(2);
  expect(g.money).toBeLessThan(20000);

  const clock = structuredClone(g.clock);
  g.relCooldown = { [`${npc.id}:coffee`]: Number.MAX_SAFE_INTEGER };
  const before = structuredClone(g);
  expect(act(g, npc.id, "coffee").kind).toBe("refused");
  expect(g).toEqual(before);
  expect(g.clock).toEqual(clock);
});

test("an unknown NPC is ignored", () => {
  expect(act(makeLife(30), "nobody", "coffee")).toEqual({ kind: "ignored" });
});

test.each(ADULT_KINDS)("%s is refused when either person is under 18", kind => {
  const minorPlayer = makeLife(17);
  const adult = addNpc(minorPlayer);
  expect(act(minorPlayer, adult.id, kind).kind).toBe("refused");
  expect(minorPlayer.actionsLeft).toBe(5);

  const adultPlayer = makeLife(30);
  const minor = addNpc(adultPlayer, { age: 17 });
  expect(act(adultPlayer, minor.id, kind).kind).toBe("refused");
  expect(adultPlayer.actionsLeft).toBe(5);
});

test("adults and minors cannot date each other", () => {
  const minorPlayer = makeLife(17);
  expect(act(minorPlayer, addNpc(minorPlayer, { age: 18 }).id, "date").kind).toBe("refused");
  const adultPlayer = makeLife(18);
  expect(act(adultPlayer, addNpc(adultPlayer, { age: 17 }).id, "date").kind).toBe("refused");
});

test("a partner who is not close enough declines, and no pregnancy follows", () => {
  const g = makeLife(30);
  const npc = addNpc(g, { intimacy: 30, attraction: 30 });
  expect(act(g, npc.id, "riskSex", () => 0).kind).toBe("done");
  expect(g.pregnancy).toBeFalsy();
  expect(npc.intimacy).toBe(30);
});

test("an accepted proposal saves a checkpoint first and uses the ring", () => {
  const g = makeLife(30);
  g.inventory = [{ id: "ring", name: "Nhẫn kim cương", kind: "trang sức" } as NonNullable<Game["inventory"]>[number]];
  const npc = addNpc(g, { stage: 4, commit: 80, trust: 80 });
  const milestones: string[] = [];
  expect(act(g, npc.id, "propose", () => 0.99, milestones).kind).toBe("done");
  expect(milestones).toEqual([`Trước cầu hôn ${npc.name}`]);
  expect(g.flags).toContain("engaged");
  expect(g.inventory).toHaveLength(0);
});

test("breaking up closes the sheet and keeps the person as an ex", () => {
  const g = makeLife(30);
  const npc = addNpc(g, { stage: 3 });
  expect(act(g, npc.id, "breakup")).toMatchObject({ kind: "done", closeSheet: true });
  expect(npc.ex).toBe(true);
});
