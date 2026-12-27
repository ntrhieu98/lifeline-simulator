import { describe, expect, it } from "vitest";
import {
  cancel,
  removeOrder,
  household,
  needs,
  order,
  tick,
  toggleAutonomy,
  type Person,
} from "@/game/apartment/dailyLife";

function setup() {
  const people = household();
  const [an, minh] = people;
  if (!an || !minh) throw Error("Missing residents");
  return { people, an, minh };
}

function run(people: Person[], seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(people, 0.05, 8);
}

describe("Apartment daily life", () => {
  for (const need of needs) {
    it("autonomously restores " + need, () => {
      const { people, minh } = setup();
      for (const key of needs) minh.levels[key] = 100;
      minh.levels[need] = 10;
      run(people, 20);
      expect(minh.levels[need]).toBeGreaterThan(45);
    });
  }
  it("keeps manual control separate and respects pause", () => {
    const { people, an, minh } = setup();
    const before = structuredClone(people);
    tick(people, 0, 8);
    expect(people).toEqual(before);
    an.levels.food = 1;
    run(people, 3);
    expect(an.source).toBeUndefined();
    expect(minh.source).toBe("auto");
    toggleAutonomy(minh);
    run(people, 12);
    expect(minh.target).toBeUndefined();
    expect(minh.levels.food).toBeLessThan(24);
    expect(an.levels.food).toBe(0);
  });
  it("lets manual orders preempt AI and queues later orders in sequence", () => {
    const { people, minh } = setup();
    run(people, 3);
    expect(minh.target).toBe("dining");
    expect(order(people, 1, "bed")).toBe("");
    expect(order(people, 1, "tv")).toBe("");
    expect(order(people, 1, "chat")).toBe("");
    expect(minh.queue).toEqual(["tv", "chat"]);
    toggleAutonomy(minh);
    expect(minh.target).toBe("bed");
    run(people, 11);
    expect(minh.levels.energy).toBeGreaterThan(96);
    expect(minh.target).toBe("tv");
    expect(minh.queue).toEqual(["chat"]);
    run(people, 13);
    expect(minh.target).toBe("chat");
  });
  it("does not grant a partial award or drop pending orders on cancellation", () => {
    const { people, an, minh } = setup();
    toggleAutonomy(minh);
    order(people, 0, "dining");
    order(people, 0, "stove");
    run(people, 4);
    expect(an.elapsed).toBeGreaterThan(0);
    cancel(an);
    tick(people, 0.05, 8);
    expect(an.target).toBe("stove");
    expect(an.levels.food).toBeLessThan(64);
  });
  it("rejects invalid positions without replacing a valid order", () => {
    const { people, an } = setup();
    order(people, 0, "sink");
    const before = structuredClone(an);
    expect(order(people, 0, [8, 1])).toContain("Không thể");
    expect(an).toEqual(before);
  });
  it("retries a queued order after the shared seat is vacated", () => {
    const { people, an, minh } = setup();
    toggleAutonomy(minh);
    order(people, 0, "sofa");
    order(people, 1, [5.1, 1.6]);
    order(people, 1, "tv");
    run(people, 2);
    expect(minh.queue).toEqual(["tv"]);
    expect(minh.notice).toContain("chờ");
    run(people, 14);
    expect(an.target).toBeUndefined();
    expect(minh.target).toBe("tv");
    expect(minh.notice).toBe("");
  });
});

it("chooses a second food source and retries when the kitchen is busy", () => {
  const { people, an, minh } = setup();
  order(people, 0, "dining");
  order(people, 0, "stove");
  run(people, 4);
  expect(minh.target).toBe("stove");
  cancel(an);
  tick(people, 0.05, 8);
  expect(an.queue).toEqual(["stove"]);
  expect(an.notice).toContain("chờ");
  run(people, 10);
  expect(an.target).toBe("stove");
});

it("clears the blocked notice only when removing the waiting head", () => {
  const { people, an, minh } = setup();
  toggleAutonomy(minh);
  order(people, 1, "sofa");
  order(people, 0, an.at);
  order(people, 0, "tv");
  order(people, 0, "chat");
  run(people, 1);
  expect(an.notice).toContain("chờ");
  removeOrder(an, 1);
  expect(an.notice).toContain("chờ");
  removeOrder(an, 0);
  expect(an.notice).toBe("");
  expect(an.queue).toEqual([]);
});

it("lets two residents trade places without losing queued orders", () => {
  const { people, an, minh } = setup();
  toggleAutonomy(minh);
  order(people, 0, "sofa");
  order(people, 1, "bed");
  order(people, 0, "bed");
  order(people, 1, "sofa");
  run(people, 35);
  expect(an.queue).toEqual([]);
  expect(minh.queue).toEqual([]);
  expect(an.levels.energy).toBeGreaterThan(90);
  expect(minh.levels.energy).toBeGreaterThan(90);
});

it("sustains both autonomous residents through repeated need cycles", () => {
  const { people, an } = setup();
  toggleAutonomy(an);
  const restored = people.map(() => new Set<string>());
  for (let second = 0; second < 600; second++) {
    const before = people.map((person) => ({ ...person.levels }));
    run(people, 1);
    people.forEach((person, i) => {
      for (const need of needs) {
        if (person.levels[need] > (before[i]?.[need] ?? 100)) restored[i]?.add(need);
        if (person.levels[need] <= 0 || person.levels[need] > 100)
          throw Error(need + " out of bounds at " + second);
      }
    });
  }
  for (const set of restored) expect(set).toEqual(new Set(needs));
});
