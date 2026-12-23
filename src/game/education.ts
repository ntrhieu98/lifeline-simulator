import { EDU, type Career } from "@/data/content";
import { certOf, skillOf } from "@/data/lifeData";
import { costOf } from "./difficulty";
import { genNpc } from "./npc";
import { log } from "./log";
import { countryOf } from "./lookup";
import { moneyFmt } from "./money";
import { applyFx, fxText } from "./stats";
import { storyRng } from "./storyPacing";
import type { Game } from "./types";

export const programs = [
  { name: "Mầm non", from: 3, to: 5, degree: -1, terms: 0, fee: 0, desc: "Chơi, học nói và kết bạn đầu tiên" },
  { name: "Tiểu học", from: 6, to: 10, degree: -1, terms: 0, fee: 0, desc: "Đọc, viết và toán cơ bản" },
  { name: "THCS", from: 11, to: 14, degree: -1, terms: 0, fee: 0, desc: "Khám phá từng môn học và thi chuyển cấp" },
  { name: "THPT", from: 15, to: 17, degree: 1, terms: 0, fee: 0, desc: "Chọn ban, ôn thi và tìm hiểu nghề nghiệp" },
  { name: "Cao đẳng / nghề", from: 18, to: 60, degree: 2, terms: 5, fee: 3500, desc: "Học nghề và thực hành" },
  { name: "Đại học", from: 18, to: 60, degree: 3, terms: 8, fee: 7000, desc: "Lấy bằng cử nhân" },
  { name: "Thạc sĩ", from: 22, to: 65, degree: 4, terms: 4, fee: 12000, desc: "Học chuyên sâu và làm luận văn" },
  { name: "Tiến sĩ", from: 25, to: 70, degree: 5, terms: 8, fee: 15000, desc: "Nghiên cứu và bảo vệ luận án" },
] as const;

type Program = typeof programs[number];

export function degreeTerms(degree: number) {
  return programs.find(p => p.degree === degree)?.terms ?? 6;
}

export function freeTerms(g: Game) {
  return [0, 1].map(i => `edu-term-${g.year}-${i}`).filter(t => !g.flags.includes(t));
}

export function termPreview(g: Game, p: Program) {
  const scholarship = !p.terms ? 0 : g.stats.smart >= 75 ? 70 : g.stats.smart >= 60 ? 35 : 0;
  const total = Math.round(costOf(g, p.fee) * (1 - scholarship / 100));
  const fee = p.terms ? Math.round(total / p.terms) : 0;
  const loan = Math.max(0, fee - Math.max(0, g.money));
  const completed = p.degree >= 1 && g.edu >= p.degree;
  const progress = p.terms && g.edu + 1 === p.degree ? g.eduProgress : 0;
  const slots = freeTerms(g);
  let block = "";
  if (completed) block = "Đã có bằng";
  else if (g.age < p.from) block = `Mở từ ${p.from} tuổi`;
  else if (g.age > p.to) block = "Đã qua độ tuổi đăng ký";
  else if (p.terms && g.edu < p.degree - 1) block = `Cần bằng ${EDU[p.degree - 1]} trước.`;
  else if (p.terms && !slots.length) block = "Năm nay đã hết hai kỳ. Sang năm bạn có thể học tiếp.";
  return { scholarship, fee, loan, completed, progress, block, slots };
}

export function enroll(g: Game, p: Program, rnd = storyRng(g, `school/${p.degree}/${freeTerms(g).length}`)) {
  const { block, slots, fee, loan } = termPreview(g, p);
  if (block) return { ok: false, msg: block };
  const country = countryOf(g.country);
  const finish = (msg: string, graduated = false) => {
    log(g, msg, graduated ? "good" : "life");
    return { ok: true, msg };
  };
  if (!p.terms) {
    const got = applyFx(g, { smart: 2, social: 2, happy: 1 });
    return finish(`Một kỳ ở ${p.name}. Bạn làm bài kiểm tra và quen thêm bạn cùng lớp. ${fxText(got, country, true)}`);
  }
  const slot = slots[0];
  if (!slot) return { ok: false, msg: "Năm nay đã hết hai kỳ." };
  g.flags.push(slot);
  if (!g.eduProgress && rnd() >= 0.55 + g.stats.smart / 250) {
    applyFx(g, { smart: 2, stress: 2 });
    return finish(`Bạn chưa đậu kỳ thi vào ${p.name}. Đã dùng một kỳ, chưa thu học phí.`);
  }
  if (loan) {
    g.bank ??= { savings: 0, debt: 0, credit: 650, insured: false, license: false };
    g.bank.debt += loan;
  }
  g.money -= fee - loan;
  g.eduProgress++;
  const payment = `Học phí ${moneyFmt(fee, country)}${loan ? `, trong đó vay ${moneyFmt(loan, country)}` : ""}.`;
  if (g.eduProgress < p.terms) {
    const got = applyFx(g, { smart: 3, stress: 3, social: 1 });
    return finish(`${p.name} · Hoàn thành kỳ ${g.eduProgress}/${p.terms}. ${payment} ${fxText(got, country, true)}`);
  }
  g.edu = p.degree;
  g.eduProgress = 0;
  const got = applyFx(g, { smart: 4, social: 2, happy: 3 });
  return finish(`Bạn đã tốt nghiệp ${p.name} sau ${p.terms} kỳ. ${payment} ${fxText(got, country, true)}`, true);
}

export function studyPath(g: Game, job: Career) {
  const cert = certOf(job.cert);
  const needsCert = !!job.cert && !g.certs?.includes(job.cert);
  const required = Math.max(job.edu, needsCert ? cert?.edu ?? 0 : 0);
  const remaining = programs.filter(p => p.degree > g.edu && p.degree <= required);
  const skills = new Set([job.skill, needsCert ? cert?.skill : undefined]);
  return {
    required, remaining,
    terms: remaining.reduce((sum, p) => sum + p.terms - termPreview(g, p).progress, 0),
    cert: needsCert ? cert : undefined,
    skills: [...skills].flatMap(id => {
      const skill = skillOf(id);
      if (!id || !skill) return [];
      return [{ skill, level: g.skills?.[id] ?? 0, minimum: needsCert && cert?.skill === id ? cert.skillMin : 0 }];
    }),
  };
}

export function meetAtSchool(g: Game, p: Program, rnd = storyRng(g, `school-contact/${p.name}/${g.rels.length}`)) {
  if (g.age < p.from || g.age > p.to || (p.degree > 0 && g.edu >= p.degree)) {
    return { ok: false, msg: "Chưa đủ điều kiện gặp bạn học ở bậc này." };
  }
  const teacher = rnd() >= 0.75;
  const age = teacher ? Math.max(24, g.age + 12 + Math.floor(rnd() * 18))
    : Math.max(3, g.age + (rnd() < 0.5 ? 0 : rnd() < 0.5 ? 1 : -1));
  const npc = genNpc(g, { age });
  npc.contact = true;
  npc.source = `${p.name} · ${teacher ? "thầy cô" : "bạn cùng lớp"}`;
  npc.kind = teacher ? "công việc" : "bạn";
  npc.stage = 1;
  npc.job = teacher ? `Giáo viên ${p.name.toLowerCase()}` : g.age < 18 ? "Học sinh" : "Sinh viên";
  g.rels.push(npc);
  const msg = teacher ? `${npc.name}, ${npc.job}, sẵn sàng cố vấn cho bạn.`
    : `Bạn làm quen với ${npc.name} ở lớp ${p.name}. Hai bạn đã trao đổi liên lạc.`;
  log(g, msg);
  return { ok: true, msg };
}
