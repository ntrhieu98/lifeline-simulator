import { CAREERS, DATING, EDU, LEVELS, LIFE, type Career, type Choice, type Country, type Rating, type Scenario } from "@/data/content";
import type { Appearance } from "@/components/Character3D";
import { appearanceForOrigin } from "./appearance";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import type { PlaceRef } from "@/data/geo/cities";
import { addChild, ageFamily, generateFamily, personOf, type FamilyTree } from "./family";
import { CONTEXTS } from "@/data/contexts";
import { STORYLETS, callbackStorylet, directStory, type Memory, type StoryChoice, type Tier } from "@/data/storylets";

export interface Stats { happy: number; health: number; smart: number; looks: number; stress: number; fame: number; social: number }
export interface Npc {
  id: string; name: string; age: number; female: boolean; country: string; city: string; job: string;
  personality: string; green: string; red: string; looks: number; stage: number;
  attraction: number; trust: number; intimacy: number; compat: number; jealousy: number; commit: number;
  appearance: Appearance; ex?: boolean;
  goal?: string; fear?: string; secret?: string; respect?: number; gratitude?: number; resentment?: number;
  kind?: "yêu" | "bạn" | "công việc" | "quen" | "fwb"; affair?: boolean; mood?: string; lastMemory?: string;
  source?: string; metYear?: number; distance?: string; reason?: string; interests?: string[];
  status?: string; language?: string; contact?: boolean; blocked?: boolean; chats?: { t: string; me?: boolean }[]; note?: string; oneNight?: boolean; lastContact?: number;
  /** Xu hướng/nhịp/mục đích của chính NPC — sinh độc lập, không suy từ
      ngoại hình, nghề hay tính cách. known = họ đã tự chia sẻ (hồ sơ app
      hoặc nói thẳng), chưa known thì người chơi không được biết trước. */
  orientation?: Orientation;
  /** Lời hứa cụ thể người chơi tự đặt với NPC này + ngày game đặt; giữ lời
      thì tin tưởng tăng thật, để quá lâu NPC sẽ nhắc (agency hai chiều). */
  promise?: string; promiseDay?: number;
}
export interface Orientation { to: "nữ" | "nam" | "tất cả" | "chưa rõ"; pace: "chậm" | "vừa" | "nhanh"; lookingFor: string; known?: boolean; ace?: boolean; demi?: boolean; aro?: boolean }
export interface Pack { name: string; enabled: boolean; scenarios: Scenario[] }
export interface Game {
  v: number; name: string; female: boolean; attractedTo: string; age: number; year: number;
  country: string; city: string; appearance: Appearance; traits: string[]; stats: Stats;
  money: number; edu: number; eduProgress: number; career: { id: string; level: number; years: number; perf: number; xp?: number; tasksDone?: number; company?: string; warnings?: number; fans?: number; staff?: number; capital?: number; kpi?: number; pip?: boolean; salaryMul?: number; lastNegotiateDay?: number } | null;
  rels: Npc[]; log: { age: number; year: number; text: string; kind: string; city?: string; money?: number }[];
  flags: string[]; seen: string[]; pending: string[]; actionsLeft: number; assets: string[];
  children: number; alive: boolean; cause: string; rating: Rating; ageVerified: boolean;
  packs: Pack[]; avatar: string; family: string; lowQuality: boolean; seed: number;
  /** Trường bổ sung từ bản tương tác — optional để save cũ vẫn mở được. */
  visited?: string[]; streak?: number; combo?: number;
  /** Địa lý toàn cầu: nơi ở thật (GeoNames), yêu thích và lịch sử di chuyển. */
  place?: PlaceRef | null; favorites?: PlaceRef[];
  travelLog?: { year: number; kind: string; place: PlaceRef }[];
  familyTree?: FamilyTree; birthInfo?: { weightKg: number; lengthCm: number; date: string };
  /** Vật phẩm/nhà ở chi tiết (Detail.tsx). */
  inventory?: { id: string; catalogId: string; name: string; kind: string; year: number; price: number; color: string; condition: number; km?: number; battery?: number; plate?: string; upgrades: string[] }[];
  home?: { id: string; style: string; condition: number; boughtYear: number; rented: boolean; decor: string[] };
  /** Đồng hồ realtime từ 01/01/2026 + hoạt động đời thực (Activities.tsx). */
  clock?: { day: number; hour: number; min?: number; sec?: number };
  portfolio?: Record<string, { shares: number; avg: number }>;
  bank?: { savings: number; debt: number; credit: number; insured: boolean; license: boolean };
  pet?: { name: string; kind: string; age: number; bond: number } | null;
  trophies?: string[]; sportSkill?: Record<string, number>;
  /** 6 trụ cột cốt truyện: ký ức, thói quen/trait, trạng thái Story Director. */
  memories?: Memory[]; habits?: Record<string, number>;
  storyState?: { cooldowns: Record<string, number>; intensity: number; lastTier: Tier };
  quest?: { year: number; id: string; claimed: boolean } | null;
  phoneYear?: number; swipes?: number; chats?: number;
  /** Giấy tờ & vé (Travel.tsx): passport/visa/bằng lái/vé đã mua. */
  docs?: {
    passport?: { no: string; issued: number; expires: number; country: string; pending?: boolean };
    visas?: Record<string, { type: string; purpose: string; expires: number; stay: string }>;
    license?: { no: string; expires: number; classes: string };
    insured?: boolean;
    birthCert?: boolean; // giấy khai sinh — sơ sinh chưa có, cha mẹ đăng ký
    visaAttempts?: Record<string, number>; // lần nộp visa bị từ chối — bổ sung hồ sơ thì cơ hội tăng
    idCard?: boolean;    // CCCD/ID theo mốc tuổi của quốc gia
  };
  tickets?: { id: string; to: string; country: string; mode: string; detail: string; price: number; year: number; used?: boolean }[];
  /** Mở rộng đời sống: hoàn cảnh gia đình, kỹ năng/chứng chỉ, y tế, pháp lý, mạng xã hội. */
  familySituation?: string; guardian?: string;
  skills?: Record<string, number>; certs?: string[];
  medical?: { conditions: { id: string; name: string; sev: number; since: number }[]; lastCheck?: number; insured?: boolean };
  crime?: { heat: number; record: number; prisonYears: number; served: number; good: number; offenses: string[]; gamblingLock?: boolean; gambled?: number; probation?: number; reduced?: number; sentence?: number };
  social?: { followers: number; posts: number; unread: number; chats: { who: string; text: string; me?: boolean; year: number }[] };
  recentPlaces?: string[]; favPlaces?: string[]; jobHistory?: string[];
  openRelationship?: boolean;
  difficulty?: Difficulty; lifeId?: string; branch?: string; reverts?: number; creditScore?: number; burnout?: number;
  company?: { name: string; culture: string; size: string; staff: { name: string; age: number; role: string; level: number; dept: string; perf: number; personality: string; rel: number; female: boolean }[] };
  projects?: { name: string; kind: string; year: number; result: string; score: number }[];
  applyCooldown?: Record<string, number>;
  clockSpeed?: number; use3D?: boolean; autoPause?: boolean; perilWarned?: number; wealthClass?: string;
  yearly?: { year: number; age: number; money: number; health: number; happy: number; fame: number; city: string }[];
  /** Quota làm quen theo ngày game + cooldown hành động sâu + chống farm điểm. */
  yearPaid?: { year: number; salary: number; living: number; months: number[] };
  relQuota?: { day: number; random: number; app: number; week?: number; wRandom?: number; wApp?: number };
  relCooldown?: Record<string, number>; // khóa npc:hành động → ngày game mở lại
  fxDay?: { day: number; counts: Record<string, number>; totals: Record<string, number> };
  pregnancy?: { npcId: string; npcName: string; sinceDay: number; checks: number; planned: boolean; twins?: boolean } | null;
  custody?: { with: string; supportPerYear: number; arrangement: string } | null;
  marriage?: { npcId: string; name: string; year: number; place: string } | null;
  proactiveDay?: number;
  /** Giới hạn tương tác sâu mỗi ngày game + kế hoạch hôn lễ. */
  relDay?: { day: number; total: number; perNpc: Record<string, number> };
  wedding?: { npcId: string; name: string; done: string[]; budget: number; guests: number; venue: string } | null;
  weddingNightDone?: boolean;
  football?: { pos: string; club: string; pace: number; skill: number; stamina: number; vision: number; goals: number; apps: number; contract: number; injured: number; level: number };
  /** Sổ cái tiền (ledger): mọi biến động tiền qua update() đều ghi lại —
      nguồn sự thật chống farm/reload và để người chơi soi dòng tiền. */
  ledger?: { day: number; year: number; delta: number; balance: number; note: string; tx?: string; act?: string; cat?: string }[];
  /** Cooldown từng nút (ngày game mở lại) + giao dịch đã ghi nhận (idempotency) + phiếu lương gần nhất. */
  actCd?: Record<string, number>;
  txDone?: string[];
  payslip?: { month: number; year: number; gross: number; bhxh: number; bhyt: number; bhtn: number; tax: number; net: number; living: number };
  saveVersion?: number;
  goalsDone?: string[]; ambition?: string;
  /** Nhiệm vụ tuần: baseline chụp lúc nhận, tiến độ = hiện tại − baseline. */
  weekQuest?: { week: number; base: Record<string, number>; claimed: string[] };
  /** Kế hoạch hôm nay: trọng tâm người chơi chọn + việc đã tick trong ngày
      game + chuỗi ngày trọn bộ. Tick tốn giờ rảnh thật, mỗi việc một lần/ngày. */
  dayPlan?: { day: number; focus: string; done: string[]; streak: number; lastFullDay: number };
  /** Lịch sống: năng lượng/giờ rảnh đã dùng hôm nay + telemetry chống lặp thật. */
  energyDay?: { day: number; used: number; hours: number };
  telemetry?: { beats: number; repeats90: number; callbacks: number; jumps: number; decisions: number; week: number; weekDecisions: number };
  properties?: { id: string; group: string; name: string; city: string; area: number; price: number; rentYr: number; condition: number; tenant?: string; leaseYears?: number; loan?: number; boughtYear: number }[];
  /** Kế hoạch nghề 90 ngày: baseline chụp lúc chọn trọng tâm, tiến độ là
      hiệu số trạng thái thật (XP/hiệu suất/kỹ năng/burnout), thưởng một lần. */
  careerPlan?: { focus: string; jobId: string; startDay: number; baseXp: number; basePerf: number; baseSkill: number; baseBurnout: number; baseLevel?: number; claimed?: boolean };
}
export type Difficulty = "de" | "thuong" | "kho" | "sinh-ton";
/** Độ khó: hệ số thật, khó nhưng công bằng — rủi ro lớn luôn có cảnh báo và đường phục hồi. */
export const DIFFICULTIES: Record<Difficulty, { label: string; desc: string; living: number; salary: number; tax: number; price: number; jobBar: number; layoff: number; disease: number; stress: number; relDecay: number; heat: number; actions: number; startMoney: number; trainFail: number; luck: number }> = {
  "de":       { label: "Dễ", desc: "Kể chuyện thư thả: tiền đủ, bệnh nhẹ, cơ hội nhiều", living: .8, salary: 1.12, tax: .06, price: .9, jobBar: -8, layoff: .5, disease: .5, stress: .7, relDecay: .5, heat: .7, actions: 14, startMoney: 1.6, trainFail: .04, luck: .06 },
  "thuong":   { label: "Thường", desc: "Đời thật vừa phải: phải đi làm, tiết kiệm và chăm quan hệ", living: 1.25, salary: .92, tax: .11, price: 1.05, jobBar: 0, layoff: 1, disease: 1, stress: 1, relDecay: 1, heat: 1, actions: 12, startMoney: 1, trainFail: .12, luck: 0 },
  "kho":      { label: "Khó", desc: "Cạnh tranh AI, lạm phát, burnout — sai một ly, trả giá cả năm", living: 1.65, salary: .8, tax: .16, price: 1.22, jobBar: 9, layoff: 1.8, disease: 1.6, stress: 1.35, relDecay: 1.7, heat: 1.35, actions: 10, startMoney: .55, trainFail: .22, luck: -.05 },
  "sinh-ton": { label: "Sinh tồn", desc: "Kinh tế suy thoái, bệnh tật, nợ nần — sống sót đã là thành tích", living: 2.1, salary: .68, tax: .2, price: 1.45, jobBar: 17, layoff: 2.8, disease: 2.0, stress: 1.7, relDecay: 2.4, heat: 1.7, actions: 8, startMoney: .25, trainFail: .32, luck: -.1 },
};
/** Tầng lớp gia đình: con cháu hưởng thật điều kiện nhà mình — giàu hưởng giàu,
    nghèo phải leo, trung lưu ổn nhưng dễ tụt khi biến cố. */
export const WEALTH_CLASSES: { id: string; label: string; w: number; money: number; health: number; smart: number; social: number; desc: string }[] = [
  { id: "rat-ngheo", label: "Rất nghèo", w: 8, money: .05, health: -8, smart: -5, social: -6, desc: "Nhà thuê chật, nợ nóng, không bảo hiểm, trường xa — làm thêm từ sớm" },
  { id: "ngheo", label: "Nghèo", w: 16, money: .18, health: -4, smart: -3, social: -3, desc: "Đủ ăn, thiếu dự phòng; một lần bệnh là chao đảo" },
  { id: "lao-dong", label: "Lao động", w: 24, money: .45, health: -1, smart: 0, social: 0, desc: "Cha mẹ làm công ăn lương, trường công, tiết kiệm từng đồng" },
  { id: "trung-luu-thap", label: "Trung lưu thấp", w: 20, money: .8, health: 1, smart: 2, social: 2, desc: "Ổn định nhưng vay mua nhà/xe, học phí là gánh lớn" },
  { id: "trung-luu", label: "Trung lưu", w: 16, money: 1.4, health: 3, smart: 4, social: 5, desc: "Nhà riêng, học thêm, bảo hiểm, mạng lưới quan hệ vừa đủ" },
  { id: "kha-gia", label: "Khá giả", w: 9, money: 3.2, health: 5, smart: 6, social: 9, desc: "Trường tốt, thiết bị đủ, vốn khởi nghiệp và người giới thiệu việc" },
  { id: "giau", label: "Giàu", w: 5, money: 9, health: 6, smart: 7, social: 14, desc: "Doanh nghiệp/bất động sản gia đình, du học, thừa kế thật" },
  { id: "sieu-giau", label: "Siêu giàu", w: 2, money: 30, health: 7, smart: 8, social: 20, desc: "Gia tộc có tài sản nhiều thế hệ — và kỳ vọng/tranh chấp đi kèm" },
];
export const randomWealthClass = (difficulty?: string) => {
  const pool = WEALTH_CLASSES.map(x => ({ ...x, w: x.w * (difficulty === "sinh-ton" ? (x.money < 1 ? 1.7 : .35) : difficulty === "kho" ? (x.money < 1 ? 1.35 : .6) : difficulty === "de" ? (x.money > 1 ? 1.5 : .7) : 1) }));
  let r = Math.random() * pool.reduce((a, x) => a + x.w, 0);
  for (const x of pool) { r -= x.w; if (r <= 0) return x.id; }
  return "lao-dong";
};
export const diffOf = (g: Game) => DIFFICULTIES[g.difficulty ?? "thuong"];
/** Giá trong game theo độ khó + mức sống quốc gia (một cửa duy nhất). */
export const costOf = (g: Game, usd: number) => Math.round(usd * diffOf(g).price * (0.45 + countryOf(g.country).cost * 0.75) * Math.pow(1.03, Math.max(0, g.year - 2026)));

/* ---- Mốc tuổi giấy tờ/giấy phép theo quốc gia (mô phỏng game, xấp xỉ luật
   thật của các nước lớn; nước khác dùng mốc mặc định phổ biến) ---- */
export interface AgeRules { id: number; passportSolo: number; bank: number; sim: number; moto: number; car: number; work: number; marry: number; vote: number; alcohol: number; tobacco: number; gambling: number; creator: number; note?: string }
const RULE_DEFAULT: AgeRules = { id: 16, passportSolo: 18, bank: 18, sim: 16, moto: 18, car: 18, work: 15, marry: 18, vote: 18, alcohol: 18, tobacco: 18, gambling: 18, creator: 18 };
const AGE_RULES: Record<string, Partial<AgeRules>> = {
  VN: { id: 14, passportSolo: 14, bank: 15, sim: 14, work: 15, gambling: 21, note: "Việt Nam: thẻ căn cước từ 14, tài khoản từ 15, kết hôn nữ 18 / nam 20" },
  US: { id: 16, passportSolo: 16, sim: 18, moto: 16, car: 16, work: 14, alcohol: 21, tobacco: 21, gambling: 21, note: "Mỹ: lái xe 16, rượu/thuốc/casino 21" },
  JP: { id: 15, sim: 18, moto: 16, work: 15, alcohol: 20, tobacco: 20, gambling: 20, note: "Nhật: xe máy 16, rượu/thuốc 20" },
  DE: { id: 16, moto: 16, alcohol: 16, note: "Đức: bia/vang 16, rượu mạnh 18, lái ô tô 18" },
  FR: { id: 16, moto: 16 }, GB: { id: 16, car: 17, bank: 16 }, AT: { vote: 16, moto: 15 },
  KR: { id: 17, moto: 16, alcohol: 19, tobacco: 19 }, CN: { id: 16, work: 16, marry: 20 },
  IN: { moto: 16, alcohol: 21, marry: 18 }, BR: { id: 16, vote: 16, work: 14 },
  AU: { car: 17, work: 14 }, CA: { car: 16, moto: 16, alcohol: 19, tobacco: 19 },
  SE: { moto: 15, alcohol: 18 }, TH: { id: 7, moto: 15, alcohol: 20 }, SG: { id: 15, alcohol: 18 },
  PH: { moto: 17, car: 17 }, ID: { id: 17 }, MY: { id: 12, moto: 16 }, MX: { work: 15 },
};
export const ageRulesOf = (code: string, female = true): AgeRules => {
  const r = { ...RULE_DEFAULT, ...(AGE_RULES[code] ?? {}) };
  if (code === "VN") r.marry = female ? 18 : 20; // luật Việt Nam: nữ 18, nam 20
  // Sàn cứng của game, không quốc gia nào hạ thấp (Đức bia 16 ngoài đời
  // vẫn là 18 trong game); nước cao hơn thì giữ số cao hơn (Mỹ 21…).
  for (const k of ["alcohol", "tobacco", "gambling", "marry", "creator"] as const) r[k] = Math.max(18, r[k]);
  return r;
};
/* ================= LUẬT VÒNG ĐỜI — một cửa duy nhất =================
   Ba lớp cổng: phát triển (sơ sinh chưa biết đi/nói/đọc) → pháp lý theo
   quốc gia (sàn cứng 18 cho sex/kết hôn/con/rượu/thuốc/casino/creator,
   không nước nào hạ thấp) → ngữ cảnh (giám hộ, giấy tờ, tiền, đồng thuận).
   UI hỏi `ageBlock()` trước khi hiện nút; `sanitizeLife()` chạy sau MỌI
   thay đổi trạng thái (load save cũ, import, revert, pack, hành động) nên
   không đường nào lách được: 0 tuổi không trường lớp/tiền/điện thoại/nghề/
   dating, trẻ em không vay/kết hôn/có con, giấy tờ không cấp trước tuổi. */
export type LifeAction = "school" | "preschool" | "phone" | "social" | "money" | "bank" | "credit"
  | "work" | "fulltime" | "drive-moto" | "drive-car" | "dating" | "sex" | "marry" | "child"
  | "alcohol" | "gambling" | "invest" | "property" | "travel-solo" | "creator" | "shopping" | "vote";
export const lifeStageOf = (age: number) =>
  age < 1 ? "Sơ sinh" : age < 2 ? "Nhũ nhi" : age < 3 ? "Chập chững" : age < 6 ? "Mầm non"
  : age < 11 ? "Tiểu học" : age < 15 ? "THCS" : age < 18 ? "THPT" : age < 25 ? "Trưởng thành trẻ"
  : age < 40 ? "Trưởng thành" : age < 60 ? "Trung niên" : "Cao tuổi";
/** Tuổi tối thiểu của một quyền tại quốc gia cư trú (đã gồm sàn cứng). */
export function minAgeFor(g: Game, a: LifeAction): number {
  const r = ageRulesOf(g.country, g.female);
  return ({ preschool: 3, school: 6, phone: 10, social: 13, money: 6, bank: r.bank, credit: 18,
    work: r.work, fulltime: 18, "drive-moto": r.moto, "drive-car": r.car, dating: 18, sex: 18,
    marry: r.marry, child: 18, alcohol: r.alcohol, gambling: r.gambling, invest: 18,
    property: 18, "travel-solo": 18, creator: 18, shopping: 6, vote: r.vote } as Record<LifeAction, number>)[a];
}
const ACTION_LABEL: Record<LifeAction, string> = { preschool: "Đi mầm non", school: "Đi học trường lớp",
  phone: "Điện thoại riêng", social: "Mạng xã hội", money: "Tiền riêng", bank: "Tài khoản ngân hàng",
  credit: "Vay / thẻ tín dụng", work: "Làm việc kiếm tiền", fulltime: "Nghề toàn thời gian",
  "drive-moto": "Lái xe máy", "drive-car": "Lái ô tô", dating: "Hẹn hò người lớn", sex: "Thân mật 18+",
  marry: "Kết hôn", child: "Có con", alcohol: "Rượu bia", gambling: "Casino / cờ bạc",
  invest: "Đầu tư chứng khoán", property: "Đứng tên bất động sản", "travel-solo": "Du lịch một mình",
  creator: "Creator 18+", shopping: "Tự mua sắm", vote: "Bầu cử" };
/** null = được làm; ngược lại là lý do cụ thể + năm đủ điều kiện. */
export function ageBlock(g: Game, a: LifeAction): string | null {
  const min = minAgeFor(g, a);
  if (g.age >= min) return null;
  const who = g.age < 3 ? "Đời sống lúc này là ăn, ngủ, khám sức khỏe và vòng tay gia đình — mọi thủ tục do cha mẹ/người giám hộ lo."
    : g.age < 6 ? "Lúc này là mầm non, vui chơi và gia đình quyết định việc lớn."
    : g.age < 18 ? "Việc lớn vẫn cần cha mẹ/người giám hộ; hãy học và lớn lên đã."
    : "Luật nơi bạn sống chưa cho phép ở tuổi này.";
  return `${ACTION_LABEL[a]} mở từ ${min} tuổi tại ${countryOf(g.country).name} (bạn ${g.age} tuổi — ${lifeStageOf(g.age).toLowerCase()}, đủ điều kiện năm ${g.year + min - g.age}). ${who}`;
}
/** Ép trạng thái về đúng vòng đời. Trả danh sách thứ đã phải sửa (save cũ/
    import/revert sai tuổi) để báo cho người chơi, không sửa lén. */
export function sanitizeLife(g: Game): string[] {
  const fixed: string[] = [];
  const r = ageRulesOf(g.country, g.female);
  const drop = (cond: boolean, what: string, fn: () => void) => { if (cond) { fn(); fixed.push(what); } };
  for (const p of g.familyTree?.people ?? []) {
    if (!p.deathYear && p.id !== g.familyTree?.selfId && g.year - p.birthYear > 102) {
      const h = [...p.id].reduce((s, ch) => s + ch.charCodeAt(0), 0);
      p.deathYear = p.birthYear + 78 + (h % 20);
      p.events.push(`Qua đời năm ${p.deathYear}.`);
      fixed.push(`tuổi thọ gia phả (${p.name})`);
    }
  }
  if (g.age < 18) {
    drop(!!g.career && (g.age < r.work || careerOf(g.career.id)?.kind !== "gig"), "nghề toàn thời gian trước 18", () => { g.career = null; });
    drop(!!g.marriage || !!g.wedding, "hôn nhân trước 18", () => { g.marriage = null; g.wedding = null; });
    drop(!!g.pregnancy, "thai kỳ trước 18", () => { g.pregnancy = null; });
    drop(g.children > 0, "con cái trước 18", () => { g.children = 0; g.custody = null; });
    drop((g.properties?.length ?? 0) > 0, "bất động sản đứng tên trẻ em (hoàn tiền vào quỹ gia đình)", () => { g.money += (g.properties ?? []).reduce((s, p) => s + p.price, 0); g.properties = []; });
    drop(Object.keys(g.portfolio ?? {}).length > 0, "danh mục chứng khoán của trẻ em (bán hoàn tiền)", () => { g.money += Object.values(g.portfolio ?? {}).reduce((s, h) => s + h.avg * h.shares, 0); g.portfolio = {}; });
    drop((g.bank?.debt ?? 0) > 0, "nợ vay của trẻ em", () => { if (g.bank) g.bank.debt = 0; });
    drop(!!g.crime && (g.crime.prisonYears > 0 || g.crime.heat > 0), "án tù/mặt tối của trẻ em", () => { g.crime = { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] }; });
    drop(g.openRelationship === true, "quan hệ mở 18+", () => { g.openRelationship = false; });
    // quan hệ lãng mạn với người lớn / giai đoạn người lớn: hạ về bạn bè cùng lứa
    for (const n of g.rels) {
      if (n.age >= 18 && (n.stage >= 2 || n.kind === "yêu" || n.kind === "fwb" || n.affair)) { n.stage = 1; n.kind = "quen"; n.affair = false; fixed.push(`quan hệ lãng mạn trẻ em–người lớn (${n.name})`); }
      if (n.stage >= 4) { n.stage = g.age >= 15 && n.age < 18 ? 2 : 1; fixed.push(`sống chung/kết hôn trước 18 (${n.name})`); }
    }
    if (g.age < 6) drop(g.money !== 0, "tiền riêng của trẻ 0–5 tuổi (gia đình giữ)", () => { g.money = 0; });
    if (g.age < 13) drop((g.social?.followers ?? 0) > 0, "tài khoản mạng xã hội trước 13", () => { if (g.social) { g.social.followers = 0; g.social.posts = 0; } });
  }
  // giấy tờ không bao giờ cấp trước tuổi của quốc gia
  if (g.docs) {
    drop(g.docs.idCard === true && g.age < r.id, `CCCD/ID cấp trước ${r.id} tuổi`, () => { if (g.docs) g.docs.idCard = false; });
    drop(!!g.docs.license && g.age < Math.min(r.moto, r.car), "bằng lái cấp trước tuổi", () => { if (g.docs) g.docs.license = undefined; if (g.bank) g.bank.license = false; });
  }
  drop(g.bank?.license === true && g.age < Math.min(r.moto, r.car), "bằng lái trước tuổi", () => { if (g.bank) g.bank.license = false; });
  // học vấn không thể vượt tuổi khả thi: THPT 17+, cao đẳng 19+, ĐH 21+, thạc sĩ 23+, tiến sĩ 26+
  const eduCap = g.age < 17 ? 0 : g.age < 19 ? 1 : g.age < 21 ? 2 : g.age < 23 ? 3 : g.age < 26 ? 4 : 5;
  drop(g.edu > eduCap, "bằng cấp vượt tuổi khả thi", () => { g.edu = eduCap; g.eduProgress = 0; });
  { // đồ thị quan hệ một nguồn: không NPC trùng id, không orphan hôn nhân/thai kỳ
    const seen = new Set<string>(); const before = g.rels.length;
    g.rels = g.rels.filter(n => seen.has(n.id) ? false : (seen.add(n.id), true));
    if (g.rels.length !== before) fixed.push("NPC trùng trong danh bạ");
    if (g.marriage && !g.rels.some(n => n.id === g.marriage!.npcId)) { g.marriage = null; fixed.push("hôn nhân trỏ tới người không còn trong danh bạ"); }
    if (g.wedding && !g.rels.some(n => n.id === g.wedding!.npcId)) { g.wedding = null; fixed.push("kế hoạch cưới orphan"); }
    if (g.pregnancy && !g.rels.some(n => n.id === g.pregnancy!.npcId)) { g.pregnancy = null; fixed.push("thai kỳ orphan"); }
  }
  // bạn đời/con trong quan hệ người lớn phải ≥18
  if (g.age >= 18) for (const n of g.rels)
    if (n.age < 18 && (n.stage >= 2 || n.kind === "yêu" || n.kind === "fwb")) { n.stage = 1; n.kind = "quen"; fixed.push(`quan hệ lãng mạn với người dưới 18 (${n.name})`); }
  return [...new Set(fixed)];
}

export const DOC_MILESTONES: [keyof AgeRules, string][] = [
  ["id", "CCCD / thẻ căn cước / ID"], ["passportSolo", "Tự đăng ký passport (trước đó cần người giám hộ)"],
  ["bank", "Tài khoản ngân hàng & thẻ riêng"], ["sim", "SIM / hợp đồng viễn thông"],
  ["moto", "Bằng lái xe máy"], ["car", "Bằng lái ô tô"], ["work", "Lao động hợp pháp"],
  ["marry", "Kết hôn"], ["vote", "Bầu cử"], ["alcohol", "Rượu bia"], ["tobacco", "Thuốc lá"],
  ["gambling", "Cờ bạc / casino"], ["creator", "Creator 18+ (pack người lớn)"],
];

export function ensureExtra(g: Game) {
  g.rating = "adult"; g.ageVerified = true; g.use3D = false; // 18+ mặc định; khóa tuyệt đối theo tuổi nhân vật/NPC ở từng hành động
  g.visited ??= [`${g.country}:${g.city}`];
  g.streak ??= 0; g.combo ??= 0; g.quest ??= null;
  if (g.phoneYear !== g.year) { g.phoneYear = g.year; g.swipes = 0; g.chats = 0; }
  // save cũ chưa có gia phả: sinh gia đình gốc theo năm sinh, giữ nguyên tiến trình
  g.familyTree ??= generateFamily({ name: g.name, female: g.female, birthYear: g.year - g.age, country: g.country, city: g.city, appearance: g.appearance, nowYear: g.year });
  // Khóa gene cho save cũ đúng một lần: người chơi theo seed đời, NPC theo
  // hash tên (đúng mặt họ đang có), họ hàng theo id — từ nay không màn nào
  // tự tính seed khác được nữa.
  g.appearance.gene ??= g.seed;
  for (const n of g.rels) n.appearance.gene ??= [...n.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7);
  for (const p of g.familyTree?.people ?? []) p.appearance.gene ??= [...p.id].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 11);
  const repaired = sanitizeLife(g);
  if (repaired.length) log(g, `Hồ sơ được đưa về đúng vòng đời ${g.age} tuổi: bỏ ${repaired.join("; ")}.`, "year");
  return g;
}
/** Khóa một-lần-mỗi-kỳ: trả true nếu được làm (và ghi khóa vào save nên
    reload/revert trong cùng kỳ không mở lại). */
export function oncePer(g: Game, key: string) {
  if (g.flags.includes(key)) return false;
  g.flags.push(key); return true;
}
export const STAGES = ["Người lạ", "Đang tìm hiểu", "Hẹn hò", "Chính thức", "Sống chung", "Kết hôn"];
export const uid = () => Math.random().toString(36).slice(2, 9);
export const ri = (a: number, b: number) => Math.round(a + Math.random() * (b - a));
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)] ?? arr[0]!;
export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
export const countryOf = (code: string): Country => ALL_COUNTRIES.find(c => c.code === code) ?? ALL_COUNTRIES[0]!;
export const careerOf = (id: string): Career | undefined => CAREERS.find(c => c.id === id);

export function moneyFmt(usd: number, c: Country) {
  const v = usd * c.rate;
  const abs = Math.abs(v);
  const f = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: n < 10 ? 1 : 0 });
  let s: string;
  if (c.code === "VN") s = abs >= 1e9 ? `${f(v / 1e9)} tỷ` : abs >= 1e6 ? `${f(v / 1e6)} tr` : f(v);
  else if (abs >= 1e6) s = `${f(v / 1e6)}M`;
  else if (abs >= 10000) s = `${f(v / 1000)}k`;
  else s = f(v);
  return c.code === "VN" ? `${s} ₫` : `${c.currency}${s}`;
}
export const salaryOf = (g: Game) => {
  if (!g.career) return 0;
  const j = careerOf(g.career.id); if (!j) return 0;
  const c = countryOf(g.country);
  return Math.round(j.base * [0.55, 0.8, 1, 1.45, 2.1, 3.2][g.career.level]! * Math.pow(c.cost, 0.75) * Math.pow(1.033, g.year - 2026) * diffOf(g).salary * (g.career.salaryMul ?? 1)); // lương đuổi kịp lạm phát + hệ số đàm phán đã chốt
};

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

export function log(g: Game, text: string, kind = "life") {
  g.log.unshift({ age: g.age, year: g.year, text, kind, city: g.city, money: g.money });
  g.log = g.log.slice(0, 1500); // lịch sử cả đời, không cắt mốc cũ
}

const STAT_KEYS = ["happy", "health", "smart", "looks", "stress", "fame", "social"] as const;
const REL_KEYS = ["attraction", "trust", "intimacy", "compat", "jealousy", "commit"] as const;
/** Ngày game tuyệt đối (theo đồng hồ realtime) — mốc quota/cooldown/thai kỳ. */
export const gameDay = (g: Game) => g.year * 365 + (g.clock?.day ?? 0);
export const dayLabel = (abs: number) => {
  const y = Math.floor(abs / 365), d = new Date(Date.UTC(y, 0, 1) + (abs - y * 365) * 86400000);
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${y}`;
};
/** Quota làm quen: 10 random ngoài đời + 20 app dùng chung mỗi ngày game,
    reset 00:00 ngày game, không cộng dồn, reload không hồi lượt. */
/** Trần tuần chống farm bằng nhảy ngày: nhảy 7 ngày không nhân 7 lần quota. */
export const WEEK_QUOTA = { random: 35, app: 70 };
export function relQuotaOf(g: Game) {
  const day = gameDay(g), week = Math.floor(day / 7);
  const q = g.relQuota;
  if (!q || q.day !== day)
    g.relQuota = { day, random: 0, app: 0, week, wRandom: q?.week === week ? q.wRandom ?? 0 : 0, wApp: q?.week === week ? q.wApp ?? 0 : 0 };
  else if (q.week !== week) { q.week = week; q.wRandom = 0; q.wApp = 0; }
  return g.relQuota ?? { day, random: 0, app: 0, week, wRandom: 0, wApp: 0 };
}
export const relQuotaPeek = (g: Game) => {
  const day = gameDay(g), week = Math.floor(day / 7), q = g.relQuota;
  return { day, random: q?.day === day ? q.random : 0, app: q?.day === day ? q.app : 0,
    week, wRandom: q?.week === week ? q.wRandom ?? 0 : 0, wApp: q?.week === week ? q.wApp ?? 0 : 0 };
};

/* ---- Cân bằng điểm toàn game (một cửa duy nhất) ----
   Hành động thường +0–2, tốt/đúng sở thích +2–4, bước ngoặt hiếm +5–8;
   không còn nhảy +10–20. Lặp cùng chỉ số/người trong ngày thì giảm dần
   rồi dừng, trần ngày mỗi chỉ số, độ khó cao cộng ít hơn. Tiền giữ nguyên
   (là tiền thật trong game, không phải điểm). */
export const scalePoints = (v: number) => {
  const a = Math.abs(v);
  const m = a === 0 ? 0 : a <= 3 ? 1 : a <= 6 ? 2 : a <= 10 ? 3 : a <= 15 ? 4 : a <= 22 ? 6 : 8;
  return Math.sign(v) * m;
};
export function applyFx(g: Game, fx: Record<string, number>, npc?: Npc): Record<string, number> {
  const day = gameDay(g);
  if (!g.fxDay || g.fxDay.day !== day) g.fxDay = { day, counts: {}, totals: {} };
  const diffGain = { de: 1.15, thuong: 1, kho: .8, "sinh-ton": .65 }[g.difficulty ?? "thuong"];
  const applied: Record<string, number> = {};
  for (const [k, raw] of Object.entries(fx)) {
    if (k === "moneyExact") {
      // Tiền CHÍNH XÁC: bán đồ, hoàn vé, quà mừng/phúng điếu, tiền thuê,
      // trúng thưởng đã công bố, đầu tư có rủi ro — số trên thông báo là số
      // vào ví, không bị trần "kiếm tiền nhanh" cắt lặng lẽ.
      const v = raw > 0 && g.age < 6 ? 0 : Math.round(raw);
      g.money += v; applied.money = (applied.money ?? 0) + v; continue;
    }
    if (k === "money") {
      // Kiếm tiền nhanh có giới hạn: thu nhập chủ động (≤15.000/lần: làm thêm,
      // creator, mini-game, freelance) tốn ~3 giờ game, lặp trong cùng ngày
      // giảm 100% → 40% → 15% → 0 và chịu thuế/phí 10% từ lần thứ hai.
      // Lương năm, bán tài sản lớn, thừa kế không qua đường này.
      let v = raw;
      if (raw > 0 && g.age < 6) { v = 0; g.money += 0; applied[k] = 0; continue; } // 0-5 tuổi không có tiền riêng
      if (raw > 0 && raw <= 15000) {
        const n = g.fxDay.counts["earn"] ?? 0; g.fxDay.counts["earn"] = n + 1;
        const cap = Math.max(400, (g.career ? salaryOf(g) / 12 : 1200) + g.stats.smart * 20 + g.stats.fame * 30);
        const used = g.fxDay.totals["earn"] ?? 0;
        v = Math.round(Math.min(raw * ([1, .4, .15, 0][Math.min(3, n)] ?? 0) * (n ? .9 : 1), Math.max(0, cap - used)));
        g.fxDay.totals["earn"] = used + v;
        if (g.clock) g.clock.hour = Math.min(23, g.clock.hour + 3);
      }
      g.money += v; applied[k] = v; continue;
    }
    const isStat = (STAT_KEYS as readonly string[]).includes(k);
    const isRel = !!npc && (REL_KEYS as readonly string[]).includes(k);
    if (!isStat && !isRel) continue;
    let v = scalePoints(raw);
    const gain = k === "stress" || k === "jealousy" ? v < 0 : v > 0;
    if (gain) {
      v = Math.sign(v) * Math.max(1, Math.round(Math.abs(v) * diffGain));
      const key = `${k}:${npc?.id ?? "me"}`;
      const n = g.fxDay.counts[key] ?? 0;
      g.fxDay.counts[key] = n + 1;
      const repeat = [1, .6, .3, 0][Math.min(3, n)] ?? 0; // lặp lại trong ngày: giảm dần rồi 0
      v = Math.sign(v) * Math.round(Math.abs(v) * repeat);
      const used = g.fxDay.totals[key] ?? 0;               // trần ngày chống farm
      const room = Math.max(0, 8 - used);
      v = Math.sign(v) * Math.min(Math.abs(v), room);
      g.fxDay.totals[key] = used + Math.abs(v);
    }
    if (!v) { applied[k] = 0; continue; }
    if (isStat) g.stats[k as keyof Stats] = clamp(g.stats[k as keyof Stats] + v);
    else if (npc) { const key = k as typeof REL_KEYS[number]; npc[key] = clamp(npc[key] + v); }
    applied[k] = v;
  }
  return applied;
}
export const fxText = (fx: Record<string, number>, c: Country, alreadyApplied = false) => {
  const names: Record<string, string> = { happy: "Hạnh phúc", health: "Sức khỏe", smart: "Trí tuệ", looks: "Ngoại hình", stress: "Stress", fame: "Danh tiếng", social: "Quan hệ", attraction: "Sức hút", trust: "Tin tưởng", intimacy: "Thân mật", compat: "Tương thích", jealousy: "Ghen", commit: "Cam kết" };
  return Object.entries(fx).filter(([, v]) => v !== 0).map(([k, raw]) => {
    if (k === "money" || k === "moneyExact") return `${raw > 0 ? "+" : "−"}${moneyFmt(Math.abs(raw), c)}`;
    const v = alreadyApplied ? raw : scalePoints(raw); // applied đã nén rồi — nén nữa là nói dối người chơi
    return `${names[k] ?? k} ${v > 0 ? "+" : ""}${v}`;
  }).join(" · ");
};

/** % thụ thai mỗi lần, minh bạch: tuổi người mang thai, sức khỏe, chu kỳ
    theo ngày game và biện pháp. Biện pháp an toàn giảm mạnh nhưng không
    tuyệt đối; STI tính riêng. Chỉ áp dụng khi một người có thể mang thai. */
export function fertility(g: Game, npc: Npc, method: "none" | "condom" | "pill" | "iud") {
  if (g.female === npc.female) return { pct: 0, note: "Hai bạn không thụ thai tự nhiên được — nhận con nuôi hoặc hỗ trợ sinh sản là đường đi" };
  const age = g.female ? g.age : npc.age;
  if (age < 18 || (g.female ? npc.age : g.age) < 18) return { pct: 0, note: "chỉ người lớn 18+" };
  if (age >= 52) return { pct: 0, note: `tuổi ${age} — đã qua tuổi sinh sản tự nhiên; nhận con nuôi là đường đi` };
  // Fecundability mỗi chu kỳ nội suy log-linear (21t 30% → 47t 1,5%),
  // không nhảy bậc; một lần gần gũi ≈ 55% của cả chu kỳ, trần là trần sinh học.
  const ANCHOR: [number, number][] = [[18, .27], [21, .30], [26, .28], [30, .24], [35, .17], [38, .12], [40, .085], [43, .045], [45, .025], [47, .015], [50, .004], [52, .001]];
  const hi = ANCHOR.findIndex(([a]) => a >= age);
  const [a1, p1] = ANCHOR[Math.max(0, hi - 1)]!, [a2, p2] = ANCHOR[Math.max(0, hi)]!;
  const cycleP = a2 === a1 ? p1 : Math.exp(Math.log(p1) + (Math.log(p2) - Math.log(p1)) * (age - a1) / (a2 - a1));
  const maleAge = g.female ? npc.age : g.age;
  const base = cycleP * 100 * .55 * (maleAge > 45 ? Math.max(.45, 1 - (maleAge - 45) * .02) : 1);
  const cycleDay = gameDay(g) % 28;
  const cycle = cycleDay >= 11 && cycleDay <= 16 ? 1.45 : cycleDay <= 5 || cycleDay >= 24 ? .3 : .85;
  const health = .75 + g.stats.health / 300;
  const factor = { none: 1, condom: .05, pill: .02, iud: .004 }[method]; // hệ số dư theo tuân thủ
  const pct = Math.min(cycleP * 100, base * cycle * health * factor);
  return { pct: Math.round(pct * 10) / 10, note: `tuổi ${age}, ${cycle > 1 ? "gần ngày rụng trứng" : cycle < .6 ? "ngoài cửa sổ thụ thai" : "chu kỳ thường"}, sức khỏe ${g.stats.health}/100` };
}
export const twinsChance = (age: number) => age >= 35 ? .04 : .025;

export const mainRel = (g: Game) => g.rels.filter(r => !r.ex).sort((a, b) => b.stage - a.stage || b.commit - a.commit)[0];

export function allScenarios(g: Game): Scenario[] {
  return [...DATING, ...LIFE, ...CONTEXTS, ...g.packs.filter(p => p.enabled).flatMap(p => p.scenarios)];
}
export function eligible(g: Game, s: Scenario) {
  if (g.age < s.minAge || (s.maxAge && g.age > s.maxAge)) return false;
  const rank: Record<Rating, number> = { safe: 0, romance: 1, adult: 2 };
  if (rank[s.rating] > rank[g.rating]) return false;
  if (s.rating === "adult" && (!g.ageVerified || g.age < 18)) return false;
  // Sàn cứng vòng đời cho MỌI kịch bản kể cả pack cộng đồng: lãng mạn
  // người lớn 18+, casino/rượu theo tuổi quốc gia, trường lớp đúng tuổi.
  if (s.rating !== "safe" && g.age < 18) return false;
  const txt = `${s.cat} ${s.title}`.toLowerCase();
  if (/casino|cờ bạc|đánh bạc/.test(txt) && ageBlock(g, "gambling")) return false;
  if (/bar|nightlife|rượu|club đêm/.test(txt) && ageBlock(g, "alcohol")) return false;
  if (/trường học|lớp học|bạn cùng (lớp|bàn)/.test(txt) && g.age < 6) return false;
  if (/công việc|sự nghiệp|đồng nghiệp|sếp/.test(txt) && g.age < 18 && !g.career) return false;
  const m = mainRel(g);
  switch (s.need) {
    case "single": return !m || m.stage < 3;
    case "dating": return !!m && m.stage >= 1;
    case "partner": return !!m && m.stage >= 2;
    case "married": return !!m && m.stage >= 5;
    case "rich": return g.money > 60000 || g.stats.fame > 55;
    case "job": return !!g.career;
    case "child": return g.age < 18;
    default: return true;
  }
}

/** Chọn sự kiện: ưu tiên hệ quả nối tiếp, rồi kịch bản chưa gặp. */
export function pickEvent(g: Game, prefer?: "dating" | "life"): { s: Scenario; npc?: Npc } | null {
  const all = allScenarios(g);
  while (g.pending.length) {
    const id = g.pending.shift()!;
    const s = all.find(x => x.id === id);
    if (s && eligible(g, s)) return withNpc(g, s);
  }
  // Story Director: storylet khớp hoàn cảnh thật, callback ký ức, nhịp 3 tầng
  if (prefer !== "dating" && Math.random() < 0.62) {
    const st = directStory(g);
    if (st) return { s: st, npc: mainRel(g) };
  }
  let pool = all.filter(s => eligible(g, s));
  if (prefer === "dating") pool = pool.filter(s => DATING.some(d => d.id === s.id) || s.rating !== "safe");
  if (prefer === "life") pool = pool.filter(s => s.rating === "safe");
  if (!pool.length) return null;
  const fresh = pool.filter(s => !g.seen.includes(s.id));
  return withNpc(g, pick(fresh.length ? fresh : pool));
}
function withNpc(g: Game, s: Scenario) {
  const isDating = s.rating !== "safe" || ["Gặp gỡ", "Hẹn hò", "Thân mật", "Biến cố"].includes(s.cat);
  if (!isDating || g.age < 18) return { s }; // sự kiện trẻ em không sinh NPC người lớn để "gặp gỡ"
  if (s.cat === "Gặp gỡ" || !mainRel(g)) {
    const npc = genNpc(g);
    g.rels.push(npc);
    return { s, npc };
  }
  return { s, npc: mainRel(g) };
}

export function applyChoice(g: Game, s: Scenario, ch: Choice, npc?: Npc): string {
  g.seen.push(s.id);
  applyFx(g, ch.fx, npc);
  let out = ch.out;
  const flags = ch.flag ? [ch.flag] : [];
  if (ch.next) g.pending.push(ch.next);
  if (ch.chance && Math.random() < ch.chance.p) {
    out += " " + ch.chance.out;
    applyFx(g, ch.chance.fx, npc);
    if (ch.chance.flag) flags.push(ch.chance.flag);
    if (ch.chance.next) g.pending.push(ch.chance.next);
  } else if (ch.chance) {
    out += " May mắn là hệ quả xấu nhất đã không xảy ra.";
  }
  for (const f of flags) {
    if (!g.flags.includes(f)) g.flags.push(f);
    if (f === "baby" && g.age >= 18 && (!npc || npc.age >= 18)) {
      g.children += 1;
      ensureExtra(g);
      const child = addChild(g.familyTree!, g.year, npc ? { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age } : null);
      out += ` Em bé ${child.name} chào đời — cây gia phả có thêm một nhánh.`;
    }
    if (f === "homeowner" && !g.assets.includes("Căn hộ của mình")) g.assets.push("Căn hộ của mình");
    if (f === "quit" || f === "retired") g.career = null;
    if (npc) {
      if (f === "official") npc.stage = Math.max(npc.stage, 3);
      if (f === "living_together") npc.stage = Math.max(npc.stage, 4);
      if (f === "married" && !ageBlock(g, "marry") && npc.age >= 18) npc.stage = 5;
      if (f === "engaged") npc.stage = Math.max(npc.stage, 4);
      if (f === "had_sex") npc.stage = Math.max(npc.stage, 2);
      if (f === "broke_up" || f === "divorced") npc.ex = true;
    }
  }
  // ký ức có cấu trúc + thói quen tích lũy + nhịp Director
  const sc = ch as StoryChoice;
  g.memories ??= []; g.habits ??= {};
  g.storyState ??= { cooldowns: {}, intensity: 0, lastTier: "micro" };
  const storylet = STORYLETS.find(x => x.id === s.id) ?? (s.id.startsWith("callback-") ? callbackStorylet(g) : null);
  if (storylet) {
    g.storyState.cooldowns[s.id] = g.year;
    g.storyState.lastTier = storylet.tier;
    g.storyState.intensity = storylet.tier === "turning" ? g.storyState.intensity + 2 : Math.max(0, g.storyState.intensity - 1);
  }
  if (sc.memory) g.memories.push({ ...sc.memory, who: sc.memory.who ?? npc?.name ?? "Gia đình", id: uid(), year: g.year });
  if (sc.habit) g.habits[sc.habit] = (g.habits[sc.habit] ?? 0) + 1;
  for (const f of flags) if (f.startsWith("resolved:")) {
    const m = g.memories.find(x => x.id === f.slice(9)); if (m) m.resolved = true;
  }
  if (npc && sc.memory) {
    npc.gratitude = clamp((npc.gratitude ?? 30) + (sc.memory.kind === "kindness" ? 4 : 0));
    npc.resentment = clamp((npc.resentment ?? 0) + (sc.memory.kind === "broken" ? 6 : 0));
    npc.respect = clamp((npc.respect ?? 50) + (sc.habit === "kỷ luật" ? 3 : sc.habit === "thất hứa" ? -4 : 0));
  }
  if (npc && !npc.ex && npc.stage === 1 && npc.attraction > 62 && npc.trust > 45 && g.age >= 18 && npc.age >= 18) npc.stage = 2; // trẻ em không bao giờ tự lên "hẹn hò"
  log(g, `${s.title} — ${out}`, s.rating === "safe" ? "life" : "love");
  return out;
}

/** Chi phí sống một năm — một nguồn cho kết toán tháng và năm. */
export function livingOf(g: Game) {
  const c = countryOf(g.country);
  const rent = g.home?.rented ? 5200 * c.cost : g.assets.some(a => a.includes("Căn hộ") || a.includes("Nhà")) ? 1400 * c.cost : 4600 * c.cost;
  return Math.round((g.career ? 1 : .62) * (19000 * c.cost + (g.career ? salaryOf(g) * 0.16 : 0) + rent + Math.max(0, g.children - (g.age > 52 ? g.children : g.age > 46 ? Math.max(0, g.children - 1) : 0)) * 7200 * c.cost + g.assets.length * 2100 * c.cost + (g.inventory?.length ?? 0) * 320 * c.cost) * Math.pow(1.03, g.year - 2026) * diffOf(g).living);
}
/** Kết toán tháng khi thời gian trôi: kỳ lương ngày 28 (lương/12 sau thuế)
    và chi phí sống/12, ghi sổ cái từng tháng; kết toán năm chỉ trả phần
    còn lại nên không bao giờ trả hai lần. Trẻ em không có kỳ lương. */
export function settleMonths(g: Game): string {
  if (g.age < 18) return "";
  const day = g.clock?.day ?? 0;
  if (!g.yearPaid || g.yearPaid.year !== g.year) g.yearPaid = { year: g.year, salary: 0, living: 0, months: [] };
  const c = countryOf(g.country); const done: string[] = [];
  for (let m = 0; m < 12; m++) {
    const payday = Math.round(m * 365 / 12) + 27;
    if (day < payday || g.yearPaid.months.includes(m)) continue;
    g.yearPaid.months.push(m);
    const pay = g.career ? Math.round(salaryOf(g) / 12 * (1 - diffOf(g).tax)) : 0;
    const cost = Math.round(livingOf(g) / 12);
    g.yearPaid.salary += pay; g.yearPaid.living += cost; g.money += pay - cost;
    if (pay) { // phiếu lương thật: gross → BHXH 8% · BHYT 1,5% · BHTN 1% · thuế TNCN → net (mô phỏng, net khớp sổ cái)
      const gross = Math.round(salaryOf(g) / 12), ded = Math.max(0, gross - pay);
      const bhxh = Math.round(ded * .52), bhyt = Math.round(ded * .10), bhtn = Math.round(ded * .06);
      g.payslip = { month: m + 1, year: g.year, gross, bhxh, bhyt, bhtn, tax: ded - bhxh - bhyt - bhtn, net: pay, living: cost };
    }
    g.ledger ??= []; g.ledger.push({ day: gameDay(g), year: g.year, delta: pay - cost, balance: g.money,
      note: `Kết toán tháng ${m + 1}/${g.year}: ${pay ? `lương +${moneyFmt(pay, c)} · ` : ""}sinh hoạt/thuê nhà −${moneyFmt(cost, c)}`, tx: `payroll-${g.year}-${m + 1}`, cat: "lương & sinh hoạt" });
    g.ledger = g.ledger.slice(-300);
    done.push(`tháng ${m + 1} ${pay ? `+${moneyFmt(pay, c)} lương, ` : ""}−${moneyFmt(cost, c)} sinh hoạt`);
  }
  return done.length ? `💰 Kết toán ${done.join("; ")}.` : "";
}
export function ageUp(g: Game): string[] {
  const notes: string[] = [];
  const moneyBeforeYear = g.money, debtBeforeYear = g.bank?.debt ?? 0;
  g.age += 1; g.year += 1; g.actionsLeft = diffOf(g).actions;
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };   // 01/01 của năm mới; lịch game gốc 01/01/2026
  if (g.custody && g.children > 0) { g.money -= g.custody.supportPerYear; notes.push(`Cấp dưỡng nuôi con năm nay: −${g.custody.supportPerYear.toLocaleString("vi-VN")} USD (${g.custody.arrangement.toLowerCase()}).`); }
  for (const pr of g.properties ?? []) {
    pr.condition = Math.max(20, pr.condition - 3);
    const swing = 1 + (Math.random() * .16 - .055) + (pr.condition < 45 ? -.02 : 0); // thị trường BĐS có năm xuống thật, nhà xuống cấp mất giá
    pr.price = Math.round(pr.price * swing);
    const upkeep = Math.round(pr.price * .008); g.money -= upkeep; // thuế nhà đất + bảo hiểm + bảo trì nền
    if (pr.tenant) {
      const net = Math.round(pr.rentYr * .82); g.money += net; // trừ thuế thuê 10% + bảo trì/phí quản lý
      pr.leaseYears = (pr.leaseYears ?? 1) - 1;
      notes.push(`Cho thuê ${pr.name}: +${net.toLocaleString("vi-VN")} USD ròng (khách ${pr.tenant}).`);
      if (pr.leaseYears <= 0) { notes.push(`Hợp đồng thuê ${pr.name} hết hạn — nhà trống, cần tìm khách mới.`); pr.tenant = undefined; }
    }
  }
  if (g.pregnancy) notes.push(`Thai kỳ cùng ${g.pregnancy.npcName} đã tới kỳ sinh — mở Quan hệ → Gia đình & con cái để vào viện.`);
  if (g.crime && g.crime.prisonYears > 0) g.career = null; // đang thụ án: không lương ngoài
  if (g.bank) {
    const interest = Math.round(g.bank.savings * 0.045);
    g.bank.savings += interest;
    if (g.bank.debt > 0) {
      g.bank.debt = Math.round(g.bank.debt * 1.11);
      const due = Math.min(g.bank.debt, Math.max(0, Math.round(g.bank.debt * .14))); // trả góp tối thiểu 14%/năm
      const paid = Math.min(due, Math.max(0, g.money));
      g.money -= paid; g.bank.debt -= paid;
      if (paid < due) { g.creditScore = clamp((g.creditScore ?? 70) - 14); g.bank.credit = Math.max(300, g.bank.credit - 60); notes.push(`⚠ Không đủ tiền trả góp tối thiểu (${due.toLocaleString("vi-VN")} USD): điểm tín dụng tụt, lãi phạt tích lũy. Bán tài sản/tăng thu nhập/tái cấu trúc nợ là đường ra.`); }
      else if (due > 50) notes.push(`Trả góp nợ năm nay: −${due.toLocaleString("vi-VN")} USD, còn nợ ${g.bank.debt.toLocaleString("vi-VN")} USD.`);
    }
    if (g.bank.insured) g.money -= 1800;
    if (interest > 50) notes.push(`Tiết kiệm sinh lãi ${interest.toLocaleString("vi-VN")} USD trong năm.`);
  }
  const DIV: Record<string, number> = { AUR: .006, SAK: .032, MED: .018, GRN: .012, ETF: .016, BOND: .045 };
  const div = Object.entries(g.portfolio ?? {}).reduce((s, [id, h]) => s + (DIV[id] ?? 0) * h.avg * h.shares, 0);
  if (div > 30) { g.money += Math.round(div); notes.push(`Cổ tức/lãi trái phiếu năm nay: ${Math.round(div).toLocaleString("vi-VN")} USD chảy vào tài khoản.`); }
  if (g.pet) {
    g.pet.age += 1;
    if (g.pet.age > 14 && Math.random() < 0.35) {
      notes.push(`${g.pet.name} qua đời vì tuổi già sau ${g.pet.age} năm bên bạn. Bạn chôn bạn ấy dưới gốc cây và khóc thật lâu.`);
      g.pet = null; g.stats.happy = clamp(g.stats.happy - 12);
    }
  }
  const c = countryOf(g.country);
  { // đến mốc tuổi giấy tờ của quốc gia: thông báo đi làm thủ tục
    const r = ageRulesOf(g.country, g.female);
    for (const [k, label] of DOC_MILESTONES)
      if (g.age === r[k]) notes.push(`Đủ ${g.age} tuổi tại ${c.name}: từ nay được đăng ký/cấp ${label}. Vào Thêm → Hồ sơ / Giấy tờ để làm thủ tục.`);
  }
  g.rels.forEach(r => {
    r.age += 1;
    r.goal ??= r.age < 18 ? pick(["vào đội bóng của trường", "thi đậu trường mơ ước", "học đàn cho giỏi", "được đi biển hè này"]) : pick(["mở tiệm riêng", "lên quản lý", "đi học lại", "mua nhà trước 35", "chạy marathon", "về gần cha mẹ", "làm creator toàn thời gian"]);
    if (r.age === 18 && /Học sinh|Mẫu giáo/.test(r.job)) { r.job = Math.random() < .55 ? "Sinh viên" : pick(CAREERS.filter(j => j.edu <= 1 && !j.cert)).name; r.goal = undefined; }
    if (r.age >= 67 && !/Nghỉ hưu/.test(r.job) && Math.random() < .5) r.job = "Nghỉ hưu";
    r.fear ??= pick(["bị bỏ lại phía sau", "cha mẹ già yếu", "mất tự do", "nghèo lại như hồi nhỏ"]);
    if (Math.random() < 0.14 && !r.ex) {
      const ev = pick([
        `${r.name} vừa đổi việc — gần hơn với mục tiêu ${r.goal}.`,
        `${r.name} chuyển chỗ ở và bắt đầu lại một nhịp sống mới.`,
        `${r.name} hoàn thành một cột mốc cá nhân mà không cần ai chứng kiến.`,
        `${r.name} trải qua một năm khó với gia đình; họ ít nói hơn trước.`,
      ]);
      notes.push(ev);
    }
    if (r.resentment) r.resentment = clamp(r.resentment - 4);   // thời gian làm mềm, không xóa
  });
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

  if (g.career) {
    const j = careerOf(g.career.id)!;
    g.career.years += 1;
    const D = diffOf(g);
    let salary = salaryOf(g);
    if (g.age < 18) salary = Math.round(salary * .22); // việc làm thêm hợp lệ: trần giờ, ngoài giờ học, không phải lương toàn thời gian
    // thu nhập biến động thật: gig/creator/kinh doanh không phải máy in tiền
    if (j.kind === "gig" || j.kind === "creator" || j.kind === "biz" || j.kind === "freelance" || j.kind === "art") {
      const swing = 0.45 + Math.random() * 1.05 + (g.career.perf - 55) / 160 + D.luck;
      salary = Math.round(salary * Math.max(0.18, swing));
      const hidden = Math.round(salary * (j.kind === "biz" ? 0.34 : j.kind === "creator" ? 0.18 : 0.14)); // chi phí ẩn: nền tảng, vận hành, xăng xe, hoàn hàng
      salary -= hidden;
      notes.push(`Thu nhập ${j.name} biến động theo thị trường/thuật toán; chi phí ẩn (phí nền tảng, vận hành, hoàn hàng, đi lại) −${moneyFmt(hidden, c)}.`);
    }
    const tax = Math.round(Math.max(0, salary) * D.tax);
    const paidMonthly = g.yearPaid?.year === g.year - 1 ? g.yearPaid.salary : 0;
    g.money += salary - tax - paidMonthly;
    notes.push(`${j.name} (${LEVELS[g.career.level]}): +${moneyFmt(salary - tax, c)} sau thuế ${Math.round(D.tax * 100)}% (${DIFFICULTIES[g.difficulty ?? "thuong"].label})${paidMonthly ? ` — ${moneyFmt(paidMonthly, c)} đã nhận theo kỳ lương tháng, nay chỉ bù phần còn lại` : ""}.`);
    g.burnout = clamp((g.burnout ?? 20) + Math.round((j.burnout - 58) / 4 * D.stress) + (g.stats.stress > 75 ? 8 : -4));
    if ((g.burnout ?? 0) > 78) notes.push(`⚠ Burnout ${g.burnout}/100: hiệu suất và sức khỏe sẽ tụt nếu không nghỉ/thư giãn sớm. Đây là cảnh báo trước, không phải án phạt bất ngờ.`);
    if ((g.burnout ?? 0) > 88) { g.career.perf = clamp(g.career.perf - 14); g.stats.health = clamp(g.stats.health - 6); }
    g.stats.stress = clamp(g.stats.stress + Math.round((j.burnout - 55) / 6) + ri(-3, 3));
    g.career.perf = clamp(g.career.perf + ri(-8, 9) + (g.stats.smart > 70 ? 4 : 0) - (g.stats.stress > 80 ? 8 : 0));
    if (j.fame > 55) g.stats.fame = clamp(g.stats.fame + ri(-2, 7));
    const layoffP = ((100 - j.stability) / 900 + (g.year >= 2028 ? j.aiRisk / 1100 : 0) + (g.career.perf < 35 ? 0.14 : 0)) * diffOf(g).layoff;
    if (Math.random() < layoffP) {
      notes.push(j.aiRisk > 38 && Math.random() > 0.4
        ? `Công ty tái cấu trúc vì AI — vị trí ${j.name} của bạn bị cắt. Bạn cần hướng đi mới.`
        : `Bạn bị sa thải khỏi vị trí ${j.name}. Một năm khó khăn bắt đầu.`);
      g.career = null; g.stats.stress = clamp(g.stats.stress + 16); g.stats.happy = clamp(g.stats.happy - 10);
    } else if (g.career && g.career.perf > 72 && g.career.level < 5 && Math.random() < 0.55) {
      g.career.level += 1; g.career.perf = 58;
      notes.push(`Thăng tiến! Bạn lên ${LEVELS[g.career.level]} — lương mới ${moneyFmt(salaryOf(g), c)}/năm.`);
      g.stats.happy = clamp(g.stats.happy + 9);
    }
  }

  if (g.age >= 62 && !g.career) { // lương hưu từ lịch sử đóng góp, không cố định giàu
    const years = (g.jobHistory?.length ?? 0) * 6 + (g.flags.includes("worked-long") ? 20 : g.age >= 62 && g.edu >= 1 ? 14 : 6);
    const pension = Math.round(Math.min(16000, 900 + years * 260 * Math.pow(c.cost, .7) + g.edu * 700) * Math.pow(1.02, g.year - 2026));
    g.money += pension;
    notes.push(`Lương hưu/trợ cấp năm nay: +${moneyFmt(pension, c)} (tính từ khoảng ${years} năm đóng góp và học vấn — làm tiếp bán thời gian vẫn được nếu đủ sức).`);
  }
  if (g.career && g.career.years >= 15 && !g.flags.includes("worked-long")) g.flags.push("worked-long");
  if (g.age >= 18) {
    const living = Math.max(0, livingOf(g) - (g.yearPaid?.year === g.year - 1 ? g.yearPaid.living : 0));
    g.money -= living;
    notes.push(`Chi phí sống ở ${g.city}: −${moneyFmt(living, c)}${g.children ? ` (gồm ${g.children} con)` : ""}.`);
    if (g.money < -35000) { // đời thật có đáy: phá sản/trợ cấp/gia đình đỡ, không âm hàng triệu
      const wiped = -g.money - 12000; g.money = -12000; g.assets = g.assets.filter(a => !/ô tô|căn hộ|nhà/i.test(a));
      g.creditScore = 18; if (g.bank) { g.bank.debt = Math.round(g.bank.debt * .35); g.bank.credit = 380; }
      notes.push(`⚠ Tái cấu trúc nợ/phá sản cá nhân: ${moneyFmt(wiped, c)} nợ không trả nổi được xử lý qua tòa, tài sản lớn bị thanh lý, điểm tín dụng về đáy nhiều năm. Trợ cấp và gia đình đỡ mức sống tối thiểu — bạn bắt đầu lại từ số âm nhỏ, không phải vực sâu vô hạn.`);
    }
    if (g.money < 0) { g.stats.stress = clamp(g.stats.stress + 10); g.creditScore = clamp((g.creditScore ?? 70) - 9); notes.push(`⚠ Âm tiền ${moneyFmt(-g.money, c)}: điểm tín dụng ${g.creditScore}/100. Đường phục hồi: việc kiếm tiền nhanh, bán tài sản, cắt chi phí, vay ngân hàng có kế hoạch.`); }
    else g.creditScore = clamp((g.creditScore ?? 70) + 3);
    // áp lực theo giai đoạn đời (có cảnh báo, có cách đỡ)
    if (g.age === 19) notes.push("Giai đoạn sinh viên: học phí + thuê trọ + việc làm thêm. Kỹ năng sớm là đòn bẩy lớn nhất.");
    if (g.age === 30) notes.push("Tuổi 30: cạnh tranh AI và giá nhà cùng lúc. Chứng chỉ + quan hệ nghề quyết định bạn ở phía nào.");
    if (g.age === 45) notes.push("Trung niên: cha mẹ già, con lớn, cơ thể đòi nợ những năm thức khuya. Khám định kỳ từ giờ là rẻ nhất.");
    if (g.age === 65) notes.push("Cao tuổi: chi phí chăm sóc tăng, thu nhập giảm. Bảo hiểm và tiết kiệm trước đó giờ mới thấy giá trị.");
  }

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
  // cơ thể & tinh thần
  const aging = g.age > 48 ? (g.age - 48) / 15 : 0; // lão hóa thật chậm hơn: 70 tuổi vẫn sống khỏe được
  g.stats.health = clamp(g.stats.health - aging + ri(-2, 2) + (g.stats.health < 60 && g.age < 60 ? 2 : 0) - (g.stats.stress > 78 ? 3 : 0)); // cơ thể tự hồi phần nào khi còn trẻ
  g.stats.looks = clamp(g.stats.looks - (g.age > 38 ? 1.4 : 0) + ri(-1, 1));
  g.stats.stress = clamp(g.stats.stress - 6 + ri(-3, 4));
  g.stats.happy = clamp(g.stats.happy + ri(-4, 4) + (g.money > 80000 ? 2 : 0) - (g.stats.stress > 75 ? 4 : 0));

  const m = mainRel(g);
  if (m && m.stage >= 2) {
    m.trust = clamp(m.trust + ri(-4, 4) - Math.round(3 * diffOf(g).relDecay) + 3); m.intimacy = clamp(m.intimacy + ri(-5, 3) - Math.round(4 * diffOf(g).relDecay) + 4);
    m.jealousy = clamp(m.jealousy + ri(-4, 4));
    if (m.trust < 22 && Math.random() < 0.5) {
      m.ex = true;
      notes.push(`${m.name} rời đi — lòng tin đã cạn từ lâu trước khi lời chia tay được nói ra.`);
      g.stats.happy = clamp(g.stats.happy - 12);
    }
  }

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
    if (top && top.p > .012 && g.perilWarned !== g.year && g.age < 95) {
      // nhịp vi mô → cảnh báo: năm này chỉ cảnh báo, người chơi có cửa phòng ngừa
      if (!g.perilWarned || g.year - g.perilWarned > 1) { notes.push(`⚠ Dấu hiệu nguy hiểm: ${top.warn}`); g.perilWarned = g.year; }
      else if (Math.random() < top.p) {
        const rescuer = mainRel(g);
        const saveP = .38 + (rescuer && rescuer.stage >= 2 ? .18 : 0) + (g.medical?.insured || g.bank?.insured ? .14 : 0) + (g.money > 20000 ? .12 : 0) + g.stats.health / 500 - (d.disease - 1) * .06;
        if (Math.random() < saveP && g.age < 92) {
          const cost = g.medical?.insured ? 1800 : 14000;
          g.money -= cost; g.stats.health = clamp(g.stats.health - 18); g.stats.stress = clamp(g.stats.stress + 10); g.burnout = clamp((g.burnout ?? 20) - 25);
          notes.push(`NGUY KỊCH: cấp cứu trong đêm vì ${top.cause}. ${rescuer ? `${rescuer.name} là người gọi cấp cứu và ở lại hành lang bệnh viện.` : "Hàng xóm phát hiện kịp thời."} Bạn sống sót với di chứng, chi phí ${moneyFmt(cost, c)}${g.medical?.insured ? " (bảo hiểm đỡ phần lớn)" : ""}. Một khoảng lặng hồi phục bắt đầu — đời thường bỗng quý lạ.`);
          g.perilWarned = g.year + 2; // Story Director: không dồn biến cố chết người liên tiếp
        } else {
          g.alive = false; g.cause = top.cause;
          notes.push(`Bạn qua đời ở ${g.city}, ${g.age} tuổi — nguyên nhân: ${top.cause}. Những dấu hiệu đã xuất hiện từ trước; ${rescuer ? `${rescuer.name} ở bên những giờ cuối.` : "gia đình nhận tin trong đêm."}`);
        }
      }
    } else if (g.age >= 102) { g.alive = false; g.cause = "ra đi thanh thản ở tuổi thượng thọ"; notes.push(`Bạn ${g.cause}, ${g.age} tuổi.`); }
    // NPC cũng già và mất theo hoàn cảnh, có tín hiệu trước
    for (const r of g.rels.filter(x => !x.ex)) {
      if (r.age > 78 && Math.random() < (r.age - 76) / 160) {
        r.ex = true; r.note = `Qua đời năm ${g.year} vì tuổi già`;
        notes.push(`${r.name} qua đời ở tuổi ${r.age} sau thời gian yếu dần. Tang lễ nhỏ, nhiều câu chuyện cũ được kể lại.`);
        g.stats.happy = clamp(g.stats.happy - 12);
      }
    }
  }
  ensureExtra(g);
  const self = personOf(g.familyTree!, g.familyTree!.selfId);
  if (self) { self.city = g.city; self.country = g.country; self.appearance = g.appearance; if (!g.alive) self.deathYear = g.year; }
  const fam = ageFamily(g.familyTree!, g.year, g.country);
  if (fam.inheritance) {
    if (g.age < 18) { g.bank ??= { savings: 0, debt: 0, credit: 650, insured: false, license: false }; g.bank.savings += fam.inheritance; notes.push(`Thừa kế ${moneyFmt(fam.inheritance, c)} được gửi vào quỹ do người giám hộ quản lý tới khi bạn 18 tuổi.`); }
    else { g.money += fam.inheritance; notes.push(`Thừa kế: +${moneyFmt(fam.inheritance, c)}.`); }
  }
  notes.push(...fam.notes);
  notes.forEach(n => log(g, n, "year"));
  // NPC chủ động nhắn tin theo ký ức/quan hệ (chống spam: tối đa 2 tin/năm)
  g.social ??= { followers: 0, posts: 0, unread: 0, chats: [] };
  const talkers = g.age < 10 ? [] : g.rels.filter(r => !r.ex && !r.blocked && (g.age >= 18 || r.age < 18)).sort(() => Math.random() - .5).slice(0, Math.random() < .75 ? 2 : 1); // trẻ nhỏ không có điện thoại; người lớn không nhắn riêng cho trẻ em
  for (const r of talkers) {
    const text = pick([
      r.lastMemory ? `Tự nhiên nhớ chuyện ${r.lastMemory.toLowerCase()}. Tuần này cậu rảnh không?` : "Lâu rồi không gặp. Cà phê cuối tuần này nhé?",
      `Chỗ mình ở ${r.city} vừa có quán mới, nghĩ ngay tới cậu.`,
      r.goal ? `Mình vừa tiến thêm một bước tới chuyện ${r.goal}. Muốn kể cậu nghe đầu tiên.` : "Hôm nay có chuyện vui, người đầu tiên mình nghĩ tới là cậu.",
      "Đừng biến mất lâu thế chứ. Kể mình nghe năm nay của cậu đi.",
    ]);
    g.social.chats.unshift({ who: r.name, text, year: g.year }); g.social.unread += 1;
    r.chats = [...(r.chats ?? []), { t: text }].slice(-30);
    notes.push(`💬 ${r.name} chủ động nhắn: “${text}” — mở Điện thoại hoặc Danh bạ để trả lời.`);
  }
  g.yearly = [...(g.yearly ?? []).filter(y => y.year !== g.year), { year: g.year, age: g.age, money: g.money, health: g.stats.health, happy: g.stats.happy, fame: g.stats.fame, city: g.city }].slice(-140);
    // Sổ cái theo năm: lương, sinh hoạt, thuế, lãi/nợ, cho thuê, cấp dưỡng,
  // cấp cứu, thừa kế — gộp thành một dòng đối chiếu được với số dư.
  if (g.money !== moneyBeforeYear) {
    g.ledger ??= [];
    g.ledger.push({ day: gameDay(g), year: g.year, delta: g.money - moneyBeforeYear, balance: g.money,
      note: `Kết toán năm ${g.year}: lương/sinh hoạt/thuế/cho thuê/lãi${(g.bank?.debt ?? 0) !== debtBeforeYear ? ` · nợ ${debtBeforeYear.toLocaleString("vi-VN")} → ${(g.bank?.debt ?? 0).toLocaleString("vi-VN")} USD` : ""}` });
    g.ledger = g.ledger.slice(-300);
  }
  return notes;
}

export function legacyText(g: Game) {
  const c = countryOf(g.country);
  const m = g.rels.find(r => r.stage >= 5 && !r.ex);
  const parts = [
    `${g.name} sống ${g.age} năm, từ ${g.city}, ${c.name}.`,
    g.career ? `Sự nghiệp cuối: ${careerOf(g.career.id)?.name} — ${LEVELS[g.career.level]}.` : "Không gắn đời mình với một chức danh nào.",
    `Tài sản để lại ${moneyFmt(g.money, c)}${g.assets.length ? ` cùng ${g.assets.join(", ").toLowerCase()}` : ""}.`,
    m ? `Bên cạnh ${m.name} đến cuối.` : g.rels.length ? `${g.rels.length} mối tình đi qua đời.` : "Một đời tự do, không ràng buộc.",
    g.children ? `${g.children} người con tiếp tục câu chuyện.` : "",
    g.stats.fame > 60 ? "Tên tuổi còn được nhắc đến nhiều năm sau." : g.stats.happy > 65 ? "Người ta nhớ đến bạn như một người hạnh phúc." : "Một cuộc đời thật, với đủ vết xước của nó.",
  ];
  return parts.filter(Boolean).join(" ");
}
export { EDU, LEVELS };

/** Cầu nối cho các tab tương tác: sửa game qua một cửa duy nhất, trừ lượt nếu cần. */
export type UpdateFn = (fn: (g: Game) => string | void, opts?: { cost?: number; silent?: boolean; hours?: number; act?: string; days?: number; tx?: string }) => boolean;

/** Migration save theo phiên bản — save của mọi vòng build cũ đều mở được.
    Chuỗi v0 (trước lịch sống) → v1 (đồng hồ/quota) → v2 (ledger/gene) →
    v3 (cooldown từng nút/idempotency/phiếu lương). Dữ liệu bẩn (import tay,
    pack, file sửa) được sửa về trạng thái hợp lệ thay vì crash: số NaN,
    trùng NPC/vé, đồng hồ ngoài năm, ledger thiếu mã. Trả danh sách đã sửa. */
export const SAVE_VERSION = 3;
export function migrateSave(raw: unknown): { game: Game; notes: string[] } {
  const g = raw as Game; const notes: string[] = [];
  if (!g || typeof g !== "object" || !g.name || !g.stats) throw new Error("File lưu không phải một cuộc đời của Một Đời.");
  const from = g.saveVersion ?? 0;
  const num = (v: unknown, d: number) => typeof v === "number" && Number.isFinite(v) ? v : d;
  g.age = Math.max(0, Math.min(120, Math.round(num(g.age, 0))));
  g.year = Math.round(num(g.year, 2026)); g.money = Math.round(num(g.money, 0));
  g.actionsLeft = Math.max(0, Math.round(num(g.actionsLeft, 12)));
  g.children = Math.max(0, Math.round(num(g.children, 0)));
  for (const k of Object.keys(g.stats) as (keyof Game["stats"])[]) g.stats[k] = clamp(num(g.stats[k], 50));
  g.rels = Array.isArray(g.rels) ? g.rels : []; g.log = Array.isArray(g.log) ? g.log : [];
  g.flags = Array.isArray(g.flags) ? [...new Set(g.flags)] : [];
  g.assets = Array.isArray(g.assets) ? g.assets : []; g.pending ??= []; g.memories ??= []; g.habits ??= {};
  if (from < 1) { // trước lịch sống: đồng hồ về đầu năm, quota sạch
    g.clock ??= { day: 0, hour: 8, min: 0, sec: 0 }; g.relQuota = undefined; g.energyDay = undefined;
    notes.push("v0→v1: thêm đồng hồ/lịch sống");
  }
  if (from < 2) { g.ledger ??= []; notes.push("v1→v2: sổ cái + khóa gene"); }
  if (from < 3) { g.actCd ??= {}; g.txDone ??= []; notes.push("v2→v3: cooldown từng nút + mã giao dịch"); }
  // Sửa dữ liệu bẩn ở mọi phiên bản
  const c = g.clock ?? { day: 0, hour: 8, min: 0, sec: 0 };
  g.clock = { day: Math.max(0, Math.min(364, Math.round(num(c.day, 0)))), hour: Math.max(0, Math.min(23, Math.round(num(c.hour, 8)))), min: Math.max(0, Math.min(59, Math.round(num(c.min, 0)))), sec: 0 };
  const seen = new Set<string>(); const relsBefore = g.rels.length;
  g.rels = g.rels.filter(r => r && r.id && r.name && !seen.has(r.id) && (seen.add(r.id), true));
  if (g.rels.length !== relsBefore) notes.push(`bỏ ${relsBefore - g.rels.length} NPC trùng/hỏng`);
  if (g.tickets) { const ts = new Set<string>(); g.tickets = g.tickets.filter(t => t && t.id && !ts.has(t.id) && (ts.add(t.id), true)); }
  g.ledger = (g.ledger ?? []).filter(r => Number.isFinite(r.delta) && Number.isFinite(r.balance)).slice(-300);
  g.ledger.forEach((r, i) => { r.tx ??= `legacy-${r.year}-${i}`; });
  g.actCd = Object.fromEntries(Object.entries(g.actCd ?? {}).filter(([, v]) => Number.isFinite(v)));
  g.txDone = [...new Set(g.txDone ?? [])].slice(-400);
  if (g.bank) { g.bank.debt = Math.max(0, Math.round(num(g.bank.debt, 0))); g.bank.savings = Math.max(0, Math.round(num(g.bank.savings, 0))); }
  g.saveVersion = SAVE_VERSION;
  ensureExtra(g);
  return { game: g, notes };
}
