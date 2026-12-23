import { expect, test } from "bun:test";
import { CAREERS } from "@/data/content";
import { xpNeed } from "@/data/lifeData";
import { careerTracks, completedTracks, performJobTask, tasksFor } from "@/game/careerTasks";
import { careerOf } from "@/game/lookup";
import { promotionBlock, promotionStatus } from "@/game/promotion";
import { runUpdate } from "@/game/runUpdate";
import { migrateSave } from "@/game/save";
import type { Game } from "@/game/types";
import { makeLife } from "./helpers/life";

function doctor() {
  const g = makeLife(32);
  g.seed = 423;
  g.career = { id: "doctor", level: 2, years: 6, perf: 90, xp: 0, kpi: 0 };
  g.skills = { y: 55 };
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };
  return g;
}

function taskOf(g: Game, id = "clinic") {
  const task = careerTracks(g).find(t => t.id === id)?.task;
  if (!task) throw Error("Missing track task");
  return task;
}

test("all fields offer distinct paths using their existing task rewards", () => {
  const g = doctor();
  for (const job of CAREERS) {
    g.age = Math.max(32, job.minAge ?? 0);
    g.career = { id: job.id, level: 1, years: 0, perf: 80 };
    const tracks = careerTracks(g);
    expect(tracks.length).toBe(job.id === "doctor" ? 4 : 3);
    for (const branch of tracks) {
      const t = branch.task;
      expect(tasksFor(job).some(base => base.xp === t?.xp && base.money === t.money && base.fx === t.fx)).toBe(true);
    }
  }
});

test("switching tracks preserves progress and a completed task cannot pay twice", () => {
  const g = doctor();
  const task = taskOf(g);
  const run = () => performJobTask(g, taskOf(g), "can-bang", () => 0);
  run();
  const snapshot = structuredClone(g);
  expect(performJobTask(g, task, "can-bang").ok).toBe(false);
  expect(g).toEqual(snapshot);
  performJobTask(g, taskOf(g, "lead"), "can-bang", () => 0);
  run();
  run();
  expect(g.career?.specialization).toEqual({ active: "clinic", progress: { clinic: 3, lead: 1 } });
  expect(careerTracks(g).find(t => t.id === "clinic")?.task).toBeUndefined();
  expect(completedTracks(g)).toEqual(["Quản trị phòng khám"]);
  const restored = migrateSave(JSON.parse(JSON.stringify(g))).game;
  expect(restored.career?.specialization).toEqual(g.career?.specialization);
  expect(taskOf(restored, "lead").track?.step).toBe(1);
});

test("failure grants partial XP and declining a task keeps the current step", () => {
  const g = doctor();
  const task = taskOf(g);
  performJobTask(g, task, "can-bang", () => 0.99);
  expect(g.career?.xp).toBe(Math.round(task.xp * 0.35));
  expect(taskOf(g).track?.step).toBe(0);
  const perf = g.career?.perf ?? 0;
  performJobTask(g, task, "tu-choi");
  expect(g.career?.perf).toBe(perf - 2);
  expect(taskOf(g).track?.step).toBe(0);
});

test("a job change, underage life or missing career rejects a stale task", () => {
  const g = doctor();
  const task = taskOf(g);
  g.age = 17;
  expect(careerTracks(g)).toEqual([]);
  expect(performJobTask(g, task, "can-bang").ok).toBe(false);
  g.age = 18;
  expect(careerTracks(g)).toHaveLength(4);
  g.career = { id: "ai", level: 1, perf: 65, years: 0 };
  const original = structuredClone(g);
  const draft = structuredClone(g);
  const result = runUpdate(draft, d => performJobTask(d, task, "can-bang"), { act: "job-task" }, () => 0);
  if (result.accepted) Object.assign(g, draft);
  expect(result.accepted).toBe(false);
  expect(g).toEqual(original);
  g.career = null;
  expect(performJobTask(g, task, "can-bang").ok).toBe(false);
});

test("a task costs 18 days and promotes using the same criteria as the screen", () => {
  const g = doctor();
  if (!g.career) throw Error("Missing job");
  g.career.xp = xpNeed(2) - 1;
  const task = taskOf(g);
  expect(promotionBlock(g)).toBe("còn 1 XP");
  const run = () => runUpdate(g, d => performJobTask(d, task, "can-bang", () => 0), { act: "job-task" }, () => 0);
  g.clock = { day: 347, hour: 8, min: 0 };
  expect(run().accepted).toBe(false);
  expect(g.career.level).toBe(2);
  g.clock.day = 346;
  expect(run().accepted).toBe(true);
  expect(g.clock.day).toBe(364);
  expect(g.career.level).toBe(3);
  expect(g.career.xp).toBe(0);
  expect(g.career.specialization?.progress.clinic).toBe(1);
});

test("task and review thresholds differ and stop at the maximum level", () => {
  const g = doctor();
  if (!g.career) throw Error("Missing job");
  g.career.xp = xpNeed(2);
  g.career.perf = 58;
  g.burnout = 85;
  expect(promotionBlock(g)).toBeNull();
  g.burnout = 86;
  expect(promotionBlock(g)).toContain("86/85");
  g.career.xp = xpNeed(2) * 0.6;
  g.career.perf = 76;
  g.career.kpi = 76;
  expect(promotionStatus(g)?.reviewReady).toBe(true);
  g.career.xp--;
  expect(promotionStatus(g)?.reviewReady).toBe(false);
  g.career.xp = 1000;
  g.skills = { y: 49 };
  expect(promotionStatus(g)?.reviewReady).toBe(false);
  g.skills.y = 100;
  g.career.level = 5;
  expect(promotionStatus(g)?.reviewReady).toBe(false);
  expect(promotionBlock(g)).toContain("đỉnh nghề");
});

test("normal tasks still grant the same rewards and replay deterministically", () => {
  const job = careerOf("doctor");
  if (!job) throw Error("Missing job");
  const task = tasksFor(job)[0];
  if (!task) throw Error("Missing task");
  const g = doctor();
  const copy = structuredClone(g);
  expect(performJobTask(g, task, "het-suc")).toEqual(performJobTask(copy, task, "het-suc"));
  expect(g).toEqual(copy);
  expect(g.career?.tasksDone).toBe(1);
  expect(g.career?.specialization).toBeUndefined();
});
