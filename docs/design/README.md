# Design documents — Một Đời / Lifeline

Design specifications are migrated from the working design library in small, focused pull requests. A document in this folder is a specification, not proof that every rule is implemented or verified in the playable game. Each document keeps its acceptance-test IDs and states its migration status.

## Group 1 — Core balance

| Document | Scope | Acceptance tests |
|---|---|---|
| [difficulty-balance.md](difficulty-balance.md) | Four difficulty levels, coefficients, fair-information rules, recovery paths | 34 `DIFF-*` checklist items |
| [realistic-economy-class.md](realistic-economy-class.md) | Slow realistic economy, class inheritance across generations, debt/inheritance | `ECON-01..28` |
| [money-time-balance.md](money-time-balance.md) | Fast-money caps by game day/week, time/energy costs, default clock `1s real = 1.5 game minutes` | `MONEY-01..34` |
| [point-balance-context.md](point-balance-context.md) | Small contextual point gains, diminishing returns, anti-farm caps | `POINT-01..44` |

Precedence when rules overlap: `money-time-balance.md` wins on fast-money daily/weekly caps and default clock speed; `realistic-economy-class.md` wins on accumulation speed, class advantage/disadvantage and inheritance/debt; `difficulty-balance.md` wins on difficulty coefficients, drama rhythm and recovery; `point-balance-context.md` wins on point gains.

## Migrated groups

Lifecycle/mortality/hybrid time; narrative/NPC dialogue; character identity
and avatar; adult visual archetypes/outfits; multinational family/gene/names/
ceremonies; relationships/consent/dating; adult intimacy; pregnancy/marriage/
next-generation family; education/careers/payroll; procedures/locations/map/
boat travel/phone; property/rental/investments; Shopping; save asset packs/
adaptive BGM; and menu/home/realtime clock. QA logic and acceptance specs live
in [`../qa/`](../qa/).

## Migration rules

- Keep acceptance-test IDs unchanged.
- State implementation/verification status honestly per document.
- No secrets, personal saves, private user data or local machine paths.
- Third-party material needs source, license and attribution before it is committed.
- Large binary asset libraries are migrated separately with manifests and a storage plan, not bundled into design-doc PRs.
