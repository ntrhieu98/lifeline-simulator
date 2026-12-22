import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Game } from "@/game/engine";
import { local as api, serializeGame } from "@/services/localdb";

export type SaveState = "" | "saving" | "saved" | "error";

/** Saves the life shortly after each change and reports the state for the header. */
export function useAutosave(game: Game | null, playing: boolean, saveId: number | null, setSaveId: (id: number) => void): SaveState {
  const qc = useQueryClient();
  const [retry, setRetry] = useState(0);
  const saving = useRef(false);
  const [saveState, setSaveState] = useState<"" | "saving" | "saved" | "error">("");
  useEffect(() => {
    if (!game || !playing) return;
    const t = setTimeout(async () => {
      if (saving.current) { setTimeout(() => setRetry(n => n + 1), 700); return; } // đang lưu thì hẹn lưu lại, không bỏ thay đổi
      saving.current = true; setSaveState("saving");
      try {
        const r = await api.saveGame({ id: saveId, title: `${game.name} · ${game.age} tuổi · ${game.city} ${game.year}`, state: serializeGame(game) });
        if (r.id !== saveId) setSaveId(r.id);
        qc.invalidateQueries({ queryKey: ["saves"] }); setSaveState("saved");
      } catch { setSaveState("error"); /* giữ game trong bộ nhớ, lần sau lưu lại */ }
      saving.current = false;
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, retry]);
  return saveState;
}
