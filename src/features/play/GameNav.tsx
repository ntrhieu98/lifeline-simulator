import { Briefcase, Compass, Heart, Home, LayoutGrid, Wallet } from "lucide-react";
import { countryOf } from "@/game/lookup";
import type { Game } from "@/game/types";

const isActive = (id: string, tab: string) => id === "choi" ? tab === "choi" || tab === "bando" || tab === "thuyen" : id === "quanhe" ? tab === "quanhe" || tab === "giapha" : id === "taisan" ? tab === "taisan" || tab === "hoatdong" || tab === "shopping" || tab === "bds" : id === "nghe" ? tab === "nghe" || tab === "kynang" : tab === id;

/** Sidebar on wide screens, bottom bar on small ones. */
export function GameNav({ game, tab, goTab, openOptions }: {
  game: Game; tab: string; goTab: (id: string) => void; openOptions: () => void;
}) {
  const c = countryOf(game.country);
  const tenseCount = game.rels.filter(r => !r.ex && !r.blocked && ((r.resentment ?? 0) > 35 || r.jealousy > 45)).length;
  const planLeft = game.age >= 6 ? 3 - (game.dayPlan?.day === game.year * 365 + (game.clock?.day ?? 0) ? game.dayPlan.done.length : 0) : 0;
  return (
    <>
      <nav className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col gap-1 border-r border-[var(--border)] bg-[#121828]/96 p-3 pt-safe backdrop-blur lg:flex" aria-label="Menu chính">
        <p className="px-2 pb-2 pt-3 text-[11px] font-black uppercase tracking-[.18em] text-[var(--dim)]">Một Đời · {game.year}</p>
        {([["doi", Home, "Cuộc sống"], ["choi", Compass, "Khám phá / Bản đồ"], ["quanhe", Heart, "Quan hệ / Gia đình"], ["nghe", Briefcase, "Sự nghiệp"], ["taisan", Wallet, "Tài sản / Tài chính"]] as const).map(([id, Icon, l]) => {
          const active = isActive(id, tab);
          return (
            <button key={id} type="button" onClick={() => goTab(id)} aria-pressed={active} aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-sm font-bold ${active ? "bg-white text-black" : "text-[#c6cddd] hover:bg-white/8"}`}>
              <Icon size={19} className="shrink-0" />{l}
            </button>
          );
        })}
        <button type="button" onClick={() => openOptions()} aria-haspopup="dialog"
          className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-sm font-bold text-[#c6cddd] hover:bg-white/8">
          <LayoutGrid size={19} className="shrink-0" />Thêm / Option
          {!game.docs?.passport && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[var(--coral)]" aria-label="Chưa có passport" />}
        </button>
        <button type="button" onClick={() => goTab("choi")}
          className="mt-3 min-h-14 rounded-2xl bg-[var(--accent)] px-3 text-sm font-black leading-tight text-[var(--on-accent)]">
          SỐNG TIẾP (+1 Quý)<span className="block text-[10px] font-bold opacity-75">Living Diorama trong Khám phá</span>
        </button>
        <p className="mt-auto px-2 py-3 text-[11px] leading-relaxed text-[var(--dim)]">{game.city}, {c.name}<br />{game.age} tuổi · {game.actionsLeft} lượt năm nay</p>
      </nav>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[#141926]/95 pb-safe backdrop-blur lg:hidden" aria-label="Điều hướng game">
        <div className="mx-auto grid max-w-2xl grid-cols-6">
          {([["doi", Home, "Đời"], ["choi", Compass, "Khám phá"], ["quanhe", Heart, "Quan hệ"], ["nghe", Briefcase, "Nghề"], ["taisan", Wallet, "Tài sản"]] as const).map(([id, Icon, l]) => {
            const active = isActive(id, tab);
            return (
              <button key={id} type="button" onClick={() => goTab(id)} aria-pressed={active} aria-current={active ? "page" : undefined}
                aria-label={id === "quanhe" && tenseCount > 0 ? `${l} — ${tenseCount} mối quan hệ đang căng, cần hòa giải` : id === "doi" && planLeft > 0 ? `${l} — kế hoạch hôm nay còn ${planLeft} việc` : l}
                className={`relative flex min-h-[62px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${active ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
                <Icon size={21} strokeWidth={active ? 2.6 : 2} />{l}
                {active && <span className="absolute top-1.5 h-1 w-6 rounded-full bg-[var(--accent)]" aria-hidden />}
                {id === "quanhe" && tenseCount > 0 && <span className="num absolute right-1/2 top-1.5 ml-4 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--coral)] px-1 text-[9px] font-black text-black" aria-hidden>{tenseCount}</span>}
                {id === "doi" && planLeft > 0 && <span className="num absolute right-1/2 top-1.5 ml-4 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--teal)] px-1 text-[9px] font-black text-black" aria-hidden>{planLeft}</span>}
              </button>
            );
          })}
          <button type="button" onClick={() => openOptions()} aria-haspopup="dialog"
            className="relative flex min-h-[62px] flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[var(--dim)]">
            <LayoutGrid size={21} />Thêm
            {!game.docs?.passport && <span className="absolute right-1/2 top-2 ml-3 h-2 w-2 rounded-full bg-[var(--coral)]" />}
          </button>
        </div>
      </nav>
    </>
  );
}
