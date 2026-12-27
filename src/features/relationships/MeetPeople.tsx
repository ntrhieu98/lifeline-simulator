import type { Dispatch, SetStateAction } from "react";
import { Heart, Sparkles } from "lucide-react";
import { btn, card, Locked } from "@/components/ui";
import type { Country } from "@/data/content";
import { relQuotaPeek } from "@/game/relationships";
import type { Game, UpdateFn } from "@/game/types";
import { CHANNEL_IMG, CHANNELS, type Channel } from "./encounter";

export function MeetPeople({ layer, game, doDating, update, localOnly, setLocalOnly, setChannel, setIntent, channel, c, intent, adultOk, search }: {
  layer: string;
  game: Game;
  doDating: () => void;
  update: UpdateFn;
  localOnly: boolean;
  setLocalOnly: Dispatch<SetStateAction<boolean>>;
  setChannel: Dispatch<SetStateAction<Channel | null>>;
  setIntent: Dispatch<SetStateAction<string>>;
  channel: Channel | null;
  c: Country;
  intent: string;
  adultOk: boolean;
  search: (ch: Channel, it: string) => void;
}) {
  if (!(layer === "Gặp gỡ mới")) return null;
  return (
    <div>
      {game.age >= 18 && game.rating !== "safe" && (
        <button type="button" onClick={doDating} className={`${btn} mb-3 min-h-13 bg-[var(--coral)] py-3 text-[var(--on-coral)]`}>
          <Heart size={18} /> Kịch bản hẹn hò của năm
        </button>
      )}
      {game.age < 18 && <p className="mb-3 rounded-2xl bg-[var(--surface)] p-3.5 text-sm">Dưới 18: chỉ kết bạn cùng tuổi qua trường, công viên, câu lạc bộ. Dating/tình một đêm khóa cứng.</p>}
      {game.age >= 18 && (
        <label className="mb-3 flex flex-wrap items-center gap-2.5 text-sm font-semibold">Bạn bị thu hút bởi
          <select aria-label="Xu hướng của bạn" value={game.attractedTo}
            onChange={e => update(g => { g.attractedTo = e.target.value; return `Đã cập nhật xu hướng của bạn: ${e.target.value}. Người bạn gặp và cách game ghép mối sẽ theo lựa chọn này — còn mỗi NPC vẫn có xu hướng và quyết định riêng.`; }, { act: "preference" })}
            className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3">
            <option value="nữ">Nữ</option><option value="nam">Nam</option><option value="tất cả">Tất cả</option>
            <option value="chưa rõ">Chưa rõ / đang khám phá</option><option value="không tìm quan hệ">Không tìm quan hệ tình cảm</option>
          </select>
          <span className="text-xs font-normal text-[var(--dim)]">Đổi bất cứ lúc nào; NPC cũng có xu hướng riêng và tự đồng ý/hoãn/từ chối.</span>
        </label>
      )}
      <label className="mb-3 flex items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" checked={localOnly} onChange={e => setLocalOnly(e.target.checked)} className="h-5 w-5" />
        Bộ lọc: chỉ người địa phương (giảm mạnh người nước ngoài)
      </label>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {CHANNELS.map(ch => {
          const locked = game.age < ch.minAge;
          return (
            <button key={ch.id} type="button" disabled={locked}
              onClick={() => { setChannel(ch); setIntent(ch.intents[0]!); }}
              className={`flex flex-col overflow-hidden rounded-3xl border text-left ${channel?.id === ch.id ? "border-[var(--teal)]" : "border-[var(--border)]"} bg-[var(--surface)] disabled:opacity-45`}>
              <span className="relative block">
                <img src={CHANNEL_IMG[ch.id]} alt="" loading="lazy" className="h-20 w-full object-cover sm:h-24" />
                {locked && <span className="absolute right-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-black text-white">Từ {ch.minAge} tuổi</span>}
              </span>
              <span className="block p-3">
                <b className="block text-[13px] leading-tight">{ch.name}</b>
                <span className="line-clamp-2 text-[11px] leading-tight text-[var(--dim)]">{ch.desc}</span>
                <span className="num mt-1 block text-[11px] font-black text-[var(--teal)]">~{Math.round((1 - ch.foreign) * 100)}% người {c.name}</span>
              </span>
            </button>
          );
        })}
      </div>
      {channel && (
        <section className={`${card} mt-3 border-[var(--coral)]/45`}>
          <b>{channel.name} — bạn tìm gì?</b>
          <div className="flex flex-wrap gap-1.5 py-2">
            {channel.intents.filter(i => game.age >= 18 || i === "Kết bạn" || i === "Cộng đồng sở thích").map(i => (
              <button key={i} type="button" onClick={() => setIntent(i)} aria-pressed={intent === i}
                className={`min-h-10 rounded-full px-3.5 text-[13px] font-bold ${intent === i ? "bg-[var(--coral)] text-[var(--on-coral)]" : "bg-white/8"}`}>{i}{i === "Tình một đêm" ? " 18+" : ""}</button>
            ))}
          </div>
          {intent === "Tình một đêm" && !adultOk && <Locked text="Tình một đêm cần nhân vật 18+, pack Người lớn 18+ opt-in và xác nhận tuổi. Bật ở Thêm → Cài đặt." />}
          <button type="button" onClick={() => search(channel, intent)}
            className={`${btn} mt-2 min-h-13 bg-[var(--accent)] py-3 text-[var(--on-accent)] disabled:opacity-40`}>
            <Sparkles size={17} /> Tìm người mới — còn {channel.id.includes("app") ? `${20 - relQuotaPeek(game).app}/20 lượt app` : `${10 - relQuotaPeek(game).random}/10 lượt random`} hôm nay
          </button>
          <p className="pt-1.5 text-xs text-[var(--dim)]">Kết quả phụ thuộc ngoại hình {game.stats.looks}, giao tiếp, danh tiếng {game.stats.fame}, mood và độ khó. NPC có thể từ chối/ghosting — spam sẽ bị chặn và mất danh tiếng.</p>
        </section>
      )}
    </div>
  );
}
