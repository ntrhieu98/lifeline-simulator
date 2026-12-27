import { useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Character3D } from "@/components/Character3D";
import { ModalSheet } from "@/components/ModalSheet";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { STAGES } from "@/game/relationships";
import type { Game } from "@/game/types";
import type { ActiveEvent } from "./usePlayGame";

export function EventSheet({ game, event, choose }: {
  game: Game; event: ActiveEvent; choose: (i: number) => void;
}) {
  const c = countryOf(game.country);
  const origin = game.memories?.find(m => event.s.id === `callback-${m.id}`);
  const evNpc = game.rels.find(r => r.id === event.npcId);
  const [cardDrag, setCardDrag] = useState(0);
  const cardStart = useRef<number | null>(null);
  return (
    <ModalSheet wide>
      {evNpc && (
        <div className="relative">
          <Character3D appearance={evNpc.appearance} age={evNpc.age} female={evNpc.female}
            sky={countryOf(evNpc.country).sky} seed={[...evNpc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} wealth={1} lowQuality={game.lowQuality} height={260} scene={event.s.cat === "Gặp gỡ" ? "cafe" : "home"} pose="talk" hour={game.clock?.hour ?? 9} npc={{ appearance: game.appearance, age: game.age, female: game.female, seed: game.seed }} />
          <div className="absolute bottom-2 left-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold backdrop-blur">
            {evNpc.name}, {evNpc.age} · {evNpc.job} · {STAGES[evNpc.stage]}
          </div>
        </div>
      )}
      <div className="touch-pan-y p-5 pt-4"
        style={{ transform: `translateX(${cardDrag}px) rotate(${cardDrag / 60}deg)`, transition: cardStart.current === null ? "transform .25s" : "none" }}
        onPointerDown={e => { cardStart.current = e.clientX; }}
        onPointerMove={e => { if (cardStart.current !== null) setCardDrag(e.clientX - cardStart.current); }}
        onPointerUp={() => { const d = cardDrag; cardStart.current = null; setCardDrag(0); if (d > 110) choose(0); else if (d < -110) choose(event.s.choices.length - 1); }}>
        <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[var(--coral)]">
          {event.s.cat}{event.s.rating === "adult" ? " · 18+" : ""} · {game.age} tuổi
        </p>
        <h2 className="mt-1 text-2xl font-black leading-tight">{event.s.title}</h2>
        {origin && (
          <p className="mt-3 border-l-2 border-[var(--teal)] pl-3 text-sm leading-relaxed text-[var(--dim)]">
            <strong className="text-[var(--teal)]">{origin.year} · {origin.who}</strong>
            <br />Bạn còn nhớ {origin.what}.
          </p>
        )}
        <p className="mt-2.5 leading-relaxed text-[var(--soft)]">
          {event.s.body.replaceAll("{npc}", evNpc?.name ?? "cô ấy").replaceAll("{city}", game.city)}
        </p>
        <div className="mt-5 space-y-2">
          {event.s.choices.map((ch, i) => {
            const gain = Object.entries(ch.fx).filter(([k]) => k !== "money" && k !== "stress" && k !== "jealousy").reduce((a, [, v]) => a + v, 0);
            const risk = ch.chance ? Math.round(ch.chance.p * 100) : 0;
            return (
              <button key={i} type="button" onClick={() => choose(i)}
                className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left transition active:scale-[.99]">
                <span>
                  <b className="block font-semibold leading-tight">{ch.t.replaceAll("{npc}", evNpc?.name ?? "cô ấy")}</b>
                  <span className="mt-1 flex flex-wrap gap-1.5 text-[10px] font-black">
                    {origin ? (
                      <span className="rounded-full bg-white/8 px-2 py-0.5 text-[var(--dim)]">
                        {(ch.fx.stress ?? 0) > 0 ? "Thêm áp lực" : (ch.fx.stress ?? 0) < 0 ? "Giảm áp lực" : "Khép lại câu chuyện"}
                      </span>
                    ) : <span className={`rounded-full px-2 py-0.5 ${gain >= 8 ? "bg-[var(--teal)]/18 text-[var(--teal)]" : gain >= 0 ? "bg-white/8 text-[var(--dim)]" : "bg-[var(--coral)]/18 text-[var(--coral)]"}`}>
                      {gain >= 12 ? "Cơ hội lớn" : gain >= 4 ? "Có lợi" : gain >= 0 ? "An toàn" : "Đánh đổi"}
                    </span>}
                    {risk > 0 && <span className="rounded-full bg-[var(--coral)]/18 px-2 py-0.5 text-[var(--coral)]">Rủi ro {risk}% có biến</span>}
                    {ch.next && <span className="rounded-full bg-[var(--accent)]/18 px-2 py-0.5 text-[var(--accent)]">Có hệ quả nối tiếp</span>}
                    {(ch as { risk?: string }).risk && <span className="rounded-full bg-[var(--accent)]/14 px-2 py-0.5 normal-case tracking-normal text-[var(--accent)]">{(ch as { risk?: string }).risk}</span>}
                    {typeof ch.fx.money === "number" && ch.fx.money !== 0 && <span className="rounded-full bg-white/8 px-2 py-0.5 text-[var(--dim)]">{ch.fx.money > 0 ? "+" : "−"}{moneyFmt(Math.abs(ch.fx.money), c)}</span>}
                  </span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-[var(--dim)]" />
              </button>
            );
          })}
        </div>
        <p className="pt-3 text-center text-xs text-[var(--dim)]">Vuốt thẻ sang phải để chọn lựa chọn đầu, sang trái cho lựa chọn cuối — hoặc bấm trực tiếp.</p>
      </div>
    </ModalSheet>
  );
}
