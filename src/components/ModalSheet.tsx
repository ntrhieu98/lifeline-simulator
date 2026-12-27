// Bottom sheet used by the play screen. Unlike `Sheet` in ui.tsx it has no padding and may omit the close button.
import type { ReactNode } from "react";
import { X } from "lucide-react";

export function ModalSheet({ children, onClose, wide }: { children: ReactNode; onClose?: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className={`rise max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] pb-safe sm:rounded-3xl ${wide ? "sm:max-w-xl" : "sm:max-w-md"}`}>
        {onClose && <button type="button" aria-label="Đóng" onClick={onClose} className="float-right relative z-10 m-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--surface2)]"><X size={17} /></button>}
        {children}
      </div>
    </div>
  );
}
