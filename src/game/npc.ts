import { CAREERS } from "@/data/content";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import { appearanceForOrigin } from "./appearance";
import { diffOf } from "./difficulty";
import { countryOf } from "./lookup";
import { hasNpcPartner } from "./npcFamilies";
import { pick, ri, uid } from "./random";
import type { Game, Npc, Orientation } from "./types";

const PERSONALITIES = ["Hài hước, nói chuyện cuốn", "Điềm tĩnh, sâu sắc", "Tham vọng, kỷ luật", "Lãng mạn, nhạy cảm", "Phiêu lưu, ghét nhàm chán", "Ấm áp, chăm sóc người khác", "Sắc sảo, độc lập", "Nghệ sĩ, mộng mơ"];
const GREENS = ["Lắng nghe thật sự", "Giữ lời hứa", "Tử tế với nhân viên phục vụ", "Có đời sống riêng lành mạnh", "Nói thẳng khi có vấn đề", "Ủng hộ sự nghiệp của bạn"];
const REDS = ["Hay ghen nhẹ", "Nghiện điện thoại", "Khó nói về tiền", "Người yêu cũ vẫn lảng vảng", "Làm việc quá nhiều", "Sợ cam kết"];

/* ---- Xu hướng và quyền quyết định của NPC ----
   Mỗi NPC có xu hướng hấp dẫn, nhịp quan hệ và mục đích riêng, sinh ngẫu
   nhiên độc lập với ngoại hình/nghề/tính cách. Không ai mặc định chấp
   nhận: mọi lời mời tình cảm/thân mật đều qua quyết định của đối phương
   (đồng ý / hoãn / từ chối / chỉ làm bạn), và từ chối luôn được tôn trọng
   không phạt quan hệ. App dating có bộ lọc hai chiều nên hồ sơ hiện ra
   phần lớn đã khớp xu hướng — ngoài đời thì theo phân bố dân số. */
export const LOOKING_FOR = ["quan hệ nghiêm túc", "tìm hiểu nhẹ nhàng", "chưa biết, cứ tự nhiên", "chỉ kết bạn trước", "không tìm quan hệ lúc này", "vui vẻ không ràng buộc"];

export function rollOrientation(female: boolean, rnd: () => number = Math.random): Orientation {
  const r = rnd();
  const to = r < .78 ? (female ? "nam" : "nữ") : r < .88 ? (female ? "nữ" : "nam") : r < .97 ? "tất cả" : "chưa rõ";
  return { to, pace: rnd() < .38 ? "chậm" : rnd() < .78 ? "vừa" : "nhanh",
    lookingFor: LOOKING_FOR[Math.min(LOOKING_FOR.length - 1, Math.floor(Math.pow(rnd(), 1.15) * LOOKING_FOR.length))]!,
    ace: rnd() < .02, demi: rnd() < .05, aro: rnd() < .015 }; // lãng mạn ≠ tình dục: á tính/á tình cảm/vô ái là đời thật
}

/** Xu hướng của NPC, bổ sung cho save cũ: người đã là bạn đời/FWB/từng
    đồng thuận thì lịch sử đã chứng minh tương thích; còn lại tất định
    theo id để reload không đổi người. */
export function orientationOf(g: Game, n: Npc): Orientation {
  if (n.orientation) return n.orientation;
  let h = 2166136261; for (const ch of n.id) h = ((h ^ ch.charCodeAt(0)) * 16777619) >>> 0;
  const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  const o = rollOrientation(n.female, rnd);
  if (n.stage >= 2 || n.oneNight || n.kind === "fwb") { o.to = rnd() < .3 ? "tất cả" : g.female ? "nữ" : "nam"; o.known = true; }
  n.orientation = o;
  return o;
}

export const attractedToGender = (to: string, female: boolean) =>
  to === "tất cả" || (to === "nữ" && female) || (to === "nam" && !female);
export type NpcVerdict = { verdict: "yes" | "hoãn" | "không" | "bạn"; reason: string };

/** Đối phương tự quyết. intent: coffee (hẹn tìm hiểu) / onenight / intimacy / serious. */
export function npcDecision(g: Game, n: Npc, intent: "coffee" | "onenight" | "intimacy" | "serious"): NpcVerdict {
  const o = orientationOf(g, n);
  if (g.age < 18 || n.age < 18) return { verdict: "không", reason: "Dưới 18 — khóa cứng, không có ngoại lệ." };
  if (hasNpcPartner(g, n.id)) return { verdict: "bạn", reason: `${n.name} đã có đôi và chỉ muốn làm bạn.` };
  if (g.attractedTo === "không tìm quan hệ") return { verdict: "bạn", reason: "Chính bạn đã chọn không tìm quan hệ tình cảm lúc này — đổi được bất cứ lúc nào trong Quan hệ." };
  if (g.attractedTo !== "chưa rõ" && !attractedToGender(g.attractedTo, n.female))
    return { verdict: "bạn", reason: `${n.name} không nằm trong xu hướng bạn đã chọn — làm bạn thì được, gượng ép thì không.` };
  if (o.to !== "chưa rõ" && !attractedToGender(o.to, g.female)) {
    o.known = true; // họ tự nói thẳng, tử tế
    return { verdict: "bạn", reason: `${n.name} thẳng thắn và tử tế: “Mình bị thu hút bởi ${o.to === "tất cả" ? "người khác" : o.to} — không phải vì bạn có gì sai. Làm bạn thì mình rất sẵn lòng.” Xu hướng là của họ, không ai nợ ai một lời giải thích dài hơn.` };
  }
  if (o.ace && (intent === "onenight" || (intent === "intimacy" && n.stage < 3))) {
    o.known = true;
    return { verdict: "không", reason: `${n.name} chia sẻ thẳng: “Mình là người á tính — mình yêu và gắn bó thật, nhưng thân mật thể xác không phải thứ mình tìm. Nếu điều đó không hợp với bạn, mình hiểu.”` };
  }
  if (o.demi && (intent === "onenight" || (intent === "intimacy" && n.trust < 65)))
    return { verdict: "hoãn", reason: `${n.name}: “Mình chỉ rung động khi đã thật sự thân và tin một người. Chưa phải bây giờ — nhưng mình muốn hiểu bạn thêm.”` };
  if (o.aro && intent === "serious") {
    o.known = true;
    return { verdict: "bạn", reason: `${n.name}: “Mình không trải nghiệm tình cảm lãng mạn như đa số. Mình trân trọng bạn — với tư cách người thân thiết, không phải người yêu.”` };
  }
  if (o.lookingFor === "không tìm quan hệ lúc này" && intent !== "coffee")
    return { verdict: "không", reason: `${n.name}: “Giai đoạn này mình không tìm quan hệ — công việc và bản thân trước đã. Cảm ơn bạn đã hỏi thẳng.”` };
  if (/đang tìm hiểu ai đó/i.test(n.status ?? "") && Math.random() < .8)
    return { verdict: "không", reason: `${n.name} nói rõ đang tìm hiểu một người khác và không muốn bắt cá hai tay. Tôn trọng điều đó là điểm cộng, không phải mất mát.` };
  let score = n.attraction * .3 + n.compat * .25 + n.trust * .2 + g.stats.looks * .1 + g.stats.social * .15
    + (o.to === "chưa rõ" ? -14 : 0)                       // đang khám phá: thận trọng hơn, không phải mặc định đồng ý
    + (o.pace === "chậm" ? (intent === "onenight" || intent === "intimacy" ? -26 : -6) : o.pace === "nhanh" ? 10 : 0)
    + (o.lookingFor === "vui vẻ không ràng buộc" ? (intent === "onenight" ? 18 : intent === "serious" ? -20 : 4)
      : o.lookingFor === "quan hệ nghiêm túc" ? (intent === "onenight" ? -18 : intent === "serious" ? 14 : 6)
      : o.lookingFor === "chỉ kết bạn trước" ? (intent === "coffee" ? 2 : -16) : 0)
    + (/mệt|buồn|stress|kín đáo/i.test(n.mood ?? "") ? -10 : 6)
    + n.stage * 7 + (n.oneNight || n.kind === "fwb" ? 10 : 0) + diffOf(g).luck * 60;
  const bar = intent === "coffee" ? 58 : intent === "onenight" ? 56 : intent === "intimacy" ? 50 : 58;
  const roll = score + (Math.random() * 26 - 13);
  if (roll >= bar) return { verdict: "yes", reason: roll < bar + 10 ? pick([
    `${n.name} đồng ý, có điều kiện rõ ràng: “Chậm thôi, và mình có thể đổi ý bất cứ lúc nào.” Bạn gật đầu — điều kiện là một phần của đồng thuận.`,
    `${n.name}: “Được. Nhưng chỗ đông người trước, và mình tự về.” Ranh giới nói trước thì ai cũng thoải mái.`,
    `${n.name} đồng ý và nói thẳng điều họ cần để thấy an toàn. Bạn lắng nghe hết, không mặc cả.`]) : "" };
  if (roll >= bar - 16) return { verdict: "hoãn", reason: pick([
    `${n.name} hoãn: “Mình có cảm tình, nhưng chưa phải lúc này. Nhắn tin thêm, gặp ban ngày đã — đừng vội với mình.”`,
    `${n.name}: “Tuần này mình quá tải. Nếu bạn còn muốn, tuần sau hỏi lại nhé.” Hoãn không phải lời hứa, nhưng là câu trả lời thật.`,
    `${n.name} mỉm cười: “Chậm lại một chút. Mình muốn biết bạn là ai trước đã.”`]) };
  return { verdict: "không", reason: pick([
    `${n.name} lịch sự từ chối: “Mình không thấy tia lửa đó. Cảm ơn bạn đã thẳng thắn.” Ranh giới được tôn trọng, không ai nợ ai.`,
    `${n.name}: “Mình nghĩ hai đứa hợp làm bạn hơn.” Nói rõ ngay từ đầu là tử tế.`,
    `${n.name} lắc đầu nhẹ: “Không phải lúc này, và mình không muốn bạn chờ.”`]) };
}

export function genNpc(g: Game, opts?: { country?: string; age?: number; filtered?: boolean }): Npc {
  const female = g.attractedTo === "nữ" ? true : g.attractedTo === "nam" ? false : Math.random() > 0.5;
  const orientation = rollOrientation(female);
  if (opts?.filtered) { // app dating lọc hai chiều: hồ sơ hiện ra phần lớn đã khớp, và họ công khai trên hồ sơ
    orientation.known = true;
    if (Math.random() < .88 && orientation.to !== "tất cả") orientation.to = g.female ? "nữ" : "nam";
  }
  const c = countryOf(opts?.country ?? (Math.random() > 0.82 ? pick(ALL_COUNTRIES.filter(x => (x.cityCount ?? 0) > 0)).code : g.country));
  const first = pick(female ? c.female : c.male);
  const name = ["VN","KR","JP","CN","TW","HK","MO","HU"].includes(c.code) ? `${pick(c.surnames)} ${first}` : `${first} ${pick(c.surnames)}`;
  return {
    id: uid(), name, female, country: c.code, city: c.code === g.country ? g.city : pick(c.cities),
    age: opts?.age ?? Math.max(18, g.age + ri(-5, 5)), job: (opts?.age ?? 99) < 3 ? "Ở nhà với gia đình" : (opts?.age ?? 99) < 6 ? "Mẫu giáo" : (opts?.age ?? 99) < 18 ? "Học sinh" : Math.random() < .16 ? pick(["Influencer", "TikToker", "Người mẫu ảnh", "Model sàn diễn", "YouTuber du lịch", "Streamer game", "KOL làm đẹp", "Nhiếp ảnh gia cưới", "Tiếp viên hàng không", "Phi công", "Đầu bếp nhà hàng", "PT phòng gym", "Môi giới bất động sản", "Chủ quán cafe", "Bác sĩ thẩm mỹ", "Luật sư"]) : pick(CAREERS).name,
    personality: pick(PERSONALITIES), green: pick(GREENS), red: pick(REDS), looks: ri(45, 95), stage: 1,
    attraction: ri(35, 65), trust: ri(30, 55), intimacy: ri(8, 25), compat: ri(35, 80), jealousy: ri(10, 45), commit: ri(10, 35),
    // NPC dùng cùng hệ nặn mặt/tóc/trang điểm với nhân vật chính
    appearance: appearanceForOrigin(c.code, c.region, female), // phổ ngoại hình địa phương + thiểu số/nhập cư
    orientation,
  };
}
