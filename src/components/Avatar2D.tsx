// Avatar nhân vật mặc định của game.
//
// 1) Preset chuẩn "Nam châu Á · áo da cargo" (tóc two-block, áo khoác da
//    đen cropped, thun trắng, cargo charcoal, sneaker chunky, nền trắng,
//    A-pose, stylized game art): 16 hình thật cùng một gene từ sơ sinh 0
//    đến 102 tuổi (0/1/3/6/10/14/18/25/35/45/55/65/75/85/95/102), lớn lên
//    chỉ đổi mốc tuổi gần nhất không vượt quá tuổi hiện tại, không bao giờ
//    random lại thành người khác.
// 2) Random/NPC: avatar painted theo lớp, tỷ lệ thời trang, mặt thanh tú
//    có gradient da/highlight/má hồng, mắt nhiều lớp (lòng trắng, tròng,
//    mi, mí), mày/mũi/môi chi tiết, tóc nhiều lớp sợi có bóng, trang phục
//    có nếp vải/chất liệu/thắt lưng/phụ kiện/túi/giày. Identity ổn định
//    theo seed/gene: dáng mặt, mắt, mày, môi, tóc, màu da/tóc theo nguồn
//    gốc giữ nguyên khi già đi; chỉ tóc bạc/thưa, nếp nhăn, kính, dáng và
//    trang phục đổi theo tuổi. Trẻ em dễ thương đúng tuổi, không trang
//    điểm hay styling người lớn.
//    Lớp dùng được: 12 dáng mặt × 10 kiểu tóc nữ / 8 kiểu tóc nam ×
//    16 silhouette trang phục × 18 bảng màu × 6 họa tiết × phụ kiện/túi/
//    giày × 5 biểu cảm × 7 giai đoạn tuổi — tổ hợp theo hash seed nên hai
//    nhân vật khác seed gần như không bao giờ trùng y xì.
import type { Appearance } from "@/game/appearance";
import { PAINTED, faceThumbStyle, paintedAvatar } from "@/art/avatarLib";
import { AVBG } from "@/art/avbg";
import { STICKER_CHARS } from "@/art/stickerChars";
import { soloOutfitImg } from "@/art/outfitArt";
import { PHOTOS } from "@/art/photos";
import a0 from "@/assets/ages/ao-da-0.webp";
import a1 from "@/assets/ages/ao-da-1.webp";
import a3 from "@/assets/ages/ao-da-3.webp";
import a6 from "@/assets/ages/ao-da-6.webp";
import a10 from "@/assets/ages/ao-da-10.webp";
import a14 from "@/assets/ages/ao-da-14.webp";
import a18 from "@/assets/ages/ao-da-18.webp";
import a25 from "@/assets/ages/ao-da-25.webp";
import a35 from "@/assets/ages/ao-da-35.webp";
import a45 from "@/assets/ages/ao-da-45.webp";
import a55 from "@/assets/ages/ao-da-55.webp";
import a65 from "@/assets/ages/ao-da-65.webp";
import a75 from "@/assets/ages/ao-da-75.webp";
import a85 from "@/assets/ages/ao-da-85.webp";
import a95 from "@/assets/ages/ao-da-95.webp";
import a102 from "@/assets/ages/ao-da-102.webp";

/** 16 mốc tuổi của preset chuẩn — dùng cả cho lưới nghiệm thu trong game. */
export const PRESET_AGES: [number, string][] = [[0, a0], [1, a1], [3, a3], [6, a6], [10, a10], [14, a14], [18, a18], [25, a25], [35, a35], [45, a45], [55, a55], [65, a65], [75, a75], [85, a85], [95, a95], [102, a102]];
export const presetAgeImage = (age: number) => ([...PRESET_AGES].reverse().find(([a]) => age >= a) ?? PRESET_AGES[0]!)[1];

const hash = (s: number, k: number) => { let x = ((s | 0) * 2654435761 + k * 40503) >>> 0; x ^= x >> 13; x = (x * 1274126177) >>> 0; return (x ^ (x >> 16)) >>> 0; };
/** Sáng/tối một màu hex theo hệ số — dựng bóng và highlight cho da/tóc/vải. */
function shade(hex: string, f: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1]!, 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `#${[c(n >> 16), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("")}`;
}

/* Bảng màu thời trang: [áo khoác/ngoài, áo trong, quần/váy, giày, điểm nhấn] */
const PALETTES: [string, string, string, string, string][] = [
  ["#1b1b1f", "#f6f4ef", "#2e2e34", "#f0eee8", "#c8a24a"], ["#232838", "#eef1f6", "#232838", "#2a1c12", "#7a2e3a"],
  ["#b98a5a", "#f6f0e4", "#3a332c", "#4a3220", "#8a5a2e"], ["#5a6e5e", "#f2efe4", "#2c332c", "#e8e4da", "#d8b25c"],
  ["#7a2e3a", "#f6ecec", "#2a1e22", "#1c1418", "#d8b25c"], ["#2e4a6e", "#eef2f8", "#33415c", "#f0f0f0", "#e8a33d"],
  ["#e6ddcc", "#fbf8f1", "#6e5a44", "#4a3220", "#b98a5a"], ["#3a2e4e", "#e8e2f2", "#262030", "#1c1824", "#c9a6f2"],
  ["#14665e", "#eef6f2", "#1e332f", "#e8e4da", "#d8b25c"], ["#c2553a", "#f8eee6", "#33241e", "#f0e6da", "#2e4a6e"],
  ["#4a4a52", "#f2f2f4", "#26262c", "#ffffff", "#e8a33d"], ["#8a6ea8", "#f4eef8", "#3a2e4e", "#f0e8f6", "#d8b25c"],
  ["#d8b25c", "#1b1b1f", "#1b1b1f", "#ffffff", "#f06a6a"], ["#6e7a8a", "#eef1f4", "#2c3550", "#22262e", "#3ec6b8"],
  ["#a83a5e", "#f8e8ee", "#5e2438", "#2a1a20", "#f2c9d4"], ["#2e5a4a", "#eef4ee", "#22332c", "#3a2c20", "#e8a33d"],
  ["#f0e2d4", "#ffffff", "#8a6e56", "#6e4a2e", "#a83a5e"], ["#171d2e", "#d8e2f2", "#171d2e", "#10131c", "#7aa2f7"],
];

/** Sân khấu lung linh thay nền trắng: gradient + vòm + bokeh + sparkle +
    hoa văn chấm, ổn định theo seed nhân vật, không che mặt. */
const STAGES = [
  ["#2b1b3d", "#7a3b69", "#f2b8c6", "#ffd9a0"], ["#0f2e3d", "#14665e", "#7fe0d0", "#ffe3ae"],
  ["#3d1f14", "#a3542e", "#f2c094", "#fff0d0"], ["#1b2440", "#3d5a99", "#a8c4f2", "#ffd9a0"],
  ["#33182b", "#8a3b5e", "#f2a8c0", "#ffe8f0"], ["#14301f", "#3f7a4e", "#b8e6c0", "#fff2c0"],
  ["#2e2410", "#97702a", "#f2d894", "#fff6da"], ["#241436", "#5e3d99", "#c4a8f2", "#ffd9ec"],
] as const;
function Stage({ seed, height, children, bgIx, fill }: { seed: number; height: number; children: React.ReactNode; bgIx?: number; fill?: boolean }) {
  const c = STAGES[Math.abs(hash(seed, 7)) % STAGES.length]!;
  const sparks = Array.from({ length: 26 }, (_, i) => ({ x: hash(seed, i + 11) % 100, y: hash(seed, i + 41) % 88, r: 1 + hash(seed, i + 71) % 3, o: .35 + (hash(seed, i + 91) % 60) / 100 }));
  return (
    <div className="relative mx-auto overflow-hidden rounded-3xl shadow-[0_18px_50px_rgba(0,0,0,.45)]"
      style={{ height, ...(fill ? { width: "100%" } : { aspectRatio: "2/3", maxWidth: "100%" }),
        background: `radial-gradient(90% 60% at 50% 8%, ${c[3]}55, transparent 60%), radial-gradient(70% 50% at 85% 30%, ${c[2]}44, transparent 65%), radial-gradient(60% 45% at 12% 70%, ${c[2]}33, transparent 65%), linear-gradient(168deg, ${c[1]}, ${c[0]} 72%)` }}>
      <img src={AVBG[bgIx !== undefined ? Math.abs(bgIx) % AVBG.length : Math.abs(hash(seed, 13)) % AVBG.length]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 opacity-25" aria-hidden style={{ backgroundImage: `radial-gradient(${c[3]} 1.2px, transparent 1.6px), radial-gradient(${c[2]} 1px, transparent 1.4px)`, backgroundSize: "26px 26px, 38px 38px", backgroundPosition: "0 0, 13px 19px" }} />
      <div className="absolute left-1/2 top-[5%] h-[86%] w-[74%] -translate-x-1/2 rounded-t-full border-2" aria-hidden
        style={{ borderColor: `${c[3]}88`, background: `linear-gradient(180deg, ${c[2]}3d, ${c[0]}22 70%)`, boxShadow: `inset 0 0 60px ${c[3]}33, 0 0 34px ${c[2]}33` }} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden>
        {sparks.map((s, i) => i % 3
          ? <circle key={i} cx={s.x} cy={s.y * 1.5} r={s.r * .45} fill={c[3]} opacity={s.o} />
          : <path key={i} d={`M${s.x} ${s.y * 1.5 - 2.4} L${s.x + .7} ${s.y * 1.5 - .7} L${s.x + 2.4} ${s.y * 1.5} L${s.x + .7} ${s.y * 1.5 + .7} L${s.x} ${s.y * 1.5 + 2.4} L${s.x - .7} ${s.y * 1.5 + .7} L${s.x - 2.4} ${s.y * 1.5} L${s.x - .7} ${s.y * 1.5 - .7} Z`} fill={c[3]} opacity={s.o} />)}
      </svg>
      <div className="absolute bottom-[3%] left-1/2 h-4 w-[62%] -translate-x-1/2 rounded-[50%] bg-black/50 blur-md" aria-hidden />
      <div className="relative flex h-full items-end justify-center">{children}</div>
    </div>
  );
}

/** Ảnh identity hiện hành của một nhân vật — MỘT nguồn cho mọi màn
    (header, Profile, điện thoại, cảnh lớn) nên không bao giờ lệch mặt. */
export function identityImage(a: Appearance, age: number, female: boolean, seed = 1): { src?: string; photo?: boolean } {
  seed = a.gene ?? seed;
  if (!female && a.preset === "nam-chau-a-ao-da") return { src: presetAgeImage(age) };
  const photoImg = a.photo && age >= 18 && age < 66 ? (PHOTOS.find(x => x.id === a.photo)?.img ?? soloOutfitImg(a.photo)) : undefined;
  if (photoImg) return { src: photoImg, photo: true };
  const chosen = a.identity !== undefined ? PAINTED[a.identity] : undefined;
  const src = (age < 3 ? presetAgeImage(age) : undefined) ?? (a.sticker && age >= 18 ? STICKER_CHARS[a.sticker.outfit] : undefined) ?? a.customImage
    ?? (chosen && chosen[0] === (female ? 1 : 0) && (chosen[1] >= 16 ? age >= 18 && age < 55 : age >= chosen[1] - 2 && age <= chosen[2] + 3) ? chosen[4]
      : paintedAvatar(female, age, a.identity !== undefined ? a.identity * 7919 + 104729 : seed, a.preset));
  return { src: src ?? undefined };
}

/** Chân dung nhỏ crop theo TÂM MẶT thật của identity (FACE_BOX), không còn
    chữ cái đầu tên hay crop 50%/10% chung cho mọi người. */
export function PlayerPortrait({ appearance: a, age, female, seed = 1, size = 44, round = true, custom }: {
  appearance: Appearance; age: number; female: boolean; seed?: number; size?: number; round?: boolean; custom?: string;
}) {
  const { src, photo } = custom ? { src: custom, photo: true } : identityImage(a, age, female, seed);
  if (!src) return <span className={`grid shrink-0 place-items-center bg-[var(--accent)] font-black text-[var(--on-accent)] ${round ? "rounded-full" : "rounded-3xl"}`} style={{ width: size, height: size }}>?</span>;
  return (
    <span className={`relative block shrink-0 overflow-hidden shadow-lg ring-2 ring-white/25 ${round ? "rounded-full" : "rounded-3xl"}`}
      style={{ width: size, height: size, background: "linear-gradient(160deg,#2c3a5e,#171e30)" }} role="img" aria-label={`Chân dung nhân vật ${age} tuổi`}>
      {photo
        ? <img src={src} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: "50% 10%" }} />
        : <img src={src} alt="" loading="lazy" draggable={false} className="absolute max-w-none select-none" style={faceThumbStyle(src, size)} />}
    </span>
  );
}

export function Avatar2D({ appearance: a, age, female, seed = 1, height = 420, mood, bg = true, fill, bare }: {
  appearance: Appearance; age: number; female: boolean; seed?: number; height?: number; mood?: string; bg?: boolean; fill?: boolean;
  /** bare: chỉ cutout alpha, không thẻ Stage — nhân vật đứng trực tiếp trong cảnh/phòng. */
  bare?: boolean;
}) {
  const cutout = (src: string, alt: string) => bare ? (
    <img src={src} alt={alt} draggable={false} loading="lazy" className="block select-none"
      style={{ height, maxWidth: "100%", objectFit: "contain", objectPosition: "bottom", filter: "url(#cutout-erode) drop-shadow(0 14px 22px rgba(0,0,0,.45))" }} />
  ) : null;
  seed = a.gene ?? seed; // gene khóa trong nhân vật thắng mọi seed màn hình tự tính — 0 lệch mặt giữa các màn
  // Preset chuẩn: hình thật cùng gene 0 → 102 tuổi
  if (!female && a.preset === "nam-chau-a-ao-da") {
    const b = cutout(presetAgeImage(age), `Nhân vật nam châu Á áo da, ${age} tuổi`);
    if (b) return b;
    return (
      <Stage seed={seed + 2026} height={height} fill={fill}><img src={presetAgeImage(age)} alt={`Nhân vật nam châu Á áo da, ${age} tuổi`} draggable={false}
        style={{ height: "108%", objectFit: "contain", objectPosition: "bottom", filter: "drop-shadow(0 10px 18px rgba(0,0,0,.4))" }} className="block select-none" /></Stage>
    );
  }
  // Identity photoreal đã khóa: ảnh nguyên khung tràn viền (không nền trắng,
  // crop neo phần trên để không cắt mặt), cùng một mặt ở dating/danh bạ/chat/
  // profile/gia phả/event. Ngoài 18–54 quay về painted cùng gene.
  const photoImg = a.photo && age >= 18 && age < 66 ? (PHOTOS.find(x => x.id === a.photo)?.img ?? soloOutfitImg(a.photo)) : undefined;
  if (photoImg) return (
    <div className="relative mx-auto overflow-hidden rounded-3xl shadow-[0_18px_50px_rgba(0,0,0,.45)]"
      style={{ height, ...(fill ? { width: "100%" } : { aspectRatio: "2/3", maxWidth: "100%" }) }}>
      <img src={photoImg} alt={`Nhân vật ${female ? "nữ" : "nam"}, ${age} tuổi`} draggable={false} loading="lazy"
        className="absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: "50% 12%" }} />
      <div className="pointer-events-none absolute inset-0" aria-hidden style={{ background: "linear-gradient(180deg, transparent 62%, rgba(8,6,16,.38)), radial-gradient(90% 55% at 50% 0%, rgba(255,217,160,.14), transparent 60%)" }} />
    </div>
  );
  const chosen = a.identity !== undefined ? PAINTED[a.identity] : undefined;
  const painted = (age < 3 ? presetAgeImage(age) : undefined) ?? (a.sticker && age >= 18 ? STICKER_CHARS[a.sticker.outfit] : undefined) ?? a.customImage ?? (chosen && chosen[0] === (female ? 1 : 0) && (chosen[1] >= 16 ? age >= 18 && age < 55 : age >= chosen[1] - 2 && age <= chosen[2] + 3) ? chosen[4]
    : paintedAvatar(female, age, a.identity !== undefined ? a.identity * 7919 + 104729 : seed, a.preset));
  if (painted) {
    const b = a.customImage ? null : cutout(painted, `Nhân vật ${female ? "nữ" : "nam"}, ${age} tuổi`);
    if (b) return b;
    return (
    <Stage seed={seed} height={height} bgIx={a.sticker?.bg} fill={fill}><img src={painted} alt={`Nhân vật ${female ? "nữ" : "nam"}, ${age} tuổi`} draggable={false} loading="lazy"
      style={{ height: "108%", objectFit: "contain", objectPosition: "bottom", filter: "drop-shadow(0 10px 18px rgba(0,0,0,.4))" }} className="block select-none" /></Stage>
    );
  }
  const r = (k: number, n: number) => hash(seed, k) % n;
  const skin = a.skin || "#eec39e";
  const skinD = shade(skin, .82), skinDD = shade(skin, .68), skinL = shade(skin, 1.14);
  const grayF = age >= 75 ? 1 : age >= 62 ? .8 : age >= 52 ? .45 : age >= 44 ? .18 : 0;
  const hairBase = a.hair || "#1a130e";
  const hair = grayF >= .8 ? "#cfd0d4" : grayF >= .4 ? "#7d766e" : grayF > 0 ? shade(hairBase, 1.35) : hairBase;
  const hairL = shade(hair, 1.7), hairD = shade(hair, .62);
  const uid = `v${Math.abs(seed | 0)}-${age}-${female ? 1 : 0}-${r(99, 997)}`;
  const child = age < 13, teen = age < 18, elder = age >= 62;
  const moodX = a.sticker?.expression ?? mood;
  const happy = !moodX || /vui|hạnh|thư|yêu|tốt|tò/i.test(moodX);
  const tired = /mệt|buồn|stress|kín/i.test(moodX ?? "");

  /* ---- sơ sinh / nhũ nhi ---- */
  if (age < 2) return (
    <svg viewBox="0 0 240 300" style={{ height }} className="mx-auto max-w-full" role="img" aria-label={age < 1 ? "Em bé sơ sinh trong nôi" : "Em bé 1 tuổi"}>
      <defs>
        <radialGradient id={`${uid}f`} cx=".5" cy=".38" r=".72"><stop offset="0" stopColor={skinL} /><stop offset=".7" stopColor={skin} /><stop offset="1" stopColor={skinD} /></radialGradient>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbf9f5" /><stop offset="1" stopColor="#ece5d8" /></linearGradient>
      </defs>
      {bg && <rect width="240" height="300" fill={`url(#${uid}b)`} />}
      <ellipse cx="120" cy="282" rx="82" ry="10" fill="#3a2c1c" opacity=".14" />
      {age < 1 ? (<g>
        <rect x="26" y="196" width="188" height="70" rx="16" fill="#cfa878" />
        <rect x="26" y="196" width="188" height="14" rx="7" fill="#e0c096" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <rect key={i} x={40 + i * 20} y="182" width="7" height="88" rx="3.5" fill="#b9925e" />)}
        <rect x="18" y="174" width="204" height="13" rx="6.5" fill="#e0c096" />
        <ellipse cx="120" cy="206" rx="66" ry="38" fill={female ? "#f6d3dc" : "#cfe0f2"} />
        <path d="M62 196 Q120 172 178 196 M70 220 Q120 200 170 220" stroke="#00000018" strokeWidth="4" fill="none" />
      </g>) : (<g>
        <ellipse cx="120" cy="238" rx="58" ry="46" fill={female ? "#f2c9d4" : "#bcd6ee"} />
        <ellipse cx="78" cy="272" rx="26" ry="14" fill={female ? "#e8b4c2" : "#a8c4e2"} /><ellipse cx="162" cy="272" rx="26" ry="14" fill={female ? "#e8b4c2" : "#a8c4e2"} />
        <circle cx="120" cy="216" r="7" fill="#ffffffaa" />
      </g>)}
      <circle cx="120" cy={age < 1 ? 146 : 132} r="52" fill={`url(#${uid}f)`} />
      <path d={`M84 ${age < 1 ? 118 : 104} Q92 78 120 78 Q150 78 156 ${age < 1 ? 118 : 104} Q140 92 122 100 Q104 88 84 ${age < 1 ? 118 : 104}Z`} fill={hair} />
      <path d="M104 84 Q118 76 134 84" stroke={hairL} strokeWidth="3" fill="none" strokeLinecap="round" />
      {age < 1
        ? <g stroke="#5a4034" strokeWidth="3" fill="none" strokeLinecap="round"><path d="M92 148 Q100 153 108 148" /><path d="M132 148 Q140 153 148 148" /></g>
        : <g><ellipse cx="100" cy="136" rx="7" ry="8.5" fill="#2a1a12" /><ellipse cx="140" cy="136" rx="7" ry="8.5" fill="#2a1a12" />
            <circle cx="102.5" cy="132.5" r="2.4" fill="#fff" /><circle cx="142.5" cy="132.5" r="2.4" fill="#fff" /></g>}
      <ellipse cx="90" cy={age < 1 ? 166 : 154} rx="11" ry="6" fill="#f2a0a0" opacity=".65" />
      <ellipse cx="150" cy={age < 1 ? 166 : 154} rx="11" ry="6" fill="#f2a0a0" opacity=".65" />
      <path d={age < 1 ? "M112 172 Q120 177 128 172" : "M109 160 Q120 169 131 160"} stroke="#a85a4a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </svg>
  );

  /* ---- tỷ lệ theo giai đoạn tuổi (thời trang, không chibi) ---- */
  const P = age < 5 ? { top: 96, chin: 212, fw: 46, shY: 232, sh: 40, wY: 300, w: 32, hipY: 322, hip: 36, knee: 410 }
    : child ? { top: 58, chin: 162, fw: 38, shY: 182, sh: 40, wY: 268, w: 28, hipY: 292, hip: 31, knee: 398 }
    : teen ? { top: 26, chin: 116, fw: 31, shY: 138, sh: female ? 38 : 43, wY: 236, w: female ? 21 : 25, hipY: 262, hip: female ? 31 : 28, knee: 382 }
    : { top: 14, chin: 100, fw: female ? 27 : 29, shY: 122, sh: female ? 39 : 47, wY: 218, w: female ? 20 : 26, hipY: 246, hip: female ? 33 : 30, knee: 372 };
  const cx = 120, feet = 502;
  const faceVar = a.sticker?.face ?? r(11, 12);
  const jaw = (female ? .58 : .72) + (faceVar % 4) * .05 - (child ? -.14 : 0);
  const eyeGap = 13 + (faceVar % 3) * 1.6, eyeW = (child ? 8.4 : 7.4) + (r(12, 3)) * .7;
  const eyeY = P.top + (P.chin - P.top) * .56;
  const browY = eyeY - (child ? 13 : 11);
  const lipY = P.chin - (child ? 20 : 15);
  const iris = a.makeup?.iris || ["#3a2415", "#241612", "#4a2f18", "#2e3a2a", "#26364a"][r(13, 5)]!;
  const lipCol = child ? "#c47a68" : female ? ["#b04a5a", "#a83a4a", "#c46a72", "#8a3a44"][r(14, 4)]! : "#a86a5a";
  const hairStyle = a.sticker?.hair ?? r(5, female ? 10 : 8);
  const longHair = female && !child && hairStyle < 6;
  const hairLen = child ? P.shY + 26 : [300, 268, 330, 240, 300, 268][hairStyle % 6] ?? 280;

  /* ---- trang phục: silhouette × bảng màu × họa tiết, chống trùng seed ---- */
  const outfitOf = () => {
    if (age < 5) return female ? "dress" : "hoodie";
    if (child) return (female ? ["dress", "hoodie", "knit", "denim", "sport"] : ["hoodie", "denim", "sport", "knit", "shirt"])[r(3, 5)]!;
    if (elder) return (female ? ["cardigan", "dress", "knit", "coat"] : ["cardigan", "blazer", "knit", "coat"])[r(3, 4)]!;
    const named: Record<string, string> = { leather: "leather", "ao-da-cargo": "leather", suit: "suit", dress: "dress", ao_dai: "aodai", doctor: "uniform", chef: "uniform", uniform: "uniform", idol: "idol", hoodie: "hoodie", sport: "sport" };
    if (named[a.outfit] && r(31, 3) !== 0) return named[a.outfit]!;
    const pool = female
      ? ["blazer", "coat", "knit", "dress", "skirt", "leather", "denim", "gown", "aodai", "hoodie", "idol", "shirt"]
      : ["leather", "blazer", "coat", "knit", "hoodie", "denim", "suit", "sport", "shirt", "idol"];
    return pool[r(4, pool.length)]!;
  };
  const sil = a.sticker?.outfit ?? outfitOf();
  const pal = PALETTES[(a.sticker?.palette ?? r(6, PALETTES.length)) % PALETTES.length]!;
  const [cOut, cIn, cBot, cShoe, cAcc] = sil === "leather" && r(32, 3) === 0 ? PALETTES[0]! : pal;
  const pattern = a.sticker?.pattern ?? r(7, 6); // 0 trơn · 1 sọc · 2 caro · 3 hoa nhỏ · 4 gân len · 5 bóng da
  const jacket = ["leather", "blazer", "coat", "suit", "denim", "cardigan", "idol", "uniform"].includes(sil);
  const dressLike = ["dress", "gown", "aodai", "skirt"].includes(sil) && female;
  const longCoat = sil === "coat" || sil === "gown" || sil === "aodai";
  const hemY = sil === "gown" ? 478 : sil === "aodai" ? 452 : sil === "dress" ? (child ? 360 : 348) : sil === "skirt" ? 330 : longCoat ? 360 : P.hipY + 16;
  const bag = !child && r(15, 4) === 0, watch = !child && r(16, 3) === 0, necklace = female && age >= 16 && r(17, 3) !== 0;
  const earrings = female && age >= 14 && r(18, 4) !== 0;
  const stoop = age >= 85 ? 6 : age >= 75 ? 3 : 0;

  const facePath = `M${cx} ${P.top + 6}
    C ${cx + P.fw * .92} ${P.top + 8}, ${cx + P.fw} ${P.top + (P.chin - P.top) * .34}, ${cx + P.fw * .94} ${eyeY + 8}
    C ${cx + P.fw * .88} ${lipY - 8}, ${cx + P.fw * jaw} ${P.chin - 8}, ${cx + 7} ${P.chin - 1}
    Q ${cx} ${P.chin + 3}, ${cx - 7} ${P.chin - 1}
    C ${cx - P.fw * jaw} ${P.chin - 8}, ${cx - P.fw * .88} ${lipY - 8}, ${cx - P.fw * .94} ${eyeY + 8}
    C ${cx - P.fw} ${P.top + (P.chin - P.top) * .34}, ${cx - P.fw * .92} ${P.top + 8}, ${cx} ${P.top + 6} Z`;
  const torso = `M${cx - P.sh} ${P.shY + 6} Q${cx - P.sh + 4} ${P.shY - 8} ${cx - 15} ${P.shY - 10}
    L${cx + 15} ${P.shY - 10} Q${cx + P.sh - 4} ${P.shY - 8} ${cx + P.sh} ${P.shY + 6}
    C ${cx + P.w + 6} ${P.wY - 34}, ${cx + P.w} ${P.wY - 6}, ${cx + P.hip} ${P.hipY}
    L${cx - P.hip} ${P.hipY} C ${cx - P.w} ${P.wY - 6}, ${cx - P.w - 6} ${P.wY - 34}, ${cx - P.sh} ${P.shY + 6} Z`;

  const eye = (side: 1 | -1) => {
    const ex = cx + side * eyeGap, h = eyeW * (child ? .62 : .5);
    return (
      <g key={side}>
        {!child && female && <path d={`M${ex - eyeW} ${eyeY - 3} Q${ex} ${eyeY - h - 7} ${ex + eyeW} ${eyeY - 3} Q${ex} ${eyeY - h - 1} ${ex - eyeW} ${eyeY - 3}Z`} fill="#c48a7a" opacity=".35" />}
        <path d={`M${ex - eyeW} ${eyeY} Q${ex} ${eyeY - h * 1.5} ${ex + eyeW} ${eyeY} Q${ex} ${eyeY + h} ${ex - eyeW} ${eyeY}Z`} fill="#fdfbf8" />
        <circle cx={ex} cy={eyeY - .5} r={h * .92} fill={iris} />
        <circle cx={ex} cy={eyeY - .5} r={h * .92} fill={`url(#${uid}i)`} />
        <circle cx={ex} cy={eyeY - .5} r={h * .46} fill="#140d09" />
        <circle cx={ex + h * .3} cy={eyeY - h * .38} r={h * .22} fill="#fff" />
        <circle cx={ex - h * .34} cy={eyeY + h * .3} r={h * .11} fill="#ffffffcc" />
        <path d={`M${ex - eyeW - 1} ${eyeY + .5} Q${ex} ${eyeY - h * 1.75} ${ex + eyeW + (female && !child ? 2.6 : 1)} ${eyeY - (female && !child ? 2 : 0)}`}
          stroke="#241612" strokeWidth={female && !child ? 2.6 : 2} fill="none" strokeLinecap="round" />
        <path d={`M${ex - eyeW * .8} ${eyeY + h * .8} Q${ex} ${eyeY + h * 1.15} ${ex + eyeW * .8} ${eyeY + h * .7}`} stroke="#0000002e" strokeWidth="1.1" fill="none" />
        <path d={`M${ex - eyeW * .86} ${eyeY - h * 1.5} Q${ex} ${eyeY - h * 2.2} ${ex + eyeW * .86} ${eyeY - h * 1.5}`} stroke="#00000030" strokeWidth="1.2" fill="none" />
        {/* mày */}
        <path d={`M${ex - eyeW - 1} ${browY + 2} Q${ex - 1} ${browY - (female ? 4.5 : 3)} ${ex + eyeW + 1.5} ${browY + (tired ? 4 : 1)} Q${ex} ${browY + 1.5} ${ex - eyeW - 1} ${browY + 2}Z`}
          fill={elder ? "#9a9a9e" : shade(hairBase, 1.25)} opacity={child ? .75 : .95} />
      </g>
    );
  };

  const hairStrands = (x0: number, y0: number, x1: number, y1: number, n: number, col: string, w = 1.6, op = .5) =>
    Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : i / (n - 1) - .5;
      return <path key={i} d={`M${x0 + t * 34} ${y0} Q${(x0 + x1) / 2 + t * 52} ${(y0 + y1) / 2} ${x1 + t * 40} ${y1 - Math.abs(t) * 18}`}
        stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" opacity={op} />;
    });

  return (
    <svg viewBox="0 0 240 520" style={{ height }} className="mx-auto max-w-full" role="img"
      aria-label={`Nhân vật ${female ? "nữ" : "nam"} ${age} tuổi, trang phục ${sil}`}>
      <defs>
        <radialGradient id={`${uid}f`} cx=".5" cy=".34" r=".78"><stop offset="0" stopColor={skinL} /><stop offset=".62" stopColor={skin} /><stop offset="1" stopColor={skinD} /></radialGradient>
        <linearGradient id={`${uid}h`} x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stopColor={hairL} /><stop offset=".38" stopColor={hair} /><stop offset="1" stopColor={hairD} /></linearGradient>
        <linearGradient id={`${uid}o`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={shade(cOut, .72)} /><stop offset=".3" stopColor={shade(cOut, 1.16)} /><stop offset=".58" stopColor={cOut} /><stop offset="1" stopColor={shade(cOut, .66)} /></linearGradient>
        <linearGradient id={`${uid}p`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={shade(cBot, .74)} /><stop offset=".34" stopColor={shade(cBot, 1.14)} /><stop offset="1" stopColor={shade(cBot, .7)} /></linearGradient>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbf9f5" /><stop offset="1" stopColor="#e9e2d5" /></linearGradient>
        <radialGradient id={`${uid}i`} cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#ffffff55" /><stop offset=".55" stopColor="#00000000" /><stop offset="1" stopColor="#00000066" /></radialGradient>
        <filter id={`${uid}s`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <clipPath id={`${uid}t`}><path d={torso} /></clipPath>
      </defs>
      {bg && <rect width="240" height="520" fill={`url(#${uid}b)`} />}
      <ellipse cx={cx} cy={feet + 6} rx="62" ry="9" fill="#3a2c1c" opacity=".18" filter={`url(#${uid}s)`} />
      <g transform={stoop ? `rotate(${stoop / 2} ${cx} ${P.hipY})` : undefined}>

      {/* tóc dài phía sau */}
      {longHair && (<g>
        <path d={`M${cx - P.fw - 13} ${hairLen} C ${cx - P.fw - 20} ${P.shY}, ${cx - P.fw - 8} ${P.top - 4}, ${cx} ${P.top - 8}
          C ${cx + P.fw + 8} ${P.top - 4}, ${cx + P.fw + 20} ${P.shY}, ${cx + P.fw + 13} ${hairLen}
          Q ${cx + 22} ${hairLen - 22} ${cx + 8} ${hairLen + 4} Q ${cx} ${hairLen - 18} ${cx - 10} ${hairLen + 4} Q ${cx - 24} ${hairLen - 22} ${cx - P.fw - 13} ${hairLen} Z`}
          fill={`url(#${uid}h)`} />
        {hairStrands(cx - 26, P.top + 30, cx - 30, hairLen - 6, 5, hairL, 1.7, .45)}
        {hairStrands(cx + 26, P.top + 30, cx + 30, hairLen - 6, 5, hairD, 1.7, .5)}
      </g>)}
      {female && hairStyle === 7 && <path d={`M${cx + 18} ${P.top + 6} Q${cx + 52} ${P.top + 40} ${cx + 44} ${P.shY + 96} Q${cx + 30} ${P.shY + 60} ${cx + 26} ${P.top + 40}Z`} fill={`url(#${uid}h)`} />}

      {/* chân */}
      {dressLike ? (<g>
        <path d={`M${cx - 15} ${P.hipY} L${cx - 17} ${feet - 12} L${cx - 4} ${feet - 12} L${cx - 2} ${P.knee} L${cx + 2} ${P.knee} L${cx + 5} ${feet - 12} L${cx + 18} ${feet - 12} L${cx + 15} ${P.hipY}Z`} fill={skin} />
        <path d={`M${cx - 15} ${P.hipY} L${cx - 17} ${feet - 12} L${cx - 10} ${feet - 12} L${cx - 8} ${P.hipY}Z M${cx + 9} ${P.hipY} L${cx + 11} ${feet - 12} L${cx + 18} ${feet - 12} L${cx + 15} ${P.hipY}Z`} fill={skinD} opacity=".55" />
        <path d={`M${cx - P.w - 2} ${P.wY} C ${cx - P.hip - 8} ${P.hipY + 18}, ${cx - (sil === "gown" ? 58 : 46)} ${hemY - 40}, ${cx - (sil === "gown" ? 60 : 47)} ${hemY}
          Q ${cx - 24} ${hemY + 10} ${cx} ${hemY + 2} Q ${cx + 24} ${hemY + 10} ${cx + (sil === "gown" ? 60 : 47)} ${hemY}
          C ${cx + (sil === "gown" ? 58 : 46)} ${hemY - 40}, ${cx + P.hip + 8} ${P.hipY + 18}, ${cx + P.w + 2} ${P.wY} Z`} fill={`url(#${uid}p)`} />
        {[-34, -18, -4, 10, 26].map((d, i) => <path key={i} d={`M${cx + d * .45} ${P.wY + 12} Q${cx + d} ${(P.wY + hemY) / 2} ${cx + d * 1.25} ${hemY - 4}`}
          stroke={i % 2 ? "#ffffff2e" : "#00000030"} strokeWidth="3" fill="none" />)}
        {pattern === 3 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={cx - 38 + (i % 5) * 19 + (i % 2) * 5} cy={P.hipY + 26 + Math.floor(i / 5) * 34} r="2.6" fill={cAcc} opacity=".8" />)}
      </g>) : (<g>
        <path d={`M${cx - P.hip} ${P.hipY - 6} L${cx - P.hip + 3} ${P.knee} L${cx - 19} ${feet - 10} L${cx - 3} ${feet - 10} L${cx - 1} ${P.knee + 16}
          L${cx + 2} ${P.knee + 16} L${cx + 5} ${feet - 10} L${cx + 21} ${feet - 10} L${cx + P.hip - 3} ${P.knee} L${cx + P.hip} ${P.hipY - 6} Z`} fill={`url(#${uid}p)`} />
        <path d={`M${cx - 12} ${P.hipY + 20} L${cx - 11} ${feet - 16} M${cx + 13} ${P.hipY + 20} L${cx + 13} ${feet - 16}`} stroke="#ffffff22" strokeWidth="2.4" />
        <path d={`M${cx - P.hip + 6} ${P.knee - 8} Q${cx - 12} ${P.knee + 2} ${cx - 3} ${P.knee - 6} M${cx + 4} ${P.knee - 6} Q${cx + 13} ${P.knee + 2} ${cx + P.hip - 6} ${P.knee - 8}`}
          stroke="#0000002e" strokeWidth="2.2" fill="none" />
        {(sil === "leather" || sil === "denim" || sil === "hoodie") && (<g fill={shade(cBot, .82)} stroke="#00000030">
          <rect x={cx - P.hip + 1} y={P.knee - 66} width="19" height="24" rx="3" /><rect x={cx + P.hip - 20} y={P.knee - 66} width="19" height="24" rx="3" />
          <path d={`M${cx - P.hip + 1} ${P.knee - 58} H${cx - P.hip + 20} M${cx + P.hip - 20} ${P.knee - 58} H${cx + P.hip - 1}`} stroke="#00000040" fill="none" />
        </g>)}
        <rect x={cx - P.hip} y={P.hipY - 12} width={P.hip * 2} height="9" fill="#211a14" />
        <rect x={cx - 7} y={P.hipY - 11} width="14" height="7" rx="2" fill="none" stroke={cAcc} strokeWidth="2" />
      </g>)}

      {/* giày */}
      {female && !child && (dressLike || sil === "blazer") ? (<g fill={shade(cShoe, .8)}>
        <path d={`M${cx - 20} ${feet} Q${cx - 18} ${feet - 13} ${cx - 8} ${feet - 12} L${cx + 1} ${feet - 4} L${cx + 1} ${feet} L${cx - 12} ${feet} L${cx - 14} ${feet - 7} L${cx - 17} ${feet}Z`} />
        <path d={`M${cx + 22} ${feet} Q${cx + 20} ${feet - 13} ${cx + 10} ${feet - 12} L${cx + 1} ${feet - 4} L${cx + 1} ${feet} L${cx + 14} ${feet} L${cx + 16} ${feet - 7} L${cx + 19} ${feet}Z`} />
      </g>) : (<g>
        {[-1, 1].map(s => (<g key={s}>
          <path d={`M${cx + s * 4} ${feet - 2} L${cx + s * 30} ${feet - 2} Q${cx + s * 33} ${feet - 10} ${cx + s * 26} ${feet - 15}
            L${cx + s * 16} ${feet - 19} Q${cx + s * 6} ${feet - 18} ${cx + s * 4} ${feet - 10}Z`} fill={cShoe} />
          <path d={`M${cx + s * 3} ${feet} L${cx + s * 31} ${feet} L${cx + s * 31} ${feet - 5} L${cx + s * 3} ${feet - 5}Z`} fill={shade(cShoe, .78)} />
          <path d={`M${cx + s * 9} ${feet - 16} L${cx + s * 20} ${feet - 13} M${cx + s * 10} ${feet - 12} L${cx + s * 22} ${feet - 10}`} stroke="#00000038" strokeWidth="1.8" />
          <path d={`M${cx + s * 22} ${feet - 17} L${cx + s * 27} ${feet - 7} L${cx + s * 20} ${feet - 6}Z`} fill={cAcc} opacity=".85" />
        </g>))}
      </g>)}

      {/* tay áo + bàn tay */}
      {([-1, 1] as const).map(s => (
        <g key={s}>
          <path d={`M${cx + s * (P.sh - 2)} ${P.shY - 4}
            C ${cx + s * (P.sh + 13)} ${P.shY + 22}, ${cx + s * (P.sh + 11)} ${(P.shY + P.hipY) / 2}, ${cx + s * (P.hip + 15)} ${P.hipY + 38}
            L${cx + s * (P.hip + 2)} ${P.hipY + 42}
            C ${cx + s * (P.w + 8)} ${P.wY + 6}, ${cx + s * (P.sh - 8)} ${P.shY + 44}, ${cx + s * (P.sh - 12)} ${P.shY + 16} Z`}
            fill={sil === "dress" || sil === "gown" ? skin : `url(#${uid}o)`} />
          <path d={`M${cx + s * (P.sh + 6)} ${P.shY + 58} Q${cx + s * (P.sh - 2)} ${P.shY + 68} ${cx + s * (P.w + 10)} ${P.shY + 62}
            M${cx + s * (P.hip + 12)} ${P.hipY + 6} Q${cx + s * (P.hip + 4)} ${P.hipY + 14} ${cx + s * (P.hip)} ${P.hipY + 8}`}
            stroke="#0000002c" strokeWidth="2.2" fill="none" />
          <path d={`M${cx + s * (P.hip + 14)} ${P.hipY + 40} q ${s * 3} 22 ${s * -2} 34 q ${s * -7} 4 ${s * -9} -4 q ${s * -2} -18 ${s * 1} -30Z`} fill={skin} />
          <path d={`M${cx + s * (P.hip + 8)} ${P.hipY + 62} v12 M${cx + s * (P.hip + 4)} ${P.hipY + 62} v11`} stroke={skinDD} strokeWidth="1.2" opacity=".6" />
        </g>
      ))}
      {watch && <g><rect x={cx + P.hip + 1} y={P.hipY + 34} width="15" height="7" rx="3" fill="#2a2018" /><circle cx={cx + P.hip + 8.5} cy={P.hipY + 37.5} r="5.4" fill="#e8e4da" stroke={cAcc} strokeWidth="1.8" /></g>}
      {bag && (<g>
        <path d={`M${cx - P.sh + 6} ${P.shY + 4} Q${cx - P.hip - 26} ${P.wY} ${cx - P.hip - 22} ${P.hipY + 22}`} stroke="#3a2a1c" strokeWidth="3.4" fill="none" />
        <rect x={cx - P.hip - 42} y={P.hipY + 20} width="40" height="34" rx="7" fill={shade(cAcc, .82)} />
        <path d={`M${cx - P.hip - 42} ${P.hipY + 34} H${cx - P.hip - 2}`} stroke="#00000038" strokeWidth="2.4" />
        <rect x={cx - P.hip - 27} y={P.hipY + 30} width="10" height="8" rx="2" fill="#e8d9a8" />
      </g>)}

      {/* thân */}
      <path d={torso} fill={jacket ? cIn : `url(#${uid}o)`} />
      <g clipPath={`url(#${uid}t)`}>
        {pattern === 1 && Array.from({ length: 9 }, (_, i) => <rect key={i} x={cx - 56 + i * 14} y={P.shY - 14} width="3" height={P.hipY - P.shY + 30} fill="#ffffff20" />)}
        {pattern === 2 && (<g stroke="#00000022" strokeWidth="3">{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${cx - 60 + i * 20} ${P.shY - 14} V${P.hipY + 10} M${cx - 64} ${P.shY + i * 22} H${cx + 64}`} />)}</g>)}
        {pattern === 4 && Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${cx - 58 + i * 8} ${P.shY - 10} V${P.hipY + 8}`} stroke="#00000018" strokeWidth="2" />)}
        <path d={`M${cx - P.w} ${P.wY - 46} Q${cx - P.w + 8} ${P.wY} ${cx - P.hip + 6} ${P.hipY} M${cx + P.w} ${P.wY - 46} Q${cx + P.w - 8} ${P.wY} ${cx + P.hip - 6} ${P.hipY}`}
          stroke="#00000026" strokeWidth="3" fill="none" />
        {female && !child && <path d={`M${cx - 20} ${P.shY + 46} Q${cx} ${P.shY + 60} ${cx + 20} ${P.shY + 46}`} stroke="#0000001e" strokeWidth="4" fill="none" />}
      </g>
      {jacket && (<g>
        {([-1, 1] as const).map(s => (
          <path key={s} d={`M${cx + s * P.sh} ${P.shY + 4} Q${cx + s * (P.sh - 6)} ${P.shY - 10} ${cx + s * 13} ${P.shY - 10}
            L${cx + s * (sil === "cardigan" ? 9 : 16)} ${P.shY + 44} L${cx + s * 12} ${hemY}
            L${cx + s * (P.hip + (longCoat ? 8 : 3))} ${hemY}
            C ${cx + s * (P.w + 8)} ${P.wY}, ${cx + s * (P.sh + 2)} ${P.shY + 40}, ${cx + s * P.sh} ${P.shY + 4} Z`} fill={`url(#${uid}o)`} />
        ))}
        {/* ve áo / cổ áo */}
        {sil !== "cardigan" && sil !== "hoodie" && (<g fill={shade(cOut, .78)}>
          <path d={`M${cx - 14} ${P.shY - 12} L${cx - 2} ${P.shY + 6} L${cx - 15} ${P.shY + 52} L${cx - 24} ${P.shY + 12}Z`} />
          <path d={`M${cx + 14} ${P.shY - 12} L${cx + 2} ${P.shY + 6} L${cx + 15} ${P.shY + 52} L${cx + 24} ${P.shY + 12}Z`} />
        </g>)}
        {sil === "leather" && (<g stroke="#c9ccd4" strokeWidth="2">
          <path d={`M${cx - 15} ${P.shY + 30} L${cx - 12} ${hemY - 6} M${cx + 15} ${P.shY + 30} L${cx + 12} ${hemY - 6}`} strokeDasharray="3.4 2.4" />
          <path d={`M${cx - 34} ${P.wY - 6} l14 -6 M${cx + 20} ${P.shY + 52} l12 4`} />
        </g>)}
        {(sil === "blazer" || sil === "suit" || sil === "coat" || sil === "cardigan") &&
          [0, 1, 2].map(i => <circle key={i} cx={cx + 14} cy={P.shY + 76 + i * 30} r="2.6" fill={shade(cOut, 1.7)} />)}
        {sil === "suit" && <path d={`M${cx} ${P.shY - 4} l-6 12 l6 62 l6 -62Z`} fill={cAcc} />}
        {sil === "idol" && (<g stroke={cAcc} strokeWidth="2.6" fill="none">
          <path d={`M${cx - 16} ${P.shY + 20} L${cx - 12} ${hemY - 4} M${cx + 16} ${P.shY + 20} L${cx + 12} ${hemY - 4}`} />
        </g>)}
        <path d={`M${cx - P.sh + 8} ${P.shY + 30} Q${cx - P.w - 4} ${P.wY - 20} ${cx - P.hip + 4} ${hemY - 8}`} stroke="#ffffff30" strokeWidth="4" fill="none" />
      </g>)}
      {sil === "hoodie" && (<g>
        <path d={`M${cx - 24} ${P.shY - 6} Q${cx} ${P.shY - 30} ${cx + 24} ${P.shY - 6} Q${cx} ${P.shY + 12} ${cx - 24} ${P.shY - 6}Z`} fill={shade(cOut, .8)} />
        <path d={`M${cx - 8} ${P.shY + 10} v30 M${cx + 8} ${P.shY + 10} v30`} stroke="#e8e4da" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M${cx - 24} ${P.hipY - 4} L${cx - 16} ${P.wY + 16} H${cx + 16} L${cx + 24} ${P.hipY - 4}Z`} fill={shade(cOut, .88)} />
      </g>)}
      {sil === "knit" && <path d={`M${cx - 17} ${P.shY - 12} Q${cx} ${P.shY + 4} ${cx + 17} ${P.shY - 12} L${cx + 15} ${P.shY - 22} Q${cx} ${P.shY - 12} ${cx - 15} ${P.shY - 22}Z`} fill={shade(cOut, .86)} />}
      {sil === "aodai" && (<g stroke={cAcc} strokeWidth="2.2" fill="none">
        <path d={`M${cx - 10} ${P.shY - 14} Q${cx} ${P.shY - 4} ${cx + 10} ${P.shY - 14}`} />
        <path d={`M${cx + 8} ${P.shY} Q${cx + 20} ${P.wY} ${cx + 14} ${P.hipY + 30}`} opacity=".7" />
      </g>)}
      {(sil === "dress" || sil === "gown" || sil === "skirt") && !child && (
        <rect x={cx - P.w - 3} y={P.wY - 5} width={(P.w + 3) * 2} height="8" rx="4" fill={shade(cOut, .7)} />
      )}
      {age >= 80 && (<g stroke="#7a5a36" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d={`M${cx + P.hip + 20} ${P.hipY + 44} Q${cx + P.hip + 30} ${P.hipY + 34} ${cx + P.hip + 24} ${P.hipY + 52} L${cx + P.hip + 24} ${feet}`} />
      </g>)}

      {/* cổ */}
      <path d={`M${cx - 10} ${P.chin - 16} h20 v${P.shY - P.chin + 22} q-10 8 -20 0Z`} fill={skinD} />
      <ellipse cx={cx} cy={P.chin + 4} rx="11" ry="6" fill={skinDD} opacity=".5" filter={`url(#${uid}s)`} />
      {necklace && (<g><path d={`M${cx - 13} ${P.shY - 12} Q${cx} ${P.shY + 14} ${cx + 13} ${P.shY - 12}`} stroke={cAcc} strokeWidth="1.8" fill="none" />
        <circle cx={cx} cy={P.shY + 11} r="3.4" fill={cAcc} /></g>)}

      {/* tai + mặt */}
      <ellipse cx={cx - P.fw + 1} cy={eyeY + 8} rx="5" ry="8" fill={skinD} />
      <ellipse cx={cx + P.fw - 1} cy={eyeY + 8} rx="5" ry="8" fill={skinD} />
      {earrings && (<g fill={cAcc}><circle cx={cx - P.fw + 1} cy={eyeY + 19} r="2.6" /><circle cx={cx + P.fw - 1} cy={eyeY + 19} r="2.6" /></g>)}
      <path d={facePath} fill={`url(#${uid}f)`} />
      <ellipse cx={cx - P.fw * .55} cy={eyeY + 17} rx="9" ry="5" fill="#f0a08e" opacity={child ? .5 : female ? .42 : .2} filter={`url(#${uid}s)`} />
      <ellipse cx={cx + P.fw * .55} cy={eyeY + 17} rx="9" ry="5" fill="#f0a08e" opacity={child ? .5 : female ? .42 : .2} filter={`url(#${uid}s)`} />
      <ellipse cx={cx} cy={P.top + 26} rx="13" ry="8" fill="#ffffff" opacity=".28" filter={`url(#${uid}s)`} />
      <path d={`M${cx - P.fw * .8} ${eyeY + 4} Q${cx - P.fw * .7} ${lipY} ${cx - 12} ${P.chin - 6}`} stroke={skinDD} strokeWidth="3" fill="none" opacity=".28" filter={`url(#${uid}s)`} />

      {eye(-1)}{eye(1)}
      {/* mũi */}
      <path d={`M${cx + 2} ${eyeY + 4} L${cx + 3.4} ${lipY - 12} Q${cx + 7} ${lipY - 7} ${cx + 2} ${lipY - 6}`} stroke={skinDD} strokeWidth="1.9" fill="none" opacity=".65" strokeLinecap="round" />
      <path d={`M${cx - 6} ${lipY - 7} Q${cx} ${lipY - 3.5} ${cx + 6} ${lipY - 7}`} stroke={skinDD} strokeWidth="1.6" fill="none" opacity=".5" />
      <ellipse cx={cx - 1} cy={lipY - 13} rx="2.4" ry="4.4" fill="#ffffff" opacity=".4" />
      {/* môi */}
      {happy ? (
        <g>
          <path d={`M${cx - 10} ${lipY} Q${cx - 4} ${lipY - 4.5} ${cx} ${lipY - 2} Q${cx + 4} ${lipY - 4.5} ${cx + 10} ${lipY}
            Q${cx + 5} ${lipY + 7.5} ${cx} ${lipY + 8} Q${cx - 5} ${lipY + 7.5} ${cx - 10} ${lipY}Z`} fill={lipCol} />
          <path d={`M${cx - 9} ${lipY + .6} Q${cx} ${lipY + 3.4} ${cx + 9} ${lipY + .6}`} stroke="#00000038" strokeWidth="1.4" fill="none" />
          <ellipse cx={cx} cy={lipY + 5} rx="4.4" ry="1.8" fill="#ffffff" opacity={female && !child ? .45 : .2} />
        </g>
      ) : (
        <path d={`M${cx - 8} ${lipY + 3} Q${cx} ${lipY} ${cx + 8} ${lipY + 3}`} stroke={lipCol} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      )}
      {r(19, 5) === 0 && !child && <circle cx={cx + P.fw * .42} cy={lipY - 4} r="1.4" fill="#4a2c1c" />}
      {age >= 45 && (<g stroke={skinDD} fill="none" opacity={age >= 70 ? .62 : age >= 58 ? .45 : .26} strokeWidth="1.5">
        <path d={`M${cx - 9} ${lipY - 12} Q${cx - 14} ${lipY - 2} ${cx - 12} ${lipY + 7} M${cx + 9} ${lipY - 12} Q${cx + 14} ${lipY - 2} ${cx + 12} ${lipY + 7}`} />
        {age >= 55 && <path d={`M${cx - 15} ${browY - 12} Q${cx} ${browY - 15} ${cx + 15} ${browY - 12} M${cx - 12} ${browY - 7} Q${cx} ${browY - 9.5} ${cx + 12} ${browY - 7}`} />}
        {age >= 68 && <path d={`M${cx - eyeGap - 8} ${eyeY + 9} Q${cx - eyeGap} ${eyeY + 13} ${cx - eyeGap + 8} ${eyeY + 9} M${cx + eyeGap - 8} ${eyeY + 9} Q${cx + eyeGap} ${eyeY + 13} ${cx + eyeGap + 8} ${eyeY + 9}`} />}
      </g>)}

      {/* tóc trước: nhiều lớp + sợi bóng */}
      {female ? (<g>
        {hairStyle === 6 && <circle cx={cx} cy={P.top - 8} r="13" fill={`url(#${uid}h)`} />}
        <path d={`M${cx - P.fw - 6} ${eyeY + (hairStyle === 8 ? 34 : 16)}
          C ${cx - P.fw - 10} ${P.top + 6}, ${cx - 18} ${P.top - 12}, ${cx + 2} ${P.top - 12}
          C ${cx + 24} ${P.top - 12}, ${cx + P.fw + 10} ${P.top + 8}, ${cx + P.fw + 6} ${eyeY + (hairStyle === 8 ? 34 : 16)}
          ${hairStyle % 3 === 0
            ? `Q ${cx + P.fw - 4} ${browY - 2} ${cx + 14} ${browY + 3} Q ${cx + 4} ${browY - 6} ${cx - 2} ${browY + 3} Q ${cx - 14} ${browY - 5} ${cx - P.fw + 4} ${browY + 2}`
            : hairStyle % 3 === 1
              ? `Q ${cx + P.fw - 2} ${P.top + 18} ${cx + 10} ${P.top + 22} Q ${cx - 6} ${P.top + 12} ${cx - P.fw + 2} ${P.top + 26}`
              : `Q ${cx + 18} ${browY - 8} ${cx - 4} ${browY + 2} Q ${cx - 20} ${browY - 4} ${cx - P.fw + 2} ${browY + 4}`}
          Z`} fill={`url(#${uid}h)`} />
        {/* lọn ôm mặt */}
        {([-1, 1] as const).map(s => (
          <path key={s} d={`M${cx + s * (P.fw + 4)} ${P.top + 22} Q${cx + s * (P.fw + 8)} ${eyeY + 30} ${cx + s * (P.fw - 2)} ${longHair ? P.shY + 66 : eyeY + 52}
            Q${cx + s * (P.fw - 9)} ${eyeY + 26} ${cx + s * (P.fw - 5)} ${P.top + 30}Z`} fill={`url(#${uid}h)`} />
        ))}
        {hairStrands(cx - 14, P.top - 4, cx - 30, eyeY + 30, 5, hairL, 1.8, .55)}
        {hairStrands(cx + 16, P.top - 4, cx + 30, eyeY + 30, 5, hairL, 1.6, .4)}
        <path d={`M${cx - 22} ${P.top + 4} Q${cx} ${P.top - 8} ${cx + 24} ${P.top + 6}`} stroke="#ffffff" strokeWidth="4" fill="none" opacity=".22" filter={`url(#${uid}s)`} />
        {child && r(20, 3) !== 0 && (<g fill={cAcc}><circle cx={cx - P.fw - 2} cy={P.top + 16} r="6" /><circle cx={cx + P.fw + 2} cy={P.top + 16} r="6" /></g>)}
      </g>) : (<g>
        <path d={age >= 80 && r(21, 3) !== 0
          ? `M${cx - P.fw - 3} ${eyeY - 2} Q${cx - P.fw - 6} ${P.top + 10} ${cx - 16} ${P.top + 8} Q${cx - 20} ${P.top + 26} ${cx - P.fw + 4} ${eyeY - 8}Z
             M${cx + P.fw + 3} ${eyeY - 2} Q${cx + P.fw + 6} ${P.top + 10} ${cx + 16} ${P.top + 8} Q${cx + 20} ${P.top + 26} ${cx + P.fw - 4} ${eyeY - 8}Z`
          : hairStyle % 4 === 0
            ? `M${cx - P.fw - 4} ${eyeY - 6} L${cx - P.fw - 6} ${P.top + 14} L${cx - 26} ${P.top - 2} L${cx - 18} ${P.top + 10} L${cx - 8} ${P.top - 12} L${cx - 2} ${P.top + 4} L${cx + 8} ${P.top - 14} L${cx + 14} ${P.top + 2} L${cx + 26} ${P.top - 6} L${cx + P.fw + 6} ${P.top + 16} L${cx + P.fw + 4} ${eyeY - 6}
               Q ${cx + 18} ${browY - 10} ${cx + 4} ${browY - 2} Q ${cx - 8} ${browY - 14} ${cx - 18} ${browY - 4} Q ${cx - 28} ${browY - 10} ${cx - P.fw - 4} ${eyeY - 6} Z`
            : hairStyle % 4 === 1
              ? `M${cx - P.fw - 4} ${eyeY - 4} C ${cx - P.fw - 8} ${P.top - 6}, ${cx - 10} ${P.top - 16}, ${cx + 8} ${P.top - 13}
                 C ${cx + 30} ${P.top - 10}, ${cx + P.fw + 7} ${P.top + 10}, ${cx + P.fw + 3} ${eyeY - 4}
                 Q ${cx + 20} ${browY - 16} ${cx - 2} ${browY - 8} Q ${cx - 22} ${browY - 2} ${cx - P.fw - 4} ${eyeY - 4} Z`
              : hairStyle % 4 === 2
                ? `M${cx - P.fw - 3} ${eyeY - 10} C ${cx - P.fw} ${P.top - 8}, ${cx + P.fw} ${P.top - 8}, ${cx + P.fw + 3} ${eyeY - 10}
                   Q ${cx + 16} ${P.top + 16} ${cx} ${P.top + 18} Q ${cx - 16} ${P.top + 16} ${cx - P.fw - 3} ${eyeY - 10} Z`
                : `M${cx - P.fw - 5} ${eyeY + 2} C ${cx - P.fw - 8} ${P.top - 8}, ${cx + P.fw + 8} ${P.top - 8}, ${cx + P.fw + 5} ${eyeY + 2}
                   Q ${cx + 14} ${browY - 4} ${cx + 2} ${browY + 2} Q ${cx - 14} ${browY - 6} ${cx - P.fw - 5} ${eyeY + 2} Z`}
          fill={`url(#${uid}h)`} />
        {/* two-block: hai bên cắt gọn, đỉnh nhiều lớp sợi */}
        <path d={`M${cx - P.fw - 3} ${eyeY - 4} L${cx - P.fw + 3} ${eyeY - 16} L${cx - P.fw + 5} ${eyeY + 8} Q${cx - P.fw} ${eyeY + 12} ${cx - P.fw - 3} ${eyeY + 6}Z
                  M${cx + P.fw + 3} ${eyeY - 4} L${cx + P.fw - 3} ${eyeY - 16} L${cx + P.fw - 5} ${eyeY + 8} Q${cx + P.fw} ${eyeY + 12} ${cx + P.fw + 3} ${eyeY + 6}Z`}
          fill={hairD} opacity=".82" />
        {hairStrands(cx, P.top - 8, cx + 6, browY - 6, 7, hairL, 1.8, .5)}
        <path d={`M${cx - 20} ${P.top + 2} Q${cx + 2} ${P.top - 10} ${cx + 22} ${P.top + 4}`} stroke="#ffffff" strokeWidth="4" fill="none" opacity=".2" filter={`url(#${uid}s)`} />
        {age >= 30 && age < 70 && r(22, 4) === 0 && (
          <path d={`M${cx - 16} ${lipY + 10} Q${cx} ${P.chin + 8} ${cx + 16} ${lipY + 10} Q${cx + 10} ${P.chin - 2} ${cx} ${P.chin} Q${cx - 10} ${P.chin - 2} ${cx - 16} ${lipY + 10}Z`}
            fill={hairD} opacity=".72" />
        )}
      </g>)}

      {(a.glasses || age >= 66) && (
        <g stroke="#2c2620" strokeWidth="2.2" fill="#ffffff14">
          <rect x={cx - eyeGap - 12} y={eyeY - 10} width="24" height="19" rx="7" />
          <rect x={cx + eyeGap - 12} y={eyeY - 10} width="24" height="19" rx="7" />
          <path d={`M${cx - eyeGap + 12} ${eyeY - 4} Q${cx} ${eyeY - 8} ${cx + eyeGap - 12} ${eyeY - 4}`} fill="none" />
          <path d={`M${cx - eyeGap - 12} ${eyeY - 5} L${cx - P.fw - 2} ${eyeY - 8} M${cx + eyeGap + 12} ${eyeY - 5} L${cx + P.fw + 2} ${eyeY - 8}`} fill="none" />
        </g>
      )}
      </g>
    </svg>
  );
}
