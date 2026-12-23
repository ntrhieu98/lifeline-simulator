import { storyRng } from "@/game/storyPacing";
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

export function pickBeat(g: Game, previous: ReadonlySet<string> = new Set(), rnd = storyRng(g, "beat")): Beat | null {
  const hooks = g.flags.filter(f => f.startsWith("hook:"))
    .filter(f => gameDay(g) >= Number(f.split("@")[1] ?? 0) + 2).map(f => f.slice(5).split("@")[0]!);
  const cb = BEATS.filter(b => b.hookFor && hooks.includes(b.hookFor) && b.when(g));
  if (cb.length && rnd() < 0.75) return cb[Math.floor(rnd() * cb.length)] ?? null;
  // Callback catalog: móc cat-<id> chín sau ≥2 ngày → cảnh hệ quả của đúng ngữ cảnh ấy
  const catHook = hooks.find(x => {
    if (!x.startsWith("cat-")) return false;
    const src = BEATS.find(b => b.id === x.slice(4));
    return !!src && src.when(g) && CATALOG_BEATS.some(e => e[0] === x.slice(4));
  });
  if (catHook && rnd() < 0.7) {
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
  if (dfcHook && rnd() < 0.7) {
    const e = dailyRows.find(x => x[0] === dfcHook.slice(4));
    const src = BEATS.find(b => b.id === dfcHook.slice(4));
    if (e && src && src.when(g)) return { ...src, id: `cb-${e[0]}`, cat: "Hệ quả", hookFor: dfcHook, title: "Dấu vết của ngày ấy",
      body: () => `${e[6]} Không có lựa chọn nào trong đời này biến mất hẳn — chúng chỉ chờ đúng lúc để quay lại.`,
      choices: src.choices.map(c => ({ ...c, hook: undefined })) };
  }
  const today = gameDay(g);
  const seen = new Map(histRaw(g).map(x => { const [id, d] = x.split("@"); return [id!, Number(d ?? 0)] as const; }));
  const recentCats = histOf(g).slice(-3).map(id => BEATS.find(b => b.id === id)?.cat);
  const pool = BEATS.filter(b => !b.hookFor && b.when(g) && today - (seen.get(b.id) ?? -Infinity) > 90);
  const scored = pool.map(b => ({ b, s: rnd()
    + (seen.has(b.id) ? 0 : 1.2)
    + (previous.has(b.id) ? -0.8 : 0)
    + (recentCats.includes(b.cat) ? -0.7 : 0.35)
    + (b.cat === "Hệ quả" ? 0.5 : 0) }));
  scored.sort((a, b) => b.s - a.s);
  return scored[0]?.b ?? null;
}
