import { log } from "./log";
import { ri } from "./random";
import type { Game } from "./types";
import { childrenOf } from "@/game/family/kinship";
import type { Person } from "@/game/family/types";

/** Living children and grandchildren who can carry on the story. */
export function heirsOf(game: Game): Person[] {
  const t = game.familyTree;
  if (!t) return [];
  return [...childrenOf(t, t.selfId), ...childrenOf(t, t.selfId).flatMap(k => childrenOf(t, k.id))]
    .filter(p => !p.deathYear && game.year - p.birthYear >= 0);
}

/** Turns the finished life into the life of one of its heirs.
 *  Lineage state stays (familyTree, 60% positive cash, packs, lifeId, branch,
 *  properties with attached loans, owned home); personal state resets cleanly. */
export function continueAsHeir(g: Game, h: Person) {
  const tree = g.familyTree;
  if (!tree) return;
  const age2 = Math.max(0, g.year - h.birthYear);
  g.name = h.name;
  g.female = h.female;
  g.age = age2;
  g.alive = true;
  g.cause = "";
  g.country = h.country;
  g.city = h.city;
  g.place = null;
  g.appearance = h.appearance;
  g.avatar = "";
  g.birthInfo = undefined;
  g.traits = [...h.traits];
  g.skills = {};
  g.certs = [];
  g.tickets = [];
  g.visited = [`${h.country}:${h.city}`];
  g.career = null;
  if (age2 < 18) g.business = null;
  if (g.business) {
    const remaining = Math.max(1, g.business.next - g.year * 365 - (g.clock?.day ?? 0));
    g.business.next = g.year * 365 + remaining;
    g.business.opened = Math.min(g.business.opened, g.year * 365);
  }
  g.rels = [];
  g.npcFamilies = [];
  g.children = childrenOf(tree, h.id).length;
  g.edu = age2 >= 22 ? 3 : age2 >= 18 ? 1 : 0;
  g.eduProgress = 0;
  g.money = Math.round(Math.max(0, g.money) * 0.6) + (age2 >= 18 ? 4000 : 0);
  g.stats = { happy: 62, health: h.health, smart: ri(45, 80), looks: ri(45, 85), stress: 25, fame: 4, social: 55 };

  // Reset personal state so the heir never inherits illnesses, prison, custody, or 18+ flags.
  g.flags = [];
  g.seen = [];
  g.recentStories = [];
  g.pending = [];
  g.assets = [];
  g.inventory = [];
  g.home = g.home && !g.home.rented ? g.home : undefined;
  g.medical = undefined;
  g.crime = undefined;
  g.custody = null;
  g.marriage = null;
  g.wedding = null;
  g.weddingNightDone = false;
  g.pregnancy = null;
  g.docs = undefined;
  g.habits = {};
  g.weeklyPlan = undefined;
  g.burnout = undefined;
  g.football = undefined;
  g.bank = undefined;
  g.pastimes = {};
  g.album = (g.album ?? []).filter(photo => photo.shared);
  g.generation = (g.generation ?? 1) + 1;
  if (g.challenge !== "roots") g.challenge = null;
  g.venture = null;
  g.archivedMonths = [];
  g.payrollHistory = [];
  g.ledger = [];
  g.portfolio = undefined;
  g.memories = [];
  g.actCd = {};
  g.txDone = [];
  g.perilWarned = undefined;
  g.quest = null;
  g.weekQuest = undefined;
  g.dayPlan = undefined;
  g.careerPlan = undefined;
  g.jobHistory = undefined;
  g.yearPaid = undefined;
  g.payslip = undefined;
  g.creditScore = undefined;
  g.relQuota = undefined;
  g.relCooldown = undefined;
  g.relDay = undefined;
  g.fxDay = undefined;
  g.applyCooldown = undefined;
  g.projects = undefined;
  g.company = undefined;
  g.social = undefined;
  g.sportSkill = undefined;
  g.trophies = undefined;
  g.openRelationship = false;
  g.proactiveDay = undefined;
  g.goalsDone = undefined;
  g.ambition = undefined;
  g.phoneYear = g.year;
  g.swipes = 0;
  g.chats = 0;
  g.travelLog = undefined;
  g.recentPlaces = undefined;
  g.favPlaces = undefined;
  g.favorites = undefined;
  g.pet = null;
  g.telemetry = undefined;
  g.yearly = undefined;
  g.storyState = undefined;
  g.reverts = 0;
  g.energyDay = undefined;
  g.clock = { day: 0, hour: 8, min: 0, sec: 0 };

  tree.selfId = h.id;
  log(g, `Câu chuyện tiếp tục với ${h.name}, ${age2} tuổi — thế hệ kế tiếp của dòng họ. Di sản còn lại được chia và ghi vào gia phả.`, "year");
}
