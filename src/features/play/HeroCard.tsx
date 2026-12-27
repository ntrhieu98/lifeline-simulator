import { lazy, Suspense } from "react";
import { HeartPulse, Wallet, Zap } from "lucide-react";
import { SCENE } from "@/art/bg";
import { Avatar2D } from "@/components/Avatar2D";
import { Boundary } from "@/components/Boundary";
import { hasModel } from "@/features/apartment/characterLook";
import { ageStage } from "@/game/ages";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { blockAt, energyOf } from "@/game/schedule";
import type { Game } from "@/game/types";
import { loadDisplay, reducedMotion } from "@/services/display";

const HomePortrait = lazy(() => import("@/features/apartment/HomePortrait"));

/** The word backs up the colour, so a low value never depends on colour alone. */
function Meter({ share }: { share: number }) {
  const low = share < 0.3;
  return (
    <span className="journal-meter" data-low={low}>
      <i style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%` }} />
      {low && <em>Thấp</em>}
    </span>
  );
}

export function HeroCard({ game }: { game: Game }) {
  const hour = game.clock?.hour ?? 9;
  const light = hour < 6 || hour >= 18 ? "night" : hour >= 13 ? "afternoon" : "day";
  const { health, stress, happy } = game.stats;
  const mood = stress >= 72 ? "Căng thẳng" : health <= 38 ? "Đang yếu sức"
    : happy >= 72 ? "Phấn khởi" : happy <= 32 ? "Trầm lắng" : "Bình thản";
  const energy = energyOf(game);
  const left = Math.max(0, energy.max - energy.used);
  const role = game.career ? careerOf(game.career.id)?.name : ageStage(game.age)[1];
  const now = blockAt(game, hour + (game.clock?.min ?? 0) / 60)?.label;
  const painted = (
    <div className="journal-actor">
      <Avatar2D appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} bare height={400} />
    </div>
  );
  return (
    <section aria-label="Cuộc sống hiện tại">
      <div className="journal-scene" style={{ backgroundImage: `url("${SCENE[`home-living-${light}`]}")` }}>
        <div>
          <h1>{game.name}</h1>
          <p>{game.age} tuổi · {role}</p>
          <p>{game.city} · {mood}</p>
          {now && <p className="journal-now">{now}</p>}
        </div>
        {loadDisplay().view === "3d" && hasModel(game.age) ? (
          <Boundary fallback={painted}>
            <Suspense fallback={painted}>
              <HomePortrait game={game} night={light === "night"} still={game.lowQuality || reducedMotion()} fallback={painted} />
            </Suspense>
          </Boundary>
        ) : painted}
      </div>
      <div className="journal-vitals">
        <span><HeartPulse size={18} /> Sức khỏe <b>{health}/100</b><Meter share={health / 100} /></span>
        <span><Zap size={18} /> Năng lượng <b>{left}/{energy.max}</b><Meter share={left / energy.max} /></span>
        <span><Wallet size={18} /> Tiền <b>{moneyFmt(game.money, countryOf(game.country))}</b></span>
      </div>
    </section>
  );
}
