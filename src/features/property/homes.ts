// 3D TẮT CỨNG chờ chốt công nghệ: models3d/Three.js không còn được nạp.
// Các hàm dựng cũ thành mô tả 2D; RoomDef giữ nguyên để floor plan chạy tiếp.
export interface RoomDef { id: string; name: string; floor: number; x: number; z: number; w: number; d: number; kind: string }
 export const buildDollhouse = (..._a: unknown[]) => "home";
export interface HomeState { id: string; style: string; condition: number; boughtYear: number; rented: boolean; decor: string[] }

/* ---------------- nhà ở ---------------- */
interface HomeDef {
  id: string; name: string; floors: number; area: number; land: number; beds: number; baths: number;
  price: number; rent: number; year: number; facing: string; desc: string; rooms: RoomDef[];
}

const R = (id: string, name: string, floor: number, x: number, z: number, w: number, d: number, kind: string): RoomDef =>
  ({ id, name, floor, x, z, w, d, kind });

export const HOMES: HomeDef[] = [
  { id: "tro", name: "Phòng trọ / studio", floors: 1, area: 28, land: 0, beds: 1, baths: 1, price: 0, rent: 320, year: 2016, facing: "Đông",
    desc: "Một phòng gác lửng gần trường và chỗ làm. Chật, nóng, nhưng là tự do đầu tiên.",
    rooms: [R("all", "Phòng đa năng", 0, -3.6, -2.3, 4.6, 4.6, "bedroom"), R("kitchen", "Bếp nhỏ", 0, 1.0, -2.3, 2.6, 2.2, "kitchen"), R("bath", "Vệ sinh", 0, 1.0, -0.1, 2.6, 2.4, "bath")] },
  { id: "canho", name: "Căn hộ 2 phòng ngủ", floors: 1, area: 74, land: 0, beds: 2, baths: 2, price: 165000, rent: 850, year: 2022, facing: "Đông Nam",
    desc: "Tầng 18, ban công nhìn thành phố, hồ bơi và gym dưới nhà.",
    rooms: [R("living", "Phòng khách", 0, -3.6, -2.3, 2.9, 4.6, "living"), R("kitchen", "Bếp + ăn", 0, -0.7, -2.3, 2.0, 2.3, "kitchen"),
      R("office", "Làm việc", 0, -0.7, 0, 2.0, 2.3, "office"), R("bed", "Ngủ chính", 0, 1.3, -2.3, 2.3, 2.4, "bedroom"), R("bath", "Phòng tắm", 0, 1.3, 0.1, 2.3, 2.2, "bath")] },
  { id: "nhapho", name: "Nhà phố 3 tầng", floors: 3, area: 196, land: 68, beds: 4, baths: 4, price: 420000, rent: 1600, year: 2020, facing: "Nam",
    desc: "Mặt tiền 5 m, garage tầng trệt, sân thượng, phòng thờ và phòng trẻ em.",
    rooms: [
      R("living", "Phòng khách + garage", 0, -3.6, -2.3, 3.6, 4.6, "living"), R("kitchen", "Bếp + ăn", 0, 0, -2.3, 3.6, 2.6, "kitchen"), R("bath0", "Vệ sinh khách", 0, 0, 0.3, 3.6, 2.0, "bath"),
      R("bed", "Ngủ chính", 1, -3.6, -2.3, 3.4, 4.6, "bedroom"), R("kids", "Phòng trẻ em", 1, -0.2, -2.3, 2.2, 4.6, "kids"), R("bath1", "Phòng tắm", 1, 2.0, -2.3, 1.6, 4.6, "bath"),
      R("office", "Làm việc / stream", 2, -3.6, -2.3, 2.8, 4.6, "office"), R("altar", "Phòng thờ + thiền", 2, -0.8, -2.3, 2.2, 4.6, "altar"), R("laundry", "Giặt phơi + kho", 2, 1.4, -2.3, 2.2, 4.6, "laundry"),
    ] },
  { id: "bietthu", name: "Biệt thự vườn + hồ bơi", floors: 2, area: 420, land: 510, beds: 5, baths: 6, price: 1450000, rent: 5200, year: 2024, facing: "Đông Nam",
    desc: "Vườn, hồ bơi, rạp phim, gym tại nhà và phòng khách trần cao 6 m.",
    rooms: [
      R("living", "Phòng khách trần cao", 0, -3.6, -2.3, 3.2, 4.6, "living"), R("kitchen", "Bếp đảo + ăn 10 người", 0, -0.4, -2.3, 2.2, 4.6, "kitchen"), R("gym", "Gym tại nhà", 0, 1.8, -2.3, 1.8, 4.6, "gym"),
      R("bed", "Suite chính", 1, -3.6, -2.3, 3.0, 4.6, "bedroom"), R("kids", "Phòng trẻ em", 1, -0.6, -2.3, 2.0, 4.6, "kids"),
      R("office", "Thư viện / làm việc", 1, 1.4, -2.3, 1.2, 2.3, "office"), R("bath", "Spa tắm", 1, 1.4, 0, 2.2, 2.3, "bath"),
    ] },
];

export const STYLES: Record<string, { name: string; wall: string; floor: string; accent: string }> = {
  modern: { name: "Hiện đại", wall: "#d8d2c6", floor: "#9a7a5c", accent: "#33506e" },
  minimal: { name: "Tối giản", wall: "#ece8e0", floor: "#c4b096", accent: "#8a8d94" },
  nordic: { name: "Bắc Âu", wall: "#f0ece2", floor: "#d0b898", accent: "#7a9a8e" },
  japan: { name: "Nhật Bản", wall: "#e6dcc8", floor: "#b08a62", accent: "#4a4238" },
  indochine: { name: "Đông Dương", wall: "#e2d4b8", floor: "#7a5a3e", accent: "#2e5a50" },
  classic: { name: "Tân cổ điển", wall: "#dccfb8", floor: "#6e4f34", accent: "#7a2430" },
  xianxia: { name: "Tiên hiệp", wall: "#d4d8dc", floor: "#5e6a72", accent: "#31506e" },
};
