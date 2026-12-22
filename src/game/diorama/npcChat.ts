import { clamp } from "@/game/stats";
import { ageOf, applyFxD } from "./core";
import type { DioramaState } from "./types";

/* ---------- Thoại NPC chủ động (lãng mạn / 18+, đồng thuận, không explicit) ---------- */
const LINES: Record<string, string[]> = {
  "dịu dàng": ["Hôm nay em/anh đi ngang quán cũ. Bàn cửa sổ trống, tự nhiên nhớ bạn.", "Tối nay rảnh không? Em/anh nấu hơi nhiều cho một người.", "Bạn có biết mình cười thế nào khi mệt không? Em/anh thì biết."],
  "táo bạo": ["Đừng giả vờ không thấy em/anh nhìn bạn ở phòng tập.", "Thứ Sáu này. Bạn, tôi, và không nói chuyện công việc. Dám không?", "Ảnh mới của bạn… nguy hiểm đấy."],
  "ngại ngùng": ["À… hôm nay trời đẹp nhỉ. Ý em/anh là, đi dạo không?", "Em/anh viết rồi xóa tin này ba lần rồi đấy.", "Nếu bạn bận thì thôi, thật đấy. Nhưng nếu không bận…"],
  "hài hước": ["Báo cáo: nhớ bạn đạt 73%, vượt ngưỡng an toàn.", "Tôi vừa thắng một vụ cá cược. Phần thưởng là mời bạn ăn tối.", "Thuật toán cứ đề xuất bạn. Tôi đầu hàng."],
  "lạnh lùng": ["Cafe. 18:30. Đừng đến muộn.", "Bạn làm tốt quý này. Tôi không nói câu đó thường đâu.", "Tôi để trống tối thứ Năm. Hiểu sao thì hiểu."],
};

const LINES_ADULT: Record<string, string[]> = {
  "dịu dàng": ["Em/anh vẫn nghĩ về đêm hôm đó. Không vội gì đâu — chỉ là muốn gần bạn nữa, nếu bạn cũng muốn.", "Tối nay ở lại với em/anh nhé? Mình nói rõ giới hạn trước, như mọi lần.", "Sáng mai em/anh muốn thức dậy cạnh bạn và pha cà phê dở tệ của mình."],
  "táo bạo": ["Tôi nhớ tay bạn trên eo tôi. Thứ Sáu này, nhà tôi — chỉ khi bạn thật sự muốn.", "Đừng gửi ảnh kiểu đó rồi giả vờ vô tội. Qua đây, nếu bạn đồng ý.", "Tôi muốn bạn. Rõ ràng vậy thôi. Bạn quyết định nhịp độ."],
  "ngại ngùng": ["Em/anh… muốn hôn bạn nữa. Và có thể hơn thế, nếu bạn thoải mái.", "Đêm qua em/anh mơ thấy bạn. Đừng cười. Kể không?", "Ở lại nhé? Chỉ ôm thôi cũng được, thật đấy."],
  "hài hước": ["Lịch của tôi trống tối nay và gối nhà tôi đang tuyển người nằm cạnh. Ứng tuyển không?", "Cảnh báo: mức nhớ bạn đã vượt giới hạn lãng mạn thông thường.", "Aftercare lần trước: 10/10. Cho phép đặt lịch tập tiếp theo?"],
  "lạnh lùng": ["Tối nay. Nhà tôi. Chỉ khi bạn muốn — tôi không nhắc lại lần hai.", "Bạn biết tôi muốn gì. Câu trả lời là của bạn.", "Đừng đến muộn. Và mang theo thứ cần mang."],
};

export function npcInitiates(s: DioramaState, r: () => number): DioramaState["inbox"][number] | null {
  if (s.dialogue === "off" || s.rating === "safe" || ageOf(s) < 18) return null;
  const adultOk = s.dialogue === "adult" && s.rating === "adult" && s.adultConfirmed;
  const pool = s.npcs.filter(n => !n.blocked && n.age >= 18 && n.rel >= 38 && !(n.boundary && adultOk));
  if (!pool.length || r() < 0.25) return null;
  const n = pool[Math.floor(r() * pool.length)]!;
  const intimate = adultOk && n.rel >= 58 && n.attraction >= 40;
  const bank = (intimate ? LINES_ADULT : LINES)[n.personality]!;
  let text = bank[Math.floor(r() * bank.length)]!;
  const mem = n.memories.at(-1);
  if (mem && r() > 0.45) text += ` (Vẫn nhớ: ${mem.text.toLowerCase()}.)`;
  if (s.inbox.some(m => m.npc === n.id && m.text === text)) text = bank[(bank.indexOf(text) + 1) % bank.length] ?? text;
  return { id: `m${s.turn}-${n.id}-${Math.floor(r() * 999)}`, npc: n.id, text, turn: s.turn };
}

export function replyD(prev: DioramaState, msgId: string, kind: "intimate" | "romance" | "decline" | "boundary" | "later" | "block"): { state: DioramaState; msg: string } {
  const s = structuredClone(prev);
  const m = s.inbox.find(x => x.id === msgId); if (!m) return { state: s, msg: "" };
  const n = s.npcs.find(x => x.id === m.npc)!;
  m.answered = kind;
  if (kind === "block") { n.blocked = true; return { state: s, msg: `Đã chặn và báo cáo ${n.name}. Vượt giới hạn không bao giờ được thưởng.` }; }
  if (kind === "boundary") { n.boundary = true; n.memories.push({ tag: "ranh-gioi", text: "Bạn đã đặt ranh giới rõ ràng và họ tôn trọng", turn: s.turn }); return { state: s, msg: `${n.name}: “Hiểu rồi. Cảm ơn vì đã nói thẳng.” Ranh giới được tôn trọng.` }; }
  if (kind === "decline") { n.rel = clamp(n.rel - 3); n.memories.push({ tag: "tu-choi", text: "Bạn từng từ chối và họ không ép", turn: s.turn }); return { state: s, msg: `${n.name} tôn trọng lời từ chối, không nhắn dồn dập nữa.` }; }
  if (kind === "later") return { state: s, msg: `Hoãn lại. ${n.name}: “Khi nào sẵn sàng thì nhắn tôi.”` };
  if (kind === "intimate") {
    if (!(s.rating === "adult" && s.adultConfirmed && ageOf(s) >= 18 && n.age >= 18)) return { state: s, msg: "Thoại 18+ đang khóa." };
    n.rel = clamp(n.rel + 8); n.attraction = clamp(n.attraction + 7); applyFxD(s, { happiness: 6, stress: -4 });
    return { state: s, msg: `Cuộc trò chuyện thân mật, đồng thuận rõ ràng với ${n.name} — gợi cảm trong lời thoại, tôn trọng giới hạn, và một cái hẹn riêng được chốt.` };
  }
  n.rel = clamp(n.rel + 6); applyFxD(s, { happiness: 5 });
  return { state: s, msg: `Bạn đáp lại lãng mạn. ${n.name} gửi lại một tấm ảnh hoàng hôn và một cái hẹn cafe.` };
}
