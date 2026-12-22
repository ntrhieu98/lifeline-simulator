import { countryOf } from "./lookup";
import type { Difficulty, Game } from "./types";

/** Độ khó: hệ số thật, khó nhưng công bằng — rủi ro lớn luôn có cảnh báo và đường phục hồi. */
export const DIFFICULTIES: Record<Difficulty, { label: string; desc: string; living: number; salary: number; tax: number; price: number; jobBar: number; layoff: number; disease: number; stress: number; relDecay: number; heat: number; actions: number; startMoney: number; trainFail: number; luck: number }> = {
  "de":       { label: "Dễ", desc: "Kể chuyện thư thả: tiền đủ, bệnh nhẹ, cơ hội nhiều", living: .8, salary: 1.12, tax: .06, price: .9, jobBar: -8, layoff: .5, disease: .5, stress: .7, relDecay: .5, heat: .7, actions: 14, startMoney: 1.6, trainFail: .04, luck: .06 },
  "thuong":   { label: "Thường", desc: "Đời thật vừa phải: phải đi làm, tiết kiệm và chăm quan hệ", living: 1.25, salary: .92, tax: .11, price: 1.05, jobBar: 0, layoff: 1, disease: 1, stress: 1, relDecay: 1, heat: 1, actions: 12, startMoney: 1, trainFail: .12, luck: 0 },
  "kho":      { label: "Khó", desc: "Cạnh tranh AI, lạm phát, burnout — sai một ly, trả giá cả năm", living: 1.65, salary: .8, tax: .16, price: 1.22, jobBar: 9, layoff: 1.8, disease: 1.6, stress: 1.35, relDecay: 1.7, heat: 1.35, actions: 10, startMoney: .55, trainFail: .22, luck: -.05 },
  "sinh-ton": { label: "Sinh tồn", desc: "Kinh tế suy thoái, bệnh tật, nợ nần — sống sót đã là thành tích", living: 2.1, salary: .68, tax: .2, price: 1.45, jobBar: 17, layoff: 2.8, disease: 2.0, stress: 1.7, relDecay: 2.4, heat: 1.7, actions: 8, startMoney: .25, trainFail: .32, luck: -.1 },
};

/** Tầng lớp gia đình: con cháu hưởng thật điều kiện nhà mình — giàu hưởng giàu,
    nghèo phải leo, trung lưu ổn nhưng dễ tụt khi biến cố. */
export const WEALTH_CLASSES: { id: string; label: string; w: number; money: number; health: number; smart: number; social: number; desc: string }[] = [
  { id: "rat-ngheo", label: "Rất nghèo", w: 8, money: .05, health: -8, smart: -5, social: -6, desc: "Nhà thuê chật, nợ nóng, không bảo hiểm, trường xa — làm thêm từ sớm" },
  { id: "ngheo", label: "Nghèo", w: 16, money: .18, health: -4, smart: -3, social: -3, desc: "Đủ ăn, thiếu dự phòng; một lần bệnh là chao đảo" },
  { id: "lao-dong", label: "Lao động", w: 24, money: .45, health: -1, smart: 0, social: 0, desc: "Cha mẹ làm công ăn lương, trường công, tiết kiệm từng đồng" },
  { id: "trung-luu-thap", label: "Trung lưu thấp", w: 20, money: .8, health: 1, smart: 2, social: 2, desc: "Ổn định nhưng vay mua nhà/xe, học phí là gánh lớn" },
  { id: "trung-luu", label: "Trung lưu", w: 16, money: 1.4, health: 3, smart: 4, social: 5, desc: "Nhà riêng, học thêm, bảo hiểm, mạng lưới quan hệ vừa đủ" },
  { id: "kha-gia", label: "Khá giả", w: 9, money: 3.2, health: 5, smart: 6, social: 9, desc: "Trường tốt, thiết bị đủ, vốn khởi nghiệp và người giới thiệu việc" },
  { id: "giau", label: "Giàu", w: 5, money: 9, health: 6, smart: 7, social: 14, desc: "Doanh nghiệp/bất động sản gia đình, du học, thừa kế thật" },
  { id: "sieu-giau", label: "Siêu giàu", w: 2, money: 30, health: 7, smart: 8, social: 20, desc: "Gia tộc có tài sản nhiều thế hệ — và kỳ vọng/tranh chấp đi kèm" },
];

export const randomWealthClass = (difficulty?: string) => {
  const pool = WEALTH_CLASSES.map(x => ({ ...x, w: x.w * (difficulty === "sinh-ton" ? (x.money < 1 ? 1.7 : .35) : difficulty === "kho" ? (x.money < 1 ? 1.35 : .6) : difficulty === "de" ? (x.money > 1 ? 1.5 : .7) : 1) }));
  let r = Math.random() * pool.reduce((a, x) => a + x.w, 0);
  for (const x of pool) { r -= x.w; if (r <= 0) return x.id; }
  return "lao-dong";
};
export const diffOf = (g: Game) => DIFFICULTIES[g.difficulty ?? "thuong"];

/** Giá trong game theo độ khó + mức sống quốc gia (một cửa duy nhất). */
export const costOf = (g: Game, usd: number) => Math.round(usd * diffOf(g).price * (0.45 + countryOf(g.country).cost * 0.75) * Math.pow(1.03, Math.max(0, g.year - 2026)));

/** Các hệ số của mức khó đang chọn. */
export type DifficultyRules = ReturnType<typeof diffOf>;
