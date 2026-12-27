import { useState } from "react";
import type { TrackId } from "@/data/careerTracks";
import type { JobTask } from "@/data/lifeData";
import { ACTIONS } from "@/game/actionMeta";
import { careerTracks } from "@/game/careerTasks";
import { daysLeft } from "@/game/time";
import type { Game } from "@/game/types";

export function Specialization({ game, open }: { game: Game; open: (task: JobTask) => void }) {
  const tracks = careerTracks(game);
  const [selected, select] = useState<TrackId>();
  const branch = tracks.find(t => t.id === selected) ?? tracks.find(t => t.active) ?? tracks[0];
  if (!branch) return null;
  const { task, step, stages } = branch;
  const days = ACTIONS["job-task"]?.days ?? 18;
  const available = daysLeft(game) >= days;
  return (
    <section aria-label="Hướng phát triển" className="mt-4 rounded-2xl border border-[var(--teal)]/35 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h3 className="font-black">Hướng phát triển</h3>
        <span className="text-xs text-[var(--dim)]">{tracks.filter(t => !t.task).length}/{tracks.length} nhánh hoàn tất</span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">Bạn có thể thử nhiều hướng. Tiến độ từng nhánh được giữ đến khi đổi việc.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {tracks.map(t => (
          <button type="button" key={t.id} aria-pressed={branch.id === t.id} onClick={() => select(t.id)}
            className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-left text-sm font-bold aria-pressed:border-[var(--teal)] aria-pressed:bg-[var(--teal)]/10 aria-pressed:text-[var(--teal)]">
            {t.title}
            <span className="num shrink-0 text-xs">{t.task ? `${t.step}/${t.stages.length}` : "✓"}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-[var(--surface2)] p-3" aria-live="polite">
        <ol className="space-y-2">
          {stages.map(([name], i) => (
            <li key={name} className={`flex items-center gap-2 text-sm ${i === step ? "font-bold" : "text-[var(--dim)]"}`}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs ${i <= step ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/10"}`}>
                {i < step ? "✓" : i + 1}
              </span>{name}
            </li>
          ))}
        </ol>
        {task ? <>
          <p className="mt-3 text-sm leading-relaxed">{task.d}</p>
          <button type="button" disabled={!available} onClick={() => open(task)}
            className="mt-3 min-h-11 w-full rounded-xl bg-[var(--teal)] px-2 text-sm font-black text-[var(--on-teal)] disabled:opacity-50">
            {available ? `Xem nhiệm vụ · ${days} ngày · +${task.xp} XP nếu đạt` : `Còn ${daysLeft(game)} ngày, cần ${days} ngày`}
          </button>
        </> : <p className="mt-3 text-sm font-bold text-[var(--teal)]">Bạn đã hoàn tất nhánh {branch.title}.</p>}
      </div>
    </section>
  );
}
