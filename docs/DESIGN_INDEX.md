# Design index

Design and QA documents were migrated in focused pull requests (#3 and #8–#23).
A document here is a specification or acceptance checklist, not proof that
every rule is implemented or verified in the playable game.

## Migrated

- **Core balance:** difficulty, economy/class, money/time and point balance in
  [`design/`](design/).
- **Simulation and narrative:** lifecycle/mortality/hybrid time, storylets,
  NPC dialogue and Story Director.
- **Characters and family:** identity/avatar/image layout, adult visual
  archetypes/outfits, multinational family/gene/names and ceremonies.
- **Relationships:** encounters/consent/dating/lifecycle, adult intimacy,
  contraception/pregnancy/marriage/next-generation family.
- **Work and world:** education/careers/recruitment/payroll, procedures,
  locations/map/boat travel/phone, property/rental/investments and Shopping.
- **Systems and UI:** save asset packs, adaptive BGM, main menu/home UI and
  the compact realtime clock (seconds hidden by default).
- **QA:** screen-by-screen logic/invariants and acceptance/balance/regression
  specs in [`qa/`](qa/).

## Still separate

- Canonical content/catalog data PRs, after runtime schema/loader and source,
  price and license refresh.
- Binary asset packs, after maintainer license/provenance decisions.
- CI/Pages workflows, after GitHub App Workflows permission and Pages source
  configuration.
- Code/art license and trademark clearance.

Each migrated document must keep its acceptance-test IDs and note whether it
is design-only, implemented, partially verified or fully verified.
