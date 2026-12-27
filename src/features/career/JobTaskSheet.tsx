import type { Dispatch, SetStateAction } from "react";
import { btn, Sheet } from "@/components/ui";
import type { Career, Country } from "@/data/content";
import type { JobTask } from "@/data/lifeData";
import { ACTIONS } from "@/game/actionMeta";
import { costOf } from "@/game/difficulty";
import { moneyFmt } from "@/game/money";
import { fxText } from "@/game/stats";
import type { Game } from "@/game/types";

export function JobTaskSheet({ task, j, setTask, game, c, doTask }: {
  task: JobTask | null;
  j: Career | undefined;
  setTask: Dispatch<SetStateAction<JobTask | null>>;
  game: Game;
  c: Country;
  doTask: (t: JobTask, style: "het-suc" | "can-bang" | "tu-choi") => void;
}) {
  if (!(task && j)) return null;
  return (
    <Sheet onClose={() => setTask(null)} label={`Nhiệm vụ ${task.t}`}>
      <p className="text-[11px] font-black uppercase tracking-[.18em] text-[var(--accent)]">Nhiệm vụ · {j.name} · {ACTIONS["job-task"]?.days} ngày</p>
      <h3 className="mt-1 text-2xl font-black">{task.t}</h3>
      <p className="pt-1 text-sm text-[var(--dim)]">{task.d}</p>
      <div className="mt-4 flex gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--teal)]/20 font-black text-[var(--teal)]">{task.who[0]}</span>
        <div className="rounded-3xl rounded-tl-md bg-[var(--surface2)] p-3.5">
          <b className="text-xs text-[var(--teal)]">{task.who}</b>
          <p className="pt-0.5 text-[15px] leading-relaxed">{task.line}</p>
        </div>
      </div>
      <p className="num pt-3 text-xs font-bold text-[var(--dim)]">Thành công +{task.xp} XP{task.money ? ` + thưởng ~${moneyFmt(costOf(game, task.money), c)}` : ""} · {fxText(task.fx, c)} · trượt vẫn có XP kinh nghiệm · burnout {game.burnout ?? 20}/100</p>
      <div className="mt-4 space-y-2">
        <button type="button" onClick={() => doTask(task, "het-suc")} className={`${btn} bg-[var(--accent)] text-[var(--on-accent)]`}>Dốc hết sức (dễ đậu hơn, +burnout)</button>
        <button type="button" onClick={() => doTask(task, "can-bang")} className={`${btn} border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}>Làm cân bằng, giữ sức</button>
        <button type="button" onClick={() => doTask(task, "tu-choi")} className={`${btn} bg-white/8 text-sm`}>Từ chối để nghỉ · vẫn dùng {ACTIONS["job-task"]?.days} ngày</button>
      </div>
    </Sheet>
  );
}
