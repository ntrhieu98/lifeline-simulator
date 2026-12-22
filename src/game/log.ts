import type { Game } from "./types";

export function log(g: Game, text: string, kind = "life") {
  g.log.unshift({ age: g.age, year: g.year, text, kind, city: g.city, money: g.money });
  g.log = g.log.slice(0, 1500); // lịch sử cả đời, không cắt mốc cũ
}
