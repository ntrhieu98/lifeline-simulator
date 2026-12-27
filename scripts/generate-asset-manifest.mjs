// Sinh assets/manifest.json: mọi file runtime trong src/assets kèm
// kích thước, SHA-256, nhóm và trạng thái giấy phép/provenance.
// Chạy lại sau mỗi lần thêm/thay asset: pnpm run assets:manifest
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const ASSETS = join(ROOT, "src/assets");

// Provenance theo nhóm thư mục (chi tiết: docs/ATTRIBUTION.md).
// "project" = tạo cho dự án này (AI-generated/procedural, nguyên bản);
// giấy phép phát hành của dự án chưa chốt nên binary chưa upload cho tới
// khi maintainer quyết định — manifest là hồ sơ để quyết định đó.
const FLUX = { origin: "AI-generated for this project with FLUX.2 [klein]", license: "CC-BY-NC-SA-4.0 (see LICENSE-ART.md)" };
const PROVENANCE = {
  bgm: { origin: "original loops composed for this project", license: "CC0-1.0 (see src/assets/bgm/LICENSE-BGM.md)" },
  generated: FLUX,
  painted: FLUX,
  ages: FLUX,
  models: { origin: "MakeHuman base mesh and targets (CC0-1.0); hair, clothes, materials and motion made for this project", license: "CC-BY-NC-SA-4.0 (see LICENSE-ART.md)" },
  "cities.geo": { origin: "GeoNames cities500 + countryInfo + admin1Codes", license: "CC-BY-4.0 (attribution in docs/ATTRIBUTION.md)" },
  "earth.jpg": { origin: "NASA Blue Marble via three-globe example assets, resized 2048x1024", license: "NASA public domain imagery; verify before redistribution" },
};
const fallback = { origin: "AI-generated / procedural artwork created for this project", license: "project license pending maintainer decision" };

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
}

const files = walk(ASSETS).sort().map((abs) => {
  const rel = relative(ASSETS, abs);
  const group = rel.includes("/") ? rel.split("/")[0] : rel;
  const meta = PROVENANCE[rel] ?? PROVENANCE[group] ?? fallback;
  const bytes = readFileSync(abs);
  return {
    path: `src/assets/${rel}`,
    group,
    bytes: statSync(abs).size,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    origin: meta.origin,
    license: meta.license,
  };
});

const groups = {};
for (const f of files) {
  groups[f.group] ??= { files: 0, bytes: 0 };
  groups[f.group].files += 1;
  groups[f.group].bytes += f.bytes;
}

mkdirSync(join(ROOT, "assets"), { recursive: true });
writeFileSync(join(ROOT, "assets/manifest.json"), JSON.stringify({
  generatedBy: "scripts/generate-asset-manifest.mjs",
  totalFiles: files.length,
  totalBytes: files.reduce((a, f) => a + f.bytes, 0),
  groups,
  files,
}, null, 1) + "\n");
console.log(`manifest: ${files.length} files, ${(files.reduce((a, f) => a + f.bytes, 0) / 1048576).toFixed(1)} MiB`);
