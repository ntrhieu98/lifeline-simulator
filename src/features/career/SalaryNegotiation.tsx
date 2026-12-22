import type { Career, Country } from "@/data/content";
import { xpNeed } from "@/data/lifeData";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { moneyFmt, salaryOf } from "@/game/money";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function SalaryNegotiation({ game, j, c, update }: { game: Game; j: Career; c: Country; update: UpdateFn }) {
  if (!game.career) return null;
  const car = game.career;
  const skillHave = j.skill ? (game.skills?.[j.skill] ?? 0) : 50;
  const evidence = Math.round(car.perf * .5 + Math.min(100, (car.xp ?? 0) / Math.max(1, xpNeed(car.level)) * 100) * .25 + skillHave * .25);
  const since = car.lastNegotiateDay !== undefined ? gameDay(game) - car.lastNegotiateDay : 9999;
  const cool = Math.max(0, 180 - since);
  return (
    <section aria-label="Đàm phán lương" className="mt-3 rounded-2xl border border-[var(--teal)]/35 bg-[var(--teal)]/[.06] p-3.5">
      <h3 className="font-black">🤝 Đàm phán lương — bằng chứng quyết định, không phải may rủi</h3>
      <p className="num pt-1 text-[13px] leading-relaxed text-[#c6cddd]">
        Điểm bằng chứng <b className="text-[var(--teal)]">{evidence}/100</b> = hiệu suất {car.perf} ×50% + XP bậc {(car.xp ?? 0)}/{xpNeed(car.level)} ×25% + kỹ năng nghề {skillHave} ×25%.
        Lương hiện tại {moneyFmt(salaryOf(game), c)}/năm{(car.salaryMul ?? 1) > 1 ? ` (đã gồm hệ số đàm phán ×${(car.salaryMul ?? 1).toFixed(2)})` : ""}.
        {cool > 0 ? ` Đã đàm phán gần đây — chờ ${cool} ngày game nữa (mỗi 180 ngày một lần).` : " Chọn mức đề nghị: đòi cao cần bằng chứng cao, trượt vẫn giữ nguyên lương nhưng sếp nhớ."}
      </p>
      <div className="flex flex-wrap gap-1.5 pt-2">
        {[5, 10, 15].map(pct => {
          const need = pct === 5 ? 45 : pct === 10 ? 62 : 78;
          const chance = Math.max(5, Math.min(95, 50 + (evidence - need) * 2));
          return (
            <button key={pct} type="button" disabled={cool > 0 || game.actionsLeft <= 0}
              className="min-h-11 rounded-xl bg-[var(--teal)] px-3.5 text-sm font-black text-black disabled:opacity-40"
              onClick={() => update(g => {
                if (!g.career) return;
                const sk = j.skill ? (g.skills?.[j.skill] ?? 0) : 50;
                const ev = Math.round(g.career.perf * .5 + Math.min(100, (g.career.xp ?? 0) / Math.max(1, xpNeed(g.career.level)) * 100) * .25 + sk * .25);
                const ch = Math.max(5, Math.min(95, 50 + (ev - need) * 2));
                g.career.lastNegotiateDay = gameDay(g);
                if (Math.random() * 100 < ch) {
                  g.career.salaryMul = Math.round(((g.career.salaryMul ?? 1) * (1 + pct / 100)) * 1000) / 1000;
                  applyFx(g, { happy: 8, fame: 2 });
                  const m = `Đàm phán thành công: lương tăng ${pct}% vĩnh viễn (hệ số ×${g.career.salaryMul.toFixed(2)}), lương mới ${moneyFmt(salaryOf(g), c)}/năm. Bằng chứng ${ev}/100 nói thay bạn — phiếu lương kỳ tới sẽ khớp con số này.`;
                  log(g, m, "win"); return m;
                }
                const counter = pct > 5 && ev >= need - 12;
                if (counter) {
                  g.career.salaryMul = Math.round(((g.career.salaryMul ?? 1) * 1.04) * 1000) / 1000;
                  applyFx(g, { happy: 4, stress: 2 });
                  const m = `Sếp không gật ${pct}% nhưng phản đề nghị +4% (hệ số ×${g.career.salaryMul.toFixed(2)}, lương mới ${moneyFmt(salaryOf(g), c)}/năm) kèm hẹn xét lại sau 180 ngày. Bằng chứng ${ev}/100, cần ${need} cho mức ${pct}%.`;
                  log(g, m); return m;
                }
                applyFx(g, { stress: 5 });
                const m = `Đàm phán chưa thành: bằng chứng ${ev}/100 chưa đủ thuyết phục cho +${pct}% (cần khoảng ${need}). Lương giữ nguyên, không phạt — làm nhiệm vụ, training, nâng hiệu suất rồi quay lại sau 180 ngày.`;
                log(g, m); return m;
              }, { act: "job-negotiate", cost: 1 })}>
              Đề nghị +{pct}%<span className="block text-[11px] font-bold opacity-75">cần bằng chứng ~{need} · cơ hội ~{chance}%</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
