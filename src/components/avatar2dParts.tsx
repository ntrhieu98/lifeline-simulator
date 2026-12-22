import { AVBG } from "@/art/avbg";
import a0 from "@/assets/ages/ao-da-0.webp";
import a1 from "@/assets/ages/ao-da-1.webp";
import a10 from "@/assets/ages/ao-da-10.webp";
import a102 from "@/assets/ages/ao-da-102.webp";
import a14 from "@/assets/ages/ao-da-14.webp";
import a18 from "@/assets/ages/ao-da-18.webp";
import a25 from "@/assets/ages/ao-da-25.webp";
import a3 from "@/assets/ages/ao-da-3.webp";
import a35 from "@/assets/ages/ao-da-35.webp";
import a45 from "@/assets/ages/ao-da-45.webp";
import a55 from "@/assets/ages/ao-da-55.webp";
import a6 from "@/assets/ages/ao-da-6.webp";
import a65 from "@/assets/ages/ao-da-65.webp";
import a75 from "@/assets/ages/ao-da-75.webp";
import a85 from "@/assets/ages/ao-da-85.webp";
import a95 from "@/assets/ages/ao-da-95.webp";

/** 16 mốc tuổi của preset chuẩn — dùng cả cho lưới nghiệm thu trong game. */
export const PRESET_AGES: [number, string][] = [[0, a0], [1, a1], [3, a3], [6, a6], [10, a10], [14, a14], [18, a18], [25, a25], [35, a35], [45, a45], [55, a55], [65, a65], [75, a75], [85, a85], [95, a95], [102, a102]];
export const presetAgeImage = (age: number) => ([...PRESET_AGES].reverse().find(([a]) => age >= a) ?? PRESET_AGES[0]!)[1];
export const hash = (s: number, k: number) => { let x = ((s | 0) * 2654435761 + k * 40503) >>> 0; x ^= x >> 13; x = (x * 1274126177) >>> 0; return (x ^ (x >> 16)) >>> 0; };

/** Sáng/tối một màu hex theo hệ số — dựng bóng và highlight cho da/tóc/vải. */
export function shade(hex: string, f: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1]!, 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return `#${[c(n >> 16), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("")}`;
}

/* Bảng màu thời trang: [áo khoác/ngoài, áo trong, quần/váy, giày, điểm nhấn] */
export const PALETTES: [string, string, string, string, string][] = [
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

export function Stage({ seed, height, children, bgIx, fill }: { seed: number; height: number; children: React.ReactNode; bgIx?: number; fill?: boolean }) {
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
