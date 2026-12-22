import { useState } from "react";
import { Coins, Shield, TriangleAlert } from "lucide-react";
import { btn, Locked } from "@/components/ui";
import { makeCheckpoint } from "@/features/timeline/Saves";
import { ageRulesOf } from "@/game/ageRules";
import { diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function Casino({ game, update, race }: { game: Game; update: UpdateFn; race?: boolean }) {
  const c = countryOf(game.country);
  const D = diffOf(game);
  const rules = ageRulesOf(game.country, game.female);
  const [bet, setBet] = useState(100);
  if (game.age < rules.gambling) return <Locked text={`Cờ bạc/casino tại ${c.name} mở từ ${rules.gambling} tuổi (hiện ${game.age}). Luật mô phỏng theo quốc gia, không có ngoại lệ.`} />;
  if (game.crime?.gamblingLock) return (
    <div className="rounded-3xl bg-white/5 p-4">
      <b>Bạn đã tự khóa cờ bạc.</b>
      <p className="pt-1 text-sm text-[#c6cddd]">Quyết định lúc tỉnh táo bảo vệ bạn lúc yếu lòng. Mở khóa được, nhưng hãy nghĩ về lý do bạn khóa.</p>
      <button type="button" className={`${btn} mt-3 bg-white/9 text-sm`} onClick={() => update(g => { g.crime!.gamblingLock = false; return "Đã mở tự khóa. Giới hạn cược an toàn vẫn áp dụng."; }, { act: "gambling-lock" })}>Mở khóa có ý thức</button>
    </div>
  );
  const maxBet = Math.max(50, Math.round(Math.max(0, game.money) * (game.difficulty === "sinh-ton" ? 0.12 : 0.25)));
  const games: [string, string, number, number][] = race
    ? [["Đua ngựa — cược thắng", "Ngựa số 7 phong độ cao, đường ướt", 0.24, 3.6], ["Đua ngựa — cược vào hạng", "An toàn hơn, ăn ít hơn", 0.46, 1.8], ["Đua xe hợp pháp — cược tay đua", "Đường đua thật, bảo hộ đầy đủ", 0.3, 2.8], ["Tự lái track day", "Không cược: thuê đường đua, huấn luyện viên", 1, 0]]
    : [["Slot", "Nhanh, ồn ào, nhà cái lợi thế lớn", 0.32, 2.6], ["Roulette đỏ/đen", "Gần 50/50 — gần thôi", 0.47, 2], ["Blackjack", "Kỹ năng đỡ được một phần", 0.46, 2.1], ["Poker với NPC", "Đọc người, không chỉ đọc bài", 0.42, 2.6]];
  return (
    <div>
      <p className="flex items-start gap-2 rounded-2xl bg-[var(--coral)]/10 p-3 text-sm"><TriangleAlert size={16} className="mt-0.5 shrink-0 text-[var(--coral)]" />
        Nhà cái luôn có lợi thế{game.difficulty === "kho" || game.difficulty === "sinh-ton" ? " (độ khó cao: lợi thế nhà cái lớn hơn)" : ""}. Giới hạn cược an toàn {moneyFmt(maxBet, c)} theo tài sản — không phá sản vì một lần bấm. Đã cược {(game.crime?.gambled ?? 0)} lần.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <b className="text-sm">Tiền cược</b>
        {[50, 100, 500, 2000].map(n => (
          <button key={n} type="button" onClick={() => setBet(n)} aria-pressed={bet === n} className={`num min-h-10 rounded-full px-3.5 text-sm font-black ${bet === n ? "bg-white text-black" : "bg-white/8"}`}>{moneyFmt(n, c)}</button>
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {games.map(([t, d, p, mult]) => (
          <button key={t} type="button" disabled={game.actionsLeft <= 0} className="rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-4 text-left disabled:opacity-40"
            onClick={() => {
              if (bet >= 1000) void makeCheckpoint(game, "milestone", `Trước ván cược lớn · ${game.age} tuổi`);
              update(g => {
                const stake = Math.min(bet, maxBet);
                if (g.money < stake) return "Không đủ tiền cược — và vay để cược là con đường game sẽ cảnh báo bạn mỗi bước.";
                g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
                if (mult === 0) { g.money -= stake; applyFx(g, { happy: 13, health: 4, stress: -8 }); const m = `Track day hợp pháp (−${moneyFmt(stake, c)}): tốc độ thật, bảo hộ thật, không ai phải trả giá.`; log(g, m); return m; }
                g.crime.gambled = (g.crime.gambled ?? 0) + 1;
                const win = Math.random() < p + D.luck * 0.6 + (t.includes("Blackjack") || t.includes("Poker") ? g.stats.smart / 900 : 0);
                if (win) {
                  const prize = Math.round(stake * mult); const tax = Math.round(prize * 0.1);
                  g.money += prize - stake - tax; applyFx(g, { happy: 10, stress: 4 });
                  const m = `${t}: THẮNG ${moneyFmt(prize - tax, c)} sau thuế giải thưởng. Cảm giác này chính là thứ khiến người ta quay lại — nhớ lấy.`;
                  log(g, m); return m;
                }
                g.money -= stake; applyFx(g, { happy: -7, stress: 9 });
                const m = `${t}: thua ${moneyFmt(stake, c)}. Nhà cái mỉm cười lịch sự. ${(g.crime.gambled ?? 0) > 6 ? "⚠ Bạn cược khá thường xuyên — nút tự khóa ở dưới không phải để trang trí." : ""}`;
                log(g, m); return m;
              }, { act: "casino", cost: 1 });
            }}>
            <Coins size={20} className="text-[var(--accent)]" />
            <b className="mt-1.5 block text-sm">{t}</b>
            <span className="text-xs text-[var(--dim)]">{d}{mult ? ` · thắng ×${mult}` : ""}</span>
          </button>
        ))}
      </div>
      <button type="button" className={`${btn} mt-3 bg-white/9 text-sm`} onClick={() => update(g => {
        g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
        g.crime.gamblingLock = true; applyFx(g, { happy: 5, stress: -6 });
        const m = "Bạn tự khóa casino/cá cược và nhờ người thân giữ giúp phần tài chính. Mạnh mẽ thật sự trông như thế này."; log(g, m); return m;
      }, { act: "gambling-lock" })}><Shield size={16} /> Tự khóa cờ bạc</button>
    </div>
  );
}
