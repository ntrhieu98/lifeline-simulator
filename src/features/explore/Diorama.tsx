// Living Diorama (desktop/landscape trước): canvas 3D full viewport,
// Top Bar glass, Right Panel 360px, Bottom Dock, nút SỐNG TIẾP (+1 Quý).
// Stage Director đọc metadata storylet từ dioramaCore (headless) và dàn dựng
// camera/ánh sáng/biểu cảm/animation/NPC. Mobile xếp dọc, không vỡ layout.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
Briefcase, Camera, Heart, Home, MessageCircle, Play, RotateCcw, Settings2,
Shirt, Smartphone, Sofa, X,
} from "lucide-react";
import { Character3D, type CameraView } from "@/components/Character3D";
import { appearanceForOrigin } from "@/game/appearance";
import { ART } from "@/art/art";
import { STICKER_LABELS } from "@/art/stickerChars";
import { countryOf, type Game } from "@/game/engine";
import {
MOOD_VI, PLATFORMS, ROOMS, SMART_ITEMS, advanceQuarter, ageOf, buyItemD,
chooseD, dominantMood, joinPlatformD, newDiorama, postPlatformD, quarterOf,
replyD, stageOfLife, upgradeRoomD, yearOf,
type ChoiceD, type DioramaState, type StageMeta, type StoryletD,
} from "@/game/dioramaCore";

/* ---------- Stage Director ---------- */
const CAMERA_VIEW: Record<StageMeta["camera"], CameraView> = {
  wide: "body", "two-shot": "three-quarter", close: "face", profile: "profile", orbit: "front",
};
const LIGHT_FILTER: Record<StageMeta["light"], string> = {
  dawn: "sepia(.18) brightness(1.08) hue-rotate(-8deg)",
  noon: "brightness(1.12) saturate(1.05)",
  golden: "sepia(.32) brightness(1.05) saturate(1.18)",
  neon: "saturate(1.3) contrast(1.08) hue-rotate(12deg)",
  midnight: "brightness(.78) saturate(.92) hue-rotate(8deg)",
};
const EXPR_POSE: Record<StageMeta["expression"], string> = {
  neutral: "idle", smile: "happy", shy: "shy", sad: "sad",
  angry: "angry", tired: "sad", inlove: "shy", surprised: "talk",
};
function direct(stage: StageMeta) {
  return {
    scene: stage.scene, view: CAMERA_VIEW[stage.camera],
    // animation chính; khi đứng yên thì biểu cảm lái morph/tư thế
    pose: stage.animation === "idle" ? EXPR_POSE[stage.expression] : stage.animation,
    filter: LIGHT_FILTER[stage.light],
    label: `${stage.camera} · ${stage.light} · ${String(stage.hour).padStart(2, "0")}:00 · ${stage.expression}/${stage.animation}`, hour: stage.hour,
  };
}

/* ---------- IndexedDB snapshots ---------- */
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const q = indexedDB.open("mot-doi-diorama", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("life_snapshots", { keyPath: "id" });
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}
async function saveSnapshot(row: { id: string; turn: number; age: number; event: string; mood: string; blob: Blob }) {
  const db = await idb();
  await new Promise<void>((res, rej) => {
    const tx = db.transaction("life_snapshots", "readwrite");
    tx.objectStore("life_snapshots").put(row);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}
async function loadSnapshots(): Promise<{ id: string; turn: number; age: number; event: string; mood: string; blob: Blob }[]> {
  const db = await idb();
  return new Promise((res, rej) => {
    const q = db.transaction("life_snapshots").objectStore("life_snapshots").getAll();
    q.onsuccess = () => res((q.result as { turn: number }[]).sort((a, b) => a.turn - b.turn) as never);
    q.onerror = () => rej(q.error);
  });
}

const PROP_ART: Record<string, string> = {
  coffee: ART["espresso"]!, mattress: ART["bed"]!, weights: ART["dumbbell"]!, pc: ART["pc"]!,
  camera: ART["camera"]!, plant: ART["aquarium"]!, robot: ART["robot"]!, sofa: ART["sofa"]!, piano: ART["piano"]!,
};
const glass = "border border-white/14 bg-[#121828]/86 shadow-2xl backdrop-blur-xl";
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
type Panel = "wardrobe" | "items" | "platforms" | "rels" | "career" | "inbox" | "recap" | "settings" | null;

export function Diorama({ game, onClose }: { game: Game; onClose: () => void }) {
  const [s, setS] = useState<DioramaState>(() => {
    try {
      const raw = localStorage.getItem(`diorama-${game.seed}`);
      if (raw) return JSON.parse(raw) as DioramaState;
    } catch { /* bắt đầu mới */ }
    const d = newDiorama(game.seed, game.name, game.rating);
    d.adultConfirmed = !!game.ageVerified;
    return d;
  });
  const [appearance, setAppearance] = useState(game.appearance);
  const [story, setStory] = useState<StoryletD | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [outcome, setOutcome] = useState("");
  const [panel, setPanel] = useState<Panel>(null);
  const [fade, setFade] = useState(false);
  const [toast, setToast] = useState("");
  const [snaps, setSnaps] = useState<{ id: string; turn: number; age: number; event: string; mood: string; url: string }[]>([]);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const canvasBox = useRef<HTMLDivElement>(null);
  const c = countryOf(game.country);
  const mood = dominantMood(s);
  const desktop = size.w >= 1024;

  useEffect(() => {
    const f = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, []);
  useEffect(() => { try { localStorage.setItem(`diorama-${game.seed}`, JSON.stringify(s)); } catch { /* đầy bộ nhớ */ } }, [s, game.seed]);
  const refreshSnaps = useCallback(async () => {
    try {
      const rows = await loadSnapshots();
      setSnaps(rows.filter(r => r.id.startsWith(`${game.seed}-`)).map(r => ({ ...r, url: URL.createObjectURL(r.blob) })));
    } catch { /* IndexedDB bị chặn: recap vẫn có nhật ký */ }
  }, [game.seed]);
  useEffect(() => { void refreshSnaps(); }, [refreshSnaps]);

  const npcLooks = useMemo(() => Object.fromEntries(s.npcs.map(n => [n.id, {
    appearance: appearanceForOrigin(game.country, c.region, n.female), age: n.age, female: n.female,
  }])), []); // eslint-disable-line react-hooks/exhaustive-deps

  const capture = useCallback(async (event: string, state: DioramaState) => {
    // Cảnh 2D painted: ghép ảnh nền + cutout nhân vật/NPC đang hiện thành
    // một khung WebP thật (trước đây tìm <canvas> của 3D đã tắt nên luôn lỗi).
    const box = canvasBox.current;
    const imgs = box ? Array.from(box.querySelectorAll("img")) : [];
    const bgImg = imgs[0];
    if (!bgImg) { setToast("Cảnh chưa dựng xong để chụp."); return; }
    await Promise.all(imgs.map(i => i.decode().catch(() => undefined)));
    const W = 1280, H = 720;
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d"); if (!ctx) { setToast("Trình duyệt không cho chụp khung hình."); return; }
    const cover = (img: HTMLImageElement) => {
      const r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * r, h = img.naturalHeight * r;
      ctx.drawImage(img, (W - w) / 2, (H - h) * 0.62, w, h);
    };
    if (bgImg.naturalWidth) cover(bgImg);
    const actors = imgs.slice(1).filter(i => i.naturalWidth > 0);
    actors.forEach((img, ix) => {
      const h = H * (ix === 0 ? 0.92 : 0.84);
      const w = h * (img.naturalWidth / img.naturalHeight);
      const cx = actors.length === 1 ? W / 2 : W * (ix === 0 ? 0.38 : 0.63);
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14;
      ctx.drawImage(img, cx - w / 2, H - h, w, h);
      ctx.restore();
    });
    const grad = ctx.createLinearGradient(0, H - 120, 0, H);
    grad.addColorStop(0, "rgba(8,10,18,0)"); grad.addColorStop(1, "rgba(8,10,18,.82)");
    ctx.fillStyle = grad; ctx.fillRect(0, H - 120, W, 120);
    ctx.fillStyle = "#f2ede4"; ctx.font = "800 34px 'Be Vietnam Pro', system-ui, sans-serif";
    ctx.fillText(`${state.name} · ${ageOf(state)} tuổi — ${event}`, 36, H - 58, W - 72);
    ctx.fillStyle = "#e8a33d"; ctx.font = "700 22px 'Be Vietnam Pro', system-ui, sans-serif";
    ctx.fillText(`Một Đời · Living Diorama · Quý ${quarterOf(state)}/${yearOf(state)} · ${MOOD_VI[dominantMood(state)]}`, 36, H - 24, W - 72);
    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, "image/webp", 0.86));
    if (!blob) return;
    const row = { id: `${game.seed}-${state.turn}-${Date.now()}`, turn: state.turn, age: ageOf(state), event, mood: dominantMood(state), blob };
    await saveSnapshot(row).catch(() => undefined);
    setS(p => ({ ...p, snapshots: [...p.snapshots, { id: row.id, turn: row.turn, age: row.age, event, mood: dominantMood(state) }] }));
    void refreshSnaps();
    setToast(`Đã chụp cột mốc: ${event} (${row.age} tuổi, WebP trong IndexedDB).`);
  }, [game.seed, refreshSnaps]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (e.key === "Escape") { if (panel) setPanel(null); else onClose(); }
      if ((e.key === " " || e.key === "Enter") && !story && !s.finished && !panel) { e.preventDefault(); liveRef.current(); }
    };
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [panel, story, s.finished, onClose]);
  const live = () => {
    const a = advanceQuarter(s);
    setS(a.state); setStory(a.storylet); setNotes(a.notes); setOutcome(""); setPanel(null);
  };
  const liveRef = useRef(live); liveRef.current = live;
  const pick = (choice: ChoiceD) => {
    if (!story) return;
    const r = chooseD(s, story, choice);
    setS(r.state); setOutcome(r.outcome);
    if (choice.fadeToBlack) { setFade(true); window.setTimeout(() => setFade(false), 1600); }
    if (story.milestone) window.setTimeout(() => void capture(story.title, r.state), 700);
    setStory(null);
  };

  const stage: StageMeta = story?.stage ?? {
    scene: "home", camera: panel === "wardrobe" || panel === "items" ? "orbit" : "wide",
    light: mood === "BurnedOut" || mood === "Heartbroken" ? "midnight" : mood === "Inspired" ? "golden" : "noon",
    expression: mood === "BurnedOut" ? "tired" : mood === "Heartbroken" ? "sad" : mood === "Inspired" ? "smile" : "neutral",
    animation: "idle", hour: 19,
  };
  const dir = direct(stage);
  const npc = stage.npc ? npcLooks[stage.npc] : undefined;
  const unread = s.inbox.filter(m => !m.answered).length;
  const hideRight = panel === "wardrobe" || panel === "items";

  const dock: [Panel, typeof Shirt, string, number?][] = [
    ["wardrobe", Shirt, "Tủ đồ"], ["items", Sofa, "Nội thất / Smart Items"],
    ["platforms", Smartphone, "Nền tảng"], ["inbox", MessageCircle, "Tin nhắn", unread],
    ["rels", Heart, "Quan hệ / Ký ức"], ["career", Briefcase, "Sự nghiệp"],
    ["recap", Camera, "Life Recap"], ["settings", Settings2, "Cài đặt 18+"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#10141f] text-[var(--text)] lg:block lg:overflow-hidden" role="dialog" aria-modal="true" aria-label="Living Diorama">
      {/* Layer 0: canvas */}
      <div ref={canvasBox} className="relative order-2 h-[400px] shrink-0 lg:absolute lg:inset-0 lg:h-auto" style={{ filter: dir.filter }}>
        <Character3D appearance={appearance} age={ageOf(s)} female={game.female} sky={c.sky}
          seed={game.seed + s.room * 17} wealth={s.room} lowQuality={game.lowQuality}
          height={desktop ? size.h : 400} scene={dir.scene} pose={dir.pose} view={dir.view} hour={dir.hour}
          npc={npc} capture distance={desktop ? 4.8 : 3.6} />
        {s.stats.cleanliness < 42 && (
          <span className="absolute bottom-24 left-4 rounded-full bg-black/65 px-3 py-1.5 text-[11px] font-bold text-amber-200">
            Phòng đang bừa ({s.stats.cleanliness}%) — khách sẽ mất thiện cảm
          </span>
        )}
        {!!s.items.length && (
          <div className="absolute bottom-3 left-3 z-10 flex max-w-[46%] flex-wrap gap-1.5" aria-label="Đồ trong phòng">
            {s.items.map(id => { const it = SMART_ITEMS.find(x => x.id === id); const img = PROP_ART[id]; if (!it || !img) return null; return (
              <span key={id} title={`${it.name} · ${it.anchor}`} className="flex items-center gap-1.5 rounded-full bg-black/62 py-1 pl-1 pr-2.5 text-[10px] font-bold text-amber-100 backdrop-blur">
                <img src={img} alt="" loading="lazy" decoding="async" className="h-6 w-8 rounded-full object-cover" />{it.anchor}
              </span>); })}
          </div>
        )}
        {stage.npc && s.npcs.find(n => n.id === stage.npc) && (
          <span className="absolute bottom-[16%] right-[8%] z-10 rounded-full bg-black/68 px-3 py-1.5 text-xs font-black text-white backdrop-blur">
            {s.npcs.find(n => n.id === stage.npc)!.name} · {s.npcs.find(n => n.id === stage.npc)!.role}
          </span>
        )}
        <div className="absolute inset-x-0 top-0 z-10 h-1 bg-white/12" role="progressbar" aria-valuenow={s.turn} aria-valuemin={0} aria-valuemax={40} aria-label={`Tiến độ 10 năm: lượt ${s.turn}/40`}>
          <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${Math.min(100, s.turn / 40 * 100)}%` }} />
        </div>
        {!!snaps.length && (
          <div className="pointer-events-none absolute left-4 top-24 hidden gap-1.5 lg:flex" aria-hidden>
            {snaps.slice(-4).map(x => <img key={x.id} src={x.url} alt="" className="h-14 w-20 rounded-md border-2 border-[#c8a24a]/80 object-cover shadow-xl" />)}
          </div>
        )}
        {fade && <div className="fadeblack pointer-events-none absolute inset-0 z-20 bg-black" aria-hidden />}
      </div>

      {/* Top Bar */}
      <header className={`order-1 z-30 m-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl px-4 py-3 lg:absolute lg:inset-x-4 lg:top-3 lg:m-0 ${glass}`}>
        <div className="min-w-0">
          <b className="block leading-tight">{s.name} · {ageOf(s)} tuổi</b>
          <span className="num text-xs text-[var(--dim)]">Quý {quarterOf(s)}/{yearOf(s)} · lượt {s.turn}/40 · {stageOfLife(s)} · {ROOMS[s.room]!.name}</span>
        </div>
        <span className="rounded-full bg-[var(--accent)]/18 px-3 py-1.5 text-xs font-black text-[var(--accent)]">{MOOD_VI[mood]} · {mood}</span>
        <div className="num flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold">
          <span className={s.money < 0 ? "text-[var(--coral)]" : "text-[var(--teal)]"}>{money(s.money)}</span>
          <span>Sức khỏe {s.stats.health}</span><span>Stress {s.stats.stress}</span>
          <span>Năng lượng {s.stats.energy}</span><span>Hạnh phúc {s.stats.happiness}</span>
          <span className="hidden xl:inline">Danh tiếng {s.stats.reputation} · Sạch {s.stats.cleanliness}</span>
        </div>
        <span className="hidden text-[10px] text-[var(--dim)] 2xl:inline">Stage Director: {dir.label}</span>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={() => void capture(`Quý ${quarterOf(s)}/${yearOf(s)} — ${ROOMS[s.room]!.name}`, s)}
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-bold"><Camera size={14} /> Chụp cột mốc</button>
          <button type="button" onClick={onClose} aria-label="Đóng Living Diorama" className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><X size={17} /></button>
        </div>
      </header>

      {/* Right Panel */}
      {!hideRight && (
        <aside className={`order-3 z-30 m-3 rounded-3xl p-4 lg:absolute lg:bottom-24 lg:right-4 lg:top-24 lg:m-0 lg:w-[360px] lg:overflow-y-auto ${glass}`}>
          {story ? (
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.18em] text-[var(--accent)]">
                {story.milestone ? "Cột mốc" : story.adult ? "Storylet 18+ · fade-to-black" : "Storylet"} · Quý {quarterOf(s)}/{yearOf(s)}
              </p>
              <h2 className="mt-1 text-2xl font-black leading-tight">{story.title}</h2>
              <p className="pt-2 text-[15px] leading-relaxed text-[#d3d9e8]">{story.body}</p>
              <div className="mt-4 space-y-2">
                {story.choices.map(choice => {
                  const locked = choice.lockMood?.includes(mood);
                  return (
                    <button key={choice.t} type="button" disabled={locked} onClick={() => pick(choice)}
                      className="min-h-14 w-full rounded-2xl border border-white/14 bg-white/7 px-4 py-3 text-left font-bold transition hover:border-[var(--accent)]/70 active:scale-[.99] disabled:opacity-40">
                      {choice.t}
                      {locked && <span className="block text-xs font-semibold text-[var(--coral)]">Khóa khi {MOOD_VI[mood]} — hãy hồi phục trước</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-black">{s.finished ? "Mười năm đã khép lại" : "Dòng đời"}</h2>
              {outcome && <p className="mt-2 rounded-2xl bg-[var(--accent)]/10 p-3 text-sm leading-relaxed">{outcome}</p>}
              {!!notes.length && <ul className="mt-2 space-y-1.5 text-[13px] text-[#c6cddd]">{notes.map((n, i) => <li key={i}>· {n}</li>)}</ul>}
              {s.finished && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setPanel("recap")} className="min-h-12 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]">Xem Life Recap</button>
                  <button type="button" onClick={() => { setS(newDiorama(game.seed + Date.now() % 99991, game.name, s.rating)); setNotes([]); setOutcome(""); }}
                    className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-white font-black text-black"><RotateCcw size={15} /> Chơi kiếp khác</button>
                </div>
              )}
              <h3 className="mb-2 mt-5 text-sm font-black">Người thân thiết</h3>
              <div className="space-y-2">
                {s.npcs.map(n => (
                  <button key={n.id} type="button" onClick={() => setPanel("rels")} className="w-full rounded-2xl bg-white/6 p-3 text-left">
                    <span className="flex justify-between gap-2"><b className="text-sm">{n.name}, {n.age + Math.floor(s.turn / 4)}</b><span className="num text-xs text-[var(--teal)]">{n.rel}</span></span>
                    <span className="text-xs text-[var(--dim)]">{n.role} · {n.personality} · {n.memories.length} ký ức</span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full bg-[var(--coral)]" style={{ width: `${n.rel}%` }} /></span>
                  </button>
                ))}
              </div>
              <h3 className="mb-1.5 mt-5 text-sm font-black">Nhật ký gần đây</h3>
              {s.log.slice(0, 7).map((l, i) => (
                <p key={i} className="border-b border-white/7 py-2 text-[13px] leading-relaxed text-[#c6cddd]">
                  <b className="num text-[var(--accent)]">L{l.turn}</b> {l.text}
                </p>
              ))}
            </div>
          )}
        </aside>
      )}

      {/* Drawer của dock */}
      {panel && (
        <section className={`order-4 z-40 m-3 max-h-[70dvh] overflow-y-auto rounded-3xl p-4 lg:absolute lg:bottom-24 lg:left-4 lg:m-0 lg:w-[430px] ${glass}`} aria-label="Bảng điều khiển">
          <button type="button" aria-label="Đóng bảng" onClick={() => setPanel(null)} className="float-right grid h-9 w-9 place-items-center rounded-full bg-white/10"><X size={16} /></button>
          <Panels panel={panel} s={s} setS={setS} setToast={setToast} appearance={appearance}
            setAppearance={setAppearance} female={game.female} snaps={snaps}
            onCapture={() => void capture(`Quý ${quarterOf(s)}/${yearOf(s)} — ${ROOMS[s.room]!.name}`, s)} />
        </section>
      )}

      {/* Bottom Dock + SỐNG TIẾP */}
      <footer className="order-5 z-30 m-3 flex flex-col gap-2 lg:absolute lg:inset-x-4 lg:bottom-4 lg:m-0 lg:flex-row lg:items-end">
        <nav className={`no-scrollbar flex gap-1 overflow-x-auto rounded-3xl p-2 ${glass}`} aria-label="Dock diorama">
          {dock.map(([id, Icon, label, badge]) => (
            <button key={label} type="button" aria-pressed={panel === id} onClick={() => setPanel(panel === id ? null : id)}
              className={`relative flex min-h-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-3 text-[10px] font-bold ${panel === id ? "bg-white text-black" : "text-[#c6cddd] hover:bg-white/8"}`}>
              <Icon size={19} />{label}
              {!!badge && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--coral)] px-1 text-[10px] font-black text-white">{badge}</span>}
            </button>
          ))}
        </nav>
        <button type="button" disabled={!!story || s.finished} onClick={live}
          className="flex min-h-16 items-center justify-center gap-2 rounded-3xl bg-[var(--accent)] px-7 text-lg font-black text-[var(--on-accent)] shadow-[0_14px_44px_rgba(232,163,61,.4)] transition active:scale-[.98] disabled:opacity-40 lg:ml-auto">
          <Play size={21} /> {s.finished ? "ĐÃ HẾT 40 LƯỢT" : story ? "HÃY CHỌN TRƯỚC" : "SỐNG TIẾP (+1 Quý)"}
        </button>
      </footer>
      {toast && (
        <button type="button" onClick={() => setToast("")} className="fixed bottom-28 left-1/2 z-[60] w-[min(92vw,480px)] -translate-x-1/2 rounded-2xl bg-white px-4 py-3 text-left text-sm font-bold text-black shadow-2xl">
          {toast}
        </button>
      )}
    </div>
  );
}

function H({ children }: { children: ReactNode }) { return <h2 className="text-lg font-black">{children}</h2>; }

function Panels({ panel, s, setS, setToast, appearance, setAppearance, female, snaps, onCapture }: {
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
      <p className="text-xs text-[var(--dim)]">Đổi trang phục cutout painted — nhân vật trong cảnh đổi ngay. Identity gốc (mặt/gene) không đổi; bỏ chọn để về hình painted theo tuổi.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {outfits.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={cur === id}
            onClick={() => setAppearance({ ...appearance, sticker: { face: 0, hair: 0, outfit: id, palette: 0, pattern: 0, expression: "smile", bg: 0 } })}
            className={`min-h-12 rounded-2xl px-3 text-sm font-black ${cur === id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/9"}`}>{label}</button>
        ))}
      </div>
      <button type="button" onClick={() => setAppearance({ ...appearance, sticker: undefined })}
        className="mt-2 min-h-11 w-full rounded-2xl bg-white/8 text-sm font-bold">Về hình painted theo tuổi (identity gốc)</button>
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
        <p className="text-xs leading-relaxed text-[#c6cddd]">{it.desc}</p>
        <p className="pt-1 text-[11px] text-[var(--dim)]">Vị trí: {it.anchor} · tương tác: {it.animation} · mỗi quý: {Object.entries(it.passive).map(([k, v]) => `${k} ${v > 0 ? "+" : ""}${v}`).join(", ")} · mở: {it.unlocks}</p>
        <button type="button" disabled={s.items.includes(it.id)} onClick={() => { const r = buyItemD(s, it.id); setS(r.state); setToast(r.msg); }}
          className="mt-2 min-h-10 w-full rounded-xl bg-white text-sm font-black text-black disabled:opacity-40">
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
        <p className="text-xs text-[#c6cddd]">{def.desc}</p>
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
                    className={`min-h-9 rounded-full px-3 font-bold ${p[k] ? "bg-[var(--teal)] text-black" : "bg-white/9"}`}>{l}</button>))}
              </div>
              <p className="text-[11px] text-[var(--dim)]">Gói VIP, PPV, tip, livestream riêng, DM trả phí, custom request chỉ trong giới hạn đồng thuận của bạn. Không explicit trên hình nhân vật.</p>
            </div>)}
          <button type="button" onClick={() => { const r = postPlatformD(s, def.id); setS(r.state); setToast(r.msg); }}
            className="mt-2 min-h-10 w-full rounded-xl bg-white text-sm font-black text-black">Sản xuất nội dung {def.name}</button>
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
        {n.memories.length ? n.memories.map((m, i) => <p key={i} className="pt-1 text-[13px] text-[#c6cddd]">· Lượt {m.turn}: {m.text}</p>)
          : <p className="pt-1 text-xs text-[var(--dim)]">Chưa có ký ức chung nào đáng kể.</p>}
      </div>))}</div>
  </div>);
  if (panel === "career") return (<div><H>Sự nghiệp & học vấn</H>
    <p className="pt-2 text-sm leading-relaxed">Cấp nghề <b>{s.career}/6</b> · lương {money(3400 + s.career * 1250)}/quý · danh tiếng {s.stats.reputation}.
      Thăng tiến đến từ storylet công việc, khóa học, side project và mạng lưới NPC nhớ ân tình.</p>
    <p className="pt-2 text-sm text-[#c6cddd]">Nhà: {ROOMS[s.room]!.name}. Smart items: {s.items.length}. Nền tảng đang hoạt động: {Object.values(s.platforms).filter(p => p.joined).length}.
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
          className={`min-h-11 rounded-2xl text-xs font-black ${s.rating === r ? "bg-[var(--coral)] text-black" : "bg-white/9"}`}>{l}</button>))}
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
          className={`min-h-11 rounded-2xl text-xs font-black ${s.dialogue === d ? "bg-white text-black" : "bg-white/9"}`}>{l}</button>))}
    </div>
    <p className="pt-3 text-xs text-[var(--dim)]">Kiến trúc: headless core Pure TypeScript (dioramaCore) + Stage Director; avatar glTF Rocketbox chung rig/morph hiện có. Chưa chuyển VRM/R3F/Zustand/Draco/KTX2 trong vòng này.</p>
  </div>);
}
