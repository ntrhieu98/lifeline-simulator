import { ACTIONS, cooldownLeft, durationLabel } from "./actionMeta";
import { gameDay } from "./calendar";
import { settleMonths } from "./money";
import { ensureExtra, sanitizeLife } from "./save";
import type { Game, UpdateFn } from "./types";
import { spendTime } from "./schedule";
import { advanceDays, NO_ACTIONS_LEFT } from "./time";

type UpdateOptions = Parameters<UpdateFn>[1];
export type UpdateResult = { accepted: false; notice: string } | { accepted: true; notice: string };

/** A returned message that matches this means the action was refused, so its time and turn are refunded. */
const BLOCKED_MESSAGE = /(đã hết|hết lượt|hết quota|không đủ tiền|chưa đủ|hôm nay đã|tuần này đã|chưa mở khóa|đang chờ|chưa tới lúc|năm nay bạn đã|đã được bồi thường|kỳ chuyển nhượng|hạn mức|không có sự kiện|đội một chưa gọi|chưa clb|bạn đã ở đỉnh|tiền không bị trừ|chưa có người|đã hủy hoặc đã dùng|chưa đủ tuổi|mở từ \d+ tuổi|vượt khả năng|không đủ|chưa đủ điều kiện|học phí \+ lệ phí|ngân sách .* vượt|cần .* trước\.|chưa thể tổ chức|chưa tới kỳ)/i;

const refuse = (notice: string): UpdateResult => ({ accepted: false, notice });

/** Key for ignoring accidental double taps. Empty for actions that are meant to be fast. */
export const repeatGuardKey = (opts: UpdateOptions) =>
  ["swipe", "stock-trade", "chat"].includes(opts?.act ?? "") ? "" : opts?.act ?? (opts?.cost ? "cost" : "");

/** Records any money change into the game ledger. Shared by runUpdate, doAction and relAction. */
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
  g.ledger = g.ledger.slice(-300);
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
  const actionsSnap = g.actionsLeft;
  // Thời lượng RIÊNG TỪNG NÚT từ actionMeta: chứng chỉ 60 ngày, mua nhà
  // 21 ngày giấy tờ, gym 2 giờ vắt sức, cafe 2,5 giờ nhẹ. Việc nhiều ngày
  // là routine nén (ngủ/làm/học vẫn chạy); việc trong ngày phải có chỗ
  // trong giờ rảnh + đủ năng lượng TRƯỚC khi xảy ra.
  const days = opts?.days ?? meta?.days;
  let timeNote = "";
  if (opts?.cost) {
    if (g.actionsLeft < opts.cost) return refuse(NO_ACTIONS_LEFT);
    g.actionsLeft -= opts.cost;
    advanceDays(g, days ?? (meta?.hours ? 1 : 7 * opts.cost));
    g.energyDay = { day: g.clock?.day ?? 0, used: Math.round(30 * (meta?.energy ?? 1)), hours: 2 };
  } else if (days) {
    advanceDays(g, days);
    g.energyDay = { day: g.clock?.day ?? 0, used: Math.round(30 * (meta?.energy ?? 1)), hours: 2 };
  } else if (!opts?.silent || meta) {
    timeNote = spendTime(g, opts?.hours ?? meta?.hours ?? 1.5, meta?.energy ?? 1);
  }
  const moneyBefore = g.money;
  const clockAfterSlot = JSON.stringify(g.clock ?? null);
  const rawResult = fn(g);
  const structured = rawResult && typeof rawResult === "object" ? rawResult : undefined;
  let msg: string | undefined = structured ? structured.msg : typeof rawResult === "string" ? rawResult : undefined;
  const repaired = sanitizeLife(g); // không đường nào lách vòng đời, kể cả nút cũ/pack
  if (repaired.length && typeof msg === "string") msg = `${msg} (Đúng vòng đời ${g.age} tuổi: ${repaired.join("; ")} không được ghi nhận.)`;
  // Prefer explicit `{ ok, msg }` refusal; keep regex fallback for unmigrated string handlers.
  const blockedMsg = structured
    ? !structured.ok
    : typeof msg === "string" && g.money === moneyBefore && BLOCKED_MESSAGE.test(msg);
  const noResult = !structured && (typeof msg !== "string" || !msg.trim()) && g.money === moneyBefore && !meta;
  if ((blockedMsg || noResult) && JSON.stringify(g.clock ?? null) === clockAfterSlot) {
    g.clock = clockSnap; g.energyDay = energySnap; g.actionsLeft = actionsSnap;
  } else {
    if (opts?.act && meta?.cd && !blockedMsg) { g.actCd ??= {}; g.actCd[opts.act] = gameDay(g) + meta.cd; }
    if (opts?.tx && !blockedMsg) g.txDone = [...(g.txDone ?? []), opts.tx].slice(-400);
    if (typeof msg === "string" && msg && JSON.stringify(g.clock ?? null) === clockAfterSlot) {
      if (timeNote) msg = `${msg}${timeNote}`;
      else if (meta && (days ?? 0) >= 7) msg = `${msg} ⏱ Việc này chiếm ${durationLabel(meta, days)} đời bạn — lịch routine vẫn chạy trong lúc đó.`;
    }
  }
  // Sổ cái: mọi biến động tiền có mã giao dịch, nút gây ra và loại tiền
  recordLedger(g, moneyBefore, typeof msg === "string" ? msg : "", { tx: opts?.tx, act: opts?.act, cat: meta?.cat }, rnd);
  // Việc nhiều ngày vắt qua kỳ lương ngày 28 thì lương/chi phí kết toán
  // ngay trong lúc bạn bận — đời thật không chờ bạn bấm nhảy thời gian.
  if ((days ?? 0) >= 3 || opts?.cost) {
    const settled = settleMonths(g);
    if (settled && typeof msg === "string" && msg) msg = `${msg} ${settled}`;
  }
  return { accepted: true, notice: msg || "" };
}
