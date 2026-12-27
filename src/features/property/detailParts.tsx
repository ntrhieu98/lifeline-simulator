import type { ReactNode } from "react";
import { X } from "lucide-react";
import { ART } from "@/art/art";
import { LIVE } from "@/art/bg";
import { CTX } from "@/components/Character3D";

/* ---------- 2D painted thay viewer 3D (3D disable) ---------- */
export function Model3D({ label, height = 300 }: {
  build?: () => unknown; height?: number; dist?: number; targetY?: number; label: string; deps?: unknown[]; spin0?: number; pitch0?: number;
}) {
  const l = label.toLowerCase();
  const src = /gym|tập|rack|dumbbell/.test(l) ? LIVE["gym-training"]
    : /dollhouse|nhà|căn hộ|biệt thự|phòng/.test(l) ? CTX["apartment-living"]
    : /laptop|máy tính|notebook|pc /.test(l) ? CTX["home-office"]
    : /phone|điện thoại|iphone|galaxy|pixel/.test(l) ? CTX["tech-products"]
    : /xe máy|motor|scooter|honda|yamaha|vespa/.test(l) ? CTX["garage-vehicles"]
    : /ô tô|car|sedan|suv|tesla|bmw|vinfast/.test(l) ? CTX["garage-vehicles"]
    : ART["gift"] ?? CTX["shopping-mall"];
  // clip-path, not overflow: overflow would make the picture shrink beside the floated close button.
  return (
    <div className="relative [clip-path:inset(0)]" style={{ height }} role="img" aria-label={label}>
      <img src={src} alt="" loading="lazy" className="bg-pan absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-black/65 to-transparent" />
      <span className="absolute bottom-2.5 left-3 max-w-[86%] rounded-2xl bg-black/62 px-3 py-1.5 text-[11px] font-bold text-white/92">{label.replace("Model 3D ", "").replace(" dollhouse cắt tường", "")}</span>
    </div>
  );
}

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className="rise max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] pb-safe sm:max-w-2xl sm:rounded-3xl">
        <button type="button" aria-label="Đóng" onClick={onClose} className="float-right relative z-10 m-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--surface2)]"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}

export const Specs = ({ rows }: { rows: [string, string][] }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
    {rows.map(([k, v]) => <p key={k} className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--dim)]">{k}</span>{v}</p>)}
  </div>
);
