import { finances } from "@/game/business";
import { stake } from "@/game/monthlyBudget";
import { Budget } from "./Budget";
import { useState } from "react";
import { diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { livingOf, moneyFmt, salaryOf } from "@/game/money";
import { ri } from "@/game/random";
import { applyFx, clamp, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CATALOG, itemModel } from "./catalog";
import { Model3D, Specs } from "./detailParts";
import { DetailPlaces } from "./DetailSheet";
import { HOMES } from "./homes";

/* ---------------- Tài sản chi tiết: hình/model, công dụng, hành động ---------------- */
const USE_OF: Record<string, { use: string; fx: Record<string, number>; action: string; msg: string }> = {
  laptop: { use: "Học, làm việc, freelance, stream, game, chạy AI tại máy", action: "Làm freelance / học sâu", fx: { smart: 4, money: 650, stress: 5 }, msg: "Một quý cày trên máy của mình: kỹ năng lên, khách freelance trả đúng hẹn." },
  phone: { use: "Creator/mạng xã hội, chụp ảnh, dating, ngân hàng, bản đồ", action: "Sản xuất nội dung", fx: { fame: 5, social: 5, money: 280 }, msg: "Bộ ảnh/video mới lên sóng, người theo dõi tăng thật." },
  car: { use: "Đi lại, road trip, chạy dịch vụ, đưa đón gia đình (cần bằng lái)", action: "Road trip / chạy dịch vụ", fx: { happy: 8, money: 420, stress: -5 }, msg: "Đường dài, nhạc lớn, và vài cuốc dịch vụ bù tiền xăng." },
  motorbike: { use: "Đi phố, shipper, phượt ngắn (cần bằng lái)", action: "Chạy shipper / đi phượt", fx: { money: 380, happy: 6, health: -2 }, msg: "Thành phố nhỏ lại trên hai bánh." },
};

const LEGACY_USE: Record<string, string> = {
  "Laptop xịn": "Học, freelance, stream, AI — nâng cấp lên model chi tiết ở Cửa hàng điện máy",
  "Xe máy": "Đi lại, shipper, phượt — cần bằng lái",
  "Thú cưng": "Bạn đồng hành: giảm stress, tăng hạnh phúc, storylet gia đình",
  "Đồng hồ đẹp": "Danh tiếng, ấn tượng phòng họp, quà tặng, giữ giá",
  "Ô tô": "Đi lại, dịch vụ, road trip — cần bằng lái, bảo hiểm, bảo dưỡng",
  "Căn hộ của mình": "Ở, cho thuê, làm studio/gym tại nhà, thế chấp",
  "Nhà phố": "Ở nhiều thế hệ, cho thuê mặt bằng, di sản gia phả",
};

export function AssetsTab({ game, update, setNotice, goTab }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab?: (t: string) => void }) {
  const [openId, setOpenId] = useState("");
  const [q, setQ] = useState("");
  const c = countryOf(game.country);
  const inv = (game.inventory ?? []).filter(i => i.name.toLowerCase().includes(q.toLowerCase()));
  const home = HOMES.find(h => h.id === game.home?.id);
  const itemValue = (i: NonNullable<Game["inventory"]>[number]) => Math.round(i.price * Math.pow(0.86, Math.max(0, game.year - i.year)) * i.condition / 100);
  const invValue = (game.inventory ?? []).reduce((a, i) => a + itemValue(i), 0);
  const portValue = Object.values(game.portfolio ?? {}).reduce((a, p) => a + p.shares * p.avg, 0);
  const propValue = (game.properties ?? []).reduce((a, p) => a + p.price * Math.pow(1.04, Math.max(0, game.year - p.boughtYear)) * (p.condition / 100) - (p.loan ?? 0), 0);
  const homeFactor = 0.35 + c.cost * 0.95;
  const homeEquity = home && game.home && !game.home.rented && home.price
    ? Math.round(home.price * homeFactor * Math.pow(1.045, Math.max(0, game.year - game.home.boughtYear)) * (game.home.condition / 100) * 0.55) : 0;
  const savings = game.bank?.savings ?? 0;
  const debt = game.bank?.debt ?? 0;
  const businessValue = game.business ? finances(game.business).sale : 0;
  const ventureValue = game.venture ? stake : 0;
  const netWorth = businessValue + ventureValue + game.money + savings + invValue + portValue + propValue + homeEquity - debt;
  const allocAll: [string, number, string][] = [
    ["Tiền mặt + tiết kiệm", game.money + savings, "var(--accent)"],
    ["Doanh nghiệp (thanh lý)", businessValue, "var(--teal)"],
    ["Góp vốn (giá vốn)", ventureValue, "var(--plum)"],
    ["Vật phẩm", invValue, "var(--teal)"],
    ["Cổ phiếu (giá vốn)", portValue, "var(--sky)"],
    ["Bất động sản (sau vay)", Math.max(0, propValue), "var(--plum)"],
    ["Vốn nhà ở", homeEquity, "var(--rose)"],
  ];
  const alloc = allocAll.filter(([, v]) => v > 0);
  const allocTotal = alloc.reduce((a, [, v]) => a + v, 0);
  const netPay = game.age >= 18 && game.career ? Math.round(salaryOf(game) / 12 * (1 - diffOf(game).tax)) : 0;
  const rentIn = Math.round((game.properties ?? []).filter(p => p.tenant).reduce((a, p) => a + p.rentYr, 0) / 12);
  const livingMo = game.age >= 18 ? Math.round(livingOf(game) / 12) : 0;
  const cashflow = netPay + rentIn - livingMo;
  const emergencyMo = livingMo > 0 ? (game.money + savings) / livingMo : 0;
  const alerts = (game.inventory ?? []).filter(i => i.condition < 45 || (i.battery !== undefined && i.battery < 55));
  const depreciateYr = Math.round(invValue * 0.14);
  const starter: [string, string, string][] = game.age < 18
    ? [["Học kỹ năng từ nhỏ", "Kỹ năng là tài sản không khấu hao — mở Kỹ năng", "kynang"], ["Xem trường & học bổng", "Học vấn quyết định lương cả đời", "kynang"]]
    : emergencyMo < 3
      ? [["Dựng quỹ khẩn cấp 3–6 tháng", `Hiện đủ ${emergencyMo.toFixed(1)} tháng sinh hoạt — gửi tiết kiệm ở Tài chính`, "hoatdong"], ["Tăng thu nhập bằng kỹ năng", "Dạy kèm/freelance khi kỹ năng ≥45", "kynang"], ["Mua công cụ làm việc trước đồ chơi", "Laptop tốt trả lại bằng thu nhập", "shopping"]]
      : [["Đa dạng hóa: cổ phiếu/BĐS", "Tiền mặt để yên thì lạm phát ăn mòn", "hoatdong"], ["Bất động sản cho thuê", "Dòng tiền tháng thay vì chỉ lương", "bds"], ["Bảo hiểm & giấy tờ", "Một biến cố không xóa sạch tài sản", "giayto"]];
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Tài sản</h2>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {([["Tiền mặt", moneyFmt(game.money, c)], ["Tài sản ròng ước tính", moneyFmt(Math.round(netWorth), c)], ["Nợ ngân hàng", debt ? `−${moneyFmt(debt, c)}` : "Không nợ"], ["Vật phẩm chi tiết", String((game.inventory ?? []).length)]] as const).map(([l, v]) => (
          <div key={l} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
            <p className="text-[11px] text-[var(--dim)]">{l}</p><b className="num text-[15px]">{v}</b>
          </div>))}
      </div>
      <Budget game={game} update={update} more={() => goTab?.("hoatdong")} />
      <section className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Bảng cân đối tài sản">
        <b>Bảng cân đối của bạn</b>
        {allocTotal > 0 ? (
          <>
            <div className="mt-2.5 flex h-3 overflow-hidden rounded-full bg-white/8" aria-hidden>
              {alloc.map(([l, v, col]) => <span key={l} style={{ width: `${Math.max(1.5, v / allocTotal * 100)}%`, background: col }} />)}
            </div>
            <div className="num mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--dim)]">
              {alloc.map(([l, v, col]) => <span key={l}><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: col }} />{l} <b className="text-[var(--text)]">{moneyFmt(Math.round(v), c)}</b> ({Math.round(v / allocTotal * 100)}%)</span>)}
              {debt > 0 && <span className="text-[var(--coral)]">Nợ −{moneyFmt(debt, c)} đã trừ vào tài sản ròng</span>}
            </div>
          </>
        ) : <p className="pt-1.5 text-sm text-[var(--dim)]">Chưa có tài sản tích lũy — bảng cân đối bắt đầu từ đồng đầu tiên để dành được.</p>}
        {game.age >= 18 && (
          <p className="num pt-2.5 text-sm">
            Dòng tiền tháng ước tính: lương thực nhận <b className="text-[var(--teal)]">+{moneyFmt(netPay, c)}</b>
            {rentIn > 0 && <> · thuê nhà thu <b className="text-[var(--teal)]">+{moneyFmt(rentIn, c)}</b></>}
            {" "}· sinh hoạt/thuê nhà <b className="text-[var(--coral)]">−{moneyFmt(livingMo, c)}</b>
            {" "}= <b className={cashflow >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}>{cashflow >= 0 ? "+" : "−"}{moneyFmt(Math.abs(cashflow), c)}/tháng</b>
            <span className="block pt-0.5 text-xs text-[var(--dim)]">Quỹ khẩn cấp: tiền mặt + tiết kiệm đủ <b className={emergencyMo >= 3 ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{emergencyMo.toFixed(1)} tháng</b> sinh hoạt (mốc an toàn 3–6 tháng){depreciateYr > 0 ? ` · vật phẩm khấu hao ~${moneyFmt(depreciateYr, c)}/năm nếu không bảo dưỡng` : ""}.</span>
          </p>
        )}
        {!!alerts.length && <p className="pt-2 text-sm text-[var(--accent)]">⚠ Cần chăm sóc: {alerts.map(i => `${i.name} (tình trạng ${i.condition}%${i.battery !== undefined ? `, pin ${i.battery}%` : ""})`).join(" · ")} — bảo dưỡng rẻ hơn thay mới.</p>}
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {starter.map(([t, d, tab]) => (
            <button key={t} type="button" onClick={() => goTab?.(tab)} className="rounded-2xl bg-white/[.05] p-3 text-left transition active:scale-[.98]">
              <b className="block text-[13px] leading-tight">{t}</b>
              <span className="text-xs text-[var(--dim)]">{d}</span>
            </button>
          ))}
        </div>
      </section>
      <input aria-label="Tìm tài sản" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm laptop, xe, điện thoại…"
        className="mt-3 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm" />

      {home && (
        <section className="mt-3 rounded-3xl border border-[var(--teal)]/40 bg-[var(--teal)]/7 p-4">
          <b>{home.name} · {game.city}</b>
          <p className="text-sm text-[var(--soft)]">{home.floors} tầng · {home.area} m² · {home.beds} phòng ngủ · {home.baths} phòng tắm · hướng {home.facing} · tình trạng {game.home?.condition}% · {game.home?.rented ? `thuê ${moneyFmt(home.rent, c)}/tháng` : "sở hữu"}</p>
          <p className="pt-1 text-xs text-[var(--dim)]">Dùng để: ở, tiếp khách, studio/gym tại nhà, cho thuê, thế chấp, di sản. Xem dollhouse/floor plan ở “Nhà của tôi” bên dưới.</p>
          {!game.home?.rented && <button type="button" className="mt-2 min-h-10 rounded-xl bg-white/10 px-3.5 text-sm font-bold"
            onClick={() => update(g => { applyFx(g, { moneyExact: home.rent * 6, stress: 4 }); const m = `Cho thuê một phần ${home.name.toLowerCase()} nửa năm: +${moneyFmt(home.rent * 6, c)}.`; log(g, m); return m; }, { act: "home-rent-part", cost: 1 })}>
            Cho thuê nửa năm</button>}
        </section>
      )}

      <h3 className="mb-2 mt-5 font-black">Đang sở hữu — model, thông số, công dụng</h3>
      {!inv.length && (
        <div className="rounded-3xl bg-[var(--surface)] p-4">
          <b>{q ? `Không thấy “${q}” trong tài sản của bạn.` : "Chưa có vật phẩm chi tiết — và đó không phải là trống rỗng."}</b>
          <p className="pt-1 text-sm text-[var(--dim)]">{q ? "Thử tên khác, hoặc mua mới ở Shopping." : "Tài sản đầu tiên nên là công cụ kiếm tiền (laptop, xe đi làm, kỹ năng) trước đồ thể hiện. Mỗi món mua ở cửa hàng bên dưới có hình painted riêng, thông số, khấu hao theo năm, bảo dưỡng, cho thuê và bán lại thật."}</p>
          {goTab && <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => goTab("shopping")} className="min-h-11 rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[var(--on-accent)]">Mở Shopping</button>
            <button type="button" onClick={() => goTab("bds")} className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold">Bất động sản</button>
            <button type="button" onClick={() => goTab("hoatdong")} className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold">Tiết kiệm & đầu tư</button>
          </div>}
        </div>
      )}
      <div className="space-y-3">
        {inv.map(o => {
          const cat = CATALOG.find(x => x.id === o.catalogId);
          const use = USE_OF[o.kind] ?? USE_OF.phone!;
          const ageY = Math.max(0, game.year - o.year);
          const value = Math.round(o.price * Math.pow(0.86, ageY) * o.condition / 100);
          const open = openId === o.id;
          return (
            <article key={o.id} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              {open && cat
                ? <Model3D label={`Model 3D ${o.name}`} build={() => itemModel(cat, o.plate ?? "51K-202.68")} height={280}
                    dist={o.kind === "car" ? 5.2 : o.kind === "motorbike" ? 3.4 : 2.6} targetY={0.45} deps={[o.id]} />
                : <button type="button" onClick={() => setOpenId(o.id)} aria-label={`Xem chi tiết ${o.name}`}
                    className="grid h-24 w-full place-items-center text-sm font-black text-white/90"
                    style={{ background: `linear-gradient(120deg, ${o.color}, #141926 78%)` }}>
                    {o.name} — bấm để xem chi tiết
                  </button>}
              <div className="p-4">
                <div className="flex flex-wrap justify-between gap-2"><b>{o.name}</b><b className="num text-[var(--accent)]">{moneyFmt(value, c)}</b></div>
                <p className="num text-xs text-[var(--dim)]">
                  Mua {o.year} · {moneyFmt(o.price, c)} · khấu hao {ageY} năm · tình trạng {o.condition}%
                  {o.plate && o.km !== undefined ? ` · ${o.km.toLocaleString()} km` : ""}{o.battery !== undefined ? ` · pin ${o.battery}%` : ""}
                  {o.plate ? ` · biển ${o.plate}` : ""} · để ở {o.kind === "car" || o.kind === "motorbike" ? "garage" : "phòng làm việc"}
                  {o.upgrades.length ? ` · nâng cấp: ${o.upgrades.join(", ")}` : ""}
                </p>
                <p className="pt-1.5 text-sm"><b className="text-[var(--teal)]">Dùng để làm gì:</b> {use.use}.</p>
                <p className="num pt-0.5 text-xs font-bold text-[var(--accent)]">Bấm “{use.action}”: {fxText(use.fx, c)} · tình trạng −3%</p>
                {open && cat && <div className="pt-2"><Specs rows={cat.specs.slice(0, 8)} /></div>}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button type="button" className="min-h-10 rounded-xl bg-[var(--accent)] px-3.5 text-sm font-black text-[var(--on-accent)] disabled:opacity-40"
                    onClick={() => {
                      if ((o.kind === "car" || o.kind === "motorbike") && !game.docs?.license) { setNotice("Cần bằng lái trước — vào Hồ sơ giấy tờ để thi."); return; }
                      update(g => { const it = g.inventory!.find(x => x.id === o.id)!; it.condition = clamp(it.condition - 3); if (it.plate && it.km !== undefined) it.km += ri(600, 2400); if (!it.plate && it.battery !== undefined) it.battery = clamp(it.battery - 2); applyFx(g, use.fx); const m = `${use.msg} (${fxText(use.fx, c)})`; log(g, m); return m; }, { act: "item-use", cost: 1 });
                    }}>{use.action}</button>
                  <button type="button" className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold"
                    onClick={() => update(g => { const it = g.inventory!.find(x => x.id === o.id)!; const cost = o.kind === "car" ? 650 : 140; if (g.money < cost) return "Chưa đủ tiền bảo dưỡng."; it.condition = clamp(it.condition + 24); applyFx(g, { money: -cost }); return `Bảo dưỡng ${o.name}: tình trạng ${it.condition}%.`; }, { act: "item-maintain" })}>
                    Sửa / bảo dưỡng</button>
                  <button type="button" className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold"
                    onClick={() => update(g => { applyFx(g, { moneyExact: Math.round(value * 0.08), stress: 3 }); return `Cho thuê/cho mượn ${o.name} một thời gian: +${moneyFmt(Math.round(value * 0.08), c)}.`; }, { act: "item-rent" })}>
                    Cho thuê</button>
                  <button type="button" className="min-h-10 rounded-xl bg-[var(--coral)]/18 px-3.5 text-sm font-bold"
                    onClick={() => update(g => { g.inventory = g.inventory!.filter(x => x.id !== o.id); g.assets = g.assets.filter(a => a !== o.name); applyFx(g, { moneyExact: value }); const m = `Bán ${o.name} được ${moneyFmt(value, c)}.`; log(g, m); return m; }, { act: "item-sell" })}>
                    Bán {moneyFmt(value, c)}</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!!game.assets.filter(a => !(game.inventory ?? []).some(i => i.name === a)).length && (
        <><h3 className="mb-2 mt-5 font-black">Tài sản khác</h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {game.assets.filter(a => !(game.inventory ?? []).some(i => i.name === a)).map(a => (
            <div key={a} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <b className="text-sm">{a}</b>
              <p className="pt-1 text-xs text-[var(--soft)]"><b className="text-[var(--teal)]">Dùng để:</b> {LEGACY_USE[a] ?? "Giá trị tích lũy, danh tiếng và storylet đời sống"}</p>
            </div>))}
        </div></>
      )}
      {!!Object.keys(game.portfolio ?? {}).length && (
        <p className="mt-4 rounded-3xl bg-[var(--surface)] p-4 text-sm">
          <b>Danh mục đầu tư:</b> {Object.entries(game.portfolio ?? {}).map(([k, p]) => `${k} ${p.shares} cp`).join(" · ")} — sinh thu nhập/rủi ro, quản lý ở Hoạt động → Cổ phiếu.
        </p>
      )}
      <DetailPlaces game={game} update={update} setNotice={setNotice} />
    </main>
  );
}
