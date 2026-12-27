import type { Game } from "./types";

/** Display order, label and colour of each stat. */
export const STAT_META: [keyof Game["stats"], string, string][] = [
  ["happy", "Hạnh phúc", "var(--accent)"], ["health", "Sức khỏe", "var(--teal)"], ["smart", "Trí tuệ", "var(--sky)"],
  ["looks", "Ngoại hình", "var(--rose)"], ["stress", "Stress", "var(--coral)"], ["fame", "Danh tiếng", "var(--plum)"], ["social", "Quan hệ", "#a9c48a"],
];
