import { useState } from "react";
import { Store } from "lucide-react";
import { btn, card } from "@/components/ui";
import { ACTIONS } from "@/game/actionMeta";
import { breakEven, finances, manageBusiness, prices, products, type Decision } from "@/game/business";
import { dayLabel, gameDay } from "@/game/calendar";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import type { Game, UpdateFn } from "@/game/types";

const muted = "text-sm text-[var(--dim)]";
const group = "grid grid-cols-2 gap-2";
const control = "min-h-12 rounded-xl border border-[var(--border)] px-2 py-2 text-sm font-bold disabled:opacity-50 aria-pressed:border-[var(--teal)] aria-pressed:text-[var(--teal)]";

export default function BusinessPanel({ game, update }: { game: Game; update: UpdateFn }) {
  const [index, select] = useState(0);
  const [capital, invest] = useState<2 | 3>(2);
  const [selling, confirm] = useState<number | null>(null);
  const b = game.business;
  const item = products[b?.product ?? index] ?? products[0];
  const fmt = (amount: number) => moneyFmt(amount, countryOf(game.country));
  const f = b && finances(b);
  const last = b?.reports.at(-1);
  const cost = item.setup * capital;
  const target = breakEven(item, b);
  const outlook = <div className="rounded-xl bg-black/10 p-3 text-sm">
    <b>Hòa vốn từ {target.customers} khách mỗi kỳ</b>
    <p>Công suất tối đa {target.capacity} khách.</p>
    {target.customers > target.capacity && <p className="font-bold text-[var(--coral)]">
      Kín chỗ vẫn lỗ. Hãy xem lại giá và chi phí.
    </p>}
  </div>;

  function action(label: string, decision: Decision, disabled = false, primary = false) {
    const act = "business-" + decision.kind;
    const tx = [act, b?.opened ?? gameDay(game), gameDay(game), b?.branches ?? 0].join("-");
    return <button type="button" className={primary ? `${btn} bg-[var(--teal)] text-[var(--on-teal)]` : control}
      disabled={disabled} onClick={() => {
        if (update(g => manageBusiness(g, decision), { act, tx })) confirm(null);
      }}>{label} · {ACTIONS[act]?.days} ngày</button>;
  }

  return <details className={`${card} mt-3`} aria-label="Kinh doanh riêng">
    <summary className="cursor-pointer font-bold">
      <Store className="mx-2 inline" size={18} />Kinh doanh riêng
      <span className={`mt-1 block ${muted}`}>{b ? `${item.name} · Quỹ ${fmt(b.cash)}` : "Mở cơ sở và giữ công việc hiện tại"}</span>
    </summary>
    <div className="mt-4 grid min-w-0 gap-3 border-t border-[var(--border)] pt-3">
      {!b || !f ? <>
        <b>Chọn ngành và sản phẩm</b>
        <div className={group}>{products.map((product, i) =>
          <button type="button" key={product.name} className={control} aria-pressed={i === index}
            onClick={() => select(i)}>{product.name}</button>)}</div>
        <p className={muted}>Giá chuẩn {fmt(item.ticket)}/đơn · Chi phí cố định ban đầu {fmt(target.overhead)}/kỳ.</p>
        {outlook}
        <b>Vốn ban đầu</b>
        <div className={group}>{([2, 3] as const).map(n =>
          <button type="button" className={control} key={n} aria-pressed={capital === n}
            onClick={() => invest(n)}>{fmt(item.setup * n)}</button>)}</div>
        <p className={muted}>Chi {fmt(item.setup)} để mở cơ sở. Quỹ còn {fmt(cost - item.setup)}. Cứ 30 ngày, quỹ thu tiền bán hàng và trả chi phí. Quỹ âm sẽ tạm dừng hoạt động.</p>
        {game.money < cost && <p>Ví còn thiếu {fmt(cost - game.money)}.</p>}
        {action("Mở cơ sở", { kind: "open", product: index, capital }, game.money < cost, true)}
      </> : <>
        <div className={group}>
          <div><span className={muted}>Quỹ riêng</span><strong className="block">{fmt(b.cash)}</strong></div>
          <div><span className={muted}>Cố định / 30 ngày</span><strong className="block">{fmt(f.overhead)}</strong></div>
        </div>
        {b.cash < 0 ? <strong role="status">Tạm dừng vì nợ {fmt(-b.cash)}. Bổ sung vốn để mở lại.</strong>
          : <p className={muted}>Còn {b.next - gameDay(game)} ngày đến kỳ chốt sổ. Cài đặt khi chốt áp dụng cho cả kỳ.</p>}
        {last && <div className="rounded-xl bg-black/15 p-3 text-sm">
          <b>Kỳ vừa qua · {last.customers} khách</b>
          <p>Thu {fmt(last.revenue)} · Chi {fmt(last.expenses)}</p>
          <strong className={last.revenue >= last.expenses ? "text-[var(--teal)]" : "text-[var(--coral)]"}>
            {last.revenue >= last.expenses ? "Lãi" : "Lỗ"} {fmt(Math.abs(last.revenue - last.expenses))}
          </strong>
          {last.competition && <p>Đối thủ hút khách, nhu cầu giảm 38%.</p>}
          {b.reports.length > 1 && <details className="mt-2">
            <summary className="cursor-pointer font-bold">Lịch sử {b.reports.length} kỳ gần nhất</summary>
            {b.reports.slice().reverse().map(report => <div key={report.day} className="mt-2 border-t border-[var(--border)] pt-2">
              <b>{dayLabel(report.day)} · {report.customers} khách</b>
              <p>Thu {fmt(report.revenue)} · Chi {fmt(report.expenses)}</p>
            </div>)}
          </details>}
        </div>}
        {outlook}
        <b>Giá bán · {fmt(item.ticket * b.price / 100)}</b>
        <div className="grid grid-cols-3 gap-1">{prices.map(price =>
          <div className="grid" key={price}>{price === b.price ? <button type="button" className={control} aria-pressed="true" aria-disabled="true">{price}% ✓</button>
            : action(price + "%", { kind: "price", value: price })}</div>)}</div>
        <p className={muted}>Giá thấp thu hút thêm khách. Giá cao giảm nhu cầu. Giá vốn mỗi đơn là {fmt(item.ticket * 0.4)}.</p>
        <b>{b.branches} cơ sở · {b.staff} nhân viên</b>
        <p className={muted}>Lương {fmt(240)}/người mỗi kỳ. Mỗi cơ sở có tối đa 3 nhân viên. Quản lý tăng 40% công suất, tiếp thị tăng 30% nhu cầu.</p>
        <div className={group}>
          {action("Tuyển thêm", { kind: "hire" }, b.staff >= 3 * b.branches || b.cash < 0)}
          {action("Cho nghỉ", { kind: "dismiss" }, !b.staff)}
          {action(b.manager ? "Thôi thuê quản lý" : "Thuê quản lý " + fmt(350) + "/kỳ", { kind: "manager", value: !b.manager }, !b.manager && b.cash < 0)}
          {action(b.marketing ? "Dừng tiếp thị" : "Tiếp thị " + fmt(150 * b.branches) + "/kỳ", { kind: "marketing", value: !b.marketing }, !b.marketing && b.cash < 0)}
        </div>
        <b>Mở rộng · {b.branches}/5 cơ sở</b>
        <p className={muted}>Cần quản lý và ít nhất {b.branches} nhân viên. Mỗi cơ sở mới tăng chi phí cố định thêm {fmt(Math.round(f.setup * 0.38) + (b.marketing ? 150 : 0))}/kỳ.</p>
        {action("Mở chi nhánh " + fmt(f.setup), { kind: "expand" }, b.branches >= 5 || b.cash < f.setup || b.staff < b.branches || !b.manager)}
        <b>Vốn · Bạn sở hữu {b.funded ? 75 : 100}%</b>
        <p className={muted}>Chỉ rút lãi tích lũy sau khi giữ lại một kỳ chi phí cố định. Nhà đầu tư nhận 25% lợi nhuận và được hoàn vốn trước khi chia tiền bán.</p>
        {!b.funded && action("Gọi vốn sau kỳ đầu +" + fmt(f.setup), { kind: "fund" }, !last)}
        <div className={group}>
          {action("Góp thêm " + fmt(f.setup), { kind: "deposit" }, game.money < f.setup)}
          {action("Nhận lãi " + fmt(f.payout), { kind: "withdraw" }, !f.payout)}
        </div>
        {selling === null ? <button type="button" className={control} disabled={f.sale < 0}
          onClick={() => confirm(f.sale)}>{f.sale < 0 ? "Cần bù " + fmt(-f.sale) + " để bán" : "Bán doanh nghiệp · " + fmt(f.sale)}</button>
          : <>
            <p>Bán toàn bộ cơ sở và kết thúc kinh doanh? Bạn sẽ nhận tối thiểu {fmt(selling)}.</p>
            <div className={group}>
              <button type="button" className={control} onClick={() => confirm(null)}>Giữ lại</button>
              {action("Xác nhận bán", { kind: "sell", minimum: selling })}
            </div>
          </>}
      </>}
    </div>
  </details>;
}
