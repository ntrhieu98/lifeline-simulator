import { ageRulesOf } from "./ageRules";
import { isDeceasedRel } from "./relationships";
import type { Game, Npc, NpcFamily } from "./types";

export function familyOfNpc(g: Game, id: string) {
  return g.npcFamilies?.find(f => f.a === id || f.b === id);
}

export function otherParent(family: NpcFamily, id: string) {
  return family.a === id ? family.b : family.a;
}

export function hasNpcPartner(g: Game, id: string) {
  const family = familyOfNpc(g, id);
  if (!family) return false;
  const partner = g.rels.find(n => n.id === otherParent(family, id));
  return !!partner && !isDeceasedRel(partner);
}

export function availableToDate(g: Game, n: Npc) {
  return n.stage < 2 && n.kind !== "yêu" && n.kind !== "fwb" && !n.oneNight && !n.affair
    && g.marriage?.npcId !== n.id && g.wedding?.npcId !== n.id && g.pregnancy?.npcId !== n.id;
}

export function marriageAge(n: Npc) {
  return Math.max(18, ageRulesOf(n.country, n.female).marry);
}

export function restoreNpcFamilies(g: Game) {
  const people = new Map(g.rels.map(n => [n.id, n]));
  const taken = new Set<string>();
  const families: NpcFamily[] = [];
  for (const f of Array.isArray(g.npcFamilies) ? g.npcFamilies : []) {
    if (!f || f.a === f.b || taken.has(f.a) || taken.has(f.b)) continue;
    const a = people.get(f.a);
    const b = people.get(f.b);
    if (!a || !b || !Number.isInteger(f.since) || f.since > g.year) continue;
    const ageAt = (n: Npc, year: number) => n.age - ((n.deceasedYear ?? g.year) - year);
    if (!(ageAt(a, f.since) >= 18 && ageAt(b, f.since) >= 18)) continue;
    if (!availableToDate(g, a) || !availableToDate(g, b)) continue;
    const family: NpcFamily = { a: a.id, b: b.id, since: f.since };
    const end = Math.min(g.year, a.deceasedYear ?? g.year, b.deceasedYear ?? g.year);
    if (typeof f.married === "number" && Number.isInteger(f.married) && f.married >= f.since + 2 && f.married <= end
      && ageAt(a, f.married) >= marriageAge(a) && ageAt(b, f.married) >= marriageAge(b)) {
      family.married = f.married;
      const rumor = f.moveRumor;
      if (f.married === g.year && rumor && typeof rumor.city === "string" && rumor.city
        && people.has(rumor.sourceId) && rumor.sourceId !== a.id && rumor.sourceId !== b.id) {
        family.moveRumor = { sourceId: rumor.sourceId, city: rumor.city };
      }
      if (typeof f.adopted === "number" && Number.isInteger(f.adopted) && f.adopted > f.married && f.adopted <= end
        && ageAt(a, f.adopted) >= 21 && ageAt(b, f.adopted) >= 21) family.adopted = f.adopted;
    }
    taken.add(a.id);
    taken.add(b.id);
    families.push(family);
  }
  g.npcFamilies = families;
}
