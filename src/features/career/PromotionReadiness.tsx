import { LEVELS, type Career, type Country } from "@/data/content";
import { skillOf, xpNeed } from "@/data/lifeData";
import { moneyFmt, salaryOf } from "@/game/money";
import type { Game } from "@/game/types";

export function PromotionReadiness({ game, j, c }: { game: Game; j: Career; c: Country }) {
  const lv = game.career!.level;
  const xpLeft = Math.max(0, xpNeed(lv) - (game.career!.xp ?? 0));
  const skillV = j.skill ? (game.skills?.[j.skill] ?? 0) : null;
  const nextSalary = lv < 5 ? Math.round(salaryOf(game) * [0.55, 0.8, 1, 1.45, 2.1, 3.2][lv + 1]! / [0.55, 0.8, 1, 1.45, 2.1, 3.2][lv]!) : null;
  const checks: [string, boolean, string][] = [
    ["XP nghề", xpLeft === 0, xpLeft === 0 ? "đủ" : `còn ${xpLeft} XP ≈ ${Math.max(1, Math.ceil(xpLeft / 22))} nhiệm vụ/training`],
    ["Hiệu suất ≥58", game.career!.perf >= 58, `hiện ${game.career!.perf}`],
    ...(skillV !== null ? [[`${skillOf(j.skill)?.name} ≥${30 + lv * 10}`, skillV >= 30 + lv * 10, `hiện ${skillV}/100`] as [string, boolean, string]] : []),
    ["Burnout dưới 75", (game.burnout ?? 20) <= 75, `hiện ${game.burnout ?? 20}`],
  ];
  const ready = checks.filter(([, ok]) => ok).length;
  return (
    <div className="mt-3 rounded-2xl bg-white/[.04] p-3.5" aria-label="Sẵn sàng thăng chức">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <b className="text-sm">{lv >= 5 ? "Đã ở đỉnh nghề" : `Sẵn sàng lên ${LEVELS[lv + 1]}: ${ready}/${checks.length}`}</b>
        {nextSalary && <span className="num text-xs font-bold text-[var(--teal)]">Lương bậc sau ~{moneyFmt(nextSalary, c)}/năm (+{moneyFmt(nextSalary - salaryOf(game), c)})</span>}
      </div>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {checks.map(([label, ok, detail]) => (
          <p key={label} className="num text-[13px]"><span className={ok ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{ok ? "✓" : "○"}</span> {label} <span className="text-[var(--dim)]">· {detail}</span></p>
        ))}
      </div>
      <p className="pt-1.5 text-xs text-[var(--dim)]">Hai lộ trình lên cấp: (1) nhiệm vụ/training — đủ 100% XP, hiệu suất ≥58, kỹ năng đạt ngưỡng; (2) đánh giá kỳ ở dưới — tổng KPI/hiệu suất ≥76, XP ≥60%, kỹ năng đạt ngưỡng, không thua xa đối thủ cùng cấp. Giá trị thị trường của bạn: kỹ năng {skillV ?? "—"}/100, {game.career!.years} năm thâm niên, {(game.certs ?? []).length} chứng chỉ, {(game.projects ?? []).length} dự án đã ghi nhận. Đàm phán lương mạnh nhất khi hiệu suất &gt;68 và có chứng cứ — nhiệm vụ, dự án, chứng chỉ đều tính.</p>
    </div>
  );
}
