import { Home, Moon, Smartphone, Sun } from "lucide-react";
import { PlayerPortrait } from "@/components/PlayerPortrait";
import { MusicControl } from "@/components/MusicControl";
import { makeCheckpoint } from "@/features/timeline/Saves";
import { ageStage } from "@/game/ages";
import { daysLeft } from "@/game/time";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import type { Game, UpdateFn } from "@/game/types";
import { LiveClock } from "./Clock";

export function GameHeader({ onTick, light, toggleTheme, game, update, goTab, saveState, eventOpen, onJump, onOpenPhone, onMenu }: {
  onTick: (source: Game, clock: NonNullable<Game["clock"]>) => void;
  light: boolean;
  toggleTheme: () => void;
  game: Game; update: UpdateFn; goTab: (id: string) => void; saveState?: string; eventOpen: boolean; onJump: (label: string, days?: number, stop?: string) => void; onOpenPhone: () => void; onMenu: () => void;
}) {
  const c = countryOf(game.country);
  return (
    <header className="journal-top sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/92 pt-safe backdrop-blur">
      <div className="flex flex-wrap items-center gap-1 px-3 py-1.5">
        <button type="button" aria-label="Mở hồ sơ của tôi" onClick={() => goTab("profile")} className="shrink-0">
          <PlayerPortrait appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} size={44} custom={game.avatar || undefined} />
        </button>
        <div className="min-w-0 flex-1 journal-identity">
          <div className="truncate font-black leading-tight">{game.name} <span className="text-[var(--dim)]">· {game.age} tuổi</span></div>
          <div className="truncate text-xs text-[var(--dim)]">{game.city}, {c.name} · {game.year}{game.career ? ` · ${careerOf(game.career.id)?.name}` : game.age >= 18 ? " · Chưa có việc" : ` · ${ageStage(game.age)[1]} · chưa có nghề`}</div>
        </div>
        <div className="text-right journal-balance">
          <div className={`num font-black leading-tight ${game.money < 0 ? "text-[var(--coral)]" : "text-[var(--teal)]"}`}>{moneyFmt(game.money, c)}</div>
          <div className="flex items-center justify-end gap-1 pt-1" aria-label={`Còn ${daysLeft(game)} ngày trọn vẹn trong năm`}>
            <span className="num rounded-full bg-[var(--accent)]/18 px-2 py-0.5 text-[11px] font-black text-[var(--accent)]">{daysLeft(game)} ngày</span>
            {saveState && <span role="status" className={`ml-1.5 text-[10px] font-bold ${saveState === "error" ? "text-[var(--coral)]" : "text-[var(--dim)]"}`}>{saveState === "saving" ? "đang lưu…" : saveState === "saved" ? "đã lưu ✓" : "Lỗi lưu, hãy xuất bản lưu"}</span>}
          </div>
        </div>
        <button type="button" className="grid size-11 place-items-center" onClick={toggleTheme}
          aria-label={light ? "Chuyển sang nền tối" : "Chuyển sang nền sáng"}>
          {light ? <Moon size={19} /> : <Sun size={19} />}
        </button>
        <button type="button" aria-label="Thoát ra màn hình chính (tự lưu)" title="Màn hình chính" onClick={() => { void makeCheckpoint(game, "auto", `Tự lưu khi thoát · ${game.age} tuổi`); onMenu(); }} className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/8"><Home size={19} /></button>
        {game.age >= 10 && <button type="button" aria-label="Mở điện thoại" onClick={() => onOpenPhone()} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/8">
          <Smartphone size={19} />
          {(game.social?.unread ?? 0) > 0 && <span className="num absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--coral)] px-1 text-[10px] font-black text-[var(--on-coral)]">{game.social?.unread}</span>}
        </button>}
        <MusicControl compact />
      </div>
      <LiveClock onTick={onTick} key={`${game.year}-${game.branch ?? ""}-${game.reverts ?? 0}`} game={game} update={update} blocked={eventOpen || game.flags.includes("opening-pending")} onJump={onJump} />
    </header>
  );
}
