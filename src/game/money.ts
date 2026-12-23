import { trimLedger } from "./monthlyBudget";
import { saveSalary } from "./weeklyPlan";
import type { Country } from "@/data/content";
import { gameDay } from "./calendar";
import { diffOf } from "./difficulty";
import { careerOf, countryOf } from "./lookup";
import type { Game } from "./types";

export function moneyFmt(usd: number, c: Country) {
  const v = usd * c.rate;
  const abs = Math.abs(v);
  const f = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: n < 10 ? 1 : 0 });
  let s: string;
  if (c.code === "VN") s = abs >= 1e9 ? `${f(v / 1e9)} tỷ` : abs >= 1e6 ? `${f(v / 1e6)} tr` : f(v);
  else if (abs >= 1e6) s = `${f(v / 1e6)}M`;
  else if (abs >= 10000) s = `${f(v / 1000)}k`;
  else s = f(v);
  return c.code === "VN" ? `${s} ₫` : `${c.currency}${s}`;
}

export const salaryOf = (g: Game) => {
  if (!g.career) return 0;
  const j = careerOf(g.career.id); if (!j) return 0;
  const c = countryOf(g.country);
  return Math.round(j.base * [0.55, 0.8, 1, 1.45, 2.1, 3.2][g.career.level]! * Math.pow(c.cost, 0.75) * Math.pow(1.033, g.year - 2026) * diffOf(g).salary * (g.career.salaryMul ?? 1)); // lương đuổi kịp lạm phát + hệ số đàm phán đã chốt
};

/** Chi phí sống một năm — một nguồn cho kết toán tháng và năm. */
export function livingOf(g: Game) {
  const c = countryOf(g.country);
  const rent = g.home?.rented ? 5200 * c.cost : g.assets.some(a => a.includes("Căn hộ") || a.includes("Nhà")) ? 1400 * c.cost : 4600 * c.cost;
  return Math.round((g.career ? 1 : .62) * (19000 * c.cost + (g.career ? salaryOf(g) * 0.16 : 0) + rent + Math.max(0, g.children - (g.age > 52 ? g.children : g.age > 46 ? Math.max(0, g.children - 1) : 0)) * 7200 * c.cost + g.assets.length * 2100 * c.cost + (g.inventory?.length ?? 0) * 320 * c.cost) * Math.pow(1.03, g.year - 2026) * diffOf(g).living);
}

/** Kết toán tháng khi thời gian trôi: kỳ lương ngày 28 (lương/12 sau thuế)
    và chi phí sống/12, ghi sổ cái từng tháng; kết toán năm chỉ trả phần
    còn lại nên không bao giờ trả hai lần. Trẻ em không có kỳ lương. */
export function settleMonths(g: Game): string {
  if (g.age < 18) return "";
  const day = g.clock?.day ?? 0;
  if (!g.yearPaid || g.yearPaid.year !== g.year) g.yearPaid = { year: g.year, salary: 0, living: 0, months: [] };
  const c = countryOf(g.country); const done: string[] = [];
  for (let m = 0; m < 12; m++) {
    const payday = Math.round(m * 365 / 12) + 27;
    if (day < payday || g.yearPaid.months.includes(m)) continue;
    g.yearPaid.months.push(m);
    const pay = g.career ? Math.round(salaryOf(g) / 12 * (1 - diffOf(g).tax)) : 0;
    const cost = Math.round(livingOf(g) / 12);
    g.yearPaid.salary += pay; g.yearPaid.living += cost; g.money += pay - cost;
    if (pay) { // phiếu lương thật: gross → BHXH 8% · BHYT 1,5% · BHTN 1% · thuế TNCN → net (mô phỏng, net khớp sổ cái)
      const gross = Math.round(salaryOf(g) / 12), ded = Math.max(0, gross - pay);
      const bhxh = Math.round(ded * .52), bhyt = Math.round(ded * .10), bhtn = Math.round(ded * .06);
      g.payslip = { month: m + 1, year: g.year, gross, bhxh, bhyt, bhtn, tax: ded - bhxh - bhyt - bhtn, net: pay, living: cost };
    }
    g.payrollHistory = [...(g.payrollHistory ?? []), {
      tx: `payroll-${g.year}-${m + 1}`, income: pay, living: cost, tax: pay ? g.payslip?.tax ?? 0 : 0,
    }].slice(-36);
    g.ledger ??= []; g.ledger.push({ day: gameDay(g), year: g.year, delta: pay - cost, balance: g.money,
      note: `Kết toán tháng ${m + 1}/${g.year}: ${pay ? `lương +${moneyFmt(pay, c)} · ` : ""}sinh hoạt/thuê nhà −${moneyFmt(cost, c)}`, tx: `payroll-${g.year}-${m + 1}`, cat: "lương & sinh hoạt" });
    const saved = saveSalary(g, pay, g.year * 365 + payday);
    if (saved) {
      g.ledger.push({
        day: gameDay(g), year: g.year, delta: -saved, balance: g.money,
        note: `Tự động gửi tiết kiệm tháng ${m + 1}/${g.year}`,
        tx: `savings-${g.year}-${m + 1}`, cat: "tiết kiệm",
      });
    }
    trimLedger(g);
    done.push(`tháng ${m + 1} ${pay ? `+${moneyFmt(pay, c)} lương, ` : ""}−${moneyFmt(cost, c)} sinh hoạt${saved ? `, gửi tiết kiệm ${moneyFmt(saved, c)}` : ""}`);
  }
  return done.length ? `💰 Kết toán ${done.join("; ")}.` : "";
}
