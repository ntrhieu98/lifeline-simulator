import { blocks, targets, stations, coffeeStart, coffeeEnd, type Target, type Block } from "./layout";
import {
  access as currentAccess,
  clearOn,
  obstaclesFor,
  occupants,
  route,
  type Floor,
  type Point,
} from "./navigation";
import type { Person } from "./dailyLife";

export const shop = {
  shelf: {
    name: "Kệ sách",
    price: 260,
    parts: [
      [0, 0, 0, 1.1, 1.25, 0.32, "#925738"],
      ...[0.1, 0.5, 0.9].flatMap((y): Block[] => [
        [0, y, 0.16, 0.98, 0.3, 0.06, "#543929"],
        [-0.28, y, 0.2, 0.26, 0.27, 0.04, "#e5ad55"],
        [0.06, y, 0.2, 0.35, 0.22, 0.04, "#578980"],
      ]),
    ],
  },
  lamp: {
    name: "Đèn cây",
    price: 120,
    parts: [
      [0, 0, 0, 0.36, 0.06, 0.36, "#614732"],
      [0, 0.06, 0, 0.045, 1.24, 0.045, "#a67146"],
      [0, 1.3, 0, 0.42, 0.34, 0.38, "#ffe49a"],
    ],
  },
  bench: {
    name: "Ghế băng",
    price: 180,
    parts: [
      [0, 0.34, 0, 1.16, 0.16, 0.5, "#477879"],
      [-0.43, 0, 0, 0.12, 0.34, 0.38, "#8e5c36"],
      [0.43, 0, 0, 0.12, 0.34, 0.38, "#8e5c36"],
    ],
  },
  console: {
    name: "Tủ thấp",
    price: 220,
    parts: [
      [0, 0, 0, 1.1, 0.65, 0.45, "#804e37"],
      [0, 0.65, 0, 1.15, 0.05, 0.5, "#f1cd9e"],
      [-0.26, 0.33, 0.24, 0.18, 0.04, 0.04, "#e6b255"],
      [0.26, 0.33, 0.24, 0.18, 0.04, 0.04, "#e6b255"],
    ],
  },
} satisfies Record<string, { name: string; price: number; parts: Block[] }>;
export type Product = keyof typeof shop;
const originals = {
  coffee: ["Bàn trà", 2.12, 5.39],
  plant: ["Cây phòng khách", 0.55, 3.55],
  fern: ["Cây phòng ngủ", 9.5, 3.14],
  wardrobe: ["Tủ quần áo", 6.51, 1.13],
  fridge: ["Tủ lạnh", 3.94, 0.5],
  dining: ["Bàn ăn và ghế", 2.1, 2.5],
} as const;
type Original = keyof typeof originals;
export type Item = { kind: Original | Product; x: number; z: number; turn: number };
export const budget = 1000;
export const initialItems = (): Item[] =>
  Object.entries(originals).map(([kind, [, x, z]]) => ({ kind: kind as Original, x, z, turn: 0 }));
export function isProduct(kind: string): kind is Product {
  return Object.hasOwn(shop, kind);
}
export function nameOf(item: Item) {
  return isProduct(item.kind) ? shop[item.kind].name : originals[item.kind][0];
}
export function remaining(items: Item[]) {
  return items.reduce((money, item) => money - (isProduct(item.kind) ? shop[item.kind].price : 0), budget);
}
function transform(item: Item, x: number, z: number): Point {
  const origin = isProduct(item.kind) ? undefined : originals[item.kind];
  let dx = x - (origin?.[1] ?? 0);
  let dz = z - (origin?.[2] ?? 0);
  for (let i = 0; i < item.turn; i++) [dx, dz] = [dz, -dx];
  return [item.x + dx, item.z + dz];
}

export function buildRoom(items: Item[]) {
  const parts: Block[] = [];
  const owners: number[] = [];
  const access: Floor["access"] = {};
  function add(block: Block, owner: number) {
    owners.push(owner);
    const item = items[owner];
    if (!item) {
      parts.push(block);
      return;
    }
    const [x, y, z, w, h, d, color] = block;
    const [px, pz] = transform(item, x, z);
    parts.push([px, y, pz, item.turn % 2 ? d : w, h, item.turn % 2 ? w : d, color]);
  }
  blocks.forEach((block, i) => {
    const kind = i >= coffeeStart && i < coffeeEnd ? "coffee" : targets[i];
    add(
      block,
      items.findIndex((item) => item.kind === kind),
    );
  });
  items.forEach((item, i) => {
    if (isProduct(item.kind)) {
      for (const part of shop[item.kind].parts) add(part, i);
    } else if (item.kind !== "coffee") {
      const [, x, z, yaw] = stations[item.kind];
      const [tx, tz] = transform(item, x, z);
      access[item.kind] = [Math.round(tx * 10) / 10, Math.round(tz * 10) / 10, yaw + 90 * item.turn];
    }
  });
  return { parts, owners, floor: { access, obstacles: obstaclesFor(parts) } };
}
export type Room = ReturnType<typeof buildRoom>;

function overlap(a: Block, b: Block) {
  return Math.abs(a[0] - b[0]) * 2 < a[3] + b[3] - 0.001 && Math.abs(a[2] - b[2]) * 2 < a[5] + b[5] - 0.001;
}

export function validateRoom(items: Item[], room: Room, people: Person[] = [], preview = true): string {
  if (preview && remaining(items) < 0) return "Không đủ xu thử nghiệm.";
  const { parts, owners, floor } = room;
  for (const [i, part] of parts.entries()) {
    if (owners[i] === -1) continue;
    const [x, , z, w, , d] = part;
    if (x - w / 2 < 0 || z - d / 2 < 0 || x + w / 2 > 10 || z + d / 2 > 7.4) return "Đồ vật vượt ra ngoài căn hộ.";
    if (parts.some((b, j) => owners[i] !== owners[j] && b[1] + b[4] > 0.065 && overlap(part, b)))
      return "Vị trí trùng tường hoặc đồ vật khác.";
  }
  const points: Point[] = occupants().map((person) => person.at);
  for (const id of Object.keys(stations) as Target[]) {
    const [, x, z] = stations[id];
    const [tx, tz] = floor.access[id] ?? [x, z];
    points.push([tx, tz]);
  }
  for (const person of people) {
    points.push(person.at);
    if (person.path.some((p) => !clearOn(p, floor.obstacles))) return "Đang có người đi qua đây.";
    for (const goal of person.queue) if (typeof goal !== "string") points.push(goal);
    if (person.target) {
      const next = floor.access[person.target];
      const old = currentAccess(person, person.target);
      if (next && next.some((v, i) => v !== old[i])) return "Đồ vật đang được sử dụng.";
    }
  }
  for (const point of points) {
    if (!route([4.4, 2.6], point, [], floor.obstacles)) return "Cần chừa lối đi đến mọi đồ vật và nhân vật.";
  }
  return "";
}

export function restoreItems(value: unknown, preview = true): Item[] | undefined {
  if (!Array.isArray(value) || value.length < initialItems().length || value.length > 48) return;
  const items: Item[] = [];
  const defaults = initialItems();
  for (const [i, row] of value.entries()) {
    if (
      !row ||
      typeof row !== "object" ||
      !Number.isFinite(row.x) ||
      !Number.isFinite(row.z) ||
      row.x < 0 ||
      row.x > 10 ||
      row.z < 0 ||
      row.z > 7.4 ||
      ![0, 1, 2, 3].includes(row.turn) ||
      typeof row.kind !== "string" ||
      (i < defaults.length ? defaults[i]?.kind !== row.kind : !isProduct(row.kind))
    )
      return;
    items.push({ kind: row.kind, x: row.x, z: row.z, turn: row.turn });
  }
  if (!validateRoom(items, buildRoom(items), [], preview)) return items;
}
