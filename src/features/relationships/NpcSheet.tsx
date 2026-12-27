import { useEffect, useRef, useState } from "react";
import { Avatar2D } from "@/components/Avatar2D";
import { Character3D } from "@/components/Character3D";
import { ModalSheet } from "@/components/ModalSheet";
import { Bar } from "@/components/ui";
import { NPC_QUESTIONS } from "@/data/dialogue";
import { FreeChat, Intimacy, NpcLife } from "@/features/story/Scenes";
import { ageBlock } from "@/game/ageRules";
import { gameDay } from "@/game/calendar";
import { countryOf } from "@/game/lookup";
import { fertility, isDeceasedRel, isEndedRel, STAGES } from "@/game/relationships";
import type { RelationshipAnswer } from "@/game/relationshipActions";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { hasNpcPartner } from "@/game/npcFamilies";
import { conversationFor, romanticChat, sharedMemories } from "@/game/npcMemory";
import { MemoryConversation } from "./MemoryConversation";
import { DialogueCard } from "./DialogueCard";

export function NpcSheet({ game, npc, onClose, act, update }: { game: Game; npc: Npc; onClose: () => void; act: (id: string, k: string, answer?: RelationshipAnswer) => boolean; update: UpdateFn }) {
  const [pending, setPending] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const dialogue = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pending && !reply) return;
    dialogue.current?.focus({ preventScroll: true });
    dialogue.current?.scrollIntoView({ block: "center" });
  }, [pending, reply]);
  const scene = pending === "chat" ? conversationFor(game, npc) : null;
  const ended = isEndedRel(npc);
  const deceased = isDeceasedRel(npc);
  const paired = hasNpcPartner(game, npc.id);
  const canSex = !paired && !ended && game.rating === "adult" && game.ageVerified && game.age >= 18 && npc.age >= 18 && npc.stage >= 2;
  const B = ({ k, t, hot, show = true }: { k: string; t: string; hot?: boolean; show?: boolean }) => show ? (
    <button type="button" onClick={() => { setReply(""); setPending(k); }}
      className={`min-h-12 rounded-2xl px-3 text-sm font-bold disabled:opacity-40 ${hot ? "bg-[var(--coral)] text-[var(--on-coral)]" : "bg-[var(--surface2)] border border-[var(--border)]"}`}>{t}</button>
  ) : null;
  return (
    <ModalSheet wide onClose={onClose}>
      {game.use3D
        ? <Character3D appearance={npc.appearance} age={npc.age} female={npc.female} sky={countryOf(npc.country).sky} seed={[...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} wealth={1} lowQuality={game.lowQuality} height={300} scene="cafe" pose="talk" />
        : <div className="relative h-[340px]"><div className="absolute inset-0"><Avatar2D appearance={npc.appearance} age={npc.age} female={npc.female} seed={[...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} height={340} mood={npc.mood} /></div></div>}
      <div className="p-5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div><h2 className="text-2xl font-black">{npc.name}, {npc.age}</h2>
            <p className="text-sm text-[var(--dim)]">{npc.job} · {npc.city}, {countryOf(npc.country).name} · Ngoại hình {npc.looks}</p></div>
          <span className="shrink-0 rounded-full bg-[var(--coral)]/15 px-3 py-1.5 text-xs font-bold text-[var(--coral)]">{deceased ? "Đã qua đời" : npc.endReason === "divorce" ? "Đã ly hôn" : ended ? "Đã chia tay" : paired ? "Đã có đôi" : STAGES[npc.stage]}</span>
        </div>
        <p className="py-2.5 text-sm leading-relaxed text-[var(--soft)]">{npc.personality}. Green flag: {npc.green.toLowerCase()}. Cần lưu ý: {npc.red.toLowerCase()}.</p>
        <div className="space-y-1.5">
          <Bar label="Sức hút" value={npc.attraction} color="var(--coral)" />
          <Bar label="Tin tưởng" value={npc.trust} color="var(--teal)" />
          <Bar label="Thân mật" value={npc.intimacy} color="var(--rose)" />
          <Bar label="Tương thích" value={npc.compat} color="var(--sky)" />
          <Bar label="Ghen tuông" value={npc.jealousy} color="var(--accent)" />
          <Bar label="Cam kết" value={npc.commit} color="var(--plum)" />
        </div>
        {(() => {
          const mems = sharedMemories(game, npc);
          const stale = npc.lastContact !== undefined && gameDay(game) - npc.lastContact > 45 && !npc.ex;
          if (!mems.length && !npc.lastMemory && !stale) return null;
          return (
            <section className="mt-4 rounded-2xl bg-white/5 p-3.5" aria-label={`Ký ức chung với ${npc.name}`}>
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">Ký ức chung · {mems.length} mốc</h3>
              {stale && <p className="pt-1.5 text-xs font-semibold text-[var(--accent)]">Đã {gameDay(game) - (npc.lastContact ?? 0)} ngày chưa liên lạc — quan hệ nguội dần nếu để lâu.</p>}
              {npc.lastMemory && !mems.some(m => m.what === npc.lastMemory) && <p className="pt-1.5 text-sm text-[var(--soft)]">Họ vẫn nhớ: {npc.lastMemory}.</p>}
              {!!mems.length && (
                <ol className="mt-2 space-y-2 border-l border-white/12 pl-3.5">
                  {mems.slice(0, 8).map(m => (
                    <li key={m.id} className="relative text-sm leading-snug">
                      <span className={`absolute -left-[19px] top-1.5 h-2 w-2 rounded-full ${m.resolved ? "bg-[var(--teal)]" : m.kind === "broken" || m.kind === "conflict" ? "bg-[var(--coral)]" : "bg-[var(--accent)]"}`} aria-hidden />
                      <span className="num text-xs font-bold text-[var(--dim)]">{m.year}</span>{" "}
                      <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] font-black">{m.emotion}</span>{" "}
                      {m.what}{!m.resolved && (m.kind === "promise" || m.kind === "debt") ? <span className="text-xs font-bold text-[var(--accent)]"> · chưa khép lại</span> : null}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })()}
        {(pending || reply) && <div ref={dialogue} tabIndex={-1} className="outline-none" aria-live="polite">
          {reply && <p className="mt-3 rounded-2xl bg-[var(--teal)]/12 p-3 text-sm"><b>{npc.name}:</b> “{reply}”</p>}
          {scene && <MemoryConversation name={npc.name} scene={scene}
            onCancel={() => setPending(null)}
            onAnswer={answer => {
              if (act(npc.id, "chat", answer)) {
                setReply(answer.reply);
                setPending(null);
              }
            }} />}
          {pending && !scene && <DialogueCard friendly={pending === "chat" && !romanticChat(game, npc)} name={npc.name} mood={npc.mood} rounds={["propose","babyPlan","baby","breakup","open","money"].includes(pending) ? 5 : pending === "chat" ? 2 : 3}
            question={(NPC_QUESTIONS[pending] ?? "Bạn muốn chúng ta làm điều này theo cách nào?") + (npc.lastMemory ? ` (Họ vẫn nhớ: ${npc.lastMemory}.)` : "")}
            onCancel={() => setPending(null)}
            onAnswer={a => {
              const k = pending;
              setPending(null);
              if (act(npc.id, k, { ...a, question: NPC_QUESTIONS[k] ?? "" })) setReply(a.reply);
            }} />}
        </div>}
        <NpcLife game={game} npc={npc} />{!deceased && <FreeChat game={game} npc={npc} update={update} />}{!ended && !paired && <Intimacy game={game} npc={npc} update={update} />}
        <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[var(--dim)]">Chọn cách trò chuyện</h3>
        {deceased ? (
          <p className="rounded-2xl bg-white/5 p-3 text-sm text-[var(--dim)]">{npc.name} đã qua đời{npc.deceasedYear ? ` năm ${npc.deceasedYear}` : ""}. Ký ức chung vẫn còn lại ở trên.</p>
        ) : ended ? (
          <p className="rounded-2xl bg-white/5 p-3 text-sm text-[var(--dim)]">Quan hệ với {npc.name} đã kết thúc ({npc.endReason === "divorce" ? "đã ly hôn" : "đã chia tay"}). Chỉ còn thể nhắn tin trò chuyện bình thường.</p>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          {!deceased && !npc.blocked && <B k="chat" t={game.age < 10 ? "Chơi cùng qua gia đình" : "Nhắn tin trò chuyện"} />}
          {!ended && <>
          <B k="coffee" t="Hẹn cà phê" show={game.age >= 13} />
          <B k="date" t={game.age < 18 ? "Đi chơi cùng bạn (trong sáng)" : "Buổi hẹn lãng mạn"} show={!paired && game.age >= 15 && (game.age >= 18) === (npc.age >= 18)} />
          <B k="gift" t="Tặng quà đúng gu" show={game.age >= 10} />
          <B k="trip" t="Đi du lịch hai người" show={npc.stage >= 2 && game.age >= 18 && npc.age >= 18} />
          <B k="sex" t="Thân mật 18+ — quan hệ tình dục" hot show={canSex} />
          <B k="official" t="Tỏ tình, chính thức hóa" hot show={npc.stage === 2} />
          <B k="live" t="Đề nghị sống chung" show={npc.stage === 3 && game.age >= 18 && npc.age >= 18} />
          <B k="propose" t="Cầu hôn & kết hôn" hot show={npc.stage === 4 && !ageBlock(game, "marry") && npc.age >= 18} />
          <B k="baby" t="Nhận con nuôi" show={npc.stage >= 4 && game.age >= 21 && npc.age >= 18} />
          <B k="giftItem" t="Tặng quà / nhẫn đã mua" />
          <B k="money" t="Cho tiền / hỗ trợ tài chính" show={game.age >= 18} />
          <B k="intro" t="Giới thiệu gia đình" show={npc.stage >= 3} />
          <B k="reconcile" t="Làm hòa & kỷ niệm" show={npc.stage >= 2} />
          <B k="safeSex" t="Thân mật an toàn 18+ (có bảo vệ)" show={canSex} />
          <B k="pillSex" t="Thân mật 18+ (thuốc tránh thai)" show={canSex} />
          <B k="riskSex" t="Không dùng bảo vệ 18+ (rủi ro thai/STI)" show={canSex} />
          <B k="babyPlan" t="Muốn có con — kế hoạch sinh con" hot show={canSex && npc.stage >= 3} />
          <B k="open" t="Quan hệ mở / threesome 18+ đồng thuận" show={canSex && npc.stage >= 3} />
          <B k="breakup" show={!paired} t={npc.stage >= 5 ? "Ly hôn" : "Chia tay"} />
          </>}
        </div>
        {!paired && game.age >= 18 && npc.age >= 18 && npc.stage < 2 && <p className="pt-3 text-xs text-[var(--dim)]">Thân mật 18+ mở khi hai người đã hẹn hò và có sự đồng thuận rõ ràng.</p>}
        {(game.age < 18 || npc.age < 18) && <p className="pt-3 text-xs text-[var(--dim)]">Đúng vòng đời: dưới 18 chỉ bạn bè cùng lứa, trường lớp và gia đình — hẹn hò người lớn, thân mật, kết hôn và con cái khóa cứng.</p>}
        {canSex && <p className="num pt-3 text-xs leading-relaxed text-[var(--dim)]">
          Thụ thai mỗi lần hôm nay: không bảo vệ ~{fertility(game, npc, "none").pct}% · bao cao su ~{fertility(game, npc, "condom").pct}% · thuốc ~{fertility(game, npc, "pill").pct}% · vòng tránh thai ~{fertility(game, npc, "iud").pct}% ({fertility(game, npc, "none").note}). STI tính riêng khi không dùng bao cao su. NPC có thể nói chưa muốn — và đó là câu trả lời cuối.
        </p>}
        {game.rating !== "adult" && <p className="pt-3 text-xs text-[var(--dim)]">Bật mức Người lớn 18+ trong tab Thêm để mở kịch bản thân mật.</p>}
      </div>
    </ModalSheet>
  );
}
