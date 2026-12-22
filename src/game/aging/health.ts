import { diffOf, WEALTH_CLASSES } from "@/game/difficulty";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import { clamp } from "@/game/stats";
import type { Game } from "@/game/types";

/** Thụ án, mãn hạn và án treo. */
export function serveSentence(g: Game, notes: string[]): void {
  // pháp lý: thụ án, cải tạo, tái hòa nhập
  if (g.crime && g.crime.prisonYears > 0) {
    g.crime.served += 1;
    g.career = null;
    const remaining = g.crime.prisonYears - g.crime.served;
    if (remaining <= 0) {
      g.crime.prisonYears = 0; g.crime.served = 0; g.crime.probation = 2; g.crime.heat = Math.max(0, g.crime.heat - 35);
      notes.push("Bạn mãn hạn tù. Cánh cổng mở ra, hồ sơ án tích vẫn đi cùng — tái hòa nhập là chặng khó tiếp theo, nhưng là chặng tự do.");
      g.stats.happy = clamp(g.stats.happy + 12);
    } else notes.push(`Năm thụ án thứ ${g.crime.served}. Còn ${remaining} năm — nhiệm vụ cải tạo trong Khám phá → Nhà tù có thể được xét giảm án (có trần).`);
  } else if (g.crime) {
    g.crime.heat = Math.max(0, g.crime.heat - 7);
    if (g.crime.probation) g.crime.probation = Math.max(0, g.crime.probation - 1);
  }
}

/** Bệnh nặng dần và bệnh mới. */
export function progressIllness(g: Game, notes: string[]): void {
  // y tế: bệnh chưa chữa nặng dần; khám định kỳ giảm rủi ro
  (g.medical?.conditions ?? []).forEach(cd => {
    cd.sev = clamp(cd.sev + ri(2, 8));
    g.stats.health = clamp(g.stats.health - Math.round(cd.sev / 22));
    notes.push(`${cd.name} chưa được điều trị dứt điểm (mức ${cd.sev}/100) — vào Khám phá → Bệnh viện để khám và lấy thuốc.`);
  });
  if (g.age >= 6 && !(g.medical?.conditions?.length) && Math.random() < (g.age > 55 ? 0.22 : g.stats.health < 45 ? 0.18 : 0.07) * diffOf(g).disease) {
    const pool: [string, string][] = g.age < 18 ? [["can-thi", "Cận thị"], ["sot", "Sốt siêu vi kéo dài"], ["di-ung", "Dị ứng thời tiết"], ["sau-rang", "Sâu răng"]]
      : g.age > 55 ? [["huyet-ap", "Tăng huyết áp"], ["tieu-duong", "Tiểu đường type 2"], ["xuong-khop", "Thoái hóa khớp gối"], ["tim", "Rối loạn nhịp tim"], ["mat-ngu", "Mất ngủ mãn tính"]]
      : [["dau-lung", "Đau lưng văn phòng"], ["da-day", "Viêm dạ dày"], ["mat-ngu", "Mất ngủ"], ["tram-cam", "Căng thẳng / trầm cảm nhẹ"], ["can-thi", "Cận thị tăng độ"], ["sot", "Sốt siêu vi"], ["di-ung", "Dị ứng"], ["beo-phi", "Thừa cân / mỡ máu"]];
    const [id, name] = pick(pool);
    g.medical ??= { conditions: [] };
    g.medical.conditions.push({ id, name, sev: ri(28, 58), since: g.year });
    notes.push(`Cơ thể lên tiếng: dấu hiệu ${name.toLowerCase()}. Đi bệnh viện khám sớm thì nhẹ và rẻ hơn nhiều.`);
  }
}

/** Ảnh hưởng của gia cảnh khi còn nhỏ. */
export function applyUpbringing(g: Game, notes: string[]): void {
  const c = countryOf(g.country);
  { // gia cảnh nuôi lớn thật: y tế/trường/thiết bị/mạng lưới theo tầng lớp
    const wc = WEALTH_CLASSES.find(x => x.id === g.wealthClass);
    if (wc && g.age < 19) {
      g.stats.health = clamp(g.stats.health + Math.round(wc.health / 3));
      g.stats.smart = clamp(g.stats.smart + Math.round(wc.smart / 3));
      if (g.age === 16 && wc.money >= 3) { g.money += Math.round(2500 * wc.money * c.cost); notes.push(`Gia đình ${wc.label.toLowerCase()} cho bạn quỹ riêng đầu tiên — thiết bị, học thêm và một mạng lưới người quen có sẵn.`); }
      if (g.age === 16 && wc.money < .5) notes.push("Nhà không có dự phòng: muốn học tiếp hay mua thiết bị đều phải làm thêm và săn học bổng. Leo thang xã hội có thật, nhưng dốc.");
      if (g.age === 18 && wc.money >= 1.4) { g.money += Math.round(6000 * wc.money * c.cost); notes.push("Cha mẹ đỡ học phí và tiền cọc nhà — đặc quyền trung lưu trở lên, không phải ai cũng có."); }
    }
  }
}

/** Lão hóa, stress và hạnh phúc. */
export function ageBody(g: Game, notes: string[]): void {
  // cơ thể & tinh thần
  const aging = g.age > 48 ? (g.age - 48) / 15 : 0; // lão hóa thật chậm hơn: 70 tuổi vẫn sống khỏe được
  g.stats.health = clamp(g.stats.health - aging + ri(-2, 2) + (g.stats.health < 60 && g.age < 60 ? 2 : 0) - (g.stats.stress > 78 ? 3 : 0)); // cơ thể tự hồi phần nào khi còn trẻ
  g.stats.looks = clamp(g.stats.looks - (g.age > 38 ? 1.4 : 0) + ri(-1, 1));
  g.stats.stress = clamp(g.stats.stress - 6 + ri(-3, 4));
  g.stats.happy = clamp(g.stats.happy + ri(-4, 4) + (g.money > 80000 ? 2 : 0) - (g.stats.stress > 75 ? 4 : 0));
}
