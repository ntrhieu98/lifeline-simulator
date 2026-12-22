import { CAREERS } from "@/data/content";
import { mixAppearances, type Appearance } from "@/game/appearance";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import { foreignCode, heritageOf, inheritAppearance, isMixed, langOf, nameFor, setChildHeritage, surnameOf } from "./heritage";
import { makePerson, marry, pid } from "./person";
import type { FamilyTree, Person } from "./types";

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
