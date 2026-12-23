import { countryOf } from "@/game/lookup";
import { attractedToGender, orientationOf } from "@/game/npc";
import { availableToDate, marriageAge } from "@/game/npcFamilies";
import { recordNpcYear } from "@/game/npcLife";
import { canContact, canMessage } from "@/game/npcMemory";
import { isDeceasedRel } from "@/game/relationships";
import type { Game, Npc, NpcFamily } from "@/game/types";

function interested(g: Game, n: Npc, other: Npc) {
  const o = orientationOf(g, n);
  return !o.aro && attractedToGender(o.to, other.female)
    && ["quan hệ nghiêm túc", "tìm hiểu nhẹ nhàng", "chưa biết, cứ tự nhiên"].includes(o.lookingFor);
}

function bothAgree(rnd: () => number, chance: number) {
  return rnd() < chance && rnd() < chance;
}

function witnessMessage(g: Game, family: NpcFamily, a: Npc, b: Npc, people: Map<string, Npc>, rnd: () => number) {
  for (const source of [a, b]) {
    const link = source.life?.peer;
    if (!link || link.status === "conflict" || link.since >= g.year) continue;
    const friend = people.get(link.id);
    if (!friend || friend === a || friend === b || friend.age < 18 || !canMessage(g, friend)) continue;
    if (friend.life?.peer?.id !== source.id || friend.life.peer.status !== link.status) continue;
    if (!source.city || source.city !== friend.city || source.country !== friend.country || rnd() >= 0.5) continue;
    family.moveRumor = { sourceId: friend.id, city: source.city };
    const text = `Ở đám cưới của ${a.name} và ${b.name}, mình nghe ${source.name} hỏi chuyện thuê nhà. Mình đoán hai người sắp chuyển nhà, nhưng chưa chắc đâu.`;
    friend.chats = [...(friend.chats ?? []), { t: text }].slice(-30);
    recordNpcYear(friend, g.year, `Dự đám cưới của ${a.name} và ${b.name}`);
    return { who: friend.name, text, year: g.year };
  }
}

export function progressFamilies(g: Game, randomFor: (id: string) => () => number) {
  const families: NpcFamily[] = [];
  const people = new Map(g.rels.map(n => [n.id, n]));
  const taken = new Set<string>();
  const updates: string[] = [];
  let rumor: ReturnType<typeof witnessMessage>;
  function milestone(a: Npc, b: Npc, event: string) {
    recordNpcYear(a, g.year, `${event} cùng ${b.name}`);
    recordNpcYear(b, g.year, `${event} cùng ${a.name}`);
    if (canContact(a) && canContact(b)) updates.push(`${a.name} và ${b.name} · ${event.toLowerCase()}.`);
  }
  for (const f of g.npcFamilies ?? []) {
    const a = people.get(f.a);
    const b = people.get(f.b);
    if (!a || !b || a === b || !(a.age >= 18 && b.age >= 18) || taken.has(a.id) || taken.has(b.id)) continue;
    taken.add(a.id);
    taken.add(b.id);
    if (isDeceasedRel(a) || isDeceasedRel(b)) {
      delete f.moveRumor;
      families.push(f);
      continue;
    }
    if (!canContact(a) || !canContact(b) || g.rating === "safe") {
      delete f.moveRumor;
      families.push(f);
      continue;
    }
    if (f.married !== undefined && f.married < g.year && a.country === b.country) {
      const move = randomFor(`relocate/${a.id}/${b.id}`);
      const country = countryOf(a.country);
      if (country.code === a.country && bothAgree(move, 0.25)) {
        const cities = country.cities.filter(city => city !== a.city && city !== b.city);
        const city = cities[Math.floor(move() * cities.length)];
        if (city) {
          for (const n of [a, b]) {
            n.city = city;
            n.distance = undefined;
          }
          milestone(a, b, `Chuyển đến ${city}`);
        }
      }
    }
    if (f.moveRumor && f.married !== undefined && g.year > f.married) {
      const source = people.get(f.moveRumor.sourceId);
      if (source && canMessage(g, source)) {
        const outcome = a.city === b.city && a.city !== f.moveRumor.city
          ? `đã chuyển đến ${a.city}` : "chưa cùng chuyển sang thành phố khác";
        updates.push(`Tin từ ${source.name} năm trước · ${a.name} và ${b.name} ${outcome}.`);
      }
      delete f.moveRumor;
    }
    const rnd = randomFor(`family/${a.id}/${b.id}`);
    if (f.married === undefined && g.year > f.since && rnd() < 0.08) {
      milestone(a, b, "Kết thúc chuyện tình");
      continue;
    }
    families.push(f);
    if (f.married === undefined) {
      if (g.year - f.since < 2 || a.age < marriageAge(a) || b.age < marriageAge(b)) continue;
      if (!interested(g, a, b) || !interested(g, b, a) || !bothAgree(rnd, 0.6)) continue;
      f.married = g.year;
      milestone(a, b, "Kết hôn");
      if (a.city === b.city && a.country === b.country) rumor ??= witnessMessage(g, f, a, b, people, rnd);
    } else if (f.adopted === undefined && f.married < g.year && a.age >= 21 && b.age >= 21 && bothAgree(rnd, 0.4)) {
      f.adopted = g.year;
      milestone(a, b, "Nhận con nuôi");
    }
  }

  if (g.rating !== "safe") for (const a of g.rels) {
    const peer = a.life?.peer;
    if (!peer || peer.status === "conflict" || peer.since >= g.year || a.id >= peer.id) continue;
    const b = people.get(peer.id);
    if (!b || b.life?.peer?.id !== a.id || b.life.peer.status !== peer.status || b.life.peer.since !== peer.since) continue;
    if (taken.has(a.id) || taken.has(b.id) || !(a.age >= 18 && b.age >= 18) || !canContact(a) || !canContact(b)) continue;
    if (!availableToDate(g, a) || !availableToDate(g, b) || a.city !== b.city || a.country !== b.country) continue;
    if (!interested(g, a, b) || !interested(g, b, a)) continue;
    const rnd = randomFor(`romance/${a.id}/${b.id}`);
    if (!bothAgree(rnd, 0.45)) continue;
    families.push({ a: a.id, b: b.id, since: g.year });
    taken.add(a.id);
    taken.add(b.id);
    // The couple now has a separate link, leaving room for other friendships.
    if (a.life) delete a.life.peer;
    delete b.life.peer;
    milestone(a, b, "Bắt đầu hẹn hò");
  }
  g.npcFamilies = families;
  return { updates, rumor };
}
