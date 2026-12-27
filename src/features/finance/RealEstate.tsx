import { estateImg } from "@/features/property/Estates";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import type { Game, UpdateFn } from "@/game/types";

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

export function RealEstate({ game, update }: { game: Game; update: UpdateFn }) {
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
                  {!owned ? <button type="button" className="min-h-11 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface2)] text-sm font-black text-[var(--text)]" onClick={() => update(g => {
                    if (g.age < 18) return "Chưa đủ tuổi đứng tên bất động sản.";
                    if (g.money >= price) { g.money -= price; }
                    else if (g.money >= price * .3 && (g.creditScore ?? 70) >= 55 && g.career) { g.money -= Math.round(price * .3); g.bank ??= { savings: 0, debt: 0, credit: 70, insured: false, license: false }; g.bank.debt += Math.round(price * .7); }
                    else return `Môi giới lắc đầu: cần tiền mặt ${moneyFmt(price, c)} hoặc cọc 30% + việc ổn định + điểm tín dụng ≥55 để ngân hàng thẩm định.`;
                    g.assets.push(`${name} — ${g.city}`);
                    const m = `Đàm phán, đặt cọc, công chứng và sang tên ${name.toLowerCase()} ở ${g.city} (${moneyFmt(price, c)}).`; log(g, m, "win"); return m;
                  }, { act: "estate-buy" })}>Đàm phán & mua</button>
                  : <>
                    <button type="button" className="min-h-11 flex-1 rounded-xl bg-[var(--teal)] text-sm font-black text-[var(--on-teal)]" onClick={() => update(g => {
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
