export function Overlay({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/68 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={label}>
      <div className="rise max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[1.8rem] border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-[1.8rem]">{children}</div>
    </div>
  );
}
