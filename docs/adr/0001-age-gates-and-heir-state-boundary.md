# Separate age gates and heir state boundary

Previously, `ensureExtra()` and `CreateScreen` forced `rating = "adult"` and `ageVerified = true`, while `continueAsHeir()` left every non-overwritten field on `Game` intact. We decided to separate the **Real-Player Age Gate** (lazy confirmation defaulting to `rating = "safe"` and `ageVerified = false`, never overwritten by `ensureExtra()`) from the **Character Age Gate** (both player character and every involved NPC must be 18+, including Living Diorama entry and consequence beat re-validation via `when(g)`), and to explicitly split **Lineage State** (`familyTree`, 60% of positive cash, `packs`, `lifeId`, `branch`, `properties` with their attached `loan`, and owned `home`) from **Personal State** (reset when transitioning to an **Heir**).

## Considered Options

- **Keep adult mode on by default and guard only individual buttons**: rejected because missed entry points (such as phone flirting, free chat, and Living Diorama) exposed adult content to underage characters and unverified players.
- **Liquidate properties and portfolio into inherited cash**: deferred in favor of keeping owned `properties` (with their `loan`) and owned `home` so multi-generation housing stays intact without free debt erasure.

## Consequences

- Existing saves keep their stored `rating` and `ageVerified` values rather than being silently escalated to `"adult"`.
- Consequence callbacks in `beatPool.ts` must re-run `src.when(g)` before rendering, and `continueAsHeir()` must reset personal fields explicitly rather than relying on an incomplete allowlist.
