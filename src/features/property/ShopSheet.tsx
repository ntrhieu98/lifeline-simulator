import { useState } from "react";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { ri } from "@/game/random";
import { ensureExtra } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CATALOG, itemModel, type CatalogItem } from "./catalog";
import { Model3D, Sheet, Specs } from "./detailParts";

/* ---------------- cửa hàng / showroom ---------------- */
export function ShopSheet({ game, update, setNotice, kinds, title, onClose }: {
  game: Game; update: UpdateFn; setNotice: (s: string) => void; kinds: string[]; title: string; onClose: () => void;
}) {
  const items = CATALOG.filter(i => kinds.includes(i.kind));
  const [sel, setSel] = useState(items[0]!);
  const [compare, setCompare] = useState<CatalogItem | null>(null);
  const c = countryOf(game.country);
  const price = Math.round(sel.price * (0.82 + c.cost * 0.3));
  const owned = (game.inventory ?? []).filter(i => kinds.includes(i.kind));
  const buy = (installment: boolean) => {
    const upfront = installment ? Math.round(price * 0.25) : price;
    const debt = installment ? price - upfront : 0;
    const ok = update(g => {
      ensureExtra(g);
      if (g.money < upfront) return { ok: false, msg: `Cần ${moneyFmt(upfront, c)}${installment ? " trả trước" : ""} — chưa đủ.` };
      g.inventory ??= [];
      const plate = sel.kind === "car" || sel.kind === "motorbike"
        ? `${ri(11, 99)}${"ABCDEFGHKM"[ri(0, 9)]}-${ri(100, 999)}.${ri(10, 99)}` : undefined;
      g.inventory.push({
        id: `${sel.id}-${Date.now()}`, catalogId: sel.id, name: sel.name, kind: sel.kind, year: g.year,
        price, color: sel.color, condition: 100, km: 0, battery: 100, plate, upgrades: [], debt: debt || undefined,
      });
      if (debt > 0) {
        g.bank ??= { savings: 0, debt: 0, credit: 620, insured: false, license: false };
        g.bank.debt += debt;
      }
      if (!g.assets.includes(sel.name)) g.assets.push(sel.name);
      applyFx(g, { money: -upfront, happy: 10, fame: sel.price > 20000 ? 5 : 1, stress: installment ? 4 : -2 });
      const msg = `Bạn ${installment ? `trả góp (trả trước ${moneyFmt(upfront, c)}, nợ ${moneyFmt(debt, c)})` : "mua"} ${sel.name} màu ${sel.colorName} với giá ${moneyFmt(price, c)}${plate ? `, biển số ${plate}` : ""}. ${sel.tagline}`;
      log(g, msg, "year"); return { ok: true, msg };
    }, { act: "item-buy", cost: 1 });
    if (ok) onClose();
    else if (game.money < upfront) setNotice(`Cần ${moneyFmt(upfront, c)}${installment ? " trả trước" : ""} — chưa đủ.`);
  };
  return (
    <Sheet onClose={onClose}>
      <Model3D key={sel.id} label={`Model 3D ${sel.name}`} build={() => itemModel(sel)}
        height={320} dist={sel.kind === "car" ? 4.6 : sel.kind === "motorbike" ? 3.2 : 2.6}
        targetY={sel.kind === "car" ? 0.42 : 0.5} deps={[sel.id]} />
      <div className="p-5">
        <p className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">{title} · {game.city}</p>
        <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 py-2.5">
          {items.map(i => (
            <button key={i.id} type="button" aria-pressed={sel.id === i.id} onClick={() => setSel(i)}
              className={`min-h-11 shrink-0 rounded-full px-3.5 text-xs font-bold ${sel.id === i.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{i.name}</button>
          ))}
        </div>
        <h3 className="text-2xl font-black">{sel.name}</h3>
        <p className="text-sm text-[var(--dim)]">{sel.tagline} Màu {sel.colorName}.</p>
        <p className="num py-2 text-xl font-black text-[var(--accent)]">{moneyFmt(price, c)}
          <span className="pl-2 text-xs font-semibold text-[var(--dim)]">giá tại {c.name} · trả góp từ {moneyFmt(Math.round(price * 0.25), c)} + {moneyFmt(Math.round(price * 0.8 / 36), c)}/tháng ×36</span></p>
        <Specs rows={sel.specs} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.filter(i => i.id !== sel.id).map(i => (
            <button key={i.id} type="button" onClick={() => setCompare(compare?.id === i.id ? null : i)} aria-pressed={compare?.id === i.id}
              className={`min-h-9 rounded-full px-3 text-[11px] font-bold ${compare?.id === i.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>So với {i.name.split(" (")[0]}</button>
          ))}
        </div>
        {compare && (
          <div className="mt-3 rounded-2xl bg-white/5 p-3.5">
            <b className="text-sm">{sel.name} vs {compare.name}</b>
            <p className="pt-1 text-[13px] text-[var(--dim)]">
              Hiệu năng {sel.perf} vs {compare.perf} · Giá {moneyFmt(price, c)} vs {moneyFmt(Math.round(compare.price * (0.82 + c.cost * 0.3)), c)} · {compare.tagline}
            </p>
            <div className="pt-2"><Specs rows={compare.specs.slice(0, 6)} /></div>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={game.age < 16} onClick={() => buy(false)}
            className="min-h-13 rounded-2xl bg-[var(--accent)] px-3 font-bold text-[var(--on-accent)] disabled:opacity-40">Mua đứt</button>
          <button type="button" disabled={game.age < 18} onClick={() => buy(true)}
            className="min-h-13 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3 font-bold text-[var(--text)] disabled:opacity-40">Trả góp 36 tháng</button>
        </div>
        {!!owned.length && (
          <div className="mt-5">
            <h4 className="font-black">Đang sở hữu</h4>
            {owned.map(o => {
              const ageY = game.year - o.year;
              const value = Math.round(o.price * Math.pow(o.kind === "car" ? 0.88 : 0.78, ageY) * (o.condition / 100));
              return (
                <div key={o.id} className="mt-2 rounded-2xl border border-[var(--border)] bg-white/[.03] p-3.5 text-sm">
                  <b>{o.name}</b>
                  <p className="text-xs text-[var(--dim)]">
                    Mua {o.year} · tình trạng {o.condition}%{o.plate ? ` · biển ${o.plate} · ${(o.km ?? 0).toLocaleString("vi-VN")} km · đăng kiểm ${game.year + 1}` : ` · pin ${o.battery}%`}
                    {" "}· giá trị nay {moneyFmt(value, c)}{o.upgrades.length ? ` · ${o.upgrades.join(", ")}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => update(g => {
                      const it = g.inventory!.find(x => x.id === o.id)!;
                      const cost = o.kind === "car" ? 650 : o.kind === "motorbike" ? 140 : 180;
                      if (g.money < cost) return "Chưa đủ tiền bảo dưỡng.";
                      it.condition = clamp(it.condition + 22); if (it.battery !== undefined) it.battery = clamp(it.battery + 6);
                      applyFx(g, { money: -cost, stress: -3 });
                      return `Bảo dưỡng ${o.name} xong: tình trạng ${it.condition}%.`;
                    }, { act: "item-maintain", cost: 1 })} className="min-h-9 rounded-full bg-white/8 px-3 text-[11px] font-bold">Bảo dưỡng</button>
                    {(o.kind === "laptop" ? ["RAM 64 GB", "SSD 4 TB", "Pin mới"] : o.kind === "car" ? ["Mâm thể thao", "Phim cách nhiệt", "Độ pô"] : o.kind === "motorbike" ? ["Phuộc sau", "Đèn trợ sáng"] : ["Ốp titan"]).map(u => (
                      <button key={u} type="button" disabled={o.upgrades.includes(u)} onClick={() => update(g => {
                        const it = g.inventory!.find(x => x.id === o.id)!;
                        const cost = o.kind === "car" ? 1800 : 320;
                        if (g.money < cost) return "Chưa đủ tiền nâng cấp.";
                        it.upgrades.push(u); applyFx(g, { money: -cost, happy: 5 });
                        return `${o.name} được nâng cấp: ${u}.`;
                      }, { act: "item-upgrade", cost: 1 })} className="min-h-9 rounded-full bg-white/8 px-3 text-[11px] font-bold disabled:opacity-35">+ {u}</button>
                    ))}
                    <button type="button" onClick={() => update(g => {
                      const it = g.inventory?.find(x => x.id === o.id);
                      if (!it) return { ok: false, msg: "Không tìm thấy vật phẩm." };
                      const payoff = it.debt ?? 0;
                      const net = value - payoff;
                      if (g.money + net < 0) return { ok: false, msg: `Không đủ tiền tất toán phần nợ còn lại (${moneyFmt(payoff, c)}).` };
                      g.inventory = (g.inventory ?? []).filter(x => x.id !== o.id);
                      g.assets = g.assets.filter(a => a !== o.name);
                      if (payoff > 0 && g.bank) g.bank.debt = Math.max(0, g.bank.debt - payoff);
                      applyFx(g, { moneyExact: net });
                      const msg = `Bán ${o.name} được ${moneyFmt(value, c)}${payoff > 0 ? `, tất toán nợ trả góp ${moneyFmt(payoff, c)} (thực nhận ${moneyFmt(net, c)})` : ""} sau ${ageY} năm khấu hao.`;
                      log(g, msg); return { ok: true, msg };
                    }, { act: "item-sell", cost: 1 })} className="min-h-9 rounded-full bg-[var(--coral)]/20 px-3 text-[11px] font-bold">Bán {moneyFmt(value, c)}{o.debt ? ` (nợ ${moneyFmt(o.debt, c)})` : ""}</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Sheet>
  );
}
