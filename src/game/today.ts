import { freeTerms } from "./education";
import { MAIN_ACTION_DAYS } from "./actionMeta";
import { ageBlock } from "./ageRules";
import { countryOf } from "./lookup";
import { daysLeft } from "./time";
import type { Game } from "./types";

type JournalAction = "family" | "rest" | "doctor" | "study";

export function actionFee(game: Game, id: JournalAction) {
  if (game.age < 18) return 0;
  const cost = countryOf(game.country).cost;
  if (id === "doctor") return Math.round(700 * cost);
  if (id === "study" && game.edu < 4) return Math.round(1600 * cost);
  return 0;
}

export function todayChoices(game: Game) {
  const ids: JournalAction[] = [];
  if (game.stats.health <= 38) ids.push("doctor");
  if (game.stats.stress >= 60) ids.push("rest");
  if (!ageBlock(game, "preschool") && !studyYearFull(game)) ids.push("study");
  const defaults: JournalAction[] = ["family", "rest", "doctor"];
  const available = [...new Set([...ids, ...defaults])].filter(id => (MAIN_ACTION_DAYS[id] ?? 14) <= daysLeft(game));
  return available.slice(0, 3).map(id => ({
    id,
    days: MAIN_ACTION_DAYS[id] ?? 14,
    fee: actionFee(game, id),
  }));
}

export function studyYearFull(game: Game) {
  if (game.age < 18 || game.edu >= 4) return false;
  return freeTerms(game).length === 0;
}
