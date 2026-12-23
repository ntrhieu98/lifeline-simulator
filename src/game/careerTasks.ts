import { tracksFor, type TrackId } from "@/data/careerTracks";
import { LEVELS, type Career } from "@/data/content";
import { JOB_TASKS, type JobTask } from "@/data/lifeData";
import { ageRulesOf } from "./ageRules";
import { costOf, diffOf } from "./difficulty";
import { log } from "./log";
import { careerOf, countryOf } from "./lookup";
import { moneyFmt, salaryOf } from "./money";
import { promotionStatus } from "./promotion";
import { applyFx, clamp } from "./stats";
import { storyRng } from "./storyPacing";
import type { Game } from "./types";

export type WorkStyle = "het-suc" | "can-bang" | "tu-choi";

export function tasksFor(job: Career) {
  return JOB_TASKS[job.kind ?? "default"] ?? JOB_TASKS.default ?? [];
}

export function restoreSpecialization(g: Game) {
  const state = g.career?.specialization;
  const job = g.career && careerOf(g.career.id);
  if (!state || !job || !g.career) return;
  const progress: Partial<Record<TrackId, number>> = {};
  for (const track of tracksFor(job)) {
    const count = state.progress?.[track.id];
    if (count && Number.isInteger(count) && count > 0) progress[track.id] = Math.min(count, track.stages.length);
  }
  g.career.specialization = { progress };
  if (state.active && Object.hasOwn(progress, state.active)) g.career.specialization.active = state.active;
}

export function careerTracks(g: Game) {
  const job = g.career && careerOf(g.career.id);
  if (!job || g.age < Math.max(18, job.minAge ?? 0)) return [];
  const tasks = tasksFor(job);
  const state = g.career?.specialization;
  return tracksFor(job).map((track, index) => {
    const step = state?.progress[track.id] ?? 0;
    const stage = track.stages[step];
    // Rotate the existing job's rewards so specialization uses the same economy.
    const base = tasks[(index + step) % tasks.length];
    const task: JobTask | undefined = stage && base ? {
      ...base, t: stage[0], d: stage[1], who: track.contact, line: stage[2],
      track: { id: track.id, step, job: job.id },
    } : undefined;
    return { ...track, step, task, active: state?.active === track.id };
  });
}

export function completedTracks(g: Game) {
  return careerTracks(g).filter(branch => branch.step === branch.stages.length).map(branch => branch.title);
}

export function performJobTask(g: Game, requested: JobTask, style: WorkStyle,
  rnd = storyRng(g, `task/${g.career?.id}/${g.career?.tasksDone ?? 0}/${requested.track?.id ?? requested.t}`)) {
  const career = g.career;
  const job = career && careerOf(career.id);
  const refuse = (msg: string) => ({ ok: false, msg });
  if (!career || !job) return refuse("Chưa có nghề để thực hiện nhiệm vụ.");
  const floor = job.kind === "gig" ? ageRulesOf(g.country, g.female).work : 18;
  if (g.age < Math.max(floor, job.minAge ?? 0)) return refuse("Chưa đủ tuổi làm nghề này.");
  const info = requested.track;
  const branch = info && careerTracks(g).find(b => b.id === info.id && b.step === info.step && job.id === info.job);
  const task = info ? branch?.task : tasksFor(job).find(t => t.t === requested.t);
  if (!task) return refuse("Nhiệm vụ đã thay đổi. Hãy chọn lại trong hồ sơ nghề.");
  const done = (msg: string) => {
    log(g, msg);
    return { ok: true, msg };
  };
  if (style === "tu-choi") {
    career.perf = clamp(career.perf - 2);
    applyFx(g, { stress: -8, happy: 4 });
    return done(`Bạn từ chối “${task.t}” để giữ sức. Hiệu suất giảm 2 điểm.`);
  }
  const difficulty = diffOf(g);
  const country = countryOf(g.country);
  const skill = job.skill ? (g.skills?.[job.skill] ?? 0) : 35;
  const chance = 0.52 + skill / 260 + career.perf / 420 + (style === "het-suc" ? 0.14 : 0)
    + difficulty.luck - ((g.burnout ?? 0) > 75 ? 0.16 : 0);
  const success = rnd() < chance;
  const xp = success ? task.xp : Math.round(task.xp * 0.35);
  const range = (lo: number, hi: number) => Math.round(lo + rnd() * (hi - lo));
  career.xp = (career.xp ?? 0) + xp;
  career.tasksDone = (career.tasksDone ?? 0) + 1;
  career.kpi = clamp((career.kpi ?? 0) + (success ? range(14, 24) : range(3, 8)));
  career.perf = clamp(career.perf + (success ? 3 : -3));
  applyFx(g, task.fx);
  if (style === "het-suc") {
    applyFx(g, { stress: 7, health: -3 });
    g.burnout = clamp((g.burnout ?? 20) + 9);
  }
  let money = 0;
  if (success && task.money) {
    money = Math.round(costOf(g, task.money) / Math.max(0.6, difficulty.price) * (0.7 + rnd() * 0.6));
    g.money += money;
  }
  if (career.fans !== undefined) career.fans = Math.max(0, career.fans + (success ? range(600, 9000) : -range(100, 900)));
  let msg = success
    ? `Hoàn thành “${task.t}” · +${xp} XP${money ? ` · thưởng ${moneyFmt(money, country)}` : ""}.`
    : `Chưa hoàn thành “${task.t}”. Bạn vẫn nhận ${xp} XP. ${(g.burnout ?? 0) > 75 ? "Hãy nghỉ ngơi để giảm kiệt sức." : skill < 30 ? "Luyện thêm kỹ năng nghề rồi thử lại." : "Bạn có thể thử lại khi sẵn sàng."}`;
  if (success && branch) {
    const state = career.specialization ??= { progress: {} };
    state.active = branch.id;
    state.progress[branch.id] = branch.step + 1;
    const next = branch.stages[branch.step + 1];
    msg += next ? ` Tiếp theo · ${next[0]}.` : ` Bạn đã hoàn tất nhánh ${branch.title}.`;
  } else if (success) msg += ` ${task.who} nói “${task.line}”`;
  const status = promotionStatus(g);
  if (status && !status.block && career.level < 5) {
    career.level++;
    career.xp = 0;
    career.perf = 60;
    msg += ` Thăng lên ${LEVELS[career.level]} · ${moneyFmt(salaryOf(g), country)}/năm.`;
    applyFx(g, { happy: 12 });
  } else if (status && status.xp >= status.need && career.level < 5) {
    msg += ` Bạn giữ toàn bộ XP. Điều kiện còn thiếu · ${status.block}.`;
  }
  return done(msg);
}
