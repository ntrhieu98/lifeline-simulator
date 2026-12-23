import { ageBlock } from "./ageRules";
import { gameDay } from "./calendar";
import type { Game, Habit, WeeklyPlan } from "./types";

export const HABITS = {
  exercise: { label: "Vận động", energy: 15, minAge: 6, effect: "Sức khỏe", fx: { health: 1 } },
  language: { label: "Học ngoại ngữ", energy: 9, minAge: 6, effect: "Trí tuệ", fx: { smart: 1 } },
  family: { label: "Bên gia đình", energy: 5, minAge: 0, effect: "Hạnh phúc", fx: { happy: 1 } },
  relax: { label: "Thư giãn", energy: 0, minAge: 0, effect: "Giảm căng thẳng", fx: { stress: -1 } },
} as const;

export const habitIds = Object.keys(HABITS) as Habit[];
export const savingRates = [0, 5, 10, 15, 20, 25, 30];

export function emptyPlan(game: Game): WeeklyPlan {
  return {
    week: Array.from({ length: 7 }, () => null),
    through: gameDay(game) - 1,
    counts: { exercise: 0, language: 0, family: 0, relax: 0 },
    rate: 0,
    savingFrom: gameDay(game),
  };
}

export function restorePlan(game: Game): WeeklyPlan {
  const plan = game.weeklyPlan;
  const result = emptyPlan(game);
  if (!plan || !Array.isArray(plan.week) || plan.week.length !== 7) return result;
  const today = gameDay(game);
  result.week = result.week.map((_, i) => {
    const id = plan.week[i];
    return id && habitIds.includes(id) && game.age >= HABITS[id].minAge ? id : null;
  });
  for (const id of habitIds) {
    const count = plan.counts?.[id];
    if (Number.isSafeInteger(count) && count >= 0) result.counts[id] = count;
  }
  // Imported cursors may not replay past months or grant future completions.
  result.through = plan.through === today - 1 ? today - 1 : today;
  if (savingRates.includes(plan.rate) && game.bank && !ageBlock(game, "bank")) {
    result.rate = plan.rate;
    if (Number.isInteger(plan.savingFrom) && plan.savingFrom >= 0 && plan.savingFrom <= today) {
      result.savingFrom = plan.savingFrom;
    }
  }
  return result;
}

export function saveSalary(game: Game, pay: number, payday: number) {
  const plan = game.weeklyPlan;
  if (!plan?.rate || !game.bank || ageBlock(game, "bank") || payday < plan.savingFrom) return 0;
  const amount = Math.min(Math.max(0, game.money), Math.round(pay * plan.rate / 100));
  if (amount <= 0) return 0;
  game.money -= amount;
  game.bank.savings += amount;
  return amount;
}
