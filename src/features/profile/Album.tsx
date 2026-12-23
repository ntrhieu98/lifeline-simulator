import { useState } from "react";
import { Images, Trophy } from "lucide-react";
import { MemoryArt } from "./MemoryArt";
import { card } from "@/components/ui";
import { challengeIds, chooseChallenge, progress, sharePhoto } from "@/game/legacyAlbum";
import type { Game, UpdateFn } from "@/game/types";

const button = "min-h-11 rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-bold";
export function Album({ game, update }: { game: Game; update?: UpdateFn }) {
  const [family, filter] = useState(false);
  const [limit, show] = useState(6);
  const photos = (game.album ?? []).map((p, index) => ({ p, index }))
    .filter(({ p }) => !family || p.shared).sort((a, b) => b.p.year - a.p.year || b.p.age - a.p.age);
  const aim = game.challenge && progress(game, game.challenge);
  return <>
    <details className={`${card} mt-3`} aria-label="Album cuộc đời">
      <summary className="min-h-11 cursor-pointer font-bold"><Images className="mx-2 inline" size={18} />
        Album cuộc đời · {game.album?.length ?? 0}
        <span className="block text-sm text-[var(--dim)]">Thế hệ {game.generation ?? 1} · Ảnh và chuyện gia đình</span>
      </summary>
      <div className="my-3 flex flex-wrap gap-2">
        {["Tất cả ảnh", "Để lại cho gia đình"].map((label, i) =>
          <button type="button" key={label} className={`${button} aria-pressed:text-[var(--teal)]`}
            aria-pressed={family === Boolean(i)} onClick={() => filter(Boolean(i))}>{label}</button>)}
      </div>
      {!photos.length && <p className="text-sm">{family ? "Chọn ảnh muốn giữ ở mục Tất cả ảnh." : "Thử một sở thích trong Khám phá hoặc đi du lịch để lưu ảnh đầu tiên."}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {photos.slice(0, limit).map(({ p, index }) => <article key={index} className="overflow-hidden rounded-2xl bg-black/10">
          <MemoryArt photo={p} />
          <div className="grid gap-2 p-3 text-sm">
            <b>{p.year} · {p.author}, {p.age} tuổi</b>
            <span className="font-bold text-[var(--teal)]">{p.city}</span>
            <p>{p.story}</p>
            {p.shared && <b>Đã giữ cho gia đình</b>}
            {update && <button type="button" className={button}
              onClick={() => update(g => sharePhoto(g, index, p.story, !p.shared), { act: "share-photo" })}>
              {p.shared ? "Bỏ chọn ảnh" : "Giữ cho thế hệ sau"}
            </button>}
          </div>
        </article>)}
      </div>
      {limit < photos.length && <button type="button" className={`${button} mt-3`} onClick={() => show(limit + 6)}>Xem thêm ảnh</button>}
    </details>
    <details className={`${card} mt-3`} aria-label="Thử thách cuộc đời">
      <summary className="min-h-11 cursor-pointer font-bold"><Trophy className="mx-2 inline" size={18} />Thử thách cuộc đời
        <span className="block text-sm text-[var(--dim)]">{aim ? `${aim.name} · ${aim.value}/${aim.total}${aim.done ? " · Hoàn thành" : ""}` : "Chọn một điều bạn muốn theo đuổi"}</span>
      </summary>
      {challengeIds.map(id => {
        if (id === "zero" && !game.flags.includes("zero-start")) return null;
        const item = progress(game, id);
        return <div key={id} className="mt-3 grid gap-2 border-t border-[var(--border)] pt-3 text-sm">
          <b>{item.name} · {item.value}/{item.total}</b>
          <p>{item.goal}</p>
          <progress aria-label={item.name} value={item.value} max={item.total} className="w-full accent-[var(--teal)]" />
          {item.done ? <b>Hoàn thành</b> : game.challenge === id ? <b>Đang theo đuổi</b> : update &&
            <button type="button" className={button} onClick={() => update(g => chooseChallenge(g, id), { act: "challenge" })}>Chọn {item.name}</button>}
        </div>;
      })}
    </details>
  </>;
}
