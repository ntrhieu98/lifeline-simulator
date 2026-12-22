import type { Dispatch, SetStateAction } from "react";
import { CAREERS, EDU, type Career, type Country } from "@/data/content";
import { certOf, skillOf } from "@/data/lifeData";
import type { DifficultyRules } from "@/game/difficulty";
import { moneyFmt } from "@/game/money";
import type { Game } from "@/game/types";

export function JobCompare({ compareIds, c, D, fitOf, game, setCompareIds }: {
  compareIds: string[];
  c: Country;
  D: DifficultyRules;
  fitOf: (job: Career) => number;
  game: Game;
  setCompareIds: Dispatch<SetStateAction<string[]>>;
}) {
  if (!(compareIds.length > 0)) return null;
  const jobs = compareIds.map(id => CAREERS.find(x => x.id === id)).filter((x): x is Career => !!x);
  const sal = (j: Career, mul: number) => moneyFmt(Math.round(j.base * mul * Math.pow(c.cost, .75) * D.salary), c);
  const rows: [string, (j: Career) => string][] = [
    ["Phù hợp với bạn", j => `${fitOf(j)}%`],
    ["Lương vào nghề / cấp giữa / cấp cuối", j => `${sal(j, .55)} · ${sal(j, 1)} · ${sal(j, 3.2)}`],
    ["Ổn định · Burnout · AI thay thế", j => `${j.stability} · ${j.burnout} · ${j.aiRisk}%`],
    ["Cần học vấn / chứng chỉ", j => `${EDU[j.edu]}${j.cert ? ` + ${certOf(j.cert)?.name}` : ""}`],
    ["Kỹ năng ngành của bạn", j => j.skill ? `${skillOf(j.skill)?.name} ${game.skills?.[j.skill] ?? 0}/100` : "—"],
  ];
  const best = jobs.length === 2 ? [...jobs].sort((a, b) => (fitOf(b) + b.stability * .3 - b.aiRisk * .3) - (fitOf(a) + a.stability * .3 - a.aiRisk * .3))[0]! : null;
  return (
    <section className="mb-3 overflow-x-auto rounded-3xl border border-[var(--teal)]/45 bg-[var(--teal)]/6 p-4" aria-label="So sánh nghề">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-black">So sánh nghề ({jobs.length}/2)</h4>
        <button type="button" onClick={() => setCompareIds([])} className="min-h-9 rounded-full bg-white/10 px-3 text-xs font-bold">Xóa so sánh</button>
      </div>
      {jobs.length < 2
        ? <p className="pt-1.5 text-sm text-[var(--dim)]">Đã chọn {jobs[0]?.name}. Bấm “So sánh” ở một nghề nữa để đặt cạnh nhau.</p>
        : (<>
          <table className="num mt-2 w-full min-w-[420px] text-sm">
            <thead><tr className="text-left text-[var(--dim)]"><th className="py-1">Tiêu chí</th>{jobs.map(j => <th key={j.id}>{j.name}</th>)}</tr></thead>
            <tbody>{rows.map(([l, f]) => (
              <tr key={l} className="border-t border-[var(--border)]"><td className="py-1.5 text-[var(--dim)]">{l}</td>{jobs.map(j => <td key={j.id} className="font-bold">{f(j)}</td>)}</tr>
            ))}</tbody>
          </table>
          {best && <p className="pt-2 text-sm font-bold text-[var(--teal)]">Với hồ sơ hiện tại, {best.name} nhỉnh hơn (phù hợp + ổn định − rủi ro AI). Lương cao hơn chưa chắc thắng nếu burnout/AI ăn hết.</p>}
        </>)}
    </section>
  );
}
