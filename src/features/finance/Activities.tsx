// Đồng hồ realtime từ 01/01/2026 + trung tâm Hoạt động: chứng khoán/đầu tư
// (công ty hư cấu, giá mô phỏng theo ngày), thể thao, mini-game chơi thật,
// tài chính đời thực, thú cưng, từ thiện, creator. Không dữ liệu/tư vấn thật.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChartCandlestick, Gamepad2, HeartHandshake, Landmark, Pause, Play, FastForward, Trophy, X } from "lucide-react";
import { applyFx, clamp, countryOf, log, moneyFmt, ri, type Game, type UpdateFn } from "@/game/engine";
import { earnedTraits } from "@/data/storylets";
import { LIVE } from "@/art/bg";
import { estateImg } from "@/features/property/Estates";

export const dayIndex = (g: Game) => (g.year - 2026) * 365 + (g.clock?.day ?? 0);
export function gameDate(g: Game) {
  const d = new Date(Date.UTC(2026, 0, 1) + dayIndex(g) * 86400000);
  return d;
}
const HOLIDAYS: Record<string, string> = {
  "1-1": "Tết Dương lịch", "2-14": "Valentine", "3-8": "Quốc tế Phụ nữ", "4-30": "Ngày lễ lớn",
  "5-1": "Quốc tế Lao động", "9-2": "Quốc khánh (VN)", "10-31": "Halloween", "12-25": "Giáng sinh", "12-31": "Đêm giao thừa",
};
export function ClockBar({ game, update }: { game: Game; update: UpdateFn }) {
  const [speed, setSpeed] = useState(0); // 0 pause, 1 = 1 giờ/2s, 24 = 1 ngày/2s
  useEffect(() => {
    if (!speed) return;
    const t = setInterval(() => update(g => {
      g.clock ??= { day: 0, hour: 8 };
      g.clock.hour += speed;
      while (g.clock.hour >= 24) { g.clock.hour -= 24; g.clock.day = Math.min(364, g.clock.day + 1); }
    }, { silent: true }), 2000);
    return () => clearInterval(t);
  }, [speed]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = gameDate(game);
  const hour = game.clock?.hour ?? 8;
  const season = ["Đông", "Đông", "Xuân", "Xuân", "Xuân", "Hè", "Hè", "Hè", "Thu", "Thu", "Thu", "Đông"][d.getUTCMonth()];
  const hol = HOLIDAYS[`${d.getUTCMonth() + 1}-${d.getUTCDate()}`];
  const weather = ["nắng đẹp", "nhiều mây", "mưa nhẹ", "nắng gắt", "gió mát", "mưa rào", "trong xanh"][Math.abs(dayIndex(game) * 7 + game.seed) % 7];
  return (
    <div className="mx-4 mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
      <span className="text-lg">{hour >= 6 && hour < 18 ? "☀️" : "🌙"}</span>
      <span className="min-w-0 basis-[calc(100%-2rem)] text-sm sm:basis-auto sm:flex-1">
        <b className="num">{String(hour).padStart(2, "0")}:00 · {["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][d.getUTCDay()]}, {d.getUTCDate()}/{d.getUTCMonth() + 1}/{d.getUTCFullYear()}</b>
        <span className="block text-xs text-[var(--dim)]">Mùa {season?.toLowerCase()} · {weather} ở {game.city}{hol ? ` · 🎉 ${hol}` : ""} · lịch game bắt đầu 01/01/2026</span>
      </span>
      {([[0, Pause, "Tạm dừng đồng hồ"], [1, Play, "Chạy 1x — 1 giờ game mỗi 2 giây"], [24, FastForward, "Tua nhanh — 1 ngày mỗi 2 giây"]] as const).map(([s, Icon, label]) => (
        <button key={s} type="button" aria-label={label} aria-pressed={speed === s} onClick={() => setSpeed(s)}
          className={`grid h-10 w-10 place-items-center rounded-full ${speed === s ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}><Icon size={16} /></button>
      ))}
      <button type="button" onClick={() => update(g => { g.clock ??= { day: 0, hour: 8 }; g.clock.day = Math.min(364, g.clock.day + 30); }, { silent: true })}
        className="min-h-10 rounded-full bg-white/8 px-3 text-xs font-bold">+30 ngày</button>
    </div>
  );
}

function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className="rise max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-safe sm:max-w-2xl sm:rounded-3xl">
        <button type="button" aria-label="Đóng" onClick={onClose} className="float-right grid h-9 w-9 place-items-center rounded-full bg-white/8"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}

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
function Stocks({ game, update }: { game: Game; update: UpdateFn }) {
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
              className={`rounded-xl px-2.5 py-2 text-left ${sel.id === t.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/6"}`}>
              <b className="block text-xs">{t.id}</b>
              <span className="num block text-[13px] font-bold">{p >= 1000 ? Math.round(p).toLocaleString("vi-VN") : p.toFixed(2)}</span>
              <span className={`num text-[11px] font-bold ${sel.id === t.id ? "" : chg >= 0 ? "text-emerald-400" : "text-red-400"}`}>{chg >= 0 ? "▲" : "▼"} {Math.abs(chg).toFixed(1)}%/tuần</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 rounded-2xl bg-[#0e1320] p-3">
        <b className="text-sm">{sel.name} <span className="font-normal text-[var(--dim)]">· {sel.sector}{sel.div ? ` · cổ tức ${(sel.div * 100).toFixed(1)}%/năm` : ""}</span></b>
        <svg viewBox="0 0 560 160" className="mt-1 w-full" role="img" aria-label={`Biểu đồ giá ${sel.id} một năm`}>
          {[0, 1, 2, 3].map(i => <line key={i} x1={0} x2={560} y1={20 + i * 40} y2={20 + i * 40} stroke="rgba(255,255,255,.08)" />)}
          <polyline points={pts} fill="none" stroke={up ? "#34d399" : "#f87171"} strokeWidth={2.5} />
          <polygon points={`0,160 ${pts} 560,160`} fill={up ? "rgba(52,211,153,.12)" : "rgba(248,113,113,.12)"} />
        </svg>
        <p className="num text-xs text-[var(--dim)]">1 năm · thấp {min.toFixed(2)} · cao {max.toFixed(2)} · nay <b className="text-white">{price.toFixed(2)} USD</b>{held ? ` · bạn giữ ${held.shares} @ ${held.avg.toFixed(2)} (${((price / held.avg - 1) * 100).toFixed(1)}%)` : ""}</p>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#0e1320] p-3">
          <b className="text-xs uppercase tracking-wider text-[var(--dim)]">Biểu đồ nến · MA</b>
          <svg viewBox="0 0 280 110" className="mt-1 w-full" role="img" aria-label={`Nến giá ${sel.id}`}>
            {series.filter((_, i) => i % 2 === 0).map((p, i, a) => {
              const o = a[Math.max(0, i - 1)] ?? p, hi = Math.max(o, p) * 1.008, lo = Math.min(o, p) * .992;
              const y = (v: number) => 104 - ((v - min * .98) / Math.max(.01, max * 1.02 - min * .98)) * 96;
              const x = 6 + i * 9, col = p >= o ? "#34d399" : "#f87171";
              return <g key={i}><line x1={x + 3} x2={x + 3} y1={y(hi)} y2={y(lo)} stroke={col} /><rect x={x} y={Math.min(y(o), y(p))} width={6} height={Math.max(2, Math.abs(y(p) - y(o)))} fill={col} /></g>;
            })}
          </svg>
          <p className="num text-[11px] text-[var(--dim)]">OHLC theo ngày game · khối lượng {(Math.abs(today * 7919) % 900 + 120)}k · P/E {(12 + Math.abs(today) % 22)} · spread 0,08%</p>
        </div>
        <div className="rounded-2xl bg-[#0e1320] p-3 text-[12px]">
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

const LISTINGS = [
  ["Căn hộ 1PN gần metro", 42, 85000, 4.6, "Chung cư, sổ hồng, phí quản lý thấp"],
  ["Căn hộ 2PN view sông", 68, 165000, 4.1, "Ban công đông nam, nội thất đầy đủ"],
  ["Căn hộ 3PN khu đô thị mới", 96, 240000, 3.7, "Trường học/bệnh viện trong khu"],
  ["Nhà phố hẻm xe hơi", 60, 310000, 3.2, "3 tầng, hoàn công, khu dân cư cũ"],
  ["Nhà mặt tiền kinh doanh", 80, 620000, 5.2, "Cho thuê mặt bằng được, thanh khoản cao"],
  ["Đất nền ngoại ô", 120, 95000, 0, "Chờ hạ tầng — rủi ro quy hoạch/thanh khoản"],
  ["Biệt thự compound", 220, 980000, 2.8, "Hồ bơi chung, an ninh 24/7, phí cao"],
  ["Homestay khu du lịch", 150, 280000, 7.5, "Mùa vụ mạnh, quản lý vận hành tốn công"],
] as const;
function RealEstate({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  return (
    <section className="mt-6">
      <h3 className="text-xl font-black">Sàn bất động sản · {game.city}</h3>
      <p className="text-xs text-[var(--dim)]">Listing mô phỏng theo thành phố đang sống: giá, diện tích, tỷ suất cho thuê, pháp lý. Mua cần cọc + vay thẩm định hoặc tiền mặt; cho thuê có trống phòng, bảo trì, thuế — không phải máy in tiền.</p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {LISTINGS.map(([name, m2, base, yld, note], i) => {
          const price = Math.round(base * (0.35 + c.cost) * Math.pow(1.04, Math.max(0, game.year - 2026)) * (1 + ((game.year * (i + 3)) % 11 - 5) / 60));
          const owned = game.assets.includes(`${name} — ${game.city}`);
          return (
            <article key={name} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              <img src={estateImg(i < 3 ? "Căn hộ" : "Nhà phố", i * 7 + 3)} alt={`Hình ${name}`} loading="lazy" className="h-32 w-full object-cover" />
              <div className="p-3.5">
                <b className="text-sm">{name}</b>
                <p className="num text-xs text-[var(--dim)]">{m2} m² · {game.city} · tỷ suất thuê ~{yld}%/năm · {note}</p>
                <p className="num pt-1 text-lg font-black text-[var(--coral)]">{moneyFmt(price, c)} <span className="text-[11px] font-bold text-[var(--dim)]">cọc 30% {moneyFmt(Math.round(price * .3), c)}</span></p>
                <div className="mt-2 flex gap-1.5">
                  {!owned ? <button type="button" className="min-h-11 flex-1 rounded-xl bg-white text-sm font-black text-black" onClick={() => update(g => {
                    if (g.age < 18) return "Chưa đủ tuổi đứng tên bất động sản.";
                    if (g.money >= price) { g.money -= price; }
                    else if (g.money >= price * .3 && (g.creditScore ?? 70) >= 55 && g.career) { g.money -= Math.round(price * .3); g.bank ??= { savings: 0, debt: 0, credit: 70, insured: false, license: false }; g.bank.debt += Math.round(price * .7); }
                    else return `Môi giới lắc đầu: cần tiền mặt ${moneyFmt(price, c)} hoặc cọc 30% + việc ổn định + điểm tín dụng ≥55 để ngân hàng thẩm định.`;
                    g.assets.push(`${name} — ${g.city}`);
                    const m = `Đàm phán, đặt cọc, công chứng và sang tên ${name.toLowerCase()} ở ${g.city} (${moneyFmt(price, c)}).`; log(g, m, "win"); return m;
                  }, { act: "estate-buy" })}>Đàm phán & mua</button>
                  : <>
                    <button type="button" className="min-h-11 flex-1 rounded-xl bg-[var(--teal)] text-sm font-black text-black" onClick={() => update(g => {
                      const key = `rent-${name}-${g.year}`;
                      if (g.flags.includes(key)) return "Đã thu tiền thuê căn này trong năm nay rồi — hợp đồng trả theo kỳ, sang năm mới thu tiếp.";
                      g.flags.push(key);
                      const rent = Math.round(price * yld / 100 * (Math.random() < .18 ? .35 : .92));
                      g.money += rent; const m = `Cho thuê ${name.toLowerCase()}: thu ròng ${moneyFmt(rent, c)} năm nay sau trống phòng/bảo trì/thuế.`; log(g, m); return m;
                    }, { act: "rent-collect" })}>Cho thuê</button>
                    <button type="button" className="min-h-11 flex-1 rounded-xl bg-white/9 text-sm font-bold" onClick={() => update(g => {
                      g.assets = g.assets.filter(a => a !== `${name} — ${g.city}`);
                      const gross = Math.round(price * .96);
                      const settle = Math.min(gross, g.bank?.debt ?? 0);
                      if (g.bank) g.bank.debt -= settle;
                      const sell = gross - settle; g.money += sell;
                      const m = `Bán ${name.toLowerCase()} được ${moneyFmt(sell, c)} sau phí môi giới, thuế và tất toán dư nợ thế chấp.`; log(g, m); return m;
                    }, { act: "estate-sell" })}>Bán</button>
                  </>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- thể thao ---------------- */
const SPORTS = [
  ["football", "Bóng đá", "Sân cỏ 7 người, đội phủi cuối tuần"], ["badminton", "Cầu lông", "Sân thảm, cầu lông vũ, đôi nam nữ"],
  ["tennis", "Tennis", "Sân cứng, giao bóng 180 km/h trong mơ"], ["swim", "Bơi lội", "Bể 50 m, 2 km mỗi buổi"],
  ["run", "Chạy bộ / marathon", "5K → 42,195 km"], ["martial", "Võ thuật", "BJJ, muay thai, đai và kỷ luật"],
  ["basketball", "Bóng rổ", "Sân ngoài trời, 3x3"], ["golf", "Golf", "18 lỗ, networking trên cỏ"],
  ["esports", "Esports", "Scrim, rank và giải cộng đồng"], ["chess", "Cờ vua", "Elo, khai cuộc và tàn cuộc"],
] as const;
function Sports({ game, update, onClose }: { game: Game; update: UpdateFn; onClose: () => void }) {
  const [sel, setSel] = useState<typeof SPORTS[number]>(SPORTS[0]);
  const skill = game.sportSkill?.[sel[0]] ?? 20;
  const train = () => {
    update(g => {
      g.sportSkill ??= {};
      const gain = ri(3, 7);
      g.sportSkill[sel[0]] = clamp((g.sportSkill[sel[0]] ?? 20) + gain);
      const injured = Math.random() < 0.07 && sel[0] !== "chess" && sel[0] !== "esports";
      applyFx(g, injured ? { health: -7, stress: 6 } : { health: 6, looks: 3, stress: -8, happy: 6, smart: sel[0] === "chess" ? 4 : 0 });
      const msg = injured
        ? `Tập ${sel[1]} quá hăng: căng cơ, nghỉ 3 tuần. Kỹ năng vẫn lên ${g.sportSkill[sel[0]]}.`
        : `Một mùa tập ${sel[1]} nghiêm túc — kỹ năng ${g.sportSkill[sel[0]]}/100. ${sel[2]}.`;
      log(g, msg); return msg;
    }, { act: "sport-train", cost: 1 });
    onClose();
  };
  const compete = () => {
    update(g => {
      g.sportSkill ??= {}; g.trophies ??= [];
      const s = g.sportSkill[sel[0]] ?? 20;
      const opp = ri(25, 85);
      const win = s + ri(-14, 14) + g.stats.health * 0.15 > opp;
      const level = s > 78 ? "quốc gia" : s > 58 ? "thành phố" : s > 38 ? "câu lạc bộ" : "phong trào";
      if (win) {
        const prize = s > 58 ? ri(800, 6000) : ri(50, 500);
        g.trophies.push(`${sel[1]} ${level} ${g.year}`);
        applyFx(g, { happy: 13, fame: s > 58 ? 8 : 3, money: prize, stress: -6, social: 5 });
        const msg = `VÔ ĐỊCH giải ${sel[1]} cấp ${level}! Cúp, huy chương và ${prize.toLocaleString("vi-VN")} USD tiền thưởng. ${s > 78 ? "Đội chuyên nghiệp bắt đầu gọi điện." : "Đồng đội nâng bạn lên."}`;
        log(g, msg, "year"); return msg;
      }
      applyFx(g, { happy: -6, stress: 7, health: 3 });
      g.sportSkill[sel[0]] = clamp(s + 3);
      const msg = `Thua sát nút ở giải ${sel[1]} cấp ${level} trước đối thủ mạnh hơn. Đau, nhưng bạn học được nhiều hơn cả mùa tập.`;
      log(g, msg); return msg;
    }, { act: "sport-compete", cost: 1 });
    onClose();
  };
  return (
    <div>
      <h3 className="text-xl font-black">Thể thao</h3>
      <p className="text-xs text-[var(--dim)]">Tập để lên kỹ năng, thi đấu theo cấp độ, sưu tập cúp. Kỹ năng 79+ mở đường chuyên nghiệp.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {SPORTS.map(s => (
          <button key={s[0]} type="button" aria-pressed={sel[0] === s[0]} onClick={() => setSel(s)}
            className={`min-h-10 rounded-full px-3 text-xs font-bold ${sel[0] === s[0] ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>
            {s[1]} <span className="num opacity-70">{game.sportSkill?.[s[0]] ?? 20}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-white/5 p-4">
        <b>{sel[1]}</b><p className="text-[13px] text-[var(--dim)]">{sel[2]}</p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[var(--teal)]" style={{ width: `${skill}%` }} />
        </div>
        <p className="num pt-1 text-xs text-[var(--dim)]">Kỹ năng {skill}/100 · cấp {skill > 78 ? "chuyên nghiệp" : skill > 58 ? "thành phố" : skill > 38 ? "câu lạc bộ" : "phong trào"}</p>
      </div>
      {!!game.trophies?.length && <p className="pt-3 text-sm">🏆 {game.trophies.join(" · ")}</p>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" disabled={game.actionsLeft <= 0} onClick={train} className="min-h-13 rounded-2xl bg-white font-bold text-black disabled:opacity-40">Tập luyện (1 lượt)</button>
        <button type="button" disabled={game.actionsLeft <= 0} onClick={compete} className="min-h-13 rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)] disabled:opacity-40">Thi đấu giải (1 lượt)</button>
      </div>
    </div>
  );
}

/* ---------------- mini-game chơi thật ---------------- */
const QUIZ: [string, string[], number][] = [
  ["Thủ đô của Úc là?", ["Sydney", "Canberra", "Melbourne", "Perth"], 1],
  ["Sông dài nhất thế giới?", ["Amazon", "Nile", "Mekong", "Dương Tử"], 1],
  ["Năm 2026, công nghệ nào đang thay đổi việc làm mạnh nhất?", ["Máy fax", "AI tạo sinh", "Đĩa mềm", "Điện tín"], 1],
  ["Lãi kép 8%/năm: tiền gấp đôi sau khoảng?", ["3 năm", "9 năm", "20 năm", "50 năm"], 1],
  ["Đỉnh núi cao nhất Việt Nam?", ["Bà Đen", "Fansipan", "Langbiang", "Chứa Chan"], 1],
  ["Một trận marathon dài bao nhiêu?", ["21 km", "42,195 km", "50 km", "100 km"], 1],
  ["Nước nào đông dân nhất 2026?", ["Trung Quốc", "Ấn Độ", "Mỹ", "Indonesia"], 1],
  ["Trong cờ vua, quân nào đi chéo?", ["Xe", "Tượng", "Mã", "Tốt"], 1],
];
function MiniGames({ game, update, onClose }: { game: Game; update: UpdateFn; onClose: () => void }) {
  const [tab, setTab] = useState<"quiz" | "fish" | "penalty" | "lottery">("quiz");
  const [qi, setQi] = useState(0); const [score, setScore] = useState(0);
  const [pos, setPos] = useState(0); const [fishing, setFishing] = useState(false);
  const raf = useRef(0);
  const [result, setResult] = useState("");
  const questions = useMemo(() => [...QUIZ].sort(() => 0.5 - ((game.seed + dayIndex(game)) % 10) / 10).slice(0, 5), []); // eslint-disable-line
  useEffect(() => {
    if (!fishing) return;
    let t0 = performance.now();
    const loop = (t: number) => { setPos(Math.abs(((t - t0) / 900) % 2 - 1)); raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [fishing]);
  const finishQuiz = (s: number) => {
    update(g => {
      applyFx(g, { smart: s * 2, happy: s >= 4 ? 10 : 3, fame: s === 5 ? 4 : 0, money: s === 5 ? 500 : 0 });
      const msg = `Quiz kiến thức: đúng ${s}/5.${s === 5 ? " Hoàn hảo — thưởng 500 USD và một tràng vỗ tay." : ""}`;
      log(g, msg); return msg;
    }, { act: "quiz", cost: 1 });
    onClose();
  };
  const q = questions[qi];
  return (
    <div>
      <h3 className="text-xl font-black">Trò chơi</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {([["quiz", "Quiz kiến thức"], ["fish", "Câu cá"], ["penalty", "Sút penalty"], ["lottery", "Xổ số 18+"]] as const)
          .filter(([id]) => id !== "lottery" || game.age >= 18).map(([id, t]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setResult(""); }}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${tab === id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>{t}</button>
          ))}
      </div>
      {tab === "quiz" && q && (
        <div className="mt-4">
          <p className="text-xs text-[var(--dim)]">Câu {qi + 1}/5 · đúng {score}</p>
          <b className="block py-2 text-lg">{q[0]}</b>
          <div className="grid gap-2 sm:grid-cols-2">
            {q[1].map((a, i) => (
              <button key={a} type="button" onClick={() => {
                const s = score + (i === q[2] ? 1 : 0);
                setScore(s);
                if (qi >= 4) finishQuiz(s); else setQi(qi + 1);
              }} className="min-h-12 rounded-2xl border border-[var(--border)] bg-white/5 px-4 text-left font-semibold">{a}</button>
            ))}
          </div>
        </div>
      )}
      {tab === "fish" && (
        <div className="mt-4">
          <p className="text-sm text-[var(--dim)]">Bờ hồ lúc hoàng hôn. Bấm <b>Giật cần</b> khi phao vào vùng xanh — càng giữa cá càng to.</p>
          <div className="relative mt-3 h-10 overflow-hidden rounded-full bg-gradient-to-r from-[#173a52] via-[#1d5a6e] to-[#173a52]">
            <div className="absolute inset-y-0 bg-emerald-400/45" style={{ left: "42%", width: "16%" }} />
            <div className="absolute inset-y-0 bg-emerald-300/70" style={{ left: "48%", width: "4%" }} />
            <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-xl" style={{ left: `${pos * 100}%` }}>🎣</span>
          </div>
          {result && <p className="pt-3 text-sm">{result}</p>}
          {!fishing
            ? <button type="button" onClick={() => { setFishing(true); setResult(""); }} className="mt-3 min-h-12 w-full rounded-2xl bg-white font-bold text-black">Quăng cần</button>
            : <button type="button" onClick={() => {
                setFishing(false);
                const d = Math.abs(pos - 0.5);
                const msg = d < 0.02 ? "CÁ TRẮM 6,2 KG! Cả bờ hồ xúm lại chụp ảnh." : d < 0.08 ? "Một con cá chép 2,4 kg — bữa tối nay sang rồi." : d < 0.2 ? "Cá rô nhỏ, bạn thả lại." : "Giật hụt. Cá cười bạn từ dưới nước.";
                setResult(msg);
                update(g => { applyFx(g, { happy: d < 0.08 ? 11 : 4, stress: -9, fame: d < 0.02 ? 3 : 0 }); log(g, `Câu cá: ${msg}`); }, { act: "fishing", cost: 1, silent: true });
              }} className="mt-3 min-h-12 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)]">Giật cần!</button>}
        </div>
      )}
      {tab === "penalty" && (
        <div className="mt-4">
          <p className="text-sm text-[var(--dim)]">Phút 90, chấm phạt đền. Chọn góc sút — thủ môn cũng đang đoán.</p>
          <div className="mx-auto mt-3 grid max-w-sm grid-cols-3 gap-1.5 rounded-2xl border-4 border-white/70 bg-[#1d4a2e] p-2">
            {["Góc cao trái", "Giữa cao", "Góc cao phải", "Góc thấp trái", "Giữa thấp", "Góc thấp phải"].map((t, i) => (
              <button key={t} type="button" aria-label={`Sút ${t}`} onClick={() => {
                const keeper = ri(0, 5);
                const goal = keeper !== i && Math.random() > 0.12;
                const msg = goal ? `VÀOOOO! Bóng găm vào ${t.toLowerCase()}, thủ môn đứng nhìn.` : keeper === i ? "Thủ môn đoán đúng góc, đẩy bóng ra!" : "Bóng bay qua xà. Cả sân ôm đầu.";
                setResult(msg);
                update(g => {
                  g.sportSkill ??= {}; g.sportSkill.football = clamp((g.sportSkill.football ?? 20) + (goal ? 3 : 1));
                  applyFx(g, { happy: goal ? 12 : -4, social: 4, health: 3 }); log(g, `Penalty: ${msg}`);
                }, { act: "penalty", cost: 1, silent: true });
              }} className="grid h-16 place-items-center rounded-lg bg-white/8 text-xl transition hover:bg-white/20">⚽</button>
            ))}
          </div>
          {result && <p className="pt-3 text-center text-sm font-semibold">{result}</p>}
        </div>
      )}
      {tab === "lottery" && (
        <div className="mt-4">
          <p className="text-sm text-[var(--dim)]">Vé 10 USD, giải độc đắc 2 triệu. Xác suất thật của game: gần như không — đúng như đời.</p>
          {result && <p className="pt-3 text-sm font-semibold">{result}</p>}
          <button type="button" onClick={() => {
            const r = Math.random();
            const win = r < 0.0008 ? 2000000 : r < 0.01 ? 5000 : r < 0.08 ? 120 : r < 0.22 ? 20 : 0;
            const msg = win >= 2000000 ? "ĐỘC ĐẮC 2 TRIỆU USD!!! Đời bạn rẽ sang trang khác ngay tối nay."
              : win ? `Trúng ${win.toLocaleString("vi-VN")} USD!` : "Không trúng. 10 USD mua một buổi tối mơ mộng.";
            setResult(msg);
            update(g => { applyFx(g, { moneyExact: win - 10, happy: win ? 14 : -1, fame: win >= 2000000 ? 15 : 0 }); log(g, `Xổ số: ${msg}`, win >= 5000 ? "year" : "life"); }, { act: "lottery", silent: true });
          }} className="mt-3 min-h-12 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)]">Mua 1 vé (10 USD)</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- đời thực ---------------- */
function LifeAdmin({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const b = game.bank ?? { savings: 0, debt: 0, credit: 680, insured: false, license: false };
  const row = (t: string, d: string, btn: string, fn: (g: Game) => string | void, disabled = false, cost = 0) => (
    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3.5">
      <span className="min-w-0 flex-1"><b className="block text-sm">{t}</b><span className="text-xs text-[var(--dim)]">{d}</span></span>
      <button type="button" disabled={disabled} onClick={() => update(g => { g.bank ??= { ...b }; return fn(g); }, { ...(cost ? { cost } : undefined), act: "bank-action" })}
        className="min-h-10 shrink-0 rounded-full bg-white px-3.5 text-xs font-bold text-black disabled:opacity-35">{btn}</button>
    </div>
  );
  return (
    <div>
      <h3 className="text-xl font-black">Ngân hàng & đời thực</h3>
      <p className="num text-xs text-[var(--dim)]">Tiết kiệm {moneyFmt(b.savings, c)} (lãi 4,5%/năm) · Nợ {moneyFmt(b.debt, c)} · Điểm tín dụng {b.credit} · {b.insured ? "Có bảo hiểm y tế+xe+nhà" : "Chưa bảo hiểm"} · {b.license ? "Có bằng lái" : "Chưa có bằng lái"}</p>
      <div className="mt-3 grid gap-2">
        {row("Gửi tiết kiệm", "Chuyển 20% tiền mặt vào sổ tiết kiệm", "Gửi", g => {
          const amt = Math.max(0, Math.round(g.money * 0.2));
          if (!amt) return "Chưa có tiền mặt để gửi.";
          g.money -= amt; g.bank!.savings += amt; g.bank!.credit = Math.max(300, Math.min(850, g.bank!.credit + 6));
          return `Gửi ${moneyFmt(amt, c)} tiết kiệm. Quỹ dự phòng dày lên.`;
        })}
        {row("Rút tiết kiệm", "Rút toàn bộ về tiền mặt", "Rút", g => {
          if (!g.bank!.savings) return "Sổ trống.";
          g.money += g.bank!.savings; const a = g.bank!.savings; g.bank!.savings = 0;
          return `Rút ${moneyFmt(a, c)}.`;
        })}
        {row("Vay tín chấp", `Tối đa theo điểm tín dụng ${b.credit} · lãi 11%/năm`, "Vay", g => {
          const cap = Math.round(Math.max(0, (g.bank!.credit - 550) * 60) + (g.career ? 8000 : 0));
          const amt = cap - (g.bank!.debt ?? 0);
          if (amt <= 200) return `Hạn mức tín chấp đã dùng hết (nợ ${moneyFmt(g.bank!.debt, c)} / trần ${moneyFmt(cap, c)}). Trả nợ đúng hạn để mở lại hạn mức và hồi điểm tín dụng.`;
          g.money += amt; g.bank!.debt += amt; g.bank!.credit = Math.max(300, Math.min(850, g.bank!.credit - 18));
          return `Vay ${moneyFmt(amt, c)}. Nhớ: lãi không ngủ bao giờ.`;
        }, game.age < 18)}
        {row("Trả nợ", "Trả tối đa có thể, điểm tín dụng hồi phục", "Trả", g => {
          const pay = Math.min(g.bank!.debt, Math.max(0, g.money));
          if (!pay) return "Không có nợ hoặc không có tiền.";
          g.money -= pay; g.bank!.debt -= pay; g.bank!.credit = Math.max(300, Math.min(850, g.bank!.credit + 22));
          return `Trả ${moneyFmt(pay, c)} nợ. Điểm tín dụng ${g.bank!.credit}.`;
        })}
        {row("Bảo hiểm trọn gói", "Y tế + xe + nhà, phí 1.800 USD/năm, biến cố đỡ đau", b.insured ? "Đã có" : "Mua", g => {
          if (g.money < 1800) return "Chưa đủ phí bảo hiểm.";
          g.money -= 1800; g.bank!.insured = true;
          return "Đã có bảo hiểm y tế, xe và nhà. Ngủ ngon hơn hẳn.";
        }, b.insured || game.age < 18)}
        {row("Thi bằng lái", "Lý thuyết + thực hành sa hình", b.license ? "Đã có" : "Thi", g => {
          const pass = Math.random() < 0.45 + g.stats.smart / 250;
          if (pass) { g.bank!.license = true; applyFx(g, { happy: 10 }); const m = "Đậu bằng lái! Tấm thẻ nhỏ, tự do lớn."; log(g, m); return m; }
          applyFx(g, { stress: 6, money: -180 });
          return "Trượt sa hình ở bài ghép dọc. Đăng ký thi lại sau.";
        }, b.license || game.age < 18, 1)}
        {row("Khám sức khỏe tổng quát", "Xét nghiệm, siêu âm, tư vấn bác sĩ", "Khám", g => {
          const cost = g.bank!.insured ? 60 : 420;
          applyFx(g, { money: -cost, health: 6, stress: -5 });
          const m = g.stats.health < 45 ? "Bác sĩ cảnh báo: cần thay đổi lối sống ngay, kê đơn và lịch tái khám." : "Kết quả tốt. Bác sĩ khen và dặn ngủ đủ.";
          log(g, m); return m;
        }, false, 1)}
        {row(game.pet ? `Chăm ${game.pet.name}` : "Nhận nuôi thú cưng",
          game.pet ? `${game.pet.kind} · gắn bó ${game.pet.bond}/100` : "Chó/mèo từ trạm cứu hộ",
          game.pet ? "Chơi cùng" : "Nhận nuôi", g => {
            if (g.pet) { g.pet.bond = clamp(g.pet.bond + 12); applyFx(g, { happy: 10, stress: -10 }); return `Một buổi chiều với ${g.pet.name}. Liều thuốc tinh thần tốt nhất, không cần đơn.`; }
            const kind = Math.random() < 0.5 ? "Chó Corgi" : "Mèo Anh lông ngắn";
            g.pet = { name: ["Mochi", "Bơ", "Nắng", "Đậu", "Miu"][ri(0, 4)]!, kind, age: 0, bond: 55 };
            applyFx(g, { happy: 14, money: -350 });
            const m = `Bạn nhận nuôi ${kind} và đặt tên ${g.pet.name}. Nhà từ nay có thêm một trái tim.`;
            log(g, m, "year"); return m;
          }, game.age < 8, 1)}
        {row("Từ thiện", "Quyên góp 2% tiền mặt cho trẻ em vùng xa", "Quyên góp", g => {
          const amt = Math.max(20, Math.round(g.money * 0.02));
          if (g.money < amt) return "Chưa đủ tiền.";
          applyFx(g, { money: -amt, happy: 9, fame: 3, social: 4 });
          const m = `Quyên góp ${moneyFmt(amt, c)}. Một lớp học vùng cao có thêm sách và máy tính.`;
          log(g, m); return m;
        })}
        {row("Đăng nội dung creator", "Video về đời sống của bạn — có thể viral", "Đăng", g => {
          const viral = Math.random() < 0.12 + g.stats.fame / 400;
          if (viral) { applyFx(g, { fame: 12, money: ri(800, 9000), happy: 12, social: 6 }); const m = "Video VIRAL! Triệu lượt xem, nhãn hàng nhắn tin, người lạ nhận ra bạn ở quán cafe."; log(g, m, "year"); return m; }
          applyFx(g, { fame: 2, happy: 4 });
          return "Video được vài nghìn lượt xem. Khán giả trung thành tăng chậm mà chắc.";
        }, game.age < 13, 1)}
      </div>
    </div>
  );
}

export function Activities({ game, update }: { game: Game; update: UpdateFn }) {
  const [open, setOpen] = useState<"stocks" | "sports" | "games" | "life" | "story" | null>(null);
  const cards = [
    ["stocks", ChartCandlestick, "Cổ phiếu & đầu tư", "10 mã, biểu đồ, cổ tức, danh mục thật", game.age >= 18],
    ["sports", Trophy, "Thể thao", "10 môn, kỹ năng, giải đấu, cúp", game.age >= 5],
    ["games", Gamepad2, "Trò chơi", "Quiz, câu cá, penalty, xổ số", game.age >= 5],
    ["life", Landmark, "Ngân hàng & đời thực", "Tiết kiệm, tín dụng, bảo hiểm, bằng lái, thú cưng", true],
    ["story", HeartHandshake, "Chương đời & ký ức", "Trait tích lũy, ký ức NPC, bước ngoặt của riêng bạn", true],
  ] as const;
  const CARD_IMG: Record<string, string> = {
    stocks: LIVE["boardroom-skyline"]!, sports: LIVE["stadium-match"]!, games: LIVE["arcade-racing"]!,
    life: LIVE["hotel-lobby"]!, story: LIVE["garden-birthday"]!,
  };
  return (
    <div className="px-4 pt-5">
      <h2 className="flex items-center gap-2 font-black"><HeartHandshake size={18} className="text-[var(--accent)]" /> Hoạt động</h2>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.filter(x => x[4]).map(([id, Icon, t, d]) => (
          <button key={id} type="button" onClick={() => setOpen(id)}
            className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left transition active:scale-[.98]">
            <span className="relative block">
              <img src={CARD_IMG[id]} alt="" loading="lazy" className="h-24 w-full object-cover sm:h-28" />
              <span className="absolute bottom-2 left-2 grid h-9 w-9 place-items-center rounded-xl bg-black/55 text-[var(--accent)] backdrop-blur"><Icon size={17} /></span>
            </span>
            <span className="block p-3.5">
              <b className="block text-sm leading-tight">{t}</b>
              <span className="text-xs text-[var(--dim)]">{d}</span>
            </span>
          </button>
        ))}
      </div>
      {open && (
        <Sheet onClose={() => setOpen(null)}>
          {open === "stocks" && <Stocks game={game} update={update} />}
          {open === "sports" && <Sports game={game} update={update} onClose={() => setOpen(null)} />}
          {open === "games" && <MiniGames game={game} update={update} onClose={() => setOpen(null)} />}
          {open === "life" && <LifeAdmin game={game} update={update} />}
          {open === "story" && <LifeChapters game={game} />}
        </Sheet>
      )}
    </div>
  );
}

function LifeChapters({ game }: { game: Game }) {
  const traits = earnedTraits(game);
  const chapters: [string, number, number][] = [["Tuổi thơ", 0, 12], ["Thiếu niên", 13, 17], ["Vào đời", 18, 29], ["Dựng xây", 30, 44], ["Chín muồi", 45, 59], ["Di sản", 60, 200]];
  return (
    <div>
      <h3 className="text-xl font-black">Câu chuyện của riêng {game.name}</h3>
      <p className="text-xs text-[var(--dim)]">Không phải bảng chỉ số — là những gì đã thật sự xảy ra, ai đã nhớ, và bạn đang trở thành ai.</p>
      {!!traits.length && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {traits.map(t => (
            <div key={t.habit} className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/8 p-3">
              <b className="text-sm">{t.name}</b>
              <p className="text-xs text-[var(--dim)]">{t.desc} · hình thành từ {t.n} lựa chọn</p>
            </div>
          ))}
        </div>
      )}
      {!!game.memories?.length && (
        <>
          <h4 className="mt-4 font-black">Ký ức người khác giữ về bạn</h4>
          <div className="mt-2 grid gap-1.5">
            {[...game.memories].reverse().slice(0, 14).map(m => (
              <p key={m.id} className="rounded-xl bg-white/5 px-3 py-2 text-[13px]">
                <b>{m.who}</b> · {m.year} — {m.what}
                <span className="text-[var(--dim)]"> · {m.emotion}{m.resolved ? " · đã khép lại" : m.kind === "promise" || m.kind === "broken" || m.kind === "debt" ? " · chưa khép" : ""}</span>
              </p>
            ))}
          </div>
        </>
      )}
      {chapters.filter(([, a]) => game.age >= a).map(([name, a, b]) => {
        const rows = game.log.filter(l => l.age >= a && l.age <= b && (l.kind === "year" || l.kind === "love")).slice(0, 5);
        return (
          <div key={name} className="mt-4">
            <h4 className="font-black">Chương: {name} <span className="text-xs font-semibold text-[var(--dim)]">{a}–{Math.min(b, game.age)} tuổi</span></h4>
            {rows.length ? rows.map((l, i) => <p key={i} className="pt-1 text-[13px] leading-relaxed text-[#d3d9e8]"><b className="num text-[var(--accent)]">{l.year}</b> · {l.text}</p>)
              : <p className="pt-1 text-[13px] text-[var(--dim)]">Những ngày bình thường — phông nền để biến cố có ý nghĩa.</p>}
          </div>
        );
      })}
    </div>
  );
}
