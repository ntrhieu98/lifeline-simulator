import { settleRoutines } from "./routines";
import { DATING, EDU, type Scenario } from "@/data/content";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import { MAIN_ACTION_DAYS } from "./actionMeta";
import { ageBlock } from "./ageRules";
import { eligible } from "./events";
import { log } from "./log";
import { countryOf } from "./lookup";
import { moneyFmt } from "./money";
import { genNpc } from "./npc";
import { pick } from "./random";
import { degreeTerms, freeTerms } from "./education";
import { applyFx, clamp } from "./stats";
import type { Game } from "./types";
import { actionFee, studyYearFull } from "./today";
import { NOT_ENOUGH_DAYS, spendAction } from "./time";

export type MainActionResult =
  | { kind: "refused"; notice: string }
  | { kind: "done"; notice: string }
  | { kind: "event"; scenario: Scenario; npcId: string }
  /** The caller picks a random event, and shows `emptyNotice` if none fits. */
  | { kind: "pickEvent"; prefer?: "dating"; emptyNotice: string };

/**
 * Runs a multi-day action on `g`, a clone the caller owns.
 * When the result is "refused", the caller must discard `g`.
 */
export function performMainAction(g: Game, id: string, rnd: () => number): MainActionResult {
  const c = countryOf(g.country);
  { // cổng vòng đời trung tâm: nút ẩn chưa đủ, resolver cũng từ chối
    const NEED: Record<string, Parameters<typeof ageBlock>[1]> = { study: "preschool", hustle: "work", invest: "invest", bar: "alcohol", dating: "dating", travel: "travel-solo", content: "social" };
    const need = NEED[id];
    const blocked = need ? ageBlock(g, need)
      : id === "ai" && g.age < 12 ? "Kỹ năng AI/lập trình mở từ 12 tuổi."
      : id === "beauty" && g.age < 13 ? "Chăm sóc ngoại hình kiểu người lớn mở từ 13 tuổi; trẻ em chỉ cần sạch sẽ, ngủ đủ và vui chơi."
      : id === "gym" && g.age < 6 ? "Trẻ 0–5 tuổi không tập tạ — vận động của bé là lẫy, bò, chạy nhảy và chơi cùng gia đình (ở Khám phá → Công viên, gia đình đưa đi)."
      : id === "club" && g.age < 10 ? "Hội nhóm sở thích mở từ 10 tuổi; trước đó là bạn lớp và gia đình."
      : id === "content" && g.age < 13 ? "Mạng xã hội/creator mở từ 13 tuổi, có kiểm soát của gia đình tới 18."
      : null;
    if (blocked) return { kind: "refused", notice: blocked };
  }
  if (id === "invest" && g.money < 800) return { kind: "refused", notice: "Chưa đủ tiền để đầu tư." };
  if (id === "study" && studyYearFull(g)) {
    return { kind: "refused", notice: "Năm nay đã học đủ hai kỳ. Sang năm bạn có thể học tiếp." };
  }
  if (!spendAction(g, MAIN_ACTION_DAYS[id] ?? 14)) return { kind: "refused", notice: NOT_ENOUGH_DAYS };
  settleRoutines(g);
  let msg = "";
  switch (id) {
    case "study": {
      if (g.age < 6) { applyFx(g, { smart: 4, happy: 4, social: 3 }); msg = "Một kỳ mầm non: chơi, vẽ, hát, ngủ trưa và học nói câu dài hơn. Không bài kiểm tra nào cả — đúng tuổi là vậy."; }
      else if (g.age < 18) { applyFx(g, { smart: 6, stress: 4 }); msg = g.age < 11 ? "Một năm tiểu học chăm chỉ: đọc viết, toán nền, cô giáo nhớ tên bạn." : g.age < 15 ? "Một năm THCS: môn học tách riêng, bạn bắt đầu biết mình mạnh ở đâu." : "Một năm THPT nghiêm túc — chọn ban, ôn thi, cánh cửa đại học gần dần."; }
      else if (g.edu >= 4) { applyFx(g, { smart: 5 }); msg = "Chứng chỉ chuyên sâu mới, kiến thức không bao giờ thừa."; }
      else {
        const slot = freeTerms(g)[0];
        if (slot) g.flags.push(slot);
        const terms = degreeTerms(g.edu + 1);
        g.eduProgress += 1; applyFx(g, { smart: 5, stress: 6, money: -actionFee(g, "study") });
        if (g.eduProgress >= terms) { g.edu += 1; g.eduProgress = 0; msg = `Tốt nghiệp sau ${terms} kỳ học thật! Học vấn của bạn giờ là: ${EDU[g.edu]}. Cánh cửa nghề nghiệp mở rộng hơn.`; applyFx(g, { happy: 10, fame: 4 }); }
        else msg = `Đang học lên ${EDU[g.edu + 1]} (kỳ ${g.eduProgress}/${terms}, tối đa 2 kỳ/năm). Học phí kỳ đã trừ.`;
      }
      break;
    }
    case "ai": applyFx(g, { smart: 6, stress: 3 }); if (g.career) g.career.perf = clamp(g.career.perf + 3); msg = "Bạn luyện AI agent, prompt và tự động hóa. Người ra lệnh cho máy khó bị máy thay thế."; break;
    case "gym": applyFx(g, { health: 7, looks: g.age < 18 ? 2 : 5, stress: -6, money: g.age < 18 ? 0 : -Math.round(500 * c.cost) });
      msg = g.age < 11 ? "Vài tuần vận động đúng tuổi: bơi, đá bóng sân trường, xe đạp có người lớn trông. Cao lên thấy rõ trên khung cửa."
        : g.age < 18 ? "Thể thao học đường đều đặn — kỹ thuật và sức bền, chưa tập tạ nặng kiểu người lớn. Gia đình lo phí câu lạc bộ."
        : "Vài tuần kỷ luật với tạ và đường chạy. Gương bắt đầu thân thiện hơn."; break;
    case "beauty": applyFx(g, { looks: 8, happy: 4, money: -Math.round(900 * c.cost) }); msg = "Tóc, da, trang phục — phiên bản chỉn chu nhất của bạn bước ra phố."; break;
    case "doctor": applyFx(g, { health: 9, stress: -4, money: -actionFee(g, "doctor") }); msg = g.age < 6 ? "Cha mẹ đưa bạn đi khám phát triển và tiêm chủng đúng lịch. Bạn khóc một chút, được một miếng dán hình gấu, và khỏe mạnh lớn lên." : g.age < 18 ? "Gia đình đưa đi khám định kỳ: mắt, răng, chiều cao — mọi thứ đúng mốc phát triển." : "Khám tổng quát, xử lý mọi chỉ số vàng trước khi chúng thành đỏ."; break;
    case "rest": applyFx(g, { stress: -16, happy: 7, health: 4 }); msg = g.age < 6 ? "Ngủ đủ giấc, ăn đúng bữa, được bế đi dạo mỗi chiều. Lớn lên là công việc toàn thời gian của bạn lúc này." : "Ngủ đủ, tắt thông báo, đi bộ không mục đích. Hệ thần kinh cảm ơn bạn."; break;
    case "family": applyFx(g, { social: 8, happy: 8, stress: -4 }); msg = "Cơm nhà, chuyện cũ, tiếng cười. Những người ở lại khi mọi thứ khác thay đổi."; break;
    case "hustle": { const m = Math.round((g.age < 18 ? 500 + g.stats.smart * 9 : 2500 + g.stats.smart * 55) * Math.pow(c.cost, 0.7)); const got = applyFx(g, { money: m, stress: 9 }).money ?? 0; msg = got > 0 ? `Việc làm thêm mang về ${moneyFmt(got, c)} — đổi bằng vài cuối tuần.${got < m ? " Ca sau trong ngày trả ít hơn vì mệt và hết việc tốt." : ""}` : "Hôm nay bạn đã vắt hết sức kiếm thêm — cơ thể không trả thêm nữa. Nghỉ, mai làm tiếp."; break; }
    case "invest": {
      const amt = Math.round(g.money * 0.3); const r = rnd();
      const gain = Math.round(amt * (r > 0.9 ? .28 + rnd() * .35 : r > 0.58 ? .04 + rnd() * .14 : r > 0.42 ? -.02 + rnd() * .05 : r > 0.12 ? -(0.05 + rnd() * .18) : -(0.25 + rnd() * .3))); // kỳ vọng ~+4%/năm, có năm đỏ thật — không phải máy in tiền
      applyFx(g, { moneyExact: gain, stress: gain < 0 ? 10 : 2, happy: gain > 0 ? 6 : -6 });
      msg = gain >= 0 ? `Danh mục tăng ${moneyFmt(gain, c)}. Thị trường hôm nay hiền.` : `Thị trường đỏ lửa: −${moneyFmt(-gain, c)}. Bài học về rủi ro, học phí thật.`;
      break;
    }
    case "content": {
      const viral = rnd() < 0.22 + g.stats.fame / 400;
      applyFx(g, viral ? { fame: 14, money: 3500, happy: 9, stress: 6 } : { fame: 4, money: 400, stress: 4 });
      msg = viral ? "Video của bạn viral! Follower, tài trợ và cả những bình luận bạn không nên đọc." : "Bạn đăng đều đặn. Kênh lớn chậm mà thật.";
      break;
    }
    case "travel": {
      applyFx(g, { happy: 13, social: 6, health: 3, money: -Math.round(2200 * Math.max(c.cost, 0.6)) });
      msg = `Một chuyến đi xa khỏi ${g.city}. Bạn về nhà với ảnh đẹp và cái đầu nhẹ hơn.`;
      if (g.age >= 18 && g.rating !== "safe" && rnd() < 0.45) {
        const s = DATING.find(x => x.id === "d07")!;
        if (eligible(g, s)) { const npc = genNpc(g, { country: pick(ALL_COUNTRIES.filter(x => x.code !== g.country && (x.cityCount ?? 0) > 0)).code }); g.rels.push(npc); log(g, msg); return { kind: "event", scenario: s, npcId: npc.id }; }
      }
      break;
    }
    case "bar": {
      applyFx(g, { happy: 8, social: 8, health: -3, money: -Math.round(350 * c.cost) });
      msg = "Một đêm thành phố đúng nghĩa: nhạc, bạn bè và những gương mặt mới.";
      if (g.rating !== "safe" && rnd() < 0.6) { const npc = genNpc(g); g.rels.push(npc); msg += ` Bạn trao đổi số với ${npc.name}, ${npc.job}.`; }
      break;
    }
    case "club": {
      applyFx(g, { happy: 8, social: 9, health: 4 });
      msg = "Câu lạc bộ chạy bộ / nhiếp ảnh / sách — cộng đồng thật ngoài màn hình.";
      if (g.age >= 18 && g.rating !== "safe" && rnd() < 0.55) { const npc = genNpc(g); npc.compat = clamp(npc.compat + 18); g.rels.push(npc); msg += ` ${npc.name} luôn ở lại sau cùng với bạn.`; }
      break;
    }
    case "dating": {
      log(g, "Bạn mở dating app và bước vào thị trường tình yêu 2026.", "love");
      return { kind: "pickEvent", prefer: "dating", emptyNotice: "Chưa có kịch bản hẹn hò phù hợp lúc này." };
    }
    case "event": return { kind: "pickEvent", emptyNotice: "Năm nay yên ả lạ thường." };
  }
  log(g, msg);
  return { kind: "done", notice: msg };
}
