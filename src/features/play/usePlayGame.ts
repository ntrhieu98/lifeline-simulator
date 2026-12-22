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
import { performRelationshipAction } from "@/game/relationshipActions";
import { recordLedger, repeatGuardKey, runUpdate } from "@/game/runUpdate";
import { NO_ACTIONS_LEFT, passTime, skipYears, spendAction } from "@/game/time";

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
  const clone = () => structuredClone(gameRef.current);

  const trigger = (g: Game, prefer?: "dating" | "life") => {
    const ev = pickEvent(g, prefer);
    setGame(g);
    if (ev) setEvent({ s: ev.s, npcId: ev.npc?.id });
    return !!ev;
  };
  /** Nhảy thời gian luôn có chuyện: ưu tiên sự kiện thật, không thì
      vignette/NPC chủ động/tin nhắn hợp tuổi và hoàn cảnh. */
  const [beat, setBeat] = useState<Beat | null>(null);
  const decisionsLeft = useRef(0);
  /** Xong một quyết định thì quyết định kế của tuần/tháng mở tiếp. */
  const nextDecision = () => {
    if (decisionsLeft.current > 0) {
      decisionsLeft.current--;
      const g = clone(); const t = g.telemetry;
      if (t) { t.decisions++; t.weekDecisions++; setGame(g); }
      setBeat(pickBeat(gameRef.current)); return true;
    }
    return false;
  };
  const jumpEvent = (_label: string, days = 0, stop = "") => {
    const g = clone();
    const { notice, decisions } = passTime(g, days, stop);
    if (notice) setNotice(notice);
    decisionsLeft.current = decisions - 1;
    // 2/5 là kịch bản lớn có NPC; còn lại là cảnh đời có hình + lựa chọn
    // đánh đổi + hệ quả quay lại (beatPool.ts). Không cú nhảy nào trống.
    if (Math.random() < 0.4 && trigger(g, g.age >= 18 && Math.random() < 0.4 ? "dating" : "life")) return;
    setGame(g); setBeat(pickBeat(g));
  };
  const [confirmAge, setConfirmAge] = useState(false);
  const doAgeUp = () => {
    if (game.actionsLeft >= 6 && !confirmAge) { setConfirmAge(true); setTimeout(() => setConfirmAge(false), 6000); return; }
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
    if (g.pending.length || Math.random() < 0.85) {
      const prefer = g.age >= 18 && g.rating !== "safe" && Math.random() < 0.55 ? "dating" : "life";
      trigger(g, g.pending.length ? undefined : prefer);
    }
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
    const key = repeatGuardKey(opts);
    if (key && Date.now() - (lastAction.current[key] ?? 0) < 500) return false;
    if (key) lastAction.current[key] = Date.now();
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
  const relAction = (id: string, kind: string) => {
    const g = clone();
    const moneyBefore = g.money;
    const result = performRelationshipAction(g, id, kind, Math.random, (at, label) => void makeCheckpoint(at, "milestone", label));
    switch (result.kind) {
      case "ignored": return;
      case "refused": setNotice(result.notice); return;
      case "event":
        recordLedger(g, moneyBefore, result.scenario.title, { act: `rel-${kind}`, cat: "quan hệ" }, Math.random);
        setGame(g); setNpcId(null); setEvent({ s: result.scenario, npcId: result.npcId }); return;
      case "done":
        recordLedger(g, moneyBefore, result.notice, { act: `rel-${kind}`, cat: "quan hệ" }, Math.random);
        if (result.closeSheet) setNpcId(null);
        setGame(g); setNotice(result.notice); return;
    }
  };
  /** Spends one action to let something happen, from the Explore screen. */
  const triggerEvent = (prefer?: "dating" | "life") => {
    const g = clone();
    if (!spendAction(g)) { setNotice(NO_ACTIONS_LEFT); return; }
    if (!trigger(g, prefer)) setNotice("Năm nay yên ả lạ thường.");
  };
  const continueAs = (heir: Person) => {
    const g = clone();
    continueAsHeir(g, heir);
    setGame(g); setTab("doi");
  };
  return {
    setGame, update, doAction, relAction, triggerEvent, continueAs, jumpEvent, nextDecision,
    doAgeUp, confirmAge, skipYears: skip, confirmSkip, afterYear, choose,
    event, outcome, setOutcome, notes, beat, setBeat, npcId, setNpcId,
  };
}
