import { hasNpcPartner } from "./npcFamilies";
import { seekingWork } from "./npcLife";
import { jobSearch, lookingBack, underPressure, waitingFor } from "@/data/npcConversations";
import type { Memory } from "@/data/storylets";
import { gameDay } from "./calendar";
import { log } from "./log";
import { isDeceasedRel, isEndedRel } from "./relationships";
import { applyFx } from "./stats";
import { storyRng } from "./storyPacing";
import type { Game, Npc } from "./types";

export function canContact(n: Npc) {
  return !n.blocked && !isEndedRel(n) && !isDeceasedRel(n);
}

export function romanticChat(g: Game, n: Npc) {
  return g.age >= 18 && n.age >= 18 && canContact(n) && !hasNpcPartner(g, n.id) && n.kind !== "bạn" && n.kind !== "công việc";
}

export function canMessage(g: Game, n: Npc) {
  return canContact(n) && g.age >= 10 && n.age >= 10 && (g.age >= 18) === (n.age >= 18);
}

export function sharedMemories(g: Game, n: Npc) {
  const unique = g.rels.filter(r => r.name === n.name).length === 1;
  return (g.memories ?? []).filter(m => {
    if (!m) return false;
    if (m.npcId) return m.npcId === n.id && (m.importance >= 6 || g.year - m.year < 2);
    return unique && m.who === n.name;
  }).reverse().sort((a, b) => b.year - a.year);
}

export function remember(g: Game, n: Npc, kind: "kindness" | "conflict" | "milestone", what: string, importance = 8) {
  const day = gameDay(g);
  const memories = g.memories ??= [];
  const id = `npc-${n.id}-${day}-${kind}`;
  if (memories.some(m => m?.id?.startsWith(`${id}-`) && m.what === what)) return;
  const memory: Memory = {
    id: `${id}-${memories.length}`, npcId: n.id, year: g.year, who: n.name, what, importance, kind,
    emotion: kind === "conflict" ? "tổn thương" : kind === "kindness" ? "biết ơn" : "ấm áp",
    resolved: true,
  };
  memories.push(memory);
  if (importance >= 6) n.lastMemory = what;
}

export function promiseAge(g: Game, n: Npc) {
  return n.promise && n.promiseDay !== undefined ? Math.max(0, gameDay(g) - n.promiseDay) : 0;
}

export function makePromise(g: Game, id: string, text: string) {
  const n = g.rels.find(r => r.id === id);
  if (!n || !canContact(n)) return "Chưa thể tổ chức cuộc hẹn với người này.";
  if (n.promise) return "Cần hoàn thành lời hứa trước.";
  if (!text.trim()) return "Chưa đủ thông tin về lời hứa.";
  n.promise = text.trim();
  n.promiseDay = gameDay(g);
  const msg = `Bạn đã hứa với ${n.name} “${n.promise}”.`;
  log(g, msg, "love");
  return msg;
}

export function keepPromise(g: Game, id: string) {
  const n = g.rels.find(r => r.id === id);
  if (!n || !canContact(n)) return "Chưa thể tổ chức cuộc hẹn với người này.";
  if (!n.promise) return "Chưa đủ điều kiện giữ lời vì chưa có lời hứa.";
  const late = promiseAge(g, n) >= 7;
  const before = n.trust;
  applyFx(g, { trust: 7 }, n);
  const what = `bạn đã giữ lời hứa “${n.promise}”`;
  remember(g, n, "kindness", what);
  n.promise = undefined;
  n.promiseDay = undefined;
  n.lastContact = gameDay(g);
  const reply = late ? "Mình đã nghĩ bạn quên rồi. Cảm ơn vì vẫn nhớ." : "Bạn nhớ thật này. Mình vui lắm.";
  if (canMessage(g, n)) n.chats = [...(n.chats ?? []), { t: reply }].slice(-30);
  const msg = `${n.name} nói “${reply}” Tin tưởng +${n.trust - before}.`;
  log(g, `Bạn đã giữ lời với ${n.name}. ${msg}`, "love");
  return msg;
}

export function sendCheckIns(g: Game, rnd = storyRng(g, "check-in")) {
  const day = gameDay(g);
  if (g.proactiveDay === day) return;
  const pool = g.rels.filter(n => canMessage(g, n));
  if (!pool.length) return;
  g.proactiveDay = day;
  const due = (n: Npc) => promiseAge(g, n) >= 7;
  pool.sort((a, b) => Number(due(b)) - Number(due(a)) || b.trust + b.attraction - a.trust - a.attraction);
  let considered = 0;
  for (const n of pool) {
    if (considered >= 2) break;
    const reminder = `Bạn còn nhớ lời hứa “${n.promise}” không? Mình vẫn chờ đấy.`;
    if (due(n) && n.chats?.some(c => c.t === reminder)) continue;
    considered++;
    if (!due(n) && rnd() < 0.35) continue;
    const memory = sharedMemories(g, n)[0]?.what ?? n.lastMemory;
    const lines = [
      memory ? `Mình vẫn nhớ chuyện ${memory}. Bạn còn nhớ không?` : "Hôm nay bạn thế nào?",
      n.interests?.[0] ? `Cuối tuần mình đi ${n.interests[0]} nhé?` : "Cuối tuần mình gặp nhau nhé?",
      n.goal ? `Dạo này mình đang cố gắng để ${n.goal}. Bạn có rảnh nghe mình kể không?` : "Mình có chuyện muốn kể. Bạn rảnh không?",
    ];
    if (!due(n) && seekingWork(n) && n.chats?.at(-1)?.t.includes("tìm việc")) continue;
    const t = due(n) ? reminder : seekingWork(n) && n.trust >= 50
      ? "Mình vừa sửa lại hồ sơ xin việc. Hôm nay bạn có rảnh nói chuyện một chút không?"
      : lines[Math.floor(rnd() * lines.length)];
    if (!t || n.chats?.at(-1)?.t === t) continue;
    n.chats = [...(n.chats ?? []), { t }].slice(-30);
  }
}

export function conversationFor(g: Game, n: Npc) {
  if (!canMessage(g, n)) return null;
  const age = promiseAge(g, n);
  if (n.promise && age >= 7) {
    const scene = waitingFor(n.promise, age);
    if (!n.chats?.some(c => c.t === scene.question)) return scene;
  }
  if (seekingWork(n) && n.trust >= 50) {
    const scene = jobSearch();
    if (!n.chats?.some(c => c.t === scene.question)) return scene;
  }
  if (g.stats.stress >= 70 && n.trust >= 50) {
    const direct = /kỷ luật|độc lập/i.test(n.personality);
    const scene = underPressure(direct, /mệt|buồn|stress/i.test(n.mood ?? ""));
    if (!n.chats?.some(c => c.t === scene.question)) return scene;
  }
  const memory = sharedMemories(g, n)[0];
  if (!memory) return null;
  const scene = lookingBack(memory.what, memory.kind === "conflict" || memory.kind === "broken");
  return n.chats?.some(c => c.t === scene.question) ? null : scene;
}
