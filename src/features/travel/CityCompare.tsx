import { distanceKm, type City } from "@/data/geo/cities";
import { countryOf } from "@/game/lookup";
import { clamp } from "@/game/stats";
import { cityKey, fmtPop } from "./mapParts";

export function CityCompare({ compare, current }: { compare: City[]; current: City }) {
  if (!(compare.length > 0)) return null;
  return (
    <section className="mt-2 overflow-x-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <h3 className="font-black">So sánh nơi sống</h3>
      <table className="num mt-2 w-full min-w-[420px] text-sm"><thead><tr className="text-left text-[var(--dim)]"><th className="py-1">Chỉ số</th>{compare.map(c => <th key={cityKey(c)}>{countryOf(c.country).flag} {c.name}</th>)}</tr></thead>
      <tbody>{([["Dân số", (c: City) => c.pop ? fmtPop(c.pop) : "—"], ["Tỉnh/bang", (c: City) => c.admin || "—"], ["Chi phí sống", (c: City) => String(clamp(countryOf(c.country).cost * c.cost * 62))], ["Việc & lương", (c: City) => String(c.jobs)], ["Học tập", (c: City) => String(c.study)], ["Đêm / hẹn hò", (c: City) => String(c.night)], ["An toàn", (c: City) => String(c.safe)], ["Khí hậu", (c: City) => c.climate], ["Cách tôi", (c: City) => `${distanceKm(current, c).toLocaleString("vi-VN")} km`]] as [string, (c: City) => string][]).map(([l, f]) => (
        <tr key={l} className="border-t border-[var(--border)]"><td className="py-1.5 text-[var(--dim)]">{l}</td>{compare.map(c => <td key={cityKey(c)} className="font-bold">{f(c)}</td>)}</tr>))}
      </tbody></table>
    </section>
  );
}
