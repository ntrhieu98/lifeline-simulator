---
name: extract-game-rule
description: Move game logic out of a large React component into a tested module without changing behaviour. Use when refactoring, splitting a large file, making logic testable, or replacing Math.random with seeded randomness.
---

# Extract a game rule

Move one rule at a time. Behaviour must stay the same, including parts that look wrong.

## 1. Set the boundary

- Pick one rule, such as one branch of a large click handler. State its inputs, what it changes, and what it returns.
- List what it reads from the component: props, state, refs, the current time, `Math.random()`.
- If it calls `setGame`, `setNotice` or `trigger`, those calls stay in the component. The rule returns a value and the component acts on it.

## 2. Move it

- Create or extend a `.ts` module named after the topic. It must not import React or a `.tsx` file.
- Turn everything it read from the component into a parameter.
- Turn `Math.random()` into `rnd: () => number`. At this step the component still passes `Math.random`, so the odds do not change.
- Keep the same order of random calls, conditions and effects.
- Remove the old code in the same change. Do not leave two copies.

Type-only imports from `.tsx` files are allowed when no plain module exports the type.

## 3. Pin the behaviour with tests

Write tests in `tests/<module>.test.ts` with a fixed `rnd`. Work out the expected values from the original code, not from the new code. Cover each branch, including refusals.

Helpers such as `genNpc()` and `applyChoice()` still call `Math.random()` themselves. When a rule uses one, assert only what the seed controls, and say so.

## 4. Finish

- Run the commands in `AGENTS.md` and try the action in the browser.
- Report bugs you found in the original logic separately. Do not fix them in the same change.
- Switching the caller from `Math.random` to a seeded `rnd` changes behaviour, so make it a separate change.
- Report the line count of the source file before and after.
