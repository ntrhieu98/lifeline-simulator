import type { Dispatch, SetStateAction } from "react";
import { Sheet } from "@/components/ui";
import type { Career, Country } from "@/data/content";
import { log } from "@/game/log";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function WorkplaceTalk({ talk, j, setTalk, game, update, c }: {
  talk: string | null;
  j: Career | undefined;
  setTalk: Dispatch<SetStateAction<string | null>>;
  game: Game;
  update: UpdateFn;
  c: Country;
}) {
  if (!(talk && j)) return null;
  return (
    <Sheet onClose={() => setTalk(null)} label="Đối thoại nơi làm việc">
      <h3 className="text-xl font-black">Đối thoại nơi làm việc</h3>
      <p className="text-sm text-[var(--dim)]">{game.career?.company} — họ nhớ cách bạn đối xử.</p>
      <div className="mt-4 space-y-2">
        {([["Sếp", game.career!.perf > 70 ? "“Tôi đang cân nhắc em cho vị trí cao hơn. Đừng làm tôi đổi ý.”" : "“Mình nói thẳng nhé: hiệu suất này chưa đủ. Em cần hỗ trợ gì?”", { social: 5, stress: 3 }],
          ["Đồng nghiệp thân", "“Đi ăn trưa không? Kể nghe vụ hôm qua, cả phòng đang đồn.”", { social: 8, happy: 6, stress: -5 }],
          ["Mentor", "“Nghề này mười năm nữa khác lắm. Học thứ máy không làm được.”", { smart: 6 }],
          ["Khách hàng khó", "“Tôi khó tính vì tôi từng bị làm ẩu. Cậu thì khác.”", { social: 6, fame: 3 }],
          ["Đối thủ cạnh tranh", "“Nghe nói cậu sắp lên chức. Chúc may mắn — thật lòng đấy, một nửa.”", { stress: 5, smart: 3 }]] as [string, string, Record<string, number>][]).map(([who, line, fx]) => (
          <button key={who} type="button" disabled={game.actionsLeft <= 0} className="flex w-full gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5 text-left disabled:opacity-40"
            onClick={() => { setTalk(null); update(g => { applyFx(g, fx); if (g.career) g.career.xp = (g.career.xp ?? 0) + 6; const m = `${who}: ${line} (+6 XP nghề · ${fxText(fx, c)})`; log(g, m); return m; }, { act: "job-talk", cost: 1 }); }}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--accent)]/20 font-black text-[var(--accent)]">{who[0]}</span>
            <span><b className="text-sm">{who}</b><span className="block text-sm text-[#c6cddd]">{line}</span></span>
          </button>
        ))}
      </div>
      <p className="pt-3 text-xs text-[var(--dim)]">Mỗi cuộc trò chuyện 1 lượt. Quan hệ nghề giúp thăng tiến và đỡ bạn khi khủng hoảng.</p>
    </Sheet>
  );
}
