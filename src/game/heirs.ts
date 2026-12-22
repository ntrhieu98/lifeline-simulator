import { log } from "./log";
import { ri } from "./random";
import type { Game } from "./types";
import { childrenOf } from "@/game/family/kinship";
import type { Person } from "@/game/family/types";

/** Living children and grandchildren who can carry on the story. */
export function heirsOf(game: Game): Person[] {
  const t = game.familyTree;
  if (!t) return [];
  return [...childrenOf(t, t.selfId), ...childrenOf(t, t.selfId).flatMap(k => childrenOf(t, k.id))]
    .filter(p => !p.deathYear && game.year - p.birthYear >= 0);
}

/** Turns the finished life into the life of one of its heirs. */
export function continueAsHeir(g: Game, h: Person) {
  const tree = g.familyTree;
  if (!tree) return;
  const age2 = Math.max(0, g.year - h.birthYear);
  g.name = h.name; g.female = h.female; g.age = age2; g.alive = true; g.cause = "";
  g.country = h.country; g.city = h.city; g.place = null; g.appearance = h.appearance;
  g.career = null; g.rels = []; g.children = childrenOf(tree, h.id).length;
  g.edu = age2 >= 22 ? 3 : age2 >= 18 ? 1 : 0; g.eduProgress = 0; g.actionsLeft = 4;
  g.money = Math.round(Math.max(0, g.money) * 0.6) + (age2 >= 18 ? 4000 : 0);
  g.stats = { happy: 62, health: h.health, smart: ri(45, 80), looks: ri(45, 85), stress: 25, fame: 4, social: 55 };
  tree.selfId = h.id;
  log(g, `Câu chuyện tiếp tục với ${h.name}, ${age2} tuổi — thế hệ kế tiếp của dòng họ. Di sản còn lại được chia và ghi vào gia phả.`, "year");
}
