import { expect, test } from "bun:test";
import { breakEven, prices, products, businessReport, finances, manageBusiness, settleBusiness } from "@/game/business";
import { gameDay } from "@/game/calendar";
import { continueAsHeir } from "@/game/heirs";
import { settleRoutines } from "@/game/routines";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { makeLife } from "./helpers/life";

const open = { kind: "open", product: 0, capital: 2 } as const;
function owner() {
  const g = makeLife(18);
  g.seed = 423;
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };
  return g;
}

function shop() {
  const g = owner();
  expect(manageBusiness(g, open).ok).toBe(true);
  const b = g.business;
  if (!b) throw new Error("Missing business");
  return { g, b };
}

test("starting a business requires adulthood and capital, charges only once", () => {
  const g = owner();
  const opts = { act: "business-open", tx: "open-1" };
  const start = () => runUpdate(structuredClone(g), draft => manageBusiness(draft, open), opts, () => 0.5);
  g.age = 17;
  expect(start().accepted).toBe(false);
  g.age = 18;
  g.money = 2399;
  expect(start().accepted).toBe(false);
  g.money = 2400;
  expect(gameDay(g)).toBe(g.year * 365);
  expect(runUpdate(g, draft => manageBusiness(draft, open), opts, () => 0.5).accepted).toBe(true);
  expect(g.money).toBe(0);
  expect(g.business?.cash).toBe(1200);
  expect(g.ledger?.filter(row => row.tx === opts.tx)).toHaveLength(1);
  expect(start().accepted).toBe(false);
  expect(manageBusiness(g, open).ok).toBe(false);
});

test("periods survive reload, settle once without weekly habits and precede new hires", () => {
  const { g, b } = shop();
  const copy = structuredClone(g);
  const money = g.money;
  g.clock = { day: 30, hour: 8, min: 0, sec: 0 };
  manageBusiness(g, { kind: "hire" });
  settleBusiness(copy, gameDay(g));
  expect(b.reports).toEqual(copy.business?.reports);
  manageBusiness(copy, { kind: "hire" });
  const restored = migrateSave(g).game;
  settleRoutines(restored, true);
  settleRoutines(restored, true);
  settleBusiness(copy, copy.year * 365 + 364);
  expect(restored.business).toEqual(copy.business);
  expect(restored.business?.reports).toHaveLength(12);
  expect(restored.money).toBe(money);
  expect(migrateSave(owner()).game.business).toBeNull();
  b.product = 99;
  expect(migrateSave(g).game.business).toBeNull();
});

test("prices, marketing, competition and capacity affect orders", () => {
  const { g, b } = shop();
  const normal = () => businessReport(b, () => 0.5).customers;
  const solo = normal();
  manageBusiness(g, { kind: "hire" });
  expect(normal()).toBeGreaterThan(solo);
  expect(businessReport(b, () => 0).customers).toBeLessThan(normal());
  manageBusiness(g, { kind: "price", value: 120 });
  const reduced = normal();
  manageBusiness(g, { kind: "marketing", value: true });
  expect(normal()).toBeGreaterThan(reduced);
  expect(manageBusiness(g, { kind: "price", value: 120 }).ok).toBe(false);
});

test("expansion needs cash, staff and manager, losses pause operations until recapitalized", () => {
  const { g, b } = shop();
  const expand = () => manageBusiness(g, { kind: "expand" }).ok;
  expect(expand()).toBe(false);
  manageBusiness(g, { kind: "hire" });
  expect(expand()).toBe(false);
  manageBusiness(g, { kind: "manager", value: true });
  expect(expand()).toBe(true);
  expect(b.cash).toBe(0);
  expect(expand()).toBe(false);
  manageBusiness(g, { kind: "dismiss" });
  expect(manageBusiness(g, { kind: "dismiss" }).ok).toBe(false);
  settleBusiness(g, b.opened + 90);
  expect(b.cash).toBeLessThan(0);
  expect(b.reports).toHaveLength(1);
  const money = g.money;
  manageBusiness(g, { kind: "deposit" });
  expect(g.money).toBe(money - 1200);
  settleBusiness(g, b.opened + 120);
  expect(b.reports).toHaveLength(2);
});

test("funding cannot be withdrawn as earnings, sale respects the minimum and investor stake", () => {
  const { g, b } = shop();
  const fund = () => manageBusiness(g, { kind: "fund" }).ok;
  expect(fund()).toBe(false);
  settleBusiness(g, b.next);
  expect(fund()).toBe(true);
  expect(fund()).toBe(false);
  const money = g.money;
  const profit = b.retained;
  expect(profit).toBeGreaterThan(0);
  expect(manageBusiness(g, { kind: "withdraw" }).ok).toBe(true);
  expect(g.money).toBe(money + Math.floor(profit * 0.75));
  expect(manageBusiness(g, { kind: "withdraw" }).ok).toBe(false);
  expect(finances(b).sale).toBe(1350);
  expect(manageBusiness(g, { kind: "sell", minimum: 1351 }).ok).toBe(false);
  expect(manageBusiness(g, { kind: "sell", minimum: 1350 }).ok).toBe(true);
  expect(g.business).toBeNull();
  expect(g.money).toBe(money + Math.floor(profit * 0.75) + 1350);
});

test("only adult heirs take over the business", () => {
  for (const age of [17, 18]) {
    const { g } = shop();
    g.familyTree = { selfId: "parent", people: [
      { id: "child", name: "An", female: true, birthYear: g.year - age, country: "VN", city: "Hà Nội",
        job: "", traits: [], closeness: 90, appearance: g.appearance, health: 90, parents: ["parent", null], spouses: [], events: [] },
    ] };
    const child = g.familyTree.people[0];
    if (!child) throw new Error("Missing heir");
    continueAsHeir(g, child);
    expect(Boolean(g.business)).toBe(age === 18);
  }
});

test("break-even matches rounded receipts at all three prices and flags insufficient capacity", () => {
  const { b } = shop();
  for (const [product, item] of products.entries()) {
    b.product = product;
    for (const price of prices) {
      b.price = price;
      const { customers, overhead } = breakEven(item, b);
      const margin = (n: number) => Math.round(n * item.ticket * price / 100) - Math.round(n * item.ticket * 0.4) - overhead;
      expect(margin(customers)).toBeGreaterThanOrEqual(0);
      expect(margin(customers - 1)).toBeLessThan(0);
    }
  }
  const opening = breakEven(products[3]);
  expect(opening.customers).toBe(48);
  expect(opening.capacity).toBe(49);
  b.price = 90;
  const discounted = breakEven(products[3], b);
  expect(discounted.customers).toBeGreaterThan(discounted.capacity);
});
