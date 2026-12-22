import { useState } from "react";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Model3D, Sheet, Specs } from "./detailParts";
import { buildDollhouse, HOMES, STYLES } from "./homes";

export function HomeSheet({ game, update, setNotice, onClose }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; onClose: () => void }) {
  const c = countryOf(game.country);
  const current = game.home ?? { id: game.age < 18 ? "nhapho" : "tro", style: "modern", condition: 86, boughtYear: game.year, rented: true, decor: [] };
  const [selId, setSelId] = useState(current.id);
  const [floor, setFloor] = useState(0);
  const [style, setStyle] = useState(current.style);
  const [roomId, setRoomId] = useState("");
  const [plan, setPlan] = useState(false);
  const home = HOMES.find(h => h.id === selId) ?? HOMES[0]!;
  const factor = 0.35 + c.cost * 0.95;
  const price = Math.round(home.price * factor), rent = Math.round(home.rent * factor);
  const room = home.rooms.find(r => r.id === roomId && r.floor === floor) ?? home.rooms.find(r => r.floor === floor);
  const hasBaby = (game.familyTree?.people ?? []).some(p => p.parents.includes(game.familyTree!.selfId) && game.year - p.birthYear < 4) || game.age < 4;
  const ROOM_ITEMS: Record<string, [string, string][]> = {
    living: [["Sofa 3 chỗ + gối", "Ngồi xem phim, tiếp khách"], ["TV OLED 65″ 4K 144Hz", "Phim, bóng đá, game"], ["Bàn trà gỗ óc chó", "Trà và sách đang đọc dở"], ["Cây trầu bà", "Lọc không khí, tưới 2 lần/tuần"]],
    kitchen: [["Bếp từ 4 vùng + hút mùi", "Nấu bữa cơm nhà"], ["Tủ lạnh 610L inverter", "Đồ ăn cả tuần"], ["Bàn ăn + 4 ghế", "Bữa tối gia đình"], ["Máy pha cà phê", "Espresso mỗi sáng"]],
    bedroom: [["Giường king + đệm lò xo túi", "Ngủ 8 tiếng tử tế"], ["Tủ quần áo 3 cánh", "Toàn bộ tủ đồ của bạn"], ["Đèn ngủ ấm", "Đọc sách trước khi ngủ"]],
    kids: [["Giường trẻ em", "Chăn gối và thú bông"], [hasBaby ? "Nôi em bé" : "Bàn học nhỏ", hasBaby ? "Chăm con, ru ngủ" : "Bài tập và vẽ"], ["Khối đồ chơi gỗ", "Chơi cùng con"]],
    office: [["Bàn làm việc + laptop", "Deep work, code, AI"], ["Màn hình 27″ 4K", "Màn hình thứ hai"], ["Ghế công thái học", "Lưng cảm ơn bạn"], ["Kệ sách", "Sách nghề và tiểu thuyết"]],
    bath: [["Bồn tắm", "Ngâm mình cuối tuần"], ["Sen tắm mưa", "Tắm nhanh mỗi sáng"], ["Gương tròn đèn LED", "Chỉnh trang trước khi ra cửa"]],
    gym: [["Thảm tập", "Yoga tại nhà"], ["Kettlebell 8–16 kg", "Tập sức mạnh"], ["Ghế bench gập", "Ngực và tay"]],
    altar: [["Bàn thờ gia tiên", "Thắp hương ngày giỗ, Tết"], ["Đệm thiền", "Ngồi yên 15 phút"]],
    laundry: [["Máy giặt 10 kg inverter", "Giặt phơi"], ["Kho đồ", "Vali, đồ mùa đông, kỷ niệm"]],
  };
  const act = (label: string) => update(g => {
    const fx: Record<string, number> = /Ngủ|Ngâm|thiền|yên/.test(label) ? { health: 5, stress: -12, happy: 5 }
      : /laptop|Deep|code/.test(label) ? { smart: 5, stress: 3 }
      : /Nấu|cơm|Espresso/.test(label) ? { happy: 7, health: 3 }
      : /Tập|Yoga|sức/.test(label) ? { health: 7, looks: 3, stress: -7 }
      : /con|Chơi/.test(label) ? { happy: 10, social: 5 }
      : { happy: 6, stress: -6 };
    applyFx(g, fx);
    const msg = `Ở ${room?.name ?? "nhà"}: ${label}. Nhà không chỉ là chỗ ở — nó là nơi đời sống thật diễn ra.`;
    log(g, msg); return msg;
  }, { act: "home-activity", cost: 1 });
  const moveIn = (rented: boolean) => {
    const upfront = rented ? rent * 3 : Math.round(price * 0.3);
    if (!rented && !price) { setNotice("Phòng trọ chỉ cho thuê."); return; }
    if (game.money < upfront) { setNotice(`Cần ${moneyFmt(upfront, c)} ${rented ? "(cọc 2 tháng + tháng đầu)" : "trả trước 30%, còn lại vay thế chấp"}.`); return; }
    update(g => {
      g.home = { id: home.id, style, condition: 94, boughtYear: g.year, rented, decor: [] };
      applyFx(g, { money: -upfront, happy: 14, stress: rented ? 4 : 9, fame: home.id === "bietthu" ? 8 : 2 });
      if (!rented && !g.assets.includes(home.name)) g.assets.push(home.name);
      const msg = rented
        ? `Bạn thuê ${home.name} ở ${g.city}: ${home.area} m², ${home.floors} tầng, ${home.beds} phòng ngủ, ${moneyFmt(rent, c)}/tháng.`
        : `Bạn mua ${home.name} ở ${g.city} với giá ${moneyFmt(price, c)} (vay thế chấp 70% trong 20 năm). ${home.area} m² sàn, ${home.floors} tầng, hướng ${home.facing}. Ngày nhận chìa khóa, cả nhà đến xem.`;
      log(g, msg, "year"); return msg;
    }, { act: "home-move", cost: 1 });
    onClose();
  };
  return (
    <Sheet onClose={onClose}>
      {plan ? (
        <div className="bg-[#141926] p-4" style={{ height: 340 }}>
          <svg viewBox="-3.9 -2.7 7.8 5.4" className="h-full w-full" role="img" aria-label={`Sơ đồ mặt bằng tầng ${floor + 1}`}>
            {home.rooms.filter(r => r.floor === floor).map(r => (
              <g key={r.id} onClick={() => setRoomId(r.id)} className="cursor-pointer">
                <rect x={r.x} y={r.z} width={r.w} height={r.d} rx={0.06}
                  fill={room?.id === r.id ? "rgba(232,163,61,.35)" : "rgba(255,255,255,.07)"} stroke="#c8a24a" strokeWidth={0.035} />
                <text x={r.x + r.w / 2} y={r.z + r.d / 2} textAnchor="middle" fill="#f2ede4" fontSize={0.24} fontWeight={700}>{r.name}</text>
                <text x={r.x + r.w / 2} y={r.z + r.d / 2 + 0.32} textAnchor="middle" fill="#9aa3b8" fontSize={0.18}>
                  {Math.round(home.area * (r.w * r.d) / (7.2 * 4.6) / home.floors * home.floors / home.floors)} m²
                </text>
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <Model3D label={`${home.name} dollhouse cắt tường tầng ${floor + 1} — nội thất từng phòng`}
          build={() => buildDollhouse(home.rooms, home.floors, STYLES[style]!, floor, hasBaby)}
          height={340} dist={9.5} targetY={floor * 1.2 + 0.7} deps={[selId, floor, style, hasBaby]} />
      )}
      <div className="p-5">
        <div className="flex flex-wrap gap-1.5">
          {HOMES.map(h => (
            <button key={h.id} type="button" aria-pressed={selId === h.id} onClick={() => { setSelId(h.id); setFloor(0); setRoomId(""); }}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${selId === h.id ? "bg-white text-black" : "bg-white/8"}`}>
              {h.name}{current.id === h.id ? " · đang ở" : ""}
            </button>
          ))}
        </div>
        <h3 className="pt-3 text-2xl font-black">{home.name}</h3>
        <p className="text-sm text-[var(--dim)]">{home.desc} Tại {game.city}, {c.name}.</p>
        {current.id === home.id && <p className="mt-2 rounded-xl bg-white/5 px-3 py-2 text-[13px] italic text-[#d3d9e8]">
          {game.stats.stress > 65 ? "Phòng bừa hơn mọi khi: quần áo trên ghế, ly cà phê cũ — căn nhà đang ghi lại tháng khó của bạn. "
            : game.stats.stress < 35 ? "Nhà gọn và sáng, có hoa tươi trên bàn. " : ""}
          {(game.trophies?.length ?? 0) > 0 ? `Kệ cúp: ${game.trophies!.join(", ")}. ` : ""}
          {hasBaby ? "Đồ chơi và nôi em bé chiếm góc ấm nhất nhà. " : ""}
          {(game.memories?.length ?? 0) > 0 ? `Trên tường là những tấm ảnh của ${game.memories!.length} ký ức đã thành chuyện đời.` : "Tường còn trống — câu chuyện đang được viết."}
        </p>}
        <div className="pt-3">
          <Specs rows={[
            ["Diện tích sàn", `${home.area} m²${home.land ? ` · đất ${home.land} m²` : ""}`],
            ["Tầng / phòng", `${home.floors} tầng · ${home.beds} ngủ · ${home.baths} tắm`],
            ["Hướng / năm xây", `${home.facing} · ${home.year}`],
            ["Tình trạng", `${current.id === home.id ? current.condition : 92}%`],
            ["Giá mua", price ? moneyFmt(price, c) : "Chỉ cho thuê"],
            ["Thuê", `${moneyFmt(rent, c)}/tháng`],
            ["Phí quản lý + điện nước", `${moneyFmt(Math.round(rent * 0.22 + 60), c)}/tháng`],
            ["Vay thế chấp", price ? `70% · 20 năm · ~${moneyFmt(Math.round(price * 0.7 / 180), c)}/tháng` : "—"],
          ]} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {Array.from({ length: home.floors }, (_, f) => (
            <button key={f} type="button" aria-pressed={floor === f} onClick={() => { setFloor(f); setRoomId(""); }}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${floor === f ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>Tầng {f + 1}</button>
          ))}
          <button type="button" aria-pressed={plan} onClick={() => setPlan(v => !v)}
            className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${plan ? "bg-[var(--teal)] text-black" : "bg-white/8"}`}>{plan ? "Xem nhà cắt tường" : "Sơ đồ mặt bằng 2D"}</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {home.rooms.filter(r => r.floor === floor).map(r => (
            <button key={r.id} type="button" aria-pressed={room?.id === r.id} onClick={() => setRoomId(r.id)}
              className={`min-h-9 rounded-full px-3 text-[11px] font-bold ${room?.id === r.id ? "bg-white text-black" : "bg-white/8"}`}>{r.name}</button>
          ))}
        </div>
        {room && (
          <div className="mt-3 rounded-2xl bg-white/5 p-3.5">
            <b className="text-sm">{room.name} — trong phòng có:</b>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {(ROOM_ITEMS[room.kind] ?? ROOM_ITEMS.laundry!).map(([t, d]) => (
                <button key={t} type="button" disabled={game.actionsLeft <= 0 || current.id !== home.id} onClick={() => { act(`${t} — ${d.toLowerCase()}`); onClose(); }}
                  className="rounded-xl bg-white/[.05] px-3 py-2.5 text-left text-[13px] disabled:opacity-55">
                  <b className="block">{t}</b><span className="text-xs text-[var(--dim)]">{d}{current.id === home.id ? " · bấm để dùng (1 lượt)" : ""}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--dim)]">Phong cách trang trí</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {Object.entries(STYLES).map(([id, s]) => (
            <button key={id} type="button" aria-pressed={style === id} onClick={() => {
              setStyle(id);
              if (current.id === home.id) update(g => { g.home = { ...current, style: id }; }, { silent: true });
            }} className={`flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-bold ${style === id ? "bg-white text-black" : "bg-white/8"}`}>
              <span className="flex"><i className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: s.wall }} /><i className="-ml-1 h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: s.accent }} /></span>
              {s.name}
            </button>
          ))}
        </div>
        {current.id !== home.id ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" disabled={game.age < 18 || game.actionsLeft <= 0} onClick={() => moveIn(true)}
              className="min-h-13 rounded-2xl bg-white px-3 font-bold text-black disabled:opacity-40">Thuê {moneyFmt(rent, c)}/tháng</button>
            <button type="button" disabled={game.age < 18 || game.actionsLeft <= 0 || !price} onClick={() => moveIn(false)}
              className="min-h-13 rounded-2xl bg-[var(--accent)] px-3 font-bold text-[var(--on-accent)] disabled:opacity-40">Mua · vay 70%</button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button type="button" onClick={() => update(g => {
              const cost = Math.round(400 * factor + home.area * 4);
              if (g.money < cost) return "Chưa đủ tiền sửa chữa.";
              g.home = { ...current, condition: clamp(current.condition + 18) };
              applyFx(g, { money: -cost, happy: 6 });
              return `Sửa chữa, sơn lại, chống thấm — nhà về tình trạng ${g.home.condition}%.`;
            }, { act: "home-repair", cost: 1 })} className="min-h-11 rounded-xl bg-white/8 text-xs font-bold">Sửa chữa</button>
            <button type="button" onClick={() => update(g => {
              const cost = Math.round(2500 * factor);
              if (g.money < cost) return "Chưa đủ tiền nâng cấp nội thất.";
              g.home = { ...current, decor: [...current.decor, `Nội thất mới ${g.year}`], condition: clamp(current.condition + 8) };
              applyFx(g, { money: -cost, happy: 9, fame: 2 });
              return "Nội thất mới theo phong cách bạn chọn. Nhà trông như tạp chí — ít nhất tuần đầu.";
            }, { act: "home-decor", cost: 1 })} className="min-h-11 rounded-xl bg-white/8 text-xs font-bold">Nâng cấp nội thất</button>
            <button type="button" disabled={current.rented} onClick={() => update(g => {
              const value = Math.round(price * Math.pow(1.045, g.year - current.boughtYear) * (current.condition / 100));
              g.home = { id: "tro", style: current.style, condition: 85, boughtYear: g.year, rented: true, decor: [] };
              g.assets = g.assets.filter(a => a !== home.name);
              applyFx(g, { moneyExact: Math.round(value * 0.55), happy: -4, stress: 8 });
              const msg = `Bán ${home.name} được ${moneyFmt(value, c)} (sau khi trả phần vay còn lại, bạn cầm về ${moneyFmt(Math.round(value * 0.55), c)}).`;
              log(g, msg, "year"); return msg;
            }, { act: "home-sell", cost: 1 })} className="min-h-11 rounded-xl bg-[var(--coral)]/20 text-xs font-bold disabled:opacity-35">Bán nhà</button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
