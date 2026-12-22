# Một Đời — QA Cruise / Map / Import Pack file thật / Rollback (cổng >8.5)

> Phạm vi: checklist nghiệm thu lái UI thật cho du thuyền/đảo xa, bản đồ địa lý 2D, import asset pack bằng file thật và rollback nguyên tử. Tài liệu này **không sửa artifact** và không tự nó chứng minh game đã đạt >8.5.
>
> Nguồn chuẩn liên quan: `boat-island-travel-real-places.md` (`BOAT-01..52`), `map-geography-ux.md` (`MAP-*`), `open-source-asset-packs.md` (`PACK-01..70`), `performance-save-upgrade-85.md`, `realtime-event-onboarding.md`.
>
> Chuẩn hiện hành thắng tài liệu cũ: **2D painted toàn bộ, 3D tắt cứng** (kể cả bản đồ là 2D, không WebGL/GLB), **save cá nhân IndexedDB/local + export/import, chưa cloud DB**, realtime mặc định **1x = 1 giây thật = 3 phút game**, nút **Sự kiện tiếp theo** không cú nhảy trống, điểm cộng ít, quota quan hệ 10 random + 20 app/ngày game.

## 1. Fixture an toàn đã tạo

Thư mục: `maintainer-local source`
Inventory/hash: `fixture-inventory.json` trong cùng thư mục.

| File | Kỳ vọng |
|---|---|
| `valid-harbor-background.lifepack` | Import thành công qua Import Wizard; background xuất hiện trong thư viện, dùng được cho profile, còn sau reload |
| `valid-harbor-background.zip` | Cùng nội dung hợp lệ trong container `.zip`; import thành công như `.lifepack` |
| `invalid-hash-mismatch.lifepack` | Bị chặn trước kích hoạt; báo đúng file hash sai; thư viện/save không đổi |
| `invalid-path-traversal.zip` | Bị chặn trước giải nén; không tạo file ngoài sandbox/thư viện |
| `invalid-script-html.zip` | Bị từ chối vì HTML/script; không render/chạy nội dung |
| `invalid-fake-mime.lifepack` | Bị từ chối vì đuôi `.webp` nhưng nội dung không phải WebP |
| `invalid-no-manifest.zip` | Vào Import Wizard dạng chưa phân loại hoặc bị từ chối rõ ràng; **không tự cài** |
| `invalid-high-ratio-simulated.zip` | Bị chặn/cảnh báo tỷ lệ nén bất thường theo ngưỡng validator; không giải nén bừa |
| `invalid-symlink.zip` | Bị chặn vì symlink entry |
| `invalid-duplicate-entry.zip` | Bị chặn vì entry trùng sau chuẩn hóa |

Ghi chú an toàn fixture:

- Nội dung synthetic/CC0, không dữ liệu cá nhân, không token, không URL fetch.
- File “script” chỉ là marker trơ để validator từ chối; QA không mở trực tiếp ngoài game.
- File high-ratio chỉ mô phỏng bằng 2 MiB số 0 nén nhỏ; không phải zip bomb phá hoại.
- Trước mỗi test import lỗi, chụp trạng thái: số pack, số background, save đang mở, tiền/điểm/quota, hash catalog nếu UI/log cho xem. Sau test phải giống hệt, trừ log lỗi import.

## 2. Môi trường và dữ liệu test bắt buộc

### 2.1 Viewport/thiết bị

- [ ] **CMI-ENV-01** Desktop 1920×1080 và 1366×768.
- [ ] **CMI-ENV-02** Mobile 390×844 và 360×800; landscape 844×390 cho cruise/map.
- [ ] **CMI-ENV-03** Tải lạnh (xóa cache trang, giữ save) và tải ấm; ghi thời gian tới tương tác được.
- [ ] **CMI-ENV-04** Console error = 0, ảnh hỏng = 0, tràn ngang = 0, scroll lồng gây kẹt = 0.
- [ ] **CMI-ENV-05** Network: 0 request `.glb/.gltf`, 0 WebGL context cho cruise/map/scene; ảnh lazy-load theo hub/danh mục.
- [ ] **CMI-ENV-06** Reduced-motion bật: không pan/zoom/parallax gây choáng; vẫn chọn được mọi hành động.

### 2.2 Save/seed

Tạo và giữ cố định tối thiểu 5 save QA, ghi seed + phiên bản game + schemaVersion:

1. **QA-CRUISE-VN**: 25 tuổi, sống TP.HCM, có passport, tiền vừa đủ phà Phú Quốc/Côn Đảo.
2. **QA-CRUISE-NOPASS**: 25 tuổi, chưa passport/visa, tiền đủ du thuyền quốc tế.
3. **QA-CRUISE-FAMILY**: 34 tuổi + bạn đời + con nhỏ/sơ sinh, kiểm tra người giám hộ/áo phao/cabin.
4. **QA-MAP-NEW**: chưa chọn nơi sống hoặc custom 18–49, dùng chọn quê quán/nơi sống.
5. **QA-IMPORT**: save đang dùng background lõi, có checkpoint/branch, tiền/điểm/quota đã biết để so rollback.

- [ ] **CMI-ENV-07** Mỗi save export được file sao lưu trước QA; import lại khôi phục đúng.
- [ ] **CMI-ENV-08** Reload giữa cruise/map/import wizard không mất save, không nhân đôi tiền/vé/pack.
- [ ] **CMI-ENV-09** Mở hai tab cùng save: tab thứ hai bị khóa/cảnh báo hoặc đồng bộ an toàn; không ghi đè âm thầm.

## 3. Cruise / thuyền / đảo xa — lái UI thật

### 3.1 Catalog và tìm kiếm

- [ ] **CMI-CR-01** Mở hub Du lịch biển & đảo từ menu/Khám phá trong ≤2 thao tác; shell hiện trước, ảnh tải dần.
- [ ] **CMI-CR-02** Catalog hiển thị số điểm đến/cảng thật và số tuyến; đối chiếu tối thiểu 132 điểm/14 tuyến nếu bản build tuyên bố số này.
- [ ] **CMI-CR-03** Tìm không dấu `phu quoc`, `con dao`, `cat ba`, `santorini`, `bora bora` ra đúng; alias không dấu/có dấu cùng kết quả chính.
- [ ] **CMI-CR-04** Lọc theo Việt Nam/Đông Nam Á/quốc tế, thời lượng, giá, mùa, sóng, visa; xóa lọc khôi phục danh sách.
- [ ] **CMI-CR-05** So sánh tối đa 3 điểm đến: giá, thời gian, visa, sóng, hoạt động, độ xa; mobile không vỡ bảng.
- [ ] **CMI-CR-06** Thẻ điểm đến có ảnh painted riêng, tên thật, quốc gia/cảng, mùa đẹp, sóng, visa, giá từ; không nền trắng/icon/flat làm hình chính.
- [ ] **CMI-CR-07** Khu vực đặc biệt/cấp phép không bán vé tự do mặc định; UI giải thích điều kiện mở.

### 3.2 Đặt vé/cabin/giấy tờ/ledger

- [ ] **CMI-CR-08** Luồng Việt Nam trọn vẹn: chọn Phú Quốc hoặc Côn Đảo → tuyến/cảng → ngày/giờ → ghế/cabin → hành lý → bảo hiểm/ăn/tour → tổng chi phí → thanh toán → vé/boarding pass.
- [ ] **CMI-CR-09** Tổng chi phí tách vé, phí cảng, cabin, hành lý, di chuyển, ăn, tour, khách sạn, bảo hiểm, visa/phí môi trường; cộng khớp ledger.
- [ ] **CMI-CR-10** Thiếu tiền: chặn thanh toán, không trừ âm, gợi ý tuyến rẻ/đổi cabin/hoãn.
- [ ] **CMI-CR-11** Thiếu passport/visa quốc tế: chặn trước thanh toán/check-in, nêu giấy tờ thiếu + nút xử lý; không mất tiền.
- [ ] **CMI-CR-12** Du thuyền nhiều nước kiểm tra từng cảng; thiếu visa một nước xử lý đúng quy tắc công bố (không lên tàu hoặc không xuống cảng đó).
- [ ] **CMI-CR-13** Cabin/ghế tồn kho theo seed; đặt xong không còn cabin đó cho NPC/tab khác; reload không đặt trùng.
- [ ] **CMI-CR-14** Bấm đúp thanh toán/hủy/đổi vé chỉ ghi ledger một lần (idempotency).
- [ ] **CMI-CR-15** Hủy chủ động theo chính sách hoàn/đổi; lỡ tàu do người chơi mất phí đúng; hủy do bão hoàn/đổi đúng.
- [ ] **CMI-CR-16** Không farm mua–hủy–bán vé: vé định danh, phí/hạn chế rõ, reload không reroll giá/kết quả.

### 3.3 Hành trình, thời tiết, biển động, cứu hộ

- [ ] **CMI-CR-17** Trước khởi hành hiện dự báo thời tiết/biển; cập nhật theo ngày/giờ game và đồng hồ header gọn ẩn giây.
- [ ] **CMI-CR-18** Biển động cao: cano/snorkeling/kayak bị hủy/đổi hoạt động; tàu lớn chậm/đổi cảng hợp lý.
- [ ] **CMI-CR-19** Thuyền trưởng hủy vì an toàn; tiền/quan hệ không ép tàu chạy bão.
- [ ] **CMI-CR-20** Scene lên tàu/boong/cabin/đảo có Chậm và Skip; hai nhịp cùng thời gian/chi phí/outcome seed.
- [ ] **CMI-CR-21** Say sóng phụ thuộc sóng/tàu/sức khỏe/thuốc/chỗ ngồi; điểm cộng/trừ ít, hiện tối đa 3 thay đổi chính kèm lý do.
- [ ] **CMI-CR-22** Sự cố máy/mắc cạn/y tế: áo phao, sơ cứu, cứu hộ, chi phí/bảo hiểm, hệ quả dài hạn; không chết vô cớ.
- [ ] **CMI-CR-23** Lặn sâu kiểm tra chứng chỉ/hướng dẫn viên/sức khỏe/thiết bị/bảo tồn; thiếu điều kiện bị ngăn rõ.
- [ ] **CMI-CR-24** Đảo xa giới hạn y tế/cứu hộ; chuyển viện tốn thời gian/tiền, phụ thuộc bảo hiểm và thời tiết.
- [ ] **CMI-CR-25** Nút Sự kiện tiếp theo trong hành trình luôn sinh event/tin nhắn/vignette/lịch hẹn; không nhảy trống, tự pause quyết định quan trọng.

### 3.4 NPC/quan hệ/gia đình trên tàu

- [ ] **CMI-CR-26** NPC thuyền trưởng/thuyền viên/hướng dẫn viên/chủ homestay có avatar painted A, nghề/lịch/tính cách/ký ức/callback.
- [ ] **CMI-CR-27** Mời NPC đi đảo: đồng ý/có điều kiện/hoãn/từ chối theo lịch, tiền, say sóng, quan hệ, ranh giới.
- [ ] **CMI-CR-28** Quota 10 random + 20 app/ngày, năng lượng xã hội/cooldown không bị phá bằng đổi tàu/đổi cảng spam.
- [ ] **CMI-CR-29** Trẻ em/sơ sinh đi cùng người giám hộ, áo phao đúng cỡ; dưới 18 không tự đặt yacht/cabin 18+.
- [ ] **CMI-CR-30** Thân mật cabin/yacht chỉ người lớn đồng thuận, riêng tư, tránh thai/% thụ thai, fade-to-black, aftercare; Skip không bỏ qua đồng thuận/an toàn.
- [ ] **CMI-CR-31** Gia phả đa quốc gia trên chuyến đi: bạn đời nước ngoài/con lai hiện cờ nguồn gốc/dual-flag đúng, avatar theo quốc gia/vùng, không đổi identity sau reload.

### 3.5 Save/revert cruise

- [ ] **CMI-CR-32** Save/reload giữa hành trình giữ tuyến, cabin, thời tiết, NPC, ledger, giấy tờ, seed, vị trí scene.
- [ ] **CMI-CR-33** Revert/branch cùng quyết định không reroll bão, cứu hộ, giá vé, lặn/câu cá, thụ thai.
- [ ] **CMI-CR-34** Tua 5/10 năm từ save có chuyến dở: có tóm tắt, dừng ở mustStop, không mất vé/tiền vô lý.
- [ ] **CMI-CR-35** Screenshot desktop/mobile: hub, thẻ điểm đến, so sánh, đặt cabin, thiếu visa, biển động, scene boong, cứu hộ, vé.

## 4. Map / địa lý 2D — lái UI thật

### 4.1 Dữ liệu và hiển thị 2D

- [ ] **CMI-MAP-01** Map là 2D (ảnh Trái Đất/bản đồ phẳng/cluster 2D), 3D tắt cứng; không tải chunk 3D/GLB/texture.
- [ ] **CMI-MAP-02** Manifest/UI báo số quốc gia/lãnh thổ, tỉnh/bang/vùng, thành phố; đối chiếu mục tiêu 250 và khoảng 237.873 GeoNames hoặc số thực tế có giải thích.
- [ ] **CMI-MAP-03** Attribution GeoNames/CC BY hiển thị ở nơi phù hợp.
- [ ] **CMI-MAP-04** Quốc gia nhỏ/đảo/lãnh thổ vẫn chọn được nếu gameplay cho phép; quốc gia không cấp tỉnh không hiện cấp giả.
- [ ] **CMI-MAP-05** Marker/cluster theo zoom không render hàng trăm nghìn điểm; thủ đô/quê quán/nơi sống/yêu thích/điểm đến không bị cluster nuốt mất.
- [ ] **CMI-MAP-06** Kéo/zoom/pan desktop + chạm mobile mượt; thẻ chi tiết không che CTA chính; reduced-motion tắt bay camera.

### 4.2 Tìm kiếm/breadcrumb/lọc/so sánh

- [ ] **CMI-MAP-07** Tìm `da nang`, `Đà Nẵng`, `ha noi`, `sai gon`, `ho chi minh` đúng, kết quả chính xác xếp trước.
- [ ] **CMI-MAP-08** Tìm `munchen`, `münchen`, `munich` cùng ra Munich; `paris` phân biệt Paris Pháp/Paris Texas.
- [ ] **CMI-MAP-09** Gõ sai nhẹ một ký tự có gợi ý; không kết quả có hướng sửa, không màn hình trống.
- [ ] **CMI-MAP-10** Breadcrumb đúng Châu lục > Quốc gia > Tỉnh/Bang > Thành phố; bấm cấp trên quay lại đúng danh sách/camera.
- [ ] **CMI-MAP-11** Nhảy thẳng từ search tới thành phố tự điền breadcrumb; đổi lựa chọn nhanh không bị chunk cũ ghi đè.
- [ ] **CMI-MAP-12** Lọc dân số/khoảng cách/chi phí/việc/học/an toàn/khí hậu/visa/ngôn ngữ; sắp xếp giải thích tiêu chí.
- [ ] **CMI-MAP-13** So sánh tối đa 3 thành phố và chọn hành động trực tiếp từ bảng so sánh.
- [ ] **CMI-MAP-14** Gần đây/yêu thích/đã đến/quê quán/nơi sống đúng và bền sau reload.

### 4.3 Hành động gameplay từ map

- [ ] **CMI-MAP-15** Chọn quê quán cập nhật tên/ngôn ngữ/gia đình/avatar/giấy tờ phù hợp quốc gia; sơ sinh nghề trống.
- [ ] **CMI-MAP-16** Du lịch nội địa không yêu cầu passport/visa; vé máy bay/tàu/xe phù hợp khoảng cách.
- [ ] **CMI-MAP-17** Du lịch quốc tế thiếu passport/visa bị chặn đúng lý do + nút xử lý; đủ giấy tờ mới mua vé/đi.
- [ ] **CMI-MAP-18** Từ map chọn cảng/đảo mở đúng cruise catalog/tuyến; quay lại map giữ ngữ cảnh lọc/zoom.
- [ ] **CMI-MAP-19** Du học kiểm tra trường/học phí/visa sinh viên/tài chính/nhà ở.
- [ ] **CMI-MAP-20** Chuyển đến sống kiểm tra visa cư trú/lao động, nhà ở, tiền, việc/học; cập nhật nơi sống/NPC/storylet/múi giờ.
- [ ] **CMI-MAP-21** Tìm việc local/remote phân biệt quyền lao động, múi giờ, ngôn ngữ, cạnh tranh.
- [ ] **CMI-MAP-22** Gặp NPC địa phương đúng pool thành phố; Việt Nam phần lớn NPC sống tại Việt Nam, sân bay/khu du lịch quốc tế cao hơn.
- [ ] **CMI-MAP-23** Hành động khóa theo tuổi/tiền/giấy tờ ghi điều kiện mở và ngày dự kiến nếu có.
- [ ] **CMI-MAP-24** Gia phả đa quốc gia: chọn quê quán/kết hôn nước ngoài/con lai hiển thị cờ + dual-flag + heritage % nhất quán ở map, hồ sơ, gia phả.
- [ ] **CMI-MAP-25** Screenshot desktop/mobile: toàn cầu, quốc gia, tỉnh/bang, thành phố, search Paris, so sánh 3 nơi, thiếu visa, cảng cruise.

### 4.4 Hiệu năng map

- [ ] **CMI-MAP-26** Tải lạnh map: shell/search dùng được trước khi tải chi tiết thành phố; không tải toàn bộ 237.873 chi tiết cùng lúc.
- [ ] **CMI-MAP-27** Gõ search nhanh không chặn UI; kết quả cũ không ghi đè kết quả mới.
- [ ] **CMI-MAP-28** Chuyển quốc gia liên tục không rò bộ nhớ/giật kéo dài; ảnh/marker lazy-load và giải phóng hợp lý.
- [ ] **CMI-MAP-29** Mạng chậm/offline sau khi đã tải shell: lỗi chunk có retry/fallback danh sách, không mất save.

## 5. Import pack bằng file thật

### 5.1 Import hợp lệ

- [ ] **CMI-IMP-01** Kéo-thả và chọn file `valid-harbor-background.lifepack` đều mở Import Wizard, chưa cài ngay.
- [ ] **CMI-IMP-02** Wizard hiện tên, tác giả, version, dung lượng, loại pack, số asset, license CC0, dependency, content rating, trạng thái local/unverified hoặc community.
- [ ] **CMI-IMP-03** Preview background desktop/mobile, face safe-zone, không nền trắng; URL trong pack không tự fetch.
- [ ] **CMI-IMP-04** Cài nguyên tử: ghi tạm → verify hash → đăng ký catalog → kích hoạt; thông báo thành công rõ.
- [ ] **CMI-IMP-05** Background import xuất hiện trong thư viện, chọn cho profile/tạo nhân vật được, avatar không bị che mặt.
- [ ] **CMI-IMP-06** Reload trang/trình duyệt: pack và background import còn nguyên trong IndexedDB/local; save đang dùng không mất ảnh.
- [ ] **CMI-IMP-07** Import `valid-harbor-background.zip` cho kết quả tương đương; không tạo pack trùng nếu cùng ID/version/hash.
- [ ] **CMI-IMP-08** Import lại cùng file: UI báo đã cài/cùng version, không nhân đôi asset/catalog.
- [ ] **CMI-IMP-09** Export lại pack/background đã import (nếu UI hỗ trợ) giữ manifest/license/hash; import sandbox lại được.
- [ ] **CMI-IMP-10** Gỡ pack đang dùng: cảnh báo rõ, save mở bằng cache/fallback, nhân vật không biến mất; cài lại khôi phục.

### 5.2 Import lỗi và an toàn

Với mỗi file lỗi, ghi thông báo UI, thời gian xử lý, trạng thái trước/sau:

- [ ] **CMI-IMP-11** `invalid-hash-mismatch.lifepack`: chặn, báo file hash sai, không kích hoạt một phần.
- [ ] **CMI-IMP-12** `invalid-path-traversal.zip`: chặn trước giải nén, không file nào thoát sandbox.
- [ ] **CMI-IMP-13** `invalid-script-html.zip`: từ chối HTML/script, không render/chạy.
- [ ] **CMI-IMP-14** `invalid-fake-mime.lifepack`: từ chối MIME giả, báo đúng asset.
- [ ] **CMI-IMP-15** `invalid-no-manifest.zip`: không tự cài; wizard phân loại hoặc từ chối có hướng dẫn.
- [ ] **CMI-IMP-16** `invalid-high-ratio-simulated.zip`: chặn/cảnh báo tỷ lệ nén, không treo UI, không ghi dữ liệu rác.
- [ ] **CMI-IMP-17** `invalid-symlink.zip`: chặn symlink/hard link/device/FIFO.
- [ ] **CMI-IMP-18** `invalid-duplicate-entry.zip`: chặn entry trùng sau chuẩn hóa Unicode/case-fold.
- [ ] **CMI-IMP-19** Manifest thiếu trường, schema không hỗ trợ, dependency thiếu, ID trùng, cùng ID/version hash khác: lỗi chỉ rõ trường/xung đột, save không hỏng.
- [ ] **CMI-IMP-20** Pack `requires_3d=true`: chặn hoặc fallback 2D; 0 request GLB/WebGL.
- [ ] **CMI-IMP-21** Ảnh hỏng, quá lớn, đa frame bất ngờ, EXIF GPS, logo/watermark, nền trắng/crop mất đầu-chân bị gắn cờ/chặn theo QC.
- [ ] **CMI-IMP-22** JSON chứa token/API key/email riêng tư/URL độc/prompt injection/storylet bỏ qua tuổi-đồng thuận bị chặn/cảnh báo, không tự fetch.
- [ ] **CMI-IMP-23** Pack cộng tiền/điểm/quota vô hạn hoặc phá cân bằng bị chặn khỏi save chính thức.
- [ ] **CMI-IMP-24** File quá giới hạn dung lượng/số file/độ sâu/JSON depth bị chặn trước ghi, UI báo giới hạn.

### 5.3 Xung đột/version/dependency

- [ ] **CMI-IMP-25** Nâng cấp minor giữ nhân vật/save đang dùng asset; changelog/version/hash hiện trước cập nhật.
- [ ] **CMI-IMP-26** Hạ cấp version cảnh báo save; user hủy thì giữ nguyên bản hiện tại.
- [ ] **CMI-IMP-27** Asset ID trùng giữa pack khác được namespace theo `pack_id + asset_id`, không ghi đè.
- [ ] **CMI-IMP-28** Dependency thiếu: pack disabled, liệt kê thiếu, không crash, không tự tải URL lạ.
- [ ] **CMI-IMP-29** Pack bị gỡ vì license: save vẫn mở bằng fallback/cache, attribution/license còn truy vết được.

## 6. Rollback nguyên tử

### 6.1 Rollback import

Chuẩn bị trạng thái nền QA-IMPORT, ghi: danh sách pack/version/hash, background đang dùng, save/checkpoint/branch, tiền/điểm/quota, số asset thư viện.

- [ ] **CMI-RB-01** Import lỗi ở bước verify hash: catalog/thư viện/save giống hệt trạng thái nền.
- [ ] **CMI-RB-02** Hủy ở preview/wizard: không ghi pack, không đổi background đang dùng.
- [ ] **CMI-RB-03** Đóng tab/reload giữa import: mở lại không có pack nửa vời; hoặc cài trọn, hoặc rollback trọn.
- [ ] **CMI-RB-04** Hết quota IndexedDB/mô phỏng lỗi ghi: thông báo rõ, rollback, save cũ mở được.
- [ ] **CMI-RB-05** Import pack xung đột rồi hủy: bản cũ giữ nguyên version/hash/asset đang dùng.
- [ ] **CMI-RB-06** Gỡ pack rồi rollback/cài lại: background và save reference khôi phục đúng.
- [ ] **CMI-RB-07** Sau mọi rollback, tiền/điểm/quota/ledger/timeline không đổi ngoài log import.

### 6.2 Rollback save/cruise/map

- [ ] **CMI-RB-08** Checkpoint trước đặt vé: revert khôi phục tiền/vé/cabin/giấy tờ; undo revert quay lại đúng trạng thái sau đặt vé.
- [ ] **CMI-RB-09** Branch timeline cruise không phá save gốc; hai nhánh ledger/NPC/thời tiết tách riêng.
- [ ] **CMI-RB-10** Revert trước chuyển nơi sống: nơi sống/múi giờ/NPC pool/giấy tờ quay lại đúng; undo revert không nhân đôi nhà/việc.
- [ ] **CMI-RB-11** Import save bundle lỗi/hỏng: save hiện tại không bị ghi đè; lỗi chỉ rõ file/trường.
- [ ] **CMI-RB-12** Migration save cũ thêm cruise/map/pack: không mất tiền/tài sản/quan hệ/gia phả; chuyến dở xử lý an toàn.
- [ ] **CMI-RB-13** Save cũ avatar B/C/nền trắng/3D migration sang painted A/background lung linh/2D; identity/gene giữ ổn định.

## 7. Bằng chứng bắt buộc để chấm >8.5

Không chấm >8.5 nếu thiếu bất kỳ mục P0 nào dưới đây:

- [ ] **CMI-EV-01** Video hoặc chuỗi screenshot lái UI thật: cruise Việt Nam trọn luồng, du thuyền quốc tế thiếu visa, biển động/hủy, cứu hộ, save/reload giữa hành trình.
- [ ] **CMI-EV-02** Screenshot map desktop/mobile: toàn cầu 2D, search không dấu, Paris phân biệt, breadcrumb, so sánh 3 thành phố, thiếu visa, mở cảng cruise.
- [ ] **CMI-EV-03** Screenshot import file thật: wizard valid pack, preview, cài thành công, background trong thư viện/profile, reload còn nguyên.
- [ ] **CMI-EV-04** Bảng kết quả 8 file invalid: thông báo UI + trạng thái trước/sau + xác nhận rollback.
- [ ] **CMI-EV-05** Số đo tải lạnh cruise/map/import, console error, ảnh hỏng, tràn ngang, request GLB/WebGL, dung lượng IndexedDB.
- [ ] **CMI-EV-06** Seed/save/schemaVersion/game version cho mọi luồng; kết quả lặp lại được.
- [ ] **CMI-EV-07** Đo lặp scene/event cruise tối thiểu nhiều seed: không lặp nguyên văn liên tiếp, callback có hệ quả thật.
- [ ] **CMI-EV-08** Báo cáo tách rõ: đã lái UI kiểm chứng / kiểm chứng một phần-code / chưa đạt-giới hạn.

### Cổng điểm đề xuất

| Hạng mục | Điều kiện >8.5 |
|---|---|
| Cruise | Đặt vé–hành trình–biển động–NPC–save/reload trọn luồng desktop/mobile, ledger/idempotency đúng |
| Map | Search/breadcrumb/cluster/so sánh/hành động gameplay đúng, 2D lazy-load, không WebGL/GLB |
| Import pack | File valid cài + reload bền; 8 file invalid bị chặn đúng; không tự fetch/chạy script |
| Rollback | Import/save/cruise/map lỗi hoặc hủy đều nguyên tử, không mất/nhân đôi dữ liệu |
| UI/UX | Không tràn ngang/scroll lồng, CTA rõ, thumbnail/avatar không crop đầu-chân, screenshot đủ |
| Hiệu năng | Tải lạnh đạt ngân sách QA hiện hành, console/ảnh hỏng = 0, lazy-load thật |

Quy tắc trừ điểm cứng:

- Còn P0 import an toàn/rollback/save mất dữ liệu: tổng tối đa **8.0**.
- Cruise/map chỉ có nút/UI chưa lái trọn luồng: hạng mục đó tối đa **7.5**.
- Import chưa thử file thật hoặc background import chưa bền sau reload: import tối đa **7.5**.
- Có request GLB/WebGL cho cruise/map: vi phạm 3D tắt cứng, phải sửa trước khi chấm >8.5.

## 8. Mẫu ghi kết quả

| ID | Build/version | Save/seed | Viewport | Kết quả | Bằng chứng | Ghi chú/lỗi |
|---|---|---|---|---|---|---|
| CMI-CR-08 |  | QA-CRUISE-VN | Desktop 1920×1080 | Pass/Fail/Blocked | screenshot/video/log |  |
| CMI-MAP-07 |  | QA-MAP-NEW | Mobile 390×844 | Pass/Fail/Blocked | screenshot/log |  |
| CMI-IMP-01 |  | QA-IMPORT | Desktop 1920×1080 | Pass/Fail/Blocked | wizard + reload |  |
| CMI-RB-01 |  | QA-IMPORT | Desktop 1920×1080 | Pass/Fail/Blocked | before/after hash |  |

## 9. Kết luận QA hiện tại

- Fixture và checklist đã sẵn sàng để builder/QA lái UI thật.
- Chưa có bằng chứng trong tài liệu này rằng cruise/map/import/rollback đã qua UI thật; không tuyên bố >8.5 cho tới khi mục 7 đủ bằng chứng.
