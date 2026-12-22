// Catalog Shopping thật (710 mẫu, phân loại ngành → loại → nhóm nhỏ):
// hãng/dòng/năm/phiên bản, giá snapshot tại nguồn (không phải giá live),
// thông số, công dụng, URL nguồn và ngày kiểm tra từng món — chuẩn hóa
// 21–22/12/2026 từ workspace/game-expansion (vehicles 120, electronics-
// fashion 357, home-pets 236; 3 mẫu Swarovski thiếu giá đã loại).
// Dữ liệu nằm ở assets/catalog-real.data (717 KB) và CHỈ tải khi mở
// Shopping — không nằm trong bundle JS chính (trước đây 646 KB source).
import type { ShopItem } from "./lifeData";
import catalogUrl from "@/assets/catalog-real.data";

type Row = [string,string,string,string,string,string,string,string,number,string,string,string,string,number,[string,string][],string,string,string,string];

let cache: ShopItem[] | null = null;
let inflight: Promise<ShopItem[]> | null = null;

/** Nạp catalog thật một lần, cache cho cả phiên; lỗi mạng thì cho thử lại. */
export function loadRealItems(): Promise<ShopItem[]> {
  if (cache) return Promise.resolve(cache);
  inflight ??= (async () => {
    const res = await fetch(catalogUrl);
    if (!res.ok) throw new Error(`Không tải được catalog (${res.status})`);
    const rows = (await res.json()) as Row[];
    if (!Array.isArray(rows) || rows.length < 100) throw new Error("Catalog trống hoặc hỏng");
    cache = rows.map(([id,name,dept,cat,sub,brand,year,icon,price,specs,use,desc,kind,minAge,detail,source,checked,priceNote,sourceDate]) => ({
      id, name, dept, cat, sub, brand, year, icon, price, specs, use, desc, kind, detail, source, checked, priceNote, sourceDate,
      minAge: minAge || undefined,
      fx: (cat === "Thú cưng" ? { happy: 10, stress: -8 }
        : cat === "Trang sức" || cat === "Đồng hồ" || dept === "Thời trang" ? { looks: 3, happy: 3 }
        : dept === "Điện tử" ? { smart: 3, happy: 2 }
        : dept === "Phương tiện" ? { happy: 7, social: 4 }
        : cat === "Gym tại nhà" ? { health: 6, happy: 3 }
        : cat === "Nhạc cụ" ? { happy: 6, smart: 2 } : { happy: 4, stress: -2 }) as Record<string, number>,
    }));
    return cache;
  })().catch(err => { inflight = null; throw err; });
  return inflight;
}
export const realItemsLoaded = () => cache;
