import type { Dispatch, SetStateAction } from "react";
import { Sheet } from "@/components/ui";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { hasNpcPartner } from "@/game/npcFamilies";
import { pick } from "@/game/random";
import { applyFx } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { Avatar } from "./NpcAvatar";

export function ChatSheet({ chatNpc, setChatId, game, adultOk, update }: {
  chatNpc: Npc | undefined;
  setChatId: Dispatch<SetStateAction<string | null>>;
  game: Game;
  adultOk: boolean;
  update: UpdateFn;
}) {
  if (!chatNpc) return null;
  return (
    <Sheet onClose={() => setChatId(null)} label={`Nhắn tin với ${chatNpc.name}`}>
      <div className="flex items-center gap-3">
        <Avatar npc={chatNpc} size={48} />
        <div><b>{chatNpc.name}</b><p className="text-xs text-[var(--dim)]">{chatNpc.source ?? "Danh bạ"} · {chatNpc.mood ?? "Đang online"}{chatNpc.lastMemory ? ` · nhớ: ${chatNpc.lastMemory}` : ""}</p></div>
      </div>
      <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
        {!(chatNpc.chats?.length) && <p className="text-sm text-[var(--dim)]">Chưa có tin nhắn. Mở đầu bằng điều thật về họ, đừng “hi”.</p>}
        {(chatNpc.chats ?? []).map((m, i) => (
          <div key={i} className={`flex ${m.me ? "justify-end" : ""}`}>
            <p className={`max-w-[82%] rounded-3xl px-3.5 py-2.5 text-sm leading-relaxed ${m.me ? "rounded-br-md bg-[var(--accent)] text-black" : "rounded-bl-md bg-[var(--surface2)]"}`}>{m.t}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-2">
        {([
          ["Lịch sự, hỏi về sở thích", `Mình thấy bạn thích ${chatNpc.interests?.[0] ?? "cà phê"} — kể mình nghe với?`, pick([`Ồ bạn để ý thật đó. ${chatNpc.interests?.[0] ?? "Cái đó"} là cả một câu chuyện dài…`, "Haha, hỏi đúng chủ đề rồi. Cuối tuần này bạn rảnh không?"]), { attraction: 6, trust: 6 }],
          ["Hài hước nhẹ", "Một câu đùa vừa đủ, không cố quá.", pick(["😂 Được đó. Bạn ngoài đời cũng vậy hả?", "Thôi được, bạn thắng vòng mở đầu."]), { attraction: 8, trust: 3 }],
          ["Mời cafe cuối tuần", `Cuối tuần này cafe ở ${game.city} không? Quán yên, mình biết chỗ hay.`, pick(["Được! Thứ Bảy nhé. Đừng đến trễ đó.", "Tuần này mình bận, tuần sau thì ok. Nhắc mình nhé?"]), { attraction: 7, trust: 7 }],
          ...(chatNpc.oneNight ? [["Sáng hôm sau: nhắn tử tế", "Tối qua vui thật. Bạn về nhà ổn chứ? Mình muốn gặp lại — lần này là cafe ban ngày.", pick(["Mình cũng nghĩ vậy đó. Cafe nhé, lần này nói chuyện thật.", "Cảm ơn bạn đã tử tế. Mình cần chút thời gian, nhưng đừng biến mất."]), { trust: 10, intimacy: 5 }] as [string, string, string, Record<string, number>]] : []),
          ...(adultOk && !hasNpcPartner(game, chatNpc.id) && chatNpc.age >= 18 && chatNpc.intimacy > 35 ? [["Thả thính 18+ (đồng thuận)", "Mình nghĩ về bạn hơi nhiều tối nay…", pick(["Vậy thì đừng chỉ nghĩ. Cuối tuần này nhé? 🌙", "Hư đó. Nhưng mình thích sự thẳng thắn này."]), { attraction: 9, intimacy: 8 }] as [string, string, string, Record<string, number>]] : []),
          ...(chatNpc.lastMemory ? [["Nhắc lại ký ức chung", `Mình vẫn nhớ ${chatNpc.lastMemory}. Hôm đó vui thật.`, pick(["Bạn nhớ cả chuyện đó sao? …Mình cũng vậy.", "Đó là một trong những ngày mình thích nhất đó."]), { trust: 8, intimacy: 5 }] as [string, string, string, Record<string, number>]] : []),
          ...(chatNpc.goal ? [["Hỏi về mục tiêu của họ", `Dạo này chuyện “${chatNpc.goal}” tới đâu rồi? Mình cổ vũ thật lòng đó.`, pick(["Cảm ơn bạn đã nhớ. Đang tiến triển, chậm mà chắc.", "Bạn là người hiếm hoi hỏi mà không phán xét."]), { trust: 8, attraction: 4 }] as [string, string, string, Record<string, number>]] : []),
          ...(chatNpc.promise ? [["Chốt lời hứa đã đặt", `Về lời hứa “${chatNpc.promise}” — mình chốt lịch cụ thể nhé, không để trôi nữa.`, pick(["Ừ, chốt đi. Mình thích người nói là làm.", "Được. Lần này mình tin bạn đó."]), { trust: 7 }] as [string, string, string, Record<string, number>]] : []),
          ["Đặt ranh giới", "Mình thích nói chuyện, nhưng muốn chậm lại một chút.", "Cảm ơn bạn đã nói rõ. Chậm mà thật vẫn hơn.", { trust: 9 }],
        ] as [string, string, string, Record<string, number>][]).map(([t, me, reply, fx]) => (
          <button key={t} type="button" className="min-h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-left text-sm font-bold"
            onClick={() => update(g => {
              const n = g.rels.find(x => x.id === chatNpc.id)!;
              n.chats ??= []; n.chats.push({ t: me, me: true });
              if (Math.random() < 0.14) { n.chats.push({ t: "… (đã xem, chưa trả lời — có thể họ bận, đừng spam)" }); return `${n.name} chưa trả lời. Một tin nhắn là đủ; tôn trọng khoảng lặng.`; }
              n.chats.push({ t: reply }); n.lastContact = gameDay(g);
              applyFx(g, fx, n);
              if (n.kind === "yêu" && n.stage === 1 && n.attraction > 64 && n.trust > 48) n.stage = 2;
              return undefined;
            }, { act: "chat", silent: true })}>{t}</button>
        ))}
      </div>
      {chatNpc.oneNight && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="w-full text-xs font-black uppercase tracking-wider text-[var(--dim)]">Sau tình một đêm, hai bạn là gì?</span>
          {([["FWB có thỏa thuận", "fwb"], ["Tìm hiểu hẹn hò thật", "yêu"], ["Làm bạn", "bạn"]] as const).map(([t, k]) => (
            <button key={k} type="button" className="min-h-10 rounded-full bg-white/9 px-3.5 text-sm font-bold"
              onClick={() => update(g => { const n = g.rels.find(x => x.id === chatNpc.id)!; n.kind = k; if (k === "yêu") n.stage = Math.max(n.stage, 2); n.lastMemory = `Từ một đêm thành ${t.toLowerCase()}`; const m = `Bạn và ${n.name} thống nhất: ${t.toLowerCase()}. Rõ ràng là tử tế.`; log(g, m, "love"); return m; }, { act: "rel-define" })}>{t}</button>
          ))}
          <button type="button" className="min-h-10 rounded-full bg-white/6 px-3.5 text-sm font-bold text-[var(--dim)]"
            onClick={() => { setChatId(null); update(g => { const n = g.rels.find(x => x.id === chatNpc.id)!; n.blocked = true; return `Cắt liên lạc với ${n.name} trong êm đẹp. Ký ức vẫn ở lại, người thì không.`; }, { act: "block" }); }}>Cắt liên lạc</button>
        </div>
      )}
    </Sheet>
  );
}
