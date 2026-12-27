import type { Npc } from "@/game/types";
import type { Channel } from "./encounter";

export function ConsentSignals({ candidate, channel }: { candidate: Npc; channel: Channel }) {
  const single = /độc thân/i.test(candidate.status ?? "");
  const score = Math.round((candidate.attraction + candidate.compat + candidate.trust) / 3 + (single ? 8 : -14) + (/vui|tốt|tò/i.test(candidate.mood ?? "") ? 6 : /mệt|kín/i.test(candidate.mood ?? "") ? -7 : 0) + (channel.id === "ban-chung" ? 9 : 0));
  const signals: [boolean, string][] = [
    [single, single ? "Trạng thái độc thân, nói rõ ngay từ hồ sơ" : `Trạng thái: ${(candidate.status ?? "").toLowerCase()} — chưa chắc họ muốn làm quen`],
    [candidate.attraction >= 55, candidate.attraction >= 55 ? "Ánh mắt và cách trả lời cho thấy họ có hứng thú" : "Hứng thú còn thấp, đừng ép nhịp"],
    [candidate.compat >= 55, candidate.compat >= 55 ? `Cùng gu ${candidate.interests?.[0] ?? "sở thích"} và nhịp sống` : "Sở thích/nhịp sống khác nhau khá nhiều"],
    [!/mệt|kín/i.test(candidate.mood ?? ""), `Tâm trạng: ${(candidate.mood ?? "").toLowerCase()}`],
    [channel.id === "ban-chung" || candidate.trust >= 45, channel.id === "ban-chung" ? "Có bạn chung bảo chứng" : candidate.trust >= 45 ? "Bối cảnh an toàn, họ khá thoải mái" : "Người lạ hoàn toàn — lòng tin cần thời gian"],
  ];
  return (
    <section aria-label="Tín hiệu đồng ý làm quen" className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <b className="text-sm">Họ có muốn làm quen không?</b>
        <span className={`text-sm font-black ${score >= 62 ? "text-[var(--teal)]" : score >= 45 ? "text-[var(--accent)]" : "text-[var(--coral)]"}`}>
          {score >= 62 ? "Có vẻ mở lòng" : score >= 45 ? "Chưa chắc — hãy chậm" : "Khép kín lúc này"}
        </span>
      </div>
      <ul className="mt-2 space-y-1 text-[13px] leading-relaxed">
        {signals.map(([ok, t]) => <li key={t} className={ok ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{ok ? "✓" : "•"} {t}</li>)}
      </ul>
      <p className="pt-2 text-xs text-[var(--dim)]">Tín hiệu không phải lời hứa: NPC vẫn có thể đồng ý, từ chối, hoãn, ghosting hoặc đặt ranh giới. Tôn trọng câu trả lời luôn là lựa chọn đúng.</p>
    </section>
  );
}
