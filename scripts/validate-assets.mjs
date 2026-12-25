// Kiểm tra src/assets khớp assets/manifest.json (thiếu file, sai hash,
// file thừa chưa vào manifest). --allow-missing: chỉ cảnh báo file thiếu
// (dùng khi binary chưa upload, placeholder đã sinh thay thế).
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const allowMissing = process.argv.includes("--allow-missing");
const manifest = JSON.parse(readFileSync(join(ROOT, "assets/manifest.json"), "utf8"));
const known = new Map(manifest.files.map((f) => [f.path, f]));
let missing = 0, mismatch = 0;

for (const f of manifest.files) {
  const abs = join(ROOT, f.path);
  if (!existsSync(abs)) { missing += 1; if (!allowMissing) console.error(`MISSING ${f.path}`); continue; }
  const hash = createHash("sha256").update(readFileSync(abs)).digest("hex");
  if (hash !== f.sha256) { mismatch += 1; console.error(`HASH MISMATCH ${f.path}`); }
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
}
const extra = (existsSync(join(ROOT, "src/assets")) ? walk(join(ROOT, "src/assets")) : [])
  .map((abs) => `src/assets/${relative(join(ROOT, "src/assets"), abs)}`)
  .filter((p) => !known.has(p));
for (const p of extra) console.error(`NOT IN MANIFEST ${p} (run pnpm run assets:manifest)`);

console.log(`validate: ${manifest.totalFiles} in manifest, ${missing} missing, ${mismatch} hash mismatch, ${extra.length} extra`);
process.exit((missing && !allowMissing) || mismatch || extra.length ? 1 : 0);
