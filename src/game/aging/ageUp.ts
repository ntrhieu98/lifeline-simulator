import { gameDay } from "@/game/calendar";
import { diffOf } from "@/game/difficulty";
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
  g.age += 1; g.year += 1; g.actionsLeft = diffOf(g).actions;
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };   // 01/01 của năm mới; lịch game gốc 01/01/2026
  settleAssets(g, notes);
  ageSurroundings(g, notes);
  passSchoolMilestones(g, notes);
  settleCareer(g, notes);
  settleLivingCosts(g, notes);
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
    g.ledger = g.ledger.slice(-300);
  }
  return notes;
}
