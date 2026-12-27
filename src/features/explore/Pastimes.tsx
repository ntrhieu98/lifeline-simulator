import { useState } from "react";
import { Camera, CookingPot, Dumbbell, Gamepad2, Guitar, MapPin, Sprout, TrainFront } from "lucide-react";
import { LIVE } from "@/art/bg";
import { btn, card } from "@/components/ui";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { canJoin, hobbyIds, hobbyPlan, pastimes, pursue, type Hobby } from "@/game/pastimes";
import type { Game, UpdateFn } from "@/game/types";

const icons = { music: Guitar, sport: Dumbbell, cook: CookingPot, photo: Camera, trip: TrainFront, garden: Sprout, games: Gamepad2 };

export function Pastimes({ game, update, goTab }: { game: Game; update: UpdateFn; goTab: (id: string) => void }) {
  const [id, select] = useState<Hobby>("music");
  const [companion, invite] = useState("");
  const [name, place, image, , , , finale] = pastimes[id];
  const { age, count, label, price } = hobbyPlan(game, id);
  const people = game.rels.filter(canJoin);
  const withId = people.some(n => n.id === companion) ? companion : "";
  return <details className={`${card} mt-3`} aria-label="Sở thích quanh thành phố">
    <summary className="min-h-11 cursor-pointer font-bold">
      <MapPin size={18} className="mx-2 inline" />Sở thích quanh thành phố
      <span className="block text-sm text-[var(--dim)]">{hobbyIds.filter(h => game.pastimes?.[h] === 4).length}/7 cột mốc · {game.city}</span>
    </summary>
    <div className="mt-3 grid gap-3 lg:grid-cols-2">
      <div className="grid grid-cols-2 gap-2">
        {hobbyIds.map(h => {
          const Icon = icons[h];
          return <button type="button" key={h} className="min-h-14 rounded-xl border border-[var(--border)] p-2 text-left text-sm font-bold aria-pressed:border-[var(--teal)] aria-pressed:text-[var(--teal)]"
            aria-pressed={h === id} onClick={() => select(h)}>
            <Icon size={16} className="mr-1 inline" />{pastimes[h][0]}
            <span className="block text-xs text-[var(--dim)]">{pastimes[h][1]} · {game.pastimes?.[h] ?? 0}/4</span>
          </button>;
        })}
        <button type="button" className="min-h-11 rounded-xl bg-black/10 text-sm font-bold" onClick={() => goTab("bando")}>Bản đồ thế giới</button>
      </div>
      <div className="grid min-w-0 content-start gap-3 text-sm">
        <div className="relative overflow-hidden rounded-2xl bg-slate-800 text-white">
          <img src={LIVE[image]} alt="" loading="lazy" className="h-36 w-full object-cover opacity-70" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-3 pt-12">
            <b>{place} · {name}</b><p>{count === 4 ? "Đã đạt" : "Cột mốc"} · {finale}</p>
          </div>
        </div>
        {game.age >= 18 && !!people.length && <select aria-label="Rủ bạn" className="min-h-11 w-full rounded-xl bg-[var(--surface)] px-2" value={withId} onChange={e => invite(e.target.value)}>
          <option value="">Một mình</option>
          {people.map(n => <option key={n.id} value={n.id}>Cùng {n.name}</option>)}
        </select>}
        <p>{game.age < age ? `Mở từ ${age} tuổi` : game.money < price ? "Không đủ tiền" : count === 4 ? "Tiếp tục để thư giãn." : "Ba buổi tập mở hoạt động đặc biệt ở buổi thứ tư."}</p>
        <button type="button" disabled={game.age < age || game.money < price} className={`${btn} bg-[var(--teal)] text-[var(--on-teal)]`}
          onClick={() => update(g => pursue(g, id, withId), { act: "pastime" })}>{label} · {price ? moneyFmt(price, countryOf(game.country)) : "Miễn phí"} · 1 ngày</button>
        <button type="button" className="min-h-11 font-bold" onClick={() => goTab("lichsu")}>Xem album trong Nhật ký</button>
      </div>
    </div>
  </details>;
}
