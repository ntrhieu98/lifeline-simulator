import type { Dispatch, SetStateAction } from "react";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { clamp } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";

export function RepairTalk({ r, repairOpen, game, setRepairOpen, update }: {
  r: Npc;
  repairOpen: string | null;
  game: Game;
  setRepairOpen: Dispatch<SetStateAction<string | null>>;
  update: UpdateFn;
}) {
  const tense = (r.resentment ?? 0) > 35 || r.jealousy > 45;
  if (r.ex || !(tense || repairOpen === r.id)) return null;
  const coolLeft = Math.max(0, (game.relCooldown?.[`repair:${r.id}`] ?? 0) - gameDay(game));
  return (
  <div className="pt-2">
    <p className="text-xs font-black text-[var(--coral)]">{tense
      ? `Hòa giải — ${r.name} đang ${[(r.resentment ?? 0) > 35 ? `giận ngầm ${r.resentment}` : "", r.jealousy > 45 ? `ghen ${r.jealousy}` : ""].filter(Boolean).join(" · ")}. Chọn cách tiếp cận (kết quả theo tin tưởng/tương thích/giận/ghen thật):`
      : `Nói chuyện khó với ${r.name} trước khi có chuyện — giận ngầm ${r.resentment ?? 0}, ghen ${r.jealousy}. Chủ động mở lời khi mọi thứ còn nhẹ:`}</p>
    {coolLeft > 0
      ? <p className="pt-1.5 text-xs font-semibold text-[var(--dim)]">Vừa nói chuyện sâu xong — để {coolLeft} ngày cho lời nói lắng xuống rồi hãy mở lại. Ép nói liên tục chỉ làm người kia đóng cửa.</p>
      : (
    <div className="flex flex-wrap gap-1.5 pt-1.5">
      {([["apology", "Xin lỗi cụ thể, không biện minh"], ["listen", "Lắng nghe hết, không cắt lời"], ["space", "Cho không gian, hẹn ngày nói lại"]] as const).map(([how, label]) => (
        <button key={how} type="button" className="min-h-9 rounded-full bg-[var(--coral)]/16 px-3 text-xs font-bold text-[var(--coral)]"
          onClick={() => { setRepairOpen(null); update(g => {
            const n = g.rels.find(x => x.id === r.id)!;
            const res = n.resentment ?? 0;
            const warmth = n.trust + n.compat - res * .6 - n.jealousy * .3;
            let m: string;
            const wasTense = res > 35 || n.jealousy > 45;
            if (!wasTense && how !== "space") {
              // Chủ động nói chuyện khó khi mọi thứ còn nhẹ: rẻ hơn
              // hòa giải sau khi đã rạn, và NPC ghi nhận sự chủ động.
              n.resentment = clamp(res - 10); n.jealousy = clamp(n.jealousy - 8);
              n.trust = clamp(n.trust + (how === "listen" ? 5 : 4));
              n.intimacy = clamp(n.intimacy + 3);
              m = how === "listen"
                ? `Bạn chủ động hỏi ${n.name} điều gì đang làm họ không thoải mái — trước khi nó thành chuyện lớn. Họ kể thật, giận ngầm/ghen giảm, tin tưởng +5.`
                : `Bạn xin lỗi ${n.name} về những lần vô tâm nhỏ trước khi chúng tích tụ. Họ ngạc nhiên rồi cười: “Bạn để ý thật đấy.” Tin tưởng +4, thân mật tăng.`;
            } else if (how === "space") {
              n.resentment = clamp(res - 12); n.jealousy = clamp(n.jealousy - 6);
              n.promise = "Nói lại chuyện đang vướng vào cuối tuần"; n.promiseDay = gameDay(g);
              m = `Bạn cho ${n.name} không gian và chốt ngày nói lại (lời hứa nằm trên thẻ). Giận ngầm giảm, nhưng chuyện chưa xong — giữ lời hẹn ấy mới là hòa giải thật.`;
            } else if (warmth > 55) {
              n.resentment = clamp(res - (how === "apology" ? 34 : 28));
              n.jealousy = clamp(n.jealousy - (how === "listen" ? 22 : 14));
              n.trust = clamp(n.trust + (how === "apology" ? 6 : 8));
              n.intimacy = clamp(n.intimacy + 4);
              m = how === "apology"
                ? `Lời xin lỗi cụ thể của bạn chạm đúng chỗ đau của ${n.name}. Họ nói: “Cảm ơn vì đã không biện minh.” Giận ngầm tan phần lớn, tin tưởng tăng.`
                : `Bạn nghe ${n.name} nói hết lần đầu tiên sau nhiều tuần. Hóa ra chuyện lớn hơn bạn nghĩ — và nhẹ đi khi được nói ra. Ghen/giận giảm rõ.`;
            } else if (warmth > 25) {
              n.resentment = clamp(res - 16); n.jealousy = clamp(n.jealousy - 8); n.trust = clamp(n.trust + 2);
              m = `${n.name} chưa nguôi hẳn nhưng đã mềm lại: “Để mình nghĩ thêm.” Hòa giải đi được nửa đường — một hành động tử tế nữa trong vài ngày tới sẽ quyết định.`;
            } else {
              n.resentment = clamp(res - 5); n.trust = clamp(n.trust - 2);
              m = `${n.name} chưa sẵn sàng: “Giờ nói gì cũng thành cãi.” Bạn rút lui đúng lúc — ép hòa giải khi người kia chưa nguôi chỉ làm vết rạn sâu thêm. Thử lại sau vài ngày yên tĩnh.`;
            }
            n.lastContact = gameDay(g);
            g.relCooldown ??= {}; g.relCooldown[`repair:${n.id}`] = gameDay(g) + 3;
            n.lastMemory = wasTense
              ? `Cuộc hòa giải ${how === "apology" ? "bằng lời xin lỗi cụ thể" : how === "listen" ? "bằng lắng nghe" : "bằng cho nhau không gian"}`
              : `Bạn chủ động nói chuyện khó ${how === "listen" ? "bằng lắng nghe" : how === "apology" ? "bằng lời xin lỗi sớm" : "bằng cho nhau không gian"}`;
            n.chats ??= []; n.chats.push({ t: !wasTense ? "Mình thích cách bạn chủ động nói chuyện. Đừng đợi có chuyện mới nói nhé."
              : warmth > 55 ? "Cảm ơn bạn đã nói chuyện thật hôm nay. Mình nhẹ lòng hơn nhiều." : "Mình cần thêm chút thời gian. Đừng biến mất là được." });
            n.chats = n.chats.slice(-30);
            log(g, m, "love"); return m;
          }, { act: "rel-repair", hours: 1.5 }); }}>{label}</button>
      ))}
    </div>
    )}
  </div>
  );
}
