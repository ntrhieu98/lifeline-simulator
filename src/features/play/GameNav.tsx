import {
  BookOpen, Briefcase, Compass, GraduationCap, Heart, Home, Network,
  PanelLeft, Settings2, UserRound, Wallet,
} from "lucide-react";
import type { Game } from "@/game/types";

const main = [
  ["doi", Home, "Đời"],
  ["choi", Compass, "Khám phá"],
  ["quanhe", Heart, "Quan hệ"],
] as const;
const desktop = [
  ...main,
  ["kynang", GraduationCap, "Học tập"],
  ["nghe", Briefcase, "Sự nghiệp"],
  ["taisan", Wallet, "Tài sản"],
  ["giapha", Network, "Gia đình"],
  ["lichsu", BookOpen, "Nhật ký"],
  ["them", Settings2, "Cài đặt"],
] as const;

export function GameNav({ game, tab, goTab, openOptions, compact, toggle }: {
  game: Game;
  tab: string;
  goTab: (id: string) => void;
  openOptions: () => void;
  compact: boolean;
  toggle: () => void;
}) {
  const group = ["bando", "thuyen"].includes(tab) ? "choi"
    : ["hoatdong", "shopping", "bds"].includes(tab) ? "taisan" : tab;
  const mobile = group === "giapha" ? "quanhe" : group;
  const tense = game.rels.filter(r => !r.ex && !r.blocked && ((r.resentment ?? 0) > 35 || r.jealousy > 45)).length;
  const remaining = game.age < 6 ? 0 : 3 - (game.dayPlan?.day === game.year * 365 + (game.clock?.day ?? 0) ? game.dayPlan.done.length : 0);
  return (
    <>
      <nav className="journal-side" aria-label="Menu chính">
        <button type="button" onClick={toggle} aria-expanded={!compact} aria-label="Thanh điều hướng">
          <PanelLeft size={20} /><strong>Một Đời</strong>
        </button>
        {desktop.map(([id, Icon, label]) => (
          <button key={id} type="button" aria-label={label} title={label}
            aria-current={group === id ? "page" : undefined} onClick={() => goTab(id)}>
            <Icon size={20} /><span>{label}</span>
          </button>
        ))}
        <button type="button" aria-label="Tôi" aria-haspopup="dialog" onClick={openOptions}>
          <UserRound size={20} /><span>Tôi</span>
        </button>
      </nav>
      <nav className="journal-bottom pb-safe" aria-label="Điều hướng game">
        {main.map(([id, Icon, label]) => {
          const count = id === "quanhe" ? tense : id === "doi" ? remaining : 0;
          return (
            <button key={id} type="button" onClick={() => goTab(id)} aria-current={mobile === id ? "page" : undefined}>
              <Icon size={21} />{label}
              {count > 0 && <small aria-label={id === "doi" ? `Còn ${count} việc` : `${count} quan hệ căng thẳng`}>{count}</small>}
            </button>
          );
        })}
        <button type="button" onClick={openOptions} aria-haspopup="dialog"
          aria-current={main.some(([id]) => id === mobile) ? undefined : "page"}>
          <UserRound size={21} />Tôi
        </button>
      </nav>
    </>
  );
}
