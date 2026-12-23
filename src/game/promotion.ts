import { skillOf, xpNeed } from "@/data/lifeData";
import { careerOf } from "./lookup";
import type { Game } from "./types";

export function promotionStatus(g: Game) {
  const career = g.career;
  if (!career) return null;
  const job = careerOf(career.id);
  const xp = career.xp ?? 0;
  const need = xpNeed(career.level);
  const reviewXp = Math.ceil(need * 0.6);
  const burnout = g.burnout ?? 20;
  const skillNeed = job?.skill ? 30 + career.level * 10 : 0;
  const skillHave = job?.skill ? g.skills?.[job.skill] ?? 0 : 99;
  const skill = skillOf(job?.skill)?.name ?? "Kỹ năng nghề";
  const rival = Math.max(...(g.company?.staff.filter(s => s.level === career.level).map(s => s.perf) ?? [55]), 50);
  const kpi = career.kpi ?? 0;
  const total = Math.round(kpi * 0.6 + career.perf * 0.4);
  const scoreNeed = Math.max(76, rival - 6);
  const block = xp < need ? `còn ${need - xp} XP`
    : career.perf < 58 ? `hiệu suất ${career.perf}/58`
    : skillHave < skillNeed ? `${skill} ${skillHave}/${skillNeed} — học ở Kỹ năng hoặc đào tạo`
    : burnout > 85 ? `kiệt sức ${burnout}/85 — nghỉ ngơi trước khi nhận vị trí nặng hơn` : null;
  const reviewReady = career.level < 5 && kpi >= 20 && total >= scoreNeed && xp >= reviewXp && skillHave >= skillNeed;
  return { xp, need, reviewXp, burnout, skillNeed, skillHave, skill, rival, total, scoreNeed, block, reviewReady };
}

export function promotionBlock(g: Game) {
  if (!g.career) return "Chưa có nghề.";
  if (g.career.level >= 5) return "Bạn đã ở đỉnh nghề.";
  const status = promotionStatus(g);
  return status ? status.block : "Bạn đã ở đỉnh nghề.";
}
