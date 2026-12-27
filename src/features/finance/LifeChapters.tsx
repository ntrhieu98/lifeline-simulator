import { earnedTraits } from "@/data/storylets";
import type { Game } from "@/game/types";

export function LifeChapters({ game }: { game: Game }) {
  const traits = earnedTraits(game);
  const chapters: [string, number, number][] = [["Tuổi thơ", 0, 12], ["Thiếu niên", 13, 17], ["Vào đời", 18, 29], ["Dựng xây", 30, 44], ["Chín muồi", 45, 59], ["Di sản", 60, 200]];
  return (
    <div>
      <h3 className="text-xl font-black">Câu chuyện của riêng {game.name}</h3>
      <p className="text-xs text-[var(--dim)]">Không phải bảng chỉ số — là những gì đã thật sự xảy ra, ai đã nhớ, và bạn đang trở thành ai.</p>
      {!!traits.length && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {traits.map(t => (
            <div key={t.habit} className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/8 p-3">
              <b className="text-sm">{t.name}</b>
              <p className="text-xs text-[var(--dim)]">{t.desc} · hình thành từ {t.n} lựa chọn</p>
            </div>
          ))}
        </div>
      )}
      {!!game.memories?.length && (
        <>
          <h4 className="mt-4 font-black">Ký ức người khác giữ về bạn</h4>
          <div className="mt-2 grid gap-1.5">
            {[...game.memories].reverse().slice(0, 14).map(m => (
              <p key={m.id} className="rounded-xl bg-white/5 px-3 py-2 text-[13px]">
                <b>{m.who}</b> · {m.year} — {m.what}
                <span className="text-[var(--dim)]"> · {m.emotion}{m.resolved ? " · đã khép lại" : m.kind === "promise" || m.kind === "broken" || m.kind === "debt" ? " · chưa khép" : ""}</span>
              </p>
            ))}
          </div>
        </>
      )}
      {chapters.filter(([, a]) => game.age >= a).map(([name, a, b]) => {
        const rows = game.log.filter(l => l.age >= a && l.age <= b && (l.kind === "year" || l.kind === "love")).slice(0, 5);
        return (
          <div key={name} className="mt-4">
            <h4 className="font-black">Chương: {name} <span className="text-xs font-semibold text-[var(--dim)]">{a}–{Math.min(b, game.age)} tuổi</span></h4>
            {rows.length ? rows.map((l, i) => <p key={i} className="pt-1 text-[13px] leading-relaxed text-[var(--soft)]"><b className="num text-[var(--accent)]">{l.year}</b> · {l.text}</p>)
              : <p className="pt-1 text-[13px] text-[var(--dim)]">Những ngày bình thường — phông nền để biến cố có ý nghĩa.</p>}
          </div>
        );
      })}
    </div>
  );
}
