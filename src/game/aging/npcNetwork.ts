import { progressFamilies } from "./npcFamilies";
import { canContact } from "@/game/npcMemory";
import { npcYearRandom, progressNpc, recordNpcYear, referral } from "@/game/npcLife";
import type { Game, Npc, NpcLifeState } from "@/game/types";

type Status = NonNullable<NpcLifeState["peer"]>["status"];

function connect(a: Npc, b: Npc, year: number, status: Status, event: string) {
  if (!a.life || !b.life) return;
  const since = a.life.peer?.since ?? year;
  a.life.peer = { id: b.id, status, since };
  b.life.peer = { id: a.id, status, since };
  recordNpcYear(a, year, `${event} với ${b.name}`);
  recordNpcYear(b, year, `${event} với ${a.name}`);
  return `${a.name} và ${b.name} · ${event.toLowerCase()}.`;
}

function progressPair(a: Npc, b: Npc, year: number, rnd: () => number) {
  const status = a.life?.peer?.status;
  const roll = rnd();
  if (!status) {
    if (roll < 0.35) return connect(a, b, year, "friends", "Kết bạn");
    return;
  }
  if (status === "conflict") {
    if (roll < 0.45) return connect(a, b, year, "friends", "Làm hòa");
    return;
  }
  if (roll < 0.12) return connect(a, b, year, "conflict", "Bất hòa");
  if (roll < 0.65) {
    const news = referral(a, b, year, rnd) ?? referral(b, a, year, rnd);
    if (news) return news;
  }
  if (status === "friends" && roll < 0.4 && a.life?.income && b.life?.income) {
    return connect(a, b, year, "partners", "Cùng làm dự án");
  }
}

export function ageNpcNetwork(g: Game, notes: string[], randomFor = (id: string) => npcYearRandom(g, id)) {
  const ordered = g.rels.map(n => ({ n, rank: randomFor(`order/${n.id}`)() }))
    .sort((a, b) => a.rank - b.rank || (a.n.id < b.n.id ? -1 : a.n.id > b.n.id ? 1 : 0));
  const news: { priority: number; text: string }[] = [];
  const married = new Set(g.npcFamilies?.flatMap(f => f.married !== undefined ? [f.a, f.b] : []));
  const active = new Map<string, Npc>();
  for (const { n } of ordered) {
    const event = progressNpc(n, g.year, randomFor(n.id), married.has(n.id));
    if (!canContact(n)) continue;
    if (event) news.push({ priority: n.stage, text: `${n.name} · ${event}.` });
    if (n.age >= 18) active.set(n.id, n);
  }

  const { updates, rumor } = progressFamilies(g, randomFor);
  const paired = new Map<string, string>();
  for (const f of g.npcFamilies ?? []) {
    paired.set(f.a, f.b);
    paired.set(f.b, f.a);
  }
  for (const text of updates) news.push({ priority: 3, text });
  if (rumor) {
    const social = g.social ??= { followers: 0, posts: 0, unread: 0, chats: [] };
    social.chats.unshift(rumor);
    social.unread++;
    notes.push(`Tin chưa xác nhận từ ${rumor.who} · “${rumor.text}”`);
  }

  // Pair at most two available contacts at a time, without scanning every possible pair.
  const waiting = new Map<string, Npc>();
  for (const a of active.values()) {
    const peer = a.life?.peer;
    let b = peer && active.get(peer.id);
    if (peer && (!b || b === a || b.life?.peer?.id !== a.id || b.life.peer.status !== peer.status)) {
      if (a.life) delete a.life.peer;
      b = undefined;
    }
    if (b && a.id > b.id) continue;
    const city = `${a.country}/${a.city}`;
    if (!b) {
      if (!a.city || !a.country) continue;
      b = waiting.get(city);
      if (!b) {
        waiting.set(city, a);
        continue;
      }
      if (paired.get(a.id) === b.id) continue;
      waiting.delete(city);
    }
    const [first, second] = a.id < b.id ? [a, b] : [b, a];
    const event = progressPair(first, second, g.year, randomFor(`pair/${second.id}/${first.id}`));
    if (event) news.push({ priority: Math.max(a.stage, b.stage), text: event });
  }
  const top = news.sort((a, b) => b.priority - a.priority).slice(0, 4);
  notes.push(...top.map(item => item.text));
  if (news.length > top.length) notes.push(`Còn ${news.length - top.length} tin khác trong hồ sơ của người quen.`);
}
