import { useState } from "react";
import { mainRel } from "@/game/relationships";
import { applyFx, clamp } from "@/game/stats";
import type { Game } from "@/game/types";
import { btn, Sheet } from "./playParts";

export function Planner({ finish, onClose }: { game: Game; finish: (ok: boolean, fn: (g: Game) => string) => void; onClose: () => void }) {
  const [v, setV] = useState({ work: 3, health: 2, love: 2, learn: 2, fun: 1 });
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const rows: [keyof typeof v, string, string][] = [
    ["work", "Công việc", "Hiệu suất, tiền — và stress"], ["health", "Sức khỏe", "Ngủ, tập, ăn như người lớn"],
    ["love", "Tình cảm & bạn bè", "Người ở lại khi mọi thứ đổi thay"], ["learn", "Học & AI", "Lợi thế dài hạn"],
    ["fun", "Chơi thật sự", "Không tối ưu hóa, chỉ sống"],
  ];
  return (
    <Sheet onClose={onClose}>
      <div className="p-5">
        <h2 className="text-2xl font-black">Tuần của bạn</h2>
        <p className="pb-3 text-sm text-[var(--dim)]">10 điểm năng lượng cho cả một năm sống theo lịch này. Đã dùng <b className={total > 10 ? "text-[var(--coral)]" : "text-[var(--teal)]"}>{total}/10</b>. Mọi thứ bạn không nuôi sẽ tự héo.</p>
        <div className="space-y-3.5">
          {rows.map(([k, t, d]) => (
            <label key={k} className="block">
              <span className="flex items-baseline justify-between"><b>{t}</b><span className="num font-black text-[var(--accent)]">{v[k]}</span></span>
              <span className="block text-xs text-[var(--dim)]">{d}</span>
              <input aria-label={`Năng lượng cho ${t}`} type="range" min={0} max={6} value={v[k]}
                onChange={e => setV(p => ({ ...p, [k]: +e.target.value }))} className="w-full" />
            </label>
          ))}
        </div>
        <button type="button" disabled={total !== 10} onClick={() => finish(v.health >= 2 && v.work <= 5, g => {
          if (g.career) g.career.perf = clamp(g.career.perf + v.work * 5 - 6);
          const rel = mainRel(g);
          applyFx(g, {
            stress: v.work * 5 - v.health * 4 - v.fun * 3 - 4,
            health: v.health * 5 - 4, smart: v.learn * 4 - 1,
            happy: v.fun * 4 + v.love * 3 - (v.work >= 6 ? 8 : 0),
            social: v.love * 4 - 3, money: v.work * 900 - v.fun * 500,
            ...(rel ? { trust: v.love * 5 - 5, intimacy: v.love * 4 - 4 } : {}),
          }, rel);
          return v.work >= 6
            ? "Một năm cày như máy. Sự nghiệp lên, nhưng cơ thể và những người thân bắt đầu gửi hóa đơn."
            : v.health === 0
              ? "Lịch của bạn không có chỗ cho cơ thể. Cơ thể tự lấy chỗ bằng một trận ốm dài."
              : "Một năm cân bằng hiếm có: việc tiến, người thân còn nhận ra bạn, và bạn vẫn còn sức để vui.";
        })} className={`${btn} mt-5 bg-[var(--accent)] text-[var(--on-accent)]`}>
          {total === 10 ? "Sống theo lịch này cả năm" : `Cần đúng 10 điểm (đang ${total})`}
        </button>
      </div>
    </Sheet>
  );
}
