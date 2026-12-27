import { useEffect, useEffectEvent } from "react";
import type { Target } from "@/game/apartment/layout";
import {
  cancel,
  removeOrder,
  duration,
  goalName,
  needNames,
  needs,
  runSteps,
  stepMs,
  tick,
  toggleAutonomy,
  type Person,
  type Speed,
} from "@/game/apartment/dailyLife";

export function DailyClock({
  people,
  speed,
  hour,
  refresh,
  finish,
  energy,
}: {
  people: Person[];
  speed: Speed;
  hour: number;
  refresh: () => void;
  finish?: (target: Target) => boolean;
  energy?: number;
}) {
  const step = useEffectEvent(() => {
    const player = people[0];
    if (player && energy !== undefined) player.levels.energy = energy;
    tick(people, stepMs / 1000, hour, finish);
    if (player && energy !== undefined) player.levels.energy = energy;
  });
  const run = useEffectEvent((carry: number, elapsed: number) => runSteps(carry, elapsed, speed, step));
  const draw = useEffectEvent(refresh);
  useEffect(() => {
    let previous = performance.now();
    let carry = 0;
    let drawn = previous;
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) carry = run(carry, now - previous);
      previous = now;
      if (now - drawn >= 150) {
        drawn = now;
        draw();
      }
      // About once per frame, so walking stays smooth at the higher speeds.
    }, 16);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}

export function DailyPanel({ actor, name, refresh }: { actor: Person; name: string; refresh: () => void }) {
  const action = actor.target ? goalName(actor.target) : "Đi tới vị trí";
  const status =
    actor.source === "return"
      ? "Về chỗ cũ"
      : actor.source
        ? actor.path.length
          ? "Đang đi · " + action
          : action + " · " + Math.ceil(duration - actor.elapsed) + " giây"
        : actor.notice || "Chạm sàn để đi hoặc chọn đồ vật";
  return (
    <aside className="max-h-[29dvh] shrink-0 overflow-y-auto bg-[var(--surface)] p-3 text-xs sm:max-h-none sm:w-60 sm:p-4">
      <div className="flex items-center justify-between">
        <strong className="text-base">{name}</strong>
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input
            className="h-4 w-4 accent-[var(--teal)]"
            type="checkbox"
            checked={actor.autonomous}
            onChange={() => {
              toggleAutonomy(actor);
              refresh();
            }}
          />
          Tự chủ
        </label>
      </div>
      <div className="my-2 grid grid-cols-3 gap-2 sm:my-5 sm:grid-cols-1 sm:gap-4">
        {needs.map((need) => {
          const value = Math.round(actor.levels[need]);
          return (
            <div key={need}>
              <div className="mb-1 flex justify-between gap-1">
                <span>{needNames[need]}</span>
                <span className={value < 30 ? "font-bold text-[var(--coral)]" : "text-[var(--dim)]"}>
                  {value < 30 && "Thấp "}
                  {value}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded bg-[var(--border)]">
                <div
                  className={value < 30 ? "h-full bg-[var(--coral)]" : "h-full bg-[var(--teal)]"}
                  style={{ width: value + "%" }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
        <span className="text-[var(--dim)]">
          {actor.source === "auto" ? "Tự chọn · " : ""}
          {status}
        </span>
        {actor.source && (
          <button
            className="min-h-11 rounded-full bg-white/8 px-4 font-semibold"
            onClick={() => {
              cancel(actor);
              refresh();
            }}
          >
            Dừng
          </button>
        )}
      </div>
      <h2 className="mt-3 font-bold">Hàng đợi · {actor.queue.length}</h2>
      <ol>
        {actor.queue.map((goal, index) => (
          <li key={index} className="flex items-center justify-between gap-2">
            <span>
              {index + 1}. {goalName(goal)}
            </span>
            <button
              aria-label={"Bỏ lệnh " + (index + 1)}
              className="grid size-11 place-items-center text-lg"
              onClick={() => {
                removeOrder(actor, index);
                refresh();
              }}
            >
              ×
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}
