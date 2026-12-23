import { ageBlock } from "./ageRules";
import { settleBusiness } from "./business";
import { gameDay } from "./calendar";
import { log } from "./log";
import { energyOf, routineFor } from "./schedule";
import { applyFx } from "./stats";
import type { Game, WeeklyPlan } from "./types";
import { emptyPlan, HABITS, habitIds, savingRates } from "./weeklyPlan";

export const SESSIONS_PER_GAIN = 30;

/** Process each calendar day once, even when an action or a jump spans weeks. */
export function settleRoutines(game: Game, finishYear = false) {
  settleBusiness(game, finishYear ? game.year * 365 + 364 : gameDay(game));
  const plan = game.weeklyPlan;
  if (!plan || !plan.week.some(Boolean)) return 0;
  const today = gameDay(game);
  const first = game.year * 365;
  const last = finishYear ? first + 364 : today;
  const hour = (game.clock?.hour ?? 8) + (game.clock?.min ?? 0) / 60;
  let completed = 0;
  for (let date = Math.max(first, plan.through + 1); date <= last; date++) {
    const day = date - first;
    const slot = routineFor(game, day).find(block => block.habit);
    if (!finishYear && date === today && (!slot || hour < slot.to)) break;
    plan.through = date;
    if (!slot?.habit) continue;
    const id = slot.habit;
    const habit = HABITS[id];
    const energy = energyOf(game, day);
    if (energy.used + habit.energy > energy.max) continue;
    if (date === today && !finishYear) {
      game.energyDay = { day, used: energy.used + habit.energy, hours: energy.hours + 1 };
    }
    plan.counts[id]++;
    completed++;
    if (plan.counts[id] % SESSIONS_PER_GAIN === 0) {
      // A long jump must charge the stat cap to the day of the milestone.
      // The temporary context shares the stats, but keeps its daily counters separate.
      const context = date === today ? game : {
        ...game,
        clock: { day, hour: Math.floor(slot.to) },
        fxDay: undefined,
      };
      applyFx(context, habit.fx);
      log(game, `${habit.label} · Đã duy trì ${plan.counts[id]} buổi. ${habit.effect}.`, "win");
    }
  }
  return completed;
}

export function saveWeek(game: Game, week: WeeklyPlan["week"], rate: number) {
  if (week.length !== 7 || !savingRates.includes(rate)) {
    return { ok: false, msg: "Lịch tuần hoặc tỷ lệ tiết kiệm không hợp lệ." };
  }
  for (const id of week) {
    if (id !== null && (!habitIds.includes(id) || game.age < HABITS[id].minAge)) {
      return { ok: false, msg: "Chưa đủ tuổi để thực hiện thói quen này." };
    }
  }
  if (rate && (!game.bank || ageBlock(game, "bank"))) {
    return { ok: false, msg: "Cần tài khoản ngân hàng hợp lệ để tự động tiết kiệm." };
  }
  const previous = routineFor(game).find(block => block.habit);
  settleRoutines(game);
  const plan = game.weeklyPlan ?? emptyPlan(game);
  if (rate !== plan.rate) plan.savingFrom = gameDay(game);
  plan.week = [...week];
  plan.rate = rate;
  plan.through = Math.max(plan.through, gameDay(game) - 1);
  game.weeklyPlan = plan;
  const slot = routineFor(game).find(block => block.habit);
  const now = (game.clock?.hour ?? 8) + (game.clock?.min ?? 0) / 60;
  if (slot && slot.habit !== previous?.habit && now > slot.from) plan.through = gameDay(game);
  return { ok: true, msg: "Đã lưu lịch sinh hoạt hằng tuần." };
}

export function routineDue(game: Game, clock: NonNullable<Game["clock"]>) {
  const plan = game.weeklyPlan;
  if (!plan || plan.through >= game.year * 365 + clock.day || !plan.week.some(Boolean)) return false;
  const slot = routineFor(game, clock.day).find(block => block.habit);
  return !!slot && clock.hour + (clock.min ?? 0) / 60 >= slot.to;
}
