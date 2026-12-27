import { dayLabel, gameDay } from "@/game/calendar";
import { mainRel, relQuotaPeek, STAGES } from "@/game/relationships";
import type { Game } from "@/game/types";

export function MeetQuota({ game }: { game: Game }) {
  const qq = relQuotaPeek(game); const partner = mainRel(game); return (
  <section aria-label="Lượt làm quen hôm nay" className="mb-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <b className="text-sm">Lượt làm quen hôm nay · {dayLabel(gameDay(game))}</b>
      <span className="num text-sm"><b className="text-[var(--teal)]">{10 - qq.random}/10</b> random ngoài đời</span>
      <span className="num text-sm"><b className="text-[var(--accent)]">{20 - qq.app}/20</b> app dùng chung</span>
      <span className="text-xs text-[var(--dim)]">reset 00:00 ngày game · trần tuần {qq.wRandom}/35 random, {qq.wApp}/70 app (nhảy ngày không farm được) · năng lượng xã hội 20/ngày · tối đa 12 phiên sâu/ngày, 3 với một người · danh bạ & NPC chủ động không trừ lượt</span>
    </div>
    <div className="mt-2 grid grid-cols-2 gap-2" aria-hidden>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[var(--teal)]" style={{ width: `${(10 - qq.random) * 10}%` }} /></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[var(--accent)]" style={{ width: `${(20 - qq.app) * 5}%` }} /></div>
    </div>
    {partner && partner.stage >= 3 && (
      <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--accent)]">
        Bạn đang có <b>{partner.name}</b> ({(STAGES[partner.stage] ?? "").toLowerCase()}){game.openRelationship ? " với thỏa thuận quan hệ mở — vẫn phải giữ giới hạn đã hứa." : " — game không khóa việc tìm người khác, nhưng ghen, nghi ngờ và bị phát hiện là thật: tin nhắn, người quen nhìn thấy, chi tiết không khớp. Ngoại tình bị lộ làm tin tưởng tụt mạnh và có thể dẫn tới ly thân/ly hôn."}
      </p>
    )}
  </section> );
}
