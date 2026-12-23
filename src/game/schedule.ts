// Lịch sống thật theo giờ — lớp dưới của thang thời gian hybrid.
// Mỗi ngày có giờ ngủ/học/làm/đi lại/chăm con cố định theo tuổi, nghề,
// hoàn cảnh và thứ trong tuần; hành động của người chơi chỉ chen vào
// thời gian rảnh và tốn năng lượng. Hết giờ rảnh hoặc kiệt sức thì việc
// ấy tự dời sang khe rảnh đầu tiên của ngày hôm sau — không ai sống
// 30 tiếng một ngày, và nhảy thời gian không nhân bản được một ngày.
import { CAREERS } from "@/data/content";
import { HABITS } from "./weeklyPlan";
import type { Game, Habit } from "./types";

export interface Block { from: number; to: number; label: string; habit?: Habit; kind: "ngủ" | "học" | "làm" | "nhà" | "rảnh" }
const B = (from: number, to: number, label: string, kind: Block["kind"]): Block => ({ from, to, label, kind });

export const weekdayOf = (g: Game, day: number) => new Date(Date.UTC(g.year, 0, 1) + day * 86400000).getUTCDay();
export function fmtHour(hour: number): string {
  const minutes = Math.round(hour * 60);
  const hh = Math.floor(minutes / 60) % 24;
  return `${String(hh).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Một ngày thật của nhân vật: routine chiếm 80–92%, rảnh là của người chơi. */
function fixedBlocks(g: Game, day: number): Block[] {
  const wd = weekdayOf(g, day), weekend = wd === 0 || wd === 6, a = g.age;
  const kids = g.children > 0 && a >= 18;
  const blocks: Block[] = [];
  if ((g.crime?.prisonYears ?? 0) > 0)
    return [B(0, 5.5, "Ngủ trong buồng", "ngủ"), B(5.5, 7, "Điểm danh, vệ sinh, ăn sáng", "nhà"), B(7, 11.5, "Lao động trại", "làm"), B(11.5, 13, "Ăn trưa, nghỉ", "nhà"), B(13, 16.5, weekend ? "Sinh hoạt, thể thao trại" : "Lao động / học nghề", "làm"), B(16.5, 19, "Sân trại, thư viện — giờ của bạn", "rảnh"), B(19, 21, "Ăn tối, điểm danh", "nhà"), B(21, 24, "Tắt đèn", "ngủ")];
  if (a < 3)
    return [B(0, 7, "Ngủ (thức giấc vài lần)", "ngủ"), B(7, 9, "Bú/ăn sáng, vệ sinh", "nhà"), B(9, 11, "Chơi, bò, tập đi cùng người nhà", "rảnh"), B(11, 13.5, "Ngủ trưa", "ngủ"), B(13.5, 17, "Chơi, tắm nắng, ê a học nói", "rảnh"), B(17, 19.5, "Ăn tối, tắm", "nhà"), B(19.5, 24, "Ngủ đêm", "ngủ")];
  if (a < 6)
    return weekend
      ? [B(0, 7.5, "Ngủ", "ngủ"), B(7.5, 9, "Ăn sáng cùng nhà", "nhà"), B(9, 11.5, "Đi chơi / công viên", "rảnh"), B(11.5, 14, "Ăn trưa, ngủ trưa", "ngủ"), B(14, 17.5, "Chơi, vẽ, kể chuyện", "rảnh"), B(17.5, 20, "Ăn tối, tắm, đọc truyện", "nhà"), B(20, 24, "Ngủ", "ngủ")]
      : [B(0, 7, "Ngủ", "ngủ"), B(7, 8, "Ăn sáng, tới mầm non", "nhà"), B(8, 16.5, "Mầm non: học chơi, ăn, ngủ trưa", "học"), B(16.5, 18, "Về nhà, chơi sân", "rảnh"), B(18, 20, "Ăn tối, tắm, truyện trước ngủ", "nhà"), B(20, 24, "Ngủ", "ngủ")];
  if (a < 18) {
    const school = a < 11 ? "Tiểu học" : a < 15 ? "THCS" : "THPT";
    return weekend
      ? [B(0, 8, "Ngủ nướng", "ngủ"), B(8, 9.5, "Ăn sáng, việc nhà nhẹ", "nhà"), B(9.5, 12, a >= 15 ? "Học thêm / luyện thi" : "Bài tập cuối tuần", "học"), B(12, 13.5, "Ăn trưa cùng nhà", "nhà"), B(13.5, 18, "Bạn bè, thể thao, sở thích — giờ của bạn", "rảnh"), B(18, 20, "Ăn tối cùng nhà", "nhà"), B(20, a >= 15 ? 23 : 21.5, "Học bài, điện thoại, chuẩn bị mai", "rảnh"), B(a >= 15 ? 23 : 21.5, 24, "Ngủ", "ngủ")]
      : [B(0, 6.5, "Ngủ", "ngủ"), B(6.5, 7.5, "Ăn sáng, tới trường", "nhà"), B(7.5, a < 11 ? 16 : 17, `${school}: tiết học, ra chơi, ăn trưa`, "học"), B(a < 11 ? 16 : 17, 18.5, a >= 15 ? "Học thêm / câu lạc bộ" : "Chơi sân, câu lạc bộ", a >= 15 ? "học" : "rảnh"), B(18.5, 20, "Ăn tối cùng nhà", "nhà"), B(20, a >= 15 ? 23 : 21.5, "Bài tập xong là giờ của bạn", "rảnh"), B(a >= 15 ? 23 : 21.5, 24, "Ngủ", "ngủ")];
  }
  const career = g.career ? CAREERS.find(x => x.id === g.career!.id) : undefined;
  const shift = /bác sĩ|y tá|tiếp viên|phi công|bảo vệ|cảnh sát|lính|đầu bếp|streamer|cấp cứu/i.test(career?.name ?? "");
  const retired = a >= 62 && !g.career;
  const student = !g.career && (g.eduProgress ?? 0) > 0 && a < 35;
  const wake = retired ? 5.5 : shift ? 6 : 7, sleep = retired ? 22 : 23.5;
  blocks.push(B(0, wake, "Ngủ", "ngủ"));
  blocks.push(B(wake, wake + 1, kids ? "Dậy, lo cho con, ăn sáng" : "Dậy, vệ sinh, ăn sáng", "nhà"));
  if (g.career && !weekend) {
    const start = shift ? 7 : 8.5, end = shift ? 19 : 17.5;
    blocks.push(B(wake + 1, start, "Đi làm (kẹt xe là một phần đời)", "nhà"));
    blocks.push(B(start, end, `${career?.name ?? "Công việc"}${shift ? " — ca dài" : ""}, họp, việc thật, ăn trưa`, "làm"));
    blocks.push(B(end, end + .5, "Về nhà", "nhà"));
    blocks.push(B(end + .5, end + 1.5, kids ? "Nấu ăn, tắm rửa cho con, ăn tối" : "Ăn tối, việc nhà", "nhà"));
    blocks.push(B(end + 1.5, sleep, kids ? "Con ngủ rồi — giờ của bạn" : "Giờ của bạn: người thương, bạn bè, bản thân", "rảnh"));
  } else if (student && !weekend) {
    blocks.push(B(wake + 1, 12, "Giảng đường / lab", "học"), B(12, 13.5, "Ăn trưa, nghỉ", "nhà"),
      B(13.5, 17, "Học nhóm, bài tập, làm thêm", "học"), B(17, 18.5, "Ăn tối, việc nhà", "nhà"),
      B(18.5, sleep, "Giờ của bạn", "rảnh"));
  } else if (retired) {
    blocks.push(B(wake + 1, 8, "Thể dục sáng, chợ, trà", "nhà"), B(8, 11.5, kids ? "Trông cháu, vườn tược" : "Vườn, cờ, bạn già — giờ của bạn", "rảnh"),
      B(11.5, 14, "Ăn trưa, ngủ trưa", "ngủ"), B(14, 17.5, "Đi dạo, họ hàng, sở thích", "rảnh"),
      B(17.5, 19.5, "Ăn tối cùng nhà", "nhà"), B(19.5, sleep, "Thời sự, điện thoại cho con cháu", "rảnh"));
  } else if (weekend) {
    blocks.push(B(wake + 1, 10, kids ? "Chợ, dọn nhà, lo cho con" : "Dọn nhà, chợ, giặt giũ", "nhà"),
      B(10, 12.5, kids ? "Đưa con đi chơi" : "Cafe, thể thao, bạn bè — giờ của bạn", "rảnh"),
      B(12.5, 14, "Ăn trưa, nghỉ", "nhà"), B(14, 18, "Giờ của bạn", "rảnh"),
      B(18, 19.5, "Ăn tối", "nhà"), B(19.5, sleep, "Buổi tối của bạn", "rảnh"));
  } else {
    blocks.push(B(wake + 1, 11.5, "Tìm việc / học thêm / việc tự do", "học"), B(11.5, 13, "Ăn trưa, nghỉ", "nhà"),
      B(13, 16.5, kids ? "Việc nhà, chăm con" : "Hồ sơ, phỏng vấn, kỹ năng", kids ? "nhà" : "học"),
      B(16.5, 18.5, "Ăn tối, việc nhà", "nhà"), B(18.5, sleep, "Giờ của bạn", "rảnh"));
  }
  blocks.push(B(sleep, 24, "Ngủ", "ngủ"));
  return blocks.filter(x => x.to > x.from).sort((x, y) => x.from - y.from);
}

export function routineFor(g: Game, day = g.clock?.day ?? 0): Block[] {
  const blocks = fixedBlocks(g, day);
  const id = g.weeklyPlan?.week[weekdayOf(g, day)];
  if (!id || g.age < HABITS[id].minAge || (g.crime?.prisonYears ?? 0) > 0) return blocks;
  const index = blocks.findIndex(block => block.kind === "rảnh" && block.to - block.from >= 1);
  const free = blocks[index];
  if (!free) return blocks;
  const end = free.from + 1;
  const reserved: Block = { from: free.from, to: end, label: HABITS[id].label, kind: "nhà", habit: id };
  blocks.splice(index, 1, reserved);
  if (end < free.to) blocks.splice(index + 1, 0, { ...free, from: end });
  return blocks;
}

export function freeHoursOf(g: Game, day = g.clock?.day ?? 0, from = 0) {
  return routineFor(g, day).reduce((total, block) => {
    if (block.kind !== "rảnh") return total;
    return total + Math.max(0, block.to - Math.max(from, block.from));
  }, 0);
}

export const blockAt = (g: Game, hour: number, day = g.clock?.day ?? 0) =>
  routineFor(g, day).find(x => hour >= x.from && hour < x.to);

/** Năng lượng ngày: trẻ khỏe nhiều, stress/bệnh/tuổi cao ít. Ngủ là hồi. */
export const maxEnergy = (g: Game) => Math.max(35, Math.min(110,
  78 + (g.age >= 18 && g.age < 40 ? 14 : g.age >= 62 ? -18 : g.age < 12 ? -6 : 0)
  + Math.round((g.stats.health - 60) / 4) - Math.round(Math.max(0, g.stats.stress - 55) / 3)
  - (g.medical?.conditions?.reduce((s, x) => s + x.sev * 5, 0) ?? 0) - (g.pregnancy ? 12 : 0)));
export const energyOf = (g: Game, day = g.clock?.day ?? 0) => {
  return { max: maxEnergy(g), used: g.energyDay?.day === day ? g.energyDay.used : 0,
    hours: g.energyDay?.day === day ? g.energyDay.hours : 0 };
};

/** Search a full weekly cycle before refusing an activity that cannot fit. */
export function spendTime(g: Game, hours = 1.5, energyMul = 1) {
  const clock = g.clock ?? { day: 0, hour: 8, min: 0, sec: 0 };
  const minutes = Math.ceil(hours * 60);
  const cost = Math.round(hours * 9 * energyMul);
  if (cost > maxEnergy(g)) {
    return { ok: false, msg: `Không đủ năng lượng cho hoạt động này. Bạn cần ${cost} điểm.` };
  }
  const lastDay = Math.min(364, clock.day + 7);
  for (let day = clock.day; day <= lastDay; day++) {
    const energy = energyOf(g, day);
    const blocks = routineFor(g, day);
    const id = blocks.find(block => block.habit)?.habit;
    const reserved = id && (g.weeklyPlan?.through ?? 0) < g.year * 365 + day ? HABITS[id].energy : 0;
    if (energy.used + cost + reserved > energy.max) continue;
    const now = day === clock.day ? clock.hour * 60 + (clock.min ?? 0) + (clock.sec ? 1 : 0) : 0;
    const slots = blocks
      .filter(block => block.kind === "rảnh" && block.to * 60 > now)
      .map(block => ({ start: Math.max(now, block.from * 60), end: block.to * 60 }));
    // Prefer one uninterrupted session. Longer activities can span a meal break.
    const whole = slots.find(slot => slot.end - slot.start >= minutes);
    let remaining = minutes;
    for (const slot of whole ? [whole] : slots) {
      const available = slot.end - slot.start;
      if (remaining > available) {
        remaining -= available;
        continue;
      }
      const end = slot.start + remaining;
      g.clock = { day, hour: Math.floor(end / 60), min: end % 60, sec: 0 };
      g.energyDay = { day, used: energy.used + cost, hours: energy.hours + hours };
      const delay = day - clock.day;
      const msg = delay > 0 ? ` (Xếp vào giờ rảnh sau ${delay} ngày, kết thúc lúc ${fmtHour(end / 60)}.)`
        : !whole ? " (Chia hoạt động thành các khoảng rảnh trong ngày.)"
        : slot.start > now ? ` (Bắt đầu lúc ${fmtHour(slot.start / 60)} khi bạn rảnh.)` : "";
      return { ok: true, msg };
    }
  }
  const msg = lastDay === 364 ? "Không đủ giờ rảnh trước cuối năm. Hãy tăng tuổi để sang năm mới."
    : "Không đủ giờ rảnh trong tuần tới. Hãy chọn hoạt động ngắn hơn.";
  return { ok: false, msg };
}

/** Mốc không được tua qua trong năm này: [ngày trong năm, lý do].
    Đồng hồ dừng đúng mốc và nói vì sao — dùng chung cho UI và kiểm chứng. */
export function mustStops(g: Game): [number, string][] {
  const abs = (d: number) => d - g.year * 365; // ngày tuyệt đối → ngày trong năm
  const stops: [number, string][] = [];
  if (g.pregnancy) {
    stops.push([abs(g.pregnancy.sinceDay + 266), "tới ngày sinh dự kiến — vào Quan hệ → Gia đình & con cái"]);
    const nextCheck = g.pregnancy.sinceDay + (g.pregnancy.checks + 1) * 42;
    stops.push([abs(nextCheck), "tới kỳ khám thai"]);
  }
  for (const f of g.flags) if (f.startsWith("hook:")) stops.push([abs(Number(f.split("@")[1] ?? 0) + 2), "một hệ quả cũ vừa quay lại"]);
  if (g.career && g.age >= 18) for (let m = 0; m < 12; m++) stops.push([Math.round(m * 365 / 12) + 27, `kỳ lương tháng ${m + 1}, tiền nhà và chi phí${(g.bank?.debt ?? 0) > 0 ? ", gồm trả nợ" : ""}`]);
  if (g.age >= 6 && (g.age < 18 || (g.eduProgress ?? 0) > 0)) { stops.push([150, "kỳ thi cuối học kỳ"]); stops.push([340, "kỳ thi cuối năm học"]); }
  // Must-stop đầy đủ: giấy tờ hết hạn, KPI quý, tái khám bệnh nặng,
  // hợp đồng thuê, khai giảng của con, sinh nhật người thương, vé chưa
  // đi, hôn lễ đang chuẩn bị, xét giảm án. Không tua qua đời thật.
  const doc = g.docs;
  if (doc?.passport && doc.passport.expires <= g.year) stops.push([15, "passport hết hạn năm nay — cần gia hạn trước mọi chuyến đi"]);
  if (doc?.license && doc.license.expires <= g.year) stops.push([40, "bằng lái hết hạn năm nay"]);
  for (const [cc, v] of Object.entries(doc?.visas ?? {})) if (v.expires <= g.year) stops.push([65, `visa ${cc} sắp hết hạn`]);
  if (g.career && g.age >= 18) for (const dd of [80, 170, 260, 350]) stops.push([dd, "đánh giá KPI quý — thưởng, cảnh cáo hay thăng chức đều từ đây"]);
  if ((g.medical?.conditions ?? []).some(x => x.sev >= 3)) for (const dd of [60, 180, 300]) stops.push([dd, "lịch tái khám bệnh nặng — bỏ qua là trả giá bằng sức khỏe"]);
  if ((g.properties ?? []).some(p => p.tenant && (p.leaseYears ?? 1) <= 1)) stops.push([300, "hợp đồng thuê nhà sắp hết — gia hạn hay tìm khách mới"]);
  if (g.children > 0 && g.age >= 18) stops.push([243, "khai giảng của con — học phí, sách vở, một năm học mới"]);
  const love = g.rels.find(r => r.stage >= 3 && !r.ex);
  if (love) stops.push([[...love.id].reduce((a, ch) => a + ch.charCodeAt(0) * 37, 0) % 360, `sinh nhật của ${love.name} — quên là biết tay nhau`]);
  if ((g.tickets ?? []).some(t => !t.used)) stops.push([(g.clock?.day ?? 0) + 10, "có vé chưa đi — chuyến đi đang tới gần"]);
  if (g.wedding) for (const dd of [120, 240]) stops.push([dd, "hôn lễ vẫn đang chuẩn bị — chốt ngày, sảnh và ngân sách"]);
  if ((g.crime?.prisonYears ?? 0) > 0) stops.push([180, "đợt xét giảm án giữa năm — hạnh kiểm quyết định"]);
  if ((g.bank?.debt ?? 0) > 0) stops.push([200, "ngân hàng rà soát khoản vay giữa năm"]);
  return stops;
}
