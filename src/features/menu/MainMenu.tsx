import { useRef } from "react";
import { ChevronRight, Play, Trash2, Upload } from "lucide-react";
import { LIVE } from "@/art/bg";
import { Avatar2D } from "@/components/Avatar2D";
import { btn } from "@/components/ui";
import { CAREERS } from "@/data/content";
import type { Game } from "@/game/types";

/** A damaged save must not stop the menu from opening. */
function latestLife(state?: string): Game | null {
  try {
    return state ? JSON.parse(state) as Game : null;
  } catch {
    return null;
  }
}

export function MainMenu({ saves, loading, onNew, onLoad, onDelete, onImport, onRestoreBackup, setNotice }: {
  saves: { id: number; title: string; state: string; updated_at: string }[]; loading: boolean;
  onNew: () => void; onLoad: (s: { id: number; state: string }) => void; onDelete: (id: number) => void;
  onImport: (g: Game) => void; onRestoreBackup: (raw: { saves?: unknown[]; checkpoints?: unknown[]; packs?: unknown[] }) => Promise<void>; setNotice: (s: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const hero = latestLife(saves[0]?.state);
  return (
    <main className="mx-auto max-w-5xl pb-32">
      <div className="journal-scene min-h-[430px]! rounded-none! lg:rounded-b-3xl!" style={{ backgroundImage: `url("${LIVE["cruise-deck"]}")` }}>
        <div>
          <h1>Một Đời</h1>
          <p>Học, yêu, làm nghề, giàu lên hoặc trắng tay. Mỗi năm một lựa chọn; muốn đổi ý thì quay lại và rẽ sang nhánh khác.</p>
        </div>
        {/* Only a saved life has a character, so a first visit shows the scene alone. */}
        {hero?.appearance && (
          <div className="journal-actor">
            <Avatar2D appearance={hero.appearance} age={hero.age} female={hero.female} seed={hero.seed} bare height={400} />
          </div>
        )}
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
