import { CAREERS } from "@/data/content";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import type { Appearance } from "@/game/appearance";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import { foreignCode, heritageOf, inheritAppearance, isMixed, nameFor, setChildHeritage, surnameOf } from "./heritage";
import { childrenOf, personOf, relationLabel } from "./kinship";
import { makePerson, marry } from "./person";
import type { FamilyTree, Person } from "./types";

/** Gia phả sống: mỗi năm họ hàng già đi, cưới, sinh con, chuyển nhà, mất + thừa kế. */
export function ageFamily(t: FamilyTree, year: number, selfCountry: string): { notes: string[]; inheritance: number } {
  const notes: string[] = [];
  let inheritance = 0;
  const me = personOf(t, t.selfId);
  for (const p of [...t.people]) {
    if (p.deathYear || p.id === t.selfId) continue;
    const age = year - p.birthYear;
    p.health = Math.max(4, Math.min(100, p.health + ri(-4, 2) - (age > 60 ? 3 : age > 45 ? 1 : 0)));
    const deathP = age > 95 ? 0.4 : age > 82 ? 0.11 : age > 72 ? 0.045 : age > 62 ? 0.016 : age > 45 ? 0.005 : 0.0012;
    if (Math.random() < deathP * (p.health < 35 ? 2.4 : 1)) {
      p.deathYear = year;
      p.events.push(`Qua đời năm ${year}, thọ ${age} tuổi.`);
      const label = relationLabel(t, p);
      const close = /Cha|Mẹ|Ông|Bà|ruột|Vợ|Chồng/.test(label);
      if (close) {
        const estate = ri(-4000, 60000);
        inheritance += Math.max(0, estate);
        notes.push(estate > 3000
          ? `${label} ${p.name} qua đời ở tuổi ${age}. Gia đình chia di sản — phần của bạn được ghi vào tài sản, kèm những cuộc họp họ không dễ dàng.`
          : estate < 0 ? `${label} ${p.name} qua đời ở tuổi ${age}, để lại vài khoản nợ cả nhà cùng gánh.`
          : `${label} ${p.name} qua đời ở tuổi ${age}. Tang lễ, giỗ đầu và một khoảng trống trong nhà.`);
      } else if (Math.random() > 0.5) notes.push(`${label} ${p.name} qua đời ở tuổi ${age}.`);
      continue;
    }
    if (age >= 23 && age <= 42 && !p.spouses.some(s => !s.to) && Math.random() < 0.09) {
      const spC = Math.random() < 0.26 ? foreignCode(p.country) : p.country;
      const sp = makePerson({ female: !p.female, birthYear: p.birthYear + ri(-5, 5), country: spC, city: spC === p.country ? p.city : pick(countryOf(spC).cities), closeness: ri(30, 65) });
      if (spC !== p.country) { sp.events.push(`Từ ${sp.birthPlace} chuyển đến ${p.city} sau khi kết hôn.`); sp.country = p.country; sp.city = p.city; }
      t.people.push(sp); marry(p, sp, year);
      p.events.push(`Kết hôn với ${sp.name}${spC !== p.country ? ` (${countryOf(spC).flag} ${countryOf(spC).name})` : ""} năm ${year}.`);
      if (/ruột|Cô|Chú|Cậu|Dì/.test(relationLabel(t, p))) notes.push(`${relationLabel(t, p)} ${p.name} kết hôn với ${sp.name}. Cả họ về dự.`);
    }
    const spouse = personOf(t, p.spouses.find(s => !s.to)?.id);
    if (spouse && !p.female && age >= 24 && age <= 44 && childrenOf(t, p.id).length < 4 && Math.random() < 0.1) {
      const f = Math.random() > 0.5;
      const child = makePerson({
        female: f, birthYear: year, country: p.country, city: p.city,
        name: nameFor(p.country, f, surnameOf(p.name, p.country)),
        parents: [p.id, spouse.id], closeness: ri(45, 85), job: "Sơ sinh",
        appearance: inheritAppearance(p.appearance, spouse.appearance, f),
        talent: Math.random() > 0.5 ? p.talent : spouse.talent, risk: Math.random() > 0.5 ? p.risk : spouse.risk,
      });
      setChildHeritage(child, p, spouse);
      t.people.push(child);
      p.events.push(`Đón con ${child.name}${isMixed(child) ? ` — con lai ${heritageOf(child).map(x => countryOf(x.code).flag).join("")}` : ""} năm ${year}.`);
      if (/ruột/.test(relationLabel(t, p))) notes.push(`Gia đình đón thành viên mới: ${child.name}, con của ${p.name}.`);
    }
    if (age >= 18 && Math.random() < 0.03) {
      const dest = Math.random() > 0.78 ? pick(ALL_COUNTRIES.filter(c => (c.cityCount ?? 0) > 20)) : countryOf(p.country);
      p.country = dest.code; p.city = pick(dest.cities);
      p.events.push(`Chuyển đến ${p.city}, ${dest.name} năm ${year}.`);
    }
    if (age === 18) p.job = "Sinh viên";
    if (age === 23) p.job = pick(CAREERS).name;
    if (age === 65) p.job = "Nghỉ hưu";
  }
  if (me && Math.random() < 0.3) notes.push("Họp mặt gia đình năm nay: mâm cơm dài, ảnh cũ được lôi ra và ai cũng hỏi chuyện của bạn.");
  void selfCountry;
  return { notes: notes.slice(0, 3), inheritance };
}

/** Thêm con của nhân vật chính vào cây (di truyền từ cha mẹ). */
export function addChild(t: FamilyTree, year: number, partner?: { name: string; female: boolean; country: string; city: string; appearance: Appearance; age: number } | null, adopted = false): Person {
  const me = personOf(t, t.selfId)!;
  let spouse = personOf(t, me.spouses.find(s => !s.to)?.id);
  if (!spouse && partner) {
    spouse = makePerson({
      female: partner.female, birthYear: year - partner.age, country: partner.country, city: partner.city,
      name: partner.name, appearance: partner.appearance, closeness: 90,
    });
    t.people.push(spouse); marry(me, spouse, year);
  }
  const f = Math.random() > 0.5;
  const dad = me.female ? spouse : me, mom = me.female ? me : spouse;
  const child = makePerson({
    female: f, birthYear: year, country: me.country, city: me.city,
    name: nameFor(me.country, f, surnameOf((dad ?? me).name, me.country)),
    parents: [dad?.id ?? null, mom?.id ?? null], closeness: 98, job: "Sơ sinh", adopted,
    appearance: dad && mom ? inheritAppearance(dad.appearance, mom.appearance, f) : me.appearance,
    talent: Math.random() > 0.5 ? me.talent : spouse?.talent, risk: Math.random() > 0.5 ? me.risk : spouse?.risk,
    events: [adopted ? `Được nhận nuôi năm ${year}.` : `Chào đời ở ${me.city} năm ${year}.`],
  });
  if (!adopted) setChildHeritage(child, dad, mom);
  else { child.citizenship = [me.country]; }
  t.people.push(child);
  me.events.push(`Đón con ${child.name}${isMixed(child) ? ` — con lai ${heritageOf(child).map(x => `${countryOf(x.code).flag} ${x.pct}%`).join(" + ")}` : ""} năm ${year}.`);
  return child;
}
