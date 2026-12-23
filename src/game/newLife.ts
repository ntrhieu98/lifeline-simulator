import { CAREERS, EDU, type Rating } from "@/data/content";
import type { PlaceRef } from "@/data/geo/cities";
import type { Appearance } from "./appearance";
import { ageRulesOf } from "./ageRules";
import { DIFFICULTIES, WEALTH_CLASSES } from "./difficulty";
import { log } from "./log";
import { careerOf, countryOf } from "./lookup";
import { genNpc } from "./npc";
import { pick, ri, uid } from "./random";
import { ensureExtra } from "./save";
import { clamp } from "./stats";
import type { Difficulty, Game } from "./types";
import { addChild } from "@/game/family/aging";
import { generateFamily } from "@/game/family/generate";

export interface NewLifeInput {
  fromZero?: boolean;
  name: string; female: boolean; attractedTo: string; age: number;
  /** True for a newborn start, false for a custom starting age. */
  bornInGame: boolean;
  country: string; city: string; place: PlaceRef | null;
  appearance: Appearance; traits: string[];
  stats: { happy: number; health: number; smart: number; looks: number };
  edu: number; rating: Rating; ageVerified: boolean; avatar: string;
  difficulty: Difficulty; situation: string; wealthClass: string;
}

export function randomName(code: string, female: boolean) {
  const c = countryOf(code);
  const f = pick(female ? c.female : c.male);
  return ["VN","KR","JP","CN","TW","HK","MO","HU"].includes(code) ? `${pick(c.surnames)} ${f}` : `${f} ${pick(c.surnames)}`;
}

/**
 * Builds the starting state of a life, including the backstory of an adult start.
 * Helpers such as pick() and genNpc() still use Math.random(), so `rnd` does not control everything.
 */
export function createLife(input: NewLifeInput, rnd: () => number): Game {
  const {
    name, female, attractedTo, age: realAge, bornInGame, country: code, city, place, appearance: a, traits, stats, edu,
    rating, ageVerified, avatar, difficulty, situation, wealthClass,
  } = input;
  const c = countryOf(code);
  const eduByAge = realAge < 18 ? 0 : realAge < 20 ? 1 : realAge < 21 ? 2 : realAge < 24 ? 3 : Math.min(4, edu);
  const family = pick([
    "Gia đình trung lưu, cha mẹ làm công chức và giáo viên.",
    "Nhà buôn bán nhỏ ở chợ, tiền không nhiều nhưng ấm.",
    "Cha mẹ là kỹ sư và bác sĩ, kỳ vọng rất cao.",
    "Lớn lên với mẹ đơn thân mạnh mẽ và một người bà tuyệt vời.",
    "Gia đình khá giả nhờ bất động sản, nhưng ít thời gian cho nhau.",
    "Nhà ở quê lên thành phố lập nghiệp, tự lực là bài học đầu đời.",
  ]);
  const g: Game = {
    v: 1, saveVersion: 3, actCd: {}, txDone: [], ledger: [], name, female, attractedTo, age: realAge, year: 2026, country: code, city,
    appearance: a, traits,
    stats: { ...stats, stress: realAge === 0 ? 8 : realAge < 18 ? 22 : 38, fame: 4, social: realAge === 0 ? 20 : 55 },
    money: realAge < 18 ? 0 : Math.round((1500 + eduByAge * 2600 + Math.max(0, realAge - 22) * 1800 + ri(0, 4000)) * Math.pow(c.cost, 0.7) * DIFFICULTIES[difficulty].startMoney),
    edu: eduByAge, eduProgress: 0,
    career: null, rels: [], log: [], flags: [], seen: [], pending: [], assets: [], difficulty, familySituation: situation, wealthClass, branch: "Dòng chính", creditScore: 70, burnout: 15,
    children: 0, alive: true, cause: "", rating, ageVerified, packs: [], avatar, family,
    lowQuality: false, seed: ri(100, 99999), place, favorites: [], travelLog: [],
  };
  { // ngày sinh tính ngược từ mốc 01/01/2026
    const d = new Date(Date.UTC(2026 - realAge, 0, 1));
    g.birthInfo = { weightKg: Math.round((2.7 + rnd() * 1.1) * 10) / 10, lengthCm: ri(47, 53),
      date: d.toLocaleDateString("vi-VN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) };
  }
  const fromZero = input.fromZero && realAge >= 18 && !bornInGame;
  if (!fromZero && realAge >= 22) { // backstory tuổi trưởng thành: nghề, tài sản/nợ phù hợp tuổi
    const job = pick(CAREERS.filter(j => j.edu <= eduByAge && !j.cert && (j.minAge ?? 16) <= realAge)) ?? CAREERS[0]!;
    g.career = { id: job.id, level: Math.min(5, Math.floor((realAge - 22) / 6)), years: Math.max(0, realAge - 22), perf: ri(52, 78), xp: ri(20, 70), kpi: ri(25, 55), tasksDone: Math.max(0, realAge - 22) * ri(4, 8) };
    // 10 năm đi làm mà kỹ năng nghề = 0 là vô lý: backstory cấp kỹ năng
    // lõi theo thâm niên + một kỹ năng phụ, để hồ sơ/chứng chỉ/apply thật.
    g.skills ??= {};
    const years = Math.max(0, realAge - 22);
    if (job.skill) g.skills[job.skill] = Math.min(88, 34 + years * 4 + ri(0, 10));
    g.skills["giao-tiep"] = Math.min(80, 30 + years * 3 + ri(0, 12));
    if (eduByAge >= 4) g.skills["ngoai-ngu"] = ri(35, 75);
    g.jobHistory = years >= 6 ? [`${job.name} (công ty trước, ${Math.floor(years / 2)} năm)`] : [];
    if (realAge >= 26) g.assets.push("Xe máy");
    if (realAge >= 34) { g.assets.push("Căn hộ của mình"); g.money -= Math.round(18000 * Math.pow(c.cost, 0.7)); } // còn nợ ngân hàng
    if (realAge >= 42) g.assets.push("Ô tô");
  }
  { // giấy tờ cấp sẵn chỉ theo tuổi/quốc gia — sơ sinh chưa có gì ngoài hồ sơ chào đời
    const r = ageRulesOf(code);
    g.docs = realAge === 0 ? {} : { birthCert: true, idCard: realAge >= r.id };
    if (realAge >= 26 && realAge >= r.car) g.docs.license = { no: `${code}${10000000 + (g.seed * 7919) % 89999999}`, expires: 2026 + 7, classes: "B (ô tô) + A (xe máy)" };
  }
  { const wc = WEALTH_CLASSES.find(x => x.id === wealthClass)!;
    if (realAge >= 18) g.money = Math.round(g.money * wc.money + (wc.money >= 3 ? 40000 * wc.money * c.cost : 0));
    g.stats.health = clamp(g.stats.health + wc.health); g.stats.smart = clamp(g.stats.smart + wc.smart); g.stats.social = clamp(g.stats.social + wc.social);
    g.family = `Gia đình ${wc.label.toLowerCase()}: ${wc.desc}. ${family}`;
    if (wc.money >= 3 && realAge >= 18 && !g.assets.includes("Căn hộ của mình")) g.assets.push("Căn hộ của mình");
  }
  if (fromZero) {
    g.money = 0;
    g.assets = [];
    g.flags.push("zero-start");
    g.challenge = "zero";
  }
  g.lifeId = `life-${g.seed}-${uid()}`;
  g.familyTree = generateFamily({ name: g.name, female, birthYear: 2026 - realAge, country: code, city, appearance: a, situation, nowYear: 2026 });
  g.guardian = ({ "chi-me": "Mẹ", "chi-bo": "Bố", "mo-coi-ong-ba": "Ông bà nội", "ong-ba": "Ông bà ngoại", "ho-hang": "Cô/dì/chú", "nuoi": "Cha mẹ nuôi", "bao-tro": "Gia đình bảo trợ", "xa": "Ông bà (cha mẹ làm việc ở nước ngoài)" } as Record<string,string>)[situation] ?? "Cha mẹ";
  g.yearly = [{ year: 2026, age: realAge, money: g.money, health: g.stats.health, happy: g.stats.happy, fame: g.stats.fame, city }];
  ensureExtra(g);
  if (realAge >= 25) {
    const partner = genNpc(g); partner.stage = realAge >= 32 ? 5 : 3; g.rels.push(partner);
    // backstory gia đình đúng tuổi: 32+ có con đầu, 40+ thêm con thứ hai (di truyền từ cả hai)
    const kidYears = realAge >= 40 ? [2026 - (realAge - 29), 2026 - (realAge - 34)] : realAge >= 32 ? [2026 - (realAge - 29)] : [];
    for (const y of kidYears) {
      const kid = addChild(g.familyTree!, y, { name: partner.name, female: partner.female, country: partner.country, city: partner.city, appearance: partner.appearance, age: partner.age - (2026 - y) });
      const ka = 2026 - y; kid.job = ka < 3 ? "Ở nhà với gia đình" : ka < 6 ? "Mẫu giáo" : ka < 18 ? "Học sinh" : "Sinh viên";
      g.children++;
    }
  }
  if (realAge > 0) log(g, realAge < 6 ? `Tuổi thơ ở ${city}: nhà trẻ, sân chơi và vòng tay gia đình.`
    : realAge < 18 ? `Những năm đi học ở ${city} đã định hình tính cách ${traits.join(", ").toLowerCase()} của bạn. Nội dung 18+ khóa cứng tới khi đủ 18.`
    : `Backstory tới tuổi ${realAge}: ${EDU[eduByAge]}${g.career ? `, đang làm ${careerOf(g.career.id)?.name}` : ""}${g.assets.length ? `, có ${g.assets.join(" và ").toLowerCase()}` : ""}. Ngày sinh ${g.birthInfo?.date}.`, "year");
  log(g, bornInGame
    ? `${g.name} chào đời ở ${city}, ${c.name} — ${g.birthInfo?.date}, nặng ${g.birthInfo?.weightKg} kg, dài ${g.birthInfo?.lengthCm} cm. Người chăm sóc bạn: ${g.guardian}. ${family}`
    : `${g.name}, ${realAge} tuổi, sống ở ${city}, ${c.name}. ${family} Một chương mới bắt đầu từ 01/01/2026.`, "year");
  g.flags.push("opening-pending");
  return g;
}
