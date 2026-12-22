import type { Game } from "@/game/engine";

export function LogList({ game, limit }: { game: Game; limit?: number }) {
  const rows = limit ? game.log.slice(0, limit) : game.log;
  let lastAge = -1;
  return (
    <div>
      {rows.map((l, i) => {
        const head = l.age !== lastAge; lastAge = l.age;
        return (
          <div key={i}>
            {head && <div className="mt-4 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--dim)]">
              <span className="text-[var(--accent)]">{l.age} tuổi</span> · {l.year}<span className="h-px flex-1 bg-[var(--border)]" /></div>}
            <p className={`py-1.5 text-sm leading-relaxed ${l.kind === "love" ? "text-[#f0c9d4]" : "text-[#c6cddd]"}`}>{l.text}</p>
          </div>
        );
      })}
    </div>
  );
}
