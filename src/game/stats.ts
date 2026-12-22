import type { Country } from "@/data/content";
import { gameDay } from "./calendar";
import { moneyFmt, salaryOf } from "./money";
import type { Game, Npc, Stats } from "./types";

export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const STAT_KEYS = ["happy", "health", "smart", "looks", "stress", "fame", "social"] as const;
const REL_KEYS = ["attraction", "trust", "intimacy", "compat", "jealousy", "commit"] as const;

/* ---- Cân bằng điểm toàn game (một cửa duy nhất) ----
   Hành động thường +0–2, tốt/đúng sở thích +2–4, bước ngoặt hiếm +5–8;
   không còn nhảy +10–20. Lặp cùng chỉ số/người trong ngày thì giảm dần
   rồi dừng, trần ngày mỗi chỉ số, độ khó cao cộng ít hơn. Tiền giữ nguyên
   (là tiền thật trong game, không phải điểm). */
export const scalePoints = (v: number) => {
  const a = Math.abs(v);
  const m = a === 0 ? 0 : a <= 3 ? 1 : a <= 6 ? 2 : a <= 10 ? 3 : a <= 15 ? 4 : a <= 22 ? 6 : 8;
  return Math.sign(v) * m;
};

export function applyFx(g: Game, fx: Record<string, number>, npc?: Npc): Record<string, number> {
  const day = gameDay(g);
  if (!g.fxDay || g.fxDay.day !== day) g.fxDay = { day, counts: {}, totals: {} };
  const diffGain = { de: 1.15, thuong: 1, kho: .8, "sinh-ton": .65 }[g.difficulty ?? "thuong"];
  const applied: Record<string, number> = {};
  for (const [k, raw] of Object.entries(fx)) {
    if (k === "moneyExact") {
      // Tiền CHÍNH XÁC: bán đồ, hoàn vé, quà mừng/phúng điếu, tiền thuê,
      // trúng thưởng đã công bố, đầu tư có rủi ro — số trên thông báo là số
      // vào ví, không bị trần "kiếm tiền nhanh" cắt lặng lẽ.
      const v = raw > 0 && g.age < 6 ? 0 : Math.round(raw);
      g.money += v; applied.money = (applied.money ?? 0) + v; continue;
    }
    if (k === "money") {
      // Kiếm tiền nhanh có giới hạn: thu nhập chủ động (≤15.000/lần: làm thêm,
      // creator, mini-game, freelance) tốn ~3 giờ game, lặp trong cùng ngày
      // giảm 100% → 40% → 15% → 0 và chịu thuế/phí 10% từ lần thứ hai.
      // Lương năm, bán tài sản lớn, thừa kế không qua đường này.
      let v = raw;
      if (raw > 0 && g.age < 6) { v = 0; g.money += 0; applied[k] = 0; continue; } // 0-5 tuổi không có tiền riêng
      if (raw > 0 && raw <= 15000) {
        const n = g.fxDay.counts["earn"] ?? 0; g.fxDay.counts["earn"] = n + 1;
        const cap = Math.max(400, (g.career ? salaryOf(g) / 12 : 1200) + g.stats.smart * 20 + g.stats.fame * 30);
        const used = g.fxDay.totals["earn"] ?? 0;
        v = Math.round(Math.min(raw * ([1, .4, .15, 0][Math.min(3, n)] ?? 0) * (n ? .9 : 1), Math.max(0, cap - used)));
        g.fxDay.totals["earn"] = used + v;
        if (g.clock) g.clock.hour = Math.min(23, g.clock.hour + 3);
      }
      g.money += v; applied[k] = v; continue;
    }
    const isStat = (STAT_KEYS as readonly string[]).includes(k);
    const isRel = !!npc && (REL_KEYS as readonly string[]).includes(k);
    if (!isStat && !isRel) continue;
    let v = scalePoints(raw);
    const gain = k === "stress" || k === "jealousy" ? v < 0 : v > 0;
    if (gain) {
      v = Math.sign(v) * Math.max(1, Math.round(Math.abs(v) * diffGain));
      const key = `${k}:${npc?.id ?? "me"}`;
      const n = g.fxDay.counts[key] ?? 0;
      g.fxDay.counts[key] = n + 1;
      const repeat = [1, .6, .3, 0][Math.min(3, n)] ?? 0; // lặp lại trong ngày: giảm dần rồi 0
      v = Math.sign(v) * Math.round(Math.abs(v) * repeat);
      const used = g.fxDay.totals[key] ?? 0;               // trần ngày chống farm
      const room = Math.max(0, 8 - used);
      v = Math.sign(v) * Math.min(Math.abs(v), room);
      g.fxDay.totals[key] = used + Math.abs(v);
    }
    if (!v) { applied[k] = 0; continue; }
    if (isStat) g.stats[k as keyof Stats] = clamp(g.stats[k as keyof Stats] + v);
    else if (npc) { const key = k as typeof REL_KEYS[number]; npc[key] = clamp(npc[key] + v); }
    applied[k] = v;
  }
  return applied;
}

export const fxText = (fx: Record<string, number>, c: Country, alreadyApplied = false) => {
  const names: Record<string, string> = { happy: "Hạnh phúc", health: "Sức khỏe", smart: "Trí tuệ", looks: "Ngoại hình", stress: "Stress", fame: "Danh tiếng", social: "Quan hệ", attraction: "Sức hút", trust: "Tin tưởng", intimacy: "Thân mật", compat: "Tương thích", jealousy: "Ghen", commit: "Cam kết" };
  return Object.entries(fx).filter(([, v]) => v !== 0).map(([k, raw]) => {
    if (k === "money" || k === "moneyExact") return `${raw > 0 ? "+" : "−"}${moneyFmt(Math.abs(raw), c)}`;
    const v = alreadyApplied ? raw : scalePoints(raw); // applied đã nén rồi — nén nữa là nói dối người chơi
    return `${names[k] ?? k} ${v > 0 ? "+" : ""}${v}`;
  }).join(" · ");
};
