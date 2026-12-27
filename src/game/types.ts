import type { TrackId } from "@/data/careerTracks";
import type { Rating, Scenario } from "@/data/content";
import type { PlaceRef } from "@/data/geo/cities";
import type { Memory, Tier } from "@/data/storylets";
import type { FamilyTree } from "@/game/family/types";
import type { Appearance } from "./appearance";
import type { Item as ApartmentItem } from "@/game/apartment/furniture";

export type Habit = "exercise" | "language" | "family" | "relax";

export interface WeeklyPlan {
  week: (Habit | null)[];
  through: number;
  counts: Record<Habit, number>;
  rate: number;
  savingFrom: number;
}

export interface Stats { happy: number; health: number; smart: number; looks: number; stress: number; fame: number; social: number }

export type RelationshipEndReason = "breakup" | "divorce" | "deceased";

export interface NpcLifeState {
  health: number;
  graduate: boolean;
  experience: number;
  income: number;
  savings: number;
  history: { year: number; text: string }[];
  peer?: { id: string; since: number; status: "friends" | "partners" | "conflict" };
}

export interface Npc {
  life?: NpcLifeState;
  id: string; name: string; age: number; female: boolean; country: string; city: string; job: string;
  personality: string; green: string; red: string; looks: number; stage: number;
  attraction: number; trust: number; intimacy: number; compat: number; jealousy: number; commit: number;
  appearance: Appearance; ex?: boolean;
  /** Structured reason a relationship ended; replaces overloading `ex`. */
  endReason?: RelationshipEndReason;
  deceasedYear?: number;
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

export interface NpcFamily {
  a: string;
  b: string;
  since: number;
  married?: number;
  adopted?: number;
  moveRumor?: { sourceId: string; city: string };
}

export interface SpecializationState {
  active?: TrackId;
  progress: Partial<Record<TrackId, number>>;
}

export interface Game {
  pastimes?: Partial<Record<import("./pastimes").Hobby, number>>;
  album?: import("./pastimes").Snapshot[];
  challenge?: import("./legacyAlbum").Challenge | null;
  generation?: number;
  archivedMonths?: import("./monthlyBudget").ArchivedMonth[];
  payrollHistory?: import("./monthlyBudget").Payroll[];
  venture?: import("./monthlyBudget").Venture | null;
  business?: import("./business").Business | null;
  npcFamilies?: NpcFamily[];
  v: number; name: string; female: boolean; attractedTo: string; age: number; year: number;
  country: string; city: string; appearance: Appearance; traits: string[]; stats: Stats;
  money: number; edu: number; eduProgress: number; career: { specialization?: SpecializationState; id: string; level: number; years: number; perf: number; xp?: number; tasksDone?: number; company?: string; warnings?: number; fans?: number; staff?: number; capital?: number; kpi?: number; pip?: boolean; salaryMul?: number; lastNegotiateDay?: number } | null;
  rels: Npc[]; log: { age: number; year: number; text: string; kind: string; city?: string; money?: number }[];
  flags: string[]; seen: string[]; pending: string[]; actionsLeft?: number; assets: string[];
  children: number; alive: boolean; cause: string; rating: Rating; ageVerified: boolean;
  packs: Pack[]; avatar: string; family: string; lowQuality: boolean; seed: number;
  /** Trường bổ sung từ bản tương tác — optional để save cũ vẫn mở được. */
  visited?: string[]; streak?: number; combo?: number;
  /** Địa lý toàn cầu: nơi ở thật (GeoNames), yêu thích và lịch sử di chuyển. */
  place?: PlaceRef | null; favorites?: PlaceRef[];
  travelLog?: { year: number; kind: string; place: PlaceRef }[];
  familyTree?: FamilyTree; birthInfo?: { weightKg: number; lengthCm: number; date: string };
  /** Vật phẩm/nhà ở chi tiết (Detail.tsx). */
  inventory?: { id: string; catalogId: string; name: string; kind: string; year: number; price: number; color: string; condition: number; km?: number; battery?: number; plate?: string; upgrades: string[]; debt?: number }[];
  apartmentRevision?: number;
  home?: {
    id: string;
    style: string;
    condition: number;
    boughtYear: number;
    rented: boolean;
    decor: string[];
    furnishings?: ApartmentItem[];
  };
  /** Đồng hồ realtime từ 01/01/2026 + hoạt động đời thực (Activities.tsx). */
  clock?: { day: number; hour: number; min?: number; sec?: number };
  portfolio?: Record<string, { shares: number; avg: number }>;
  bank?: { savings: number; debt: number; credit: number; insured: boolean; license: boolean };
  pet?: { name: string; kind: string; age: number; bond: number } | null;
  trophies?: string[]; sportSkill?: Record<string, number>;
  /** 6 trụ cột cốt truyện: ký ức, thói quen/trait, trạng thái Story Director. */
  recentStories?: { id: string; cat: string; day: number }[];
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
  weeklyPlan?: WeeklyPlan;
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

/** Result returned by an action handler inside `update()`. Structured `{ ok, msg }`
 *  avoids brittle regex matching on Vietnamese prose; plain strings remain supported. */
export type ActionReturn = string | void | { ok: boolean; msg: string };

/** Applies a feature action through the shared transaction handler. */
export type UpdateFn = (fn: (g: Game) => ActionReturn, opts?: {
  repeatKey?: string;
  beforeActivity?: (g: Game) => void;
  cost?: number;
  silent?: boolean;
  hours?: number;
  act?: string;
  days?: number;
  tx?: string;
}) => boolean;
