# Một Đời / Lifeline

**Một Đời** (English: **Lifeline**) is an open-source life simulation game inspired by the structure of modern life-sim games, with original characters, writing, interface and assets.

> Sống trọn một kiếp người, theo cách của bạn.

## Vision

- Start as a newborn or at a custom age from 0 to 49.
- Grow through childhood, education, work, relationships, family, aging and legacy.
- Explore real-world countries, regions, cities, ports and remote islands.
- Meet persistent NPCs with careers, assets, families, memories and boundaries.
- Build a life through choices with trade-offs, not perfect answers.
- Use beautiful painted semi-realistic 2D characters and backgrounds.
- Play in 2D by default. A trial 3D character and apartment are optional.
- Support community asset packs through documented import/export formats.

## Repository status

This repository is being populated gradually through reviewed pull requests:

1. Project bootstrap and contribution rules.
2. Game design and systems documentation.
3. Source code export and build tooling.
4. Asset manifests, licenses and selected runtime assets.
5. Community asset-pack schemas and validators.

Large binary asset libraries will not be dumped into Git history without a storage and licensing plan. Asset packs must include author, source, license, hash and attribution metadata.

## Names

- Vietnamese title: **Một Đời**
- English title: **Lifeline**
- Repository: `lifeline-simulator`

Trademark clearance for the English title is still required before commercial release.

## Chạy dev / Development

```bash
pnpm install --frozen-lockfile
pnpm run assets:placeholder   # chỉ khi chưa có binary asset thật
pnpm run dev                  # hoặc: pnpm run build && pnpm run preview
pnpm run typecheck && pnpm run test && pnpm run assets:validate
```

Save cá nhân nằm trong IndexedDB của trình duyệt (export/import file
trong game); không cần backend. Chi tiết export, giấy phép asset và
ghi công nguồn: `docs/EXPORT.md`, `docs/ATTRIBUTION.md`,
`assets/manifest.json`.


## License

- Source code and build tooling: [MIT](LICENSE).
- Original artwork, music and narrative content:
  [CC BY-NC-SA 4.0](LICENSE-ART.md), unless stated otherwise.
- Project names/logos are not licensed for trademark use.
- Third-party material keeps its own license; see [NOTICE.md](NOTICE.md) and
  [docs/ATTRIBUTION.md](docs/ATTRIBUTION.md).
