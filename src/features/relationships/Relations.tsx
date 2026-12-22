// Quan hệ phân tầng + Encounter/Danh bạ: gặp người mới qua app/cafe/gym/
// bar/du lịch… với phân bố địa lý thật (chủ yếu người nơi đang sống, khu du
// lịch/sân bay quốc tế hơn), match/nhắn/lưu danh bạ/hẹn, tình một đêm đồng
// thuận + aftercare + diễn biến sau, bạn bè → hẹn hò → hôn nhân.
import { useEffect, useState } from "react";
import { Ban, BookUser, Coffee, Heart, MessageCircle, Search, Sparkles, Users, X } from "lucide-react";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import { STAGES, applyFx, clamp, countryOf, dayLabel, diffOf, gameDay, genNpc, log, mainRel, moneyFmt, pick, relQuotaOf, relQuotaPeek, WEEK_QUOTA, npcDecision, orientationOf, rollOrientation, ri, type Game, type Npc, type UpdateFn } from "@/game/engine";
import { addChild, childrenOf } from "@/game/family";
import { Avatar2D } from "@/components/Avatar2D";
import { OUTFIT_ART, isSoloPhotoId, soloOutfitImg } from "@/art/outfitArt";
import { PHOTOS } from "@/art/photos";
import { faceThumbStyle, paintedAvatar } from "@/art/avatarLib";
import { Bar, Chips, Locked, Sheet, btn, card } from "@/components/ui";
import { LIVE, SCENE } from "@/art/bg";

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
const CHANNEL_IMG: Record<string, string> = {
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

/** Chân dung SVG nguyên bản từ gene/ngoại hình NPC: cùng người thì cùng mặt ở
    danh bạ, chat, công ty, hẹn hò; tóc bạc dần theo tuổi, mood đổi miệng. */
function Avatar({ npc, size = 54 }: { npc: Npc; size?: number }) {
  const seed = npc.appearance.gene ?? [...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7); // gene khóa — cùng mặt với profile
  const photo = npc.appearance.photo && npc.age >= 18 && npc.age < 55 ? (PHOTOS.find(x => x.id === npc.appearance.photo)?.img ?? soloOutfitImg(npc.appearance.photo)) : undefined;
  const src = photo ?? npc.appearance.customImage ?? paintedAvatar(npc.female, Math.max(3, npc.age), seed, npc.appearance.preset);
  const hues = [285, 175, 25, 220, 330, 140, 45, 260];
  const h = hues[Math.abs(seed) % hues.length]!;
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full shadow-lg ring-2 ring-white/25" style={{ width: size, height: size,
      background: `radial-gradient(80% 60% at 50% 0%, hsl(${h} 85% 78% / .8), transparent 60%), linear-gradient(160deg, hsl(${h} 55% 38%), hsl(${h} 60% 16%))` }}
      role="img" aria-label={`Chân dung ${npc.name}`}>
      {src && (photo
        ? <img src={src} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: "50% 10%" }} />
        : <img src={src} alt="" loading="lazy" draggable={false} className="absolute max-w-none select-none"
            style={{ ...faceThumbStyle(src, size), filter: "drop-shadow(0 4px 8px rgba(0,0,0,.4))" }} />)}
    </span>
  );
}
export { Avatar };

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

export function RelationsTab({ game, update, setNotice, openNpc, goTab, doDating }: {
  game: Game; update: UpdateFn; setNotice: (s: string) => void; openNpc: (id: string) => void; goTab: (t: string) => void; doDating: () => void;
}) {
  const c = countryOf(game.country);
  const [layer, setLayer] = useState("Gặp gỡ mới");
  const [channel, setChannel] = useState<Channel | null>(null);
  const [intent, setIntent] = useState("");
  const [localOnly, setLocalOnly] = useState(false);
  const [candidate, setCandidate] = useState<Npc | null>(null);
  const [convo, setConvo] = useState<{ step: number; lines: { t: string; me?: boolean }[] }>({ step: 0, lines: [] });
  const [chatId, setChatId] = useState<string | null>(null);
  const [repairOpen, setRepairOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const adultOk = game.age >= 18 && game.rating === "adult" && game.ageVerified;

  // NPC chủ động nhắn theo ký ức/mood — một lần mỗi ngày game, không trừ quota
  useEffect(() => {
    const today = gameDay(game);
    if (game.proactiveDay === today || !game.rels.some(r => !r.blocked && !r.ex)) return;
    update(g => {
      g.proactiveDay = today;
      const pool = g.rels.filter(r => !r.blocked && !r.ex).sort((a, b) => b.trust + b.attraction - (a.trust + a.attraction));
      for (const n of pool.slice(0, 2)) {
        if (Math.random() < .35) continue;
        n.chats ??= [];
        const promiseAge = n.promise && n.promiseDay !== undefined ? today - n.promiseDay : 0;
        n.chats.push({ t: n.promise && promiseAge >= 7
          ? `Bạn từng hứa: “${n.promise}”. ${promiseAge} ngày rồi đó — mình vẫn chờ, nhưng đừng để mình chờ mãi.`
          : pick([
          n.lastMemory ? `Tự nhiên mình nhớ chuyện ${n.lastMemory}. Hôm nay bạn thế nào?` : "Hôm nay mình nghĩ tới bạn. Kể mình nghe một chuyện thật đi.",
          `Cuối tuần này mình rảnh. ${n.interests?.[0] ? `Đi ${n.interests[0]} không?` : "Cafe không?"}`,
          "Đừng biến mất lâu vậy chứ. Mình không thích đoán.",
          n.jealousy > 55 ? "Dạo này bạn bận với ai vậy? Mình hỏi thật đó." : "Mình vừa thấy một chỗ rất hợp với hai đứa mình.",
        ]) });
        n.chats = n.chats.slice(-30);
      }
    }, { silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const search = (ch: Channel, it: string) => {
    const isApp = ch.id.includes("app");
    const q0 = relQuotaPeek(game);
    const used = isApp ? q0.app : q0.random;
    const quota = isApp ? 20 : 10;
    const wUsed = isApp ? q0.wApp : q0.wRandom, wQuota = isApp ? WEEK_QUOTA.app : WEEK_QUOTA.random;
    if (wUsed >= wQuota) { setNotice(`Đã chạm trần tuần ${wQuota} lượt ${isApp ? "app" : "random ngoài đời"} — nhảy ngày không hồi quota; tuần game mới mới mở lại. Danh bạ và người quen vẫn bình thường.`); return; }
    if (used >= quota) { setNotice(`Hết ${quota} lượt ${isApp ? "app dùng chung (dating/Facebook/TikTok/Instagram)" : "random ngoài đời"} của hôm nay — reset 00:00 ngày game ${dayLabel(gameDay(game) + 1)}. Danh bạ, người yêu và NPC chủ động nhắn vẫn bình thường, không trừ lượt.`); return; }
    if (it === "Tình một đêm" && !adultOk) { setNotice("Tình một đêm cần: nhân vật 18+, pack Người lớn 18+ đã bật và xác nhận tuổi (Thêm → Cài đặt)."); return; }
    // không đảm bảo có người hợp: phụ thuộc ngoại hình/giao tiếp/danh tiếng/độ khó
    update(g => { const qq = relQuotaOf(g); if (isApp) { qq.app += 1; qq.wApp = (qq.wApp ?? 0) + 1; } else { qq.random += 1; qq.wRandom = (qq.wRandom ?? 0) + 1; } }, { silent: true });
    const charm = (game.stats.looks + game.stats.social + (game.skills?.["giao-tiep"] ?? 20) + game.stats.fame / 2) / 3.2;
    if (Math.random() * 100 > charm + 38 + diffOf(game).luck * 80) {
      setNotice(pick([
        `Một buổi ở ${ch.name.toLowerCase()} không gặp ai hợp. Đời thật là vậy — giao tiếp, ngoại hình và cộng đồng đều giúp.`,
        "Quẹt mỏi tay, vài hồ sơ lừa đảo bị bạn báo cáo, chưa có match thật.",
        "Người bạn để ý đã có người yêu và nói rõ ngay từ đầu. Tôn trọng và đi tiếp.",
      ]));
      return;
    }
    setConvo({ step: 0, lines: [] });
    setCandidate(encounterNpc(game, ch, it, { localOnly }));
  };

  const accept = (npc: Npc, how: "contact" | "coffee" | "onenight" | "friend") => {
    setCandidate(null);
    update(g => {
      const n = { ...npc, contact: true };
      // Đối phương tự quyết theo xu hướng/nhịp/mục đích của chính họ:
      // đồng ý, hoãn, từ chối, hoặc chỉ làm bạn. Không ai mặc định chấp nhận.
      let cond = "";
      if (how === "coffee" || how === "onenight") {
        const d = npcDecision(g, n, how === "onenight" ? "onenight" : "coffee");
        if (d.verdict === "bạn") {
          n.kind = "bạn"; n.stage = 0; n.lastMemory = `Thẳng thắn với nhau ngay từ đầu ở ${g.city} — làm bạn`;
          g.rels.push(n); applyFx(g, { social: 4 });
          const m = `${d.reason} Đã lưu danh bạ với tư cách bạn bè.`;
          log(g, m, "love"); return m;
        }
        if (d.verdict === "hoãn") {
          g.rels.push(n);
          const m = `${d.reason} Đã lưu danh bạ — nhắn tin tử tế, đừng spam; nhịp là của họ.`;
          log(g, m, "love"); return m;
        }
        if (d.verdict === "không") {
          const m = Math.random() < .18 ? `${n.name} nhắn vài câu rồi… ghosting. Đau nhẹ, nhưng bạn không spam thêm — danh tiếng của bạn cảm ơn.` : d.reason;
          applyFx(g, { happy: -3, stress: 3 }); log(g, m, "love"); return m;
        }
        cond = d.reason ? `${d.reason} ` : ""; // đồng ý có điều kiện thì điều kiện hiện rõ
      }
      if (how === "coffee") { n.attraction = clamp(n.attraction + 12); n.trust = clamp(n.trust + 10); if (n.kind === "yêu") n.stage = Math.max(n.stage, 1); n.lastMemory = `Cà phê đầu tiên ở ${g.city}, nói về ${n.interests?.[0]}`; }
      if (how === "friend") { n.kind = "bạn"; n.stage = 0; n.trust = clamp(n.trust + 12); n.lastMemory = `Làm bạn qua ${n.source}`; }
      if (how === "onenight") {
        n.oneNight = true; n.intimacy = clamp(n.intimacy + 34); n.attraction = clamp(n.attraction + 10);
        n.lastMemory = `Một đêm đồng thuận ở ${g.city}, có bảo vệ và aftercare`;
        const partner = mainRel(g);
        let extra = "";
        if (partner && partner.stage >= 3 && !g.openRelationship) {
          n.affair = true;
          if (Math.random() < 0.34 * (2 - diffOf(g).relDecay / 1.5)) {
            partner.trust = clamp(partner.trust - 38); partner.jealousy = clamp(partner.jealousy + 30);
            extra = ` 🚨 ${partner.name} phát hiện dấu vết. Cuộc nói chuyện sáng hôm sau là khó nhất đời bạn — tin tưởng tụt mạnh, nguy cơ chia tay thật.`;
          } else extra = ` Bạn đã có ${partner.name} — bí mật này sẽ nằm trong ký ức game và có thể quay lại bất cứ năm nào.`;
        }
        g.rels.push(n);
        applyFx(g, { happy: 9, stress: 5 });
        const m = `${cond}🌙 ${n.name} và bạn rõ ràng từ đầu: người lớn, đồng thuận, có bảo vệ, fade-to-black. Sáng hôm sau có cà phê và một câu hỏi thật: lưu danh bạ rồi sao nữa? (Đã lưu — mở Danh bạ để nhắn/gặp lại/thành FWB/hẹn hò hoặc cắt liên lạc.)${extra}`;
        log(g, m, "love"); return m;
      }
      g.rels.push(n);
      applyFx(g, { happy: 6, social: 5 });
      const partner0 = mainRel(g);
      const riskNote = how === "coffee" && partner0 && partner0.id !== n.id && partner0.stage >= 3 && !g.openRelationship
        ? (partner0.jealousy = clamp(partner0.jealousy + 4), ` Bạn đang có ${partner0.name} — một buổi cafe tưởng vô hại cũng để lại dấu vết trong ký ức game.`) : "";
      const m = how === "coffee"
        ? `${cond}Cà phê với ${n.name} (${n.reason}) kéo dài hơn dự tính. Đã lưu danh bạ — ${n.distance}, thích ${n.interests?.join(", ")}.`
        : `Đã lưu ${n.name} vào danh bạ từ ${n.source}. ${n.reason}. Nhắn tin trong Danh bạ hoặc điện thoại.`;
      log(g, m + riskNote, "love"); return m + riskNote;
    }, { act: "meet", hours: how === "onenight" ? 4 : how === "coffee" ? 2.5 : 0.5 });
  };

  const layers = ["Gặp gỡ mới", "Danh bạ", "Hẹn hò / Bạn đời", "Bạn bè", "Công việc", "Gia đình & con cái"];
  const contacts = game.rels.filter(r => !r.blocked && `${r.name} ${r.source ?? ""} ${r.city} ${r.job}`.toLowerCase().includes(q.toLowerCase()));
  const chatNpc = game.rels.find(r => r.id === chatId);

  const npcCard = (r: Npc) => (
    <article key={r.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-start gap-3">
        <Avatar npc={r} size={80} />
        <div className="min-w-0 flex-1">
          <div className="font-black leading-tight">{r.name}, {r.age}</div>
          <div className="text-xs text-[var(--dim)]">{r.job} · {r.city}, {countryOf(r.country).name}{r.distance ? ` · ${r.distance}` : ""}</div>
          {r.source && <div className="text-[11px] font-semibold text-[var(--teal)]">Gặp qua {r.source}{r.metYear ? ` · ${r.metYear}` : ""}{r.oneNight ? " · từng tình một đêm" : ""}{r.affair ? " · bí mật" : ""}</div>}
        </div>
        <span className="shrink-0 rounded-full bg-[var(--coral)]/15 px-2.5 py-1 text-[11px] font-bold text-[var(--coral)]">
          {r.ex ? "Người cũ" : r.kind === "bạn" ? "Bạn bè" : r.kind === "công việc" ? "Công việc" : r.kind === "fwb" ? "FWB" : STAGES[r.stage]}
        </span>
      </div>
      <p className="py-2 text-sm text-[#c6cddd]">{r.personality}.{r.reason ? ` ${r.reason}.` : ""}{r.lastMemory ? ` Ký ức: ${r.lastMemory}.` : ""}</p>
      <div className="space-y-1.5">
        <Bar label="Sức hút" value={r.attraction} color="#f06a6a" />
        <Bar label="Tin tưởng" value={r.trust} color="#3ec6b8" />
        <Bar label="Thân mật" value={r.intimacy} color="#f08ac0" />
      </div>
      {(() => { const h = relHealth(game, r); const silent = r.lastContact !== undefined && r.lastContact > 10000 ? gameDay(game) - r.lastContact : null; return (
        <div className="mt-2.5 rounded-2xl bg-white/[.04] p-3">
          <p className="num text-[13px]"><b className={h.score >= 55 ? "text-[var(--teal)]" : h.score >= 40 ? "text-[var(--accent)]" : "text-[var(--coral)]"}>Sức khỏe quan hệ {h.score}/100 · {h.label}</b>
            {silent !== null && <span className="text-[var(--dim)]"> · liên lạc gần nhất {silent === 0 ? "hôm nay" : `${silent} ngày trước`}</span>}
            {(r.resentment ?? 0) > 35 && <span className="text-[var(--coral)]"> · giận ngầm {r.resentment}</span>}
            {r.jealousy > 45 && <span className="text-[var(--accent)]"> · ghen {r.jealousy}</span>}</p>
          <p className="pt-1 text-[13px] leading-relaxed text-[#c6cddd]"><b>Bước tiếp theo:</b> {h.next}</p>
          {r.promise ? (
            <p className="pt-1.5 text-[13px]"><span className="rounded-full bg-[var(--accent)]/18 px-2.5 py-1 font-bold text-[var(--accent)]">🤝 Đã hứa: {r.promise}</span>{" "}
              <button type="button" className="min-h-9 rounded-full bg-[var(--teal)] px-3 text-xs font-black text-black"
                onClick={() => update(g => {
                  const n = g.rels.find(x => x.id === r.id)!; const kept = n.promise; n.promise = undefined; n.promiseDay = undefined;
                  n.trust = clamp(n.trust + 7); n.lastContact = gameDay(g); n.lastMemory = `Bạn giữ lời: ${kept}`;
                  const m = `Bạn giữ lời với ${n.name}: ${kept}. Tin tưởng +7 — người ta nhớ ai giữ lời.`;
                  log(g, m, "love"); return m;
                }, { act: "rel-promise-keep" })}>Đã giữ lời</button></p>
          ) : !r.ex && (
            <p className="flex flex-wrap items-center gap-1.5 pt-1.5">
              <span className="text-xs font-bold text-[var(--dim)]">Đặt một lời hứa nhỏ:</span>
              {[`Cafe cuối tuần này`, `Nhắn tin hỏi thăm tuần này`, `Đi ${r.interests?.[0] ?? "dạo"} cùng nhau`].map(t => (
                <button key={t} type="button" className="min-h-9 rounded-full bg-white/8 px-3 text-xs font-bold"
                  onClick={() => update(g => {
                    const n = g.rels.find(x => x.id === r.id)!; n.promise = t; n.promiseDay = gameDay(g);
                    const m = `Bạn hứa với ${n.name}: ${t}. Lời hứa nằm trên thẻ của họ — giữ lời để tin tưởng tăng, để lâu họ sẽ nhắc.`;
                    log(g, m, "love"); return m;
                  }, { act: "rel-promise" })}>{t}</button>
              ))}
            </p>
          )}
          {!r.ex && ((r.resentment ?? 0) > 35 || r.jealousy > 45 || repairOpen === r.id) && (() => {
            const tense = (r.resentment ?? 0) > 35 || r.jealousy > 45;
            const coolLeft = Math.max(0, (game.relCooldown?.[`repair:${r.id}`] ?? 0) - gameDay(game));
            return (
            <div className="pt-2">
              <p className="text-xs font-black text-[var(--coral)]">{tense
                ? `Hòa giải — ${r.name} đang ${[(r.resentment ?? 0) > 35 ? `giận ngầm ${r.resentment}` : "", r.jealousy > 45 ? `ghen ${r.jealousy}` : ""].filter(Boolean).join(" · ")}. Chọn cách tiếp cận (kết quả theo tin tưởng/tương thích/giận/ghen thật):`
                : `Nói chuyện khó với ${r.name} trước khi có chuyện — giận ngầm ${r.resentment ?? 0}, ghen ${r.jealousy}. Chủ động mở lời khi mọi thứ còn nhẹ:`}</p>
              {coolLeft > 0
                ? <p className="pt-1.5 text-xs font-semibold text-[var(--dim)]">Vừa nói chuyện sâu xong — để {coolLeft} ngày cho lời nói lắng xuống rồi hãy mở lại. Ép nói liên tục chỉ làm người kia đóng cửa.</p>
                : (
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {([["apology", "Xin lỗi cụ thể, không biện minh"], ["listen", "Lắng nghe hết, không cắt lời"], ["space", "Cho không gian, hẹn ngày nói lại"]] as const).map(([how, label]) => (
                  <button key={how} type="button" className="min-h-9 rounded-full bg-[var(--coral)]/16 px-3 text-xs font-bold text-[#ffb4b4]"
                    onClick={() => { setRepairOpen(null); update(g => {
                      const n = g.rels.find(x => x.id === r.id)!;
                      const res = n.resentment ?? 0;
                      const warmth = n.trust + n.compat - res * .6 - n.jealousy * .3;
                      let m: string;
                      const wasTense = res > 35 || n.jealousy > 45;
                      if (!wasTense && how !== "space") {
                        // Chủ động nói chuyện khó khi mọi thứ còn nhẹ: rẻ hơn
                        // hòa giải sau khi đã rạn, và NPC ghi nhận sự chủ động.
                        n.resentment = clamp(res - 10); n.jealousy = clamp(n.jealousy - 8);
                        n.trust = clamp(n.trust + (how === "listen" ? 5 : 4));
                        n.intimacy = clamp(n.intimacy + 3);
                        m = how === "listen"
                          ? `Bạn chủ động hỏi ${n.name} điều gì đang làm họ không thoải mái — trước khi nó thành chuyện lớn. Họ kể thật, giận ngầm/ghen giảm, tin tưởng +5.`
                          : `Bạn xin lỗi ${n.name} về những lần vô tâm nhỏ trước khi chúng tích tụ. Họ ngạc nhiên rồi cười: “Bạn để ý thật đấy.” Tin tưởng +4, thân mật tăng.`;
                      } else if (how === "space") {
                        n.resentment = clamp(res - 12); n.jealousy = clamp(n.jealousy - 6);
                        n.promise = "Nói lại chuyện đang vướng vào cuối tuần"; n.promiseDay = gameDay(g);
                        m = `Bạn cho ${n.name} không gian và chốt ngày nói lại (lời hứa nằm trên thẻ). Giận ngầm giảm, nhưng chuyện chưa xong — giữ lời hẹn ấy mới là hòa giải thật.`;
                      } else if (warmth > 55) {
                        n.resentment = clamp(res - (how === "apology" ? 34 : 28));
                        n.jealousy = clamp(n.jealousy - (how === "listen" ? 22 : 14));
                        n.trust = clamp(n.trust + (how === "apology" ? 6 : 8));
                        n.intimacy = clamp(n.intimacy + 4);
                        m = how === "apology"
                          ? `Lời xin lỗi cụ thể của bạn chạm đúng chỗ đau của ${n.name}. Họ nói: “Cảm ơn vì đã không biện minh.” Giận ngầm tan phần lớn, tin tưởng tăng.`
                          : `Bạn nghe ${n.name} nói hết lần đầu tiên sau nhiều tuần. Hóa ra chuyện lớn hơn bạn nghĩ — và nhẹ đi khi được nói ra. Ghen/giận giảm rõ.`;
                      } else if (warmth > 25) {
                        n.resentment = clamp(res - 16); n.jealousy = clamp(n.jealousy - 8); n.trust = clamp(n.trust + 2);
                        m = `${n.name} chưa nguôi hẳn nhưng đã mềm lại: “Để mình nghĩ thêm.” Hòa giải đi được nửa đường — một hành động tử tế nữa trong vài ngày tới sẽ quyết định.`;
                      } else {
                        n.resentment = clamp(res - 5); n.trust = clamp(n.trust - 2);
                        m = `${n.name} chưa sẵn sàng: “Giờ nói gì cũng thành cãi.” Bạn rút lui đúng lúc — ép hòa giải khi người kia chưa nguôi chỉ làm vết rạn sâu thêm. Thử lại sau vài ngày yên tĩnh.`;
                      }
                      n.lastContact = gameDay(g);
                      g.relCooldown ??= {}; g.relCooldown[`repair:${n.id}`] = gameDay(g) + 3;
                      n.lastMemory = wasTense
                        ? `Cuộc hòa giải ${how === "apology" ? "bằng lời xin lỗi cụ thể" : how === "listen" ? "bằng lắng nghe" : "bằng cho nhau không gian"}`
                        : `Bạn chủ động nói chuyện khó ${how === "listen" ? "bằng lắng nghe" : how === "apology" ? "bằng lời xin lỗi sớm" : "bằng cho nhau không gian"}`;
                      n.chats ??= []; n.chats.push({ t: !wasTense ? "Mình thích cách bạn chủ động nói chuyện. Đừng đợi có chuyện mới nói nhé."
                        : warmth > 55 ? "Cảm ơn bạn đã nói chuyện thật hôm nay. Mình nhẹ lòng hơn nhiều." : "Mình cần thêm chút thời gian. Đừng biến mất là được." });
                      n.chats = n.chats.slice(-30);
                      log(g, m, "love"); return m;
                    }, { act: "rel-repair", hours: 1.5 }); }}>{label}</button>
                ))}
              </div>
              )}
            </div>
            ); })()}
        </div> ); })()}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setChatId(r.id)} className="flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-3.5 text-sm font-black text-black"><MessageCircle size={15} /> Nhắn tin</button>
        <button type="button" onClick={() => openNpc(r.id)} className="min-h-10 rounded-xl bg-[var(--coral)] px-3.5 text-sm font-black text-black">Hồ sơ & hẹn hò</button>
        {!r.ex && <button type="button" aria-expanded={repairOpen === r.id} onClick={() => setRepairOpen(repairOpen === r.id ? null : r.id)}
          className="min-h-10 rounded-xl bg-[var(--coral)]/16 px-3.5 text-sm font-bold text-[#ffb4b4]">
          {(r.resentment ?? 0) > 35 || r.jealousy > 45 ? "💬 Hòa giải ngay" : "💬 Nói chuyện khó"}</button>}
        <button type="button" onClick={() => goTab("shopping")} className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold">Mua quà / nhẫn</button>
        <button type="button" aria-label={`Chặn ${r.name}`} onClick={() => update(g => { const n = g.rels.find(x => x.id === r.id)!; n.blocked = true; return `Đã chặn ${r.name}. Ranh giới của bạn, quyền của bạn.`; }, { act: "block" })}
          className="grid h-10 w-10 place-items-center rounded-xl bg-white/6 text-[var(--dim)]"><Ban size={15} /></button>
      </div>
    </article>
  );

  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Quan hệ · {game.city}, {c.name}</h2>
      <p className="text-sm text-[var(--dim)]">{c.dating} Gặp gỡ theo nơi đang sống: chủ yếu người {c.name}, người nước ngoài nhiều hơn ở khu du lịch/sân bay.</p>
      <Chips items={layers} value={layer} onChange={setLayer} label="Tầng quan hệ" />
      {(() => { const qq = relQuotaPeek(game); const partner = mainRel(game); return (
        <section aria-label="Lượt làm quen hôm nay" className="mb-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <b className="text-sm">Lượt làm quen hôm nay · {dayLabel(gameDay(game))}</b>
            <span className="num text-sm"><b className="text-[var(--teal)]">{10 - qq.random}/10</b> random ngoài đời</span>
            <span className="num text-sm"><b className="text-[var(--accent)]">{20 - qq.app}/20</b> app dùng chung</span>
            <span className="text-xs text-[var(--dim)]">reset 00:00 ngày game · trần tuần {qq.wRandom}/35 random, {qq.wApp}/70 app (nhảy ngày không farm được) · năng lượng xã hội 20/ngày · tối đa 12 phiên sâu/ngày, 3 với một người · danh bạ & NPC chủ động không trừ lượt</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2" aria-hidden>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[var(--teal)]" style={{ width: `${(10 - qq.random) * 10}%` }} /></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[var(--accent)]" style={{ width: `${(20 - qq.app) * 5}%` }} /></div>
          </div>
          {partner && partner.stage >= 3 && (
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#e8c9a8]">
              Bạn đang có <b>{partner.name}</b> ({(STAGES[partner.stage] ?? "").toLowerCase()}){game.openRelationship ? " với thỏa thuận quan hệ mở — vẫn phải giữ giới hạn đã hứa." : " — game không khóa việc tìm người khác, nhưng ghen, nghi ngờ và bị phát hiện là thật: tin nhắn, người quen nhìn thấy, chi tiết không khớp. Ngoại tình bị lộ làm tin tưởng tụt mạnh và có thể dẫn tới ly thân/ly hôn."}
            </p>
          )}
        </section> ); })()}
      {(() => {
        const active = game.rels.filter(r => !r.blocked && !r.ex);
        if (!active.length) return null;
        const today = gameDay(game);
        const neglected = active.filter(r => r.lastContact !== undefined && r.lastContact > 10000 && today - r.lastContact >= 45).sort((a, b) => (a.lastContact ?? 0) - (b.lastContact ?? 0));
        const atRisk = active.filter(r => (r.stage >= 2 && r.trust < 40) || r.jealousy > 60 || (r.resentment ?? 0) > 55);
        const close = active.filter(r => r.trust >= 65);
        const avgTrust = Math.round(active.reduce((a, r) => a + r.trust, 0) / active.length);
        const byKind = (k: string) => active.filter(r => r.kind === k).length;
        return (
          <section aria-label="Sức khỏe mạng lưới quan hệ" className="mb-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <b className="text-sm">Mạng lưới của bạn</b>
              <span className="num text-sm text-[var(--dim)]">{active.length} người · tin tưởng trung bình {avgTrust} · {close.length} người rất thân</span>
              <span className="num text-xs text-[var(--dim)]">bạn {byKind("bạn")} · công việc {byKind("công việc")} · đang tìm hiểu/hẹn hò {active.filter(r => r.kind === "yêu" || r.stage >= 1).length}</span>
            </div>
            {(() => {
              const queue = active.map(r => ({ r, h: relHealth(game, r) })).sort((a, b) => b.h.urgency - a.h.urgency).slice(0, 3);
              return queue.length ? (
                <div className="pt-2.5" aria-label="Ưu tiên chăm quan hệ">
                  <b className="text-[13px]">Ưu tiên chăm sóc hôm nay</b>
                  <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3">
                    {queue.map(({ r, h }, i) => (
                      <button key={r.id} type="button" onClick={() => openNpc(r.id)} className="rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3 text-left">
                        <span className="num text-xs font-black text-[var(--accent)]">#{i + 1} · {h.score}/100</span>
                        <b className="block truncate text-sm">{r.name}</b>
                        <span className="line-clamp-2 text-xs leading-snug text-[var(--dim)]">{h.next}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}
            {!!atRisk.length && (
              <p className="pt-2 text-[13px] leading-relaxed">
                <b className="text-[var(--coral)]">Cần chăm sóc:</b>{" "}
                {atRisk.slice(0, 4).map(r => (
                  <button key={r.id} type="button" onClick={() => { setLayer("Danh bạ"); setRepairOpen(r.id); setQ(r.name); }} className="mr-1.5 min-h-9 rounded-full bg-[var(--coral)]/15 px-3 text-xs font-bold text-[var(--coral)]">
                    💬 Hòa giải {r.name} · {r.jealousy > 60 ? `ghen ${r.jealousy}` : (r.resentment ?? 0) > 55 ? "đang giận ngầm" : `tin tưởng ${r.trust}`}
                  </button>
                ))}
                <span className="text-[var(--dim)]">bấm để tới thẳng thẻ của họ và chọn cách hòa giải.</span>
              </p>
            )}
            {!!neglected.length && (
              <p className="pt-1.5 text-[13px] leading-relaxed">
                <b className="text-[var(--accent)]">Lâu chưa liên lạc:</b>{" "}
                {neglected.slice(0, 4).map(r => (
                  <button key={r.id} type="button" onClick={() => openNpc(r.id)} className="mr-1.5 min-h-9 rounded-full bg-[var(--accent)]/15 px-3 text-xs font-bold text-[var(--accent)]">
                    {r.name} · {today - (r.lastContact ?? today)} ngày
                  </button>
                ))}
                <span className="text-[var(--dim)]">quan hệ nguội dần nếu bỏ bê — một tin nhắn tử tế rẻ hơn một lời xin lỗi.</span>
              </p>
            )}
            {!atRisk.length && !neglected.length && <p className="pt-1.5 text-[13px] text-[var(--dim)]">Không ai đang giận ngầm hay bị bỏ bê quá lâu. Mạng lưới khỏe là tài sản đời thật.</p>}
          </section>
        );
      })()}

      {layer === "Gặp gỡ mới" && (
        <div>
          {game.age >= 18 && game.rating !== "safe" && (
            <button type="button" onClick={doDating} className={`${btn} mb-3 min-h-13 bg-[var(--coral)] py-3 text-black`}>
              <Heart size={18} /> Kịch bản hẹn hò của năm (storylet, 1 lượt)
            </button>
          )}
          {game.age < 18 && <p className="mb-3 rounded-2xl bg-[var(--surface)] p-3.5 text-sm">Dưới 18: chỉ kết bạn cùng tuổi qua trường, công viên, câu lạc bộ. Dating/tình một đêm khóa cứng.</p>}
          {game.age >= 18 && (
            <label className="mb-3 flex flex-wrap items-center gap-2.5 text-sm font-semibold">Bạn bị thu hút bởi
              <select aria-label="Xu hướng của bạn" value={game.attractedTo}
                onChange={e => update(g => { g.attractedTo = e.target.value; return `Đã cập nhật xu hướng của bạn: ${e.target.value}. Người bạn gặp và cách game ghép mối sẽ theo lựa chọn này — còn mỗi NPC vẫn có xu hướng và quyết định riêng.`; }, { act: "preference" })}
                className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3">
                <option value="nữ">Nữ</option><option value="nam">Nam</option><option value="tất cả">Tất cả</option>
                <option value="chưa rõ">Chưa rõ / đang khám phá</option><option value="không tìm quan hệ">Không tìm quan hệ tình cảm</option>
              </select>
              <span className="text-xs font-normal text-[var(--dim)]">Đổi bất cứ lúc nào; NPC cũng có xu hướng riêng và tự đồng ý/hoãn/từ chối.</span>
            </label>
          )}
          <label className="mb-3 flex items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" checked={localOnly} onChange={e => setLocalOnly(e.target.checked)} className="h-5 w-5" />
            Bộ lọc: chỉ người địa phương (giảm mạnh người nước ngoài)
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {CHANNELS.map(ch => {
              const locked = game.age < ch.minAge;
              return (
                <button key={ch.id} type="button" disabled={locked}
                  onClick={() => { setChannel(ch); setIntent(ch.intents[0]!); }}
                  className={`overflow-hidden rounded-3xl border text-left ${channel?.id === ch.id ? "border-[var(--coral)]" : "border-[var(--border)]"} bg-[var(--surface)] disabled:opacity-45`}>
                  <span className="relative block">
                    <img src={CHANNEL_IMG[ch.id]} alt="" loading="lazy" className="h-20 w-full object-cover sm:h-24" />
                    {locked && <span className="absolute right-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-black text-white">Từ {ch.minAge} tuổi</span>}
                  </span>
                  <span className="block p-3">
                    <b className="block text-[13px] leading-tight">{ch.name}</b>
                    <span className="line-clamp-2 text-[11px] leading-tight text-[var(--dim)]">{ch.desc}</span>
                    <span className="num mt-1 block text-[11px] font-black text-[var(--teal)]">~{Math.round((1 - ch.foreign) * 100)}% người {c.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {channel && (
            <section className={`${card} mt-3 border-[var(--coral)]/45`}>
              <b>{channel.name} — bạn tìm gì?</b>
              <div className="flex flex-wrap gap-1.5 py-2">
                {channel.intents.filter(i => game.age >= 18 || i === "Kết bạn" || i === "Cộng đồng sở thích").map(i => (
                  <button key={i} type="button" onClick={() => setIntent(i)} aria-pressed={intent === i}
                    className={`min-h-10 rounded-full px-3.5 text-[13px] font-bold ${intent === i ? "bg-[var(--coral)] text-black" : "bg-white/8"}`}>{i}{i === "Tình một đêm" ? " 18+" : ""}</button>
                ))}
              </div>
              {intent === "Tình một đêm" && !adultOk && <Locked text="Tình một đêm cần nhân vật 18+, pack Người lớn 18+ opt-in và xác nhận tuổi. Bật ở Thêm → Cài đặt." />}
              <button type="button" onClick={() => search(channel, intent)}
                className={`${btn} mt-2 min-h-13 bg-[var(--accent)] py-3 text-[var(--on-accent)] disabled:opacity-40`}>
                <Sparkles size={17} /> Tìm người mới — còn {channel.id.includes("app") ? `${20 - relQuotaPeek(game).app}/20 lượt app` : `${10 - relQuotaPeek(game).random}/10 lượt random`} hôm nay
              </button>
              <p className="pt-1.5 text-xs text-[var(--dim)]">Kết quả phụ thuộc ngoại hình {game.stats.looks}, giao tiếp, danh tiếng {game.stats.fame}, mood và độ khó. NPC có thể từ chối/ghosting — spam sẽ bị chặn và mất danh tiếng.</p>
            </section>
          )}
        </div>
      )}

      {layer === "Danh bạ" && (
        <div>
          <label className="flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
            <Search size={16} className="text-[var(--dim)]" />
            <input aria-label="Tìm trong danh bạ" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm tên, nguồn gặp, thành phố, nghề…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <p className="py-2 text-xs text-[var(--dim)]"><BookUser size={13} className="mr-1 inline" />{contacts.length} liên hệ · nguồn gặp, ký ức, lịch sử chat và trạng thái đều được giữ qua reload/revert.</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{contacts.map(npcCard)}</div>
          {!contacts.length && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Danh bạ trống. Gặp người mới qua app, cafe hoặc hội nhóm rồi lưu lại đây.</p>}
        </div>
      )}
      {layer === "Hẹn hò / Bạn đời" && (
        <div>
          <div className="mb-3 flex items-start" aria-label="Tiến trình quan hệ">
            {["Làm quen", "Bạn bè", "Tìm hiểu", "Hẹn hò", "Chính thức", "Sống chung", "Kết hôn"].map((l, i) => (
              <div key={l} className="flex flex-1 flex-col items-center">
                <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-black ${i <= (mainRel(game)?.stage ?? 0) + 1 ? "bg-[var(--coral)] text-black" : "bg-white/10 text-[var(--dim)]"}`}>{i + 1}</span>
                <span className="pt-1 text-center text-[9px] font-bold leading-tight text-[var(--dim)]">{l}</span>
              </div>
            ))}
          </div>
          <p className="pb-3 text-xs text-[var(--dim)]">Điều kiện nhìn thấy được: chính thức cần sức hút+tin tưởng cao, sống chung cần tin tưởng, cầu hôn cần cam kết+tin tưởng và nhẫn. Quà không mua đứt tình cảm; bỏ bê thì quan hệ nguội dần theo độ khó. Xu hướng của bạn: bị thu hút bởi {game.attractedTo} — đồng tính/song tính đều là đời thật trong game.</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{game.rels.filter(r => !r.blocked && (r.kind === "yêu" || r.kind === "fwb" || (!r.kind && r.stage >= 1))).map(npcCard)}</div>
          {!game.rels.some(r => r.kind === "yêu" || (!r.kind && r.stage >= 1)) && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có ai đặc biệt. Mục Gặp gỡ mới đầy kênh — app, cafe, bạn chung giới thiệu…</p>}
        </div>
      )}
      {layer === "Bạn bè" && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{game.rels.filter(r => !r.blocked && r.kind === "bạn").map(npcCard)}
        {!game.rels.some(r => r.kind === "bạn") && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có bạn trong danh bạ. Công viên, trường, gym và hội nhóm là nơi bắt đầu.</p>}</div>}
      {layer === "Công việc" && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{game.rels.filter(r => !r.blocked && r.kind === "công việc").map(npcCard)}
        {!game.rels.some(r => r.kind === "công việc") && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có đối tác. Gặp qua nơi làm việc/coworking hoặc sự kiện nghề.</p>}</div>}
      {layer === "Gia đình & con cái" && <FamilyPanel game={game} update={update} goTab={goTab} openNpc={openNpc} />}
      {false && (
        <section className={card}>
          <b className="flex items-center gap-2"><Users size={18} className="text-[var(--teal)]" /> {game.familySituation ?? "Gia đình"}</b>
          <p className="pt-1.5 text-sm text-[#c6cddd]">{game.family}{game.guardian ? ` Người giám hộ: ${game.guardian}.` : ""}</p>
          <button type="button" onClick={() => goTab("giapha")} className={`${btn} mt-3 bg-white text-black`}>Mở cây gia phả & tương tác họ hàng</button>
        </section>
      )}

      {candidate && channel && (
        <Sheet onClose={() => setCandidate(null)} label={`Hồ sơ ${candidate.name}`}>
          <p className="text-[11px] font-black uppercase tracking-[.16em] text-[var(--coral)]">{channel.name} · {intent} · {candidate.distance}</p>
          <div className="mt-3 flex items-start gap-3">
            <div className="w-32 shrink-0">
              <Avatar2D appearance={candidate.appearance} age={candidate.age} female={candidate.female}
                seed={[...candidate.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} height={196} mood={candidate.mood} />
            </div>
            <div className="min-w-0">
              <h3 className="text-2xl font-black leading-tight">{candidate.name}, {candidate.age}</h3>
              <p className="text-sm text-[var(--dim)]">{candidate.job} · đang ở {candidate.city} · quốc tịch {countryOf(candidate.country).name}</p>
              <p className="text-xs font-semibold text-[var(--teal)]">{candidate.reason} · {candidate.language}</p>
            </div>
          </div>
          <p className="pt-3 text-sm leading-relaxed text-[#c6cddd]">{candidate.personality}. Thích {candidate.interests?.join(", ")}. Trạng thái: {candidate.status}. Tâm trạng: {candidate.mood?.toLowerCase()}.</p>
          {game.age >= 18 && (() => { const o = orientationOf(game, candidate); return (
            <p className="pt-1.5 text-[13px] text-[#c6cddd]">{o.known
              ? <>Họ tự chia sẻ: bị thu hút bởi <b>{o.to}</b> · mục đích: {o.lookingFor} · nhịp {o.pace}.</>
              : <>Xu hướng và mục đích: <b>họ chưa chia sẻ</b> — không đoán từ ngoại hình hay nghề; chỉ biết khi họ tự nói, và lời mời nào cũng do họ quyết.</>}</p>); })()}
          <p className="pt-1 text-sm"><span className="text-[var(--teal)]">Green flag: {candidate.green.toLowerCase()}</span> · <span className="text-[var(--coral)]">lưu ý: {candidate.red.toLowerCase()}</span></p>
          <div className="mt-3 space-y-1.5">
            <Bar label="Hấp dẫn" value={candidate.attraction} color="#f06a6a" />
            <Bar label="Tương thích" value={candidate.compat} color="#7aa2f7" />
            <Bar label="Ngoại hình" value={candidate.looks} color="#f08ac0" />
          </div>
          {(() => {
            const single = /độc thân/i.test(candidate.status ?? "");
            const score = Math.round((candidate.attraction + candidate.compat + candidate.trust) / 3 + (single ? 8 : -14) + (/vui|tốt|tò/i.test(candidate.mood ?? "") ? 6 : /mệt|kín/i.test(candidate.mood ?? "") ? -7 : 0) + (channel.id === "ban-chung" ? 9 : 0));
            const signals: [boolean, string][] = [
              [single, single ? "Trạng thái độc thân, nói rõ ngay từ hồ sơ" : `Trạng thái: ${(candidate.status ?? "").toLowerCase()} — chưa chắc họ muốn làm quen`],
              [candidate.attraction >= 55, candidate.attraction >= 55 ? "Ánh mắt và cách trả lời cho thấy họ có hứng thú" : "Hứng thú còn thấp, đừng ép nhịp"],
              [candidate.compat >= 55, candidate.compat >= 55 ? `Cùng gu ${candidate.interests?.[0] ?? "sở thích"} và nhịp sống` : "Sở thích/nhịp sống khác nhau khá nhiều"],
              [!/mệt|kín/i.test(candidate.mood ?? ""), `Tâm trạng: ${(candidate.mood ?? "").toLowerCase()}`],
              [channel.id === "ban-chung" || candidate.trust >= 45, channel.id === "ban-chung" ? "Có bạn chung bảo chứng" : candidate.trust >= 45 ? "Bối cảnh an toàn, họ khá thoải mái" : "Người lạ hoàn toàn — lòng tin cần thời gian"],
            ];
            return (
              <section aria-label="Tín hiệu đồng ý làm quen" className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <b className="text-sm">Họ có muốn làm quen không?</b>
                  <span className={`text-sm font-black ${score >= 62 ? "text-[var(--teal)]" : score >= 45 ? "text-[var(--accent)]" : "text-[var(--coral)]"}`}>
                    {score >= 62 ? "Có vẻ mở lòng" : score >= 45 ? "Chưa chắc — hãy chậm" : "Khép kín lúc này"}
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-[13px] leading-relaxed">
                  {signals.map(([ok, t]) => <li key={t} className={ok ? "text-[#c6e8dd]" : "text-[#e8c9a8]"}>{ok ? "✓" : "•"} {t}</li>)}
                </ul>
                <p className="pt-2 text-xs text-[var(--dim)]">Tín hiệu không phải lời hứa: NPC vẫn có thể đồng ý, từ chối, hoãn, ghosting hoặc đặt ranh giới. Tôn trọng câu trả lời luôn là lựa chọn đúng.</p>
              </section>
            );
          })()}
          {convo.step < 3 ? (() => {
            const rounds: [string, [string, string, number][]][] = [
              [`${candidate.name} ${channel.id.includes("app") ? "nhắn lại sau vài phút" : "ngẩng lên, hơi tò mò"}: “${pick(["Chào bạn. Mình ít khi trả lời người lạ đó.", "Ồ, chào. Bạn hay tới đây à?", "Hi. Hồ sơ của bạn trông… thật hơn đa số."])}”`, [
                [`Hỏi đúng sở thích: “Bạn thích ${candidate.interests?.[0] ?? "cà phê"} từ khi nào?”`, `“Hỏi đúng chủ đề rồi. ${candidate.interests?.[0] ?? "Cái đó"} là cả một câu chuyện…”`, 3],
                ["Hài hước nhẹ, tự nhiên", "“😂 Được đó. Bạn ngoài đời cũng duyên vậy hả?”", 2],
                ["Khoe thu nhập và xe ngay câu đầu", "“Ờ… chúc mừng bạn nhé.” (Họ nguội đi rõ rệt.)", -2],
                ["Lịch sự, ngắn gọn, tôn trọng", "“Cảm ơn bạn đã tử tế. Mình thích cách mở đầu này.”", 1],
              ]],
              [`“Mình là người ${candidate.personality.toLowerCase()}. Còn bạn, ngoài công việc thì bạn là ai?”`, [
                ["Kể thật một điều nhỏ mà thật về mình", "“Mình thích câu trả lời không cố gắng gây ấn tượng.”", 3],
                [`Chia sẻ điểm chung về ${candidate.interests?.[1] ?? "thành phố này"}`, "“Thật á? Ít người hiểu cái đó lắm.”", 2],
                ["Trả lời như CV tuyển dụng", "“Nghe như bạn đang phỏng vấn mình vậy.”", 0],
                ["Hỏi dồn chuyện riêng tư", "“Mình chưa quen bạn đủ để kể chuyện đó.”", -2],
              ]],
              [`“${candidate.status === "Độc thân" ? "Mình đang độc thân và không vội." : candidate.status + "."} Bạn tìm điều gì, thật lòng?”`, [
                [`Thẳng thắn: “${intent}, và mình tôn trọng nhịp của bạn.”`, "“Rõ ràng vậy là tốt. Mình cũng vậy.”", 3],
                ["“Cứ để mọi thứ tự nhiên, cafe trước đã.”", "“Nghe hợp lý. Cafe thì mình chịu.”", 2],
                ["Hứa hẹn quá lớn ngay lần đầu", "“Mới quen mà… mình hơi sợ đó.”", -2],
                ["Đặt ranh giới của mình, nhẹ nhàng", "“Người biết mình muốn gì luôn hấp dẫn.”", 2],
              ]],
            ];
            const [q, choices] = rounds[convo.step]!;
            return (
              <section aria-label="Bắt chuyện" className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[var(--dim)]">Bắt chuyện · lượt {convo.step + 1}/3 · đúng ngữ cảnh +1–3, sai thì 0 hoặc trừ</p>
                {convo.lines.map((l, i) => <p key={i} className={`pt-1.5 text-sm ${l.me ? "text-right text-[var(--accent)]" : "text-[#c6cddd]"}`}>{l.t}</p>)}
                <p className="pt-2 text-sm font-semibold leading-relaxed">{q}</p>
                <div className="mt-2.5 grid gap-1.5">
                  {choices.map(([t, reply, pts]) => (
                    <button key={t} type="button" className="min-h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-left text-sm font-bold"
                      onClick={() => {
                        setCandidate(c => c ? { ...c, attraction: clamp(c.attraction + pts), trust: clamp(c.trust + Math.max(-2, pts - 1)), compat: clamp(c.compat + (pts > 1 ? 1 : 0)) } : c);
                        setConvo(v => ({ step: v.step + 1, lines: [...v.lines, { t, me: true }, { t: `${reply}${pts > 0 ? ` (sức hút +${pts})` : pts < 0 ? ` (sức hút ${pts})` : " (không đổi)"}` }] }));
                      }}>{t}</button>
                  ))}
                </div>
                <button type="button" onClick={() => setConvo(v => ({ ...v, step: 3 }))} className="mt-2 min-h-10 text-xs font-bold text-[var(--dim)]">Bỏ qua trò chuyện</button>
              </section>
            );
          })() : (
          <div className="mt-4 space-y-2">
            {convo.lines.length > 0 && <p className="rounded-2xl bg-[var(--surface2)] p-3 text-[13px] leading-relaxed text-[#c6cddd]">{convo.lines.at(-1)?.t}</p>}
            {intent === "Tình một đêm" && adultOk && (
              <button type="button" onClick={() => accept(candidate, "onenight")} className={`${btn} min-h-13 bg-[var(--coral)] py-3 text-black`}>
                🌙 Đồng thuận tình một đêm (18+, có bảo vệ, fade-to-black)</button>
            )}
            <button type="button" onClick={() => accept(candidate, "coffee")} className={`${btn} bg-[var(--accent)] text-[var(--on-accent)]`}><Coffee size={17} /> Mời cafe / gặp mặt</button>
            <button type="button" onClick={() => accept(candidate, "contact")} className={`${btn} bg-white text-black`}><BookUser size={17} /> Xin số, lưu danh bạ</button>
            <button type="button" onClick={() => accept(candidate, "friend")} className={`${btn} bg-white/9 text-sm`}>Chỉ làm bạn</button>
            <button type="button" onClick={() => setCandidate(null)} className={`${btn} bg-white/6 text-sm`}><X size={15} /> Bỏ qua</button>
          </div>)}
          <p className="pt-2 text-xs text-[var(--dim)]">NPC có thể từ chối, bận hoặc ghosting. Tôn trọng ranh giới luôn là lựa chọn đúng.</p>
        </Sheet>
      )}

      {chatNpc && (
        <Sheet onClose={() => setChatId(null)} label={`Nhắn tin với ${chatNpc.name}`}>
          <div className="flex items-center gap-3">
            <Avatar npc={chatNpc} size={48} />
            <div><b>{chatNpc.name}</b><p className="text-xs text-[var(--dim)]">{chatNpc.source ?? "Danh bạ"} · {chatNpc.mood ?? "Đang online"}{chatNpc.lastMemory ? ` · nhớ: ${chatNpc.lastMemory}` : ""}</p></div>
          </div>
          <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
            {!(chatNpc.chats?.length) && <p className="text-sm text-[var(--dim)]">Chưa có tin nhắn. Mở đầu bằng điều thật về họ, đừng “hi”.</p>}
            {(chatNpc.chats ?? []).map((m, i) => (
              <div key={i} className={`flex ${m.me ? "justify-end" : ""}`}>
                <p className={`max-w-[82%] rounded-3xl px-3.5 py-2.5 text-sm leading-relaxed ${m.me ? "rounded-br-md bg-[var(--accent)] text-black" : "rounded-bl-md bg-[var(--surface2)]"}`}>{m.t}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2">
            {([
              ["Lịch sự, hỏi về sở thích", `Mình thấy bạn thích ${chatNpc.interests?.[0] ?? "cà phê"} — kể mình nghe với?`, pick([`Ồ bạn để ý thật đó. ${chatNpc.interests?.[0] ?? "Cái đó"} là cả một câu chuyện dài…`, "Haha, hỏi đúng chủ đề rồi. Cuối tuần này bạn rảnh không?"]), { attraction: 6, trust: 6 }],
              ["Hài hước nhẹ", "Một câu đùa vừa đủ, không cố quá.", pick(["😂 Được đó. Bạn ngoài đời cũng vậy hả?", "Thôi được, bạn thắng vòng mở đầu."]), { attraction: 8, trust: 3 }],
              ["Mời cafe cuối tuần", `Cuối tuần này cafe ở ${game.city} không? Quán yên, mình biết chỗ hay.`, pick(["Được! Thứ Bảy nhé. Đừng đến trễ đó.", "Tuần này mình bận, tuần sau thì ok. Nhắc mình nhé?"]), { attraction: 7, trust: 7 }],
              ...(chatNpc.oneNight ? [["Sáng hôm sau: nhắn tử tế", "Tối qua vui thật. Bạn về nhà ổn chứ? Mình muốn gặp lại — lần này là cafe ban ngày.", pick(["Mình cũng nghĩ vậy đó. Cafe nhé, lần này nói chuyện thật.", "Cảm ơn bạn đã tử tế. Mình cần chút thời gian, nhưng đừng biến mất."]), { trust: 10, intimacy: 5 }] as [string, string, string, Record<string, number>]] : []),
              ...(adultOk && chatNpc.age >= 18 && chatNpc.intimacy > 35 ? [["Thả thính 18+ (đồng thuận)", "Mình nghĩ về bạn hơi nhiều tối nay…", pick(["Vậy thì đừng chỉ nghĩ. Cuối tuần này nhé? 🌙", "Hư đó. Nhưng mình thích sự thẳng thắn này."]), { attraction: 9, intimacy: 8 }] as [string, string, string, Record<string, number>]] : []),
              ...(chatNpc.lastMemory ? [["Nhắc lại ký ức chung", `Mình vẫn nhớ ${chatNpc.lastMemory}. Hôm đó vui thật.`, pick(["Bạn nhớ cả chuyện đó sao? …Mình cũng vậy.", "Đó là một trong những ngày mình thích nhất đó."]), { trust: 8, intimacy: 5 }] as [string, string, string, Record<string, number>]] : []),
              ...(chatNpc.goal ? [["Hỏi về mục tiêu của họ", `Dạo này chuyện “${chatNpc.goal}” tới đâu rồi? Mình cổ vũ thật lòng đó.`, pick(["Cảm ơn bạn đã nhớ. Đang tiến triển, chậm mà chắc.", "Bạn là người hiếm hoi hỏi mà không phán xét."]), { trust: 8, attraction: 4 }] as [string, string, string, Record<string, number>]] : []),
              ...(chatNpc.promise ? [["Chốt lời hứa đã đặt", `Về lời hứa “${chatNpc.promise}” — mình chốt lịch cụ thể nhé, không để trôi nữa.`, pick(["Ừ, chốt đi. Mình thích người nói là làm.", "Được. Lần này mình tin bạn đó."]), { trust: 7 }] as [string, string, string, Record<string, number>]] : []),
              ["Đặt ranh giới", "Mình thích nói chuyện, nhưng muốn chậm lại một chút.", "Cảm ơn bạn đã nói rõ. Chậm mà thật vẫn hơn.", { trust: 9 }],
            ] as [string, string, string, Record<string, number>][]).map(([t, me, reply, fx]) => (
              <button key={t} type="button" className="min-h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-left text-sm font-bold"
                onClick={() => update(g => {
                  const n = g.rels.find(x => x.id === chatNpc.id)!;
                  n.chats ??= []; n.chats.push({ t: me, me: true });
                  if (Math.random() < 0.14) { n.chats.push({ t: "… (đã xem, chưa trả lời — có thể họ bận, đừng spam)" }); return `${n.name} chưa trả lời. Một tin nhắn là đủ; tôn trọng khoảng lặng.`; }
                  n.chats.push({ t: reply }); n.lastContact = gameDay(g);
                  applyFx(g, fx, n);
                  if (n.kind === "yêu" && n.stage === 1 && n.attraction > 64 && n.trust > 48) n.stage = 2;
                  return undefined;
                }, { act: "chat", silent: true })}>{t}</button>
            ))}
          </div>
          {chatNpc.oneNight && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="w-full text-xs font-black uppercase tracking-wider text-[var(--dim)]">Sau tình một đêm, hai bạn là gì?</span>
              {([["FWB có thỏa thuận", "fwb"], ["Tìm hiểu hẹn hò thật", "yêu"], ["Làm bạn", "bạn"]] as const).map(([t, k]) => (
                <button key={k} type="button" className="min-h-10 rounded-full bg-white/9 px-3.5 text-sm font-bold"
                  onClick={() => update(g => { const n = g.rels.find(x => x.id === chatNpc.id)!; n.kind = k; if (k === "yêu") n.stage = Math.max(n.stage, 2); n.lastMemory = `Từ một đêm thành ${t.toLowerCase()}`; const m = `Bạn và ${n.name} thống nhất: ${t.toLowerCase()}. Rõ ràng là tử tế.`; log(g, m, "love"); return m; }, { act: "rel-define" })}>{t}</button>
              ))}
              <button type="button" className="min-h-10 rounded-full bg-white/6 px-3.5 text-sm font-bold text-[var(--dim)]"
                onClick={() => { setChatId(null); update(g => { const n = g.rels.find(x => x.id === chatNpc.id)!; n.blocked = true; return `Cắt liên lạc với ${n.name} trong êm đẹp. Ký ức vẫn ở lại, người thì không.`; }, { act: "block" }); }}>Cắt liên lạc</button>
            </div>
          )}
        </Sheet>
      )}
    </main>
  );
}

/** Hôn nhân, thai kỳ, con cái và thế hệ tiếp theo — trạng thái thật trong
    save: đăng ký kết hôn, tài sản chung, khám thai theo tuần, sinh/đặt
    tên/khai sinh, chăm con theo tuổi, ly hôn/custody/cấp dưỡng, thừa kế. */
function FamilyPanel({ game, update, goTab, openNpc }: { game: Game; update: UpdateFn; goTab: (t: string) => void; openNpc: (id: string) => void }) {
  const c = countryOf(game.country);
  const [babyName, setBabyName] = useState("");
  const partner = mainRel(game);
  const today = gameDay(game);
  const preg = game.pregnancy;
  const weeks = preg ? Math.max(0, Math.floor((today - preg.sinceDay) / 7)) : 0;
  const kids = game.familyTree ? childrenOf(game.familyTree, game.familyTree.selfId) : [];
  const stageOf = (a: number) => a < 1 ? "Sơ sinh" : a < 3 ? "Nhũ nhi" : a < 6 ? "Mẫu giáo" : a < 12 ? "Tiểu học" : a < 18 ? "Thiếu niên" : a < 26 ? "Đại học / đầu đời" : "Trưởng thành";
  const careOf = (a: number): [string, number, string] =>
    a < 3 ? ["Đêm thức trông con, khám nhi, đồ sơ sinh", 900, "Con ngủ trên ngực bạn; mệt đến mức đẹp."]
    : a < 6 ? ["Mẫu giáo tốt, đọc truyện mỗi tối", 1400, "Con kể lại cả ngày bằng giọng của chính bạn."]
    : a < 12 ? ["Học thêm vừa đủ, thể thao, đi chơi cuối tuần", 1800, "Con khoe điểm và cả vết xước đầu gối."]
    : a < 18 ? ["Học phí, định hướng, nghe nhiều hơn giảng", 2600, "Một cuộc nói chuyện thật sau bữa tối — hiếm và quý."]
    : a < 26 ? ["Hỗ trợ đại học / khởi đầu, không kiểm soát", 4200, "Con tự quyết định và gọi về khi cần."]
    : ["Bữa cơm gia đình, giúp khi con thật sự cần", 700, "Con đã có đời sống riêng; bạn là nhà để về."];

  return (
    <div className="space-y-3">
      <section className={card}>
        <b className="flex items-center gap-2"><Users size={18} className="text-[var(--teal)]" /> {game.marriage ? `Đã kết hôn với ${game.marriage.name}` : partner && partner.stage >= 3 ? `Đang có ${partner.name} · ${STAGES[partner.stage]}` : game.familySituation ?? "Gia đình"}</b>
        <p className="pt-1.5 text-sm leading-relaxed text-[#c6cddd]">
          {game.marriage
            ? `Đăng ký kết hôn năm ${game.marriage.year} ở ${game.marriage.place}. Tài sản chung hiện tại: ${moneyFmt(game.money, c)} tiền mặt${game.assets.length ? `, ${game.assets.join(", ").toLowerCase()}` : ""}${(game.inventory ?? []).length ? `, ${(game.inventory ?? []).length} món đồ giá trị` : ""}. Ly hôn sẽ chia tài sản chung và xét quyền nuôi con — quyết định ở hồ sơ bạn đời.`
            : `${game.family}${game.guardian ? ` Người giám hộ: ${game.guardian}.` : ""} Lộ trình thật: tìm hiểu → chính thức → sống chung → nhẫn ở Shopping → cầu hôn → đăng ký kết hôn → tài sản chung.`}
        </p>
        {game.custody && <p className="mt-2 rounded-2xl bg-[var(--accent)]/10 p-3 text-sm"><b>Sau ly hôn với {game.custody.with}:</b> {game.custody.arrangement}. Cấp dưỡng {moneyFmt(game.custody.supportPerYear, c)}/năm — con cái không phải chiến trường.</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => goTab("giapha")} className="min-h-11 rounded-xl bg-white px-4 text-sm font-black text-black">Cây gia phả</button>
          {partner && <button type="button" onClick={() => openNpc(partner.id)} className="min-h-11 rounded-xl bg-[var(--coral)] px-4 text-sm font-black text-black">Hồ sơ {partner.name}</button>}
          <button type="button" onClick={() => goTab("shopping")} className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold">Nhẫn / đồ cho con</button>
        </div>
      </section>

      {game.wedding && (() => {
        const w = game.wedding;
        const STEPS: [string, string, number, string][] = [
          ["ring", "Nhẫn cầu hôn từ Shopping", 0, "Đã trao nhẫn lúc cầu hôn."],
          ["family", "Dạm ngõ, hai gia đình gặp nhau", 600, "Trà, mâm quả, ngày cưới và những cái gật đầu của người lớn."],
          ["venue", "Địa điểm: nhà hàng sân vườn / khách sạn / quê nhà", 4200, "Đặt cọc sảnh, âm thanh, ánh sáng, phương án trời mưa."],
          ["guests", "Danh sách khách + thiệp mời", 500, "Hai bên rà danh sách ba lần; thiệp giấy cho người lớn, thiệp online cho bạn bè."],
          ["outfits", "Trang phục: váy cưới, vest, áo dài", 1800, "Thử đồ hai lần, sửa từng centimet."],
          ["photo", "Chụp ảnh cưới + quay phim", 1400, "Một buổi chụp ở nơi hai bạn gặp nhau lần đầu."],
          ["party", "Tiệc cưới, hoa, bánh, nhạc", 5200, "Thực đơn thử trước, hoa theo mùa, playlist không có bài buồn."],
          ["legal", "Đăng ký kết hôn", 120, "Giấy tờ, chữ ký, và khoảnh khắc pháp lý yên lặng nhất."],
          ["honeymoon", "Tuần trăng mật", 2600, "Vé, phòng nhìn ra biển, điện thoại để chế độ im lặng."],
        ];
        const remaining = STEPS.filter(([id]) => !w.done.includes(id));
        return (
          <section className={`${card} border-[var(--accent)]/55`}>
            <b className="text-lg">Chuẩn bị hôn lễ với {w.name}</b>
            <p className="num pt-1 text-sm text-[var(--dim)]">Đã xong {w.done.length}/{STEPS.length} bước · đã chi {moneyFmt(w.budget, c)} · {w.guests} khách dự kiến. Làm từng bước theo ngân sách của bạn, không ai bắt cưới lớn.</p>
            <div className="mt-3 space-y-1.5">
              {STEPS.map(([id, t, base, d]) => {
                const done = w.done.includes(id);
                const cost = Math.round(base * Math.max(c.cost, .5));
                return (
                  <div key={id} className={`flex items-center gap-3 rounded-2xl border p-3 ${done ? "border-[var(--teal)]/40 bg-[var(--teal)]/8" : "border-[var(--border)]"}`}>
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${done ? "bg-[var(--teal)] text-black" : "bg-white/10"}`}>{done ? "✓" : "·"}</span>
                    <div className="min-w-0 flex-1"><b className="block text-sm leading-tight">{t}</b><p className="text-xs text-[var(--dim)]">{d}</p></div>
                    {!done && (
                      <button type="button" className="num min-h-10 shrink-0 rounded-xl bg-white px-3 text-xs font-black text-black"
                        onClick={() => update(g => {
                          if (!g.wedding) return;
                          if (g.money < cost) return `Bước “${t}” cần ${moneyFmt(cost, c)}. Cưới nhỏ lại, hoãn, hoặc kiếm thêm — đám cưới không đáng để nợ cả đời.`;
                          g.money -= cost; g.wedding.budget += cost; g.wedding.done.push(id);
                          if (id === "guests") g.wedding.guests = g.money > 30000 ? 220 : g.money > 8000 ? 120 : 60;
                          applyFx(g, { happy: 4, stress: 3 });
                          const m = `Hôn lễ: xong “${t}” (−${moneyFmt(cost, c)}). ${d}`;
                          log(g, m, "love"); return m;
                        }, { act: "wedding-step" })}>{cost ? moneyFmt(cost, c) : "Làm"}</button>
                    )}
                  </div>
                );
              })}
            </div>
            <button type="button" disabled={remaining.some(([id]) => ["legal", "venue", "party"].includes(id))}
              className={`${btn} mt-3 bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-40`}
              onClick={() => update(g => {
                if (!g.wedding) return;
                const npc = g.rels.find(x => x.id === g.wedding!.npcId);
                if (npc) { npc.stage = 5; npc.commit = clamp(npc.commit + 8); npc.lastMemory = `đám cưới ở ${g.city} năm ${g.year}, ${g.wedding.guests} khách`; }
                g.marriage = { npcId: g.wedding.npcId, name: g.wedding.name, year: g.year, place: g.city };
                if (!g.flags.includes("married")) g.flags.push("married");
                const total = g.wedding.budget, guests = g.wedding.guests, name = g.wedding.name;
                const skipped = STEPS.filter(([id]) => !g.wedding!.done.includes(id)).map(([, t]) => t.split(":")[0]);
                g.wedding = null; g.weddingNightDone = false;
                applyFx(g, { happy: 16, fame: 5, stress: -4 });
                const m = `Hôn lễ của bạn và ${name} ở ${g.city}: ${guests} khách, hai gia đình, lời thề tự viết, tổng chi ${moneyFmt(total, c)}${skipped.length ? ` (bỏ qua ${skipped.join(", ").toLowerCase()} — cưới theo cách của hai bạn)` : ""}. Đăng ký kết hôn xong, tài sản và trách nhiệm từ nay là chung. Đêm nay là đêm động phòng.`;
                log(g, m, "love"); return m;
              }, { act: "wedding-day" })}>
              {remaining.some(([id]) => ["legal", "venue", "party"].includes(id)) ? "Cần địa điểm, tiệc và đăng ký kết hôn trước" : "Tổ chức hôn lễ"}
            </button>
          </section>
        );
      })()}

      {game.marriage && !game.weddingNightDone && (
        <section className={`${card} border-[var(--coral)]/50`}>
          <b className="text-lg">Đêm động phòng</b>
          <p className="pt-1.5 text-sm leading-relaxed text-[#c6cddd]">
            Phòng cưới yên tĩnh sau một ngày dài: hoa còn thơm, váy áo treo ngay ngắn, hai bạn cuối cùng cũng chỉ còn là hai người.
            Không có kịch bản bắt buộc nào cả — chỉ có đồng thuận, sự dịu dàng và điều cả hai thật sự muốn. Cảnh thân mật luôn fade-to-black.
          </p>
          {!(game.rating === "adult" && game.ageVerified && game.age >= 18)
            ? <p className="pt-2 text-sm text-[var(--dim)]">Cảnh 18+ cần bật pack Người lớn và xác nhận tuổi ở Thêm → Cài đặt. Đêm cưới của bạn vẫn ấm áp ngoài màn hình.</p>
            : (
              <div className="mt-3 grid gap-1.5">
                {([
                  ["Thân mật có biện pháp tránh thai", "safe", "Hai bạn nói rõ điều mình muốn, dùng biện pháp bảo vệ, chậm và dịu dàng (fade-to-black). Sáng hôm sau là bữa sáng muộn, nhẫn còn mới nguyên trên tay và cảm giác: à, hóa ra là người này."],
                  ["Bắt đầu kế hoạch sinh con", "baby", "Hai bạn đã bàn từ trước: bỏ biện pháp tránh thai, gần gũi trong yêu thương (fade-to-black). Chưa ai biết kết quả — chỉ biết đây là điều cả hai cùng chọn."],
                  ["Chỉ ôm nhau ngủ — hôm nay đủ dài rồi", "sleep", "Tẩy trang, ăn mì gói trong phòng cưới, cười về những khoảnh khắc hỏng bét của buổi tiệc rồi ngủ thiếp đi trong tay nhau. Đôi khi đó mới là đêm động phòng thật nhất."],
                ] as [string, string, string][]).map(([t, k, out]) => (
                  <button key={k} type="button" className="min-h-12 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-left text-sm font-bold"
                    onClick={() => update(g => {
                      g.weddingNightDone = true;
                      const npc = g.rels.find(x => x.id === g.marriage?.npcId);
                      if (npc) { npc.intimacy = clamp(npc.intimacy + (k === "sleep" ? 3 : 6)); npc.trust = clamp(npc.trust + 3); npc.lastMemory = "đêm động phòng sau hôn lễ"; }
                      let extra = "";
                      if (k === "baby" && npc && !g.pregnancy && Math.random() < .45) {
                        g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: true };
                        extra = " Vài tuần sau, que thử hai vạch — tuần trăng mật hóa ra còn mang theo một người nữa.";
                      }
                      applyFx(g, { happy: 10, stress: -6 });
                      log(g, out + extra, "love"); return out + extra;
                    }, { act: "wedding-night" })}>{t}</button>
                ))}
              </div>
            )}
        </section>
      )}

      {preg && (
        <section className={`${card} border-[var(--coral)]/50`}>
          <b className="text-lg">Thai kỳ · tuần {Math.min(weeks, 42)}/40</b>
          <p className="pt-1 text-sm text-[#c6cddd]">{preg.planned ? "Có kế hoạch" : "Ngoài kế hoạch, đã quyết định giữ con"} · cùng {preg.npcName} · đã khám thai {preg.checks} lần {preg.twins && weeks >= 12 ? " · siêu âm thấy sinh đôi" : ""} · dự sinh quanh {dayLabel(preg.sinceDay + 280)}.</p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.min(100, weeks * 2.5)} aria-label="Tiến trình thai kỳ">
            <div className="h-full rounded-full bg-[var(--coral)]" style={{ width: `${Math.min(100, weeks * 2.5)}%` }} />
          </div>
          <p className="pt-2 text-sm text-[var(--dim)]">{weeks < 13 ? "Tam cá nguyệt đầu: nghén, siêu âm, xét nghiệm sàng lọc, axit folic." : weeks < 28 ? "Tam cá nguyệt giữa: thai máy, siêu âm hình thái, chuẩn bị phòng và tiền." : weeks < 37 ? "Tam cá nguyệt cuối: khám dày hơn, giỏ đồ đi sinh, kế hoạch nghỉ thai sản." : "Đủ tháng — em bé có thể chào đời bất cứ lúc nào."}</p>
          <label className="mt-3 block text-sm font-bold">Tên dự định đặt cho con
            <input value={babyName} onChange={e => setBabyName(e.target.value)} maxLength={48} placeholder="Để trống thì game đặt tên theo văn hóa nơi ở"
              className="mt-1 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm outline-none" />
          </label>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button type="button" className="min-h-11 rounded-xl bg-white px-4 text-sm font-black text-black"
              onClick={() => update(g => {
                if (!g.pregnancy) return;
                const cost = Math.round(180 * Math.max(c.cost, .5) * (g.medical?.insured ? .25 : 1));
                if (g.money < cost) return `Khám thai cần ${moneyFmt(cost, c)} — bảo hiểm ở Shopping giảm mạnh chi phí này.`;
                g.money -= cost; g.pregnancy.checks += 1; applyFx(g, { happy: 3, stress: -3 });
                const m = `Khám thai lần ${g.pregnancy.checks} (tuần ${weeks}): bác sĩ siêu âm, tim thai khỏe, dặn dinh dưỡng và lịch khám tiếp theo. −${moneyFmt(cost, c)}${g.medical?.insured ? " (bảo hiểm đỡ phần lớn)" : ""}.`;
                log(g, m, "love"); return m;
              }, { act: "pregnancy-check" })}>Khám thai</button>
            <button type="button" disabled={weeks < 36} className="min-h-11 rounded-xl bg-[var(--coral)] px-4 text-sm font-black text-black disabled:opacity-40"
              onClick={() => update(g => {
                if (!g.pregnancy || !g.familyTree) return;
                const npc = g.rels.find(x => x.id === g.pregnancy!.npcId);
                const twins = !!g.pregnancy.twins;
                const cost = Math.round((twins ? 3400 : 2400) * Math.max(c.cost, .5) * (g.medical?.insured ? .3 : 1));
                g.money -= cost; g.children += twins ? 2 : 1;
                const kid = addChild(g.familyTree, g.year, npc ? { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age } : null);
                if (babyName.trim()) kid.name = babyName.trim();
                const kid2 = twins ? addChild(g.familyTree, g.year, npc ? { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age } : null) : null;
                const checks = g.pregnancy.checks; g.pregnancy = null;
                applyFx(g, { happy: 14, stress: 8, health: -3 });
                if (npc) { npc.commit = clamp(npc.commit + 6); npc.lastMemory = `${kid.name} chào đời năm ${g.year}`; }
                const m = `${twins && kid2 ? `Sinh đôi! ${kid.name} và ${kid2.name} cùng` : kid.name} chào đời tại bệnh viện ${g.city} sau ${checks} lần khám thai — khai sinh, quốc tịch, sổ tiêm chủng đầy đủ, ngoại hình di truyền từ cả hai (−${moneyFmt(cost, c)} viện phí). Gia phả có thêm một nhánh; từ nay chi phí nuôi con là một dòng thật trong ngân sách.`;
                log(g, m, "love"); return m;
              }, { act: "birth" })}>{weeks < 36 ? `Sinh khi đủ tháng (tuần 36+, hiện ${weeks})` : "Vào viện sinh con"}</button>
          </div>
          <p className="pt-2 text-xs text-[var(--dim)]">Thời gian thai kỳ chạy theo đồng hồ game; tăng tuổi cũng đưa thai kỳ tới ngày sinh.</p>
        </section>
      )}

      <section>
        <h3 className="font-black">Con cái · {kids.length || game.children}</h3>
        {!kids.length && <p className="mt-2 rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có con trong gia phả. Có con theo kế hoạch, ngoài kế hoạch hoặc nhận con nuôi đều là đời thật trong game — bắt đầu từ hồ sơ người bạn đời.</p>}
        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
          {kids.map(k => {
            const a = Math.max(0, game.year - k.birthYear);
            const [care, base, out] = careOf(a);
            const cost = Math.round(base * Math.max(c.cost, .5));
            return (
              <article key={k.id} className="flex gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="w-20 shrink-0 overflow-hidden rounded-2xl bg-white">
                  <Avatar2D appearance={k.appearance} age={a} female={k.female} seed={[...k.id].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 11)} height={132} />
                </div>
                <div className="min-w-0 flex-1">
                  <b className="block truncate">{k.name}</b>
                  <p className="text-xs text-[var(--dim)]">{a} tuổi · {stageOf(a)}{a >= 18 && k.job ? ` · ${k.job}` : ""} · gắn bó {k.closeness}/100</p>
                  <p className="line-clamp-2 pt-1 text-xs text-[#c6cddd]">{k.events.at(-1) ?? k.traits.join(", ")}</p>
                  <button type="button" className="mt-2 min-h-10 rounded-xl bg-white/9 px-3 text-xs font-black"
                    onClick={() => update(g => {
                      if (g.money < cost) return `${care} cần ${moneyFmt(cost, c)}. Nuôi con tốn tiền thật — cắt chỗ khác hoặc kiếm thêm.`;
                      g.money -= cost;
                      const kid = g.familyTree?.people.find(x => x.id === k.id);
                      if (kid) kid.closeness = clamp(kid.closeness + 3);
                      applyFx(g, { happy: 5, stress: 2 });
                      const m = `${care} cho ${k.name} (${a} tuổi, −${moneyFmt(cost, c)}). ${out}`;
                      log(g, m, "love"); return m;
                    }, { act: "child-care" })}>{care.split(",")[0]} · {moneyFmt(cost, c)}</button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="pt-3 text-xs leading-relaxed text-[var(--dim)]">
          Con lớn lên thật trong gia phả: học hành, nghề nghiệp, quan hệ và con của chúng. Khi nhân vật qua đời, bạn chọn tiếp tục chơi bằng con hoặc cháu, thừa kế tài sản còn lại sau thuế và tranh chấp — dòng họ không dừng ở một đời.
        </p>
      </section>
    </div>
  );
}
