import { useMemo, useState } from "react";
import { currentCity, curatedFor } from "@/data/geo/cities";
import { loadGeo, norm, type GeoDb } from "@/data/geo/geo";
import { Building2, Coffee, GraduationCap, Hospital, House, Library, Plane, ShoppingBasket, Trees } from "lucide-react";
import { districts, locationInfo, neighborhoodLayout } from "@/game/neighborhood";
import type { Game } from "@/game/types";

const icons = [House, GraduationCap, Hospital, Trees, Coffee, Building2, ShoppingBasket, Library, Plane];
export function Neighborhood({ game, visit }: { game: Game; visit: (id: string) => void }) {
  const [db, setDb] = useState<GeoDb>();
  const [failed, setFailed] = useState(false);
  const {city} = game;
  const { center, layout, exact } = useNeighborhood(game, db);
  return <details onToggle={event => {
    if (event.currentTarget.open && !db) loadGeo().then(setDb).catch(() => setFailed(true));
  }} className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3" aria-label="Sơ đồ khu phố">
    <summary className="min-h-11 cursor-pointer py-2 font-bold">Sơ đồ khu phố · {game.city}</summary>
    <p className="mb-2 text-xs text-[var(--dim)]" role="status">
      {exact ? `${center.lat.toFixed(2)}°, ${center.lon.toFixed(2)}° · Bắc ↑` : "Chưa có tọa độ thành phố"}
      {!db && (failed ? " · Không tải được địa danh" : " · Đang tìm địa danh…")}
    </p>
    <div className="relative isolate grid grid-cols-3 gap-x-3 gap-y-5 overflow-hidden rounded-2xl bg-[#173539] p-2">
      <svg className="absolute inset-0 -z-10 h-full w-full" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden>
        {layout.map(({ landmark }, index) => landmark &&
          <circle key={index} cx={index % 3 * 100 + 50} cy={Math.floor(index / 3) * 100 + 50}
            r={Math.max(18, 50 - landmark.km)} fill="#316052" />)}
        <path d="M100 0V300 M200 0V300 M0 98H300 M0 202H300" fill="none" stroke="#647574" strokeWidth="9" />
        <path d="M100 0V300 M200 0V300 M0 98H300 M0 202H300" fill="none" stroke="white" strokeWidth="1" strokeDasharray="5 5" />
      </svg>
      {layout.map(({ venue: i, direction, landmark }) => {
        const district = districts[i];
        if (!district) return null;
        const [id, label] = district;
        const info = locationInfo(game, id);
        const Icon = icons[i];
        if (!info || !Icon) return null;
        return <button type="button" key={id} onClick={() => visit(id)} disabled={!!info.reason}
          className="grid min-h-28 min-w-0 content-center justify-items-center [overflow-wrap:anywhere] rounded-xl border border-white/10 bg-[#193034] px-1 text-xs font-bold text-white disabled:text-slate-300">
          <span className="mb-1 text-[10px] font-medium text-[#a4c6cd]">{direction}</span>
          <Icon className={info.reason ? "text-slate-400" : "text-[#62e4cd]"} size={20} />
          <span className="mt-1">{label}</span>
          <span className="mt-1 text-[11px] font-normal">{info.reason || info.place.hours.split(" · ")[0]}</span>
          <span className="mt-1 max-w-full break-words text-[11px] font-normal text-[#ffce86]">
            {landmark ? `${landmark.name} · ${landmark.km} km` : i === 4 ? city : ""}
          </span>
        </button>;
      })}
    </div>
    <p className="mt-2 text-xs text-[var(--dim)]">Tên màu vàng là địa danh tham chiếu và khoảng cách từ trung tâm. Vị trí dịch vụ được mô phỏng. Bệnh viện nhận cấp cứu cả ngày. Khám thường từ 7 giờ đến 17 giờ.</p>
  </details>;
}

export function useNeighborhood({city,country,place}: Pick<Game,"city"|"country"|"place">,db?:GeoDb) {
  return useMemo(() => {
    const points = db?.byCountry.get(country) ?? [];
    const key = norm(city);
    const sameName = (name: string) => name === city || (key !== "" && norm(name) === key);
    const saved = place?.country === country && typeof place.name === "string" && sameName(place.name)
      && Number.isFinite(place.lat) && Number.isFinite(place.lon) ? place : null;
    const match = saved ?? (key ? curatedFor(country, city) : null) ?? points.find(p => sameName(p.name));
    const center = match ?? currentCity(country, city);
    return { center, layout: neighborhoodLayout(center, match ? points : []), exact: !!match };
  }, [city, country, place, db]);
}
