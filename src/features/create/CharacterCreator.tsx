import { useRef, useState } from "react";
import { Check, Copy, Dices, RotateCcw, Redo2, Save, Trash2, Undo2, Upload } from "lucide-react";
import {
ACCESSORIES, ANIMATIONS, DEFAULT_BODY, DEFAULT_FACE, DEFAULT_MAKEUP, FACE_PRESETS,
HAIR_CATALOG, HAIR_PALETTE, XIANXIA_OUTFITS, bodyOf, decodeFaceCode, encodeFaceCode,
faceOf, hairIdOf, makeupOf, randomAppearance,
type Appearance, type BodyParams, type FaceParams, type MakeupParams,
} from "@/game/appearance";
import { OUTFITS, SKINS } from "@/data/content";
import type { CameraView } from "@/components/Character3D";
import presetAoDa from "@/assets/preset-ao-da.webp";

const TABS = ["Khí chất", "Khuôn mặt", "Mắt & mày", "Mũi & môi", "Trang điểm", "Tóc", "Cơ thể", "Trang phục", "Chuyển động"] as const;
const FACE_GROUPS: Record<string, [keyof FaceParams, string][]> = {
  "Khuôn mặt": [
    ["faceWidth", "Độ rộng mặt"], ["faceLength", "Độ dài mặt"], ["forehead", "Trán"], ["temples", "Thái dương"],
    ["cheekbones", "Gò má"], ["cheeks", "Má"], ["jawWidth", "Độ rộng hàm"], ["jawAngle", "Góc hàm sắc"],
    ["chinLength", "Độ dài cằm"], ["chinWidth", "Độ rộng cằm"], ["chinForward", "Cằm đưa ra"],
    ["ears", "Độ xòe tai"], ["neckLength", "Độ dài cổ"], ["neckWidth", "Độ rộng cổ"], ["headSize", "Kích thước đầu"],
  ],
  "Mắt & mày": [
    ["eyeSize", "Kích thước mắt"], ["eyeSpacing", "Khoảng cách mắt"], ["eyeHeight", "Độ cao mắt"],
    ["eyeSlant", "Độ xếch mắt"], ["eyelid", "Mí mắt"], ["eyeDepth", "Độ sâu hốc mắt"],
    ["browHeight", "Chiều cao mày"], ["browArch", "Độ cong mày"], ["browSpacing", "Khoảng cách mày"],
  ],
  "Mũi & môi": [
    ["noseBridge", "Sống mũi"], ["noseWidth", "Độ rộng mũi"], ["noseTip", "Chóp mũi"],
    ["noseLength", "Độ dài mũi"], ["nostrils", "Cánh mũi"], ["lipFullness", "Độ đầy môi"],
    ["lipWidth", "Độ rộng môi"], ["mouthHeight", "Vị trí miệng"], ["mouthCorner", "Khóe miệng"], ["philtrum", "Nhân trung"],
  ],
};
const LIP_COLORS = ["#c98a7a", "#d07a76", "#c94f5e", "#a51f2e", "#7d2434", "#b86a4a", "#e08a6e", "#96506a"];
const BLUSH_COLORS = ["#f0a08a", "#eda08e", "#e07a72", "#d87a8a", "#c96a4a", "#e8b08a"];
const SHADOW_COLORS = ["#b98a7a", "#9a6a7e", "#7a3b52", "#5a5566", "#33524a", "#31506e", "#c8a24a", "#6e5a52"];
const FABRIC_COLORS = ["", "#e9e6de", "#262a36", "#8e2434", "#33524a", "#4a3a63", "#31506e", "#c8a24a", "#7a9aa8", "#c98aa6", "#3d4a42", "#7a3b2e"];

function Slider({ label, value, onChange, min = -100, max = 100 }: {
  label: string; value: number; onChange: (n: number) => void; min?: number; max?: number;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2.5 text-sm">
      <span className="w-[118px] shrink-0 text-[13px] text-[var(--dim)]">{label}</span>
      <span className="relative flex flex-1 items-center">
        {min < 0 && <span className="pointer-events-none absolute left-1/2 h-3 w-px bg-white/35" />}
        <input aria-label={label} type="range" min={min} max={max} value={value}
          onChange={e => onChange(+e.target.value)} className="w-full" />
      </span>
      <b className="num w-9 shrink-0 text-right text-xs text-[var(--accent)]">{value > 0 && min < 0 ? `+${value}` : value}</b>
    </label>
  );
}
function Swatches({ label, colors, value, onPick, allowNone }: {
  label: string; colors: string[]; value: string; onPick: (c: string) => void; allowNone?: boolean;
}) {
  return (
    <div className="py-1.5">
      <p className="mb-1.5 text-[13px] text-[var(--dim)]">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {allowNone && (
          <button type="button" aria-label={`${label}: không`} aria-pressed={!value} onClick={() => onPick("")}
            className={`grid h-9 w-9 place-items-center rounded-full border border-white/20 text-[10px] ${!value ? "ring-2 ring-[var(--accent)]" : ""}`}>✕</button>
        )}
        {colors.filter(Boolean).map(c => (
          <button key={c} type="button" aria-label={`${label} ${c}`} aria-pressed={value === c} onClick={() => onPick(c)}
            className={`h-9 w-9 rounded-full border border-white/18 ${value === c ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]" : ""}`}
            style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}
const chip = (on: boolean) => `min-h-10 shrink-0 rounded-full px-3.5 text-[13px] font-bold transition ${on ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/7 text-[var(--dim)]"}`;

export function CharacterCreator({ a, onChange, female, pose, setPose, view, setView, onFeaturedPreset }: {
  a: Appearance; onChange: (a: Appearance) => void; female: boolean;
  pose: string; setPose: (p: string) => void; view: CameraView; setView: (v: CameraView) => void;
  /** Ở màn tạo mới: chuyển sang nam + xem trước tuổi thiếu niên (không đổi tuổi bắt đầu). */
  onFeaturedPreset?: () => void;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Khuôn mặt");
  const [advanced, setAdvanced] = useState(false); // Option/Nâng cao: khí chất, mắt, mũi, makeup, chuyển động
  const [hairGroup, setHairGroup] = useState("Tất cả");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [presetName, setPresetName] = useState("");
  const [saved, setSaved] = useState<{ name: string; code: string }[]>(() => {
    try { return JSON.parse(localStorage.getItem("motdoi-face-presets") ?? "[]") as { name: string; code: string }[]; } catch { return []; }
  });
  const history = useRef<Appearance[]>([]);
  const future = useRef<Appearance[]>([]);
  const [, setHistTick] = useState(0);
  const lastPush = useRef(0);
  const change = (next: Appearance) => {
    const now = Date.now();
    if (now - lastPush.current > 700) { history.current = [...history.current.slice(-24), a]; future.current = []; lastPush.current = now; setHistTick(t => t + 1); }
    onChange(next);
  };
  const f = faceOf(a), m = makeupOf(a), b = bodyOf(a);
  const setFace = (k: keyof FaceParams, n: number) => change({ ...a, face: { ...f, [k]: n }, preset: "tuy-chinh" });
  const setMakeup = (patch: Partial<MakeupParams>) => change({ ...a, makeup: { ...m, ...patch } });
  const setBody = (k: keyof BodyParams, n: number) => change({ ...a, body: { ...b, [k]: n } });
  const applyPreset = (id: string) => {
    const p = FACE_PRESETS.find(x => x.id === id); if (!p) return;
    change({
      ...a, preset: p.id, face: { ...p.face }, makeup: { ...DEFAULT_MAKEUP, ...p.makeup },
      ...(p.hair ? { hairStyle: p.hair } : {}), ...(p.accessory !== undefined ? { accessory: p.accessory } : {}),
      ...(p.outfit ? { outfit: p.outfit, outfitColor: "" } : {}), ...(p.body ? { body: p.body } : {}),
      ...(p.skin ? { skin: p.skin } : {}), ...(p.hairColor ? { hair: p.hairColor } : {}),
      ...(p.build !== undefined ? { build: p.build } : {}),
      studioWhite: p.studioWhite ?? a.studioWhite, glasses: p.id === "nam-chau-a-ao-da" ? false : a.glasses,
      hairHighlight: p.id === "nam-chau-a-ao-da" ? "" : a.hairHighlight,
    });
    if (p.id === "nam-chau-a-ao-da") onFeaturedPreset?.();
    if (p.pose) setPose(p.pose); else if (p.id === "ca-si") setPose("singer"); else if (p.outfit) setPose("figure");
    setView(p.outfit ? "body" : "face");
  };
  const persist = (list: { name: string; code: string }[]) => {
    setSaved(list);
    try { localStorage.setItem("motdoi-face-presets", JSON.stringify(list)); } catch { /* đầy bộ nhớ thì thôi */ }
  };

  return (
    <section aria-label="Phòng tạo hình nhân vật" className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="border-b border-[var(--border)] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-black tracking-wide">Nặn mặt <span className="text-[var(--teal)]">·</span> Phòng tạo hình</h2>
          <span className="hidden text-[11px] text-[var(--dim)] sm:block">34 slider mặt · 31 kiểu tóc · 19 chuyển động</span>
        </div>
        <div className="no-scrollbar -mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Góc camera">
          {([["body", "Toàn thân"], ["face", "Cận mặt"], ["front", "Chính diện"], ["three-quarter", "Góc 3/4"], ["profile", "Nghiêng"]] as [CameraView, string][]).map(([v, t]) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={chip(view === v)}>{t}</button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { change(randomAppearance(a, female)); setView("three-quarter"); }}
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-[13px] font-black"><Dices size={15} /> Ngẫu nhiên</button>
          <button type="button" disabled={!history.current.length}
            onClick={() => { const prev = history.current.at(-1); history.current = history.current.slice(0, -1); if (prev) { future.current = [a, ...future.current]; onChange(prev); setHistTick(t => t + 1); } }}
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/8 px-3.5 text-[13px] font-bold disabled:opacity-35"><Undo2 size={15} /> Hoàn tác</button>
          <button type="button" disabled={!future.current.length}
            onClick={() => { const next = future.current[0]; future.current = future.current.slice(1); if (next) { history.current = [...history.current, a]; onChange(next); setHistTick(t => t + 1); } }}
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/8 px-3.5 text-[13px] font-bold disabled:opacity-35"><Redo2 size={15} /> Làm lại</button>
          <button type="button" onClick={() => change({ ...a, face: { ...DEFAULT_FACE }, makeup: { ...DEFAULT_MAKEUP }, body: { ...DEFAULT_BODY }, preset: "tu-nhien", accessory: "none" })}
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/8 px-3.5 text-[13px] font-bold"><RotateCcw size={15} /> Đặt lại</button>
        </div>
      </div>

      <div className="flex gap-3 border-b border-[var(--border)] bg-white/[.03] p-3">
        <img src={presetAoDa} alt="Mẫu chuẩn: nam châu Á trẻ, tóc two-block, áo khoác da đen cropped, thun trắng, cargo charcoal, sneaker chunky, A-pose trên nền trắng"
          className="h-36 w-24 shrink-0 rounded-2xl bg-white object-cover object-top sm:h-44 sm:w-28" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-wider text-[var(--teal)]">Nhân vật mẫu · game asset</p>
          <h3 className="pt-0.5 font-black leading-tight">Nam châu Á · áo da & cargo</h3>
          <p className="pt-1 text-xs leading-relaxed text-[var(--dim)]">
            Tóc đen, áo khoác da đen, thun trắng, quần cargo xám than. Cùng một người lớn lên từ sơ sinh đến cao tuổi: trẻ nhỏ mặc đồ trẻ em, 60+ tóc bạc, kính lão và cardigan.
          </p>
          <div className="flex flex-wrap gap-1.5 pt-2.5">
            <button type="button" onClick={() => applyPreset("nam-chau-a-ao-da")}
              className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm font-black text-[var(--text)]">
              {a.preset === "nam-chau-a-ao-da" ? "Đang dùng mẫu này" : "Dùng nhân vật này"}
            </button>
            <button type="button" aria-pressed={!!a.studioWhite} onClick={() => change({ ...a, studioWhite: !a.studioWhite })}
              className={chip(!!a.studioWhite)}>Nền studio trắng</button>
            <button type="button" aria-pressed={pose === "a-pose"} onClick={() => { setPose("a-pose"); setView("body"); }}
              className={chip(pose === "a-pose")}>A-pose</button>
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-[var(--border)] px-2 py-2" role="tablist" aria-label="Mục tạo hình">
        {(["Khuôn mặt", "Tóc", "Cơ thể", "Trang phục"] as const).map(t => (
          <button key={t} type="button" role="tab" aria-selected={tab === t}
            onClick={() => { setTab(t); setView(t === "Khuôn mặt" ? "face" : t === "Tóc" ? "three-quarter" : "body"); }}
            className={`min-h-10 shrink-0 rounded-xl px-3 text-[13px] font-bold ${tab === t ? "bg-[var(--teal)] text-[var(--on-teal)]" : "text-[var(--dim)]"}`}>{t}</button>
        ))}
        <button type="button" aria-expanded={advanced || !["Khuôn mặt", "Tóc", "Cơ thể", "Trang phục"].includes(tab)}
          onClick={() => setAdvanced(v => !v)}
          className={`min-h-10 shrink-0 rounded-xl px-3 text-[13px] font-bold ${!["Khuôn mặt", "Tóc", "Cơ thể", "Trang phục"].includes(tab) ? "bg-[var(--teal)]/20 text-[var(--teal)]" : "text-[var(--dim)]"}`}>⋯ Nâng cao</button>
      </div>
      {(advanced || !["Khuôn mặt", "Tóc", "Cơ thể", "Trang phục"].includes(tab)) && (
        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-[var(--border)] bg-white/[.03] px-2 py-1.5" role="tablist" aria-label="Tùy chọn tạo hình nâng cao">
          {(["Khí chất", "Mắt & mày", "Mũi & môi", "Trang điểm", "Chuyển động"] as const).map(t => (
            <button key={t} type="button" role="tab" aria-selected={tab === t}
              onClick={() => { setTab(t); if (t !== "Chuyển động") setView("face"); else setView("body"); }}
              className={`min-h-9 shrink-0 rounded-xl px-3 text-[12px] font-bold ${tab === t ? "bg-[var(--teal)] text-[var(--on-teal)]" : "text-[var(--dim)]"}`}>{t}</button>
          ))}
        </div>
      )}

      <div className="max-h-none px-4 py-3">
        {tab === "Khí chất" && (
          <div>
            <div className="grid grid-cols-2 gap-2">
              {FACE_PRESETS.map(p => (
                <button key={p.id} type="button" onClick={() => applyPreset(p.id)} aria-pressed={a.preset === p.id}
                  className={`rounded-2xl border p-3 text-left transition ${a.preset === p.id ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-white/[.03]"}`}>
                  <span className="flex items-center justify-between font-black">{p.name}{a.preset === p.id && <Check size={15} className="text-[var(--teal)]" />}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{p.desc}</span>
                </button>
              ))}
            </div>
            <h3 className="mb-1 mt-5 text-sm font-black">Preset của tôi & face code</h3>
            <p className="text-xs text-[var(--dim)]">Lưu gương mặt hiện tại, hoặc chia sẻ bằng một chuỗi code — dán code của người khác để dùng ngay.</p>
            <div className="mt-2.5 flex gap-2">
              <input aria-label="Tên preset" type="text" value={presetName} onChange={e => setPresetName(e.target.value)}
                placeholder="Tên preset…" className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-white/5 px-3 text-sm" />
              <button type="button" className="flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm font-black text-[var(--text)]"
                onClick={() => {
                  const name = presetName.trim() || `Gương mặt ${saved.length + 1}`;
                  persist([...saved.filter(x => x.name !== name), { name, code: encodeFaceCode(a) }]);
                  setPresetName(""); setMsg(`Đã lưu preset “${name}”.`);
                }}><Save size={15} /> Lưu</button>
            </div>
            {saved.map(p => (
              <div key={p.name} className="mt-2 flex items-center gap-2 rounded-xl bg-white/5 p-1.5 pl-3">
                <button type="button" className="min-h-10 flex-1 text-left text-sm font-bold"
                  onClick={() => { const n = decodeFaceCode(p.code, a); if (n) { change(n); setView("face"); } }}>{p.name}</button>
                <button type="button" aria-label={`Xóa preset ${p.name}`} onClick={() => persist(saved.filter(x => x.name !== p.name))}
                  className="grid h-10 w-10 place-items-center rounded-lg text-[var(--coral)]"><Trash2 size={15} /></button>
              </div>
            ))}
            <textarea aria-label="Face code" value={code} onChange={e => setCode(e.target.value)} rows={3}
              placeholder="Dán face code MOTDOI-… vào đây, hoặc bấm Xuất code"
              className="mt-3 w-full rounded-xl border border-[var(--border)] bg-white/5 p-3 text-xs" />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-sm font-bold"
                onClick={async () => {
                  const c = encodeFaceCode(a); setCode(c);
                  try { await navigator.clipboard.writeText(c); setMsg("Đã sao chép face code."); }
                  catch { setMsg("Face code ở ô trên — hãy sao chép thủ công."); }
                }}><Copy size={15} /> Xuất & sao chép code</button>
              <button type="button" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--teal)] text-sm font-black text-[var(--on-teal)]"
                onClick={() => { const n = decodeFaceCode(code, a); if (n) { change(n); setView("face"); setMsg("Đã áp dụng face code."); } else setMsg("Face code không hợp lệ."); }}>
                <Upload size={15} /> Áp dụng code</button>
            </div>
            {msg && <p role="status" className="pt-2 text-xs font-semibold text-[var(--teal)]">{msg}</p>}
          </div>
        )}

        {(tab === "Khuôn mặt" || tab === "Mắt & mày" || tab === "Mũi & môi") && (
          <div>
            {FACE_GROUPS[tab]!.map(([k, label]) => (
              <Slider key={k} label={label} value={f[k]} onChange={n => setFace(k, n)} />
            ))}
            <p className="pt-2 text-[11px] leading-relaxed text-[var(--dim)]">
              Slider biến dạng trực tiếp mesh đầu quanh mốc xương thật (mắt, mũi, môi, gò má, hàm) nên thấy ngay trên preview. Kéo quá tay có thể ra gương mặt phi thực tế — đúng tinh thần phòng nặn mặt.
            </p>
          </div>
        )}

        {tab === "Trang điểm" && (
          <div>
            <Swatches label="Màu da" colors={SKINS} value={a.skin} onPick={c => change({ ...a, skin: c })} />
            <p className="mb-1.5 mt-1 text-[13px] text-[var(--dim)]">Sắc độ da (undertone)</p>
            <div className="flex flex-wrap gap-1.5">
              {([["neutral", "Trung tính"], ["warm", "Ấm"], ["cool", "Lạnh"], ["olive", "Ô liu"]] as const).map(([v, t]) => (
                <button key={v} type="button" aria-pressed={m.undertone === v} onClick={() => setMakeup({ undertone: v })} className={chip(m.undertone === v)}>{t}</button>
              ))}
            </div>
            <div className="mt-2">
              <Slider label="Má hồng" min={0} value={m.blush} onChange={n => setMakeup({ blush: n })} />
              <Slider label="Phấn mắt" min={0} value={m.eyeshadow} onChange={n => setMakeup({ eyeshadow: n })} />
              <Slider label="Eyeliner" min={0} value={m.eyeliner} onChange={n => setMakeup({ eyeliner: n })} />
              <Slider label="Đậm lông mày" min={0} value={m.brows} onChange={n => setMakeup({ brows: n })} />
              <Slider label="Màu môi" min={0} value={m.lipIntensity} onChange={n => setMakeup({ lipIntensity: n })} />
              <Slider label="Độ bóng môi" min={0} value={m.lipGloss} onChange={n => setMakeup({ lipGloss: n })} />
              <Slider label="Tàn nhang" min={0} value={m.freckles} onChange={n => setMakeup({ freckles: n })} />
            </div>
            <Swatches label="Màu má hồng" colors={BLUSH_COLORS} value={m.blushColor} onPick={c => setMakeup({ blushColor: c, blush: Math.max(m.blush, 45) })} />
            <Swatches label="Màu phấn mắt" colors={SHADOW_COLORS} value={m.eyeshadowColor} onPick={c => setMakeup({ eyeshadowColor: c, eyeshadow: Math.max(m.eyeshadow, 50) })} />
            <Swatches label="Màu son" colors={LIP_COLORS} value={m.lipColor} onPick={c => setMakeup({ lipColor: c, lipIntensity: Math.max(m.lipIntensity, 65) })} />
            <Swatches label="Màu lông mày" colors={["#17130f", "#2c1d12", "#4a2e18", "#7a4a22", "#5a5566"]} value={m.browColor} onPick={c => setMakeup({ browColor: c, brows: Math.max(m.brows, 50) })} />
            <p className="mb-1.5 mt-2 text-[13px] text-[var(--dim)]">Hoa điền / ấn ký trán</p>
            <div className="flex flex-wrap gap-1.5">
              {([["none", "Không"], ["petal", "Hoa mai"], ["diamond", "Ngọc ấn"], ["flame", "Hỏa ấn"], ["moon", "Nguyệt ấn"]] as const).map(([v, t]) => (
                <button key={v} type="button" aria-pressed={m.huadian === v} onClick={() => setMakeup({ huadian: v })} className={chip(m.huadian === v)}>{t}</button>
              ))}
              <button type="button" aria-pressed={m.mole} onClick={() => setMakeup({ mole: !m.mole })} className={chip(m.mole)}>Nốt ruồi duyên</button>
            </div>
          </div>
        )}

        {tab === "Tóc" && (
          <div>
            <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2">
              {["Tất cả", "Tiên hiệp", "Dài", "Buộc & tết", "Ngắn", "Nam / unisex"].map(g => (
                <button key={g} type="button" aria-pressed={hairGroup === g} onClick={() => setHairGroup(g)} className={chip(hairGroup === g)}>{g}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {HAIR_CATALOG.filter(h => hairGroup === "Tất cả" || h.group === hairGroup).map(h => (
                <button key={h.id} type="button" aria-pressed={hairIdOf(a) === h.id}
                  onClick={() => change({ ...a, hairStyle: h.id })}
                  className={`rounded-2xl border p-2.5 text-left ${hairIdOf(a) === h.id ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-white/[.03]"}`}>
                  <span className="block text-[13px] font-black leading-tight">{h.name}</span>
                  <span className="mt-0.5 block text-[10px] leading-snug text-[var(--dim)]">{h.desc}</span>
                </button>
              ))}
            </div>
            <div className="mt-3">
              <Slider label="Độ dài tóc" value={a.hairLength ?? 0} onChange={n => change({ ...a, hairLength: n })} />
              <Slider label="Độ phồng tóc" value={a.hairVolume ?? 0} onChange={n => change({ ...a, hairVolume: n })} />
            </div>
            <Swatches label="Màu tóc" colors={HAIR_PALETTE} value={a.hair} onPick={c => change({ ...a, hair: c })} />
            <Swatches label="Highlight / ombre đuôi" colors={HAIR_PALETTE} value={a.hairHighlight ?? ""} allowNone onPick={c => change({ ...a, hairHighlight: c })} />
            <p className="mb-1.5 mt-2 text-[13px] text-[var(--dim)]">Phụ kiện tóc & trang sức</p>
            <div className="flex flex-wrap gap-1.5">
              {ACCESSORIES.map(x => (
                <button key={x.id} type="button" aria-pressed={(a.accessory ?? "none") === x.id}
                  onClick={() => change({ ...a, accessory: x.id })} className={chip((a.accessory ?? "none") === x.id)}>{x.name}</button>
              ))}
              <button type="button" aria-pressed={a.glasses} onClick={() => change({ ...a, glasses: !a.glasses })} className={chip(a.glasses)}>Kính mắt</button>
            </div>
          </div>
        )}

        {tab === "Cơ thể" && (
          <div>
            <p className="mb-1.5 text-[13px] text-[var(--dim)]">Dáng nền</p>
            <div className="mb-2 grid grid-cols-3 gap-2">
              {["Mảnh", "Cân đối", "Thể thao"].map((t, i) => (
                <button key={t} type="button" aria-pressed={a.build === i} onClick={() => change({ ...a, build: i })}
                  className={`min-h-11 rounded-xl text-sm font-bold ${a.build === i ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{t}</button>
              ))}
            </div>
            {([["height", "Chiều cao"], ["shoulders", "Bờ vai"], ["chest", "Ngực"], ["waist", "Eo"], ["hips", "Hông"], ["limbs", "Tay & chân"]] as [keyof BodyParams, string][]).map(([k, label]) => (
              <Slider key={k} label={label} value={b[k]} onChange={n => setBody(k, n)} />
            ))}
          </div>
        )}

        {tab === "Trang phục" && (
          <div>
            <h3 className="mb-2 text-sm font-black">Tiên hiệp / hán phục cách tân <span className="font-medium text-[var(--dim)]">(thiết kế nguyên bản)</span></h3>
            <div className="grid grid-cols-2 gap-2">
              {XIANXIA_OUTFITS.filter(o => o.kind !== "leather").map(o => (
                <button key={o.id} type="button" aria-pressed={a.outfit === o.id}
                  onClick={() => change({ ...a, outfit: o.id, outfitColor: "" })}
                  className={`flex min-h-12 items-center gap-2.5 rounded-2xl border px-3 text-left text-sm font-bold ${a.outfit === o.id ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-white/[.03]"}`}>
                  <span className="h-7 w-7 shrink-0 rounded-lg border border-white/20" style={{ background: `linear-gradient(135deg, ${o.main} 55%, ${o.trim} 56%, ${o.trim} 72%, ${o.sash} 73%)` }} />
                  {o.name}
                </button>
              ))}
            </div>
            <h3 className="mb-2 mt-5 text-sm font-black">Hiện đại 2026</h3>
            <div className="grid grid-cols-2 gap-2">
              {XIANXIA_OUTFITS.filter(o => o.kind === "leather").map(o => (
                <button key={o.id} type="button" aria-pressed={a.outfit === o.id}
                  onClick={() => change({ ...a, outfit: o.id, outfitColor: "" })}
                  className={`col-span-2 flex min-h-12 items-center gap-2.5 rounded-2xl border px-3 text-left text-sm font-bold ${a.outfit === o.id ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-white/[.03]"}`}>
                  <span className="h-7 w-7 shrink-0 rounded-lg border border-white/20" style={{ background: `linear-gradient(90deg, ${o.main} 38%, ${o.trim} 39%, ${o.trim} 61%, ${o.main} 62%)` }} />
                  <span>{o.name}<span className="block text-[11px] font-medium text-[var(--dim)]">Lớp thật: da + khóa kéo + thun trắng + túi hộp + giày · 60+ tự chuyển cardigan</span></span>
                </button>
              ))}
              {OUTFITS.map(o => (
                <button key={o.id} type="button" aria-pressed={a.outfit === o.id}
                  onClick={() => change({ ...a, outfit: o.id })}
                  className={`flex min-h-12 items-center gap-2.5 rounded-2xl border px-3 text-left text-sm font-bold ${a.outfit === o.id ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-white/[.03]"}`}>
                  <span className="h-7 w-7 shrink-0 rounded-lg border border-white/20" style={{ background: o.color }} />{o.name}
                </button>
              ))}
            </div>
            <Swatches label="Đổi màu trang phục" colors={FABRIC_COLORS} value={a.outfitColor ?? ""} allowNone
              onPick={c => change({ ...a, outfitColor: c })} />
          </div>
        )}

        {tab === "Chuyển động" && (
          <div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ANIMATIONS.map(x => (
                <button key={x.id} type="button" aria-pressed={pose === x.id} onClick={() => setPose(x.id)}
                  className={`min-h-12 rounded-2xl border px-3 text-left text-sm font-bold ${pose === x.id ? "border-[var(--teal)] bg-[var(--teal)]/14" : "border-[var(--border)] bg-white/[.03]"}`}>
                  {x.name}
                </button>
              ))}
            </div>
            <p className="pt-3 text-[11px] leading-relaxed text-[var(--dim)]">
              Thư viện chuyển động theo chuẩn Mixamo (idle, walk, talk, sit, dance…), dựng trực tiếp trên rig 80 xương của nhân vật.
              Mixamo cần tài khoản Adobe để tải asset nên game không đóng gói file Mixamo; nếu bạn tải animation FBX từ tài khoản của mình sau này, rig này retarget được.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
