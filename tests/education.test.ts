import { expect, test } from "bun:test";
import { enroll, freeTerms, meetAtSchool, programs, studyPath, termPreview } from "@/game/education";
import { careerOf } from "@/game/lookup";
import { performMainAction } from "@/game/mainActions";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import { makeLife } from "./helpers/life";

const college = programs[4];
const university = programs[5];

function student() {
  const g = makeLife(19);
  g.seed = 423;
  g.edu = 1;
  g.career = null;
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };
  return g;
}

test("school rejects a missing prerequisite, completed degrees and out-of-range ages without charging", () => {
  const g = student();
  const before = structuredClone(g);
  for (const p of [programs[3], university, programs[6]]) {
    expect(enroll(g, p).ok).toBe(false);
  }
  expect(g).toEqual(before);
  g.age = 60;
  expect(termPreview(g, college).block).toBe("");
  g.age++;
  expect(enroll(g, college).ok).toBe(false);
  g.age = 2;
  expect(enroll(g, programs[0]).ok).toBe(false);
  g.age++;
  expect(enroll(g, programs[0]).ok).toBe(true);
  expect(freeTerms(g)).toHaveLength(2);
});

test("a failed entrance exam uses one slot, a retry uses the second, a third costs nothing", () => {
  const g = student();
  const term = (roll: number) => runUpdate(g, d => enroll(d, college, () => roll), { act: "school-enroll" }, () => 0.3);
  const wallet = g.money;
  expect(term(0.99).notice).toContain("chưa đậu");
  expect(g.ledger?.filter(e => e.act === "school-enroll")).toHaveLength(0);
  expect(g.yearPaid?.months).toHaveLength(2);
  expect(g.money).toBe(wallet - (g.yearPaid?.living ?? 0));
  expect(g.eduProgress).toBe(0);
  expect(freeTerms(g)).toHaveLength(1);
  expect(term(0).accepted).toBe(true);
  expect(g.eduProgress).toBe(1);
  expect(g.clock?.day).toBe(150);
  expect(g.ledger?.filter(e => e.act === "school-enroll")).toHaveLength(1);
  const draft = structuredClone(g);
  expect(runUpdate(draft, d => enroll(d, college), { act: "school-enroll" }, () => 0.3).accepted).toBe(false);
  expect(performMainAction(g, "study", () => 0.2).kind).toBe("refused");
  expect(g.clock?.day).toBe(150);
  expect(g.eduProgress).toBe(1);
});

test("journal and school share both slots across graduation and reset only next year", () => {
  const g = student();
  g.eduProgress = 3;
  expect(enroll(g, college).ok).toBe(true);
  expect(performMainAction(g, "study", () => 0.5).kind).not.toBe("refused");
  expect(g.edu).toBe(2);
  expect(g.eduProgress).toBe(0);
  expect(enroll(g, university).ok).toBe(false);
  g.year++;
  expect(enroll(g, university, () => 0.1).ok).toBe(true);
  expect(g.eduProgress).toBe(1);
});

test("a slot from the old odd-numbered term is respected after importing", () => {
  const g = student();
  g.flags.push(`edu-term-${g.year}-1`);
  const imported = migrateSave(g).game;
  expect(enroll(imported, college, () => 0.1).ok).toBe(true);
  expect(freeTerms(imported)).toEqual([]);
});

test("the preview and transaction agree on scholarships, borrowing and exact payment", () => {
  for (const [smart, rate] of [[59, 0], [60, 35], [74, 35], [75, 70]] as const) {
    const g = student();
    g.stats.smart = smart;
    g.money = 15;
    const before = g.bank?.debt ?? 0;
    const preview = termPreview(g, college);
    expect(preview.scholarship).toBe(rate);
    expect(preview.loan).toBe(preview.fee - 15);
    expect(enroll(g, college, () => 0).ok).toBe(true);
    expect(g.money).toBe(0);
    expect(g.bank?.debt).toBe(before + preview.loan);
  }
  const g = student();
  g.money = termPreview(g, college).fee;
  expect(enroll(g, college, () => 0).msg).not.toContain("vay");
  expect(g.money).toBe(0);
});

test("the same starting state replays an entrance result and a short year refuses before spending", () => {
  const g = student();
  const copy = structuredClone(g);
  expect(enroll(g, college)).toEqual(enroll(copy, college));
  expect(g).toEqual(copy);
  g.clock = { day: 290, hour: 8, min: 0, sec: 0 };
  const slots = freeTerms(g);
  expect(runUpdate(g, d => enroll(d, college), { act: "school-enroll" }, () => 0).accepted).toBe(false);
  expect(freeTerms(g)).toEqual(slots);
});

test("a target combines remaining degrees and relevant skills without granting a qualification", () => {
  const g = student();
  const job = careerOf("ai");
  if (!job) throw Error("Missing AI career");
  g.eduProgress = 1;
  const path = studyPath(g, job);
  expect(path.terms).toBe(12);
  expect(path.skills.map(s => s.skill.id)).toContain("lap-trinh");
  expect(g.edu).toBe(1);
  g.edu = 3;
  expect(studyPath(g, job).terms).toBe(0);
});

test("school encounters require the right age and preserve the mentor role", () => {
  const g = student();
  expect(meetAtSchool(g, programs[0]).ok).toBe(false);
  expect(g.rels).toHaveLength(0);
  expect(meetAtSchool(g, college, () => 0.9).ok).toBe(true);
  expect(g.rels[0]?.kind).toBe("công việc");
  expect(meetAtSchool(g, college, () => 0.1).ok).toBe(true);
  expect(g.rels[1]?.kind).toBe("bạn");
});

test("a medical career shows its qualification separately from the degree", () => {
  const g = student();
  const job = careerOf("doctor");
  if (!job) throw Error("Missing medical career");
  const plan = studyPath(g, job);
  expect(plan.terms).toBe(17);
  expect(plan.cert?.id).toBe("hanh-nghe-y");
  expect(plan.skills.map(s => s.minimum)).toEqual([35]);
  g.certs = ["hanh-nghe-y"];
  expect(studyPath(g, job).cert).toBeUndefined();
});

test("missing progress from a legacy life starts at the first term", () => {
  const old: Partial<ReturnType<typeof student>> = student();
  delete old.eduProgress;
  const g = migrateSave(old).game;
  expect(termPreview(g, college).progress).toBe(0);
  expect(enroll(g, college, () => 0).ok).toBe(true);
  expect(g.eduProgress).toBe(1);
});
