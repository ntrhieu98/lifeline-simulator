const SECTIONS = [
  [["choi", "Khám phá"], ["bando", "Bản đồ"], ["thuyen", "Thuyền, đảo xa"]],
  [["quanhe", "Quan hệ"], ["giapha", "Gia đình, gia phả"]],
  [["taisan", "Tài sản"], ["shopping", "Mua sắm"], ["bds", "Nhà đất"], ["hoatdong", "Tài chính"]],
  [["nghe", "Nghề nghiệp"], ["kynang", "Kỹ năng"]],
] as const;

/** Second-level tabs, shown only inside a section that has them. */
export function SectionTabs({ tab, goTab }: { tab: string; goTab: (id: string) => void }) {
  const section = SECTIONS.find(s => s.some(([id]) => id === tab));
  if (!section) return null;
  return (
    <div className="flex border-b border-[var(--border)] px-2 pt-1" role="tablist" aria-label="Mục phụ">
      {section.map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => goTab(id)}
          className={`min-h-12 flex-1 border-b-2 px-1 text-sm font-semibold sm:flex-none sm:px-5 ${tab === id ? "border-[var(--teal)] text-[var(--teal)]" : "border-transparent text-[var(--dim)]"}`}>{label}</button>
      ))}
    </div>
  );
}
