import { expect, test } from "bun:test";
import { CAREERS } from "../src/data/content";
import { settleCareer, settleLivingCosts } from "../src/game/aging/income";
import { checkMortality } from "../src/game/aging/mortality";
import { continueAsHeir } from "../src/game/heirs";
import { performRelationshipAction } from "../src/game/relationshipActions";
import { saveWeek } from "@/game/routines";
import { runUpdate } from "../src/game/runUpdate";
import { addNpc, makeLife } from "./helpers/life";

const fixedRnd = () => 0.5;

test("continueAsHeir resets personal state while keeping lineage state", () => {
  const g = makeLife(60);
  g.money = 10000;
  g.flags = ["hook:adult-1@10", "worked-long"];
  g.medical = { conditions: [{ id: "tim", name: "Bệnh tim", sev: 80, since: 2020 }] };
  g.crime = { heat: 50, record: 2, prisonYears: 3, served: 0, good: 0, offenses: ["test"] };
  g.custody = { with: "Ex", supportPerYear: 5000, arrangement: "weekly" };
  g.bank = { savings: 5000, debt: 9000, credit: 400, insured: false, license: true };
  g.properties = [{ id: "p1", group: "nha", name: "Nhà phố", city: "Hà Nội", area: 80, price: 50000, rentYr: 4000, condition: 80, loan: 15000, boughtYear: 2020 }];
  g.home = { id: "h1", style: "modern", condition: 90, boughtYear: 2020, rented: false, decor: [] };
  g.familyTree = {
    selfId: "parent",
    people: [
      { id: "parent", name: "Cha", female: false, birthYear: 1966, country: "VN", city: "Hà Nội", job: "", traits: [], closeness: 80, appearance: g.appearance, health: 40, parents: [null, null], spouses: [], events: [] },
      { id: "kid", name: "Con", female: true, birthYear: 2006, country: "VN", city: "Hà Nội", job: "", traits: [], closeness: 90, appearance: g.appearance, health: 90, parents: ["parent", null], spouses: [], events: [] },
    ],
  };

  g.skills = { music: 90 };
  g.certs = ["cert"];
  g.avatar = "parent-portrait";
  g.visited = ["JP:Tokyo"];
  g.tickets = [{ id: "ticket", to: "Tokyo", country: "JP", mode: "flight", price: 500, year: g.year, detail: "" }];
  const heir = g.familyTree.people[1];
  if (!heir) throw new Error("Expected a child");
  expect(saveWeek(g, Array.from({ length: 7 }, () => "family" as const), 20).ok).toBe(true);
  continueAsHeir(g, heir);
  expect(g.weeklyPlan).toBeUndefined();

  expect(g.name).toBe("Con");
  expect(g.traits).toEqual(heir.traits);
  expect(g.avatar).toBe("");
  expect(g.birthInfo).toBeUndefined();
  expect(g.skills).toEqual({});
  expect(g.certs).toEqual([]);
  expect(g.visited).toEqual(["VN:Hà Nội"]);
  expect(g.tickets).toEqual([]);
  expect(g.flags).toEqual([]);
  expect(g.medical).toBeUndefined();
  expect(g.crime).toBeUndefined();
  expect(g.custody).toBeNull();
  expect(g.bank).toBeUndefined();
  expect(g.properties).toHaveLength(1);
  expect(g.properties?.[0]?.loan).toBe(15000);
  expect(g.home?.id).toBe("h1");
  expect(g.money).toBe(10000); // 60% of 10,000 + 4,000 (age 20 >= 18)
});

test("settleCareer does not pay full year for late-year hire or claw back prior pay", () => {
  const g = makeLife(30);
  g.year = 2027;
  g.career = { id: CAREERS[0]!.id, level: 2, years: 0, perf: 60 };
  g.money = 1000;
  g.yearPaid = { year: 2026, salary: 999999, living: 0, months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
  const notes: string[] = [];
  settleCareer(g, notes, fixedRnd);
  expect(g.money).toBe(1000);
});

test("bankruptcy liquidates savings and portfolio before forgiving debt", () => {
  const g = makeLife(30);
  g.money = -40000;
  g.bank = { savings: 10000, debt: 20000, credit: 500, insured: false, license: false };
  g.portfolio = { TECH: { shares: 10, avg: 1000 } }; // 10,000 value
  const notes: string[] = [];
  settleLivingCosts(g, notes);
  expect(g.bank.savings).toBe(0);
  expect(g.portfolio).toEqual({});
  expect(g.money).toBeGreaterThan(-35000);
});

test("checkMortality can trigger death for ages 95-101 and respects rescue cooldown", () => {
  const elder = makeLife(97);
  elder.year = 2030;
  elder.perilWarned = 2029;
  const notes1: string[] = [];
  checkMortality(elder, notes1, () => 0);
  expect(elder.alive).toBe(false);

  const patient = makeLife(70);
  patient.year = 2030;
  patient.perilWarned = 2029;
  patient.stats.health = 10;
  const notes2: string[] = [];
  checkMortality(patient, notes2, () => 0);
  expect(patient.alive).toBe(true);
  expect(patient.perilWarned).toBe(2031);

  patient.year = 2031;
  const notes3: string[] = [];
  checkMortality(patient, notes3, () => 0);
  expect(patient.alive).toBe(true);
  expect(notes3.some(n => n.includes("NGUY KỊCH"))).toBe(false);
});

test("divorce sets endReason and cannot be repeated", () => {
  const g = makeLife(35);
  const spouse = addNpc(g, { stage: 5 });
  g.money = 10000;
  const first = performRelationshipAction(g, spouse.id, "breakup", fixedRnd, () => {});
  expect(first.kind).toBe("done");
  expect(spouse.ex).toBe(true);
  expect(spouse.endReason).toBe("divorce");
  const afterFirst = g.money;
  const second = performRelationshipAction(g, spouse.id, "breakup", fixedRnd, () => {});
  expect(second.kind).toBe("refused");
  expect(g.money).toBe(afterFirst);
});

test("runUpdate respects structured ok:false without regex matching", () => {
  const g = makeLife(30);
  g.clock = { day: 5, hour: 9, min: 0, sec: 0 };
  const res = runUpdate(g, () => ({ ok: false, msg: "Custom refusal text." }), { cost: 1 }, fixedRnd);
  expect(res).toEqual({ accepted: true, notice: "Custom refusal text." });
  expect(g.actionsLeft).toBe(5);
  expect(g.clock).toEqual({ day: 5, hour: 9, min: 0, sec: 0 });
});
