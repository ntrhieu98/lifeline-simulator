import { useState } from "react";
import { CAREERS, EDU } from "@/data/content";
import { ACTIONS } from "@/game/actionMeta";
import { enroll, meetAtSchool, programs, studyPath, termPreview } from "@/game/education";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { daysLeft } from "@/game/time";
import type { Game, UpdateFn } from "@/game/types";

type Props = {
  game: Game;
  update: UpdateFn;
  target: string;
  setTarget: (id: string) => void;
  train: (id: string) => void;
};

export function School({ game, update, target, setTarget, train }: Props) {
  const job = careerOf(target);
  const path = job && studyPath(game, job);
  const [expanded, setExpanded] = useState(false);
  const current = programs.find(p => game.age >= p.from && game.age <= p.to
    && (!p.terms ? p.degree < 0 || p.degree > game.edu : p.degree === game.edu + 1));
  const c = countryOf(game.country);
  const duration = ACTIONS["school-enroll"]?.days ?? 75;
  const remaining = daysLeft(game);
  return (
    <section className="mt-4 space-y-3" aria-label="Lộ trình học tập">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="text-xl font-black">Lộ trình học tập</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">{game.age} tuổi · {EDU[game.edu]}</p>
        <label className="mt-4 block text-sm font-bold">Nghề mục tiêu
          <select value={target} onChange={e => setTarget(e.target.value)}
            className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3">
            <option value="">Chọn nghề để xem cần học gì</option>
            {[...new Set(CAREERS.map(j => j.field))].map(field => (
              <optgroup label={field} key={field}>
                {CAREERS.filter(j => j.field === field).map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        {path && <div className="mt-3 space-y-2 text-sm" aria-live="polite">
          <p className="font-bold text-[var(--teal)]">{path.remaining.length
            ? `Cần ${EDU[path.required]} · còn ${path.terms} kỳ` : "Đã đáp ứng yêu cầu học vấn"}</p>
          {!!path.remaining.length && <p>{path.remaining.map(p => p.name).join(" → ")}</p>}
          {path.cert && <p>Chứng chỉ cần thi ở Sự nghiệp · {path.cert.name}</p>}
          {path.skills.map(({ skill, level, minimum }) => (
            <button key={skill.id} type="button" onClick={() => train(skill.id)}
              className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl bg-white/6 px-3 py-2 text-left">
              <span>{skill.name} · {level}/100
                {!!minimum && <small className="block text-[var(--dim)]">Thi chứng chỉ cần {minimum} điểm</small>}
              </span>
              <b className="shrink-0 text-[var(--teal)]">Xem kỹ năng ›</b>
            </button>
          ))}
        </div>}
      </div>
      {!current && <p className="text-sm text-[var(--dim)]">{game.age < 3 ? "Mầm non mở từ 3 tuổi." :
        game.edu >= 5 ? "Bạn đã hoàn tất bậc tiến sĩ." : "Hiện chưa có bậc học phù hợp. Xem các mốc tuổi bên dưới."}</p>}
      {[...programs].sort((a, b) => Number(b === current) - Number(a === current)).map(p => {
        if (p !== current && !expanded) return null;
        const { name, from, to, terms } = p;
        const { progress, fee, loan, scholarship, slots, block } = termPreview(game, p);
        const inAge = game.age >= from && game.age <= to;
        return (
          <article key={name} className={`rounded-2xl border bg-[var(--surface)] p-4 ${p === current ? "border-[var(--teal)]/50" : "border-[var(--border)]"}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-black">{name}</h3>
              <span className="text-xs text-[var(--dim)]">{from}–{to} tuổi</span>
            </div>
            <p className="mt-1 text-sm text-[var(--dim)]">{p.desc}{terms > 0 && ` · ${terms} kỳ`}</p>
            {p === current && terms > 0 && <>
              <div className="mt-4 flex justify-between text-sm font-bold">
                <span>Đã học {progress}/{terms} kỳ</span>
                <span className="text-[var(--teal)]">Năm nay còn {slots.length}/2 kỳ</span>
              </div>
              <div className="mt-2 flex gap-1" aria-hidden>
                {Array.from({ length: terms }, (_, i) => <i key={i} className={`h-2 flex-1 rounded-full ${i < progress ? "bg-[var(--teal)]" : "bg-white/10"}`} />)}
              </div>
              <div className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm">
                <p className="flex flex-wrap justify-between gap-1">Học phí kỳ tới <b>{moneyFmt(fee, c)}</b></p>
                {!!scholarship && <p className="text-xs text-[var(--teal)]">Đã giảm {scholarship}% nhờ học bổng</p>}
                {!!loan && <p className="mt-2 font-bold text-[var(--accent)]">Nếu nhập học, bạn sẽ vay thêm {moneyFmt(loan, c)}.</p>}
                {!progress && <p className="mt-2 text-xs text-[var(--dim)]">Thi trượt vẫn mất một kỳ và chi phí sinh hoạt. Chỉ thu học phí khi đậu.</p>}
              </div>
            </>}
            {block && <p className="mt-2 text-sm font-semibold text-[var(--dim)]">{block}</p>}
            {p === current && !block && remaining < duration && <p className="mt-2 text-sm text-[var(--accent)]">Năm nay còn {remaining} ngày, cần {duration} ngày để học trọn kỳ.</p>}
            {p === current && !block && <button type="button" disabled={remaining < duration}
              className="mt-3 min-h-12 w-full rounded-xl bg-[var(--teal)] px-3 text-sm font-black text-[var(--on-teal)] disabled:opacity-45"
              onClick={() => update(g => enroll(g, p), { act: "school-enroll" })}>
              {terms && !progress ? "Thi đầu vào và học kỳ 1" : terms ? `Học kỳ ${progress + 1}` : "Đi học kỳ này"} · {duration} ngày
            </button>}
            {inAge && (p.degree < 0 || p.degree > game.edu) && (
              <button type="button" className="mt-2 min-h-11 w-full rounded-xl bg-white/9 px-3 text-xs font-bold"
                onClick={() => update(g => meetAtSchool(g, p), { act: "school-people" })}>
                Gặp bạn học / thầy cô · 2 giờ 30 phút
              </button>
            )}
          </article>
        );
      })}
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
        className="min-h-11 w-full rounded-xl bg-white/6 text-sm font-bold">
        {expanded ? "Thu gọn các bậc học" : "Xem tất cả các bậc học"}
      </button>
    </section>
  );
}
