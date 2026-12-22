// Địa điểm đời sống: danh sách option theo nhóm (shell-first, không 3D),
// bệnh viện có bác sĩ/y tá/bệnh/thuốc/bảo hiểm, casino, đua xe/đua ngựa,
// mặt tối → điều tra → tòa → tù/cải tạo, trung tâm kỹ năng.
import { useState } from "react";
import { Search, Star } from "lucide-react";
import { Chips, Locked, Sheet } from "@/components/ui";
import { ICONS, PLACES, tintOf, type Place } from "@/data/lifeData";
import { ageRulesOf } from "@/game/ageRules";
import { costOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { applyFx, clamp, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Casino } from "./Casino";
import { Dark } from "./DarkSide";
import { Hospital } from "./Hospital";
import { NpcLine } from "./NpcLine";
import { Prison } from "./Prison";

export function PlacesOption({ game, update, setNotice, goTab, target }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab: (t: string) => void; target?: string | null }) {
  const [open, setOpen] = useState<string | null>(target ?? null);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("Tất cả");
  const c = countryOf(game.country);
  const place = PLACES.find(p => p.id === open);
  const shown = PLACES.filter(p => (group === "Tất cả" || p.group === group) && `${p.name} ${p.group} ${p.desc}`.toLowerCase().includes(q.toLowerCase()));

  // Tuổi của từng hành động: sơ sinh không chạy bộ 5km, cắm trại qua đêm hay làm công quả
  const actMin = (a: Place["actions"][number]) => Math.max(a.minAge ?? 0,
    /chạy bộ|câu lạc bộ chạy|bơi 1km|võ đối kháng|leo núi|cắm trại|thiền|massage|casting|networking|vay|tư vấn pháp lý|fine dining|đêm thành phố|staycation|sửa máy|độ xe|làm nông/.test(a.t.toLowerCase()) ? 10
    : /học chăm|câu lạc bộ trường|đọc sâu|câu lạc bộ sách|trà đá|thủ tục|công quả|tắm biển|nông trại|thể thao|bóng đá/.test(a.t.toLowerCase()) ? 6 : 0);
  const act = (p: Place, a: Place["actions"][number]) => update(g => {
    if (g.age < actMin(a)) return `${a.t} mở từ ${actMin(a)} tuổi (bạn ${g.age} tuổi).`;
    const cost = g.age < 18 ? 0 : costOf(g, a.cost);
    if (g.money < cost) return `${a.t} cần ${moneyFmt(cost, c)}.`;
    g.money -= cost; applyFx(g, a.fx);
    if ((a.fx.stress ?? 0) < 0) g.burnout = clamp((g.burnout ?? 20) + Math.round((a.fx.stress ?? 0) / 2));
    if (a.skill) { g.skills ??= {}; g.skills[a.skill] = clamp((g.skills[a.skill] ?? 0) + 2); }
    g.recentPlaces = [p.id, ...(g.recentPlaces ?? []).filter(x => x !== p.id)].slice(0, 6);
    const m = `${p.name}${g.age < 6 ? " (gia đình bế/đưa bạn đi)" : g.age < 13 ? " (đi cùng gia đình)" : ""} — ${a.out} (${fxText(a.fx, c)}${cost ? ` · −${moneyFmt(cost, c)}` : ""} · ${a.hours})`;
    log(g, m); return m;
  }, { act: "place-action", cost: 1 });

  return (
    <section className="px-4 pt-5">
      <h3 className="font-black">Tất cả địa điểm <span className="text-sm font-semibold text-[var(--dim)]">· {PLACES.length} nơi trong {game.city}, chọn như option</span></h3>
      <label className="mt-2 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
        <Search size={16} className="text-[var(--dim)]" />
        <input aria-label="Tìm địa điểm" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bệnh viện, casino, spa, ngoại ô, nhà tù…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Chips items={["Tất cả", ...new Set(PLACES.map(p => p.group))]} value={group} onChange={setGroup} label="Nhóm địa điểm" />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {shown.map(p => {
          const Icon = ICONS[p.icon] ?? ICONS.spark!;
          const needAge = p.id === "casino" || p.id === "dua" ? ageRulesOf(game.country, game.female).gambling
            : p.id === "bar2" ? ageRulesOf(game.country, game.female).alcohol
            : p.id === "ngan-hang" ? ageRulesOf(game.country, game.female).bank
            : p.id === "mam-non" ? 3 : p.minAge;
          const tooOld = p.id === "mam-non" && game.age > 12;
          const locked = game.age < needAge || tooOld;
          return (
            <button key={p.id} type="button" onClick={() => locked ? setNotice(tooOld ? "Trường mầm non/tiểu học là của tuổi thơ — bạn đã qua giai đoạn đó; thăm lại trường cũ nằm trong sự kiện kỷ niệm." : `${p.name} mở từ ${needAge} tuổi tại ${countryOf(game.country).name} (hiện ${game.age}, đủ điều kiện năm ${game.year + needAge - game.age}).`) : p.special === "skills" ? goTab("kynang") : setOpen(p.id)}
              className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left active:scale-[.98]">
              <span className="relative grid h-[72px] place-items-center text-white/95" style={{ background: tintOf(p.id) }}>
                <Icon size={30} strokeWidth={1.6} />
                {(game.favPlaces ?? []).includes(p.id) && <Star size={14} className="absolute right-2 top-2 fill-[var(--accent)] text-[var(--accent)]" />}
                {p.id === "benh-vien" && (game.medical?.conditions?.length ?? 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] font-black text-black">{game.medical!.conditions.length} bệnh</span>}
                {p.id === "nha-tu" && (game.crime?.prisonYears ?? 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] font-black text-black">Đang án</span>}
              </span>
              <span className="block p-3">
                <b className="block text-[13px] leading-tight">{p.name}</b>
                <span className="text-[11px] leading-tight text-[var(--dim)]">{locked ? tooOld ? "🔒 Đã qua tuổi · " : `🔒 Từ ${needAge} tuổi · ` : ""}{p.hours}</span>
              </span>
            </button>
          );
        })}
      </div>
      {!shown.length && <p className="py-5 text-center text-sm text-[var(--dim)]">Không thấy địa điểm khớp “{q}”.</p>}

      {place && (
        <Sheet onClose={() => setOpen(null)} label={place.name}>
          <div className="-mx-5 -mt-5 grid h-28 place-items-center text-white" style={{ background: tintOf(place.id) }}>
            {(() => { const Icon = ICONS[place.icon] ?? ICONS.spark!; return <Icon size={46} strokeWidth={1.4} />; })()}
          </div>
          <p className="pt-3 text-[11px] font-black uppercase tracking-[.16em] text-[var(--dim)]">Khám phá › {place.group} › {place.name} · {place.hours}</p>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-2xl font-black">{place.name}</h3>
            <button type="button" aria-label="Yêu thích địa điểm" aria-pressed={(game.favPlaces ?? []).includes(place.id)}
              onClick={() => update(g => { g.favPlaces ??= []; g.favPlaces = g.favPlaces.includes(place.id) ? g.favPlaces.filter(x => x !== place.id) : [...g.favPlaces, place.id]; }, { silent: true })}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/8">
              <Star size={17} className={(game.favPlaces ?? []).includes(place.id) ? "fill-[var(--accent)] text-[var(--accent)]" : ""} />
            </button>
          </div>
          <p className="pt-1 text-sm text-[#c6cddd]">{place.desc}</p>
          <NpcLine who={place.npc} line={place.npcLine} />
          <div className="mt-4">
            {place.special === "hospital" ? <Hospital game={game} update={update} />
              : place.special === "casino" ? <Casino game={game} update={update} />
              : place.special === "race" ? <Casino game={game} update={update} race />
              : place.special === "dark" ? <Dark game={game} update={update} />
              : place.special === "prison" ? <Prison game={game} update={update} />
              : (
                <div className="space-y-2">
                  {place.actions.map(a => {
                    const cost = game.age < 18 ? 0 : costOf(game, a.cost);
                    const locked = game.age < actMin(a);
                    return (
                      <div key={a.t}>
                        <button type="button" disabled={locked || game.actionsLeft <= 0} onClick={() => act(place, a)}
                          className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left disabled:opacity-40">
                          <span><b className="block text-sm leading-tight">{a.t}</b>
                            <span className="text-xs text-[var(--dim)]">{a.d} · {a.hours}</span>
                            <span className="num block text-xs font-bold text-[var(--teal)]">{fxText(a.fx, c)}</span></span>
                          <span className="num shrink-0 text-sm font-black text-[var(--accent)]">{cost ? moneyFmt(cost, c) : "Miễn phí"}</span>
                        </button>
                        {locked && <div className="pt-1"><Locked text={`Mở từ ${actMin(a)} tuổi (hiện ${game.age}).`} /></div>}
                      </div>
                    );
                  })}
                  <p className="pt-1 text-xs text-[var(--dim)]">Mỗi hành động 1 lượt · còn {game.actionsLeft} lượt năm nay · chi phí/kết quả hiện trước khi bấm.</p>
                </div>
              )}
          </div>
        </Sheet>
      )}
    </section>
  );
}
