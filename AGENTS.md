# Agent rules: Một Đời / Lifeline

Browser-only life simulation game. React 19, TypeScript strict, Vite, Tailwind 4, pnpm, Vitest.
There is no backend: saves live in IndexedDB (`src/services/localdb.ts`).

## Legacy code

Much of `src/` breaks the rules below. The rules apply to code you add or change.

- Do not copy an existing pattern that breaks a rule, even if it is common in the file.
- Do not clean up unrelated legacy code. Propose it as a separate change.
- When a task touches legacy logic, improve only the part the task needs.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm run assets:placeholder   # only when src/assets is missing
pnpm run typecheck
pnpm run test
pnpm run build
```

- Run typecheck, test and build before you say a code change is done. Report failures with their output.
- `packageManager` in `package.json` pins pnpm, and CI installs that version. Do not use another package manager or commit a second lockfile.
- For UI changes, also open the affected screen and check the browser console.
- Placeholder data files are empty, so shopping, city search and part of the event catalogue do not work with them. That is not a bug.

## Where code goes

| Kind of code | Location |
| --- | --- |
| Game types (`Game`, `Npc`, `UpdateFn`) | `src/game/types.ts` |
| Game rules | `src/game/`, one module per topic, for example `stats.ts` (`applyFx`), `money.ts`, `npc.ts`, `events.ts`, `relationships.ts`, `ageRules.ts`, `mainActions.ts`, `newLife.ts`, `time.ts` |
| What happens each new year | `src/game/aging/`: `ageUp.ts` calls the steps in order |
| Family tree, kinship, GEDCOM | `src/game/family/` |
| Living Diorama rules | `src/game/diorama/` |
| Save defaults and migration | `src/game/save.ts` |
| How an action is applied (cooldown, refund, ledger) | `src/game/runUpdate.ts` |
| Duration, energy, cooldown per action | `src/game/actionMeta.ts` |
| Story, events, countries, places | `src/data/` (`content.ts`, `contexts.ts`, `storylets.ts`, `beats/`, `geo/`) |
| Image catalogues | `src/art/` |
| Storage, music, display settings, files | `src/services/` |
| Screens | `src/features/<area>/`, for example `career/`, `relationships/`, `travel/` |
| Play screen: tabs, header, navigation, state | `src/features/play/` (`PlayGame.tsx`, `usePlayGame.ts`) |
| UI used by several features | `src/components/` |
| React hooks used by the app shell | `src/hooks/` |
| Disabled 3D code | `src/legacy3d/` |

- `game/`, `data/`, `art/` and `services/` must not import from `components/`, `features/` or `hooks/`.
- Import with `@/` across folders and `./` inside one folder. The alias is set in both `tsconfig.json` and `vite.config.ts`.
- Do not name a source folder `saves`, `build`, `dist`, `coverage` or `private`. `.gitignore` matches them at any depth, so Git and Tailwind would skip the folder.

- Do not add game rules or new screens to `src/App.tsx`. It only switches between the menu, create and play screens. Add a new tab in `src/features/play/TabContent.tsx`.
- Put new game rules in a `.ts` module with no React, DOM or storage access, so tests can call them directly. Components call the rule and show the result.
- There is no `engine.ts` barrel. Import each name from the module that defines it.
- The order of the steps in `ageUp()` is part of the rules. Do not reorder them in a refactor.
- Start a new module instead of growing a file that is already over about 500 lines.
- Lazy-load new screens, as `src/features/play/lazyScreens.ts` does.
- Search for an existing helper before writing one.

## Game state

- In feature screens, change `Game` only through the `update()` prop (`UpdateFn` in `types.ts`). It clones the state, then handles time, cooldowns, the money ledger and duplicate transactions. Never mutate the `game` prop.
- Give each new action an entry in `ACTIONS` (`actionMeta.ts`) and pass its key as `act`. Pass a stable `tx` for a transaction that must happen only once.
- Change stats and relationship scores through `applyFx()`, which applies daily caps and difficulty.
- `update()` refunds a blocked action by matching the Vietnamese text of the returned message (`BLOCKED_MESSAGE` in `runUpdate.ts`). When an action can be refused, make sure its message matches that pattern and that time is refunded.

## Randomness

- Do not add `Math.random()` to game rules. Take `rnd: () => number` as a parameter, as `rollOrientation()` does.
- Create `rnd` with `rng(seed)` from `src/game/random.ts`. Build the seed from `game.seed` plus something stable, such as the game day and action key, so a reload gives the same result.
- `Math.random()` is fine for purely visual effects.

## Save compatibility

- Old saves must keep opening. Add new `Game` fields as optional, with a default in `ensureExtra()`.
- If a field changes meaning or shape, bump `SAVE_VERSION` and add a step to `migrateSave()`. Never edit or remove an existing step.
- Do not rename or reuse IDs that saves store, such as careers, items, events and flags.

## Tests

- Add a test in `tests/` for each new or changed game rule, and for each bug fix.
- Cover the normal case, the refused case and the age limits where they apply. Use a fixed seed.
- Write rule tests as `tests/<name>.test.ts` and run one with `pnpm test <name>`. Vitest reads the `@/` alias and asset types from `vite.config.ts`.
- `pnpm run test` runs everything in `tests/`. Create test lives with `tests/helpers/life.ts`.
- Never skip, delete or weaken a test to make a run pass.

## Content limits

- Sexual content requires the player character and every NPC involved to be 18 or older. Check both ages in the rule itself, not only in the UI.
- It also requires consent and stays fade-to-black. Never loosen or bypass an existing age check.
- Keep 3D off by default. Load Three.js, React Three Fiber and Drei only in lazy chunks, for the experimental apartment and for the main-screen character when the player picks 3D in the display settings (`view` in `src/services/display.ts`). Keep 2D available and do not import `src/legacy3d/` into the running app.

## Assets

- `src/assets` is not in git and is not ignored. Never commit it, and do not use `git add .` or `git add -A`.
- Never run `pnpm run assets:manifest` while placeholders are present. It would replace the real hashes in `assets/manifest.json`.
- Do not delete existing art, or add third-party material without its source and license in `docs/ATTRIBUTION.md`.

## Docs

- Files in `docs/design` and `docs/qa` are specifications, not proof that something is implemented. Check the code.
- When a document and the code disagree, say so and ask which is right. Known case: the 1x clock speed is `RATE = 1280` in `Clock.tsx`, but the docs give other values.

## Style

- Write new code comments in English and player-facing text in Vietnamese.
- Comments explain why, not what. Do not record chat history or past fixes in them.
- Do not use `any`, `@ts-ignore` or non-null `!` to silence a type error.
- Prefer one clear statement per line over the dense one-line style in older files.
- Do not add a dependency without asking.

## Skills

Read the matching file in `.claude/skills/` before you start:

- `add-game-action/SKILL.md`: add or change a player action
- `add-story-event/SKILL.md`: add or edit events, choices and scenes
- `change-save-format/SKILL.md`: change any stored field
- `extract-game-rule/SKILL.md`: move logic out of a large component

## Working method

- Keep each change to one system. If the request is unclear or changes game balance, ask first.
- Do not claim something works unless you ran it. Say what you checked and what you did not.
- See `CONTRIBUTING.md` for pull request rules.

## Git conventions

- **Commits** ([Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)): `<type>[optional scope][!]: <description>`, with optional body and footers. Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`. Mark breaking changes with `!` or a `BREAKING CHANGE:` footer.
- **Branches** ([Conventional Branch 1.0.0](https://conventionalbranch.org/)): `<type>/<description>` using lowercase letters, digits and hyphens only (dots allowed in `release/` versions, e.g. `release/v1.2.0`). Types: `feature/` (or `feat/`), `bugfix/` (or `fix/`), `hotfix/`, `release/`, `chore/`. Long-lived branches: `main`, `master`, `develop`.

## Agent skills

### Issue tracker

GitHub Issues in `ntrhieu98/lifeline-simulator` via the `gh` CLI (PRs as a request surface: no). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.

## **awesome-gamedev-agent-skills**

For any game-development task, load the `router` skill first and follow the skill it points to.
