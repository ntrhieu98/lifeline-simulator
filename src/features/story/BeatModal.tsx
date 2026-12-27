import { useState } from "react";
import { CTX } from "@/components/Character3D";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Overlay } from "./beatParts";
import { histRaw } from "./beatPool";
import type { Beat, Choice } from "./beatTypes";

export function BeatModal({ beat, game, update, onClose, goTab }: {
  beat: Beat; game: Game; update: UpdateFn; onClose: () => void; goTab: (id: string) => void;
}) {
  const [done, setDone] = useState<{ text: string; fx: string; go?: string; goLabel?: string } | null>(null);
  const c = countryOf(game.country);
  const choose = (ch: Choice) => {
    let fxS = "";
    const outText = typeof ch.out === "function" ? ch.out(game) : ch.out;
    update(g => {
      const wk = Math.floor(gameDay(g) / 7);
      const t = g.telemetry ??= { beats: 0, repeats90: 0, callbacks: 0, jumps: 0, decisions: 0, week: wk, weekDecisions: 0 };
      const prev = histRaw(g).map(x => x.split("@")).filter(([id]) => id === beat.id).at(-1);
      t.beats++; if (prev && gameDay(g) - Number(prev[1] ?? 0) <= 90) t.repeats90++;
      if (beat.cat === "Hệ quả" || beat.hookFor) t.callbacks++;
      g.flags = [...g.flags.filter(f => !f.startsWith("beat-hist:")), `beat-hist:${[...histRaw(g), `${beat.id}@${gameDay(g)}`].slice(-420).join(",")}`];
      if (beat.hookFor) g.flags = g.flags.filter(f => !f.startsWith(`hook:${beat.hookFor}`));
      if (ch.hook && !g.flags.some(f => f.startsWith(`hook:${ch.hook}`))) g.flags.push(`hook:${ch.hook}@${gameDay(g)}`);
      const dayKey = `beat-reward-${gameDay(g)}`;
      const used = g.flags.filter(f => f.startsWith(dayKey)).length;
      g.flags = [...g.flags.filter(f => !/^beat-reward-/.test(f) || f.startsWith(dayKey)), `${dayKey}-${used}`];
      const fx = used < 5 ? ch.fx : Object.fromEntries(Object.entries(ch.fx).filter(([k]) => k !== "money").map(([k, v]) => [k, Math.round(v / 2)]));
      fxS = fxText(applyFx(g, fx), c, true);
      log(g, `${beat.title}: ${outText}`, beat.cat === "Hệ quả" ? "win" : "life");
      return "";
    }, { silent: true });
    setDone({ text: outText, fx: fxS, go: ch.go, goLabel: ch.goLabel });
  };
  return (
    <Overlay label={beat.title}>
      <div className="relative">
        <img src={CTX[beat.img]} alt="" className="h-44 w-full object-cover sm:h-52" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-black/10 to-transparent" />
        <span className="absolute left-4 top-3.5 rounded-full bg-black/62 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#ffd9a0] backdrop-blur">
          {beat.cat === "Hệ quả" ? "↩ Hệ quả quay lại" : `✨ ${beat.cat}`} · {game.age} tuổi
        </span>
      </div>
      <div className="px-5 pb-5">
        <h2 className="text-2xl font-black leading-tight">{beat.title}</h2>
        {!done ? (
          <>
            <p className="mt-2 leading-relaxed text-[var(--soft)]">{beat.body(game)}</p>
            <div className="mt-4 space-y-2">
              {beat.choices.map(ch => (
                <button key={ch.t} type="button" onClick={() => choose(ch)}
                  className="min-h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left font-bold leading-snug transition hover:border-[var(--accent)]/70 active:scale-[.99]">
                  {ch.t}
                  {ch.hook && <span className="ml-2 rounded-full bg-[var(--accent)]/18 px-2 py-0.5 align-middle text-[10px] font-black text-[var(--accent)]">có hệ quả sau</span>}
                </button>
              ))}
            </div>
            <p className="pt-3 text-center text-xs text-[var(--dim)]">Đồng hồ đang dừng ở khoảnh khắc này — không có gì trôi qua mất.</p>
          </>
        ) : (
          <>
            <p className="mt-2 text-[16px] leading-relaxed">{done.text}</p>
            {done.fx && <p className="num mt-2.5 rounded-2xl bg-[var(--teal)]/12 px-3.5 py-2 text-sm font-black text-[var(--teal)]">{done.fx}</p>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {done.go && (
                <button type="button" onClick={() => { onClose(); goTab(done.go!); }}
                  className="min-h-13 rounded-2xl bg-[var(--accent)] px-4 py-3 font-black text-[var(--on-accent)]">{done.goLabel ?? "Đi tiếp"} →</button>
              )}
              <button type="button" onClick={onClose} className={`min-h-13 rounded-2xl px-4 py-3 font-black ${done.go ? "bg-white/9" : "bg-[var(--accent)] text-[var(--on-accent)] sm:col-span-2"}`}>Sống tiếp</button>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}
