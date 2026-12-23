import { Suspense, useState } from "react";
import { btn } from "@/components/ui";
import { Profile } from "@/features/profile/PhoneProfile";
import { Football, WorkScene } from "@/features/story/Scenes";
import { Timeline } from "@/features/timeline/Saves";
import type { Game, UpdateFn } from "@/game/types";
import { Ledger, WealthForecast } from "./Goals";
import {
  MapTab,
  CareerTab,
  DocumentsTab,
  Activities,
  AssetsTab,
  Cruise,
  ExploreShell,
  FamilyTab,
  LifeHistory,
  Payroll,
  Procedures,
  RealEstate,
  RelationsTab,
  School,
  Shopping,
  SkillsTab,
} from "./lazyScreens";
import { MainActions } from "./MainActions";
import { MoreTab } from "./MoreTab";
import { TabFallback } from "./TabFallback";

export function TabContent({ game, setGame, update, setNotice, tab, goTab, placeTarget, doAction, triggerEvent, openNpc, onMenu, onNew }: {
  game: Game; setGame: (g: Game) => void; update: UpdateFn; setNotice: (s: string) => void; tab: string; goTab: (id: string) => void; placeTarget: string | null; doAction: (id: string) => void; triggerEvent: (prefer?: "dating" | "life") => void; openNpc: (id: string) => void; onMenu: () => void; onNew: () => void;
}) {
  const [target, setTarget] = useState("");
  const [practice, setPractice] = useState<{ id: string }>();
  return (
    <>
      <Suspense fallback={<TabFallback />}>
      {tab === "choi" && (
        <ExploreShell key={placeTarget} game={game} update={update} doAction={doAction} setNotice={setNotice}
          triggerEvent={triggerEvent}
          openNpc={openNpc}
          actions={<MainActions game={game} doAction={doAction} />} goTab={goTab} target={placeTarget} />
      )}
      {tab === "bando" && <MapTab game={game} update={update} setNotice={setNotice} openNpc={openNpc} />}
      {tab === "quanhe" && <RelationsTab game={game} update={update} setNotice={setNotice} openNpc={openNpc} goTab={goTab} doDating={() => doAction("dating")} />}
      {tab === "giapha" && <FamilyTab game={game} update={update} setNotice={setNotice} />}
      {tab === "nghe" && <><CareerTab onStudy={id => {
        setTarget(id);
        setPractice(undefined);
        goTab("kynang");
      }} game={game} update={update} setNotice={setNotice} goTab={goTab} /><div className="px-4 pb-6"><WorkScene game={game} update={update} /><Football game={game} update={update} /><Payroll game={game} /></div></>}
      {tab === "kynang" && <><div className="px-4"><School game={game} update={update}
        target={target} setTarget={setTarget} train={id => setPractice({ id })} /></div>
        <SkillsTab game={game} update={update} practice={practice} onFocus={() => setPractice(undefined)} /></>}
      {tab === "shopping" && <Shopping game={game} update={update} setNotice={setNotice} goTab={goTab} />}
      {tab === "bds" && <RealEstate game={game} update={update} />}
      {tab === "profile" && <Profile game={game} goTab={goTab} />}
      {tab === "lichsu" && <LifeHistory game={game} update={update} goTab={goTab} />}
      {tab === "thutuc" && <Procedures game={game} update={update} goTab={goTab} />}
      {tab === "dong-thoi-gian" && <Timeline game={game} setGame={setGame} setNotice={setNotice} />}
      {tab === "taisan" && (
        <Suspense fallback={<main className="px-4 pt-8"><p role="status" className="animate-pulse text-sm font-bold text-[var(--dim)]">Đang mở tài sản và model…</p></main>}>
          <AssetsTab game={game} update={update} setNotice={setNotice} goTab={goTab} />
          <div className="px-4 pb-4"><button type="button" onClick={() => goTab("shopping")} className={`${btn} min-h-14 bg-[var(--accent)] text-[var(--on-accent)]`}>Mở Shopping — thời trang, trang sức, xe, nhà, quà tặng</button></div>
        </Suspense>
      )}
      {tab === "hoatdong" && (
        <main className="pb-4"><div className="px-4 pt-4"><h2 className="text-xl font-black">Tài chính, đầu tư & hoạt động</h2>
        <p className="text-sm text-[var(--dim)]">Đồng hồ từ 01/01/2026, cổ phiếu, thể thao, mini-game, ngân hàng và chương đời.</p></div>
        <Ledger game={game} /><WealthForecast game={game} /><Activities game={game} update={update} /></main>
      )}
      {tab === "giayto" && <DocumentsTab game={game} update={update} />}
      {tab === "thuyen" && <Cruise game={game} update={update} goTab={goTab} />}
      </Suspense>
      {tab === "them" && <MoreTab game={game} setGame={setGame} setNotice={setNotice} onMenu={onMenu} onNew={onNew} />}
    </>
  );
}
