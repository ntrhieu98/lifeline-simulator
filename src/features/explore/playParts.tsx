import type { ReactNode } from "react";
import { ChevronRight, X } from "lucide-react";

export const btn = "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 font-bold transition active:scale-[.98] disabled:opacity-40";

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className="rise max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] pb-safe sm:max-w-xl sm:rounded-3xl">
        <button type="button" aria-label="Đóng" onClick={onClose} className="float-right relative z-10 m-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--surface2)]"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}

export function Choice({ t, d, onClick, hot }: { t: string; d?: string; onClick: () => void; hot?: boolean }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[.99] ${hot ? "border-[var(--accent)]/60 bg-[var(--accent)]/10" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
      <span><b className="block leading-tight">{t}</b>{d && <span className="text-xs text-[var(--dim)]">{d}</span>}</span>
      <ChevronRight size={17} className="shrink-0 text-[var(--dim)]" />
    </button>
  );
}
