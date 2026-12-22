// Bất động sản ({GROUPS.length} nhóm × 40 tin mô phỏng theo thành phố, cho thuê/quản lý),
// trường học mầm non → tiến sĩ và bảng lương gross–net. Tin đăng là mô
// phỏng trong game, không phải tin thật; thuế/bảo hiểm là mô phỏng đơn giản
// theo quốc gia/độ khó, không phải tư vấn pháp lý hay thuế.
import { useMemo, useState } from "react";
import { costOf, diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { genNpc } from "@/game/npc";
import { uid } from "@/game/random";
import { oncePer } from "@/game/save";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CTX } from "@/components/Character3D";
import { LIVE } from "@/art/bg";
import { Chips, Locked, Sheet, btn, card } from "@/components/ui";
import { reExt, reGallery } from "@/art/estateArt";

export interface Property { id: string; group: string; name: string; city: string; area: number; price: number; rentYr: number; condition: number; tenant?: string; leaseYears?: number; loan?: number; boughtYear: number }
const GROUPS: [string, string, number, number, number][] = [
  // nhóm, art, giá USD nền, diện tích nền m², yield thuê %
  ["Căn hộ", "apartment", 140000, 72, 4.5], ["Nhà phố", "townhouse", 260000, 110, 3.8], ["Biệt thự", "villa", 850000, 380, 3.2],
  ["Đất nền", "land", 120000, 200, 1.2], ["Nhà máy", "factory", 1800000, 4000, 6.5], ["Công xưởng", "factory", 650000, 1500, 6],
  ["Kho bãi", "warehouse", 520000, 1800, 6.8], ["Văn phòng", "office", 480000, 220, 5.5], ["Mặt bằng kinh doanh", "retail", 390000, 140, 6.2],
  ["Khách sạn", "hotel", 2400000, 3000, 7], ["Thư viện tư", "library", 700000, 900, 2.5], ["Bảo tàng tư", "museum", 1200000, 1600, 2.8],
  ["Trường tư thục", "school", 1500000, 3500, 5], ["Bệnh viện tư", "hospital", 3200000, 5000, 5.8], ["Trang trại", "farm", 300000, 20000, 4],
  ["Chung cư mini cho thuê", "apartment", 220000, 420, 7.5], ["Nhà trọ / ký túc xá", "apartment", 160000, 500, 8.2],
  ["Shophouse", "retail", 520000, 180, 5.8], ["Penthouse", "apartment", 1100000, 320, 3.6],
  ["Resort / homestay", "hotel", 900000, 6000, 6.4], ["Đất nông nghiệp", "land", 90000, 30000, 2.2],
  ["Cảng / bến thuyền", "warehouse", 2800000, 12000, 6.9], ["Tòa tháp văn phòng", "office", 6500000, 9000, 5.9],
  ["Trung tâm thương mại", "retail", 4800000, 8000, 6.1], ["Phòng gym / thể thao", "office", 380000, 900, 6.6],
];
/** Tranh painted theo nhóm — nhiều biến thể, không icon, không nền trắng. */
export const GROUP_IMG: Record<string, string[]> = {
  "Căn hộ": [CTX["apartment-living"]!, CTX["kitchen-dining"]!, LIVE["home-morning-cooking"]!, CTX["bedroom"]!],
  "Nhà phố": [CTX["family-house"]!, LIVE["rainy-cafe-street"]!, CTX["family-dinner"]!],
  "Biệt thự": [CTX["villa-pool"]!, LIVE["resort-pool"]!, CTX["penthouse"]!],
  "Đất nền": [CTX["farm"]!, LIVE["construction-sunrise"]!, LIVE["garden-birthday"]!],
  "Nhà máy": [CTX["factory"]!, LIVE["construction-sunrise"]!], "Công xưởng": [CTX["factory"]!, CTX["garage-vehicles"]!],
  "Kho bãi": [CTX["garage-vehicles"]!, CTX["factory"]!], "Văn phòng": [CTX["office-meeting"]!, LIVE["boardroom-skyline"]!, LIVE["open-office-evening"]!],
  "Mặt bằng kinh doanh": [CTX["shopping-mall"]!, CTX["cafe"]!, CTX["supermarket"]!],
  "Khách sạn": [LIVE["hotel-lobby"]!, CTX["penthouse"]!, LIVE["resort-pool"]!],
  "Thư viện tư": [CTX["museum-library"]!, CTX["university-library"]!, LIVE["university-library"]!],
  "Bảo tàng tư": [CTX["museum-library"]!, LIVE["film-set"]!],
  "Trường tư thục": [CTX["high-school"]!, CTX["primary-school"]!, LIVE["school-corridor"]!],
  "Bệnh viện tư": [CTX["hospital-reception"]!, CTX["doctor-consult"]!],
  "Trang trại": [CTX["farm"]!, LIVE["garden-birthday"]!],
  "Chung cư mini cho thuê": [CTX["apartment-living"]!, CTX["bedroom"]!], "Nhà trọ / ký túc xá": [CTX["bedroom"]!, CTX["kitchen-dining"]!],
  "Shophouse": [CTX["cafe"]!, CTX["shopping-mall"]!], "Penthouse": [CTX["penthouse"]!, LIVE["rooftop-sunset"]!],
  "Resort / homestay": [LIVE["resort-pool"]!, LIVE["island-beach"]!, CTX["villa-pool"]!],
  "Đất nông nghiệp": [CTX["farm"]!], "Cảng / bến thuyền": [LIVE["karst-bay"]!, LIVE["mediterranean-port"]!, LIVE["cruise-deck"]!],
  "Tòa tháp văn phòng": [LIVE["boardroom-skyline"]!, CTX["city-night"]!],
  "Trung tâm thương mại": [CTX["shopping-mall"]!, CTX["wardrobe-fashion"]!], "Phòng gym / thể thao": [LIVE["gym-training"]!, CTX["gym"]!],
};
export const estateImg = (group: string, seed = 0) => reExt(group, seed);
const ZONES = ["trung tâm", "ven sông", "khu đô thị mới", "gần trường đại học", "khu công nghiệp", "ngoại ô xanh", "gần sân bay", "phố cổ", "ven biển", "khu công nghệ"];
const DEALS = ["Bán", "Bán", "Bán", "Đấu giá", "Off-plan (hình thành trong tương lai)", "Cần flip (mua sửa bán)"];
const hash = (s: string) => { let x = 2166136261; for (const ch of s) { x ^= ch.charCodeAt(0); x = (x * 16777619) >>> 0; } return x; };
export function listings(g: Game, group: string) {
  const [name, art, base, area0, y] = GROUPS.find(x => x[0] === group) ?? GROUPS[0]!;
  return Array.from({ length: 40 }, (_, i) => {
    const h = hash(`${g.city}|${group}|${i}|${Math.floor(g.year / 2)}`);
    const f = .55 + (h % 220) / 100;
    const price = Math.round(costOf(g, base * f));
    const deal = DEALS[h % DEALS.length]!;
    return { id: `${group}-${i}`, group: name, art, name: `${name} ${ZONES[h % ZONES.length]} #${i + 1}`, city: g.city,
      area: Math.round(area0 * (.6 + (h >> 3) % 160 / 100)), price: deal === "Đấu giá" ? Math.round(price * .82) : deal.startsWith("Off-plan") ? Math.round(price * .9) : price,
      rentYr: Math.round(price * y / 100 * (.8 + (h >> 5) % 50 / 100)), yield: y, deal,
      rooms: 1 + (h >> 7) % 8, condition: 55 + (h >> 9) % 45, legal: (h >> 11) % 5 ? "Sổ hồng/sổ đỏ rõ ràng (mô phỏng)" : "Đang chờ sổ — rủi ro, giá mềm hơn" };
  });
}

export function RealEstate({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const [group, setGroup] = useState("Căn hộ");
  const [showN, setShowN] = useState(12);
  const [detail, setDetail] = useState<ReturnType<typeof listings>[number] | null>(null);
  const items = useMemo(() => listings(game, group), [game.city, game.year, game.country, group]); // eslint-disable-line
  const mine = (game.properties ?? []) as Property[];
  if (game.age < 18) return <main className="px-4 pt-4"><Locked text="Bất động sản mở từ 18 tuổi — trước đó nhà là nơi cha mẹ lo." /></main>;
  const buy = (l: NonNullable<typeof detail>, loan: boolean) => update(g => {
    const down = loan ? Math.round(l.price * .3) : l.price;
    if (g.money < down) return `Cần ${moneyFmt(down, c)} ${loan ? "trả trước 30%" : ""} — chưa đủ, tiền không bị trừ.`;
    g.money -= down; g.properties ??= [];
    g.properties.push({ id: uid(), group: l.group, name: l.name, city: l.city, area: l.area, price: l.price, rentYr: l.rentYr, condition: l.condition, loan: loan ? l.price - down : 0, boughtYear: g.year });
    if (loan) { g.bank ??= { savings: 0, debt: 0, credit: 650, insured: false, license: false }; g.bank.debt += l.price - down; }
    const m = `Mua ${l.name} (${l.area} m², ${l.city}) giá ${moneyFmt(l.price, c)}${loan ? `, vay ${moneyFmt(l.price - down, c)}` : ""}. Sang tên xong — cho thuê ở mục Của tôi bên dưới.`; log(g, m, "money"); return m;
  }, { act: "estate-buy" });
  return (
    <main className="px-4 pt-4">
      <h3 className="text-lg font-black">Bất động sản ở {game.city}</h3>
      <p className="pb-2 text-xs text-[var(--dim)]">{GROUPS.length} nhóm × 40 tin mô phỏng theo thành phố (đổi mỗi 2 năm game): bán, đấu giá, off-plan, flip. Không phải tin đăng thật ngoài đời.</p>
      {!!mine.length && (
        <section className="mb-4">
          <b>Của tôi — cho thuê & quản lý</b>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {mine.map(p => (
              <div key={p.id} className={card}>
                <img src={estateImg(p.group, p.area)} alt={p.name} className="h-32 w-full rounded-2xl object-cover" loading="lazy" />
                <b className="block pt-2 text-sm">{p.name}</b>
                <p className="num text-xs text-[var(--dim)]">{p.area} m² · giá {moneyFmt(p.price, c)} · tình trạng {p.condition}/100{p.loan ? ` · còn nợ ${moneyFmt(p.loan, c)}` : ""}</p>
                <p className="num text-xs font-bold text-[var(--teal)]">{p.tenant ? `Khách thuê: ${p.tenant} · ${moneyFmt(p.rentYr, c)}/năm · hợp đồng còn ${p.leaseYears} năm (trừ thuế 10%, bảo trì, bảo hiểm khi tăng tuổi)` : `Đang trống · thuê dự kiến ${moneyFmt(p.rentYr, c)}/năm`}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {!p.tenant && <button type="button" className="min-h-10 rounded-full bg-[var(--teal)] px-3 text-xs font-black text-black" onClick={() => update(g => {
                    const it = (g.properties ?? []).find(x => x.id === p.id); if (!it) return "";
                    if (Math.random() < .25) return "Đăng tin cho thuê nhưng chưa có khách ưng — thử lại sau, hoặc sửa nâng cấp để dễ cho thuê hơn.";
                    const npc = Object.assign(genNpc(g), { contact: true, source: "Khách thuê nhà" }); g.rels.push(npc);
                    it.tenant = npc.name; it.leaseYears = 2 + Math.floor(Math.random() * 4);
                    const m = `${npc.name} ký hợp đồng thuê ${p.name}: ${moneyFmt(p.rentYr, c)}/năm, ${it.leaseYears} năm, cọc 2 tháng.`; log(g, m, "money"); return m;
                  }, { act: "estate-rent-out" })}>Tìm khách thuê</button>}
                  <button type="button" onClick={() => update(g => {
                    const it = (g.properties ?? []).find(x => x.id === p.id); if (!it) return { ok: false, msg: "Không tìm thấy bất động sản." };
                    if (it.condition >= 100) return { ok: false, msg: `${p.name} đã ở tình trạng tối đa (100/100) — không cần sửa nâng cấp.` };
                    const gain = Math.min(25, 100 - it.condition);
                    const cost = Math.round(it.price * .06);
                    if (g.money < cost) return { ok: false, msg: `Sửa nâng cấp cần ${moneyFmt(cost, c)} — chưa đủ.` };
                    g.money -= cost;
                    it.condition = Math.min(100, it.condition + gain);
                    // Cap value appreciation below repair cost so renovation cannot print money.
                    it.price += Math.round(cost * 0.8 * (gain / 25));
                    it.rentYr = Math.round(it.rentYr * (1 + 0.05 * (gain / 25)));
                    const m = `Sửa nâng cấp ${p.name} (${moneyFmt(cost, c)}): tình trạng ${it.condition}/100, giá trị và tiền thuê điều chỉnh nhẹ.`; log(g, m, "money"); return { ok: true, msg: m };
                  }, { act: "estate-renovate" })} className="min-h-10 rounded-full bg-white/9 px-3 text-xs font-bold">Sửa nâng cấp</button>
                  <button type="button" className="min-h-10 rounded-full bg-white px-3 text-xs font-black text-black" onClick={() => update(g => {
                    const yrs = Math.max(0, g.year - p.boughtYear);
                    const sale = Math.round(p.price * Math.pow(1.045, yrs) * (p.condition / 100 * .4 + .7) * (.92 + Math.random() * .16));
                    g.properties = (g.properties ?? []).filter(x => x.id !== p.id); g.money += sale - (p.loan ?? 0);
                    if (p.loan && g.bank) g.bank.debt = Math.max(0, g.bank.debt - p.loan);
                    const m = `Bán ${p.name} được ${moneyFmt(sale, c)}${p.loan ? `, tất toán nợ ${moneyFmt(p.loan, c)}` : ""} sau ${yrs} năm nắm giữ.`; log(g, m, "money"); return m;
                  }, { act: "estate-sell" })}>Bán / flip</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <label className="mb-2.5 flex items-center gap-2 text-sm lg:hidden">
        <span className="shrink-0 text-xs font-bold text-[var(--dim)]">Nhóm</span>
        <select aria-label="Nhóm bất động sản" value={group} onChange={e => { setGroup(e.target.value); setShowN(12); }}
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-bold">
          {GROUPS.map(x => <option key={x[0]}>{x[0]}</option>)}
        </select>
        <span className="num shrink-0 text-xs font-bold text-[var(--dim)]">{items.length} tin</span>
      </label>
      <div className="hidden lg:block"><Chips items={GROUPS.map(x => x[0])} value={group} onChange={g => { setGroup(g); setShowN(12); }} label="Nhóm bất động sản" /></div>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {items.slice(0, showN).map(l => (
          <button key={l.id} type="button" onClick={() => setDetail(l)} aria-label={`Xem ${l.name}`} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left">
            <img src={estateImg(l.group, Number(l.id.split("-").at(-1)) + l.rooms)} alt="" className="h-32 w-full object-cover" loading="lazy" />
            <span className="block p-3">
              <span className="rounded-full bg-[var(--accent)]/18 px-2 py-0.5 text-[10px] font-black text-[var(--accent)]">{l.deal}</span>
              <b className="block pt-1 text-sm leading-tight">{l.name}</b>
              <span className="num block text-xs text-[var(--dim)]">{l.area} m² · {l.rooms} phòng/khu · tình trạng {l.condition}</span>
              <span className="num block pt-0.5 font-black text-[var(--coral)]">{moneyFmt(l.price, c)}</span>
              <span className="num block text-[11px] font-bold text-[var(--teal)]">thuê ~{moneyFmt(l.rentYr, c)}/năm · yield {l.yield}%</span>
            </span>
          </button>
        ))}
      </div>
      {showN < items.length && <button type="button" onClick={() => setShowN(n => n + 12)} className={`${btn} mt-3 bg-white/9 text-sm`}>Xem thêm {Math.min(12, items.length - showN)} tin (còn {items.length - showN})</button>}
      {detail && (
        <Sheet onClose={() => setDetail(null)} label={`Chi tiết ${detail.name}`}>
          <img src={estateImg(detail.group, Number(detail.id.split("-").at(-1)) + detail.rooms)} alt={detail.name} className="h-60 w-full rounded-3xl object-cover" />
          <div className="mt-2 grid grid-cols-3 gap-2">{reGallery(detail.group).slice(0, 3).map((src, i) => <img key={i} src={src} alt="" loading="lazy" className="h-20 w-full rounded-2xl object-cover" />)}</div>
          <h3 className="pt-3 text-xl font-black">{detail.name}</h3>
          <p className="num text-2xl font-black text-[var(--coral)]">{moneyFmt(detail.price, c)}</p>
          <dl className="mt-2 divide-y divide-[var(--border)]/70 rounded-2xl border border-[var(--border)] text-sm">
            {([["Loại giao dịch", detail.deal], ["Vị trí", `${detail.city} — xem bản đồ thành phố ở tab Bản đồ`], ["Diện tích", `${detail.area} m² · ${detail.rooms} phòng/khu`],
              ["Tình trạng", `${detail.condition}/100`], ["Pháp lý", detail.legal], ["Cho thuê dự kiến", `${moneyFmt(detail.rentYr, c)}/năm (yield ${detail.yield}%, trước thuế/bảo trì)`],
              ["Vay", `Trả trước 30% = ${moneyFmt(Math.round(detail.price * .3), c)}, phần còn lại vào nợ ngân hàng`]] as [string, string][]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-3.5 py-2.5"><dt className="font-bold text-[var(--dim)]">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="mt-3 flex gap-2">
            <button type="button" className="min-h-12 flex-1 rounded-2xl bg-white font-black text-black" onClick={() => { buy(detail, false); setDetail(null); }}>Mua trả đủ</button>
            <button type="button" className="min-h-12 flex-1 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]" onClick={() => { buy(detail, true); setDetail(null); }}>Vay 70%</button>
          </div>
        </Sheet>
      )}
    </main>
  );
}

/* ---------------- Trường học mầm non → tiến sĩ ---------------- */
const STAGES: [string, number, number, number, string][] = [
  // bậc, tuổi từ, tuổi đến, edu đạt được (-1 = không đổi), mô tả
  ["Mầm non", 3, 5, -1, "Chơi, ngủ trưa, học nói và kết bạn đầu tiên"],
  ["Tiểu học", 6, 10, -1, "Đọc, viết, toán nền, cô giáo chủ nhiệm"],
  ["THCS", 11, 14, -1, "Môn học tách riêng, thi chuyển cấp"],
  ["THPT", 15, 17, 1, "Chọn ban, ôn thi tốt nghiệp và đại học"],
  ["Cao đẳng / nghề", 18, 60, 2, "2–3 năm thực hành, ra nghề sớm, chứng chỉ vào ngành"],
  ["Đại học", 18, 60, 3, "Cử nhân 4 năm — điều kiện của nhiều nghề chuyên môn"],
  ["Thạc sĩ", 22, 65, 4, "Chuyên sâu, luận văn, mở cấp quản lý/chuyên khoa"],
  ["Tiến sĩ", 25, 70, 5, "Nghiên cứu gốc, bảo vệ luận án — học vị cao nhất"],
];
export function School({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  return (
    <section className="mt-4">
      <h3 className="text-lg font-black">Trường học — mầm non đến tiến sĩ</h3>
      <p className="pb-2 text-xs text-[var(--dim)]">Bằng cấp hiện tại quyết định nghề nào nhận bạn. Học phí theo quốc gia; điểm trí tuệ cao có học bổng, thiếu tiền có vay học.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {STAGES.map(([name, from, to, edu, desc], ix) => {
          const inAge = game.age >= from && game.age <= to;
          const needEdu = edu >= 2 ? edu - 1 : 0;
          const done = edu >= 0 && game.edu >= edu;
          const fee = edu < 0 ? 0 : costOf(game, [0, 0, 3500, 7000, 12000, 15000][edu] ?? 5000);
          const scholarship = game.stats.smart >= 75 ? .7 : game.stats.smart >= 60 ? .35 : 0;
          const pay = Math.round(fee * (1 - scholarship));
          return (
            <div key={name} className={`${card} ${inAge ? "border-[var(--accent)]/60" : ""}`}>
              <b>{ix + 1}. {name}</b> <span className="num text-xs text-[var(--dim)]">{from}–{to} tuổi</span>
              {done && <span className="ml-2 rounded-full bg-[var(--teal)] px-2 py-0.5 text-[10px] font-black text-black">Đã có bằng</span>}
              {inAge && !done && <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-black text-black">Đúng tuổi</span>}
              <p className="pt-1 text-sm text-[var(--dim)]">{desc}</p>
              {edu >= 2 && <p className="num pt-1 text-xs font-bold">Học phí {moneyFmt(fee, c)}{scholarship ? ` · học bổng ${Math.round(scholarship * 100)}% → đóng ${moneyFmt(pay, c)}` : ""} · cần bậc trước</p>}
              {inAge && !done && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" className="min-h-10 rounded-full bg-white px-3 text-xs font-black text-black" onClick={() => update(g => {
                    if (edu >= 2 && g.edu < needEdu) return `Chưa đủ bằng bậc trước để vào ${name}.`;
                    if (edu >= 2) {
                      // Bằng cấp tốn thời gian thật: 2 kỳ/năm, cao đẳng 5 kỳ,
                      // đại học 8, thạc sĩ 4, tiến sĩ 8 — không một cú bấm thành tiến sĩ.
                      const terms = [0, 0, 5, 8, 4, 8][edu] ?? 6;
                      const termFee = Math.round(pay / terms);
                      if (!oncePer(g, `edu-term-${g.year}-${g.eduProgress % 2}`) && g.flags.filter(f => f.startsWith(`edu-term-${g.year}-`)).length >= 2)
                        return "Năm nay đã học đủ 2 kỳ — bằng cấp cần thời gian thật, sang năm học tiếp.";
                      if (g.eduProgress === 0 && Math.random() >= .55 + g.stats.smart / 250) {
                        const m = `Thi vào ${name} chưa đậu kỳ này — chưa đóng học phí. Ôn thêm, nâng trí tuệ rồi thi lại.`; applyFx(g, { smart: 2, stress: 2 }); log(g, m); return m;
                      }
                      if (g.money < termFee) { g.bank ??= { savings: 0, debt: 0, credit: 650, insured: false, license: false }; g.bank.debt += termFee - Math.max(0, g.money); g.money = Math.min(g.money, 0); }
                      else g.money -= termFee;
                      g.eduProgress += 1;
                      if (g.eduProgress < terms) {
                        const got = applyFx(g, { smart: 3, stress: 3, social: 1 });
                        const m = `${name}: xong kỳ ${g.eduProgress}/${terms} (học phí kỳ ${moneyFmt(termFee, c)}${g.money <= 0 ? ", phần thiếu thành vay học" : ""}). Còn ${terms - g.eduProgress} kỳ nữa mới có bằng. ${fxText(got, c, true)}`; log(g, m); return m;
                      }
                      g.edu = edu; g.eduProgress = 0;
                      const got = applyFx(g, { smart: 4, social: 2, happy: 3 });
                      const m = `Tốt nghiệp ${name} sau ${terms} kỳ học thật! Bằng mới mở thêm nghề chuyên môn. ${fxText(got, c, true)}`; log(g, m, "good"); return m;
                    }
                    const got = applyFx(g, { smart: 2, social: 2, happy: 1 });
                    const m = `Một kỳ ở ${name}: bài kiểm tra, bạn cùng lớp và thầy cô nhớ tên bạn. ${fxText(got, c, true)}`; log(g, m); return m;
                  }, { act: "school-enroll" })}>{edu >= 2 ? `Thi & học ${name}` : "Đi học kỳ này"}</button>
                  <button type="button" className="min-h-10 rounded-full bg-white/9 px-3 text-xs font-bold" onClick={() => update(g => {
                    const teacher = Math.random() >= .75;
                    const npc = Object.assign(genNpc(g, { age: teacher ? Math.max(24, g.age + 12 + Math.floor(Math.random() * 18)) : Math.max(3, g.age + (Math.random() < .5 ? 0 : Math.random() < .5 ? 1 : -1)) }),
                      { contact: true, source: `${name} — ${teacher ? "thầy cô" : "bạn cùng lớp"}`, kind: teacher ? "công việc" as const : "bạn" as const, stage: 1 });
                    npc.job = teacher ? `Giáo viên ${name.toLowerCase()}` : g.age < 18 ? "Học sinh" : "Sinh viên";
                    g.rels.push(npc);
                    const m = teacher ? `${npc.name}, ${npc.job}, nhớ tên bạn và sẵn sàng cố vấn — vai người lớn bảo vệ/chuyên môn, không phải quan hệ lãng mạn.` : `Làm quen ${npc.name} (${npc.age} tuổi, bạn cùng lớp) ở ${name} — đã vào danh bạ.`; log(g, m); return m;
                  }, { act: "school-people" })}>Gặp bạn học / thầy cô</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- Bảng lương gross–net ---------------- */
export function Payroll({ game }: { game: Game }) {
  const c = countryOf(game.country);
  if (!game.career) return <section className={`${card} mt-4`}><b>Bảng lương</b><p className="text-sm text-[var(--dim)]">Chưa có việc — có hợp đồng rồi bảng lương gross–net, thuế và bảo hiểm hiện ở đây.</p></section>;
  const grossYr = salaryOf(game), gross = grossYr / 12;
  const probation = game.career.years === 0;
  const bhxh = gross * .08, bhyt = gross * .015, bhtn = gross * .01;
  const taxable = Math.max(0, gross - bhxh - bhyt - bhtn - costOf(game, 430));
  const tax = taxable * diffOf(game).tax;
  const overtime = gross * .06;
  const net = gross + overtime - bhxh - bhyt - bhtn - tax;
  const rows: [string, number, string][] = [
    ["Lương gross / tháng", gross, probation ? "đang thử việc năm đầu (85% khi ký chính thức tăng)" : "hợp đồng chính thức"],
    ["Tăng ca trung bình", overtime, "≈10 giờ/tháng × 150%"],
    ["BHXH người lao động 8%", -bhxh, "hưu trí + ốm đau/thai sản"],
    ["BHYT 1,5%", -bhyt, "khám chữa bệnh"],
    ["Bảo hiểm thất nghiệp 1%", -bhtn, "trợ cấp khi mất việc"],
    ["Thuế thu nhập", -tax, `sau giảm trừ gia cảnh, suất mô phỏng ${Math.round(diffOf(game).tax * 100)}%`],
  ];
  return (
    <section className={`${card} mt-4`}>
      <h3 className="font-black">Bảng lương tháng — {game.career.company ?? "công ty của bạn"}</h3>
      <p className="num text-xs text-[var(--dim)]">≈{moneyFmt(Math.round(gross / 176), c)}/giờ · {moneyFmt(grossYr, c)}/năm gross · nghỉ phép 12 ngày, ốm/thai sản theo BHXH, hưu trí tích lũy {game.career.years} năm</p>
      <dl className="mt-2 divide-y divide-[var(--border)]/70 text-sm">
        {rows.map(([k, v, note]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-2">
            <dt>{k} <span className="block text-[11px] text-[var(--dim)]">{note}</span></dt>
            <dd className={`num shrink-0 font-bold ${v < 0 ? "text-[var(--coral)]" : ""}`}>{v < 0 ? "−" : ""}{moneyFmt(Math.abs(Math.round(v)), c)}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 py-2.5"><dt className="font-black">Thực nhận (net)</dt><dd className="num text-lg font-black text-[var(--teal)]">{moneyFmt(Math.round(net), c)}/tháng</dd></div>
      </dl>
      <p className="text-[11px] text-[var(--dim)]">Mô phỏng đơn giản theo quốc gia/độ khó để chơi, không phải tư vấn thuế hay pháp lý.</p>
    </section>
  );
}
export { btn };
