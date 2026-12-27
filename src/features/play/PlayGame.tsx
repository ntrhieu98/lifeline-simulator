import { canEnterApartment } from "@/game/homeActivity";
import { lazy, Suspense, useEffect, useState } from "react";
import { DoorOpen } from "lucide-react";
import { Phone } from "@/features/profile/PhoneProfile";
import { NpcSheet } from "@/features/relationships/NpcSheet";
import { BeatModal } from "@/features/story/BeatModal";
import { OpeningModal } from "@/features/story/OpeningModal";
import { ensureExtra } from "@/game/save";
import type { Game } from "@/game/types";
import { lightJournal, saveJournalTheme } from "@/services/display";
import { music, sceneFor } from "@/services/music";
import "./journal.css";
import { DeathScreen } from "./DeathScreen";
import { EventSheet } from "./EventSheet";
import { GameHeader } from "./GameHeader";
import { GameNav } from "./GameNav";
import { HelpDialog } from "./HelpDialog";
import { LifeTab } from "./LifeTab";
import { OptionMenu } from "./OptionMenu";
import { OutcomeSheet } from "./OutcomeSheet";
import { SectionTabs } from "./SectionTabs";
import { TabContent } from "./TabContent";
import { useNavigation } from "./useNavigation";
import { usePlayGame } from "./usePlayGame";
import { YearSummarySheet } from "./YearSummarySheet";

const Apartment = lazy(() => import("@/features/apartment/Apartment"));

export function PlayGame({ game, setGame: setGameRaw, setNotice, onMenu, onNew, saveState }: {
  game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void; onMenu: () => void; onNew: () => void; saveState?: string;
}) {
  const [atHome, setAtHome] = useState(false);
  const [compact, setCompact] = useState(false);
  const [light, setLight] = useState(lightJournal);
  const toggleTheme = () => {
    saveJournalTheme(!light);
    setLight(!light);
  };
  const nav = useNavigation();
  const { tab, goTab } = nav;
  const play = usePlayGame({ game, setGameRaw, setNotice, setTab: nav.setTab });
  const { setGame, update, event, beat, npcId } = play;
  useEffect(() => { // nhạc thích ứng: tab + tuổi + giờ + sự kiện đang mở
    music.play(sceneFor({ tab, age: game.age, hour: game.clock?.hour ?? 8, eventCat: event?.s.cat, alive: game.alive,
      sick: (game.medical?.conditions ?? []).some(x => x.sev > 65) }));
    music.duck(!!(event || beat));
  });
  const [deadView, setDeadView] = useState("");
  if (!game.familyTree) ensureExtra(game); // save cũ: sinh gia phả, 0 tuổi tự thành sơ sinh

  if (!game.alive) {
    return (
      <DeathScreen game={game} setGame={setGame} setNotice={setNotice} view={deadView} setView={setDeadView}
        onContinueAs={play.continueAs} onMenu={onMenu} onNew={onNew} />
    );
  }

  const selNpc = game.rels.find(r => r.id === npcId);
  const openingPending = game.flags.includes("opening-pending");
  const canVisit = canEnterApartment(game);
  if (atHome && canVisit) {
    return (
      <Suspense fallback={<p>Đang mở căn hộ…</p>}>
        <Apartment life={{ game, update, saveState, exit: () => setAtHome(false) }} />
      </Suspense>
    );
  }

  return (
    <div className="journal-shell" data-compact={compact} data-light={light} data-home={tab === "doi"}>
      <GameHeader onTick={play.onTick} light={light} toggleTheme={toggleTheme} game={game} update={update} goTab={goTab} saveState={saveState} eventOpen={!!(event || npcId || beat || play.notes || play.outcome || nav.optionOpen || nav.phoneOpen || nav.helpOpen)}
        onJump={play.jumpEvent} onOpenPhone={() => nav.setPhoneOpen(true)} onMenu={onMenu} />
      {canVisit && tab === "doi" && !openingPending && !event && !beat && !play.notes && !play.outcome && (
        <button type="button" className="mx-auto my-2 flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] px-5 text-sm font-semibold"
          onClick={() => {
            play.syncClock();
            setAtHome(true);
          }}>
          <DoorOpen size={18} aria-hidden /> Vào căn hộ 74 m²
        </button>
      )}
      <SectionTabs tab={tab} goTab={goTab} />
      {tab === "doi" && (
        <LifeTab doAction={play.doAction} game={game} update={update} goTab={goTab} doAgeUp={play.doAgeUp} confirmAge={play.confirmAge}
          skipYears={play.skipYears} confirmSkip={play.confirmSkip} />
      )}
      <TabContent game={game} setGame={setGame} update={update} setNotice={setNotice} tab={tab} goTab={goTab}
        placeTarget={nav.placeTarget} doAction={play.doAction} triggerEvent={play.triggerEvent} openNpc={play.setNpcId}
        onMenu={onMenu} onNew={onNew} />
      <GameNav compact={compact} toggle={() => setCompact(!compact)} game={game} tab={tab} goTab={goTab} openOptions={() => {
        nav.setOptionQ("");
        nav.setOptionOpen(true);
      }} />

      {nav.helpOpen && <HelpDialog onClose={() => nav.setHelpOpen(false)} />}
      {nav.optionOpen && (
        <OptionMenu game={game} goTab={goTab} query={nav.optionQ} setQuery={nav.setOptionQ} onClose={() => nav.setOptionOpen(false)} />
      )}
      {openingPending && <OpeningModal game={game} update={update} onDone={() => {}} />}
      {beat && !openingPending && (
        <BeatModal beat={beat} game={game} update={update} goTab={goTab} onClose={() => { if (!play.nextDecision()) play.setBeat(null); }} />
      )}
      {play.notes && <YearSummarySheet game={game} notes={play.notes} onContinue={play.afterYear} />}
      {event && <EventSheet game={game} event={event} choose={play.choose} />}
      {play.outcome && <OutcomeSheet outcome={play.outcome} onClose={() => { play.setOutcome(null); play.nextDecision(); }} />}

      {nav.phoneOpen && (
        <Phone game={game} update={update} onClose={() => nav.setPhoneOpen(false)}
          goTab={t => { nav.setPhoneOpen(false); goTab(t); }} openNpc={id => { nav.setPhoneOpen(false); play.setNpcId(id); }} />
      )}
      {selNpc && <NpcSheet game={game} npc={selNpc} onClose={() => play.setNpcId(null)} act={play.relAction} update={update} />}
    </div>
  );
}
