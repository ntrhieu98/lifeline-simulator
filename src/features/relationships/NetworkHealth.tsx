import type { Dispatch, SetStateAction } from "react";
import { gameDay } from "@/game/calendar";
import type { Game } from "@/game/types";
import { relHealth } from "./relHealth";

export function NetworkHealth({ game, openNpc, setLayer, setRepairOpen, setQ }: {
  game: Game;
  openNpc: (id: string) => void;
  setLayer: Dispatch<SetStateAction<string>>;
  setRepairOpen: Dispatch<SetStateAction<string | null>>;
  setQ: Dispatch<SetStateAction<string>>;
}) {
  const active = game.rels.filter(r => !r.blocked && !r.ex);
  if (!active.length) return null;
  const today = gameDay(game);
  const neglected = active.filter(r => r.lastContact !== undefined && r.lastContact > 10000 && today - r.lastContact >= 45).sort((a, b) => (a.lastContact ?? 0) - (b.lastContact ?? 0));
  const atRisk = active.filter(r => (r.stage >= 2 && r.trust < 40) || r.jealousy > 60 || (r.resentment ?? 0) > 55);
  const close = active.filter(r => r.trust >= 65);
  const avgTrust = Math.round(active.reduce((a, r) => a + r.trust, 0) / active.length);
  const byKind = (k: string) => active.filter(r => r.kind === k).length;
  return (
    <section aria-label="Sức khỏe mạng lưới quan hệ" className="mb-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <b className="text-sm">Mạng lưới của bạn</b>
        <span className="num text-sm text-[var(--dim)]">{active.length} người · tin tưởng trung bình {avgTrust} · {close.length} người rất thân</span>
        <span className="num text-xs text-[var(--dim)]">bạn {byKind("bạn")} · công việc {byKind("công việc")} · đang tìm hiểu/hẹn hò {active.filter(r => r.kind === "yêu" || r.stage >= 1).length}</span>
      </div>
      {(() => {
        const queue = active.map(r => ({ r, h: relHealth(game, r) })).sort((a, b) => b.h.urgency - a.h.urgency).slice(0, 3);
        return queue.length ? (
          <div className="pt-2.5" aria-label="Ưu tiên chăm quan hệ">
            <b className="text-[13px]">Ưu tiên chăm sóc hôm nay</b>
            <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3">
              {queue.map(({ r, h }, i) => (
                <button key={r.id} type="button" onClick={() => openNpc(r.id)} className="rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3 text-left">
                  <span className="num text-xs font-black text-[var(--accent)]">#{i + 1} · {h.score}/100</span>
                  <b className="block truncate text-sm">{r.name}</b>
                  <span className="line-clamp-2 text-xs leading-snug text-[var(--dim)]">{h.next}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null;
      })()}
      {!!atRisk.length && (
        <p className="pt-2 text-[13px] leading-relaxed">
          <b className="text-[var(--coral)]">Cần chăm sóc:</b>{" "}
          {atRisk.slice(0, 4).map(r => (
            <button key={r.id} type="button" onClick={() => { setLayer("Danh bạ"); setRepairOpen(r.id); setQ(r.name); }} className="mr-1.5 min-h-9 rounded-full bg-[var(--coral)]/15 px-3 text-xs font-bold text-[var(--coral)]">
              💬 Hòa giải {r.name} · {r.jealousy > 60 ? `ghen ${r.jealousy}` : (r.resentment ?? 0) > 55 ? "đang giận ngầm" : `tin tưởng ${r.trust}`}
            </button>
          ))}
          <span className="text-[var(--dim)]">bấm để tới thẳng thẻ của họ và chọn cách hòa giải.</span>
        </p>
      )}
      {!!neglected.length && (
        <p className="pt-1.5 text-[13px] leading-relaxed">
          <b className="text-[var(--accent)]">Lâu chưa liên lạc:</b>{" "}
          {neglected.slice(0, 4).map(r => (
            <button key={r.id} type="button" onClick={() => openNpc(r.id)} className="mr-1.5 min-h-9 rounded-full bg-[var(--accent)]/15 px-3 text-xs font-bold text-[var(--accent)]">
              {r.name} · {today - (r.lastContact ?? today)} ngày
            </button>
          ))}
          <span className="text-[var(--dim)]">quan hệ nguội dần nếu bỏ bê — một tin nhắn tử tế rẻ hơn một lời xin lỗi.</span>
        </p>
      )}
      {!atRisk.length && !neglected.length && <p className="pt-1.5 text-[13px] text-[var(--dim)]">Không ai đang giận ngầm hay bị bỏ bê quá lâu. Mạng lưới khỏe là tài sản đời thật.</p>}
    </section>
  );
}
