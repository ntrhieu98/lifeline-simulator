import { ModalSheet } from "@/components/ModalSheet";
import { btn } from "@/components/ui";
import type { Outcome } from "./usePlayGame";

export function OutcomeSheet({ outcome, onClose }: {
  outcome: Outcome; onClose: () => void;
}) {
  return (
    <ModalSheet>
      <div className="relative overflow-hidden p-5">
        {outcome.adult && <div className="fadeblack pointer-events-none absolute inset-0 z-10 bg-black" />}
        <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[var(--dim)]">{outcome.title}</p>
        <p className="mt-2 text-[17px] leading-relaxed">{outcome.text}</p>
        {outcome.fx && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {outcome.fx.split(" · ").map((x, i) => (
              <span key={i} className={`rise num rounded-full px-3 py-1.5 text-sm font-black ${x.includes("−") || /-\d/.test(x) ? "bg-[var(--coral)]/16 text-[var(--coral)]" : "bg-[var(--teal)]/16 text-[var(--teal)]"}`}
                style={{ animationDelay: `${i * 90}ms` }}>{x}</span>
            ))}
          </div>
        )}
        <button type="button" onClick={onClose} className={`${btn} mt-5 min-h-13 bg-[var(--accent)] py-3.5 text-[var(--on-accent)]`}>Tiếp tục cuộc đời</button>
      </div>
    </ModalSheet>
  );
}
