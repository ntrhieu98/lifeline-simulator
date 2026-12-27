import { trimLedger } from "./monthlyBudget";
import { settleRoutines } from "./routines";
import { ACTIONS, cooldownLeft, durationLabel } from "./actionMeta";
import { gameDay } from "./calendar";
import { settleMonths } from "./money";
import { ensureExtra, sanitizeLife } from "./save";
import type { Game, UpdateFn } from "./types";
import { maxEnergy, spendTime } from "./schedule";
import { NOT_ENOUGH_DAYS, spendAction } from "./time";

type UpdateOptions = Parameters<UpdateFn>[1];
export type UpdateResult = { accepted: false; notice: string } | { accepted: true; notice: string };

/** A returned message that matches this means the action was refused, so its time and energy are refunded. */
const BLOCKED_MESSAGE = /(đã hết|hết lượt|hết quota|không đủ tiền|chưa đủ|hôm nay đã|tuần này đã|chưa mở khóa|đang chờ|chưa tới lúc|năm nay bạn đã|đã được bồi thường|kỳ chuyển nhượng|hạn mức|không có sự kiện|đội một chưa gọi|chưa clb|bạn đã ở đỉnh|tiền không bị trừ|chưa có người|đã hủy hoặc đã dùng|chưa đủ tuổi|mở từ \d+ tuổi|vượt khả năng|không đủ|chưa đủ điều kiện|học phí \+ lệ phí|ngân sách .* vượt|cần .* trước\.|chưa thể tổ chức|chưa tới kỳ)/i;

const refuse = (notice: string): UpdateResult => ({ accepted: false, notice });

/** Key for ignoring accidental double taps. Empty for actions that are meant to be fast. */
export const repeatGuardKey = (opts: UpdateOptions) =>
  opts?.repeatKey ?? (["swipe", "stock-trade", "chat"].includes(opts?.act ?? "") ? "" : opts?.act ?? (opts?.cost ? "cost" : ""));

export function allowTap(last: Record<string, number>, opts: UpdateOptions, now: number) {
  const key = repeatGuardKey(opts);
  if (!key) return true;
  const previous = last[key];
  if (previous !== undefined && now - previous < 500) return false;
  last[key] = now;
  return true;
}

/** Records any money change into the game ledger. Shared by runUpdate and doAction. */
export function recordLedger(
  g: Game,
  moneyBefore: number,
  note: string,
  opts: { tx?: string; act?: string; cat?: string } | undefined,
  rnd: () => number,
): void {
  if (g.money === moneyBefore) return;
  g.ledger ??= [];
  g.ledger.push({
    day: gameDay(g),
    year: g.year,
    delta: g.money - moneyBefore,
    balance: g.money,
    tx: opts?.tx ?? `${opts?.act ?? "tx"}-${gameDay(g)}-${g.ledger.length + 1}-${Math.floor(rnd() * 1e6)}`,
    act: opts?.act,
    cat: opts?.cat,
    note: (note || g.log[0]?.text || "Giao dịch").replace(/\s+/g, " ").slice(0, 90),
  });
  trimLedger(g);
}

/**
 * Applies one player action to `g`, a clone the caller owns: cooldown, time, refund, ledger and payroll.
 * When the result is not accepted, the caller must discard `g`.
 */
export function runUpdate(g: Game, fn: Parameters<UpdateFn>[0], opts: UpdateOptions, rnd: () => number): UpdateResult {
  const meta = opts?.act ? ACTIONS[opts.act] : undefined;
  ensureExtra(g);
  // Cooldown đời thật từng nút: khám tổng quát nửa năm/lần, KPI theo quý,
  // lãnh sự không nhận hồ sơ chồng… Chặn TRƯỚC khi tốn thời gian/tiền.
  if (opts?.act && meta?.cd) {
    const left = cooldownLeft(g.actCd, opts.act, gameDay(g));
    if (left > 0) return refuse(`⏳ ${meta.label}: còn ${left} ngày nữa mới làm lại được — ${meta.why ?? "đời thật có nhịp của nó"}. Đồng hồ vẫn chạy; nhảy thời gian hoặc làm việc khác trong lúc chờ.`);
  }
  // Idempotency: một giao dịch có mã chỉ ghi nhận đúng một lần, kể cả reload
  if (opts?.tx && (g.txDone ?? []).includes(opts.tx)) return refuse("Giao dịch này đã ghi nhận rồi — tiền không bị trừ hai lần.");
  const clockSnap = g.clock ? { ...g.clock } : undefined;
  const energySnap = g.energyDay ? { ...g.energyDay } : undefined;
  // Thời lượng RIÊNG TỪNG NÚT từ actionMeta: chứng chỉ 60 ngày, mua nhà
  // 21 ngày giấy tờ, gym 2 giờ vắt sức, cafe 2,5 giờ nhẹ. Việc nhiều ngày
  // là routine nén (ngủ/làm/học vẫn chạy); việc trong ngày phải có chỗ
  // trong giờ rảnh + đủ năng lượng TRƯỚC khi xảy ra.
  const moneyBefore = g.money;
  const hours = opts?.hours ?? meta?.hours;
  // Legacy cost-only buttons represented one week per unit. Explicit timing wins.
  const fallbackDays = opts?.cost && hours === undefined ? 7 * opts.cost : undefined;
  const days = opts?.days ?? meta?.days ?? fallbackDays;
  let timeNote = "";
  if (days) {
    const prepare = meta?.relationshipActivity ? opts?.beforeActivity : undefined;
    if (!spendAction(g, days, prepare)) return refuse(NOT_ENOUGH_DAYS);
    if (!meta?.relationshipActivity) {
      const used = Math.min(maxEnergy(g), Math.round(30 * (meta?.energy ?? 1)));
      g.energyDay = { day: g.clock?.day ?? 0, used, hours: 2 };
    }
  } else if (!["apartment-layout", "weekly-plan", "share-photo", "restore-payroll", "challenge"].includes(opts?.act ?? "") && (!opts?.silent || meta || hours !== undefined)) {
    const slot = spendTime(g, hours ?? 1.5, meta?.energy ?? 1);
    if (!slot.ok) return refuse(slot.msg);
    timeNote = slot.msg;
  }
  const clockAfterSlot = JSON.stringify(g.clock ?? null);
  const rawResult = fn(g);
  const structured = rawResult && typeof rawResult === "object" ? rawResult : undefined;
  let msg: string | undefined = structured ? structured.msg : typeof rawResult === "string" ? rawResult : undefined;
  if (structured?.ok === false && (meta?.relationshipActivity || opts?.act === "job-task" || opts?.act === "school-enroll" || opts?.act === "school-people" || ["apartment-layout", "home-activity", "weekly-plan", "pastime", "share-photo", "restore-payroll", "challenge", "trip"].includes(opts?.act ?? "") || opts?.act?.startsWith("venture-") || opts?.act?.startsWith("business-"))) {
    return refuse(structured.msg);
  }
  const repaired = sanitizeLife(g); // không đường nào lách vòng đời, kể cả nút cũ/pack
  if (repaired.length && typeof msg === "string") msg = `${msg} (Đúng vòng đời ${g.age} tuổi: ${repaired.join("; ")} không được ghi nhận.)`;
  // Prefer explicit `{ ok, msg }` refusal; keep regex fallback for unmigrated string handlers.
  const blockedMsg = structured
    ? !structured.ok
    : typeof msg === "string" && g.money === moneyBefore && BLOCKED_MESSAGE.test(msg);
  const noResult = !structured && (typeof msg !== "string" || !msg.trim()) && g.money === moneyBefore && !meta;
  if ((blockedMsg || noResult) && JSON.stringify(g.clock ?? null) === clockAfterSlot) {
    g.clock = clockSnap; g.energyDay = energySnap;
  } else {
    if (opts?.act && meta?.cd && !blockedMsg) { g.actCd ??= {}; g.actCd[opts.act] = gameDay(g) + meta.cd; }
    if (opts?.tx && !blockedMsg) g.txDone = [...(g.txDone ?? []), opts.tx].slice(-400);
    if (typeof msg === "string" && msg && JSON.stringify(g.clock ?? null) === clockAfterSlot) {
      if (timeNote) msg = `${msg}${timeNote}`;
      else if (meta && (days ?? 0) >= 7) msg = `${msg} ⏱ Việc này chiếm ${durationLabel(meta, days)} đời bạn — lịch routine vẫn chạy trong lúc đó.`;
    }
  }
  if (!blockedMsg && (!noResult || opts?.silent)) settleRoutines(g);
  // Sổ cái: mọi biến động tiền có mã giao dịch, nút gây ra và loại tiền
  recordLedger(g, moneyBefore, typeof msg === "string" ? msg : "", { tx: opts?.tx, act: opts?.act, cat: meta?.cat }, rnd);
  // Việc nhiều ngày vắt qua kỳ lương ngày 28 thì lương/chi phí kết toán
  // ngay trong lúc bạn bận — đời thật không chờ bạn bấm nhảy thời gian.
  if (!blockedMsg && !noResult && !meta?.relationshipActivity && ((days ?? 0) >= 3 || opts?.cost)) {
    const settled = settleMonths(g);
    if (settled && typeof msg === "string" && msg) msg = `${msg} ${settled}`;
  }
  return { accepted: true, notice: msg || "" };
}
