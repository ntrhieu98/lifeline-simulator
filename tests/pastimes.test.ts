import { expect, test } from "bun:test";
import { STORYLETS } from "@/data/storylets";
import { applyChoice } from "@/game/events";
import { continueAsHeir } from "@/game/heirs";
import { chooseChallenge, progress, sharePhoto } from "@/game/legacyAlbum";
import { legacyText } from "@/game/lifeSummary";
import { districts, locationInfo } from "@/game/neighborhood";
import { hobbyIds, hobbyPlan, pursue, snapshot, tripMemory } from "@/game/pastimes";
import { runUpdate } from "@/game/runUpdate";
import { storyletEligible } from "@/game/storyPacing";
import { createLife } from "@/game/newLife";
import { addNpc, makeLife, newLifeInput } from "./helpers/life";

for (const id of hobbyIds) {
  test(`${id} respects the age boundary, price and four-session milestone`, () => {
    const g = makeLife(18);
    g.seed = 22;
    const { age, price } = hobbyPlan(g, id);
    g.age = age - 1;
    expect(pursue(g, id).ok).toBe(false);
    g.age = age;
    const adult = structuredClone(g);
    adult.age = 18;
    const before = adult.money;
    expect(pursue(adult, id).ok).toBe(true);
    expect(adult.money).toBe(before - price);
    expect(pursue(g, id).ok).toBe(true);
    expect(g.money).toBe(before - (age < 18 ? 0 : price));
    for (let i = 0; i < 2; i++) pursue(g, id);
    expect(hobbyPlan(g, id).debut).toBe(true);
    expect(pursue(g, id).ok).toBe(true);
    expect(g.album?.[0]?.hobby).toBe(id);
    expect(hobbyPlan(g, id).debut).toBe(false);
    pursue(g, id);
    expect(g.pastimes?.[id]).toBe(4);
  });
}

test("companions must be available adults and expenses cannot overdraw the wallet", () => {
  const g = makeLife(18);
  g.seed = 201;
  const n = addNpc(g, { age: 17, trust: 50 });
  expect(pursue(g, "cook", n.id).ok).toBe(false);
  expect(tripMemory(g, "Huế", "Chợ sớm", n.id).ok).toBe(false);
  n.age = 18;
  g.age = 17;
  expect(pursue(g, "cook", n.id).ok).toBe(false);
  g.age = 18;
  g.money = 0;
  expect(pursue(g, "cook", n.id).ok).toBe(false);
  g.money = 200;
  expect(pursue(g, "cook", n.id).msg).toContain("bún thang");
  expect(tripMemory(g, "Huế", "Chợ sớm", n.id).ok).toBe(true);
  expect(g.album?.[0]?.story).toContain(n.name);
  expect(g.album?.[0]?.city).toBe("Huế");
  n.blocked = true;
  expect(tripMemory(g, "Huế", "Chợ sớm", n.id).ok).toBe(false);
});

test("city map follows venue hours and age gates", () => {
  const g = makeLife(15);
  g.seed = 440;
  g.clock = { day: 0, hour: 8 };
  for (const [id] of districts) expect(locationInfo(g, id)).toBeTruthy();
  expect(locationInfo(g, "van-phong")?.reason).toContain("16");
  g.age = 16;
  expect(locationInfo(g, "van-phong")?.reason).toBe("");
  g.clock.hour = 20;
  expect(locationInfo(g, "van-phong")?.reason).toContain("Mở");
  expect(locationInfo(g, "benh-vien")?.reason).toBe("");
});

test("only selected photos and a family challenge pass to a namesake heir", () => {
  const g = makeLife(65);
  g.seed = 22;
  snapshot(g, "garden", "Cây đầu tiên");
  expect(sharePhoto(g, 0, "Cây đầu tiên").ok).toBe(true);
  expect(sharePhoto(g, 0, "Cây đầu tiên").ok).toBe(false);
  expect(sharePhoto(g, 0, "Cây đầu tiên", false).ok).toBe(true);
  sharePhoto(g, 0, "Cây đầu tiên");
  for (let i = 0; i < 140; i++) snapshot(g, "photo", String(i));
  expect(g.album).toHaveLength(120);
  chooseChallenge(g, "roots");
  g.pastimes = { garden: 4 };
  g.familyTree = { selfId: "parent", people: [
    { id: "child", name: g.name, female: true, birthYear: g.year - 10, country: "VN", city: "Hà Nội",
      job: "", traits: [], closeness: 90, appearance: g.appearance, health: 90, parents: ["parent", null], spouses: [], events: [] },
  ] };
  const child = g.familyTree.people[0];
  const scene = STORYLETS.find(s => s.id === "st-family-print");
  if (!child || !scene || !scene.choices[0]) throw new Error("Missing fixture");
  expect(storyletEligible(g, scene)).toBe(false);
  continueAsHeir(g, child);
  expect(g.album).toHaveLength(1);
  expect(g.pastimes).toEqual({});
  expect(progress(g, "roots").value).toBe(2);
  expect(g.challenge).toBe("roots");
  expect(storyletEligible(g, scene)).toBe(true);
  g.age = 9;
  expect(storyletEligible(g, scene)).toBe(false);
  g.age = 10;
  applyChoice(g, scene, scene.choices[0], undefined, () => 0.5);
  expect(g.album?.[0]?.story).toContain(scene.choices[0].t);
  expect(g.album?.[0]?.shared).toBe(false);
});

test("performing unlocks the duet and completes the life goal without charging time for the menu", () => {
  const g = makeLife(18);
  g.seed = 101;
  g.clock = { day: 1, hour: 8 };
  const scene = STORYLETS.find(s => s.id === "st-street-duet");
  if (!scene) throw new Error("Missing duet");
  expect(storyletEligible(g, scene)).toBe(false);
  expect(runUpdate(g, d => chooseChallenge(d, "artist"), { act: "challenge" }, () => 0.5).accepted).toBe(true);
  expect(g.clock.day).toBe(1);
  expect(legacyText(g)).toContain("Còn dang dở");
  for (let i = 0; i < 4; i++) runUpdate(g, d => pursue(d, "music"), { act: "pastime" }, () => 0.5);
  expect(g.clock.day).toBe(5);
  expect(legacyText(g)).toContain("Đã hoàn thành");
  expect(storyletEligible(g, scene)).toBe(true);
});

test("the zero start scenario is opt-in for adults and applies before the first annual snapshot", () => {
  const adult = createLife(newLifeInput({ age: 42, fromZero: true }), () => 0.5);
  expect(adult.assets).toEqual([]);
  expect(adult.money).toBe(0);
  expect(adult.yearly?.[0]?.money).toBe(0);
  expect(adult.career).toBeNull();
  expect(adult.challenge).toBe("zero");
  expect(progress(adult, "zero").value).toBe(0);
  adult.money = 1000000;
  expect(progress(adult, "zero").done).toBe(true);
  const teen = createLife(newLifeInput({ age: 17, fromZero: true }), () => 0.5);
  expect(teen.flags).not.toContain("zero-start");
  expect(chooseChallenge(teen, "zero").ok).toBe(false);
  expect(pursue(teen, "music").ok).toBe(true);
  expect(teen.money).toBe(0);
  expect(chooseChallenge(makeLife(30), "zero").ok).toBe(false);
});

test("the 60 family photos survive 120 new private photos, with one slot freed on deselection", () => {
  const g = makeLife(44);
  g.seed = 456;
  for (let i = 0; i < 60; i++) {
    snapshot(g, "garden", String(i));
    expect(sharePhoto(g, 0, String(i)).ok).toBe(true);
  }
  for (let i = 60; i < 180; i++) snapshot(g, "photo", String(i));
  expect(g.album).toHaveLength(120);
  expect(g.album?.filter(p => p.shared)).toHaveLength(60);
  expect(sharePhoto(g, 0, "179").ok).toBe(false);
  expect(sharePhoto(g, 119, "0", false).ok).toBe(true);
  expect(sharePhoto(g, 0, "179").ok).toBe(true);
});
