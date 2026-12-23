import type { Game } from "./types";

/** Ngày game tuyệt đối (theo đồng hồ realtime) — mốc quota/cooldown/thai kỳ. */
export const gameDay = (g: Game) => g.year * 365 + (g.clock?.day ?? 0);

export const dayLabel = (abs: number) => {
  const y = Math.floor(abs / 365), d = new Date(Date.UTC(y, 0, 1) + (abs - y * 365) * 86400000);
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${y}`;
};

export function clockAt(seconds: number): NonNullable<Game["clock"]> {
  const value = Math.floor(seconds);
  return {
    day: Math.floor(value / 86400),
    hour: Math.floor(value / 3600) % 24,
    min: Math.floor(value / 60) % 60,
    sec: value % 60,
  };
}
