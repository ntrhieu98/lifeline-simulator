import type { Game } from "@/game/types";
import type { SaveRow } from "./localdb";

export function otherStories(game: Game, rows: Pick<SaveRow, "state">[]) {
  const ids = new Set<string>();
  for (const row of rows) {
    try {
      const saved = JSON.parse(row.state) as Partial<Game>;
      if (game.lifeId && saved.lifeId ? game.lifeId === saved.lifeId : game.seed === saved.seed) continue;
      if (Array.isArray(saved.seen)) {
        for (const id of saved.seen) if (typeof id === "string") ids.add(id);
      }
      if (!Array.isArray(saved.flags)) continue;
      const history = saved.flags.find(f => typeof f === "string" && f.startsWith("beat-hist:"));
      for (const entry of history?.slice(10).split(",") ?? []) {
        const [id] = entry.split("@");
        if (id) ids.add(id);
      }
    } catch {
      // An unreadable slot must not block the active life.
    }
  }
  return ids;
}
