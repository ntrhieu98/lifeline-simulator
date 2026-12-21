# Assets

This directory is the entry point for **Một Đời / Lifeline** runtime assets and community asset packs.

Large production libraries are migrated gradually. Do not dump source sheets, rejected candidates or hundreds of megabytes of images into normal Git history.

## Current inventory

See [`../docs/ASSET_INVENTORY.md`](../docs/ASSET_INVENTORY.md) for verified counts, sizes, manifest/hash coverage, license gaps and the storage plan.

Verified production libraries include:

- 530 allowlisted painted identities with full-body, portrait and cutout files.
- 1 age-progression identity with 16 milestones from 0 to 100+.
- 360 avatar backgrounds with thumbnails.
- 38 painted sticker layers and 8 recipes.
- 36 live-action scenes and 64 live-action poses.
- 10 multi-variant 2D scene backgrounds and 48 context images.
- 713 Shopping product images and 64 hero upgrades.
- Real-estate catalog design targeting 600 variants; no standalone property image library has been verified yet.

## Planned layout

```text
assets/
  manifests/       normalized JSON/CSV indexes and checksums
  samples/         tiny fixtures for tests and contributor examples
  runtime/         optional Git LFS subset required for local builds
  packs/           pack metadata; large ZIPs belong in GitHub Releases
```

## Rules for contributors

- Final character art must be painted semi-realistic, sharp, cute/beautiful and distinctive. Flat placeholder art is not final character art.
- Only allowlisted painted identities may be used as main character/NPC faces.
- Every file needs a stable ID, full SHA-256, author, source, license and attribution entry.
- Adult-only assets must be marked and must never be assigned to characters under 18.
- No readable logos, watermarks, personal data, EXIF GPS or assets without redistribution rights.
- Community packs must include `manifest.json`, license/attribution files, `SHA256SUMS` and previews.

## Storage

- Normal Git: code, docs, schemas, manifests, validators and small samples.
- Git LFS: only the pinned runtime subset needed for reproducible builds, after quota/billing is confirmed.
- GitHub Releases: versioned identity, background, live-action, Shopping and future real-estate packs.
- Maintainer archive: source sheets, rejected candidates and generation intermediates.
