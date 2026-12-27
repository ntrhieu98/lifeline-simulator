import { PlaceActivities } from "./PlaceActivities";
// Địa điểm đời sống: danh sách option theo nhóm (shell-first, không 3D),
// bệnh viện có bác sĩ/y tá/bệnh/thuốc/bảo hiểm, casino, đua xe/đua ngựa,
// mặt tối → điều tra → tòa → tù/cải tạo, trung tâm kỹ năng.
import { useState } from "react";
import { Search, Star } from "lucide-react";
import { Chips, Sheet } from "@/components/ui";
import { ICONS, PLACES, tintOf } from "@/data/lifeData";
import { ageRulesOf } from "@/game/ageRules";
import { countryOf } from "@/game/lookup";
import type { Game, UpdateFn } from "@/game/types";
import { NpcLine } from "./NpcLine";

export function PlacesOption({ game, update, setNotice, goTab, target }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab: (t: string) => void; target?: string | null }) {
  const [open, setOpen] = useState<string | null>(target ?? null);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("Tất cả");

  const place = PLACES.find(p => p.id === open);
  const shown = PLACES.filter(p => (group === "Tất cả" || p.group === group) && `${p.name} ${p.group} ${p.desc}`.toLowerCase().includes(q.toLowerCase()));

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
              className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left active:scale-[.98]">
              <span className="relative grid h-[72px] place-items-center text-white/95" style={{ background: tintOf(p.id) }}>
                <Icon size={30} strokeWidth={1.6} />
                {(game.favPlaces ?? []).includes(p.id) && <Star size={14} className="absolute right-2 top-2 fill-[var(--accent)] text-[var(--accent)]" />}
                {p.id === "benh-vien" && (game.medical?.conditions?.length ?? 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] font-black text-[var(--on-coral)]">{game.medical!.conditions.length} bệnh</span>}
                {p.id === "nha-tu" && (game.crime?.prisonYears ?? 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] font-black text-[var(--on-coral)]">Đang án</span>}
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
          <div className="-mx-5 -mt-5 h-28 pt-8 text-white" style={{ background: tintOf(place.id) }}>
            {(() => { const Icon = ICONS[place.icon] ?? ICONS.spark!; return <Icon size={46} strokeWidth={1.4} className="mx-auto" />; })()}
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
          <p className="pt-1 text-sm text-[var(--soft)]">{place.desc}</p>
          <NpcLine who={place.npc} line={place.npcLine} />
          <div className="mt-4">
            <PlaceActivities game={game} update={update} place={place} />
          </div>
        </Sheet>
      )}
    </section>
  );
}
