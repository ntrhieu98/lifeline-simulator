// Nhịp đời event-driven: mỗi cú nhảy thời gian kết thúc bằng một cảnh có
// hình và lựa chọn đánh đổi — không toast trống, không thời gian chết.
// Chống lặp 10 cảnh gần nhất, phần thưởng qua applyFx (trần ngày + giảm
// dần), một số lựa chọn gieo "móc" để hệ quả quay lại ở cú nhảy sau.
import { ADULT_BEATS } from "@/data/beats/beatsAdult";
import { CATALOG_BEATS, DAILY_BEATS, loadBeatsData, type DailyBeatRow } from "@/data/beats/beatsData";
import { EXTRA_BEATS, EXTRA_BEATS2, EXTRA_BEATS3, EXTRA_BEATS4 } from "@/data/beats/beatsExtra";
import { gameDay } from "@/game/calendar";
import type { Game } from "@/game/types";
import { ARC_BEATS, TODDLER, YOUNG_BEATS } from "./arcBeats";
import { BASE_BEATS } from "./baseBeats";
import { makeCatBeats, makeDaily, nameIn } from "./beatFactories";
import type { Beat } from "./beatTypes";

/** Pool đang dùng; preloadBeats() nhập thêm catalog khi dữ liệu tải xong. */
export const BEATS: Beat[] = [...BASE_BEATS, ...ARC_BEATS, ...YOUNG_BEATS, ...makeDaily([...EXTRA_BEATS, ...EXTRA_BEATS2, ...EXTRA_BEATS3, ...EXTRA_BEATS4, ...ADULT_BEATS] as DailyBeatRow[]), ...TODDLER];

/** Tải 680 beat catalog/đời thường ngoài bundle rồi nhập vào pool một lần.
    Gọi lúc rảnh khi vào game; trước đó pickBeat dùng pool còn lại. */
let beatsMerged = false;

export function preloadBeats(): void {
  if (beatsMerged) return;
  void loadBeatsData().then(ok => {
    if (!ok || beatsMerged) return;
    beatsMerged = true;
    BEATS.push(...makeCatBeats(), ...makeDaily(DAILY_BEATS));
  });
}
export const histRaw = (g: Game) => (g.flags.find(f => f.startsWith("beat-hist:"))?.slice(10).split(",").filter(Boolean) ?? []);
const histOf = (g: Game) => histRaw(g).map(x => x.split("@")[0]!);

export function pickBeat(g: Game): Beat {
  const hooks = g.flags.filter(f => f.startsWith("hook:"))
    .filter(f => gameDay(g) >= Number(f.split("@")[1] ?? 0) + 2).map(f => f.slice(5).split("@")[0]!);
  const cb = BEATS.filter(b => b.hookFor && hooks.includes(b.hookFor) && b.when(g));
  if (cb.length && Math.random() < 0.75) return cb[Math.floor(Math.random() * cb.length)]!;
  // Callback catalog: móc cat-<id> chín sau ≥2 ngày → cảnh hệ quả của đúng ngữ cảnh ấy
  const catHook = hooks.find(x => {
    if (!x.startsWith("cat-")) return false;
    const src = BEATS.find(b => b.id === x.slice(4));
    return !!src && src.when(g) && CATALOG_BEATS.some(e => e[0] === x.slice(4));
  });
  if (catHook && Math.random() < 0.7) {
    const entry = CATALOG_BEATS.find(x => x[0] === catHook.slice(4));
    const src = BEATS.find(b => b.id === catHook.slice(4));
    if (entry && src && src.when(g)) return { ...src, id: `cb-${entry[0]}`, cat: "Hệ quả", hookFor: catHook,
      title: "Chuyện hôm ấy quay lại",
      body: x => `${nameIn(x, entry[4])}. Hạt giống từ "${nameIn(x, entry[1])}" hôm nào giờ mới nảy mầm — đời nhớ những gì bạn làm, kể cả khi bạn đã quên.`,
      choices: src.choices.map(c => ({ ...c, hook: undefined })) };
  }
  const dailyRows = [...DAILY_BEATS, ...EXTRA_BEATS, ...EXTRA_BEATS2, ...EXTRA_BEATS3, ...EXTRA_BEATS4, ...ADULT_BEATS];
  const dfcHook = hooks.find(x => {
    if (!x.startsWith("dfc-")) return false;
    const src = BEATS.find(b => b.id === x.slice(4));
    return !!src && src.when(g) && dailyRows.some(e => e[0] === x.slice(4));
  });
  if (dfcHook && Math.random() < 0.7) {
    const e = dailyRows.find(x => x[0] === dfcHook.slice(4));
    const src = BEATS.find(b => b.id === dfcHook.slice(4));
    if (e && src && src.when(g)) return { ...src, id: `cb-${e[0]}`, cat: "Hệ quả", hookFor: dfcHook, title: "Dấu vết của ngày ấy",
      body: () => `${e[6]} Không có lựa chọn nào trong đời này biến mất hẳn — chúng chỉ chờ đúng lúc để quay lại.`,
      choices: src.choices.map(c => ({ ...c, hook: undefined })) };
  }
  const today = gameDay(g);
  const seen = new Map(histRaw(g).map(x => { const [id, d] = x.split("@"); return [id!, Number(d ?? 0)] as const; }));
  const recentCats = histOf(g).slice(-3).map(id => BEATS.find(b => b.id === id)?.cat);
  let pool = BEATS.filter(b => !b.hookFor && b.when(g));
  // Cửa sổ 90 ngày: không lặp nguyên văn nếu còn cảnh khác
  const fresh = pool.filter(b => !seen.has(b.id) || today - seen.get(b.id)! > 90);
  if (fresh.length >= 4) pool = fresh;
  const scored = pool.map(b => ({ b, s: Math.random()
    + (seen.has(b.id) ? 0 : 1.2)                       // chưa từng thấy: ưu tiên mạnh
    + (recentCats.includes(b.cat) ? -0.7 : 0.35)       // đổi nhóm ngữ cảnh
    + (b.cat === "Hệ quả" ? 0.5 : 0) }));
  scored.sort((a, b) => b.s - a.s);
  return scored[0]?.b ?? BEATS[13]!;
}
