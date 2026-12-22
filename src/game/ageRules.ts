import { countryOf } from "./lookup";
import type { Game } from "./types";

/* ---- Mốc tuổi giấy tờ/giấy phép theo quốc gia (mô phỏng game, xấp xỉ luật
   thật của các nước lớn; nước khác dùng mốc mặc định phổ biến) ---- */
export interface AgeRules { id: number; passportSolo: number; bank: number; sim: number; moto: number; car: number; work: number; marry: number; vote: number; alcohol: number; tobacco: number; gambling: number; creator: number; note?: string }
const RULE_DEFAULT: AgeRules = { id: 16, passportSolo: 18, bank: 18, sim: 16, moto: 18, car: 18, work: 15, marry: 18, vote: 18, alcohol: 18, tobacco: 18, gambling: 18, creator: 18 };

const AGE_RULES: Record<string, Partial<AgeRules>> = {
  VN: { id: 14, passportSolo: 14, bank: 15, sim: 14, work: 15, gambling: 21, note: "Việt Nam: thẻ căn cước từ 14, tài khoản từ 15, kết hôn nữ 18 / nam 20" },
  US: { id: 16, passportSolo: 16, sim: 18, moto: 16, car: 16, work: 14, alcohol: 21, tobacco: 21, gambling: 21, note: "Mỹ: lái xe 16, rượu/thuốc/casino 21" },
  JP: { id: 15, sim: 18, moto: 16, work: 15, alcohol: 20, tobacco: 20, gambling: 20, note: "Nhật: xe máy 16, rượu/thuốc 20" },
  DE: { id: 16, moto: 16, alcohol: 16, note: "Đức: bia/vang 16, rượu mạnh 18, lái ô tô 18" },
  FR: { id: 16, moto: 16 }, GB: { id: 16, car: 17, bank: 16 }, AT: { vote: 16, moto: 15 },
  KR: { id: 17, moto: 16, alcohol: 19, tobacco: 19 }, CN: { id: 16, work: 16, marry: 20 },
  IN: { moto: 16, alcohol: 21, marry: 18 }, BR: { id: 16, vote: 16, work: 14 },
  AU: { car: 17, work: 14 }, CA: { car: 16, moto: 16, alcohol: 19, tobacco: 19 },
  SE: { moto: 15, alcohol: 18 }, TH: { id: 7, moto: 15, alcohol: 20 }, SG: { id: 15, alcohol: 18 },
  PH: { moto: 17, car: 17 }, ID: { id: 17 }, MY: { id: 12, moto: 16 }, MX: { work: 15 },
};

export const ageRulesOf = (code: string, female = true): AgeRules => {
  const r = { ...RULE_DEFAULT, ...(AGE_RULES[code] ?? {}) };
  if (code === "VN") r.marry = female ? 18 : 20; // luật Việt Nam: nữ 18, nam 20
  // Sàn cứng của game, không quốc gia nào hạ thấp (Đức bia 16 ngoài đời
  // vẫn là 18 trong game); nước cao hơn thì giữ số cao hơn (Mỹ 21…).
  for (const k of ["alcohol", "tobacco", "gambling", "marry", "creator"] as const) r[k] = Math.max(18, r[k]);
  return r;
};

/* ================= LUẬT VÒNG ĐỜI — một cửa duy nhất =================
   Ba lớp cổng: phát triển (sơ sinh chưa biết đi/nói/đọc) → pháp lý theo
   quốc gia (sàn cứng 18 cho sex/kết hôn/con/rượu/thuốc/casino/creator,
   không nước nào hạ thấp) → ngữ cảnh (giám hộ, giấy tờ, tiền, đồng thuận).
   UI hỏi `ageBlock()` trước khi hiện nút; `sanitizeLife()` chạy sau MỌI
   thay đổi trạng thái (load save cũ, import, revert, pack, hành động) nên
   không đường nào lách được: 0 tuổi không trường lớp/tiền/điện thoại/nghề/
   dating, trẻ em không vay/kết hôn/có con, giấy tờ không cấp trước tuổi. */
export type LifeAction = "school" | "preschool" | "phone" | "social" | "money" | "bank" | "credit"
  | "work" | "fulltime" | "drive-moto" | "drive-car" | "dating" | "sex" | "marry" | "child"
  | "alcohol" | "gambling" | "invest" | "property" | "travel-solo" | "creator" | "shopping" | "vote";

export const lifeStageOf = (age: number) =>
  age < 1 ? "Sơ sinh" : age < 2 ? "Nhũ nhi" : age < 3 ? "Chập chững" : age < 6 ? "Mầm non"
  : age < 11 ? "Tiểu học" : age < 15 ? "THCS" : age < 18 ? "THPT" : age < 25 ? "Trưởng thành trẻ"
  : age < 40 ? "Trưởng thành" : age < 60 ? "Trung niên" : "Cao tuổi";

/** Tuổi tối thiểu của một quyền tại quốc gia cư trú (đã gồm sàn cứng). */
export function minAgeFor(g: Game, a: LifeAction): number {
  const r = ageRulesOf(g.country, g.female);
  return ({ preschool: 3, school: 6, phone: 10, social: 13, money: 6, bank: r.bank, credit: 18,
    work: r.work, fulltime: 18, "drive-moto": r.moto, "drive-car": r.car, dating: 18, sex: 18,
    marry: r.marry, child: 18, alcohol: r.alcohol, gambling: r.gambling, invest: 18,
    property: 18, "travel-solo": 18, creator: 18, shopping: 6, vote: r.vote } as Record<LifeAction, number>)[a];
}

const ACTION_LABEL: Record<LifeAction, string> = { preschool: "Đi mầm non", school: "Đi học trường lớp",
  phone: "Điện thoại riêng", social: "Mạng xã hội", money: "Tiền riêng", bank: "Tài khoản ngân hàng",
  credit: "Vay / thẻ tín dụng", work: "Làm việc kiếm tiền", fulltime: "Nghề toàn thời gian",
  "drive-moto": "Lái xe máy", "drive-car": "Lái ô tô", dating: "Hẹn hò người lớn", sex: "Thân mật 18+",
  marry: "Kết hôn", child: "Có con", alcohol: "Rượu bia", gambling: "Casino / cờ bạc",
  invest: "Đầu tư chứng khoán", property: "Đứng tên bất động sản", "travel-solo": "Du lịch một mình",
  creator: "Creator 18+", shopping: "Tự mua sắm", vote: "Bầu cử" };

/** null = được làm; ngược lại là lý do cụ thể + năm đủ điều kiện. */
export function ageBlock(g: Game, a: LifeAction): string | null {
  const min = minAgeFor(g, a);
  if (g.age >= min) return null;
  const who = g.age < 3 ? "Đời sống lúc này là ăn, ngủ, khám sức khỏe và vòng tay gia đình — mọi thủ tục do cha mẹ/người giám hộ lo."
    : g.age < 6 ? "Lúc này là mầm non, vui chơi và gia đình quyết định việc lớn."
    : g.age < 18 ? "Việc lớn vẫn cần cha mẹ/người giám hộ; hãy học và lớn lên đã."
    : "Luật nơi bạn sống chưa cho phép ở tuổi này.";
  return `${ACTION_LABEL[a]} mở từ ${min} tuổi tại ${countryOf(g.country).name} (bạn ${g.age} tuổi — ${lifeStageOf(g.age).toLowerCase()}, đủ điều kiện năm ${g.year + min - g.age}). ${who}`;
}

export const DOC_MILESTONES: [keyof AgeRules, string][] = [
  ["id", "CCCD / thẻ căn cước / ID"], ["passportSolo", "Tự đăng ký passport (trước đó cần người giám hộ)"],
  ["bank", "Tài khoản ngân hàng & thẻ riêng"], ["sim", "SIM / hợp đồng viễn thông"],
  ["moto", "Bằng lái xe máy"], ["car", "Bằng lái ô tô"], ["work", "Lao động hợp pháp"],
  ["marry", "Kết hôn"], ["vote", "Bầu cử"], ["alcohol", "Rượu bia"], ["tobacco", "Thuốc lá"],
  ["gambling", "Cờ bạc / casino"], ["creator", "Creator 18+ (pack người lớn)"],
];
