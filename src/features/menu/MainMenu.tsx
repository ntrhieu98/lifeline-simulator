import { useRef } from "react";
import { ChevronRight, Play, Trash2, Upload } from "lucide-react";
import { LIVE } from "@/art/bg";
import { Avatar2D } from "@/components/Avatar2D";
import { btn } from "@/components/ui";
import { CAREERS } from "@/data/content";
import type { Game } from "@/game/types";

export function MainMenu({ saves, loading, onNew, onLoad, onDelete, onImport, onRestoreBackup, setNotice }: {
  saves: { id: number; title: string; state: string; updated_at: string }[]; loading: boolean;
  onNew: () => void; onLoad: (s: { id: number; state: string }) => void; onDelete: (id: number) => void;
  onImport: (g: Game) => void; onRestoreBackup: (raw: { saves?: unknown[]; checkpoints?: unknown[]; packs?: unknown[] }) => Promise<void>; setNotice: (s: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <main className="mx-auto max-w-5xl pb-32">
      <div className="relative h-[402px] overflow-hidden">
        {/* Chưa có nhân vật thì không bịa người: chỉ hero bối cảnh painted.
            Có save mới hiện đúng nhân vật của bản lưu gần nhất. */}
        <img src={LIVE["cruise-deck"]} alt="" className="bg-pan absolute inset-0 h-full w-full object-cover" />
        <div className="absolute right-4 top-4 hidden w-[34%] gap-2 sm:grid" aria-hidden>
          {[LIVE["karst-bay"], LIVE["cafe-date-rain"]].map((src, i) => (
            <img key={i} src={src} alt="" loading="lazy" className="h-[118px] w-full rounded-3xl border-2 border-white/35 object-cover shadow-2xl" />
          ))}
        </div>
        {(() => { try { const g = saves[0] ? JSON.parse(saves[0].state) as Game : null;
          return g?.appearance ? (
            <div className="absolute bottom-0 right-3 sm:right-[38%]">
              <Avatar2D appearance={g.appearance} age={g.age} female={g.female} seed={g.seed} height={300} />
            </div>) : null; } catch { return null; } })()}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/55 to-transparent px-5 pb-4 pt-20">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-[var(--accent)]">Lifeline · Life Simulator · 2026</p>
          <h1 className="mt-1 text-5xl font-black leading-none tracking-tight">MỘT ĐỜI</h1>
          <p className="mt-2 max-w-md text-sm text-[#cfd5e6]">Sinh ra ở Sài Gòn, Seoul, Reykjavik hay một làng nhỏ bất kỳ trên Trái Đất. Học, yêu, làm nghề thời AI, giàu lên hoặc trắng tay — mỗi năm một lựa chọn có hệ quả — và checkpoint để quay lại, rẽ nhánh dòng thời gian khác nếu muốn.</p>
        </div>
      </div>
      <div className="space-y-3 px-5 pt-4">
        <button type="button" onClick={onNew} className={`${btn} min-h-14 bg-[var(--accent)] text-lg text-[var(--on-accent)]`}>
          <Play size={20} /> Bắt đầu một cuộc đời mới
        </button>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[["250", "quốc gia & lãnh thổ"], [String(CAREERS.length), "nghề 2026"], ["237.873", "thành phố, thị trấn, làng"]].map(([n, l]) => (
            <div key={l} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3">
              <div className="num text-xl font-black text-[var(--accent)]">{n}</div><div className="text-[11px] text-[var(--dim)]">{l}</div>
            </div>
          ))}
        </div>
        {loading && <p className="py-3 text-sm text-[var(--dim)]">Đang tải các cuộc đời đã lưu…</p>}
        {saves.length > 0 && <h2 className="pt-3 text-sm font-bold uppercase tracking-wider text-[var(--dim)]">Tiếp tục chơi</h2>}
        {saves.map(s => (
          <div key={s.id} className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 pl-4">
            <button type="button" onClick={() => onLoad(s)} className="flex min-h-12 flex-1 items-center justify-between text-left">
              <span><span className="block font-bold">{s.title}</span>
                <span className="text-xs text-[var(--dim)]">Lưu {new Date(s.updated_at).toLocaleString("vi-VN")}</span></span>
              <ChevronRight size={18} className="text-[var(--dim)]" />
            </button>
            <button type="button" aria-label={`Xóa bản lưu ${s.title}`} onClick={() => onDelete(s.id)} className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-[var(--coral)]"><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" onClick={() => fileRef.current?.click()} className={`${btn} border border-[var(--border)] bg-[var(--surface)] text-sm`}>
          <Upload size={16} /> Nhập bản lưu (.lifesave / sao lưu)
        </button>
        <input ref={fileRef} type="file" accept=".lifesave,.lifechar,.json,application/json" className="hidden" aria-label="Chọn file bản lưu"
          onChange={async e => {
            const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
            try {
              const raw = JSON.parse(await f.text()) as { format?: string; game?: Game; character?: { appearance?: unknown }; saves?: unknown[]; checkpoints?: unknown[]; packs?: unknown[] } & Game;
              if (raw.format === "mot-doi-backup") {
                await onRestoreBackup(raw);
                return;
              }
              const candidate = (raw.game ?? raw) as Game;
              if (raw.character?.appearance && !candidate.stats) { setNotice("Đây là file TẠO HÌNH .lifechar (chỉ diện mạo, không có cuộc đời). Mở một cuộc đời rồi vào Thư viện 2D → Asset pack để áp tạo hình này; còn ở đây cần file bản lưu .lifesave hoặc file sao lưu toàn bộ."); return; }
              if (!candidate.name || !candidate.stats || !candidate.country || typeof candidate.age !== "number") throw new Error();
              onImport(candidate); // start() tự migrateSave + sanitize
            } catch { setNotice("File không hợp lệ — cần file bản lưu .lifesave hoặc file sao lưu mot-doi-backup xuất từ mục Thêm."); }
          }} />
        <p className="px-1 pt-2 text-xs leading-relaxed text-[var(--dim)]">
          Game gốc lấy cảm hứng từ cơ chế mô phỏng cuộc đời. Nội dung người lớn có sẵn khi nhân vật và NPC đều trưởng thành và đồng thuận, dưới 18 khóa tuyệt đối — thể hiện fade-to-black, tập trung vào lựa chọn và hệ quả.
        </p>
      </div>
    </main>
  );
}
