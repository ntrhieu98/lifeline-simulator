import { migrateSave } from "@/game/save";
import { useState } from "react";
import { ChevronLeft, ChevronRight, PieChart } from "lucide-react";
import { btn, card } from "@/components/ui";
import { gameDay } from "@/game/calendar";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { eligiblePartner, investmentRoll, investWith, monthOf, monthlyReport, recoverPayroll, redeem, stake } from "@/game/monthlyBudget";
import { saveWeek } from "@/game/routines";
import type { Game, UpdateFn } from "@/game/types";
import { emptyPlan, savingRates } from "@/game/weeklyPlan";

const option = "min-h-11 rounded-xl border border-[var(--border)] p-2 text-sm font-bold disabled:opacity-50";
export function Budget({ game, update, more }: { game: Game; update: UpdateFn; more: () => void }) {
  const now = monthOf(gameDay(game));
  const [selected, set] = useState<number>();
  const month = selected ?? now;
  const [fileError, setFileError] = useState(false);
  async function recover(file: File) {
    setFileError(false);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const raw = parsed && typeof parsed === "object" && "game" in parsed ? parsed.game : parsed;
      const source = migrateSave(raw).game;
      update(g => recoverPayroll(g, source, month), { act: "restore-payroll" });
    } catch {
      setFileError(true);
    }
  }
  const report = monthlyReport(game, month);
  const fmt = (n: number) => moneyFmt(n, countryOf(game.country));
  const plan = game.weeklyPlan ?? emptyPlan(game);
  const v = game.venture;
  const remaining = v ? v.started + 90 - gameDay(game) : 0;
  const partners = game.rels.filter(eligiblePartner);
  return <details aria-label="Báo cáo tháng" className={`${card} mt-3`}>
    <summary className="min-h-11 cursor-pointer font-bold">
      <PieChart size={18} className="mx-2 inline" />Báo cáo tháng
      <span className="block pt-1 text-sm text-[var(--dim)]">Dòng tiền · Quỹ dự phòng · Góp vốn</span>
    </summary>
    <div className="mt-3 grid gap-3 text-sm">
      <div className="flex items-center justify-between">
        <button type="button" className={option} aria-label="Tháng trước" disabled={month <= now - 35} onClick={() => set(month - 1)}><ChevronLeft /></button>
        <b>Tháng {month % 12 + 1}/{Math.floor(month / 12)}</b>
        <button type="button" className={option} aria-label="Tháng sau" disabled={month >= now} onClick={() => set(month + 1 === now ? undefined : month + 1)}><ChevronRight /></button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {([["Tiền vào", report.income], ["Tiền ra", report.out], ["Chênh lệch", report.balance], ["Thuế đã trừ", report.tax]] as const).map(([name, n]) =>
          <div className="rounded-xl bg-black/10 p-3" key={name}>{name}<b className="block">{name === "Thuế đã trừ" && report.unknownTax ? "Chưa rõ" : fmt(n)}</b></div>)}
      </div>
      {!report.count && <p>Không có dữ liệu giao dịch cho tháng này.</p>}
      {report.archived > 0 && <p>Đã tính cả {report.archived} giao dịch cũ chỉ còn số liệu tổng hợp.</p>}
      {report.reconciled && <p>Đã đối chiếu lương và sinh hoạt từ tổng năm.{report.unknownTax && " Thiếu phiếu chi tiết để xác định thuế."}</p>}
      {report.combined && !report.reconciled && <p>Kỳ này chỉ lưu chênh lệch giữa lương và sinh hoạt. Không đủ dữ liệu để tách thuế.</p>}
      {report.unknownTax && report.rows.some(r => String(r.tx).startsWith("payroll-")) && <div>
        <label className="grid gap-2">Đối chiếu phiếu lương từ bản lưu cùng nhánh (.lifesave)
          <input type="file" accept=".lifesave,.json" className="min-h-11 w-full min-w-0 text-xs file:mr-2 file:min-h-11 file:rounded-xl file:bg-[var(--teal)] file:px-3 file:text-[var(--on-teal)]"
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void recover(file);
            }} />
        </label>
        <p className="text-xs text-[var(--dim)]">Chỉ lấy phiếu khớp kỳ này. Tiến độ và số dư được giữ nguyên.</p>
        {fileError && <p role="alert">Không đọc được bản lưu.</p>}
      </div>}
      {report.allocation.wages > 0 && <div className="rounded-xl border border-[var(--border)] p-3">
        <b>Phân bổ lương thực nhận · {fmt(report.allocation.wages)}</b>
        <p>Sinh hoạt {fmt(report.allocation.essentials)} · Dự phòng {fmt(report.allocation.savings)}</p>
        <p>{report.allocation.flexible < 0 ? "Cần bù" : "Còn để chi linh hoạt"} {fmt(Math.abs(report.allocation.flexible))}</p>
      </div>}
      {report.spending.map(([name, amount]) => <div key={name}>
        <div className="flex justify-between"><span>{name}</span><b>{fmt(amount)}</b></div>
        <div className="mt-1 h-2 rounded-full bg-black/15"><div className="h-full rounded-full bg-[var(--teal)]" style={{ width: amount / report.out * 100 + "%" }} /></div>
      </div>)}
      {!!report.rows.length && <details><summary className="min-h-11 cursor-pointer py-2 font-bold">{report.rows.length} giao dịch trong sổ</summary>
        <div className="max-h-64 overflow-auto">{report.rows.map((r, i) => <p key={i} className="border-t border-[var(--border)] py-2">{r.note} · <b>{fmt(r.delta)}</b></p>)}</div>
      </details>}
      <b>Quỹ dự phòng · {fmt(game.bank?.savings ?? 0)}</b>
      {game.bank ? <>
        <p>Tự gửi tiết kiệm từ lương thực nhận. Khoản này nằm trong tiền ra của ví.</p>
        <div className="grid grid-cols-4 gap-1">{savingRates.map(rate =>
          <button type="button" key={rate} aria-pressed={rate === plan.rate} className={`${option} aria-pressed:bg-[var(--teal)] aria-pressed:text-[var(--on-teal)]`}
            onClick={() => update(g => saveWeek(g, plan.week, rate), { act: "weekly-plan" })}>{rate}%</button>)}</div>
      </> : <p>Mở tài khoản ngân hàng để tự gửi tiết kiệm.</p>}
      <button type="button" className={option} onClick={more}>Ngân hàng, bảo hiểm và đầu tư</button>
      {game.age >= 18 && <>
        <b>Góp vốn cùng người quen</b>
        {v ? <>
          <p>{v.partner} · Vốn {fmt(stake)} · {remaining > 0 ? `Còn ${remaining} ngày` : "Nhận " + fmt(v.proceeds)}</p>
          <button type="button" className={`${btn} bg-[var(--teal)] text-[var(--on-teal)]`} disabled={remaining > 0}
            onClick={() => update(redeem, { act: "venture-redeem", tx: "redeem-" + v.started })}>Quyết toán · 1 ngày</button>
        </> : <>
          <p>Góp {fmt(stake)} trong 90 ngày. Có thể nhận từ {fmt(200)} đến {fmt(720)}, gồm cả vốn.</p>
          {!partners.length && <p>Cần người quen từ 18 tuổi có độ tin tưởng từ 50.</p>}
          {partners.map(n => <button type="button" key={n.id} disabled={game.money < stake} className={option}
            onClick={() => update(g => investWith(g, n.id, investmentRoll(g)), { act: "venture-invest", tx: "invest-" + gameDay(game) })}>Góp cùng {n.name} · 2 ngày</button>)}
        </>}
      </>}
    </div>
  </details>;
}
