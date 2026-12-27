import { useMemo, useState } from "react";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { dayIndex } from "./ClockBar";
import { RealEstate } from "./RealEstate";

/* ---------------- chứng khoán ---------------- */
const TICKERS = [
  { id: "AUR", name: "Aurora Devices", sector: "Công nghệ tiêu dùng", p0: 212, drift: 0.00055, vol: 0.016, div: 0.006 },
  { id: "NEX", name: "Nexus AI Cloud", sector: "AI / bán dẫn", p0: 148, drift: 0.00095, vol: 0.028, div: 0 },
  { id: "VLT", name: "Voltia Motors", sector: "Xe điện", p0: 186, drift: 0.0006, vol: 0.032, div: 0 },
  { id: "SAK", name: "Sakura Bank", sector: "Ngân hàng", p0: 64, drift: 0.0003, vol: 0.011, div: 0.032 },
  { id: "MED", name: "Medora Health", sector: "Y tế / dược", p0: 96, drift: 0.0004, vol: 0.013, div: 0.018 },
  { id: "GRN", name: "GreenGrid Energy", sector: "Năng lượng xanh", p0: 58, drift: 0.0005, vol: 0.022, div: 0.012 },
  { id: "ETF", name: "Quỹ chỉ số Toàn Cầu", sector: "ETF đa dạng hóa", p0: 100, drift: 0.00038, vol: 0.008, div: 0.016 },
  { id: "GOLD", name: "Vàng (oz)", sector: "Hàng hóa", p0: 2680, drift: 0.00022, vol: 0.009, div: 0 },
  { id: "BTC/USDT", name: "Bitcoin (mô phỏng)", sector: "Crypto 24/7 — rủi ro rất cao", p0: 94000, drift: 0.0008, vol: 0.045, div: 0 },
  { id: "ETH/USDT", name: "Ethereum (mô phỏng)", sector: "Crypto · staking", p0: 3400, drift: 0.0007, vol: 0.05, div: 0.03 },
  { id: "SOL/USDT", name: "Solana (mô phỏng)", sector: "Crypto · biến động mạnh", p0: 210, drift: 0.0006, vol: 0.065, div: 0 },
  { id: "USDT", name: "Stablecoin USD", sector: "Stablecoin ~1 USD", p0: 1, drift: 0, vol: 0.0006, div: 0 },
  { id: "REIT", name: "Quỹ bất động sản REIT", sector: "Bất động sản niêm yết", p0: 86, drift: 0.0003, vol: 0.012, div: 0.048 },
  { id: "BOND", name: "Trái phiếu 10 năm", sector: "Trái phiếu chính phủ", p0: 100, drift: 0.00012, vol: 0.0025, div: 0.045 },
];

function priceAt(t: typeof TICKERS[number], day: number) {
  // bước đi ngẫu nhiên xác định theo ngày: mọi người chơi thấy cùng một thị trường
  let p = t.p0, seed = [...t.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7);
  const steps = Math.max(0, day);
  for (let d = 0; d < steps; d++) {
    seed = (seed * 16807) % 2147483647;
    const r = (seed / 2147483647 - 0.5) * 2;
    const cycle = Math.sin(d / 340 + t.p0) * 0.0012;           // chu kỳ kinh tế
    const shock = d % 617 === 300 ? -0.09 : d % 433 === 200 ? 0.07 : 0; // khủng hoảng / bùng nổ
    p *= 1 + t.drift + cycle + r * t.vol + shock * (t.vol * 30);
    p = Math.max(t.p0 * 0.08, p);
  }
  return p;
}

const NEWS = [
  "Ngân hàng trung ương giữ lãi suất; thị trường thở phào.", "Nexus AI ra chip mới, đơn hàng đám mây tăng vọt.",
  "Giá năng lượng biến động vì thời tiết cực đoan.", "Voltia giao xe kỷ lục nhưng biên lợi nhuận bị soi.",
  "Lạm phát hạ nhiệt tháng thứ ba liên tiếp.", "Căng thẳng thương mại làm chuỗi cung ứng rung lắc.",
  "Medora được duyệt thuốc mới.", "Dòng tiền chảy vào ETF và vàng khi nhà đầu tư phòng thủ.",
];

export function Stocks({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const today = dayIndex(game);
  const [sel, setSel] = useState(TICKERS[1]!);
  const [qty, setQty] = useState(10);
  const price = priceAt(sel, today);
  const series = useMemo(() => Array.from({ length: 60 }, (_, i) => priceAt(sel, Math.max(0, today - (59 - i) * 6))), [sel, today]);
  const min = Math.min(...series), max = Math.max(...series);
  const pts = series.map((p, i) => `${(i / 59) * 560},${150 - ((p - min) / Math.max(0.01, max - min)) * 132 - 6}`).join(" ");
  const up = series[59]! >= series[0]!;
  const held = game.portfolio?.[sel.id];
  const totalValue = Object.entries(game.portfolio ?? {}).reduce((s, [id, h]) => {
    const t = TICKERS.find(x => x.id === id); return s + (t ? priceAt(t, today) * h.shares : 0);
  }, 0);
  const totalCost = Object.values(game.portfolio ?? {}).reduce((s, h) => s + h.avg * h.shares, 0);
  const trade = (buy: boolean) => update(g => {
    g.portfolio ??= {};
    const fee = 0.0015;
    if (buy) {
      const cost = price * qty * (1 + fee);
      if (g.money < cost) return `Cần ${moneyFmt(Math.round(cost), c)} cho ${qty} ${sel.id}.`;
      const h = g.portfolio[sel.id] ?? { shares: 0, avg: 0 };
      h.avg = (h.avg * h.shares + price * qty) / (h.shares + qty); h.shares += qty;
      g.portfolio[sel.id] = h; g.money -= Math.round(cost);
      return `Mua ${qty} ${sel.id} @ ${price.toFixed(2)} (phí 0,15%). Danh mục của bạn đang sống theo thị trường.`;
    }
    const h = g.portfolio[sel.id];
    if (!h || h.shares < qty) return `Bạn chỉ có ${h?.shares ?? 0} ${sel.id}.`;
    const gain = (price - h.avg) * qty;
    const tax = gain > 0 ? gain * 0.1 : 0;
    g.money += Math.round(price * qty * (1 - fee) - tax);
    h.shares -= qty; if (!h.shares) delete g.portfolio[sel.id];
    applyFx(g, { happy: gain > 0 ? 6 : -5, stress: gain > 0 ? -4 : 6 });
    const msg = `Bán ${qty} ${sel.id}: ${gain >= 0 ? "lãi" : "lỗ"} ${moneyFmt(Math.abs(Math.round(gain)), c)}${tax ? ` (thuế lãi vốn 10%)` : ""}.`;
    log(g, msg); return msg;
  }, { act: "stock-trade" });
  return (
    <div>
      <h3 className="text-xl font-black">Sàn giao dịch cổ phiếu · ETF · crypto · {game.city}</h3>
      <p className="num overflow-hidden whitespace-nowrap rounded-xl bg-black/50 px-3 py-1.5 text-[11px] font-bold text-emerald-300">{TICKERS.map(t => `${t.id} ${priceAt(t, today) >= 1000 ? Math.round(priceAt(t, today)).toLocaleString("vi-VN") : priceAt(t, today).toFixed(2)}`).join("  ·  ")}</p>
      <p className="text-xs text-[var(--dim)]">Công ty hư cấu, giá mô phỏng theo ngày từ 01/01/2026 — không phải dữ liệu hay tư vấn tài chính thật. Tin hôm nay: {NEWS[Math.abs(today * 3) % NEWS.length]}</p>
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {TICKERS.map(t => {
          const p = priceAt(t, today), prev = priceAt(t, Math.max(0, today - 7));
          const chg = (p / prev - 1) * 100;
          return (
            <button key={t.id} type="button" aria-pressed={sel.id === t.id} onClick={() => setSel(t)}
              className={`rounded-xl px-2.5 py-2 text-left ${sel.id === t.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/6"}`}>
              <b className="block text-xs">{t.id}</b>
              <span className="num block text-[13px] font-bold">{p >= 1000 ? Math.round(p).toLocaleString("vi-VN") : p.toFixed(2)}</span>
              <span className={`num text-[11px] font-bold ${sel.id === t.id ? "" : chg >= 0 ? "text-emerald-400" : "text-red-400"}`}>{chg >= 0 ? "▲" : "▼"} {Math.abs(chg).toFixed(1)}%/tuần</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 rounded-2xl bg-[var(--bg)] p-3">
        <b className="text-sm">{sel.name} <span className="font-normal text-[var(--dim)]">· {sel.sector}{sel.div ? ` · cổ tức ${(sel.div * 100).toFixed(1)}%/năm` : ""}</span></b>
        <svg viewBox="0 0 560 160" className="mt-1 w-full" role="img" aria-label={`Biểu đồ giá ${sel.id} một năm`}>
          {[0, 1, 2, 3].map(i => <line key={i} x1={0} x2={560} y1={20 + i * 40} y2={20 + i * 40} stroke="rgba(255,255,255,.08)" />)}
          <polyline points={pts} fill="none" stroke={up ? "var(--teal)" : "var(--coral)"} strokeWidth={2.5} />
          <polygon points={`0,160 ${pts} 560,160`} fill={up ? "rgba(52,211,153,.12)" : "rgba(248,113,113,.12)"} />
        </svg>
        <p className="num text-xs text-[var(--dim)]">1 năm · thấp {min.toFixed(2)} · cao {max.toFixed(2)} · nay <b className="text-[var(--text)]">{price.toFixed(2)} USD</b>{held ? ` · bạn giữ ${held.shares} @ ${held.avg.toFixed(2)} (${((price / held.avg - 1) * 100).toFixed(1)}%)` : ""}</p>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-[var(--bg)] p-3">
          <b className="text-xs uppercase tracking-wider text-[var(--dim)]">Biểu đồ nến · MA</b>
          <svg viewBox="0 0 280 110" className="mt-1 w-full" role="img" aria-label={`Nến giá ${sel.id}`}>
            {series.filter((_, i) => i % 2 === 0).map((p, i, a) => {
              const o = a[Math.max(0, i - 1)] ?? p, hi = Math.max(o, p) * 1.008, lo = Math.min(o, p) * .992;
              const y = (v: number) => 104 - ((v - min * .98) / Math.max(.01, max * 1.02 - min * .98)) * 96;
              const x = 6 + i * 9, col = p >= o ? "var(--teal)" : "var(--coral)";
              return <g key={i}><line x1={x + 3} x2={x + 3} y1={y(hi)} y2={y(lo)} stroke={col} /><rect x={x} y={Math.min(y(o), y(p))} width={6} height={Math.max(2, Math.abs(y(p) - y(o)))} fill={col} /></g>;
            })}
          </svg>
          <p className="num text-[11px] text-[var(--dim)]">OHLC theo ngày game · khối lượng {(Math.abs(today * 7919) % 900 + 120)}k · P/E {(12 + Math.abs(today) % 22)} · spread 0,08%</p>
        </div>
        <div className="rounded-2xl bg-[var(--bg)] p-3 text-[12px]">
          <b className="text-xs uppercase tracking-wider text-[var(--dim)]">Sổ lệnh (order book)</b>
          {[5,4,3,2,1].map(i => <p key={"a"+i} className="num flex justify-between text-red-300"><span>Bán {(price * (1 + i * .0008)).toFixed(2)}</span><span>{(Math.abs(today * (i+3)) % 800 + 40)}</span></p>)}
          <p className="num py-1 text-center font-black">{price.toFixed(2)} USD</p>
          {[1,2,3,4,5].map(i => <p key={"b"+i} className="num flex justify-between text-emerald-300"><span>Mua {(price * (1 - i * .0008)).toFixed(2)}</span><span>{(Math.abs(today * (i+7)) % 800 + 40)}</span></p>)}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm">Số lượng
          <input aria-label="Số lượng cổ phiếu" type="number" min={1} max={100000} value={qty} onChange={e => setQty(Math.max(1, +e.target.value || 1))}
            className="num w-24 rounded-xl border border-[var(--border)] bg-white/6 px-3 py-2" /></label>
        <span className="num text-sm text-[var(--dim)]">≈ {moneyFmt(Math.round(price * qty), c)}</span>
        <button type="button" onClick={() => trade(true)} className="min-h-11 flex-1 rounded-xl bg-emerald-500 px-4 font-bold text-black">Mua</button>
        <button type="button" onClick={() => trade(false)} className="min-h-11 flex-1 rounded-xl bg-red-400 px-4 font-bold text-black">Bán</button>
      </div>
      <div className="mt-4 rounded-2xl bg-white/5 p-3.5 text-sm">
        <b>Danh mục:</b> {moneyFmt(Math.round(totalValue), c)}
        {totalCost > 0 && <span className={totalValue >= totalCost ? " text-emerald-400" : " text-red-400"}> ({totalValue >= totalCost ? "+" : ""}{((totalValue / totalCost - 1) * 100).toFixed(1)}% so với vốn)</span>}
        <span className="block pt-1 text-xs text-[var(--dim)]">
          {Object.entries(game.portfolio ?? {}).map(([id, h]) => `${id} ×${h.shares}`).join(" · ") || "Chưa nắm giữ gì. ETF và trái phiếu êm; crypto là tàu lượn."}
          {" "}Cổ tức và lãi tiết kiệm được cộng khi tăng tuổi.
        </span>
      </div>
      <RealEstate game={game} update={update} />
    </div>
  );
}
