// Shopping phân loại nhiều cấp: ngành → loại (mỗi loại 30–60 mẫu thật)
// → nhóm nhỏ / hãng, tìm kiếm toàn cục, giỏ hàng và trang chi tiết từng
// sản phẩm (hãng/dòng/năm/phiên bản, thông số, công dụng, chi phí vận
// hành/chăm sóc, giá tại nguồn, URL nguồn, ngày kiểm tra). Cột mốc đời
// sống của game (nhà, bảo hiểm, quà, dịch vụ) nằm riêng, không trộn vào
// catalog sản phẩm thật.
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Search, ShoppingCart, Trash2 } from "lucide-react";
import { ageRulesOf } from "@/game/ageRules";
import { gameDay } from "@/game/calendar";
import { costOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { uid } from "@/game/random";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { artFor } from "@/art/art";
import { HERO as HERO_OLD } from "@/art/heroArt";
import { HERO2 } from "@/art/heroArt2";
import { HERO3 } from "@/art/heroArt3";
import { HERO4 } from "@/art/heroArt4";
import { SHOP_ITEMS, type ShopItem } from "@/data/lifeData";
import { loadRealItems, realItemsLoaded } from "@/data/catalogReal";
import { Chips, Locked, Sheet, btn } from "@/components/ui";
import { makeCheckpoint } from "@/features/timeline/Saves";
const HERO = { ...HERO_OLD, ...HERO2, ...HERO3, ...HERO4 }; // 713/713 SKU hero painted riêng — 0 flat/archetype

// Nhẫn cầu hôn của game bổ sung vào Trang sức (3 mẫu Swarovski trong nguồn
// không có giá nên bị loại); còn lại là cột mốc/dịch vụ riêng.
const RINGS = SHOP_ITEMS.filter(i => ["nhan-bac", "nhan-vang", "nhan-kim-cuong"].includes(i.id))
  .map(i => ({ ...i, dept: "Trang sức & đồng hồ", cat: "Trang sức", sub: "Nhẫn cầu hôn", brand: "Tiệm kim hoàn trong game",
    detail: [["Chất liệu", i.specs], ["Công dụng trong game", i.use]] as [string, string][], priceNote: "Giá trong game theo quốc gia và lạm phát" }));
const MILESTONE_IDS = ["can-ho2", "nha-pho2", "dat-ven", "can-ho-cao", "dat-nen", "bao-hiem", "goi-kham", "khoa-hoc", "khoa-sau", "pt-rieng", "tham-my", "hoa", "socola", "nuoc-hoa", "chuyen-du-lich", "studio"];
const MILESTONES: ShopItem[] = [...new Map(SHOP_ITEMS.filter(i => MILESTONE_IDS.includes(i.id)).map(i => [i.id, i])).values()]
  .map(i => ({ ...i, dept: "Cột mốc & dịch vụ", cat: "Cột mốc đời sống",
    sub: i.kind === "nha" || /nhà|đất|căn hộ/i.test(i.name) ? "Nhà đất" : i.kind === "qua" ? "Quà tặng" : "Dịch vụ & chăm sóc",
    brand: "Trong game", detail: [["Chi tiết", i.specs], ["Công dụng", i.use]] as [string, string][], priceNote: "Giá trong game theo quốc gia, lạm phát và độ khó" }));
/* Catalog thật 710 mẫu nạp lười từ file dữ liệu riêng khi mở Shopping —
   bundle chính không còn gánh 646 KB catalog; nhẫn/cột mốc hiện ngay. */

/** Minh họa SVG nguyên bản riêng cho từng sản phẩm: dáng xe/thú/nhà/món đồ,
    màu theo mã sản phẩm — không thẻ nào toàn chữ hay placeholder trống. */
export function ProductArt({ i, tone = 0 }: { i: ShopItem; tone?: number }) {
  // Mẫu chưa có hero riêng vẫn khác nhau theo màu sắc tất định của mã mẫu
  const seed = [...i.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 997;
  const auto = HERO[i.id] ? 0 : (seed % 37) - 18;
  return <img src={HERO[i.id] ?? artFor(i.cat, i.sub ?? "", i.name, i.kind)} alt={`Hình minh họa dáng ${i.sub ?? i.cat} của ${i.name}`} loading="lazy" draggable={false}
    className={`h-full w-full select-none bg-white ${HERO[i.id] ? "object-cover" : "object-contain"}`} style={(tone || auto) ? { filter: `hue-rotate(${tone || auto}deg) saturate(1.05)` } : undefined} />;
}
const USE_OF: [RegExp, string, Record<string, number>][] = [
  [/laptop|pc|tablet|điện thoại/i, "làm việc và học thêm một buổi thật tập trung", { smart: 2, stress: 1 }],
  [/máy ảnh/i, "đi chụp một bộ ảnh quanh thành phố", { happy: 2, fame: 1 }],
  [/xe máy|ô tô/i, "lái một vòng đường ven sông, ghé quán quen", { happy: 2, social: 1, stress: -1 }],
  [/gym|tạ|máy chạy/i, "tập trọn một buổi tại nhà", { health: 2, looks: 1, stress: -2 }],
  [/nhạc cụ|guitar|piano|violin/i, "luyện đàn 45 phút, thu lại đoạn hay nhất", { happy: 2, smart: 1 }],
  [/trang phục|giày|túi|trang sức|đồng hồ/i, "mặc/đeo đi gặp gỡ, được khen có gu", { looks: 2, social: 1 }],
  [/công cụ/i, "tự sửa mấy thứ hỏng vặt trong nhà", { smart: 1, happy: 1 }],
  [/nội thất|smart home|điện máy/i, "tận hưởng một tối ở nhà thật thoải mái", { happy: 2, stress: -2 }],
];

/** Cổng tuổi mua sắm: catalog ghi 0 không có nghĩa sơ sinh mua được ô tô. */
export function buyBlock(g: Game, i: ShopItem): string | null {
  if (g.age < 6) return "Trẻ 0–5 tuổi không tự mua sắm — đồ dùng, sữa bỉm và đồ chơi do cha mẹ lo. Shopping mở dần từ tiền tiêu vặt tuổi tiểu học.";
  const t = `${i.dept} ${i.cat} ${i.sub} ${i.name} ${i.kind}`.toLowerCase();
  const r = ageRulesOf(g.country, g.female);
  const need = Math.max(i.minAge ?? 0,
    /ô tô|xe hơi/.test(t) ? r.car : /xe máy|mô tô/.test(t) ? r.moto
    : /nhẫn cầu hôn|nhan-cuoi|nhà đất|căn hộ|nhà phố|đất nền|bảo hiểm|thẩm mỹ|studio|du thuyền|casino|rượu/.test(t) ? 18
    : /điện thoại|laptop|tablet|máy ảnh|pc /.test(t) ? 10
    : /trang sức|đồng hồ|túi xách/.test(t) ? 13 : 6);
  if (g.age < need) return `${i.name}: từ ${need} tuổi mới tự mua được (bạn ${g.age} tuổi, đủ điều kiện năm ${g.year + need - g.age}).`;
  if (g.age < 18 && costOf(g, i.price) > (g.age < 13 ? 250 : 1500))
    return `Dưới 18 tuổi, món trên ${g.age < 13 ? "250" : "1.500"} USD cần cha mẹ mua cho — tiền tiêu vặt/làm thêm chỉ chi trong hạn mức.`;
  return null;
}
export function Shopping({ game, update, setNotice, goTab }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab: (t: string) => void }) {
  const c = countryOf(game.country);
  const [dept, setDept] = useState("Tất cả ngành");
  const [showN, setShowN] = useState(24);
  const [cat, setCat] = useState<string | null>(null);
  const [sub, setSub] = useState("Tất cả");
  const [brand, setBrand] = useState("Mọi hãng");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("Nổi bật");
  const [cart, setCart] = useState<string[]>([]);
  const [detail, setDetail] = useState<ShopItem | null>(null);
  const [tone, setTone] = useState(0);
  const priceOf = (i: ShopItem) => costOf(game, i.price);
  const [realItems, setRealItems] = useState<ShopItem[] | null>(() => realItemsLoaded());
  const [catalogErr, setCatalogErr] = useState("");
  const [catalogTry, setCatalogTry] = useState(0);
  useEffect(() => {
    if (realItems) return;
    let alive = true;
    loadRealItems().then(items => { if (alive) { setRealItems(items); setCatalogErr(""); } })
      .catch((e: unknown) => { if (alive) setCatalogErr(e instanceof Error ? e.message : "Không tải được catalog"); });
    return () => { alive = false; };
  }, [realItems, catalogTry]);
  const ALL_ITEMS = useMemo(() => [...(realItems ?? []), ...RINGS, ...MILESTONES], [realItems]);
  const DEPTS = useMemo(() => [...new Set(ALL_ITEMS.map(i => i.dept ?? ""))], [ALL_ITEMS]);
  const catsOf = (d: string) => [...new Set(ALL_ITEMS.filter(i => i.dept === d).map(i => i.cat))];
  const searching = q.trim().length > 1;

  const inCat = useMemo(() => ALL_ITEMS.filter(i => i.cat === cat), [cat, ALL_ITEMS]);
  const subs = ["Tất cả", ...new Set(inCat.map(i => i.sub ?? "").filter(Boolean))];
  const brands = ["Mọi hãng", ...new Set(inCat.map(i => i.brand ?? "").filter(Boolean))].sort((a, b) => a === "Mọi hãng" ? -1 : b === "Mọi hãng" ? 1 : a.localeCompare(b));
  let shown = searching
    ? ALL_ITEMS.filter(i => `${i.name} ${i.brand} ${i.cat} ${i.sub} ${i.specs} ${i.use}`.toLowerCase().includes(q.trim().toLowerCase()))
    : inCat.filter(i => (sub === "Tất cả" || i.sub === sub) && (brand === "Mọi hãng" || i.brand === brand));
  // Surface chính ưu tiên mẫu có hero painted riêng; mẫu chưa có hình riêng xếp sau
  if (sort === "Nổi bật") shown = [...shown].sort((a, b) => Number(!!HERO[b.id]) - Number(!!HERO[a.id]));
  if (sort === "Giá thấp") shown = [...shown].sort((a, b) => a.price - b.price);
  if (sort === "Giá cao") shown = [...shown].sort((a, b) => b.price - a.price);
  if (sort === "Tên A–Z") shown = [...shown].sort((a, b) => a.name.localeCompare(b.name));

  const openCat = (d: string, k: string) => { setDept(d); setCat(k); setSub("Tất cả"); setBrand("Mọi hãng"); setQ(""); setShowN(24); };

  const buyOne = (g: Game, i: ShopItem): string | null => {
    const price = costOf(g, i.price);
    if (g.money < price) return null;
    g.money -= price; applyFx(g, i.fx);
    g.inventory ??= [];
    if (i.kind === "bao-hiem") { g.medical ??= { conditions: [] }; g.medical.insured = true; }
    else if (i.kind === "thu-cung") { g.pet = { name: /corgi/i.test(i.name) ? "Bánh Mì" : "Mochi", kind: i.name, age: 1, bond: 55 }; }
    else if (i.kind === "nha") { if (!g.assets.includes(i.name)) g.assets.push(i.name); }
    else g.inventory.push({ id: uid(), catalogId: i.id, name: i.name, kind: i.kind, year: g.year, price, color: "#4a5a7a", condition: 100, upgrades: [] });
    return i.kind === "nhan" || i.kind === "nhan-cuoi" ? "trong hộp nhung, chờ đúng người — mở hồ sơ NPC để tặng/cầu hôn"
      : i.kind === "qua" ? "sẵn sàng tặng trong hồ sơ NPC"
      : i.kind === "nha" ? "của bạn — xem ở Nhà của tôi / Tài sản"
      : i.kind === "bao-hiem" ? "kích hoạt ngay: bệnh viện giảm 80%"
      : i.kind === "thu-cung" ? "về nhà mới, đang ngửi khắp phòng"
      : i.dept === "Thời trang" || i.dept === "Trang sức & đồng hồ" ? "trong tủ đồ, dùng được ngay"
      : i.dept === "Phương tiện" ? "ở garage (cần bằng lái để chạy)" : "trong inventory ở tab Tài sản";
  };
  const buy = (i: ShopItem) => {
    if (i.price >= 5000) void makeCheckpoint(game, "milestone", `Trước mua ${i.name} · ${game.age} tuổi`);
    update(g => {
      const blocked = buyBlock(g, i); if (blocked) return blocked;
      const where = buyOne(g, i);
      if (!where) return `${i.name} cần ${moneyFmt(costOf(g, i.price), c)} — chưa đủ. Tiền không bị trừ.`;
      const m = `Đã mua ${i.name} (${moneyFmt(costOf(g, i.price), c)}) — ${where}. ${fxText(i.fx, c)}`;
      log(g, m); return m;
    }, { act: "shop-buy" });
  };

  const card = (i: ShopItem) => {
    const locked = !!buyBlock(game, i);
    const price = priceOf(i);
    const owned = (game.inventory ?? []).some(x => x.catalogId === i.id) || game.assets.includes(i.name);
    return (
      <article key={i.id} className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
        <button type="button" onClick={() => setDetail(i)} aria-label={`Xem chi tiết ${i.name}`} className="relative block h-32 w-full shrink-0 overflow-hidden text-left text-white/95">
          <ProductArt i={i} />
          <span className="absolute left-2 top-2 max-w-[80%] truncate rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-black backdrop-blur">{searching ? `${i.cat} · ` : ""}{i.sub}</span>
          {owned && <span className="absolute right-2 top-2 rounded-full bg-[var(--teal)] px-2 py-0.5 text-[10px] font-black text-[var(--on-teal)]">Đang có</span>}
        </button>
        <div className="flex flex-1 flex-col p-3.5">
          <p className="truncate text-[11px] font-black text-[var(--accent)]">{i.brand}{i.year ? ` · ${i.year}` : ""}</p>
          <b className="block text-sm leading-tight">{i.name}</b>
          <p className="line-clamp-2 pt-0.5 text-xs text-[var(--dim)]">{i.specs}</p>
          <button type="button" onClick={() => setDetail(i)} className="mt-1 flex min-h-9 items-center gap-0.5 self-start text-xs font-black text-[var(--teal)]">
            Thông số & nguồn <ChevronRight size={13} />
          </button>
          <div className="num mt-auto pt-1 text-lg font-black text-[var(--coral)]">{moneyFmt(price, c)}</div>
          {price > 3000 && <p className="num text-[11px] font-bold text-[var(--dim)]">hoặc trả góp ~{moneyFmt(Math.round(price / 24), c)}/tháng × 24</p>}
          {locked ? <div className="pt-1.5"><Locked text={buyBlock(game, i) ?? "Chưa đủ tuổi."} /></div> : (
            <div className="mt-2 flex gap-1.5">
              <button type="button" disabled={game.money < price} onClick={() => buy(i)}
                className="min-h-11 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface2)] text-sm font-black text-[var(--text)] disabled:opacity-35">
                {game.money < price ? "Chưa đủ tiền" : "Mua ngay"}</button>
              <button type="button" aria-label={`Thêm ${i.name} vào giỏ`} onClick={() => setCart([...cart, i.id])}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/9"><ShoppingCart size={16} /></button>
            </div>
          )}
        </div>
      </article>
    );
  };

  if (game.age < 6) return (
    <main className="px-4 pt-4">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <b className="text-lg">{game.age === 0 ? "Sơ sinh chưa mua sắm" : "Mua sắm là việc của cha mẹ lúc này"}</b>
        <p className="pt-1.5 text-sm leading-relaxed text-[var(--soft)]">Sữa, bỉm, quần áo và đồ chơi do gia đình lo theo điều kiện nhà mình. Từ 6 tuổi bạn có tiền tiêu vặt và heo đất; 13 tuổi tự mua món vừa; 18 tuổi mới xe, nhà, nhẫn và mọi thứ lớn.</p>
      </div>
    </main>
  );
  return (
    <main className="px-4 pt-4">
      <div className="flex gap-2">
        <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
          <Search size={16} className="shrink-0 text-[var(--dim)]" />
          <input aria-label="Tìm sản phẩm trong toàn bộ Shopping" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm Air Blade, MacBook, nhẫn, corgi…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        {(cat || searching) && (
          <select aria-label="Sắp xếp sản phẩm" value={sort} onChange={e => setSort(e.target.value)} className="min-h-11 shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm font-bold">
            {["Nổi bật", "Giá thấp", "Giá cao", "Tên A–Z"].map(s => <option key={s}>{s}</option>)}
          </select>
        )}
      </div>

      {!realItems && !catalogErr && (
        <p role="status" className="mt-3 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-bold text-[var(--dim)]">
          Đang nạp catalog 710 mẫu thật (tải riêng, không nằm trong gói khởi động)…
        </p>
      )}
      {catalogErr && (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--coral)]/50 bg-[var(--coral)]/10 px-4 py-3 text-sm font-bold">
          <span className="min-w-0 flex-1">{catalogErr}. Nhẫn và cột mốc trong game vẫn mua được bên dưới.</span>
          <button type="button" onClick={() => { setCatalogErr(""); setCatalogTry(t => t + 1); }}
            className="min-h-10 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 font-black text-[var(--text)]">Tải lại catalog</button>
        </div>
      )}

      {!!cart.length && (
        <section className="mt-3 rounded-3xl border border-[var(--accent)]/50 bg-[var(--accent)]/8 p-4">
          <b className="flex items-center gap-2"><ShoppingCart size={17} /> Giỏ hàng · {cart.length} món</b>
          <div className="mt-2 space-y-1">
            {cart.map((id, ix) => { const i = ALL_ITEMS.find(x => x.id === id); if (!i) return null; return (
              <div key={ix} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">{i.name}</span>
                <span className="num flex shrink-0 items-center gap-2 font-bold">{moneyFmt(priceOf(i), c)}
                  <button type="button" aria-label={`Bỏ ${i.name} khỏi giỏ`} onClick={() => setCart(cart.filter((_, y) => y !== ix))} className="grid h-8 w-8 place-items-center rounded-lg bg-white/8"><Trash2 size={13} /></button></span>
              </div>); })}
          </div>
          <button type="button" className={`${btn} mt-3 bg-[var(--accent)] text-[var(--on-accent)]`}
            onClick={() => {
              const items = cart.map(id => ALL_ITEMS.find(x => x.id === id)).filter((x): x is ShopItem => !!x);
              const total = items.reduce((a, i) => a + priceOf(i), 0);
              if (game.money < total) { setNotice(`Giỏ cần ${moneyFmt(total, c)} — chưa đủ, tiền không bị trừ.`); return; }
              update(g => {
                const bad = items.map(i => buyBlock(g, i)).find(Boolean); if (bad) return bad;
                const names = items.map(i => { buyOne(g, i); return i.name; });
                const m = `Thanh toán giỏ hàng ${moneyFmt(total, c)}: ${names.join(", ")}. Giao tận nhà, bảo hành đầy đủ.`;
                log(g, m); return m;
              }, { act: "shop-cart" });
              setCart([]);
            }}>
            Thanh toán {moneyFmt(cart.reduce((a, id) => a + (ALL_ITEMS.find(x => x.id === id) ? priceOf(ALL_ITEMS.find(x => x.id === id)!) : 0), 0), c)}
          </button>
        </section>
      )}

      {searching ? (
        <>
          <p className="num py-3 text-sm font-bold text-[var(--dim)]">{shown.length} kết quả cho “{q.trim()}” trong toàn bộ Shopping{shown.length > 60 ? " · hiện 60 đầu, gõ thêm để thu hẹp" : ""}</p>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">{shown.slice(0, 60).map(card)}</div>
          {!shown.length && <p className="py-6 text-center text-sm text-[var(--dim)]">Không thấy sản phẩm khớp “{q}”.</p>}
        </>
      ) : !cat ? (
        <>
          <Chips items={["Tất cả ngành", ...DEPTS]} value={dept} onChange={setDept} label="Ngành hàng" />
          <p className="pb-2 text-xs text-[var(--dim)]">Mỗi loại 30–60 mẫu thật theo hãng/dòng/năm, giá snapshot tại nguồn (kiểm tra 21–22/12/2026) quy đổi theo {c.name}, lạm phát và độ khó. Nhấn một loại để xem nhóm nhỏ và hãng.</p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {(dept === "Tất cả ngành" ? DEPTS.flatMap(d => catsOf(d).map(k => [d, k] as [string, string])) : catsOf(dept).map(k => [dept, k] as [string, string])).map(([d, k]) => {
              const items = ALL_ITEMS.filter(i => i.cat === k);
              const sample = items[Math.floor(items.length / 3)] ?? items[0];
              const subList = [...new Set(items.map(i => i.sub ?? ""))];
              return (
                <button key={`${d}|${k}`} type="button" onClick={() => openCat(d, k)} aria-label={`Mở ${k}, ${items.length} mẫu`}
                  className="flex items-stretch gap-3 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-left">
                  <span className="block h-24 w-32 shrink-0 overflow-hidden rounded-2xl">{sample && <ProductArt i={sample} />}</span>
                  <span className="min-w-0 flex-1 py-1">
                    <span className="flex items-baseline gap-2"><b className="text-[15px]">{k}</b><span className="num shrink-0 rounded-full bg-[var(--accent)]/18 px-2 py-0.5 text-[11px] font-black text-[var(--accent)]">{items.length} mẫu</span></span>
                    <span className="line-clamp-2 block pt-1 text-xs leading-relaxed text-[var(--dim)]">{subList.join(" · ")}</span>
                    <span className="num block pt-1 text-xs font-bold text-[var(--teal)]">từ {moneyFmt(priceOf(items.reduce((a, b) => b.price < a.price ? b : a, items[0]!)), c)}</span>
                  </span>
                  <ChevronRight size={17} className="shrink-0 self-center text-[var(--dim)]" />
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => goTab("choi")} className={`${btn} mt-4 bg-white/8 text-sm`}>Showroom: laptop, điện thoại, ô tô, xe máy, nhà (Khám phá)</button>
        </>
      ) : (
        <>
          <div className="flex items-center gap-1 pt-2">
            <button type="button" onClick={() => setCat(null)} aria-label={`Quay lại ${dept}`} className="flex min-h-11 items-center gap-0.5 rounded-full bg-white/8 pl-2 pr-3 text-[13px] font-bold">
              <ChevronLeft size={16} /> {dept}
            </button>
            <ChevronRight size={14} className="text-[var(--dim)]" aria-hidden />
            <b className="truncate">{cat}</b>
            <span className="num shrink-0 text-xs font-bold text-[var(--dim)]">{shown.length}/{inCat.length} mẫu</span>
          </div>
          <Chips items={subs} value={sub} onChange={setSub} label={`Nhóm nhỏ trong ${cat}`} />
          {brands.length > 2 && (
            <label className="mb-2 flex items-center gap-2 text-sm">
              <span className="shrink-0 text-xs font-bold text-[var(--dim)]">{cat === "Thú cưng" ? "Giống / nhóm" : "Hãng"}</span>
              <select aria-label="Lọc theo hãng" value={brand} onChange={e => setBrand(e.target.value)}
                className="min-h-11 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-bold sm:max-w-xs">
                {brands.map(b => <option key={b}>{b}</option>)}
              </select>
            </label>
          )}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">{shown.slice(0, showN).map(card)}</div>
          {showN < shown.length && <button type="button" onClick={() => setShowN(n => n + 24)} className={`${btn} mt-3 bg-white/9 text-sm`}>Xem thêm {Math.min(24, shown.length - showN)} mẫu (còn {shown.length - showN})</button>}
          {!shown.length && <p className="py-6 text-center text-sm text-[var(--dim)]">Không có mẫu nào khớp bộ lọc này — thử “Tất cả” hoặc hãng khác.</p>}
        </>
      )}

      {detail && (
        <Sheet onClose={() => setDetail(null)} label={`Chi tiết ${detail.name}`}>
          <div className="relative h-64"><div className="absolute inset-0 overflow-hidden rounded-3xl bg-white"><ProductArt i={detail} tone={tone} /></div></div>
          <div className="flex items-center gap-2 pt-2" role="group" aria-label="Gallery biến thể màu">
            <span className="text-xs font-bold text-[var(--dim)]">Màu:</span>
            {([[0, "Nguyên bản"], [70, "Xanh"], [160, "Tím"], [250, "Ấm"]] as [number, string][]).map(([t, n]) => (
              <button key={t} type="button" aria-label={`Xem màu ${n}`} aria-pressed={tone === t} onClick={() => setTone(t)}
                className={`h-12 w-16 overflow-hidden rounded-xl border-2 ${tone === t ? "border-[var(--teal)]" : "border-transparent"}`}><ProductArt i={detail} tone={t} /></button>
            ))}
          </div>
          <p className="pt-3 text-xs font-bold text-[var(--dim)]">{detail.dept} › {detail.cat} › {detail.sub}</p>
          <p className="pt-0.5 text-[12px] font-black text-[var(--accent)]">{detail.brand}{detail.year ? ` · ${detail.year}` : ""}</p>
          <h3 className="text-xl font-black leading-tight">{detail.name}</h3>
          {detail.desc && detail.desc !== detail.specs && <p className="pt-1 text-sm text-[var(--dim)]">{detail.desc}</p>}
          <div className="num pt-2 text-2xl font-black text-[var(--coral)]">{moneyFmt(priceOf(detail), c)}
            <span className="pl-2 align-middle text-xs font-bold text-[var(--dim)]">giá trong game ở {c.name}, {game.year}</span></div>
          <p className="pt-1 text-sm"><b className="text-[var(--teal)]">Dùng để:</b> {detail.use}</p>
          <p className="num pt-0.5 text-xs font-bold text-[var(--accent)]">{fxText(detail.fx, c)}</p>
          <dl className="mt-3 divide-y divide-[var(--border)]/70 rounded-2xl border border-[var(--border)]">
            {(detail.detail ?? []).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[128px_1fr] gap-3 px-3.5 py-2.5 text-sm">
                <dt className="font-bold text-[var(--dim)]">{k}</dt><dd className="min-w-0">{v}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[128px_1fr] gap-3 px-3.5 py-2.5 text-sm">
              <dt className="font-bold text-[var(--dim)]">Giá tại nguồn</dt>
              <dd className="min-w-0">{detail.priceNote}{detail.sourceDate ? ` · nguồn ${detail.sourceDate}` : ""}{detail.checked ? ` · kiểm tra ${detail.checked}` : ""}</dd>
            </div>
          </dl>
          {detail.source && (
            <a href={detail.source} target="_blank" rel="noreferrer" className="mt-2.5 flex min-h-11 items-center gap-1.5 text-sm font-black text-[var(--teal)]">
              <ExternalLink size={15} /> Nguồn giá & thông số
            </a>
          )}
          <p className="text-xs text-[var(--dim)]">Giá là snapshot tại thời điểm kiểm tra, không phải giá bán live; chi phí vận hành/chăm sóc là ước tính có giả định ghi kèm. Hình là minh họa nguyên bản trong game.</p>
          {buyBlock(game, detail)
            ? <div className="pt-3"><Locked text={buyBlock(game, detail)!} /></div>
            : (
              <div className="mt-3.5 flex gap-2">
                <button type="button" disabled={game.money < priceOf(detail)} onClick={() => { buy(detail); setDetail(null); }}
                  className="min-h-12 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] font-black text-[var(--text)] disabled:opacity-35">
                  {game.money < priceOf(detail) ? "Chưa đủ tiền" : `Mua ngay · ${moneyFmt(priceOf(detail), c)}`}</button>
                <button type="button" aria-label={`Thêm ${detail.name} vào giỏ`} onClick={() => { setCart([...cart, detail.id]); setDetail(null); }}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/9"><ShoppingCart size={18} /></button>
              </div>
            )}
        </Sheet>
      )}

      {(game.inventory ?? []).length > 0 && (
        <section className="mt-6">
          <h3 className="font-black">Đồ của tôi — bán lại / tặng / cầm cố</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(game.inventory ?? []).map(x => {
              const years = Math.max(0, game.year - x.year);
              const value = Math.round(x.price * Math.max(.18, .72 - years * .09) * (x.condition / 100));
              return (
                <div key={x.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                  <b className="text-sm">{x.name}</b>
                  <p className="num text-xs text-[var(--dim)]">Mua {x.year} · tình trạng {x.condition}/100 · giá trị còn {moneyFmt(value, c)}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" className="min-h-10 rounded-full bg-[var(--teal)] px-3 text-xs font-black text-[var(--on-teal)]" onClick={() => update(g => {
                      const day = gameDay(g); g.relCooldown ??= {};
                      if ((g.relCooldown[`use:${x.id}`] ?? 0) > day) return `Hôm nay bạn đã dùng ${x.name.toLowerCase()} đủ rồi — mai lại tiếp, điểm không farm được.`;
                      g.relCooldown[`use:${x.id}`] = day + 1;
                      const u = USE_OF.find(([re]) => re.test(`${x.name} ${x.kind}`)) ?? USE_OF[7]!;
                      const got = applyFx(g, u[2]);
                      const it = (g.inventory ?? []).find(y => y.id === x.id); if (it) it.condition = Math.max(20, it.condition - 1);
                      const m = `Bạn dùng ${x.name.toLowerCase()}: ${u[1]}. ${fxText(got as never, c, true)}`; log(g, m); return m;
                    }, { act: "item-use" })}>Dùng ngay</button>
                    <button type="button" className="min-h-10 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 text-xs font-black text-[var(--text)]" onClick={() => update(g => {
                      g.inventory = (g.inventory ?? []).filter(y => y.id !== x.id); g.money += value;
                      const m = `Bán lại ${x.name.toLowerCase()} được ${moneyFmt(value, c)} sau khấu hao.`; log(g, m); return m;
                    }, { act: "item-sell" })}>Bán lại</button>
                    <button type="button" className="min-h-10 rounded-full bg-white/9 px-3 text-xs font-bold" onClick={() => update(g => {
                      const npc = g.rels.filter(r => !r.ex).sort((a, b) => b.trust - a.trust)[0];
                      if (!npc) return "Chưa có người thân/bạn bè trong danh bạ để tặng.";
                      g.inventory = (g.inventory ?? []).filter(y => y.id !== x.id);
                      const like = (npc.interests ?? []).some(l => x.name.toLowerCase().includes(l.toLowerCase().split(" ")[0] ?? "")); npc.trust = Math.min(100, npc.trust + (like ? 3 : 1)); npc.intimacy = Math.min(100, (npc.intimacy ?? 0) + (like ? 2 : 1)); npc.lastMemory = `được bạn tặng ${x.name.toLowerCase()} năm ${g.year}`;
                      const m = `Bạn tặng ${x.name.toLowerCase()} cho ${npc.name}. Họ nhớ món quà này rất lâu.`; log(g, m, "love"); return m;
                    }, { act: "item-gift" })}>Tặng người thân nhất</button>
                    <button type="button" className="min-h-10 rounded-full bg-white/9 px-3 text-xs font-bold" onClick={() => update(g => {
                      g.inventory = (g.inventory ?? []).filter(y => y.id !== x.id); g.money += Math.round(value * .55);
                      const m = `Cầm cố ${x.name.toLowerCase()}: nhận ngay ${moneyFmt(Math.round(value * .55), c)}, lãi cao — giải pháp lúc bí, không phải kế hoạch.`; log(g, m); return m;
                    }, { act: "item-pawn" })}>Cầm cố</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
