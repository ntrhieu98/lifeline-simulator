import type { Dispatch, SetStateAction } from "react";
import { Briefcase, MessageCircle } from "lucide-react";
import { Bar, card, Tile } from "@/components/ui";
import { LEVELS, type Career, type Country } from "@/data/content";
import { xpNeed, type JobTask } from "@/data/lifeData";
import { completedTracks } from "@/game/careerTasks";
import { costOf, type DifficultyRules } from "@/game/difficulty";
import { log } from "@/game/log";
import { moneyFmt, salaryOf } from "@/game/money";
import { oncePer } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CareerPlan } from "./CareerPlan";
import { ICON_OF } from "./careerRules";
import { Payslip } from "./Payslip";
import { PromotionReadiness } from "./PromotionReadiness";
import { Specialization } from "./Specialization";
import { SalaryNegotiation } from "./SalaryNegotiation";

export function CurrentJob({ j, game, c, update, goTab, tasks, setTask, training, D, setTalk }: {
  j: Career | undefined;
  game: Game;
  c: Country;
  update: UpdateFn;
  goTab: (t: string) => void;
  tasks: JobTask[];
  setTask: Dispatch<SetStateAction<JobTask | null>>;
  training: () => boolean;
  D: DifficultyRules;
  setTalk: Dispatch<SetStateAction<string | null>>;
}) {
  if (!(j && game.career)) return null;
  const specialties = completedTracks(game);
  return (
    <section className={`${card} mt-3 border-[var(--accent)]/50`}>
      <div className="flex items-start gap-3">
        <Tile icon={ICON_OF[j.field] ?? "work"} id={j.id} size={58} />
        <div className="min-w-0 flex-1">
          <div className="text-lg font-black leading-tight">{j.name}</div>
          {!!specialties.length && <p className="text-sm font-semibold text-[var(--teal)]">Chuyên môn · {specialties.join(" · ")}</p>}
          <div className="text-sm text-[var(--dim)]">{game.career.company} · {game.career.years} năm · {moneyFmt(salaryOf(game), c)}/năm trước thuế
            {game.career.fans !== undefined && ` · ${game.career.fans.toLocaleString("vi-VN")} fan`}{game.career.staff !== undefined && ` · đội ${game.career.staff} người`}</div>
        </div>
        <Briefcase className="shrink-0 text-[var(--accent)]" />
      </div>
      {/* bản đồ tiến trình */}
      <div className="mt-4 flex items-start" aria-label="Bản đồ cấp bậc nghề">
        {LEVELS.map((l, i) => (
          <div key={l} className="flex flex-1 flex-col items-center">
            <div className="flex w-full items-center">
              <span className={`h-1 flex-1 ${i === 0 ? "opacity-0" : i <= game.career!.level ? "bg-[var(--accent)]" : "bg-white/12"}`} />
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-black ${i < game.career!.level ? "bg-[var(--accent)] text-black" : i === game.career!.level ? "bg-[var(--teal)] text-[var(--on-teal)] ring-4 ring-[var(--accent)]/35" : "bg-white/10 text-[var(--dim)]"}`}>{i + 1}</span>
              <span className={`h-1 flex-1 ${i === 5 ? "opacity-0" : i < game.career!.level ? "bg-[var(--accent)]" : "bg-white/12"}`} />
            </div>
            <span className={`pt-1 text-center text-[9px] font-bold leading-tight ${i === game.career!.level ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>{l}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-1.5">
        <Bar label={`XP lên cấp`} value={Math.min(100, ((game.career.xp ?? 0) / xpNeed(game.career.level)) * 100)} color="var(--accent)" />
        <Bar label="Hiệu suất" value={game.career.perf} color="var(--teal)" />
        <Bar label="Burnout" value={game.burnout ?? 20} color="var(--coral)" />
        <Bar label="Ổn định" value={j.stability} color="var(--sky)" />
        <Bar label="Nguy cơ AI" value={j.aiRisk} color="var(--plum)" />
      </div>
      <p className="num pt-1.5 text-xs text-[var(--dim)]">XP {game.career.xp ?? 0}/{xpNeed(game.career.level)} · {game.career.tasksDone ?? 0} nhiệm vụ đã làm · thăng chức cần đủ XP + hiệu suất ≥58{(game.burnout ?? 0) > 75 && <b className="text-[var(--coral)]"> · ⚠ burnout cao: nhiệm vụ dễ trượt, hãy thư giãn</b>}</p>
      <PromotionReadiness game={game} c={c} />
      <Specialization key={j.id} game={game} open={setTask} />

      <CareerPlan game={game} j={j} c={c} update={update} goTab={goTab} />

      <Payslip game={game} c={c} />
      <SalaryNegotiation game={game} j={j} c={c} update={update} />
      <h3 className="mb-2 mt-4 font-black">Nhiệm vụ nghề — có người thật trong đó</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {tasks.map(t => (
          <button key={t.t} type="button" onClick={() => setTask(t)}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3 text-left disabled:opacity-40">
            <b className="block text-sm leading-tight">{t.t}</b>
            <span className="text-xs text-[var(--dim)]">{t.d} · +{t.xp} XP{t.money ? ` · thưởng ~${moneyFmt(costOf(game, t.money), c)}` : ""}</span>
            <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[var(--teal)]"><MessageCircle size={13} /> {t.who}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" onClick={training} className="min-h-12 rounded-xl bg-[var(--accent)] px-2 text-xs font-black text-[var(--on-accent)] disabled:opacity-40">
          Training / học thêm<span className="block font-bold opacity-75">{moneyFmt(costOf(game, 520), c)} · có thể trượt nếu stress cao</span></button>
        <button type="button" className="min-h-12 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-2 text-xs font-black text-[var(--text)] disabled:opacity-40" onClick={() => update(g => {
          if (!g.career) return;
          if (!oncePer(g, `raise-${g.year}`)) return "Năm nay bạn đã ngồi với sếp về lương/thưởng rồi. Đánh giá kỳ và KPI là đường tiếp theo — xin lại vào năm sau.";
          if (g.career.perf > 68 && Math.random() > 0.38 - D.luck) { const m2 = Math.round(salaryOf(g) * 0.14); g.money += m2; applyFx(g, { happy: 8 }); const m = `Thưởng/tăng thu nhập ${moneyFmt(m2, c)} — hiệu suất ${g.career.perf} nói thay bạn.`; log(g, m); return m; }
          applyFx(g, { stress: 6 });
          return `“Ngân sách năm nay khó.” Lý do thật: hiệu suất ${g.career.perf}${g.career.perf <= 68 ? " chưa qua ngưỡng 68" : " tốt nhưng công ty đang thắt lưng"}. Làm nhiệm vụ/training rồi xin lại.`;
        }, { act: "job-raise", cost: 1 })}>Xin tăng lương / thưởng</button>
        <button type="button" onClick={() => setTalk("sep")} className="min-h-12 rounded-xl bg-white/9 px-2 text-xs font-bold">Đối thoại với sếp & đồng nghiệp</button>
        <button type="button" className="min-h-12 rounded-xl bg-[var(--coral)]/15 px-2 text-xs font-bold text-[var(--coral)]" onClick={() => update(g => {
          g.jobHistory ??= []; g.jobHistory.push(j.name); g.career = null; g.burnout = clamp((g.burnout ?? 20) - 25);
          const m = `Bạn nghỉ việc ${j.name}. Lịch sử nghề, kỹ năng và chứng chỉ vẫn là của bạn.`; log(g, m); return m;
        }, { act: "job-quit" })}>Nghỉ việc</button>
      </div>
    </section>
  );
}
