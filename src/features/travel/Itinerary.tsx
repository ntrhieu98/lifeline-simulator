import type { Dispatch, SetStateAction } from "react";
import type { Country } from "@/data/content";
import { distanceKm, type City } from "@/data/geo/cities";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import type { Game, UpdateFn } from "@/game/types";
import { cityKey } from "./mapParts";

export function Itinerary({ compare, roundTrip, current, nights, game, setRoundTrip, here, setNights, update, setCompare }: {
  compare: City[];
  roundTrip: boolean;
  current: City;
  nights: Record<string, number>;
  game: Game;
  setRoundTrip: Dispatch<SetStateAction<boolean>>;
  here: Country;
  setNights: Dispatch<SetStateAction<Record<string, number>>>;
  update: UpdateFn;
  setCompare: Dispatch<SetStateAction<City[]>>;
}) {
  if (!(compare.length >= 2)) return null;
  const stops = roundTrip ? [...compare, current] : compare;
  const legs = stops.map((to, i) => {
    const from = i === 0 ? current : stops[i - 1]!;
    const km = distanceKm(from, to);
    const hours = Math.round((0.75 + km / 780) * 10) / 10;
    const fare = Math.round((55 + km * 0.085) * (0.7 + countryOf(to.country).cost * 0.45));
    return { from, to, km, hours, fare };
  });
  const nightsOf = (c: City) => nights[cityKey(c)] ?? 3;
  const stayCost = compare.reduce((s, c) => s + Math.round(nightsOf(c) * 95 * countryOf(c.country).cost * c.cost), 0);
  const totalFare = legs.reduce((s, l) => s + l.fare, 0);
  const totalKm = legs.reduce((s, l) => s + l.km, 0);
  const days = compare.reduce((s, c) => s + nightsOf(c), 0) + Math.ceil(legs.reduce((s, l) => s + l.hours, 0) / 10);
  // Tối ưu thứ tự chặng: nearest-neighbor từ nhà, so km thật
  const optimized = (() => {
    const rest = [...compare]; const out: City[] = []; let from = current;
    while (rest.length) {
      rest.sort((a, b) => distanceKm(from, a) - distanceKm(from, b));
      const nx = rest.shift()!; out.push(nx); from = nx;
    }
    return out;
  })();
  const kmOf = (stops: City[]) => { let s = 0, f = current; for (const t of [...stops, ...(roundTrip ? [current] : [])]) { s += distanceKm(f, t); f = t; } return s; };
  const savedKm = totalKm - kmOf(optimized);
  const saved = game.flags.find(f => f.startsWith("itinerary:"));
  const season = (c: City) => Math.abs(c.lat) <= 23 ? "vùng nhiệt đới — mùa khô khoảng tháng 11–2 dễ chịu nhất"
    : c.lat > 23 ? "bán cầu Bắc — đẹp nhất tháng 4–5 hoặc 9–10" : "bán cầu Nam — đẹp nhất tháng 10–11 hoặc 3–4";
  return (
    <section aria-label="Lịch trình nhiều chặng" className="mt-3 rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-black">🧭 Lịch trình {compare.length} chặng từ {current.name}</h3>
        <label className="ml-auto flex items-center gap-1.5 text-xs font-bold">
          <input type="checkbox" checked={roundTrip} onChange={e => setRoundTrip(e.target.checked)} className="h-4 w-4" /> Khứ hồi về {current.name}
        </label>
      </div>
      <ol className="num mt-2 space-y-1.5 text-sm">
        {legs.map((l, i) => (
          <li key={i} className="flex flex-wrap justify-between gap-x-3 rounded-xl bg-white/[.04] px-3 py-2">
            <span><b>{i + 1}. {l.from.name} → {l.to.name}</b> <span className="text-[var(--dim)]">({countryOf(l.to.country).flag} {countryOf(l.to.country).name})</span></span>
            <span className="text-[var(--dim)]">{l.km.toLocaleString("vi-VN")} km · bay ~{l.hours} giờ · vé ~{moneyFmt(l.fare, here)}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-1.5 pt-2.5" aria-label="Số đêm mỗi chặng">
        <span className="text-xs font-black text-[var(--dim)]">Số đêm mỗi nơi:</span>
        {compare.map(c => (
          <span key={cityKey(c)} className="flex items-center gap-1 rounded-full bg-white/6 py-1 pl-3 pr-1 text-xs font-bold">
            {c.name}
            {[2, 3, 5].map(n => (
              <button key={n} type="button" aria-pressed={nightsOf(c) === n} aria-label={`${c.name} ${n} đêm`}
                onClick={() => setNights(prev => ({ ...prev, [cityKey(c)]: n }))}
                className={`min-h-8 min-w-8 rounded-full px-1.5 text-xs font-black ${nightsOf(c) === n ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{n}</button>
            ))}
          </span>
        ))}
      </div>
      <p className="num pt-2 text-[13px] leading-relaxed text-[var(--soft)]">
        Tổng {totalKm.toLocaleString("vi-VN")} km · vé ~{moneyFmt(totalFare, here)} + lưu trú {compare.reduce((s, c) => s + nightsOf(c), 0)} đêm ~{moneyFmt(stayCost, here)} = <b className="text-[var(--accent)]">~{moneyFmt(totalFare + stayCost, here)}</b> · gợi ý {days} ngày
        {game.money >= totalFare + stayCost ? " · ngân sách hiện tại đủ cho chuyến này." : ` · còn thiếu ~${moneyFmt(totalFare + stayCost - game.money, here)} so với tiền hiện có.`}
      </p>
      <ul className="pt-1 text-xs leading-relaxed text-[var(--dim)]">
        {compare.map(c => <li key={cityKey(c)}>· {c.name}: {season(c)}; lệch múi giờ so với nhà khoảng {Math.round(Math.abs(c.lon - current.lon) / 15)} giờ.</li>)}
      </ul>
      <div className="flex flex-wrap gap-1.5 pt-2.5">
        <button type="button" className="min-h-10 rounded-xl bg-[var(--accent)] px-3.5 text-sm font-black text-[var(--on-accent)]"
          onClick={() => update(g => {
            const plan = [current.name, ...compare.map(c => `${c.name} (${nightsOf(c)} đêm)`), ...(roundTrip ? [current.name] : [])].join(" → ");
            g.flags = [...g.flags.filter(f => !f.startsWith("itinerary:")), `itinerary:${plan} · ~${moneyFmt(totalFare + stayCost, here)} · ${days} ngày`];
            const m = `Đã lưu lịch trình: ${plan} (~${moneyFmt(totalFare + stayCost, here)}, ${days} ngày). Khi đi thật, từng chặng vẫn qua cổng passport/visa/vé như thường — kế hoạch không bỏ qua giấy tờ.`;
            log(g, m); return m;
          }, { act: "itinerary-save" })}>Lưu lịch trình này</button>
        <button type="button" className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold"
          onClick={() => setCompare([...compare].sort((a, b) => distanceKm(current, a) - distanceKm(current, b)))}>
          Sắp xếp chặng gần → xa</button>
        {savedKm > 50 && (
          <button type="button" className="min-h-10 rounded-xl bg-[var(--teal)] px-3.5 text-sm font-black text-[var(--on-teal)]"
            onClick={() => setCompare(optimized)}>
            Tối ưu lộ trình — tiết kiệm {savedKm.toLocaleString("vi-VN")} km</button>
        )}
      </div>
      {saved && <p className="pt-2 text-xs font-semibold text-[var(--teal)]">📌 Kế hoạch đã lưu: {saved.slice(10)}</p>}
    </section>
  );
}
