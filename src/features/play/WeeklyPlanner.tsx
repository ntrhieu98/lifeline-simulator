import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { card } from "@/components/ui";
import { ageBlock } from "@/game/ageRules";
import { gameDay } from "@/game/calendar";
import { saveWeek, SESSIONS_PER_GAIN } from "@/game/routines";
import { energyOf, fmtHour, routineFor, weekdayOf } from "@/game/schedule";
import type { Game, UpdateFn, WeeklyPlan } from "@/game/types";
import { emptyPlan, HABITS, habitIds, savingRates } from "@/game/weeklyPlan";

const weekdays = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const order = [1, 2, 3, 4, 5, 6, 0];

export function WeeklyPlanner({ game, update, goTab }: {
  game: Game;
  update: UpdateFn;
  goTab: (id: string) => void;
}) {
  const plan = game.weeklyPlan ?? emptyPlan(game);
  const [draft, setDraft] = useState<Pick<WeeklyPlan, "week" | "rate"> | null>(null);
  const { week, rate } = draft ?? plan;
  const slot = routineFor(game).find(block => block.habit);
  const energy = energyOf(game);
  const bankBlock = ageBlock(game, "bank");
  const count = plan.week.filter(Boolean).length;
  const today = weekdayOf(game, game.clock?.day ?? 0);
  const allowed = habitIds.filter(id => game.age >= HABITS[id].minAge);
  const submit = () => {
    const ok = update(g => saveWeek(g, week, rate), { act: "weekly-plan" });
    if (ok) setDraft(null);
  };
  return (
    <section className={card} id="weekly-planner" aria-label="Lịch sinh hoạt tuần">
      <h2 className="flex items-center gap-2 font-bold">
        <CalendarDays size={20} className="text-[var(--teal)]" /> Lịch sinh hoạt tuần
      </h2>
      <p className="mt-2 text-sm">
        {count ? `${count} buổi mỗi tuần` : "Chưa đặt thói quen"}
        {plan.rate > 0 && ` · Tiết kiệm ${plan.rate}% lương`}
      </p>
      {slot?.habit && (
        <p className="mt-1 text-sm text-[var(--teal)]">
          {fmtHour(slot.from)}–{fmtHour(slot.to)} · {slot.label}
          {plan.through === gameDay(game) ? " · Đã qua"
            : HABITS[slot.habit].energy + energy.used > energy.max ? " · Không đủ năng lượng" : ""}

        </p>
      )}
      {count > 0 && (game.crime?.prisonYears ?? 0) > 0 && (
        <p className="text-xs text-[var(--dim)]">Lịch riêng tạm dừng trong thời gian thụ án.</p>
      )}
      {habitIds.map(id => plan.counts[id] > 0 && (
        <div key={id} className="mt-2 text-xs">
          <span>{HABITS[id].label} · {plan.counts[id]} buổi</span>
          <progress aria-label={HABITS[id].label} className="mt-1 block h-1.5 w-full accent-[var(--teal)]"
            max={SESSIONS_PER_GAIN} value={plan.counts[id] % SESSIONS_PER_GAIN} />
        </div>
      ))}
      <details className="weekly-editor">
        <summary className="flex items-center justify-between text-[var(--teal)]">
          {count ? "Chỉnh lịch" : "Đặt lịch"} <ChevronDown size={18} />
        </summary>
        <p className="text-xs leading-relaxed text-[var(--dim)]">
          Mỗi buổi dùng 60 phút rảnh đầu tiên trong ngày. Nếu đã qua giờ bắt đầu, buổi mới sẽ diễn ra vào tuần sau.
          Cứ {SESSIONS_PER_GAIN} buổi cùng loại, bạn nhận một lần cải thiện chỉ số.
        </p>
        <div className="mt-3 grid gap-1">
          {order.map(day => (
            <label key={day} className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-1 text-sm">
              <span className={day === today ? "font-bold text-[var(--teal)]" : ""}>{weekdays[day]}</span>
              <select value={week[day] ?? ""} aria-label={weekdays[day]}
                onChange={event => {
                  const next = [...week];
                  next[day] = allowed.find(id => id === event.target.value) ?? null;
                  setDraft({ week: next, rate });
                }}>
                <option value="">Để trống</option>
                {allowed.map(id => <option key={id} value={id}>{HABITS[id].label}</option>)}
              </select>
            </label>
          ))}
        </div>
        <ul className="my-3 space-y-1 text-xs text-[var(--dim)]">
          {allowed.filter(id => week.includes(id)).map(id => (
            <li key={id}>{HABITS[id].label} · {HABITS[id].energy} năng lượng · {HABITS[id].effect}</li>
          ))}
        </ul>
        <label className="grid gap-2 text-sm font-semibold">
          Tự gửi tiết kiệm khi nhận lương
          <select disabled={!game.bank || !!bankBlock} value={rate}
            onChange={event => setDraft({ week, rate: Number(event.target.value) })}>
            {savingRates.map(value => <option key={value} value={value}>{value ? `${value}% lương sau thuế` : "Tắt"}</option>)}
          </select>
        </label>
        {bankBlock ? <p className="mt-2 text-xs">{bankBlock}</p> : !game.bank ? (
          <button type="button" className="text-sm font-semibold text-[var(--teal)]" onClick={() => goTab("thutuc")}>
            Mở tài khoản ngân hàng
          </button>
        ) : <p className="mt-2 text-xs text-[var(--dim)]">Chỉ chuyển tối đa số tiền mặt hiện có.</p>}
        <div className="mt-3 flex gap-2">
          <button type="button" disabled={!draft} onClick={submit}
            className="grow rounded-xl bg-[var(--accent)] px-3 text-sm font-bold text-[var(--on-accent)] disabled:opacity-50">
            Lưu lịch
          </button>
          <button type="button" disabled={!draft} onClick={() => setDraft(null)}
            className="rounded-xl px-3 text-sm disabled:opacity-50">Hủy</button>
        </div>
      </details>
    </section>
  );
}
