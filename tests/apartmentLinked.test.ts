import { expect, test } from "vitest";
import { makeLife } from "./helpers/life";
import { apartmentCommand, savedItems } from "@/game/apartment/linked";
import { initialItems, type Item } from "@/game/apartment/furniture";
import { cancel, household, order, runSteps, speeds, tick } from "@/game/apartment/dailyLife";
import { runUpdate } from "@/game/runUpdate";
import { homeActivity } from "@/game/homeActivity";
import { migrateSave } from "@/game/save";
import { serializeGame } from "@/services/localdb";
import type { Game, UpdateFn } from "@/game/types";

function life(age = 30) {
  const game = makeLife(age);
  game.home = { id: "canho", style: "modern", condition: 83, boughtYear: game.year, rented: true, decor: ["Cây"] };
  return game;
}

function updater(game: Game): UpdateFn {
  return (fn, opts) => {
    const draft = structuredClone(game);
    const result = runUpdate(draft, fn, opts, () => 0.42);
    if (result.accepted) Object.assign(game, draft);
    return result.accepted;
  };
}
const lamp: Item = { kind: "lamp", x: 5.1, z: 3.3, turn: 1 };
const basket = [...initialItems(), lamp];

test("charges only the difference, survives serialization and refunds once", () => {
  const g = life(18);
  const old = structuredClone(g);
  const start = g.money;
  expect(apartmentCommand(g, updater(g), basket)).toBe(true);
  expect(g.money).toBe(start - 120);
  expect(g.clock).toEqual(old.clock);
  expect(g.energyDay).toEqual(old.energyDay);
  expect(apartmentCommand(old, updater(g), basket)).toBe(false);
  const loaded = migrateSave(JSON.parse(serializeGame(g))).game;
  expect(savedItems(loaded)).toEqual(basket);
  expect(loaded.home?.decor).toEqual(["Cây"]);
  const rotated = [...initialItems(), { ...lamp, turn: 2 }];
  expect(apartmentCommand(loaded, updater(loaded), rotated)).toBe(true);
  expect(loaded.money).toBe(start - 120);
  const beforeReturn = structuredClone(loaded);
  expect(apartmentCommand(loaded, updater(loaded), initialItems())).toBe(true);
  expect(apartmentCommand(beforeReturn, updater(loaded), initialItems())).toBe(false);
  expect(loaded.money).toBe(start);
  expect(loaded.ledger?.filter((row) => row.act === "apartment-layout").map((row) => row.delta)).toEqual([
    -120, 120,
  ]);
});

test("declines unaffordable, obstructed or unavailable purchases without side effects", () => {
  const poor = life();
  poor.money = 119;
  const away = life();
  away.home = undefined;
  for (const game of [poor, away, life(17)]) {
    const before = structuredClone(game);
    expect(apartmentCommand(game, updater(game), basket)).toBe(false);
    expect(game).toEqual(before);
  }
  const game = life();
  expect(apartmentCommand(game, updater(game), [...initialItems(), { ...lamp, x: 8, z: 1 }])).toBe(false);
  expect(game.money).toBe(20000);
});

test.each([
  ["bed", "Giường king + đệm lò xo túi — ngủ 8 tiếng tử tế"],
  ["computer", "Bàn làm việc + laptop — deep work, code, ai"],
  ["stove", "Bếp từ 4 vùng + hút mùi — nấu bữa cơm nhà"],
  ["dining", "Bàn ăn + 4 ghế — bữa tối gia đình"],
] as const)("uses the same clocks, energy and stats as 2D for %s", (target, label) => {
  const g = life();
  const reference = structuredClone(g);
  expect(updater(reference)((draft) => homeActivity(draft, "nhà", label), { act: "home-activity", cost: 1 })).toBe(
    true,
  );
  expect(apartmentCommand(g, updater(g), target)).toBe(true);
  expect(g.stats).toEqual(reference.stats);
  expect(g.clock).toEqual(reference.clock);
  expect(g.energyDay).toEqual(reference.energyDay);
});

test("does not spend on walking, cancellation, NPC use or duplicate completion", () => {
  const g = life();
  const before = structuredClone(g);
  const people = household();
  const [actor] = people;
  if (!actor) throw Error("missing actor");
  order(people, 0, "bed");
  const step = () => tick(people, 0.05, 8, (t) => apartmentCommand(g, updater(g), t));
  for (let i = 0; i < 60; i++) step();
  cancel(actor);
  for (let i = 0; i < 200; i++) step();
  expect(g).toEqual(before);
  order(people, 0, "bed");
  for (let i = 0; i < 360; i++) step();
  expect(g.apartmentRevision).toBe(1);
  expect(g.energyDay?.hours).toBe(2);
  expect(apartmentCommand(before, updater(g), "bed")).toBe(false);
  expect(g.energyDay?.hours).toBe(2);
});

test("every speed takes the same steps and charges an activity once", () => {
  // A random career moves the free hours, so every speed must start from the same life.
  const start = life();
  const runs = speeds.map((speed) => {
    const g = structuredClone(start);
    const people = household();
    order(people, 0, "bed");
    const step = () => tick(people, 0.05, 8, (t) => apartmentCommand(g, updater(g), t));
    let carry = 0;
    let frames = 0;
    while (!g.apartmentRevision && frames < 2000) {
      carry = runSteps(carry, 16, speed, step);
      frames++;
    }
    const wait = frames;
    // Long enough at 1x to walk back and prove that nothing is charged again.
    for (let i = 0; i < 1000 / speed; i++) carry = runSteps(carry, 16, speed, step);
    return { wait, clock: g.clock, energy: g.energyDay, stats: g.stats, money: g.money, revision: g.apartmentRevision };
  });
  const [normal] = runs;
  if (!normal) throw Error("missing run");
  expect(normal.revision).toBe(1);
  expect(normal.energy?.hours).toBe(2);
  runs.forEach(({ wait, ...result }, i) => {
    const { wait: normalWait, ...expected } = normal;
    expect(result).toEqual(expected);
    expect(wait * (speeds[i] ?? 1)).toBeGreaterThanOrEqual(normalWait - 8);
    expect(wait * (speeds[i] ?? 1)).toBeLessThanOrEqual(normalWait + 8);
  });
});

test("a suspended tab does not jump ahead", () => {
  let steps = 0;
  const step = () => steps++;
  expect(runSteps(0, 60_000, 8, step)).toBe(0);
  expect(steps).toBe(40);
  expect(runSteps(0, 30, 1, step)).toBe(30);
  expect(steps).toBe(40);
});

test("refused completion gives no need bonus and preserves the save", () => {
  const g = life();
  g.clock = { day: 364, hour: 23, min: 59, sec: 0 };
  const people = household();
  const before = structuredClone(g);
  order(people, 0, "dining");
  for (let i = 0; i < 200; i++) tick(people, 0.05, 8, (t) => apartmentCommand(g, updater(g), t));
  expect(g).toEqual(before);
  expect(people[0]?.levels.food).toBeLessThan(64);
});
