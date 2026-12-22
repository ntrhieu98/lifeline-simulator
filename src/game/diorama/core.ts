// Headless Simulation Core — Pure TypeScript, không React/Three.js/DOM.
// Living Diorama 22–32 tuổi: 1 quý/lượt ≈40 lượt. UI/3D chỉ subscribe state
// và gửi intent (advanceQuarter / choose / buyItem / ...). Stage Director ở
// tầng UI đọc metadata `stage` của storylet để dàn dựng camera/ánh sáng/
// biểu cảm/animation — không code tay từng kịch bản.
import { rng } from "@/game/random";
import { clamp } from "@/game/stats";
import { MOOD_VI, PLATFORMS, ROOMS, SMART_ITEMS } from "./catalog";
import { npcInitiates } from "./npcChat";
import { STORYLETS_D } from "./storylets";
import type { ChoiceD, DioramaState, Fx, Mood, RatingD, StoryletD } from "./types";

export const ageOf = (s: DioramaState) => 22 + Math.floor(s.turn / 4);
export const quarterOf = (s: DioramaState) => (s.turn % 4) + 1;
export const yearOf = (s: DioramaState) => 2026 + Math.floor(s.turn / 4);

export const stageOfLife = (s: DioramaState) =>
  s.turn < 8 ? "Vào đời" : s.turn < 20 ? "Tăng tốc" : s.turn < 32 ? "Dựng xây" : "Chín lại";

export function dominantMood(s: DioramaState): Mood {
  const t = s.stats;
  if (s.flags.includes("heartbroken_recent") && t.happiness < 45) return "Heartbroken";
  if (t.energy < 32 || (t.stress > 78 && t.energy < 45)) return "BurnedOut";
  if (t.stress > 62 || s.money < 400) return "Anxious";
  if (t.energy > 62 && t.happiness > 58 && t.stress < 55) return "Inspired";
  return "Content";
}

export function applyFxD(s: DioramaState, fx: Fx) {
  for (const [k, v] of Object.entries(fx)) {
    if (k === "money") s.money += v;
    else if (k === "career") s.career = Math.max(0, Math.min(6, s.career + v));
    else if (k in s.stats) s.stats[k as keyof DioramaState["stats"]] = clamp(s.stats[k as keyof DioramaState["stats"]] + v);
  }
}

export function newDiorama(seed: number, name: string, rating: RatingD): DioramaState {
  return {
    v: 1, seed, name, turn: 0, money: 7000, career: 1, room: 0, items: [],
    stats: { health: 74, energy: 72, stress: 38, happiness: 62, reputation: 18, cleanliness: 68 },
    npcs: [
      { id: "minh", name: "Minh", role: "Đồng nghiệp cùng đội", age: 24, female: false, personality: "hài hước", rel: 45, trust: 42, attraction: 30, memories: [], account: "@minh.codes", followers: 3200 },
      { id: "an", name: "An", role: "Người ở quán cafe dưới nhà", age: 23, female: true, personality: "dịu dàng", rel: 32, trust: 35, attraction: 58, memories: [], account: "@an.filmphoto", followers: 18400 },
      { id: "lan", name: "Chị Lan", role: "Sếp trực tiếp", age: 31, female: true, personality: "lạnh lùng", rel: 38, trust: 40, attraction: 18, memories: [], account: "@lan.builds", followers: 52000 },
      { id: "khoa", name: "Khoa", role: "Hàng xóm / bạn gym", age: 26, female: false, personality: "táo bạo", rel: 30, trust: 33, attraction: 44, memories: [], account: "@khoa.lifts", followers: 9600 },
    ],
    seen: {}, flags: [], pending: [],
    log: [{ turn: 0, kind: "start", text: "01/01/2026. 22 tuổi, phòng trọ 18 m², một vali và mười năm phía trước." }],
    rating, adultConfirmed: false, dialogue: rating === "adult" ? "adult" : rating === "romance" ? "romance" : "off",
    platforms: {}, inbox: [], snapshots: [], finished: false,
  };
}

export function eligibleD(s: DioramaState, x: StoryletD): boolean {
  if (x.minTurn !== undefined && s.turn < x.minTurn) return false;
  if (x.maxTurn !== undefined && s.turn > x.maxTurn) return false;
  const last = s.seen[x.id];
  if (last !== undefined && (x.once || s.turn - last < (x.cooldown ?? 6))) return false;
  if (x.adult && !(s.rating === "adult" && s.adultConfirmed && ageOf(s) >= 18)) return false; // khóa cứng 18+
  if (x.romance && s.rating === "safe") return false;
  if (x.item && !s.items.includes(x.item)) return false;
  if (x.dirty && s.stats.cleanliness > 42) return false;
  if (x.platform && !Object.values(s.platforms).some(p => p.joined)) return false;
  if (x.memoryTag && !s.npcs.some(n => n.memories.some(m => m.tag === x.memoryTag))) return false;
  if (x.minRel && (s.npcs.find(n => n.id === x.minRel![0])?.rel ?? 0) < x.minRel[1]) return false;
  if (x.stage.npc && s.npcs.find(n => n.id === x.stage.npc)?.blocked) return false;
  return true;
}

/** Intent chính: SỐNG TIẾP (+1 Quý). Tính lương/thuê/passive/nền tảng/hệ quả
    trì hoãn, phát tín hiệu foreshadowing, NPC chủ động nhắn, rồi dừng ở storylet. */
export function advanceQuarter(prev: DioramaState): { state: DioramaState; storylet: StoryletD | null; notes: string[] } {
  const s = structuredClone(prev);
  const notes: string[] = [];
  if (s.finished) return { state: s, storylet: null, notes };
  s.turn = Math.min(40, s.turn + 1);
  const r = rng(s.seed * 7919 + s.turn * 104729);
  const salary = 3400 + s.career * 1250;
  const rent = ROOMS[s.room]!.rent;
  s.money += salary - rent - 950;
  notes.push(`Quý ${quarterOf(s)}/${yearOf(s)}: lương +$${salary.toLocaleString()}, thuê ${ROOMS[s.room]!.name} −$${rent.toLocaleString()}, sinh hoạt −$950.`);
  s.stats.cleanliness = clamp(s.stats.cleanliness - (dominantMood(s) === "BurnedOut" ? 20 : 11));
  s.stats.energy = clamp(s.stats.energy + 6); s.stats.stress = clamp(s.stats.stress - 3);
  for (const id of s.items) {
    const it = SMART_ITEMS.find(x => x.id === id);
    if (it) applyFxD(s, it.passive);
  }
  if (s.items.length) notes.push(`Smart items (${s.items.length}) tác động thầm lặng cả quý: ${s.items.map(id => SMART_ITEMS.find(x => x.id === id)?.name).join(", ")}.`);
  // nền tảng số: tăng trưởng, doanh thu sau phí, churn, rủi ro
  for (const [id, p] of Object.entries(s.platforms)) {
    if (!p.joined) continue;
    const def = PLATFORMS.find(x => x.id === id)!;
    const quality = 1 + (s.items.includes("camera") ? 0.5 : 0) + (s.items.includes("pc") ? 0.35 : 0);
    const growth = Math.round((120 + p.followers * 0.06 + p.posts * 90) * quality * (0.5 + r()));
    p.followers = Math.max(0, p.followers + growth - Math.round(p.followers * 0.02));
    p.views += Math.round(p.followers * (2 + r() * 6));
    const gross = def.adult
      ? Math.round(p.followers * 0.012 * p.price + p.posts * 140 * quality) // subscription + PPV/tip/DM
      : Math.round(p.followers * 0.02 * quality + p.posts * 60);
    const net = Math.round(gross * (1 - def.fee / 100) * 0.9); // phí nền tảng + thuế dự phòng
    p.revenue += net; s.money += net; p.posts = 0;
    if (net > 0) notes.push(`${def.name}: +${growth.toLocaleString()} người theo dõi, doanh thu ròng $${net.toLocaleString()} (sau phí ${def.fee}% và thuế).`);
    if (def.adult && !p.anonymous && r() < 0.12) notes.push("Một người quen cũ nhận ra hồ sơ 18+ của bạn. Ẩn danh/chặn vùng/watermark vẫn còn kịp.");
  }
  for (const p of s.pending.filter(x => x.at <= s.turn)) {
    applyFxD(s, p.fx); notes.push(`Hệ quả đến hạn: ${p.text}`);
    s.log.unshift({ turn: s.turn, kind: "delayed", text: p.text });
  }
  s.pending = s.pending.filter(x => x.at > s.turn);
  // foreshadowing 2–3 tín hiệu trước biến cố lớn
  for (const x of STORYLETS_D) {
    if (!x.foreshadow || x.minTurn === undefined || s.seen[x.id] !== undefined) continue;
    const d = x.minTurn - s.turn;
    if (d >= 1 && d <= 3) notes.push(`Tín hiệu: ${x.foreshadow[3 - d] ?? x.foreshadow[0]}`);
  }
  const msg = npcInitiates(s, r);
  if (msg) { s.inbox.unshift(msg); notes.push(`${s.npcs.find(n => n.id === msg.npc)?.name} vừa chủ động nhắn tin.`); }
  const pool = STORYLETS_D.filter(x => eligibleD(s, x));
  const weighted = pool.flatMap(x => Array.from({ length: Math.max(1, Math.round((x.weight ?? 2) * (x.item ? 1.8 : 1))) }, () => x));
  const storylet = (s.turn === 1 ? pool.find(x => x.id === "opening-room") : undefined)
    ?? weighted[Math.floor(r() * weighted.length)] ?? STORYLETS_D.find(x => x.id === "quiet-quarter") ?? null;
  if (storylet) s.seen[storylet.id] = s.turn;
  if (s.turn >= 40) s.finished = true;
  s.log.unshift({ turn: s.turn, kind: "quarter", text: notes[0]! });
  return { state: s, storylet, notes };
}

export function chooseD(prev: DioramaState, x: StoryletD, c: ChoiceD): { state: DioramaState; outcome: string } {
  const s = structuredClone(prev);
  const mood = dominantMood(s);
  if (c.lockMood?.includes(mood)) return { state: s, outcome: `Bạn đang ${MOOD_VI[mood]} — lựa chọn này khóa cho tới khi hồi phục.` };
  applyFxD(s, c.fx);
  let outcome = c.out;
  if (c.rel) { const n = s.npcs.find(y => y.id === c.rel![0]); if (n) { n.rel = clamp(n.rel + c.rel[1]); n.trust = clamp(n.trust + Math.round(c.rel[1] / 2)); } }
  if (c.memory) s.npcs.find(y => y.id === c.memory![0])?.memories.push({ tag: c.memory[1], text: c.memory[2], turn: s.turn });
  if (c.delayed) s.pending.push({ at: s.turn + c.delayed.inTurns, text: c.delayed.text, fx: c.delayed.fx });
  if (c.flag && !s.flags.includes(c.flag)) s.flags.push(c.flag);
  if (c.risk && rng(s.seed + s.turn * 31337 + x.id.length * 97)() < c.risk.p) {
    applyFxD(s, c.risk.fx); outcome += ` ${c.risk.text}`;
    if (c.risk.flag && !s.flags.includes(c.risk.flag)) s.flags.push(c.risk.flag);
  }
  s.log.unshift({ turn: s.turn, kind: x.milestone ? "milestone" : x.adult ? "adult" : "story", text: `${x.title} — ${outcome}` });
  return { state: s, outcome };
}

export function buyItemD(prev: DioramaState, id: string): { state: DioramaState; msg: string } {
  const s = structuredClone(prev); const it = SMART_ITEMS.find(x => x.id === id)!;
  if (s.items.includes(id)) return { state: s, msg: "Đã có trong nhà." };
  if ((it.roomMin ?? 0) > s.room) return { state: s, msg: `Cần nâng cấp nhà trước: ${it.name} không vừa ${ROOMS[s.room]!.name}.` };
  if (s.money < it.price) return { state: s, msg: `Chưa đủ tiền: cần $${it.price.toLocaleString()}.` };
  s.money -= it.price; s.items.push(id);
  s.log.unshift({ turn: s.turn, kind: "item", text: `${it.name} về nhà, đặt ở ${it.anchor}. Mở: ${it.unlocks}.` });
  return { state: s, msg: `${it.name} đã đặt ở ${it.anchor}. Hiệu ứng mỗi quý và storylet mới đã mở.` };
}

export function upgradeRoomD(prev: DioramaState): { state: DioramaState; msg: string } {
  const s = structuredClone(prev);
  if (s.room >= 2) return { state: s, msg: "Đã ở mức nhà cao nhất của slice này." };
  const next = ROOMS[s.room + 1]!;
  if (s.money < (next.cost ?? 0)) return { state: s, msg: `Cần $${(next.cost ?? 0).toLocaleString()} cọc + chuyển nhà cho ${next.name}.` };
  s.money -= next.cost ?? 0; s.room = (s.room + 1) as 1 | 2; s.stats.cleanliness = 85;
  applyFxD(s, { happiness: 12, stress: -6 });
  s.log.unshift({ turn: s.turn, kind: "milestone", text: `Chuyển tới ${next.name}. ${next.desc}` });
  return { state: s, msg: `Đã chuyển tới ${next.name}! Diorama, ánh sáng và storylet nhà cửa thay đổi theo.` };
}

/* ---------- Nền tảng số / creator economy ---------- */
export function joinPlatformD(prev: DioramaState, id: string): { state: DioramaState; msg: string } {
  const s = structuredClone(prev); const def = PLATFORMS.find(x => x.id === id)!;
  if (def.adult && !(s.rating === "adult" && s.adultConfirmed && ageOf(s) >= 18))
    return { state: s, msg: "Nền tảng 18+ khóa cứng: cần bật pack Người lớn, xác nhận đủ 18 và nhân vật ≥18." };
  s.platforms[id] ??= { joined: true, followers: def.adult ? 40 : 220, views: 0, revenue: 0, posts: 0, price: 12, anonymous: true, geoBlock: true, watermark: true };
  s.platforms[id]!.joined = true;
  return { state: s, msg: def.adult
    ? `Đã xác minh tuổi/danh tính trên ${def.name}. Ẩn danh, chặn vùng và watermark đang bật. Đặt giá subscription, PPV, tip, DM trả phí trong giới hạn bạn chọn.`
    : `Đã tạo kênh ${def.name} (${def.kind}).` };
}

export function postPlatformD(prev: DioramaState, id: string): { state: DioramaState; msg: string } {
  const s = structuredClone(prev); const p = s.platforms[id]; const def = PLATFORMS.find(x => x.id === id)!;
  if (!p?.joined) return { state: s, msg: "Chưa có kênh." };
  if (s.stats.energy < 14) return { state: s, msg: "Kiệt sức rồi — lịch đăng không đáng một lần gục." };
  p.posts += 1; applyFxD(s, { energy: -9, stress: 4, reputation: 1 });
  return { state: s, msg: def.adult
    ? `Đã lên lịch nội dung trả phí trên ${def.name} (thẻ thống kê, không explicit): subscription $${p.price}/tháng, PPV, tip, DM trong giới hạn đồng thuận. Doanh thu tính khi sang quý.`
    : `Đã sản xuất và lên lịch nội dung ${def.name}. Doanh thu/tăng trưởng tính khi sang quý.` };
}
