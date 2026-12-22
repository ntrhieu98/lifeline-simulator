import { useEffect, useState } from "react";
import { Phone } from "@/features/profile/PhoneProfile";
import { NpcSheet } from "@/features/relationships/NpcSheet";
import { BeatModal } from "@/features/story/BeatModal";
import { OpeningModal } from "@/features/story/OpeningModal";
import { ensureExtra } from "@/game/save";
import type { Game } from "@/game/types";
import { music, sceneFor } from "@/services/music";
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

export function PlayGame({ game, setGame: setGameRaw, setNotice, onMenu, onNew, saveState }: {
  game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void; onMenu: () => void; onNew: () => void; saveState?: string;
}) {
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

  return (
    <div className="mx-auto max-w-6xl pb-32 lg:max-w-[1504px] lg:pb-10 lg:pl-56">
      <GameHeader game={game} update={update} goTab={goTab} saveState={saveState} eventOpen={!!(event || npcId || beat)}
        onJump={play.jumpEvent} onOpenPhone={() => nav.setPhoneOpen(true)} onMenu={onMenu} />
      <SectionTabs tab={tab} goTab={goTab} />
      {tab === "doi" && (
        <LifeTab game={game} update={update} goTab={goTab} doAgeUp={play.doAgeUp} confirmAge={play.confirmAge}
          skipYears={play.skipYears} confirmSkip={play.confirmSkip} />
      )}
      <TabContent game={game} setGame={setGame} update={update} setNotice={setNotice} tab={tab} goTab={goTab}
        placeTarget={nav.placeTarget} doAction={play.doAction} triggerEvent={play.triggerEvent} openNpc={play.setNpcId}
        onMenu={onMenu} onNew={onNew} />
      <GameNav game={game} tab={tab} goTab={goTab} openOptions={() => nav.setOptionOpen(true)} />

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
