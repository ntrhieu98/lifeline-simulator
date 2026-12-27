import { currentCity } from "@/data/geo/cities";
import type { Game } from "./types";
export function latitudeOf(game: Pick<Game, "country" | "city" | "place">) {
  return currentCity(game.country, game.city, game.place).lat;
}
export function forecast(seed: number, city: string, day: number, month: number, hh: number, lat = 16) {
  let x = (seed * 2654435761 + day * 40503 + [...city].reduce((a, c) => a + c.charCodeAt(0) * 131, 0)) >>> 0;
  x ^= x >> 13;
  x = (x * 1274126177) >>> 0;
  x ^= x >> 16;
  // Shift the seasonal cycle by half a year in the southern hemisphere.
  const m = lat < 0 ? (month + 6) % 12 : month;
  const absLat = Math.abs(lat);
  const mean = absLat < 25 ? 29 - absLat * 0.18 : 32 - absLat * 0.42;
  const amp = Math.min(13, 1.5 + absLat * 0.22);
  const base = Math.round(mean - amp * Math.cos(((m - 0.5) / 12) * 2 * Math.PI));
  const rainy = absLat < 25 && [5, 6, 7, 8, 9].includes(m) ? 38 : 18;
  const roll = x % 100;
  const temp = base + (x % 5) - 2 - (hh < 6 || hh >= 21 ? 4 : hh < 9 || hh >= 18 ? 2 : 0) - (roll < rainy ? 3 : 0);
  if (roll < rainy)
    return {
      label: temp <= 1 ? "Có tuyết" : "Có mưa",
      kind: temp <= 1 ? "snow" : "rain",
      tint: "#7cc7e8",
      temp,
    } as const;
  if (roll < rainy + 26) return { label: "Nhiều mây", kind: "cloud", tint: "#b8c2d4", temp } as const;
  return {
    label: hh >= 18 || hh < 6 ? "Trời quang" : "Nắng đẹp",
    kind: hh >= 18 || hh < 6 ? "moon" : "sun",
    tint: "#ffd166",
    temp,
  } as const;
}
