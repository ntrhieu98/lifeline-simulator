import { describe, it, expect } from "vitest";
import { stations, type Target } from "@/game/apartment/layout";
import { advance, clear, direct, occupants, route } from "@/game/apartment/navigation";

describe("apartment navigation", () => {
  for (const target of Object.keys(stations) as Target[]) {
    it("reaches " + target + " from both starting points", () => {
      for (const index of [0, 1]) {
        const people = occupants();
        const actor = people[index];
        if (!actor) throw Error("missing resident");
        expect(direct(people, index, target)).toBe("");
        expect(actor.path.every(clear)).toBe(true);
        advance(actor, 20);
        expect(actor.at).toEqual(stations[target].slice(1, 3));
        expect(actor.path).toEqual([]);
      }
    });
  }
  it("reserves shared seats while travelling and on arrival, then releases them", () => {
    const people = occupants();
    const [an] = people;
    if (!an) throw Error("missing resident");
    expect(direct(people, 0, "tv")).toBe("");
    expect(direct(people, 1, "sofa")).toContain("đặt trước");
    advance(an, 20);
    expect(direct(people, 1, "sofa")).toContain("đặt trước");
    expect(direct(people, 0, [4, 2])).toBe("");
    advance(an, 20);
    expect(direct(people, 1, "sofa")).toBe("");
  });
  it("preserves the current route on refusal", () => {
    const people = occupants();
    expect(direct(people, 1, "computer")).toBe("");
    const copy = structuredClone(people);
    expect(direct(people, 1, [8, 1])).toContain("chặn");
    expect(people).toEqual(copy);
    expect(route([4, 2], [-1, 2], [])).toBeUndefined();
  });
});

it("allows concurrent trips from the kitchen to the sofa and bedroom", () => {
  const people = occupants();
  expect(direct(people, 0, "sofa")).toBe("");
  expect(direct(people, 1, "bed")).toBe("");
  for (let i = 0; i < 150; i++) {
    people.forEach((person) => advance(person, 0.05));
    const [an, minh] = people;
    if (!an || !minh) throw Error("missing residents");
    expect(Math.hypot(an.at[0] - minh.at[0], an.at[1] - minh.at[1])).toBeGreaterThan(0.5);
  }
  expect(people.map((person) => person.at)).toEqual([
    [1.4, 5.4],
    [8.2, 2.8],
  ]);
});

it("keeps a partial step and completes the same route independently of frame rate", () => {
  const people = occupants();
  const [actor] = people;
  if (!actor) throw Error("missing resident");
  expect(direct(people, 0, [4, 2])).toBe("");
  const copy = structuredClone(actor);
  advance(actor, 0);
  expect(actor).toEqual(copy);
  advance(actor, 0.3);
  for (let i = 0; i < 18; i++) advance(copy, 1 / 60);
  expect(actor.at[0]).toBeCloseTo(copy.at[0]);
  expect(actor.at[1]).toBeCloseTo(copy.at[1]);
  advance(actor, 1);
  expect(actor.at).toEqual([4, 2]);
});

it("blocks an occupied doorway even when the destination is free", () => {
  const people = occupants();
  const [an, minh] = people;
  if (!an || !minh) throw Error("missing resident");
  minh.at = [6, 3.3];
  expect(direct(people, 0, "bed")).toContain("chặn");
  expect(an.path).toEqual([]);
});
