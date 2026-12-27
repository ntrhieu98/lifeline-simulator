import { useState } from "react";
import { Camera, Home } from "lucide-react";
import { STICKER_LABELS } from "@/art/stickerChars";
import { PLATFORMS, ROOMS, SMART_ITEMS } from "@/game/diorama/catalog";
import { buyItemD, joinPlatformD, postPlatformD, upgradeRoomD } from "@/game/diorama/core";
import { replyD } from "@/game/diorama/npcChat";
import type { DioramaState } from "@/game/diorama/types";
import type { Game } from "@/game/types";
import { H, money, type Panel } from "./dioramaParts";

export function Panels({ panel, s, setS, setToast, appearance, setAppearance, female, snaps, onCapture }: {
  panel: Exclude<Panel, null>; s: DioramaState; setS: (s: DioramaState) => void;
  setToast: (t: string) => void; appearance: Game["appearance"];
  setAppearance: (a: Game["appearance"]) => void; female: boolean;
  snaps: { id: string; turn: number; age: number; event: string; mood: string; url: string }[];
  onCapture: () => void;
}) {
  const [q, setQ] = useState("");
  if (panel === "wardrobe") {
    const outfits = STICKER_LABELS.filter(([, , f]) => f === female);
    const cur = appearance.sticker?.outfit;
    return (<div><H>Tủ đồ</H>
      <p className="text-xs text-[var(--dim)]">Nhân vật trong cảnh đổi đồ ngay, gương mặt giữ nguyên. Bỏ chọn để về hình gốc theo tuổi.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {outfits.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={cur === id}
            onClick={() => setAppearance({ ...appearance, sticker: { face: 0, hair: 0, outfit: id, palette: 0, pattern: 0, expression: "smile", bg: 0 } })}
            className={`min-h-12 rounded-2xl px-3 text-sm font-black ${cur === id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/9"}`}>{label}</button>
        ))}
      </div>
      <button type="button" onClick={() => setAppearance({ ...appearance, sticker: undefined })}
        className="mt-2 min-h-11 w-full rounded-2xl bg-white/8 text-sm font-bold">Về hình gốc theo tuổi</button>
      <p className="pt-2 text-[11px] text-[var(--dim)]">Phím tắt: Space/Enter = Sống tiếp · Esc = đóng bảng/thoát Diorama.</p>
    </div>);
  }
  if (panel === "items") return (<div><H>Nội thất & Smart Items</H>
    <div className="mt-3 rounded-2xl border border-[var(--accent)]/50 bg-[var(--accent)]/8 p-3">
      <b className="flex items-center gap-2 text-sm"><Home size={16} /> {ROOMS[s.room]!.name}</b>
      <p className="text-xs text-[var(--dim)]">{ROOMS[s.room]!.desc} Thuê {money(ROOMS[s.room]!.rent)}/quý.</p>
      {s.room < 2 && <button type="button" onClick={() => { const r = upgradeRoomD(s); setS(r.state); setToast(r.msg); }}
        className="mt-2 min-h-11 w-full rounded-xl bg-[var(--accent)] font-black text-[var(--on-accent)]">
        Nâng cấp: {ROOMS[s.room + 1]!.name} · {money(ROOMS[s.room + 1]!.cost ?? 0)}</button>}
    </div>
    <div className="mt-3 space-y-2">{SMART_ITEMS.map(it => (
      <div key={it.id} className="rounded-2xl bg-white/6 p-3">
        <div className="flex justify-between gap-2"><b className="text-sm">{it.name}</b><span className="num text-sm font-black text-[var(--accent)]">{money(it.price)}</span></div>
        <p className="text-xs leading-relaxed text-[var(--soft)]">{it.desc}</p>
        <p className="pt-1 text-[11px] text-[var(--dim)]">Vị trí: {it.anchor} · tương tác: {it.animation} · mỗi quý: {Object.entries(it.passive).map(([k, v]) => `${k} ${v > 0 ? "+" : ""}${v}`).join(", ")} · mở: {it.unlocks}</p>
        <button type="button" disabled={s.items.includes(it.id)} onClick={() => { const r = buyItemD(s, it.id); setS(r.state); setToast(r.msg); }}
          className="mt-2 min-h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] text-sm font-black text-[var(--text)] disabled:opacity-40">
          {s.items.includes(it.id) ? "Đã có trong nhà" : `Mua ${it.name}`}</button>
      </div>))}</div>
  </div>);
  if (panel === "platforms") return (<div><H>Nền tảng & Creator</H>
    <input aria-label="Tìm nền tảng" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm nền tảng…"
      className="mt-2 min-h-11 w-full rounded-2xl border border-white/14 bg-white/7 px-3.5 text-sm" />
    <div className="mt-3 space-y-2">{PLATFORMS.filter(p => `${p.name} ${p.kind}`.toLowerCase().includes(q.toLowerCase())).map(def => {
      const p = s.platforms[def.id];
      return (<div key={def.id} className={`rounded-2xl p-3 ${def.adult ? "border border-[var(--coral)]/45 bg-[var(--coral)]/7" : "bg-white/6"}`}>
        <div className="flex justify-between gap-2"><b className="text-sm">{def.name}</b><span className="text-[11px] font-bold text-[var(--dim)]">{def.kind} · phí {def.fee}%</span></div>
        <p className="text-xs text-[var(--soft)]">{def.desc}</p>
        {p?.joined ? (<>
          <p className="num pt-1.5 text-xs font-bold">{p.followers.toLocaleString()} người theo dõi · {p.views.toLocaleString()} lượt xem · doanh thu {money(p.revenue)} · {p.posts} bài chờ quý này</p>
          {def.adult && (
            <div className="mt-2 space-y-1.5 text-xs">
              <label className="flex items-center gap-2">Giá subscription
                <input aria-label={`Giá subscription ${def.name}`} type="range" min={5} max={50} value={p.price} className="flex-1"
                  onChange={e => { const n = structuredClone(s); n.platforms[def.id]!.price = +e.target.value; setS(n); }} />
                <b className="num">${p.price}/tháng</b></label>
              <div className="flex flex-wrap gap-1.5">
                {([["anonymous", "Ẩn danh"], ["geoBlock", "Chặn vùng"], ["watermark", "Watermark"]] as const).map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={!!p[k]} onClick={() => { const n = structuredClone(s); n.platforms[def.id]![k] = !n.platforms[def.id]![k]; setS(n); }}
                    className={`min-h-9 rounded-full px-3 font-bold ${p[k] ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/9"}`}>{l}</button>))}
              </div>
              <p className="text-[11px] text-[var(--dim)]">Gói VIP, PPV, tip, livestream riêng, DM trả phí, custom request chỉ trong giới hạn đồng thuận của bạn. Không explicit trên hình nhân vật.</p>
            </div>)}
          <button type="button" onClick={() => { const r = postPlatformD(s, def.id); setS(r.state); setToast(r.msg); }}
            className="mt-2 min-h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] text-sm font-black text-[var(--text)]">Sản xuất nội dung {def.name}</button>
        </>) : (
          <button type="button" onClick={() => { const r = joinPlatformD(s, def.id); setS(r.state); setToast(r.msg); }}
            className="mt-2 min-h-10 w-full rounded-xl bg-white/10 text-sm font-black">
            {def.adult ? `Xác minh 18+ & mở ${def.name}` : `Tạo kênh ${def.name}`}</button>
        )}
      </div>);
    })}</div>
  </div>);
  if (panel === "inbox") return (<div><H>Tin nhắn NPC chủ động</H>
    <p className="text-xs text-[var(--dim)]">NPC nhớ câu trả lời, lời hứa và lần từ chối. Ép buộc/quấy rối không bao giờ được thưởng.</p>
    {!s.inbox.length && <p className="py-6 text-center text-sm text-[var(--dim)]">Chưa có tin nhắn. Sống tiếp vài quý — hoặc bật thoại trong Cài đặt 18+.</p>}
    <div className="mt-3 space-y-2.5">{s.inbox.slice(0, 10).map(m => {
      const n = s.npcs.find(x => x.id === m.npc)!;
      return (<div key={m.id} className="rounded-2xl bg-white/6 p-3">
        <b className="text-sm">{n.name} <span className="text-xs text-[var(--dim)]">· {n.account} · lượt {m.turn}</span></b>
        <p className="pt-1 text-sm leading-relaxed">“{m.text}”</p>
        {m.answered ? <p className="pt-1.5 text-xs font-bold text-[var(--teal)]">Đã trả lời: {m.answered}</p> : (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {([["intimate", "Đáp lại thân mật 18+"], ["romance", "Giữ lãng mạn"], ["later", "Hoãn"], ["decline", "Từ chối"], ["boundary", "Đặt ranh giới"], ["block", "Chặn / báo cáo"]] as const).map(([k, l]) => (
              <button key={k} type="button" onClick={() => { const r = replyD(s, m.id, k); setS(r.state); setToast(r.msg); }}
                className="min-h-9 rounded-full bg-white/10 px-3 text-xs font-bold">{l}</button>))}
          </div>)}
      </div>);
    })}</div>
  </div>);
  if (panel === "rels") return (<div><H>Quan hệ & ký ức</H>
    <div className="mt-3 space-y-2.5">{s.npcs.map(n => (
      <div key={n.id} className="rounded-2xl bg-white/6 p-3">
        <b>{n.name}, {n.age + Math.floor(s.turn / 4)}</b>
        <p className="text-xs text-[var(--dim)]">{n.role} · tính cách {n.personality} · {n.account} ({n.followers.toLocaleString()} follower){n.blocked ? " · ĐÃ CHẶN" : ""}</p>
        <p className="num pt-1 text-xs font-bold">Thân thiết {n.rel} · Tin tưởng {n.trust} · Hấp dẫn {n.attraction}</p>
        {n.memories.length ? n.memories.map((m, i) => <p key={i} className="pt-1 text-[13px] text-[var(--soft)]">· Lượt {m.turn}: {m.text}</p>)
          : <p className="pt-1 text-xs text-[var(--dim)]">Chưa có ký ức chung nào đáng kể.</p>}
      </div>))}</div>
  </div>);
  if (panel === "career") return (<div><H>Sự nghiệp & học vấn</H>
    <p className="pt-2 text-sm leading-relaxed">Cấp nghề <b>{s.career}/6</b> · lương {money(3400 + s.career * 1250)}/quý · danh tiếng {s.stats.reputation}.
      Thăng tiến đến từ storylet công việc, khóa học, side project và mạng lưới NPC nhớ ân tình.</p>
    <p className="pt-2 text-sm text-[var(--soft)]">Nhà: {ROOMS[s.room]!.name}. Smart items: {s.items.length}. Nền tảng đang hoạt động: {Object.values(s.platforms).filter(p => p.joined).length}.
      Cờ đời: {s.flags.length ? s.flags.join(", ") : "chưa có"}.</p>
  </div>);
  if (panel === "recap") return (<div><H>Life Recap — mười năm</H>
    <p className="text-xs text-[var(--dim)]">Snapshot cột mốc chụp từ canvas thật (WebP, IndexedDB). Tải từng ảnh để chia sẻ.</p>
    <button type="button" onClick={onCapture} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]"><Camera size={16} /> Chụp cột mốc hiện tại</button>
    {!!snaps.length && <p className="pt-2 text-xs font-bold text-[var(--teal)]">{snaps.length} snapshot của cuộc đời này · lưu WebP trong IndexedDB</p>}
    {!snaps.length && <p className="py-5 text-center text-sm text-[var(--dim)]">Chưa có snapshot. Chụp ngay ở nút trên, hoặc đi qua một biến cố lớn — game tự chụp khi cột mốc xảy ra.</p>}
    <div className="mt-3 grid grid-cols-2 gap-2">{snaps.map(x => (
      <figure key={x.id} className="overflow-hidden rounded-2xl bg-white/6">
        <img src={x.url} alt={`${x.event}, ${x.age} tuổi`} className="aspect-video w-full object-cover" />
        <figcaption className="p-2 text-[11px]"><b>{x.age} tuổi · {x.event}</b><br />{x.mood} · lượt {x.turn}
          <a href={x.url} download={`life-recap-${x.age}.webp`} className="mt-1 block font-black text-[var(--teal)]">Tải ảnh</a></figcaption>
      </figure>))}</div>
    <h3 className="mb-1 mt-4 text-sm font-black">Cột mốc trong nhật ký</h3>
    {s.log.filter(l => l.kind === "milestone" || l.kind === "adult").slice(0, 10).map((l, i) => (
      <p key={i} className="border-b border-white/7 py-2 text-[13px]"><b className="num text-[var(--accent)]">L{l.turn}</b> {l.text}</p>))}
  </div>);
  return (<div><H>Cài đặt nội dung</H>
    <p className="text-xs text-[var(--dim)]">Pack 18+ chỉ chạy khi người chơi xác nhận đủ 18 và mọi nhân vật liên quan ≥18. Cảnh quan hệ luôn fade-to-black, không explicit trên hình nhân vật.</p>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {([["safe", "An toàn"], ["romance", "Lãng mạn"], ["adult", "Người lớn 18+"]] as const).map(([r, l]) => (
        <button key={r} type="button" aria-pressed={s.rating === r}
          onClick={() => setS({ ...s, rating: r, dialogue: r === "adult" ? s.dialogue : r === "romance" ? "romance" : "off" })}
          className={`min-h-11 rounded-2xl text-xs font-black ${s.rating === r ? "bg-[var(--coral)] text-[var(--on-coral)]" : "bg-white/9"}`}>{l}</button>))}
    </div>
    {s.rating === "adult" && (
      <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border border-[var(--coral)]/45 bg-[var(--coral)]/8 p-3 text-sm">
        <input type="checkbox" checked={s.adultConfirmed} onChange={e => setS({ ...s, adultConfirmed: e.target.checked })} className="mt-0.5 h-5 w-5" />
        Tôi xác nhận mình đủ 18 tuổi. Bật have sex đồng thuận (fade-to-black), thoại NPC 18+ và nền tảng creator 18+.
      </label>)}
    <h3 className="mb-1.5 mt-4 text-sm font-black">Mức thoại NPC chủ động</h3>
    <div className="grid grid-cols-3 gap-2">
      {([["off", "Tắt"], ["romance", "Lãng mạn"], ["adult", "18+"]] as const).map(([d, l]) => (
        <button key={d} type="button" aria-pressed={s.dialogue === d} onClick={() => setS({ ...s, dialogue: d })}
          className={`min-h-11 rounded-2xl text-xs font-black ${s.dialogue === d ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/9"}`}>{l}</button>))}
    </div>
    <p className="pt-3 text-xs text-[var(--dim)]">Kiến trúc: headless core Pure TypeScript (dioramaCore) + Stage Director; avatar glTF Rocketbox chung rig/morph hiện có. Chưa chuyển VRM/R3F/Zustand/Draco/KTX2 trong vòng này.</p>
  </div>);
}
