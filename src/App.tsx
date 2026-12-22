import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
BookOpen, Briefcase, Camera, ChevronRight, Dumbbell, Download, Globe2, GraduationCap,
Heart, Home, Landmark, Layers, Moon, Music, PiggyBank, Plane, Play, Plus, Settings2,
History, IdCard, Network, Shuffle, Smartphone, Sparkles, Stethoscope, Trash2, TrendingUp, Upload, Users, Wallet, Wine, X, Zap, Compass, LayoutGrid, Search,
} from "lucide-react";
import { local as api, serializeGame } from "@/services/localdb";
import { applyDisplay, loadDisplay, saveDisplay, type DisplayPrefs } from "@/services/display";
import { DayPlan, Ledger, LifeGoals, WealthForecast, WeeklyQuests } from "@/features/play/Goals";
import { music, sceneFor } from "@/services/music";
import { MusicControl } from "@/components/MusicControl";
import { Character3D, type Appearance, type CameraView } from "@/components/Character3D";
import { CharacterCreator } from "@/features/create/CharacterCreator";
import { ANCESTRIES, DEFAULT_MAKEUP, FACE_PRESETS, appearanceForOrigin, mixAppearances } from "@/game/appearance";
import { MapTab, OriginPicker } from "@/features/travel/Globe";
import { ageStage } from "@/game/ages";
import { FAMILY_SITUATIONS, addChild, childrenOf, generateFamily, randomSituation } from "@/game/family";
import { LiveClock } from "@/features/play/Clock";
import { blockAt, energyOf, fmtHour, freeHoursOf, mustStops, routineFor, spendTime } from "@/game/schedule";
import { ACTIONS, MAIN_ACTION_DAYS, cooldownLeft, durationLabel } from "@/game/actionMeta";
import { BeatModal, OpeningModal, pickBeat, preloadBeats, type Beat } from "@/features/story/beats";
import { OutfitDay } from "@/features/profile/Outfits";
import { Ceremonies } from "@/features/story/Ceremonies";
import { CareerTab } from "@/features/career/Careers";
import { Football, FreeChat, Intimacy, NpcLife, WorkScene } from "@/features/story/Scenes";
import { Phone, Profile } from "@/features/profile/PhoneProfile";
import { Timeline, makeCheckpoint } from "@/features/timeline/Saves";
import { Avatar2D, PRESET_AGES, PlayerPortrait } from "@/components/Avatar2D";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import type { PlaceRef } from "@/data/geo/cities";
/* Shell-first: danh sách địa điểm vẽ ngay; cảnh 3D chỉ tải khi được chọn */
import { DocumentsTab } from "@/features/travel/Travel";
import { AssetPacks, AvatarPicker, BackgroundGallery, StickerStudio } from "@/features/library/Library2D";
import { LIVE } from "@/art/bg";
import { CAREERS, DATING, EDU, LEVELS, LIFE, TRAITS, type Rating, type Scenario } from "@/data/content";
import {
STAGES, ageBlock, oncePer, sanitizeLife, ageUp, applyChoice, applyFx, careerOf, clamp, countryOf, eligible, fxText, genNpc,
DIFFICULTIES, WEALTH_CLASSES, ageRulesOf, randomWealthClass, diffOf, ensureExtra, uid, type Difficulty, legacyText, log, mainRel, fertility, gameDay, dayLabel, twinsChance, moneyFmt, pick, pickEvent, ri, salaryOf, settleMonths, migrateSave, type Game, type Npc, type UpdateFn,
} from "@/game/engine";
const AssetsTab = lazy(() => import("@/features/property/Detail").then(m => ({ default: m.AssetsTab })));
/* Hiệu năng: hub nặng (catalog 713 SKU, địa điểm, BĐS, thuyền…) chỉ tải
   khi mở — màn chính và cuộc sống không gánh chúng. */
const Shopping = lazy(() => import("@/features/property/Shopping").then(m => ({ default: m.Shopping })));
const Cruise = lazy(() => import("@/features/travel/Cruise").then(m => ({ default: m.Cruise })));
const Activities = lazy(() => import("@/features/finance/Activities").then(m => ({ default: m.Activities })));
const FamilyTab = lazy(() => import("@/features/relationships/FamilyTab").then(m => ({ default: m.FamilyTab })));
const RelationsTab = lazy(() => import("@/features/relationships/Relations").then(m => ({ default: m.RelationsTab })));
const Procedures = lazy(() => import("@/features/profile/Procedures").then(m => ({ default: m.Procedures })));
const LifeHistory = lazy(() => import("@/features/profile/History").then(m => ({ default: m.LifeHistory })));
const RealEstate = lazy(() => import("@/features/property/Estates").then(m => ({ default: m.RealEstate })));
const Payroll = lazy(() => import("@/features/property/Estates").then(m => ({ default: m.Payroll })));
const School = lazy(() => import("@/features/property/Estates").then(m => ({ default: m.School })));
const SkillsTab = lazy(() => import("@/features/explore/Places").then(m => ({ default: m.SkillsTab })));
const ExploreShell = lazy(() => import("@/features/explore/ExploreShell").then(m => ({ default: m.ExploreShell })));
const TabFallback = () => <main className="px-4 pt-10"><p role="status" className="animate-pulse text-sm font-bold text-[var(--dim)]">Đang mở…</p></main>;

const STAT_META: [keyof Game["stats"], string, string][] = [
  ["happy", "Hạnh phúc", "#e8a33d"], ["health", "Sức khỏe", "#3ec6b8"], ["smart", "Trí tuệ", "#7aa2f7"],
  ["looks", "Ngoại hình", "#f08ac0"], ["stress", "Stress", "#f06a6a"], ["fame", "Danh tiếng", "#c9a6f2"], ["social", "Quan hệ", "#8ad48a"],
];
function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[86px] shrink-0 text-xs text-[var(--dim)]">{label}</span>
      <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="num w-7 text-right text-xs font-semibold">{value}</span>
    </div>
  );
}
function Sheet({ children, onClose, wide }: { children: ReactNode; onClose?: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className={`rise max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] pb-safe sm:rounded-3xl ${wide ? "sm:max-w-xl" : "sm:max-w-md"}`}>
        {onClose && <button type="button" aria-label="Đóng" onClick={onClose} className="float-right m-3 grid h-9 w-9 place-items-center rounded-full bg-white/8"><X size={17} /></button>}
        {children}
      </div>
    </div>
  );
}
const btn = "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 font-bold transition active:scale-[.98] disabled:opacity-40";
const card = "panel rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4";

function randomName(code: string, female: boolean) {
  const c = countryOf(code);
  const f = pick(female ? c.female : c.male);
  return ["VN","KR","JP","CN","TW","HK","MO","HU"].includes(code) ? `${pick(c.surnames)} ${f}` : `${f} ${pick(c.surnames)}`;
}
async function fileToAvatar(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const c = document.createElement("canvas"); c.width = c.height = 288;
  const g = c.getContext("2d")!;
  const s = Math.min(img.width, img.height);
  g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 288, 288);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.82);
}
function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function App() {
  const qc = useQueryClient();
  const saves = useQuery({ queryKey: ["saves"], queryFn: () => api.listSaves({}) });
  const [screen, setScreen] = useState<"menu" | "create" | "game">("menu");
  const [game, setGame] = useState<Game | null>(null);
  const [saveId, setSaveId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const del = useMutation({ mutationFn: (id: number) => api.deleteSave({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["saves"] }) });

  // autosave
  const saving = useRef(false);
  const [saveState, setSaveState] = useState<"" | "saving" | "saved" | "error">("");
  useEffect(() => {
    if (!game || screen !== "game") return;
    const t = setTimeout(async () => {
      if (saving.current) { setTimeout(() => setGame(g => g ? { ...g } : g), 700); return; } // đang lưu thì hẹn lưu lại, không bỏ thay đổi
      saving.current = true; setSaveState("saving");
      try {
        const r = await api.saveGame({ id: saveId, title: `${game.name} · ${game.age} tuổi · ${game.city} ${game.year}`, state: serializeGame(game) });
        if (r.id !== saveId) setSaveId(r.id);
        qc.invalidateQueries({ queryKey: ["saves"] }); setSaveState("saved");
      } catch { setSaveState("error"); /* giữ game trong bộ nhớ, lần sau lưu lại */ }
      saving.current = false;
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);

  useEffect(() => { // nhạc chỉ bắt đầu sau tương tác thật đầu tiên
    const f = () => music.unlock();
    window.addEventListener("pointerdown", f); window.addEventListener("keydown", f);
    return () => { window.removeEventListener("pointerdown", f); window.removeEventListener("keydown", f); };
  }, []);
  useEffect(() => { if (screen !== "game") music.play("menu"); }, [screen]);
  useEffect(() => { // 680 beat ngoài bundle: nạp lúc rảnh khi vào game
    if (screen !== "game") return;
    const idle = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (idle.requestIdleCallback) idle.requestIdleCallback(preloadBeats);
    else { const t = setTimeout(preloadBeats, 600); return () => clearTimeout(t); }
  }, [screen]);
  useEffect(() => { applyDisplay(loadDisplay()); }, []); // cỡ chữ/tương phản/chuyển động đã chọn
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(""), Math.min(14000, 3500 + notice.length * 45)); return () => clearTimeout(t); }, [notice]);

  const start = (raw: Game, id: number | null) => { const { game: g, notes } = migrateSave(raw); setGame(g); setSaveId(id); setScreen("game"); if (notes.length) setNotice(`Bản lưu đã nâng cấp an toàn (${notes.join(" · ")}). Cuộc đời của bạn nguyên vẹn.`); };

  return (
    <div className="min-h-dvh text-[var(--text)]">
      {/* Co alpha cutout toàn app: cắt viền trắng mờ của sticker painted */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <filter id="cutout-erode" x="-5%" y="-5%" width="110%" height="110%">
            <feComponentTransfer>
              <feFuncA type="linear" slope="1.7" intercept="-0.32" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      {screen === "menu" && (
        <Menu
          saves={saves.data?.saves ?? []} loading={saves.isPending}
          onNew={() => setScreen("create")}
          onLoad={(s) => { try { start(JSON.parse(s.state) as Game, s.id); } catch { setNotice("File lưu bị hỏng."); } }}
          onDelete={(id) => del.mutate(id)}
          onImport={(g) => start(g, null)} setNotice={setNotice}
        />
      )}
      {screen === "create" && <Create onBack={() => setScreen("menu")} onStart={(g) => start(g, null)} />}
      {screen === "game" && game && (
        <PlayGame game={game} setGame={setGame} setNotice={setNotice} saveState={saveState}
          onMenu={() => { setScreen("menu"); qc.invalidateQueries({ queryKey: ["saves"] }); }}
          onNew={() => setScreen("create")} />
      )}
      {notice && (
        <div role="status" className="rise fixed inset-x-4 bottom-safe-offset-24 z-[60] mx-auto flex max-w-md items-start gap-2 rounded-2xl border border-[var(--border)] bg-[#232c44] py-3 pl-4 pr-2 text-sm font-medium leading-relaxed shadow-2xl lg:bottom-6">
          <p className="min-w-0 flex-1">{notice}</p>
          <button type="button" aria-label="Đóng thông báo" onClick={() => setNotice("")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/8"><X size={15} /></button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Menu ---------------- */
function Menu({ saves, loading, onNew, onLoad, onDelete, onImport, setNotice }: {
  saves: { id: number; title: string; state: string; updated_at: string }[]; loading: boolean;
  onNew: () => void; onLoad: (s: { id: number; state: string }) => void; onDelete: (id: number) => void;
  onImport: (g: Game) => void; setNotice: (s: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <main className="mx-auto max-w-5xl pb-32">
      <div className="relative h-[402px] overflow-hidden">
        {/* Chưa có nhân vật thì không bịa người: chỉ hero bối cảnh painted.
            Có save mới hiện đúng nhân vật của bản lưu gần nhất. */}
        <img src={LIVE["cruise-deck"]} alt="" className="bg-pan absolute inset-0 h-full w-full object-cover" />
        <div className="absolute right-4 top-4 hidden w-[34%] gap-2 sm:grid" aria-hidden>
          {[LIVE["karst-bay"], LIVE["cafe-date-rain"]].map((src, i) => (
            <img key={i} src={src} alt="" loading="lazy" className="h-[118px] w-full rounded-3xl border-2 border-white/35 object-cover shadow-2xl" />
          ))}
        </div>
        {(() => { try { const g = saves[0] ? JSON.parse(saves[0].state) as Game : null;
          return g?.appearance ? (
            <div className="absolute bottom-0 right-3 sm:right-[38%]">
              <Avatar2D appearance={g.appearance} age={g.age} female={g.female} seed={g.seed} height={300} />
            </div>) : null; } catch { return null; } })()}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/55 to-transparent px-5 pb-4 pt-20">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-[var(--accent)]">Lifeline · Life Simulator · 2026</p>
          <h1 className="mt-1 text-5xl font-black leading-none tracking-tight">MỘT ĐỜI</h1>
          <p className="mt-2 max-w-md text-sm text-[#cfd5e6]">Sinh ra ở Sài Gòn, Seoul, Reykjavik hay một làng nhỏ bất kỳ trên Trái Đất. Học, yêu, làm nghề thời AI, giàu lên hoặc trắng tay — mỗi năm một lựa chọn có hệ quả — và checkpoint để quay lại, rẽ nhánh dòng thời gian khác nếu muốn.</p>
        </div>
      </div>
      <div className="space-y-3 px-5 pt-4">
        <button type="button" onClick={onNew} className={`${btn} min-h-14 bg-[var(--accent)] text-lg text-[var(--on-accent)]`}>
          <Play size={20} /> Bắt đầu một cuộc đời mới
        </button>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[["250", "quốc gia & lãnh thổ"], [String(CAREERS.length), "nghề 2026"], ["237.873", "thành phố, thị trấn, làng"]].map(([n, l]) => (
            <div key={l} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3">
              <div className="num text-xl font-black text-[var(--accent)]">{n}</div><div className="text-[11px] text-[var(--dim)]">{l}</div>
            </div>
          ))}
        </div>
        {loading && <p className="py-3 text-sm text-[var(--dim)]">Đang tải các cuộc đời đã lưu…</p>}
        {saves.length > 0 && <h2 className="pt-3 text-sm font-bold uppercase tracking-wider text-[var(--dim)]">Tiếp tục chơi</h2>}
        {saves.map(s => (
          <div key={s.id} className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 pl-4">
            <button type="button" onClick={() => onLoad(s)} className="flex min-h-12 flex-1 items-center justify-between text-left">
              <span><span className="block font-bold">{s.title}</span>
                <span className="text-xs text-[var(--dim)]">Lưu {new Date(s.updated_at).toLocaleString("vi-VN")}</span></span>
              <ChevronRight size={18} className="text-[var(--dim)]" />
            </button>
            <button type="button" aria-label={`Xóa bản lưu ${s.title}`} onClick={() => onDelete(s.id)} className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-[var(--coral)]"><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" onClick={() => fileRef.current?.click()} className={`${btn} border border-[var(--border)] bg-[var(--surface)] text-sm`}>
          <Upload size={16} /> Nhập nhân vật từ file .lifechar
        </button>
        <input ref={fileRef} type="file" accept=".lifechar,.json,application/json" className="hidden" aria-label="Chọn file nhân vật"
          onChange={async e => {
            const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
            try {
              const j = JSON.parse(await f.text()) as Game & { character?: { appearance?: unknown } };
              if (j.character?.appearance && !j.stats) { setNotice("Đây là file TẠO HÌNH .lifechar (chỉ diện mạo, không có cuộc đời). Mở một cuộc đời rồi vào Thư viện 2D → Asset pack để áp tạo hình này; còn ở đây cần file bản lưu đầy đủ xuất từ mục Thêm."); return; }
              if (!j.name || !j.stats || typeof j.age !== "number") throw new Error();
              onImport(j); // start() tự migrateSave + sanitize
            } catch { setNotice("File .lifechar không hợp lệ — cần bản lưu đầy đủ xuất từ mục Thêm của Một Đời."); }
          }} />
        <p className="px-1 pt-2 text-xs leading-relaxed text-[var(--dim)]">
          Game gốc lấy cảm hứng từ cơ chế mô phỏng cuộc đời. Nội dung người lớn có sẵn khi nhân vật và NPC đều trưởng thành và đồng thuận, dưới 18 khóa tuyệt đối — thể hiện fade-to-black, tập trung vào lựa chọn và hệ quả.
        </p>
      </div>
    </main>
  );
}

/* ---------------- Create ---------------- */
function Create({ onBack, onStart }: { onBack: () => void; onStart: (g: Game) => void }) {
  const [mode, setMode] = useState<"birth" | "custom">("birth"); // mặc định: sơ sinh 0 tuổi
  const [ageText, setAgeText] = useState("25"); // custom: nhập số tuổi bắt đầu 0–49 (dưới 50)
  const [female, setFemale] = useState(false);
  const [attractedTo, setAttractedTo] = useState("nữ");
  const [code, setCode] = useState("VN");
  const c = countryOf(code);
  const [city, setCity] = useState(c.cities[0]!);
  const [place, setPlace] = useState<PlaceRef | null>(null);
  const [name, setName] = useState(() => randomName("VN", false));
  const [a, setA] = useState<Appearance>(() => {
    const p = FACE_PRESETS.find(x => x.id === "kiem-khach")!;
    return { skin: "#eec39e", hair: "#14100d", hairStyle: "curtain", outfit: "smart", build: 1, glasses: false,
      face: { ...p.face }, makeup: { ...DEFAULT_MAKEUP, ...p.makeup }, preset: "origin-se-asia", accessory: "none" };
  });
  const [pose, setPose] = useState("idle");
  const [view, setView] = useState<CameraView>("body");
  const [traits, setTraits] = useState<string[]>(["Tham vọng", "Hài hước"]);
  const [stats, setStats] = useState({ happy: 68, health: 78, smart: 66, looks: 70 });
  const [edu, setEdu] = useState(3);
  const rating: Rating = "adult";
  const verified = true;
  const [avatar, setAvatar] = useState("");
  const [err, setErr] = useState("");
  const ageNum = parseInt(ageText, 10);
  const ageValid = Number.isInteger(ageNum) && ageNum >= 0 && ageNum < 50;
  const realAge = mode === "birth" ? 0 : ageValid ? ageNum : Math.max(0, Math.min(49, ageNum || 0));
  const [previewAge, setPreviewAge] = useState<number | null>(null);
  const [origin2, setOrigin2] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("thuong");
  const [situation, setSituation] = useState(() => randomSituation());
  const [wealthClass, setWealthClass] = useState(() => randomWealthClass());
  const [locks, setLocks] = useState<string[]>([]);
  const [undoSnap, setUndoSnap] = useState<string | null>(null);
  const snap = () => JSON.stringify({ female, attractedTo, code, city, place, name, a, traits, stats, situation, wealthClass });
  const restore = (j: string) => { const x = JSON.parse(j); setFemale(x.female); setAttractedTo(x.attractedTo); setCode(x.code); setCity(x.city); setPlace(x.place); setName(x.name); setA(x.a); setTraits(x.traits); setStats(x.stats); setSituation(x.situation); if (x.wealthClass) setWealthClass(x.wealthClass); };
  const randPlace = () => { const nc = pick(ALL_COUNTRIES.filter(x => (x.cityCount ?? 0) > 0)); setCode(nc.code); setCity(pick(nc.cities)); setPlace(null); return nc; };
  const randPart = (part: string) => {
    setUndoSnap(snap());
    if (part === "nơi sinh") { const nc = randPlace(); setName(randomName(nc.code, female)); setA(appearanceForOrigin(nc.code, nc.region, female)); }
    if (part === "ngoại hình") setA(appearanceForOrigin(code, c.region, female));
    if (part === "tên") setName(randomName(code, female));
    if (part === "tính cách") setTraits([...TRAITS].sort(() => Math.random() - .5).slice(0, 3));
    if (part === "chỉ số") setStats({ happy: ri(42, 86), health: ri(50, 93), smart: ri(38, 91), looks: ri(38, 92) });
    if (part === "gia cảnh") { setSituation(randomSituation()); setWealthClass(randomWealthClass(difficulty)); }
    if (part === "giới tính") { const f = Math.random() > .5; setFemale(f); setName(randomName(code, f)); setAttractedTo(pick(["nữ","nam","tất cả"])); setA(appearanceForOrigin(code, c.region, f)); }
  };

  const shuffle = () => {
    setUndoSnap(snap());
    let nc = c, f = female;
    if (!locks.includes("giới tính")) { f = Math.random() > .5; setFemale(f); setAttractedTo(pick([f ? "nam" : "nữ", f ? "nam" : "nữ", "tất cả", f ? "nữ" : "nam"])); }
    if (!locks.includes("nơi sinh")) nc = randPlace();
    if (!locks.includes("tên")) setName(randomName(nc.code, f));
    if (!locks.includes("ngoại hình")) setA(appearanceForOrigin(nc.code, nc.region, f));
    if (!locks.includes("chỉ số")) setStats({ happy: ri(42, 86), health: ri(50, 93), smart: ri(38, 91), looks: ri(38, 92) });
    if (!locks.includes("tính cách")) setTraits([...TRAITS].sort(() => Math.random() - .5).slice(0, 3));
    if (!locks.includes("gia cảnh")) { setSituation(randomSituation()); setWealthClass(randomWealthClass(difficulty)); }
  };

  const start = () => {
    if (!name.trim()) { setErr("Hãy đặt tên cho nhân vật."); return; }
    if (rating === "adult" && !verified) { setErr("Cần xác nhận bạn đủ 18 tuổi để bật pack Người lớn."); return; }
    if (mode === "custom" && !ageValid) { setErr("Tuổi bắt đầu phải từ 0 đến dưới 50 (tối đa 49). Hãy nhập lại số tuổi."); return; }
    const eduByAge = realAge < 18 ? 0 : realAge < 20 ? 1 : realAge < 21 ? 2 : realAge < 24 ? 3 : Math.min(4, edu);
    const family = pick([
      "Gia đình trung lưu, cha mẹ làm công chức và giáo viên.",
      "Nhà buôn bán nhỏ ở chợ, tiền không nhiều nhưng ấm.",
      "Cha mẹ là kỹ sư và bác sĩ, kỳ vọng rất cao.",
      "Lớn lên với mẹ đơn thân mạnh mẽ và một người bà tuyệt vời.",
      "Gia đình khá giả nhờ bất động sản, nhưng ít thời gian cho nhau.",
      "Nhà ở quê lên thành phố lập nghiệp, tự lực là bài học đầu đời.",
    ]);
    const g: Game = {
      v: 1, saveVersion: 3, actCd: {}, txDone: [], ledger: [], name: name.trim(), female, attractedTo, age: realAge, year: 2026, country: code, city,
      appearance: a, traits,
      stats: { ...stats, stress: realAge === 0 ? 8 : realAge < 18 ? 22 : 38, fame: 4, social: realAge === 0 ? 20 : 55 },
      money: realAge < 18 ? 0 : Math.round((1500 + eduByAge * 2600 + Math.max(0, realAge - 22) * 1800 + ri(0, 4000)) * Math.pow(c.cost, 0.7) * DIFFICULTIES[difficulty].startMoney),
      edu: eduByAge, eduProgress: 0,
      career: null, rels: [], log: [], flags: [], seen: [], pending: [], actionsLeft: DIFFICULTIES[difficulty].actions, assets: [], difficulty, familySituation: situation, wealthClass, branch: "Dòng chính", creditScore: 70, burnout: 15,
      children: 0, alive: true, cause: "", rating, ageVerified: verified, packs: [], avatar, family,
      lowQuality: false, seed: ri(100, 99999), place, favorites: [], travelLog: [],
    };
    { // ngày sinh tính ngược từ mốc 01/01/2026
      const d = new Date(Date.UTC(2026 - realAge, 0, 1));
      g.birthInfo = { weightKg: Math.round((2.7 + Math.random() * 1.1) * 10) / 10, lengthCm: ri(47, 53),
        date: d.toLocaleDateString("vi-VN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) };
    }
    if (realAge >= 22) { // backstory tuổi trưởng thành: nghề, tài sản/nợ phù hợp tuổi
      const job = pick(CAREERS.filter(j => j.edu <= eduByAge && !j.cert && (j.minAge ?? 16) <= realAge)) ?? CAREERS[0]!;
      g.career = { id: job.id, level: Math.min(5, Math.floor((realAge - 22) / 6)), years: Math.max(0, realAge - 22), perf: ri(52, 78), xp: ri(20, 70), kpi: ri(25, 55), tasksDone: Math.max(0, realAge - 22) * ri(4, 8) };
      // 10 năm đi làm mà kỹ năng nghề = 0 là vô lý: backstory cấp kỹ năng
      // lõi theo thâm niên + một kỹ năng phụ, để hồ sơ/chứng chỉ/apply thật.
      g.skills ??= {};
      const years = Math.max(0, realAge - 22);
      if (job.skill) g.skills[job.skill] = Math.min(88, 34 + years * 4 + ri(0, 10));
      g.skills["giao-tiep"] = Math.min(80, 30 + years * 3 + ri(0, 12));
      if (eduByAge >= 4) g.skills["ngoai-ngu"] = ri(35, 75);
      g.jobHistory = years >= 6 ? [`${job.name} (công ty trước, ${Math.floor(years / 2)} năm)`] : [];
      if (realAge >= 26) g.assets.push("Xe máy");
      if (realAge >= 34) { g.assets.push("Căn hộ của mình"); g.money -= Math.round(18000 * Math.pow(c.cost, 0.7)); } // còn nợ ngân hàng
      if (realAge >= 42) g.assets.push("Ô tô");
    }
    { // giấy tờ cấp sẵn chỉ theo tuổi/quốc gia — sơ sinh chưa có gì ngoài hồ sơ chào đời
      const r = ageRulesOf(code);
      g.docs = realAge === 0 ? {} : { birthCert: true, idCard: realAge >= r.id };
      if (realAge >= 26 && realAge >= r.car) g.docs.license = { no: `${code}${10000000 + (g.seed * 7919) % 89999999}`, expires: 2026 + 7, classes: "B (ô tô) + A (xe máy)" };
    }
    { const wc = WEALTH_CLASSES.find(x => x.id === wealthClass)!;
      if (realAge >= 18) g.money = Math.round(g.money * wc.money + (wc.money >= 3 ? 40000 * wc.money * c.cost : 0));
      g.stats.health = clamp(g.stats.health + wc.health); g.stats.smart = clamp(g.stats.smart + wc.smart); g.stats.social = clamp(g.stats.social + wc.social);
      g.family = `Gia đình ${wc.label.toLowerCase()}: ${wc.desc}. ${family}`;
      if (wc.money >= 3 && realAge >= 18 && !g.assets.includes("Căn hộ của mình")) g.assets.push("Căn hộ của mình");
    }
    g.lifeId = `life-${g.seed}-${uid()}`;
    g.familyTree = generateFamily({ name: g.name, female, birthYear: 2026 - realAge, country: code, city, appearance: a, situation, nowYear: 2026 });
    g.guardian = ({ "chi-me": "Mẹ", "chi-bo": "Bố", "mo-coi-ong-ba": "Ông bà nội", "ong-ba": "Ông bà ngoại", "ho-hang": "Cô/dì/chú", "nuoi": "Cha mẹ nuôi", "bao-tro": "Gia đình bảo trợ", "xa": "Ông bà (cha mẹ làm việc ở nước ngoài)" } as Record<string,string>)[situation] ?? "Cha mẹ";
    g.yearly = [{ year: 2026, age: realAge, money: g.money, health: g.stats.health, happy: g.stats.happy, fame: g.stats.fame, city }];
    ensureExtra(g);
    if (realAge >= 25) {
      const partner = genNpc(g); partner.stage = realAge >= 32 ? 5 : 3; g.rels.push(partner);
      // backstory gia đình đúng tuổi: 32+ có con đầu, 40+ thêm con thứ hai (di truyền từ cả hai)
      const kidYears = realAge >= 40 ? [2026 - (realAge - 29), 2026 - (realAge - 34)] : realAge >= 32 ? [2026 - (realAge - 29)] : [];
      for (const y of kidYears) {
        const kid = addChild(g.familyTree!, y, { name: partner.name, female: partner.female, country: partner.country, city: partner.city, appearance: partner.appearance, age: partner.age - (2026 - y) });
        const ka = 2026 - y; kid.job = ka < 3 ? "Ở nhà với gia đình" : ka < 6 ? "Mẫu giáo" : ka < 18 ? "Học sinh" : "Sinh viên";
        g.children++;
      }
    }
    if (realAge > 0) log(g, realAge < 6 ? `Tuổi thơ ở ${city}: nhà trẻ, sân chơi và vòng tay gia đình.`
      : realAge < 18 ? `Những năm đi học ở ${city} đã định hình tính cách ${traits.join(", ").toLowerCase()} của bạn. Nội dung 18+ khóa cứng tới khi đủ 18.`
      : `Backstory tới tuổi ${realAge}: ${EDU[eduByAge]}${g.career ? `, đang làm ${careerOf(g.career.id)?.name}` : ""}${g.assets.length ? `, có ${g.assets.join(" và ").toLowerCase()}` : ""}. Ngày sinh ${g.birthInfo?.date}.`, "year");
    log(g, mode === "birth"
      ? `${g.name} chào đời ở ${city}, ${c.name} — ${g.birthInfo?.date}, nặng ${g.birthInfo?.weightKg} kg, dài ${g.birthInfo?.lengthCm} cm. Người chăm sóc bạn: ${g.guardian}. ${family}`
      : `${g.name}, ${realAge} tuổi, sống ở ${city}, ${c.name}. ${family} Một chương mới bắt đầu từ 01/01/2026.`, "year");
    g.flags.push("opening-pending");
    void makeCheckpoint(g, "milestone", realAge === 0 ? "Chào đời" : `Bắt đầu ở tuổi ${realAge}`);
    onStart(g);
  };

  const label = "mb-1.5 mt-5 block text-xs font-bold uppercase tracking-wider text-[var(--dim)]";
  return (
    <main className="mx-auto max-w-6xl pb-28 md:grid md:grid-cols-[minmax(260px,33%)_minmax(0,1fr)] md:gap-5 md:px-5 md:pt-5">
      <div className="sticky top-0 z-30 self-start bg-[var(--bg)] pb-1 md:top-4">
        <div className="overflow-hidden md:rounded-3xl">
          <Character3D appearance={a} age={previewAge ?? realAge} female={female} sky={c.sky} seed={2026 + code.charCodeAt(0) * 37}
            wealth={1} height={window.innerWidth >= 768 ? Math.max(400, Math.min(520, window.innerHeight - 210)) : 248} studio pose={pose} view={view} />
        </div>
        <div className="px-4 pt-2.5 lg:px-1">
          <label className="flex items-center gap-3 text-xs font-bold">
            <span className="shrink-0">Xem lớn lên</span>
            <input aria-label="Xem trước nhân vật lớn lên theo tuổi 0 đến 85, không phải tuổi bắt đầu" type="range" min={0} max={85}
              value={previewAge ?? realAge} onChange={e => setPreviewAge(+e.target.value)} className="min-w-0 flex-1" />
            <span className="num shrink-0">{previewAge ?? realAge} tuổi · {ageStage(previewAge ?? realAge)[1]}</span>
            {previewAge !== null && <button type="button" onClick={() => setPreviewAge(null)} className="min-h-8 shrink-0 rounded-full bg-white/10 px-2.5 text-[11px]">Tuổi thật</button>}
          </label>
          <p className="pt-1 text-[11px] text-[var(--dim)]">{ageStage(previewAge ?? realAge)[2]}. Chỉ xem trước — tuổi bắt đầu vẫn là 0 hoặc số bạn nhập 0–49.</p>
        </div>
        
      </div>
      <div className="px-5">
        <div className="flex items-center justify-between pt-4">
          <h1 className="text-2xl font-black">Tạo nhân vật</h1>
          <div className="flex gap-2">
            <button type="button" onClick={shuffle} className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/8 px-3 text-sm font-semibold"><Shuffle size={15} /> Ngẫu nhiên</button>
            <button type="button" onClick={onBack} className="min-h-10 rounded-full bg-white/8 px-3 text-sm font-semibold">Quay lại</button>
          </div>
        </div>

        <span className={label}>Điểm bắt đầu</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {([["birth", "Trẻ sơ sinh (mặc định)", "0 tuổi · chào đời 01/01/2026, có cha mẹ & gia phả, lớn dần từng giai đoạn"], ["custom", "Custom tuổi bắt đầu", "Nhập số tuổi từ 0 đến dưới 50 — có thể nhập đúng tuổi hiện tại của bạn"]] as const).map(([m, t, d]) => (
            <button key={m} type="button" onClick={() => { setMode(m); setPreviewAge(null); }} aria-pressed={mode === m}
              className={`rounded-2xl border p-3 text-left ${mode === m ? "border-[var(--accent)] bg-[var(--accent)]/12" : "border-[var(--border)] bg-[var(--surface)]"}`}>
              <span className="block font-bold">{t}</span><span className="text-xs text-[var(--dim)]">{d}</span>
            </button>
          ))}
        </div>
        {mode === "custom" && (
          <div className="mt-3">
            <div className="flex items-center gap-3 text-sm">
              <label htmlFor="start-age" className="shrink-0 font-semibold">Tuổi bắt đầu</label>
              <input id="start-age" aria-label="Nhập số tuổi bắt đầu, từ 0 đến 49" type="number" min={0} max={49} inputMode="numeric" value={ageText} placeholder="0–49"
                onChange={e => { setAgeText(e.target.value); setPreviewAge(null); }}
                className="num min-h-12 w-24 shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 text-center text-lg font-black" />
              <input aria-label="Tuổi bắt đầu từ 0 đến 49" type="range" min={0} max={49} value={realAge}
                onChange={e => { setAgeText(e.target.value); setPreviewAge(null); }} className="min-w-0 flex-1" />
              <span className="shrink-0 text-xs text-[var(--dim)]">{ageStage(realAge)[1]}</span>
            </div>
            {!ageValid
              ? <p className="pt-1.5 text-xs font-bold text-[var(--coral)]">Giới hạn tạo mới: dưới 50 tuổi (0–49). Số từ 50 trở lên không bắt đầu được.</p>
              : <p className="pt-1.5 text-xs text-[var(--dim)]">Sinh khoảng {2026 - realAge} · gia đình, học vấn, nghề nghiệp, tài sản/nợ, quan hệ và backstory sinh đúng tuổi {realAge}. Game chỉ dùng con số bạn tự nhập.</p>}
          </div>
        )}
        {realAge < 18 && <p className="mt-2 text-xs font-semibold text-[var(--teal)]">Dưới 18: dating tình dục, pack 18+ và nền tảng creator 18+ khóa cứng.</p>}

        <span className={label}>Ngẫu nhiên toàn diện</span>
        <div className="rounded-3xl border border-[var(--accent)]/50 bg-[var(--surface)] p-3.5">
          <div className="flex gap-2">
            <button type="button" onClick={shuffle} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]"><Shuffle size={17} /> Ngẫu nhiên tất cả</button>
            {undoSnap && <button type="button" onClick={() => { restore(undoSnap); setUndoSnap(null); }} className="min-h-12 shrink-0 rounded-2xl bg-white/10 px-3.5 text-sm font-bold">Hoàn tác</button>}
          </div>
          <p className="pt-2 text-xs text-[var(--dim)]">Quốc gia, thành phố, giới tính, tên, ngoại hình theo nguồn gốc, tính cách, chỉ số, hoàn cảnh gia đình và xu hướng — tuổi bắt đầu bạn đã chọn không đổi. Khóa 🔒 nhóm nào thì random giữ nguyên nhóm đó.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["nơi sinh","ngoại hình","tên","giới tính","tính cách","chỉ số","gia cảnh"].map(part => (
              <span key={part} className="flex overflow-hidden rounded-full bg-white/8">
                <button type="button" onClick={() => randPart(part)} className="min-h-10 px-3 text-xs font-bold">🎲 {part}</button>
                <button type="button" aria-label={`${locks.includes(part) ? "Mở khóa" : "Khóa"} ${part}`} aria-pressed={locks.includes(part)}
                  onClick={() => setLocks(l => l.includes(part) ? l.filter(x => x !== part) : [...l, part])}
                  className={`min-h-10 px-2.5 text-xs ${locks.includes(part) ? "bg-[var(--teal)] text-black" : "text-[var(--dim)]"}`}>{locks.includes(part) ? "🔒" : "🔓"}</button>
              </span>
            ))}
          </div>
          <p className="mt-2.5 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
            <b>{name}</b> · {female ? "Nữ" : "Nam"} · {realAge === 0 ? "sơ sinh 0 tuổi, nghề trống" : `${realAge} tuổi`} · {city}, {c.name}<br />
            <span className="text-[var(--dim)]">{FAMILY_SITUATIONS.find(x => x.id === situation)?.label} · {traits.join(", ")} · Hạnh phúc {stats.happy} · Sức khỏe {stats.health} · Trí tuệ {stats.smart} · Ngoại hình {stats.looks} · thu hút bởi {attractedTo}</span>
          </p>
        </div>

        <span className={label}>Độ khó — khó nhưng công bằng</span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(DIFFICULTIES) as [Difficulty, typeof DIFFICULTIES.thuong][]).map(([id, d]) => (
            <button key={id} type="button" onClick={() => setDifficulty(id)} aria-pressed={difficulty === id}
              className={`rounded-2xl border p-3 text-left ${difficulty === id ? "border-[var(--coral)] bg-[var(--coral)]/10" : "border-[var(--border)] bg-[var(--surface)]"}`}>
              <b>{d.label}</b><span className="block text-xs text-[var(--dim)]">{d.desc}</span>
              <span className="num mt-1 block text-[11px] font-bold">Sống ×{d.living} · lương ×{d.salary} · thuế {Math.round(d.tax*100)}% · {d.actions} lượt/năm · bệnh ×{d.disease}</span>
            </button>
          ))}
        </div>
        <p className="pt-1.5 text-xs text-[var(--dim)]">Rủi ro lớn luôn có cảnh báo trước và đường phục hồi; freelance/creator/casino không phải máy in tiền. Độ khó lưu vào Profile.</p>

        <span className={label}>Hoàn cảnh gia đình</span>
        <div className="flex flex-wrap gap-1.5">
          {FAMILY_SITUATIONS.map(x => (
            <button key={x.id} type="button" onClick={() => setSituation(x.id)} aria-pressed={situation === x.id} title={x.desc}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${situation === x.id ? "bg-[var(--teal)] text-black" : "bg-white/8"}`}>{x.label}</button>
          ))}
        </div>
        <p className="pt-1.5 text-xs text-[var(--dim)]">{FAMILY_SITUATIONS.find(x => x.id === situation)?.desc}. Cây gia phả, người giám hộ và nhà ở sinh đúng hoàn cảnh này; trẻ em luôn có người chăm sóc an toàn.</p>

        <span className={label}>Tầng lớp gia đình — con cháu hưởng thật gia cảnh</span>
        <div className="flex flex-wrap gap-1.5">
          {WEALTH_CLASSES.map(x => (
            <button key={x.id} type="button" onClick={() => setWealthClass(x.id)} aria-pressed={wealthClass === x.id}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${wealthClass === x.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>{x.label}</button>
          ))}
        </div>
        <p className="pt-1.5 text-xs text-[var(--dim)]">{WEALTH_CLASSES.find(x => x.id === wealthClass)?.desc}. Giàu thì trường tốt, bảo hiểm, vốn và thừa kế; nghèo thì nợ, làm thêm, khó vay — thăng hạng bằng học bổng/kỹ năng/chứng chỉ có thật nhưng chậm, tụt hạng vì bệnh/ly hôn/tù/đầu tư sai cũng thật. Random theo độ khó, không ai khởi đầu tiền lớn mặc định.</p>

        <span className={label}>Quốc gia & nơi sống — cả thế giới</span>
        <OriginPicker code={code} city={city}
          onCountry={x => { setCode(x); setCity(countryOf(x).cities[0]!); setPlace(null); setName(randomName(x, female));
            setA(appearanceForOrigin(x, countryOf(x).region, female)); }}
          onCity={(n, pl) => { setCity(n); setPlace(pl); }} />

        <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <b className="text-sm">Nguồn gốc & ngoại hình · {(c.region ?? c.name)}</b>
          <p className="pt-0.5 text-xs text-[var(--dim)]">{(ANCESTRIES[c.region ?? ""]?.style ?? "Đa văn hóa")}. Phổ rộng có biến thiên vùng miền/thiểu số/nhập cư — bấm lại để sinh một cá nhân khác, rồi custom mọi slider bên dưới. Chuyển nước sống sau này không đổi khuôn mặt.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => setA(appearanceForOrigin(code, c.region, female))}
              className="min-h-10 rounded-full bg-white px-3.5 text-xs font-black text-black">Sinh ngoại hình theo {c.name}</button>
            <select aria-label="Nguồn gốc thứ hai để lai" value={origin2} onChange={e => setOrigin2(e.target.value)}
              className="min-h-10 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 text-xs font-bold">
              <option value="">+ Lai nguồn gốc…</option>
              {Object.keys(ANCESTRIES).map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            {origin2 && <button type="button" onClick={() => setA(mixAppearances(appearanceForOrigin(code, c.region, female), appearanceForOrigin("", origin2, female), female))}
              className="min-h-10 rounded-full bg-[var(--teal)] px-3.5 text-xs font-black text-black">Lai {c.name} × {origin2}</button>}
          </div>
        </div>

        <span className={label}>Tên & giới tính</span>
        <div className="flex gap-2">
          <input aria-label="Tên nhân vật" type="text" value={name} onChange={e => setName(e.target.value)}
            className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 font-bold" />
          <button type="button" aria-label="Tên ngẫu nhiên" onClick={() => setName(randomName(code, female))} className="grid w-12 place-items-center rounded-2xl bg-white/8"><Shuffle size={16} /></button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {([["Nam", false], ["Nữ", true]] as const).map(([t, f]) => (
            <button key={t} type="button" aria-pressed={female === f}
              onClick={() => { setFemale(f); setName(randomName(code, f)); setAttractedTo(f ? "nam" : "nữ");
                const pr = FACE_PRESETS.find(x => x.id === (f ? "tien-khi" : "kiem-khach"))!;
                setA(p => ({ ...p, face: { ...pr.face }, makeup: { ...DEFAULT_MAKEUP, ...pr.makeup }, preset: pr.id,
                  hairStyle: f ? "tien-nu" : "curtain", accessory: f ? "hairpin" : "none" })); }}
              className={`min-h-11 rounded-2xl font-bold ${female === f ? "bg-white text-black" : "bg-[var(--surface)] border border-[var(--border)]"}`}>{t}</button>
          ))}
        </div>
        <label className="mt-3 flex items-center justify-between gap-3 text-sm">Bị thu hút bởi
          <select aria-label="Bị thu hút bởi" value={attractedTo} onChange={e => setAttractedTo(e.target.value)} className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3">
            <option value="nữ">Nữ</option><option value="nam">Nam</option><option value="tất cả">Tất cả</option><option value="chưa rõ">Chưa rõ / đang khám phá</option><option value="không tìm quan hệ">Không tìm quan hệ tình cảm</option>
          </select>
        </label>

        <AvatarPicker female={female} age={Math.max(3, realAge)} value={a.identity}
          onPick={ix => setA(x => ({ ...x, identity: ix, sticker: undefined, customImage: undefined, preset: ix !== undefined ? "picker" : x.preset }))} />
        <StickerStudio appearance={a} female={female} age={realAge} seed={2026 + code.charCodeAt(0) * 37} onChange={setA} />
        <div className="mt-6">
          <CharacterCreator a={a} onChange={setA} female={female} pose={pose} setPose={setPose} view={view} setView={setView}
            onFeaturedPreset={() => { setFemale(false); setPreviewAge(16); }} />
        </div>

        <span className={label}>Tính cách (chọn tối đa 3)</span>
        <div className="flex flex-wrap gap-1.5">{TRAITS.map(t => (
          <button key={t} type="button" aria-pressed={traits.includes(t)}
            onClick={() => setTraits(p => p.includes(t) ? p.filter(x => x !== t) : p.length < 3 ? [...p, t] : p)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold ${traits.includes(t) ? "bg-[var(--teal)] text-black" : "bg-white/8"}`}>{t}</button>
        ))}</div>

        <span className={label}>Chỉ số khởi đầu</span>
        <div className="space-y-2">
          {([["happy", "Hạnh phúc"], ["health", "Sức khỏe"], ["smart", "Trí tuệ"], ["looks", "Ngoại hình"]] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-3 text-sm"><span className="w-24">{l}</span>
              <input aria-label={l} type="range" min={20} max={95} value={stats[k]} onChange={e => setStats(p => ({ ...p, [k]: +e.target.value }))} className="flex-1" />
              <b className="num w-8 text-right">{stats[k]}</b></label>
          ))}
        </div>
        {realAge >= 18 && (
          <label className="mt-4 flex items-center justify-between gap-3 text-sm">Học vấn
            <select aria-label="Học vấn" value={edu} onChange={e => setEdu(+e.target.value)} className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3">
              {EDU.map((e, i) => <option key={e} value={i}>{e}</option>)}
            </select>
          </label>
        )}
        <p className="pt-3 text-xs text-[var(--dim)]">Nội dung người lớn có sẵn trong game khi nhân vật và NPC đều từ 18 tuổi và đồng thuận (fade-to-black); dưới 18 khóa tuyệt đối.</p>

        <label className={`${btn} mt-5 cursor-pointer border border-dashed border-[var(--border)] bg-[var(--surface)] text-sm`}>
          <Camera size={16} /> {avatar ? "Đã có ảnh chân dung — chọn ảnh khác" : "Tải ảnh chân dung của riêng bạn (tùy chọn)"}
          <input type="file" accept="image/*" className="hidden" aria-label="Tải ảnh chân dung"
            onChange={async e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) setAvatar(await fileToAvatar(f)); }} />
        </label>
        {avatar && <img src={avatar} alt="Chân dung nhân vật" className="mt-3 h-20 w-20 rounded-2xl object-cover" />}
        {err && <p role="alert" className="mt-3 text-sm font-semibold text-[var(--coral)]">{err}</p>}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg)]/92 px-5 pb-safe pt-3 backdrop-blur">
        <button type="button" onClick={start} className={`${btn} mx-auto min-h-14 max-w-xl bg-[var(--accent)] text-lg text-[var(--on-accent)]`}>
          <Sparkles size={19} /> {mode === "birth" ? "Chào đời 01/01/2026" : `Bắt đầu ở tuổi ${realAge}`}
        </button>
      </div>
    </main>
  );
}

/* ---------------- Game ---------------- */

function PlayGame({ game, setGame: setGameRaw, setNotice, onMenu, onNew, saveState }: {
  game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void; onMenu: () => void; onNew: () => void; saveState?: string;
}) {
  /* P0 persistence: mọi cập nhật clone từ bản MỚI NHẤT, không từ closure cũ.
     Trước đây đồng hồ (interval 20 giây) và các timeout giữ `update` của
     lần render đầu, clone game lúc mở màn rồi ghi đè — NPC vừa lưu danh bạ,
     chat, tiền, hành động đều biến mất sau tối đa 20 giây. Ref này là
     nguồn sự thật duy nhất; setGame cập nhật ref ngay, không chờ render. */
  const gameRef = useRef(game);
  if (gameRef.current !== game) gameRef.current = game;
  const setGame = (g: Game) => { gameRef.current = g; setGameRaw(g); };
  const [tab, setTab] = useState("doi");
  const [optionOpen, setOptionOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [optionQ, setOptionQ] = useState("");
  useEffect(() => { // nhạc thích ứng: tab + tuổi + giờ + sự kiện đang mở
    music.play(sceneFor({ tab, age: game.age, hour: game.clock?.hour ?? 8, eventCat: event?.s.cat, alive: game.alive,
      sick: (game.medical?.conditions ?? []).some(x => x.sev > 65) }));
    music.duck(!!(event || beat));
  });
  useEffect(() => { // Esc đóng menu Option
    if (!optionOpen) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") setOptionOpen(false); };
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [optionOpen]);
  useEffect(() => { // Palette Ctrl/Cmd+K + phím 1–5 chuyển tab chính (desktop)
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOptionOpen(true); return; }
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "?") { setHelpOpen(h => !h); return; }
      if (e.key === "Escape") { setHelpOpen(false); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tabs = ["doi", "choi", "quanhe", "nghe", "taisan"];
      const i = ["1", "2", "3", "4", "5"].indexOf(e.key);
      if (i >= 0 && !optionOpen) { setTab(tabs[i]!); window.scrollTo({ top: 0 }); }
    };
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [optionOpen]);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [placeTarget, setPlaceTarget] = useState<string | null>(null);
  const [deadView, setDeadView] = useState("");
  const goTab = (id: string) => {
    setOptionOpen(false);
    if (id === "dienthoai") { setPhoneOpen(true); return; }
    if (id.startsWith("place:")) { setPlaceTarget(id.slice(6)); setTab("choi"); }
    else { if (id === "choi") setPlaceTarget(null); setTab(id); }
    window.scrollTo({ top: 0 });
  };
  if (!game.familyTree) ensureExtra(game); // save cũ: sinh gia phả, 0 tuổi tự thành sơ sinh
  const [event, setEvent] = useState<{ s: Scenario; npcId?: string } | null>(null);
  const [outcome, setOutcome] = useState<{ title: string; text: string; fx: string; adult: boolean } | null>(null);
  const [notes, setNotes] = useState<string[] | null>(null);
  const [npcId, setNpcId] = useState<string | null>(null);
  const c = countryOf(game.country);
  const partner = mainRel(game);
  const wealth = game.money > 120000 || game.assets.includes("Nhà phố") ? 2 : game.money > 12000 || !!game.career ? 1 : 0;
  const clone = () => structuredClone(gameRef.current);

  const trigger = (g: Game, prefer?: "dating" | "life") => {
    const ev = pickEvent(g, prefer);
    setGame(g);
    if (ev) setEvent({ s: ev.s, npcId: ev.npc?.id });
    return !!ev;
  };
  /** Nhảy thời gian luôn có chuyện: ưu tiên sự kiện thật, không thì
      vignette/NPC chủ động/tin nhắn hợp tuổi và hoàn cảnh. */
  const [beat, setBeat] = useState<Beat | null>(null);
  const decisionsLeft = useRef(0);
  /** Xong một quyết định thì quyết định kế của tuần/tháng mở tiếp. */
  const nextDecision = () => {
    if (decisionsLeft.current > 0) {
      decisionsLeft.current--;
      const g = clone(); const t = g.telemetry;
      if (t) { t.decisions++; t.weekDecisions++; setGame(g); }
      setBeat(pickBeat(gameRef.current)); return true;
    }
    return false;
  };
  const jumpEvent = (_label: string, days = 0, stop = "") => {
    const g = clone(); ensureExtra(g);
    // Routine tự chạy 80–92% thời gian trôi: ngủ, làm/học, đi lại, chăm nhà.
    // Chỉ trôi nhẹ và có trần — nhảy thời gian không phải máy farm chỉ số.
    if (days >= 1) {
      const d = Math.round(days), workdays = Math.round(d * 5 / 7);
      // Trôi chỉ số theo mốc ngày tích lũy, không theo lần bấm: chia nhỏ
      // cú nhảy cũng không farm được, trần 3 điểm mỗi 90 ngày game.
      const mark = Number(g.flags.find(f => f.startsWith("routine-day:"))?.split(":")[1] ?? gameDay(g) - d);
      const drift = Math.min(3, Math.floor((gameDay(g) - mark) / 30));
      g.flags = [...g.flags.filter(f => !f.startsWith("routine-day:")), `routine-day:${mark + drift * 30}`]; // ghi mốc ngay lần đầu để nhảy ngắn tích lũy
      if (g.career && drift) { g.career.perf = clamp(g.career.perf + (g.stats.stress > 70 ? -drift : drift)); g.stats.stress = clamp(g.stats.stress + drift); }
      if (g.age >= 6 && g.age < 18 && drift) g.stats.smart = clamp(g.stats.smart + drift);
      if (d >= 14) for (const n of g.rels) if (n.contact && n.stage >= 2) n.trust = clamp(n.trust - 1); // xa mặt cách lòng nhẹ
      const what = g.age < 6 ? "ăn, ngủ, chơi và lớn lên từng ngày" : g.age < 18 ? `${workdays} ngày học, bài tập, bạn lớp và giấc ngủ` : g.career ? `${workdays} ngày đi làm, cuối tuần, ngủ và việc nhà` : "sinh hoạt, tìm việc/học thêm và việc nhà";
      log(g, `${d} ngày routine trôi qua: ${what}.${stop ? ` Dừng lại vì ${stop}.` : ""}`, "life");
      const settled = settleMonths(g);
      setNotice(`⏳ ${d} ngày routine: ${what}.${settled ? ` ${settled}` : ""}${stop ? ` ⏸ Dừng vì ${stop}.` : ""}`);
    } else { const settled = settleMonths(g); if (settled || stop) setNotice(`${settled}${stop ? ` ⏸ Dừng vì ${stop}.` : ""}`); }
    // Nhịp tuần thật: routine tự chạy 80–92%, người chơi giữ 3–7 quyết
    // định đáng giá. Nhảy tuần = 4 quyết định nối nhau, tháng = 7 (đã bị
    // must-stop cắt ngắn thì tính theo ngày thật đã trôi).
    const wk = Math.floor(gameDay(g) / 7);
    const t = g.telemetry ??= { beats: 0, repeats90: 0, callbacks: 0, jumps: 0, decisions: 0, week: wk, weekDecisions: 0 };
    if (t.week !== wk) { t.week = wk; t.weekDecisions = 0; }
    t.jumps++;
    const total = days >= 25 ? 7 : days >= 13 ? 6 : days >= 6 ? 4 : days >= 2 ? 2 : 1;
    decisionsLeft.current = total - 1;
    t.decisions++; t.weekDecisions++; // chỉ đếm quyết định thật sự được trình bày
    // 2/5 là kịch bản lớn có NPC; còn lại là cảnh đời có hình + lựa chọn
    // đánh đổi + hệ quả quay lại (beats.tsx). Không cú nhảy nào trống.
    if (Math.random() < 0.4 && trigger(g, g.age >= 18 && Math.random() < 0.4 ? "dating" : "life")) return;
    setGame(g); setBeat(pickBeat(g));
  };
  const [confirmAge, setConfirmAge] = useState(false);
  const doAgeUp = () => {
    if (game.actionsLeft >= 6 && !confirmAge) { setConfirmAge(true); setTimeout(() => setConfirmAge(false), 6000); return; }
    setConfirmAge(false);
    const g = clone();
    const n = ageUp(g);
    setGame(g); setNotes(n); setTab("doi");
    void makeCheckpoint(g, "auto", `Sinh nhật ${g.age} tuổi · ${g.year}`);
    window.scrollTo({ top: 0 });
  };
  const [confirmSkip, setConfirmSkip] = useState(0);
  const skipYears = (n: number) => {
    if (confirmSkip !== n) { setConfirmSkip(n); setTimeout(() => setConfirmSkip(0), 6000); return; }
    setConfirmSkip(0);
    const g = clone(); const all: string[] = [];
    void makeCheckpoint(g, "milestone", `Trước khi tua nhanh ${n} năm · ${g.age} tuổi`);
    let done = 0;
    for (let i = 0; i < n && g.alive; i++) {
      const before = { prison: g.crime?.prisonYears ?? 0, preg: !!g.pregnancy, sick: g.medical?.conditions?.length ?? 0 };
      const ns = ageUp(g); done++;
      all.push(`— ${g.year} · ${g.age} tuổi —`, ...ns.slice(0, 6));
      if (!g.alive || (g.crime?.prisonYears ?? 0) > before.prison || (!before.preg && g.pregnancy) || (g.medical?.conditions?.length ?? 0) > before.sick || g.stats.health < 30) {
        all.push("⏸ Dừng tua tại đây: có biến cố lớn cần chính bạn quyết định."); break;
      }
      if ([3, 6, 11, 15, 18, 62].includes(g.age) && i < n - 1) {
        all.push(`⏸ Dừng ở mốc ${g.age} tuổi: ${g.age === 3 ? "mầm non" : g.age === 6 ? "vào lớp một" : g.age === 11 ? "lên THCS" : g.age === 15 ? "vào THPT, chọn hướng" : g.age === 18 ? "trưởng thành — giấy tờ, học/nghề do bạn quyết" : "tuổi hưu — nghỉ hay làm tiếp là quyết định của bạn"}. Không tua qua cột mốc đời người.`); break;
      }
    }
    log(g, `Tua nhanh ${done} năm đời sống — mọi lương, chi phí, nợ, bệnh và quan hệ vẫn chạy thật, không bỏ qua hệ quả.`, "year");
    setGame(g); setNotes(all.slice(0, 60)); setTab("doi"); window.scrollTo({ top: 0 });
  };
  const afterYear = () => {
    setNotes(null);
    if (!game.alive) return;
    const g = clone();
    if (g.pending.length || Math.random() < 0.85) {
      const prefer = g.age >= 18 && g.rating !== "safe" && Math.random() < 0.55 ? "dating" : "life";
      trigger(g, g.pending.length ? undefined : prefer);
    }
  };
  const choose = (i: number) => {
    if (!event) return;
    const g = clone();
    const npc = g.rels.find(r => r.id === event.npcId);
    const ch = event.s.choices[i]!;
    const text = applyChoice(g, event.s, ch, npc).replaceAll("{npc}", npc?.name ?? "cô ấy");
    setGame(g);
    setOutcome({ title: event.s.title, text, fx: fxText(ch.fx, c), adult: event.s.rating === "adult" });
    setEvent(null);
  };
  // Thang thời gian hybrid: hành động lớn là vài tuần routine nén (ngủ, làm,
  // học, đi lại chiếm 80–92%), không phải vài phút; đồng hồ nhảy đúng độ dài.
  const advanceDays = (g: Game, days: number) => {
    const c = g.clock ?? { day: 0, hour: 8, min: 0, sec: 0 };
    const v = Math.min(364 * 86400 + 20 * 3600, c.day * 86400 + c.hour * 3600 + (c.min ?? 0) * 60 + days * 86400);
    g.clock = { day: Math.floor(v / 86400), hour: Math.floor(v / 3600) % 24, min: Math.floor(v / 60) % 60, sec: 0 };
  };
  const spend = (g: Game, days = 14) => {
    if (g.actionsLeft <= 0) { setNotice("Hết lượt hành động năm nay — bấm Tăng tuổi để sang năm mới."); return false; }
    g.actionsLeft -= 1; advanceDays(g, days); return true;
  };
  const lastAction = useRef<Record<string, number>>({});
  const update: UpdateFn = (fn, opts) => {
    const meta = opts?.act ? ACTIONS[opts.act] : undefined;
    // Chống bấm đúp nhân đôi giao dịch/lượt — theo từng nút, không chỉ nút lớn
    const key = ["swipe", "stock-trade", "chat"].includes(opts?.act ?? "") ? "" : opts?.act ?? (opts?.cost ? "cost" : ""); // quẹt/giao dịch/nhắn tin vốn nhanh
    if (key && Date.now() - (lastAction.current[key] ?? 0) < 500) return false;
    if (key) lastAction.current[key] = Date.now();
    const g = clone();
    ensureExtra(g);
    // Cooldown đời thật từng nút: khám tổng quát nửa năm/lần, KPI theo quý,
    // lãnh sự không nhận hồ sơ chồng… Chặn TRƯỚC khi tốn thời gian/tiền.
    if (opts?.act && meta?.cd) {
      const left = cooldownLeft(g.actCd, opts.act, gameDay(g));
      if (left > 0) { setNotice(`⏳ ${meta.label}: còn ${left} ngày nữa mới làm lại được — ${meta.why ?? "đời thật có nhịp của nó"}. Đồng hồ vẫn chạy; nhảy thời gian hoặc làm việc khác trong lúc chờ.`); return false; }
    }
    // Idempotency: một giao dịch có mã chỉ ghi nhận đúng một lần, kể cả reload
    if (opts?.tx && (g.txDone ?? []).includes(opts.tx)) { setNotice("Giao dịch này đã ghi nhận rồi — tiền không bị trừ hai lần."); return false; }
    const clockSnap = g.clock ? { ...g.clock } : undefined;
    const energySnap = g.energyDay ? { ...g.energyDay } : undefined;
    const actionsSnap = g.actionsLeft;
    // Thời lượng RIÊNG TỪNG NÚT từ actionMeta: chứng chỉ 60 ngày, mua nhà
    // 21 ngày giấy tờ, gym 2 giờ vắt sức, cafe 2,5 giờ nhẹ. Việc nhiều ngày
    // là routine nén (ngủ/làm/học vẫn chạy); việc trong ngày phải có chỗ
    // trong giờ rảnh + đủ năng lượng TRƯỚC khi xảy ra.
    const days = opts?.days ?? meta?.days;
    let timeNote = "";
    if (opts?.cost) {
      if (g.actionsLeft < opts.cost) { setNotice("Hết lượt hành động năm nay — bấm Tăng tuổi để sang năm mới."); return false; }
      g.actionsLeft -= opts.cost;
      advanceDays(g, days ?? (meta?.hours ? 1 : 7 * opts.cost));
      g.energyDay = { day: g.clock?.day ?? 0, used: Math.round(30 * (meta?.energy ?? 1)), hours: 2 };
    } else if (days) {
      advanceDays(g, days);
      g.energyDay = { day: g.clock?.day ?? 0, used: Math.round(30 * (meta?.energy ?? 1)), hours: 2 };
    } else if (!opts?.silent || meta) {
      timeNote = spendTime(g, opts?.hours ?? meta?.hours ?? 1.5, meta?.energy ?? 1);
    }
    const moneyBefore = g.money;
    const clockAfterSlot = JSON.stringify(g.clock ?? null);
    let msg = fn(g);
    const repaired = sanitizeLife(g); // không đường nào lách vòng đời, kể cả nút cũ/pack
    if (repaired.length && typeof msg === "string") msg = `${msg} (Đúng vòng đời ${g.age} tuổi: ${repaired.join("; ")} không được ghi nhận.)`;
    // Bị chặn bởi khóa/trần/thiếu tiền thì hoàn cả lượt lẫn lịch — người
    // chơi không mất 3 tuần vì một cú bấm vào nút chưa đủ tiền.
    const blockedMsg = typeof msg === "string" && g.money === moneyBefore &&
      /(đã hết|hết lượt|hết quota|không đủ tiền|chưa đủ|hôm nay đã|tuần này đã|chưa mở khóa|đang chờ|chưa tới lúc|năm nay bạn đã|đã được bồi thường|kỳ chuyển nhượng|hạn mức|không có sự kiện|đội một chưa gọi|chưa clb|bạn đã ở đỉnh|tiền không bị trừ|chưa có người|đã hủy hoặc đã dùng|chưa đủ tuổi|mở từ \d+ tuổi|vượt khả năng|không đủ|chưa đủ điều kiện|học phí \+ lệ phí|ngân sách .* vượt|cần .* trước\.|chưa thể tổ chức|chưa tới kỳ)/i.test(msg);
    const noResult = (typeof msg !== "string" || !msg.trim()) && g.money === moneyBefore && !meta;
    if ((blockedMsg || noResult) && JSON.stringify(g.clock ?? null) === clockAfterSlot) {
      g.clock = clockSnap; g.energyDay = energySnap; g.actionsLeft = actionsSnap;
    } else {
      if (opts?.act && meta?.cd && !blockedMsg) { g.actCd ??= {}; g.actCd[opts.act] = gameDay(g) + meta.cd; }
      if (opts?.tx && !blockedMsg) g.txDone = [...(g.txDone ?? []), opts.tx].slice(-400);
      if (typeof msg === "string" && msg && JSON.stringify(g.clock ?? null) === clockAfterSlot) {
        if (timeNote) msg = `${msg}${timeNote}`;
        else if (meta && (days ?? 0) >= 7) msg = `${msg} ⏱ Việc này chiếm ${durationLabel(meta, days)} đời bạn — lịch routine vẫn chạy trong lúc đó.`;
      }
    }
    // Sổ cái: mọi biến động tiền có mã giao dịch, nút gây ra và loại tiền
    if (g.money !== moneyBefore) {
      g.ledger ??= [];
      g.ledger.push({ day: gameDay(g), year: g.year, delta: g.money - moneyBefore, balance: g.money,
        tx: opts?.tx ?? `${opts?.act ?? "tx"}-${gameDay(g)}-${g.ledger.length + 1}-${Math.floor(Math.random() * 1e6)}`,
        act: opts?.act, cat: meta?.cat,
        note: (typeof msg === "string" && msg ? msg : g.log[0]?.text ?? "Giao dịch").replace(/\s+/g, " ").slice(0, 90) });
      g.ledger = g.ledger.slice(-300);
    }
    // Việc nhiều ngày vắt qua kỳ lương ngày 28 thì lương/chi phí kết toán
    // ngay trong lúc bạn bận — đời thật không chờ bạn bấm nhảy thời gian.
    if ((days ?? 0) >= 3 || opts?.cost) {
      const settled = settleMonths(g);
      if (settled && typeof msg === "string" && msg) msg = `${msg} ${settled}`;
    }
    setGame(g);
    if (msg && !opts?.silent) setNotice(msg);
    return true;
  };
  const [cardDrag, setCardDrag] = useState(0);
  const cardStart = useRef<number | null>(null);

  const doAction = (id: string) => {
    const g = clone();
    { // cổng vòng đời trung tâm: nút ẩn chưa đủ, resolver cũng từ chối
      const NEED: Record<string, Parameters<typeof ageBlock>[1]> = { study: "preschool", hustle: "work", invest: "invest", bar: "alcohol", dating: "dating", travel: "travel-solo", content: "social" };
      const need = NEED[id];
      const blocked = need ? ageBlock(g, need)
        : id === "ai" && g.age < 12 ? "Kỹ năng AI/lập trình mở từ 12 tuổi."
        : id === "beauty" && g.age < 13 ? "Chăm sóc ngoại hình kiểu người lớn mở từ 13 tuổi; trẻ em chỉ cần sạch sẽ, ngủ đủ và vui chơi."
        : id === "gym" && g.age < 6 ? "Trẻ 0–5 tuổi không tập tạ — vận động của bé là lẫy, bò, chạy nhảy và chơi cùng gia đình (ở Khám phá → Công viên, gia đình đưa đi)."
        : id === "club" && g.age < 10 ? "Hội nhóm sở thích mở từ 10 tuổi; trước đó là bạn lớp và gia đình."
        : id === "content" && g.age < 13 ? "Mạng xã hội/creator mở từ 13 tuổi, có kiểm soát của gia đình tới 18."
        : null;
      if (blocked) { setNotice(blocked); return; }
    }
    if (id === "invest" && g.money < 800) { setNotice("Chưa đủ tiền để đầu tư."); return; }
    if (!spend(g, MAIN_ACTION_DAYS[id] ?? 14)) return;
    let msg = "";
    switch (id) {
      case "study": {
        if (g.age < 6) { applyFx(g, { smart: 4, happy: 4, social: 3 }); msg = "Một kỳ mầm non: chơi, vẽ, hát, ngủ trưa và học nói câu dài hơn. Không bài kiểm tra nào cả — đúng tuổi là vậy."; }
        else if (g.age < 18) { applyFx(g, { smart: 6, stress: 4 }); msg = g.age < 11 ? "Một năm tiểu học chăm chỉ: đọc viết, toán nền, cô giáo nhớ tên bạn." : g.age < 15 ? "Một năm THCS: môn học tách riêng, bạn bắt đầu biết mình mạnh ở đâu." : "Một năm THPT nghiêm túc — chọn ban, ôn thi, cánh cửa đại học gần dần."; }
        else if (g.edu >= 4) { applyFx(g, { smart: 5 }); msg = "Chứng chỉ chuyên sâu mới, kiến thức không bao giờ thừa."; }
        else {
          if (!oncePer(g, `edu-term-${g.year}-${g.eduProgress % 2}`) && g.flags.filter(f => f.startsWith(`edu-term-${g.year}-`)).length >= 2) { msg = "Năm nay đã học đủ 2 kỳ — bằng cấp cần thời gian thật, sang năm học tiếp."; g.actionsLeft += 1; break; }
          const terms = [0, 0, 5, 8, 4, 8][g.edu + 1] ?? 6;
          g.eduProgress += 1; applyFx(g, { smart: 5, stress: 6, money: -Math.round(1600 * c.cost) });
          if (g.eduProgress >= terms) { g.edu += 1; g.eduProgress = 0; msg = `Tốt nghiệp sau ${terms} kỳ học thật! Học vấn của bạn giờ là: ${EDU[g.edu]}. Cánh cửa nghề nghiệp mở rộng hơn.`; applyFx(g, { happy: 10, fame: 4 }); }
          else msg = `Đang học lên ${EDU[g.edu + 1]} (kỳ ${g.eduProgress}/${terms}, tối đa 2 kỳ/năm). Học phí kỳ đã trừ.`;
        }
        break;
      }
      case "ai": applyFx(g, { smart: 6, stress: 3 }); if (g.career) g.career.perf = clamp(g.career.perf + 3); msg = "Bạn luyện AI agent, prompt và tự động hóa. Người ra lệnh cho máy khó bị máy thay thế."; break;
      case "gym": applyFx(g, { health: 7, looks: g.age < 18 ? 2 : 5, stress: -6, money: g.age < 18 ? 0 : -Math.round(500 * c.cost) });
        msg = g.age < 11 ? "Vài tuần vận động đúng tuổi: bơi, đá bóng sân trường, xe đạp có người lớn trông. Cao lên thấy rõ trên khung cửa."
          : g.age < 18 ? "Thể thao học đường đều đặn — kỹ thuật và sức bền, chưa tập tạ nặng kiểu người lớn. Gia đình lo phí câu lạc bộ."
          : "Vài tuần kỷ luật với tạ và đường chạy. Gương bắt đầu thân thiện hơn."; break;
      case "beauty": applyFx(g, { looks: 8, happy: 4, money: -Math.round(900 * c.cost) }); msg = "Tóc, da, trang phục — phiên bản chỉn chu nhất của bạn bước ra phố."; break;
      case "doctor": applyFx(g, { health: 9, stress: -4, money: g.age < 18 ? 0 : -Math.round(700 * c.cost) }); msg = g.age < 6 ? "Cha mẹ đưa bạn đi khám phát triển và tiêm chủng đúng lịch. Bạn khóc một chút, được một miếng dán hình gấu, và khỏe mạnh lớn lên." : g.age < 18 ? "Gia đình đưa đi khám định kỳ: mắt, răng, chiều cao — mọi thứ đúng mốc phát triển." : "Khám tổng quát, xử lý mọi chỉ số vàng trước khi chúng thành đỏ."; break;
      case "rest": applyFx(g, { stress: -16, happy: 7, health: 4 }); msg = g.age < 6 ? "Ngủ đủ giấc, ăn đúng bữa, được bế đi dạo mỗi chiều. Lớn lên là công việc toàn thời gian của bạn lúc này." : "Ngủ đủ, tắt thông báo, đi bộ không mục đích. Hệ thần kinh cảm ơn bạn."; break;
      case "family": applyFx(g, { social: 8, happy: 8, stress: -4 }); msg = "Cơm nhà, chuyện cũ, tiếng cười. Những người ở lại khi mọi thứ khác thay đổi."; break;
      case "hustle": { const m = Math.round((g.age < 18 ? 500 + g.stats.smart * 9 : 2500 + g.stats.smart * 55) * Math.pow(c.cost, 0.7)); const got = applyFx(g, { money: m, stress: 9 }).money ?? 0; msg = got > 0 ? `Việc làm thêm mang về ${moneyFmt(got, c)} — đổi bằng vài cuối tuần.${got < m ? " Ca sau trong ngày trả ít hơn vì mệt và hết việc tốt." : ""}` : "Hôm nay bạn đã vắt hết sức kiếm thêm — cơ thể không trả thêm nữa. Nghỉ, mai làm tiếp."; break; }
      case "invest": {
        const amt = Math.round(g.money * 0.3); const r = Math.random();
        const gain = Math.round(amt * (r > 0.9 ? .28 + Math.random() * .35 : r > 0.58 ? .04 + Math.random() * .14 : r > 0.42 ? -.02 + Math.random() * .05 : r > 0.12 ? -(0.05 + Math.random() * .18) : -(0.25 + Math.random() * .3))); // kỳ vọng ~+4%/năm, có năm đỏ thật — không phải máy in tiền
        applyFx(g, { moneyExact: gain, stress: gain < 0 ? 10 : 2, happy: gain > 0 ? 6 : -6 });
        msg = gain >= 0 ? `Danh mục tăng ${moneyFmt(gain, c)}. Thị trường hôm nay hiền.` : `Thị trường đỏ lửa: −${moneyFmt(-gain, c)}. Bài học về rủi ro, học phí thật.`;
        break;
      }
      case "content": {
        const viral = Math.random() < 0.22 + g.stats.fame / 400;
        applyFx(g, viral ? { fame: 14, money: 3500, happy: 9, stress: 6 } : { fame: 4, money: 400, stress: 4 });
        msg = viral ? "Video của bạn viral! Follower, tài trợ và cả những bình luận bạn không nên đọc." : "Bạn đăng đều đặn. Kênh lớn chậm mà thật.";
        break;
      }
      case "travel": {
        applyFx(g, { happy: 13, social: 6, health: 3, money: -Math.round(2200 * Math.max(c.cost, 0.6)) });
        msg = `Một chuyến đi xa khỏi ${g.city}. Bạn về nhà với ảnh đẹp và cái đầu nhẹ hơn.`;
        if (g.age >= 18 && g.rating !== "safe" && Math.random() < 0.45) {
          const s = DATING.find(x => x.id === "d07")!;
          if (eligible(g, s)) { const npc = genNpc(g, { country: pick(ALL_COUNTRIES.filter(x => x.code !== g.country && (x.cityCount ?? 0) > 0)).code }); g.rels.push(npc); log(g, msg); setGame(g); setEvent({ s, npcId: npc.id }); return; }
        }
        break;
      }
      case "bar": {
        applyFx(g, { happy: 8, social: 8, health: -3, money: -Math.round(350 * c.cost) });
        msg = "Một đêm thành phố đúng nghĩa: nhạc, bạn bè và những gương mặt mới.";
        if (g.rating !== "safe" && Math.random() < 0.6) { const npc = genNpc(g); g.rels.push(npc); msg += ` Bạn trao đổi số với ${npc.name}, ${npc.job}.`; }
        break;
      }
      case "club": {
        applyFx(g, { happy: 8, social: 9, health: 4 });
        msg = "Câu lạc bộ chạy bộ / nhiếp ảnh / sách — cộng đồng thật ngoài màn hình.";
        if (g.age >= 18 && g.rating !== "safe" && Math.random() < 0.55) { const npc = genNpc(g); npc.compat = clamp(npc.compat + 18); g.rels.push(npc); msg += ` ${npc.name} luôn ở lại sau cùng với bạn.`; }
        break;
      }
      case "dating": {
        log(g, "Bạn mở dating app và bước vào thị trường tình yêu 2026.", "love");
        if (!trigger(g, "dating")) setNotice("Chưa có kịch bản hẹn hò phù hợp lúc này.");
        return;
      }
      case "event": { if (!trigger(g)) setNotice("Năm nay yên ả lạ thường."); return; }
    }
    log(g, msg);
    setGame(g); setNotice(msg);
  };

  const relAction = (id: string, kind: string) => {
    const g = clone();
    const npc = g.rels.find(r => r.id === id); if (!npc) return;
    // Cooldown theo ngày game: hành động sâu không farm được, UI báo ngày mở lại
    const COOLDOWN: Record<string, number> = { coffee: 1, date: 2, gift: 7, giftItem: 7, trip: 14, official: 14, live: 14, propose: 30, babyPlan: 30, open: 30, money: 14, intro: 30, reconcile: 3, sex: 1, safeSex: 1, riskSex: 7 };
    const cdKey = `${npc.id}:${kind}`, today = gameDay(g);
    const until = g.relCooldown?.[cdKey] ?? 0;
    if (until > today) { setNotice(`Hành động này với ${npc.name} đang nghỉ nhịp — có thể thử lại sau ${dayLabel(until)} (ngày game). Nhắn tin và danh bạ vẫn bình thường.`); return; }
    if (!g.relDay || g.relDay.day !== today) g.relDay = { day: today, total: 0, perNpc: {} };
    if (kind !== "chat" && g.relDay.total >= 12) { setNotice("Hôm nay bạn đã hết năng lượng xã hội cho hành động sâu (12 phiên sâu/ngày, năng lượng xã hội 20/ngày). Nhắn tin nhẹ vẫn được; ngày game mới sẽ reset."); return; }
    if (kind !== "chat" && (g.relDay.perNpc[npc.id] ?? 0) >= 3) { setNotice(`${npc.name} cũng có lịch và cuộc sống riêng — tối đa 3 hành động sâu với một người mỗi ngày. Mai gặp lại sẽ tự nhiên hơn.`); return; }
    const setCooldown = () => { if (kind !== "chat" && g.relDay) { g.relDay.total += 1; g.relDay.perNpc[npc.id] = (g.relDay.perNpc[npc.id] ?? 0) + 1; } if (COOLDOWN[kind]) { g.relCooldown ??= {}; g.relCooldown[cdKey] = today + COOLDOWN[kind]!; } };
    // Đã có đôi vẫn gặp người khác được — nhưng ghen/nghi ngờ/phát hiện là thật
    const affairRisk = (level: number) => {
      const partner = mainRel(g);
      if (!partner || partner.id === npc.id || partner.stage < 3 || g.openRelationship) return "";
      npc.affair = true;
      partner.jealousy = clamp(partner.jealousy + 3 + level * 2);
      const p = .08 + level * .09 + partner.jealousy / 500 + g.stats.fame / 600;
      if (Math.random() < p) {
        applyFx(g, { trust: -30, jealousy: 30 }, partner); // qua thang nén: bước ngoặt hiếm tối đa ±8
        partner.lastMemory = `phát hiện bạn qua lại với ${npc.name} năm ${g.year}`;
        return ` 🚨 ${partner.name} phát hiện: một tin nhắn, một người quen nhìn thấy, một chi tiết không khớp. Tin tưởng sụt mạnh (trần bước ngoặt −8), ghen tăng — giờ là thú nhận, làm hòa dài hạn, ly thân hoặc chia tay, không có nút bấm lại.`;
      }
      return ` Bạn đang có ${partner.name} — chuyện này nằm trong ký ức game, nghi ngờ tăng dần và có thể bị phát hiện bất cứ lúc nào.`;
    };
    { // cổng vòng đời quan hệ: cả hai phía, không ngoại lệ
      const adultKinds = ["sex", "safeSex", "pillSex", "riskSex", "open", "babyPlan", "baby", "live", "trip", "money"];
      if (adultKinds.includes(kind) && (g.age < 18 || npc.age < 18)) { setNotice(ageBlock(g, kind === "baby" || kind === "babyPlan" ? "child" : "sex") ?? `${npc.name} chưa đủ 18 tuổi — quan hệ người lớn khóa cứng, không ngoại lệ.`); return; }
      if (kind === "propose") {
        const b = ageBlock(g, "marry");
        if (b) { setNotice(b); return; }
        if (npc.age < 18) { setNotice(`${npc.name} chưa đủ 18 tuổi — không thể kết hôn.`); return; }
        if (g.marriage || g.rels.some(x => x.stage >= 5 && !x.ex && x.id !== npc.id)) { setNotice("Bạn đang có hôn nhân hợp pháp — phải ly hôn xong mới kết hôn lại được."); return; }
      }
      if (["date", "official"].includes(kind) && g.age < 18 && npc.age >= 18) { setNotice("Người lớn không hẹn hò với trẻ em — quan hệ này chỉ dừng ở mức quen biết an toàn qua gia đình/trường lớp."); return; }
      if (["date", "official"].includes(kind) && g.age >= 18 && npc.age < 18) { setNotice(`${npc.name} chưa đủ 18 tuổi — không hẹn hò.`); return; }
      if (kind === "date" && g.age < 15) { setNotice("Dưới 15 tuổi: bạn bè, nhóm lớp và gia đình — chưa hẹn hò riêng."); return; }
      if (g.age < 6 && kind !== "chat") { setNotice("Trẻ 0–5 tuổi chỉ có gia đình và người chăm sóc — mọi gặp gỡ đều qua cha mẹ/người giám hộ."); return; }
    }
    if (kind === "sex") {
      if (!spend(g, 1)) return;
      setCooldown(); const risk = affairRisk(3); if (risk) log(g, risk.trim(), "love");
      setGame(g); setNpcId(null);
      setEvent({ s: DATING.find(x => x.id === "d22")!, npcId: id });
      return;
    }
    if (!spend(g, kind === "trip" ? 6 : kind === "babyPlan" ? 28 : 2)) return;
    let msg = "";
    const charm = (g.stats.looks + g.stats.social + npc.compat) / 3;
    switch (kind) {
      case "chat": applyFx(g, { attraction: 5, trust: 5, compat: 3, happy: 3 }, npc); msg = `Những cuộc trò chuyện dài với ${npc.name} — từ meme tới chuyện đời.`; break;
      case "coffee": applyFx(g, { attraction: 8, trust: 7, happy: 6, money: -Math.round(60 * c.cost + 20) }, npc); msg = `Cà phê với ${npc.name} kéo dài hơn dự tính ba tiếng. Dấu hiệu tốt.`; break;
      case "date": {
        applyFx(g, { money: -Math.round(220 * c.cost + 60) });
        if (Math.random() * 100 < charm + 25) { applyFx(g, { attraction: 13, intimacy: 10, trust: 8, happy: 10 }, npc); if (npc.stage < 2) npc.stage = 2; msg = `Một buổi tối hoàn hảo với ${npc.name}: bữa tối, đi dạo, và không ai muốn về trước.`; }
        else { applyFx(g, { attraction: -4, happy: -3, stress: 5 }, npc); msg = `Buổi hẹn với ${npc.name} hơi gượng. Không phải tối nào cũng là phim.`; }
        break;
      }
      case "gift": applyFx(g, { attraction: 7, trust: 4, money: -Math.round(300 * c.cost + 80) }, npc); msg = `Món quà đúng gu khiến ${npc.name} bất ngờ: 'Sao anh biết em thích cái này?'`; break;
      case "trip": applyFx(g, { intimacy: 14, trust: 10, compat: 8, happy: 12, money: -Math.round(1400 * Math.max(c.cost, .6)) }, npc); msg = `Chuyến đi hai người với ${npc.name} — bài kiểm tra tương thích thật nhất, và hai bạn đậu.`; break;
      case "official":
        if (npc.attraction + npc.trust > 96) { npc.stage = 3; applyFx(g, { commit: 16, happy: 12 }, npc); msg = `${npc.name} nói 'vâng'. Hai bạn chính thức là của nhau.`; }
        else { applyFx(g, { stress: 8, happy: -5 }, npc); msg = `${npc.name} muốn thêm thời gian. Chưa phải là không — nhưng chưa phải là có.`; }
        break;
      case "live":
        if (npc.trust > 50) { npc.stage = 4; applyFx(g, { commit: 14, happy: 10, money: 1500 }, npc); msg = `Hai bạn dọn về một nhà. ${npc.name} chiếm 70% tủ quần áo, bạn không phàn nàn.`; }
        else msg = `${npc.name} chưa sẵn sàng chung một mái nhà.`;
        break;
      case "propose":
        if (!(g.inventory ?? []).some(x => /nhẫn/i.test(x.name)) && npc.commit < 78) { msg = "Cầu hôn cần nhẫn thật (Shopping → Trang sức) và đủ cam kết/tin tưởng. Hãy mua nhẫn, tặng đúng lúc rồi quay lại."; g.actionsLeft += 1; break; }
        void makeCheckpoint(g, "milestone", `Trước cầu hôn ${npc.name}`);
        if (npc.commit + npc.trust > 104) { g.inventory = (g.inventory ?? []).filter(x => !/nhẫn/i.test(x.name)); applyFx(g, { happy: 14, commit: 14 }, npc); if (!g.flags.includes("engaged")) g.flags.push("engaged");
          g.wedding = { npcId: npc.id, name: npc.name, done: ["ring"], budget: 0, guests: 80, venue: "" };
          msg = `${npc.name} nói “Vâng!” — nhẫn đã ở trên tay họ, hai gia đình gọi điện cho nhau ngay trong đêm. Giờ là phần thật của một đám cưới: thiệp mời, danh sách khách, địa điểm, trang phục, chụp ảnh, tiệc, đăng ký kết hôn và tuần trăng mật — chuẩn bị từng bước ở Quan hệ → Gia đình & con cái.`; }
        else { applyFx(g, { stress: 12, happy: -8 }, npc); msg = `${npc.name} khóc và xin thêm thời gian. Chiếc nhẫn quay lại trong hộp.`; }
        break;
      case "baby":
        g.children += 1; applyFx(g, { happy: 14, stress: 12, commit: 12, money: -4000 }, npc);
        ensureExtra(g); const kid2 = addChild(g.familyTree!, g.year, { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age });
        msg = `Sau nhiều tháng hồ sơ, thẩm định và chờ đợi, bạn và ${npc.name} đón ${kid2.name} về nhà theo diện nhận con nuôi — bé có mặt thật trong gia phả, khai sinh và quyền thừa kế đầy đủ.`; break;
      case "giftItem": {
        const it = (g.inventory ?? []).find(x => /nhẫn|hoa|socola|nước hoa|quà|đồng hồ|trang sức/i.test(x.name));
        if (!it) { msg = "Chưa có quà/nhẫn đã mua — vào Tài sản → Shopping → Trang sức/Quà tặng trước."; g.actionsLeft += 1; break; }
        g.inventory = (g.inventory ?? []).filter(x => x !== it);
        const ring = /nhẫn/i.test(it.name);
        const loved = (npc.interests ?? []).some(x => it.name.toLowerCase().includes(x.split(" ")[0]!) || x.includes(it.kind));
        applyFx(g, { attraction: ring ? 10 : loved ? 9 : 5, trust: 5, intimacy: loved ? 6 : 3, commit: ring ? 12 : 3, happy: 7 }, npc);
        npc.lastMemory = `được tặng ${it.name.toLowerCase()} năm ${g.year}`;
        msg = `Bạn tặng ${npc.name} ${it.name.toLowerCase()} đã mua thật từ Shopping. Quà không mua đứt tình cảm — nhưng sự chu đáo thì được nhớ rất lâu.`; break;
      }
      case "open": {
        if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ khi mọi người 18+ và pack Người lớn đã bật."; g.actionsLeft += 1; break; }
        if (npc.trust < 58 || npc.jealousy > 68) { applyFx(g, { trust: -4, jealousy: 8, stress: 6 }, npc); msg = `${npc.name} nói không với quan hệ mở/threesome lúc này. Bạn tôn trọng ngay — từ chối không bị phạt, và lòng tin còn nguyên.`; break; }
        g.openRelationship = true;
        applyFx(g, { intimacy: 10, trust: 5, jealousy: 6, happy: 7 }, npc);
        msg = `Ba người trưởng thành ngồi lại nói rõ giới hạn, an toàn và quyền dừng bất cứ lúc nào trước khi mọi thứ đi xa hơn (fade-to-black). Sáng hôm sau ai cũng được hỏi thăm tử tế; thỏa thuận mở được ghi nhớ, ghen tuông vẫn là thứ phải chăm sóc.`; break;
      }
      case "money": {
        const amt = Math.max(200, Math.round(Math.max(0, g.money) * 0.08));
        if (g.money < amt) { msg = "Chưa đủ tiền để hỗ trợ ai lúc này."; g.actionsLeft += 1; break; }
        const scam = /lừa|mập mờ|bí ẩn/i.test(npc.red) && npc.trust < 45 && Math.random() < .3;
        g.money -= amt;
        if (scam) { applyFx(g, { trust: -18, stress: 10, happy: -8 }, npc); msg = `Bạn chuyển ${moneyFmt(amt, c)} cho ${npc.name} — rồi câu chuyện vay mượn bắt đầu mập mờ. Bài học lừa đảo tình cảm: tiền lớn cần lòng tin lớn hơn.`; }
        else { applyFx(g, { trust: 9, gratitude: 0, happy: 6, commit: 4 }, npc); npc.lastMemory = `được bạn hỗ trợ ${moneyFmt(amt, c)} lúc khó khăn năm ${g.year}`; msg = `Bạn hỗ trợ ${npc.name} ${moneyFmt(amt, c)} (học/y tế/nhà ở). Lịch sử giao dịch được ghi nhớ — tử tế không phải mua chuộc, và họ biết điều đó.`; }
        break;
      }
      case "intro": applyFx(g, { trust: 10, commit: 9, social: 6, happy: 7 }, npc); msg = `Bữa cơm ra mắt gia đình với ${npc.name}: câu hỏi khó, món ăn ngon, và cái gật đầu của người lớn tuổi nhất nhà.`; break;
      case "reconcile": applyFx(g, { trust: 8, jealousy: -10, intimacy: 5, stress: -6 }, npc); msg = `Hai bạn nói chuyện thật với ${npc.name} — không thắng thua, chỉ sửa những gì đã nứt. Kỷ niệm nhỏ sau đó ấm hơn mọi món quà.`; break;
      case "babyPlan": {
        if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ người lớn đồng thuận, pack 18+ đã bật."; g.actionsLeft += 1; break; }
        const fp = fertility(g, npc, "none");
        if (!fp.pct) { msg = fp.note + ". Nhận con nuôi ở hồ sơ bạn đời khi đã sống chung."; g.actionsLeft += 1; break; }
        const monthPct = Math.min(32, Math.round(fp.pct * 1.8 * 10) / 10); // cả chu kỳ không vượt trần sinh học ~30% ở tuổi đẹp nhất
        if (Math.random() * 100 > monthPct) { applyFx(g, { intimacy: 8, trust: 5, stress: 5 }, npc); msg = `Hai bạn quyết định muốn có con, bỏ biện pháp tránh thai và gần gũi trong yêu thương (fade-to-black). Cơ hội tháng này ${monthPct}% (một lần ${fp.pct}%, nhiều lần trong chu kỳ, trần sinh học). Que thử một vạch — bác sĩ nói chuyện này rất thường, cứ thong thả và khám tiền sản.`; break; }
        if (g.pregnancy) { msg = "Đang có thai rồi — việc bây giờ là khám thai đều và chăm nhau. Xem ở Quan hệ → Gia đình & con cái."; g.actionsLeft += 1; break; }
        g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: true, twins: Math.random() < twinsChance(g.female ? g.age : npc.age) };
        applyFx(g, { happy: 10, stress: 6, commit: 10, trust: 6 }, npc);
        msg = `Que thử hai vạch. Hai bạn ôm nhau rất lâu trong phòng tắm nhỏ. Thai kỳ bắt đầu thật: khám thai theo mốc, đặt tên, chuẩn bị tiền/nhà, rồi sinh ở bệnh viện ${g.city} — theo dõi ở Quan hệ → Gia đình & con cái.`; break;
      }
      case "safeSex": case "pillSex": {
        if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ người lớn đồng thuận, pack 18+ đã bật."; g.actionsLeft += 1; break; }
        if (npc.intimacy + npc.attraction < 78 || /mệt|buồn/i.test(npc.mood ?? "")) { msg = `${npc.name} nói chưa muốn tối nay — mệt, hoặc đơn giản là chưa đủ gần. Bạn tôn trọng ngay, pha trà và xem phim. Đồng thuận không phải thứ để thuyết phục.`; break; }
        const method = kind === "pillSex" ? "pill" as const : "condom" as const;
        const f = fertility(g, npc, method);
        applyFx(g, { intimacy: 10, trust: 5, attraction: 5, happy: 8 }, npc);
        let extra = ` Khả năng thụ thai lần này ~${f.pct}% (${f.note}; ${method === "condom" ? "bao cao su" : "thuốc tránh thai đều đặn"} giảm mạnh nhưng không tuyệt đối).`;
        if (!g.pregnancy && Math.random() * 100 < f.pct) {
          g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: false, twins: Math.random() < twinsChance(g.female ? g.age : npc.age) };
          extra += " Và lần này phần trăm nhỏ đó là thật: que thử hai vạch. Hai bạn ngồi lại như người lớn — theo dõi ở Gia đình & con cái.";
        }
        msg = `Một đêm thân mật đồng thuận với ${npc.name}, ${method === "condom" ? "dùng bao cao su" : "đang dùng thuốc tránh thai"}, ranh giới nói rõ và aftercare tử tế (fade-to-black).` + extra;
        break;
      }
      case "riskSex": {
        if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ người lớn đồng thuận, pack 18+ đã bật."; g.actionsLeft += 1; break; }
        if (npc.intimacy + npc.attraction < 78) { msg = `${npc.name} không muốn — và càng không muốn không bảo vệ. Câu trả lời là câu trả lời.`; break; }
        applyFx(g, { intimacy: 9, happy: 6, stress: 8 }, npc);
        const outs: string[] = [];
        const f2 = fertility(g, npc, "none");
        outs.push(`Khả năng thụ thai lần này ~${f2.pct}% (${f2.note}).`);
        if (!g.pregnancy && Math.random() * 100 < f2.pct) {
          g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: false, twins: Math.random() < twinsChance(g.female ? g.age : npc.age) };
          outs.push("Vài tuần sau, que thử hai vạch — mang thai ngoài kế hoạch. Hai bạn phải ngồi lại như người lớn: giữ con, tiền bạc, nhà ở, trách nhiệm (theo dõi ở Gia đình & con cái).");
        }
        if (Math.random() < .16) {
          g.medical ??= { conditions: [] };
          if (!g.medical.conditions.some(x => x.id === "sti")) g.medical.conditions.push({ id: "sti", name: "Nhiễm khuẩn lây qua đường tình dục (cần điều trị)", sev: 34, since: g.year });
          outs.push("Xét nghiệm cho kết quả dương tính STI — điều trị được ở bệnh viện, và phải báo cho bạn tình. Xấu hổ không chữa được bệnh, bác sĩ thì có.");
        }
        if (g.stats.fame > 45 && Math.random() < .2) { applyFx(g, { fame: -8, stress: 10 }); outs.push("Một bức ảnh mờ bị tung lên mạng: scandal nhỏ, bình luận ác ý, nhà tài trợ hỏi thăm."); }
        msg = `Một đêm đồng thuận nhưng không dùng biện pháp bảo vệ với ${npc.name} (fade-to-black), aftercare tử tế. ${outs.length ? outs.join(" ") : "Lần này may mắn: xét nghiệm sạch, không mang thai. May mắn không phải biện pháp tránh thai."}`;
        break;
      }
      case "breakup": {
        npc.ex = true; applyFx(g, { happy: -12, stress: 8 }, npc);
        if (npc.stage >= 5) {
          const share = Math.round(Math.max(0, g.money) * .45); g.money -= share; g.marriage = null;
          g.flags = g.flags.filter(f => f !== "married");
          if (g.children > 0) g.custody = { with: npc.name, supportPerYear: Math.round(3600 * Math.max(c.cost, .6)) * g.children, arrangement: "Nuôi con chung theo tuần, quyết định lớn cùng ký" };
          msg = `Ly hôn với ${npc.name} sau hòa giải không thành: chia tài sản chung (−${moneyFmt(share, c)} cho phía bên kia)${g.children ? `, quyền nuôi con chung theo tuần và cấp dưỡng ${moneyFmt(g.custody!.supportPerYear, c)}/năm cho ${g.children} con` : ""}. Giấy tờ xong, cảm xúc thì lâu hơn.`;
        } else msg = `Bạn và ${npc.name} chia tay. Một chương khép lại; ký ức và danh bạ vẫn giữ, người cũ có thể quay lại trong đời bạn.`;
        setNpcId(null); break;
      }
    }
    if (["coffee", "date", "trip", "safeSex", "riskSex", "gift"].includes(kind) && !/Chưa có|Chỉ khi|Chỉ người lớn|cần nhẫn/.test(msg))
      msg += affairRisk(kind === "coffee" || kind === "gift" ? 1 : kind === "date" ? 2 : 3);
    if (!/Chưa có|Chỉ khi|Chỉ người lớn|cần nhẫn|chưa đủ tiền|Đang có thai/.test(msg)) setCooldown();
    log(g, msg, "love"); setGame(g); setNotice(msg);
  };

  if (!game.alive) {
    return (
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-10">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-[var(--dim)]">{game.year - game.age} — {game.year}</p>
        <h1 className="mt-2 text-4xl font-black">{game.name}</h1>
        <p className="mt-4 text-lg leading-relaxed text-[#d8dcea]">{legacyText(game)}</p>
        <div className="mt-6 space-y-2">{STAT_META.map(([k, l, col]) => <Bar key={k} label={l} value={game.stats[k]} color={col} />)}</div>
        {(() => {
          const t = game.familyTree;
          const heirs = t ? [...childrenOf(t, t.selfId), ...childrenOf(t, t.selfId).flatMap(k => childrenOf(t, k.id))]
            .filter(p => !p.deathYear && game.year - p.birthYear >= 0) : [];
          return heirs.length ? (
            <div className="mt-8">
              <p className="mb-2 text-sm font-bold">Dòng họ vẫn tiếp tục — chơi tiếp bằng:</p>
              <div className="space-y-2">
                {heirs.slice(0, 4).map(h => (
                  <button key={h.id} type="button" onClick={() => {
                    const g = structuredClone(game);
                    const age2 = Math.max(0, g.year - h.birthYear);
                    g.name = h.name; g.female = h.female; g.age = age2; g.alive = true; g.cause = "";
                    g.country = h.country; g.city = h.city; g.place = null; g.appearance = h.appearance;
                    g.career = null; g.rels = []; g.children = childrenOf(g.familyTree!, h.id).length;
                    g.edu = age2 >= 22 ? 3 : age2 >= 18 ? 1 : 0; g.eduProgress = 0; g.actionsLeft = 4;
                    g.money = Math.round(Math.max(0, g.money) * 0.6) + (age2 >= 18 ? 4000 : 0);
                    g.stats = { happy: 62, health: h.health, smart: ri(45, 80), looks: ri(45, 85), stress: 25, fame: 4, social: 55 };
                    g.familyTree!.selfId = h.id;
                    log(g, `Câu chuyện tiếp tục với ${h.name}, ${age2} tuổi — thế hệ kế tiếp của dòng họ. Di sản còn lại được chia và ghi vào gia phả.`, "year");
                    setGame(g); setTab("doi");
                  }} className={`${btn} min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>
                    {h.name} · {Math.max(0, game.year - h.birthYear)} tuổi · {h.city}
                  </button>
                ))}
              </div>
            </div>
          ) : null;
        })()}
        <button type="button" onClick={onNew} className={`${btn} mt-4 min-h-14 border border-[var(--border)] bg-[var(--surface)] text-lg`}>Sống một cuộc đời khác</button>
        <button type="button" onClick={onMenu} className={`${btn} mt-2 border border-[var(--border)] bg-[var(--surface)]`}>Về màn hình chính</button>
        <div className="mt-8 flex flex-wrap gap-2">
          <button type="button" onClick={() => setDeadView(deadView === "lichsu" ? "" : "lichsu")} className="min-h-12 flex-1 rounded-2xl bg-white px-4 font-bold text-black">Dòng thời gian lịch sử đầy đủ</button>
          <button type="button" onClick={() => setDeadView(deadView === "revert" ? "" : "revert")} className="min-h-12 flex-1 rounded-2xl bg-white/10 px-4 font-bold">Quay lại checkpoint trước biến cố</button>
        </div>
        {deadView === "lichsu" && <Suspense fallback={<TabFallback />}><LifeHistory game={game} goTab={() => setDeadView("revert")} /></Suspense>}
        {deadView === "revert" && <Timeline game={game} setGame={setGame} setNotice={setNotice} />}
        <h2 className="mb-2 mt-10 font-black">Dòng đời</h2>
        <LogList game={game} />
      </main>
    );
  }

  const evNpc = event ? game.rels.find(r => r.id === event.npcId) : undefined;
  const selNpc = game.rels.find(r => r.id === npcId);

  return (
    <div className="mx-auto max-w-6xl pb-32 lg:max-w-[1504px] lg:pb-10 lg:pl-56">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/92 pt-safe backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5">
          <button type="button" aria-label="Mở Profile của tôi" onClick={() => goTab("profile")} className="shrink-0">
            <PlayerPortrait appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} size={44} custom={game.avatar || undefined} />
          </button>
          <div className="min-w-44 flex-1">
            <div className="truncate font-black leading-tight">{game.name} <span className="text-[var(--dim)]">· {game.age} tuổi</span></div>
            <div className="truncate text-xs text-[var(--dim)]">{game.city}, {c.name} · {game.year}{game.career ? ` · ${careerOf(game.career.id)?.name}` : game.age >= 18 ? " · Chưa có việc" : ` · ${ageStage(game.age)[1]} · chưa có nghề`}</div>
          </div>
          <div className="text-right">
            <div className={`num font-black leading-tight ${game.money < 0 ? "text-[var(--coral)]" : "text-[var(--teal)]"}`}>{moneyFmt(game.money, c)}</div>
            <div className="flex items-center justify-end gap-1 pt-1" aria-label={`${game.actionsLeft} lượt hành động còn lại`}>
              <span className="num rounded-full bg-[var(--accent)]/18 px-2 py-0.5 text-[11px] font-black text-[var(--accent)]">{game.actionsLeft}/{diffOf(game).actions}</span>
              <span className="ml-1 text-[10px] text-[var(--dim)]">lượt</span>
              {saveState && <span role="status" className={`ml-1.5 text-[10px] font-bold ${saveState === "error" ? "text-[var(--coral)]" : "text-[var(--dim)]"}`}>{saveState === "saving" ? "đang lưu…" : saveState === "saved" ? "đã lưu ✓" : "lưu lỗi — export save ngay"}</span>}
            </div>
          </div>
          <MusicControl compact />
          <button type="button" aria-label="Thoát ra màn hình chính (tự lưu)" title="Màn hình chính" onClick={() => { void makeCheckpoint(game, "auto", `Tự lưu khi thoát · ${game.age} tuổi`); onMenu(); }} className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/8"><Home size={19} /></button>
          {game.age >= 10 && <button type="button" aria-label="Mở điện thoại" onClick={() => setPhoneOpen(true)} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/8">
            <Smartphone size={19} />
            {(game.social?.unread ?? 0) > 0 && <span className="num absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--coral)] px-1 text-[10px] font-black text-black">{game.social!.unread}</span>}
          </button>}
        </div>
        <LiveClock key={`${game.year}-${game.branch ?? ""}-${game.reverts ?? 0}`} game={game} update={update} blocked={!!(event || npcId || beat || game.flags.includes("opening-pending"))} onJump={jumpEvent} />
      </header>

      {([["choi", "bando", "thuyen"], ["quanhe", "giapha"], ["taisan", "shopping", "bds", "hoatdong"], ["nghe", "kynang"]] as const).some(g => (g as readonly string[]).includes(tab)) && (
        <div className="flex flex-wrap gap-1.5 px-4 pt-3" role="tablist" aria-label="Mục phụ">
          {(tab === "choi" || tab === "bando" || tab === "thuyen"
            ? [["choi", "Khám phá"], ["bando", "Bản đồ / Di chuyển"], ["thuyen", "Thuyền / Đảo xa"]]
            : tab === "quanhe" || tab === "giapha"
              ? [["quanhe", "Quan hệ"], ["giapha", "Gia đình / Gia phả"]]
              : tab === "nghe" || tab === "kynang"
                ? [["nghe", "Nghề nghiệp"], ["kynang", "Kỹ năng"]]
                : [["taisan", "Tài sản"], ["shopping", "Shopping"], ["bds", "Bất động sản"], ["hoatdong", "Tài chính"]]).map(([id, l]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => goTab(id!)}
              className={`min-h-10 rounded-full px-4 text-[13px] font-bold ${tab === id ? "bg-white text-black" : "bg-white/8 text-[var(--dim)]"}`}>{l}</button>
          ))}
        </div>
      )}
      {tab === "doi" && (
        <main className="lg:grid lg:grid-cols-[minmax(300px,368px)_minmax(0,1fr)] lg:gap-5 lg:px-5 lg:pt-5">
          <div>
            <div className="life-hero overflow-hidden lg:rounded-3xl lg:border lg:border-[var(--border)]">
              {game.use3D
                ? <Character3D appearance={game.appearance} age={game.age} female={game.female} sky={c.sky} seed={game.seed} wealth={wealth} lowQuality={game.lowQuality} hour={game.clock?.hour ?? 9} height={window.innerWidth >= 1024 ? 468 : 284} />
                : <Avatar2D appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} fill height={window.innerWidth >= 1024 ? 468 : 284} />}
              {(() => {
                const s = game.stats;
                const mood = s.stress >= 72 ? ["Căng thẳng", "#f06a6a"] : s.health <= 38 ? ["Đang yếu sức", "#f06a6a"]
                  : s.happy >= 72 ? ["Đang rực rỡ", "#e8a33d"] : s.happy >= 55 ? ["Ổn và ấm", "#3ec6b8"]
                  : s.happy <= 32 ? ["Trầm lắng", "#7aa2f7"] : ["Bình thường", "#9aa3b8"];
                return (
                  <div className="hero-plate pointer-events-none inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 pb-3">
                    <div className="min-w-0">
                      <div className="truncate text-[15px] font-black text-white drop-shadow">{game.name}</div>
                      <div className="truncate text-[11px] font-semibold text-white/75">{ageStage(game.age)[1]} · {game.city} · {game.year}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-black backdrop-blur" style={{ color: mood[1] }}>
                      ● {mood[0]}
                    </span>
                  </div>
                );
              })()}
            </div>
            <div className="px-4 pt-3 lg:px-0">
              <button type="button" onClick={() => window.dispatchEvent(new Event("lifeline-next-event"))}
                className={`${btn} mb-2 min-h-14 bg-[var(--teal)] text-[17px] font-black text-black`}>
                <Sparkles size={19} /> Sự kiện tiếp theo
                <span className="hidden text-[11px] font-bold opacity-70 sm:inline">nhảy thẳng tới khoảnh khắc có chuyện</span>
              </button>
              <button type="button" onClick={doAgeUp} className={`${btn} min-h-16 bg-[var(--accent)] text-xl font-black text-[var(--on-accent)] shadow-[0_10px_36px_rgba(232,163,61,.28)]`}>
                <Plus size={22} /> {confirmAge ? `Còn ${game.actionsLeft} lượt chưa dùng — bấm nữa để sang năm` : `Tăng tuổi — sang ${game.age + 1} tuổi`}
              </button>
              <p className="pt-2 text-center text-xs text-[var(--dim)]">
                {game.actionsLeft > 0 ? `Còn ${game.actionsLeft} lượt hành động trong năm ${game.year} — dùng ở Khám phá, Bản đồ, Quan hệ hoặc Nghề.` : "Hết lượt năm nay. Sang năm mới thôi."}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[5, 10].map(n => (
                  <button key={n} type="button" onClick={() => skipYears(n)} className={`min-h-11 rounded-2xl text-[13px] font-black ${confirmSkip === n ? "bg-[var(--coral)] text-black" : "bg-white/8"}`}>
                    {confirmSkip === n ? `Bấm nữa để tua ${n} năm` : `⏩ Tua ${n} năm (có tóm tắt)`}
                  </button>
                ))}
              </div>
              <p className="pt-1.5 text-center text-[11px] text-[var(--dim)]">Tua tự dừng khi có biến cố lớn; checkpoint trước khi tua luôn được lưu.</p>
            </div>
          </div>
          <div className="space-y-4 px-4 pt-4 lg:px-0 lg:pt-0">
            <section className={card}>
              <div className="space-y-2.5">{STAT_META.map(([k, l, col]) => <Bar key={k} label={l} value={game.stats[k]} color={col} />)}</div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-white/5 p-3"><div className="text-[11px] text-[var(--dim)]">Nghề nghiệp</div>
                  <b>{game.career ? `${careerOf(game.career.id)?.name}` : game.age === 0 ? "Chưa có nghề (sơ sinh)" : game.age < 18 ? "Chưa có nghề — đang lớn/đi học" : "Chưa có việc"}</b>
                  {game.career && <div className="text-xs text-[var(--dim)]">{LEVELS[game.career.level]} · {moneyFmt(salaryOf(game), c)}/năm</div>}</div>
                <div className="rounded-2xl bg-white/5 p-3"><div className="text-[11px] text-[var(--dim)]">Tình trạng</div>
                  <b>{partner && partner.stage >= 2 ? `${STAGES[partner.stage]} với ${partner.name.split(" ").at(-1)}` : "Độc thân"}</b>
                  <div className="text-xs text-[var(--dim)]">{EDU[game.edu]}{game.children ? ` · ${game.children} con` : ""}</div></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {game.traits.map(t => <span key={t} className="rounded-full bg-[var(--teal)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--teal)]">{t}</span>)}
                {game.flags.includes("had_sex") && game.rating === "adult" && <span className="rounded-full bg-[var(--coral)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--coral)]">Đời sống tình cảm phong phú</span>}
              </div>
            </section>
            {(() => {
              const day = game.clock?.day ?? 0, hour = game.clock?.hour ?? 8;
              const blocks = routineFor(game, day);
              const nowB = blockAt(game, hour, day);
              const stops = mustStops(game).filter(([d]) => d >= day).slice(0, 2);
              const KIND_COL: Record<string, string> = { "ngủ": "#3a4470", "học": "#7aa2f7", "làm": "#e8a33d", "nhà": "#8ad48a", "rảnh": "#3ec6b8" };
              return (
                <section className={card} aria-label="Lịch hôm nay">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-black">Lịch hôm nay</h2>
                    <span className="num text-xs font-bold text-[var(--dim)]">
                      {fmtHour(hour)} · {nowB ? `đang: ${nowB.label}` : "giờ chuyển tiếp"} · rảnh {freeHoursOf(game, day).toFixed(1).replace(".", ",")}h · năng lượng {energyOf(game).max - energyOf(game).used}/{energyOf(game).max}
                    </span>
                  </div>
                  <div className="relative mt-2.5 flex h-7 overflow-hidden rounded-xl" role="img"
                    aria-label={blocks.map(b => `${fmtHour(b.from)}–${fmtHour(b.to)} ${b.label}`).join("; ")}>
                    {blocks.map((b, i) => (
                      <span key={i} title={`${fmtHour(b.from)}–${fmtHour(b.to)} · ${b.label}`}
                        className="grid min-w-0 place-items-center overflow-hidden px-0.5 text-[9px] font-black text-black/75"
                        style={{ width: `${(b.to - b.from) / 24 * 100}%`, background: KIND_COL[b.kind] ?? "#888" }}>
                        {(b.to - b.from) >= 2.5 ? b.label : ""}
                      </span>
                    ))}
                    <span className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_#fff]" style={{ left: `${hour / 24 * 100}%` }} aria-hidden />
                  </div>
                  <p className="pt-2 text-xs leading-relaxed text-[var(--dim)]">
                    Hành động lớn phải có chỗ trong giờ rảnh + năng lượng — hết chỗ thì đồng hồ tự đẩy sang ngày sau.
                    {stops.length > 0 && <> Mốc bắt buộc sắp tới: {stops.map(([d, label]) => `${label} (ngày ${d - day === 0 ? "hôm nay" : `+${d - day}`})`).join(" · ")}.</>}
                  </p>
                </section>
              );
            })()}
            {!game.flags.includes("hooked") && (
              <section className="rounded-3xl border border-[var(--accent)]/60 bg-[var(--accent)]/10 p-4">
                <b>Ngày đầu tiên của {game.name.split(" ").at(-1)} ở {game.city}</b>
                <p className="pt-1 text-sm leading-relaxed text-[#d8dcea]">Không hướng dẫn dài dòng. Chọn một việc — đời sẽ tự mở ra từ đó, và đồng hồ ở trên luôn nhảy thẳng tới sự kiện tiếp theo.</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {([[game.age < 13 ? "🏠 Ở bên gia đình" : "🏠 Gặp gia đình", "quanhe"], [game.age < 3 ? "👶 Được cha mẹ bế đi dạo" : game.age < 6 ? "🛝 Vui chơi cùng cha mẹ" : game.age < 13 ? "🧭 Theo gia đình đi chơi" : "🧭 Ra phố khám phá", game.age < 6 ? "quanhe" : "choi"], [game.age >= 18 ? "💼 Xem nghề & cơ hội" : game.age >= 6 ? "🎒 Trường học & bạn bè" : game.age >= 3 ? "🧸 Mầm non & vui chơi" : "🍼 Ở nhà với cha mẹ", game.age >= 18 ? "nghe" : "kynang"]] as [string, string][]).map(([t, tab]) => (
                    <button key={t} type="button" className="min-h-12 rounded-2xl bg-[var(--accent)] px-3 text-sm font-black text-[var(--on-accent)]"
                      onClick={() => { update(g => { g.flags.push("hooked"); const got = applyFx(g, { happy: 6, social: 4 }); const m = `Ngày đầu tiên: ${t.replace(/^\S+ /, "").toLowerCase()} — và bạn nhận ra cuộc đời này sẽ không hề nhàm chán. ${fxText(got, c, true)}`; log(g, m, "win"); return m; }, { act: "opening-choice" }); goTab(tab); }}>{t}</button>
                  ))}
                </div>
              </section>
            )}
            <LifeGoals game={game} update={update} goTab={goTab} />
            <DayPlan game={game} update={update} goTab={goTab} />
            <WeeklyQuests game={game} update={update} goTab={goTab} />
            <OutfitDay game={game} update={update} goTab={goTab} />
            <Ceremonies game={game} update={update} />
            <section>
              {((game.burnout ?? 0) > 65 || game.medical?.conditions?.length || (game.crime?.prisonYears ?? 0) > 0 || game.money < 0) && (
                <p className="mb-2 rounded-2xl border border-[var(--coral)]/50 bg-[var(--coral)]/10 p-3 text-sm font-semibold">
                  ⚠ {[(game.crime?.prisonYears ?? 0) > 0 ? "Đang thụ án — cải tạo trong Khám phá → Nhà tù" : "", game.medical?.conditions?.length ? `Bệnh đang theo dõi: ${game.medical.conditions.map(x => x.name).join(", ")} — đi bệnh viện` : "", (game.burnout ?? 0) > 65 ? `Burnout ${game.burnout}/100 — thư giãn trước khi cơ thể đòi nợ` : "", game.money < 0 ? "Âm tiền — việc kiếm nhanh trong Nghề" : ""].filter(Boolean).join(" · ")}
                </p>
              )}
              <div className="mb-2 flex items-center justify-between gap-2"><h2 className="font-black">Dòng đời</h2>
                <button type="button" onClick={() => goTab("lichsu")} className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold">Xem hết lịch sử dòng đời</button></div>
              <LogList game={game} limit={14} />
            </section>
          </div>
        </main>
      )}

      <Suspense fallback={<TabFallback />}>
      {tab === "choi" && (
        <ExploreShell game={game} update={update} doAction={doAction} setNotice={setNotice}
          triggerEvent={prefer => { const g = clone(); if (!spend(g)) return; if (!trigger(g, prefer)) setNotice("Năm nay yên ả lạ thường."); }}
          openNpc={setNpcId}
          actions={<Actions game={game} doAction={doAction} />} goTab={goTab} target={placeTarget} />
      )}
      {tab === "bando" && <MapTab game={game} update={update} setNotice={setNotice} openNpc={setNpcId} />}
      {tab === "quanhe" && <RelationsTab game={game} update={update} setNotice={setNotice} openNpc={setNpcId} goTab={goTab} doDating={() => doAction("dating")} />}
      {tab === "giapha" && <FamilyTab game={game} update={update} setNotice={setNotice} />}
      {tab === "nghe" && <><CareerTab game={game} update={update} setNotice={setNotice} goTab={goTab} /><div className="px-4 pb-6"><WorkScene game={game} update={update} /><Football game={game} update={update} /><Payroll game={game} /></div></>}
      {tab === "kynang" && <><div className="px-4"><School game={game} update={update} /></div><SkillsTab game={game} update={update} /></>}
      {tab === "shopping" && <Shopping game={game} update={update} setNotice={setNotice} goTab={goTab} />}
      {tab === "bds" && <RealEstate game={game} update={update} />}
      {tab === "profile" && <Profile game={game} goTab={goTab} />}
      {tab === "lichsu" && <LifeHistory game={game} goTab={goTab} />}
      {tab === "thutuc" && <Procedures game={game} update={update} goTab={goTab} />}
      {tab === "dong-thoi-gian" && <Timeline game={game} setGame={setGame} setNotice={setNotice} />}
      {tab === "taisan" && (
        <Suspense fallback={<main className="px-4 pt-8"><p role="status" className="animate-pulse text-sm font-bold text-[var(--dim)]">Đang mở tài sản và model…</p></main>}>
          <AssetsTab game={game} update={update} setNotice={setNotice} goTab={goTab} />
          <div className="px-4 pb-4"><button type="button" onClick={() => goTab("shopping")} className={`${btn} min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>Mở Shopping — thời trang, trang sức, xe, nhà, quà tặng</button></div>
        </Suspense>
      )}
      {tab === "hoatdong" && (
        <main className="pb-4"><div className="px-4 pt-4"><h2 className="text-xl font-black">Tài chính, đầu tư & hoạt động</h2>
        <p className="text-sm text-[var(--dim)]">Đồng hồ từ 01/01/2026, cổ phiếu, thể thao, mini-game, ngân hàng và chương đời.</p></div>
        <Ledger game={game} /><WealthForecast game={game} /><Activities game={game} update={update} /></main>
      )}
      {tab === "giayto" && <DocumentsTab game={game} update={update} />}
      {tab === "thuyen" && <Cruise game={game} update={update} goTab={goTab} />}

      </Suspense>
      {tab === "them" && <More game={game} setGame={setGame} setNotice={setNotice} onMenu={onMenu} onNew={onNew} />}

      <nav className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col gap-1 border-r border-[var(--border)] bg-[#121828]/96 p-3 pt-safe backdrop-blur lg:flex" aria-label="Menu chính">
        <p className="px-2 pb-2 pt-3 text-[11px] font-black uppercase tracking-[.18em] text-[var(--dim)]">Một Đời · {game.year}</p>
        {([["doi", Home, "Cuộc sống"], ["choi", Compass, "Khám phá / Bản đồ"], ["quanhe", Heart, "Quan hệ / Gia đình"], ["nghe", Briefcase, "Sự nghiệp"], ["taisan", Wallet, "Tài sản / Tài chính"]] as const).map(([id, Icon, l]) => {
          const active = id === "choi" ? tab === "choi" || tab === "bando" || tab === "thuyen" : id === "quanhe" ? tab === "quanhe" || tab === "giapha" : id === "taisan" ? tab === "taisan" || tab === "hoatdong" || tab === "shopping" || tab === "bds" : id === "nghe" ? tab === "nghe" || tab === "kynang" : tab === id;
          return (
            <button key={id} type="button" onClick={() => goTab(id)} aria-pressed={active} aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-sm font-bold ${active ? "bg-white text-black" : "text-[#c6cddd] hover:bg-white/8"}`}>
              <Icon size={19} className="shrink-0" />{l}
            </button>
          );
        })}
        <button type="button" onClick={() => setOptionOpen(true)} aria-haspopup="dialog"
          className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-sm font-bold text-[#c6cddd] hover:bg-white/8">
          <LayoutGrid size={19} className="shrink-0" />Thêm / Option
          {!game.docs?.passport && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[var(--coral)]" aria-label="Chưa có passport" />}
        </button>
        <button type="button" onClick={() => goTab("choi")}
          className="mt-3 min-h-14 rounded-2xl bg-[var(--accent)] px-3 text-sm font-black leading-tight text-[var(--on-accent)]">
          SỐNG TIẾP (+1 Quý)<span className="block text-[10px] font-bold opacity-75">Living Diorama trong Khám phá</span>
        </button>
        <p className="mt-auto px-2 py-3 text-[11px] leading-relaxed text-[var(--dim)]">{game.city}, {c.name}<br />{game.age} tuổi · {game.actionsLeft} lượt năm nay</p>
      </nav>
      {(() => { const tenseCount = game.rels.filter(r => !r.ex && !r.blocked && ((r.resentment ?? 0) > 35 || r.jealousy > 45)).length;
        const planLeft = game.age >= 6 ? 3 - (game.dayPlan?.day === game.year * 365 + (game.clock?.day ?? 0) ? game.dayPlan.done.length : 0) : 0;
        return (<>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[#141926]/95 pb-safe backdrop-blur lg:hidden" aria-label="Điều hướng game">
        <div className="mx-auto grid max-w-2xl grid-cols-6">
          {([["doi", Home, "Đời"], ["choi", Compass, "Khám phá"], ["quanhe", Heart, "Quan hệ"], ["nghe", Briefcase, "Nghề"], ["taisan", Wallet, "Tài sản"]] as const).map(([id, Icon, l]) => {
            const active = id === "choi" ? tab === "choi" || tab === "bando" || tab === "thuyen" : id === "quanhe" ? tab === "quanhe" || tab === "giapha" : id === "taisan" ? tab === "taisan" || tab === "hoatdong" || tab === "shopping" || tab === "bds" : id === "nghe" ? tab === "nghe" || tab === "kynang" : tab === id;
            return (
              <button key={id} type="button" onClick={() => goTab(id)} aria-pressed={active} aria-current={active ? "page" : undefined}
                aria-label={id === "quanhe" && tenseCount > 0 ? `${l} — ${tenseCount} mối quan hệ đang căng, cần hòa giải` : id === "doi" && planLeft > 0 ? `${l} — kế hoạch hôm nay còn ${planLeft} việc` : l}
                className={`relative flex min-h-[62px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${active ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
                <Icon size={21} strokeWidth={active ? 2.6 : 2} />{l}
                {active && <span className="absolute top-1.5 h-1 w-6 rounded-full bg-[var(--accent)]" aria-hidden />}
                {id === "quanhe" && tenseCount > 0 && <span className="num absolute right-1/2 top-1.5 ml-4 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--coral)] px-1 text-[9px] font-black text-black" aria-hidden>{tenseCount}</span>}
                {id === "doi" && planLeft > 0 && <span className="num absolute right-1/2 top-1.5 ml-4 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--teal)] px-1 text-[9px] font-black text-black" aria-hidden>{planLeft}</span>}
              </button>
            );
          })}
          <button type="button" onClick={() => setOptionOpen(true)} aria-haspopup="dialog"
            className="relative flex min-h-[62px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[var(--dim)]">
            <LayoutGrid size={21} />Thêm
            {!game.docs?.passport && <span className="absolute right-1/2 top-2 ml-3 h-2 w-2 rounded-full bg-[var(--coral)]" />}
          </button>
        </div>
      </nav>
        </>); })()}

      {helpOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Phím tắt và cách chơi nhanh">
          <button type="button" aria-label="Đóng trợ giúp phím tắt" className="absolute inset-0 bg-black/60" onClick={() => setHelpOpen(false)} />
          <div className="rise relative w-full max-w-md rounded-3xl border border-[var(--border)] bg-[#161d2e] p-5 shadow-2xl">
            <h2 className="text-lg font-black">Phím tắt & nhịp chơi</h2>
            <dl className="num mt-3 space-y-2 text-sm">
              {([["1 – 5", "Chuyển tab chính: Cuộc sống · Khám phá · Quan hệ · Nghề · Tài sản"],
                 ["Ctrl/⌘ + K", "Tìm nhanh mọi màn (visa, creator, lưu, bản đồ…)"],
                 ["?", "Mở/đóng bảng này"], ["Esc", "Đóng menu, bảng hoặc Diorama"],
                 ["Space (Diorama)", "Sống tiếp +1 quý"]] as [string, string][]).map(([k, v]) => (
                <div key={k} className="flex gap-3"><dt className="w-32 shrink-0 rounded-lg bg-white/8 px-2 py-1 text-center font-black">{k}</dt><dd className="text-[#c6cddd]">{v}</dd></div>
              ))}
            </dl>
            <p className="pt-3 text-sm leading-relaxed text-[var(--dim)]">
              Nhịp chơi: mỗi năm có số lượt hành động giới hạn, đồng hồ nhảy tới sự kiện tiếp theo và dừng ở mốc bắt buộc
              (lương, thi, khám thai, hạn giấy tờ…). Hành động lớn tốn giờ rảnh + năng lượng thật trong lịch hôm nay.
            </p>
            <button type="button" onClick={() => setHelpOpen(false)} className="mt-4 min-h-11 w-full rounded-xl bg-[var(--accent)] font-black text-[var(--on-accent)]">Đã hiểu, chơi tiếp</button>
          </div>
        </div>
      )}
      {optionOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-label="Menu Thêm / Option">
          <button type="button" aria-label="Đóng menu Option" className="absolute inset-0 bg-black/55" onClick={() => setOptionOpen(false)} />
          <div className="rise absolute inset-x-3 bottom-safe-offset-4 max-h-[82vh] overflow-y-auto rounded-3xl border border-[var(--border)] bg-[#161d2e] p-4 shadow-2xl lg:inset-x-auto lg:bottom-6 lg:left-60 lg:w-[380px]">
            <div className="flex items-center gap-2">
              <label className="flex min-h-11 flex-1 items-center gap-2 rounded-full bg-white/8 px-3.5">
                <Search size={16} className="shrink-0 text-[var(--dim)]" />
                <input aria-label="Tìm nhanh trong menu Option" autoFocus value={optionQ} onChange={e => setOptionQ(e.target.value)} placeholder="Tìm nhanh… (visa, creator, lưu) — Enter mở kết quả đầu"
                  onKeyDown={e => {
                    if (e.key !== "Enter") return;
                    const q = optionQ.trim().toLowerCase();
                    const first = document.querySelector<HTMLButtonElement>("[data-option-item]");
                    if (q && first) first.click();
                  }}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              </label>
              <button type="button" aria-label="Đóng" onClick={() => setOptionOpen(false)} className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/8"><X size={17} /></button>
            </div>
            {([
              ["Tôi", [["profile", IdCard, "Profile của tôi", "Profile › độ khó, chỉ số, kỹ năng, giấy tờ, sức khỏe", false], ["dienthoai", Smartphone, "Điện thoại", "Điện thoại › tin nhắn, mạng xã hội, dating, danh bạ, ngân hàng", false], ["thutuc", IdCard, "Thủ tục: bằng lái, passport, ngân hàng, bảo hiểm, CV", "Thủ tục › thi bằng lái câu hỏi, xét duyệt, vay, bồi thường, sơ yếu lý lịch", false], ["lichsu", BookOpen, "Dòng thời gian lịch sử đời", "Lịch sử › mọi mốc, chương đời, biểu đồ tiền/sức khỏe", false], ["dong-thoi-gian", History, "Lưu / checkpoint / quay lại năm", "Dòng thời gian › revert 1/3/5/10 năm, nhánh, export/import", false]]],
              ["Đời sống", [["giapha", Network, "Gia phả chi tiết", "Quan hệ › Gia phả · GEDCOM, hoàn cảnh gia đình", false], ["giayto", IdCard, "Hồ sơ / Giấy tờ", "Giấy tờ › passport, visa, bằng lái, vé máy bay", false], ["kynang", Sparkles, "Kỹ năng", "Nghề › Kỹ năng thanh nhạc, võ, lập trình, giao tiếp", false], ["place:benh-vien", Stethoscope, "Bệnh viện", "Khám phá › Sức khỏe › Bệnh viện, bác sĩ, thuốc, bảo hiểm", false], ["place:spa", Moon, "Thư giãn / spa / thiền", "Khám phá › Sức khỏe › hồi tinh thần, burnout", false], ["place:ngoai-o", Compass, "Du lịch ngoại ô", "Khám phá › Thiên nhiên › ngoại ô, homestay", false], ["thuyen", Compass, "Thuyền, du thuyền & đảo xa", "Khám phá › 132 cảng/đảo thật, tuyến du thuyền, cabin, lặn, biển động", false], ["bds", Landmark, "Bất động sản & cho thuê", "Tài sản › căn hộ, nhà đất, nhà máy, thư viện, bảo tàng, resort, cảng", false]]],
              ["Kiếm tiền & mua sắm", [["nghe", Briefcase, "Nghề, KPI, phỏng vấn, shipper", "Sự nghiệp › apply, casting diễn viên, công ty, livestream, affiliate, freelance", false], ["shopping", Wallet, "Shopping", "Tài sản › Shopping › thời trang, trang sức, nhẫn cầu hôn, xe, nhà, quà", false], ["hoatdong", TrendingUp, "Đầu tư / cổ phiếu / thể thao", "Tài chính › cổ phiếu, ngân hàng, mini-game", false], ["choi", Play, "Living Diorama / Creator", "Khám phá › Diorama, creator, Life Recap", false]]],
              ["Mặt tối & may rủi", [["place:casino", Sparkles, "Casino", "Khám phá › Mặt tối & may rủi › Casino, slot, poker", false], ["place:dua", Zap, "Đua ngựa / đua xe", "Khám phá › Mặt tối & may rủi › Trường đua", false], ["place:mat-toi", Moon, "Khu phố mặt tối", "Khám phá › Mặt tối › điều tra, tòa án", false], ["place:nha-tu", Landmark, "Nhà tù / cải tạo", "Khám phá › Mặt tối › Nhà tù, giảm án", false]]],
              ["Hệ thống", [["bando", Globe2, "Bản đồ tỉnh/thành thế giới", "Bản đồ › châu lục, 250 quốc gia, tỉnh/bang, thành phố, so sánh", false], ["them", Download, "Slot lưu / Import-Export", "Hệ thống › lưu, xuất nhập JSON", false], ["them", Settings2, "Cài đặt / 18+", game.age < 18 ? "18+ khóa cứng dưới 18" : "18+ mặc định, 2D painted, asset pack", false]]],
            ] as const).map(([group, items]) => {
              const shown = items.filter(([, , l, d]) => !optionQ.trim() || `${l} ${d}`.toLowerCase().includes(optionQ.trim().toLowerCase()));
              if (!shown.length) return null;
              return (
                <div key={group} className="pt-3">
                  <p className="px-1 pb-1.5 text-[11px] font-black uppercase tracking-[.16em] text-[var(--dim)]">{group}</p>
                  <div className="grid gap-1">
                    {shown.map(([id, Icon, l, d]) => (
                      <button key={l} type="button" data-option-item onClick={() => goTab(id)}
                        className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left hover:bg-white/8">
                        <Icon size={18} className="shrink-0 text-[var(--accent)]" />
                        <span className="min-w-0 text-sm font-bold">{l}<span className="block text-[11px] font-semibold text-[var(--dim)]">{d}</span></span>
                        {l === "Hồ sơ / Giấy tờ" && !game.docs?.passport && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[var(--coral)]" />}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {game.flags.includes("opening-pending") && <OpeningModal game={game} update={update} onDone={() => {}} />}
      {beat && !game.flags.includes("opening-pending") && <BeatModal beat={beat} game={game} update={update} onClose={() => { if (!nextDecision()) setBeat(null); }} goTab={goTab} />}
      {notes && (
        <Sheet>
          <div className="p-5">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--accent)]">Năm {game.year}</p>
            <h2 className="mt-1 text-3xl font-black">{game.age} tuổi</h2>
            <ul className="mt-4 space-y-2.5">
              {notes.map((n, i) => <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{n}</li>)}
            </ul>
            <button type="button" onClick={afterYear} className={`${btn} mt-6 min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>
              {game.alive ? "Xem năm nay mang gì đến" : "Khép lại cuộc đời"}
            </button>
          </div>
        </Sheet>
      )}

      {event && (
        <Sheet wide>
          {evNpc && (
            <div className="relative">
              <Character3D appearance={evNpc.appearance} age={evNpc.age} female={evNpc.female}
                sky={countryOf(evNpc.country).sky} seed={[...evNpc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} wealth={1} lowQuality={game.lowQuality} height={260} scene={event.s.cat === "Gặp gỡ" ? "cafe" : "home"} pose="talk" hour={game.clock?.hour ?? 9} npc={{ appearance: game.appearance, age: game.age, female: game.female, seed: game.seed }} />
              <div className="absolute bottom-2 left-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold backdrop-blur">
                {evNpc.name}, {evNpc.age} · {evNpc.job} · {STAGES[evNpc.stage]}
              </div>
            </div>
          )}
          <div className="touch-pan-y p-5 pt-4"
            style={{ transform: `translateX(${cardDrag}px) rotate(${cardDrag / 60}deg)`, transition: cardStart.current === null ? "transform .25s" : "none" }}
            onPointerDown={e => { cardStart.current = e.clientX; }}
            onPointerMove={e => { if (cardStart.current !== null) setCardDrag(e.clientX - cardStart.current); }}
            onPointerUp={() => { const d = cardDrag; cardStart.current = null; setCardDrag(0); if (d > 110) choose(0); else if (d < -110) choose(event.s.choices.length - 1); }}>
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[var(--coral)]">
              {event.s.cat}{event.s.rating === "adult" ? " · 18+" : ""} · {game.age} tuổi
            </p>
            <h2 className="mt-1 text-2xl font-black leading-tight">{event.s.title}</h2>
            <p className="mt-2.5 leading-relaxed text-[#d3d9e8]">
              {event.s.body.replaceAll("{npc}", evNpc?.name ?? "cô ấy").replaceAll("{city}", game.city)}
            </p>
            <div className="mt-5 space-y-2">
              {event.s.choices.map((ch, i) => {
                const gain = Object.entries(ch.fx).filter(([k]) => k !== "money" && k !== "stress" && k !== "jealousy").reduce((a, [, v]) => a + v, 0);
                const risk = ch.chance ? Math.round(ch.chance.p * 100) : 0;
                return (
                  <button key={i} type="button" onClick={() => choose(i)}
                    className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left transition active:scale-[.99]">
                    <span>
                      <b className="block font-semibold leading-tight">{ch.t.replaceAll("{npc}", evNpc?.name ?? "cô ấy")}</b>
                      <span className="mt-1 flex flex-wrap gap-1.5 text-[10px] font-black">
                        <span className={`rounded-full px-2 py-0.5 ${gain >= 8 ? "bg-[var(--teal)]/18 text-[var(--teal)]" : gain >= 0 ? "bg-white/8 text-[var(--dim)]" : "bg-[var(--coral)]/18 text-[var(--coral)]"}`}>
                          {gain >= 12 ? "Cơ hội lớn" : gain >= 4 ? "Có lợi" : gain >= 0 ? "An toàn" : "Đánh đổi"}
                        </span>
                        {risk > 0 && <span className="rounded-full bg-[var(--coral)]/18 px-2 py-0.5 text-[var(--coral)]">Rủi ro {risk}% có biến</span>}
                        {ch.next && <span className="rounded-full bg-[var(--accent)]/18 px-2 py-0.5 text-[var(--accent)]">Có hệ quả nối tiếp</span>}
                        {(ch as { risk?: string }).risk && <span className="rounded-full bg-[var(--accent)]/14 px-2 py-0.5 normal-case tracking-normal text-[var(--accent)]">{(ch as { risk?: string }).risk}</span>}
                        {typeof ch.fx.money === "number" && ch.fx.money !== 0 && <span className="rounded-full bg-white/8 px-2 py-0.5 text-[var(--dim)]">{ch.fx.money > 0 ? "+" : "−"}{moneyFmt(Math.abs(ch.fx.money), c)}</span>}
                      </span>
                    </span>
                    <ChevronRight size={17} className="shrink-0 text-[var(--dim)]" />
                  </button>
                );
              })}
            </div>
            <p className="pt-3 text-center text-xs text-[var(--dim)]">Vuốt thẻ sang phải để chọn lựa chọn đầu, sang trái cho lựa chọn cuối — hoặc bấm trực tiếp.</p>
          </div>
        </Sheet>
      )}

      {outcome && (
        <Sheet>
          <div className="relative overflow-hidden p-5">
            {outcome.adult && <div className="fadeblack pointer-events-none absolute inset-0 z-10 bg-black" />}
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[var(--dim)]">{outcome.title}</p>
            <p className="mt-2 text-[17px] leading-relaxed">{outcome.text}</p>
            {outcome.fx && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {outcome.fx.split(" · ").map((x, i) => (
                  <span key={i} className={`rise num rounded-full px-3 py-1.5 text-sm font-black ${x.includes("−") || /-\d/.test(x) ? "bg-[var(--coral)]/16 text-[var(--coral)]" : "bg-[var(--teal)]/16 text-[var(--teal)]"}`}
                    style={{ animationDelay: `${i * 90}ms` }}>{x}</span>
                ))}
              </div>
            )}
            <button type="button" onClick={() => { setOutcome(null); nextDecision(); }} className={`${btn} mt-5 min-h-13 bg-white py-3.5 text-black`}>Tiếp tục cuộc đời</button>
          </div>
        </Sheet>
      )}

      {phoneOpen && <Phone game={game} update={update} onClose={() => setPhoneOpen(false)} goTab={t => { setPhoneOpen(false); goTab(t); }} openNpc={id => { setPhoneOpen(false); setNpcId(id); }} />}
      {selNpc && (
        <NpcSheet game={game} npc={selNpc} onClose={() => setNpcId(null)} act={relAction} update={update} />
      )}
    </div>
  );
}

function LogList({ game, limit }: { game: Game; limit?: number }) {
  const rows = limit ? game.log.slice(0, limit) : game.log;
  let lastAge = -1;
  return (
    <div>
      {rows.map((l, i) => {
        const head = l.age !== lastAge; lastAge = l.age;
        return (
          <div key={i}>
            {head && <div className="mt-4 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--dim)]">
              <span className="text-[var(--accent)]">{l.age} tuổi</span> · {l.year}<span className="h-px flex-1 bg-[var(--border)]" /></div>}
            <p className={`py-1.5 text-sm leading-relaxed ${l.kind === "love" ? "text-[#f0c9d4]" : "text-[#c6cddd]"}`}>{l.text}</p>
          </div>
        );
      })}
    </div>
  );
}

function Actions({ game, doAction }: { game: Game; doAction: (id: string) => void }) {
  const adult = game.age >= 18;
  const [pending, setPending] = useState<string | null>(null);
  const list: { id: string; icon: typeof Zap; t: string; d: string; show: boolean; hot?: boolean }[] = [
    { id: "dating", icon: Heart, t: "Dating app & gặp gỡ", d: "Kịch bản hẹn hò mới — match, tán tỉnh, biến cố", show: adult && game.rating !== "safe", hot: true },
    { id: "event", icon: Sparkles, t: "Để cuộc đời xảy ra", d: "Một sự kiện bất ngờ của năm nay", show: true, hot: true },
    { id: "study", icon: GraduationCap, t: game.age < 6 ? "Chơi & học ở mầm non" : game.age < 18 ? "Học chăm chỉ ở trường" : game.edu >= 4 ? "Học chuyên sâu" : `Học lên ${EDU[game.edu + 1]}`, d: game.age >= 18 && game.edu < 4 ? `Kỳ ${game.eduProgress}/${[0,0,5,8,4,8][game.edu + 1] ?? 6} · 2 kỳ/năm · có học phí` : "Trí tuệ +, mở cửa nghề tốt", show: game.age >= 3 },
    { id: "ai", icon: Zap, t: "Rèn kỹ năng AI", d: "Agent, tự động hóa — chống bị thay thế", show: game.age >= 14 },
    { id: "gym", icon: Dumbbell, t: "Gym & thể thao", d: "Sức khỏe, ngoại hình, xả stress", show: game.age >= 10 },
    { id: "beauty", icon: Sparkles, t: "Chăm sóc ngoại hình", d: "Tóc, da, phong cách", show: game.age >= 14 },
    { id: "doctor", icon: Stethoscope, t: game.age < 18 ? "Cha mẹ đưa đi khám / tiêm chủng" : "Khám sức khỏe", d: "Phòng bệnh hơn chữa bệnh", show: true },
    { id: "rest", icon: Moon, t: "Nghỉ ngơi thật sự", d: "Stress giảm mạnh", show: true },
    { id: "family", icon: Users, t: "Thời gian cho gia đình", d: "Quan hệ và hạnh phúc", show: true },
    { id: "hustle", icon: PiggyBank, t: game.age < 18 ? "Làm thêm nhẹ ngoài giờ học" : "Làm thêm", d: game.age < 18 ? "Trần giờ theo tuổi, không việc nguy hiểm/đêm" : "Tiền nhanh, stress kèm theo", show: !ageBlock(game, "work") },
    { id: "invest", icon: TrendingUp, t: "Đầu tư 30% tiền mặt", d: "Cổ phiếu, quỹ, một chút crypto", show: adult },
    { id: "content", icon: Music, t: "Sáng tạo content", d: "Xây kênh, chờ viral", show: game.age >= 14 },
    { id: "bar", icon: Wine, t: "Bar / tiệc / nightlife", d: "Bạn mới, có thể hơn cả bạn", show: !ageBlock(game, "alcohol") },
    { id: "club", icon: BookOpen, t: "Hội nhóm sở thích", d: "Chạy bộ, nhiếp ảnh, sách, game", show: game.age >= 12 },
    { id: "travel", icon: Plane, t: "Du lịch xa", d: "Đổi không khí, biết đâu đổi cả đời", show: adult },
  ];
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Năm {game.year} — còn {game.actionsLeft} lượt</h2>
      <p className="pb-3 text-sm text-[var(--dim)]">Mỗi việc tốn thời gian thật ghi ngay trên nút — học một kỳ là hai tháng, không phải một cú bấm. Routine (ngủ, làm, học) vẫn chạy trong lúc đó, lương và chi phí vẫn kết toán.</p>
      {pending && (
        <div className="mb-3 rounded-3xl border border-[var(--accent)]/60 bg-[var(--surface)] p-4" role="dialog" aria-label="Chọn cách thực hiện hành động">
          <p className="font-black">Bạn sẽ làm việc này theo cách nào?</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {[["Dốc hết sức", "Kết quả cao · stress +"], ["Cân bằng, bền bỉ", "Ổn định · ít rủi ro"], ["Nhẹ nhàng, tận hưởng", "Vui hơn · chậm hơn"]].map(([t, d]) => (
              <button key={t} type="button" onClick={() => { const id = pending; setPending(null); doAction(id); }}
                className="min-h-14 rounded-2xl bg-[var(--surface2)] px-3 text-left font-bold">{t}<span className="block text-[11px] font-semibold text-[var(--dim)]">{d}</span></button>
            ))}
          </div>
          <button type="button" onClick={() => setPending(null)} className="mt-2 min-h-10 w-full rounded-2xl bg-white/6 text-sm font-bold text-[var(--dim)]">Thôi, để lúc khác</button>
        </div>
      )}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {list.filter(a => a.show).map(a => (
          <button key={a.id} type="button" onClick={() => ["dating","event"].includes(a.id) ? doAction(a.id) : setPending(a.id)} disabled={game.actionsLeft <= 0}
            className={`flex items-center gap-3 rounded-3xl border p-4 text-left transition active:scale-[.99] disabled:opacity-40 ${a.hot ? "border-[var(--coral)]/50 bg-[var(--coral)]/8" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${a.hot ? "bg-[var(--coral)] text-black" : "bg-white/8 text-[var(--accent)]"}`}><a.icon size={21} /></span>
            <span><b className="block leading-tight">{a.t}</b><span className="text-xs text-[var(--dim)]">{a.d}</span><span className="num block pt-0.5 text-[11px] font-bold text-[var(--teal)]">⏱ {(MAIN_ACTION_DAYS[a.id] ?? 14) >= 14 ? `≈${Math.round((MAIN_ACTION_DAYS[a.id] ?? 14) / 7)} tuần` : `≈${MAIN_ACTION_DAYS[a.id] ?? 14} ngày`} đời bạn · 1 lượt</span></span>
          </button>
        ))}
      </div>
    </main>
  );
}

/** Lượt tương tác có câu hỏi/đáp án: mọi hành động quan trọng đều hỏi trước,
    NPC phản ứng theo tính cách/ký ức, mỗi đáp án có lợi ích và cái giá. */
const TONE_ANSWERS: { id: string; t: string; hint: string; fx: Record<string, number>; reply: string }[] = [
  { id: "am", t: "Ấm áp, lắng nghe trước", hint: "♥ tin tưởng · chậm", fx: { trust: 5, intimacy: 3, stress: -2 }, reply: "Cảm ơn vì đã thật sự nghe. Ít người làm được vậy." },
  { id: "hai", t: "Hài hước, phá băng", hint: "✦ sức hút · có thể hụt", fx: { attraction: 5, happy: 3 }, reply: "Haha, được rồi, điểm cộng cho sự duyên dáng." },
  { id: "thang", t: "Thẳng thắn, rõ ràng", hint: "◆ cam kết · hơi căng", fx: { commit: 5, trust: 3, stress: 3 }, reply: "Thẳng vậy lại dễ. Mình thích biết mình đang ở đâu." },
  { id: "lang", t: "Lãng mạn, chu đáo", hint: "♥ thân mật · tốn công", fx: { intimacy: 6, attraction: 4, money: -80 }, reply: "…Bạn nhớ cả chi tiết nhỏ đó sao?" },
  { id: "ranh", t: "Thận trọng, đặt ranh giới", hint: "🛡 an toàn · chậm lại", fx: { trust: 4, jealousy: -4, attraction: -2 }, reply: "Ừ, chậm mà chắc. Mình tôn trọng điều đó." },
];
const NPC_QUESTIONS: Record<string, string> = {
  chat: "Hôm nay của bạn thế nào — kể thật nhé, đừng kể bản mạng xã hội?",
  coffee: "Quán này bạn hay tới à? Kể mình một chuyện ít người biết về bạn đi.",
  date: "Nếu tối nay là một bộ phim, bạn muốn nó thuộc thể loại gì?",
  gift: "Sao bạn biết mình thích cái này? Bạn để ý mình từ khi nào vậy?",
  giftItem: "Món này… bạn chọn lâu không? Nó có ý nghĩa gì với bạn?",
  money: "Bạn chắc chứ? Tiền bạc giữa hai người dễ làm mọi thứ khác đi lắm.",
  official: "Trước khi trả lời: bạn muốn một mối quan hệ kiểu gì, thật lòng?",
  live: "Sống chung nghĩa là thấy nhau cả lúc xấu nhất. Bạn sợ điều gì nhất?",
  propose: "Cả đời là dài lắm. Vì sao là mình, vì sao là bây giờ?",
  babyPlan: "Một đứa trẻ đổi mọi thứ. Bạn đã nghĩ về tiền, nhà, và những đêm không ngủ chưa?",
  baby: "Chúng ta sẵn sàng làm cha mẹ theo cách nào?",
  safeSex: "Mình muốn mọi thứ rõ ràng và an toàn. Bạn thoải mái với điều gì?",
  pillSex: "Mình đang dùng thuốc đều. Bạn vẫn muốn nói rõ điều gì trước chứ?",
  riskSex: "Không bảo vệ nghĩa là cả hai cùng chịu hệ quả. Bạn chắc chắn và đồng thuận chứ?",
  sex: "Chậm thôi nhé — bạn muốn mình biết điều gì trước?",
  open: "Nếu mở lòng thêm người khác, giới hạn của chúng ta là gì và ai được dừng?",
  intro: "Gia đình bạn sẽ hỏi mình điều gì đầu tiên, đoán xem?",
  reconcile: "Điều gì làm bạn đau nhất trong chuyện vừa rồi?",
  breakup: "Nói thật đi — chúng ta đã hết từ khi nào?",
  trip: "Chuyến đi này bạn muốn nghỉ ngơi, phiêu lưu, hay trốn cả thế giới?",
};
const FOLLOWUPS = [
  "Rồi sao nữa? Mình muốn nghe phần thật nhất.",
  "Điều đó làm bạn sợ điều gì nhất?",
  "Nếu mình làm bạn thất vọng, bạn muốn mình sửa thế nào?",
  "Bạn đang cần mình lắng nghe, cho lời khuyên, hay cùng làm gì đó?",
  "Có điều gì bạn chưa từng nói với ai về chuyện này không?",
  "Một năm nữa, bạn muốn chúng ta đang ở đâu?",
  "Tiền bạc, gia đình hay tự do — cái nào đang nặng nhất với bạn?",
  "Bạn nhớ lần đầu chúng ta gặp nhau thế nào không?",
];
function DialogueCard({ name, mood, question, rounds = 3, onAnswer, onCancel }: { name: string; mood?: string; question: string; rounds?: number; onAnswer: (a: typeof TONE_ANSWERS[number]) => void; onCancel: () => void }) {
  const [round, setRound] = useState(0);
  const [history, setHistory] = useState<{ q: string; a: string; r: string }[]>([]);
  const [fx, setFx] = useState<Record<string, number>>({});
  const q = round === 0 ? question : FOLLOWUPS[(name.length * 3 + round * 5 + history.length) % FOLLOWUPS.length]!;
  return (
    <div className="mt-4 rounded-3xl border border-[var(--accent)]/60 bg-[var(--surface2)] p-4" role="dialog" aria-label={`Đối thoại nhiều lượt với ${name}`}>
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{name}{mood ? ` · ${mood}` : ""} · lượt {round + 1}/{rounds} · đồng hồ tạm dừng</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${((round) / rounds) * 100}%` }} /></div>
      {history.map((h, i) => (
        <div key={i} className="mt-2.5 space-y-1 text-[13px]">
          <p className="rounded-2xl bg-white/6 p-2.5"><b>{name}:</b> “{h.q}”</p>
          <p className="ml-8 rounded-2xl bg-[var(--accent)]/18 p-2.5"><b>Bạn:</b> {h.a}</p>
          <p className="rounded-2xl bg-[var(--teal)]/12 p-2.5"><b>{name}:</b> “{h.r}”</p>
        </div>
      ))}
      <p className="mt-3 text-lg font-bold leading-snug">“{q}”</p>
      <div className="mt-3 space-y-2">
        {TONE_ANSWERS.map((a, i) => (
          <button key={a.id} type="button" onClick={() => {
            const merged = { ...fx };
            for (const [k, v] of Object.entries(a.fx)) merged[k] = (merged[k] ?? 0) + Math.round(v / rounds) ;
            if (round + 1 >= rounds) onAnswer({ ...a, fx: merged });
            else { setFx(merged); setHistory([...history, { q, a: a.t, r: a.reply }]); setRound(round + 1); }
          }}
            className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 text-left font-semibold active:scale-[.99]">
            <span><span className="num text-[var(--dim)]">{i + 1}.</span> {a.t}</span><span className="shrink-0 text-[11px] text-[var(--dim)]">{a.hint}</span>
          </button>
        ))}
        <button type="button" onClick={onCancel} className="min-h-11 w-full rounded-2xl bg-white/6 text-sm font-bold text-[var(--dim)]">Hoãn lại — kết thúc hội thoại tại đây</button>
      </div>
    </div>
  );
}

function NpcSheet({ game, npc, onClose, act, update }: { game: Game; npc: Npc; onClose: () => void; act: (id: string, k: string) => void; update: UpdateFn }) {
  const [pending, setPending] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const canSex = game.rating === "adult" && game.ageVerified && game.age >= 18 && npc.age >= 18 && npc.stage >= 2;
  const B = ({ k, t, hot, show = true }: { k: string; t: string; hot?: boolean; show?: boolean }) => show ? (
    <button type="button" onClick={() => { setReply(""); setPending(k); }} disabled={game.actionsLeft <= 0}
      className={`min-h-12 rounded-2xl px-3 text-sm font-bold disabled:opacity-40 ${hot ? "bg-[var(--coral)] text-black" : "bg-[var(--surface2)] border border-[var(--border)]"}`}>{t}</button>
  ) : null;
  return (
    <Sheet wide onClose={onClose}>
      {game.use3D
        ? <Character3D appearance={npc.appearance} age={npc.age} female={npc.female} sky={countryOf(npc.country).sky} seed={[...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} wealth={1} lowQuality={game.lowQuality} height={300} scene="cafe" pose="talk" />
        : <Avatar2D appearance={npc.appearance} age={npc.age} female={npc.female} seed={[...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} height={340} mood={npc.mood} />}
      <div className="p-5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div><h2 className="text-2xl font-black">{npc.name}, {npc.age}</h2>
            <p className="text-sm text-[var(--dim)]">{npc.job} · {npc.city}, {countryOf(npc.country).name} · Ngoại hình {npc.looks}</p></div>
          <span className="shrink-0 rounded-full bg-[var(--coral)]/15 px-3 py-1.5 text-xs font-bold text-[var(--coral)]">{STAGES[npc.stage]}</span>
        </div>
        <p className="py-2.5 text-sm leading-relaxed text-[#c6cddd]">{npc.personality}. Green flag: {npc.green.toLowerCase()}. Cần lưu ý: {npc.red.toLowerCase()}.</p>
        <div className="space-y-1.5">
          <Bar label="Sức hút" value={npc.attraction} color="#f06a6a" />
          <Bar label="Tin tưởng" value={npc.trust} color="#3ec6b8" />
          <Bar label="Thân mật" value={npc.intimacy} color="#f08ac0" />
          <Bar label="Tương thích" value={npc.compat} color="#7aa2f7" />
          <Bar label="Ghen tuông" value={npc.jealousy} color="#e8a33d" />
          <Bar label="Cam kết" value={npc.commit} color="#c9a6f2" />
        </div>
        {(() => {
          const mems = (game.memories ?? []).filter(m => m.who === npc.name).slice().sort((a, b) => b.year - a.year);
          const stale = npc.lastContact !== undefined && gameDay(game) - npc.lastContact > 45 && !npc.ex;
          if (!mems.length && !npc.lastMemory && !stale) return null;
          return (
            <section className="mt-4 rounded-2xl bg-white/5 p-3.5" aria-label={`Ký ức chung với ${npc.name}`}>
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">Ký ức chung · {mems.length} mốc</h3>
              {stale && <p className="pt-1.5 text-xs font-semibold text-[var(--accent)]">Đã {gameDay(game) - (npc.lastContact ?? 0)} ngày chưa liên lạc — quan hệ nguội dần nếu để lâu.</p>}
              {npc.lastMemory && <p className="pt-1.5 text-sm text-[#c6cddd]">Họ vẫn nhớ: {npc.lastMemory}.</p>}
              {!!mems.length && (
                <ol className="mt-2 space-y-2 border-l border-white/12 pl-3.5">
                  {mems.slice(0, 8).map(m => (
                    <li key={m.id} className="relative text-sm leading-snug">
                      <span className={`absolute -left-[19px] top-1.5 h-2 w-2 rounded-full ${m.resolved ? "bg-[var(--teal)]" : m.kind === "broken" || m.kind === "conflict" ? "bg-[var(--coral)]" : "bg-[var(--accent)]"}`} aria-hidden />
                      <span className="num text-xs font-bold text-[var(--dim)]">{m.year}</span>{" "}
                      <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] font-black">{m.emotion}</span>{" "}
                      {m.what}{!m.resolved && (m.kind === "promise" || m.kind === "debt") ? <span className="text-xs font-bold text-[var(--accent)]"> · chưa khép lại</span> : null}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })()}
        {reply && <p className="mt-3 rounded-2xl bg-[var(--teal)]/12 p-3 text-sm"><b>{npc.name}:</b> “{reply}”</p>}
        {pending && <DialogueCard name={npc.name} mood={npc.mood} rounds={["propose","babyPlan","baby","breakup","open","money"].includes(pending) ? 5 : pending === "chat" ? 2 : 3}
          question={(NPC_QUESTIONS[pending] ?? "Bạn muốn chúng ta làm điều này theo cách nào?") + (npc.lastMemory ? ` (Họ vẫn nhớ: ${npc.lastMemory}.)` : "")}
          onCancel={() => setPending(null)}
          onAnswer={a => {
            const k = pending; setPending(null); setReply(a.reply);
            update(g => { const n = g.rels.find(r => r.id === npc.id); if (n) { applyFx(g, a.fx, n); n.chats = [...(n.chats ?? []), { t: NPC_QUESTIONS[k] ?? "" }, { t: a.t, me: true }, { t: a.reply }].slice(-30); } }, { silent: true });
            setTimeout(() => act(npc.id, k), 60);
          }} />}
        <NpcLife game={game} npc={npc} /><FreeChat game={game} npc={npc} update={update} /><Intimacy game={game} npc={npc} update={update} />
        <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[var(--dim)]">Hành động · mỗi lượt đều có câu hỏi/đáp án · còn {game.actionsLeft} lượt</h3>
        <div className="grid grid-cols-2 gap-2">
          <B k="chat" t={game.age < 10 ? "Chơi cùng qua gia đình" : "Nhắn tin trò chuyện"} />
          <B k="coffee" t="Hẹn cà phê" show={game.age >= 13} />
          <B k="date" t={game.age < 18 ? "Đi chơi cùng bạn (trong sáng)" : "Buổi hẹn lãng mạn"} show={game.age >= 15 && (game.age >= 18) === (npc.age >= 18)} />
          <B k="gift" t="Tặng quà đúng gu" show={game.age >= 10} />
          <B k="trip" t="Đi du lịch hai người" show={npc.stage >= 2 && game.age >= 18 && npc.age >= 18} />
          <B k="sex" t="Thân mật 18+ — quan hệ tình dục" hot show={canSex} />
          <B k="official" t="Tỏ tình, chính thức hóa" hot show={npc.stage === 2} />
          <B k="live" t="Đề nghị sống chung" show={npc.stage === 3 && game.age >= 18 && npc.age >= 18} />
          <B k="propose" t="Cầu hôn & kết hôn" hot show={npc.stage === 4 && !ageBlock(game, "marry") && npc.age >= 18} />
          <B k="baby" t="Nhận con nuôi" show={npc.stage >= 4 && game.age >= 21 && npc.age >= 18} />
          <B k="giftItem" t="Tặng quà / nhẫn đã mua" />
          <B k="money" t="Cho tiền / hỗ trợ tài chính" show={game.age >= 18} />
          <B k="intro" t="Giới thiệu gia đình" show={npc.stage >= 3} />
          <B k="reconcile" t="Làm hòa & kỷ niệm" show={npc.stage >= 2} />
          <B k="safeSex" t="Thân mật an toàn 18+ (có bảo vệ)" show={canSex} />
          <B k="pillSex" t="Thân mật 18+ (thuốc tránh thai)" show={canSex} />
          <B k="riskSex" t="Không dùng bảo vệ 18+ (rủi ro thai/STI)" show={canSex} />
          <B k="babyPlan" t="Muốn có con — kế hoạch sinh con" hot show={canSex && npc.stage >= 3} />
          <B k="open" t="Quan hệ mở / threesome 18+ đồng thuận" show={canSex && npc.stage >= 3} />
          <B k="breakup" t={npc.stage >= 5 ? "Ly hôn" : "Chia tay"} />
        </div>
        {game.age >= 18 && npc.age >= 18 && npc.stage < 2 && <p className="pt-3 text-xs text-[var(--dim)]">Thân mật 18+ mở khi hai người đã hẹn hò và có sự đồng thuận rõ ràng.</p>}
        {(game.age < 18 || npc.age < 18) && <p className="pt-3 text-xs text-[var(--dim)]">Đúng vòng đời: dưới 18 chỉ bạn bè cùng lứa, trường lớp và gia đình — hẹn hò người lớn, thân mật, kết hôn và con cái khóa cứng.</p>}
        {canSex && <p className="num pt-3 text-xs leading-relaxed text-[var(--dim)]">
          Thụ thai mỗi lần hôm nay: không bảo vệ ~{fertility(game, npc, "none").pct}% · bao cao su ~{fertility(game, npc, "condom").pct}% · thuốc ~{fertility(game, npc, "pill").pct}% · vòng tránh thai ~{fertility(game, npc, "iud").pct}% ({fertility(game, npc, "none").note}). STI tính riêng khi không dùng bao cao su. NPC có thể nói chưa muốn — và đó là câu trả lời cuối.
        </p>}
        {game.rating !== "adult" && <p className="pt-3 text-xs text-[var(--dim)]">Bật mức Người lớn 18+ trong tab Thêm để mở kịch bản thân mật.</p>}
      </div>
    </Sheet>
  );
}

function More({ game, setGame, setNotice, onMenu, onNew }: {
  game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void; onMenu: () => void; onNew: () => void;
}) {
  const c = countryOf(game.country);
  const packRef = useRef<HTMLInputElement>(null);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [disp, setDisp] = useState<DisplayPrefs>(() => loadDisplay());
  const setDisplay = (p: DisplayPrefs) => { setDisp(p); saveDisplay(p); };
  const dispRows: [string, [string, boolean, () => void][]][] = [
    ["Cỡ chữ", ([100, 112, 125] as const).map(f => [`${f}%`, disp.font === f, () => setDisplay({ ...disp, font: f })] as [string, boolean, () => void])],
    ["Tương phản", [["Thường", disp.contrast === "standard", () => setDisplay({ ...disp, contrast: "standard" })], ["Cao", disp.contrast === "high", () => setDisplay({ ...disp, contrast: "high" })]]],
    ["Chuyển động", [["Đầy đủ", disp.motion === "auto", () => setDisplay({ ...disp, motion: "auto" })], ["Giảm", disp.motion === "reduced", () => setDisplay({ ...disp, motion: "reduced" })]]],
  ];
  const [pose, setPose] = useState("idle");
  const [view, setView] = useState<CameraView>("body");
  const upd = (fn: (g: Game) => void) => { const g = structuredClone(game); fn(g); setGame(g); };
  const importPack = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text()) as { name?: string; scenarios?: Scenario[] };
      if (!Array.isArray(raw.scenarios) || !raw.scenarios.length) throw new Error();
      if (f.size > 2 * 1024 * 1024) throw new Error("Pack kịch bản quá 2MB — hãy chia nhỏ.");
      const scenarios = raw.scenarios.slice(0, 300).map((s, i) => {
        if (!s.title || !s.body || !Array.isArray(s.choices) || s.choices.length < 2) throw new Error(`Kịch bản ${i + 1} thiếu title/body/choices`);
        const rating = (["safe", "romance", "adult"] as const).includes(s.rating) ? s.rating : "romance";
        // Pack ngoài không lách được cổng tuổi hay in tiền: 18+ cứng cho
        // adult/romance, hiệu ứng kẹp trong khung cân bằng của game.
        const clampFx = (fx: Record<string, number> = {}) => Object.fromEntries(Object.entries(fx)
          .filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [k, k === "money" ? Math.max(-20000, Math.min(20000, v)) : Math.max(-22, Math.min(22, v))]));
        return { ...s, title: String(s.title).slice(0, 140), body: String(s.body).slice(0, 1200),
          choices: s.choices.slice(0, 6).map(ch => ({ ...ch, fx: clampFx(ch.fx) })),
          id: s.id || `custom_${Date.now()}_${i}`, cat: s.cat || "Tùy chỉnh",
          minAge: Math.max(rating === "adult" ? 18 : rating === "romance" ? 16 : 0, s.minAge ?? 18), rating } as Scenario;
      });
      upd(g => { g.packs.push({ name: raw.name || f.name.replace(/\.(lifepack|json)$/i, ""), enabled: true, scenarios }); });
      setNotice(`Đã nạp pack "${raw.name || f.name}": ${scenarios.length} kịch bản — ${scenarios.slice(0, 3).map(s => s.title).join(", ")}…`);
    } catch (e) { setNotice(e instanceof Error && e.message ? e.message : "File .lifepack không hợp lệ."); }
  };
  const H = ({ icon: Icon, t }: { icon: typeof Zap; t: string }) => (
    <h3 className="mb-2 mt-7 flex items-center gap-2 font-black"><Icon size={18} className="text-[var(--accent)]" />{t}</h3>
  );
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Thêm</h2>

      <H icon={Sparkles} t="Thư viện tạo hình — một gene từ 0 đến 102 tuổi" />
      <p className="pb-2 text-xs leading-relaxed text-[var(--dim)]">Preset chuẩn nam châu Á tóc two-block, áo da đen, thun trắng, cargo charcoal, sneaker chunky: 16 mốc tuổi cùng một người, lớn lên chỉ đổi mốc, không random lại mặt khác. Chọn preset này trong phòng tạo hình để chơi cả đời với bộ hình này.</p>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {PRESET_AGES.map(([a, src]) => (
          <figure key={a} className="overflow-hidden rounded-2xl bg-[var(--surface2)]">
            <img src={src} alt={`Preset áo da, ${a} tuổi`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
            <figcaption className="num py-0.5 text-center text-[10px] font-black text-[var(--dim)]">{a} tuổi</figcaption>
          </figure>
        ))}
      </div>
      <p className="pb-2 pt-4 text-xs leading-relaxed text-[var(--dim)]">Random/NPC theo seed: mặt, tóc, silhouette trang phục, bảng màu, họa tiết, phụ kiện và giày đều lấy từ hash của nhân vật nên khác seed là khác người, khác bộ đồ — và vẫn là chính họ khi già đi.</p>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {[6, 14, 22, 30, 42, 56, 72, 88].flatMap(a => [true, false].map(f => (
          <figure key={`${a}-${f}`} className="overflow-hidden rounded-2xl bg-[var(--surface2)]">
            <Avatar2D appearance={{ ...game.appearance, preset: "random-mau", outfit: "" }} age={a} female={f} seed={a * 7919 + (f ? 104729 : 1299709)} height={150} />
            <figcaption className="num py-0.5 text-center text-[10px] font-black text-[var(--dim)]">{f ? "Nữ" : "Nam"} {a}</figcaption>
          </figure>
        )))}
      </div>

      <StickerStudio appearance={game.appearance} female={game.female} age={game.age} seed={game.seed}
        onChange={a => upd(g => { g.appearance = a; })} />
      <AssetPacks game={game} update={(fn) => { const g = structuredClone(game); fn(g); setGame(g); return true; }} />
      <BackgroundGallery />

      <H icon={Globe2} t={`${c.name} — ${game.city}`} />
      <div className={card}>
        <p className="text-sm leading-relaxed text-[#c6cddd]">{c.culture}<br />{c.family}<br />{c.dating}</p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
          <span className="rounded-full bg-white/6 px-2.5 py-1">Tiền tệ {c.currency}</span>
          <span className="rounded-full bg-white/6 px-2.5 py-1">Chi phí sống ×{c.cost}</span>
          <span className="rounded-full bg-white/6 px-2.5 py-1">Cơ hội {Math.round(c.opportunity * 100)}/100</span>
          <span className="rounded-full bg-white/6 px-2.5 py-1">Ngoài cửa sổ: {c.landmark}</span>
        </div>
        <p className="mt-4 rounded-2xl bg-white/5 p-3 text-sm text-[#c6cddd]">Chuyển nước không còn bấm là đi: vào <b>Khám phá / Bản đồ → Bản đồ / Di chuyển</b>, game kiểm tra passport, visa đúng mục đích và vé máy bay trước khi xuất cảnh. Trong nước chỉ cần vé xe/tàu/máy bay.</p>
      </div>

      <H icon={Layers} t="Content Packs" />
      <div className={card}>
        <div className="flex justify-between py-1.5 text-sm"><span>Hẹn hò & 18+ (gốc)</span><b className="num">{DATING.length} kịch bản</b></div>
        <div className="flex justify-between border-t border-[var(--border)] py-1.5 text-sm"><span>Đời sống 2026 (gốc)</span><b className="num">{LIFE.length} kịch bản</b></div>
        {game.packs.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-2 border-t border-[var(--border)] py-2 text-sm">
            <span>{p.name} <span className="text-[var(--dim)]">· {p.scenarios.length} kịch bản</span></span>
            <button type="button" aria-pressed={p.enabled} onClick={() => upd(g => { g.packs[i]!.enabled = !g.packs[i]!.enabled; })}
              className={`min-h-9 rounded-full px-3 text-xs font-bold ${p.enabled ? "bg-[var(--teal)] text-black" : "bg-white/10"}`}>{p.enabled ? "Đang bật" : "Đã tắt"}</button>
          </div>
        ))}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => packRef.current?.click()} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white text-sm font-bold text-black"><Upload size={15} /> Nhập .lifepack</button>
          <button type="button" onClick={() => download("mau-kich-ban.lifepack", JSON.stringify({
            name: "Pack của tôi",
            scenarios: [{ id: "cua_toi_01", cat: "Hẹn hò", title: "Tiêu đề kịch bản", body: "{npc} xuất hiện trong câu chuyện của bạn…", minAge: 18, rating: "romance", need: "dating",
              choices: [{ t: "Lựa chọn A", out: "Hệ quả A.", fx: { happy: 6, trust: 8 } }, { t: "Lựa chọn B", out: "Hệ quả B.", fx: { stress: 6 }, next: "cua_toi_01" }] }],
          }, null, 2))} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-sm font-bold"><Download size={15} /> Tải file mẫu</button>
        </div>
        <input ref={packRef} type="file" accept=".lifepack,.json,application/json" className="hidden" aria-label="Chọn file content pack"
          onChange={e => { const f = e.target.files?.[0]; if (f) void importPack(f); e.target.value = ""; }} />
        <p className="pt-2 text-xs text-[var(--dim)]">Kịch bản bạn viết sau này chỉ cần đúng schema này — engine tự lọc theo tuổi, mức nội dung, điều kiện và nối hệ quả qua <code>next</code>.</p>
      </div>

      <H icon={Settings2} t="Cài đặt" />
      <div className={card}>
        <p className="pb-2 text-xs text-[var(--dim)]">18+ mặc định cho nhân vật trưởng thành đồng thuận, fade-to-black; dưới 18 khóa tuyệt đối.</p>
        <button type="button" disabled aria-pressed={false}
          className="flex min-h-13 w-full items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left font-bold">
          Mô hình 3D tắt cứng chờ chốt công nghệ — nhân vật, bối cảnh, tài sản và bản đồ đều 2D<span className="shrink-0 text-[var(--dim)]">Tắt · 2D</span>
        </button>
        <button type="button" aria-pressed={game.lowQuality} onClick={() => upd(g => { g.lowQuality = !g.lowQuality; })}
          className="mt-3 flex min-h-12 w-full items-center justify-between rounded-xl bg-white/6 px-3.5 text-sm font-semibold">
          Chế độ máy yếu (giảm hiệu ứng chuyển động)<span className={game.lowQuality ? "text-[var(--teal)]" : "text-[var(--dim)]"}>{game.lowQuality ? "Bật" : "Tắt"}</span>
        </button>
        <div className="mt-4 border-t border-[var(--border)] pt-3" aria-label="Cài đặt hiển thị">
          <p className="pb-2 text-sm font-black">Hiển thị <span className="font-semibold text-[var(--dim)]">— áp ngay, nhớ trên máy này</span></p>
          <div className="grid gap-2.5">
            {dispRows.map(([label, opts]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{label}</span>
                <div className="flex gap-1.5" role="group" aria-label={label}>
                  {opts.map(([t, on, fn]) => (
                    <button key={t} type="button" aria-pressed={on} onClick={fn}
                      className={`min-h-10 rounded-full px-3.5 text-[13px] font-black ${on ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8 text-[var(--dim)]"}`}>{t}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => setCreatorOpen(true)}
          className="mt-4 flex min-h-14 w-full items-center justify-between rounded-2xl border border-[#c8a24a]/45 bg-gradient-to-r from-[#1d2438] to-[#2a2138] px-4 text-left">
          <span><span className="block font-black">Phòng tạo hình · Nặn mặt</span>
          <span className="text-xs text-[var(--dim)]">34 slider mặt, trang điểm, 30 kiểu tóc, tiên y, 16 chuyển động, face code</span></span>
          <Sparkles size={20} className="shrink-0 text-[#c8a24a]" />
        </button>
      </div>

      <H icon={Landmark} t="Lưu trữ" />
      <div className="space-y-2">
        <p className="text-sm text-[var(--dim)]">Game tự lưu sau mỗi thay đổi. Nhiều cuộc đời song song ở màn hình chính.</p>
        <button type="button" onClick={() => download(`${game.name.replaceAll(" ", "-")}.lifechar`, JSON.stringify(game, null, 2))}
          className={`${btn} border border-[var(--border)] bg-[var(--surface)] text-sm`}><Download size={16} /> Xuất nhân vật .lifechar</button>
        <button type="button" onClick={onMenu} className={`${btn} border border-[var(--border)] bg-[var(--surface)] text-sm`}><Home size={16} /> Màn hình chính / đổi cuộc đời</button>
        <button type="button" onClick={onNew} className={`${btn} bg-white/8 text-sm`}><Plus size={16} /> Cuộc đời mới</button>
      </div>
      <p className="px-1 pb-4 pt-6 text-xs leading-relaxed text-[var(--dim)]">
        Nhân vật: tranh 2D painted semi-realistic nguyên bản — 530 mẫu tạo hình, tiến hóa 0–102 tuổi, sticker nhiều lớp, 360 nền và cảnh đời sống; 3D đang tắt chờ chốt công nghệ. Dữ liệu chơi lưu cá nhân trên máy bạn (IndexedDB), export/import để chuyển máy — không cloud. Địa lý: 250 quốc gia & lãnh thổ (mledoze/countries + GeoNames), 237.873 thành phố/thị trấn/làng từ GeoNames cities500, CC BY 4.0 (geonames.org) — mọi nơi từ 500 dân hoặc trung tâm hành chính ở 246 nước; GDP PPP từ World Bank. Chỉ số thành phố là thang game suy ra từ dân số/GDP/vĩ độ, tọa độ và dân số là thật.
      </p>
      {creatorOpen && (
        <Sheet wide onClose={() => setCreatorOpen(false)}>
          <div className="sticky top-0 z-10 bg-[var(--surface)]">
            <Character3D appearance={game.appearance} age={game.age} female={game.female} sky={c.sky}
              seed={game.seed} wealth={1} lowQuality={game.lowQuality} height={348} studio pose={pose} view={view} />
          </div>
          <div className="p-3">
            <CharacterCreator a={game.appearance} female={game.female} pose={pose} setPose={setPose} view={view} setView={setView}
              onChange={next => upd(g => { g.appearance = next; })} />
            <button type="button" onClick={() => setCreatorOpen(false)} className={`${btn} mt-3 min-h-13 bg-[var(--accent)] text-[var(--on-accent)]`}>Xong — giữ tạo hình này</button>
          </div>
        </Sheet>
      )}
    </main>
  );
}
