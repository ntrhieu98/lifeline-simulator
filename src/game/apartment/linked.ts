import type { Game, UpdateFn } from "@/game/types";
import { homeActivity, canEnterApartment } from "@/game/homeActivity";
import { applyFx } from "@/game/stats";
import { log } from "@/game/log";
import { initialItems, remaining, restoreItems, type Item } from "./furniture";
import { stations, type Target } from "./layout";

export function savedItems(g: Game) {
  return restoreItems(g.home?.furnishings, false) ?? initialItems();
}

export function layoutDelta(previous: Item[], next: Item[]) {
  return remaining(next) - remaining(previous);
}

export function commitLayout(g: Game, items: Item[], revision: number) {
  if (!canEnterApartment(g) || !g.home) return { ok: false, msg: "Chưa đủ điều kiện sử dụng căn hộ." };
  if ((g.apartmentRevision ?? 0) !== revision) return { ok: false, msg: "Bố cục đã thay đổi. Hãy mở lại căn hộ." };
  const next = restoreItems(items, false);
  if (!next) return { ok: false, msg: "Chưa thể lưu bố cục này." };
  const delta = layoutDelta(savedItems(g), next);
  if (delta < 0 && g.money < -delta) return { ok: false, msg: "Không đủ tiền mua nội thất." };
  if (delta) applyFx(g, { moneyExact: delta });
  g.home.furnishings = next;
  g.apartmentRevision = revision + 1;
  const msg =
    delta < 0 ? "Đã mua nội thất căn hộ." : delta > 0 ? "Đã hoàn tiền nội thất." : "Đã cập nhật bố cục căn hộ.";
  log(g, msg);
  return { ok: true, msg };
}

export function finishActivity(g: Game, target: Target, revision: number) {
  if (!canEnterApartment(g) || (g.apartmentRevision ?? 0) !== revision)
    return { ok: false, msg: "Chưa đủ điều kiện sinh hoạt ở căn hộ." };
  g.apartmentRevision = revision + 1;
  // Use the same activity categories as the property sheet, including its case-sensitive labels.
  const label = stations[target][0];
  const effectLabel =
    target === "computer" ? "Bàn làm việc + laptop" : target === "stove" ? "Nấu bữa cơm nhà" : label;
  return { ok: true, msg: homeActivity(g, "căn hộ", label, effectLabel) };
}

export function apartmentCommand(game: Game, update: UpdateFn, command: Target | Item[]) {
  const revision = game.apartmentRevision ?? 0;
  const tx = "apartment-" + revision;
  if (typeof command === "string") {
    return update((g) => finishActivity(g, command, revision), { act: "home-activity", cost: 1, tx });
  }
  return update((g) => commitLayout(g, command, revision), { act: "apartment-layout", tx });
}
