import { card } from "@/components/ui";
import type { Game } from "@/game/types";
import { blockAt, energyOf, fmtHour, freeHoursOf, mustStops, routineFor } from "@/game/schedule";

export function TodaySchedule({ game }: { game: Game }) {
  const day = game.clock?.day ?? 0;
  const hour = (game.clock?.hour ?? 8) + (game.clock?.min ?? 0) / 60;
  const remaining = Math.round(freeHoursOf(game, day, hour) * 60);
  const energy = energyOf(game, day);
  const blocks = routineFor(game, day);
  const nowB = blockAt(game, hour, day);
  const stops = mustStops(game).filter(([d]) => d >= day).sort(([a], [b]) => a - b).slice(0, 2);
  const KIND_COL: Record<string, string> = { "ngủ": "#5a6a70", "học": "var(--sky)", "làm": "var(--accent)", "nhà": "#a9c48a", "rảnh": "var(--teal)" };
  return (
    <section className={card} aria-label="Lịch hôm nay">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-black">Lịch hôm nay</h2>
        <span className="num text-xs font-bold text-[var(--dim)]">
          {fmtHour(hour)} · {nowB?.label ?? "Giờ chuyển tiếp"}
          <span className="mt-1 block">
            Còn {remaining} phút rảnh · Năng lượng {Math.max(0, energy.max - energy.used)}/{energy.max}
          </span>
        </span>
      </div>
      <div className="relative mt-2.5 flex h-7 overflow-hidden rounded-xl" role="img"
        aria-label={blocks.map(b => `${fmtHour(b.from)}–${fmtHour(b.to)} ${b.label}`).join("; ")}>
        {blocks.map((b, i) => (
          <span key={i} title={`${fmtHour(b.from)}–${fmtHour(b.to)} · ${b.label}`}
            className="grid min-w-0 place-items-center overflow-hidden px-0.5 text-[9px] font-black text-black/75"
            style={{ width: `${(b.to - b.from) / 24 * 100}%`, background: b.habit ? "var(--plum)" : KIND_COL[b.kind] ?? "#888" }}>
            {(b.to - b.from) >= 2.5 ? b.label : ""}
          </span>
        ))}
        <span className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_#fff]" style={{ left: `${hour / 24 * 100}%` }} aria-hidden />
      </div>
      <p className="pt-2 text-xs leading-relaxed text-[var(--dim)]">
        Việc tính theo giờ được xếp vào lúc bạn rảnh và còn đủ năng lượng.
        {stops.length > 0 && <> Mốc bắt buộc sắp tới: {stops.map(([d, label]) => `${label} (ngày ${d - day === 0 ? "hôm nay" : `+${d - day}`})`).join(" · ")}.</>}
      </p>
    </section>
  );
}
