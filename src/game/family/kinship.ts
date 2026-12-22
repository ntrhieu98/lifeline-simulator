import type { FamilyTree, Person } from "./types";

export const personOf = (t: FamilyTree, id?: string | null) => t.people.find(p => p.id === id);
export const childrenOf = (t: FamilyTree, id: string) => t.people.filter(p => p.parents.includes(id));
export const ageIn = (p: Person, year: number) => (p.deathYear ?? year) - p.birthYear;

/** Cách gọi tiếng Việt theo phía nội/ngoại và thứ bậc tuổi. */
export function relationLabel(t: FamilyTree, p: Person): string {
  const me = personOf(t, t.selfId); if (!me) return "Họ hàng";
  if (p.id === me.id) return "Bạn";
  const [dadId, momId] = me.parents;
  const dad = personOf(t, dadId), mom = personOf(t, momId);
  if (p.id === dadId) return "Cha";
  if (p.id === momId) return "Mẹ";
  if (dad && p.id === dad.parents[0]) return "Ông nội";
  if (dad && p.id === dad.parents[1]) return "Bà nội";
  if (mom && p.id === mom.parents[0]) return "Ông ngoại";
  if (mom && p.id === mom.parents[1]) return "Bà ngoại";
  if (me.spouses.some(s => s.id === p.id)) return p.female ? "Vợ" : "Chồng";
  if (p.parents.includes(me.id)) return p.adopted ? "Con nuôi" : p.female ? "Con gái" : "Con trai";
  const myKids = childrenOf(t, me.id).map(c => c.id);
  if (p.parents.some(x => x && myKids.includes(x))) return "Cháu";
  const grandKids = t.people.filter(x => x.parents.some(y => y && myKids.includes(y))).map(c => c.id);
  if (p.parents.some(x => x && grandKids.includes(x))) return "Chắt";
  const sameDad = !!dadId && p.parents[0] === dadId, sameMom = !!momId && p.parents[1] === momId;
  if (sameDad || sameMom) {
    const older = p.birthYear < me.birthYear;
    const base = older ? (p.female ? "Chị" : "Anh") : "Em";
    return sameDad && sameMom ? `${base} ruột` : sameDad ? `${base} cùng cha khác mẹ` : `${base} cùng mẹ khác cha`;
  }
  // anh chị em của cha/mẹ
  const isSib = (x: Person | undefined) => !!x && x.id !== p.id && x.parents.some((g, i) => g && g === p.parents[i]);
  if (dad && isSib(dad)) return p.female ? "Cô" : p.birthYear < dad.birthYear ? "Bác" : "Chú";
  if (mom && isSib(mom)) return p.female ? "Dì" : "Cậu";
  // bạn đời của cô chú dì cậu
  for (const u of t.people) {
    if (!u.spouses.some(s => s.id === p.id)) continue;
    if (dad && isSibOf(t, dad, u)) return u.female ? "Dượng" : "Thím/Mợ";
    if (mom && isSibOf(t, mom, u)) return u.female ? "Dượng" : "Mợ";
    if (u.id === dadId || u.id === momId) return p.female ? "Mẹ kế" : "Cha dượng";
  }
  // con của cô chú dì cậu = anh chị em họ
  const uncleIds = t.people.filter(u => (dad && isSibOf(t, dad, u)) || (mom && isSibOf(t, mom, u))).map(u => u.id);
  if (p.parents.some(x => x && uncleIds.includes(x))) {
    const paternal = p.parents.some(x => x && t.people.some(u => u.id === x && dad && isSibOf(t, dad, u)));
    return `${p.birthYear < me.birthYear ? (p.female ? "Chị họ" : "Anh họ") : "Em họ"}${paternal ? " (nội)" : " (ngoại)"}`;
  }
  // tổ tiên xa hơn / họ hàng khác
  let cur: (Person | undefined)[] = [dad, mom];
  for (let gen = 3; gen <= 6; gen++) {
    cur = cur.flatMap(x => x ? [personOf(t, x.parents[0]), personOf(t, x.parents[1])] : []);
    if (cur.some(x => x?.id === p.id)) return gen === 3 ? "Cụ" : gen === 4 ? "Kỵ" : "Tổ tiên";
  }
  return "Họ hàng";
}

function isSibOf(t: FamilyTree, x: Person, p: Person) {
  return x.id !== p.id && x.parents.some((g, i) => g && g === p.parents[i]) && !!personOf(t, p.id);
}

export const sideOf = (t: FamilyTree, p: Person): "noi" | "ngoai" | "khac" => {
  const l = relationLabel(t, p);
  if (/nội|Cha|Chú|Bác|Cô|Thím/.test(l)) return "noi";
  if (/ngoại|Mẹ|Cậu|Dì|Mợ|Dượng/.test(l)) return "ngoai";
  return "khac";
};
