// Đồng hồ realtime từ 01/01/2026 + trung tâm Hoạt động: chứng khoán/đầu tư
// (công ty hư cấu, giá mô phỏng theo ngày), thể thao, mini-game chơi thật,
// tài chính đời thực, thú cưng, từ thiện, creator. Không dữ liệu/tư vấn thật.
import { useState } from "react";
import { ChartCandlestick, Gamepad2, HeartHandshake, Landmark, Trophy } from "lucide-react";
import { LIVE } from "@/art/bg";
import type { Game, UpdateFn } from "@/game/types";
import { Sheet } from "./ActivitySheet";
import { LifeAdmin } from "./LifeAdmin";
import { LifeChapters } from "./LifeChapters";
import { MiniGames } from "./MiniGames";
import { Sports } from "./Sports";
import { Stocks } from "./Stocks";

export function Activities({ game, update }: { game: Game; update: UpdateFn }) {
  const [open, setOpen] = useState<"stocks" | "sports" | "games" | "life" | "story" | null>(null);
  const cards = [
    ["stocks", ChartCandlestick, "Cổ phiếu & đầu tư", "10 mã, biểu đồ, cổ tức, danh mục thật", game.age >= 18],
    ["sports", Trophy, "Thể thao", "10 môn, kỹ năng, giải đấu, cúp", game.age >= 5],
    ["games", Gamepad2, "Trò chơi", "Quiz, câu cá, penalty, xổ số", game.age >= 5],
    ["life", Landmark, "Ngân hàng & đời thực", "Tiết kiệm, tín dụng, bảo hiểm, bằng lái, thú cưng", true],
    ["story", HeartHandshake, "Chương đời & ký ức", "Trait tích lũy, ký ức NPC, bước ngoặt của riêng bạn", true],
  ] as const;
  const CARD_IMG: Record<string, string> = {
    stocks: LIVE["boardroom-skyline"]!, sports: LIVE["stadium-match"]!, games: LIVE["arcade-racing"]!,
    life: LIVE["hotel-lobby"]!, story: LIVE["garden-birthday"]!,
  };
  return (
    <div className="px-4 pt-5">
      <h2 className="flex items-center gap-2 font-black"><HeartHandshake size={18} className="text-[var(--accent)]" /> Hoạt động</h2>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.filter(x => x[4]).map(([id, Icon, t, d]) => (
          <button key={id} type="button" onClick={() => setOpen(id)}
            className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left transition active:scale-[.98]">
            <span className="relative block">
              <img src={CARD_IMG[id]} alt="" loading="lazy" className="h-24 w-full object-cover sm:h-28" />
              <span className="absolute bottom-2 left-2 grid h-9 w-9 place-items-center rounded-xl bg-black/55 text-[var(--accent)] backdrop-blur"><Icon size={17} /></span>
            </span>
            <span className="block p-3.5">
              <b className="block text-sm leading-tight">{t}</b>
              <span className="text-xs text-[var(--dim)]">{d}</span>
            </span>
          </button>
        ))}
      </div>
      {open && (
        <Sheet onClose={() => setOpen(null)}>
          {open === "stocks" && <Stocks game={game} update={update} />}
          {open === "sports" && <Sports game={game} update={update} onClose={() => setOpen(null)} />}
          {open === "games" && <MiniGames game={game} update={update} onClose={() => setOpen(null)} />}
          {open === "life" && <LifeAdmin game={game} update={update} />}
          {open === "story" && <LifeChapters game={game} />}
        </Sheet>
      )}
    </div>
  );
}
