import { GraduationCap } from "lucide-react";
import { Locked, Tile } from "@/components/ui";
import { EDU, type Country } from "@/data/content";
import { CERTS, skillOf } from "@/data/lifeData";
import { costOf, type DifficultyRules } from "@/game/difficulty";
import { log } from "@/game/log";
import { moneyFmt } from "@/game/money";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function Certificates({ game, c, update, D }: { game: Game; c: Country; update: UpdateFn; D: DifficultyRules }) {
  if (!(game.age >= 16)) return null;
  return (
    <section className="mt-6">
      <h3 className="flex items-center gap-2 font-black"><GraduationCap size={18} className="text-[var(--accent)]" /> Chứng chỉ & giấy phép hành nghề</h3>
      <p className="text-xs text-[var(--dim)]">Bằng cấp đại học chưa đủ cho nghề chuyên môn — đây là cổng thật. Thi có thể rớt nếu kỹ năng yếu; chuẩn bị tốt vẫn thắng độ khó.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {CERTS.map(ct => {
          const owned = (game.certs ?? []).includes(ct.id);
          const skillV = ct.skill ? (game.skills?.[ct.skill] ?? 0) : 99;
          const block = owned ? null : game.edu < ct.edu ? `Cần ${EDU[ct.edu]} trước.` : skillV < ct.skillMin ? `Cần ${skillOf(ct.skill)?.name} ≥${ct.skillMin} (hiện ${skillV}) — học ở Trung tâm kỹ năng.` : null;
          return (
            <div key={ct.id} className="flex gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
              <Tile icon="edu" id={ct.id} size={46} />
              <div className="min-w-0 flex-1">
                <b className="text-sm leading-tight">{ct.name}</b>
                <p className="text-xs text-[var(--dim)]">{ct.where} · {ct.time} · {moneyFmt(costOf(game, ct.cost), c)}</p>
                {owned ? <p className="pt-1 text-xs font-black text-[var(--teal)]">✓ Đã có — mở nghề chuyên môn tương ứng</p>
                  : block ? <div className="pt-1.5"><Locked text={block} /></div>
                  : <button type="button" disabled={game.actionsLeft <= 0 || game.money < costOf(game, ct.cost)} className="mt-2 min-h-10 rounded-xl bg-white px-3.5 text-sm font-black text-black disabled:opacity-40"
                      onClick={() => update(g => {
                        const cost = costOf(g, ct.cost);
                        if (g.money < cost) return `Cần ${moneyFmt(cost, c)} học phí + lệ phí thi.`;
                        g.money -= cost;
                        const p = Math.min(0.97, 0.55 + skillV / 220 + D.luck - D.trainFail * 0.5);
                        if (Math.random() > p) { applyFx(g, { stress: 10, happy: -5 }); const m = `Thi ${ct.name} chưa đậu (cơ hội ước tính ${Math.round(p * 100)}%). Học thêm kỹ năng rồi thi lại — hồ sơ vẫn còn.`; log(g, m); return m; }
                        g.certs ??= []; g.certs.push(ct.id); applyFx(g, { happy: 12, fame: 5, smart: 5 });
                        const m = `🎓 Đậu ${ct.name}! Cánh cửa nghề chuyên môn mở ra.`; log(g, m, "year"); return m;
                      }, { act: "job-cert", cost: 1 })}>{game.money < costOf(game, ct.cost) ? `Chưa đủ ${moneyFmt(costOf(game, ct.cost), c)} học phí` : game.actionsLeft <= 0 ? "Hết lượt năm nay — sang năm học tiếp" : `Học & thi (60 ngày · đậu ~${Math.round(Math.min(0.97, 0.55 + skillV / 220 + D.luck - D.trainFail * 0.5) * 100)}%)`}</button>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
