import { stations, type Target } from "./layout";
import { access, advance, clearOn, direct, occupants, type Point, type Walker } from "./navigation";

export const needNames = {
  food: "No bụng",
  energy: "Năng lượng",
  hygiene: "Sạch sẽ",
  bladder: "Bàng quang",
  fun: "Giải trí",
  social: "Giao tiếp",
};
type Need = keyof typeof needNames;
export const needs = Object.keys(needNames) as Need[];
type Levels = Record<Need, number>;
export type Goal = Target | Point;

// Preview values are independent of the main life's economy and energy ledger.
const decay: Levels = { food: 0.48, energy: 0.28, hygiene: 0.32, bladder: 0.51, fun: 0.41, social: 0.36 };
const gains: Record<Target, Partial<Levels>> = {
  dining: { food: 72 },
  fridge: { food: 34 },
  stove: { food: 52 },
  tap: { hygiene: 24 },
  bed: { energy: 78 },
  guest: { energy: 78 },
  sofa: { energy: 35 },
  tv: { fun: 66, energy: 12 },
  sink: { hygiene: 70 },
  mirror: { hygiene: 18 },
  toilet: { bladder: 92 },
  computer: { fun: 15 },
  chat: { social: 72 },
  wardrobe: { fun: 18 },
  plant: { fun: 42 },
  fern: { fun: 42 },
};
export const duration = 6;

export interface Person extends Walker {
  levels: Levels;
  autonomous: boolean;
  source?: "manual" | "auto" | "return";
  queue: Goal[];
  elapsed: number;
  retry: number;
  notice: string;
  home: Point;
  preference: Target;
}

export function household(): Person[] {
  return occupants().map((walker, i) => ({
    ...walker,
    home: walker.at,
    levels: { food: i === 0 ? 64 : 24, energy: 78, hygiene: 68, bladder: 82, fun: 58, social: 53 },
    preference: i === 0 ? "plant" : "tv",
    autonomous: i === 1,
    queue: [],
    elapsed: 0,
    retry: 2,
    notice: "",
  }));
}

export function goalName(goal: Goal) {
  return typeof goal === "string" ? stations[goal][0] : "Đi tới vị trí";
}

function start(people: Person[], i: number, goal: Goal, source: Person["source"]) {
  const actor = people[i];
  if (!actor) return "Không tìm thấy nhân vật.";
  const refused = direct(people, i, goal);
  if (refused) return refused;
  actor.source = source;
  actor.elapsed = 0;
  actor.retry = 0;
  actor.notice = "";
  return "";
}

export function order(people: Person[], i: number, goal: Goal) {
  const actor = people[i];
  if (!actor) return "Không tìm thấy nhân vật.";
  if (typeof goal !== "string" && !clearOn(goal, actor.floor?.obstacles)) return "Không thể đứng ở đây.";
  if (actor.source === "manual" || actor.queue.length) {
    actor.queue.push(goal);
    return "";
  }
  return start(people, i, goal, "manual");
}

export function cancel(actor: Person) {
  actor.path = [];
  actor.target = undefined;
  actor.elapsed = 0;
  actor.source = undefined;
  actor.retry = 0;
  actor.notice = "";
}

export function removeOrder(actor: Person, index: number) {
  if (index < 0 || index >= actor.queue.length) return;
  actor.queue.splice(index, 1);
  if (index === 0) {
    actor.notice = "";
    actor.retry = 0;
  }
}

export function toggleAutonomy(actor: Person) {
  actor.autonomous = !actor.autonomous;
  if (!actor.autonomous && actor.source === "auto") cancel(actor);
}

function options(actor: Person, hour: number) {
  const candidates = (Object.keys(gains) as Target[]).map((target) => {
    const [x, z] = access(actor, target);
    const distance = Math.hypot(x - actor.at[0], z - actor.at[1]);
    const utility = needs.reduce((sum, need) => {
      const deficit = 100 - actor.levels[need];
      if (deficit < 55) return sum;
      const gain = Math.min(deficit, gains[target][need] ?? 0);
      return sum + gain * (deficit / 100) ** 2;
    }, 0);
    const preference = target === actor.preference ? 1.25 : 1;
    const bedtime = (hour >= 22 || hour < 6) && (target === "bed" || target === "guest");
    return { target, score: (utility * preference * (bedtime ? 1.5 : 1)) / (1 + distance * 0.04) };
  });
  return candidates.filter((option) => option.score > 0).sort((a, b) => b.score - a.score);
}

function decide(people: Person[], actor: Person, i: number, hour: number) {
  const next = actor.queue[0];
  if (next) {
    const denied = start(people, i, next, "manual");
    if (!denied) actor.queue.shift();
    else {
      actor.notice = denied + " Đang chờ.";
      actor.retry = 1;
    }
    return;
  }
  if (actor.autonomous) {
    for (const { target } of options(actor, hour)) {
      if (!start(people, i, target, "auto")) return;
    }
  }
  actor.retry = 1;
}

export const speeds = [1, 2, 4, 8] as const;
export type Speed = (typeof speeds)[number];
export const stepMs = 50;

/**
 * Runs the fixed steps due after `elapsed` real milliseconds and returns the unused remainder.
 * Speed changes how many steps run, never what one does, so costs and routes match at every speed.
 */
export function runSteps(carry: number, elapsed: number, speed: Speed, step: () => void) {
  // The cap keeps a throttled or suspended tab from jumping ahead.
  let left = carry + Math.min(250, elapsed) * speed;
  for (; left >= stepMs; left -= stepMs) step();
  return left;
}

export function tick(people: Person[], seconds: number, hour: number, finish?: (target: Target) => boolean) {
  if (seconds <= 0) return;
  people.forEach((actor, i) => {
    for (const need of needs) actor.levels[need] = Math.max(0, actor.levels[need] - decay[need] * seconds);
    if (actor.path.length) {
      advance(actor, seconds);
      return;
    }
    const completed = actor.target;
    if (actor.target) {
      const target = actor.target;
      actor.elapsed += seconds;
      if (actor.elapsed + 1e-9 < duration) return;
      if (i === 0 && finish && !finish(target)) {
        cancel(actor);
        actor.autonomous = false;
        actor.notice = "Chưa thể thực hiện. Hãy kiểm tra lịch và năng lượng.";
        return;
      }
      for (const need of needs) {
        actor.levels[need] = Math.min(100, actor.levels[need] + (gains[target][need] ?? 0));
      }
      cancel(actor);
      if (!actor.queue.length && !start(people, i, actor.home, "return")) return;
    }
    if (actor.source) cancel(actor);
    actor.retry -= seconds;
    if (actor.retry <= 0) decide(people, actor, i, hour);
    // Vacate the station if both residents queued each other's destination.
    if (completed && actor.notice) start(people, i, actor.home, "return");
  });
}
