import type { Place } from "@/data/lifeData";
import type { Game } from "./types";
import { costOf } from "./difficulty";
import { log } from "./log";
import { countryOf } from "./lookup";
import { moneyFmt } from "./money";
import { applyFx, clamp, fxText } from "./stats";
import { locationInfo } from "./neighborhood";
export const actMin = (a: Place["actions"][number]) =>
  Math.max(
    a.minAge ?? 0,
    /chạy bộ|câu lạc bộ chạy|bơi 1km|võ đối kháng|leo núi|cắm trại|thiền|massage|casting|networking|vay|tư vấn pháp lý|fine dining|đêm thành phố|staycation|sửa máy|độ xe|làm nông/.test(
      a.t.toLowerCase(),
    )
      ? 10
      : /học chăm|câu lạc bộ trường|đọc sâu|câu lạc bộ sách|trà đá|thủ tục|công quả|tắm biển|nông trại|thể thao|bóng đá/.test(
            a.t.toLowerCase(),
          )
        ? 6
        : 0,
  );

export function placeActivity(g: Game, p: Place, a: Place["actions"][number], arrival?: Pick<Game, "clock">) {
  // runUpdate advances the clock before the activity is applied.
  if (arrival) {
    const info = locationInfo({ age: g.age, clock: arrival.clock }, p.id);
    if (!info || info.reason) return { ok: false, msg: info?.reason || "Chưa mở khóa địa điểm." };
  }
  const c = countryOf(g.country);
  if (g.age < actMin(a)) return `${a.t} mở từ ${actMin(a)} tuổi (bạn ${g.age} tuổi).`;
  const cost = g.age < 18 ? 0 : costOf(g, a.cost);
  if (g.money < cost) return { ok: false, msg: `Không đủ tiền. ${a.t} cần ${moneyFmt(cost, c)}.` };
  g.money -= cost;
  applyFx(g, a.fx);
  if ((a.fx.stress ?? 0) < 0) g.burnout = clamp((g.burnout ?? 20) + Math.round((a.fx.stress ?? 0) / 2));
  if (a.skill) {
    g.skills ??= {};
    g.skills[a.skill] = clamp((g.skills[a.skill] ?? 0) + 2);
  }
  g.recentPlaces = [p.id, ...(g.recentPlaces ?? []).filter((x) => x !== p.id)].slice(0, 6);
  const m = `${p.name}${g.age < 6 ? " (gia đình bế/đưa bạn đi)" : g.age < 13 ? " (đi cùng gia đình)" : ""} — ${a.out} (${fxText(a.fx, c)}${cost ? ` · −${moneyFmt(cost, c)}` : ""} · ${a.hours})`;
  log(g, m);
  return m;
}
