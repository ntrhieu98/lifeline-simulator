import { useMemo, useState } from "react";
import { PiggyBank } from "lucide-react";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { oncePer } from "@/game/save";
import { applyFx } from "@/game/stats";
import type { Game } from "@/game/types";
import { Choice, Sheet } from "./playParts";

export function Invest({ game, finish, onClose }: { game: Game; finish: (ok: boolean, fn: (g: Game) => string) => void; onClose: () => void }) {
  const [pct, setPct] = useState(30);
  const [revealed, setRevealed] = useState(false);
  const alreadyInvested = game.flags.includes(`invest-${game.year}`);
  const series = useMemo(() => {
    let s = Math.abs(game.seed * 31 + game.year * 977) % 2147483647;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const drift = (rnd() - 0.42) * 2.2;
    let v = 100;
    return Array.from({ length: 36 }, (_, i) => {
      v = Math.max(38, v + drift + (rnd() - 0.5) * 11 + (i === 26 ? (rnd() > 0.5 ? 16 : -18) : 0));
      return v;
    });
  }, [game.seed, game.year]);
  const visible = revealed ? series : series.slice(0, 22);
  const min = Math.min(...series) - 6, max = Math.max(...series) + 6;
  const pts = visible.map((v, i) => `${(i / 35) * 340 + 6},${128 - ((v - min) / (max - min)) * 112}`).join(" ");
  const change = (series[35]! / series[21]! - 1);
  const c = countryOf(game.country);
  const amount = Math.round(Math.max(0, game.money) * pct / 100);

  const place = (mode: "safe" | "hold" | "leverage" | "short") => {
    if (alreadyInvested || revealed) return;
    setRevealed(true);
    setTimeout(() => finish(
      mode === "short" ? change < 0 : mode === "safe" ? true : change > 0,
      g => {
        if (!oncePer(g, `invest-${g.year}`)) return "Năm nay bạn đã đặt lệnh trên sàn đầu tư rồi.";
        const mult = mode === "safe" ? 0.07 : mode === "hold" ? change : mode === "leverage" ? change * 2.4 - 0.04 : -change * 1.4;
        const gain = Math.round(amount * mult);
        applyFx(g, { moneyExact: gain, stress: gain < 0 ? 13 : 3, happy: gain > 0 ? 8 : -7, smart: 2 });
        return `Thị trường ${change >= 0 ? "tăng" : "giảm"} ${Math.abs(Math.round(change * 100))}% sau điểm bạn vào lệnh. ` +
          (gain >= 0 ? `Bạn lời ${moneyFmt(gain, c)}. Kỷ luật hay may mắn — tài khoản không phân biệt, nhưng bạn nên.` : `Bạn lỗ ${moneyFmt(-gain, c)}. Biểu đồ không nợ ai một lời xin lỗi.`);
      }), 1100);
  };

  return (
    <Sheet onClose={onClose}>
      <div className="p-5">
        <h2 className="text-2xl font-black">Sàn đầu tư {game.year}</h2>
        <p className="text-sm text-[var(--dim)]">Chỉ số công nghệ/AI đến hôm nay. Phần còn lại của năm chưa ai biết — kể cả người bán khóa học.</p>
        <div className="mt-3 rounded-3xl bg-[var(--bg)] p-3">
          <svg viewBox="0 0 352 140" className="w-full" role="img" aria-label="Biểu đồ chỉ số thị trường">
            {[20, 55, 90, 125].map(y => <line key={y} x1="0" x2="352" y1={y} y2={y} stroke="#ffffff14" />)}
            <polyline points={pts} fill="none" stroke={series[21]! >= series[0]! ? "var(--teal)" : "var(--coral)"} strokeWidth="2.6" strokeLinejoin="round" />
            {!revealed && <line x1={(21 / 35) * 340 + 6} x2={(21 / 35) * 340 + 6} y1="6" y2="134" stroke="var(--accent)" strokeDasharray="4 4" />}
          </svg>
          <p className="num flex justify-between text-xs text-[var(--dim)]">
            <span>Đầu năm 100</span><span className="font-bold text-[var(--accent)]">Hôm nay {Math.round(series[21]!)}</span>
            <span>{revealed ? `Cuối năm ${Math.round(series[35]!)}` : "Cuối năm ?"}</span>
          </p>
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm">
          <PiggyBank size={16} className="shrink-0 text-[var(--accent)]" />
          <span className="w-28 shrink-0">Đặt {pct}% tiền</span>
          <input aria-label="Phần trăm tiền đầu tư" type="range" min={5} max={80} step={5} value={pct} onChange={e => setPct(+e.target.value)} className="min-w-0 flex-1" />
          <b className="num shrink-0">{moneyFmt(amount, c)}</b>
        </label>
        {alreadyInvested
          ? <p className="mt-4 rounded-2xl bg-white/5 p-3 text-sm text-[var(--dim)]">Năm {game.year} bạn đã đặt lệnh rồi — sàn chỉ mở 1 kỳ đầu tư mỗi năm để tránh xem trước kết quả.</p>
          : (
            <div className="mt-4 space-y-2">
              <Choice t="Quỹ an toàn + trái phiếu" d="Lãi nhỏ, ngủ ngon" onClick={() => place("safe")} />
              <Choice t="Mua và giữ chỉ số" d="Theo thị trường, không đòn bẩy" onClick={() => place("hold")} hot />
              <Choice t="Đòn bẩy x2,4 vào AI" d="Đúng thì đổi đời, sai thì cháy" onClick={() => place("leverage")} />
              <Choice t="Bán khống — bong bóng sắp vỡ" d="Chống lại cả thị trường" onClick={() => place("short")} />
            </div>
          )}
        {game.money <= 0 && <p className="pt-3 text-sm font-semibold text-[var(--coral)]">Bạn đang âm tiền — sàn vẫn cho xem, nhưng không có gì để đặt.</p>}
      </div>
    </Sheet>
  );
}
