import { challengeIds, challenges, chooseChallenge, type Challenge } from "@/game/legacyAlbum";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Camera, Dices, Lock, LockOpen, Shuffle, Sparkles, Undo2 } from "lucide-react";
import { PRESET_AGES } from "@/components/avatar2dParts";
import { Avatar2D } from "@/components/Avatar2D";
import type { CameraView } from "@/components/Character3D";
import { btn } from "@/components/ui";
import { EDU, type Rating, TRAITS } from "@/data/content";
import type { PlaceRef } from "@/data/geo/cities";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import { AvatarPicker, StickerStudio } from "@/features/library/Library2D";
import { makeCheckpoint } from "@/features/timeline/Saves";
import { OriginPicker } from "@/features/travel/OriginPicker";
import { ageStage } from "@/game/ages";
import { ANCESTRIES, type Appearance, appearanceForOrigin, DEFAULT_MAKEUP, FACE_PRESETS, mixAppearances } from "@/game/appearance";
import { DIFFICULTIES, randomWealthClass, WEALTH_CLASSES } from "@/game/difficulty";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import type { Difficulty, Game } from "@/game/types";
import { FAMILY_SITUATIONS, randomSituation } from "@/game/family/generate";
import { createLife, randomName } from "@/game/newLife";
import { fileToAvatar } from "@/services/files";
import { CharacterCreator } from "./CharacterCreator";

const STEPS = ["Khởi đầu", "Ngoại hình", "Gia đình", "Tính cách"] as const;

export function CreateScreen({ onBack, onStart }: { onBack: () => void; onStart: (g: Game) => void }) {
  const [challenge, setChallenge] = useState<Challenge>();
  const [step, setStep] = useState(0);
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
  const rating: Rating = "safe";
  const verified = false;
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
  useEffect(() => {
    for (const [, src] of PRESET_AGES) {
      const img = new Image();
      img.src = src;
    }
  }, []);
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
    if (mode === "custom" && !ageValid) { setErr("Tuổi bắt đầu phải từ 0 đến dưới 50 (tối đa 49). Hãy nhập lại số tuổi."); return; }
    if (challenge === "zero" && realAge < 18) {
      setErr("Từ hai bàn tay trắng cần nhân vật từ 18 tuổi. Hãy chỉnh tuổi hoặc chọn thử thách khác.");
      return;
    }
    const g = createLife({
      fromZero: challenge === "zero",
      name: name.trim(), female, attractedTo, age: realAge, bornInGame: mode === "birth", country: code, city, place,
      appearance: a, traits, stats, edu, rating, ageVerified: verified, avatar, difficulty, situation, wealthClass,
    }, Math.random);
    if (challenge && challenge !== "zero") chooseChallenge(g, challenge);
    void makeCheckpoint(g, "milestone", realAge === 0 ? "Chào đời" : `Bắt đầu ở tuổi ${realAge}`);
    onStart(g);
  };

  const goStep = (next: number) => {
    setStep(next);
    scrollTo({ top: 0 });
  };
  const label = "mb-2 mt-6 block text-sm font-bold";
  const shownAge = previewAge ?? realAge;
  return (
    <main className="min-h-dvh pb-32">
     <div className="mx-auto max-w-6xl md:grid md:grid-cols-[minmax(260px,36%)_minmax(0,1fr)] md:gap-6 md:px-5 md:pt-5">
      <div className="sticky top-0 z-30 self-start bg-[var(--bg)] pb-2 md:top-5">
        <div className="look-studio relative flex h-[38dvh] items-end justify-center overflow-hidden px-4 pt-3 md:h-[min(62dvh,560px)] md:rounded-3xl">
          <div className={`flex h-full max-w-full items-end justify-center transition-transform [&>*]:max-h-full ${view === "face" ? "origin-top scale-[2.4]" : ""}`}>
            <Avatar2D appearance={a} age={shownAge} female={female} seed={2026 + code.charCodeAt(0) * 37} bare height={560} />
          </div>
          <div className="absolute bottom-3 left-3 flex gap-1" aria-hidden>
            {[a.skin, a.hair, a.outfitColor].filter(Boolean).map((color, i) => (
              <span key={i} className="h-7 w-3.5 rounded-sm" style={{ background: color }} />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 pt-2 text-sm md:px-1">
          <label htmlFor="preview-age-slider" className="shrink-0 font-semibold">Xem lớn lên</label>
          <input id="preview-age-slider" aria-label="Xem trước nhân vật lớn lên theo tuổi 0 đến 85, không phải tuổi bắt đầu" type="range" min={0} max={85}
            value={shownAge} onChange={e => setPreviewAge(+e.target.value)} className="min-w-0 flex-1" />
          <span className="num shrink-0 text-right">{shownAge} tuổi</span>
          {previewAge !== null && <button type="button" onClick={() => setPreviewAge(null)} className="min-h-9 shrink-0 rounded-full bg-white/10 px-3 text-xs font-bold">Tuổi thật</button>}
        </div>
      </div>
      <div className="px-5">
        <div className="flex items-center gap-2 pt-3">
          <button type="button" aria-label="Quay lại màn hình chính" onClick={onBack} className="grid size-11 shrink-0 place-items-center rounded-full bg-white/8"><ArrowLeft size={18} /></button>
          <h1 className="min-w-0 flex-1 truncate text-2xl font-bold">Tạo nhân vật</h1>
          {undoSnap && <button type="button" aria-label="Hoàn tác lần ngẫu nhiên" onClick={() => { restore(undoSnap); setUndoSnap(null); }} className="grid size-11 shrink-0 place-items-center rounded-full bg-white/8"><Undo2 size={18} /></button>}
          <button type="button" onClick={shuffle} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-white/8 px-4 text-sm font-semibold"><Shuffle size={15} /> Ngẫu nhiên</button>
        </div>
        <nav aria-label="Các bước" className="mt-3 grid grid-cols-4 gap-1.5">
          {STEPS.map((title, i) => (
            <button key={title} type="button" aria-current={step === i ? "step" : undefined} onClick={() => goStep(i)}
              className={`min-h-11 border-t-4 pt-1 text-left text-xs font-bold ${step === i ? "border-[var(--teal)]" : "border-[var(--border)] text-[var(--dim)]"}`}>
              {i + 1}. {title}
            </button>
          ))}
        </nav>

        {step === 0 && <>
        <span className={label}>Điểm bắt đầu</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {([["birth", "Trẻ sơ sinh (mặc định)", "0 tuổi · chào đời 01/01/2026, có cha mẹ & gia phả, lớn dần từng giai đoạn"], ["custom", "Custom tuổi bắt đầu", "Nhập số tuổi từ 0 đến dưới 50 — có thể nhập đúng tuổi hiện tại của bạn"]] as const).map(([m, t, d]) => (
            <button key={m} type="button" onClick={() => { setMode(m); setPreviewAge(null); }} aria-pressed={mode === m}
              className={`rounded-2xl border p-3 text-left ${mode === m ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-[var(--surface)]"}`}>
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
              className={`min-h-11 rounded-2xl font-bold ${female === f ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-[var(--surface)] border border-[var(--border)]"}`}>{t}</button>
          ))}
        </div>
        <label className="mt-3 flex items-center justify-between gap-3 text-sm">Bị thu hút bởi
          <select aria-label="Bị thu hút bởi" value={attractedTo} onChange={e => setAttractedTo(e.target.value)} className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3">
            <option value="nữ">Nữ</option><option value="nam">Nam</option><option value="tất cả">Tất cả</option><option value="chưa rõ">Chưa rõ / đang khám phá</option><option value="không tìm quan hệ">Không tìm quan hệ tình cảm</option>
          </select>
        </label>

        <span className={label}>Quốc gia & nơi sống — cả thế giới</span>
        <OriginPicker code={code} city={city}
          onCountry={x => { setCode(x); setCity(countryOf(x).cities[0]!); setPlace(null); setName(randomName(x, female));
            setA(appearanceForOrigin(x, countryOf(x).region, female)); }}
          onCity={(n, pl) => { setCity(n); setPlace(pl); }} />

        <span className={label}>Đổi ngẫu nhiên từng phần</span>
        <div>
          <p className="text-xs text-[var(--dim)]">Bấm tên để đổi riêng phần đó. Bấm ổ khoá để nút Ngẫu nhiên giữ nguyên phần đó. Tuổi bắt đầu không đổi.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["nơi sinh","ngoại hình","tên","giới tính","tính cách","chỉ số","gia cảnh"].map(part => (
              <span key={part} className="flex overflow-hidden rounded-full bg-white/8">
                <button type="button" onClick={() => randPart(part)} className="flex min-h-11 items-center gap-1.5 px-3 text-xs font-bold first-letter:uppercase"><Dices size={14} aria-hidden /> {part}</button>
                <button type="button" aria-label={`${locks.includes(part) ? "Mở khóa" : "Khóa"} ${part}`} aria-pressed={locks.includes(part)}
                  onClick={() => setLocks(l => l.includes(part) ? l.filter(x => x !== part) : [...l, part])}
                  className={`grid min-h-11 min-w-10 place-items-center ${locks.includes(part) ? "bg-[var(--teal)] text-[var(--on-teal)]" : "text-[var(--dim)]"}`}>{locks.includes(part) ? <Lock size={14} aria-hidden /> : <LockOpen size={14} aria-hidden />}</button>
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed">
            <b>{name}</b> · {female ? "Nữ" : "Nam"} · {realAge === 0 ? "sơ sinh 0 tuổi, nghề trống" : `${realAge} tuổi`} · {city}, {c.name}<br />
            <span className="text-[var(--dim)]">{FAMILY_SITUATIONS.find(x => x.id === situation)?.label} · {traits.join(", ")} · Hạnh phúc {stats.happy} · Sức khỏe {stats.health} · Trí tuệ {stats.smart} · Ngoại hình {stats.looks} · thu hút bởi {attractedTo}</span>
          </p>
        </div>

        </>}

        {step === 1 && <>
        <AvatarPicker female={female} age={Math.max(3, realAge)} value={a.identity}
          onPick={ix => setA(x => ({ ...x, identity: ix, sticker: undefined, customImage: undefined, preset: ix !== undefined ? "picker" : x.preset }))} />
        <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <b className="text-sm">Nguồn gốc & ngoại hình · {(c.region ?? c.name)}</b>
          <p className="pt-0.5 text-xs text-[var(--dim)]">{(ANCESTRIES[c.region ?? ""]?.style ?? "Đa văn hóa")}. Phổ rộng có biến thiên vùng miền/thiểu số/nhập cư — bấm lại để sinh một cá nhân khác, rồi custom mọi slider bên dưới. Chuyển nước sống sau này không đổi khuôn mặt.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => setA(appearanceForOrigin(code, c.region, female))}
              className="min-h-10 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-xs font-black text-[var(--text)]">Sinh ngoại hình theo {c.name}</button>
            <select aria-label="Nguồn gốc thứ hai để lai" value={origin2} onChange={e => setOrigin2(e.target.value)}
              className="min-h-10 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 text-xs font-bold">
              <option value="">+ Lai nguồn gốc…</option>
              {Object.keys(ANCESTRIES).map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            {origin2 && <button type="button" onClick={() => setA(mixAppearances(appearanceForOrigin(code, c.region, female), appearanceForOrigin("", origin2, female), female))}
              className="min-h-10 rounded-full bg-[var(--teal)] px-3.5 text-xs font-black text-[var(--on-teal)]">Lai {c.name} × {origin2}</button>}
          </div>
        </div>

        <details className="mt-3 border-b border-[var(--border)]">
          <summary className="min-h-11 cursor-pointer py-3 font-bold">Chỉnh mặt, tóc và trang phục</summary>
        <div className="mt-3">
          <CharacterCreator a={a} onChange={setA} female={female} pose={pose} setPose={setPose} view={view} setView={setView}
            onFeaturedPreset={() => { setFemale(false); setPreviewAge(16); }} />
        </div>

        </details>
        <details className="border-b border-[var(--border)]">
          <summary className="min-h-11 cursor-pointer py-3 font-bold">Làm sticker</summary>
        <StickerStudio appearance={a} female={female} age={realAge} seed={2026 + code.charCodeAt(0) * 37} onChange={setA} />
        </details>
        <label className={`${btn} mt-5 cursor-pointer border border-dashed border-[var(--border)] bg-[var(--surface)] text-sm`}>
          <Camera size={16} /> {avatar ? "Đã có ảnh chân dung — chọn ảnh khác" : "Tải ảnh chân dung của riêng bạn (tùy chọn)"}
          <input type="file" accept="image/*" className="hidden" aria-label="Tải ảnh chân dung"
            onChange={async e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) setAvatar(await fileToAvatar(f)); }} />
        </label>
        {avatar && <img src={avatar} alt="Chân dung nhân vật" className="mt-3 h-20 w-20 rounded-2xl object-cover" />}
        </>}

        {step === 2 && <>
        <span className={label}>Độ khó — khó nhưng công bằng</span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(DIFFICULTIES) as [Difficulty, typeof DIFFICULTIES.thuong][]).map(([id, d]) => (
            <button key={id} type="button" onClick={() => setDifficulty(id)} aria-pressed={difficulty === id}
              className={`rounded-2xl border p-3 text-left ${difficulty === id ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-[var(--surface)]"}`}>
              <b>{d.label}</b><span className="block text-xs text-[var(--dim)]">{d.desc}</span>
              <span className="num mt-1 block text-[11px] font-bold">Sống ×{d.living} · lương ×{d.salary} · thuế {Math.round(d.tax*100)}% · bệnh ×{d.disease}</span>
            </button>
          ))}
        </div>
        <p className="pt-1.5 text-xs text-[var(--dim)]">Rủi ro lớn luôn có cảnh báo trước và đường phục hồi; freelance/creator/casino không phải máy in tiền. Độ khó lưu vào Profile.</p>

        <span className={label}>Hoàn cảnh gia đình</span>
        <div className="flex flex-wrap gap-1.5">
          {FAMILY_SITUATIONS.map(x => (
            <button key={x.id} type="button" onClick={() => setSituation(x.id)} aria-pressed={situation === x.id} title={x.desc}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${situation === x.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{x.label}</button>
          ))}
        </div>
        <p className="pt-1.5 text-xs text-[var(--dim)]">{FAMILY_SITUATIONS.find(x => x.id === situation)?.desc}. Cây gia phả, người giám hộ và nhà ở sinh đúng hoàn cảnh này; trẻ em luôn có người chăm sóc an toàn.</p>

        <span className={label}>Tầng lớp gia đình — con cháu hưởng thật gia cảnh</span>
        <div className="flex flex-wrap gap-1.5">
          {WEALTH_CLASSES.map(x => (
            <button key={x.id} type="button" onClick={() => setWealthClass(x.id)} aria-pressed={wealthClass === x.id}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${wealthClass === x.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{x.label}</button>
          ))}
        </div>
        <p className="pt-1.5 text-xs text-[var(--dim)]">{WEALTH_CLASSES.find(x => x.id === wealthClass)?.desc}. Giàu thì trường tốt, bảo hiểm, vốn và thừa kế; nghèo thì nợ, làm thêm, khó vay — thăng hạng bằng học bổng/kỹ năng/chứng chỉ có thật nhưng chậm, tụt hạng vì bệnh/ly hôn/tù/đầu tư sai cũng thật. Random theo độ khó, không ai khởi đầu tiền lớn mặc định.</p>

        </>}

        {step === 3 && <>
        <span className={label}>Tính cách (chọn tối đa 3)</span>
        <div className="flex flex-wrap gap-1.5">{TRAITS.map(t => (
          <button key={t} type="button" aria-pressed={traits.includes(t)}
            onClick={() => setTraits(p => p.includes(t) ? p.filter(x => x !== t) : p.length < 3 ? [...p, t] : p)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold ${traits.includes(t) ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{t}</button>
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
        <p className="pt-3 text-xs text-[var(--dim)]">Mặc định bắt đầu ở chế độ an toàn. Nội dung người lớn chỉ bật sau khi bạn tự xác nhận đủ 18 tuổi trong Cài đặt hoặc Living Diorama, và luôn khóa cứng khi nhân vật hoặc NPC dưới 18.</p>

        <label className="mt-4 block font-bold">Thử thách cuộc đời
          <select value={challenge ?? ""} className="mt-2 min-h-12 w-full rounded-xl bg-[var(--surface)] px-3"
            onChange={e => setChallenge(challengeIds.find(id => id === e.target.value))}>
            <option value="">Tự do khám phá</option>
            {challengeIds.map(id => <option key={id} value={id} disabled={id === "zero" && realAge < 18}>{challenges[id][0]}{id === "zero" ? " · 18+" : ""}</option>)}
          </select>
        </label>
        {challenge && <p className="pt-2 text-sm text-[var(--dim)]">{challenges[challenge][1]}</p>}
        </>}
      </div>
     </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg)] px-5 pb-safe pt-3">
        {err && <p role="alert" className="mx-auto max-w-xl pb-2 text-sm font-semibold text-[var(--coral)]">{err}</p>}
        <div className="mx-auto flex max-w-xl gap-2 pb-3">
          {step < STEPS.length - 1 && (
            <button type="button" onClick={() => goStep(step + 1)} className={`${btn} min-h-14 border border-[var(--border)]`}>
              {STEPS[step + 1]} <ArrowRight size={18} aria-hidden />
            </button>
          )}
          <button type="button" onClick={start} className={`${btn} min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>
            <Sparkles size={19} aria-hidden /> {mode === "birth" ? "Chào đời" : `Bắt đầu ở tuổi ${realAge}`}
          </button>
        </div>
      </div>
    </main>
  );
}
