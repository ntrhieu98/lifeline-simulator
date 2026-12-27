import type { ReactNode } from "react";
import { X } from "lucide-react";

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className="rise max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-safe sm:max-w-2xl sm:rounded-3xl">
        <button type="button" aria-label="Đóng" onClick={onClose} className="float-right relative z-10 grid h-9 w-9 place-items-center rounded-full bg-[var(--surface2)]"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}
