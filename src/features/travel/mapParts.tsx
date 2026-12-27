import type { City } from "@/data/geo/cities";

export const cityKey = (c: City) => c.id ? `id:${c.id}` : `${c.country}:${c.name}`;

export function Meter({ label, value, color = "var(--teal)" }: { label: string; value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[92px] shrink-0 text-xs text-[var(--dim)]">{label}</span>
      <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="num w-7 text-right text-xs font-semibold">{value}</span>
    </div>
  );
}

export const fmtPop = (n?: number) => !n ? "—" : n >= 1e9 ? `${(n / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tỷ`
  : n >= 1e6 ? `${(n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu`
  : n.toLocaleString("vi-VN");

export function localTime(tz?: string) {
  if (!tz) return "";
  try { return new Date().toLocaleTimeString("vi-VN", { timeZone: tz, hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}
export type Mode = "country" | "largest" | "capitals" | "near" | "favorites" | "visited";
