import type { Dispatch, SetStateAction } from "react";
import { gameDay } from "@/game/calendar";
import { canContact, keepPromise, makePromise, promiseAge } from "@/game/npcMemory";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { relHealth } from "./relHealth";
import { RepairTalk } from "./RepairTalk";

export function RelHealthCard({ game, r, update, repairOpen, setRepairOpen }: {
  game: Game;
  r: Npc;
  update: UpdateFn;
  repairOpen: string | null;
  setRepairOpen: Dispatch<SetStateAction<string | null>>;
}) {
  const h = relHealth(game, r); const silent = r.lastContact !== undefined && r.lastContact > 10000 ? gameDay(game) - r.lastContact : null; return (
  <div className="mt-2.5 rounded-2xl bg-white/[.04] p-3">
    <p className="num text-[13px]"><b className={h.score >= 55 ? "text-[var(--teal)]" : h.score >= 40 ? "text-[var(--accent)]" : "text-[var(--coral)]"}>Sức khỏe quan hệ {h.score}/100 · {h.label}</b>
      {silent !== null && <span className="text-[var(--dim)]"> · liên lạc gần nhất {silent === 0 ? "hôm nay" : `${silent} ngày trước`}</span>}
      {(r.resentment ?? 0) > 35 && <span className="text-[var(--coral)]"> · giận ngầm {r.resentment}</span>}
      {r.jealousy > 45 && <span className="text-[var(--accent)]"> · ghen {r.jealousy}</span>}</p>
    <p className="pt-1 text-[13px] leading-relaxed text-[var(--soft)]"><b>Bước tiếp theo:</b> {h.next}</p>
    {canContact(r) && (r.promise ? (
      <div className="mt-3 rounded-xl border border-[var(--border)] p-3">
        <p className="text-xs font-bold text-[var(--accent)]">
          {promiseAge(game, r) >= 7 ? "Đang chờ bạn giữ lời" : "Lời hứa"} · {promiseAge(game, r)} ngày
        </p>
        <p className="mt-1 break-words font-semibold">{r.promise}</p>
        <button type="button" className="mt-2 min-h-11 rounded-xl bg-[var(--teal)] px-3 text-sm font-bold text-[var(--on-teal)]"
          onClick={() => update(g => keepPromise(g, r.id), { act: "rel-promise-keep", repeatKey: `keep:${r.id}` })}>
          Giữ lời · 1 giờ 30 phút
        </button>
      </div>
    ) : (
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="w-full text-xs font-bold text-[var(--dim)]">Đặt lời hứa · 1 giờ 30 phút</span>
        {["Cà phê cuối tuần này", "Nhắn tin hỏi thăm tuần này", `Đi ${r.interests?.[0] ?? "dạo"} cùng nhau`].map(t => (
          <button key={t} type="button" className="min-h-11 rounded-xl bg-white/8 px-3 text-xs font-bold"
            onClick={() => update(g => makePromise(g, r.id, t), { act: "rel-promise", repeatKey: `promise:${r.id}` })}>{t}</button>
        ))}
      </div>
    ))}
    <RepairTalk r={r} repairOpen={repairOpen} game={game} setRepairOpen={setRepairOpen} update={update} />
  </div> );
}
