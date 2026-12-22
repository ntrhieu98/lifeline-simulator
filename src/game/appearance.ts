// Hệ tạo hình nhân vật — tinh thần "nặn mặt" của game 3D tiên hiệp Trung Quốc
// (preset khí chất, tab chi tiết, face code) nhưng toàn bộ dữ liệu/hình khối là nguyên bản.
// Mọi slider ở đây đều nối tới biến dạng mesh / morph ARKit / texture thật trong characterCustom.ts.

export interface FaceParams {
  faceWidth: number; faceLength: number; forehead: number; temples: number;
  cheekbones: number; cheeks: number; jawWidth: number; jawAngle: number;
  chinLength: number; chinWidth: number; chinForward: number;
  eyeSize: number; eyeSpacing: number; eyeHeight: number; eyeSlant: number; eyelid: number; eyeDepth: number;
  browHeight: number; browArch: number; browSpacing: number;
  noseBridge: number; noseWidth: number; noseTip: number; noseLength: number; nostrils: number;
  lipFullness: number; lipWidth: number; mouthHeight: number; mouthCorner: number; philtrum: number;
  ears: number; neckLength: number; neckWidth: number; headSize: number;
}
export interface MakeupParams {
  undertone: string; // "neutral" | "warm" | "cool" | "olive"
  blush: number; blushColor: string; eyeshadow: number; eyeshadowColor: string;
  eyeliner: number; brows: number; browColor: string;
  lipColor: string; lipIntensity: number; lipGloss: number;
  freckles: number; mole: boolean; huadian: string; // "none" | "petal" | "diamond" | "flame" | "moon"
  iris: string;
}
export interface BodyParams { height: number; shoulders: number; chest: number; waist: number; hips: number; limbs: number }

export interface Appearance {
  skin: string; hair: string; hairStyle: string; outfit: string;
  build: number; glasses: boolean;
  /** Bản tạo hình 2.0 — optional để save cũ vẫn mở nguyên trạng. */
  face?: FaceParams; makeup?: MakeupParams; body?: BodyParams;
  hairHighlight?: string; hairLength?: number; hairVolume?: number;
  accessory?: string; // none | hairpin | ribbon | crown | flower | earrings | jade
  outfitColor?: string; preset?: string;
  /** Nền studio trắng phẳng kiểu render game asset (chỉ trong phòng tạo hình). */
  studioWhite?: boolean;
  /** Identity painted đã chọn trong picker (chỉ số PAINTED) — khóa mặt, không random lại. */
  identity?: number;
  /** Ảnh avatar từ pack cộng đồng (data URL nhỏ, tùy chọn). */
  customImage?: string;
  /** Identity photoreal đã khóa (id trong OUTFIT_ART) — cùng mặt mọi màn, 18–54. */
  photo?: string;
  /** Recipe avatar sticker/paper-doll 2D theo lớp (không 3D). */
  sticker?: { face: number; hair: number; outfit: string; palette: number; pattern: number; expression: string; bg: number };
  /** Gene/identity seed khóa cứng vào nhân vật: mọi màn (profile, dating,
      chat, gia phả, outfit, event) dùng đúng seed này — không lệch mặt. */
  gene?: number;
}

const F = (o: Partial<FaceParams> = {}): FaceParams => ({
  faceWidth: 0, faceLength: 0, forehead: 0, temples: 0, cheekbones: 0, cheeks: 0,
  jawWidth: 0, jawAngle: 0, chinLength: 0, chinWidth: 0, chinForward: 0,
  eyeSize: 0, eyeSpacing: 0, eyeHeight: 0, eyeSlant: 0, eyelid: 0, eyeDepth: 0,
  browHeight: 0, browArch: 0, browSpacing: 0,
  noseBridge: 0, noseWidth: 0, noseTip: 0, noseLength: 0, nostrils: 0,
  lipFullness: 0, lipWidth: 0, mouthHeight: 0, mouthCorner: 0, philtrum: 0,
  ears: 0, neckLength: 0, neckWidth: 0, headSize: 0, ...o,
});
export const DEFAULT_FACE = F();
export const DEFAULT_MAKEUP: MakeupParams = {
  undertone: "neutral", blush: 0, blushColor: "#e88a7a", eyeshadow: 0, eyeshadowColor: "#8a5a6e",
  eyeliner: 0, brows: 0, browColor: "#2c1d12", lipColor: "#b84a52", lipIntensity: 0, lipGloss: 0,
  freckles: 0, mole: false, huadian: "none", iris: "",
};
export const DEFAULT_BODY: BodyParams = { height: 0, shoulders: 0, chest: 0, waist: 0, hips: 0, limbs: 0 };
export const faceOf = (a: Appearance): FaceParams => ({ ...DEFAULT_FACE, ...a.face });
export const makeupOf = (a: Appearance): MakeupParams => ({ ...DEFAULT_MAKEUP, ...a.makeup });
export const bodyOf = (a: Appearance): BodyParams => ({ ...DEFAULT_BODY, ...a.body });

export interface FacePreset {
  id: string; name: string; desc: string; face: FaceParams;
  makeup: Partial<MakeupParams>; hair?: string; accessory?: string;
  outfit?: string; body?: BodyParams; skin?: string; hairColor?: string;
  build?: number; studioWhite?: boolean; pose?: string;
}
export const FACE_PRESETS: FacePreset[] = [
  { id: "tien-khi", name: "Tiên khí", desc: "Mặt thon dài, hàm gọn, mắt phượng xếch nhẹ, sống mũi cao",
    face: F({ faceWidth: -38, faceLength: 34, forehead: 18, temples: -20, cheekbones: 26, cheeks: -34, jawWidth: -62, jawAngle: 30, chinLength: 38, chinWidth: -48, chinForward: 22, eyeSize: 22, eyeSpacing: 6, eyeSlant: 58, eyelid: 34, browHeight: 16, browArch: 52, noseBridge: 58, noseWidth: -42, noseTip: 34, noseLength: 20, nostrils: -30, lipFullness: 18, lipWidth: -14, mouthCorner: 18, neckLength: 42, neckWidth: -26, headSize: -8 }),
    makeup: { blush: 34, blushColor: "#eda08e", eyeshadow: 42, eyeshadowColor: "#9a6a7e", eyeliner: 62, brows: 46, lipColor: "#c05a60", lipIntensity: 58, lipGloss: 40, huadian: "petal" },
    hair: "tien-nu", accessory: "hairpin" },
  { id: "diu-dang", name: "Dịu dàng", desc: "Đường nét mềm, má đầy, mắt tròn, môi hồng tự nhiên",
    face: F({ faceWidth: -6, faceLength: -8, forehead: 10, cheekbones: -18, cheeks: 38, jawWidth: -30, jawAngle: -34, chinLength: -6, chinWidth: -12, eyeSize: 40, eyeSlant: -14, eyelid: 22, browHeight: 8, browArch: 10, noseBridge: 12, noseWidth: -12, noseTip: 10, lipFullness: 42, lipWidth: 4, mouthCorner: 30, neckLength: 10 }),
    makeup: { blush: 58, blushColor: "#f0a08a", eyeshadow: 26, eyeshadowColor: "#b98a7a", eyeliner: 34, brows: 30, lipColor: "#d07a76", lipIntensity: 52, lipGloss: 62 },
    hair: "song-dai", accessory: "flower" },
  { id: "lanh-lung", name: "Lạnh lùng", desc: "Gò má rõ, mắt sâu, mày thẳng, cằm sắc — khí chất kiếm khách",
    face: F({ faceWidth: -22, faceLength: 26, forehead: 6, temples: -30, cheekbones: 58, cheeks: -58, jawWidth: -18, jawAngle: 64, chinLength: 26, chinWidth: -20, chinForward: 30, eyeSize: -8, eyeSlant: 42, eyeDepth: 52, eyelid: -18, browHeight: -26, browArch: -30, browSpacing: -18, noseBridge: 66, noseWidth: -30, noseTip: 26, noseLength: 28, lipFullness: -22, lipWidth: 8, mouthCorner: -26, neckLength: 24 }),
    makeup: { blush: 10, eyeshadow: 34, eyeshadowColor: "#5a5566", eyeliner: 72, brows: 66, browColor: "#17130f", lipColor: "#9a4a50", lipIntensity: 44, lipGloss: 8 },
    hair: "nua-bui", accessory: "jade" },
  { id: "sac-sao", name: "Sắc sảo", desc: "Mắt xếch, mày cong cao, môi đậm — vẻ đẹp yêu kiều nguy hiểm",
    face: F({ faceWidth: -30, faceLength: 18, cheekbones: 66, cheeks: -44, jawWidth: -52, jawAngle: 52, chinLength: 30, chinWidth: -38, eyeSize: 26, eyeSpacing: -6, eyeSlant: 82, eyelid: 44, browHeight: 24, browArch: 78, noseBridge: 52, noseWidth: -36, noseTip: 40, lipFullness: 62, lipWidth: 12, mouthCorner: 36, philtrum: 30, neckLength: 30, neckWidth: -18 }),
    makeup: { blush: 46, blushColor: "#e07a72", eyeshadow: 68, eyeshadowColor: "#7a3b52", eyeliner: 92, brows: 70, lipColor: "#a51f2e", lipIntensity: 86, lipGloss: 55, mole: true, huadian: "flame" },
    hair: "tien-nu", accessory: "crown" },
  { id: "tre-trung", name: "Trẻ trung", desc: "Mặt ngắn tròn, mắt to, mũi nhỏ, má phúng phính",
    face: F({ faceWidth: 14, faceLength: -34, forehead: 30, cheekbones: -26, cheeks: 62, jawWidth: -22, jawAngle: -52, chinLength: -30, chinWidth: 6, eyeSize: 72, eyeSpacing: 10, eyeHeight: -12, eyeSlant: -8, eyelid: 38, browHeight: 20, browArch: 16, noseBridge: -18, noseWidth: -20, noseTip: 22, noseLength: -34, lipFullness: 48, lipWidth: -8, mouthHeight: 10, mouthCorner: 34, headSize: 14, neckLength: -14 }),
    makeup: { blush: 72, blushColor: "#f2a48e", eyeshadow: 30, eyeshadowColor: "#c98a7a", eyeliner: 48, brows: 34, lipColor: "#e07a72", lipIntensity: 62, lipGloss: 80, freckles: 26 },
    hair: "bui-doi", accessory: "ribbon" },
  { id: "truong-thanh", name: "Trưởng thành", desc: "Cấu trúc xương rõ, thần thái điềm đạm từng trải",
    face: F({ faceWidth: 4, faceLength: 20, forehead: 14, temples: -12, cheekbones: 38, cheeks: -28, jawWidth: 16, jawAngle: 44, chinLength: 18, chinWidth: 10, chinForward: 26, eyeSize: -4, eyeDepth: 34, eyelid: -10, browHeight: -8, browArch: 6, noseBridge: 44, noseWidth: 4, noseLength: 18, lipFullness: -6, lipWidth: 10, neckWidth: 8 }),
    makeup: { blush: 22, eyeshadow: 30, eyeshadowColor: "#6e5a52", eyeliner: 46, brows: 52, lipColor: "#a85a58", lipIntensity: 46, lipGloss: 18 },
    hair: "bui-cao", accessory: "earrings" },
  { id: "nam-tinh", name: "Nam tính", desc: "Hàm vuông, mày rậm thấp, sống mũi thẳng, cổ khỏe",
    face: F({ faceWidth: 26, faceLength: 12, forehead: 20, temples: 10, cheekbones: 34, cheeks: -36, jawWidth: 72, jawAngle: 78, chinLength: 22, chinWidth: 46, chinForward: 38, eyeSize: -14, eyeSpacing: 4, eyeSlant: 12, eyeDepth: 46, eyelid: -30, browHeight: -38, browArch: -42, noseBridge: 62, noseWidth: 18, noseTip: 12, noseLength: 16, nostrils: 14, lipFullness: -18, lipWidth: 14, mouthCorner: -10, neckWidth: 48, neckLength: -6, headSize: 6 }),
    makeup: { brows: 58, browColor: "#17130f", lipIntensity: 6 },
    hair: "slick-back", accessory: "none" },
  { id: "nu-tinh", name: "Nữ tính", desc: "Cằm V-line, mắt hạnh nhân, môi đầy, cổ thon dài",
    face: F({ faceWidth: -34, faceLength: 10, forehead: 22, temples: -14, cheekbones: 20, cheeks: 6, jawWidth: -70, jawAngle: -6, chinLength: 34, chinWidth: -56, chinForward: 14, eyeSize: 52, eyeSpacing: 2, eyeSlant: 34, eyelid: 52, browHeight: 18, browArch: 44, noseBridge: 40, noseWidth: -40, noseTip: 36, noseLength: -6, nostrils: -28, lipFullness: 68, lipWidth: 2, mouthCorner: 28, philtrum: 24, neckLength: 46, neckWidth: -30, headSize: -6 }),
    makeup: { blush: 62, blushColor: "#eea08c", eyeshadow: 54, eyeshadowColor: "#a06a7a", eyeliner: 78, brows: 48, lipColor: "#c94f5e", lipIntensity: 76, lipGloss: 72 },
    hair: "song-dai", accessory: "earrings" },
  { id: "kiem-khach", name: "Kiếm khách", desc: "Nam hiệp: mày kiếm, mắt sáng, tóc búi đỉnh đầu",
    face: F({ faceWidth: -8, faceLength: 28, forehead: 16, temples: -18, cheekbones: 42, cheeks: -42, jawWidth: 22, jawAngle: 66, chinLength: 28, chinWidth: -2, chinForward: 30, eyeSize: 8, eyeSlant: 46, eyeDepth: 30, browHeight: -20, browArch: 18, browSpacing: -14, noseBridge: 72, noseWidth: -18, noseTip: 24, noseLength: 24, lipFullness: -8, lipWidth: 10, mouthCorner: -14, neckLength: 26, neckWidth: 10 }),
    makeup: { brows: 72, browColor: "#17130f", eyeliner: 26, lipColor: "#a86a62", lipIntensity: 18 },
    hair: "topknot", accessory: "jade" },
  { id: "idol-nu", name: "Idol Đông Á · Nữ", desc: "Chuẩn figure cao cấp: mặt nhỏ dịu, da mịn bóng nhẹ, mắt hạnh nhân, tóc dài gợn sóng, váy chiffon hoa",
    face: F({ faceWidth: -42, faceLength: 6, forehead: 26, temples: -16, cheekbones: 8, cheeks: 18, jawWidth: -72, jawAngle: -18, chinLength: 22, chinWidth: -58, chinForward: 10, eyeSize: 58, eyeSpacing: 0, eyeSlant: 22, eyelid: 58, eyeDepth: -8, browHeight: 14, browArch: 30, noseBridge: 34, noseWidth: -44, noseTip: 38, noseLength: -14, nostrils: -34, lipFullness: 64, lipWidth: -4, mouthCorner: 34, philtrum: 20, neckLength: 52, neckWidth: -34, headSize: -16 }),
    makeup: { blush: 56, blushColor: "#f0a08e", eyeshadow: 46, eyeshadowColor: "#a97a72", eyeliner: 74, brows: 42, browColor: "#3a2a1e", lipColor: "#d05a62", lipIntensity: 72, lipGloss: 88 },
    hair: "song-dai", accessory: "earrings", outfit: "vay-hoa", skin: "#f3d3b3", hairColor: "#241812",
    body: { height: 26, shoulders: -26, chest: 8, waist: -52, hips: 12, limbs: 34 } },
  { id: "ca-si", name: "Ca sĩ sân khấu", desc: "Idol biểu diễn: mặt sáng, má hồng, môi bóng, váy vàng bèo nhún — thử cùng chuyển động Hát với micro",
    face: F({ faceWidth: -34, faceLength: -2, forehead: 28, cheekbones: 4, cheeks: 34, jawWidth: -64, jawAngle: -26, chinLength: 14, chinWidth: -48, eyeSize: 66, eyeSlant: 14, eyelid: 62, browHeight: 18, browArch: 26, noseBridge: 28, noseWidth: -40, noseTip: 42, noseLength: -20, lipFullness: 70, mouthCorner: 44, neckLength: 44, neckWidth: -30, headSize: -12 }),
    makeup: { blush: 74, blushColor: "#f2a48e", eyeshadow: 58, eyeshadowColor: "#c98a6a", eyeliner: 82, brows: 46, lipColor: "#d94f5e", lipIntensity: 82, lipGloss: 94 },
    hair: "song-dai", accessory: "earrings", outfit: "vay-vang", skin: "#f3d3b3", hairColor: "#7d4f28",
    body: { height: 20, shoulders: -30, chest: 4, waist: -56, hips: 8, limbs: 38 } },
  { id: "idol-nam", name: "Idol Đông Á · Nam", desc: "Thanh mảnh kiểu figure: mặt nhỏ, hàm gọn sắc, mày thẳng, tóc curtain, áo khoác dài trắng",
    face: F({ faceWidth: -30, faceLength: 22, forehead: 20, temples: -20, cheekbones: 30, cheeks: -30, jawWidth: -6, jawAngle: 54, chinLength: 30, chinWidth: -26, chinForward: 24, eyeSize: 26, eyeSlant: 30, eyelid: 36, eyeDepth: 12, browHeight: -6, browArch: 4, browSpacing: -8, noseBridge: 64, noseWidth: -34, noseTip: 30, noseLength: 10, nostrils: -24, lipFullness: 26, lipWidth: 2, mouthCorner: 8, neckLength: 48, neckWidth: -12, headSize: -14 }),
    makeup: { blush: 16, blushColor: "#eda08e", eyeshadow: 18, eyeshadowColor: "#8a7468", eyeliner: 40, brows: 62, browColor: "#241a12", lipColor: "#c06a64", lipIntensity: 42, lipGloss: 55 },
    hair: "curtain", accessory: "earrings", outfit: "ao-khoac-trang", skin: "#f3d3b3", hairColor: "#14100d",
    body: { height: 42, shoulders: 6, chest: -6, waist: -44, hips: -18, limbs: 42 } },
  { id: "nam-chau-a-ao-da", name: "Nam châu Á · Áo da cargo", desc: "Chuẩn render game asset: mặt trẻ, tóc đen textured two-block, áo khoác da đen cropped, thun trắng, cargo charcoal, sneaker chunky — A-pose, studio trắng",
    face: F({ faceWidth: -18, faceLength: 12, forehead: 18, temples: -12, cheekbones: 12, cheeks: -6, jawWidth: -14, jawAngle: 34, chinLength: 18, chinWidth: -18, chinForward: 14, eyeSize: 18, eyeSpacing: 0, eyeSlant: 18, eyelid: 30, eyeDepth: 6, browHeight: -2, browArch: 6, browSpacing: -6, noseBridge: 42, noseWidth: -26, noseTip: 24, noseLength: 2, nostrils: -18, lipFullness: 22, lipWidth: -2, mouthCorner: 4, neckLength: 34, neckWidth: -8, headSize: -6 }),
    makeup: { blush: 8, blushColor: "#eda08e", eyeliner: 22, brows: 55, browColor: "#1d150f", lipColor: "#c06a64", lipIntensity: 26, lipGloss: 30 },
    hair: "two-block", accessory: "none", outfit: "ao-da-cargo", skin: "#eec39e", hairColor: "#14100d",
    build: 0, studioWhite: true, pose: "a-pose",
    body: { height: 30, shoulders: 10, chest: -4, waist: -38, hips: -16, limbs: 30 } },
  { id: "tu-nhien", name: "Tự nhiên", desc: "Giữ nguyên gương mặt gốc của model, không trang điểm",
    face: F(), makeup: {}, accessory: "none" },
];

export interface HairDef { id: string; name: string; group: "Tiên hiệp" | "Dài" | "Buộc & tết" | "Ngắn" | "Nam / unisex"; desc: string }
export const HAIR_CATALOG: HairDef[] = [
  { id: "tien-nu", name: "Tiên nữ tóc bay", group: "Tiên hiệp", desc: "Dài quá eo, hai lọn ôm mặt, đuôi bay nhẹ" },
  { id: "nua-bui", name: "Nửa búi buông dài", group: "Tiên hiệp", desc: "Búi nửa đầu cài trâm, phần còn lại buông dài" },
  { id: "topknot", name: "Búi đỉnh đầu", group: "Tiên hiệp", desc: "Búi cao kiểu kiếm khách, tóc sau buông thẳng" },
  { id: "bui-doi", name: "Búi đôi", group: "Tiên hiệp", desc: "Hai búi hai bên, lọn dài hai vai" },
  { id: "van-may", name: "Vân kế cài trâm", group: "Tiên hiệp", desc: "Búi mây lệch, đuôi tóc dài một bên" },
  { id: "hime", name: "Hime cắt tầng", group: "Tiên hiệp", desc: "Mái bằng, tầng tóc ngang má, dài thẳng" },
  { id: "tet-mot", name: "Tết một bên", group: "Buộc & tết", desc: "Bím tết lệch vai có đuôi buông" },
  { id: "tet-hai", name: "Tết hai bên", group: "Buộc & tết", desc: "Hai bím tết trẻ trung" },
  { id: "duoi-ngua-cao", name: "Đuôi ngựa cao", group: "Buộc & tết", desc: "Buộc cao năng động, đuôi dài" },
  { id: "duoi-ngua-thap", name: "Đuôi ngựa thấp", group: "Buộc & tết", desc: "Buộc thấp dịu dàng" },
  { id: "bui-cao", name: "Búi cao gọn", group: "Buộc & tết", desc: "Búi tròn trên đỉnh, sạch cổ" },
  { id: "bui-thap", name: "Búi thấp", group: "Buộc & tết", desc: "Búi sau gáy thanh lịch" },
  { id: "thang-dai", name: "Dài thẳng", group: "Dài", desc: "Thẳng mượt rẽ ngôi giữa" },
  { id: "song-dai", name: "Dài gợn sóng", group: "Dài", desc: "Sóng lớn bồng bềnh" },
  { id: "xoan-dai", name: "Xoăn dài", group: "Dài", desc: "Lọn xoăn nhỏ dày" },
  { id: "mai-bang", name: "Dài mái bằng", group: "Dài", desc: "Mái bằng ngang mày" },
  { id: "lob", name: "Lob ngang vai", group: "Ngắn", desc: "Bob dài chạm vai, cúp nhẹ" },
  { id: "bob", name: "Bob ngang cằm", group: "Ngắn", desc: "Bob thẳng sắc nét" },
  { id: "pixie", name: "Pixie", group: "Ngắn", desc: "Ngắn ôm đầu, mái lệch" },
  { id: "wolf", name: "Wolf cut", group: "Ngắn", desc: "Tầng xù cá tính" },
  { id: "two-block", name: "Two-block textured", group: "Nam / unisex", desc: "Đỉnh dày nhiều lọn rối có lớp, hai bên cắt sát gọn — kiểu Hàn/Á hiện đại" },
  { id: "curtain", name: "Curtain rẽ ngôi", group: "Nam / unisex", desc: "Mái rẽ hai bên kiểu Hàn" },
  { id: "undercut", name: "Undercut", group: "Nam / unisex", desc: "Hai bên sát, đỉnh dài vuốt" },
  { id: "slick-back", name: "Slick back", group: "Nam / unisex", desc: "Vuốt ngược bóng mượt" },
  { id: "side-part", name: "Rẽ ngôi lệch", group: "Nam / unisex", desc: "Lịch lãm công sở" },
  { id: "messy", name: "Messy rối tự nhiên", group: "Nam / unisex", desc: "Lọn rối có chủ đích" },
  { id: "spiky", name: "Spiky dựng", group: "Nam / unisex", desc: "Đỉnh dựng năng động" },
  { id: "manbun", name: "Man bun", group: "Nam / unisex", desc: "Búi nam sau đầu" },
  { id: "mohawk", name: "Mohawk", group: "Nam / unisex", desc: "Mào giữa đầu" },
  { id: "afro", name: "Afro", group: "Nam / unisex", desc: "Xoăn tròn bồng" },
  { id: "buzz", name: "Cắt sát", group: "Nam / unisex", desc: "Buzz cut gọn gàng" },
];
export const LEGACY_HAIR: Record<string, string> = { short: "side-part", swept: "slick-back", long: "song-dai", bun: "bui-cao" };
export const hairIdOf = (a: Appearance) => LEGACY_HAIR[a.hairStyle] ?? a.hairStyle;

export const HAIR_PALETTE = ["#14100d", "#241812", "#3a2415", "#5a3620", "#7d4f28", "#a9763f", "#cfa15e", "#e6cf9e", "#b9bcc2", "#e8e6e2", "#6e2430", "#a52a34", "#c96a3a", "#3d2a4e", "#5b4a7a", "#27404f", "#2c5a5e", "#c98aa6"];
export const ACCESSORIES = [
  { id: "none", name: "Không" }, { id: "hairpin", name: "Trâm ngọc" }, { id: "ribbon", name: "Ruy băng" },
  { id: "crown", name: "Kim quan" }, { id: "flower", name: "Hoa cài tóc" }, { id: "jade", name: "Ngọc bội trán" },
  { id: "earrings", name: "Khuyên tai" },
];
export const XIANXIA_OUTFITS: { id: string; name: string; main: string; trim: string; sash: string; kind?: "robe" | "gown" | "short" | "coat" | "leather" }[] = [
  { id: "tien-y-trang", name: "Tiên y trắng", main: "#e9e6de", trim: "#b9a06a", sash: "#7a9aa8" },
  { id: "huyen-y", name: "Huyền y kiếm khách", main: "#262a36", trim: "#c8a24a", sash: "#7a2430" },
  { id: "hong-y", name: "Hồng y", main: "#8e2434", trim: "#d8b06a", sash: "#2c1d24" },
  { id: "thanh-y", name: "Thanh y trúc", main: "#33524a", trim: "#d8c9a8", sash: "#c8a24a" },
  { id: "tu-y", name: "Tử y mộng", main: "#4a3a63", trim: "#c9a6d8", sash: "#d8b06a" },
  { id: "han-phuc", name: "Hán phục cách tân", main: "#31506e", trim: "#e8e2d4", sash: "#c96a3a" },
  { id: "vay-hoa", name: "Váy chiffon hoa · figure", main: "#e8e0cc", trim: "#b9a06a", sash: "#7a8a5e", kind: "gown" },
  { id: "vay-vang", name: "Váy vàng bèo nhún · sân khấu", main: "#f2c94c", trim: "#f7dd8a", sash: "#d8a83a", kind: "short" },
  { id: "ao-khoac-trang", name: "Áo khoác dài trắng · idol", main: "#ece8e0", trim: "#c9c2b2", sash: "#23242a", kind: "coat" },
  { id: "ao-da-cargo", name: "Áo da đen cropped + cargo + sneaker chunky", main: "#17181c", trim: "#f4f2ec", sash: "#2c2e33", kind: "leather" },
];

/** Chuyển động theo chuẩn thư viện Mixamo (idle/walk/talk…), dựng lại bằng rig sẵn có. */
export const ANIMATIONS = [
  { id: "idle", name: "Đứng tự nhiên" }, { id: "idle_look_around", name: "Nhìn quanh" },
  { id: "walk", name: "Đi bộ" }, { id: "talk", name: "Nói chuyện" }, { id: "listen", name: "Lắng nghe" },
  { id: "wave", name: "Vẫy tay" }, { id: "sit", name: "Ngồi" }, { id: "phone", name: "Dùng điện thoại" },
  { id: "workout", name: "Tập luyện" }, { id: "dance", name: "Nhảy" }, { id: "shy", name: "Ngượng ngùng" },
  { id: "happy", name: "Vui" }, { id: "sad", name: "Buồn" }, { id: "angry", name: "Tức giận" },
  { id: "photo", name: "Pose chụp ảnh" }, { id: "sword", name: "Tiên hiệp vận khí" },
  { id: "figure", name: "Trưng bày figure" }, { id: "singer", name: "Hát với micro" },
  { id: "a-pose", name: "A-pose trung tính · game asset" },
];

export function randomAppearance(a: Appearance, female: boolean): Appearance {
  const r = (lo: number, hi: number) => Math.round(lo + Math.random() * (hi - lo));
  const pick = <T,>(x: T[]) => x[Math.floor(Math.random() * x.length)] ?? x[0]!;
  const preset = pick(FACE_PRESETS.filter(p => female
    ? ["tien-khi", "diu-dang", "lanh-lung", "sac-sao", "tre-trung", "truong-thanh", "nu-tinh"].includes(p.id)
    : ["lanh-lung", "truong-thanh", "nam-tinh", "kiem-khach", "tien-khi"].includes(p.id)));
  const face = { ...preset.face };
  (Object.keys(face) as (keyof FaceParams)[]).forEach(k => { face[k] = Math.max(-100, Math.min(100, face[k] + r(-18, 18))); });
  const hairs = female
    ? ["tien-nu", "nua-bui", "song-dai", "thang-dai", "bui-doi", "tet-mot", "lob", "bob", "duoi-ngua-cao", "hime", "van-may", "mai-bang"]
    : ["two-block", "topknot", "curtain", "undercut", "slick-back", "side-part", "messy", "manbun", "wolf", "nua-bui", "spiky"];
  return {
    ...a, face, preset: preset.id,
    makeup: { ...DEFAULT_MAKEUP, ...preset.makeup, blush: Math.max(0, (preset.makeup.blush ?? 0) + r(-12, 12)) },
    hairStyle: pick(hairs), hair: pick(HAIR_PALETTE.slice(0, 12)),
    hairHighlight: Math.random() > 0.55 ? pick(HAIR_PALETTE) : "",
    hairLength: r(-20, 35), hairVolume: r(-10, 30),
    accessory: pick(["none", "hairpin", "ribbon", "flower", "jade", "earrings"]),
    body: { height: r(-30, 40), shoulders: r(-20, 30), chest: r(-15, 30), waist: r(-35, 15), hips: r(-10, 30), limbs: r(-15, 25) },
  };
}

/* Face code: chuỗi gọn chia sẻ được, chứa mặt + trang điểm + tóc + cơ thể. */
export function encodeFaceCode(a: Appearance): string {
  const payload = { v: 2, s: a.skin, h: a.hair, hs: hairIdOf(a), hl: a.hairHighlight ?? "", hlen: a.hairLength ?? 0,
    hv: a.hairVolume ?? 0, ac: a.accessory ?? "none", o: a.outfit, sw: a.studioWhite ? 1 : 0, f: faceOf(a), m: makeupOf(a), b: bodyOf(a), p: a.preset ?? "" };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return "MOTDOI-" + btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
export function decodeFaceCode(code: string, a: Appearance): Appearance | null {
  try {
    const raw = code.trim().replace(/^MOTDOI-/, "").replaceAll("-", "+").replaceAll("_", "/");
    const bin = atob(raw + "=".repeat((4 - raw.length % 4) % 4));
    const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))) as Record<string, unknown>;
    if (p.v !== 2 || typeof p.f !== "object") return null;
    const clampFace = { ...DEFAULT_FACE, ...(p.f as FaceParams) };
    (Object.keys(clampFace) as (keyof FaceParams)[]).forEach(k => { clampFace[k] = Math.max(-100, Math.min(100, Number(clampFace[k]) || 0)); });
    return { ...a, skin: String(p.s ?? a.skin), hair: String(p.h ?? a.hair),
      hairStyle: HAIR_CATALOG.some(x => x.id === p.hs) ? String(p.hs) : a.hairStyle,
      hairHighlight: String(p.hl ?? ""), hairLength: Number(p.hlen) || 0, hairVolume: Number(p.hv) || 0,
      accessory: String(p.ac ?? "none"),
      outfit: typeof p.o === "string" && (XIANXIA_OUTFITS.some(x => x.id === p.o) || ["suit","smart","street","creative","minimal","summer"].includes(p.o)) ? p.o : a.outfit,
      studioWhite: p.sw === 1, face: clampFace,
      makeup: { ...DEFAULT_MAKEUP, ...(p.m as MakeupParams) }, body: { ...DEFAULT_BODY, ...(p.b as BodyParams) },
      preset: String(p.p ?? "") };
  } catch { return null; }
}

/* ---------- Ngoại hình theo nguồn gốc / khu vực ----------
   Phổ phân bố rộng có biến thiên vùng miền, KHÔNG phải một khuôn mẫu cho cả
   quốc gia: mỗi lần sinh là một cá nhân khác, nước đa dạng (Mỹ, Brazil, Úc…)
   trộn nhiều nguồn gốc gồm bản địa, nhập cư và thiểu số. Nguồn gốc/di truyền
   quyết định khuôn mặt; đổi quốc gia sống chỉ đổi phong cách. Người chơi vẫn
   custom toàn bộ slider/màu/preset sau đó. */
export interface AncestryProfile {
  id: string; name: string; skins: number[]; hairColors: string[]; iris: string[];
  hairF: string[]; hairM: string[]; face: Partial<FaceParams>; height: [number, number];
  outfits: string[]; style: string;
}
const TONES = ["#f3d3b3", "#eec39e", "#e0ac82", "#c98d64", "#a96b45", "#7d4f30", "#5a3822"];
const DARK_HAIR = ["#14100d", "#14100d", "#241812", "#3a2415"];
export const ANCESTRIES: Record<string, AncestryProfile> = {
  "Đông Á": { id: "east-asia", name: "Đông Á", skins: [0,1,1,2,2,3], hairColors: DARK_HAIR, iris: ["#2c1d12","#3a2415"], hairF: ["thang-dai","song-dai","mai-bang","lob","bui-cao","hime"], hairM: ["curtain","side-part","undercut","messy","slick-back"], face: { cheekbones: 14, noseBridge: -10, eyeSlant: 10, jawWidth: -8, faceWidth: 6 }, height: [-12, 26], outfits: ["smart","minimal","street","suit"], style: "tối giản đô thị, tóc thẳng/gợn nhẹ; lễ hội có trang phục truyền thống cách tân" },
  "Đông Nam Á": { id: "se-asia", name: "Đông Nam Á", skins: [1,2,2,3,3,4], hairColors: DARK_HAIR, iris: ["#241812","#2c1d12"], hairF: ["thang-dai","song-dai","mai-bang","lob","duoi-ngua-cao","tet-mot"], hairM: ["curtain","undercut","side-part","messy","spiky"], face: { cheekbones: 12, noseBridge: -12, noseWidth: 8, lipFullness: 10, eyeSize: 8 }, height: [-22, 16], outfits: ["smart","summer","street","minimal"], style: "vải nhẹ khí hậu nóng, màu tươi; áo dài/batik/sarong cách tân dịp lễ" },
  "Nam Á": { id: "south-asia", name: "Nam Á", skins: [2,3,3,4,4,5], hairColors: DARK_HAIR, iris: ["#1d120b","#2c1d12"], hairF: ["song-dai","xoan-dai","thang-dai","tet-mot","bui-cao"], hairM: ["side-part","slick-back","messy","undercut"], face: { eyeSize: 14, browArch: 12, noseBridge: 6, lipFullness: 12, cheekbones: 6 }, height: [-20, 18], outfits: ["smart","creative","summer","suit"], style: "màu rực, trang sức vàng dịp lễ; sari/kurta cách tân hoặc đồ công sở" },
  "Trung Á": { id: "central-asia", name: "Trung Á", skins: [1,2,2,3], hairColors: [...DARK_HAIR, "#5a3620"], iris: ["#2c1d12","#3a4a3a"], hairF: ["thang-dai","song-dai","tet-mot","lob"], hairM: ["side-part","undercut","slick-back","buzz"], face: { cheekbones: 18, eyeSlant: 8, noseBridge: 2, jawWidth: 4 }, height: [-8, 24], outfits: ["smart","minimal","suit"], style: "lớp áo khí hậu lục địa, họa tiết thảo nguyên dịp lễ" },
  "Tây Á": { id: "west-asia", name: "Tây Á / Trung Đông", skins: [1,2,2,3,3,4], hairColors: [...DARK_HAIR, "#5a3620"], iris: ["#241812","#3a4a3a","#4a3620"], hairF: ["song-dai","xoan-dai","thang-dai","lob","bui-cao"], hairM: ["slick-back","side-part","messy","undercut"], face: { browArch: 16, noseBridge: 14, eyeSize: 12, lipFullness: 10, cheekbones: 8 }, height: [-6, 26], outfits: ["smart","suit","minimal","creative"], style: "kín đáo thanh lịch tùy văn hóa/tôn giáo, khăn và trang phục lễ khi phù hợp" },
  "Bắc Phi": { id: "north-africa", name: "Bắc Phi", skins: [2,3,3,4,4,5], hairColors: DARK_HAIR, iris: ["#241812","#3a4a3a"], hairF: ["xoan-dai","song-dai","bui-cao","lob"], hairM: ["buzz","messy","slick-back","side-part"], face: { browArch: 12, noseBridge: 10, lipFullness: 14, eyeSize: 10 }, height: [-8, 24], outfits: ["smart","summer","creative","suit"], style: "vải nhẹ, thêu và màu đất; trang phục lễ truyền thống" },
  "Tây Phi": { id: "west-africa", name: "Tây Phi", skins: [4,5,5,6,6], hairColors: ["#14100d","#14100d","#241812"], iris: ["#1d120b"], hairF: ["afro","tet-mot","xoan-dai","bui-cao","bob"], hairM: ["buzz","afro","messy","spiky"], face: { lipFullness: 22, noseWidth: 16, cheekbones: 12, jawWidth: 6, eyeSize: 8 }, height: [-6, 34], outfits: ["creative","smart","summer","street"], style: "vải in rực rỡ (ankara), tết tóc/bọc đầu nghệ thuật, đồ đô thị hiện đại" },
  "Đông Phi": { id: "east-africa", name: "Đông Phi", skins: [4,5,5,6], hairColors: ["#14100d","#241812"], iris: ["#1d120b"], hairF: ["afro","tet-mot","bui-cao","xoan-dai"], hairM: ["buzz","afro","messy"], face: { faceLength: 14, cheekbones: 16, lipFullness: 16, noseBridge: 4 }, height: [0, 42], outfits: ["creative","summer","smart"], style: "dáng cao thanh, vải màu, trang sức hạt dịp lễ" },
  "Nam Phi": { id: "southern-africa", name: "Nam Phi", skins: [3,4,5,5,6], hairColors: ["#14100d","#241812"], iris: ["#1d120b","#2c1d12"], hairF: ["afro","tet-mot","bob","xoan-dai"], hairM: ["buzz","afro","messy","side-part"], face: { cheekbones: 14, lipFullness: 18, noseWidth: 12 }, height: [-8, 28], outfits: ["street","creative","smart","summer"], style: "đô thị đa văn hóa, màu mạnh" },
  "Bắc Âu": { id: "north-europe", name: "Bắc Âu", skins: [0,0,1,1,2], hairColors: ["#e6cf9e","#cfa15e","#a9763f","#5a3620","#241812","#c96a3a"], iris: ["#4a6a8a","#5a7a6a","#3a4a3a","#2c1d12"], hairF: ["song-dai","thang-dai","lob","bob","duoi-ngua-cao"], hairM: ["side-part","messy","slick-back","curtain","buzz"], face: { noseBridge: 12, jawWidth: 8, cheekbones: 8, lipFullness: -4 }, height: [8, 48], outfits: ["minimal","smart","street"], style: "tối giản Bắc Âu, lớp áo ấm, trang điểm nhẹ" },
  "Tây Âu": { id: "west-europe", name: "Tây Âu", skins: [0,1,1,2,2,3], hairColors: ["#5a3620","#3a2415","#a9763f","#241812","#cfa15e","#c96a3a"], iris: ["#4a6a8a","#3a4a3a","#2c1d12"], hairF: ["lob","song-dai","bob","thang-dai","bui-cao"], hairM: ["side-part","curtain","messy","undercut"], face: { noseBridge: 10, cheekbones: 6 }, height: [0, 38], outfits: ["minimal","smart","creative","suit"], style: "thanh lịch đô thị, tông trung tính" },
  "Đông Âu": { id: "east-europe", name: "Đông Âu", skins: [0,1,1,2], hairColors: ["#3a2415","#5a3620","#a9763f","#241812","#cfa15e"], iris: ["#4a6a8a","#3a4a3a","#2c1d12"], hairF: ["song-dai","thang-dai","lob","bui-cao"], hairM: ["buzz","side-part","messy","slick-back"], face: { cheekbones: 16, jawWidth: 8, noseBridge: 10, lipFullness: 6 }, height: [2, 42], outfits: ["smart","minimal","suit","street"], style: "áo khoác dài mùa lạnh, thêu truyền thống dịp lễ" },
  "Nam Âu": { id: "south-europe", name: "Nam Âu / Địa Trung Hải", skins: [1,2,2,3], hairColors: [...DARK_HAIR, "#5a3620"], iris: ["#2c1d12","#3a4a3a","#4a3620"], hairF: ["song-dai","xoan-dai","lob","bui-cao"], hairM: ["slick-back","messy","side-part","curtain"], face: { browArch: 12, noseBridge: 12, lipFullness: 8, cheekbones: 8 }, height: [-8, 28], outfits: ["smart","summer","creative","suit"], style: "Địa Trung Hải: vải lanh, kính râm, tối muộn" },
  "Bắc Mỹ": { id: "north-america", name: "Bắc Mỹ (bản địa + nhập cư)", skins: [0,1,2,3,4,5], hairColors: [...DARK_HAIR, "#a9763f", "#cfa15e"], iris: ["#2c1d12","#4a6a8a","#3a4a3a"], hairF: ["song-dai","lob","xoan-dai","afro","thang-dai","bob"], hairM: ["messy","buzz","side-part","curtain","afro"], face: { cheekbones: 8 }, height: [-6, 38], outfits: ["street","smart","creative","minimal"], style: "đa văn hóa đô thị, streetwear tới công sở" },
  "Nam Mỹ": { id: "south-america", name: "Mỹ Latin", skins: [1,2,3,3,4,5], hairColors: [...DARK_HAIR, "#5a3620"], iris: ["#241812","#3a4a3a"], hairF: ["xoan-dai","song-dai","thang-dai","lob","afro"], hairM: ["messy","slick-back","buzz","curtain","afro"], face: { lipFullness: 14, cheekbones: 10, browArch: 10, eyeSize: 8 }, height: [-14, 26], outfits: ["summer","creative","street","smart"], style: "màu nhiệt đới, lễ hội rực rỡ, lai bản địa–Âu–Phi tự nhiên" },
  "Caribe": { id: "caribbean", name: "Caribbean", skins: [2,3,4,5,6], hairColors: ["#14100d","#241812","#3a2415"], iris: ["#1d120b","#2c1d12"], hairF: ["xoan-dai","afro","tet-mot","song-dai"], hairM: ["buzz","afro","messy"], face: { lipFullness: 18, cheekbones: 12, noseWidth: 10 }, height: [-6, 30], outfits: ["summer","creative","street"], style: "nhiệt đới, màu biển, tóc tết/xoăn" },
  "Polynesia": { id: "pacific", name: "Thái Bình Dương", skins: [3,3,4,4,5], hairColors: DARK_HAIR, iris: ["#241812"], hairF: ["song-dai","xoan-dai","thang-dai","bui-cao"], hairM: ["messy","buzz","manbun","slick-back"], face: { faceWidth: 12, noseWidth: 12, lipFullness: 14, cheekbones: 10, browArch: 8 }, height: [0, 40], outfits: ["summer","creative","smart"], style: "hoa cài tóc, vải đảo, dáng khỏe" },
};
ANCESTRIES["Trung Âu"] = ANCESTRIES["Tây Âu"]!;
ANCESTRIES["Trung Phi"] = ANCESTRIES["Tây Phi"]!;
ANCESTRIES["Trung Mỹ"] = ANCESTRIES["Nam Mỹ"]!;
ANCESTRIES["Melanesia"] = ANCESTRIES["Polynesia"]!;
ANCESTRIES["Micronesia"] = ANCESTRIES["Polynesia"]!;
ANCESTRIES["Úc & New Zealand"] = { ...ANCESTRIES["Tây Âu"]!, id: "oceania", name: "Úc/NZ (bản địa + nhập cư)", skins: [0,1,2,3,4,5], style: "thoải mái ngoài trời; bản địa Aboriginal/Māori và nhập cư châu Á–Âu" };
/** Nước đa dạng: trộn nguồn gốc thay vì một phổ duy nhất. */
const MIXTURES: Record<string, string[]> = {
  US: ["Bắc Mỹ","Tây Âu","Tây Phi","Nam Mỹ","Đông Á","Nam Á","Đông Nam Á"],
  BR: ["Nam Mỹ","Nam Âu","Tây Phi","Đông Á"], CA: ["Bắc Mỹ","Tây Âu","Nam Á","Đông Á","Tây Phi"],
  AU: ["Úc & New Zealand","Đông Á","Nam Á","Tây Âu","Polynesia"], NZ: ["Úc & New Zealand","Polynesia","Đông Á"],
  FJ: ["Polynesia","Polynesia","Nam Á"], SG: ["Đông Á","Đông Nam Á","Nam Á"],
  MY: ["Đông Nam Á","Đông Á","Nam Á"], ZA: ["Nam Phi","Nam Phi","Tây Âu","Nam Á"],
  GB: ["Tây Âu","Nam Á","Tây Phi","Đông Âu"], FR: ["Tây Âu","Bắc Phi","Tây Phi"],
  DE: ["Tây Âu","Tây Á","Đông Âu"], SE: ["Bắc Âu","Bắc Âu","Tây Á","Đông Phi"],
  IN: ["Nam Á","Nam Á","Trung Á"], EG: ["Bắc Phi","Tây Á","Đông Phi"],
  NG: ["Tây Phi","Tây Phi","Trung Phi"], RU: ["Đông Âu","Trung Á","Đông Á"],
};
export function ancestryOf(code: string, region?: string): AncestryProfile {
  const mix = MIXTURES[code];
  if (mix) return ANCESTRIES[mix[Math.floor(Math.random() * mix.length)]!] ?? ANCESTRIES["Đông Nam Á"]!;
  return (region && ANCESTRIES[region]) || ANCESTRIES["Đông Nam Á"]!;
}
export function appearanceForOrigin(code: string, region: string | undefined, female: boolean, keep?: Partial<Appearance>): Appearance {
  const p = ancestryOf(code, region);
  const pick = <T,>(x: T[]) => x[Math.floor(Math.random() * x.length)] ?? x[0]!;
  const r = (lo: number, hi: number) => Math.round(lo + Math.random() * (hi - lo));
  const face: FaceParams = { ...DEFAULT_FACE, ...p.face };
  (Object.keys(face) as (keyof FaceParams)[]).forEach(k => {
    face[k] = Math.max(-100, Math.min(100, face[k] + r(-24, 24))); // biến thiên cá nhân/vùng miền
  });
  return {
    skin: TONES[pick(p.skins)]!, hair: pick(p.hairColors),
    hairStyle: pick(female ? p.hairF : p.hairM), outfit: pick(p.outfits),
    build: r(0, 2), glasses: Math.random() > 0.82, face,
    makeup: { ...DEFAULT_MAKEUP, iris: pick(p.iris), blush: female ? r(8, 34) : 0, lipIntensity: female ? r(14, 44) : 0 },
    body: { height: r(p.height[0], p.height[1]), shoulders: r(-16, 26), chest: r(-12, 26), waist: r(-30, 14), hips: r(-8, 26), limbs: r(-12, 22) },
    hairVolume: r(-6, 34), hairLength: r(-14, 30), accessory: "none", preset: `origin-${p.id}`,
    gene: Math.floor(Math.random() * 2 ** 30) + 1,
    ...keep,
  };
}
/** Con lai / lai nguồn gốc: pha trộn mặt, da, cơ thể của hai phía. */
export function mixAppearances(a: Appearance, b: Appearance, female: boolean): Appearance {
  const fa = faceOf(a), fb = faceOf(b), face = { ...fa };
  (Object.keys(face) as (keyof FaceParams)[]).forEach(k => {
    face[k] = Math.round((fa[k] + fb[k]) / 2 + (Math.random() * 20 - 10));
  });
  const ia = Math.max(0, TONES.indexOf(a.skin)), ib = Math.max(0, TONES.indexOf(b.skin));
  const ba = bodyOf(a), bb = bodyOf(b);
  return { ...(female ? b : a), face, skin: TONES[Math.round((ia + ib) / 2)]!,
    hair: Math.random() > 0.5 ? a.hair : b.hair,
    body: { height: Math.round((ba.height + bb.height) / 2), shoulders: ba.shoulders, chest: bb.chest, waist: bb.waist, hips: bb.hips, limbs: Math.round((ba.limbs + bb.limbs) / 2) },
    // con là một người mới: gene/identity riêng, không mượn mặt cha/mẹ
    gene: Math.floor(Math.random() * 2 ** 30) + 1, identity: undefined, customImage: undefined, sticker: undefined, photo: undefined,
    preset: [a.preset, b.preset].find(x => x?.startsWith("origin-")) ?? "mixed-origin" };
}
