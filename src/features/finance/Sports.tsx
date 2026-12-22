import { useState } from "react";
import { log } from "@/game/log";
import { ri } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

/* ---------------- thể thao ---------------- */
const SPORTS = [
  ["football", "Bóng đá", "Sân cỏ 7 người, đội phủi cuối tuần"], ["badminton", "Cầu lông", "Sân thảm, cầu lông vũ, đôi nam nữ"],
  ["tennis", "Tennis", "Sân cứng, giao bóng 180 km/h trong mơ"], ["swim", "Bơi lội", "Bể 50 m, 2 km mỗi buổi"],
  ["run", "Chạy bộ / marathon", "5K → 42,195 km"], ["martial", "Võ thuật", "BJJ, muay thai, đai và kỷ luật"],
  ["basketball", "Bóng rổ", "Sân ngoài trời, 3x3"], ["golf", "Golf", "18 lỗ, networking trên cỏ"],
  ["esports", "Esports", "Scrim, rank và giải cộng đồng"], ["chess", "Cờ vua", "Elo, khai cuộc và tàn cuộc"],
] as const;

export function Sports({ game, update, onClose }: { game: Game; update: UpdateFn; onClose: () => void }) {
  const [sel, setSel] = useState<typeof SPORTS[number]>(SPORTS[0]);
  const skill = game.sportSkill?.[sel[0]] ?? 20;
  const train = () => {
    update(g => {
      g.sportSkill ??= {};
      const gain = ri(3, 7);
      g.sportSkill[sel[0]] = clamp((g.sportSkill[sel[0]] ?? 20) + gain);
      const injured = Math.random() < 0.07 && sel[0] !== "chess" && sel[0] !== "esports";
      applyFx(g, injured ? { health: -7, stress: 6 } : { health: 6, looks: 3, stress: -8, happy: 6, smart: sel[0] === "chess" ? 4 : 0 });
      const msg = injured
        ? `Tập ${sel[1]} quá hăng: căng cơ, nghỉ 3 tuần. Kỹ năng vẫn lên ${g.sportSkill[sel[0]]}.`
        : `Một mùa tập ${sel[1]} nghiêm túc — kỹ năng ${g.sportSkill[sel[0]]}/100. ${sel[2]}.`;
      log(g, msg); return msg;
    }, { act: "sport-train", cost: 1 });
    onClose();
  };
  const compete = () => {
    update(g => {
      g.sportSkill ??= {}; g.trophies ??= [];
      const s = g.sportSkill[sel[0]] ?? 20;
      const opp = ri(25, 85);
      const win = s + ri(-14, 14) + g.stats.health * 0.15 > opp;
      const level = s > 78 ? "quốc gia" : s > 58 ? "thành phố" : s > 38 ? "câu lạc bộ" : "phong trào";
      if (win) {
        const prize = s > 58 ? ri(800, 6000) : ri(50, 500);
        g.trophies.push(`${sel[1]} ${level} ${g.year}`);
        applyFx(g, { happy: 13, fame: s > 58 ? 8 : 3, money: prize, stress: -6, social: 5 });
        const msg = `VÔ ĐỊCH giải ${sel[1]} cấp ${level}! Cúp, huy chương và ${prize.toLocaleString("vi-VN")} USD tiền thưởng. ${s > 78 ? "Đội chuyên nghiệp bắt đầu gọi điện." : "Đồng đội nâng bạn lên."}`;
        log(g, msg, "year"); return msg;
      }
      applyFx(g, { happy: -6, stress: 7, health: 3 });
      g.sportSkill[sel[0]] = clamp(s + 3);
      const msg = `Thua sát nút ở giải ${sel[1]} cấp ${level} trước đối thủ mạnh hơn. Đau, nhưng bạn học được nhiều hơn cả mùa tập.`;
      log(g, msg); return msg;
    }, { act: "sport-compete", cost: 1 });
    onClose();
  };
  return (
    <div>
      <h3 className="text-xl font-black">Thể thao</h3>
      <p className="text-xs text-[var(--dim)]">Tập để lên kỹ năng, thi đấu theo cấp độ, sưu tập cúp. Kỹ năng 79+ mở đường chuyên nghiệp.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {SPORTS.map(s => (
          <button key={s[0]} type="button" aria-pressed={sel[0] === s[0]} onClick={() => setSel(s)}
            className={`min-h-10 rounded-full px-3 text-xs font-bold ${sel[0] === s[0] ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>
            {s[1]} <span className="num opacity-70">{game.sportSkill?.[s[0]] ?? 20}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-white/5 p-4">
        <b>{sel[1]}</b><p className="text-[13px] text-[var(--dim)]">{sel[2]}</p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[var(--teal)]" style={{ width: `${skill}%` }} />
        </div>
        <p className="num pt-1 text-xs text-[var(--dim)]">Kỹ năng {skill}/100 · cấp {skill > 78 ? "chuyên nghiệp" : skill > 58 ? "thành phố" : skill > 38 ? "câu lạc bộ" : "phong trào"}</p>
      </div>
      {!!game.trophies?.length && <p className="pt-3 text-sm">🏆 {game.trophies.join(" · ")}</p>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" disabled={game.actionsLeft <= 0} onClick={train} className="min-h-13 rounded-2xl bg-white font-bold text-black disabled:opacity-40">Tập luyện (1 lượt)</button>
        <button type="button" disabled={game.actionsLeft <= 0} onClick={compete} className="min-h-13 rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)] disabled:opacity-40">Thi đấu giải (1 lượt)</button>
      </div>
    </div>
  );
}
