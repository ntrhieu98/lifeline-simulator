---
name: add-game-action
description: Add or change a player action (a button that spends time, money or energy, or changes stats) in Lifeline. Use when adding an activity, job task, purchase, procedure or relationship action, or when changing its cost, duration or cooldown.
---

# Add a game action

An action has three parts: a rule, its timing data, and a button.

## 1. Write the rule

Put it in a `.ts` module with no React, DOM or storage access. It edits the `Game` clone it receives and returns the message shown to the player.

```ts
import { applyFx } from "@/game/stats";
import type { Game } from "@/game/types";

/** One evening at the pottery class. */
export function attendPotteryClass(g: Game, rnd: () => number): string {
  if (g.age < 12) return "Bạn chưa đủ tuổi để vào lớp gốm này.";
  if (g.money < 40) return "Bạn không đủ tiền học buổi này.";

  applyFx(g, { moneyExact: -40, happy: 5, stress: -6 });
  return rnd() < 0.2
    ? "Chiếc bình đầu tiên đứng vững trên bàn xoay."
    : "Chiếc bình méo, nhưng đầu óc nhẹ hẳn.";
}
```

- Check every refusal before changing anything.
- Check age in the rule. For common limits use `ageBlock(g, action)`, which knows each country's laws.
- `applyFx` does not apply numbers as written:
  - Stat and relationship values are scaled down (5 becomes 2), reduced on repeats and capped per day.
  - Positive `money` up to 15,000 counts as quick income: it is capped, reduced on repeats, and moves the clock 3 hours.
  - `moneyExact` changes the wallet by exactly that amount. Use it for prices, refunds and announced payouts.
  - Unknown keys are ignored without an error, so check spelling. Valid keys are `STAT_KEYS` and `REL_KEYS` in `src/game/stats.ts`, plus `money` and `moneyExact`.
- Relationship keys work only when you pass the NPC as the third argument.

## 2. Add timing data

Add one entry to `ACTIONS` in `src/game/actionMeta.ts`:

```ts
"pottery-class": M("Lớp gốm", { hours: 2.5, energy: 0.8, cd: 3, why: "lớp chỉ mở vài buổi mỗi tuần", cat: "học tập" }),
```

Use `hours` for something that fits in a day, or `days` for something longer. `cd` is in game days and needs a `why`, which the player sees.

## 3. Connect the button

```tsx
onClick={() => update(g => attendPotteryClass(g, rng(seedFor(g))), { act: "pottery-class" })}
```

- `rng` is in `src/game/random.ts`. Build the seed from `g.seed`, `gameDay(g)` and the action key. `seedFor` stands for that helper; reuse one if it exists, otherwise add it next to the rule.
- If the action can repeat within one day, include a saved counter in the seed. Otherwise every repeat gives the same result.
- Add `cost: 1` only if the action should use one of the yearly turns.
- Add a stable `tx` for something that must happen only once, such as claiming a prize.

## 4. Check refusals

`update()` decides that an action was refused by matching the returned text against `BLOCKED_MESSAGE` in `src/game/runUpdate.ts`. A refusal that does not match costs the player time and starts the cooldown. Use wording that already matches, such as "không đủ tiền" or "chưa đủ tuổi".

Check the success messages too: one that contains a matching phrase, with no change in money, is treated as a refusal.

## 5. Test

In `tests/<name>.test.ts`, cover success, each refusal (state unchanged) and the age limit, with a fixed `rnd`. Then run the commands in `AGENTS.md` and try the button in the browser: check the message, the clock, the ledger and the cooldown.
