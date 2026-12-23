import { useState } from "react";
import { FOLLOWUPS, TONE_ANSWERS } from "@/data/dialogue";

export function DialogueCard({ name, mood, question, rounds = 3, friendly, onAnswer, onCancel }: { friendly?: boolean; name: string; mood?: string; question: string; rounds?: number; onAnswer: (a: typeof TONE_ANSWERS[number]) => void; onCancel: () => void }) {
  const [round, setRound] = useState(0);
  const [history, setHistory] = useState<{ q: string; a: string; r: string }[]>([]);
  const [fx, setFx] = useState<Record<string, number>>({});
  const q = round === 0 ? question : FOLLOWUPS[(name.length * 3 + round * 5 + history.length) % FOLLOWUPS.length]!;
  return (
    <div className="mt-4 rounded-3xl border border-[var(--accent)]/60 bg-[var(--surface2)] p-4" role="dialog" aria-label={`Đối thoại nhiều lượt với ${name}`}>
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{name}{mood ? ` · ${mood}` : ""} · lượt {round + 1}/{rounds} · đồng hồ tạm dừng</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${((round) / rounds) * 100}%` }} /></div>
      {history.map((h, i) => (
        <div key={i} className="mt-2.5 space-y-1 text-[13px]">
          <p className="rounded-2xl bg-white/6 p-2.5"><b>{name}:</b> “{h.q}”</p>
          <p className="ml-8 rounded-2xl bg-[var(--accent)]/18 p-2.5"><b>Bạn:</b> {h.a}</p>
          <p className="rounded-2xl bg-[var(--teal)]/12 p-2.5"><b>{name}:</b> “{h.r}”</p>
        </div>
      ))}
      <p className="mt-3 text-lg font-bold leading-snug">“{q}”</p>
      <div className="mt-3 space-y-2">
        {TONE_ANSWERS.filter(a => !friendly || a.id !== "lang").map((a, i) => (
          <button key={a.id} type="button" onClick={() => {
            const merged = { ...fx };
            for (const [k, v] of Object.entries(a.fx)) merged[k] = (merged[k] ?? 0) + Math.round(v / rounds) ;
            if (round + 1 >= rounds) onAnswer({ ...a, fx: merged });
            else { setFx(merged); setHistory([...history, { q, a: a.t, r: a.reply }]); setRound(round + 1); }
          }}
            className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 text-left font-semibold active:scale-[.99]">
            <span><span className="num text-[var(--dim)]">{i + 1}.</span> {a.t}</span><span className="shrink-0 text-[11px] text-[var(--dim)]">{friendly && a.id === "hai" ? "Vui vẻ" : a.hint}</span>
          </button>
        ))}
        <button type="button" onClick={onCancel} className="min-h-11 w-full rounded-2xl bg-white/6 text-sm font-bold text-[var(--dim)]">Hoãn lại — kết thúc hội thoại tại đây</button>
      </div>
    </div>
  );
}
