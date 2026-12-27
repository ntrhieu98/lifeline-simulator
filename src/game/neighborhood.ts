import { norm } from "@/data/geo/geo";
import { PLACES } from "@/data/lifeData";
import type { Game } from "./types";

export const districts = [
  ["nha-cha-me", "Nhà người thân"], ["truong", "Trường học"], ["benh-vien", "Bệnh viện"],
  ["cong-vien", "Công viên"], ["cafe2", "Cà phê"], ["van-phong", "Văn phòng"],
  ["cho", "Chợ"], ["thu-vien", "Thư viện"], ["san-bay", "Sân bay"],
] as const;

export function locationInfo(g: Pick<Game, "age" | "clock">, id: string) {
  const place = PLACES.find(p => p.id === id);
  if (!place) return null;
  const hours = /^(\d+):00–(\d+):00/.exec(place.hours);
  const hour = g.clock?.hour ?? 8;
  const closed = hours && (hour < Number(hours[1]) || hour >= Number(hours[2]));
  const reason = g.age < place.minAge ? `Từ ${place.minAge} tuổi` : closed ? `Mở lúc ${hours[1]} giờ` : "";
  return { place, reason };
}

type Point = { name: string; lat: number; lon: number; pop?: number };
const sectors = ["Tây Bắc", "Bắc", "Đông Bắc", "Tây", "Trung tâm", "Đông", "Tây Nam", "Nam", "Đông Nam"];
const positions = [5, 8, 7, 6, 3, 0, 1, 2];

export function neighborhoodLayout(center: Point, nearby: readonly Point[]) {
  const key = norm(center.name).replaceAll(" ", "");
  const cos = Math.cos(center.lat * Math.PI / 180);
  const landmarks = new Map<number, { name: string; km: number; score: number }>();
  for (const point of nearby) {
    const x = ((point.lon - center.lon + 540) % 360 - 180) * cos;
    const y = center.lat - point.lat;
    const km = Math.hypot(x, y) * 111.2;
    if (!Number.isFinite(km) || km < 1 || km > 45 || center.name === point.name) continue;
    if (key && norm(point.name).replaceAll(" ", "") === key) continue;
    const sector = positions[(Math.round(Math.atan2(y, x) * 4 / Math.PI) + 8) % 8];
    if (sector === undefined) continue;
    const score = km / Math.log10(100 + (point.pop ?? 0));
    if (score < (landmarks.get(sector)?.score ?? Infinity)) {
      landmarks.set(sector, { name: point.name, km: Math.round(km), score });
    }
  }
  // Commercial venues favor dense sectors, parks and transport favor the outskirts.
  const start = Math.abs(Math.round(center.lat * 100 + center.lon * 100)) % 8;
  const order = positions.slice(start).concat(positions.slice(0, start));
  const rank = (slot: number) => landmarks.get(slot)?.score ?? Infinity;
  order.sort((a, b) => rank(a) - rank(b));
  const venues = [5, 6, 2, 1, 7, 0, 3, 8];
  return sectors.map((direction, slot) => ({
    direction, venue: venues[order.indexOf(slot)] ?? 4, landmark: landmarks.get(slot),
  }));
}
