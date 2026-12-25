# Export status — source game thật (2026-12-22)

Bản export này là source maintainable của game (không phải bundle
minified), dựng từ artifact gốc và build độc lập bằng Vite.

## Đã export

- `src/` — toàn bộ TypeScript/React của game (73 file mã + asset runtime
  theo allowlist bên dưới). Save cá nhân 100% IndexedDB
  (`src/services/localdb.ts`) + export/import file; **không backend**, nên
  `server/` + Drizzle của artifact gốc bị loại khỏi export.
- `package.json` + `pnpm-lock.yaml` công khai, `vite.config.ts`,
  `tsconfig.json`, `index.html`.
- `scripts/` — sinh/kiểm tra manifest asset, sinh placeholder.
- `tests/` — smoke test (không dependency nội bộ, manifest/attribution,
  entry + save local).
- `assets/manifest.json` — 3.226 file / 198,1 MiB, SHA-256 từng file.

## Dependency đã thay

| Gốc (nội bộ) | Export (công khai) |
| --- | --- |
| `@hatch/space-sdk` (`spaceQueryClient`) | `QueryClient` tự tạo trong `src/main.tsx` |
| `@hatch/space-sdk/fields` macro (giới hạn input) | `maxLength` ghi thẳng trong `src/features/timeline/Saves.tsx` (160/400, khớp schema cũ) |
| `src/api.ts` (action client server) | Đã bỏ — không còn nơi nào import; save đi qua `localdb.ts` |
| `three`, `@types/three`, `lucide-react` dạng `file:` tarball nội bộ | npm công khai cùng version (0.180.0 / 0.544.0) |
| Build bằng SDK nội bộ | Vite 6 + `@vitejs/plugin-react` + `@tailwindcss/vite`; `VITE_BASE` cho GitHub Pages |

## Asset: allowlist và phần chưa upload

- Đưa vào staging local: mọi asset runtime được code tham chiếu
  (kiểm chứng tự động: 3.225/3.226 file được import; 2 file còn lại là
  LICENSE/manifest của BGM). Không file nào bị tham chiếu mà thiếu.
- **Loại khỏi export**: `assets/models/*.glb` (Rocketbox 25 MB, 3D đang
  tắt, không code nào import), `assets/outfit-raw/` (bản thô chưa dùng),
  JSON metadata sinh ảnh tạm, save cá nhân, file tạm/contact sheet.
- **Chưa upload binary lên GitHub**: tranh AI-generated của dự án chờ
  maintainer chốt giấy phép phát hành (không tự chọn thay). Manifest +
  validator + placeholder đã sẵn để CI xanh trước khi binary vào repo;
  GeoNames CC BY 4.0 đã ghi công trong `docs/ATTRIBUTION.md` và
  `cities.geo` chỉ ship kèm attribution đó.
- `cities.geo` 13,8 MB là file lớn nhất (dưới giới hạn 100 MB/file của
  GitHub); cân nhắc Git LFS hoặc tách dữ liệu khi repo lớn dần.

## Kiểm chứng (chạy thật, 2026-12-22)

Lệnh và kết quả ghi trong PR description của PR source; tóm tắt:
`bun install --frozen-lockfile`, `bun run typecheck`, `bun run test`,
`bun run assets:validate`, `bun run build`, `bun run preview` +
kiểm tra UI desktop/mobile.

## Nhóm PR đề xuất (theo thứ tự)

1. **PR source/build** — `package.json`, `pnpm-lock.yaml`,
   `pnpm-workspace.yaml`, `vite.config.ts`,
   `tsconfig.json`, `index.html`, `src/` (trừ `src/assets/**` binary),
   `scripts/`, `tests/`, `.gitignore`. CI chạy placeholder + typecheck
   + test + build.
2. **PR asset manifest/validator** — `assets/manifest.json`,
   `docs/ATTRIBUTION.md` (scripts đã ở PR 1).
3. **PR docs** — `docs/EXPORT.md` + cập nhật README (hướng dẫn chạy dev).
4. **PR CI workflow** — `.github/workflows/ci.yml` (chuẩn bị local;
   push cần quyền Workflows của GitHub App).
5. **PR binary asset** (chia nhỏ theo nhóm thư mục: painted, outfit,
   photo, hero, còn lại) — **chỉ sau khi maintainer chốt giấy phép**;
   kèm NOTICE/license theo quyết định đó.
6. **PR Pages deploy** — cập nhật `deploy-pages.yml` build bằng Vite
   (`VITE_BASE=/lifeline-simulator/`) sau khi Pages Source = GitHub
   Actions.
