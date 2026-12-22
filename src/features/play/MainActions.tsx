import { useState } from "react";
import {
  BookOpen,
  Dumbbell,
  GraduationCap,
  Heart,
  Moon,
  Music,
  PiggyBank,
  Plane,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
  Wine,
  Zap,
} from "lucide-react";
import { EDU } from "@/data/content";
import { MAIN_ACTION_DAYS } from "@/game/actionMeta";
import { ageBlock } from "@/game/ageRules";
import type { Game } from "@/game/types";

export function MainActions({ game, doAction }: { game: Game; doAction: (id: string) => void }) {
  const adult = game.age >= 18;
  const [pending, setPending] = useState<string | null>(null);
  const list: { id: string; icon: typeof Zap; t: string; d: string; show: boolean; hot?: boolean }[] = [
    { id: "dating", icon: Heart, t: "Dating app & gặp gỡ", d: "Kịch bản hẹn hò mới — match, tán tỉnh, biến cố", show: adult && game.rating !== "safe", hot: true },
    { id: "event", icon: Sparkles, t: "Để cuộc đời xảy ra", d: "Một sự kiện bất ngờ của năm nay", show: true, hot: true },
    { id: "study", icon: GraduationCap, t: game.age < 6 ? "Chơi & học ở mầm non" : game.age < 18 ? "Học chăm chỉ ở trường" : game.edu >= 4 ? "Học chuyên sâu" : `Học lên ${EDU[game.edu + 1]}`, d: game.age >= 18 && game.edu < 4 ? `Kỳ ${game.eduProgress}/${[0,0,5,8,4,8][game.edu + 1] ?? 6} · 2 kỳ/năm · có học phí` : "Trí tuệ +, mở cửa nghề tốt", show: game.age >= 3 },
    { id: "ai", icon: Zap, t: "Rèn kỹ năng AI", d: "Agent, tự động hóa — chống bị thay thế", show: game.age >= 14 },
    { id: "gym", icon: Dumbbell, t: "Gym & thể thao", d: "Sức khỏe, ngoại hình, xả stress", show: game.age >= 10 },
    { id: "beauty", icon: Sparkles, t: "Chăm sóc ngoại hình", d: "Tóc, da, phong cách", show: game.age >= 14 },
    { id: "doctor", icon: Stethoscope, t: game.age < 18 ? "Cha mẹ đưa đi khám / tiêm chủng" : "Khám sức khỏe", d: "Phòng bệnh hơn chữa bệnh", show: true },
    { id: "rest", icon: Moon, t: "Nghỉ ngơi thật sự", d: "Stress giảm mạnh", show: true },
    { id: "family", icon: Users, t: "Thời gian cho gia đình", d: "Quan hệ và hạnh phúc", show: true },
    { id: "hustle", icon: PiggyBank, t: game.age < 18 ? "Làm thêm nhẹ ngoài giờ học" : "Làm thêm", d: game.age < 18 ? "Trần giờ theo tuổi, không việc nguy hiểm/đêm" : "Tiền nhanh, stress kèm theo", show: !ageBlock(game, "work") },
    { id: "invest", icon: TrendingUp, t: "Đầu tư 30% tiền mặt", d: "Cổ phiếu, quỹ, một chút crypto", show: adult },
    { id: "content", icon: Music, t: "Sáng tạo content", d: "Xây kênh, chờ viral", show: game.age >= 14 },
    { id: "bar", icon: Wine, t: "Bar / tiệc / nightlife", d: "Bạn mới, có thể hơn cả bạn", show: !ageBlock(game, "alcohol") },
    { id: "club", icon: BookOpen, t: "Hội nhóm sở thích", d: "Chạy bộ, nhiếp ảnh, sách, game", show: game.age >= 12 },
    { id: "travel", icon: Plane, t: "Du lịch xa", d: "Đổi không khí, biết đâu đổi cả đời", show: adult },
  ];
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Năm {game.year} — còn {game.actionsLeft} lượt</h2>
      <p className="pb-3 text-sm text-[var(--dim)]">Mỗi việc tốn thời gian thật ghi ngay trên nút — học một kỳ là hai tháng, không phải một cú bấm. Routine (ngủ, làm, học) vẫn chạy trong lúc đó, lương và chi phí vẫn kết toán.</p>
      {pending && (
        <div className="mb-3 rounded-3xl border border-[var(--accent)]/60 bg-[var(--surface)] p-4" role="dialog" aria-label="Chọn cách thực hiện hành động">
          <p className="font-black">Bạn sẽ làm việc này theo cách nào?</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {[["Dốc hết sức", "Kết quả cao · stress +"], ["Cân bằng, bền bỉ", "Ổn định · ít rủi ro"], ["Nhẹ nhàng, tận hưởng", "Vui hơn · chậm hơn"]].map(([t, d]) => (
              <button key={t} type="button" onClick={() => { const id = pending; setPending(null); doAction(id); }}
                className="min-h-14 rounded-2xl bg-[var(--surface2)] px-3 text-left font-bold">{t}<span className="block text-[11px] font-semibold text-[var(--dim)]">{d}</span></button>
            ))}
          </div>
          <button type="button" onClick={() => setPending(null)} className="mt-2 min-h-10 w-full rounded-2xl bg-white/6 text-sm font-bold text-[var(--dim)]">Thôi, để lúc khác</button>
        </div>
      )}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {list.filter(a => a.show).map(a => (
          <button key={a.id} type="button" onClick={() => ["dating","event"].includes(a.id) ? doAction(a.id) : setPending(a.id)} disabled={game.actionsLeft <= 0}
            className={`flex items-center gap-3 rounded-3xl border p-4 text-left transition active:scale-[.99] disabled:opacity-40 ${a.hot ? "border-[var(--coral)]/50 bg-[var(--coral)]/8" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${a.hot ? "bg-[var(--coral)] text-black" : "bg-white/8 text-[var(--accent)]"}`}><a.icon size={21} /></span>
            <span><b className="block leading-tight">{a.t}</b><span className="text-xs text-[var(--dim)]">{a.d}</span><span className="num block pt-0.5 text-[11px] font-bold text-[var(--teal)]">⏱ {(MAIN_ACTION_DAYS[a.id] ?? 14) >= 14 ? `≈${Math.round((MAIN_ACTION_DAYS[a.id] ?? 14) / 7)} tuần` : `≈${MAIN_ACTION_DAYS[a.id] ?? 14} ngày`} đời bạn · 1 lượt</span></span>
          </button>
        ))}
      </div>
    </main>
  );
}
