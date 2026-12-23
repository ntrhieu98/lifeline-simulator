import { snapshot } from "./pastimes";
import { DATING, LIFE, type Choice, type Rating, type Scenario } from "@/data/content";
import { CONTEXTS } from "@/data/contexts";
import { STORYLETS, type StoryChoice } from "@/data/storylets";
import { addChild } from "@/game/family/aging";
import { ageBlock } from "./ageRules";
import { log } from "./log";
import { hasNpcPartner } from "./npcFamilies";
import { genNpc } from "./npc";
import { gameDay } from "./calendar";
import { availableStories, callbackStorylet, directStory, storyletEligible, storyRng } from "./storyPacing";
import { mainRel } from "./relationships";
import { ensureExtra } from "./save";
import { applyFx, clamp } from "./stats";
import type { Game, Npc } from "./types";

export function allScenarios(g: Game): Scenario[] {
  return [...DATING, ...LIFE, ...CONTEXTS, ...g.packs.filter(p => p.enabled).flatMap(p => p.scenarios)];
}

export function eligible(g: Game, s: Scenario) {
  if (g.age < s.minAge || (s.maxAge !== undefined && g.age > s.maxAge)) return false;
  const rank: Record<Rating, number> = { safe: 0, romance: 1, adult: 2 };
  if (rank[s.rating] > rank[g.rating]) return false;
  if (s.rating === "adult" && (!g.ageVerified || g.age < 18)) return false;
  // Sàn cứng vòng đời cho MỌI kịch bản kể cả pack cộng đồng: lãng mạn
  // người lớn 18+, casino/rượu theo tuổi quốc gia, trường lớp đúng tuổi.
  if (s.rating !== "safe" && g.age < 18) return false;
  const txt = `${s.cat} ${s.title}`.toLowerCase();
  if (/casino|cờ bạc|đánh bạc/.test(txt) && ageBlock(g, "gambling")) return false;
  if (/bar|nightlife|rượu|club đêm/.test(txt) && ageBlock(g, "alcohol")) return false;
  if (/trường học|lớp học|bạn cùng (lớp|bàn)/.test(txt) && g.age < 6) return false;
  if (/công việc|sự nghiệp|đồng nghiệp|sếp/.test(txt) && g.age < 18 && !g.career) return false;
  if (s.id === "x10" && !g.travelLog?.some(t => t.year === g.year && t.kind === "Du lịch")) return false;
  if (s.id === "x11" && g.home?.rented === false) return false;
  if (s.id === "l17" && (!g.career || g.flags.includes("retired"))) return false;
  const m = mainRel(g);
  if (s.rating !== "safe" && m && m.age < 18) return false;
  switch (s.need) {
    case "single": return !m || m.stage < 3;
    case "dating": return !!m && m.stage >= 1;
    case "partner": return !!m && m.stage >= 2;
    case "married": return !!m && m.stage >= 5;
    case "rich": return g.money > 60000 || g.stats.fame > 55;
    case "job": return !!g.career;
    case "child": return g.age < 18;
    default: return true;
  }
}

export function pickEvent(
  g: Game, prefer?: "dating" | "life", rnd = storyRng(g, prefer ?? "event"),
  previous: ReadonlySet<string> = new Set(),
): { s: Scenario; npc?: Npc } | null {
  const all = allScenarios(g);
  while (g.pending.length) {
    const id = g.pending.shift();
    const s = all.find(x => x.id === id);
    if (s && eligible(g, s)) return withNpc(g, s);
  }
  const callback = prefer !== "dating" && callbackStorylet(g);
  if (callback) return { s: callback };
  const ordinary = all.filter(s => eligible(g, s) && (prefer === "dating"
    ? DATING.includes(s) || s.rating !== "safe"
    : prefer !== "life" || s.rating === "safe"));
  const stories = prefer === "dating" ? [] : STORYLETS.filter(s => storyletEligible(g, s) && eligible(g, s));
  const options = availableStories(g, [...ordinary, ...stories], previous);
  const pool = ordinary.filter(s => options.includes(s));
  if (!pool.length || rnd() < 0.62) {
    const st = directStory(g, stories.filter(s => options.includes(s)), rnd);
    if (st) return { s: st, npc: st.when?.hasPartner || st.id === "st-traffic" ? mainRel(g) : undefined };
  }
  const selected = pool[Math.floor(rnd() * pool.length)];
  return selected ? withNpc(g, selected) : null;
}

function withNpc(g: Game, s: Scenario) {
  const isDating = s.rating !== "safe" || ["Gặp gỡ", "Hẹn hò", "Thân mật", "Biến cố"].includes(s.cat);
  if (!isDating || g.age < 18) return { s }; // sự kiện trẻ em không sinh NPC người lớn để "gặp gỡ"
  if (s.cat === "Gặp gỡ" || !mainRel(g)) {
    const npc = genNpc(g);
    g.rels.push(npc);
    return { s, npc };
  }
  return { s, npc: mainRel(g) };
}

export function applyChoice(g: Game, s: Scenario, ch: Choice, npc?: Npc, rnd = storyRng(g, s.id)): string {
  if (s.rating !== "safe" && (g.age < 18 || !npc || npc.age < 18)) return "Chưa đủ tuổi.";
  if (npc && s.rating !== "safe" && hasNpcPartner(g, npc.id)) return `${npc.name} chỉ muốn làm bạn.`;
  const callback = s.id.startsWith("callback-") ? callbackStorylet(g) : null;
  if (s.id.startsWith("callback-") && (callback?.id !== s.id || ch.flag !== `resolved:${s.id.slice(9)}`)) {
    return "Câu chuyện này đã khép lại.";
  }
  g.seen.push(s.id);
  const today = gameDay(g);
  g.recentStories = (g.recentStories ?? []).filter(r => today - r.day < 90).slice(-89);
  g.recentStories.push({ id: s.id, cat: s.cat, day: today });
  applyFx(g, ch.fx, npc);
  let out = ch.out;
  const flags = ch.flag ? [ch.flag] : [];
  if (ch.next) g.pending.push(ch.next);
  if (ch.chance && rnd() < ch.chance.p) {
    out += " " + ch.chance.out;
    applyFx(g, ch.chance.fx, npc);
    if (ch.chance.flag) flags.push(ch.chance.flag);
    if (ch.chance.next) g.pending.push(ch.chance.next);
  } else if (ch.chance) {
    out += " May mắn là hệ quả xấu nhất đã không xảy ra.";
  }
  for (const f of flags) {
    if (!g.flags.includes(f)) g.flags.push(f);
    if (f === "baby" && g.age >= 18 && (!npc || npc.age >= 18)) {
      g.children += 1;
      ensureExtra(g);
      const child = addChild(g.familyTree!, g.year, npc ? { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age } : null);
      out += ` Em bé ${child.name} chào đời — cây gia phả có thêm một nhánh.`;
    }
    if (f === "homeowner" && !g.assets.includes("Căn hộ của mình")) g.assets.push("Căn hộ của mình");
    if (f === "quit" || f === "retired") g.career = null;
    if (npc) {
      if (f === "official") npc.stage = Math.max(npc.stage, 3);
      if (f === "living_together") npc.stage = Math.max(npc.stage, 4);
      if (f === "married" && !ageBlock(g, "marry") && npc.age >= 18) npc.stage = 5;
      if (f === "engaged") npc.stage = Math.max(npc.stage, 4);
      if (f === "had_sex") npc.stage = Math.max(npc.stage, 2);
      if (f === "broke_up" || f === "divorced") npc.ex = true;
    }
  }
  // ký ức có cấu trúc + thói quen tích lũy + nhịp Director
  const sc = ch as StoryChoice;
  g.memories ??= []; g.habits ??= {};
  g.storyState ??= { cooldowns: {}, intensity: 0, lastTier: "micro" };
  const storylet = STORYLETS.find(x => x.id === s.id) ?? callback;
  if (storylet?.tier === "turning" && s.rating === "safe") {
    snapshot(g, "photo", `${s.title} — ${ch.t}. ${out}`);
  }
  if (storylet) {
    g.storyState.cooldowns[s.id] = g.year;
    g.storyState.lastTier = storylet.tier;
    g.storyState.intensity = storylet.tier === "turning" ? g.storyState.intensity + 2 : Math.max(0, g.storyState.intensity - 1);
  }
  if (sc.memory) g.memories.push({ ...sc.memory, who: sc.memory.who ?? npc?.name ?? "Gia đình", id: `story-${today}-${g.seen.length}-${g.memories.length}`, year: g.year });
  if (sc.habit) g.habits[sc.habit] = (g.habits[sc.habit] ?? 0) + 1;
  for (const f of flags) if (f.startsWith("resolved:")) {
    const m = g.memories.find(x => x.id === f.slice(9)); if (m) m.resolved = true;
  }
  if (npc && sc.memory) {
    npc.gratitude = clamp((npc.gratitude ?? 30) + (sc.memory.kind === "kindness" ? 4 : 0));
    npc.resentment = clamp((npc.resentment ?? 0) + (sc.memory.kind === "broken" ? 6 : 0));
    npc.respect = clamp((npc.respect ?? 50) + (sc.habit === "kỷ luật" ? 3 : sc.habit === "thất hứa" ? -4 : 0));
  }
  if (npc && !npc.ex && !hasNpcPartner(g, npc.id) && npc.stage === 1 && npc.attraction > 62 && npc.trust > 45 && g.age >= 18 && npc.age >= 18) npc.stage = 2; // trẻ em không bao giờ tự lên "hẹn hò"
  log(g, `${s.title} — ${out}`, s.rating === "safe" ? "life" : "love");
  return out;
}
