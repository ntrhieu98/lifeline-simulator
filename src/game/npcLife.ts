import { CAREERS } from "@/data/content";
import { countryOf } from "./lookup";
import { rng } from "./random";
import { isDeceasedRel, isEndedRel } from "./relationships";
import { clamp } from "./stats";
import type { Game, Npc, NpcLifeState } from "./types";

const careers = new Map(CAREERS.map(job => [job.name, job]));
const openings = CAREERS.filter(j => !j.cert && j.kind !== "dark" && j.kind !== "biz");
const school = ["Học sinh", "Mẫu giáo", "Ở nhà với gia đình"];
const looking = "Đang tìm việc";
const retired = "Nghỉ hưu";

export function npcYearRandom(g: Game, id: string) {
  let seed = g.seed;
  for (const char of `npc/${id}/${g.year}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return rng(seed);
}

function annualIncome(n: Npc, experience: number) {
  if (n.age < 18 || school.includes(n.job) || n.job === looking || n.job === "Sinh viên" || n.job === retired) return 0;
  const base = careers.get(n.job)?.base ?? 24000;
  return Math.round(base * Math.pow(countryOf(n.country).cost, 0.75) * (0.7 + Math.min(15, experience) * 0.04));
}

export function initialNpcLife(n: Npc): NpcLifeState {
  const experience = Math.min(8, Math.max(0, n.age - 22));
  const income = annualIncome(n, experience);
  return {
    experience: income ? experience : 0,
    graduate: (careers.get(n.job)?.edu ?? 0) >= 3,
    health: clamp(90 - Math.max(0, n.age - 45)),
    income,
    savings: Math.round(income * experience * 0.1),
    history: [],
  };
}

export function restoreNpcLife(n: Npc) {
  const life = n.life;
  if (!life || ![life.health, life.savings, life.income, life.experience].every(x => Number.isFinite(x) && x >= 0)
    || typeof life.graduate !== "boolean" || !Array.isArray(life.history)) {
    n.life = initialNpcLife(n);
    return;
  }
  life.health = clamp(life.health);
  life.history = life.history.filter(e => e && Number.isInteger(e.year) && typeof e.text === "string").slice(-6);
  if (life.peer && (typeof life.peer.id !== "string" || !Number.isInteger(life.peer.since)
    || !["friends", "partners", "conflict"].includes(life.peer.status))) delete life.peer;
}

function chooseJob(n: Npc, graduate: boolean, rnd: () => number) {
  const options = openings.filter(j => j.edu <= (graduate ? 3 : 1) && (j.minAge ?? 18) <= n.age && j.name !== n.job);
  return options[Math.floor(rnd() * options.length)]?.name ?? looking;
}

export function recordNpcYear(n: Npc, year: number, text: string) {
  const life = n.life ??= initialNpcLife(n);
  life.history.push({ year, text });
  life.history = life.history.slice(-6);
}

export function progressNpc(n: Npc, year: number, rnd: () => number, married = false) {
  if (isDeceasedRel(n)) return;
  const life = n.life ??= initialNpcLife(n);
  const oldJob = n.job;
  n.age++;
  const childGoals = ["vào đội bóng của trường", "thi đậu trường mơ ước", "học đàn cho giỏi"];
  const goals = n.age < 18 ? childGoals : ["mở tiệm riêng", "lên quản lý", "đi học lại", "chạy marathon", "về gần cha mẹ"];
  const fears = ["bị bỏ lại phía sau", "cha mẹ già yếu", "mất tự do", "nghèo lại như hồi nhỏ"];
  if (n.age === 18 && n.goal && childGoals.includes(n.goal)) n.goal = undefined;
  n.goal ??= goals[Math.floor(rnd() * goals.length)];
  n.fear ??= fears[Math.floor(rnd() * fears.length)];
  if (n.resentment) n.resentment = clamp(n.resentment - 4);

  let event = "";
  const roll = rnd();
  if (n.age < 18) {
    n.job = n.age < 3 ? "Ở nhà với gia đình" : n.age < 6 ? "Mẫu giáo" : "Học sinh";
    if (n.age === 6) event = "Vào lớp một";
    if (n.age === 3) event = "Bắt đầu học mẫu giáo";
  } else if (oldJob !== retired) {
    if (n.age >= 67 && roll < 0.5) {
      n.job = retired;
      event = oldJob === looking ? "Nghỉ hưu" : `Nghỉ hưu sau thời gian làm nghề ${oldJob}`;
    } else if (school.includes(oldJob)) {
      n.job = n.age === 18 && roll < 0.55 ? "Sinh viên" : chooseJob(n, false, rnd);
      event = n.job === "Sinh viên" ? "Bắt đầu học đại học" : `Bắt đầu đi làm · ${n.job}`;
    } else if (oldJob === "Sinh viên") {
      if (n.age >= 22) {
        life.graduate = true;
        n.job = chooseJob(n, true, rnd);
        event = `Tốt nghiệp đại học, nhận việc · ${n.job}`;
      }
    } else if (oldJob === looking) {
      if (roll < 0.6) {
        n.job = chooseJob(n, life.graduate, rnd);
        event = `Tìm được việc mới · ${n.job}`;
      }
    } else if (roll < 0.04) {
      n.job = looking;
      event = `Mất việc · ${oldJob}`;
    } else if (roll < 0.1) {
      n.job = chooseJob(n, life.graduate, rnd);
      event = `Đổi nghề từ ${oldJob} sang ${n.job}`;
    } else if (roll < 0.14 && !married && n.stage < 4 && !life.peer) {
      const country = countryOf(n.country);
      const cities = country.code === n.country ? country.cities.filter(city => city !== n.city) : [];
      const city = cities[Math.floor(rnd() * cities.length)];
      if (city) {
        event = `Chuyển từ ${n.city} đến ${city}`;
        n.city = city;
        n.distance = undefined;
      }
    }
  }
  if (n.job === retired) n.goal = "dành thời gian cho gia đình";
  if (event) recordNpcYear(n, year, event);
  life.health = clamp(life.health + Math.round(rnd() * 6) - (n.age >= 60 ? 5 : 3) - (n.job === looking ? 2 : 0));
  if (n.job !== oldJob) life.experience = 0;
  else if (life.income > 0) life.experience++;
  life.income = annualIncome(n, life.experience);
  if (n.age >= 18) {
    const expenses = 9000 * countryOf(n.country).cost + life.income * 0.55;
    life.savings = Math.max(0, Math.round(life.savings + life.income - expenses));
  }
  return event;
}

export function activePeer(g: Game, n: Npc) {
  const peer = n.life?.peer;
  if (!peer || n.age < 18 || n.blocked || isEndedRel(n) || isDeceasedRel(n)) return undefined;
  return g.rels.find(p => p.id === peer.id && p.id !== n.id && p.life?.peer?.id === n.id
    && p.age >= 18 && !p.blocked && !isEndedRel(p) && !isDeceasedRel(p));
}

export function seekingWork(n: Npc) {
  return n.job === looking && n.age >= 18;
}

export function referral(n: Npc, peer: Npc, year: number, rnd: () => number) {
  if (!n.life || !seekingWork(n) || !peer.life?.income || n.city !== peer.city || n.country !== peer.country) return;
  if (n.life.peer?.id !== peer.id || peer.life.peer?.id !== n.id || n.life.peer.status === "conflict") return;
  n.job = chooseJob(n, n.life.graduate, rnd);
  n.life.experience = 0;
  n.life.income = annualIncome(n, 0);
  recordNpcYear(n, year, `Được ${peer.name} giới thiệu việc · ${n.job}`);
  recordNpcYear(peer, year, `Giới thiệu việc cho ${n.name}`);
  return `${peer.name} giới thiệu việc cho ${n.name} · ${n.job}.`;
}
