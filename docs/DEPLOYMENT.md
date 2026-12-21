# Source export, CI and GitHub Pages deployment plan

Repository: `ntrhieu98/lifeline-simulator`
Game: **Một Đời** (Vietnamese) / **Lifeline** (English, working title)
Target public URL after Pages is enabled: `https://ntrhieu98.github.io/lifeline-simulator/`

> Status at time of writing: the repository has been bootstrapped and a static
> preview site (`site/index.html`) has been merged to `main`. The playable game
> still lives in the builder-managed artifact; its source has **not** yet been
> exported into this repository. `src/` and `assets/` are empty placeholders.
> A Pages workflow exists locally at `.github/workflows/deploy-pages.yml`, but
> pushing it was rejected with `403 Resource not accessible by integration`
> because the GitHub App used for pushes does not yet have the **Workflows**
> permission. Nothing in this document should be read as "the game is already
> deployed" until the acceptance checklist at the end passes on a real run.

## 1. Goals

1. Every merge to `main` automatically builds, tests and deploys the playable
   game to GitHub Pages, so a public link can be shared for playtesting.
2. Pull requests run the same build/test checks **without** deploying.
3. The exported source is reproducible: a clean clone plus documented commands
   produces the same `dist/` that CI deploys.
4. No secrets, personal saves or unlicensed assets ever enter Git history.
5. The existing 2D painted asset libraries (530 identities, 360 backgrounds,
   scenes, poses, shopping/property imagery) are preserved and migrated
   gradually with manifests and licenses — never deleted or dumped wholesale.

## 2. Repository structure

```text
lifeline-simulator/
├── .github/
│   └── workflows/
│       ├── ci.yml               # PR + main: install, lint, typecheck, test, build, scans
│       └── deploy-pages.yml     # push to main only: build + deploy to GitHub Pages
├── docs/                        # design, architecture, roadmap, this file
├── public/                      # files copied verbatim into dist/ (favicon, robots.txt, CNAME later)
├── site/                        # temporary static preview page (removed once the game builds)
├── src/                         # game source code (exported from the artifact, see §3)
│   ├── core/                    # headless simulation: state, storylets, NPC, economy, time
│   ├── data/                    # catalogs: careers, shopping, places, procedures (JSON/TS)
│   ├── ui/                      # screens, phone, relationship, shopping, map
│   ├── assets-manifest/         # generated manifests: id, path, hash, license, attribution
│   └── main.*                   # entry point
├── assets/                      # small, licensed, runtime-critical assets only (see §7)
├── tests/                       # unit + acceptance tests, deterministic seeds
├── package.json                 # pinned scripts: dev, lint, typecheck, test, build, preview
├── package-lock.json            # committed lockfile; CI uses `npm ci`, never `npm install`
└── dist/                        # build output — gitignored, produced by CI, deployed to Pages
```

Rules:

- `dist/` is **never committed**. It is listed in `.gitignore` and produced by
  CI from `src/` (+ `public/`). The current preview workflow copies `site/`
  only because the game does not build from source yet; once `dist/index.html`
  exists, `site/` is deleted in the same PR that lands the real build.
- `site/` is a placeholder landing page, not the game. Do not grow gameplay
  code inside it.
- Anything under `assets/` must have a manifest entry (author, source,
  license, SHA-256). Large libraries stay out of Git history (§7).

## 3. Source export from the builder-managed artifact

The playable game currently exists as a hosted artifact, not as files in this
repository. Export must be verified, not assumed. In order:

1. **Inventory first.** Record what the artifact actually contains: entry
   HTML/JS/CSS, data tables, image assets, save format and schema version.
   Note which parts are generated/minified bundles versus readable source.
2. **Prefer a real source export.** If the builder can emit the original
   project (e.g. Vite/React/TypeScript sources), land it under `src/` with
   `package.json` + lockfile in one PR, then prove `npm ci && npm run build`
   reproduces a playable `dist/`.
3. **Fallback: static export.** If only a self-contained HTML export is
   available, treat it as a temporary `site/` replacement for playtesting,
   and record explicitly in the PR which parts still need to be rebuilt as
   maintainable source. A minified bundle is not "source code" for an
   open-source project and must not be presented as such.
4. **Save compatibility gate.** Before the first public deploy, verify that
   existing saves/checkpoints load in the exported build, or ship a migration.
   Deterministic seeds must not reroll outcomes after export.
5. **3D stays disabled.** The export must contain no WebGL/GLB runtime path
   until the 3D technology direction is finalized.
6. **Branding pass.** Title, meta description and README use Một Đời /
   Lifeline; the main screen shows no character image before a character/save
   exists.

## 4. Build and test contract

Once `package.json` lands, these scripts are the contract CI relies on:

```bash
npm ci              # exact lockfile install
npm run lint        # eslint / prettier check
npm run typecheck   # tsc --noEmit (if TypeScript)
npm test            # unit + acceptance tests, deterministic, no network
npm run build       # emits dist/ with correct base path (see §5)
npm run preview     # local smoke test of dist/
```

- Pin the Node version (`.nvmrc` + `engines`) and use the same version in CI
  via `actions/setup-node` with npm cache.
- Tests must not depend on wall-clock time, randomness without a seed, or
  external services. Game-time logic is tested against fixed seeds.
- The build must fail loudly if `dist/index.html` is missing or if any
  referenced local asset 404s in a smoke check.

## 5. GitHub Pages specifics

- **Base path:** the site is served from `/lifeline-simulator/`, not `/`.
  The bundler base (e.g. Vite `base: '/lifeline-simulator/'`), router
  basename and every absolute asset URL must respect it. Relative asset paths
  are preferred. This is the most common cause of a blank deployed page.
- **SPA fallback:** copy `dist/index.html` to `dist/404.html` during the
  deploy step so deep links/refreshes do not 404 (or use hash routing).
- **`.nojekyll`:** included in the deployed artifact so files/folders starting
  with `_` are served as-is.
- **Size limits:** GitHub Pages sites are limited (roughly 1 GB published
  size, soft bandwidth limits). The full painted asset libraries are hundreds
  of MB locally and must be lazy-loaded/optimized or hosted as release asset
  packs — not baked into every deploy (§7). Do not rely on Git LFS for
  runtime web assets; Pages does not serve LFS objects as normal files.
- **Custom domain (later):** add `public/CNAME`, configure DNS, enforce HTTPS
  in Pages settings. Not required for the first playtest link.

## 6. CI/CD workflows

### 6.1 `ci.yml` — checks on every PR and on `main`

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build
      - name: Secret scan
        uses: gitleaks/gitleaks-action@v2
      # license/attribution check over assets-manifest (script TBD with export)
```

Until `package.json` exists, CI should at minimum validate the static site
(HTML exists, no broken local links) so the pipeline is proven end-to-end.

### 6.2 `deploy-pages.yml` — deploy on merge to `main`

Already prepared locally. Required shape:

```yaml
name: Deploy GitHub Pages
on:
  push:
    branches: [main]        # i.e. every merge to main deploys
  workflow_dispatch:        # manual redeploy button
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true  # newest merge wins; never queue stale deploys
jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci && npm test && npm run build   # never deploy a red build
      - name: Prepare site
        run: |
          rm -rf _site && mkdir -p _site
          cp -R dist/. _site/
          cp _site/index.html _site/404.html
          touch _site/.nojekyll
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with: { path: _site }
      - id: deployment
        uses: actions/deploy-pages@v4
```

Notes:

- Deploy runs the tests again on `main`; a failing build must not replace the
  last good deployment.
- Pin third-party actions to full commit SHAs before public launch; the
  first-party `actions/*` tags above are acceptable for the playtest phase.
- No deploy secrets are needed: Pages deployment uses the built-in
  `GITHUB_TOKEN` with `pages: write` + `id-token: write`. Never add personal
  access tokens to the repository or workflow.

### 6.3 Branch protection (recommended once CI is green)

- Require PRs to `main`, require the CI check to pass, require branches to be
  up to date, block force-pushes and deletions on `main`.
- Keep the gradual PR flow already in use: one focused system per PR,
  squash-merge, delete branch after merge.

## 7. Assets: storage, licensing, performance

- Runtime images: optimized WebP, thumbnails for lists, full size lazy-loaded
  per screen. Character/background libraries are selected via manifests, not
  bundled wholesale into the initial JS.
- Every asset pack (`.lifechar`, `.lifepack`, ZIP) carries `manifest.json`
  with author, source, license, attribution, SHA-256 and age/context limits;
  import validates path traversal, zip bombs, symlinks, script/HTML payloads,
  fake MIME types, EXIF GPS and explicit/minor content before installing.
- Character art quality gate: painted semi-realistic, sharp, cute/beautiful,
  distinctive; flat-vector placeholders never ship as final character art.
- Third-party data keeps its attribution (e.g. GeoNames place data is
  CC BY 4.0 — attribution must appear in the app/repo). Product/brand names in
  shopping catalogs are nominative data; do not copy advertising photos,
  logos or trade dress. The phone UI and creator-platform UI must remain
  original artwork, not copied Apple/OnlyFans assets.
- AI-generated assets record their generation provenance in the manifest.

## 8. Secrets and safety checks

- `.gitignore` already excludes `.env*`, `saves/`, `private/`, `*.lifechar`,
  `*.lifepack`, `dist/`, `node_modules/`. Keep it that way; personal saves
  and user data are never committed.
- Enable GitHub **secret scanning + push protection** on the repository
  (Settings → Code security). Run gitleaks in CI as a second layer.
- No tokens in chat, code, issues or workflow files. If a secret is ever
  committed: rotate it first, then purge history — deleting the file in a
  later commit is not enough.
- The GitHub App used for automated pushes needs only the permissions in §9;
  do not grant admin or organization-wide access for convenience.

## 9. Permissions the maintainer must grant (one-time)

These cannot be done by the automation itself and are currently blocking the
first real deploy:

1. **Workflows permission** for the Muse GitHub App installation on
   `ntrhieu98/lifeline-simulator` — without it, pushes touching
   `.github/workflows/*` are rejected with 403 (already observed). Grant it in
   the GitHub App installation settings / approve the permission update.
2. **GitHub Pages source = GitHub Actions**: repo Settings → Pages → Build
   and deployment → Source: **GitHub Actions**. Without this, the deploy job
   fails even with a correct workflow.
3. Optionally: branch protection on `main` (§6.3) and secret scanning (§8).

After (1) and (2), the prepared `deploy-pages.yml` goes up as its own PR,
merges to `main`, and the resulting Actions run must be watched until green
before the public link is shared.

## 10. License and trademark checklist (before public/commercial release)

- [ ] Choose a code license (e.g. MIT/Apache-2.0) — **not yet decided**; add
      `LICENSE` in its own PR. Until then the repo is "source-available",
      not yet open source in the legal sense.
- [ ] Decide a separate asset license for original art/data and state it in
      `docs/ASSET_POLICY.md` + pack manifests.
- [ ] Trademark search for **Lifeline** (an existing game uses this name) and
      **Một Đời** in Vietnam and target markets; check app stores and domains.
      If clearance fails, rename the English title before marketing — the repo
      name `lifeline-simulator` can stay or be renamed with redirects.
- [ ] Disclaimer in README/app: original game, not affiliated with BitLife,
      The Sims, Meta or Apple; no copied assets, logos or writing.
- [ ] Adult-content policy stated publicly: 18+ characters only, explicit
      consent, fade-to-black; hosting/storefront rules checked before release.

## 11. Rollback

- Pages always serves the last successful deployment. To roll back, revert
  the offending merge on `main` (a normal PR) — the revert merge triggers a
  fresh deploy of the previous state. `workflow_dispatch` can redeploy the
  current `main` at any time.
- Keep each PR focused so reverts stay small and save-compatible.

## 12. PR sequence to first public playtest link

1. `docs: deployment plan` — this file.
2. `ci: GitHub Pages deploy workflow` — needs Workflows permission (§9.1);
   deploys the current `site/` preview to prove the pipeline.
3. `feat: export game source` — `src/`, `package.json`, lockfile, build/test
   scripts; deletes `site/` once `dist/` builds (§3).
4. `ci: build/test/secret-scan on PRs` — `ci.yml` (§6.1) + branch protection.
5. `feat: asset manifests and lazy loading` — selected runtime assets with
   licenses/hashes (§7); large libraries as release packs.
6. `chore: license and attribution` — `LICENSE`, GeoNames attribution,
   trademark disclaimer (§10).
7. Verify the checklist below on the live URL, then share the link.

## 13. Acceptance checklist

- [ ] DEPLOY-01: Merging a PR to `main` triggers exactly one deploy run.
- [ ] DEPLOY-02: The deploy run is green and reports the Pages URL.
- [ ] DEPLOY-03: The public URL loads the game (not the placeholder) with no
      console errors and no 404 assets, desktop and mobile.
- [ ] DEPLOY-04: Refreshing a deep link does not 404 (SPA fallback works).
- [ ] DEPLOY-05: A PR with failing tests cannot merge (required check).
- [ ] DEPLOY-06: A failing build on `main` does not replace the live site.
- [ ] DEPLOY-07: Secret scan is clean; push protection is enabled.
- [ ] DEPLOY-08: Every shipped asset has manifest + license + attribution.
- [ ] DEPLOY-09: Existing saves load in the deployed build (or migrate).
- [ ] DEPLOY-10: Main screen shows no character before one exists; 3D absent.
