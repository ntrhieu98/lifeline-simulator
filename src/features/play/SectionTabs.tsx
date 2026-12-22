const SECTIONS = [["choi", "bando", "thuyen"], ["quanhe", "giapha"], ["taisan", "shopping", "bds", "hoatdong"], ["nghe", "kynang"]];

/** Second-level tabs, shown only inside a section that has them. */
export function SectionTabs({ tab, goTab }: { tab: string; goTab: (id: string) => void }) {
  if (!SECTIONS.some(s => s.includes(tab))) return null;
  return (
    <div className="flex flex-wrap gap-1.5 px-4 pt-3" role="tablist" aria-label="Mục phụ">
      {(tab === "choi" || tab === "bando" || tab === "thuyen"
        ? [["choi", "Khám phá"], ["bando", "Bản đồ / Di chuyển"], ["thuyen", "Thuyền / Đảo xa"]]
        : tab === "quanhe" || tab === "giapha"
          ? [["quanhe", "Quan hệ"], ["giapha", "Gia đình / Gia phả"]]
          : tab === "nghe" || tab === "kynang"
            ? [["nghe", "Nghề nghiệp"], ["kynang", "Kỹ năng"]]
            : [["taisan", "Tài sản"], ["shopping", "Shopping"], ["bds", "Bất động sản"], ["hoatdong", "Tài chính"]]).map(([id, l]) => (
        <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => goTab(id!)}
          className={`min-h-10 rounded-full px-4 text-[13px] font-bold ${tab === id ? "bg-white text-black" : "bg-white/8 text-[var(--dim)]"}`}>{l}</button>
      ))}
    </div>
  );
}
