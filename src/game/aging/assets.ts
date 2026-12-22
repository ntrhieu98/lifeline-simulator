import { clamp } from "@/game/stats";
import type { Game } from "@/game/types";

/** Tài sản và nghĩa vụ tiền bạc: cấp dưỡng, nhà cho thuê, ngân hàng, cổ tức, thú cưng. */
export function settleAssets(g: Game, notes: string[]): void {
  if (g.custody && g.children > 0) { g.money -= g.custody.supportPerYear; notes.push(`Cấp dưỡng nuôi con năm nay: −${g.custody.supportPerYear.toLocaleString("vi-VN")} USD (${g.custody.arrangement.toLowerCase()}).`); }
  for (const pr of g.properties ?? []) {
    pr.condition = Math.max(20, pr.condition - 3);
    const swing = 1 + (Math.random() * .16 - .055) + (pr.condition < 45 ? -.02 : 0); // thị trường BĐS có năm xuống thật, nhà xuống cấp mất giá
    pr.price = Math.round(pr.price * swing);
    const upkeep = Math.round(pr.price * .008); g.money -= upkeep; // thuế nhà đất + bảo hiểm + bảo trì nền
    if (pr.tenant) {
      const net = Math.round(pr.rentYr * .82); g.money += net; // trừ thuế thuê 10% + bảo trì/phí quản lý
      pr.leaseYears = (pr.leaseYears ?? 1) - 1;
      notes.push(`Cho thuê ${pr.name}: +${net.toLocaleString("vi-VN")} USD ròng (khách ${pr.tenant}).`);
      if (pr.leaseYears <= 0) { notes.push(`Hợp đồng thuê ${pr.name} hết hạn — nhà trống, cần tìm khách mới.`); pr.tenant = undefined; }
    }
  }
  if (g.pregnancy) notes.push(`Thai kỳ cùng ${g.pregnancy.npcName} đã tới kỳ sinh — mở Quan hệ → Gia đình & con cái để vào viện.`);
  if (g.crime && g.crime.prisonYears > 0) g.career = null; // đang thụ án: không lương ngoài
  if (g.bank) {
    const interest = Math.round(g.bank.savings * 0.045);
    g.bank.savings += interest;
    if (g.bank.debt > 0) {
      g.bank.debt = Math.round(g.bank.debt * 1.11);
      const due = Math.min(g.bank.debt, Math.max(0, Math.round(g.bank.debt * .14))); // trả góp tối thiểu 14%/năm
      const paid = Math.min(due, Math.max(0, g.money));
      g.money -= paid; g.bank.debt -= paid;
      if (paid < due) { g.creditScore = clamp((g.creditScore ?? 70) - 14); g.bank.credit = Math.max(300, g.bank.credit - 60); notes.push(`⚠ Không đủ tiền trả góp tối thiểu (${due.toLocaleString("vi-VN")} USD): điểm tín dụng tụt, lãi phạt tích lũy. Bán tài sản/tăng thu nhập/tái cấu trúc nợ là đường ra.`); }
      else if (due > 50) notes.push(`Trả góp nợ năm nay: −${due.toLocaleString("vi-VN")} USD, còn nợ ${g.bank.debt.toLocaleString("vi-VN")} USD.`);
    }
    if (g.bank.insured) g.money -= 1800;
    if (interest > 50) notes.push(`Tiết kiệm sinh lãi ${interest.toLocaleString("vi-VN")} USD trong năm.`);
  }
  const DIV: Record<string, number> = { AUR: .006, SAK: .032, MED: .018, GRN: .012, ETF: .016, BOND: .045 };
  const div = Object.entries(g.portfolio ?? {}).reduce((s, [id, h]) => s + (DIV[id] ?? 0) * h.avg * h.shares, 0);
  if (div > 30) { g.money += Math.round(div); notes.push(`Cổ tức/lãi trái phiếu năm nay: ${Math.round(div).toLocaleString("vi-VN")} USD chảy vào tài khoản.`); }
  if (g.pet) {
    g.pet.age += 1;
    if (g.pet.age > 14 && Math.random() < 0.35) {
      notes.push(`${g.pet.name} qua đời vì tuổi già sau ${g.pet.age} năm bên bạn. Bạn chôn bạn ấy dưới gốc cây và khóc thật lâu.`);
      g.pet = null; g.stats.happy = clamp(g.stats.happy - 12);
    }
  }
}
