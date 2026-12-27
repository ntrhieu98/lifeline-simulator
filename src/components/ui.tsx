import { useEffect, useRef, type ReactNode } from "react";
import { Lock, X } from "lucide-react";
import { ICONS, tintOf } from "@/data/lifeData";

export const btn = "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 font-bold transition active:scale-[.98] disabled:opacity-40";
export const card = "panel rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4";

export function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[86px] shrink-0 text-xs text-[var(--dim)]">{label}</span>
      <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
      </div>
      <span className="num w-7 text-right text-xs font-semibold">{Math.round(value)}</span>
    </div>
  );
}
/** Ô hình nhận diện: icon lớn trên nền màu riêng — không danh sách toàn chữ. */
export function Tile({ icon, id, size = 52 }: { icon: string; id: string; size?: number }) {
  const Icon = ICONS[icon] ?? ICONS.spark!;
  return (
    <span className="grid shrink-0 place-items-center rounded-2xl text-white/95 shadow-inner"
      style={{ width: size, height: size, background: tintOf(id) }} aria-hidden>
      <Icon size={Math.round(size * 0.48)} strokeWidth={1.8} />
    </span>
  );
}
export function Sheet({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement;
    close.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div onKeyDown={event => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.stopPropagation();
      onClose();
    }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-label={label}>
      <div className="rise max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-safe sm:max-w-xl sm:rounded-3xl">
        <button ref={close} type="button" aria-label="Đóng" onClick={onClose} className="float-right relative z-10 grid h-11 w-11 place-items-center rounded-full bg-[var(--surface2)]"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}
/** Khóa có giải thích điều kiện mở — không bao giờ chỉ làm mờ nút. */
export function Locked({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-1.5 rounded-xl bg-white/5 px-2.5 py-2 text-xs font-semibold text-[var(--dim)]">
      <Lock size={13} className="mt-0.5 shrink-0" /> {text}
    </p>
  );
}
export function Chips({ items, value, onChange, label }: { items: string[]; value: string; onChange: (s: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-1.5 py-2" role="group" aria-label={label}>
      {items.map(i => (
        <button key={i} type="button" onClick={() => onChange(i)} aria-pressed={value === i}
          className={`min-h-10 rounded-full px-3.5 text-[13px] font-semibold ${value === i ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{i}</button>
      ))}
    </div>
  );
}
