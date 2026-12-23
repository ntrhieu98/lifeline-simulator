import { HeartPulse, Wallet, Zap } from "lucide-react";
import { SCENE } from "@/art/bg";
import { Avatar2D } from "@/components/Avatar2D";
import { ageStage } from "@/game/ages";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { energyOf } from "@/game/schedule";
import type { Game } from "@/game/types";

export function HeroCard({ game }: { game: Game }) {
  const hour = game.clock?.hour ?? 9;
  const light = hour < 6 || hour >= 18 ? "night" : hour >= 13 ? "afternoon" : "day";
  const { health, stress, happy } = game.stats;
  const mood = stress >= 72 ? "Căng thẳng" : health <= 38 ? "Đang yếu sức"
    : happy >= 72 ? "Phấn khởi" : happy <= 32 ? "Trầm lắng" : "Bình thản";
  const energy = energyOf(game);
  const role = game.career ? careerOf(game.career.id)?.name : ageStage(game.age)[1];
  return (
    <section aria-label="Cuộc sống hiện tại">
      <div className="journal-scene" style={{ backgroundImage: `url("${SCENE[`home-living-${light}`]}")` }}>
        <div>
          <h1>{game.name}</h1>
          <p>{game.age} tuổi · {role}</p>
          <p>{game.city} · {mood}</p>
        </div>
        <div className="journal-actor">
          <Avatar2D appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} bare height={260} />
        </div>
      </div>
      <div className="journal-vitals">
        <span><HeartPulse size={18} /> Sức khỏe <b>{health}/100</b></span>
        <span><Zap size={18} /> Năng lượng <b>{Math.max(0, energy.max - energy.used)}/{energy.max}</b></span>
        <span><Wallet size={18} /> Tiền <b>{moneyFmt(game.money, countryOf(game.country))}</b></span>
      </div>
    </section>
  );
}
