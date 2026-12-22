// Sinh placeholder 1x1 cho asset còn thiếu theo manifest, để CI
// typecheck/build được trước khi binary asset được upload (chờ chốt
// giấy phép dự án). Không ghi đè file thật đã có.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(ROOT, "assets/manifest.json"), "utf8"));
// WebP 1x1 trong suốt; dùng cho mọi đuôi ảnh (trình duyệt sniff nội dung,
// Vite chỉ cần file tồn tại để bundle).
const WEBP_1PX = Buffer.from("UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=", "base64");
let made = 0;
for (const f of manifest.files) {
  const abs = join(ROOT, f.path);
  if (existsSync(abs)) continue;
  mkdirSync(dirname(abs), { recursive: true });
  const isImage = /\.(webp|png|jpg|jpeg)$/.test(f.path);
  writeFileSync(abs, isImage ? WEBP_1PX : Buffer.alloc(0));
  made += 1;
}
console.log(`placeholder: created ${made}, already present ${manifest.totalFiles - made}`);
