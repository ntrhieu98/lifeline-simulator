import { Suspense } from "react";
import { Bar, btn } from "@/components/ui";
import { Timeline } from "@/features/timeline/Saves";
import { legacyText } from "@/game/lifeSummary";
import type { Game } from "@/game/types";
import type { Person } from "@/game/family/types";
import { heirsOf } from "@/game/heirs";
import { STAT_META } from "@/game/statMeta";
import { LifeHistory } from "./lazyScreens";
import { LogList } from "./LogList";
import { TabFallback } from "./TabFallback";

export function DeathScreen({ game, setGame, setNotice, view, setView, onContinueAs, onMenu, onNew }: {
  game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void; view: string; setView: (v: string) => void; onContinueAs: (heir: Person) => void; onMenu: () => void; onNew: () => void;
}) {
  const heirs = heirsOf(game);
  return (
    <main className="mx-auto max-w-2xl px-5 pb-16 pt-10">
      <p className="text-xs font-bold uppercase tracking-[.25em] text-[var(--dim)]">{game.year - game.age} — {game.year}</p>
      <h1 className="mt-2 text-4xl font-black">{game.name}</h1>
      <p className="mt-4 text-lg leading-relaxed text-[var(--soft)]">{legacyText(game)}</p>
      <div className="mt-6 space-y-2">{STAT_META.map(([k, l, col]) => <Bar key={k} label={l} value={game.stats[k]} color={col} />)}</div>
      {heirs.length > 0 && (
        <div className="mt-8">
          <p className="mb-2 text-sm font-bold">Dòng họ vẫn tiếp tục — chơi tiếp bằng:</p>
          <div className="max-h-[50dvh] space-y-2 overflow-y-auto">
            {heirs.map(h => (
              <button key={h.id} type="button" onClick={() => onContinueAs(h)} className={`${btn} min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>
                {h.name} · {Math.max(0, game.year - h.birthYear)} tuổi · {h.city}
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" onClick={onNew} className={`${btn} mt-4 min-h-14 border border-[var(--border)] bg-[var(--surface)] text-lg`}>Sống một cuộc đời khác</button>
      <button type="button" onClick={onMenu} className={`${btn} mt-2 border border-[var(--border)] bg-[var(--surface)]`}>Về màn hình chính</button>
      <div className="mt-8 flex flex-wrap gap-2">
        <button type="button" onClick={() => setView(view === "lichsu" ? "" : "lichsu")} className="min-h-12 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 font-bold text-[var(--text)]">Dòng thời gian lịch sử đầy đủ</button>
        <button type="button" onClick={() => setView(view === "revert" ? "" : "revert")} className="min-h-12 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 font-bold text-[var(--text)]">Quay lại checkpoint trước biến cố</button>
      </div>
      {view === "lichsu" && <Suspense fallback={<TabFallback />}><LifeHistory game={game} goTab={() => setView("revert")} /></Suspense>}
      {view === "revert" && <Timeline game={game} setGame={setGame} setNotice={setNotice} />}
      <h2 className="mb-2 mt-10 font-black">Dòng đời</h2>
      <LogList game={game} />
    </main>
  );
}
