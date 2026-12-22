// 680 beat catalog + đời thường (469 KB JSON) nằm ngoài bundle JS chính,
// chỉ tải khi vào game (preload lúc rảnh) — màn menu/tạo nhân vật không
// gánh chúng. Trước khi tải xong, pickBeat dùng các pool còn lại
// (viết tay + extra + toddler + adult, ~300 cảnh) nên không bao giờ trống.
import catalogUrl from "@/assets/beats-catalog.data";
import dailyUrl from "@/assets/beats-daily.data";

export type CatalogBeatRow = [string, string, string[], string, string];
export type DailyBeatRow = [string, string, string, number, number, [string, string][], string];

export const CATALOG_BEATS: CatalogBeatRow[] = [];
export const DAILY_BEATS: DailyBeatRow[] = [];
let loaded = false;
let inflight: Promise<boolean> | null = null;
export const beatsDataLoaded = () => loaded;

/** Nạp một lần cho cả phiên; lỗi mạng thì trả false và cho thử lại sau. */
export function loadBeatsData(): Promise<boolean> {
  if (loaded) return Promise.resolve(true);
  inflight ??= (async () => {
    const [a, b] = await Promise.all([fetch(catalogUrl), fetch(dailyUrl)]);
    if (!a.ok || !b.ok) throw new Error("beats data fetch failed");
    const cat = (await a.json()) as CatalogBeatRow[];
    const daily = (await b.json()) as DailyBeatRow[];
    if (!Array.isArray(cat) || cat.length < 100 || !Array.isArray(daily) || daily.length < 100)
      throw new Error("beats data invalid");
    CATALOG_BEATS.push(...cat);
    DAILY_BEATS.push(...daily);
    loaded = true;
    return true;
  })().catch(() => { inflight = null; return false; });
  return inflight;
}
