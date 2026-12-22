---
name: change-save-format
description: Change what Lifeline stores in a save without breaking existing saves. Use when adding, renaming, removing or reshaping a field on Game or Npc, or when changing localdb.ts, checkpoints, or save import and export.
---

# Change the save format

Players keep their only copy in the browser or an exported file. A save that no longer opens is lost, so treat this as the riskiest kind of change.

## 1. Choose the kind of change

| Change | What to do |
| --- | --- |
| New field | Make it optional in `Game`. Set the default in `ensureExtra()` with `??=`. No version bump. |
| Different meaning, shape or unit | Bump `SAVE_VERSION` and add a migration step. |
| Rename | Add a migration step that copies the old value, then deletes the old field. |
| Remove | Stop using it, and leave it in old saves unless it causes harm. |
| IndexedDB store or index | Raise the version in `indexedDB.open()` and extend `onupgradeneeded`. Never delete an existing store. |

`ensureExtra()` runs on almost every action, so a default there must be cheap and give the same result when run twice.

## 2. Write the migration step

In `migrateSave()` in `src/game/save.ts`, add a step after the existing ones. For example, when moving from version 3 to 4:

```ts
if (from < 4) {
  g.newField = convert(g.oldField); // tolerate missing or invalid input
  notes.push("v3→v4: mô tả ngắn cho người chơi");
}
```

- Never edit, reorder or remove an earlier step.
- Imported files can be edited by hand. Handle missing values, `NaN` and wrong types.
- Do not reset progress to make a migration simpler. If data must be lost, ask first.

## 3. Check every way in

Saves enter through the menu, file import, checkpoint revert and full backup restore. Each must reach `migrateSave()`; search `src/features/menu/MainMenu.tsx` and `src/features/timeline/Saves.tsx` for it. `serializeGame()` in `localdb.ts` shortens long lists in large saves, so a new list that keeps growing needs a limit.

## 4. Test

In `tests/save-migration.test.ts`, call `migrateSave()` with:

1. a save from the previous version, checking that money, age, relationships and log survive;
2. a save with no `saveVersion`;
3. a save where the changed field is missing or invalid;
4. an already migrated save, which must not change again.

Then, in the browser, create a life on the old code, switch to the new code on the same address, and open it. Also export and re-import it. State which of these you ran.
