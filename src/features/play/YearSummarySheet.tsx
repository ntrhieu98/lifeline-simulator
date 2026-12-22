import { ModalSheet } from "@/components/ModalSheet";
import { btn } from "@/components/ui";
import type { Game } from "@/game/engine";

export function YearSummarySheet({ game, notes, onContinue }: {
  game: Game; notes: string[]; onContinue: () => void;
}) {
  return (
    <ModalSheet>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--accent)]">Năm {game.year}</p>
        <h2 className="mt-1 text-3xl font-black">{game.age} tuổi</h2>
        <ul className="mt-4 space-y-2.5">
          {notes.map((n, i) => <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{n}</li>)}
        </ul>
        <button type="button" onClick={onContinue} className={`${btn} mt-6 min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>
          {game.alive ? "Xem năm nay mang gì đến" : "Khép lại cuộc đời"}
        </button>
      </div>
    </ModalSheet>
  );
}
