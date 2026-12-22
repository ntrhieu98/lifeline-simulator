import { useMemo, useRef, useState } from "react";
import { Download, Heart, Maximize, Phone, Upload, X, ZoomIn, ZoomOut } from "lucide-react";
import { Character3D } from "@/components/Character3D";
import { ageStage } from "@/game/ages";
import { exportGedcom, parseGedcom, type GedcomPreview } from "@/game/family/gedcom";
import { heritageOf, isMixed } from "@/game/family/heritage";
import { ageIn, childrenOf, personOf, relationLabel, sideOf } from "@/game/family/kinship";
import type { FamilyTree, Person } from "@/game/family/types";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { ri } from "@/game/random";
import { ensureExtra } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

const NODE_W = 140, NODE_H = 74, GAP_X = 18, GAP_Y = 46;
/** Màu chủ đạo của cờ cho dải dual-flag (nước khác lấy màu ổn định theo mã). */
const FLAG_COLORS: Record<string, [string, string]> = {
  VN: ["#da251d", "#ffdd00"], KR: ["#cd2e3a", "#0047a0"], JP: ["#ffffff", "#bc002d"], CN: ["#de2910", "#ffde00"],
  TW: ["#fe0000", "#000095"], US: ["#b22234", "#3c3b6e"], AU: ["#00247d", "#e4002b"], DE: ["#111111", "#dd0000"],
  FR: ["#0055a4", "#ef4135"], GB: ["#012169", "#c8102e"], CA: ["#ff0000", "#ffffff"], SG: ["#ef3340", "#ffffff"],
  TH: ["#a51931", "#2d2a4a"], PH: ["#0038a8", "#ce1126"], IN: ["#ff9933", "#138808"], ID: ["#e70011", "#ffffff"],
  MY: ["#010066", "#cc0001"], KH: ["#032ea1", "#e00025"], LA: ["#ce1126", "#002868"], MM: ["#fecb00", "#34b233"],
  IT: ["#008c45", "#cd212a"], ES: ["#aa151b", "#f1bf00"], RU: ["#ffffff", "#d52b1e"], UA: ["#005bbb", "#ffd500"],
  TR: ["#e30a17", "#ffffff"], AE: ["#00732f", "#ff0000"], NZ: ["#00247d", "#cc142b"], CZ: ["#11457e", "#d7141a"],
  PL: ["#ffffff", "#dc143c"], BR: ["#009c3b", "#ffdf00"], MX: ["#006847", "#ce1126"], CH: ["#ff0000", "#ffffff"],
  NL: ["#ae1c28", "#21468b"], SE: ["#006aa7", "#fecc00"], NO: ["#ba0c2f", "#00205b"], DK: ["#c60c30", "#ffffff"],
  FI: ["#002f6c", "#ffffff"], PT: ["#046a38", "#da291c"], GR: ["#0d5eaf", "#ffffff"], EG: ["#ce1126", "#111111"],
  NG: ["#008751", "#ffffff"], ZA: ["#007a4d", "#ffb612"], KE: ["#111111", "#bb0000"], MA: ["#c1272d", "#006233"],
  AR: ["#74acdf", "#ffffff"], CO: ["#fcd116", "#003893"], PE: ["#d91023", "#ffffff"], CL: ["#0039a6", "#d52b1e"],
};
const flagColors = (code: string): [string, string] =>
  FLAG_COLORS[code] ?? [`hsl(${(code.charCodeAt(0) * 47 + (code.charCodeAt(1) || 0) * 13) % 360} 62% 42%)`, `hsl(${(code.charCodeAt(0) * 47 + 140) % 360} 70% 58%)`];
/** Dải màu cờ theo đúng tỷ lệ heritage: con lai Việt–Hàn là đỏ/vàng + đỏ/xanh. */
function HeritageStrip({ p, h = 5 }: { p: Person; h?: number }) {
  return (
    <span className="flex w-full overflow-hidden rounded-full" style={{ height: h }} aria-hidden>
      {heritageOf(p).map(x => (
        <span key={x.code} style={{ width: `${x.pct}%`, background: `linear-gradient(90deg, ${flagColors(x.code)[0]} 55%, ${flagColors(x.code)[1]})` }} />
      ))}
    </span>
  );
}
const flagsOf = (p: Person) => heritageOf(p).slice(0, 3).map(x => countryOf(x.code).flag).join("");

function generations(t: FamilyTree) {
  const gen = new Map<string, number>([[t.selfId, 0]]);
  let changed = true, guard = 0;
  while (changed && guard++ < 30) {
    changed = false;
    for (const p of t.people) {
      const g = gen.get(p.id);
      if (g !== undefined) {
        for (const par of p.parents) if (par && !gen.has(par)) { gen.set(par, g - 1); changed = true; }
        for (const s of p.spouses) if (!gen.has(s.id)) { gen.set(s.id, g); changed = true; }
        for (const c of childrenOf(t, p.id)) if (!gen.has(c.id)) { gen.set(c.id, g + 1); changed = true; }
      }
    }
  }
  t.people.forEach(p => { if (!gen.has(p.id)) gen.set(p.id, 0); });
  return gen;
}

export function FamilyTab({ game, update, setNotice }: {
  game: Game; update: UpdateFn; setNotice: (s: string) => void;
}) {
  const tree = game.familyTree!;
  const [selId, setSelId] = useState(tree.selfId);
  const [filter, setFilter] = useState("Tất cả");
  const [scale, setScale] = useState(0.82);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const [preview, setPreview] = useState<GedcomPreview | null>(null);
  const [rootPick, setRootPick] = useState("");
  const [hideLiving, setHideLiving] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => tree.people.filter(p => {
    if (filter === "Nội") return sideOf(tree, p) === "noi" || p.id === tree.selfId;
    if (filter === "Ngoại") return sideOf(tree, p) === "ngoai" || p.id === tree.selfId;
    if (filter === "Còn sống") return !p.deathYear;
    if (filter === "Đã mất") return !!p.deathYear || p.id === tree.selfId;
    if (filter === "Lai & nước ngoài") return isMixed(p) || (p.citizenship?.[0] ?? p.country) !== game.country || p.id === tree.selfId;
    return true;
  }), [tree, filter]);

  const layout = useMemo(() => {
    const gen = generations(tree);
    const rows = new Map<number, Person[]>();
    visible.forEach(p => { const g = gen.get(p.id) ?? 0; rows.set(g, [...(rows.get(g) ?? []), p]); });
    const gens = [...rows.keys()].sort((a, b) => a - b);
    const pos = new Map<string, { x: number; y: number }>();
    const maxRow = Math.max(1, ...[...rows.values()].map(r => r.length));
    const width = maxRow * (NODE_W + GAP_X) + 40;
    gens.forEach((g, ri2) => {
      const row = rows.get(g)!.sort((a, b) => a.birthYear - b.birthYear);
      const rowW = row.length * (NODE_W + GAP_X);
      row.forEach((p, i) => pos.set(p.id, { x: (width - rowW) / 2 + i * (NODE_W + GAP_X) + 20, y: ri2 * (NODE_H + GAP_Y) + 16 }));
    });
    return { pos, width, height: gens.length * (NODE_H + GAP_Y) + 30, gens, gen };
  }, [tree, visible]);

  const sel = personOf(tree, selId) ?? personOf(tree, tree.selfId)!;
  const selAge = ageIn(sel, game.year);
  const alive = tree.people.filter(p => !p.deathYear).length;

  const download = (name: string, text: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  };
  const importFile = async (f: File) => {
    try {
      const text = await f.text();
      if (!/0 HEAD|INDI/.test(text)) throw new Error("File không giống GEDCOM (.ged). GEDZIP .gdz chưa hỗ trợ — hãy giải nén lấy file .ged bên trong.");
      const p = parseGedcom(text, game.country, game.city);
      if (!p.people.length) throw new Error("Không tìm thấy người nào (INDI) trong file.");
      setPreview(p);
      setRootPick(p.people.find(x => !x.deathYear)?.id ?? p.people[0]!.id);
    } catch (e) { setNotice(e instanceof Error ? e.message : "Không đọc được file gia phả."); }
  };
  const confirmImport = () => {
    if (!preview) return;
    update(g => {
      const root = preview.people.find(p => p.id === rootPick) ?? preview.people[0]!;
      // nhân vật gốc trong file = chính người chơi: giữ tên/tuổi hiện tại, nhận quan hệ từ file
      root.name = g.name; root.female = g.female; root.birthYear = g.year - g.age;
      root.country = g.country; root.city = g.city; root.appearance = g.appearance; root.deathYear = null;
      g.familyTree = { people: preview.people, selfId: root.id };
      log(g, `Gia phả gia đình được nhập từ file GEDCOM: ${preview.people.length} người, ${preview.families} gia đình.`);
      return `Đã nhập gia phả: ${preview.people.length} người. Cây gia đình giờ là của nhà bạn thật.`;
    }, { silent: false });
    setPreview(null);
  };

  const interact = (kind: string) => update(g => {
    ensureExtra(g);
    const p = personOf(g.familyTree!, sel.id); if (!p) return;
    const label = relationLabel(g.familyTree!, p);
    if (kind === "call") {
      p.closeness = clamp(p.closeness + ri(4, 10));
      applyFx(g, { happy: 5, social: 4, stress: -4 });
      const msg = `Bạn gọi cho ${label.toLowerCase()} ${p.name} ở ${p.city}. Chuyện nhà, chuyện sức khỏe, và câu quen thuộc: “Bao giờ về?”`;
      log(g, msg); return msg;
    }
    if (kind === "gift") {
      if (g.money < 300) return "Chưa đủ tiền mua quà tử tế.";
      p.closeness = clamp(p.closeness + ri(7, 14));
      applyFx(g, { money: -300, happy: 6, social: 3 });
      const msg = `Bạn gửi quà cho ${label.toLowerCase()} ${p.name}. Người nhận gọi lại ngay, giọng vui thấy rõ.`;
      log(g, msg); return msg;
    }
    p.closeness = clamp(p.closeness + ri(8, 16));
    applyFx(g, { happy: 9, social: 6, stress: -6, money: -180 });
    const msg = `Bạn về thăm ${label.toLowerCase()} ${p.name} ở ${p.city}, ${countryOf(p.country).name}. Một bữa cơm nhà đúng nghĩa.`;
    log(g, msg); return msg;
  }, { act: "family-interact", cost: 1 });

  const chip = (on: boolean) => `min-h-9 shrink-0 rounded-full px-3 text-xs font-bold ${on ? "bg-white text-black" : "bg-white/8"}`;
  return (
    <main className="px-4 pt-4 pb-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Gia phả</h2>
          <p className="text-xs text-[var(--dim)]">{tree.people.length} người · {alive} còn sống · {layout.gens.length} thế hệ — kéo để di chuyển, bấm từng người</p>
        </div>
        <div className="flex gap-1.5">
          <button type="button" aria-label="Thu nhỏ cây" onClick={() => setScale(s => Math.max(0.35, s - 0.14))} className="grid h-10 w-10 place-items-center rounded-full bg-white/8"><ZoomOut size={16} /></button>
          <button type="button" aria-label="Phóng to cây" onClick={() => setScale(s => Math.min(1.6, s + 0.14))} className="grid h-10 w-10 place-items-center rounded-full bg-white/8"><ZoomIn size={16} /></button>
          <button type="button" aria-label="Đặt lại khung nhìn" onClick={() => { setScale(0.82); setPan({ x: 0, y: 0 }); }} className="grid h-10 w-10 place-items-center rounded-full bg-white/8"><Maximize size={15} /></button>
        </div>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-2.5">
        {["Tất cả", "Nội", "Ngoại", "Lai & nước ngoài", "Còn sống", "Đã mất"].map(f => (
          <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={chip(filter === f)}>{f}</button>
        ))}
      </div>

      <div className="relative h-[430px] touch-none overflow-hidden rounded-3xl border border-[var(--border)] bg-[radial-gradient(ellipse_at_50%_0%,#1d2438_0%,#121726_70%)]"
        role="application" aria-label="Cây gia phả tương tác — kéo để di chuyển"
        onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
        onPointerMove={e => { if (drag.current) setPan({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y }); }}
        onPointerUp={() => { drag.current = null; }}
        onWheel={e => setScale(s => Math.max(0.35, Math.min(1.6, s - e.deltaY * 0.001)))}>
        <div className="absolute left-1/2 top-2" style={{ width: layout.width, height: layout.height, transform: `translate(calc(-50% + ${pan.x}px), ${pan.y}px) scale(${scale})`, transformOrigin: "top center" }}>
          <svg className="absolute inset-0" width={layout.width} height={layout.height} aria-hidden="true">
            {visible.flatMap(p => {
              const c = layout.pos.get(p.id); if (!c) return [];
              return p.parents.flatMap(par => {
                const pp = par ? layout.pos.get(par) : undefined;
                if (!pp) return [];
                const x1 = pp.x + NODE_W / 2, y1 = pp.y + NODE_H, x2 = c.x + NODE_W / 2, y2 = c.y;
                return [<path key={`${par}-${p.id}`} d={`M ${x1} ${y1} C ${x1} ${y1 + 26}, ${x2} ${y2 - 26}, ${x2} ${y2}`}
                  fill="none" stroke={p.adopted ? "#3ec6b8" : "#c8a24a"} strokeWidth="1.6" strokeDasharray={p.adopted ? "5 4" : undefined} opacity="0.65" />];
              });
            })}
            {visible.flatMap(p => p.spouses.flatMap(s => {
              const a = layout.pos.get(p.id), b = layout.pos.get(s.id);
              if (!a || !b || p.id > s.id) return [];
              return [<line key={`m-${p.id}-${s.id}`} x1={a.x + NODE_W / 2} y1={a.y + NODE_H / 2} x2={b.x + NODE_W / 2} y2={b.y + NODE_H / 2}
                stroke="#f08ac0" strokeWidth="1.6" opacity="0.55" />];
            }))}
          </svg>
          {visible.map(p => {
            const pos = layout.pos.get(p.id)!;
            const isSelf = p.id === tree.selfId;
            return (
              <button key={p.id} type="button" onClick={() => setSelId(p.id)} aria-pressed={sel.id === p.id}
                aria-label={`${relationLabel(tree, p)} ${p.name}`}
                className={`absolute rounded-2xl border px-2 py-1.5 text-left ${isSelf ? "border-[var(--accent)] bg-[var(--accent)]/22" : sel.id === p.id ? "border-white bg-white/14" : "border-[var(--border)] bg-[#1c2336]"} ${p.deathYear ? "opacity-55" : ""}`}
                style={{ left: pos.x, top: pos.y, width: NODE_W, height: NODE_H }}>
                <HeritageStrip p={p} />
                <span className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] font-black uppercase tracking-wide text-[var(--accent)]">{relationLabel(tree, p)}</span>
                  <span className="shrink-0 text-[12px] leading-none" title={heritageOf(p).map(x => `${countryOf(x.code).name} ${x.pct}%`).join(" + ")}>{flagsOf(p)}</span>
                </span>
                <b className="block truncate text-[13px] leading-tight">{p.female ? "♀" : "♂"} {p.name}</b>
                <span className="num block truncate text-[11px] text-[var(--dim)]">{p.birthYear}{p.deathYear ? `–${p.deathYear} ✝` : ` · ${ageIn(p, game.year)} tuổi`}{isMixed(p) ? ` · lai ${heritageOf(p).map(x => `${x.code} ${x.pct}%`).join("/")}` : ""}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="mt-4 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
        <Character3D key={sel.id} appearance={sel.id === tree.selfId ? game.appearance : sel.appearance}
          age={Math.max(0, selAge)} female={sel.female} sky={countryOf(sel.country).sky}
          seed={sel.name.length * 97 + sel.birthYear} wealth={1} lowQuality={game.lowQuality} height={300}
          pose={selAge < 4 ? "idle" : "idle_look_around"} />
        <div className="p-4">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">{relationLabel(tree, sel)} · {ageStage(Math.max(0, selAge))[1]}</p>
          <h3 className="text-2xl font-black">{sel.name}</h3>
          <p className="text-sm text-[var(--dim)]">
            Sinh {sel.birthYear}{sel.birthPlace ? ` ở ${sel.birthPlace}` : ""}{sel.deathYear ? ` · mất ${sel.deathYear}, thọ ${selAge} tuổi` : ` · ${selAge} tuổi`} · {sel.city}, {countryOf(sel.country).flag} {countryOf(sel.country).name}
          </p>
          <div className="mt-3 rounded-2xl bg-white/[.045] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b className="text-sm">{flagsOf(sel)} {isMixed(sel) ? "Con lai hai dòng máu" : "Nguồn gốc"}</b>
              <span className="num text-xs font-black text-[var(--accent)]">{heritageOf(sel).map(x => `${countryOf(x.code).flag} ${countryOf(x.code).name} ${x.pct}%`).join("  +  ")}</span>
            </div>
            <div className="mt-2"><HeritageStrip p={sel} h={10} /></div>
            <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-4">
              <div><dt className="text-[11px] font-bold text-[var(--dim)]">Quốc tịch</dt><dd className="font-bold">{(sel.citizenship?.length ? sel.citizenship : [sel.country]).map(x => `${countryOf(x).flag} ${countryOf(x).name}`).join(" & ")}</dd></div>
              <div><dt className="text-[11px] font-bold text-[var(--dim)]">Nơi sinh</dt><dd className="font-bold">{sel.birthPlace ?? sel.city}</dd></div>
              <div><dt className="text-[11px] font-bold text-[var(--dim)]">Đang sống</dt><dd className="font-bold">{sel.city}, {countryOf(sel.country).name}</dd></div>
              <div><dt className="text-[11px] font-bold text-[var(--dim)]">Ngôn ngữ</dt><dd className="font-bold">{sel.languages?.length ? sel.languages.join(" · ") : "—"}</dd></div>
            </dl>
            {(sel.gene || sel.nickname) && (
              <p className="pt-2 text-xs leading-relaxed text-[var(--dim)]">
                {sel.gene && <>Gene riêng: cao dự kiến <b className="text-[var(--text)]">{sel.gene.heightCm} cm</b> · {sel.gene.faceMix} · mắt {sel.gene.iris || "nâu"} · <span className="inline-block h-3 w-3 rounded-full align-[-2px]" style={{ background: sel.gene.skin }} /> da <span className="inline-block h-3 w-3 rounded-full align-[-2px]" style={{ background: sel.gene.hair }} /> tóc — anh chị em cùng nguồn gốc vẫn khác genome. </>}
                {sel.nickname && <>Biệt danh: {sel.nickname}.</>}
              </p>
            )}
            {isMixed(sel) && <p className="pt-2 text-xs leading-relaxed text-[var(--dim)]">Hai quê, hai mâm cơm ngày lễ, hai cách gọi ông bà — và một hộ chiếu có thể thành hai. Avatar pha trộn nét của cả cha lẫn mẹ, không phải một phía thắng hết.</p>}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
            <span className="rounded-full bg-white/6 px-2.5 py-1">{sel.job}</span>
            {sel.traits.map(t => <span key={t} className="rounded-full bg-white/6 px-2.5 py-1">{t}</span>)}
            {sel.talent && <span className="rounded-full bg-[var(--teal)]/15 px-2.5 py-1 text-[var(--teal)]">Năng khiếu: {sel.talent}</span>}
            {sel.risk && <span className="rounded-full bg-[var(--coral)]/12 px-2.5 py-1">Di truyền: {sel.risk}</span>}
            {!sel.deathYear && <span className="rounded-full bg-white/6 px-2.5 py-1">Sức khỏe {sel.health} · Gắn bó {sel.closeness}</span>}
            {sel.adopted && <span className="rounded-full bg-white/6 px-2.5 py-1">Con nuôi</span>}
          </div>
          <div className="mt-3 space-y-1 text-sm">
            {sel.parents.some(Boolean) && <p><span className="text-[var(--dim)]">Cha mẹ:</span> {sel.parents.map(x => personOf(tree, x)?.name).filter(Boolean).join(" & ")}</p>}
            {!!sel.spouses.length && <p><span className="text-[var(--dim)]">Bạn đời:</span> {sel.spouses.map(s => `${personOf(tree, s.id)?.name ?? ""} (${s.from}${s.to ? `–${s.to}` : ""})`).join(", ")}</p>}
            {!!childrenOf(tree, sel.id).length && <p><span className="text-[var(--dim)]">Con:</span> {childrenOf(tree, sel.id).map(c => c.name).join(", ")}</p>}
            {sel.notes && <p className="text-[var(--dim)]">{sel.notes}</p>}
          </div>
          {!!sel.events.length && (
            <ul className="mt-2.5 space-y-1 border-t border-[var(--border)] pt-2.5 text-[13px] text-[var(--dim)]">
              {sel.events.slice(-5).map((e, i) => <li key={i}>· {e}</li>)}
            </ul>
          )}
          {!sel.deathYear && sel.id !== tree.selfId && game.age >= 4 && (
            <div className="mt-3.5 grid grid-cols-3 gap-2">
              <button type="button" disabled={game.actionsLeft <= 0} onClick={() => interact("call")} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-xs font-bold disabled:opacity-40"><Phone size={14} /> Gọi điện</button>
              <button type="button" disabled={game.actionsLeft <= 0} onClick={() => interact("gift")} className="min-h-11 rounded-xl bg-white/8 text-xs font-bold disabled:opacity-40">Gửi quà</button>
              <button type="button" disabled={game.actionsLeft <= 0} onClick={() => interact("visit")} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-xs font-bold text-[var(--on-accent)] disabled:opacity-40"><Heart size={14} /> Về thăm</button>
            </div>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="font-black">Gia phả thật của bạn — GEDCOM</h3>
        <p className="pt-1 text-[13px] leading-relaxed text-[var(--dim)]">
          Nhập file <b>.ged</b> (GEDCOM 5.5.1 / 7, xuất từ Ancestry, MyHeritage, Gramps, FamilySearch…) để chơi bằng chính dòng họ của mình,
          hoặc xuất cây trong game ra .ged. File chỉ nằm trong save của bạn — game không lấy dữ liệu gia đình từ dịch vụ bên ngoài.
          GEDZIP (.gdz): giải nén rồi chọn file .ged bên trong.
        </p>
        <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" className="h-5 w-5" checked={hideLiving} onChange={e => setHideLiving(e.target.checked)} />
          Khi xuất: ẩn thông tin người còn sống (riêng tư)
        </label>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-white text-xs font-bold text-black"><Upload size={14} /> Nhập .ged</button>
          <button type="button" onClick={() => download("gia-pha.ged", exportGedcom(tree, { hideLiving, version: "5.5.1" }))} className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-xs font-bold"><Download size={14} /> GEDCOM 5.5.1</button>
          <button type="button" onClick={() => download("gia-pha-7.ged", exportGedcom(tree, { hideLiving, version: "7.0" }))} className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-xs font-bold"><Download size={14} /> GEDCOM 7</button>
        </div>
        <input ref={fileRef} type="file" accept=".ged,.gedcom,text/plain" className="hidden" aria-label="Chọn file gia phả GEDCOM"
          onChange={e => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
      </section>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" role="dialog" aria-modal="true" aria-label="Xem trước gia phả nhập vào">
          <div className="rise max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-safe sm:max-w-md sm:rounded-3xl">
            <button type="button" aria-label="Đóng" onClick={() => setPreview(null)} className="float-right grid h-9 w-9 place-items-center rounded-full bg-white/8"><X size={16} /></button>
            <h3 className="text-xl font-black">Xem trước gia phả</h3>
            <p className="pt-1 text-sm text-[var(--dim)]">
              GEDCOM {preview.version} · <b className="text-[var(--text)]">{preview.people.length} người</b> · {preview.families} gia đình ·{" "}
              {Math.min(...preview.people.map(p => p.birthYear))}–{Math.max(...preview.people.map(p => p.birthYear))}
            </p>
            {!!preview.duplicates.length && (
              <p className="mt-2 rounded-2xl bg-[var(--coral)]/12 p-3 text-[13px]">
                Có thể trùng người ({preview.duplicates.length}): {preview.duplicates.slice(0, 4).join("; ")}{preview.duplicates.length > 4 ? "…" : ""} — game giữ nguyên cả hai, bạn sửa file gốc nếu muốn gộp.
              </p>
            )}
            <label className="mt-4 block text-xs font-bold uppercase tracking-wider text-[var(--dim)]">Bạn là ai trong cây này?</label>
            <select aria-label="Chọn nhân vật gốc trong gia phả" value={rootPick} onChange={e => setRootPick(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3 text-sm">
              {[...preview.people].sort((a, b) => b.birthYear - a.birthYear).map(p => (
                <option key={p.id} value={p.id}>{p.name} · sinh {p.birthYear}{p.deathYear ? `–${p.deathYear}` : ""}</option>
              ))}
            </select>
            <div className="mt-3 max-h-44 space-y-1 overflow-y-auto text-[13px] text-[var(--dim)]">
              {preview.people.slice(0, 30).map(p => <p key={p.id}>· {p.name} ({p.birthYear}{p.deathYear ? `–${p.deathYear}` : ""}){p.birthPlace ? ` — ${p.birthPlace}` : ""}</p>)}
              {preview.people.length > 30 && <p>… và {preview.people.length - 30} người nữa</p>}
            </div>
            <button type="button" onClick={confirmImport} className="mt-5 min-h-14 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)]">
              Dùng gia phả này thay cây hiện tại
            </button>
            <button type="button" onClick={() => setPreview(null)} className="mt-2 min-h-11 w-full rounded-2xl bg-white/8 text-sm font-bold">Hủy</button>
          </div>
        </div>
      )}
    </main>
  );
}
