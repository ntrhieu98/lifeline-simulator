import { countryOf } from "@/game/lookup";
import { surnameOf } from "./heritage";
import { personOf } from "./kinship";
import { makePerson, marry } from "./person";
import type { FamilyTree, Person } from "./types";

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
