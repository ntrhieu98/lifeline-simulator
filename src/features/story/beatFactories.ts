import { CATALOG_BEATS, type DailyBeatRow } from "@/data/beats/beatsData";
import type { Game } from "@/game/types";
import { adult, B, buoi, type Beat } from "./beatTypes";

/* ==== Story Director v2 + 360 ngữ cảnh catalog + tuổi thơ/thiếu niên ====
   Novelty: beat đã thấy trong 90 ngày game bị loại khỏi vòng chọn (chỉ
   quay lại khi pool cạn), nhóm vừa xuất hiện bị phạt điểm, callback chín
   được ưu tiên hơn random. NPC trong cảnh là người thật trong danh bạ
   (đúng tên/ký ức), không phải nhân vật bịa mới mỗi lần. */
const relNpc = (g: Game, min = 1) => g.rels.filter(r => !r.ex && !r.blocked && r.age >= 18 && r.stage >= min)
  .sort((a, b) => b.stage - a.stage || b.intimacy - a.intimacy)[0];

const GROUPS: Record<string, { cat: string; img: string; go?: string; goLabel?: string; when: (g: Game) => boolean }> = {
  "REL-DATE1": { cat: "Hẹn hò", img: "cafe", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && !!relNpc(g) },
  "REL-DATE2": { cat: "Hẹn hò", img: "restaurant-date", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && !!relNpc(g, 2) },
  "REL-CASUAL": { cat: "Thân mật", img: "city-night", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && g.rating === "adult" && g.rels.some(r => !r.ex && r.age >= 18 && (r.stage >= 2 || r.oneNight || r.kind === "fwb")) },
  "REL-PARTNER": { cat: "Bạn đời", img: "apartment-living", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && !!relNpc(g, 3) },
  "SOC-FAMILY": { cat: "Gia đình", img: "family-dinner", when: g => g.age >= 13 },
  "CER-WEDDING": { cat: "Hôn lễ", img: "wedding-ceremony", go: "quanhe", goLabel: "Chuẩn bị cưới", when: g => adult(g) && (!!g.wedding || !!g.marriage || g.flags.includes("engaged")) },
  "CER-FUNERAL": { cat: "Tưởng niệm", img: "family-house", when: g => g.age >= 13 },
  "CER-PARTY": { cat: "Đám tiệc", img: "birthday-family", when: g => g.age >= 13 },
  "TRV-CRUISE": { cat: "Du thuyền", img: "villa-pool", go: "thuyen", goLabel: "Mở Du thuyền", when: g => adult(g) && g.money > 3000 },
  "TRV-ISLAND": { cat: "Biển đảo", img: "beach-family", go: "bando", goLabel: "Mở Bản đồ", when: g => adult(g) },
  "SOC-CASINO": { cat: "Đêm", img: "casino", when: g => adult(g) && g.rating === "adult" },
  "CER-FESTIVAL": { cat: "Lễ hội", img: "city-night", when: g => g.age >= 6 },
  "TRV-CITY": { cat: "Du lịch", img: "airport", go: "bando", goLabel: "Mở Bản đồ", when: g => adult(g) },
  "SOC-WORK": { cat: "Sự nghiệp", img: "office-meeting", go: "nghe", goLabel: "Vào Nghề", when: g => adult(g) && !!g.career },
  "SOC-PHONE": { cat: "Điện thoại", img: "cafe", go: "quanhe", goLabel: "Mở Quan hệ", when: g => g.age >= 13 && g.rels.length > 0 },
};

export const STYLES: [string, (n: string) => string, Record<string, number>][][] = [
  [["Ấm áp, để ý cảm xúc của họ trước", n => `${n} nhận ra bạn thật sự để ý. Khoảnh khắc nhỏ ấy thành một sợi dây mới giữa hai người.`, { happy: 5, social: 4 }],
   ["Hài hước, biến nó thành chuyện cười chung", n => `Cả hai cười tới mức người xung quanh cũng cười theo. ${n} nói: "Ở cạnh bạn không bao giờ nhàm."`, { happy: 6, social: 3 }],
   ["Thẳng thắn nói điều mình nghĩ", n => `Sự thẳng thắn làm ${n} bất ngờ một nhịp, rồi gật đầu: "Vậy mới là bạn."`, { social: 4, smart: 3, stress: 2 }]],
  [["Chủ động nhận phần khó về mình", n => `Bạn không nói nhiều, chỉ làm. ${n} nhớ điều đó lâu hơn mọi lời hay.`, { social: 5, happy: 4, stress: 3 }],
   ["Chia việc, cùng xử lý", _n => `Hai người phối hợp ăn ý lạ thường. Hóa ra đây là một đội tốt.`, { social: 5, smart: 3 }],
   ["Hoãn lại, hẹn một mốc rõ ràng", n => `Chưa giải quyết hôm nay, nhưng có ngày giờ cụ thể. ${n} tôn trọng sự rõ ràng ấy.`, { stress: -3, smart: 3 }]],
  [["Biến nó thành kỷ niệm — chụp lại, ghi lại", _n => `Tấm ảnh ấy sau này sẽ được lôi ra đúng lúc cả hai cần nhớ vì sao mình bắt đầu.`, { happy: 6, social: 3 }],
   ["Giữ riêng cho hai người", n => `Không đăng, không kể. ${n} mỉm cười: "Của mình thôi nhé."`, { happy: 5, social: 4 }],
   ["Hỏi ý họ trước khi chia sẻ với ai", n => `Một câu hỏi nhỏ, một điểm tin tưởng lớn. ${n} tự tay chọn tấm đẹp nhất.`, { social: 5, happy: 4 }]],
  [["Chi thêm một chút cho trọn vẹn", _n => `Đáng từng đồng. Có những buổi tối không nên tiết kiệm cảm xúc.`, { happy: 7, money: -220 }],
   ["Đổi sang niềm vui đơn giản, rẻ mà thật", n => `Vỉa hè, gió mát, chuyện không dứt. ${n} nói đây mới là phần hay nhất.`, { happy: 6, money: 60 }],
   ["Để họ chọn, tôn trọng gu của họ", n => `${n} chọn một nơi bạn không bao giờ tự nghĩ tới — và nó tuyệt vời.`, { social: 5, happy: 5 }]],
  [["Nói thật điều đang ngại", n => `Nói ra rồi mới thấy nó nhỏ hơn trong đầu rất nhiều. ${n} ở lại, và gần hơn.`, { social: 5, stress: -4 }],
   ["Đùa nhẹ rồi mới nói thật", _n => `Tiếng cười mở cửa cho câu chuyện thật. Hai người hiểu nhau thêm một lớp.`, { happy: 5, social: 4 }],
   ["Im lặng nghe hết câu chuyện của họ", n => `${n} kể điều chưa kể với ai. Bạn không cắt lời lần nào.`, { social: 6, smart: 3 }]],
  [["Tạo bất ngờ nhỏ đúng sở thích của họ", n => `Mắt ${n} sáng lên: "Sao bạn nhớ được cả chuyện đó?"`, { happy: 6, social: 5, money: -90 }],
   ["Làm đúng điều đã hứa, không phô trương", _n => `Không ồn ào, chỉ nhất quán. Đó là thứ người ta tin.`, { social: 5, smart: 3 }],
   ["Thừa nhận giới hạn, cùng tìm cách khác", n => `Kế hoạch B hóa ra hay hơn kế hoạch A. ${n} thích phiên bản thật của bạn.`, { smart: 4, happy: 4 }]],
  [["Đứng về phía họ trước mọi người", n => `${n} không nói cảm ơn ngay, nhưng bàn tay tìm tay bạn dưới gầm bàn.`, { social: 6, happy: 5, stress: 3 }],
   ["Giữ bình tĩnh, bảo vệ riêng tư của họ", n => `Bạn lái câu chuyện đi chỗ khác khéo léo. ${n} thở phào.`, { social: 5, smart: 4 }],
   ["Kéo họ ra chỗ yên tĩnh hỏi ý", _n => `Hai phút riêng tư giải quyết điều cả buổi ồn ào không giải được.`, { social: 5, happy: 4 }]],
  [["Đáp lại bằng chi tiết chỉ hai người biết", n => `${n} bật cười ngay lập tức. Mật mã riêng của hai người vừa dài thêm một dòng.`, { happy: 6, social: 5 }],
   ["Chuyển sang chủ đề nhẹ, giữ nhịp vui", _n => `Buổi tối trôi êm. Không phải khoảnh khắc nào cũng cần đào sâu.`, { happy: 5, stress: -3 }],
   ["Hỏi thẳng điều họ thật sự muốn", n => `Câu trả lời của ${n} rõ ràng hơn bạn tưởng. Giờ thì không ai phải đoán.`, { smart: 4, social: 4, stress: 2 }]],
  [["Dốc lòng cho khoảnh khắc này", n => `Bạn tắt điện thoại. ${n} nhận ra ngay — và buổi tối đổi màu từ đó.`, { happy: 7, social: 4 }],
   ["Ghi lại để sau này kể cho con cháu", _n => `"Ngày xưa ở thành phố này…" Câu chuyện của hai người vừa có thêm một chương.`, { happy: 5, smart: 3 }],
   ["Chậm lại, tận hưởng không vội", n => `Chậm mà sâu. ${n} nói khẽ: "Cứ thế này thôi."`, { happy: 6, stress: -5 }]],
  [["Nhận lời thách, chơi hết mình", n => `Thắng thua không quan trọng bằng cách ${n} nhìn bạn lúc bạn cố hết sức.`, { happy: 6, health: 3, social: 4 }],
   ["Thương lượng một kèo công bằng hơn", n => `${n} nheo mắt: "Khôn đấy." Kèo mới vui gấp đôi.`, { smart: 5, happy: 4 }],
   ["Nhường một bước, giữ hòa khí", _n => `Bạn thua một ván nhỏ và thắng một người.`, { social: 5, happy: 4 }]],
];

export const nameIn = (g: Game, s: string) => {
  const n = relNpc(g) ?? g.rels.find(r => !r.ex && !r.blocked);
  return s.replaceAll("NPC", n?.name ?? "người ấy");
};

export const makeCatBeats = (): Beat[] => CATALOG_BEATS.map(([id, hook, uniq, cons], i) => {
  const grp = GROUPS[id.replace(/-\d+$/, "")]!;
  const style = STYLES[i % STYLES.length]!;
  return B(id, grp.img, grp.cat, hook.split(",")[0]!.replaceAll("NPC", "Người ấy"), grp.when,
    g => {
      const n = relNpc(g) ?? g.rels.find(r => !r.ex && !r.blocked);
      const mem = n?.lastMemory ? ` ${n.name} vẫn nhớ ${n.lastMemory}.` : "";
      const mood = n?.mood ? ` Hôm nay họ ${n.mood.toLowerCase()}.` : "";
      return `${g.city}, buổi ${buoi(g)}. ${nameIn(g, hook)}.${mood}${mem} Một khoảnh khắc nhỏ — nhưng đời người được dệt bằng đúng những khoảnh khắc như thế này, và cách bạn đáp lại sẽ được nhớ.`;
    },
    uniq.map((t, k) => ({
      t: t.replaceAll("NPC", "họ"),
      out: (g: Game) => `${style[k % style.length]![1](nameIn(g, "NPC"))} ${nameIn(g, cons)}.`,
      fx: style[k % style.length]![2],
      ...(k === 0 ? { hook: `cat-${id}` } : {}),
      ...(k === 0 && grp.go ? { go: grp.go, goLabel: grp.goLabel } : {}),
    })));
});

/** Effect gắn đúng nội dung lựa chọn (không xoay vòng): đọc chữ của lựa
    chọn + kết quả để cộng đúng trục — học thì trí tuệ, giúp người thì xã
    hội, nghỉ thì stress giảm, chi tiền thì tiền giảm thật. */
const fxFor = (t: string, out: string): Record<string, number> => {
  const s = `${t} ${out}`.toLowerCase();
  const fx: Record<string, number> = { happy: 4 };
  if (/học|đọc|sách|khóa|kỹ năng|tập luyện|nghiên cứu|tính thật|số liệu|chuẩn bị/.test(s)) fx.smart = 4;
  if (/bạn|gia đình|người|họ|nhóm|gặp|gọi điện|nhắn|chia sẻ|giúp|xin lỗi|cảm ơn|nghe/.test(s)) fx.social = 4;
  if (/ngủ|nghỉ|thư giãn|dạo|yên|bình tĩnh|chậm/.test(s)) { fx.stress = -5; fx.health = 3; }
  if (/tập|chạy|vận động|khám|sức khỏe|ăn|nấu/.test(s)) fx.health = (fx.health ?? 0) + 3;
  if (/tiền|mua|chi|vay|tiết kiệm|quỹ|lương|thưởng|bán/.test(s)) fx.money = /tiết kiệm|quỹ|thưởng|bán|tăng lương/.test(s) ? 180 : -140;
  if (/căng|áp lực|về muộn|nửa đêm|gánh|ôm việc|tranh luận|cãi/.test(s)) fx.stress = (fx.stress ?? 0) + 4;
  if (/thẳng|thật lòng|thành thật|nói rõ|đề nghị|đàm phán/.test(s)) fx.fame = 2;
  return fx;
};

export const makeDaily = (rows: DailyBeatRow[]): Beat[] => rows.map(([id, title, body, lo, hi, cs], i) => {
  const p = id[4]!;
  const cat = p === "D" ? "Đời thường" : p === "F" ? "Gia đình" : p === "S" ? "Trường học" : p === "R" ? "Quan hệ" : "Sự nghiệp";
  const img = p === "C" ? "office-meeting" : p === "R" ? "restaurant-date" : p === "S" ? (hi <= 12 ? "primary-school" : hi <= 18 ? "high-school" : "university-library")
    : lo < 3 ? "newborn-nursery" : p === "F" ? "family-dinner" : ["family-house", "apartment-living", "cafe", "park-picnic", "city-night"][i % 5]!;
  return B(id, img, cat, title, g => g.age >= lo && g.age <= hi && ((p !== "C" && p !== "R") || g.age >= 18),
    g => `${body} (${g.city}, ${g.age} tuổi.)`,
    cs.map(([t, out], k) => ({ t, out, fx: fxFor(t, out), ...(k === 0 && i % 3 === 0 ? { hook: `dfc-${id}` } : {}) })));
});
