import { EDU, type Career } from "@/data/content";
import { certOf, skillOf, xpNeed } from "@/data/lifeData";
import { ageRulesOf } from "@/game/ageRules";
import { careerOf, countryOf } from "@/game/lookup";
import type { Game } from "@/game/types";

export const ICON_OF: Record<string, string> = { "Công nghệ": "cpu", "Sáng tạo": "camera", "Thương mại": "shop", "Tự do": "laptop", "Gig work": "car", "Kỹ thuật": "tool", "Y tế": "med", "Tài chính": "coins", "Khởi nghiệp": "crown", "Giáo dục": "edu", "Chuyên nghiệp": "scale", "Nhà nước": "bank", "Thể thao": "trophy", "Nghệ thuật": "mic", "Dịch vụ": "coffee", "Nông nghiệp": "leaf" };

/** Cổng thăng chức qua nhiệm vụ/training: đủ 100% XP + hiệu suất ≥58 +
    kỹ năng đạt ngưỡng bậc. Lộ trình thứ hai là đánh giá kỳ (CareerDeep):
    tổng KPI/hiệu suất ≥76, XP ≥60%, kỹ năng đạt ngưỡng và không thua xa
    đối thủ cùng cấp — hai lộ trình đều ghi rõ điều kiện trên màn hình.
    Trả null khi đủ điều kiện, ngược lại là lý do còn thiếu cụ thể. */
export function promotionBlock(g: Game): string | null {
  if (!g.career) return "Chưa có nghề.";
  const job = careerOf(g.career.id);
  if (g.career.level >= 5) return "Đã ở đỉnh nghề.";
  if ((g.career.xp ?? 0) < xpNeed(g.career.level)) return `còn ${xpNeed(g.career.level) - (g.career.xp ?? 0)} XP`;
  if (g.career.perf < 58) return `hiệu suất ${g.career.perf}/58`;
  if (job?.skill) {
    const need = 30 + g.career.level * 10, have = g.skills?.[job.skill] ?? 0;
    if (have < need) return `${skillOf(job.skill)?.name} ${have}/${need} — học ở Kỹ năng hoặc training`;
  }
  if ((g.burnout ?? 20) > 85) return `burnout ${g.burnout}/85 — nghỉ ngơi trước khi nhận vị trí nặng hơn`;
  return null;
}

export function jobBlock(g: Game, j: Career): string | null {
  const rules = ageRulesOf(g.country, g.female);
  const minAge = Math.max(j.minAge ?? rules.work, j.kind === "gig" ? rules.work : 18);
  if (g.crime && g.crime.prisonYears > 0) return "Đang thụ án — nghề ngoài khóa tới khi mãn hạn. Học nghề trong trại vẫn tính.";
  if (g.age < minAge) return `Mở từ ${minAge} tuổi tại ${countryOf(g.country).name} (hiện ${g.age}). ${g.age === 0 ? "Sơ sinh chưa có nghề — đúng như đời thật." : "Giờ hãy học kỹ năng để vào nghề mạnh hơn."}`;
  if (g.edu < j.edu) return `Cần ${EDU[j.edu]} (hiện: ${EDU[g.edu]}). Lộ trình: Khám phá → Trường/Đại học hoặc hành động Học lên, rồi quay lại.`;
  if (j.cert && !(g.certs ?? []).includes(j.cert)) {
    const ct = certOf(j.cert);
    return `Cần ${ct?.name ?? j.cert} — học ở ${ct?.where}, ${ct?.time}. Xem mục Chứng chỉ bên dưới.`;
  }
  if (/shipper|driver|tai-xe|phi-cong/.test(j.id)) {
    const need = j.id === "phi-cong" ? 21 : /shipper/.test(j.id) ? rules.moto : rules.car;
    if (g.age < need) return `${j.name} cần đủ ${need} tuổi và bằng lái thật — có tiền mua xe cũng không bỏ qua bằng.`;
    if (!(g.docs?.license || g.bank?.license)) return `${j.name} cần bằng lái đã thi đậu (Hồ sơ giấy tờ / Thủ tục → Thi bằng lái).`;
  }
  if ((j.kind === "dark" || /canh-sat|quan-nhan|cuu-hoa|vo-si|bac-si|luat/.test(j.id)) && g.age < 18) return "Nghề nguy hiểm/chuyên môn cấp phép: tối thiểu 18 tuổi, không ngoại lệ.";
  if ((g.crime?.record ?? 0) > 0 && (j.field === "Nhà nước" || j.id === "banker")) return "Hồ sơ án tích chặn nghề nhà nước/ngân hàng. Tái hòa nhập: nghề tay, gig, freelance trước; án tích nhẹ dần theo năm sạch.";
  return null;
}
