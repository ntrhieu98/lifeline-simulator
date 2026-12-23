import { costOf } from "./difficulty";
import { log } from "./log";
import { applyFx } from "./stats";
import type { Game, Npc } from "./types";

export const pastimes = {
  music: ["Âm nhạc", "Sân phố", "rooftop-sunset", 6, 5, "Tập một đoạn nhạc", "Biểu diễn đường phố", "Một người qua đường dừng lại, gõ nhịp lên tay lái."],
  sport: ["Thể thao", "Sân bóng", "stadium-match", 6, 0, "Tập cùng đội", "Thi đấu giao hữu", "Tiếng còi vừa dứt, cả đội ùa vào ôm nhau."],
  cook: ["Nấu ăn", "Bếp nhà", "home-morning-cooking", 10, 12, "Thử công thức", "Mở bàn ăn chung", "Đĩa cuối cùng sạch trơn. Có người xin bạn ghi lại công thức."],
  photo: ["Nhiếp ảnh", "Phố cũ", "rainy-cafe-street", 10, 8, "Săn khoảnh khắc", "Triển lãm ảnh", "Khách xem ảnh nhận ra góc phố trước khi đọc chú thích."],
  trip: ["Du lịch", "Nhà ga", "train-arrival", 18, 32, "Đi ngoại thành", "Dẫn chuyến trải nghiệm", "Bạn dẫn mọi người xuống ở một ga nhỏ, nơi có phiên chợ sớm."],
  garden: ["Làm vườn", "Góc xanh", "garden-birthday", 6, 4, "Chăm cây", "Thu hoạch và chia hạt", "Những hạt giống từ chậu cây đầu tiên đã sang nhà hàng xóm."],
  games: ["Chơi game", "Phòng trò chơi", "arcade-racing", 10, 6, "Luyện phản xạ", "Thi đấu giải phố", "Khán giả vỗ tay khi bạn cán đích ở vòng cuối."],
} as const;
export type Hobby = keyof typeof pastimes;
export const hobbyIds = Object.keys(pastimes) as Hobby[];
type Scene = { day: number; hour: number; skin: string; hair: string; companion?: string };
export type Snapshot = {
  scene?: Scene;
  hobby: Hobby; generation: number; author: string; city: string; year: number; age: number; story: string; shared: boolean;
};
export const canJoin = (n: Npc) => !n.deceasedYear && !n.ex && !n.blocked && n.age >= 18 && n.trust >= 40;

function restoreScene(scene?: Scene) {
  if (!scene || !Number.isInteger(scene.day) || scene.day < 0 || scene.day > 364
    || !Number.isInteger(scene.hour) || scene.hour < 0 || scene.hour > 23) return undefined;
  const color = (s: string, fallback: string) => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s) ? s : fallback;
  return {
    day: scene.day, hour: scene.hour, skin: color(scene.skin, "#e8aa78"), hair: color(scene.hair, "#291c24"),
    companion: typeof scene.companion === "string" ? scene.companion.slice(0, 80) : undefined,
  };
}

export function restorePastimes(g: Game) {
  const progress: Partial<Record<Hobby, number>> = {};
  for (const id of hobbyIds) {
    const count = g.pastimes?.[id] ?? 0;
    if (Number.isInteger(count) && count > 0 && count <= 4) progress[id] = count;
  }
  g.pastimes = progress;
  g.album = Array.isArray(g.album) ? g.album.filter(p => p && hobbyIds.includes(p.hobby)
    && [p.author, p.city, p.story].every(s => typeof s === "string") && typeof p.shared === "boolean"
    && Number.isInteger(p.year) && Number.isInteger(p.age)).slice(0, 120).map(p => ({
      ...p, scene: restoreScene(p.scene), generation: Number.isSafeInteger(p.generation) && p.generation > 0 ? p.generation : 1,
    })) : [];
}

export function snapshot(g: Game, hobby: Hobby, story: string, city = g.city, companion?: string) {
  const scene = restoreScene({
    day: g.clock?.day ?? 0, hour: g.clock?.hour ?? 8,
    skin: g.appearance.skin, hair: g.appearance.hair, companion,
  });
  const photo = { scene, hobby, generation: g.generation ?? 1, author: g.name, city, age: g.age, year: g.year, story, shared: false };
  const album = [photo, ...(g.album ?? [])];
  if (album.length > 120) {
    const oldestPrivate = album.map(p => p.shared).lastIndexOf(false);
    album.splice(oldestPrivate, 1);
  }
  g.album = album;
}

const localDish: Record<string, string> = {
  "Hà Nội": "Nấu bún thang",
  "TP.HCM": "Làm cơm tấm",
  "Huế": "Làm bánh bèo",
  "Đà Nẵng": "Nấu mì Quảng",
};

export function hobbyPlan(g: Game, id: Hobby) {
  const [, , , age, fee, practice, finale] = pastimes[id];
  const count = g.pastimes?.[id] ?? 0;
  const debut = count === 3;
  const price = g.age < 18 ? 0 : costOf(g, fee * (debut ? 2 : 1));

  const dish = g.country === "VN" && id === "cook" ? localDish[g.city] : undefined;
  const label = debut ? finale : id === "garden" && !count ? "Gieo hạt" : dish ?? practice;
  return { count, debut, age, price, label };
}

export function pursue(g: Game, id: Hobby, companion = "") {
  const { count, debut, age, price, label } = hobbyPlan(g, id);
  if (g.age < age) return { ok: false, msg: `Chưa đủ tuổi. Mở từ ${age} tuổi.` };
  if (g.money < price) return { ok: false, msg: "Không đủ tiền cho buổi này." };
  const friend = g.rels.find(n => n.id === companion && canJoin(n));
  if (companion && (g.age < 18 || !friend)) return { ok: false, msg: "Chưa đủ điều kiện đi cùng nhau." };
  g.pastimes ??= {};
  g.pastimes[id] = Math.min(4, count + 1);
  const fx: Record<string, number> = { moneyExact: -price, happy: 4, stress: -4 };
  if (friend) fx.trust = 3;
  if (debut) fx.fame = 6;
  if (id === "sport") fx.health = 3;
  if (id === "games" || id === "cook") fx.smart = 3;
  applyFx(g, fx, friend);
  const place = pastimes[id][1];
  const detail = debut ? pastimes[id][7] : id === "garden" ? ["Đất vừa ẩm.", "Mầm xanh nhú lên.", "Cây đã ra hoa."][count] : "";
  const msg = `${place} · ${label}${friend ? " cùng " + friend.name : ""}. ${detail ?? ""}`.trim();
  if (debut || !count || friend || id === "photo") snapshot(g, id, msg, g.city, friend?.name);
  log(g, msg, "life");
  return { ok: true, msg };
}

export function tripMemory(g: Game, city: string, story: string, companion: string) {
  const n = g.rels.find(person => person.id === companion && canJoin(person));
  if (companion && (!n || g.age < 18)) return { ok: false, msg: "Chưa đủ điều kiện đi cùng nhau." };
  if (n) applyFx(g, { trust: 4 }, n);
  snapshot(g, "trip", `Du lịch${n ? " cùng " + n.name : ""}. ${story}`, city, n?.name);
  return { ok: true, msg: "Đã lưu ảnh chuyến đi." };
}
