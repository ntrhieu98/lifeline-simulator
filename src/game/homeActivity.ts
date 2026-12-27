import { applyFx } from "./stats";
import { log } from "./log";
import type { Game } from "./types";

export function homeActivity(g: Game, room: string, label: string, effectLabel = label) {
  const fx: Record<string, number> = /Ngủ|Ngâm|thiền|yên/.test(effectLabel)
    ? { health: 5, stress: -12, happy: 5 }
    : /laptop|Deep|code/.test(effectLabel)
      ? { smart: 5, stress: 3 }
      : /Nấu|cơm|Espresso/.test(effectLabel)
        ? { happy: 7, health: 3 }
        : /Tập|Yoga|sức/.test(effectLabel)
          ? { health: 7, looks: 3, stress: -7 }
          : /con|Chơi/.test(effectLabel)
            ? { happy: 10, social: 5 }
            : { happy: 6, stress: -6 };
  applyFx(g, fx);
  const msg = `Ở ${room}: ${label}. Nhà không chỉ là chỗ ở — nó là nơi đời sống thật diễn ra.`;
  log(g, msg);
  return msg;
}

export function canEnterApartment(g: Game) {
  return g.alive && g.age >= 18 && g.home?.id === "canho" && !g.crime?.prisonYears;
}
