import { ALL_COUNTRIES } from "@/data/geo/geo";
import { DEFAULT_FACE, DEFAULT_MAKEUP, faceOf, randomAppearance, type Appearance } from "@/game/appearance";
import { countryOf } from "@/game/lookup";
import { pick, ri } from "@/game/random";
import type { Person } from "./types";

export const heritageOf = (p: Person) => p.heritage?.length ? p.heritage : [{ code: p.citizenship?.[0] ?? p.country, pct: 100 }];
export const isMixed = (p: Person) => heritageOf(p).length > 1;

export function mixHeritage(a?: Person | null, b?: Person | null): { code: string; pct: number }[] {
  const m = new Map<string, number>();
  for (const p of [a, b]) if (p) for (const x of heritageOf(p)) m.set(x.code, (m.get(x.code) ?? 0) + x.pct / (a && b ? 2 : 1));
  const rows = [...m].map(([code, pct]) => ({ code, pct: Math.round(pct) })).filter(x => x.pct > 0).sort((x, y) => y.pct - x.pct);
  if (rows[0]) rows[0].pct += 100 - rows.reduce((t, x) => t + x.pct, 0);
  return rows;
}
export const langOf = (code: string) => countryOf(code).languages?.[0];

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
export const TALENTS = ["âm nhạc", "toán học", "thể thao", "vẽ", "ngôn ngữ", "kinh doanh", "kỹ thuật", "nấu ăn", "văn chương", "ngoại giao"];
export const RISKS = ["huyết áp cao", "tiểu đường", "cận thị", "tim mạch", "xương khớp", "dị ứng", "không rõ bệnh di truyền"];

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
