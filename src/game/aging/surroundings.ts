import { ageRulesOf, DOC_MILESTONES } from "@/game/ageRules";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import { clamp } from "@/game/stats";
import type { Game } from "@/game/types";
import { ageNpcNetwork } from "./npcNetwork";

/** Giấy tờ đến tuổi, người quen, đồ đạc và nhà cửa già đi một năm. */
export function ageSurroundings(g: Game, notes: string[]): void {
  const c = countryOf(g.country);
  { // đến mốc tuổi giấy tờ của quốc gia: thông báo đi làm thủ tục
    const r = ageRulesOf(g.country, g.female);
    for (const [k, label] of DOC_MILESTONES)
      if (g.age === r[k]) notes.push(`Đủ ${g.age} tuổi tại ${c.name}: từ nay được đăng ký/cấp ${label}. Vào Thêm → Hồ sơ / Giấy tờ để làm thủ tục.`);
  }
  ageNpcNetwork(g, notes);
  // vật phẩm/nhà xuống cấp thật theo năm
  (g.inventory ?? []).forEach(it => {
    it.condition = clamp(it.condition - ri(4, 9));
    if (it.km !== undefined && it.plate) it.km += ri(6000, 16000);
    if (it.battery !== undefined && !it.plate) it.battery = clamp(it.battery - ri(4, 8));
    if (it.condition < 35) notes.push(`${it.name} đang xuống cấp (${it.condition}%) — đến lúc bảo dưỡng hoặc thay mới.`);
  });
  if (g.home) {
    g.home.condition = clamp(g.home.condition - ri(2, 5));
    if (Math.random() < 0.12) {
      const issue = pick(["rò nước phòng tắm", "hỏng điều hòa", "nứt tường phòng khách", "chập điện bếp", "thấm sân thượng"]);
      g.home.condition = clamp(g.home.condition - 9);
      notes.push(`Nhà gặp sự cố: ${issue}. Vào "Nhà của tôi" để sửa chữa trước khi nặng thêm.`);
    }
  }
}

/** Mốc trường lớp và phát triển của trẻ. */
export function passSchoolMilestones(g: Game, notes: string[]): void {
  { // mốc trường lớp đúng vòng đời, không mốc nào đến sớm
    const MILE: Record<number, string> = { 1: "Bạn tròn một tuổi: những bước đi đầu, ăn dặm, khám phát triển và tiêm chủng theo lịch — mọi thứ qua vòng tay gia đình.",
      2: "Hai tuổi: chập chững nói câu ngắn, có thể đi nhà trẻ nếu gia đình chọn. Chưa trường lớp, chưa điện thoại, chưa tiền riêng.",
      3: "Ba tuổi: bắt đầu mầm non — chơi, ngủ trưa, bạn đầu tiên. Cha mẹ đưa đón mỗi ngày.",
      6: "Bạn vào lớp một: cặp sách to hơn người, cô giáo chủ nhiệm và những người bạn cùng lớp đầu đời.",
      11: "Bạn lên THCS: môn học tách riêng, bạn bè quan trọng dần, điện thoại (nếu có) vẫn dưới mắt gia đình.",
      15: "Bạn vào THPT: chọn ban, định hướng nghề, có thể làm thêm nhẹ hợp pháp ngoài giờ học.",
      18: "Mười tám tuổi: quyền người lớn mở theo luật nơi bạn sống — nhưng bằng cấp, nhà, xe và lương cao vẫn phải tự xây bằng thời gian thật." };
    if (MILE[g.age]) notes.push(MILE[g.age]!);
  }
  if (g.age === 18 && g.edu < 1) { g.edu = 1; notes.push("Bạn tốt nghiệp THPT. Thế giới người lớn mở ra — nghề nghiệp, tiền nhà và những cuộc hẹn."); }
  if (g.age < 18) {
    g.stats.smart = clamp(g.stats.smart + ri(1, 4));
    g.stats.health = clamp(g.stats.health + ri(-2, 3));
    g.stats.happy = clamp(g.stats.happy + ri(-4, 5));
  }
}
