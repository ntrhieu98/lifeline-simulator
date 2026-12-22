import { diffOf } from "@/game/difficulty";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { mainRel } from "@/game/relationships";
import { clamp } from "@/game/stats";
import type { Game } from "@/game/types";

/** Nguy cơ tử vong của nhân vật và người quen. */
export function checkMortality(g: Game, notes: string[], rnd: () => number = Math.random): void {
  const c = countryOf(g.country);
  // Tử vong theo hoàn cảnh + 6 trụ cột: chỉ kích hoạt khi khớp trạng thái,
  // luôn có dấu hiệu/cảnh báo trước (trừ tuổi rất cao), NPC/bảo hiểm/tiền
  // cứu được, sống sót có di chứng và khoảng lặng hồi phục. Không chết vô cớ.
  {
    const d = diffOf(g);
    const sick = (g.medical?.conditions ?? []).sort((a, b) => b.sev - a.sev)[0];
    const risks: { p: number; cause: string; warn: string }[] = [];
    if (g.age > 62) risks.push({ p: (g.age - 62) / 240 + (100 - g.stats.health) / 800, cause: g.age >= 85 ? "ra đi thanh thản trong giấc ngủ vì tuổi già" : "suy yếu tuổi già sau thời gian dài", warn: "Cơ thể chậm lại rõ rệt: leo cầu thang phải nghỉ, bác sĩ dặn khám định kỳ và đừng ở một mình quá lâu." });
    if (sick && sick.sev > 62 && ["tim","huyet-ap","tieu-duong","beo-phi"].includes(sick.id)) risks.push({ p: (sick.sev - 55) / 260 * d.disease, cause: `${sick.name.toLowerCase()} tiến triển nặng vì điều trị quá muộn`, warn: `${sick.name} đã ở mức ${sick.sev}/100 — bác sĩ cảnh báo nguy cơ biến chứng thật. Bệnh viện ngay là cách rẻ nhất để sống.` });
    if (g.stats.health < 22) risks.push({ p: .05 * d.disease, cause: "suy kiệt sức khỏe kéo dài", warn: "Sức khỏe chạm đáy: choáng, sụt cân, người thân bắt đầu lo thật sự." });
    if ((g.burnout ?? 0) > 82 && g.stats.stress > 78) risks.push({ p: .05 * d.stress, cause: "biến cố tim mạch vì quá sức và burnout kéo dài", warn: "Đau ngực thoáng qua trong cuộc họp. Đồng nghiệp ép bạn đi khám; cơ thể đang gửi hóa đơn." });
    if ((g.crime?.heat ?? 0) > 65 || (g.crime?.prisonYears ?? 0) > 0) risks.push({ p: .045 * d.heat, cause: "bạo lực trong thế giới mặt tối", warn: "Có người theo dõi bạn hai ngày nay. Dấu vết điều tra và kẻ thù đều đang nóng." });
    if (g.age >= 18 && g.career && ["canh-sat","quan-nhan","cuu-hoa","vo-si","phi-cong"].includes(g.career.id)) risks.push({ p: .012 * d.disease, cause: "tai nạn nghề nghiệp nguy hiểm", warn: "Một ca làm suýt xảy ra chuyện. Huấn luyện an toàn không còn là thủ tục." });
    if (g.age >= 16) risks.push({ p: .004 * d.disease * (g.stats.stress > 80 ? 2 : 1), cause: "tai nạn giao thông", warn: "Bạn suýt ngủ gật trên đường về. Một giây chậm hơn là khác hẳn." });
    if (g.money < -20000 && (g.crime?.gambled ?? 0) > 3) risks.push({ p: .02 * d.heat, cause: "xung đột nợ nần cờ bạc leo thang", warn: "Chủ nợ không nhắn tin lịch sự nữa. Tái cấu trúc nợ hoặc hoàn lương ngay." });
    const top = risks.sort((a, b) => b.p - a.p)[0];
    // Future sentinel in perilWarned marks recovery years after an emergency rescue.
    const inRecovery = g.perilWarned !== undefined && g.year <= g.perilWarned;
    if (top && top.p > .012 && !inRecovery) {
      // nhịp vi mô → cảnh báo: năm này chỉ cảnh báo, người chơi có cửa phòng ngừa
      if (g.perilWarned === undefined || g.year - g.perilWarned > 1) { notes.push(`⚠ Dấu hiệu nguy hiểm: ${top.warn}`); g.perilWarned = g.year; }
      else if (rnd() < top.p) {
        const rescuer = mainRel(g);
        const saveP = .38 + (rescuer && rescuer.stage >= 2 ? .18 : 0) + (g.medical?.insured || g.bank?.insured ? .14 : 0) + (g.money > 20000 ? .12 : 0) + g.stats.health / 500 - (d.disease - 1) * .06;
        if (rnd() < saveP && g.age < 92) {
          const cost = g.medical?.insured ? 1800 : 14000;
          g.money -= cost; g.stats.health = clamp(g.stats.health - 18); g.stats.stress = clamp(g.stats.stress + 10); g.burnout = clamp((g.burnout ?? 20) - 25);
          notes.push(`NGUY KỊCH: cấp cứu trong đêm vì ${top.cause}. ${rescuer ? `${rescuer.name} là người gọi cấp cứu và ở lại hành lang bệnh viện.` : "Hàng xóm phát hiện kịp thời."} Bạn sống sót với di chứng, chi phí ${moneyFmt(cost, c)}${g.medical?.insured ? " (bảo hiểm đỡ phần lớn)" : ""}. Một khoảng lặng hồi phục bắt đầu — đời thường bỗng quý lạ.`);
          g.perilWarned = g.year + 1; // Story Director: skip next year before warning can trigger again
        } else {
          g.alive = false; g.cause = top.cause;
          notes.push(`Bạn qua đời ở ${g.city}, ${g.age} tuổi — nguyên nhân: ${top.cause}. Những dấu hiệu đã xuất hiện từ trước; ${rescuer ? `${rescuer.name} ở bên những giờ cuối.` : "gia đình nhận tin trong đêm."}`);
        }
      }
    } else if (g.age >= 102) { g.alive = false; g.cause = "ra đi thanh thản ở tuổi thượng thọ"; notes.push(`Bạn ${g.cause}, ${g.age} tuổi.`); }
    // NPC cũng già và mất theo hoàn cảnh, có tín hiệu trước
    for (const r of g.rels.filter(x => !x.ex && !x.endReason)) {
      if (r.age > 78 && rnd() < (r.age - 76) / 160) {
        r.ex = true; r.endReason = "deceased"; r.deceasedYear = g.year;
        r.note = `Qua đời năm ${g.year} vì tuổi già`;
        notes.push(`${r.name} qua đời ở tuổi ${r.age} sau thời gian yếu dần. Tang lễ nhỏ, nhiều câu chuyện cũ được kể lại.`);
        g.stats.happy = clamp(g.stats.happy - 12);
      }
    }
  }
}
