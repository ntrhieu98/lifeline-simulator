import { blocks, stations, type Block, type Target } from "./layout";

export type Point = [number, number];
export interface Floor {
  obstacles: Set<number>;
  access: Partial<Record<Target, [number, number, number]>>;
}
export function access(actor: Walker, target: Target): [number, number, number] {
  const [, x, z, yaw] = stations[target];
  return actor.floor?.access[target] ?? [x, z, yaw];
}
export interface Walker {
  floor?: Floor;
  at: Point;
  path: Point[];
  target?: Target;
  yaw: number;
}

export function occupants(): Walker[] {
  return [
    { at: [4.4, 2.6], path: [], yaw: 0.52 },
    { at: [5.1, 1.6], path: [], yaw: -0.42 },
  ];
}

// Decimetre grid, padded for shoulders. Rugs and flooring remain walkable.
const stride = 101;
export function obstaclesFor(parts: Block[]) {
  const obstacles = new Set<number>();
  for (const [x, y, z, w, h, d] of parts) {
    if (y + h <= 0.065 || y > 2) continue;
    for (let i = Math.ceil((x - w / 2 - 0.26) * 10); i <= (x + w / 2 + 0.26) * 10; i++) {
      for (let j = Math.ceil((z - d / 2 - 0.26) * 10); j <= (z + d / 2 + 0.26) * 10; j++) {
        if (i >= 0 && i <= 100) obstacles.add(j * stride + i);
      }
    }
  }
  return obstacles;
}
const defaults = obstaclesFor(blocks);

function key([x, z]: Point) {
  return Math.round(x * 10) + Math.round(z * 10) * stride;
}
function point(cell: number): Point {
  return [(cell % stride) / 10, Math.floor(cell / stride) / 10];
}
function distance(a: number, b: number) {
  const dx = Math.abs((a % stride) - (b % stride));
  const dz = Math.abs(Math.floor(a / stride) - Math.floor(b / stride));
  return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
}
export function clear(point: Point) {
  return clearOn(point);
}

export function clearOn([x, z]: Point, obstacles = defaults) {
  return x >= 0.3 && x <= 9.7 && z >= 0.3 && z <= 7.1 && !obstacles.has(key([x, z]));
}

export function route(from: Point, to: Point, others: Walker[], obstacles = defaults): Point[] | undefined {
  if (!clearOn(to, obstacles) || !clearOn(from, obstacles)) return;
  const start = key(from);
  const end = key(to);
  const blocked = new Set(obstacles);
  // Reserve the remaining corridor while the other resident is in transit.
  for (const other of others) {
    for (const pos of [other.at, ...other.path]) {
      for (let x = -6; x <= 6; x++) {
        for (let z = -6; z <= 6; z++) {
          if (x * x + z * z <= 36) blocked.add(key(pos) + x + z * stride);
        }
      }
    }
  }
  if (blocked.has(end)) return;
  const frontier = new Map([[start, 0]]);
  const costs = new Map([[start, 0]]);
  const parent = new Map<number, number>();
  while (frontier.size) {
    let best = Infinity;
    let cell = start;
    for (const [id, score] of frontier) {
      if (score < best) {
        best = score;
        cell = id;
      }
    }
    if (cell === end) {
      const result: Point[] = [];
      let cursor: number | undefined = end;
      while (cursor !== undefined && cursor !== start) {
        result.push(point(cursor));
        cursor = parent.get(cursor);
      }
      return result.reverse();
    }
    frontier.delete(cell);
    for (const dx of [-1, 0, 1]) {
      for (const dz of [-stride, 0, stride]) {
        const next = cell + dx + dz;
        if (blocked.has(next) || !clearOn(point(next), obstacles)) continue;
        if (dx && dz && (blocked.has(cell + dx) || blocked.has(cell + dz))) continue;
        const cost = (costs.get(cell) ?? 0) + (dx && dz ? Math.SQRT2 : 1);
        if (cost >= (costs.get(next) ?? Infinity)) continue;
        parent.set(next, cell);
        costs.set(next, cost);
        frontier.set(next, cost + distance(next, end));
      }
    }
  }
}

export function direct(people: Walker[], index: number, goal: Target | Point) {
  const actor = people[index];
  if (!actor) return "Không tìm thấy nhân vật.";
  const others = people.filter((person) => person !== actor);
  let dest: Point;
  if (typeof goal === "string") {
    const [x, z] = access(actor, goal);
    dest = [x, z];
    if (others.some((other) => key(other.path.at(-1) ?? other.at) === key(dest)))
      return "Chỗ này đã có người đặt trước.";
  } else dest = goal;
  const path = route(actor.at, dest, others, actor.floor?.obstacles);
  if (!path) return "Lối đi bị chặn. Hãy chọn vị trí khác.";
  actor.path = path;
  actor.target = typeof goal === "string" ? goal : undefined;
  return "";
}

export function advance(actor: Walker, seconds: number) {
  let remaining = seconds * 1.45;
  while (remaining > 0 && actor.path.length) {
    const next = actor.path[0];
    if (!next) break;
    const dx = next[0] - actor.at[0];
    const dz = next[1] - actor.at[1];
    const length = Math.hypot(dx, dz);
    actor.yaw = Math.atan2(dx, dz);
    if (length > remaining) {
      actor.at = [actor.at[0] + (dx * remaining) / length, actor.at[1] + (dz * remaining) / length];
      return;
    }
    actor.at = next;
    actor.path.shift();
    remaining -= length;
  }
  if (!actor.path.length && actor.target) actor.yaw = (access(actor, actor.target)[2] * Math.PI) / 180;
}
