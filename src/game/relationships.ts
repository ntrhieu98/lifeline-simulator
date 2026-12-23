import { gameDay } from "./calendar";
import type { Game, Npc } from "./types";

export const STAGES = ["Người lạ", "Đang tìm hiểu", "Hẹn hò", "Chính thức", "Sống chung", "Kết hôn"];

/** Quota làm quen: 10 random ngoài đời + 20 app dùng chung mỗi ngày game,
    reset 00:00 ngày game, không cộng dồn, reload không hồi lượt. */
/** Trần tuần chống farm bằng nhảy ngày: nhảy 7 ngày không nhân 7 lần quota. */
export const WEEK_QUOTA = { random: 35, app: 70 };

export function relQuotaOf(g: Game) {
  const day = gameDay(g), week = Math.floor(day / 7);
  const q = g.relQuota;
  if (!q || q.day !== day)
    g.relQuota = { day, random: 0, app: 0, week, wRandom: q?.week === week ? q.wRandom ?? 0 : 0, wApp: q?.week === week ? q.wApp ?? 0 : 0 };
  else if (q.week !== week) { q.week = week; q.wRandom = 0; q.wApp = 0; }
  return g.relQuota ?? { day, random: 0, app: 0, week, wRandom: 0, wApp: 0 };
}

export const relQuotaPeek = (g: Game) => {
  const day = gameDay(g), week = Math.floor(day / 7), q = g.relQuota;
  return { day, random: q?.day === day ? q.random : 0, app: q?.day === day ? q.app : 0,
    week, wRandom: q?.week === week ? q.wRandom ?? 0 : 0, wApp: q?.week === week ? q.wApp ?? 0 : 0 };
};

/** % thụ thai mỗi lần, minh bạch: tuổi người mang thai, sức khỏe, chu kỳ
    theo ngày game và biện pháp. Biện pháp an toàn giảm mạnh nhưng không
    tuyệt đối; STI tính riêng. Chỉ áp dụng khi một người có thể mang thai. */
export function fertility(g: Game, npc: Npc, method: "none" | "condom" | "pill" | "iud") {
  if (g.female === npc.female) return { pct: 0, note: "Hai bạn không thụ thai tự nhiên được — nhận con nuôi hoặc hỗ trợ sinh sản là đường đi" };
  const age = g.female ? g.age : npc.age;
  if (age < 18 || (g.female ? npc.age : g.age) < 18) return { pct: 0, note: "chỉ người lớn 18+" };
  if (age >= 52) return { pct: 0, note: `tuổi ${age} — đã qua tuổi sinh sản tự nhiên; nhận con nuôi là đường đi` };
  // Fecundability mỗi chu kỳ nội suy log-linear (21t 30% → 47t 1,5%),
  // không nhảy bậc; một lần gần gũi ≈ 55% của cả chu kỳ, trần là trần sinh học.
  const ANCHOR: [number, number][] = [[18, .27], [21, .30], [26, .28], [30, .24], [35, .17], [38, .12], [40, .085], [43, .045], [45, .025], [47, .015], [50, .004], [52, .001]];
  const hi = ANCHOR.findIndex(([a]) => a >= age);
  const [a1, p1] = ANCHOR[Math.max(0, hi - 1)]!, [a2, p2] = ANCHOR[Math.max(0, hi)]!;
  const cycleP = a2 === a1 ? p1 : Math.exp(Math.log(p1) + (Math.log(p2) - Math.log(p1)) * (age - a1) / (a2 - a1));
  const maleAge = g.female ? npc.age : g.age;
  const base = cycleP * 100 * .55 * (maleAge > 45 ? Math.max(.45, 1 - (maleAge - 45) * .02) : 1);
  const cycleDay = gameDay(g) % 28;
  const cycle = cycleDay >= 11 && cycleDay <= 16 ? 1.45 : cycleDay <= 5 || cycleDay >= 24 ? .3 : .85;
  const health = .75 + g.stats.health / 300;
  const factor = { none: 1, condom: .05, pill: .02, iud: .004 }[method]; // hệ số dư theo tuân thủ
  const pct = Math.min(cycleP * 100, base * cycle * health * factor);
  return { pct: Math.round(pct * 10) / 10, note: `tuổi ${age}, ${cycle > 1 ? "gần ngày rụng trứng" : cycle < .6 ? "ngoài cửa sổ thụ thai" : "chu kỳ thường"}, sức khỏe ${g.stats.health}/100` };
}
export const twinsChance = (age: number) => age >= 35 ? .04 : .025;
export const isEndedRel = (n: { ex?: boolean; endReason?: string }) => Boolean(n.ex || n.endReason);
export const isDeceasedRel = (n: { endReason?: string; note?: string }) =>
  n.endReason === "deceased" || /qua đời/i.test(n.note ?? "");
export function mainRel(g: Game) {
  const paired = new Set(g.npcFamilies?.flatMap(f => [f.a, f.b]));
  return g.rels.filter(r => !isEndedRel(r) && !paired.has(r.id))
    .sort((a, b) => b.stage - a.stage || b.commit - a.commit)[0];
}
