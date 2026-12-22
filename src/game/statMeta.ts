import type { Game } from "./engine";

/** Display order, label and colour of each stat. */
export const STAT_META: [keyof Game["stats"], string, string][] = [
  ["happy", "Hạnh phúc", "#e8a33d"], ["health", "Sức khỏe", "#3ec6b8"], ["smart", "Trí tuệ", "#7aa2f7"],
  ["looks", "Ngoại hình", "#f08ac0"], ["stress", "Stress", "#f06a6a"], ["fame", "Danh tiếng", "#c9a6f2"], ["social", "Quan hệ", "#8ad48a"],
];
