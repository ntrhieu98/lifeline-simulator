import { Avatar2D } from "@/components/Avatar2D";
import { Character3D } from "@/components/Character3D";
import { ageStage } from "@/game/ages";
import { countryOf } from "@/game/lookup";
import type { Game } from "@/game/types";

export function HeroCard({ game }: {
  game: Game;
}) {
  const c = countryOf(game.country);
  const wealth = game.money > 120000 || game.assets.includes("Nhà phố") ? 2 : game.money > 12000 || !!game.career ? 1 : 0;
  return (
    <div className="life-hero overflow-hidden lg:rounded-3xl lg:border lg:border-[var(--border)]">
      {game.use3D
        ? <Character3D appearance={game.appearance} age={game.age} female={game.female} sky={c.sky} seed={game.seed} wealth={wealth} lowQuality={game.lowQuality} hour={game.clock?.hour ?? 9} height={window.innerWidth >= 1024 ? 468 : 284} />
        : <Avatar2D appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} fill height={window.innerWidth >= 1024 ? 468 : 284} />}
      {(() => {
        const s = game.stats;
        const mood = s.stress >= 72 ? ["Căng thẳng", "#f06a6a"] : s.health <= 38 ? ["Đang yếu sức", "#f06a6a"]
          : s.happy >= 72 ? ["Đang rực rỡ", "#e8a33d"] : s.happy >= 55 ? ["Ổn và ấm", "#3ec6b8"]
          : s.happy <= 32 ? ["Trầm lắng", "#7aa2f7"] : ["Bình thường", "#9aa3b8"];
        return (
          <div className="hero-plate pointer-events-none inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 pb-3">
            <div className="min-w-0">
              <div className="truncate text-[15px] font-black text-white drop-shadow">{game.name}</div>
              <div className="truncate text-[11px] font-semibold text-white/75">{ageStage(game.age)[1]} · {game.city} · {game.year}</div>
            </div>
            <span className="shrink-0 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-black backdrop-blur" style={{ color: mood[1] }}>
              ● {mood[0]}
            </span>
          </div>
        );
      })()}
    </div>
  );
}
