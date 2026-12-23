import { settleRoutines } from "./routines";
import { ageUp } from "@/game/aging/ageUp";
import { gameDay } from "./calendar";
import { log } from "./log";
import { settleMonths } from "./money";
import { ensureExtra } from "./save";
import { clamp } from "./stats";
import type { Game } from "./types";

export const NOT_ENOUGH_DAYS = "Không đủ ngày trước cuối năm. Hãy chọn việc ngắn hơn hoặc tăng tuổi.";

export function daysLeft(g: Game): number {
  return Math.max(0, 364 - (g.clock?.day ?? 0));
}

// Thang thời gian hybrid: hành động lớn là vài tuần routine nén (ngủ, làm,
// học, đi lại chiếm 80–92%), không phải vài phút; đồng hồ nhảy đúng độ dài.
export function advanceDays(g: Game, days: number) {
  const c = g.clock ?? { day: 0, hour: 8, min: 0, sec: 0 };
  const v = Math.min(364 * 86400 + 20 * 3600, c.day * 86400 + c.hour * 3600 + (c.min ?? 0) * 60 + days * 86400);
  g.clock = { day: Math.floor(v / 86400), hour: Math.floor(v / 3600) % 24, min: Math.floor(v / 60) % 60, sec: 0 };
}

/** A multi-day activity must finish in the current year without truncation. */
export function spendAction(g: Game, days = 14, beforeActivity?: (draft: Game) => void): boolean {
  if (!Number.isInteger(days) || days < 1 || days > daysLeft(g)) return false;
  beforeActivity?.(g);
  const clock = g.clock ?? { day: 0, hour: 8, min: 0, sec: 0 };
  g.clock = { ...clock, day: clock.day + days };
  return true;
}

/** Runs the routine for a time jump. Returns the message to show ("" for none) and how many decisions follow. */
export function passTime(g: Game, days: number, stop: string): { notice: string; decisions: number } {
  ensureExtra(g);
  settleRoutines(g);
  let notice = "";
  // Routine tự chạy 80–92% thời gian trôi: ngủ, làm/học, đi lại, chăm nhà.
  // Chỉ trôi nhẹ và có trần — nhảy thời gian không phải máy farm chỉ số.
  if (days >= 1) {
    const d = Math.round(days), workdays = Math.round(d * 5 / 7);
    // Trôi chỉ số theo mốc ngày tích lũy, không theo lần bấm: chia nhỏ
    // cú nhảy cũng không farm được, trần 3 điểm mỗi 90 ngày game.
    const mark = Number(g.flags.find(f => f.startsWith("routine-day:"))?.split(":")[1] ?? gameDay(g) - d);
    const drift = Math.min(3, Math.floor((gameDay(g) - mark) / 30));
    g.flags = [...g.flags.filter(f => !f.startsWith("routine-day:")), `routine-day:${mark + drift * 30}`]; // ghi mốc ngay lần đầu để nhảy ngắn tích lũy
    if (g.career && drift) { g.career.perf = clamp(g.career.perf + (g.stats.stress > 70 ? -drift : drift)); g.stats.stress = clamp(g.stats.stress + drift); }
    if (g.age >= 6 && g.age < 18 && drift) g.stats.smart = clamp(g.stats.smart + drift);
    if (d >= 14) for (const n of g.rels) if (n.contact && n.stage >= 2) n.trust = clamp(n.trust - 1); // xa mặt cách lòng nhẹ
    const what = g.age < 6 ? "ăn, ngủ, chơi và lớn lên từng ngày" : g.age < 18 ? `${workdays} ngày học, bài tập, bạn lớp và giấc ngủ` : g.career ? `${workdays} ngày đi làm, cuối tuần, ngủ và việc nhà` : "sinh hoạt, tìm việc/học thêm và việc nhà";
    log(g, `${d} ngày routine trôi qua: ${what}.${stop ? ` Dừng lại vì ${stop}.` : ""}`, "life");
    const settled = settleMonths(g);
    notice = `⏳ ${d} ngày routine: ${what}.${settled ? ` ${settled}` : ""}${stop ? ` ⏸ Dừng vì ${stop}.` : ""}`;
  } else { const settled = settleMonths(g); if (settled || stop) notice = `${settled}${stop ? ` ⏸ Dừng vì ${stop}.` : ""}`; }
  // Nhịp tuần thật: routine tự chạy 80–92%, người chơi giữ 3–7 quyết
  // định đáng giá. Nhảy tuần = 4 quyết định nối nhau, tháng = 7 (đã bị
  // must-stop cắt ngắn thì tính theo ngày thật đã trôi).
  const wk = Math.floor(gameDay(g) / 7);
  const t = g.telemetry ??= { beats: 0, repeats90: 0, callbacks: 0, jumps: 0, decisions: 0, week: wk, weekDecisions: 0 };
  if (t.week !== wk) { t.week = wk; t.weekDecisions = 0; }
  t.jumps++;
  const total = days >= 25 ? 7 : days >= 13 ? 6 : days >= 6 ? 4 : days >= 2 ? 2 : 1;
  t.decisions++; t.weekDecisions++; // chỉ đếm quyết định thật sự được trình bày
  return { notice, decisions: total };
}

/** Ages up to `n` years, stopping at major events and life milestones. Returns the yearly notes. */
export function skipYears(g: Game, n: number): string[] {
  const all: string[] = [];
  let done = 0;
  for (let i = 0; i < n && g.alive; i++) {
    const before = { prison: g.crime?.prisonYears ?? 0, preg: !!g.pregnancy, sick: g.medical?.conditions?.length ?? 0 };
    const ns = ageUp(g); done++;
    all.push(`— ${g.year} · ${g.age} tuổi —`, ...ns.slice(0, 6));
    if (!g.alive || (g.crime?.prisonYears ?? 0) > before.prison || (!before.preg && g.pregnancy) || (g.medical?.conditions?.length ?? 0) > before.sick || g.stats.health < 30) {
      all.push("⏸ Dừng tua tại đây: có biến cố lớn cần chính bạn quyết định."); break;
    }
    if ([3, 6, 11, 15, 18, 62].includes(g.age) && i < n - 1) {
      all.push(`⏸ Dừng ở mốc ${g.age} tuổi: ${g.age === 3 ? "mầm non" : g.age === 6 ? "vào lớp một" : g.age === 11 ? "lên THCS" : g.age === 15 ? "vào THPT, chọn hướng" : g.age === 18 ? "trưởng thành — giấy tờ, học/nghề do bạn quyết" : "tuổi hưu — nghỉ hay làm tiếp là quyết định của bạn"}. Không tua qua cột mốc đời người.`); break;
    }
  }
  log(g, `Tua nhanh ${done} năm đời sống — mọi lương, chi phí, nợ, bệnh và quan hệ vẫn chạy thật, không bỏ qua hệ quả.`, "year");
  return all.slice(0, 60);
}
