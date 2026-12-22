import { appearanceForOrigin } from "../../src/game/appearance";
import { genNpc } from "../../src/game/npc";
import type { Game, Npc } from "../../src/game/types";
import { createLife, type NewLifeInput } from "../../src/game/newLife";

export const newLifeInput = (over: Partial<NewLifeInput> = {}): NewLifeInput => ({
  name: "An", female: false, attractedTo: "nữ", age: 30, bornInGame: false, country: "VN", city: "Hà Nội", place: null,
  appearance: appearanceForOrigin("VN", "", false), traits: ["Tham vọng"], stats: { happy: 60, health: 70, smart: 60, looks: 65 },
  edu: 3, rating: "adult", ageVerified: true, avatar: "", difficulty: "thuong", situation: "du", wealthClass: "trung-luu", ...over,
});

/** A life with a full wallet, turns left and nobody in it, so each test adds only what it needs. */
export function makeLife(age: number): Game {
  const g = createLife(newLifeInput({ age }), () => 0.5);
  g.money = 20000;
  g.actionsLeft = 5;
  g.rels = [];
  g.marriage = null;
  return g;
}

export function addNpc(g: Game, over: Partial<Npc> = {}): Npc {
  const npc = { ...genNpc(g), age: 30, stage: 2, attraction: 50, trust: 50, intimacy: 50, jealousy: 0, commit: 50, ...over };
  g.rels.push(npc);
  return npc;
}
