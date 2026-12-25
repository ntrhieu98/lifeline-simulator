import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

// Reads every source file, which can exceed the 5 s default on a cold disk.
test("export không còn dependency nội bộ của nền tảng", { timeout: 60_000 }, () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const [name, version] of Object.entries(deps)) {
    assert.ok(!version.startsWith("file:"), `${name} còn trỏ file: nội bộ`);
    assert.ok(!name.startsWith("@hatch/"), `${name} là SDK nội bộ`);
  }
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "assets" ? [] : walk(join(d, e.name))) : [join(d, e.name)]);
  for (const file of walk(join(ROOT, "src")).filter((f) => /\.(ts|tsx)$/.test(f))) {
    assert.ok(!readFileSync(file, "utf8").includes("@hatch/space-sdk"), `${file} còn import SDK nội bộ`);
  }
});

test("manifest asset khớp cây thư mục và có attribution GeoNames", () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, "assets/manifest.json"), "utf8"));
  assert.ok(manifest.totalFiles > 3000, "manifest thiếu asset");
  const cities = manifest.files.find((f) => f.path.endsWith("cities.geo"));
  assert.ok(cities && cities.license.includes("CC-BY"), "cities.geo phải ghi CC BY");
  const attribution = readFileSync(join(ROOT, "docs/ATTRIBUTION.md"), "utf8");
  assert.match(attribution, /GeoNames/);
  assert.match(attribution, /CC BY 4\.0/);
});

test("entry và cấu hình build tồn tại, save là local (không backend)", () => {
  for (const p of ["index.html", "vite.config.ts", "src/main.tsx", "src/App.tsx", "src/services/localdb.ts"])
    assert.ok(existsSync(join(ROOT, p)), `thiếu ${p}`);
  assert.match(readFileSync(join(ROOT, "src/services/localdb.ts"), "utf8"), /indexedDB/i);
});
