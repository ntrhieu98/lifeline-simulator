import { useEffect, useRef, useState } from "react";
import { LocateFixed, ZoomIn, ZoomOut } from "lucide-react";
import earthTex from "@/assets/earth.jpg";
import type { City } from "@/data/geo/cities";
import { cityKey } from "./mapParts";

/* Bản đồ 2D (3D tắt cứng chờ chốt công nghệ): ảnh Trái Đất NASA Blue
   Marble + tọa độ thật GeoNames, kéo để di chuyển, nút zoom, bấm điểm để
   chọn thành phố, cung bay giữa nơi ở và điểm đến. */
export function Globe3D({ current, selected, markers, visitedIds, flying, onSelect }: {
  current: City; selected: City; markers: City[]; visitedIds: Set<string>; flying: boolean; onSelect: (c: City) => void;
}) {
  const [zoom, setZoom] = useState(1.6);
  const [center, setCenter] = useState<[number, number]>([selected.lon, selected.lat]);
  const drag = useRef<{ x: number; y: number; c: [number, number] } | null>(null);
  useEffect(() => { setCenter([selected.lon, selected.lat]); }, [selected.name, selected.country]); // eslint-disable-line
  const px = (lon: number) => 50 + (lon - center[0]) * zoom * 100 / 180;
  const py = (lat: number) => 50 - (lat - center[1]) * zoom * 100 / 90;
  const shown = markers.filter(m => { const x = px(m.lon), y = py(m.lat); return x > -4 && x < 104 && y > -4 && y < 104; }).slice(0, 420);
  return (
    <div className="relative h-[380px] touch-none select-none overflow-hidden sm:h-[460px]" role="img" aria-label={`Bản đồ 2D thế giới, đang xem ${selected.name}`}
      onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, c: center }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
      onPointerMove={e => { const d = drag.current; if (!d) return;
        setCenter([Math.max(-180, Math.min(180, d.c[0] - (e.clientX - d.x) * 180 / (zoom * 700))),
                   Math.max(-75, Math.min(80, d.c[1] + (e.clientY - d.y) * 90 / (zoom * 420)))]); }}
      onPointerUp={() => { drag.current = null; }}>
      <img src={earthTex} alt="" draggable={false} className="absolute max-w-none"
        style={{ width: `${zoom * 200}%`, height: `${zoom * 200}%`,
          left: `${50 - (center[0] + 180) / 360 * zoom * 200}%`, top: `${50 - (90 - center[1]) / 180 * zoom * 200}%` }} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_42%,transparent_55%,rgba(4,8,20,.55)_100%)]" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d={`M${px(current.lon)} ${py(current.lat)} Q${(px(current.lon) + px(selected.lon)) / 2} ${Math.min(py(current.lat), py(selected.lat)) - 14} ${px(selected.lon)} ${py(selected.lat)}`}
          stroke={flying ? "#ffd98a" : "var(--accent)"} strokeWidth=".45" strokeDasharray="1.6 1.1" fill="none" opacity=".95" />
      </svg>
      {shown.map(m => (
        <button key={cityKey(m)} type="button" aria-label={`Chọn ${m.name}`} title={m.name}
          onClick={() => onSelect(m)} onPointerDown={e => e.stopPropagation()}
          className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${px(m.lon)}%`, top: `${py(m.lat)}%`, minHeight: 14 }}>
          <span className="mx-auto block h-[7px] w-[7px] rounded-full border border-black/50"
            style={{ background: cityKey(m) === cityKey(current) ? "var(--accent)" : visitedIds.has(cityKey(m)) ? "var(--teal)" : m.feat === "PPLC" ? "#ffd98a" : "#dbe5f8" }} />
        </button>
      ))}
      <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1" style={{ left: `${px(selected.lon)}%`, top: `${py(selected.lat)}%` }}>
        <span className="block whitespace-nowrap rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-black text-white">📍 {selected.name}</span>
      </span>
      <div className="absolute bottom-3 right-3 flex gap-1.5">
        <button type="button" aria-label="Thu nhỏ bản đồ" onClick={() => setZoom(z => Math.max(.6, z / 1.5))} className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white"><ZoomOut size={17} /></button>
        <button type="button" aria-label="Phóng to bản đồ" onClick={() => setZoom(z => Math.min(14, z * 1.5))} className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white"><ZoomIn size={17} /></button>
        <button type="button" aria-label="Về nơi đang sống" onClick={() => { setCenter([current.lon, current.lat]); setZoom(3); }} className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white"><LocateFixed size={17} /></button>
      </div>
      <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white/85">Kéo bản đồ · bấm điểm sáng để chọn nơi</span>
    </div>
  );
}
