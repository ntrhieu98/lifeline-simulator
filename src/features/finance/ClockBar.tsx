import { useEffect, useState } from "react";
import { FastForward, Pause, Play } from "lucide-react";
import type { Game, UpdateFn } from "@/game/types";

export const dayIndex = (g: Game) => (g.year - 2026) * 365 + (g.clock?.day ?? 0);

export function gameDate(g: Game) {
  const d = new Date(Date.UTC(2026, 0, 1) + dayIndex(g) * 86400000);
  return d;
}

const HOLIDAYS: Record<string, string> = {
  "1-1": "Tết Dương lịch", "2-14": "Valentine", "3-8": "Quốc tế Phụ nữ", "4-30": "Ngày lễ lớn",
  "5-1": "Quốc tế Lao động", "9-2": "Quốc khánh (VN)", "10-31": "Halloween", "12-25": "Giáng sinh", "12-31": "Đêm giao thừa",
};

export function ClockBar({ game, update }: { game: Game; update: UpdateFn }) {
  const [speed, setSpeed] = useState(0); // 0 pause, 1 = 1 giờ/2s, 24 = 1 ngày/2s
  useEffect(() => {
    if (!speed) return;
    const t = setInterval(() => update(g => {
      g.clock ??= { day: 0, hour: 8 };
      g.clock.hour += speed;
      while (g.clock.hour >= 24) { g.clock.hour -= 24; g.clock.day = Math.min(364, g.clock.day + 1); }
    }, { silent: true }), 2000);
    return () => clearInterval(t);
  }, [speed]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = gameDate(game);
  const hour = game.clock?.hour ?? 8;
  const season = ["Đông", "Đông", "Xuân", "Xuân", "Xuân", "Hè", "Hè", "Hè", "Thu", "Thu", "Thu", "Đông"][d.getUTCMonth()];
  const hol = HOLIDAYS[`${d.getUTCMonth() + 1}-${d.getUTCDate()}`];
  const weather = ["nắng đẹp", "nhiều mây", "mưa nhẹ", "nắng gắt", "gió mát", "mưa rào", "trong xanh"][Math.abs(dayIndex(game) * 7 + game.seed) % 7];
  return (
    <div className="mx-4 mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
      <span className="text-lg">{hour >= 6 && hour < 18 ? "☀️" : "🌙"}</span>
      <span className="min-w-0 basis-[calc(100%-2rem)] text-sm sm:basis-auto sm:flex-1">
        <b className="num">{String(hour).padStart(2, "0")}:00 · {["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][d.getUTCDay()]}, {d.getUTCDate()}/{d.getUTCMonth() + 1}/{d.getUTCFullYear()}</b>
        <span className="block text-xs text-[var(--dim)]">Mùa {season?.toLowerCase()} · {weather} ở {game.city}{hol ? ` · 🎉 ${hol}` : ""} · lịch game bắt đầu 01/01/2026</span>
      </span>
      {([[0, Pause, "Tạm dừng đồng hồ"], [1, Play, "Chạy 1x — 1 giờ game mỗi 2 giây"], [24, FastForward, "Tua nhanh — 1 ngày mỗi 2 giây"]] as const).map(([s, Icon, label]) => (
        <button key={s} type="button" aria-label={label} aria-pressed={speed === s} onClick={() => setSpeed(s)}
          className={`grid h-10 w-10 place-items-center rounded-full ${speed === s ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}><Icon size={16} /></button>
      ))}
      <button type="button" onClick={() => update(g => { g.clock ??= { day: 0, hour: 8 }; g.clock.day = Math.min(364, g.clock.day + 30); }, { silent: true })}
        className="min-h-10 rounded-full bg-white/8 px-3 text-xs font-bold">+30 ngày</button>
    </div>
  );
}
