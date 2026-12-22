export function HelpDialog({ onClose }: {
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Phím tắt và cách chơi nhanh">
      <button type="button" aria-label="Đóng trợ giúp phím tắt" className="absolute inset-0 bg-black/60" onClick={() => onClose()} />
      <div className="rise relative w-full max-w-md rounded-3xl border border-[var(--border)] bg-[#161d2e] p-5 shadow-2xl">
        <h2 className="text-lg font-black">Phím tắt & nhịp chơi</h2>
        <dl className="num mt-3 space-y-2 text-sm">
          {([["1 – 5", "Chuyển tab chính: Cuộc sống · Khám phá · Quan hệ · Nghề · Tài sản"],
             ["Ctrl/⌘ + K", "Tìm nhanh mọi màn (visa, creator, lưu, bản đồ…)"],
             ["?", "Mở/đóng bảng này"], ["Esc", "Đóng menu, bảng hoặc Diorama"],
             ["Space (Diorama)", "Sống tiếp +1 quý"]] as [string, string][]).map(([k, v]) => (
            <div key={k} className="flex gap-3"><dt className="w-32 shrink-0 rounded-lg bg-white/8 px-2 py-1 text-center font-black">{k}</dt><dd className="text-[#c6cddd]">{v}</dd></div>
          ))}
        </dl>
        <p className="pt-3 text-sm leading-relaxed text-[var(--dim)]">
          Nhịp chơi: mỗi năm có số lượt hành động giới hạn, đồng hồ nhảy tới sự kiện tiếp theo và dừng ở mốc bắt buộc
          (lương, thi, khám thai, hạn giấy tờ…). Hành động lớn tốn giờ rảnh + năng lượng thật trong lịch hôm nay.
        </p>
        <button type="button" onClick={() => onClose()} className="mt-4 min-h-11 w-full rounded-xl bg-[var(--accent)] font-black text-[var(--on-accent)]">Đã hiểu, chơi tiếp</button>
      </div>
    </div>
  );
}
