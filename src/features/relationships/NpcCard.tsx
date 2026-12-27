import type { Dispatch, SetStateAction } from "react";
import { Ban, MessageCircle } from "lucide-react";
import { Bar } from "@/components/ui";
import { countryOf } from "@/game/lookup";
import { hasNpcPartner } from "@/game/npcFamilies";
import { canContact } from "@/game/npcMemory";
import { STAGES } from "@/game/relationships";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { Avatar } from "./NpcAvatar";
import { RelHealthCard } from "./RelHealthCard";

export function NpcCard({ r, game, update, repairOpen, setRepairOpen, setChatId, openNpc, goTab }: {
  r: Npc;
  game: Game;
  update: UpdateFn;
  repairOpen: string | null;
  setRepairOpen: Dispatch<SetStateAction<string | null>>;
  setChatId: Dispatch<SetStateAction<string | null>>;
  openNpc: (id: string) => void;
  goTab: (t: string) => void;
}) {
  const paired = hasNpcPartner(game, r.id);
  const latest = canContact(r) ? r.life?.history.at(-1) : undefined;
  return (
    <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-start gap-3">
        <Avatar npc={r} size={80} />
        <div className="min-w-0 flex-1">
          <div className="font-black leading-tight">{r.name}, {r.age}</div>
          <div className="text-xs text-[var(--dim)]">{r.job} · {r.city}, {countryOf(r.country).name}{r.distance ? ` · ${r.distance}` : ""}</div>
          {r.source && <div className="text-[11px] font-semibold text-[var(--teal)]">Gặp qua {r.source}{r.metYear ? ` · ${r.metYear}` : ""}{r.oneNight ? " · từng tình một đêm" : ""}{r.affair ? " · bí mật" : ""}</div>}
        </div>
        <span className="shrink-0 rounded-full bg-[var(--coral)]/15 px-2.5 py-1 text-[11px] font-bold text-[var(--coral)]">
          {r.ex ? "Người cũ" : paired ? "Đã có đôi" : r.kind === "bạn" ? "Bạn bè" : r.kind === "công việc" ? "Công việc" : r.kind === "fwb" ? "FWB" : STAGES[r.stage]}
        </span>
      </div>
      <p className="py-2 text-sm text-[var(--soft)]">{r.personality}.{r.reason ? ` ${r.reason}.` : ""}{r.lastMemory ? ` Ký ức: ${r.lastMemory}.` : ""}</p>
      {latest?.year === game.year && (
        <button type="button" onClick={() => openNpc(r.id)}
          className="mb-3 flex min-h-11 w-full items-center gap-2 rounded-xl bg-[var(--teal)]/10 px-3 py-2 text-left text-sm">
          <b className="shrink-0 text-[var(--teal)]">{latest.year}</b>
          <span className="min-w-0 flex-1 break-words">{latest.text}</span>
          <span className="text-xs text-[var(--teal)]">Hồ sơ ›</span>
        </button>
      )}
      <div className="space-y-1.5">
        <Bar label="Sức hút" value={r.attraction} color="var(--coral)" />
        <Bar label="Tin tưởng" value={r.trust} color="var(--teal)" />
        <Bar label="Thân mật" value={r.intimacy} color="var(--rose)" />
      </div>
      <RelHealthCard game={game} r={r} update={update} repairOpen={repairOpen} setRepairOpen={setRepairOpen} />
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setChatId(r.id)} className="flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm font-black text-[var(--text)]"><MessageCircle size={15} /> Nhắn tin</button>
        <button type="button" onClick={() => openNpc(r.id)} className="min-h-10 rounded-xl bg-[var(--coral)] px-3.5 text-sm font-black text-[var(--on-coral)]">{paired ? "Xem hồ sơ" : "Hồ sơ & hẹn hò"}</button>
        {!r.ex && <button type="button" aria-expanded={repairOpen === r.id} onClick={() => setRepairOpen(repairOpen === r.id ? null : r.id)}
          className="min-h-10 rounded-xl bg-[var(--coral)]/16 px-3.5 text-sm font-bold text-[var(--coral)]">
          {(r.resentment ?? 0) > 35 || r.jealousy > 45 ? "💬 Hòa giải ngay" : "💬 Nói chuyện khó"}</button>}
        <button type="button" onClick={() => goTab("shopping")} className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold">Mua quà / nhẫn</button>
        <button type="button" aria-label={`Chặn ${r.name}`} onClick={() => update(g => { const n = g.rels.find(x => x.id === r.id)!; n.blocked = true; return `Đã chặn ${r.name}. Ranh giới của bạn, quyền của bạn.`; }, { act: "block" })}
          className="grid h-10 w-10 place-items-center rounded-xl bg-white/6 text-[var(--dim)]"><Ban size={15} /></button>
      </div>
    </article>
  );
}
