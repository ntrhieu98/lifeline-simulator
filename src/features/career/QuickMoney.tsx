import { TrendingUp } from "lucide-react";
import { Tile } from "@/components/ui";
import type { Country } from "@/data/content";
import { costOf, type DifficultyRules } from "@/game/difficulty";
import { log } from "@/game/log";
import { moneyFmt } from "@/game/money";
import { applyFx, clamp, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function QuickMoney({ game, workAge, update, D, c }: { game: Game; workAge: number; update: UpdateFn; D: DifficultyRules; c: Country }) {
  if (!(game.age >= workAge)) return null;
  return (
    <section className="mt-5">
      <h3 className="flex items-center gap-2 font-black"><TrendingUp size={18} className="text-[var(--teal)]" /> Kiếm tiền nhanh (không cần đổi nghề)</h3>
      <p className="text-xs text-[var(--dim)]">Thu nhập biến động, có chi phí ẩn và mệt thật — không phải máy in tiền. Mỗi ca 1 lượt.</p>
      <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {([["Ca shipper giờ cao điểm", "car", 300, { health: -3, stress: 7 }], ["Gia sư buổi tối", "book", 240, { stress: 4, smart: 2 }], ["Live bán hàng 3 giờ", "camera", 380, { stress: 8, fame: 3 }], ["Affiliate: review sản phẩm", "shop", 260, { fame: 3, stress: 4 }], ["Freelance dự án ngắn", "laptop", 520, { stress: 8, smart: 3 }], ["Chụp ảnh sự kiện", "camera", 340, { stress: 5, social: 4 }], ["Phụ quán cuối tuần", "coffee", 180, { health: -2, stress: 5 }], ["Chăm thú cưng nhà giàu", "pet", 160, { happy: 6 }]] as [string, string, number, Record<string, number>][]).map(([t, icon, base, fx]) => (
          <button key={t} type="button" disabled={game.actionsLeft <= 0} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left disabled:opacity-40"
            onClick={() => update(g => {
              const gross = Math.round(costOf(g, base) * (0.55 + Math.random() * 0.95 + D.luck));
              const hidden = Math.round(gross * 0.16);
              const got = applyFx(g, { ...fx, money: gross - hidden }); g.burnout = clamp((g.burnout ?? 20) + 4);
              const net = got.money ?? 0;
              const m = net > 0 ? `${t}: +${moneyFmt(net, c)} (đã trừ phí/xăng/hoàn hàng${net < gross - hidden ? "; ca sau trong ngày thu nhập giảm vì mệt và hết khung giờ vàng" : ""}). ${fxText(fx, c)}` : `${t}: hôm nay bạn đã chạy hết khung giờ kiếm tiền — cơ thể và thuật toán đều không trả thêm. Nghỉ, mai làm tiếp.`;
              log(g, m); return m;
            }, { act: "job-gig", cost: 1 })}>
            <Tile icon={icon} id={t} size={42} />
            <b className="mt-2 block text-[13px] leading-tight">{t}</b>
            <span className="num text-xs font-bold text-[var(--teal)]">~{moneyFmt(costOf(game, base), c)}/ca · biến động</span>
          </button>
        ))}
      </div>
    </section>
  );
}
