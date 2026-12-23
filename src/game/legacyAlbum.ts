import type { Game } from "./types";
import { livingOf } from "./money";
import { hobbyIds } from "./pastimes";

export const challenges = {
  zero: ["Từ hai bàn tay trắng", "Khởi đầu không tiền, tài sản hay việc làm. Tích lũy đủ ba tháng sinh hoạt", 3],
  artist: ["Nghệ sĩ đường phố", "Biểu diễn sau ba buổi tập nhạc", 4],
  globe: ["Vòng quanh thế giới", "Đặt chân đến năm quốc gia qua bản đồ", 5],
  roots: ["Gia đình năm thế hệ", "Tiếp tục chơi qua năm thế hệ", 5],
  curious: ["Thử đủ bảy môn", "Đạt cột mốc ở cả bảy sở thích", 7],
  kin: ["Chuyện nhà", "Giữ lại sáu ảnh cho gia đình", 6],
} as const;
export type Challenge = keyof typeof challenges;
export const challengeIds = Object.keys(challenges) as Challenge[];

export function progress(g: Game, id: Challenge) {
  const [name, goal, total] = challenges[id];
  const counts = {
    zero: g.flags.includes("zero-start") ? Math.floor(Math.max(0, g.money + (g.bank?.savings ?? 0) - (g.bank?.debt ?? 0)) * 12 / Math.max(1, livingOf(g))) : 0,
    artist: g.pastimes?.music ?? 0,
    globe: new Set(Array.isArray(g.travelLog) ? g.travelLog.map(t => t?.place?.country).filter(Boolean) : []).size,
    roots: g.generation ?? 1,
    curious: hobbyIds.filter(h => g.pastimes?.[h] === 4).length,
    kin: g.album?.filter(p => p.shared).length ?? 0,
  };
  const value = Math.min(total, counts[id]);
  return { name, goal, total, value, done: value === total };
}

export function chooseChallenge(g: Game, id: Challenge) {
  if (id === "zero" && !g.flags.includes("zero-start")) return { ok: false, msg: "Chưa mở khóa. Chọn lúc bắt đầu cuộc đời từ 18 tuổi." };
  if (!challengeIds.includes(id) || g.challenge === id) return { ok: false, msg: "Đã hủy hoặc đã dùng thử thách này." };
  g.challenge = id;
  return { ok: true, msg: "Đang theo đuổi " + challenges[id][0] + "." };
}

export function sharePhoto(g: Game, index: number, story: string, shared = true) {
  const photo = g.album?.[index];
  if (!photo || photo.story !== story || photo.shared === shared) return { ok: false, msg: "Đã hủy hoặc đã dùng ảnh này." };
  if (!shared) {
    photo.shared = false;
    return { ok: true, msg: "Ảnh sẽ chỉ ở trong album đời này." };
  }
  if ((g.album ?? []).filter(p => p.shared).length >= 60) {
    return { ok: false, msg: "Hạn mức 60 ảnh gia đình. Hãy bỏ chọn một ảnh trước." };
  }
  photo.shared = true;
  return { ok: true, msg: "Đã giữ ảnh cho thế hệ sau." };
}

export function restoreLegacy(g: Game) {
  if (!g.challenge || !challengeIds.includes(g.challenge)) g.challenge = null;
  if (!g.generation || !Number.isSafeInteger(g.generation) || g.generation < 1) g.generation = 1;
}
