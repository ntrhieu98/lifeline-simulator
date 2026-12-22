import type { Game } from "@/game/types";

/* ---------------- Quest năm, streak, thành tựu ---------------- */
const QUESTS: { id: string; t: string; d: string; check: (g: Game) => boolean; fx: Record<string, number> }[] = [
  { id: "fit", t: "Cơ thể là vốn", d: "Đưa Sức khỏe lên 75+", check: g => g.stats.health >= 75, fx: { happy: 6, looks: 4 } },
  { id: "learn", t: "Nâng cấp bản thân", d: "Trí tuệ 75+ hoặc đang học lên bậc mới", check: g => g.stats.smart >= 75 || g.eduProgress > 0, fx: { smart: 4, fame: 3 } },
  { id: "love", t: "Mở lòng", d: "Có một mối quan hệ từ mức Hẹn hò", check: g => g.rels.some(r => !r.ex && r.stage >= 2), fx: { happy: 8, social: 5 } },
  { id: "money", t: "Quỹ dự phòng", d: "Giữ tiền mặt dương và có ít nhất 1 tài sản", check: g => g.money > 0 && g.assets.length > 0, fx: { stress: -8, happy: 5 } },
  { id: "career", t: "Đứng vững nghề nghiệp", d: "Có việc với hiệu suất 65+", check: g => !!g.career && g.career.perf >= 65, fx: { money: 2500, fame: 4 } },
  { id: "world", t: "Công dân toàn cầu", d: "Đã đến ít nhất 3 thành phố trên bản đồ", check: g => (g.visited?.length ?? 1) >= 3, fx: { happy: 7, smart: 3, social: 5 } },
  { id: "calm", t: "Không cháy máy", d: "Giữ Stress dưới 40", check: g => g.stats.stress < 40, fx: { health: 6, happy: 6 } },
  { id: "fame", t: "Có tiếng nói riêng", d: "Danh tiếng 35+", check: g => g.stats.fame >= 35, fx: { money: 3000, social: 5 } },
];
export const questOfYear = (g: Game) => QUESTS[Math.abs(g.seed + g.year * 7) % QUESTS.length]!;

export function achievements(g: Game) {
  return [
    ["Bước đầu tiên", !!g.career], ["Tình yêu thật", g.rels.some(r => r.stage >= 3)],
    ["Kết hôn", g.rels.some(r => r.stage >= 5)], ["Làm cha/mẹ", g.children > 0],
    ["Chủ nhà", g.assets.some(a => a.includes("hộ") || a.includes("Nhà"))],
    ["6 con số", g.money > 100000], ["Người của công chúng", g.stats.fame > 60],
    ["5 thành phố", (g.visited?.length ?? 1) >= 5], ["Sống ở nước ngoài", (g.visited ?? []).some(v => !v.startsWith(`${g.country}:`))],
    ["Đỉnh cao nghề", (g.career?.level ?? 0) >= 4], ["Combo x3", (g.combo ?? 0) >= 3],
    ["Nửa thế kỷ", g.age >= 50],
  ] as [string, boolean][];
}
