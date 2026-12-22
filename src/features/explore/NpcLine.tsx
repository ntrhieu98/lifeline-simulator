export function NpcLine({ who, line }: { who: string; line: string }) {
  return (
    <div className="mt-3 flex gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--teal)]/20 font-black text-[var(--teal)]">{who[0]}</span>
      <div className="rounded-3xl rounded-tl-md bg-[var(--surface2)] p-3">
        <b className="text-xs text-[var(--teal)]">{who}</b><p className="text-sm leading-relaxed">{line}</p>
      </div>
    </div>
  );
}
