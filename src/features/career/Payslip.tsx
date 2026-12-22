import { LEVELS, type Country } from "@/data/content";
import { moneyFmt } from "@/game/money";
import type { Game } from "@/game/types";

export function Payslip({ game, c }: { game: Game; c: Country }) {
  if (!(game.payslip && game.career)) return null;
  return (
    <details className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3.5">
      <summary className="cursor-pointer text-sm font-black">🧾 Phiếu lương tháng {game.payslip.month}/{game.payslip.year} · thực nhận {moneyFmt(game.payslip.net, c)}</summary>
      <dl className="num mt-2 space-y-1 text-[13px]">
        {([["Lương gross", game.payslip.gross, ""], ["BHXH (8%)", -game.payslip.bhxh, ""], ["BHYT (1,5%)", -game.payslip.bhyt, ""], ["BHTN (1%)", -game.payslip.bhtn, ""], ["Thuế TNCN", -game.payslip.tax, ""], ["Thực nhận (net)", game.payslip.net, "font-black text-[var(--teal)]"], ["Sinh hoạt + thuê nhà tháng đó", -game.payslip.living, ""], ["Còn lại sau sinh hoạt", game.payslip.net - game.payslip.living, "font-black"]] as [string, number, string][]).map(([k, v, cls]) => (
          <div key={k} className="flex justify-between gap-3"><dt className="text-[var(--dim)]">{k}</dt><dd className={cls}>{v < 0 ? "−" : ""}{moneyFmt(Math.abs(v), c)}</dd></div>
        ))}
      </dl>
      <p className="pt-1.5 text-[11px] text-[var(--dim)]">Kỳ lương ngày 28 hàng tháng, khớp từng đồng với Sổ cái dòng tiền. Lên {game.career.level < 5 ? LEVELS[game.career.level + 1] : "đỉnh nghề"} lương nền đổi theo bậc — xem bản đồ cấp bậc ở trên.</p>
    </details>
  );
}
