import type { City } from "@/data/geo/cities";
import type { Game } from "@/game/types";

export function CitySeason({ game, selected, current }: { game: Game; selected: City; current: City }) {
  const month = Math.min(12, Math.floor(((game.clock?.day ?? 0) % 365) / 30.4) + 1);
  const lat = selected.lat;
  const trop = Math.abs(lat) < 23.5;
  const north = lat >= 0;
  const season = trop ? "nhiệt đới — nóng quanh năm, khác nhau ở mùa mưa/khô"
    : [12, 1, 2].includes(month) ? (north ? "đang đông" : "đang hè (nam bán cầu)")
    : [6, 7, 8].includes(month) ? (north ? "đang hè" : "đang đông (nam bán cầu)")
    : [3, 4, 5].includes(month) ? (north ? "đang xuân" : "đang thu (nam bán cầu)")
    : (north ? "đang thu" : "đang xuân (nam bán cầu)");
  const best = trop ? "tháng khô (thường 11–4 ở nhiều nơi nhiệt đới bắc)"
    : north ? "cuối xuân–đầu thu (5–9), tránh rét sâu tháng 12–2 nếu vĩ độ cao"
    : "tháng 11–3 là hè nam bán cầu — mùa đẹp nhất để tới";
  return (
    <p className="mt-3 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
      <b>Mùa ở {selected.name}</b> (vĩ độ {lat.toFixed(1)}°, tháng {month} trong game): {season}.
      <span className="text-[var(--dim)]"> Thời điểm dễ chịu để đi: {best}. Chênh múi giờ ước tính theo kinh độ: {Math.round((selected.lon - current.lon) / 15)} giờ so với {current.name}.</span>
    </p>
  );
}
