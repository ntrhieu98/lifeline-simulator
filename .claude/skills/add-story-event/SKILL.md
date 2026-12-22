---
name: add-story-event
description: Add or edit story content in Lifeline - storylets, scenarios, context cards, daily beats and their choices or consequences. Use when writing new events, dialogue choices, callbacks or life moments.
---

# Add a story event

## 1. Pick the right format

| Need | Format | File |
| --- | --- | --- |
| Depends on the player's situation (debt, job, stress, habit), or is remembered later | `Storylet` | `src/data/storylets.ts` |
| General event with choices | `Scenario` via `S(...)` | `src/data/contexts.ts` |
| Dating event with an NPC | `Scenario` in `DATING` | `src/data/content.ts` |
| Short scene after a time jump, ages 0-5 | `ToddlerBeat` row | `src/data/beats/beatsToddler.ts` |
| Short scene after a time jump, adults | `ADULT_BEATS` row | `src/data/beats/beatsAdult.ts` |

Read three existing entries in that file first and match their voice: second person ("bạn"), concrete detail, no moral at the end.

## 2. Write it

- Give 2 or 3 choices with real trade-offs. No choice should be best in every way.
- Use a new, unique `id` with the file's prefix. Never rename or reuse an ID: saves store them.
- Set `minAge` and, where it matters, `maxAge` to ages where the scene makes sense.
- Write `fx` values in the same range as nearby entries. `applyFx` scales them down.
- Use `next` to queue a follow-up scenario by ID, `flag` to record a fact, and `chance` for a risk.

Easy to get wrong:

- **Storylets skip the rating check.** `storyletEligible()` checks age and `when`, but not `rating`. Storylets must be `rating: "safe"`. Put romantic or adult content in a `Scenario`, where `eligible()` enforces 18+.
- `next` looks only in `DATING`, `LIFE`, `CONTEXTS` and packs. It cannot point to a storylet.
- Storylet `cooldown` is in years. `monthIn` counts from 0, so January is 0.
- `memory.kind` of `promise`, `broken` or `debt` brings the event back in a later year. `what` is inserted into a sentence, so write it as a lowercase phrase.
- `need: "child"` means the player is under 18, not that they have a child. For that, use the storylet condition `hasChild`.
- Some flags change the game when set, such as `baby`, `married`, `quit` and `divorced`. Check `applyChoice()` in `src/game/events.ts` before choosing a flag name.
- Words in `cat` and `title` such as "casino", "bar" or "công việc" trigger age rules in `eligible()`.

## 3. Check it

```bash
bun .claude/skills/add-story-event/scripts/check-content.ts
```

It checks storylets and scenarios for duplicate IDs, unknown `fx` keys, broken `next` links, age ranges and ratings. It does not cover beats. It needs `src/assets` or placeholders.

Then run the commands in `AGENTS.md`. Report which ages and conditions make the new event appear.
