import type { Career, Country } from "@/data/content";
import { skillOf } from "@/data/lifeData";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { moneyFmt, salaryOf } from "@/game/money";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function CareerPlan({ game, j, c, update, goTab }: { game: Game; j: Career; c: Country; update: UpdateFn; goTab: (t: string) => void }) {
  const plan = game.careerPlan?.jobId === j.id ? game.careerPlan : undefined;
  const skillNow = j.skill ? (game.skills?.[j.skill] ?? 0) : 50;
  const FOCUS: [string, string, string][] = [
    ["thang-chuc", "Thăng chức", "+60 XP · hiệu suất ≥65 · kỹ năng nghề +5"],
    ["tang-luong", "Tăng lương / thưởng", "hiệu suất ≥70 · +40 XP · bằng chứng để đàm phán"],
    ["can-bang", "Cân bằng, hết burnout", "burnout giảm 20 hoặc ≤40 · hiệu suất giữ ≥55"],
    ["doi-nghe", "Chuẩn bị đổi nghề", "kỹ năng nghề +8 · +30 XP · hồ sơ mạnh hơn khi apply"],
  ];
  const goals: [string, boolean, string][] = !plan ? [] : plan.focus === "thang-chuc" ? [
    ["XP nghề +60", (game.career!.xp ?? 0) - plan.baseXp >= 60 || game.career!.level > (plan.baseLevel ?? 0), game.career!.level > (plan.baseLevel ?? 0) ? "đã thăng cấp trong kỳ kế hoạch" : `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
    ["Hiệu suất ≥65", game.career!.perf >= 65, `hiện ${game.career!.perf}`],
    [`${j.skill ? skillOf(j.skill)?.name : "Kỹ năng"} +5`, skillNow - plan.baseSkill >= 5, `hiện +${Math.max(0, skillNow - plan.baseSkill)}`],
  ] : plan.focus === "tang-luong" ? [
    ["Hiệu suất ≥70", game.career!.perf >= 70, `hiện ${game.career!.perf}`],
    ["XP nghề +40", (game.career!.xp ?? 0) - plan.baseXp >= 40, `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
    ["Burnout dưới 80", (game.burnout ?? 20) < 80, `hiện ${game.burnout ?? 20}`],
  ] : plan.focus === "can-bang" ? [
    ["Burnout giảm 20 hoặc ≤40", (game.burnout ?? 20) <= 40 || plan.baseBurnout - (game.burnout ?? 20) >= 20, `hiện ${game.burnout ?? 20}, lúc bắt đầu ${plan.baseBurnout}`],
    ["Hiệu suất giữ ≥55", game.career!.perf >= 55, `hiện ${game.career!.perf}`],
    ["XP nghề +20 (vẫn tiến, không đứng yên)", (game.career!.xp ?? 0) - plan.baseXp >= 20, `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
  ] : [
    [`${j.skill ? skillOf(j.skill)?.name : "Kỹ năng"} +8`, skillNow - plan.baseSkill >= 8, `hiện +${Math.max(0, skillNow - plan.baseSkill)}`],
    ["XP nghề +30", (game.career!.xp ?? 0) - plan.baseXp >= 30, `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
    ["Hiệu suất ≥60 (rời đi trong thế mạnh)", game.career!.perf >= 60, `hiện ${game.career!.perf}`],
  ];
  const doneGoals = goals.filter(([, ok]) => ok).length;
  const daysLeft = plan ? Math.max(0, 90 - (gameDay(game) - plan.startDay)) : 90;
  const sal = salaryOf(game);
  const forecast = [1, 3, 5].map(y => Math.round(sal * Math.pow(1.033, y)));
  const ally = game.company?.staff.slice().sort((a, b) => b.rel - a.rel)[0];
  const rival = game.company?.staff.filter(x => x.level === game.career!.level).sort((a, b) => b.perf - a.perf)[0];
  return (
    <section aria-label="Kế hoạch nghề 90 ngày" className="mt-3 rounded-2xl border border-[var(--teal)]/35 bg-[var(--teal)]/6 p-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <b className="text-sm">🧭 Kế hoạch nghề 90 ngày</b>
        <span className="num text-xs text-[var(--dim)]">Lương nếu giữ bậc: 1 năm {moneyFmt(forecast[0]!, c)} · 3 năm {moneyFmt(forecast[1]!, c)} · 5 năm {moneyFmt(forecast[2]!, c)}/năm</span>
      </div>
      {(ally || rival) && <p className="pt-1.5 text-[13px] text-[var(--soft)]">
        {ally && <>Đồng minh mạnh nhất: <b>{ally.name}</b> ({ally.role}, quan hệ {ally.rel}). </>}
        {rival && <>Đối thủ cùng cấp: <b>{rival.name}</b> (hiệu suất {rival.perf}) — đánh giá kỳ so với người này.</>}
      </p>}
      {!plan || plan.claimed ? (
        <>
          <p className="pt-1.5 text-[13px] text-[var(--dim)]">{plan?.claimed ? "Kế hoạch trước đã hoàn thành và nhận thưởng. Chọn trọng tâm mới:" : "Chọn một trọng tâm; tiến độ đo bằng số thật của bạn, hoàn thành đủ 3 mục tiêu trong 90 ngày game để nhận thưởng một lần."}</p>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {FOCUS.map(([id, t, d]) => (
              <button key={id} type="button" className="min-h-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-left"
                onClick={() => update(g => {
                  if (!g.career) return;
                  g.careerPlan = { focus: id, jobId: g.career.id, startDay: gameDay(g), baseXp: g.career.xp ?? 0, basePerf: g.career.perf, baseSkill: j.skill ? (g.skills?.[j.skill] ?? 0) : 50, baseBurnout: g.burnout ?? 20, baseLevel: g.career.level };
                  const m = `Kế hoạch 90 ngày bắt đầu: ${t} (${d}). Mốc gốc đã chụp — tiến độ là hiệu số thật, không tự cộng.`;
                  log(g, m); return m;
                }, { act: "career-plan" })}>
                <b className="block text-sm">{t}</b><span className="text-xs text-[var(--dim)]">{d}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="num pt-1.5 text-[13px]"><b>{FOCUS.find(([id]) => id === plan.focus)?.[1]}</b> · {doneGoals}/3 mục tiêu · còn {daysLeft} ngày game{daysLeft === 0 ? " — hết hạn, có thể bắt đầu kế hoạch mới" : ""}</p>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
            {goals.map(([label, ok, detail]) => (
              <p key={label} className="num rounded-xl bg-white/[.04] px-3 py-2 text-[13px]"><span className={ok ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{ok ? "✓" : "○"}</span> {label}<span className="block text-xs text-[var(--dim)]">{detail}</span></p>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {doneGoals === 3 && (
              <button type="button" className="min-h-11 rounded-xl bg-[var(--teal)] px-4 text-sm font-black text-[var(--on-teal)]"
                onClick={() => update(g => {
                  if (!g.careerPlan || g.careerPlan.claimed) return "Kế hoạch này đã nhận thưởng rồi.";
                  g.careerPlan.claimed = true;
                  const bonus = Math.round(salaryOf(g) * 0.08); g.money += bonus;
                  applyFx(g, { happy: 8 });
                  const m = `🏁 Hoàn thành kế hoạch nghề 90 ngày (${FOCUS.find(([id]) => id === g.careerPlan!.focus)?.[1]}): thưởng ${moneyFmt(bonus, c)} và một hồ sơ mạnh hơn rõ rệt. Chọn trọng tâm tiếp theo khi sẵn sàng.`;
                  log(g, m, "year"); return m;
                }, { act: "career-plan-claim" })}>Nhận thưởng hoàn thành kế hoạch</button>
            )}
            <button type="button" onClick={() => goTab("kynang")} className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm font-black text-[var(--text)]">Học kỹ năng nghề</button>
            <button type="button" className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold"
              onClick={() => update(g => { g.careerPlan = undefined; return "Đã hủy kế hoạch 90 ngày. Không phạt — đổi hướng cũng là một quyết định nghề nghiệp."; }, { act: "career-plan" })}>Hủy kế hoạch</button>
          </div>
        </>
      )}
    </section>
  );
}
