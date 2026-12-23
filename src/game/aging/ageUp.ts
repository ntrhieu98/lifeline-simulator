import { trimLedger } from "@/game/monthlyBudget";
import { saveSalary } from "@/game/weeklyPlan";
import { moneyFmt } from "@/game/money";
import { countryOf } from "@/game/lookup";
import { settleRoutines } from "@/game/routines";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { ensureExtra } from "@/game/save";
import type { Game } from "@/game/types";
import { settleAssets } from "./assets";
import { ageBody, applyUpbringing, progressIllness, serveSentence } from "./health";
import { settleCareer, settleLivingCosts } from "./income";
import { checkMortality } from "./mortality";
import { ageFamilyTree, driftPartner, receiveMessages } from "./people";
import { ageSurroundings, passSchoolMilestones } from "./surroundings";

/** Sang năm mới. Thứ tự các bước là một phần của luật: bước sau đọc kết quả bước trước. */
export function ageUp(g: Game): string[] {
  const notes: string[] = [];
  const moneyBeforeYear = g.money, debtBeforeYear = g.bank?.debt ?? 0;
  const sessions = settleRoutines(g, true);
  if (sessions) notes.push(`Lịch sinh hoạt · Hoàn thành thêm ${sessions} buổi trước khi sang năm.`);
  if (g.business) {
    const balance = moneyFmt(g.business.cash, countryOf(g.country));
    notes.push(`Kinh doanh riêng · ${g.business.branches} cơ sở, ${g.business.staff} nhân viên. Quỹ cuối năm ${balance}.`);
  }
  g.age += 1;
  g.year += 1;
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };   // 01/01 của năm mới; lịch game gốc 01/01/2026
  g.energyDay = undefined;
  settleAssets(g, notes);
  ageSurroundings(g, notes);
  passSchoolMilestones(g, notes);
  const salaryDue = settleCareer(g, notes);
  settleLivingCosts(g, notes);
  const saved = saveSalary(g, salaryDue, g.year * 365 - 1);
  if (saved) notes.push(`Tự động gửi tiết kiệm ${moneyFmt(saved, countryOf(g.country))} từ phần lương cuối năm.`);
  serveSentence(g, notes);
  progressIllness(g, notes);
  applyUpbringing(g, notes);
  ageBody(g, notes);
  driftPartner(g, notes);
  checkMortality(g, notes);
  ensureExtra(g);
  ageFamilyTree(g, notes);
  notes.forEach(n => log(g, n, "year"));
  receiveMessages(g, notes);
  g.yearly = [...(g.yearly ?? []).filter(y => y.year !== g.year), { year: g.year, age: g.age, money: g.money, health: g.stats.health, happy: g.stats.happy, fame: g.stats.fame, city: g.city }].slice(-140);
  // Sổ cái theo năm: lương, sinh hoạt, thuế, lãi/nợ, cho thuê, cấp dưỡng,
  // cấp cứu, thừa kế — gộp thành một dòng đối chiếu được với số dư.
  if (g.money !== moneyBeforeYear) {
    g.ledger ??= [];
    g.ledger.push({ day: gameDay(g), year: g.year, delta: g.money - moneyBeforeYear, balance: g.money,
      note: `Kết toán năm ${g.year}: lương/sinh hoạt/thuế/cho thuê/lãi${(g.bank?.debt ?? 0) !== debtBeforeYear ? ` · nợ ${debtBeforeYear.toLocaleString("vi-VN")} → ${(g.bank?.debt ?? 0).toLocaleString("vi-VN")} USD` : ""}` });
    trimLedger(g);
  }
  return notes;
}
