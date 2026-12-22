import { CAREERS, TRAITS } from "@/data/content";
import { appearanceForOrigin } from "@/game/appearance";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import { langOf, nameFor, RISKS, TALENTS } from "./heritage";
import type { Person } from "./types";

let seq = 0;
export const pid = () => `p${Date.now().toString(36)}${(seq++).toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

export function makePerson(o: Partial<Person> & { female: boolean; birthYear: number; country: string; city: string }): Person {
  const c = countryOf(o.country);
  return {
    id: pid(), name: nameFor(o.country, o.female), deathYear: null, job: pick(CAREERS).name,
    traits: [...TRAITS].sort(() => Math.random() - 0.5).slice(0, 2),
    health: ri(55, 92), closeness: ri(45, 85),
    appearance: appearanceForOrigin(o.country, c.region, o.female),
    parents: [null, null], spouses: [], events: [], talent: pick(TALENTS), risk: pick(RISKS),
    birthPlace: `${o.city}, ${c.name}`, heritage: [{ code: o.country, pct: 100 }],
    citizenship: [o.country], languages: [langOf(o.country)].filter(Boolean) as string[], ...o,
  } as Person;
}

export function marry(a: Person, b: Person, year: number) {
  a.spouses.push({ id: b.id, from: year });
  b.spouses.push({ id: a.id, from: year });
}
