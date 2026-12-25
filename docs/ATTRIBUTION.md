# Attribution / Ghi công nguồn

Mọi asset runtime được liệt kê trong `assets/manifest.json` (đường dẫn,
kích thước, SHA-256, nguồn gốc, giấy phép). Kiểm tra bằng
`pnpm run assets:validate`.

## Dữ liệu bên thứ ba

- **GeoNames** — `src/assets/cities.geo` (237.873 địa danh từ
  cities500 + countryInfo + admin1Codes) và một phần
  `src/data/geo/geoCountries.ts` (dân số) dùng dữ liệu của
  [GeoNames](https://www.geonames.org/) theo giấy phép
  **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).
  Nguồn tải: https://download.geonames.org/export/dump/cities500.zip
- **mledoze/countries** — hồ sơ 250 quốc gia/lãnh thổ trong
  `src/data/geo/geoCountries.ts` từ https://github.com/mledoze/countries
  (ODbL; kiểm tra lại điều khoản trước khi phát hành thương mại).
- **World Bank** — GDP PPP/bình quân đầu người (NY.GDP.PCAP.PP.CD)
  qua API công khai, snapshot 2026-12-21, trong `src/data/geo/geoCountries.ts`.
- **Exchange rates** — snapshot từ https://open.er-api.com/v6/latest/USD
  ngày 2026-12-21, trong `src/data/geo/geoCountries.ts`.
- **NASA Blue Marble** — `src/assets/earth.jpg` (texture địa cầu,
  resize 2048×1024) từ ảnh NASA Blue Marble qua three-globe example
  assets. Ảnh NASA thuộc public domain; xác nhận lại trước khi
  redistributate kèm giấy phép dự án.

## Asset của dự án

- **Nhạc nền** — 16 loop nguyên bản sáng tác cho dự án, **CC0-1.0**
  (`src/assets/bgm/LICENSE-BGM.md` + `manifest.json` cùng thư mục).
- **Tranh 2D painted / photo / outfit / hero / scene / sticker…** —
  artwork AI-generated và procedural tạo riêng cho dự án này, nguyên
  bản, không sao chép nhân vật/thương hiệu của bên thứ ba. Giấy phép
  phát hành của dự án là **CC BY-NC-SA 4.0** (`LICENSE-ART.md`) trừ khi
  manifest ghi khác; các binary này chưa upload lên GitHub trong lúc chờ
  đóng gói/storage plan, `assets/manifest.json` là hồ sơ đầy đủ để
  chốt quyết định, và `pnpm run assets:placeholder` sinh placeholder
  1×1 để CI build được trong lúc chờ.
- **Microsoft Rocketbox** (MIT, © 2020 Microsoft) — model GLB 3D
  **không** nằm trong bản export này (3D đang tắt chờ chốt công nghệ).
  Nếu bật lại, kèm nguyên văn giấy phép MIT của Rocketbox.

## Thư viện mã nguồn mở

React, three.js, lucide-react, TanStack Query, Vite, Tailwind CSS —
giấy phép MIT/ISC theo từng package trong `package.json`/lockfile.
Font Be Vietnam Pro tải từ Google Fonts lúc runtime (OFL).
