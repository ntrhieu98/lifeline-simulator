import type { Dispatch, SetStateAction } from "react";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { clamp } from "@/game/stats";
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
    <p className="pt-1 text-[13px] leading-relaxed text-[#c6cddd]"><b>Bước tiếp theo:</b> {h.next}</p>
    {r.promise ? (
      <p className="pt-1.5 text-[13px]"><span className="rounded-full bg-[var(--accent)]/18 px-2.5 py-1 font-bold text-[var(--accent)]">🤝 Đã hứa: {r.promise}</span>{" "}
        <button type="button" className="min-h-9 rounded-full bg-[var(--teal)] px-3 text-xs font-black text-black"
          onClick={() => update(g => {
            const n = g.rels.find(x => x.id === r.id)!; const kept = n.promise; n.promise = undefined; n.promiseDay = undefined;
            n.trust = clamp(n.trust + 7); n.lastContact = gameDay(g); n.lastMemory = `Bạn giữ lời: ${kept}`;
            const m = `Bạn giữ lời với ${n.name}: ${kept}. Tin tưởng +7 — người ta nhớ ai giữ lời.`;
            log(g, m, "love"); return m;
          }, { act: "rel-promise-keep" })}>Đã giữ lời</button></p>
    ) : !r.ex && (
      <p className="flex flex-wrap items-center gap-1.5 pt-1.5">
        <span className="text-xs font-bold text-[var(--dim)]">Đặt một lời hứa nhỏ:</span>
        {[`Cafe cuối tuần này`, `Nhắn tin hỏi thăm tuần này`, `Đi ${r.interests?.[0] ?? "dạo"} cùng nhau`].map(t => (
          <button key={t} type="button" className="min-h-9 rounded-full bg-white/8 px-3 text-xs font-bold"
            onClick={() => update(g => {
              const n = g.rels.find(x => x.id === r.id)!; n.promise = t; n.promiseDay = gameDay(g);
              const m = `Bạn hứa với ${n.name}: ${t}. Lời hứa nằm trên thẻ của họ — giữ lời để tin tưởng tăng, để lâu họ sẽ nhắc.`;
              log(g, m, "love"); return m;
            }, { act: "rel-promise" })}>{t}</button>
        ))}
      </p>
    )}
    <RepairTalk r={r} repairOpen={repairOpen} game={game} setRepairOpen={setRepairOpen} update={update} />
  </div> );
}
