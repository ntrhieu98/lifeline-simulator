// Living Diorama (desktop/landscape trước): canvas 3D full viewport,
// Top Bar glass, Right Panel 360px, Bottom Dock, nút SỐNG TIẾP (+1 Quý).
// Stage Director đọc metadata storylet từ game/diorama (headless) và dàn dựng
// camera/ánh sáng/biểu cảm/animation/NPC. Mobile xếp dọc, không vỡ layout.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, Camera, Heart, MessageCircle, Play, RotateCcw, Settings2, Shirt, Smartphone, Sofa, X } from "lucide-react";
import { Character3D } from "@/components/Character3D";
import { appearanceForOrigin } from "@/game/appearance";
import { MOOD_VI, ROOMS, SMART_ITEMS } from "@/game/diorama/catalog";
import { advanceQuarter, ageOf, chooseD, dominantMood, newDiorama, quarterOf, stageOfLife, yearOf } from "@/game/diorama/core";
import type { ChoiceD, DioramaState, StageMeta, StoryletD } from "@/game/diorama/types";
import { countryOf } from "@/game/lookup";
import type { Game } from "@/game/types";
import { Panels } from "./DioramaPanels";
import { glass, money, PROP_ART, type Panel } from "./dioramaParts";
import { loadSnapshots, saveSnapshot } from "./dioramaSnapshots";
import { direct } from "./stageDirector";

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
    ctx.fillStyle = "var(--text)"; ctx.font = "800 34px 'Be Vietnam Pro', system-ui, sans-serif";
    ctx.fillText(`${state.name} · ${ageOf(state)} tuổi — ${event}`, 36, H - 58, W - 72);
    ctx.fillStyle = "var(--accent)"; ctx.font = "700 22px 'Be Vietnam Pro', system-ui, sans-serif";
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
    <div className="keep-dark fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[var(--bg)] text-[var(--text)] lg:block lg:overflow-hidden" role="dialog" aria-modal="true" aria-label="Living Diorama">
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
            {snaps.slice(-4).map(x => <img key={x.id} src={x.url} alt="" className="h-14 w-20 rounded-md border-2 border-[var(--accent)]/80 object-cover shadow-xl" />)}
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
              <p className="pt-2 text-[15px] leading-relaxed text-[var(--soft)]">{story.body}</p>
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
              {!!notes.length && <ul className="mt-2 space-y-1.5 text-[13px] text-[var(--soft)]">{notes.map((n, i) => <li key={i}>· {n}</li>)}</ul>}
              {s.finished && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setPanel("recap")} className="min-h-12 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]">Xem Life Recap</button>
                  <button type="button" onClick={() => { setS(newDiorama(game.seed + Date.now() % 99991, game.name, s.rating)); setNotes([]); setOutcome(""); }}
                    className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] font-black text-[var(--text)]"><RotateCcw size={15} /> Chơi kiếp khác</button>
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
                <p key={i} className="border-b border-white/7 py-2 text-[13px] leading-relaxed text-[var(--soft)]">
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
          <button type="button" aria-label="Đóng bảng" onClick={() => setPanel(null)} className="float-right relative z-10 grid h-9 w-9 place-items-center rounded-full bg-[var(--surface2)]"><X size={16} /></button>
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
              className={`relative flex min-h-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-3 text-[10px] font-bold ${panel === id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "text-[var(--soft)] hover:bg-white/8"}`}>
              <Icon size={19} />{label}
              {!!badge && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--coral)] px-1 text-[10px] font-black text-[var(--on-coral)]">{badge}</span>}
            </button>
          ))}
        </nav>
        <button type="button" disabled={!!story || s.finished} onClick={live}
          className="flex min-h-16 items-center justify-center gap-2 rounded-3xl bg-[var(--accent)] px-7 text-lg font-black text-[var(--on-accent)] shadow-[0_14px_44px_rgba(232,163,61,.4)] transition active:scale-[.98] disabled:opacity-40 lg:ml-auto">
          <Play size={21} /> {s.finished ? "ĐÃ HẾT 40 LƯỢT" : story ? "HÃY CHỌN TRƯỚC" : "SỐNG TIẾP (+1 Quý)"}
        </button>
      </footer>
      {toast && (
        <button type="button" onClick={() => setToast("")} className="fixed bottom-28 left-1/2 z-[60] w-[min(92vw,480px)] -translate-x-1/2 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left text-sm font-bold text-[var(--text)] shadow-2xl">
          {toast}
        </button>
      )}
    </div>
  );
}
