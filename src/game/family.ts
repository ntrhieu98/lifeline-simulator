// Hệ gia phả: đồ thị quan hệ thật (cha mẹ–con, bạn đời, con nuôi/riêng),
// di truyền ngoại hình, cách gọi tiếng Việt nội/ngoại, gia phả sống theo năm,
// import/export GEDCOM 5.5.1 / 7. Gia phả import chỉ nằm trong save của người chơi;
// không lấy dữ liệu gia đình thật từ dịch vụ bên ngoài.
import { CAREERS, TRAITS } from "@/data/content";
import { ALL_COUNTRIES } from "@/data/geo/geo";
import { DEFAULT_FACE, DEFAULT_MAKEUP, faceOf, appearanceForOrigin, mixAppearances, randomAppearance, type Appearance } from "./appearance";

export interface Person {
  id: string; name: string; female: boolean;
  birthYear: number; deathYear?: number | null;
  country: string; city: string; birthPlace?: string;
  job: string; traits: string[]; health: number; closeness: number;
  appearance: Appearance;
  parents: (string | null)[];              // [cha, mẹ]
  spouses: { id: string; from: number; to?: number | null }[];
  adopted?: boolean; notes?: string; events: string[];
  talent?: string; risk?: string;
  heritage?: { code: string; pct: number }[];   // nguồn gốc huyết thống, tổng 100
  citizenship?: string[];                       // quốc tịch (có thể hai), tách khỏi nơi sinh/nơi ở
  languages?: string[];
  gene?: { seed: number; skin: string; hair: string; iris: string; heightCm: number; faceMix: string; traits: string[] };
  nickname?: string;
}
export interface FamilyTree { people: Person[]; selfId: string }

let seq = 0;
const pid = () => `p${Date.now().toString(36)}${(seq++).toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const ri = (a: number, b: number) => Math.round(a + Math.random() * (b - a));
const pick = <T,>(x: T[]): T => x[Math.floor(Math.random() * x.length)] ?? x[0]!;
const countryOf = (c: string) => ALL_COUNTRIES.find(x => x.code === c) ?? ALL_COUNTRIES[0]!;
export const heritageOf = (p: Person) => p.heritage?.length ? p.heritage : [{ code: p.citizenship?.[0] ?? p.country, pct: 100 }];
export const isMixed = (p: Person) => heritageOf(p).length > 1;
export function mixHeritage(a?: Person | null, b?: Person | null): { code: string; pct: number }[] {
  const m = new Map<string, number>();
  for (const p of [a, b]) if (p) for (const x of heritageOf(p)) m.set(x.code, (m.get(x.code) ?? 0) + x.pct / (a && b ? 2 : 1));
  const rows = [...m].map(([code, pct]) => ({ code, pct: Math.round(pct) })).filter(x => x.pct > 0).sort((x, y) => y.pct - x.pct);
  if (rows[0]) rows[0].pct += 100 - rows.reduce((t, x) => t + x.pct, 0);
  return rows;
}
const langOf = (code: string) => countryOf(code).languages?.[0];
/** Con của hai phía: heritage % thật, hai quốc tịch khi cha mẹ khác nước,
    song ngữ, nơi sinh tách riêng khỏi quốc tịch và nơi ở. */
const SURNAME_FIRST = ["VN","KR","JP","CN","TW","HK","MO","HU"];
const hashS = (x: string) => [...x].reduce((a, c) => ((a * 31 + c.charCodeAt(0)) >>> 0), 7);
export function setChildHeritage(child: Person, dad?: Person | null, mom?: Person | null, rename = true) {
  child.heritage = mixHeritage(dad, mom);
  const cit = [child.country, ...(dad?.citizenship ?? []), ...(mom?.citizenship ?? [])];
  child.citizenship = [...new Set(cit)].slice(0, 2);
  child.languages = [...new Set(child.heritage.map(x => langOf(x.code)).filter(Boolean) as string[])];
  // Gene seeded theo chính đứa trẻ: anh chị em cùng heritage nhưng khác
  // genome (da/tóc/mắt/chiều cao/mặt/trait), lưu vào save nên không reroll.
  if (dad && mom) {
    const seed = hashS(child.id + dad.id + mom.id);
    const r = (k: number) => ((seed >>> k) % 100) / 100;
    const tones = ["#f3d3b3","#eec39e","#e0ac82","#c98d64","#a96b45","#7d4f30","#5a3822"];
    const si = Math.max(0, Math.min(6, Math.round((tones.indexOf(dad.appearance.skin) + tones.indexOf(mom.appearance.skin)) / 2 + (r(3) > .78 ? (r(5) > .5 ? 1 : -1) : 0))));
    child.appearance = { ...child.appearance, skin: tones[si]!,
      hair: r(7) > .5 ? dad.appearance.hair : mom.appearance.hair,
      makeup: { ...(child.appearance.makeup ?? DEFAULT_MAKEUP), iris: (r(9) > .62 ? mom.appearance.makeup?.iris : dad.appearance.makeup?.iris) || "" } };
    const hBase = ((dad.gene?.heightCm ?? 172) + (mom.gene?.heightCm ?? 160)) / 2 + (child.female ? -4 : 7);
    child.gene = { seed, skin: tones[si]!, hair: child.appearance.hair, iris: child.appearance.makeup?.iris || "nâu",
      heightCm: Math.round(hBase + (r(11) - .5) * 14),
      faceMix: r(13) > .66 ? "nét cha rõ hơn" : r(13) > .33 ? "nét mẹ rõ hơn" : "pha đều hai phía",
      traits: [...new Set([dad.traits[seed % Math.max(1, dad.traits.length)] ?? "Hài hước", mom.traits[(seed >>> 4) % Math.max(1, mom.traits.length)] ?? "Tham vọng"])] };
    child.traits = child.gene.traits;
  }
  if (child.heritage.length > 1) {
    const names = child.heritage.map(x => `${countryOf(x.code).flag} ${countryOf(x.code).name} ${x.pct}%`).join(" + ");
    child.notes = [child.notes, `Con lai ${names} — lớn lên giữa hai ngôn ngữ, hai mâm cơm ngày lễ và hai quê để về.`].filter(Boolean).join(" ");
    // Tên lai văn hóa: họ cha / họ mẹ / họ kép, tên đệm của phía kia,
    // thứ tự tên đúng nước nơi sinh, biệt danh ở hai nhà.
    if (rename && dad && mom) {
      const seed = hashS(child.id + "name");
      const dC = dad.citizenship?.[0] ?? dad.country, mC = mom.citizenship?.[0] ?? mom.country;
      const dSur = surnameOf(dad.name, dC), mSur = surnameOf(mom.name, mC);
      const style = seed % 100;
      const sur = style < 48 ? dSur : style < 70 ? mSur : `${dSur}-${mSur}`;
      const givenPool = (code: string) => child.female ? countryOf(code).female : countryOf(code).male;
      const given = givenPool(child.country)[seed % givenPool(child.country).length]!;
      const otherC = child.heritage.find(x => x.code !== child.country)?.code ?? mC;
      const middle = (givenPool(otherC)[(seed >>> 5) % givenPool(otherC).length] ?? "").split(" ").at(-1) ?? "";
      child.name = SURNAME_FIRST.includes(child.country) ? `${sur} ${middle} ${given.split(" ").at(-1)}` : `${given} ${middle} ${sur}`;
      child.nickname = `${given.split(" ").at(-1)} (nhà ${countryOf(child.country).name}) · ${middle} (nhà ${countryOf(otherC).name})`;
      child.notes += ` Tên theo ${style < 48 ? "họ cha" : style < 70 ? "họ mẹ" : "họ kép hai phía"}, tên đệm phía ${countryOf(otherC).name}.`;
    }
  }
  return child;
}
/** Nước của bạn đời nước ngoài theo hành lang hôn nhân/di cư hợp lý. */
const CORRIDORS: Record<string, string[]> = {
  VN: ["KR","JP","TW","US","AU","DE","FR","CN","SG","CA","GB","CZ"], KR: ["VN","CN","JP","US","UZ","TH"],
  JP: ["CN","KR","VN","PH","US","BR"], CN: ["VN","KR","US","AU","CA","JP"], PH: ["US","JP","AU","CA","KR"],
  TH: ["DE","GB","US","JP","AU","CH"], IN: ["US","AE","CA","GB","AU"], MX: ["US","ES","CA"],
  US: ["MX","PH","VN","KR","CN","IN","GB","DE","CO"], DE: ["TR","PL","VN","UA","IT","ES"],
  FR: ["DZ","MA","VN","SN","BE","IT"], GB: ["IN","PK","PL","NG","PH"], AU: ["VN","CN","IN","GB","PH","NZ"],
  CA: ["IN","CN","PH","VN","GB"], RU: ["UA","KZ","UZ","BY"], TR: ["DE","SY","AZ"], BR: ["PT","JP","IT","AR"],
};
export function foreignCode(home: string): string {
  const c = countryOf(home);
  const pool = [...(CORRIDORS[home] ?? []), ...(c.borders ?? []).map(b => ALL_COUNTRIES.find(x => x.iso3 === b)?.code).filter(Boolean) as string[],
    ...ALL_COUNTRIES.filter(x => x.region === c.region && x.code !== home).slice(0, 6).map(x => x.code),
    "US","DE","JP","KR","AU","CA","GB","FR","SG","AE"].filter(x => x !== home && ALL_COUNTRIES.some(y => y.code === x));
  return pick(pool.length ? pool : ["US"]);
}
const TALENTS = ["âm nhạc", "toán học", "thể thao", "vẽ", "ngôn ngữ", "kinh doanh", "kỹ thuật", "nấu ăn", "văn chương", "ngoại giao"];
const RISKS = ["huyết áp cao", "tiểu đường", "cận thị", "tim mạch", "xương khớp", "dị ứng", "không rõ bệnh di truyền"];

export function nameFor(code: string, female: boolean, surname?: string) {
  const c = countryOf(code);
  const f = pick(female ? c.female : c.male);
  const s = surname ?? pick(c.surnames);
  return ["VN", "KR", "JP", "CN", "TW", "HK", "MO", "HU"].includes(code) ? `${s} ${f}` : `${f} ${s}`;
}
export const surnameOf = (name: string, code: string) =>
  ["VN", "KR", "JP", "CN", "TW", "HK", "MO", "HU"].includes(code) ? name.split(" ")[0]! : name.split(" ").slice(-1)[0]!;

/** Di truyền: pha trộn mặt/da/tóc/cơ thể của cha mẹ + biến dị nhỏ. */
export function inheritAppearance(dad: Appearance, mom: Appearance, female: boolean): Appearance {
  const mix = 0.35 + Math.random() * 0.3;
  const df = faceOf(dad), mf = faceOf(mom);
  const face = { ...DEFAULT_FACE };
  (Object.keys(face) as (keyof typeof face)[]).forEach(k => {
    face[k] = Math.max(-100, Math.min(100, Math.round(df[k] * mix + mf[k] * (1 - mix) + ri(-12, 12))));
  });
  const skins = ["#f3d3b3", "#eec39e", "#e0ac82", "#c98d64", "#a96b45", "#7d4f30", "#5a3822"];
  const si = Math.round(((skins.indexOf(dad.skin) + skins.indexOf(mom.skin)) / 2) + (Math.random() > 0.8 ? ri(-1, 1) : 0));
  const base = randomAppearance({
    skin: skins[Math.max(0, Math.min(6, si))]!, hair: Math.random() > 0.5 ? dad.hair : mom.hair,
    hairStyle: female ? "song-dai" : "curtain", outfit: "smart", build: Math.random() > 0.5 ? dad.build : mom.build,
    glasses: (dad.glasses || mom.glasses) && Math.random() > 0.55,
  }, female);
  return { ...base, face, makeup: { ...DEFAULT_MAKEUP, iris: mom.makeup?.iris || dad.makeup?.iris || "" }, preset: [dad.preset, mom.preset].filter(x => x?.startsWith("origin-"))[Math.random() > 0.5 ? 1 : 0] ?? dad.preset ?? "di-truyen" };
}

function makePerson(o: Partial<Person> & { female: boolean; birthYear: number; country: string; city: string }): Person {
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
function marry(a: Person, b: Person, year: number) {
  a.spouses.push({ id: b.id, from: year });
  b.spouses.push({ id: a.id, from: year });
}

/** Sinh gia đình gốc theo quốc gia/thành phố: ông bà nội ngoại, cha mẹ, anh chị em, cô chú dì cậu, họ hàng. */
export const FAMILY_SITUATIONS: { id: string; label: string; desc: string; w: number }[] = [
  { id: "du", label: "Đủ bố và mẹ", desc: "Cha mẹ cùng nuôi dạy, ông bà hai bên còn đó", w: 34 },
  { id: "chi-me", label: "Chỉ còn mẹ", desc: "Mẹ đơn thân gánh cả hai vai, họ ngoại đỡ đần", w: 10 },
  { id: "chi-bo", label: "Chỉ còn bố", desc: "Bố gà trống nuôi con, vụng về mà tận tụy", w: 6 },
  { id: "ly-hon", label: "Bố mẹ ly hôn", desc: "Hai mái nhà, hai lịch cuối tuần, vẫn được yêu ở cả hai nơi", w: 9 },
  { id: "mo-coi-ong-ba", label: "Mồ côi — sống với ông bà", desc: "Cha mẹ mất sớm, ông bà là cả bầu trời tuổi thơ", w: 5 },
  { id: "ong-ba", label: "Sống với ông bà", desc: "Cha mẹ đi làm xa, ông bà chăm từ nhỏ", w: 8 },
  { id: "ho-hang", label: "Ở với cô/dì/chú", desc: "Người giám hộ là họ hàng gần", w: 4 },
  { id: "nuoi", label: "Gia đình nhận nuôi", desc: "Được chọn bởi tình yêu, không phải huyết thống", w: 4 },
  { id: "ghep", label: "Gia đình ghép", desc: "Có cha dượng/mẹ kế và anh chị em kế", w: 6 },
  { id: "da-the-he", label: "Gia đình đa thế hệ", desc: "Ba thế hệ một mái nhà, cơm tối luôn đông", w: 8 },
  { id: "bao-tro", label: "Gia đình bảo trợ", desc: "Lớn lên trong vòng tay gia đình bảo trợ và cộng đồng", w: 3 },
  { id: "xa", label: "Cha mẹ xuất khẩu lao động", desc: "Tiền gửi về đều, ôm nhau qua màn hình", w: 3 },
];
export const randomSituation = () => {
  const tot = FAMILY_SITUATIONS.reduce((a, x) => a + x.w, 0); let r = Math.random() * tot;
  for (const x of FAMILY_SITUATIONS) { r -= x.w; if (r <= 0) return x.id; }
  return "du";
};

export function generateFamily(self: { name: string; female: boolean; birthYear: number; country: string; city: string; appearance: Appearance; situation?: string; nowYear?: number }): FamilyTree {
  const { country, city, birthYear } = self;
  const nowYear = self.nowYear ?? birthYear; // tuổi thọ tính tới năm BẮT ĐẦU chơi, không đóng băng ở năm nhân vật chào đời
  const people: Person[] = [];
  const add = (p: Person) => { people.push(p); return p; };
  const surname = surnameOf(self.name, country);
  const nearby = () => Math.random() > 0.72 ? pick(countryOf(country).cities) : city;

  const dadAge = ri(26, 38), momAge = ri(24, 35);
  // ~24% gia đình có một phía nước ngoài (mẹ 2/3 số ca): ông bà phía đó
  // ở quê họ, nhân vật chính là con lai hai cờ ngay từ khi tạo.
  const foreignSide = Math.random() < 0.24 ? (Math.random() < 0.66 ? "mom" : "dad") : "";
  const dadC = foreignSide === "dad" ? foreignCode(country) : country;
  const momC = foreignSide === "mom" ? foreignCode(country) : country;
  const cityIn = (code: string) => code === country ? nearby() : pick(countryOf(code).cities);
  const mkGrand = (female: boolean, childBirth: number, sur?: string, code = country) => {
    const by = childBirth - ri(24, 36);
    const p = makePerson({ female, birthYear: by, country: code, city: cityIn(code), name: nameFor(code, female, code === country ? sur : undefined), closeness: ri(50, 90) });
    const ageNow = nowYear - by;
    // tuổi thọ cá nhân 64–99 (nữ nhỉnh hơn); bắt đầu ở 40 tuổi thì ông bà
    // sinh ~1920–40 phần lớn đã khuất — gia phả, giỗ và tưởng niệm có người thật.
    const life = Math.round(64 + Math.random() * 18 + Math.random() * 14 + (female ? 3 : 0));
    if (by + life <= nowYear) { p.deathYear = by + life; p.events.push(`Qua đời năm ${p.deathYear}, thọ ${life} tuổi.`); }
    p.job = p.deathYear ? `Trước đây: ${p.job}` : ageNow > 62 ? "Nghỉ hưu" : p.job;
    return add(p);
  };
  const dadBirth = birthYear - dadAge, momBirth = birthYear - momAge;
  const ongNoi = mkGrand(false, dadBirth, surname, dadC), baNoi = mkGrand(true, dadBirth, undefined, dadC);
  const ongNgoai = mkGrand(false, momBirth, undefined, momC), baNgoai = mkGrand(true, momBirth, undefined, momC);
  marry(ongNoi, baNoi, dadBirth - ri(1, 5)); marry(ongNgoai, baNgoai, momBirth - ri(1, 5));

  const dad = add(makePerson({ female: false, birthYear: dadBirth, country: dadC, city: cityIn(dadC), name: dadC === country ? nameFor(country, false, surname) : nameFor(dadC, false), closeness: ri(70, 95), parents: [ongNoi.id, baNoi.id] }));
  const mom = add(makePerson({ female: true, birthYear: momBirth, country: momC, city: cityIn(momC), closeness: ri(75, 98), parents: [ongNgoai.id, baNgoai.id] }));
  for (const par of [dad, mom]) if (par.country !== country) {
    par.events.push(`Sinh ra ở ${par.birthPlace}, chuyển đến ${city}, ${countryOf(country).name} vì ${pick(["công việc", "du học rồi ở lại", "tình yêu", "một chuyến đi tưởng là ngắn"])}.`);
    par.country = country; par.city = city; // nơi ở đổi, quốc tịch/nguồn gốc giữ nguyên
    par.languages = [...new Set([...(par.languages ?? []), langOf(country)].filter(Boolean) as string[])];
  } else { par.city = city; }
  // cùng hệ gene: cha mẹ thừa hưởng ông bà và có nét chung với nhân vật chính
  dad.appearance = mixAppearances(inheritAppearance(ongNoi.appearance, baNoi.appearance, false), self.appearance, false);
  mom.appearance = mixAppearances(self.appearance, inheritAppearance(ongNgoai.appearance, baNgoai.appearance, true), true);
  marry(dad, mom, birthYear - ri(1, 8));
  dad.events.push(`Kết hôn với ${mom.name}.`); mom.events.push(`Kết hôn với ${dad.name}.`);

  // cô/chú/bác (nội) và cậu/dì (ngoại) + bạn đời + anh chị em họ
  const uncles: Person[] = [];
  const mkSiblingOf = (parent: Person, gp: Person[], sur?: string) => {
    const female = Math.random() > 0.5;
    const by = parent.birthYear + ri(-9, 9);
    const sideC = gp[0]!.citizenship?.[0] ?? country;
    const p = add(makePerson({ female, birthYear: by, country: sideC, city: cityIn(sideC), name: nameFor(sideC, female, sideC === country ? sur : undefined), parents: [gp[0]!.id, gp[1]!.id], closeness: ri(35, 75) }));
    setChildHeritage(p, gp[0], gp[1]);
    uncles.push(p);
    if (birthYear - by > 24 && Math.random() > 0.3) {
      const spC = Math.random() < 0.28 ? foreignCode(sideC) : sideC;
      const sp = add(makePerson({ female: !female, birthYear: by + ri(-4, 4), country: spC, city: cityIn(spC), closeness: ri(30, 65) }));
      if (spC !== sideC) { sp.events.push(`Kết hôn xuyên biên giới: ${countryOf(spC).flag} ${countryOf(spC).name} × ${countryOf(sideC).flag} ${countryOf(sideC).name}, sống ở ${p.city}.`); sp.country = sideC; sp.city = p.city; }
      marry(p, sp, by + ri(23, 30));
      for (let i = 0, n = ri(0, 2); i < n; i++) {
        const cb = Math.min(birthYear + ri(-6, 2), birthYear);
        const cf = Math.random() > 0.5;
        const cousin = add(makePerson({
          female: cf, birthYear: cb, country: sideC, city: p.city,
          name: nameFor(sideC, cf, female ? undefined : (sideC === country ? sur : undefined)),
          parents: female ? [sp.id, p.id] : [p.id, sp.id], closeness: ri(40, 80),
          appearance: inheritAppearance(female ? sp.appearance : p.appearance, female ? p.appearance : sp.appearance, cf),
          job: birthYear - cb < 18 ? "Học sinh" : pick(CAREERS).name,
        }));
        setChildHeritage(cousin, female ? sp : p, female ? p : sp);
      }
    }
    return p;
  };
  for (let i = 0, n = ri(1, 3); i < n; i++) mkSiblingOf(dad, [ongNoi, baNoi], surname);
  for (let i = 0, n = ri(1, 3); i < n; i++) mkSiblingOf(mom, [ongNgoai, baNgoai], surnameOf(ongNgoai.name, country));

  // anh chị em ruột
  for (let i = 0, n = ri(0, 2); i < n; i++) {
    const by = birthYear - ri(2, 9);
    const f = Math.random() > 0.5;
    const sib = add(makePerson({
      female: f, birthYear: by, country, city, name: nameFor(country, f, surname),
      parents: [dad.id, mom.id], closeness: ri(60, 95),
      appearance: inheritAppearance(dad.appearance, mom.appearance, f),
      job: birthYear - by < 6 ? "Mẫu giáo" : birthYear - by < 18 ? "Học sinh" : pick(CAREERS).name,
      talent: Math.random() > 0.5 ? dad.talent : mom.talent, risk: Math.random() > 0.5 ? dad.risk : mom.risk,
    }));
    setChildHeritage(sib, dad, mom);
  }

  const me = add({
    id: pid(), name: self.name, female: self.female, birthYear, deathYear: null,
    country, city, birthPlace: `${city}, ${countryOf(country).name}`, job: "—",
    traits: [], health: 90, closeness: 100, appearance: self.appearance,
    parents: [dad.id, mom.id], spouses: [], events: [`Chào đời ở ${city}, ${countryOf(country).name} năm ${birthYear}.`],
    talent: Math.random() > 0.5 ? dad.talent : mom.talent, risk: Math.random() > 0.5 ? dad.risk : mom.risk,
  });
  setChildHeritage(me, dad, mom, false); // tên người chơi tự đặt, không đổi
  if (isMixed(me)) me.events.push(`Con lai ${heritageOf(me).map(x => `${countryOf(x.code).flag} ${countryOf(x.code).name} ${x.pct}%`).join(" + ")} — sinh ở ${city}, quốc tịch ${me.citizenship?.map(x => countryOf(x).name).join(" & ")}.`);
  // ---- hoàn cảnh gia đình: cây gia phả khớp đúng câu chuyện ----
  const sit = self.situation ?? "du";
  const alive = (x: Person) => { x.deathYear = null; x.job = x.job.replace("Trước đây: ", ""); if (x.job === "Nghỉ hưu") x.job = "Nghỉ hưu"; };
  const lose = (x: Person, why: string) => { x.deathYear = birthYear - ri(0, 2); x.events.push(why); x.job = `Trước đây: ${x.job}`; };
  if (sit === "chi-me") { lose(dad, "Mất sớm, để lại mẹ một mình nuôi con."); mom.closeness = 98; me.notes = "Chỉ còn mẹ — mẹ là người giám hộ."; }
  if (sit === "chi-bo") { lose(mom, "Mất sớm, bố gà trống nuôi con."); dad.closeness = 98; me.notes = "Chỉ còn bố — bố là người giám hộ."; }
  if (sit === "ly-hon") {
    dad.spouses.forEach(x => { if (x.id === mom.id) x.to = birthYear + ri(1, 4); });
    mom.spouses.forEach(x => { if (x.id === dad.id) x.to = birthYear + ri(1, 4); });
    dad.city = nearby(); me.notes = "Bố mẹ ly hôn — sống chính với mẹ, cuối tuần với bố.";
    dad.events.push("Ly hôn, vẫn chu cấp và đón con cuối tuần."); mom.events.push("Ly hôn, nuôi con là chính.");
  }
  if (sit === "mo-coi-ong-ba") {
    lose(dad, "Mất trong một biến cố khi con còn rất nhỏ."); lose(mom, "Mất trong cùng biến cố ấy.");
    [ongNoi, baNoi].forEach(alive); ongNoi.closeness = 97; baNoi.closeness = 99;
    me.notes = "Mồ côi cha mẹ — ông bà nội là người giám hộ.";
    baNoi.events.push("Đón cháu về nuôi từ khi còn ẵm ngửa.");
  }
  if (sit === "ong-ba" || sit === "xa") {
    [ongNgoai, baNgoai].forEach(alive); baNgoai.closeness = 98;
    dad.city = sit === "xa" ? "Nước ngoài" : nearby(); mom.city = dad.city;
    me.notes = sit === "xa" ? "Cha mẹ đi làm ở nước ngoài — ông bà ngoại chăm sóc." : "Sống với ông bà ngoại, cha mẹ đi làm xa.";
  }
  if (sit === "ho-hang") {
    lose(mom, "Mất sớm."); dad.city = nearby();
    const g0 = uncles[0]; if (g0) { g0.closeness = 96; g0.events.push("Nhận làm người giám hộ cho cháu."); me.notes = `Ở với ${g0.name} — họ hàng là người giám hộ.`; }
  }
  if (sit === "nuoi" || sit === "bao-tro") {
    me.adopted = true;
    me.notes = sit === "nuoi" ? "Được gia đình này nhận nuôi từ nhỏ — cha mẹ nuôi là người giám hộ." : "Lớn lên trong gia đình bảo trợ ấm áp.";
    dad.events.push(sit === "nuoi" ? "Nhận con nuôi sau nhiều năm chờ đợi." : "Nhận bảo trợ một em bé.");
    mom.events.push(sit === "nuoi" ? "Ngày đón con về là ngày đẹp nhất đời." : "Mở cửa nhà cho một đứa trẻ cần mái ấm.");
  }
  if (sit === "ghep") {
    dad.spouses.forEach(x => { if (x.id === mom.id) x.to = birthYear - ri(1, 3); });
    mom.spouses.forEach(x => { if (x.id === dad.id) x.to = birthYear - ri(1, 3); });
    const step = add(makePerson({ female: false, birthYear: momBirth + ri(-4, 2), country, city, closeness: ri(55, 85) }));
    marry(step, mom, birthYear + ri(2, 5)); step.events.push("Cha dượng — đến sau, ở lại lâu.");
    const sf = Math.random() > 0.5;
    add(makePerson({ female: sf, birthYear: birthYear - ri(1, 6), country, city, parents: [step.id, null], closeness: ri(50, 90), job: "Học sinh", notes: "Anh/chị em kế" }));
    me.notes = "Gia đình ghép: mẹ, cha dượng và anh chị em kế.";
  }
  if (sit === "da-the-he") { [ongNoi, baNoi].forEach(x => { alive(x); x.city = city; x.closeness = 94; }); me.notes = "Ba thế hệ một mái nhà."; }
  return { people, selfId: me.id };
}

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

/* ---------------- GEDCOM 5.5.1 / 7 ---------------- */
export function exportGedcom(t: FamilyTree, opts?: { hideLiving?: boolean; version?: "5.5.1" | "7.0" }): string {
  const v = opts?.version ?? "5.5.1";
  const ids = new Map(t.people.map((p, i) => [p.id, `@I${i + 1}@`]));
  const lines = [
    "0 HEAD", "1 SOUR MotDoi", "2 NAME Một Đời — Life Simulator", "1 GEDC", `2 VERS ${v}`,
    ...(v === "5.5.1" ? ["2 FORM LINEAGE-LINKED", "1 CHAR UTF-8"] : []),
    "1 LANG vi",
  ];
  const fams: { id: string; husb?: string; wife?: string; children: string[]; marr?: number }[] = [];
  const famKey = new Map<string, typeof fams[number]>();
  const famFor = (a: string | null, b: string | null) => {
    const k = [a ?? "", b ?? ""].sort().join("|");
    let f = famKey.get(k);
    if (!f) {
      f = { id: `@F${fams.length + 1}@`, children: [] };
      const pa = personOf(t, a), pb = personOf(t, b);
      for (const p of [pa, pb]) if (p) { if (p.female) f.wife = p.id; else f.husb = p.id; }
      famKey.set(k, f); fams.push(f);
    }
    return f;
  };
  for (const p of t.people) {
    if (p.parents.some(Boolean)) famFor(p.parents[0] ?? null, p.parents[1] ?? null).children.push(p.id);
    for (const s of p.spouses) { const f = famFor(p.id, s.id); f.marr = s.from; }
  }
  for (const p of t.people) {
    const hidden = opts?.hideLiving && !p.deathYear && p.id !== t.selfId;
    lines.push(`0 ${ids.get(p.id)} INDI`);
    const sur = surnameOf(p.name, p.country);
    const given = p.name.replace(sur, "").trim();
    lines.push(hidden ? "1 NAME Người còn sống /Riêng tư/" : `1 NAME ${given} /${sur}/`);
    lines.push(`1 SEX ${p.female ? "F" : "M"}`);
    if (!hidden) {
      lines.push("1 BIRT", `2 DATE ${p.birthYear}`);
      if (p.birthPlace) lines.push(`2 PLAC ${p.birthPlace}`);
      if (p.job && p.job !== "—") lines.push(`1 OCCU ${p.job}`);
      lines.push(`1 RESI`, `2 PLAC ${p.city}, ${countryOf(p.country).name}`);
      if (p.notes) lines.push(`1 NOTE ${p.notes.replace(/\n/g, " ")}`);
      if (p.adopted) lines.push("1 ADOP");
    }
    if (p.deathYear) lines.push("1 DEAT", `2 DATE ${p.deathYear}`);
    for (const f of fams) {
      if (f.children.includes(p.id)) lines.push(`1 FAMC ${f.id}`);
      if (f.husb === p.id || f.wife === p.id) lines.push(`1 FAMS ${f.id}`);
    }
  }
  for (const f of fams) {
    lines.push(`0 ${f.id} FAM`);
    if (f.husb) lines.push(`1 HUSB ${ids.get(f.husb)}`);
    if (f.wife) lines.push(`1 WIFE ${ids.get(f.wife)}`);
    if (f.marr) lines.push("1 MARR", `2 DATE ${f.marr}`);
    for (const c of f.children) lines.push(`1 CHIL ${ids.get(c)}`);
  }
  lines.push("0 TRLR");
  return lines.join("\n") + "\n";
}

export interface GedcomPreview { people: Person[]; families: number; duplicates: string[]; version: string }
export function parseGedcom(text: string, fallbackCountry: string, fallbackCity: string): GedcomPreview {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  type Rec = { tag: string; xref: string; rows: { level: number; tag: string; value: string }[] };
  const recs: Rec[] = [];
  let cur: Rec | null = null, version = "";
  for (const line of lines) {
    const m = line.match(/^(\d+)\s+(?:(@[^@]+@)\s+)?(\S+)(?:\s+(.*))?$/);
    if (!m) continue;
    const [, lv, xref, tag, value = ""] = m;
    if (tag === "VERS" && !version) version = value.trim();
    if (lv === "0") { cur = { tag: tag!, xref: xref ?? "", rows: [] }; recs.push(cur); }
    else if (cur) cur.rows.push({ level: +lv!, tag: tag!, value: value.trim() });
  }
  const yearOf = (s: string) => { const m = s.match(/(\d{4})/); return m ? +m[1]! : 0; };
  const byXref = new Map<string, Person>();
  for (const r of recs.filter(x => x.tag === "INDI")) {
    let name = "Không tên", female = false, birthYear = 0, deathYear: number | null = null;
    let birthPlace = "", job = "", notes = "", adopted = false, ctx = "";
    for (const row of r.rows) {
      if (row.level === 1) ctx = row.tag;
      if (row.tag === "NAME" && row.level === 1) name = row.value.replace(/\//g, "").replace(/\s+/g, " ").trim() || name;
      if (row.tag === "SEX") female = /^F/i.test(row.value);
      if (row.tag === "OCCU") job = row.value;
      if (row.tag === "NOTE" && row.level === 1) notes = row.value;
      if (row.tag === "ADOP") adopted = true;
      if (row.tag === "DATE" && ctx === "BIRT") birthYear = yearOf(row.value);
      if (row.tag === "DATE" && ctx === "DEAT") deathYear = yearOf(row.value) || null;
      if (row.tag === "PLAC" && ctx === "BIRT") birthPlace = row.value;
    }
    const p = makePerson({
      female, birthYear: birthYear || 1980, country: fallbackCountry, city: fallbackCity,
      name, deathYear, birthPlace, job: job || "—", notes, adopted, closeness: 60,
    });
    byXref.set(r.xref, p);
  }
  let families = 0;
  for (const r of recs.filter(x => x.tag === "FAM")) {
    families++;
    let husb: Person | undefined, wife: Person | undefined, marr = 0, ctx = "";
    const kids: Person[] = [];
    for (const row of r.rows) {
      if (row.level === 1) ctx = row.tag;
      if (row.tag === "HUSB") husb = byXref.get(row.value);
      if (row.tag === "WIFE") wife = byXref.get(row.value);
      if (row.tag === "CHIL") { const k = byXref.get(row.value); if (k) kids.push(k); }
      if (row.tag === "DATE" && ctx === "MARR") marr = yearOf(row.value);
    }
    if (husb && wife && !husb.spouses.some(s => s.id === wife!.id)) marry(husb, wife, marr || Math.min(husb.birthYear, wife.birthYear) + 25);
    for (const k of kids) k.parents = [husb?.id ?? null, wife?.id ?? null];
  }
  const people = [...byXref.values()];
  const seen = new Map<string, number>();
  people.forEach(p => seen.set(`${p.name}|${p.birthYear}`, (seen.get(`${p.name}|${p.birthYear}`) ?? 0) + 1));
  return { people, families, duplicates: [...seen].filter(([, n]) => n > 1).map(([k]) => k.replace("|", " · sinh ")), version: version || "?" };
}
