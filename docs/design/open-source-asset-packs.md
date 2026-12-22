# Một Đời — Save / Import / Export Asset Pack Open-Source

> Trạng thái: đặc tả triển khai và nghiệm thu. Không sửa artifact trong nhiệm vụ này.
>
> Mục tiêu: người chơi lưu/chia sẻ nhân vật và asset; cộng đồng đóng góp avatar, background, sản phẩm, tạo hình, scene/live-action pose một cách an toàn, có giấy phép rõ, kiểm duyệt được và không làm hỏng save cũ.

## 1. Quyết định chốt

1. **3D disable cứng, chờ chốt công nghệ.** Pack không được kích hoạt WebGL/GLB/model 3D. Trường 3D chỉ được lưu dạng metadata `disabled_future` để tương thích tương lai; runtime 2D bỏ qua an toàn.
2. **2D là chuẩn hiện hành.** Avatar/background/sản phẩm/scene dùng ảnh 2D painted semi-realistic, cute/xinh/có nét, không flat/icon/chữ cái.
3. **Nhiều hơn 120 background** và nhiều avatar/tạo hình để user chọn ngay lúc tạo nhân vật; thư viện lõi phải mở rộng được bằng pack cộng đồng.
4. **Save và asset tách lớp.** Save chỉ lưu ID, seed, version, hash và lựa chọn; không nhúng base64 ảnh lớn vào save thường. Export đầy đủ mới đóng gói asset cần thiết.
5. **Open-source không đồng nghĩa mọi file đều tự do.** Mỗi asset phải có license, nguồn, tác giả, quyền thương mại/phân phối lại và trạng thái AI-generated rõ ràng.
6. **Không tin file nhập.** Mọi `.zip/.lifechar/.lifepack` đều qua kiểm tra cấu trúc, dung lượng, hash, MIME thật, giải nén an toàn, quét metadata và sandbox preview trước khi cài.
7. **Không thực thi code từ pack.** Pack chỉ chứa dữ liệu khai báo và media; cấm script, HTML, executable, macro, shader tùy ý, URL tự tải và khóa API.
8. **18+ mặc định trong game**, không option/opt-in, nhưng chỉ người lớn từ 18 tuổi và đồng thuận; asset pack không được chứa nội dung khiêu dâm explicit, trẻ vị thành niên trong ngữ cảnh tình dục, hoặc nội dung không đồng thuận.
9. **Tương thích ngược là bắt buộc.** Pack/save cũ thiếu asset phải mở được bằng fallback painted A/background lung linh, không nền trắng trống, không mất nhân vật/tiền/quan hệ/lịch sử.
10. **Deterministic.** Cùng seed + pack version + lựa chọn phải cho cùng avatar/background/kết quả; import/export không reroll quan hệ, thụ thai, casino, tuyển dụng hay random NPC.

## 2. Các loại file

### 2.1 `.lifechar` — nhân vật

Chứa một nhân vật có thể chia sẻ/import vào cuộc đời mới hoặc thư viện nhân vật.

Gồm:

- hồ sơ nhân vật, tuổi bắt đầu 0–49, gene/seed;
- identity avatar đã chọn, portrait/full-body/cutout nếu đóng gói đầy đủ;
- background profile đã chọn;
- trang phục/tạo hình/phụ kiện;
- tính cách, sở thích, kỹ năng, học vấn/nghề khởi đầu tùy chế độ;
- lịch sử tóm tắt tùy chọn;
- thumbnail;
- manifest, license, hash, version.

Không mặc định chứa:

- toàn bộ save cuộc đời;
- dữ liệu tài khoản, email, token, vị trí thật;
- ảnh gốc người thật nếu chưa có consent riêng;
- quan hệ riêng tư đầy đủ, trừ khi user chọn export nâng cao và xác nhận.

### 2.2 `.lifepack` — gói nội dung

Chứa một hoặc nhiều loại asset:

- avatar identity/portrait/full-body/cutout;
- background profile/scene;
- sản phẩm Shopping;
- bất động sản/nhà cửa/tài sản;
- trang phục/tạo hình/phụ kiện;
- địa điểm/scene/live-action pose/FX overlay;
- NPC template/nghề/gia đình mẫu;
- storylet/dialogue khai báo nếu schema cho phép;
- icon/UI ornament không thay thế ảnh sản phẩm chính.

Mỗi pack có một `pack_id` ổn định, version SemVer, dependency và compatibility range.

### 2.3 `.zip` — đóng gói trao đổi

`.zip` là container vận chuyển chung. Bên trong vẫn phải có `manifest.json` hợp lệ và một `package_type` rõ:

- `character`;
- `asset_pack`;
- `save_bundle`;
- `creator_source`.

Game không cài một zip tùy ý chỉ vì có ảnh. Zip không manifest bị đưa vào **Import Wizard** để user tự phân loại, tạo manifest nháp và kiểm tra; không tự xuất bản.

### 2.4 Save bundle

Save thường nằm trong IndexedDB. Export save tạo `.zip` hoặc `.lifepack` loại `save_bundle`, gồm:

- `save.json`;
- checkpoint/timeline branch đã chọn;
- danh sách pack dependency;
- asset tùy chỉnh thật sự cần thiết nếu user chọn “đóng gói đầy đủ”;
- thumbnail và tóm tắt cuộc đời;
- checksum toàn gói.

Có hai mức:

| Mức | Nội dung | Khi dùng |
|---|---|---|
| Nhẹ | Save + ID/hash/version của asset | Chia sẻ nhanh, máy đích đã có pack |
| Đầy đủ | Save + asset tùy chỉnh/đang dùng | Chuyển máy, lưu trữ lâu dài |

## 3. Cấu trúc thư mục chuẩn

```text
pack-root/
  manifest.json
  README.md
  LICENSES/
    LICENSE.txt
    ATTRIBUTION.md
    SOURCES.json
  thumbnails/
    cover.webp
    preview-001.webp
  assets/
    avatars/
      <identity_id>/
        portrait.webp
        full-body.webp
        cutout.webp
        metadata.json
    backgrounds/
      profile/
      scenes/
    products/
    real-estate/
    outfits/
    scenes/
    live-action/
    npcs/
  data/
    catalog.json
    characters.json
    scenes.json
  checksums.sha256
```

Quy tắc:

- Đường dẫn dùng ASCII, chữ thường, dấu gạch nối; không khoảng trắng.
- Không file ẩn, symlink, hard link, device file, FIFO.
- Không lồng zip trong zip, trừ save bundle đã khai báo và vẫn phải quét đệ quy có giới hạn.
- Không file trùng đường dẫn sau chuẩn hóa Unicode/case-fold.
- Mỗi asset có đúng một bản canonical; thumbnail/portrait/crop là biến thể khai báo, không đếm thành identity mới.

## 4. Manifest schema

### 4.1 Manifest cấp pack

```json
{
  "schema": "mot-doi.asset-pack",
  "schema_version": "1.0.0",
  "package_type": "asset_pack",
  "pack_id": "community.vn-ao-dai-backgrounds",
  "name": "Áo dài và hoa sen Việt Nam",
  "version": "1.2.0",
  "game_compatibility": {
    "min": "0.9.0",
    "max_exclusive": "2.0.0",
    "renderer": "2d",
    "requires_3d": false
  },
  "authors": [
    {
      "name": "Tên hiển thị",
      "role": "artist",
      "url": "https://example.invalid/author"
    }
  ],
  "license": {
    "spdx": "CC-BY-4.0",
    "file": "LICENSES/LICENSE.txt",
    "commercial_use": true,
    "redistribution": true,
    "derivatives": true,
    "attribution_required": true
  },
  "content_rating": {
    "minimum_age": 0,
    "adult_themes": false,
    "explicit_sexual_content": false
  },
  "dependencies": [],
  "assets": [],
  "created_at": "2026-12-22T00:00:00+07:00",
  "updated_at": "2026-12-22T00:00:00+07:00",
  "checksums_file": "checksums.sha256"
}
```

### 4.2 Asset entry

```json
{
  "asset_id": "bg.profile.lotus-rose.001",
  "kind": "background_profile",
  "path": "assets/backgrounds/profile/lotus-rose-001.webp",
  "sha256": "<64 hex>",
  "bytes": 43812,
  "media_type": "image/webp",
  "width": 768,
  "height": 1024,
  "alpha": false,
  "tags": ["vietnam", "lotus", "rose", "sparkle"],
  "culture_regions": ["vietnam", "southeast-asia"],
  "age_bands": ["adult", "senior"],
  "gender_presentation": ["female", "neutral"],
  "palette": ["rose", "cream", "gold"],
  "safe_zone": {
    "face": {"x": 0.34, "y": 0.035, "width": 0.32, "height": 0.30}
  },
  "source": {
    "origin": "ai_generated",
    "tool": "Tên công cụ/model nếu biết",
    "prompt_summary": "Tóm tắt không chứa dữ liệu riêng tư",
    "reference_rights": "owned_or_licensed",
    "human_edited": true
  },
  "license": {
    "spdx": "CC-BY-4.0",
    "attribution": "Tên tác giả"
  },
  "quality": {
    "tier": "A",
    "review_status": "approved",
    "reviewer": "community-reviewer-id"
  }
}
```

### 4.3 Trường bắt buộc theo loại

| Loại | Trường riêng bắt buộc |
|---|---|
| Avatar identity | `identity_id`, seed/gene, giới trình bày, dải tuổi, vùng văn hóa, portrait/full-body/cutout, anchor mặt/chân |
| Avatar tiến hóa | identity gốc, mốc tuổi, gene ổn định, mốc gần nhất không vượt tuổi |
| Background profile | palette, họa tiết, face safe-zone, context, season/event |
| Background scene | địa điểm, buổi/thời tiết, actor slots, UI safe-zone, parallax layers |
| Sản phẩm | SKU, hãng/dòng/phiên bản nếu có thật, giá tham chiếu, thông số, công dụng, tặng quà, nguồn/ngày kiểm tra |
| Bất động sản | loại tài sản, diện tích, phòng, pháp lý mô phỏng, dòng tiền/chi phí, gallery/mặt bằng |
| Trang phục | archetype, silhouette, palette, chất liệu, dải tuổi, layer/anchor |
| Live-action | beats, pose slots, camera, FX, skip behavior, outcome seed policy |
| NPC template | nghề, tuổi, thu nhập, tài sản/nợ, gia đình, tính cách, ranh giới, lịch sống |
| Nhân vật | tuổi bắt đầu, gene, identity, background, outfit, trait, thumbnail |

## 5. Định danh, version và hash

### 5.1 ID

- `pack_id`: reverse-domain hoặc namespace cộng đồng, ví dụ `community.author.pack-name`.
- `asset_id`: ổn định vĩnh viễn trong pack; đổi nội dung đáng kể phải tăng version và ghi `replaces`.
- `identity_id`: một người/nhân vật duy nhất; portrait/full-body/cutout cùng identity không tính là ba nhân vật.
- Không dùng tên file làm ID duy nhất.
- Không tái sử dụng ID đã xóa cho asset khác; dùng `deprecated`/`tombstone`.

### 5.2 Version

- Pack dùng SemVer `MAJOR.MINOR.PATCH`.
- Schema dùng SemVer riêng.
- Save ghi `schema_version`, `game_version`, `pack_versions` và `asset_hashes`.
- Minor chỉ thêm asset/tùy chọn tương thích.
- Major được phép đổi schema nhưng phải có migration hoặc thông báo không tương thích rõ.
- Không âm thầm thay ảnh dưới cùng ID/version; hash khác phải tăng ít nhất patch và hiện changelog.

### 5.3 Hash

- SHA-256 cho từng file và manifest canonical.
- `checksums.sha256` bao phủ mọi file trừ chính nó.
- Hash dùng để phát hiện hỏng/thay đổi, không thay thế chữ ký tác giả.
- Pack chính thức/cộng đồng nổi bật nên có chữ ký số tách rời; game hiển thị `verified`, `community`, `local/unverified`.
- Nếu hash không khớp: dừng cài, báo file lỗi, không tự sửa âm thầm.

## 6. License và nguồn gốc

### 6.1 License được chấp nhận cho thư viện cộng đồng

Ưu tiên:

- CC0-1.0;
- CC-BY-4.0;
- MIT/Apache-2.0 cho dữ liệu/code mẫu nếu có;
- license tùy chỉnh chỉ khi quyền sử dụng, sửa đổi và phân phối lại rõ bằng văn bản.

Không đưa vào thư viện chính thức:

- ảnh quảng cáo/logo thương hiệu không có quyền;
- ảnh người thật/celebrity/influencer không có consent/model release;
- asset game/phim/anime sao chép;
- “free download” không rõ license;
- AI-generated dựa trên ảnh tham chiếu không rõ quyền;
- nội dung có watermark của bên thứ ba.

### 6.2 Metadata nguồn

Mỗi asset ghi:

- `origin`: `original`, `ai_generated`, `licensed_stock`, `public_domain`, `community_remix`;
- tác giả/nguồn;
- URL nguồn nếu công khai;
- ngày tạo/kiểm tra;
- công cụ/model AI nếu biết;
- có chỉnh sửa thủ công hay không;
- quyền ảnh tham chiếu;
- attribution text;
- giới hạn thương mại/derivative.

### 6.3 Sản phẩm thật

- Tên hãng/model chỉ dùng mô tả nominative; không copy logo/ảnh quảng cáo.
- Ảnh AI vẽ lại phải ghi `ai_generated`, không tuyên bố là ảnh chụp chính hãng.
- Giá/thông số có nguồn và ngày kiểm tra; dữ liệu cũ phải gắn nhãn tham chiếu mô phỏng.
- Pack cộng đồng không được giả mạo chứng nhận chính hãng.

## 7. Kiểm tra an toàn file và ảnh

### 7.1 Giới hạn mặc định

| Hạng mục | Giới hạn đề xuất |
|---|---:|
| `.lifechar` | 25 MB nén, 60 MB giải nén |
| `.lifepack` cộng đồng | 250 MB nén, 600 MB giải nén |
| Save bundle đầy đủ | 500 MB nén, 1 GB giải nén |
| Số file | 5.000 |
| Độ sâu thư mục | 8 |
| Một ảnh | 12 MB, tối đa 4096×4096 |
| Tỷ lệ nén | chặn zip bomb theo tổng giải nén và ratio bất thường |
| JSON | tối đa 10 MB/file, độ sâu 32 |

Giới hạn có thể tăng cho pack chính thức đã ký, nhưng UI phải báo dung lượng trước khi tải/cài.

### 7.2 Kiểm tra container

1. Đọc magic bytes, không tin đuôi file.
2. Liệt kê entry trước khi giải nén.
3. Chặn path traversal `../`, đường dẫn tuyệt đối, drive letter, NUL byte.
4. Chặn symlink/hard link/device/FIFO.
5. Chặn entry trùng sau chuẩn hóa.
6. Giới hạn tổng giải nén trước khi ghi.
7. Giải nén vào thư mục tạm cách ly.
8. Quét extension và MIME thật.
9. Cấm executable/script/HTML/SVG có script/foreignObject/event handler.
10. Chỉ sau khi toàn bộ kiểm tra đạt mới chuyển vào thư viện.

### 7.3 Kiểm tra ảnh

- Định dạng runtime: WebP ưu tiên; PNG cho alpha nguồn; JPEG chỉ ảnh chụp/gallery; AVIF tùy hỗ trợ.
- SVG chỉ cho ornament/UI đã sanitize; không dùng SVG flat làm mặt avatar/sản phẩm chính.
- Kiểm tra decode thật, kích thước, alpha, color profile, frame count.
- Chặn ảnh đa frame bất ngờ, metadata EXIF vị trí, comment chứa script/URL độc.
- Re-encode bản runtime để loại metadata không cần thiết, giữ bản gốc trong creator source nếu license yêu cầu.
- Kiểm tra ảnh vỡ, một màu, nền trắng trống, crop mất đầu/chân, watermark/logo đọc được.
- Perceptual hash để phát hiện trùng/gần trùng; recolor/crop/thumbnail không tính asset mới.
- Avatar phải có face anchor; cutout alpha sạch, không viền trắng/halo nặng.
- Background profile phải có face safe-zone; scene phải có actor/UI safe-zone.

### 7.4 Kiểm tra dữ liệu

- JSON Schema validation, enum/range/type chặt.
- Chuỗi có giới hạn độ dài; HTML/Markdown được sanitize.
- URL chỉ `https`, không tự fetch khi import; hiển thị domain trước khi user mở.
- Không token, password, cookie, API key, email riêng tư, tọa độ thật.
- Số tiền/điểm/quota nằm trong khoảng cân bằng; pack không tự cho tiền/điểm vô hạn trong save chính thức.
- Storylet/dialogue không chứa chỉ thị hệ thống, code, prompt injection hoặc yêu cầu bỏ qua đồng thuận/tuổi.
- Nội dung 18+ chỉ khai báo theme người lớn đồng thuận; explicit bị từ chối khỏi thư viện chính thức.

## 8. Luồng import

### 8.1 Import Wizard

1. User chọn file hoặc kéo-thả.
2. Game đọc metadata container, chưa cài.
3. Hiển thị:
   - tên, tác giả, version, dung lượng;
   - loại pack và số asset theo nhóm;
   - license/attribution;
   - dependency và xung đột ID/version;
   - content rating;
   - trạng thái verified/community/local;
   - cảnh báo file/ảnh/license.
4. Preview trong sandbox:
   - avatar trên background;
   - background desktop/mobile;
   - sản phẩm/bất động sản gallery;
   - scene/live-action beats;
   - nhân vật ở các mốc tuổi.
5. User chọn:
   - cài vào thư viện;
   - chỉ dùng cho nhân vật/cuộc đời hiện tại;
   - import nhân vật mới;
   - hủy.
6. Cài nguyên tử: ghi tạm → verify hash → đăng ký catalog → kích hoạt.
7. Nếu lỗi giữa chừng, rollback về trạng thái trước.

### 8.2 Xung đột

- Cùng `pack_id` version cũ hơn: hỏi giữ bản hiện tại hoặc hạ cấp có cảnh báo save.
- Cùng ID nhưng hash khác ở cùng version: chặn, coi là pack bị sửa.
- Asset ID trùng giữa pack khác: namespace theo `pack_id + asset_id`, không ghi đè.
- Dependency thiếu: cho cài dạng disabled và liệt kê pack cần bổ sung; không tự tải từ URL lạ.
- Save đang dùng asset bị gỡ: giữ bản cache cần thiết hoặc fallback có mapping, không xóa nhân vật.

## 9. Luồng export

### 9.1 Export nhân vật

Wizard hỏi:

- tên hiển thị và mô tả;
- đóng gói nhẹ hay đầy đủ;
- gồm background/outfit hiện tại không;
- gồm lịch sử/tính cách/kỹ năng không;
- loại bỏ quan hệ riêng tư/dữ liệu nhạy cảm;
- license cho phần user tự tạo;
- attribution asset bên thứ ba tự động đính kèm.

Kết quả `.lifechar` có thumbnail, manifest, hash và README.

### 9.2 Export asset pack

Creator chọn asset trong thư viện, game:

- kiểm tra quyền phân phối lại từng asset;
- chặn asset `local_only` hoặc license không cho redistribution;
- tạo manifest/catalog/checksum;
- nén WebP runtime và thumbnail;
- tạo `ATTRIBUTION.md`;
- chạy QC trước khi xuất;
- báo asset thiếu license/ảnh lỗi/trùng.

### 9.3 Export save

- Chọn slot/checkpoint/branch.
- Nhẹ hoặc đầy đủ.
- Hiển thị dependency và dung lượng ước tính.
- Không xuất token/tài khoản/cài đặt riêng tư.
- Sau export, tự import thử vào sandbox để verify file đọc lại được.

## 10. Thư viện chọn avatar/background/tạo hình

### 10.1 Lúc tạo nhân vật

Màn hình tạo nhân vật phải cho user chọn trực tiếp:

- random nhân vật;
- chọn identity avatar từ thư viện;
- lọc giới trình bày, dải tuổi, vùng văn hóa, phong cách, nghề, palette;
- preview portrait/full-body/cutout;
- chọn background lung linh họa tiết, không nền trắng;
- chọn outfit/tạo hình/phụ kiện;
- xem tiến hóa tuổi 0→100+;
- nhập tuổi bắt đầu 0–49;
- lưu preset `.lifechar`;
- import nhân vật/pack ngay tại màn hình tạo.

### 10.2 Quy mô thư viện lõi

Mục tiêu tối thiểu trước khi mở cộng đồng:

- **>120 background profile**, mở rộng theo họ họa tiết/palette/văn hóa/mùa/sự kiện;
- background scene riêng cho nhà, trường, công ty, cafe, gym, bệnh viện, casino, sân bay, hôn lễ, phòng ngủ và địa điểm khác;
- **530+ avatar identity painted A** hiện có là nền; tiếp tục top-up các nhóm thiếu;
- outfit/tạo hình không trùng silhouette/palette y hệt;
- sản phẩm/bất động sản có ảnh riêng theo SKU/listing;
- live-action pose/scene nhiều kiểu tương tác, không một pose lặp mọi bối cảnh.

Không đếm recolor, crop, thumbnail, sheet chưa tách hoặc background chỉ đổi màu nhẹ để tuyên bố đạt số lượng.

### 10.3 Tìm kiếm và lọc

- Tìm không dấu, alias tiếng Việt/tiếng Anh.
- Lọc loại, tuổi, giới trình bày, vùng, nghề, palette, họa tiết, mùa, sự kiện, license, pack, chất lượng.
- Sắp xếp mới, phổ biến, A–Z, gần đây dùng, yêu thích.
- Virtualized grid, lazy-load thumbnail, không tải full-size toàn thư viện.
- Mỗi thẻ hiện preview thật, tên, pack, license ngắn và trạng thái đã cài.

## 11. Cộng đồng đóng góp và review/QC

### 11.1 Quy trình đóng góp

1. Contributor fork/template pack.
2. Tạo asset và manifest bằng Creator Kit.
3. Chạy validator cục bộ.
4. Gửi pull request hoặc upload vào hàng đợi review.
5. CI kiểm tra schema/hash/license/dung lượng/trùng/ảnh.
6. Reviewer xem trực quan contact sheet và preview trong game.
7. Sửa lỗi, tăng version, cập nhật changelog.
8. Merge/phát hành vào registry cộng đồng.
9. Game chỉ tải pack khi user chủ động chọn.

### 11.2 Creator Kit

Cung cấp:

- template thư mục;
- JSON Schema;
- validator CLI/web;
- công cụ tạo manifest/checksum;
- contact sheet generator;
- preview avatar/background/scene;
- hướng dẫn license/attribution;
- prompt/style guide painted semi-realistic;
- ví dụ pack mẫu nhỏ.

### 11.3 Tiêu chí QC trực quan

Avatar:

- cute/xinh/có nét, mặt/tóc/trang phục chi tiết;
- đúng tuổi/giới/vùng;
- không flat/procedural/B/C;
- crop không mất đầu/chân;
- cutout alpha sạch;
- trẻ em đúng tuổi, không trang điểm/pose người lớn.

Background:

- lung linh họa tiết, không nền trắng trống;
- face/UI safe-zone;
- không che mặt/trang phục;
- hợp layout desktop/mobile;
- scene có sàn/anchor cho avatar/NPC;
- biến thể sáng/chiều/tối/mưa nhất quán.

Sản phẩm/bất động sản:

- ảnh riêng, nhận diện dáng/màu/chất liệu;
- không logo/watermark copy;
- gallery/biến thể màu nếu khai báo;
- thông số/công dụng/giá/nguồn khớp;
- không dùng một ảnh sedan/phone/sofa/apartment cho mọi mẫu.

Live-action:

- nhiều pose/beat/camera/FX;
- tương tác chậm hoặc skip;
- outcome seed không reroll;
- reduced-motion;
- mobile hiệu năng đạt ngân sách.

### 11.4 Trạng thái review

- `draft`: chỉ local;
- `submitted`: chờ kiểm tra;
- `changes_requested`: cần sửa;
- `approved`: đạt QC;
- `featured`: nổi bật/chính thức chọn;
- `deprecated`: không khuyến nghị nhưng save cũ vẫn mở;
- `removed`: vi phạm license/an toàn, có tombstone và fallback.

### 11.5 Xử lý vi phạm

- Báo cáo bản quyền/nội dung từ user.
- Tạm ẩn pack khỏi registry khi có khiếu nại nghiêm trọng.
- Không xóa save người chơi; thay asset bằng fallback và thông báo.
- Lưu lịch sử version/hash để truy vết.
- Tác giả có quyền kháng nghị/bổ sung bằng chứng license.

## 12. Save, migration và fallback

### 12.1 Save ghi gì

```json
{
  "save_schema_version": "3.0.0",
  "game_version": "1.0.0",
  "character": {
    "identity_ref": "core.avatar:identity-001",
    "identity_hash": "<sha256>",
    "background_ref": "core.backgrounds:bg-001",
    "outfit_refs": []
  },
  "installed_packs": [
    {"pack_id": "community.example", "version": "1.2.0", "manifest_hash": "<sha256>"}
  ],
  "timeline": {
    "branch_id": "main",
    "checkpoint_id": "age-25"
  }
}
```

### 12.2 Migration

- Migration từng bước theo schema version, có backup trước khi ghi.
- Ghi nguyên tử + checksum; lỗi thì giữ save cũ.
- Avatar B/C/flat cũ map sang painted A gần tuổi/giới/vùng.
- Background trắng cũ map sang background lung linh theo seed.
- Pack thiếu: giữ reference, dùng fallback, cho cài lại sau.
- 3D cũ: chuyển `renderer=2d`, không tải GLB, giữ lựa chọn tạo hình gần nhất.
- Quota/clock/18+ theo chuẩn mới nhưng không reset tiến trình.

### 12.3 Revert/branch

- Checkpoint lưu reference asset tại thời điểm đó.
- Revert không reroll outcome đã niêm phong.
- Đổi avatar/background sau revert tạo trạng thái mới trong branch, không sửa checkpoint gốc.
- Export branch kèm dependency của branch đó.

## 13. UI/UX quản lý pack

Màn hình **Thư viện & Pack** gồm:

- Đã cài / Khám phá / Nhân vật của tôi / Đang chờ review;
- tìm kiếm/lọc/sắp xếp;
- thẻ pack có cover, tác giả, version, dung lượng, license, rating;
- chi tiết asset và preview;
- cài/gỡ/cập nhật/export;
- cảnh báo dependency/xung đột;
- attribution;
- lịch sử import/export;
- nút kiểm tra lại hash/QC.

Nguyên tắc:

- Không tự cài/tự cập nhật pack làm thay đổi mặt nhân vật.
- Cập nhật hiện changelog và preview trước/sau.
- Gỡ pack đang dùng phải cảnh báo save/nhân vật bị ảnh hưởng.
- Mobile không tràn ngang; grid virtualized; preview tải lười.
- Header đồng hồ gọn ẩn giây; pack manager không làm đồng hồ nhấp nháy gây choáng.

## 14. Hiệu năng và dung lượng

- Shell game không tải toàn bộ thư viện asset.
- Thumbnail riêng, lazy-load theo viewport.
- Full-body/background chỉ tải khi preview/chọn.
- Cache theo hash; asset không đổi không tải lại.
- Giới hạn ảnh màn hình chính và lưới Shopping theo ngân sách QA hiện hành.
- Pack lớn tải theo chunk, có pause/resume nếu registry hỗ trợ.
- Kiểm tra tải lạnh desktop/mobile, console error = 0.
- 3D disable: network log chứng minh 0 request GLB/texture 3D.

## 15. Bảo mật và riêng tư

- Không thực thi code/HTML/script từ pack.
- Không tự mở URL, không tự tải dependency ngoài registry đã xác nhận.
- Loại EXIF GPS, tên thiết bị, metadata riêng tư khi export.
- Ảnh người thật cần consent; mặc định không đưa vào pack cộng đồng.
- Không đóng gói save của người khác, token, email, vị trí thật.
- Preview sandbox không có quyền truy cập save/tài khoản.
- Báo cáo pack độc hại và thu hồi version có hash bị xâm phạm.
- Chữ ký pack chính thức; cảnh báo rõ pack local/unverified.

## 16. Thứ tự triển khai đề xuất

### Đợt 1 — nền tảng

1. Schema/manifest/validator.
2. Import/export `.lifechar`.
3. Import `.lifepack/.zip` an toàn.
4. Thư viện avatar/background chọn lúc tạo nhân vật.
5. Fallback/migration save cũ.

### Đợt 2 — creator/community

1. Creator Kit + contact sheet.
2. Export asset pack.
3. Registry/review/QC.
4. License/attribution UI.
5. Cập nhật/gỡ pack an toàn.

### Đợt 3 — mở rộng nội dung

1. Background >120 và scene theo giờ/thời tiết.
2. Avatar/outfit/live-action pose mở rộng.
3. Ảnh riêng 713 SKU và bất động sản.
4. NPC/storylet pack khai báo.
5. Pack nổi bật theo văn hóa/nghề/sự kiện.

## 17. Acceptance tests

### File và schema

- **PACK-01:** `.lifechar` hợp lệ import thành nhân vật mới, giữ identity/background/outfit/seed.
- **PACK-02:** `.lifepack` hợp lệ cài nguyên tử và asset xuất hiện trong thư viện.
- **PACK-03:** `.zip` không manifest vào Import Wizard, không tự cài.
- **PACK-04:** Manifest thiếu trường bắt buộc bị từ chối với lỗi chỉ rõ trường.
- **PACK-05:** Schema version không hỗ trợ hiện thông báo tương thích, không hỏng save.
- **PACK-06:** Pack `requires_3d=true` bị chặn hoặc chạy 2D fallback; không tải GLB.
- **PACK-07:** ID trùng trong pack bị từ chối.
- **PACK-08:** Cùng ID/version nhưng hash khác bị chặn như pack đã sửa.
- **PACK-09:** Dependency thiếu khiến pack disabled và liệt kê thiếu, không crash.
- **PACK-10:** Cập nhật minor giữ nguyên nhân vật/save đang dùng asset.

### An toàn

- **PACK-11:** Path traversal `../` bị chặn trước giải nén.
- **PACK-12:** Symlink/hard link/device file bị chặn.
- **PACK-13:** Zip bomb vượt giới hạn giải nén bị chặn.
- **PACK-14:** Executable/script/HTML trong pack bị từ chối.
- **PACK-15:** SVG có script/event handler bị từ chối hoặc sanitize thành bản an toàn đã khai báo.
- **PACK-16:** Ảnh giả đuôi nhưng MIME thật không khớp bị từ chối.
- **PACK-17:** Ảnh hỏng/không decode được bị báo đúng asset.
- **PACK-18:** EXIF GPS bị loại khỏi bản runtime/export.
- **PACK-19:** JSON chứa token/API key bị cảnh báo và chặn xuất bản cộng đồng.
- **PACK-20:** URL trong pack không tự fetch khi import/preview.
- **PACK-21:** Nội dung explicit hoặc vị thành niên trong ngữ cảnh tình dục bị từ chối khỏi registry.
- **PACK-22:** Pack local/unverified hiện cảnh báo rõ trước khi cài.

### License/nguồn

- **PACK-23:** Asset thiếu license không được xuất bản cộng đồng.
- **PACK-24:** CC-BY tự sinh attribution đúng tác giả.
- **PACK-25:** Asset `local_only` không lọt vào export pack phân phối.
- **PACK-26:** Ảnh sản phẩm AI ghi rõ AI-generated, không giả ảnh chính hãng.
- **PACK-27:** Logo/watermark bên thứ ba bị QC gắn cờ.
- **PACK-28:** Ảnh người thật không consent bị chặn khỏi registry.
- **PACK-29:** Pack bị gỡ vì license vẫn để save mở bằng fallback.
- **PACK-30:** Changelog/version/hash thay đổi được hiển thị trước cập nhật.

### Avatar/background/tạo hình

- **PACK-31:** Tạo nhân vật chọn được avatar từ thư viện lõi và pack đã cài.
- **PACK-32:** Lọc avatar theo tuổi/giới/vùng/nghề/palette cho kết quả đúng.
- **PACK-33:** Background profile >120 mẫu thật, không đếm recolor/crop/thumbnail.
- **PACK-34:** Background không nền trắng trống và face safe-zone đạt QC.
- **PACK-35:** Avatar B/C/flat/procedural bị denylist khỏi Quan hệ/dating/profile.
- **PACK-36:** Cùng NPC giữ cùng identity/seed ở profile, Quan hệ, dating, chat, gia đình.
- **PACK-37:** Avatar tiến hóa 0→100+ giữ gene, không random thành người khác.
- **PACK-38:** Outfit/tạo hình preview khớp anchor, không che mặt/mất chân.
- **PACK-39:** Scene background hợp layout, actor/UI safe-zone desktop/mobile.
- **PACK-40:** Live-action có nhiều pose/beat, Chậm/Skip không đổi outcome seed.

### Sản phẩm/bất động sản/NPC

- **PACK-41:** Mỗi SKU Shopping có ảnh riêng theo `product_id`, không lặp ảnh loại.
- **PACK-42:** Mỗi listing bất động sản có ảnh riêng/gallery, không lặp một `apartment.webp`.
- **PACK-43:** Sản phẩm có thông số/công dụng/giá/nguồn/ngày kiểm tra.
- **PACK-44:** Quà tặng từ pack cộng đồng tuân cooldown/điểm ít/chống farm.
- **PACK-45:** NPC pack có nghề/thu nhập/tài sản/nợ/gia đình khớp nhau.
- **PACK-46:** NPC influencer/TikToker/model có follower/danh tiếng/lịch sống/ranh giới.
- **PACK-47:** Pack không tự cộng tiền/điểm vô hạn hoặc phá quota ngày.
- **PACK-48:** Storylet pack không chứa code/prompt injection/chỉ thị bỏ qua tuổi/đồng thuận.

### Save/import/export

- **PACK-49:** Export nhân vật nhẹ rồi import lại cho cùng lựa chọn/seed.
- **PACK-50:** Export nhân vật đầy đủ mở được trên máy không có pack gốc.
- **PACK-51:** Export save nhẹ liệt kê dependency còn thiếu.
- **PACK-52:** Export save đầy đủ tự verify bằng import sandbox.
- **PACK-53:** Save cũ thiếu pack mở bằng fallback, không mất dữ liệu.
- **PACK-54:** Save cũ nền trắng/B/C/3D migration sang 2D painted A/background lung linh.
- **PACK-55:** Gỡ pack đang dùng cảnh báo và giữ cache/fallback cần thiết.
- **PACK-56:** Revert/branch giữ reference asset và không reroll outcome.
- **PACK-57:** Import/export không đổi % thụ thai, casino, tuyển dụng, random NPC đã niêm phong.
- **PACK-58:** Lỗi cài giữa chừng rollback nguyên tử.
- **PACK-59:** Hash sai dừng cài và báo file lỗi.
- **PACK-60:** Save không chứa base64 ảnh lớn trong chế độ thường.

### Cộng đồng/QC/hiệu năng

- **PACK-61:** Validator cục bộ và CI cho cùng kết quả trên cùng pack.
- **PACK-62:** Contact sheet hiển thị đủ asset đại diện và lỗi crop/nền trắng/trùng.
- **PACK-63:** Perceptual hash phát hiện recolor/crop tính trùng.
- **PACK-64:** Reviewer phê duyệt/từ chối có lý do và trạng thái rõ.
- **PACK-65:** Pack approved mới xuất hiện trong registry cộng đồng.
- **PACK-66:** User chủ động chọn mới tải/cài pack, không tự cài.
- **PACK-67:** Thư viện virtualized/lazy-load, không tải full-size toàn bộ.
- **PACK-68:** Tải lạnh desktop/mobile đạt ngân sách QA, console error = 0.
- **PACK-69:** Network log chứng minh 0 request GLB/texture 3D.
- **PACK-70:** Mobile pack manager không tràn ngang, preview/crop đúng.

## 18. Điều kiện hoàn thành

Chỉ kết luận đạt khi có bằng chứng:

1. Import/export thật `.lifechar`, `.lifepack`, `.zip` và save bundle.
2. File độc hại/path traversal/zip bomb/script bị chặn trong test.
3. License/attribution hiển thị đúng.
4. Tạo nhân vật chọn được avatar/background/outfit từ lõi + pack.
5. Background >120 mẫu thật và avatar painted A không nền trắng.
6. Ảnh riêng SKU/bất động sản không lặp ảnh loại.
7. Save cũ mở/migration/revert an toàn.
8. Screenshot desktop/mobile thư viện, import wizard, preview, lỗi license/hash.
9. Số đo tải lạnh, dung lượng pack, console log, network 0 GLB.
10. Report tách rõ đã lái UI kiểm chứng, mới test code và chưa đạt/giới hạn.
