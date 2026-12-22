// Structural checks for scenarios and storylets. Run from the repository root.
import { CONTEXTS } from "../../../../src/data/contexts";
import { DATING, LIFE, type Scenario } from "../../../../src/data/content";
import { STORYLETS } from "../../../../src/data/storylets";

// Keep in sync with STAT_KEYS, REL_KEYS and applyFx() in src/game/engine.ts.
const FX_KEYS = new Set([
  "happy", "health", "smart", "looks", "stress", "fame", "social",
  "attraction", "trust", "intimacy", "compat", "jealousy", "commit",
  "money", "moneyExact",
]);

const scenarios: Scenario[] = [...DATING, ...LIFE, ...CONTEXTS];
const scenarioIds = new Set(scenarios.map((s) => s.id));
const problems: string[] = [];
const seen = new Set<string>();

for (const s of [...scenarios, ...STORYLETS]) {
  if (seen.has(s.id)) problems.push(`${s.id}: duplicate id`);
  seen.add(s.id);

  if (s.maxAge !== undefined && s.maxAge < s.minAge) problems.push(`${s.id}: maxAge is below minAge`);
  if (s.rating !== "safe" && s.minAge < 18) problems.push(`${s.id}: rating "${s.rating}" needs minAge 18 or more`);
  if (s.choices.length < 2) problems.push(`${s.id}: needs at least 2 choices`);

  for (const choice of s.choices) {
    for (const branch of [choice, choice.chance]) {
      if (!branch) continue;
      for (const key of Object.keys(branch.fx)) {
        if (!FX_KEYS.has(key)) problems.push(`${s.id}: unknown fx key "${key}"`);
      }
      if (branch.next && !scenarioIds.has(branch.next)) problems.push(`${s.id}: next "${branch.next}" does not exist`);
    }
  }
}

for (const s of STORYLETS) {
  if (s.rating !== "safe") problems.push(`${s.id}: storylets must be rated "safe"`);
}

for (const problem of problems) console.error(problem);
console.log(`Checked ${scenarios.length} scenarios and ${STORYLETS.length} storylets: ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
