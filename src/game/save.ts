import { restorePastimes } from "./pastimes";
import { restoreLegacy } from "./legacyAlbum";
import { restoreBudget, trimLedger } from "./monthlyBudget";
import { restoreSpecialization } from "./careerTasks";
import { restoreNpcFamilies } from "./npcFamilies";
import { initialNpcLife, restoreNpcLife } from "./npcLife";
import { restoreBusiness } from "./business";
import { emptyPlan, restorePlan } from "./weeklyPlan";
import { generateFamily } from "@/game/family/generate";
import { ageRulesOf } from "./ageRules";
import { log } from "./log";
import { careerOf } from "./lookup";
import { clamp } from "./stats";
import type { Game } from "./types";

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

export function ensureExtra(g: Game) {
  if (g.rating !== "safe" && g.rating !== "romance" && g.rating !== "adult") g.rating = "safe";
  if (typeof g.ageVerified !== "boolean") g.ageVerified = false;
  g.use3D = false;
  if (!Number.isSafeInteger(g.apartmentRevision) || (g.apartmentRevision ?? 0) < 0) g.apartmentRevision = 0;
  if (g.home?.id === "canho" && !Array.isArray(g.home.furnishings)) g.home.furnishings = [];
  g.packs ??= [];
  g.seen ??= [];
  g.eduProgress ??= 0;
  if (g.career) g.career.specialization ??= { progress: {} };
  g.recentStories ??= [];
  g.rels ??= [];
  g.npcFamilies ??= [];
  for (const n of g.rels) n.life ??= initialNpcLife(n);
  g.log ??= [];
  g.flags ??= [];
  g.assets ??= [];
  g.pending ??= [];
  g.memories ??= [];
  g.habits ??= {};
  g.archivedMonths ??= [];
  g.payrollHistory ??= [];
  g.pastimes ??= {};
  g.album ??= [];
  g.generation ??= 1;
  g.challenge ??= null;
  g.venture ??= null;
  g.business ??= null;
  g.weeklyPlan ??= emptyPlan(g);
  g.inventory ??= [];
  g.properties ??= [];
  g.visited ??= [`${g.country}:${g.city}`];
  g.streak ??= 0; g.combo ??= 0; g.quest ??= null;
  if (g.phoneYear !== g.year) { g.phoneYear = g.year; g.swipes = 0; g.chats = 0; }
  // save cũ chưa có gia phả: sinh gia đình gốc theo năm sinh, giữ nguyên tiến trình
  g.familyTree ??= generateFamily({ name: g.name, female: g.female, birthYear: g.year - g.age, country: g.country, city: g.city, appearance: g.appearance, nowYear: g.year });
  // Khóa gene cho save cũ đúng một lần: người chơi theo seed đời, NPC theo
  // hash tên (đúng mặt họ đang có), họ hàng theo id — từ nay không màn nào
  // tự tính seed khác được nữa.
  if (g.appearance) g.appearance.gene ??= g.seed;
  for (const n of g.rels) if (n.appearance) n.appearance.gene ??= [...n.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7);
  for (const p of g.familyTree?.people ?? []) if (p.appearance) p.appearance.gene ??= [...p.id].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 11);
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

/** Migration save theo phiên bản — save của mọi vòng build cũ đều mở được.
    Chuỗi v0 (trước lịch sống) → v1 (đồng hồ/quota) → v2 (ledger/gene) →
    v3 (cooldown từng nút/idempotency/phiếu lương). Dữ liệu bẩn (import tay,
    pack, file sửa) được sửa về trạng thái hợp lệ thay vì crash: số NaN,
    trùng NPC/vé, đồng hồ ngoài năm, ledger thiếu mã. Trả danh sách đã sửa. */
export const SAVE_VERSION = 4;

export function migrateSave(raw: unknown): { game: Game; notes: string[] } {
  const g = raw as Game; const notes: string[] = [];
  if (!g || typeof g !== "object" || !g.name || !g.stats || !g.country) throw new Error("File lưu không phải một cuộc đời của Một Đời.");
  const from = g.saveVersion ?? 0;
  const num = (v: unknown, d: number) => typeof v === "number" && Number.isFinite(v) ? v : d;
  g.age = Math.max(0, Math.min(120, Math.round(num(g.age, 0))));
  g.year = Math.round(num(g.year, 2026)); g.money = Math.round(num(g.money, 0));
  g.children = Math.max(0, Math.round(num(g.children, 0)));
  for (const k of Object.keys(g.stats) as (keyof Game["stats"])[]) g.stats[k] = clamp(num(g.stats[k], 50));
  g.rels = Array.isArray(g.rels) ? g.rels : []; g.log = Array.isArray(g.log) ? g.log : [];
  g.flags = Array.isArray(g.flags) ? [...new Set(g.flags)] : [];
  g.assets = Array.isArray(g.assets) ? g.assets : [];
  g.packs = Array.isArray(g.packs) ? g.packs : [];
  g.recentStories = Array.isArray(g.recentStories)
    ? g.recentStories.filter(x => x && typeof x.id === "string" && typeof x.cat === "string" && Number.isInteger(x.day)).slice(-90)
    : [];
  g.seen = Array.isArray(g.seen) ? g.seen : [];
  g.inventory = Array.isArray(g.inventory) ? g.inventory : [];
  g.properties = Array.isArray(g.properties) ? g.properties : [];
  g.pending = Array.isArray(g.pending) ? g.pending : [];
  g.memories = Array.isArray(g.memories) ? g.memories : [];
  for (const memory of g.memories) {
    if (!memory || memory.arc) continue;
    if (memory.who === "Cô hàng xóm" && memory.what === "bát chè đậu xanh tối muộn") memory.arc = "neighbor";
    if (memory.who === "Học sinh học bổng" && memory.what === "lá thư tay đầu tiên") memory.arc = "scholarship";
  }
  g.habits = g.habits && typeof g.habits === "object" ? g.habits : {};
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
  for (const n of g.rels) restoreNpcLife(n);
  if (g.rels.length !== relsBefore) notes.push(`bỏ ${relsBefore - g.rels.length} NPC trùng/hỏng`);
  if (from < 4) {
    for (const r of g.rels) {
      if (r.ex && !r.endReason) {
        r.endReason = /qua đời/i.test(r.note ?? "") ? "deceased" : /ly hôn/i.test(r.note ?? "") ? "divorce" : "breakup";
      }
    }
    notes.push("v3→v4: tách lý do kết thúc quan hệ (chia tay/ly hôn/qua đời)");
  }
  if (g.tickets) { const ts = new Set<string>(); g.tickets = g.tickets.filter(t => t && t.id && !ts.has(t.id) && (ts.add(t.id), true)); }
  g.ledger = Array.isArray(g.ledger) ? g.ledger.filter(r => r && Number.isFinite(r.delta) && Number.isFinite(r.balance)) : [];
  g.ledger.forEach((r, i) => { r.tx ??= `legacy-${r.year}-${i}`; });
  g.actCd = Object.fromEntries(Object.entries(g.actCd ?? {}).filter(([, v]) => Number.isFinite(v)));
  g.txDone = [...new Set(g.txDone ?? [])].slice(-400);
  if (g.bank) { g.bank.debt = Math.max(0, Math.round(num(g.bank.debt, 0))); g.bank.savings = Math.max(0, Math.round(num(g.bank.savings, 0))); }
  restoreNpcFamilies(g);
  restoreSpecialization(g);
  restorePastimes(g);
  restoreLegacy(g);
  restoreBudget(g);
  trimLedger(g);
  g.business = restoreBusiness(g);
  g.weeklyPlan = restorePlan(g);
  g.saveVersion = SAVE_VERSION;
  ensureExtra(g);
  return { game: g, notes };
}
