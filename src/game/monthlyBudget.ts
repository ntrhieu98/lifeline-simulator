import { ageBlock } from "./ageRules";
import { gameDay } from "./calendar";
import { rng } from "./random";
import type { Game, Npc } from "./types";

export type Payroll = { tx: string; income: number; living: number; tax: number };
export type Venture = { partner: string; started: number; proceeds: number };
export const stake = 500;
export const eligiblePartner = (n: Npc) =>
  n.age >= 18 && n.trust >= 50 && !n.blocked && !n.deceasedYear && !n.ex;

export type ArchivedMonth = {
  month: number; count: number; income: number; wages: number; essentials: number;
  savings: number; tax: number; combined: boolean; reconciled: boolean; unknownTax: boolean; spending: [string, number][];
};

type Row = NonNullable<Game["ledger"]>[number];
function periodOf(row: Row) {
  const period = /^(?:payroll|savings)-(\d+)-(\d+)$/.exec(row.tx ?? "");
  return period ? Number(period[1]) * 12 + Number(period[2]) - 1 : monthOf(row.day);
}

function validMonth(a: ArchivedMonth) {
  return a && Number.isSafeInteger(a.month) && Number.isSafeInteger(a.count) && a.count > 0
    && typeof a.reconciled === "boolean" && typeof a.combined === "boolean" && typeof a.unknownTax === "boolean"
    && [a.income, a.wages, a.essentials, a.savings, a.tax].every(n => Number.isFinite(n) && n >= 0)
    && Array.isArray(a.spending) && a.spending.every(pair => Array.isArray(pair)
      && typeof pair[0] === "string" && Number.isFinite(pair[1]) && pair[1] >= 0);
}

export function restoreBudget(g: Game) {
  g.archivedMonths = Array.isArray(g.archivedMonths) ? g.archivedMonths.filter(validMonth).slice(-36) : [];
  const v = g.venture;
  if (!v || g.age < 18 || typeof v.partner !== "string" || !Number.isSafeInteger(v.started)
    || v.started > gameDay(g) || !Number.isSafeInteger(v.proceeds) || ![200, 550, 720].includes(v.proceeds)) g.venture = null;
  g.payrollHistory = Array.isArray(g.payrollHistory) ? g.payrollHistory.filter(p =>
    p && typeof p.tx === "string" && [p.income, p.living, p.tax].every(n => Number.isSafeInteger(n) && n >= 0)).slice(-36) : [];

  // Older saves may retain one itemized slip. Only recover it against a unique matching payment.
  const slip = g.payslip;
  if (!slip || g.payrollHistory.length >= 36 || !Number.isInteger(slip.year)
    || !Number.isInteger(slip.month) || slip.month < 1 || slip.month > 12) return;
  const { gross, net, tax, living, bhxh, bhyt, bhtn } = slip;
  if (![gross, net, living, tax, bhxh, bhyt, bhtn].every(n => Number.isSafeInteger(n) && n >= 0)
    || gross !== net + tax + bhxh + bhyt + bhtn) return;
  const tx = `payroll-${slip.year}-${slip.month}`;
  if (g.payrollHistory.some(p => p.tx === tx)) return;
  const matches = g.ledger?.filter(row => row.tx === tx);
  if (matches?.length === 1 && matches[0]?.delta === net - living && matches[0].year === slip.year) {
    g.payrollHistory.push({ tx, income: net, living, tax });
  }
}

export function investWith(g: Game, id: string, rnd: () => number) {
  const partner = g.rels.find(n => n.id === id && eligiblePartner(n));
  if (g.age < 18 || ageBlock(g, "bank") || !partner || g.venture) {
    return { ok: false, msg: "Chưa đủ điều kiện góp vốn." };
  }
  if (g.money < stake) return { ok: false, msg: "Không đủ tiền góp vốn." };
  const roll = rnd();
  g.venture = { partner: partner.name, started: gameDay(g), proceeds: roll < 0.3 ? 200 : roll < 0.7 ? 550 : 720 };
  g.money -= stake;
  return { ok: true, msg: `Đã góp vốn cùng ${partner.name}. Quyết toán sau 90 ngày.` };
}

export const investmentRoll = (g: Game) => rng(g.seed * 659 + gameDay(g) * 7919 + 417);
export function redeem(g: Game) {
  const v = g.venture;
  if (g.age < 18 || !v || gameDay(g) < v.started + 90) return { ok: false, msg: "Chưa tới kỳ quyết toán." };
  g.money += v.proceeds;
  g.venture = null;
  return { ok: true, msg: v.proceeds < stake ? "Dự án thua lỗ. Đã nhận phần vốn còn lại." : "Đã nhận lại vốn và lợi nhuận." };
}

export function monthOf(day: number) {
  const base = Math.floor(day / 365);
  const date = new Date(Date.UTC(2026, 0, day - base * 365 + 1));
  return base * 12 + date.getUTCMonth();
}

// One unitemized payment can be isolated only when every other paid period is accounted for.
function residualPay(g: Game, row: Row, payroll: Map<string, Payroll>) {
  const paid = g.yearPaid;
  if (!paid || !Array.isArray(paid.months) || paid.year !== row.year
    || new Set(paid.months).size !== paid.months.length
    || ![paid.salary, paid.living].every(n => Number.isSafeInteger(n) && n >= 0)) return;
  let income = paid.salary;
  let living = paid.living;
  let found = false;
  for (const m of paid.months) {
    if (!Number.isInteger(m) || m < 0 || m > 11) return;
    const tx = `payroll-${paid.year}-${m + 1}`;
    if (tx === row.tx) {
      found = true;
      continue;
    }
    const detail = payroll.get(tx);
    if (!detail) return;
    income -= detail.income;
    living -= detail.living;
  }
  if (!found || income < 0 || living < 0 || income - living !== row.delta) return;
  if (g.ledger?.filter(r => r.tx === row.tx).length !== 1) return;
  return { income, living };
}

function summarize(g: Game, month: number, rows: Row[]): ArchivedMonth {
  const old = g.archivedMonths?.find(a => a.month === month);
  const spending = new Map(old?.spending);
  const payroll = new Map(g.payrollHistory?.map(p => [p.tx, p]));
  const totals = old ? { ...old } : {
    month, count: 0, income: 0, wages: 0, essentials: 0, savings: 0,
    tax: 0, combined: false, reconciled: false, unknownTax: false, spending: [],
  };
  function charge(category: string, amount: number) {
    if (amount) spending.set(category, (spending.get(category) ?? 0) + amount);
  }
  totals.count += rows.length;
  for (const row of rows) {
    const tx = typeof row.tx === "string" ? row.tx : "";
    const detail = payroll.get(tx);
    const pay = detail ?? (tx.startsWith("payroll-") ? residualPay(g, row, payroll) : undefined);
    if (pay && pay.income - pay.living === row.delta) {
      totals.income += pay.income;
      totals.wages += pay.income;
      totals.essentials += pay.living;
      if (detail) totals.tax += detail.tax;
      else {
        totals.combined = true;
        totals.reconciled = true;
        if (pay.income) totals.unknownTax = true;
      }
      charge("Sinh hoạt", pay.living);
    } else {
      if (tx.startsWith("payroll-")) {
        totals.combined = true;
        totals.unknownTax = true;
      }
      if (tx.startsWith("savings-") && row.delta < 0) totals.savings -= row.delta;
      if (row.delta > 0) totals.income += row.delta;
      else charge(typeof row.cat === "string" && row.cat ? row.cat : "Khác", -row.delta);
    }
  }
  return { ...totals, spending: [...spending].sort((a, b) => b[1] - a[1]) };
}

// Roll up only evicted rows. The live ledger remains the source for all visible transactions.
export function trimLedger(g: Game) {
  const ledger = g.ledger;
  if (!ledger || ledger.length <= 300) return;
  const now = monthOf(gameDay(g));
  const groups = new Map<number, Row[]>();
  for (const row of ledger.slice(0, -300)) {
    const month = periodOf(row);
    if (!Number.isInteger(month) || month < now - 35 || month > now) continue;
    const group = groups.get(month) ?? [];
    group.push(row);
    groups.set(month, group);
  }
  const archive = new Map(g.archivedMonths?.filter(a => a.month >= now - 35 && a.month <= now).map(a => [a.month, a]));
  for (const [month, rows] of groups) archive.set(month, summarize(g, month, rows));
  g.archivedMonths = [...archive.values()];
  g.ledger = ledger.slice(-300);
}

export function monthlyReport(g: Game, month: number) {
  const rows = (g.ledger ?? []).filter(row => periodOf(row) === month);
  const totals = summarize(g, month, rows);
  const { income, wages, essentials, savings, spending } = totals;
  const allocation = { wages, essentials, savings, flexible: wages - essentials - savings };
  const out = spending.reduce((sum, [, amount]) => sum + amount, 0);
  return { ...totals, rows, allocation, out, balance: income - out, archived: totals.count - rows.length };
}

export function recoverPayroll(g: Game, source: Game, month: number) {
  const refusal = { ok: false, msg: "Chưa đủ dữ liệu khớp để khôi phục phiếu lương." };
  if (!g.lifeId || source.lifeId !== g.lifeId || source.seed !== g.seed || source.branch !== g.branch
    || (source.generation ?? 1) !== (g.generation ?? 1) || source.familyTree?.selfId !== g.familyTree?.selfId
    || source.year - source.age !== g.year - g.age) return refusal;
  const tx = `payroll-${Math.floor(month / 12)}-${month % 12 + 1}`;
  const current = g.ledger?.filter(row => row.tx === tx);
  const prior = source.ledger?.filter(row => row.tx === tx);
  const slips = source.payrollHistory?.filter(p => p.tx === tx);
  const slip = slips?.[0];
  if (!slip || slips?.length !== 1 || current?.length !== 1 || prior?.length !== 1
    || !current[0] || !prior[0] || current[0].year !== prior[0].year || current[0].day !== prior[0].day
    || current[0].balance !== prior[0].balance || current[0].delta !== prior[0].delta
    || slip.income - slip.living !== current[0].delta || g.payrollHistory?.some(p => p.tx === tx)) return refusal;
  const known = monthlyReport(g, month);
  if (known.reconciled && (known.wages !== slip.income || known.essentials !== slip.living)) return refusal;
  const earliest = monthOf(gameDay(g)) - 35;
  if (month < earliest || month > earliest + 35) return refusal;
  const history = (g.payrollHistory ?? []).filter(p => {
    const [, year, index] = p.tx.split("-");
    return Number(year) * 12 + Number(index) - 1 >= earliest;
  });
  if (history.length >= 36) return refusal;
  g.payrollHistory = [...history, { ...slip }].sort((a, b) => a.tx.localeCompare(b.tx, "en", { numeric: true }));
  return { ok: true, msg: "Đã bổ sung phiếu lương. Số dư không thay đổi." };
}
