import { useState } from "react";
import type { Conversation } from "@/data/npcConversations";
import type { RelationshipAnswer } from "@/game/relationshipActions";

export function MemoryConversation({ name, scene, onAnswer, onCancel }: {
  name: string;
  scene: Conversation;
  onAnswer: (a: RelationshipAnswer) => void;
  onCancel: () => void;
}) {
  const [branch, setBranch] = useState<number>();
  const opening = branch === undefined ? undefined : scene.choices[branch];
  const button = "min-h-12 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-sm font-semibold";
  return (
    <section className="mt-4 rounded-2xl border border-[var(--teal)]/50 bg-[var(--surface2)] p-4" aria-label={`Trò chuyện với ${name}`}>
      <p className="text-xs font-bold text-[var(--teal)]">{name} · {scene.mood}</p>
      <p className="mt-2 leading-relaxed">{scene.question}</p>
      {opening && <>
        <p className="ml-5 mt-3 rounded-xl bg-[var(--accent)]/15 p-3 text-sm">{opening.t}</p>
        <p className="mt-3 leading-relaxed">{opening.followUp}</p>
      </>}
      <div className="mt-4 grid gap-2">
        {opening ? opening.responses.map(a => (
          <button type="button" className={button} key={a.t} onClick={() => onAnswer({
            ...a, question: opening.followUp, opening: { question: scene.question, t: opening.t },
          })}>{a.t}</button>
        )) : scene.choices.map((a, i) => (
          <button type="button" className={button} key={a.t} onClick={() => setBranch(i)}>{a.t}</button>
        ))}
        <button type="button" onClick={onCancel} className="min-h-11 text-sm text-[var(--dim)]">Để lúc khác</button>
      </div>
      <p className="text-center text-xs text-[var(--dim)]">Lượt {opening ? 2 : 1}/2 · Hoàn tất mất 2 ngày</p>
    </section>
  );
}
