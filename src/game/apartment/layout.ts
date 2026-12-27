export const stations = {
  sofa: ["Sofa · Ngồi nghỉ", 1.4, 5.4, 90, "sit"],
  tv: ["TV · Xem phim", 1.4, 5.4, 90, "sit"],
  plant: ["Cây phòng khách · Chăm sóc", 0.6, 3, 0, "tend"],
  fern: ["Cây phòng ngủ · Chăm sóc", 8.9, 3.1, 90, "tend"],
  stove: ["Bếp · Nấu ăn", 0.8, 1.3, 180, "cook"],
  tap: ["Bồn bếp · Rửa bát", 2.1, 1.3, 155, "wash"],
  fridge: ["Tủ lạnh · Lấy đồ ăn", 3.9, 1.4, 180, "reach"],
  dining: ["Bàn ăn · Dùng bữa", 3.4, 2.6, -90, "eat"],
  bed: ["Giường chính · Nghỉ ngơi", 8.2, 2.8, 180, "rest"],
  guest: ["Giường phụ · Nghỉ ngơi", 9.2, 6.6, 180, "rest"],
  wardrobe: ["Tủ đồ · Chọn áo", 6.6, 2.5, 180, "reach"],
  computer: ["Máy tính · Làm việc", 7.5, 5.9, 180, "type"],
  sink: ["Bồn rửa · Rửa tay", 4.3, 5.2, 180, "wash"],
  toilet: ["Nhà vệ sinh · Đi vệ sinh", 4.4, 5.6, 90, "toilet"],
  chat: ["Máy tính · Trò chuyện", 7.5, 5.9, 180, "type"],
  mirror: ["Gương · Chỉnh tóc", 4.3, 5.2, 180, "groom"],
} as const;

export type Target = keyof typeof stations;
export const targets: (Target | undefined)[] = [];

export type Block = [
  x: number,
  base: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  color: string,
];
const oak = "#ae744c";
const cream = "#fff1da";
const ink = "#283442";
const sage = "#578980";
const clay = "#cc6844";

// Coordinates are metres from the back left corner. Each block rests on its base.
function interior() {
  const parts: Block[] = [];
  let target: Target | undefined;
  function box(...block: Block) {
    targets.push(target);
    parts.push(block);
  }
  function table(x: number, z: number, w: number, d: number, h: number, color = oak) {
    box(x, h - 0.08, z, w, 0.08, d, color);
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        box(x + dx * (w / 2 - 0.07), 0, z + dz * (d / 2 - 0.07), 0.07, h - 0.08, 0.07, ink);
      }
    }
  }
  function plant(x: number, z: number) {
    box(x, 0, z, 0.42, 0.43, 0.42, clay);
    for (const i of [-1, 0, 1]) {
      box(x + i * 0.17, 0.43, z + i * 0.12, 0.19, i ? 0.54 : 0.92, 0.28, i ? "#417659" : "#84a956");
    }
  }
  box(5, -0.34, 3.7, 10.12, 0.32, 7.52, ink);
  for (let i = 0; i < 37; i++) {
    box(5, -0.02, 0.1 + i * 0.2, 10, 0.02, 0.196, ["#ebc79e", "#dfb489", "#e8bd90"][i % 3] ?? oak);
  }
  // Window bays on the north wall.
  box(5, 0, 0, 10, 0.85, 0.12, cream);
  box(5, 0.85, 0, 10, 1.42, 0.06, "#a8d6da");
  box(5, 2.27, 0, 10, 0.26, 0.12, cream);
  for (const x of [0, 1.5, 3, 4.5, 6, 7, 8.5, 10]) {
    box(x, 0.85, 0, 0.09, 1.42, 0.13, oak);
  }
  for (const x of [0, 10]) box(x, 0, 3.7, 0.12, 0.42, 7.4, cream);
  for (const [z, d] of [
    [1.4, 2.8],
    [4.95, 2.3],
  ] as const) {
    box(6, 0, z, 0.12, 1.18, d, cream);
  }
  box(8.5, 0, 3.85, 3, 1.18, 0.12, cream);
  box(5.42, 0, 6.1, 1.16, 0.96, 0.1, cream);
  box(3.58, 0, 6.1, 0.64, 0.96, 0.1, cream);
  box(4.4, 0, 5, 3.04, 0.04, 2.05, "#88aaa7");
  box(3.26, 0, 5.05, 0.1, 0.96, 2.1, cream);
  box(4.6, 0, 4.06, 2.7, 0.96, 0.1, cream);
  // Living area.
  box(1.75, 0.01, 5.38, 2.72, 0.03, 3.1, "#e8dcca");
  target = "sofa";
  box(0.64, 0.04, 5.36, 0.97, 0.34, 2.64, sage);
  box(0.23, 0.38, 5.36, 0.19, 0.54, 2.64, sage);
  for (const z of [4.56, 5.36, 6.16]) box(0.75, 0.38, z, 0.7, 0.15, 0.76, "#8db6a5");
  for (const z of [4.15, 6.57]) box(0.65, 0.38, z, 0.94, 0.32, 0.18, sage);
  box(0.55, 0.53, 4.52, 0.24, 0.35, 0.42, clay);
  box(0.55, 0.53, 6.12, 0.24, 0.35, 0.42, cream);
  target = undefined;
  const coffeeStart = parts.length;
  table(2.12, 5.39, 0.7, 1.46, 0.43);
  box(2.12, 0.43, 5.1, 0.34, 0.05, 0.46, cream);
  const coffeeEnd = parts.length;
  target = "tv";
  box(2.92, 0, 5.59, 0.44, 0.47, 1.58, oak);
  box(3, 0.47, 5.59, 0.09, 0.9, 1.49, ink);
  target = "plant";
  plant(0.55, 3.55);
  target = "fern";
  plant(9.5, 3.14);
  // Kitchen and dining.
  target = "stove";
  box(1.78, 0, 0.48, 3.32, 0.87, 0.74, sage);
  box(1.78, 0.87, 0.48, 3.4, 0.07, 0.79, cream);
  box(0.77, 0.94, 0.48, 0.87, 0.03, 0.54, ink);
  target = "tap";
  box(2.66, 0.94, 0.48, 0.87, 0.03, 0.51, "#879698");
  target = "fridge";
  box(3.94, 0, 0.5, 0.86, 1.94, 0.82, "#d6dadd");
  box(3.94, 1.28, 0.92, 0.84, 0.04, 0.03, ink);
  target = "dining";
  table(2.1, 2.5, 1.82, 0.83, 0.8);
  for (const x of [1.58, 2.62]) {
    for (const sign of [-1, 1]) {
      table(x, 2.5 + sign * 0.62, 0.49, 0.5, 0.48, clay);
      box(x, 0.48, 2.5 + sign * 0.84, 0.49, 0.45, 0.07, oak);
    }
  }
  // Bedroom and guest study.
  function bed(x: number, z: number, w: number, color: string) {
    box(x, 0, z, w, 0.32, 2.1, oak);
    box(x, 0.32, z, w, 0.22, 2.1, cream);
    box(x, 0.54, z + 0.32, w, 0.12, 1.46, color);
    box(x, 0.66, z + 0.87, w, 0.035, 0.28, cream);
    box(x, 0.54, z - 0.68, w * 0.81, 0.16, 0.43, "#ffffff");
    box(x, 0, z - 1.05, w, 0.96, 0.1, oak);
  }
  target = "bed";
  bed(8.24, 1.32, 1.9, clay);
  target = "guest";
  bed(9.19, 5.16, 1.17, sage);
  target = "wardrobe";
  box(6.51, 0, 1.13, 0.7, 2.08, 1.86, oak);
  for (const z of [0.54, 1.13, 1.72]) box(6.88, 0.07, z, 0.04, 1.97, 0.56, "#e3bb94");
  target = "computer";
  table(7.53, 4.32, 1.54, 0.68, 0.78);
  box(7.53, 0.78, 4.25, 0.1, 0.21, 0.12, ink);
  box(7.53, 0.98, 4.25, 0.84, 0.49, 0.08, ink);
  table(7.53, 5.14, 0.51, 0.51, 0.5, sage);
  box(7.53, 0.5, 5.37, 0.51, 0.47, 0.08, sage);
  // Bath.
  target = undefined;
  box(5.42, 0.04, 5.03, 0.78, 0.52, 1.72, cream);
  box(5.42, 0.56, 5.03, 0.61, 0.03, 1.5, "#9acede");
  target = "sink";
  box(3.94, 0.04, 4.44, 0.89, 0.8, 0.59, oak);
  box(3.94, 0.84, 4.44, 0.95, 0.12, 0.62, cream);
  target = "mirror";
  box(3.94, 1.03, 4.1, 0.71, 0.78, 0.06, "#adc6cc");
  target = "toilet";
  box(3.68, 0.04, 5.63, 0.59, 0.38, 0.39, cream);
  box(3.48, 0.42, 5.63, 0.16, 0.39, 0.42, cream);
  box(3.77, 0.42, 5.63, 0.46, 0.055, 0.42, "#fcfaf4");
  return { blocks: parts, coffeeStart, coffeeEnd };
}

export const { blocks, coffeeStart, coffeeEnd } = interior();
