import { LEVELS, type Country } from "@/data/content";
import { moneyFmt, salaryOf } from "@/game/money";
import { promotionStatus } from "@/game/promotion";
import type { Game } from "@/game/types";

export function PromotionReadiness({ game, c }: { game: Game; c: Country }) {
  const career = game.career;
  const status = promotionStatus(game);
  if (!career || !status) return null;
  if (career.level >= 5) return <p className="mt-3 text-sm font-bold text-[var(--teal)]">Bạn đã đạt bậc cao nhất. Các nhánh chuyên môn vẫn mở.</p>;
  const nextSalary = salaryOf({ ...game, career: { ...career, level: career.level + 1 } });
  return (
    <section className="mt-3 rounded-2xl bg-white/[.04] p-3.5 text-sm" aria-label="Sẵn sàng thăng chức">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <b>Bậc tiếp theo · {LEVELS[career.level + 1]}</b>
        <span className="num text-xs font-bold text-[var(--teal)]">{moneyFmt(nextSalary, c)}/năm · tăng {moneyFmt(nextSalary - salaryOf(game), c)}</span>
      </div>
      <p className="mt-2">Nhiệm vụ và đào tạo · {status.block ?? "Đủ điều kiện lên bậc khi hoàn thành"}</p>
      <p className="mt-1">Đánh giá kỳ · {status.reviewReady ? "Đủ điều kiện thăng chức" : `${status.total}/${status.scoreNeed} điểm · ${status.xp}/${status.reviewXp} XP`}</p>
      {status.skillHave < status.skillNeed && <p className="mt-1 text-[var(--accent)]">Cả hai hướng cần {status.skill} {status.skillNeed}/100. Hiện có {status.skillHave}.</p>}
      <details className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
        <summary className="cursor-pointer py-2 font-bold">Xem cách xét thăng chức</summary>
        <p>Nhiệm vụ và đào tạo cần {status.need} XP, hiệu suất từ 58 và mức kiệt sức không quá 85. Trên 75, nhiệm vụ khó thành công hơn.</p>
        <p className="mt-1">Đánh giá kỳ cần KPI từ 20, đủ 60% XP và tổng điểm ít nhất 76, cách đối thủ mạnh nhất không quá 6 điểm. KPI chiếm 60%, hiệu suất chiếm 40%.</p>
        <p className="mt-1">Cuối năm còn có cơ hội thăng chức nếu hiệu suất sau tổng kết vượt 72 và bạn giữ được việc.</p>
        <p className="mt-1">Hồ sơ · {career.years} năm kinh nghiệm · {game.certs?.length ?? 0} chứng chỉ · {game.projects?.length ?? 0} dự án.</p>
      </details>
    </section>
  );
}
