import { LIVE, SCENE } from "@/art/bg";
import { isSoloPhotoId, OUTFIT_ART } from "@/art/outfitArt";
import { PHOTOS } from "@/art/photos";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import { gameDay } from "@/game/calendar";
import { countryOf } from "@/game/lookup";
import { genNpc, rollOrientation } from "@/game/npc";
import { pick, ri } from "@/game/random";
import { clamp } from "@/game/stats";
import type { Game, Npc } from "@/game/types";

export interface Channel { id: string; name: string; icon: string; foreign: number; minAge: number; desc: string; intents: string[] }

export const CHANNELS: Channel[] = [
  { id: "dating-app", name: "App dating / làm quen", icon: "heart", foreign: 0.15, minAge: 18, desc: "Hồ sơ quanh bạn: 80–88% đang sống tại nước này", intents: ["Hẹn hò nghiêm túc", "Tìm hiểu nhẹ nhàng", "Tình một đêm", "Kết bạn"] },
  { id: "fb-app", name: "Mạng xã hội kiểu Facebook", icon: "heart", foreign: 0.12, minAge: 14, desc: "Bạn chung, nhóm khu dân cư, bài đăng và comment làm quen", intents: ["Kết bạn", "Cộng đồng sở thích", "Tìm hiểu nhẹ nhàng"] },
  { id: "tiktok-app", name: "Video ngắn kiểu TikTok", icon: "film", foreign: 0.2, minAge: 14, desc: "Livestream, duet, creator địa phương — nhanh và nhiều nhiễu", intents: ["Kết bạn", "Tìm hiểu nhẹ nhàng"] },
  { id: "ig-app", name: "Ảnh & story kiểu Instagram", icon: "camera", foreign: 0.18, minAge: 14, desc: "Follow, story, cafe đẹp và người cùng gu thẩm mỹ", intents: ["Kết bạn", "Tìm hiểu nhẹ nhàng", "Hẹn hò nghiêm túc"] },
  { id: "mall", name: "Mall / chợ / shopping", icon: "shop", foreign: 0.12, minAge: 14, desc: "Nhân viên, người cùng chọn một món đồ", intents: ["Kết bạn", "Tìm hiểu nhẹ nhàng"] },
  { id: "benh-vien", name: "Bệnh viện / phòng khám / ngân hàng", icon: "med", foreign: 0.06, minAge: 18, desc: "Phòng chờ, tư vấn viên, những cuộc trò chuyện tử tế", intents: ["Kết bạn", "Đối tác"] },
  { id: "social-app", name: "App mạng xã hội", icon: "camera", foreign: 0.18, minAge: 14, desc: "Nhóm sở thích, bạn chung, livestream, hashtag địa phương", intents: ["Kết bạn", "Cộng đồng sở thích", "Tìm hiểu nhẹ nhàng"] },
  { id: "cafe", name: "Cafe khu dân cư", icon: "coffee", foreign: 0.08, minAge: 14, desc: "86–90% người địa phương — bàn cửa sổ, sách và ánh mắt", intents: ["Kết bạn", "Tìm hiểu nhẹ nhàng", "Hẹn hò nghiêm túc"] },
  { id: "cafe-du-lich", name: "Cafe khu du lịch / phố Tây", icon: "plane", foreign: 0.38, minAge: 16, desc: "Du khách, digital nomad, người sắp rời đi", intents: ["Tìm hiểu nhẹ nhàng", "Tình một đêm", "Kết bạn"] },
  { id: "san-bay", name: "Sân bay / khách sạn quốc tế", icon: "plane", foreign: 0.5, minAge: 18, desc: "Nửa thế giới đi ngang qua nhau trong vài giờ", intents: ["Tìm hiểu nhẹ nhàng", "Kết bạn", "Đối tác"] },
  { id: "gym", name: "Gym & thể thao", icon: "gym", foreign: 0.1, minAge: 14, desc: "Bạn tập, câu lạc bộ chạy bộ", intents: ["Kết bạn", "Tìm hiểu nhẹ nhàng"] },
  { id: "truong", name: "Trường / đại học", icon: "edu", foreign: 0.2, minAge: 6, desc: "Bạn học, du học sinh, câu lạc bộ", intents: ["Kết bạn", "Tìm hiểu nhẹ nhàng"] },
  { id: "noi-lam", name: "Nơi làm việc / coworking", icon: "work", foreign: 0.18, minAge: 18, desc: "Đồng nghiệp, công ty đa quốc gia, đối tác", intents: ["Đối tác", "Kết bạn", "Tìm hiểu nhẹ nhàng"] },
  { id: "thu-vien", name: "Thư viện / hiệu sách", icon: "book", foreign: 0.07, minAge: 12, desc: "Người cùng gu sách hiếm khi là ngẫu nhiên", intents: ["Kết bạn", "Hẹn hò nghiêm túc"] },
  { id: "cong-vien", name: "Công viên / hàng xóm", icon: "tree", foreign: 0.05, minAge: 6, desc: "Khu dân cư: gần như toàn người địa phương", intents: ["Kết bạn"] },
  { id: "bar", name: "Bar / club đêm", icon: "music", minAge: 18, foreign: 0.22, desc: "Nhạc, ánh đèn thấp và những câu chuyện nửa đêm", intents: ["Tình một đêm", "Tìm hiểu nhẹ nhàng", "Kết bạn"] },
  { id: "su-kien", name: "Sự kiện / hội nhóm / lễ hội", icon: "spark", foreign: 0.26, minAge: 14, desc: "Lễ hội, workshop, cộng đồng nghề", intents: ["Kết bạn", "Đối tác", "Tìm hiểu nhẹ nhàng"] },
  { id: "ban-chung", name: "Bạn chung giới thiệu", icon: "heart", foreign: 0.06, minAge: 16, desc: "Tỷ lệ hợp cao nhất — có người bảo chứng", intents: ["Hẹn hò nghiêm túc", "Kết bạn"] },
  { id: "du-lich", name: "Du lịch / homestay", icon: "tree", foreign: 0.34, minAge: 16, desc: "Người cùng chuyến, chủ nhà, dân địa phương", intents: ["Tìm hiểu nhẹ nhàng", "Kết bạn", "Tình một đêm"] },
];

export const CHANNEL_IMG: Record<string, string> = {
  "dating-app": LIVE["cafe-date-rain"]!, "fb-app": LIVE["garden-birthday"]!, "tiktok-app": LIVE["film-set"]!,
  "ig-app": LIVE["rooftop-sunset"]!, mall: LIVE["hotel-lobby"]!, "benh-vien": LIVE["hospital-reception"]!,
  "social-app": LIVE["startup-night"]!, cafe: SCENE["cafe-day"]!, "cafe-du-lich": LIVE["rainy-cafe-street"]!,
  "san-bay": LIVE["airport-departure"]!, gym: LIVE["gym-training"]!, truong: LIVE["university-library"]!,
  "noi-lam": LIVE["open-office-evening"]!, "thu-vien": LIVE["university-library"]!, "cong-vien": LIVE["yoga-sunrise"]!,
  bar: LIVE["nightclub"]!, "su-kien": LIVE["wedding-aisle"]!, "ban-chung": LIVE["home-morning-cooking"]!,
  "du-lich": LIVE["island-beach"]!,
};
const INTERESTS = ["cà phê", "chạy bộ", "sách", "phim", "du lịch bụi", "nấu ăn", "nhiếp ảnh", "âm nhạc indie", "game", "yoga", "chó mèo", "công nghệ", "vẽ", "leo núi", "bóng đá", "podcast"];

/** Sinh NPC theo nơi đang sống: chủ yếu bản địa, ít nước ngoài tùy bối cảnh. */
export function encounterNpc(g: Game, ch: Channel, intent: string, opts?: { localOnly?: boolean; friend?: boolean }): Npc {
  const foreignP = opts?.localOnly ? 0.02 : ch.foreign;
  const isForeign = Math.random() < foreignP;
  const pool = ALL_COUNTRIES.filter(x => x.code !== g.country && (x.cityCount ?? 0) > 20);
  const code = isForeign ? pick(pool).code : g.country;
  const minor = g.age < 18;
  const age = minor ? Math.max(5, g.age + ri(-1, 2)) : Math.max(18, g.age + ri(-7, 7));
  const npc = genNpc(g, { country: code, age, filtered: ch.id === "dating-app" && !minor });
  if (opts?.friend || minor || intent === "Kết bạn" || intent === "Đối tác") {
    npc.female = Math.random() > 0.5;
    npc.orientation = rollOrientation(npc.female); // xu hướng của riêng họ, không suy từ ngoại hình/nghề
  }
  const home = countryOf(g.country);
  npc.city = g.city; // đang có mặt ở thành phố của bạn
  npc.source = ch.name; npc.metYear = g.year; npc.lastContact = gameDay(g);
  npc.distance = pick(["800 m", "1,5 km", "3 km", "6 km", "12 km", "cùng quận"]);
  npc.interests = [...INTERESTS].sort(() => Math.random() - 0.5).slice(0, 3);
  npc.status = intent === "Tình một đêm" ? "Độc thân, rõ ràng mục đích" : pick(["Độc thân", "Độc thân", "Độc thân", "Mới chia tay", "Không công khai", "Đang tìm hiểu ai đó"]);
  npc.reason = !isForeign
    ? pick([`Sinh ra và lớn lên ở ${g.city}`, `Định cư lâu năm ở ${home.name}`, `Chuyển đến ${g.city} vì công việc`, `Học và ở lại ${g.city}`])
    : pick([`Du khách từ ${countryOf(code).name}, còn ở đây ${ri(3, 21)} ngày`, `Làm việc cho công ty nước ngoài tại ${g.city}`, `Du học sinh ${countryOf(code).name}`, `Digital nomad, sống ở ${g.city} ${ri(2, 11)} tháng`, `Con lai, về thăm quê`]);
  npc.language = !isForeign ? (home.languages?.[0] ?? "Tiếng địa phương") : `${countryOf(code).languages?.[0] ?? "Tiếng mẹ đẻ"} · tiếng Anh${Math.random() > 0.5 ? " · bập bẹ tiếng địa phương" : ""}`;
  npc.kind = minor || intent === "Kết bạn" || intent === "Cộng đồng sở thích" ? "bạn" : intent === "Đối tác" ? "công việc" : "yêu";
  npc.stage = npc.kind === "yêu" ? 1 : 0;
  // Photoreal cho gặp gỡ người lớn: khóa HẲN một ảnh thành identity của NPC
  // (không phải archetype trang trí) — dating/danh bạ/chat/profile cùng mặt.
  if (!minor && npc.age >= 18 && npc.age < 66 && Math.random() < .55) {
    const used0 = new Set(g.rels.map(r => r.appearance.photo).filter(Boolean));
    const all = PHOTOS.filter(x => x.female === (npc.female ? 1 : 0) && npc.age >= x.lo && npc.age <= x.hi && !used0.has(x.id));
    const sameCountry = all.filter(x => x.country === npc.country);
    const pp = sameCountry.length && Math.random() < .85 ? sameCountry : all.filter(x => !x.country);
    if (pp.length) npc.appearance.photo = pp[Math.floor(Math.random() * pp.length)]!.id;
  }
  if (!npc.appearance.photo && !minor && npc.female && npc.age >= 18 && npc.age < 50 && Math.random() < .62) {
    const want = ch.id.includes("bar") ? /nightlife|rooftop|casino/ : ch.id.includes("gym") ? /gym|tennis|yoga/
      : ch.id.includes("cafe") || ch.id.includes("dating") ? /cafe|dating|rooftop-date|picnic/
      : ch.id.includes("du-lich") || ch.id.includes("san-bay") ? /travel|cruise|beach|portrait/
      : ch.id.includes("noi-lam") ? /office|business|tech/ : /cafe|city|library|park|garden|festival|portrait|creator/;
    const used = new Set(g.rels.map(r => r.appearance.photo).filter(Boolean));
    let pool = OUTFIT_ART.filter(x => x.category === "photoreal" && isSoloPhotoId(x.id) && want.test(x.event) && !used.has(x.id));
    if (!pool.length) pool = OUTFIT_ART.filter(x => x.category === "photoreal" && isSoloPhotoId(x.id) && /cafe|dating|portrait|city/.test(x.event) && !used.has(x.id));
    if (pool.length) npc.appearance.photo = pool[Math.floor(Math.random() * pool.length)]!.id;
  }
  npc.mood = pick(["Vui vẻ", "Hơi mệt nhưng cởi mở", "Tò mò", "Đang có tâm trạng tốt", "Kín đáo"]);
  npc.chats = [];
  if (ch.id === "ban-chung") { npc.trust = clamp(npc.trust + 18); npc.compat = clamp(npc.compat + 14); }
  return npc;
}
