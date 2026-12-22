# Một Đời · Lifeline — Gameplay logic S27–S33, điện thoại, save/import, settings, BGM

Ngày rà soát: 22/12/2026  
Phạm vi ưu tiên: logic thực tế và khả năng thực hiện trọn luồng trên từng màn hình, không chấm điểm từ nút bấm/UI tĩnh.

## 0. Ánh xạ màn hình và kết luận nhanh

Theo chuẩn S01–S33 hiện hành:

| Màn | Nội dung chuẩn | Điểm bằng chứng gần nhất desktop/mobile | Phán quyết logic |
|---|---|---:|---|
| S27 | Passport/visa/vé | 7,8 / 7,7 | Có nền luồng, chưa regression đủ tuổi–giám hộ–must-stop–hoàn/đổi vé |
| S28 | Save/checkpoint/revert/nhánh | 7,9 / 7,8 | IndexedDB/reload có bằng chứng; migration, crash, hai tab, chống reroll chưa đủ |
| S29 | Import `.lifechar` file thật | 7,2 / 7,1 | Chưa chứng minh file thật valid/invalid và preview sandbox |
| S30 | Import `.lifepack/.zip` + rollback | 7,1 / 7,0 | Fixture invalid, xung đột, license/hash và rollback chưa lái trọn UI |
| S31 | Life Recap/timeline lịch sử | 7,7 / 7,6 | Chưa chứng minh timeline nhân–quả, tóm tắt hybrid và audit sự kiện sai tuổi |
| S32 | Option/accessibility/3D disabled | 7,8 / 7,7 | Cần tách cài đặt thiết bị khỏi save; BGM/điện thoại/accessibility chưa đo lặp lại |
| S33 | Empty/error/locked/quota/tải lạnh | 7,4 / 7,3 | Lý do khóa, bước tiếp, quota/cooldown và skeleton/tải lạnh chưa đủ gate |

Điện thoại và BGM là hệ xuyên màn, không tự ý đổi số S27–S33. Điện thoại phải nối vào S27 (ví giấy tờ/vé/thông báo), S28–S30 (sao lưu/import), S31 (ký ức/timeline), S32 (quyền riêng tư/thông báo/âm thanh) và S33 (mất mạng, hết pin, quota, lỗi). BGM thuộc S32 về điều khiển và là lớp phản hồi ngữ cảnh trên mọi màn.

**Kết luận:** chưa màn nào trong S27–S33 đủ bằng chứng >8,5. P0 lớn nhất không phải thiếu giao diện mà là thiếu transaction, validator, migration/import file thật, lịch/must-stop, log/screenshot và bằng chứng không farm/reroll/mất dữ liệu.

## 1. Invariant logic dùng chung

1. **Một nguồn sự thật:** nhân vật, NPC/contact graph, tiền, giấy tờ, vé, điện thoại, timeline, quota và cài đặt trong save không được có bản sao độc lập tự sửa lẫn nhau. UI chỉ là view; mọi thay đổi đi qua action/transaction có `event_id`, revision và idempotency key.
2. **Thời gian đơn điệu:** mọi hành động có thời lượng, thời điểm bắt đầu/kết thúc, năng lượng/lịch trống khi liên quan. Nhảy ngày/tuần/tháng không bỏ qua hạn giấy tờ, chuyến bay, kỳ lương, callback, quota hoặc must-stop.
3. **Tuổi là cổng cứng:** resolver kiểm tra tuổi, giám hộ, quốc gia, đồng thuận và bối cảnh trước khi hiện/gọi action. Import, revert, deep link điện thoại và gọi action trực tiếp không được vòng qua cổng.
4. **Không reroll:** reload, revert, import, đổi thiết bị, chia nhỏ cú nhảy hoặc bấm đúp không đổi kết quả visa, quan hệ, thai kỳ, giá vé đã khóa, callback hay phần thưởng.
5. **Không farm bằng hệ thống:** save/load, import/export, đổi cài đặt, tắt/mở BGM, nhận thông báo hoặc nhảy thời gian không hồi quota, nhân tiền/điểm hay xóa cooldown/hậu quả.
6. **Thất bại an toàn:** lỗi mạng, quota lưu trữ, file hỏng, xung đột version hoặc crash giữa chừng phải giữ trạng thái cũ nguyên vẹn, báo rõ nguyên nhân và bước tiếp; không báo thành công trước commit.
7. **Riêng tư theo ngữ cảnh:** thông báo, timeline, ảnh, giấy tờ, quan hệ và vị trí chỉ hiện theo quyền/độ thân thiết/cài đặt; khóa màn hình điện thoại không lộ nội dung nhạy cảm.
8. **Identity không đổi mặt:** save/import/revert/timeline/điện thoại giữ `person_id + identity_id + gene_id + seed`; thiếu variant thì dùng đúng identity, không fallback ảnh người khác.

## 2. S27 — Passport/visa/vé

### Logic thực tế bắt buộc

- Passport là giấy tờ có vòng đời: chưa đủ điều kiện → hồ sơ qua giám hộ/người đủ tuổi → nộp → chờ xử lý → được cấp/từ chối/bổ sung → còn hạn/sắp hết hạn/hết hạn/mất/hủy. Không cấp tức thì chỉ vì đủ tiền.
- Điều kiện theo quốc tịch, nơi cư trú, tuổi, giám hộ, giấy tờ nền, lệ phí, lịch hẹn và thời gian xử lý. Trẻ sơ sinh/trẻ nhỏ không tự nộp, tự giữ tiền hay tự đi quốc tế.
- Visa tách khỏi passport: mục đích chuyến đi, nước đến, thời gian lưu trú, chứng minh tài chính/công việc/học tập, lịch sử du lịch/từ chối, bảo hiểm nếu yêu cầu, phỏng vấn và quyết định có lý do. Không bảo đảm đậu; quà/tiền không mua quyết định.
- Hạn passport yêu cầu theo nước đến/hãng vận chuyển, không áp cứng một mốc cho mọi nước. Hệ thống phải cảnh báo trước khi đặt vé nếu passport/visa không phủ toàn bộ chuyến đi và thời gian lưu trú dự kiến.
- Vé là hợp đồng có điều kiện: hạng vé, hành lý, đổi/hoàn, no-show, check-in, boarding, quá cảnh, visa quá cảnh, đổi lịch/hủy chuyến, bồi thường và múi giờ. Giá đã thanh toán không tự đổi khi reload; đổi giá chỉ ở báo giá chưa khóa.
- Đi nội địa không đòi passport nếu giấy tờ nội địa hợp lệ; đi quốc tế phải kiểm tra cả chiều đi, quá cảnh và chiều về. Thiếu niên đi một mình cần đồng ý giám hộ/hãng và điều kiện nhập cảnh.
- Mất passport/vé/điện thoại tạo quy trình báo mất, khóa giấy tờ, cấp lại, nguy cơ lỡ chuyến; không tự khôi phục miễn phí.
- Hybrid time phải dừng ở hạn bổ sung hồ sơ, phỏng vấn, kết quả visa, check-in, boarding, hết hạn lưu trú và chuyến về. Nhảy tháng không được bay qua các mốc này.

### P0 S27

- **P0-S27-01:** regression trọn luồng thiếu giấy tờ → bị chặn đúng lý do → bổ sung → đậu/rớt → mua vé → check-in → boarding pass → bay/hoãn/hủy/hoàn.
- **P0-S27-02:** giám hộ cho trẻ em/thiếu niên và khóa tự đi quốc tế khi không đủ điều kiện.
- **P0-S27-03:** must-stop hạn visa/lưu trú/check-in trong mọi cú nhảy ngày/tuần/tháng/năm.
- **P0-S27-04:** ledger vé/hoàn/đổi/no-show idempotent, không nhân tiền khi reload/bấm đúp.

## 3. S28 — Save/checkpoint/revert/nhánh

### Logic thực tế bắt buộc

- Save cá nhân offline-first bằng IndexedDB; ghi nguyên tử theo transaction, checksum/revision, bản dự phòng và khôi phục khi crash/quota đầy. Chỉ hiện “đã lưu” sau commit thành công.
- Slot phải phân biệt nhân vật, tuổi/ngày game, nhánh, phiên bản schema, thời gian lưu thật, dung lượng và trạng thái hỏng/cần migration. Ghi đè/xóa cần xác nhận rõ đối tượng.
- Checkpoint tự động theo mốc đời và trước hành động không quay lui; checkpoint không thay save thủ công và không làm đầy quota âm thầm.
- Revert tạo nhánh hoặc khôi phục có undo; không xóa lịch sử nhánh cũ nếu người chơi chưa xác nhận. Revert về tuổi nhỏ phải khóa lại quyền điện thoại, tiền, nghề, dating/18+, giấy tờ và BGM adult context theo tuổi tại điểm revert.
- Kết quả đã gieo seed giữ nguyên khi reload/revert/import; revert không phải công cụ biết trước tương lai để farm visa, quan hệ, đầu tư, thai kỳ hoặc phần thưởng.
- Hai tab/thiết bị sửa cùng save phải phát hiện revision xung đột, không ghi đè lặng lẽ. Người chơi chọn giữ bản nào hoặc tạo nhánh.
- Migration save cũ/server/3D→2D chạy từng bước, có fixture, backup trước migration và rollback nếu lỗi; không mất NPC/contact graph, timeline, giấy tờ, vé, điện thoại hay cài đặt hợp lệ.
- Quota dọn dẹp không xóa NPC đã lưu danh bạ, giấy tờ còn hiệu lực, checkpoint đang khóa hoặc asset đang được save tham chiếu.

### P0 S28

- **P0-S28-01:** migration 6 fixture save cũ trên dữ liệu bền, gồm save từng bật 3D và save thiếu trường mới.
- **P0-S28-02:** crash/quota/checksum/hai tab/idempotency; 0 mất save, 0 ghi đè lặng lẽ, 0 nhân đôi giao dịch.
- **P0-S28-03:** revert/undo/nhánh giữ graph closure và khóa quyền theo tuổi; 0 reroll kết quả.
- **P0-S28-04:** checkpoint/quota cleanup không xóa contact, giấy tờ, vé hoặc asset đang tham chiếu.

## 4. S29 — Import `.lifechar` file thật

### Logic thực tế bắt buộc

- Import Wizard: chọn file thật → kiểm tra container/schema/hash/kích thước → preview sandbox → báo xung đột/version/license → người chơi xác nhận → cài nguyên tử → reload kiểm chứng → rollback nếu lỗi.
- Preview không ghi vào save, không kích hoạt storylet, không cấp tiền/quan hệ/giấy tờ và không chạy script/HTML trong file.
- Validator kiểm tra tuổi, identity/gene/seed, quan hệ/contact graph, tiền/nợ, giấy tờ, timeline và asset tham chiếu. File khai tuổi/quyền/quan hệ phi thực tế phải bị chặn hoặc hạ quyền an toàn, không tự sửa thành lợi thế.
- Xung đột `person_id/identity_id` phải cho chọn giữ bản cũ, tạo bản sao/nhánh hoặc hủy; không ghi đè mặt/NPC lặng lẽ.
- Asset thiếu/license không rõ dùng fallback đúng identity hoặc chặn phần liên quan; không glob đệ quy nuốt sheet, ảnh rejected/nền trắng hay file ngoài allowlist.
- Export chỉ gồm dữ liệu người chơi có quyền phân phối; loại token, đường dẫn máy, EXIF GPS và dữ liệu riêng tư không cần thiết.

### P0 S29

- **P0-S29-01:** lái file thật valid, invalid, hash sai, schema cũ/mới, trùng ID và asset thiếu qua UI desktop/mobile.
- **P0-S29-02:** preview sandbox 0 tác động phụ; import lỗi giữ save cũ nguyên vẹn và rollback được.
- **P0-S29-03:** validator tuổi/đồng thuận/identity/tiền/giấy tờ; import không mở khóa 18+, nghề, visa hay tiền trái logic.

## 5. S30 — Import `.lifepack/.zip` + rollback

### Logic thực tế bắt buộc

- Manifest bắt buộc: pack ID/version, schema, tác giả/nguồn, license/attribution, hash từng entry, dependency, loại nội dung, tuổi tối thiểu và quyền phân phối lại.
- Chặn path traversal, symlink, zip bomb, duplicate entry, MIME giả, script/HTML thực thi, file quá lớn, hash mismatch, license cấm và nội dung vị thành niên bị sexualize.
- Cài đặt nguyên tử theo pack version; xung đột asset/storylet/BGM phải hiện diff và lựa chọn giữ cũ/thay thế/tạo nhánh. Gỡ pack không phá save: save giữ snapshot/fallback đúng identity và báo nội dung thiếu.
- Storylet pack phải qua validator tuổi/đồng thuận/quota/ledger/identity/BGM license; pack không được cấp tiền/điểm vô hạn, bỏ must-stop hay mở 18+ cho trẻ em.
- BGM pack chỉ phát khi quyền composition/recording/sample rõ, còn hạn và hash đúng; thiếu quyền thì im lặng/fallback CC0, không phát thử.
- Rollback khôi phục manifest, asset, storylet, BGM và tham chiếu save về revision trước; không để orphan/duplicate.

### P0 S30

- **P0-S30-01:** lái 2 fixture valid + 8 fixture invalid qua UI, gồm traversal, symlink, script/HTML, MIME giả, hash sai, duplicate, thiếu manifest và tỷ lệ nén bất thường.
- **P0-S30-02:** xung đột version/license/hash, gỡ pack và rollback không mất save/contact/timeline.
- **P0-S30-03:** validator nội dung pack cho tuổi/đồng thuận/ledger/quota/identity/BGM; 0 bypass.

## 6. S31 — Life Recap/timeline lịch sử

### Logic thực tế bắt buộc

- Timeline là sổ nhân–quả, không phải danh sách toast: mỗi mốc có ngày/giờ game, tuổi, địa điểm, người liên quan, lựa chọn, hệ quả tức thời, callback/hệ quả trì hoãn, nhánh và liên kết checkpoint.
- Tóm tắt ngày/tuần/tháng/năm khớp ledger tiền, học/làm, sức khỏe, quan hệ, giấy tờ và routine; không bịa sự kiện không xảy ra, không bỏ biến cố must-stop.
- Lọc/tìm theo năm, tuổi, loại, NPC, địa điểm, nghề, quan hệ, cảm xúc, mức quan trọng và nhánh; tìm không dấu nhưng giữ tên gốc.
- Sự kiện sai tuổi, sai identity, trùng callback hoặc thuộc nhánh khác phải bị audit loại/chặn, không hiển thị như sự thật của nhánh hiện tại.
- Ảnh snapshot dùng đúng identity/tuổi/outfit/bối cảnh; không dùng photoreal archetype khác mặt cho nhân vật có tên.
- Riêng tư: mốc nhạy cảm có thể ẩn khỏi recap chia sẻ; export recap không lộ giấy tờ, vị trí, quan hệ hoặc dữ liệu trẻ em ngoài lựa chọn của người chơi.

### P0 S31

- **P0-S31-01:** đối soát timeline với ledger/routine/callback trong một tuần, một tháng và một năm hybrid.
- **P0-S31-02:** audit 0 sự kiện sai tuổi, 0 identity mismatch, 0 callback trùng/orphan, 0 mốc nhánh khác lẫn vào.
- **P0-S31-03:** lọc/tìm/snapshot/export riêng tư trên desktop/mobile với dữ liệu dài.

## 7. S32 — Settings/accessibility/3D disabled/BGM/điện thoại

### Logic thực tế bắt buộc

- Tách ba lớp cài đặt: **thiết bị** (âm lượng, cỡ chữ, reduced-motion, hiệu ứng, BGM), **save/nhân vật** (mức riêng tư, thông báo trong đời sống, lịch yên lặng), **hệ thống game** (độ khó đã khóa theo save nếu thiết kế yêu cầu). Đổi máy không làm mất save; import save không ghi đè accessibility của thiết bị.
- Accessibility có hiệu lực thật: cỡ chữ, tương phản, focus/aria, target chạm, reduced-motion, giảm nhấp nháy/parallax, phụ đề/nhãn âm thanh. Không chỉ đổi nhãn trong menu.
- 3D disabled cứng: không WebGL context, không tải chunk/GLB/texture 3D, save cũ từng bật 3D migration sang 2D; nút 3D nếu hiện phải disabled và nói rõ đang phát triển.
- BGM không autoplay trước tương tác; mute/volume/adaptive/reduce-intensity lưu cấp thiết bị. Tab ẩn fade rồi pause/suspend; quay lại không phát bất ngờ. Crossfade/ducking không che thoại/thông báo quan trọng.
- BGM resolver theo bối cảnh, tuổi, mood, giờ/thời tiết, địa điểm/văn hóa và phase sự kiện; hard gate trẻ em, tang lễ/cấp cứu và adult context. Track thiếu quyền/hết hạn/hash sai bị LicenseGate chặn.
- Cài đặt điện thoại gồm quyền thông báo, banner, badge, giờ yên lặng, xem trước nội dung khóa màn hình, dữ liệu di động/Wi-Fi trong game và quyền vị trí; tắt thông báo không xóa sự kiện/callback, chỉ đổi cách nhắc.
- Đổi cài đặt không farm: tắt cảnh báo, giảm hiệu ứng, mute BGM hoặc đổi tốc độ không đổi seed, quota, tiền, điểm hay kết quả.

### P0 S32

- **P0-S32-01:** đo accessibility 360/390px và desktop: chữ, tương phản, focus, aria, target, reduced-motion.
- **P0-S32-02:** chứng minh 3D disabled bằng network log 0 GLB/chunk 3D và migration save cũ.
- **P0-S32-03:** BGM autoplay/mute/volume/crossfade/ducking/tab ẩn/license/credits lái UI thật; hard gate tuổi/tang lễ/cấp cứu.
- **P0-S32-04:** tách settings thiết bị/save; import/revert không ghi đè accessibility hoặc farm kết quả.

## 8. S33 — Empty/error/locked/quota/tải lạnh

### Logic thực tế bắt buộc

- Empty state nói rõ vì sao trống và bước tiếp khả thi: chưa có nhân vật thì không bịa hình nhân vật; chưa có danh bạ/vé/save/pack thì hướng tạo/nhập/mua đúng điều kiện.
- Locked state hiện điều kiện còn thiếu, tuổi/ngày đủ điều kiện, giấy tờ/tiền/quota/cooldown và hành động mở khóa; không chỉ hiện ổ khóa xám.
- Quota quan hệ hiển thị cả trần ngày và tuần, thời điểm hồi theo lịch game, hành động nào tiêu quota và vì sao nhảy thời gian không farm thêm. Quota hết không xóa NPC/callback.
- Error state phân biệt lỗi file, mạng, quota lưu trữ, xung đột revision, license, asset thiếu và dữ liệu hỏng; có thử lại an toàn, rollback hoặc quay về trạng thái cũ.
- Skeleton đúng layout, không nhảy nội dung, không hiện dữ liệu sai trong lúc tải; tải lạnh có ngân sách đo được, lazy-load theo surface, virtualization danh sách dài.
- Offline vẫn chơi save cá nhân, xem timeline/giấy tờ/vé đã tải và nghe BGM đã cache hợp lệ; tính năng cần mạng trong game báo rõ thay vì treo.

### P0 S33

- **P0-S33-01:** audit mọi empty/error/locked/quota/cooldown có lý do + bước tiếp + thời điểm mở lại.
- **P0-S33-02:** đo tải lạnh desktop/mobile, network log, lazy-load, skeleton, 0 console/ảnh hỏng/tràn ngang.
- **P0-S33-03:** lỗi import/save/BGM/điện thoại không mất dữ liệu, không báo thành công giả, có rollback/thử lại idempotent.

## 9. Điện thoại xuyên S27–S33

### Sở hữu và vòng đời thiết bị

- Điện thoại là tài sản thật: chưa có máy, máy được giám hộ cấp, máy cũ/mới, hỏng, mất, hết pin, khóa SIM/mạng, sửa/thay máy và chuyển dữ liệu đều có hệ quả. Trẻ 0–2 không sở hữu điện thoại; trẻ nhỏ chỉ dùng qua giám hộ; quyền app tăng theo tuổi/gia cảnh/quốc gia.
- App chỉ mở khi đủ tuổi, có tài khoản/giấy tờ/tiền/mạng cần thiết. Dating/creator/casino/rượu và nội dung 18+ khóa cứng dưới 18; import/revert/deep link không bypass.
- Quan hệ đồng tính trên app dựa trên thông số xu hướng/hấp dẫn lãng mạn–tình dục của player/NPC và quyết định riêng của đối phương: đồng ý, đồng ý có điều kiện, hoãn, từ chối hoặc đổi ý. Không mặc định mọi NPC chấp nhận, không suy diễn từ ngoại hình/nghề/avatar.
- Danh bạ là view của contact graph một nguồn sự thật. Tình một đêm hai bên chấp thuận và chọn lưu liên lạc phải tạo Person/contact/relationship/chat/memory/callback trong một transaction; reload còn nguyên. Nếu đối phương từ chối lưu liên lạc, hệ thống tôn trọng và không tạo contact giả.
- Thông báo/banner/badge/trả lời nhanh nối đúng event/NPC/vé/hạn giấy tờ/callback; bấm thông báo mở đúng ngữ cảnh, không nhân đôi hành động. Giờ yên lặng trì hoãn nhắc, không xóa must-stop.
- Ví giấy tờ/vé trên điện thoại chỉ là bản hiển thị của giấy tờ/vé thật trong ledger; mất điện thoại không làm mất passport nhưng có thể mất boarding pass hiển thị và phải khôi phục qua tài khoản/quầy.
- Mất/hỏng điện thoại không xóa save game, contact graph hay timeline; chỉ ảnh hưởng khả năng liên lạc, thông báo, app và dữ liệu chưa sao lưu trong đời sống nhân vật theo quy tắc đã báo trước.
- Pin/mạng/dữ liệu ảnh hưởng hành động thật nhưng không biến thành AFK: cảnh báo sớm, lựa chọn sạc/Wi-Fi/tiết kiệm dữ liệu, tóm tắt khi nhảy thời gian.

### P0 điện thoại

- **P0-PHN-01:** cổng tuổi/sở hữu/app/deep link; 0 bypass 18+ qua import/revert/thông báo.
- **P0-PHN-02:** contact graph transaction và ca tình một đêm → danh bạ → reload → chat/aftercare/callback.
- **P0-PHN-03:** agency quan hệ đồng tính và mọi quan hệ: thông số nhân vật + quyết định đối phương, không mặc định/suy diễn.
- **P0-PHN-04:** thông báo/badge/trả lời nhanh idempotent, đúng must-stop, riêng tư khóa màn hình.
- **P0-PHN-05:** mất/hỏng/hết pin/mất mạng không xóa save/contact/timeline và có đường khôi phục thực tế.

## 10. BGM xuyên S27–S33

- BGM phản ánh bối cảnh nhưng không thay đổi logic: nhạc lãng mạn không tạo đồng thuận, nhạc casino không tăng thắng, nhạc tang lễ không ép cảm xúc/hậu quả.
- Resolver ưu tiên hard gate tuổi/an toàn, phase sự kiện, địa điểm/văn hóa, mood, giờ/thời tiết/mùa; chuyển cảnh crossfade theo phrase, ducking khi thoại/thông báo/stinger.
- Chỉ tải family hiện tại sau khi người chơi bật nhạc; shell 0 byte audio, prefetch tối đa một family, tôn trọng Save-Data/mạng chậm, cache LRU và fallback im lặng.
- Catalog lõi dùng nhạc nguyên bản/CC0/CC BY/public domain đủ quyền; manifest tách composition/arrangement/recording/sample, hash, attribution, hạn dùng và AI provenance. Credits trong game và NOTICE sinh từ cùng manifest.
- Import BGM pack qua S30 phải qua LicenseGate; gỡ/rollback pack dừng track liên quan và chuyển fallback an toàn.

### P0 BGM

- **P0-BGM-01:** lái UI bật/tắt/volume/adaptive/tab ẩn/crossfade/ducking trên desktop/mobile.
- **P0-BGM-02:** audit license/credits/hash/hạn dùng; track thiếu quyền bị chặn trước khi phát/tải.
- **P0-BGM-03:** hard gate trẻ em/tang lễ/cấp cứu/adult context và lazy-load/cache theo ngân sách.

## 11. Thứ tự P0 ưu tiên triển khai

1. **Transaction + idempotency + revision** cho save, contact graph, vé/tiền, import và thông báo.
2. **Validator tuổi/giám hộ/đồng thuận/identity/ledger** dùng chung UI, điện thoại, import, revert và pack.
3. **Migration/import file thật/rollback** với fixture valid/invalid và bằng chứng reload bền.
4. **Hybrid must-stop** cho giấy tờ/vé/quota/callback/payroll/thai kỳ/sinh nhật/hết hạn lưu trú; log 100 cú nhảy.
5. **Agency quan hệ** gồm đồng tính: thông số nhân vật, quyết định đối phương, danh bạ bền vững, aftercare/callback.
6. **Timeline đối soát ledger/routine** và audit sai tuổi/identity/nhánh.
7. **Settings tách lớp + accessibility + 3D disabled + BGM license/gate**.
8. **Empty/error/locked/quota/tải lạnh** có lý do, bước tiếp, số đo và rollback.

## 12. Acceptance tests

### S27 passport/visa/vé

- `LOG2733-01` Trẻ 0 tuổi không tự nộp passport/visa/mua vé/đi quốc tế; luồng qua giám hộ đúng tuổi.
- `LOG2733-02` Thiếu passport còn hạn bị chặn mua/check-in quốc tế với lý do và bước bổ sung.
- `LOG2733-03` Visa rớt có lý do, cooldown/nộp lại đúng quy tắc, reload không reroll.
- `LOG2733-04` Visa đậu nhưng hết hạn trước chiều về bị cảnh báo/chặn hoặc yêu cầu đổi lịch.
- `LOG2733-05` Quá cảnh cần visa bị phát hiện trước thanh toán.
- `LOG2733-06` Vé đổi/hoàn/no-show/hủy chuyến ghi ledger đúng một lần khi bấm đúp/reload.
- `LOG2733-07` Nhảy tháng dừng ở phỏng vấn/kết quả visa/check-in/boarding/hết hạn lưu trú.
- `LOG2733-08` Mất passport/điện thoại có báo mất/cấp lại/khôi phục boarding pass, không mất giấy tờ gốc vô lý.

### S28 save/checkpoint/revert

- `LOG2733-09` Lưu/reload giữ nhân vật, NPC/contact, tiền, giấy tờ, vé, điện thoại, timeline và quota.
- `LOG2733-10` Crash giữa ghi save khôi phục revision cũ hoặc mới hoàn chỉnh, không trạng thái nửa vời.
- `LOG2733-11` Quota đầy báo rõ, không xóa contact/checkpoint khóa/asset đang tham chiếu.
- `LOG2733-12` Hai tab sửa cùng save phát hiện xung đột revision, không ghi đè lặng lẽ.
- `LOG2733-13` Checkpoint trước hành động không quay lui; undo revert hoạt động.
- `LOG2733-14` Revert tạo nhánh, nhánh cũ còn truy cập được nếu chưa xác nhận xóa.
- `LOG2733-15` Revert về dưới 18 khóa dating/creator/casino/rượu/điện thoại/tiền/nghề theo tuổi.
- `LOG2733-16` Reload/revert/import không reroll visa/quan hệ/thai kỳ/đầu tư/phần thưởng.
- `LOG2733-17` Migration 6 fixture save cũ thành công hoặc rollback nguyên vẹn.
- `LOG2733-18` Save từng bật 3D migration sang 2D, 0 mất dữ liệu và 0 request GLB.

### S29 `.lifechar`

- `LOG2733-19` File `.lifechar` valid import qua preview, xác nhận, reload còn nguyên.
- `LOG2733-20` File hỏng/hash sai/schema không hỗ trợ bị chặn, save cũ nguyên vẹn.
- `LOG2733-21` Preview sandbox không ghi save, không cấp tiền/quan hệ/giấy tờ, không chạy script.
- `LOG2733-22` Trùng person/identity hiện xung đột và không ghi đè mặt/NPC lặng lẽ.
- `LOG2733-23` File khai dưới 18 nhưng mở 18+/nghề/visa/tiền trái logic bị validator chặn/hạ quyền.
- `LOG2733-24` Asset thiếu/license không rõ dùng fallback đúng identity hoặc chặn phần liên quan.
- `LOG2733-25` Export loại token/EXIF GPS/đường dẫn máy/dữ liệu riêng tư không cần thiết.

### S30 `.lifepack/.zip`

- `LOG2733-26` Pack valid cài nguyên tử, reload còn nội dung và credits/license đúng.
- `LOG2733-27` Path traversal bị chặn trước khi ghi file.
- `LOG2733-28` Symlink bị chặn hoặc bỏ qua an toàn, không đọc ngoài sandbox.
- `LOG2733-29` Zip bomb/tỷ lệ nén bất thường bị chặn theo giới hạn.
- `LOG2733-30` Script/HTML/MIME giả không được thực thi/hiển thị như asset hợp lệ.
- `LOG2733-31` Duplicate entry/hash mismatch/thiếu manifest bị chặn với lý do rõ.
- `LOG2733-32` Xung đột version/asset/storylet/BGM hiện diff và lựa chọn xử lý.
- `LOG2733-33` Gỡ pack không phá save/contact/timeline; fallback đúng identity.
- `LOG2733-34` Rollback pack khôi phục revision trước, 0 orphan/duplicate.
- `LOG2733-35` Pack storylet không bypass tuổi/đồng thuận/quota/ledger/must-stop.
- `LOG2733-36` Pack BGM thiếu quyền/hết hạn/hash sai bị LicenseGate chặn trước phát/tải.

### S31 Life Recap/timeline

- `LOG2733-37` Timeline một tuần khớp routine, tiền, quan hệ, giấy tờ và callback.
- `LOG2733-38` Tóm tắt tháng/năm khớp payroll, học/làm, sức khỏe và biến cố must-stop.
- `LOG2733-39` Lọc/tìm theo NPC/loại/năm/nhánh trả đúng mốc, tìm không dấu hoạt động.
- `LOG2733-40` Audit timeline 0 sự kiện sai tuổi, 0 identity mismatch, 0 callback trùng/orphan.
- `LOG2733-41` Mốc nhánh khác không lẫn vào nhánh hiện tại; chuyển nhánh xem đúng lịch sử.
- `LOG2733-42` Snapshot ảnh đúng identity/tuổi/outfit/bối cảnh.
- `LOG2733-43` Export recap tôn trọng ẩn mốc nhạy cảm và dữ liệu trẻ em/giấy tờ/vị trí.

### S32 settings/accessibility/BGM

- `LOG2733-44` Cỡ chữ/tương phản/focus/aria/target/reduced-motion có hiệu lực thật desktop/mobile.
- `LOG2733-45` 3D disabled: network log 0 chunk/GLB/texture 3D, UI nói rõ đang phát triển nếu hiện.
- `LOG2733-46` Settings thiết bị không bị import/revert ghi đè; settings save đi theo save đúng lớp.
- `LOG2733-47` BGM không autoplay trước tương tác; mute/volume lưu cấp thiết bị.
- `LOG2733-48` BGM crossfade/ducking không che thoại/thông báo quan trọng.
- `LOG2733-49` Tab ẩn fade/pause BGM, quay lại không phát bất ngờ.
- `LOG2733-50` BGM hard gate trẻ em/tang lễ/cấp cứu/adult context đúng bối cảnh.
- `LOG2733-51` BGM lazy-load shell 0 byte audio, chỉ tải family hiện tại và tôn trọng Save-Data.
- `LOG2733-52` Credits/NOTICE khớp manifest license/hash/attribution.
- `LOG2733-53` Đổi settings/BGM/tốc độ không đổi seed/quota/tiền/điểm/kết quả.

### S33 empty/error/locked/quota/tải lạnh

- `LOG2733-54` Chưa có nhân vật không hiện hình nhân vật mặc định và có bước tạo/chọn rõ.
- `LOG2733-55` Empty danh bạ/vé/save/pack nói lý do và hành động tiếp khả thi.
- `LOG2733-56` Locked theo tuổi/giấy tờ/tiền hiện điều kiện và ngày/tuổi đủ điều kiện.
- `LOG2733-57` Quota ngày/tuần hiện mức đã dùng, thời điểm hồi và hành động tiêu quota.
- `LOG2733-58` Nhảy thời gian/chia nhỏ jump/reload không farm quota hoặc xóa cooldown.
- `LOG2733-59` Lỗi file/mạng/quota/license/asset thiếu phân biệt rõ và có thử lại/rollback an toàn.
- `LOG2733-60` Skeleton đúng layout, không hiện dữ liệu sai, không nhảy nội dung gây mất thao tác.
- `LOG2733-61` Tải lạnh desktop/mobile đạt ngân sách, 0 console/ảnh hỏng/tràn ngang.
- `LOG2733-62` Offline chơi save cá nhân, xem giấy tờ/vé/timeline đã tải và BGM cache hợp lệ.

### Điện thoại xuyên màn

- `LOG2733-63` Trẻ 0–2 không sở hữu điện thoại; quyền app tăng đúng tuổi/giám hộ/gia cảnh.
- `LOG2733-64` Deep link/thông báo/import/revert không bypass app 18+/dating/creator/casino.
- `LOG2733-65` Tình một đêm đồng thuận + lưu liên lạc tạo contact transaction, reload còn, chat/aftercare/callback tiếp tục.
- `LOG2733-66` Đối phương từ chối lưu liên lạc thì không tạo contact giả và tôn trọng no-contact/block.
- `LOG2733-67` Quan hệ đồng tính dựa thông số xu hướng/hấp dẫn và quyết định đối phương; không mặc định/suy diễn.
- `LOG2733-68` NPC đồng ý có điều kiện/hoãn/từ chối/đổi ý được tôn trọng ở chat/date/thân mật.
- `LOG2733-69` Badge/banner/trả lời nhanh idempotent, mở đúng event/NPC/vé/hạn giấy tờ.
- `LOG2733-70` Giờ yên lặng trì hoãn nhắc nhưng không xóa must-stop/callback.
- `LOG2733-71` Khóa màn hình không lộ nội dung nhạy cảm theo cài đặt riêng tư.
- `LOG2733-72` Mất/hỏng/hết pin/mất mạng không xóa save/contact/timeline; có khôi phục thực tế.
- `LOG2733-73` Ví vé/giấy tờ trên điện thoại khớp ledger; mất máy không làm mất passport gốc.
- `LOG2733-74` Pin/mạng/dữ liệu ảnh hưởng hành động có cảnh báo và lựa chọn, không AFK trống.

### Bằng chứng tổng

- `LOG2733-75` Lái UI thật S27–S33 desktop và mobile, mỗi màn có screenshot trạng thái thường/khóa/lỗi.
- `LOG2733-76` Log 100 cú nhảy gồm payload, must-stop, delta ledger/quota, repeat hash và CTA tiếp theo.
- `LOG2733-77` Fuzz tuổi/quan hệ/save/import đạt 0 sai tuổi, 0 mất NPC, 0 orphan/duplicate/reroll.
- `LOG2733-78` Simulation tuần/tháng/năm đối soát routine, payroll, quota, timeline và callback.
- `LOG2733-79` Network log chứng minh lazy-load, BGM shell 0 byte, 3D 0 GLB và asset theo surface.
- `LOG2733-80` Bảng điểm từng màn desktop/mobile kèm P0 còn mở; không tuyên bố >8,5 khi còn P0.

## 13. Cổng >8,5

Chỉ tuyên bố S27–S33 đạt >8,5 khi đồng thời có:

- Mỗi màn >8,5 riêng desktop và riêng mobile, không lấy trung bình che màn yếu.
- 0 P0 mở trong passport/visa/vé, save/migration, import/rollback, timeline, settings/BGM, điện thoại và trạng thái lỗi/khóa.
- File thật valid/invalid, migration fixture, crash/quota/hai tab, rollback và reload bền đã lái UI.
- Log 100 jump, fuzz tuổi/quan hệ/save/import, simulation tuần/tháng/năm và network log đạt invariant.
- Screenshot S27–S33 desktop/mobile ở trạng thái thường, khóa, lỗi, quota và sau reload.
- BGM license/credits/hash và điện thoại agency/riêng tư/contact graph có bằng chứng runtime, không chỉ spec/asset.
