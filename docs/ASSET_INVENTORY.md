# Asset inventory and storage plan

Audit date: 2026-12-22. This inventory describes the local production libraries prepared for **Một Đời / Lifeline**. It is not a claim that every file is already in this repository or in the playable build.

## Summary

| Library | Verified content | Local size | Runtime subset | Manifest / hash | License status |
| --- | ---: | ---: | ---: | --- | --- |
| Painted identities | 530 allowlisted identities: 268 male, 262 female, 408 adults | 49.08 MiB referenced files | 1,590 WebP: full-body + portrait + cutout per identity | Picker manifest; `hash16` only | **Gap:** no per-record license/author/attribution |
| Age progression | 1 identity, 16 milestones from 0 to 100+ | 8.94 MiB total | 32 avatar files + 32 portrait files, 5.32 MiB | Manifest; SHA-256 for PNG full-body/portrait | **Gap:** no license field |
| Avatar backgrounds | 360 total: 120 patterned + 240 scene/season variants | 24.86 MiB total | 360 images + 360 thumbnails, about 22.30 MiB | Both manifests have SHA-256 | Expansion marked project-owned; v1 lacks license field |
| Painted sticker layers | 8 character variants, 38 layers, 8 recipes | 7.07 MiB total | 38 PNG layers, 4.18 MiB | Manifest with SHA-256 | **Gap:** no license/author field |
| Flat sticker prototype | 75 layers, 24 recipes | 2.31 MiB total | Reference only; not final character art | Layer manifest | Do not publish as final art |
| Live-action scenes | 36 scenes with plate, overlay, preview, beats/camera metadata | 11.86 MiB total | Plates + overlays, 4.09 MiB | Manifest with plate SHA-256 | AI-generated original artwork; no external photo/logo |
| Live-action poses | 64 poses with pose, cutout and thumbnail | 7.22 MiB total | Cutouts + thumbnails, 3.06 MiB | Manifest with SHA-256 | **Gap:** no license field |
| 2D scene backgrounds | 10 scenes; desktop/mobile day, afternoon/night and rain variants | 20.34 MiB total | Desktop + mobile + layers, 12.23 MiB | Manifest with 120 SHA-256 entries | AI-generated original artwork; no external photo/logo |
| Context images | 48 painted location/context images | 11.33 MiB total | 48 images, 5.22 MiB | Manifest with SHA-256 | AI-generated original artwork; no external photo/logo |
| Shopping images | 713 product images + 64 hero upgrades | 20.92 MiB total | 713 images, 5.02 MiB; hero images, 2.43 MiB | Manifests with SHA-256 and source URLs | Original artwork; no external image/logo/trademark artwork |
| Real estate | Design catalog targets 15 groups × 40 = 600 variants; rental-management design | Docs only in local workspace | **No standalone real-estate image library verified** | No asset manifest yet | Must be created before upload |

The production folders also contain source sheets, contact sheets, previews and generation scripts. Those files explain provenance and QC, but most should not be loaded by the game or committed as runtime assets.

## Source locations before migration

- Identities: `character-asset/avatar-2d-500-plus/`, `character-asset/avatar-500-plus-topup/`, indexed by `character-asset/avatar-picker-expansion/picker-manifest.json`.
- Age progression: `character-asset/avatar-2d-age-0-100/`.
- Backgrounds: `character-asset/avatar-backgrounds/` and `character-asset/avatar-backgrounds-expansion/`.
- Sticker: `character-asset/sticker-avatar-painted/`; flat prototype in `character-asset/sticker-avatar-layered/`.
- Live action: `character-asset/live-action-scenes/` and `character-asset/live-action-poses-expansion/`.
- Scenes/context: `character-asset/scene-backgrounds-2d/` and `character-asset/context-images/`.
- Shopping: `game-expansion/shopping-image-production/`.
- Real-estate design: `game-expansion/real-estate-catalog-expansion.md` and `game-expansion/real-estate-rental-management.md`.

Only the 530 allowlisted painted identities may be used as main character/NPC faces. Rejected or conditional candidates, procedural avatars and flat-vector sticker art must remain quarantined from profile, relationship, dating and chat surfaces.

## Manifest normalization required

Before the first binary asset PR or release pack, normalize every library to one schema:

```json
{
  "id": "stable-id",
  "kind": "identity|background|sticker-layer|scene|pose|product|property",
  "file": "relative/path.webp",
  "thumbnail": "relative/path-thumb.webp",
  "width": 512,
  "height": 768,
  "bytes": 123456,
  "sha256": "full lowercase sha256",
  "author": "creator or project",
  "source": "original generation / source URL / pack name",
  "license": "SPDX id or explicit project asset license",
  "attribution": "required credit text, or null",
  "ai_generated": true,
  "age_restriction": "all|adult-only",
  "qc_grade": "A|A-|B+|B|C",
  "replaces": "older-id-or-null"
}
```

Blocking gaps:

1. Replace identity `hash16` with full SHA-256 for all 1,590 referenced files.
2. Add author/source/license/attribution to identities, age progression, background v1, sticker layers and poses.
3. Add full hashes for sticker recipes and live-action overlays/previews if those files ship.
4. Create a real-estate asset manifest only when actual property images exist; do not invent 600 image records from the design target.
5. Decide separate licenses for code and art. “Project-owned” and “AI-generated original” describe provenance, not a public reuse license.
6. Strip EXIF/GPS and reject files with readable logos, watermarks, personal data or unclear redistribution rights.

## Storage decision

### Keep in normal Git

- Source code, schemas, validators and documentation.
- Normalized JSON/CSV manifests and checksums.
- Small thumbnails/contact sheets needed for review, preferably below a few MiB per PR.
- Asset-pack examples with tiny fixtures.

### Use Git LFS selectively

Use Git LFS only for runtime assets that must be versioned with code and are needed for a reproducible local build. Track by path, not by every image extension globally, for example:

```gitattributes
assets/runtime/**/*.webp filter=lfs diff=lfs merge=lfs -text
assets/runtime/**/*.png filter=lfs diff=lfs merge=lfs -text
```

Do not enable this until the maintainer confirms Git LFS quota/billing and the exact runtime subset. The referenced identity set alone is 49.08 MiB; all runtime libraries together are roughly 110–120 MiB before source sheets and previews.

### Publish release packs

Prefer versioned GitHub Release packs for large optional libraries:

- `lifeline-assets-identities-vX.Y.Z.zip`
- `lifeline-assets-backgrounds-vX.Y.Z.zip`
- `lifeline-assets-live-action-vX.Y.Z.zip`
- `lifeline-assets-shopping-vX.Y.Z.zip`
- `lifeline-assets-real-estate-vX.Y.Z.zip` when images exist

Each release pack must contain `manifest.json`, `LICENSE` or `LICENSES/`, `ATTRIBUTION.md`, `SHA256SUMS`, previews and only optimized runtime files. Publish the pack checksum in the release notes and in the repository manifest index.

### Archive outside runtime

Keep source sheets, rejected candidates, generation intermediates and large contact sheets in a maintainer archive or a clearly named source release. They are provenance/QC material, not game downloads.

## Migration order

1. Normalize manifests, hashes and licenses; merge that metadata first.
2. Add validators for missing files, duplicate IDs/hashes, dimensions, license fields and adult-only restrictions.
3. Publish a small sample pack and verify import/export.
4. Publish identity/background packs, then live-action/scene packs, then Shopping.
5. Produce and QC real-estate images before creating its pack.
6. Point the game loader at versioned manifests and lazy-load by identity, scene, product or property ID.

## Acceptance checks

- Every shipped file exists, matches byte size and full SHA-256, and has one stable ID.
- No duplicate runtime hash unless the manifest explicitly marks an intentional alias.
- Every shipped asset has author, source, license and attribution fields.
- Adult-only assets cannot be assigned to characters under 18.
- A clean clone can build with sample fixtures; full assets install from LFS or a pinned release pack.
- Import rejects path traversal, symlinks, zip bombs, script/HTML payloads, fake MIME types and EXIF GPS.
