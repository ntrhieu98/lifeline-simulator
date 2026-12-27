import { useQueryClient } from "@tanstack/react-query";
import { automaticStory } from "@/game/storyPacing";
import { loadDisplay } from "@/services/display";
import type { SaveRow } from "@/services/localdb";
import { otherStories } from "@/services/storyHistory";
import { settleRoutines } from "@/game/routines";
import { useRef, useState } from "react";
import type { Scenario } from "@/data/content";
import { pickBeat } from "@/features/story/beatPool";
import type { Beat } from "@/features/story/beatTypes";
import { makeCheckpoint } from "@/features/timeline/Saves";
import { ageUp } from "@/game/aging/ageUp";
import { applyChoice, pickEvent } from "@/game/events";
import { countryOf } from "@/game/lookup";
import { fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import type { Person } from "@/game/family/types";
import { continueAsHeir } from "@/game/heirs";
import { performMainAction } from "@/game/mainActions";
import { type RelationshipAnswer, updateRelationship } from "@/game/relationshipActions";
import { recordLedger, allowTap, runUpdate } from "@/game/runUpdate";
import { daysLeft, NOT_ENOUGH_DAYS, passTime, skipYears, spendAction } from "@/game/time";

export interface ActiveEvent { s: Scenario; npcId?: string }
export interface Outcome { title: string; text: string; fx: string; adult: boolean }

/** Every way the play screen changes the life. The rules themselves live in src/game. */
export function usePlayGame({ game, setGameRaw, setNotice, setTab }: {
  game: Game; setGameRaw: (g: Game) => void; setNotice: (s: string) => void; setTab: (tab: string) => void;
}) {
  /* P0 persistence: mọi cập nhật clone từ bản MỚI NHẤT, không từ closure cũ.
     Trước đây đồng hồ (interval 20 giây) và các timeout giữ `update` của
     lần render đầu, clone game lúc mở màn rồi ghi đè — NPC vừa lưu danh bạ,
     chat, tiền, hành động đều biến mất sau tối đa 20 giây. Ref này là
     nguồn sự thật duy nhất; setGame cập nhật ref ngay, không chờ render. */
  const gameRef = useRef(game);
  if (gameRef.current !== game) gameRef.current = game;
  const setGame = (g: Game) => { gameRef.current = g; setGameRaw(g); };
  const [event, setEvent] = useState<ActiveEvent | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [notes, setNotes] = useState<string[] | null>(null);
  const [npcId, setNpcId] = useState<string | null>(null);
  // The rendered clock advances between autosaves. Never replay a tick from a previous action.
  const tick = useRef<{ source: Game; clock: NonNullable<Game["clock"]> } | null>(null);
  const onTick = (source: Game, clock: NonNullable<Game["clock"]>) => {
    tick.current = { source, clock };
  };
  const clone = () => {
    const current = gameRef.current;
    const draft = structuredClone(current);
    if (tick.current?.source === current) draft.clock = { ...tick.current.clock };
    return draft;
  };

  const query = useQueryClient();
  const previous = (g: Game) => {
    if (!loadDisplay().freshStories) return undefined;
    const rows = query.getQueryData<{ saves: SaveRow[] }>(["saves"]);
    return otherStories(g, rows?.saves ?? []);
  };

  const trigger = (g: Game, prefer?: "dating" | "life") => {
    const ev = pickEvent(g, prefer, undefined, previous(g));
    setGame(g);
    if (ev) setEvent({ s: ev.s, npcId: ev.npc?.id });
    return !!ev;
  };
  const [beat, setBeat] = useState<Beat | null>(null);
  const decisionsLeft = useRef(0);
  /** Xong một quyết định thì quyết định kế của tuần/tháng mở tiếp. */
  const nextDecision = () => {
    if (decisionsLeft.current <= 0) return false;
    const g = clone();
    const scene = pickBeat(g, previous(g));
    if (!scene) {
      decisionsLeft.current = 0;
      return false;
    }
    decisionsLeft.current--;
    if (g.telemetry) {
      g.telemetry.decisions++;
      g.telemetry.weekDecisions++;
      setGame(g);
    }
    setBeat(scene);
    return true;
  };
  const jumpEvent = (_label: string, days = 0, stop = "") => {
    const g = clone();
    const { notice, decisions } = passTime(g, days, stop);
    decisionsLeft.current = decisions - 1;
    const prefer = automaticStory(g, "jump");
    if (prefer && trigger(g, prefer)) {
      if (notice) setNotice(notice);
      return;
    }
    const scene = pickBeat(g, previous(g));
    if (!scene) {
      decisionsLeft.current = 0;
      if (g.telemetry) {
        g.telemetry.decisions--;
        g.telemetry.weekDecisions--;
      }
      setNotice([notice, "Một khoảng bình yên. Bạn có thể tiếp tục ngày của mình."].filter(Boolean).join(" "));
    } else if (notice) setNotice(notice);
    setGame(g);
    setBeat(scene);
  };
  const [confirmAge, setConfirmAge] = useState(false);
  const doAgeUp = () => {
    if (daysLeft(game) > 0 && !confirmAge) { setConfirmAge(true); setTimeout(() => setConfirmAge(false), 6000); return; }
    setConfirmAge(false);
    const g = clone();
    const n = ageUp(g);
    setGame(g); setNotes(n); setTab("doi");
    void makeCheckpoint(g, "auto", `Sinh nhật ${g.age} tuổi · ${g.year}`);
    window.scrollTo({ top: 0 });
  };
  const [confirmSkip, setConfirmSkip] = useState(0);
  const skip = (n: number) => {
    if (confirmSkip !== n) { setConfirmSkip(n); setTimeout(() => setConfirmSkip(0), 6000); return; }
    setConfirmSkip(0);
    const g = clone();
    void makeCheckpoint(g, "milestone", `Trước khi tua nhanh ${n} năm · ${g.age} tuổi`);
    const yearNotes = skipYears(g, n);
    setGame(g); setNotes(yearNotes); setTab("doi"); window.scrollTo({ top: 0 });
  };
  const afterYear = () => {
    setNotes(null);
    if (!game.alive) return;
    const g = clone();
    const prefer = automaticStory(g, "year");
    if (prefer) trigger(g, prefer);
  };
  const choose = (i: number) => {
    if (!event) return;
    const g = clone();
    const npc = g.rels.find(r => r.id === event.npcId);
    const ch = event.s.choices[i]!;
    const text = applyChoice(g, event.s, ch, npc).replaceAll("{npc}", npc?.name ?? "cô ấy");
    setGame(g);
    setOutcome({ title: event.s.title, text, fx: fxText(ch.fx, countryOf(game.country)), adult: event.s.rating === "adult" });
    setEvent(null);
  };
  const lastAction = useRef<Record<string, number>>({});
  const update: UpdateFn = (fn, opts) => {
    // Chống bấm đúp nhân đôi giao dịch/lượt — theo từng nút, không chỉ nút lớn
    if (!allowTap(lastAction.current, opts, Date.now())) return false;
    const g = clone();
    const result = runUpdate(g, fn, opts, Math.random);
    if (!result.accepted) { setNotice(result.notice); return false; }
    setGame(g);
    if (result.notice && !opts?.silent) setNotice(result.notice);
    return true;
  };
  const doAction = (id: string) => {
    const g = clone();
    const moneyBefore = g.money;
    const result = performMainAction(g, id, Math.random);
    switch (result.kind) {
      case "refused": setNotice(result.notice); return;
      case "done":
        recordLedger(g, moneyBefore, result.notice, { act: id, cat: "hành động chính" }, Math.random);
        setGame(g); setNotice(result.notice); return;
      case "event":
        recordLedger(g, moneyBefore, result.scenario.title, { act: id, cat: "hành động chính" }, Math.random);
        setGame(g); setEvent({ s: result.scenario, npcId: result.npcId }); return;
      case "pickEvent": if (!trigger(g, result.prefer)) setNotice(result.emptyNotice); return;
    }
  };
  const relAction = (id: string, kind: string, answer?: RelationshipAnswer) => {
    const result = updateRelationship(
      gameRef.current, id, kind, update,
      (at, label) => void makeCheckpoint(at, "milestone", label), answer,
    );
    if (result.kind === "event") {
      setNpcId(null);
      setEvent({ s: result.scenario, npcId: result.npcId });
      return true;
    }
    if (result.kind !== "done") return false;
    if (result.closeSheet) setNpcId(null);
    return true;
  };
  /** Reserves time to let something happen, from the Explore screen. */
  const triggerEvent = (prefer?: "dating" | "life") => {
    const g = clone();
    if (!spendAction(g)) { setNotice(NOT_ENOUGH_DAYS); return; }
    settleRoutines(g);
    if (!trigger(g, prefer)) setNotice("Năm nay yên ả lạ thường.");
  };
  const continueAs = (heir: Person) => {
    const g = clone();
    continueAsHeir(g, heir);
    setGame(g); setTab("doi");
  };
  return {
    syncClock: () => setGame(clone()),
    onTick, setGame, update, doAction, relAction, triggerEvent, continueAs, jumpEvent, nextDecision,
    doAgeUp, confirmAge, skipYears: skip, confirmSkip, afterYear, choose,
    event, outcome, setOutcome, notes, beat, setBeat, npcId, setNpcId,
  };
}
