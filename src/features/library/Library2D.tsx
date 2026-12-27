// Thư viện 2D painted toàn game (3D tắt cứng chờ chốt công nghệ):
// picker 530 identity lúc tạo nhân vật, studio sticker/paper-doll theo lớp,
// background gallery (>250 nền), cảnh live-action nhiều pose/nhịp camera
// có Chậm/Skip, và asset pack cộng đồng open-source (.lifechar/.lifepack/.zip
// kèm manifest + license + hash, import kiểm tra an toàn).
import { useEffect, useMemo, useRef, useState } from "react";
import { local, type PackAsset } from "@/services/localdb";
import { Download, FastForward, Play, Shuffle, Upload } from "lucide-react";
import { FIRST_GENERATED, PAINTED } from "@/art/avatarLib";
import { AVBG } from "@/art/avbg";
import { LIVE, POSES, SCENE } from "@/art/bg";
import { CTX } from "@/components/Character3D";
import { Avatar2D } from "@/components/Avatar2D";
import type { Appearance } from "@/game/appearance";
import { STICKER_CHARS, STICKER_LABELS } from "@/art/stickerChars";
import { Chips, card } from "@/components/ui";
import type { Game, UpdateFn } from "@/game/types";

export const REGIONS = ["Đông Á", "Đông Nam Á", "Nam Á", "Trung Á", "Tây Á", "Châu Phi", "Châu Âu", "Mỹ Latinh", "Bắc Mỹ", "Châu Đại Dương"];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
export const BG_COUNT = Object.keys(LIVE).length + Object.keys(SCENE).length + Object.keys(CTX).length + AVBG.length;

/* ---------- Cảnh live-action: nền painted + pose + camera, Chậm/Skip ---------- */
export function LiveAction({ bg, poses, beats, height = 340, label }: {
  bg: string; poses: string[]; beats: string[]; height?: number; label: string;
}) {
  const [i, setI] = useState(0);
  const last = Math.max(0, beats.length - 1);
  const pose = POSES[poses[i % poses.length] ?? ""];
  const cams = ["scale(1.06) translateX(-1.5%)", "scale(1.16) translateX(1.5%) translateY(-2%)", "scale(1.24) translateY(-4%)", "scale(1.1) translateX(-2%)"];
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border)]">
      <div className="relative overflow-hidden" style={{ height }} role="img" aria-label={label}>
        <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000" style={{ transform: cams[i % cams.length] }} />
        <div className="light-drift pointer-events-none absolute inset-0 bg-[radial-gradient(55%_42%_at_74%_16%,rgba(255,214,150,.38),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        {pose && <img key={poses[i % poses.length]} src={pose} alt="" className="actor-live absolute bottom-[7%] left-[8%] h-[82%] object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,.55)]" />}
        <p className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/68 px-3.5 py-2.5 text-sm font-semibold leading-snug text-white backdrop-blur-sm sm:left-auto sm:max-w-[58%]">{beats[i]}</p>
        <span className="num absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-black text-white">Nhịp {i + 1}/{beats.length}</span>
      </div>
      <div className="flex gap-2 bg-[var(--surface)] p-2.5">
        <button type="button" disabled={i >= last} onClick={() => setI(Math.min(last, i + 1))}
          className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)] disabled:opacity-40">
          <Play size={16} /> Chậm — nhịp tiếp</button>
        <button type="button" onClick={() => setI(i >= last ? 0 : last)}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-white/10 px-4 font-bold">
          <FastForward size={16} /> {i >= last ? "Xem lại" : "Skip nhanh"}</button>
      </div>
    </div>
  );
}

/* ---------- Picker 530 identity lúc tạo nhân vật ---------- */
export function AvatarPicker({ female, age, value, onPick }: {
  female: boolean; age: number; value?: number; onPick: (ix: number | undefined) => void;
}) {
  const [region, setRegion] = useState("Tất cả vùng");
  const [q, setQ] = useState("");
  const [show, setShow] = useState(18);
  const [shuf, setShuf] = useState(0);
  const rows = useMemo(() => {
    let r = PAINTED.slice(0, FIRST_GENERATED).map((p, ix) => ({ p, ix })).filter(({ p }) => p[0] === (female ? 1 : 0));
    const near = r.filter(({ p }) => age >= p[1] - 3 && age <= p[2] + 3);
    if (near.length >= 12) r = near;
    if (region !== "Tất cả vùng") r = r.filter(({ p }) => REGIONS[p[3]] === region);
    if (q.trim()) r = r.filter(({ p, ix }) => norm(`mau ${ix + 1} ${REGIONS[p[3]]} ${p[1]} ${p[2]} tuoi`).includes(norm(q)));
    if (shuf) r = [...r].sort((x, y) => ((x.ix * 2654435761 + shuf * 40503) >>> 0) % 997 - ((y.ix * 2654435761 + shuf * 40503) >>> 0) % 997);
    return r;
  }, [female, age, region, q, shuf]);
  const people = PAINTED.map((p, ix) => ({ p, ix })).slice(FIRST_GENERATED).filter(({ p }) => p[0] === (female ? 1 : 0) && p[4]);
  return (
    <section className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
      {people.length > 0 && <>
        <b className="text-sm">Nhân vật mới</b>
        <p className="pb-2 pt-0.5 text-xs text-[var(--dim)]">Hiện khi nhân vật 18–54 tuổi. Lúc nhỏ và khi về già dùng tranh có sẵn.</p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {people.map(({ p, ix }, n) => (
            <button key={ix} type="button" aria-pressed={value === ix} aria-label={`Chọn nhân vật mới ${n + 1}`} onClick={() => onPick(ix)}
              className={`overflow-hidden rounded-2xl border-2 bg-[#d9d2c8] ${value === ix ? "border-[var(--teal)]" : "border-transparent"}`}>
              <img src={p[4]} alt="" loading="lazy" className="aspect-[2/3] w-full object-contain object-bottom" />
            </button>
          ))}
        </div>
      </>}
      <b className="text-sm">Chọn tạo hình có sẵn — {FIRST_GENERATED} nhân vật</b>
      <p className="pb-2 pt-0.5 text-xs text-[var(--dim)]">Lọc sẵn theo giới và tuổi {age} (nới ±3 năm). Chọn xong thì giữ nguyên gương mặt này khi lớn lên.</p>
      <div className="flex gap-2">
        <input aria-label="Tìm mẫu tạo hình" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm: đông á, mẫu 120, 25 tuổi…"
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm" />
        <button type="button" onClick={() => { setShuf(s => s + 1); const r = rows[Math.floor(Math.random() * rows.length)]; if (r) onPick(r.ix); }}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-white/10 px-3.5 text-sm font-bold"><Shuffle size={15} /> Random</button>
        {value !== undefined && <button type="button" onClick={() => onPick(undefined)} className="min-h-11 shrink-0 rounded-2xl bg-white/10 px-3 text-sm font-bold">Bỏ chọn</button>}
      </div>
      <div className="pt-2"><Chips items={["Tất cả vùng", ...REGIONS]} value={region} onChange={setRegion} label="Vùng văn hóa của mẫu" /></div>
      <p className="num pb-1.5 text-xs font-bold text-[var(--dim)]">{rows.length} mẫu hợp bộ lọc{value !== undefined ? ` · đang chọn mẫu #${value + 1}` : ""}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {rows.slice(0, show).map(({ p, ix }) => (
          <button key={ix} type="button" aria-pressed={value === ix} aria-label={`Chọn mẫu ${ix + 1}, ${REGIONS[p[3]]}, ${p[1]} đến ${p[2]} tuổi`}
            onClick={() => onPick(ix)}
            className={`relative overflow-hidden rounded-2xl border-2 text-left ${value === ix ? "border-[var(--teal)]" : "border-transparent"}`}>
            <img src={AVBG[(ix * 37) % AVBG.length]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <img src={p[4]} alt="" loading="lazy" className="relative aspect-[3/4] w-full object-contain object-bottom" />
            <span className="num absolute inset-x-0 bottom-0 bg-black/62 px-2 py-1 text-[10px] font-black text-white">#{ix + 1} · {REGIONS[p[3]]} · {p[1]}–{p[2]}</span>
          </button>
        ))}
      </div>
      {show < rows.length && <button type="button" onClick={() => setShow(s => s + 36)} className="mt-2 min-h-11 w-full rounded-2xl bg-white/9 text-sm font-bold">Xem thêm {Math.min(36, rows.length - show)} mẫu</button>}
    </section>
  );
}

/* ---------- Studio sticker painted: nhân vật painted hạng A làm hình
   chính (không flat-vector), lớp = nền lung linh / khung / pose / hiệu ứng,
   recipe JSON lưu vào save. Lớp tóc/trang phục painted riêng sẽ bổ sung khi
   từng part đạt QC như 530 identity — không dùng hình xấu thay tạm. ---------- */
const FRAMES: [string, string][] = [
  ["Vòm vàng", "border-4 border-[#e8c877] shadow-[0_0_40px_rgba(232,200,119,.35)]"],
  ["Hồng phấn", "border-4 border-[#f2b8c6] shadow-[0_0_40px_rgba(242,184,198,.4)]"],
  ["Ngọc bích", "border-4 border-[#3ec6b8] shadow-[0_0_40px_rgba(62,198,184,.35)]"],
  ["Đêm sao", "border-4 border-[#7a8ad8] shadow-[0_0_44px_rgba(122,138,216,.45)]"],
  ["Không khung", "border border-white/15"],
];
const POSE_PICKS = ["", "relationship-03-cafe-laughing", "relationship-05-selfie-pose", "relationship-10-dancing-joy", "travel-event-04-beach-waving", "life-career-04-playing-guitar", "sport-16-trophy-victory", "travel-event-16-influencer-livestream", "relationship-02-offering-flowers"];
export function StickerStudio({ appearance: a, female, age, seed, onChange }: {
  appearance: Appearance; female: boolean; age: number; seed: number; onChange: (a: Appearance) => void;
}) {
  const st = a.sticker ?? { face: 0, hair: 0, outfit: "painted", palette: 0, pattern: 0, expression: "vui", bg: Math.abs(seed) % AVBG.length };
  const [pose, setPose] = useState("");
  const set = (p: Partial<typeof st>) => onChange({ ...a, sticker: { ...st, ...p } });
  const chip = (on: boolean) => `min-h-9 rounded-full px-3 text-xs font-bold ${on ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/9"}`;
  const exportWebp = async () => {
    const cv = document.createElement("canvas"); cv.width = 800; cv.height = 1200;
    const cx = cv.getContext("2d")!;
    const load = (src: string) => new Promise<HTMLImageElement>(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(i); i.src = src; });
    cx.drawImage(await load(AVBG[st.bg % AVBG.length]!), 0, 0, 800, 1200);
    const ix = a.identity;
    const src = a.customImage ?? (ix !== undefined ? PAINTED[ix]?.[4] : undefined);
    if (src) { const im = await load(src); const h = 1140, w = h * im.width / Math.max(1, im.height); cx.drawImage(im, (800 - w) / 2, 60, w, h); }
    if (pose && POSES[pose]) { const im = await load(POSES[pose]!); cx.drawImage(im, 470, 620, 300, 300 * im.height / Math.max(1, im.width)); }
    cv.toBlob(b => { if (b) saveBlob("avatar-sticker-painted.webp", b); }, "image/webp", .92);
  };
  return (
    <section className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
      <b className="text-sm">Nhãn dán — ghép lớp trên nhân vật đẹp của bạn</b>
      <p className="pt-0.5 text-xs text-[var(--dim)]">Ghép nhân vật của bạn với một trong {AVBG.length} nền, thêm khung và dáng rồi xuất ảnh. Đổi nền không đổi gương mặt.</p>
      <div className={`relative mx-auto mt-2 max-w-[300px] overflow-hidden rounded-[2rem] ${FRAMES[st.palette % FRAMES.length]![1]}`}>
        <Avatar2D appearance={{ ...a, sticker: st }} age={Math.max(3, age)} female={female} seed={seed} height={400} />
        {pose && POSES[pose] && <img src={POSES[pose]} alt="" className="actor-live absolute bottom-2 right-1 h-[46%] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,.5)]" />}
      </div>
      <div className="pt-3"><span className="text-[11px] font-black uppercase tracking-wider text-[var(--dim)]">Nhân vật nhãn dán (16+)</span>
        <div className="mt-1 grid grid-cols-4 gap-1.5">
          <button type="button" onClick={() => set({ outfit: "painted" })} className={`rounded-2xl border-2 p-2 text-[11px] font-black ${!STICKER_CHARS[st.outfit] ? "border-[var(--teal)]" : "border-white/12"}`}>Nhân vật của tôi</button>
          {STICKER_LABELS.filter(([, , f]) => f === female).map(([id, label]) => (
            <button key={id} type="button" aria-label={`Sticker ${label}`} aria-pressed={st.outfit === id} onClick={() => set({ outfit: id })}
              className={`relative overflow-hidden rounded-2xl border-2 ${st.outfit === id ? "border-[var(--teal)]" : "border-transparent"}`}>
              <img src={AVBG[(id.length * 31) % AVBG.length]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <img src={STICKER_CHARS[id]} alt="" loading="lazy" className="relative aspect-[3/4] w-full object-contain" />
              <span className="absolute inset-x-0 bottom-0 bg-black/62 px-1 py-0.5 text-[9px] font-black text-white">{label}</span>
            </button>
          ))}
        </div></div>
      <div className="pt-3"><span className="text-[11px] font-black uppercase tracking-wider text-[var(--dim)]">Khung sticker</span>
        <div className="mt-1 flex flex-wrap gap-1.5">{FRAMES.map(([t], i) => <button key={t} type="button" onClick={() => set({ palette: i })} className={chip(st.palette % FRAMES.length === i)}>{t}</button>)}</div></div>
      <div className="pt-2.5"><span className="text-[11px] font-black uppercase tracking-wider text-[var(--dim)]">Pose hành động đi kèm</span>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {POSE_PICKS.map((p, i) => <button key={p || "none"} type="button" onClick={() => setPose(p)} className={chip(pose === p)}>{i === 0 ? "Không pose" : ["Cafe cười", "Selfie", "Nhảy", "Biển", "Guitar", "Cúp vàng", "Livestream", "Tặng hoa"][i - 1]}</button>)}
        </div></div>
      <div className="pt-2.5"><span className="text-[11px] font-black uppercase tracking-wider text-[var(--dim)]">Nền lung linh — bấm để chọn</span>
        <div className="mt-1 grid grid-cols-6 gap-1.5">
          {Array.from({ length: 12 }, (_, i) => (st.bg + i * 29) % AVBG.length).map(ix => (
            <button key={ix} type="button" aria-label={`Nền họa tiết ${ix + 1}`} onClick={() => set({ bg: ix })}
              className={`overflow-hidden rounded-xl border-2 ${st.bg === ix ? "border-[var(--teal)]" : "border-transparent"}`}>
              <img src={AVBG[ix]} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" />
            </button>
          ))}
        </div></div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => set({ bg: Math.floor(Math.random() * AVBG.length) })} className="min-h-11 rounded-2xl bg-white/10 text-sm font-bold">Random nền</button>
        <button type="button" onClick={() => { set({ bg: Math.floor(Math.random() * AVBG.length), palette: Math.floor(Math.random() * FRAMES.length) }); setPose(POSE_PICKS[1 + Math.floor(Math.random() * (POSE_PICKS.length - 1))]!); }}
          className="min-h-11 rounded-2xl bg-white/10 text-sm font-bold">Random sticker</button>
        <button type="button" onClick={() => void exportWebp()} className="flex min-h-11 items-center justify-center gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] text-sm font-black text-[var(--text)]"><Download size={15} /> Xuất WebP</button>
      </div>
      <p className="num pt-2 text-[11px] text-[var(--dim)]">Recipe: nền #{st.bg + 1}/{AVBG.length} · khung {FRAMES[st.palette % FRAMES.length]![0]}{a.identity !== undefined ? ` · nhân vật #${a.identity + 1}` : " · nhân vật theo seed"} — xuất kèm trong .lifechar ở mục Thêm.</p>
    </section>
  );
}

/* ---------- Gallery background ---------- */
export function BackgroundGallery() {
  const [tab, setTab] = useState("Live-action");
  const [q, setQ] = useState("");
  const [packs, setPacks] = useState<PackAsset[]>([]);
  useEffect(() => {
    const load = () => { void local.listPackAssets().then(setPacks).catch(() => {}); };
    load(); window.addEventListener("mot-doi-packs", load);
    return () => window.removeEventListener("mot-doi-packs", load);
  }, []);
  const all: Record<string, [string, string][]> = {
    "Live-action": Object.entries(LIVE), "Cảnh sáng/tối/mưa": Object.entries(SCENE),
    "Bối cảnh đời sống": Object.entries(CTX), "Nền avatar lung linh": AVBG.map((s, i) => [`hoa-tiet-${i + 1}`, s] as [string, string]),
    "Pose hành động": Object.entries(POSES),
    ...(packs.length ? { "Pack của tôi": packs.map(x => [`${x.pack} · ${x.path}`, x.dataUrl] as [string, string]) } : {}),
  };
  const rows = (all[tab] ?? []).filter(([k]) => !q.trim() || norm(k).includes(norm(q)));
  return (
    <section className={`${card} mt-4`}>
      <b>Ảnh nền: {BG_COUNT} nền, {Object.keys(POSES).length} dáng</b>
      <p className="pb-2 pt-0.5 text-xs text-[var(--dim)]">Bấm một nền để tải ảnh về.</p>
      <Chips items={Object.keys(all)} value={tab} onChange={setTab} label="Nhóm background" />
      <input aria-label="Tìm background" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm: cafe, cruise, wedding, gym…"
        className="mb-2 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {rows.slice(0, 60).map(([k, src]) => (
          <a key={k} href={src} download={`${k}.webp`} className="relative overflow-hidden rounded-2xl" aria-label={`Tải background ${k}`}>
            <img src={src} alt={k} loading="lazy" className="aspect-[4/3] w-full bg-[var(--surface2)] object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-black/62 px-2 py-1 text-[10px] font-black text-white">{k}</span>
          </a>
        ))}
      </div>
      {rows.length > 60 && <p className="num pt-2 text-xs text-[var(--dim)]">Đang hiện 60/{rows.length} — gõ tìm kiếm để lọc tiếp.</p>}
    </section>
  );
}

/* ---------- Asset pack cộng đồng: zip stored + manifest/license/hash ---------- */
export function saveBlob(name: string, b: Blob) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (d: Uint8Array) => { let c = 0xffffffff; for (const b of d) c = CRC[(c ^ b) & 255]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zipStore(files: [string, Uint8Array][]): Blob {
  const enc = new TextEncoder(); const parts: Uint8Array[] = []; const central: Uint8Array[] = []; let off = 0;
  for (const [name, data] of files) {
    const n = enc.encode(name), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
    parts.push(new Uint8Array(h.buffer), n, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), n);
    off += 30 + n.length + data.length;
  }
  const csize = central.reduce((x, p) => x + p.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, csize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)] as BlobPart[], { type: "application/zip" });
}
async function unzip(buf: ArrayBuffer): Promise<Map<string, Uint8Array>> {
  const d = new DataView(buf), out = new Map<string, Uint8Array>(); let o = 0;
  while (o + 30 <= buf.byteLength && d.getUint32(o, true) === 0x04034b50) {
    const method = d.getUint16(o + 8, true), size = d.getUint32(o + 18, true);
    const nl = d.getUint16(o + 26, true), xl = d.getUint16(o + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(buf, o + 30, nl));
    const start = o + 30 + nl + xl, raw = new Uint8Array(buf, start, size);
    if (name.includes("..") || name.startsWith("/")) throw new Error(`Đường dẫn không an toàn trong pack: ${name}`);
    if (method === 0) out.set(name, raw.slice());
    else if (method === 8) {
      const ds = new DecompressionStream("deflate-raw");
      out.set(name, new Uint8Array(await new Response(new Blob([raw.slice()] as BlobPart[]).stream().pipeThrough(ds)).arrayBuffer()));
    } else throw new Error("Pack dùng cách nén game chưa đọc được — hãy nén zip thường.");
    o = start + size;
  }
  if (!out.size) throw new Error("File zip trống hoặc hỏng.");
  return out;
}
const sha = async (d: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", d as BufferSource))].map(b => b.toString(16).padStart(2, "0")).join("");
const dataUrl = (d: Uint8Array, type: string) => new Promise<string>(r => { const f = new FileReader(); f.onload = () => r(String(f.result)); f.readAsDataURL(new Blob([d] as BlobPart[], { type })); });

export function AssetPacks({ game, update }: { game: Game; update: UpdateFn }) {
  const ref = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  const [author, setAuthor] = useState("");
  const [license, setLicense] = useState("CC BY 4.0");
  const manifest = (kind: string, assets: object[]) => ({
    schema: "mot-doi/asset-pack", version: 1, kind, name: `${game.name} — ${kind}`,
    author: author.trim() || "Người chơi Một Đời", license, created: new Date().toISOString(),
    game: "Một Đời (2D painted, 3D disabled)", assets,
  });
  const exportChar = async () => {
    const ix = game.appearance.identity;
    const src = game.appearance.customImage ?? (ix !== undefined ? PAINTED[ix]?.[4] : undefined);
    let image = "";
    if (src) { const d = new Uint8Array(await (await fetch(src)).arrayBuffer()); image = await dataUrl(d, "image/webp"); }
    saveBlob(`${game.name}.lifechar`, new Blob([JSON.stringify({ ...manifest("character", []), character: { name: game.name, female: game.female, age: game.age, appearance: game.appearance, traits: game.traits, seed: game.seed }, image }, null, 2)], { type: "application/json" }));
    setNote("Đã xuất .lifechar: tạo hình/recipe sticker + ảnh avatar + manifest/license.");
  };
  const exportPack = async () => {
    const picks: [string, string][] = [
      ...Object.entries(LIVE).slice(0, 8).map(([k, s]) => [`backgrounds/${k}.webp`, s] as [string, string]),
      ...Object.entries(POSES).slice(0, 8).map(([k, s]) => [`poses/${k}.webp`, s] as [string, string]),
    ];
    const files: [string, Uint8Array][] = []; const assets: object[] = [];
    for (const [name, src] of picks) {
      const d = new Uint8Array(await (await fetch(src)).arrayBuffer());
      files.push([name, d]); assets.push({ path: name, type: name.split("/")[0], bytes: d.length, sha256: await sha(d) });
    }
    files.unshift(["manifest.json", new TextEncoder().encode(JSON.stringify(manifest("lifepack", assets), null, 2))]);
    files.push(["LICENSE.txt", new TextEncoder().encode(`License: ${license}\nAuthor: ${author.trim() || "Người chơi Một Đời"}\nPack cộng đồng cho game Một Đời. Ghi công tác giả khi chia sẻ lại.\n`)]);
    files.push(["README.md", new TextEncoder().encode("# Creator Kit — Một Đời\n\nThay ảnh trong backgrounds/ poses/ avatars/ (WebP/PNG/JPEG, mỗi ảnh < 3MB), giữ manifest.json + LICENSE.txt, nén zip rồi import trong game. Avatar nên trong suốt hoặc nền họa tiết, không nền trắng; nhân vật dưới 18 không styling người lớn.\n")]);
    saveBlob("mot-doi-cong-dong.lifepack.zip", zipStore(files));
    setNote("Đã xuất .lifepack.zip kèm manifest.json (hash SHA-256 từng ảnh), LICENSE.txt và Creator Kit README.");
  };
  const importFile = async (f: File) => {
    try {
      if (f.size > 40 * 1024 * 1024) throw new Error("Pack quá 40MB — hãy chia nhỏ.");
      if (/\.(lifechar|json)$/i.test(f.name)) {
        const j = JSON.parse(await f.text()) as { schema?: string; license?: string; character?: { appearance?: Appearance; name?: string }; image?: string; appearance?: Appearance; name?: string };
        // Hai dạng .lifechar của chính game đều nạp được: tạo hình (Thư viện)
        // và bản lưu đầy đủ (mục Thêm) — không bắt người chơi đoán định dạng.
        if (!j.character?.appearance && j.appearance) j.character = { appearance: j.appearance, name: j.name };
        if (!j.character?.appearance) throw new Error("File thiếu tạo hình nhân vật (character.appearance) — không phải .lifechar hợp lệ.");
        if (j.image && !/^data:image\/(webp|png|jpeg);base64,/.test(j.image)) throw new Error("Ảnh trong file không phải WebP/PNG/JPEG.");
        if ((j.image?.length ?? 0) > 500000) throw new Error("Ảnh avatar quá lớn cho save (tối đa ~350KB) — hãy nén WebP nhỏ hơn.");
        update(g => { g.appearance = { ...j.character!.appearance!, ...(j.image ? { customImage: j.image, sticker: undefined } : {}) }; return ""; }, { silent: true });
        setNote(`Đã nạp tạo hình "${j.character.name ?? f.name}" (${j.license ?? "không ghi license"}) — nhân vật của bạn đổi diện mạo ngay.`);
        return;
      }
      const files = await unzip(await f.arrayBuffer());
      const mf = files.get("manifest.json");
      if (!mf) throw new Error("Pack thiếu manifest.json — Creator Kit yêu cầu manifest + license + tác giả.");
      const m = JSON.parse(new TextDecoder().decode(mf)) as { name?: string; author?: string; license?: string; version?: number; assets?: { path: string; sha256?: string }[] };
      if (!m.license || !m.author) throw new Error("Manifest thiếu author hoặc license — pack cộng đồng phải ghi công rõ ràng.");
      let checked = 0, avatars = 0; let firstAvatar = "";
      const keep: PackAsset[] = [];
      for (const [name, d] of files) {
        if (/\.(exe|dll|sh|js|html|svg)$/i.test(name)) throw new Error(`Pack chứa file không an toàn: ${name}`);
        if (/\.(webp|png|jpe?g)$/i.test(name)) {
          if (d.length > 3 * 1024 * 1024) throw new Error(`Ảnh ${name} quá 3MB.`);
          const declared = m.assets?.find(x => x.path === name)?.sha256;
          if (declared && declared !== await sha(d)) throw new Error(`Hash không khớp cho ${name} — pack có thể đã bị sửa.`);
          checked++;
          const url = await dataUrl(d, name.endsWith(".png") ? "image/png" : /\.jpe?g$/i.test(name) ? "image/jpeg" : "image/webp");
          keep.push({ pack: m.name ?? f.name, author: m.author, license: m.license, path: name, kind: name.split("/")[0] ?? "khác", dataUrl: url, imported_at: new Date().toISOString() });
          if (name.startsWith("avatars/") && d.length < 350000) { avatars++; if (!firstAvatar) firstAvatar = url; }
        }
      }
      await local.putPackAssets(keep);
      window.dispatchEvent(new Event("mot-doi-packs"));
      if (firstAvatar) update(g => { g.appearance = { ...g.appearance, customImage: firstAvatar, sticker: undefined }; return ""; }, { silent: true });
      setNote(`Import an toàn xong: "${m.name ?? f.name}" của ${m.author} (${m.license}, v${m.version ?? 1}) — ${checked} ảnh qua kiểm tra hash/kích thước/định dạng${avatars ? `, đã áp avatar đầu tiên trong avatars/` : ""}. Toàn bộ ảnh đã ghi vĩnh viễn vào thư viện trên máy này (mục “Pack của tôi” trong Thư viện background), còn nguyên sau khi tải lại trang.`);
    } catch (e) { setNote(e instanceof Error ? e.message : "Không đọc được pack."); }
  };
  return (
    <section className={`${card} mt-4`}>
      <b>Asset pack cộng đồng open-source</b>
      <p className="pb-2 pt-0.5 text-xs text-[var(--dim)]">Xuất nhân vật .lifechar, pack ảnh .lifepack/.zip (manifest, license, hash SHA-256, Creator Kit), hoặc import pack người khác chia sẻ — game kiểm tra đường dẫn, định dạng, kích thước và hash trước khi nạp.</p>
      <div className="flex flex-wrap gap-2">
        <input aria-label="Tên tác giả pack" value={author} onChange={e => setAuthor(e.target.value)} placeholder="Tên tác giả"
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm" />
        <select aria-label="License của pack" value={license} onChange={e => setLicense(e.target.value)} className="min-h-11 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm">
          {["CC BY 4.0", "CC BY-SA 4.0", "CC0 1.0", "MIT", "Chỉ dùng cá nhân"].map(l => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => void exportChar()} className="flex min-h-11 items-center justify-center gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] text-[13px] font-black text-[var(--text)]"><Download size={14} /> .lifechar</button>
        <button type="button" onClick={() => void exportPack()} className="flex min-h-11 items-center justify-center gap-1 rounded-2xl bg-white/10 text-[13px] font-bold"><Download size={14} /> Pack .zip</button>
        <button type="button" onClick={() => ref.current?.click()} className="flex min-h-11 items-center justify-center gap-1 rounded-2xl bg-[var(--accent)] text-[13px] font-black text-[var(--on-accent)]"><Upload size={14} /> Import</button>
      </div>
      <input ref={ref} type="file" accept=".lifechar,.lifepack,.zip,.json" className="hidden" aria-label="Chọn file asset pack"
        onChange={e => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
      {note && <p role="status" className="mt-2 rounded-2xl bg-white/6 p-3 text-sm">{note}</p>}
    </section>
  );
}
