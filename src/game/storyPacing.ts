import type { Scenario } from "@/data/content";
import { memoryScene, type Storylet, type Tier } from "@/data/storylets";
import { gameDay } from "./calendar";
import { rng } from "./random";
import type { Game } from "./types";

export function storyRng(g: Game, key: string) {
  let seed = g.seed;
  for (const char of `${gameDay(g)}/${g.seen.length}/${g.telemetry?.decisions ?? 0}/${key}`) {
    seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  }
  return rng(seed);
}

const once = new Set(["l02", "l03", "l19", "st-neighbor", "st-rich-emptiness", "st-family-print"]);

export function availableStories<T extends Scenario>(g: Game, pool: T[], previous: ReadonlySet<string>) {
  const today = gameDay(g);
  const recent = (g.recentStories ?? []).filter(r => today - r.day < 90);
  const topics = new Set(recent.slice(-2).map(r => r.cat));
  const ready = pool.filter(s => !(once.has(s.id) && g.seen.includes(s.id))
    && !recent.some(r => r.id === s.id && today - r.day < 90));
  const different = ready.filter(s => !topics.has(s.cat));
  const varied = different.length ? different : ready;
  const fresh = varied.filter(s => !g.seen.includes(s.id));
  const options = fresh.length ? fresh : varied;
  const novel = options.filter(s => !previous.has(s.id));
  return novel.length ? novel : options;
}

export function callbackStorylet(g: Game): Storylet | null {
  if (g.recentStories?.some(r => r.id.startsWith("callback-") && gameDay(g) - r.day < 30)) return null;
  for (const m of g.memories ?? []) {
    if (!m || m.resolved || !m.id) continue;
    const years = g.year - m.year;
    const delay = m.arc === "neighbor" ? 3 : m.arc === "recipe" ? 2 : m.arc === "scholarship" ? 5
      : ["promise", "broken", "debt"].includes(m.kind) ? 1 : Infinity;
    if (!(years >= delay)) continue;
    const scene = memoryScene(m, years);
    if (storyletEligible(g, scene)) return scene;
  }
  return null;
}

export function storyletEligible(g: Game, s: Storylet) {
  if (s.rating !== "safe" || g.age < s.minAge || (s.maxAge !== undefined && g.age > s.maxAge)) return false;
  const last = g.storyState?.cooldowns[s.id];
  if (last !== undefined && g.year - last < s.cooldown) return false;
  const w = s.when ?? {};
  const month = Math.floor((g.clock?.day ?? 0) / 30.4);
  if (w.moneyBelow !== undefined && g.money > w.moneyBelow) return false;
  if (w.moneyAbove !== undefined && g.money < w.moneyAbove) return false;
  if (w.stressAbove !== undefined && g.stats.stress < w.stressAbove) return false;
  if (w.stressBelow !== undefined && g.stats.stress > w.stressBelow) return false;
  if (w.healthBelow !== undefined && g.stats.health > w.healthBelow) return false;
  if (w.debt && !(g.bank && g.bank.debt > 0)) return false;
  if (w.hasJob && !g.career) return false;
  if (w.hasChild && g.children <= 0) return false;
  if (w.hasPartner && !g.rels.some(r => !r.ex && r.stage >= 3)) return false;
  if (w.performed && g.pastimes?.music !== 4) return false;
  if (w.inheritedPhoto && ((g.generation ?? 1) < 2 || !g.album?.some(p => p.shared && p.generation < (g.generation ?? 1)))) return false;
  if (w.hasHome && !g.home) return false;
  if (w.fameAbove !== undefined && g.stats.fame < w.fameAbove) return false;
  if (w.monthIn && !w.monthIn.includes(month)) return false;
  if (w.habit && (g.habits?.[w.habit[0]] ?? 0) < w.habit[1]) return false;
  if (w.flag && !g.flags.includes(w.flag)) return false;
  if (w.noFlag && g.flags.includes(w.noFlag)) return false;
  return true;
}

export function directStory(g: Game, pool: Storylet[], rnd: () => number): Storylet | null {
  const st = g.storyState ?? { cooldowns: {}, intensity: 0, lastTier: "micro" as Tier };

  if (!pool.length) return null;
  // Give the player room to recover after a turning point.
  const want: Tier = st.intensity >= 2 ? "micro" : st.lastTier === "turning" ? "micro"
    : rnd() < 0.45 ? "micro" : rnd() < 0.65 ? "cycle" : "turning";
  const tierPool = pool.filter(s => s.tier === want);
  if (tierPool.length) pool = tierPool;
  if (st.intensity >= 2) {
    const warm = pool.filter(s => s.warm);
    if (warm.length) pool = warm;
  }
  const total = pool.reduce((a, s) => a + s.weight, 0);
  let r = rnd() * total;
  for (const s of pool) {
    r -= s.weight;
    if (r <= 0) return s;
  }
  return pool[0] ?? null;
}

export function automaticStory(g: Game, mode: "jump" | "year", rnd = storyRng(g, mode)) {
  if (g.pending.length || callbackStorylet(g)) return "life";
  if (rnd() >= (mode === "year" ? 0.85 : 0.4)) return null;
  return g.age >= 18 && g.rating !== "safe" && rnd() < (mode === "year" ? 0.55 : 0.4) ? "dating" : "life";
}
