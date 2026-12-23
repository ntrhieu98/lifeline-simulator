import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DeathScreen } from "@/features/play/DeathScreen";
import { continueAsHeir } from "@/game/heirs";
import { progress } from "@/game/legacyAlbum";
import { makeLife } from "./helpers/life";

test("the fifth living heir remains selectable and can complete the family challenge", () => {
  const game = makeLife(78);
  game.seed = 423;
  game.alive = false;
  game.generation = 4;
  game.challenge = "roots";
  const children = Array.from({ length: 6 }, (_, i) => ({
    id: String(i), name: "Người con " + i, birthYear: game.year - 45 + i,
    deathYear: i === 0 ? game.year - 1 : null, parents: ["parent", null],
    female: false, country: "VN", city: "Hà Nội", job: "", traits: [],
    health: 80, closeness: 70, appearance: game.appearance, spouses: [], events: [],
  }));
  game.familyTree = { selfId: "parent", people: children };
  const noop = () => {};
  const html = renderToStaticMarkup(createElement(DeathScreen, {
    game, setGame: noop, setNotice: noop, view: "", setView: noop, onContinueAs: noop, onMenu: noop, onNew: noop,
  }));
  expect(html).not.toContain("Người con 0");
  for (const child of children.slice(1)) expect(html).toContain(child.name);
  const fifth = children[5];
  if (!fifth) throw new Error("Missing heir");
  continueAsHeir(game, fifth);
  expect(progress(game, "roots").done).toBe(true);
  expect(game.familyTree.selfId).toBe(fifth.id);
});
