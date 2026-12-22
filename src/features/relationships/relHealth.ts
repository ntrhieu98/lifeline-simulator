import { gameDay } from "@/game/calendar";
import type { Game, Npc } from "@/game/types";

/** Sức khỏe một mối quan hệ từ số thật: tin tưởng/thân mật/cam kết trừ
    ghen, giận ngầm và bỏ bê. Dùng chung cho thẻ, hàng đợi chăm sóc. */
export function relHealth(g: Game, r: Npc): { score: number; label: string; next: string; urgency: number } {
  const today = gameDay(g);
  const silent = r.lastContact !== undefined && r.lastContact > 10000 ? today - r.lastContact : 0;
  const score = Math.max(0, Math.min(100, Math.round(
    r.trust * .34 + r.intimacy * .22 + r.attraction * .16 + r.commit * .18 + r.compat * .10
    - r.jealousy * .16 - (r.resentment ?? 0) * .22 - Math.min(18, silent / 6))));
  const label = score >= 72 ? "Khỏe, đang nở" : score >= 55 ? "Ổn định" : score >= 40 ? "Cần chăm" : "Đang rạn";
  const next = r.ex ? "Đã khép lại — giữ khoảng cách tử tế"
    : (r.resentment ?? 0) > 55 ? "Họ đang giận ngầm: mở hồ sơ, xin lỗi/làm hòa trước khi rủ đi chơi"
    : r.jealousy > 60 ? "Ghen đang cao: một cuộc nói chuyện rõ ràng về ranh giới và thời gian cho nhau"
    : silent >= 45 ? `${silent} ngày chưa liên lạc: một tin nhắn thật, nhắc đúng ký ức chung`
    : r.kind === "bạn" ? (r.trust >= 65 ? "Bạn thân: rủ đi chơi nhóm hoặc giới thiệu vòng bạn mới" : "Xây tin tưởng bằng việc nhỏ và giữ lời")
    : r.kind === "công việc" ? "Đối tác: một lần hợp tác/giới thiệu cơ hội sẽ nâng quan hệ nghề"
    : r.stage <= 1 ? (r.attraction > 64 && r.trust > 48 ? "Đủ sức hút + tin tưởng để hẹn hò thật (mở hồ sơ)" : `Cần sức hút >64 (hiện ${r.attraction}) và tin tưởng >48 (hiện ${r.trust}) để tiến xa hơn`)
    : r.stage === 2 ? (r.attraction + r.trust > 96 ? "Đủ điều kiện ngỏ lời chính thức trong hồ sơ" : `Chính thức cần sức hút + tin tưởng >96 (hiện ${r.attraction + r.trust})`)
    : r.stage === 3 ? (r.trust > 50 ? "Tin tưởng đủ để bàn sống chung / giới thiệu gia đình" : `Sống chung cần tin tưởng >50 (hiện ${r.trust})`)
    : r.stage === 4 ? "Sống chung: cầu hôn cần nhẫn ở Shopping + cam kết; hoặc bàn kế hoạch con cái"
    : "Hôn nhân: giữ lửa bằng kỷ niệm, chia sẻ tài chính và thời gian thật";
  const urgency = (100 - score) + (r.stage >= 3 ? 18 : r.stage >= 2 ? 10 : 0) + Math.min(20, silent / 5);
  return { score, label, next, urgency };
}
