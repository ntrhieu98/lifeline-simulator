import { LEVELS } from "@/data/content";
import { DIFFICULTIES, diffOf } from "@/game/difficulty";
import { careerOf, countryOf } from "@/game/lookup";
import { livingOf, moneyFmt, salaryOf } from "@/game/money";
import { ri } from "@/game/random";
import { clamp } from "@/game/stats";
import type { Game } from "@/game/types";

/** Lương cả năm trừ phần đã nhận theo tháng, burnout, sa thải, thăng chức, lương hưu. */
export function settleCareer(g: Game, notes: string[], rnd: () => number = Math.random): number {
  let salaryDue = 0;
  const c = countryOf(g.country);
  if (g.career) {
    const j = careerOf(g.career.id)!;
    g.career.years += 1;
    const D = diffOf(g);
    let salary = salaryOf(g);
    if (g.age < 18) salary = Math.round(salary * .22); // việc làm thêm hợp lệ: trần giờ, ngoài giờ học, không phải lương toàn thời gian
    // thu nhập biến động thật: gig/creator/kinh doanh không phải máy in tiền
    if (j.kind === "gig" || j.kind === "creator" || j.kind === "biz" || j.kind === "freelance" || j.kind === "art") {
      const swing = 0.45 + rnd() * 1.05 + (g.career.perf - 55) / 160 + D.luck;
      salary = Math.round(salary * Math.max(0.18, swing));
      const hidden = Math.round(salary * (j.kind === "biz" ? 0.34 : j.kind === "creator" ? 0.18 : 0.14)); // chi phí ẩn: nền tảng, vận hành, xăng xe, hoàn hàng
      salary -= hidden;
      notes.push(`Thu nhập ${j.name} biến động theo thị trường/thuật toán; chi phí ẩn (phí nền tảng, vận hành, hoàn hàng, đi lại) −${moneyFmt(hidden, c)}.`);
    }
    const tax = Math.round(Math.max(0, salary) * D.tax);
    const netAnnual = Math.max(0, salary - tax);
    const hasYearPaid = g.yearPaid?.year === g.year - 1;
    const settledMonths = hasYearPaid ? g.yearPaid!.months.length : 0;
    const paidMonthly = hasYearPaid ? g.yearPaid!.salary : 0;
    const unpaidMonths = Math.max(0, 12 - settledMonths);
    // Prorate only remaining unpaid months so late-year hires never earn a full year
    // and switching to a lower-paid job never claws back previously earned pay.
    const due = hasYearPaid ? Math.round(netAnnual * unpaidMonths / 12) : netAnnual;
    g.money += due;
    salaryDue = due;
    notes.push(`${j.name} (${LEVELS[g.career.level]}): +${moneyFmt(due, c)} sau thuế ${Math.round(D.tax * 100)}% (${DIFFICULTIES[g.difficulty ?? "thuong"].label})${paidMonthly ? ` — ${moneyFmt(paidMonthly, c)} đã nhận theo kỳ lương tháng (${settledMonths}/12 tháng), nay chỉ bù ${unpaidMonths}/12 tháng còn lại` : ""}.`);
    g.burnout = clamp((g.burnout ?? 20) + Math.round((j.burnout - 58) / 4 * D.stress) + (g.stats.stress > 75 ? 8 : -4));
    if ((g.burnout ?? 0) > 78) notes.push(`⚠ Burnout ${g.burnout}/100: hiệu suất và sức khỏe sẽ tụt nếu không nghỉ/thư giãn sớm. Đây là cảnh báo trước, không phải án phạt bất ngờ.`);
    if ((g.burnout ?? 0) > 88) { g.career.perf = clamp(g.career.perf - 14); g.stats.health = clamp(g.stats.health - 6); }
    g.stats.stress = clamp(g.stats.stress + Math.round((j.burnout - 55) / 6) + ri(-3, 3));
    g.career.perf = clamp(g.career.perf + ri(-8, 9) + (g.stats.smart > 70 ? 4 : 0) - (g.stats.stress > 80 ? 8 : 0));
    if (j.fame > 55) g.stats.fame = clamp(g.stats.fame + ri(-2, 7));
    const layoffP = ((100 - j.stability) / 900 + (g.year >= 2028 ? j.aiRisk / 1100 : 0) + (g.career.perf < 35 ? 0.14 : 0)) * diffOf(g).layoff;
    if (rnd() < layoffP) {
      notes.push(j.aiRisk > 38 && rnd() > 0.4
        ? `Công ty tái cấu trúc vì AI — vị trí ${j.name} của bạn bị cắt. Bạn cần hướng đi mới.`
        : `Bạn bị sa thải khỏi vị trí ${j.name}. Một năm khó khăn bắt đầu.`);
      g.career = null; g.stats.stress = clamp(g.stats.stress + 16); g.stats.happy = clamp(g.stats.happy - 10);
    } else if (g.career && g.career.perf > 72 && g.career.level < 5 && rnd() < 0.55) {
      g.career.level += 1; g.career.perf = 58;
      notes.push(`Thăng tiến! Bạn lên ${LEVELS[g.career.level]} — lương mới ${moneyFmt(salaryOf(g), c)}/năm.`);
      g.stats.happy = clamp(g.stats.happy + 9);
    }
  }

  if (g.age >= 62 && !g.career) { // lương hưu từ lịch sử đóng góp, không cố định giàu
    const years = (g.jobHistory?.length ?? 0) * 6 + (g.flags.includes("worked-long") ? 20 : g.age >= 62 && g.edu >= 1 ? 14 : 6);
    const pension = Math.round(Math.min(16000, 900 + years * 260 * Math.pow(c.cost, .7) + g.edu * 700) * Math.pow(1.02, g.year - 2026));
    g.money += pension;
    notes.push(`Lương hưu/trợ cấp năm nay: +${moneyFmt(pension, c)} (tính từ khoảng ${years} năm đóng góp và học vấn — làm tiếp bán thời gian vẫn được nếu đủ sức).`);
  }
  if (g.career && g.career.years >= 15 && !g.flags.includes("worked-long")) g.flags.push("worked-long");
  return salaryDue;
}

/** Chi phí sống cả năm, phá sản và áp lực theo tuổi. */
export function settleLivingCosts(g: Game, notes: string[]): void {
  const c = countryOf(g.country);
  if (g.age >= 18) {
    const living = Math.max(0, livingOf(g) - (g.yearPaid?.year === g.year - 1 ? g.yearPaid.living : 0));
    g.money -= living;
    notes.push(`Chi phí sống ở ${g.city}: −${moneyFmt(living, c)}${g.children ? ` (gồm ${g.children} con)` : ""}.`);
    if (g.money < -35000) { // đời thật có đáy: thanh lý tiết kiệm + cổ phiếu trước khi xóa nợ
      let liquidated = 0;
      if (g.bank && g.bank.savings > 0) {
        liquidated += g.bank.savings;
        g.money += g.bank.savings;
        g.bank.savings = 0;
      }
      if (g.portfolio) {
        const portVal = Math.round(Object.values(g.portfolio).reduce((s, h) => s + Math.max(0, h.shares * h.avg), 0));
        if (portVal > 0) {
          liquidated += portVal;
          g.money += portVal;
        }
        g.portfolio = {};
      }
      if (g.money < -35000) {
        const wiped = -g.money - 12000; g.money = -12000; g.assets = g.assets.filter(a => !/ô tô|căn hộ|nhà/i.test(a));
        g.creditScore = 18; if (g.bank) { g.bank.debt = Math.round(g.bank.debt * .35); g.bank.credit = 380; }
        notes.push(`⚠ Tái cấu trúc nợ/phá sản cá nhân: ${liquidated ? `đã thanh lý ${moneyFmt(liquidated, c)} tiết kiệm/cổ phiếu để trừ nợ, ` : ""}${moneyFmt(wiped, c)} nợ không trả nổi được xử lý qua tòa, tài sản lớn bị thanh lý, điểm tín dụng về đáy nhiều năm. Trợ cấp và gia đình đỡ mức sống tối thiểu — bạn bắt đầu lại từ số âm nhỏ, không phải vực sâu vô hạn.`);
      } else {
        notes.push(`⚠ Thanh lý tiết kiệm/cổ phiếu (${moneyFmt(liquidated, c)}) để thoát phá sản sát nút.`);
      }
    }
    if (g.money < 0) { g.stats.stress = clamp(g.stats.stress + 10); g.creditScore = clamp((g.creditScore ?? 70) - 9); notes.push(`⚠ Âm tiền ${moneyFmt(-g.money, c)}: điểm tín dụng ${g.creditScore}/100. Đường phục hồi: việc kiếm tiền nhanh, bán tài sản, cắt chi phí, vay ngân hàng có kế hoạch.`); }
    else g.creditScore = clamp((g.creditScore ?? 70) + 3);
    // áp lực theo giai đoạn đời (có cảnh báo, có cách đỡ)
    if (g.age === 19) notes.push("Giai đoạn sinh viên: học phí + thuê trọ + việc làm thêm. Kỹ năng sớm là đòn bẩy lớn nhất.");
    if (g.age === 30) notes.push("Tuổi 30: cạnh tranh AI và giá nhà cùng lúc. Chứng chỉ + quan hệ nghề quyết định bạn ở phía nào.");
    if (g.age === 45) notes.push("Trung niên: cha mẹ già, con lớn, cơ thể đòi nợ những năm thức khuya. Khám định kỳ từ giờ là rẻ nhất.");
    if (g.age === 65) notes.push("Cao tuổi: chi phí chăm sóc tăng, thu nhập giảm. Bảo hiểm và tiết kiệm trước đó giờ mới thấy giá trị.");
  }
}
