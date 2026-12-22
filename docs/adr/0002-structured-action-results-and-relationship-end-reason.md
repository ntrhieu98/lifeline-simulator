# Structured action results and relationship end reason

Action handlers previously signaled refusal by returning Vietnamese prose matched against `BLOCKED_MESSAGE` regexes in `runUpdate.ts` and `relationshipActions.ts`, while `Npc.ex` conflated breakups, divorces, and deaths. We decided to support structured `{ ok: boolean; msg: string }` results in `runUpdate()` (keeping string fallback during incremental migration) and to introduce a structured **Relationship End Reason** (`endReason?: "breakup" | "divorce" | "deceased"`) on `Npc` so ended or deceased relationships cannot trigger repeated divorces or romantic actions.

## Considered Options

- **Expand the Vietnamese regex list**: rejected because copy edits silently change refund, cooldown, and ledger semantics.
- **Reuse free-form `Npc.status` strings**: rejected because UI and rule checks need a closed union rather than display text.
- **Big-bang migration of every screen call site**: rejected to keep PRs small and safe; `mainActions.ts` and `relationshipActions.ts` migrate first while also routing through `update()` so the ledger captures them.

## Consequences

- Migrating `Npc.ex` to `endReason` requires a backward-compatible save migration (`SAVE_VERSION` bump) that preserves old saves by inferring from `ex` and `note`.
- Existing `string` returns continue to work until remaining feature screens adopt `{ ok, msg }`.
