import type { Dispatch, SetStateAction } from "react";
import { BookUser, Coffee, X } from "lucide-react";
import { Avatar2D } from "@/components/Avatar2D";
import { Bar, btn, Sheet } from "@/components/ui";
import { countryOf } from "@/game/lookup";
import { orientationOf } from "@/game/npc";
import { pick } from "@/game/random";
import { clamp } from "@/game/stats";
import type { Game, Npc } from "@/game/types";
import { ConsentSignals } from "./ConsentSignals";
import type { Channel } from "./encounter";

export function CandidateSheet({ candidate, channel, setCandidate, intent, game, convo, setConvo, adultOk, accept }: {
  candidate: Npc | null;
  channel: Channel | null;
  setCandidate: Dispatch<SetStateAction<Npc | null>>;
  intent: string;
  game: Game;
  convo: { step: number; lines: { t: string; me?: boolean; }[]; };
  setConvo: Dispatch<SetStateAction<{ step: number; lines: { t: string; me?: boolean; }[]; }>>;
  adultOk: boolean;
  accept: (npc: Npc, how: "contact" | "coffee" | "onenight" | "friend") => void;
}) {
  if (!(candidate && channel)) return null;
  return (
    <Sheet onClose={() => setCandidate(null)} label={`Hồ sơ ${candidate.name}`}>
      <p className="text-[11px] font-black uppercase tracking-[.16em] text-[var(--coral)]">{channel.name} · {intent} · {candidate.distance}</p>
      <div className="mt-3 flex items-start gap-3">
        <div className="w-32 shrink-0">
          <Avatar2D appearance={candidate.appearance} age={candidate.age} female={candidate.female}
            seed={[...candidate.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} height={196} mood={candidate.mood} />
        </div>
        <div className="min-w-0">
          <h3 className="text-2xl font-black leading-tight">{candidate.name}, {candidate.age}</h3>
          <p className="text-sm text-[var(--dim)]">{candidate.job} · đang ở {candidate.city} · quốc tịch {countryOf(candidate.country).name}</p>
          <p className="text-xs font-semibold text-[var(--teal)]">{candidate.reason} · {candidate.language}</p>
        </div>
      </div>
      <p className="pt-3 text-sm leading-relaxed text-[var(--soft)]">{candidate.personality}. Thích {candidate.interests?.join(", ")}. Trạng thái: {candidate.status}. Tâm trạng: {candidate.mood?.toLowerCase()}.</p>
      {game.age >= 18 && (() => { const o = orientationOf(game, candidate); return (
        <p className="pt-1.5 text-[13px] text-[var(--soft)]">{o.known
          ? <>Họ tự chia sẻ: bị thu hút bởi <b>{o.to}</b> · mục đích: {o.lookingFor} · nhịp {o.pace}.</>
          : <>Xu hướng và mục đích: <b>họ chưa chia sẻ</b> — không đoán từ ngoại hình hay nghề; chỉ biết khi họ tự nói, và lời mời nào cũng do họ quyết.</>}</p>); })()}
      <p className="pt-1 text-sm"><span className="text-[var(--teal)]">Green flag: {candidate.green.toLowerCase()}</span> · <span className="text-[var(--coral)]">lưu ý: {candidate.red.toLowerCase()}</span></p>
      <div className="mt-3 space-y-1.5">
        <Bar label="Hấp dẫn" value={candidate.attraction} color="var(--coral)" />
        <Bar label="Tương thích" value={candidate.compat} color="var(--sky)" />
        <Bar label="Ngoại hình" value={candidate.looks} color="var(--rose)" />
      </div>
      <ConsentSignals candidate={candidate} channel={channel} />
      {convo.step < 3 ? (() => {
        const rounds: [string, [string, string, number][]][] = [
          [`${candidate.name} ${channel.id.includes("app") ? "nhắn lại sau vài phút" : "ngẩng lên, hơi tò mò"}: “${pick(["Chào bạn. Mình ít khi trả lời người lạ đó.", "Ồ, chào. Bạn hay tới đây à?", "Hi. Hồ sơ của bạn trông… thật hơn đa số."])}”`, [
            [`Hỏi đúng sở thích: “Bạn thích ${candidate.interests?.[0] ?? "cà phê"} từ khi nào?”`, `“Hỏi đúng chủ đề rồi. ${candidate.interests?.[0] ?? "Cái đó"} là cả một câu chuyện…”`, 3],
            ["Hài hước nhẹ, tự nhiên", "“😂 Được đó. Bạn ngoài đời cũng duyên vậy hả?”", 2],
            ["Khoe thu nhập và xe ngay câu đầu", "“Ờ… chúc mừng bạn nhé.” (Họ nguội đi rõ rệt.)", -2],
            ["Lịch sự, ngắn gọn, tôn trọng", "“Cảm ơn bạn đã tử tế. Mình thích cách mở đầu này.”", 1],
          ]],
          [`“Mình là người ${candidate.personality.toLowerCase()}. Còn bạn, ngoài công việc thì bạn là ai?”`, [
            ["Kể thật một điều nhỏ mà thật về mình", "“Mình thích câu trả lời không cố gắng gây ấn tượng.”", 3],
            [`Chia sẻ điểm chung về ${candidate.interests?.[1] ?? "thành phố này"}`, "“Thật á? Ít người hiểu cái đó lắm.”", 2],
            ["Trả lời như CV tuyển dụng", "“Nghe như bạn đang phỏng vấn mình vậy.”", 0],
            ["Hỏi dồn chuyện riêng tư", "“Mình chưa quen bạn đủ để kể chuyện đó.”", -2],
          ]],
          [`“${candidate.status === "Độc thân" ? "Mình đang độc thân và không vội." : candidate.status + "."} Bạn tìm điều gì, thật lòng?”`, [
            [`Thẳng thắn: “${intent}, và mình tôn trọng nhịp của bạn.”`, "“Rõ ràng vậy là tốt. Mình cũng vậy.”", 3],
            ["“Cứ để mọi thứ tự nhiên, cafe trước đã.”", "“Nghe hợp lý. Cafe thì mình chịu.”", 2],
            ["Hứa hẹn quá lớn ngay lần đầu", "“Mới quen mà… mình hơi sợ đó.”", -2],
            ["Đặt ranh giới của mình, nhẹ nhàng", "“Người biết mình muốn gì luôn hấp dẫn.”", 2],
          ]],
        ];
        const [q, choices] = rounds[convo.step]!;
        return (
          <section aria-label="Bắt chuyện" className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-[var(--dim)]">Bắt chuyện · lượt {convo.step + 1}/3 · đúng ngữ cảnh +1–3, sai thì 0 hoặc trừ</p>
            {convo.lines.map((l, i) => <p key={i} className={`pt-1.5 text-sm ${l.me ? "text-right text-[var(--accent)]" : "text-[var(--soft)]"}`}>{l.t}</p>)}
            <p className="pt-2 text-sm font-semibold leading-relaxed">{q}</p>
            <div className="mt-2.5 grid gap-1.5">
              {choices.map(([t, reply, pts]) => (
                <button key={t} type="button" className="min-h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-left text-sm font-bold"
                  onClick={() => {
                    setCandidate(c => c ? { ...c, attraction: clamp(c.attraction + pts), trust: clamp(c.trust + Math.max(-2, pts - 1)), compat: clamp(c.compat + (pts > 1 ? 1 : 0)) } : c);
                    setConvo(v => ({ step: v.step + 1, lines: [...v.lines, { t, me: true }, { t: `${reply}${pts > 0 ? ` (sức hút +${pts})` : pts < 0 ? ` (sức hút ${pts})` : " (không đổi)"}` }] }));
                  }}>{t}</button>
              ))}
            </div>
            <button type="button" onClick={() => setConvo(v => ({ ...v, step: 3 }))} className="mt-2 min-h-10 text-xs font-bold text-[var(--dim)]">Bỏ qua trò chuyện</button>
          </section>
        );
      })() : (
      <div className="mt-4 space-y-2">
        {convo.lines.length > 0 && <p className="rounded-2xl bg-[var(--surface2)] p-3 text-[13px] leading-relaxed text-[var(--soft)]">{convo.lines.at(-1)?.t}</p>}
        {intent === "Tình một đêm" && adultOk && (
          <button type="button" onClick={() => accept(candidate, "onenight")} className={`${btn} min-h-13 bg-[var(--coral)] py-3 text-[var(--on-coral)]`}>
            🌙 Đồng thuận tình một đêm (18+, có bảo vệ, fade-to-black)</button>
        )}
        <button type="button" onClick={() => accept(candidate, "coffee")} className={`${btn} bg-[var(--accent)] text-[var(--on-accent)]`}><Coffee size={17} /> Mời cafe / gặp mặt</button>
        <button type="button" onClick={() => accept(candidate, "contact")} className={`${btn} border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}><BookUser size={17} /> Xin số, lưu danh bạ</button>
        <button type="button" onClick={() => accept(candidate, "friend")} className={`${btn} bg-white/9 text-sm`}>Chỉ làm bạn</button>
        <button type="button" onClick={() => setCandidate(null)} className={`${btn} bg-white/6 text-sm`}><X size={15} /> Bỏ qua</button>
      </div>)}
      <p className="pt-2 text-xs text-[var(--dim)]">NPC có thể từ chối, bận hoặc ghosting. Tôn trọng ranh giới luôn là lựa chọn đúng.</p>
    </Sheet>
  );
}
