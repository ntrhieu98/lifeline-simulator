import { expect, test } from "vitest";
import {
  initialItems,
  buildRoom,
  validateRoom,
  restoreItems,
  remaining,
  type Item,
} from "@/game/apartment/furniture";
import { order, household } from "@/game/apartment/dailyLife";
import { advance, route } from "@/game/apartment/navigation";
import { continueAsHeir } from "@/game/heirs";
import { makeLife } from "./helpers/life";
test("default apartment has no collisions", () => {
  const items = initialItems();
  expect(validateRoom(items, buildRoom(items))).toBe("");
  expect(restoreItems(items)).toEqual(items);
});

const lamp: Item = { kind: "lamp", x: 5.1, z: 3.3, turn: 1 };

test("the budget follows purchases across rotation and reload", () => {
  const items = [...initialItems(), lamp];
  const room = buildRoom(items);
  expect(validateRoom(items, room)).toBe("");
  expect(remaining(items)).toBe(880);
  expect(restoreItems(JSON.parse(JSON.stringify(items)))).toEqual(items);
  expect(route([4.4, 2.6], [5.1, 3.3], [], room.floor.obstacles)).toBeUndefined();
  expect(remaining(items.slice(0, -1))).toBe(1000);
});

test("blocks purchases beyond the preview budget", () => {
  const items = [...initialItems(), ...Array<Item>(9).fill(lamp)];
  expect(validateRoom(items, buildRoom(items))).toContain("Không đủ");
  expect(restoreItems(items)).toBeUndefined();
});

test.each([
  [0, 0, "ngoài"],
  [8, 1, "trùng"],
  [6, 2.7, "trùng"],
  [6, 3.3, "lối đi"],
  [4.4, 2.6, "lối đi"],
  [6.1, 3.3, "lối đi"],
] as const)("rejects placement at %s, %s", (x, z, reason) => {
  const items = [...initialItems(), { ...lamp, x, z }];
  expect(validateRoom(items, buildRoom(items))).toContain(reason);
});

test("rejects malformed stored layouts", () => {
  for (const value of [
    undefined,
    null,
    {},
    [],
    [...initialItems(), { ...lamp, x: 1e30 }],
    [...initialItems(), { ...lamp, turn: 5 }],
    [...initialItems(), { ...lamp, kind: "missing" }],
  ]) {
    expect(restoreItems(value)).toBeUndefined();
  }
});

test("moving and rotating a plant redirects walkers and keeps the original scene independent", () => {
  const items = initialItems().map((item) => (item.kind === "fern" ? { ...item, x: 9.5, z: 2.6, turn: 1 } : item));
  const room = buildRoom(items);
  expect(validateRoom(items, room)).toBe("");
  const people = household();
  const [actor] = people;
  if (!actor) throw new Error("Missing resident");
  actor.floor = room.floor;
  expect(order(people, 0, "fern")).toBe("");
  advance(actor, 30);
  expect(actor.at).toEqual([9.5, 3.2]);
  expect(actor.yaw).toBeCloseTo(Math.PI);
  expect(initialItems().find((item) => item.kind === "fern")?.turn).toBe(0);
});

test("a station cannot move while reserved", () => {
  const people = household();
  expect(order(people, 0, "fern")).toBe("");
  const items = initialItems().map((item) => (item.kind === "fern" ? { ...item, z: 2.6 } : item));
  expect(validateRoom(items, buildRoom(items), people)).toContain("sử dụng");
});

test.each([true, false])("preserves the existing inheritance boundary for rented=%s", (rented) => {
  const g = makeLife(60);
  const home = {
    id: "canho",
    style: "modern",
    condition: 90,
    boughtYear: 2020,
    rented,
    decor: ["Kệ sách"],
    furnishings: [...initialItems(), lamp],
  };
  g.home = home;
  const heir = {
    id: "kid",
    name: "An",
    female: false,
    birthYear: g.year - 25,
    country: "VN",
    city: g.city,
    job: "",
    traits: [],
    closeness: 80,
    appearance: g.appearance,
    health: 90,
    parents: ["parent", null] as [string, null],
    spouses: [],
    events: [],
  };
  g.familyTree = { selfId: "parent", people: [heir] };
  continueAsHeir(g, heir);
  expect(g.home).toEqual(rented ? undefined : home);
  expect(g.home?.furnishings?.at(-1)).toEqual(rented ? undefined : lamp);
});
