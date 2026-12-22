import { card } from "@/components/ui";
import type { Game } from "@/game/engine";
import { blockAt, energyOf, fmtHour, freeHoursOf, mustStops, routineFor } from "@/game/schedule";

export function TodaySchedule({ game }: { game: Game }) {
  const day = game.clock?.day ?? 0, hour = game.clock?.hour ?? 8;
  const blocks = routineFor(game, day);
  const nowB = blockAt(game, hour, day);
  const stops = mustStops(game).filter(([d]) => d >= day).slice(0, 2);
  const KIND_COL: Record<string, string> = { "ngủ": "#3a4470", "học": "#7aa2f7", "làm": "#e8a33d", "nhà": "#8ad48a", "rảnh": "#3ec6b8" };
  return (
    <section className={card} aria-label="Lịch hôm nay">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-black">Lịch hôm nay</h2>
        <span className="num text-xs font-bold text-[var(--dim)]">
          {fmtHour(hour)} · {nowB ? `đang: ${nowB.label}` : "giờ chuyển tiếp"} · rảnh {freeHoursOf(game, day).toFixed(1).replace(".", ",")}h · năng lượng {energyOf(game).max - energyOf(game).used}/{energyOf(game).max}
        </span>
      </div>
      <div className="relative mt-2.5 flex h-7 overflow-hidden rounded-xl" role="img"
        aria-label={blocks.map(b => `${fmtHour(b.from)}–${fmtHour(b.to)} ${b.label}`).join("; ")}>
        {blocks.map((b, i) => (
          <span key={i} title={`${fmtHour(b.from)}–${fmtHour(b.to)} · ${b.label}`}
            className="grid min-w-0 place-items-center overflow-hidden px-0.5 text-[9px] font-black text-black/75"
            style={{ width: `${(b.to - b.from) / 24 * 100}%`, background: KIND_COL[b.kind] ?? "#888" }}>
            {(b.to - b.from) >= 2.5 ? b.label : ""}
          </span>
        ))}
        <span className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_#fff]" style={{ left: `${hour / 24 * 100}%` }} aria-hidden />
      </div>
      <p className="pt-2 text-xs leading-relaxed text-[var(--dim)]">
        Hành động lớn phải có chỗ trong giờ rảnh + năng lượng — hết chỗ thì đồng hồ tự đẩy sang ngày sau.
        {stops.length > 0 && <> Mốc bắt buộc sắp tới: {stops.map(([d, label]) => `${label} (ngày ${d - day === 0 ? "hôm nay" : `+${d - day}`})`).join(" · ")}.</>}
      </p>
    </section>
  );
}
