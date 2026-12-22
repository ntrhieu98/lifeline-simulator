import type { Game } from "@/game/types";

export type Choice = { t: string; out: string | ((g: Game) => string); fx: Record<string, number>; hook?: string; go?: string; goLabel?: string };
export type Beat = { id: string; img: string; cat: string; title: string; body: (g: Game) => string; when: (g: Game) => boolean; choices: Choice[]; hookFor?: string };

export const B = (id: string, img: string, cat: string, title: string, when: Beat["when"], body: Beat["body"], choices: Choice[], hookFor?: string): Beat =>
  ({ id, img, cat, title, when, body, choices, hookFor });
export const kid = (g: Game) => g.age < 6, school = (g: Game) => g.age >= 6 && g.age < 13;
export const teen = (g: Game) => g.age >= 13 && g.age < 18, adult = (g: Game) => g.age >= 18;
export const npcOf = (g: Game) => g.rels.filter(r => !r.ex && !r.blocked)[0];
const h = (g: Game) => g.clock?.hour ?? 8;
export const buoi = (g: Game) => h(g) < 11 ? "sáng" : h(g) < 14 ? "trưa" : h(g) < 18 ? "chiều" : "tối";
