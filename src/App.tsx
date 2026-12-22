import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { CreateScreen } from "@/features/create/CreateScreen";
import { MainMenu } from "@/features/menu/MainMenu";
import { PlayGame } from "@/features/play/PlayGame";
import { preloadBeats } from "@/features/story/beatPool";
import { migrateSave } from "@/game/save";
import type { Game } from "@/game/types";
import { useAutosave } from "@/hooks/useAutosave";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { applyDisplay, loadDisplay } from "@/services/display";
import { local as api } from "@/services/localdb";

export function App() {
  const qc = useQueryClient();
  const saves = useQuery({ queryKey: ["saves"], queryFn: () => api.listSaves({}) });
  const [screen, setScreen] = useState<"menu" | "create" | "game">("menu");
  const [game, setGame] = useState<Game | null>(null);
  const [saveId, setSaveId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const del = useMutation({ mutationFn: (id: number) => api.deleteSave({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["saves"] }) });

  const saveState = useAutosave(game, screen === "game", saveId, setSaveId);

  useBackgroundMusic(screen !== "game");
  useEffect(() => { // 680 beat ngoài bundle: nạp lúc rảnh khi vào game
    if (screen !== "game") return;
    const idle = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (idle.requestIdleCallback) idle.requestIdleCallback(preloadBeats);
    else { const t = setTimeout(preloadBeats, 600); return () => clearTimeout(t); }
  }, [screen]);
  useEffect(() => { applyDisplay(loadDisplay()); }, []); // cỡ chữ/tương phản/chuyển động đã chọn
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(""), Math.min(14000, 3500 + notice.length * 45)); return () => clearTimeout(t); }, [notice]);

  const start = (raw: Game, id: number | null) => { const { game: g, notes } = migrateSave(raw); setGame(g); setSaveId(id); setScreen("game"); if (notes.length) setNotice(`Bản lưu đã nâng cấp an toàn (${notes.join(" · ")}). Cuộc đời của bạn nguyên vẹn.`); };

  return (
    <div className="min-h-dvh text-[var(--text)]">
      {/* Co alpha cutout toàn app: cắt viền trắng mờ của sticker painted */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <filter id="cutout-erode" x="-5%" y="-5%" width="110%" height="110%">
            <feComponentTransfer>
              <feFuncA type="linear" slope="1.7" intercept="-0.32" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      {screen === "menu" && (
        <MainMenu
          saves={saves.data?.saves ?? []} loading={saves.isPending}
          onNew={() => setScreen("create")}
          onLoad={(s) => { try { start(JSON.parse(s.state) as Game, s.id); } catch { setNotice("File lưu bị hỏng."); } }}
          onDelete={(id) => del.mutate(id)}
          onImport={(g) => start(g, null)}
          onRestoreBackup={async (raw) => {
            try {
              const n = await api.importAll(raw as Parameters<typeof api.importAll>[0]);
              await qc.invalidateQueries({ queryKey: ["saves"] });
              setNotice(`Đã khôi phục sao lưu: +${n.saves} cuộc đời, +${n.checkpoints} checkpoint, +${n.packs} pack${n.skipped ? `, bỏ qua ${n.skipped} bản đã có/hỏng` : ""}.`);
            } catch { setNotice("Không khôi phục được file sao lưu."); }
          }}
          setNotice={setNotice}
        />
      )}
      {screen === "create" && <CreateScreen onBack={() => setScreen("menu")} onStart={(g) => start(g, null)} />}
      {screen === "game" && game && (
        <PlayGame game={game} setGame={setGame} setNotice={setNotice} saveState={saveState}
          onMenu={() => { setScreen("menu"); qc.invalidateQueries({ queryKey: ["saves"] }); }}
          onNew={() => setScreen("create")} />
      )}
      {notice && (
        <div role="status" className="rise fixed inset-x-4 bottom-safe-offset-24 z-[60] mx-auto flex max-w-md items-start gap-2 rounded-2xl border border-[var(--border)] bg-[#232c44] py-3 pl-4 pr-2 text-sm font-medium leading-relaxed shadow-2xl lg:bottom-6">
          <p className="min-w-0 flex-1">{notice}</p>
          <button type="button" aria-label="Đóng thông báo" onClick={() => setNotice("")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/8"><X size={15} /></button>
        </div>
      )}
    </div>
  );
}
