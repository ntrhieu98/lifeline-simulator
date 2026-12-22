import { Plus, Sparkles } from "lucide-react";
import { Bar, btn, card } from "@/components/ui";
import { EDU, LEVELS } from "@/data/content";
import { OutfitDay } from "@/features/profile/Outfits";
import { Ceremonies } from "@/features/story/Ceremonies";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { mainRel, STAGES } from "@/game/relationships";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { STAT_META } from "@/game/statMeta";
import { DayPlan, LifeGoals, WeeklyQuests } from "./Goals";
import { HeroCard } from "./HeroCard";
import { LogList } from "./LogList";
import { TodaySchedule } from "./TodaySchedule";

export function LifeTab({ game, update, goTab, doAgeUp, confirmAge, skipYears, confirmSkip }: {
  game: Game; update: UpdateFn; goTab: (id: string) => void; doAgeUp: () => void; confirmAge: boolean; skipYears: (n: number) => void; confirmSkip: number;
}) {
  const c = countryOf(game.country);
  const partner = mainRel(game);
  return (
    <main className="lg:grid lg:grid-cols-[minmax(300px,368px)_minmax(0,1fr)] lg:gap-5 lg:px-5 lg:pt-5">
      <div>
        <HeroCard game={game} />
        <div className="px-4 pt-3 lg:px-0">
          <button type="button" onClick={() => window.dispatchEvent(new Event("lifeline-next-event"))}
            className={`${btn} mb-2 min-h-14 bg-[var(--teal)] text-[17px] font-black text-black`}>
            <Sparkles size={19} /> Sự kiện tiếp theo
            <span className="hidden text-[11px] font-bold opacity-70 sm:inline">nhảy thẳng tới khoảnh khắc có chuyện</span>
          </button>
          <button type="button" onClick={doAgeUp} className={`${btn} min-h-16 bg-[var(--accent)] text-xl font-black text-[var(--on-accent)] shadow-[0_10px_36px_rgba(232,163,61,.28)]`}>
            <Plus size={22} /> {confirmAge ? `Còn ${game.actionsLeft} lượt chưa dùng — bấm nữa để sang năm` : `Tăng tuổi — sang ${game.age + 1} tuổi`}
          </button>
          <p className="pt-2 text-center text-xs text-[var(--dim)]">
            {game.actionsLeft > 0 ? `Còn ${game.actionsLeft} lượt hành động trong năm ${game.year} — dùng ở Khám phá, Bản đồ, Quan hệ hoặc Nghề.` : "Hết lượt năm nay. Sang năm mới thôi."}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[5, 10].map(n => (
              <button key={n} type="button" onClick={() => skipYears(n)} className={`min-h-11 rounded-2xl text-[13px] font-black ${confirmSkip === n ? "bg-[var(--coral)] text-black" : "bg-white/8"}`}>
                {confirmSkip === n ? `Bấm nữa để tua ${n} năm` : `⏩ Tua ${n} năm (có tóm tắt)`}
              </button>
            ))}
          </div>
          <p className="pt-1.5 text-center text-[11px] text-[var(--dim)]">Tua tự dừng khi có biến cố lớn; checkpoint trước khi tua luôn được lưu.</p>
        </div>
      </div>
      <div className="space-y-4 px-4 pt-4 lg:px-0 lg:pt-0">
        <section className={card}>
          <div className="space-y-2.5">{STAT_META.map(([k, l, col]) => <Bar key={k} label={l} value={game.stats[k]} color={col} />)}</div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-2xl bg-white/5 p-3"><div className="text-[11px] text-[var(--dim)]">Nghề nghiệp</div>
              <b>{game.career ? `${careerOf(game.career.id)?.name}` : game.age === 0 ? "Chưa có nghề (sơ sinh)" : game.age < 18 ? "Chưa có nghề — đang lớn/đi học" : "Chưa có việc"}</b>
              {game.career && <div className="text-xs text-[var(--dim)]">{LEVELS[game.career.level]} · {moneyFmt(salaryOf(game), c)}/năm</div>}</div>
            <div className="rounded-2xl bg-white/5 p-3"><div className="text-[11px] text-[var(--dim)]">Tình trạng</div>
              <b>{partner && partner.stage >= 2 ? `${STAGES[partner.stage]} với ${partner.name.split(" ").at(-1)}` : "Độc thân"}</b>
              <div className="text-xs text-[var(--dim)]">{EDU[game.edu]}{game.children ? ` · ${game.children} con` : ""}</div></div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {game.traits.map(t => <span key={t} className="rounded-full bg-[var(--teal)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--teal)]">{t}</span>)}
            {game.flags.includes("had_sex") && game.rating === "adult" && <span className="rounded-full bg-[var(--coral)]/15 px-2.5 py-1 text-xs font-semibold text-[var(--coral)]">Đời sống tình cảm phong phú</span>}
          </div>
        </section>
        <TodaySchedule game={game} />
        {!game.flags.includes("hooked") && (
          <section className="rounded-3xl border border-[var(--accent)]/60 bg-[var(--accent)]/10 p-4">
            <b>Ngày đầu tiên của {game.name.split(" ").at(-1)} ở {game.city}</b>
            <p className="pt-1 text-sm leading-relaxed text-[#d8dcea]">Không hướng dẫn dài dòng. Chọn một việc — đời sẽ tự mở ra từ đó, và đồng hồ ở trên luôn nhảy thẳng tới sự kiện tiếp theo.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {([[game.age < 13 ? "🏠 Ở bên gia đình" : "🏠 Gặp gia đình", "quanhe"], [game.age < 3 ? "👶 Được cha mẹ bế đi dạo" : game.age < 6 ? "🛝 Vui chơi cùng cha mẹ" : game.age < 13 ? "🧭 Theo gia đình đi chơi" : "🧭 Ra phố khám phá", game.age < 6 ? "quanhe" : "choi"], [game.age >= 18 ? "💼 Xem nghề & cơ hội" : game.age >= 6 ? "🎒 Trường học & bạn bè" : game.age >= 3 ? "🧸 Mầm non & vui chơi" : "🍼 Ở nhà với cha mẹ", game.age >= 18 ? "nghe" : "kynang"]] as [string, string][]).map(([t, tab]) => (
                <button key={t} type="button" className="min-h-12 rounded-2xl bg-[var(--accent)] px-3 text-sm font-black text-[var(--on-accent)]"
                  onClick={() => { update(g => { g.flags.push("hooked"); const got = applyFx(g, { happy: 6, social: 4 }); const m = `Ngày đầu tiên: ${t.replace(/^\S+ /, "").toLowerCase()} — và bạn nhận ra cuộc đời này sẽ không hề nhàm chán. ${fxText(got, c, true)}`; log(g, m, "win"); return m; }, { act: "opening-choice" }); goTab(tab); }}>{t}</button>
              ))}
            </div>
          </section>
        )}
        <LifeGoals game={game} update={update} goTab={goTab} />
        <DayPlan game={game} update={update} goTab={goTab} />
        <WeeklyQuests game={game} update={update} goTab={goTab} />
        <OutfitDay game={game} update={update} goTab={goTab} />
        <Ceremonies game={game} update={update} />
        <section>
          {((game.burnout ?? 0) > 65 || game.medical?.conditions?.length || (game.crime?.prisonYears ?? 0) > 0 || game.money < 0) && (
            <p className="mb-2 rounded-2xl border border-[var(--coral)]/50 bg-[var(--coral)]/10 p-3 text-sm font-semibold">
              ⚠ {[(game.crime?.prisonYears ?? 0) > 0 ? "Đang thụ án — cải tạo trong Khám phá → Nhà tù" : "", game.medical?.conditions?.length ? `Bệnh đang theo dõi: ${game.medical.conditions.map(x => x.name).join(", ")} — đi bệnh viện` : "", (game.burnout ?? 0) > 65 ? `Burnout ${game.burnout}/100 — thư giãn trước khi cơ thể đòi nợ` : "", game.money < 0 ? "Âm tiền — việc kiếm nhanh trong Nghề" : ""].filter(Boolean).join(" · ")}
            </p>
          )}
          <div className="mb-2 flex items-center justify-between gap-2"><h2 className="font-black">Dòng đời</h2>
            <button type="button" onClick={() => goTab("lichsu")} className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold">Xem hết lịch sử dòng đời</button></div>
          <LogList game={game} limit={14} />
        </section>
      </div>
    </main>
  );
}
