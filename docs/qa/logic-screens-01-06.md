# Một Đời · Lifeline — Gameplay logic S01–S06

> Phạm vi ưu tiên: **S01 Home chưa save · S02 Home có save/Chơi tiếp · S03 Tạo nhân vật · S04 Avatar picker/sticker · S05 Cuộc sống/Sự kiện tiếp theo · S06 Header clock/menu/tìm kiếm**.
>
> Mục tiêu: mọi nút/control đều thực hiện được hoặc khóa có lý do; tiền điều kiện, hậu quả, thời gian, tuổi, tiền, năng lượng, lịch, identity và save đều đúng logic thực tế. Tài liệu này là chuẩn sửa/nghiệm thu, không tự nó là bằng chứng runtime đã đạt.

## 0. Kết luận và điểm xuất phát

Theo fast review UI/UX mới nhất, điểm tạm thời:

| Màn | Desktop | Mobile | Chặn chính |
|---|---:|---:|---|
| S01 Home chưa save | 7,9 | 7,8 | Chưa gate build mới: không bịa nhân vật, tải lạnh |
| S02 Home có save/Chơi tiếp | 8,0 | 7,9 | Migration/identity regression chưa chứng minh |
| S03 Tạo nhân vật | 8,0 | 7,8 | Crop đầu/chân/cằm, CTA sticky, chặn 50 chưa screenshot mới |
| S04 Avatar picker/sticker | 7,7 | 7,5 | Sticker part QC, fringe/nền trắng, background resolver |
| S05 Cuộc sống/Sự kiện tiếp theo | 7,7 | 7,5 | Routine theo giờ, 3–7 quyết định/tuần, 100 jump payload |
| S06 Header clock/menu/tìm kiếm | 7,6 | 7,4 | Nhãn hybrid, popover/focus/aria, landscape |

**Chưa màn nào >8,5.** Không cộng điểm từ spec/asset/contact sheet. Chỉ nâng điểm khi lái UI thật trọn luồng desktop + mobile, reload/save, screenshot và log chứng minh.

## 1. Hợp đồng logic dùng chung cho mọi nút

### 1.1. Không có nút chết

Mọi nút/control trên S01–S06 phải thuộc đúng một trạng thái:

1. **Thực hiện được:** bấm là có kết quả nhìn thấy, chuyển màn, mở panel, thay đổi state hoặc bắt đầu tác vụ có tiến trình.
2. **Khóa có lý do:** disabled/khóa kèm điều kiện còn thiếu, bước tiếp theo và ngày/mốc đủ điều kiện nếu liên quan tuổi/thời gian.
3. **Ẩn có chủ đích:** chỉ ẩn khi tính năng không thuộc ngữ cảnh; không ẩn để che lỗi chưa làm.
4. **Đang xử lý:** có spinner/tiến trình, chống bấm đúp, hủy được nếu tác vụ dài và an toàn.
5. **Lỗi:** báo nguyên nhân cụ thể, giữ dữ liệu người chơi đã nhập, có Thử lại/Export/Quay lại an toàn.

Cấm: nút bấm không phản hồi; toast thành công trước khi commit; nút mở màn trống; CTA dẫn tới tính năng “sắp có” mà không ghi rõ; khóa chỉ bằng màu mà không có chữ lý do.

### 1.2. Action contract bắt buộc

Mỗi action gameplay phải khai báo và thực thi thống nhất:

```yaml
action_id: stable_id
screen: S01..S06
preconditions: [age, legal, document, money, energy, schedule, relationship, consent, identity, save_state]
duration_game: minutes_or_days
energy_cost: number
money_delta: ledger_entries
cooldown_quota: rule
outcome: deterministic_seed_or_explicit_random
consequences: [immediate, delayed_callback, memory, timeline]
idempotency_key: save_id + action_instance_id
disabled_reason: specific_reason_and_next_step
```

Resolver kiểm tra theo thứ tự: **tuổi phát triển → luật quốc gia → giấy tờ → giám hộ → quan hệ/đồng thuận → tiền → lịch/năng lượng → cooldown/quota → identity/asset → save/version**. UI ẩn/khóa nút chưa đủ; state resolver cũng phải từ chối action sai điều kiện khi gọi trực tiếp, import, revert hoặc nhảy thời gian.

### 1.3. Thời gian thực tế — hybrid

Chuẩn vận hành:

- **Scene:** chat/date/phỏng vấn/khám/ceremony chạy chậm; quyết định quan trọng tự pause.
- **Day:** ngày thường 60–120 giây thật, 1–3 beat; routine ngủ/học/làm/ăn/di chuyển tự chạy nhưng sinh ledger/ký ức/hệ quả.
- **Week:** nhịp mặc định trưởng thành 5–8 phút thật/tuần, 3–7 beat đáng chơi.
- **Month/Season:** lương, chi phí, học tập, sức khỏe, quan hệ kết toán theo mốc.
- **Year/Chapter:** năm đầy đủ 1,5–3 giờ thật; chế độ chương 25–45 phút/năm, vẫn dừng must-stop.

Mọi hành động tốn **thời lượng + năng lượng + lịch trống**. Không thể đi làm/học đủ ngày, ngủ đủ giấc rồi vẫn dùng hết mọi quota sâu. Nhảy thời gian phải:

- dừng ở must-stop đầu tiên: sinh nở, nguy kịch/tử vong, cưới/ly hôn, nhận/mất việc, phỏng vấn cuối, thi quyết định, chuyến bay/du thuyền, hạn visa/giấy tờ, nợ lớn, khủng hoảng NPC thân, quyết định 18+ cần đồng thuận;
- kết toán lương/chi phí/quota/cooldown/KPI/quan hệ qua ledger một nguồn;
- có payload quyết định/NPC/callback/lịch hẹn/biến động/micro-beat/khoảng lặng có nội dung;
- không hồi quota trong cùng ngày, không cộng dồn lượt chưa dùng thành farm, không reroll khi reload/revert/hai tab/bấm đúp.

Hiện runtime đã có routine tóm tắt, must-stop, lương tháng thật, quota tuần 35 random/70 app và chống farm chia nhỏ jump; **chưa đủ** lịch routine theo giờ/ngày, Week loop đo được và log 100 jump.

### 1.4. Tuổi và agency

- Tuổi tính theo ngày sinh + đồng hồ game + múi giờ cư trú; đủ tuổi đúng sinh nhật, trừ rule năm học/năm lịch ghi rõ.
- **0 tuổi:** không trường lớp, điện thoại riêng, tiền/ngân hàng, nghề, dating, lái xe; lựa chọn qua giám hộ, y tế, ăn ngủ, gia đình.
- **1–2:** nhà trẻ có điều kiện qua giám hộ; không tự đi xa/tài khoản/mua sắm.
- **3–5:** mầm non/mẫu giáo; thiết bị kiểm soát; không mạng xã hội/dating/lao động.
- **6–10:** tiểu học/club/tiền tiêu vặt; không nghề chính thức/vay/lái xe máy-ô tô/dating/18+.
- **11–14:** THCS, điện thoại/mạng xã hội có kiểm soát; không sex/sex talk/dating người lớn/creator/rượu/casino/kết hôn/con.
- **15–17:** THPT/học nghề/việc làm thêm hợp lệ/tài khoản giới hạn; vẫn khóa cứng mọi 18+, kết hôn/con/casino/rượu/creator.
- **18+:** quyền người lớn theo giấy tờ/tiền/đồng thuận; 18 không tự có bằng cấp/nhà/xe/lương cao/visa.
- **60+:** tự quyết; nghỉ hưu/lái xe/du lịch theo đóng góp, sức khỏe và luật, không mặc định mất năng lực.

Còn một event/action sai tuổi lọt qua là **P0**, logic tối đa 8,0.

### 1.5. Identity và hình ảnh

- Một người = một `person_id + identity_id + gene_id + seed + reference portrait` đã khóa.
- Đổi màn/outfit/background/pose/reload/revert/import không random lại mặt.
- Ảnh photoreal/event/Douyin/ceremony chưa gắn `identity_id` chỉ là archetype/anonymous; **cấm gán cho nhân vật có tên** nếu khác mặt.
- Thiếu variant đúng identity thì dùng cutout/portrait của chính nhân vật trên plate trống người; không fallback mặt khác.
- Không nền trắng trống ở profile/dating/event hero; không crop mất đầu/chân/cằm; thumbnail và preview phải cùng người.
- Trẻ em đúng tuổi, kín đáo, không makeup/pose/outfit người lớn; gợi cảm chỉ nữ/người trưởng thành 18+ đúng bối cảnh/dress code.

### 1.6. Save, idempotency, hai tab

- Autosave/checkpoint ghi nguyên tử, có `schemaVersion`, checksum/revision và trạng thái Đang lưu/Đã lưu/Chưa lưu/Lưu thất bại.
- Bấm đúp, reload, hai tab, Back trình duyệt không nhân đôi tiền/điểm/quota/giao dịch/callback.
- Tab cũ ghi revision cũ phải bị từ chối/hợp nhất an toàn, không ghi đè lặng lẽ.
- Về Home: pause đồng hồ → tự lưu → xác nhận theo rủi ro → Home; Chơi tiếp khôi phục đúng ngữ cảnh/quyết định đang chờ.
- Migration save cũ idempotent: chạy lại không đổi mặt, tiền, tuổi, quan hệ, callback hoặc giấy tờ.

---

## 2. S01 — Home chưa save

### 2.1. Trạng thái đúng

- Không hiện nhân vật mặc định, avatar mẫu như thể đã có cuộc đời, tên/tuổi/thành phố giả.
- CTA chính là **Cuộc đời mới**.
- Đồng hồ của cuộc đời nào cũng không chạy ở Home.
- Nếu IndexedDB/local storage lỗi hoặc bị chặn, vẫn hiện Home + cảnh báo lưu trữ + hướng xử lý; không màn trắng/vòng lặp tải.

### 2.2. Ma trận nút/control

| Nút/control | Tiền điều kiện | Hậu quả đúng | Thời gian/tuổi | Lỗi/khóa |
|---|---|---|---|---|
| Cuộc đời mới | Không cần save | Mở S03 với nháp mới hoặc hỏi tiếp tục nháp cũ nếu có | Chưa tạo tuổi/đồng hồ cho tới khi xác nhận bắt đầu | Nếu có nháp dở: Tiếp tục nháp / Bỏ nháp / Tạo mới |
| Sơ sinh 0 tuổi | Chọn từ Cuộc đời mới | Tạo preset 0 tuổi, gia đình/giám hộ, nghề trống | Bắt đầu 01/01/2026 hoặc ngày sinh đã chọn; không giấy tờ cá nhân/nghề/điện thoại | Không cho chọn nghề/tài sản/dating ở bước này |
| Nhập tuổi 0–49 | Số nguyên 0–49 | Mở S03 đúng tuổi, backstory hợp lệ theo tuổi | 50+ bị chặn; tuổi càng cao backstory càng phải nhất quán học/nghề/tài sản/nợ/quan hệ | Nhập chữ/số âm/50+: báo rõ khoảng hợp lệ, giữ giá trị cũ |
| Random cuộc đời | Có seed mới | Random nhân vật/quốc gia/thành phố/gia đình/tính cách/chỉ số; cho khóa từng nhóm/random lại từng phần | Tuổi random vẫn 0–49; trẻ em không random nghề/dating/tài sản người lớn | Random lại không đổi phần đã khóa; seed hiển thị/lưu để tái lập |
| Cuộc đời đã lưu | Có ít nhất 1 save | Mở danh sách save/checkpoint/nhánh | Không chạy đồng hồ khi chỉ xem danh sách | Chưa save: ẩn hoặc disabled “Chưa có cuộc đời nào được lưu” |
| Nhập cuộc đời/pack | File hợp lệ, đủ dung lượng | Preview sandbox → validator → xác nhận → tạo save mới, không ghi đè lặng lẽ | Validator tuổi/identity/license/hash; file chứa event sai tuổi/18+ bị chặn | File hỏng/script/path traversal/hash sai: từ chối, giữ nguyên Home |
| Cài đặt | Luôn mở được | Âm thanh/BGM, cỡ chữ, reduced-motion, ngôn ngữ, lưu trữ, accessibility | Cài đặt thiết bị không làm đổi tuổi/tiền/quota trong save | 3D chỉ hiện disabled “Đang phát triển”, không tải WebGL/GLB |
| Trợ giúp | Luôn mở được | Hướng dẫn chơi, phím tắt, quyền riêng tư/save local, nguồn dữ liệu/license | Không bắt đầu đồng hồ | Link/nguồn lỗi phải báo, không nút chết |
| Âm thanh/BGM | Sau tương tác người dùng mới phát | Bật/tắt/volume lưu cấp thiết bị | Không autoplay trước gesture; Home dùng nhạc menu nguyên bản/CC0 nếu bật | Thiếu quyền/license track: fallback im lặng + log, không phát track không rõ quyền |

### 2.3. P0 S01

- **P0-S01-01:** Home chưa save còn hiện nhân vật mặc định hoặc CTA Chơi tiếp giả.
- **P0-S01-02:** Nhập tuổi 50+ vẫn tạo được, hoặc tuổi trẻ em có nghề/tài sản/dating người lớn.
- **P0-S01-03:** Import file invalid vẫn ghi save/ghi đè dữ liệu.
- **P0-S01-04:** Đồng hồ chạy ở Home làm nhân vật già đi/ quota reset ngoài gameplay.
- **P0-S01-05:** Tải lạnh/màn trắng/lưu trữ lỗi không có đường phục hồi.

---

## 3. S02 — Home có save / Chơi tiếp

### 3.1. Trạng thái đúng

Thẻ Chơi tiếp phải đúng **người, mặt, tuổi, ngày-giờ game, thành phố, nghề/trạng thái, tiền, độ khó, thời điểm lưu và ngữ cảnh đang chờ**. Nếu nhân vật đã mất, không hiện Chơi tiếp như còn sống; thay bằng Life Recap / Tiếp tục bằng con cháu nếu có / Revert checkpoint / Cuộc đời mới.

### 3.2. Ma trận nút/control

| Nút/control | Tiền điều kiện | Hậu quả đúng | Thời gian/tuổi | Lỗi/khóa |
|---|---|---|---|---|
| Chơi tiếp | Save hợp lệ, migration thành công | Vào đúng module/scene/quyết định gần nhất; đồng hồ tiếp tục từ thời gian đã lưu | Không cộng thời gian thật ngoài game vào tuổi/quota/lương | Save hỏng/migration lỗi: giữ bản gốc, hiện Export/Thử khôi phục/Checkpoint khác |
| Checkpoint/Revert | Có checkpoint/nhánh | Preview tuổi/ngày/tiền/quan hệ khác biệt → xác nhận → tạo nhánh hoặc quay lại theo luật | Revert về tuổi nhỏ khóa lại quyền người lớn; callback nhánh cũ không rò | Không reroll outcome đã biết; undo revert nếu còn dữ liệu |
| Cuộc đời đã lưu | Có save | Danh sách slot/checkpoint/nhánh, tìm/sắp xếp theo gần nhất | Xem danh sách không chạy đồng hồ | Save trùng tên vẫn phân biệt bằng tuổi/thành phố/ngày lưu/seed |
| Mở save khác | Save đích hợp lệ | Pause + lưu save hiện tại nếu đang chơi → chuyển save | Mỗi save giữ đồng hồ/quota/identity riêng | Hai tab cùng save: cảnh báo revision, không ghi đè |
| Đổi tên/ghi chú | Save tồn tại | Cập nhật metadata, không đổi gameplay | Không đổi ngày sinh/tuổi/tiền | Tên rỗng/quá dài: báo lỗi tại trường |
| Export save/nhân vật | Save tồn tại, đủ quyền asset | Xuất file có manifest/hash/identity bundle; asset không có quyền phân phối bị loại/ghi rõ | Export không làm tiến thời gian | Thiếu variant: giữ identity bundle, không thay mặt khác |
| Xóa save | Xác nhận hai bước, ghi rõ tên/tuổi | Xóa đúng slot/checkpoint đã chọn; thẻ Chơi tiếp cập nhật save gần nhất khác hoặc S01 | Không xóa save khác/nhánh không chọn | Đang mở ở tab khác: chặn/cảnh báo trước |
| Cuộc đời mới | Không ghi đè save cũ | Mở S03 tạo save riêng | Tuổi 0–49, backstory hợp lệ | Nếu quota lưu trữ đầy: báo dung lượng và đường export/xóa |
| Nhập cuộc đời/pack | File valid | Preview → validator → save mới/namespace pack | Chặn sai tuổi/18+/identity xung đột | Hash/license/script invalid: rollback, save cũ nguyên vẹn |
| Life Recap | Nhân vật đã mất hoặc có timeline | Xem chương đời, mốc, nguyên nhân-hệ quả, checkpoint liên quan | Recap không sửa quá khứ | Thiếu dữ liệu cũ: ghi “chưa ghi nhận”, không bịa sự kiện |
| Tiếp tục bằng con/cháu | Có người thừa kế còn sống, đủ điều kiện agency | Chuyển nhân vật chính, giữ gia phả/tài sản/nợ/quan hệ theo thừa kế | Trẻ thừa kế vẫn qua giám hộ; không tự có quyền người lớn | Chưa có thừa kế: disabled + lý do |
| Cài đặt/Trợ giúp | Luôn mở được | Như S01, không đổi state save | Không chạy đồng hồ | 3D disabled, không tải chunk 3D |

### 3.3. P0 S02

- **P0-S02-01:** Chơi tiếp sai người/mặt/tuổi/thành phố/ngữ cảnh hoặc mất quyết định đang chờ.
- **P0-S02-02:** Migration save cũ đổi mặt/tiền/quan hệ/giấy tờ hoặc chạy lại migration làm đổi tiếp.
- **P0-S02-03:** Xóa/export/import nhầm slot, ghi đè lặng lẽ, hai tab làm mất tiến trình.
- **P0-S02-04:** Nhân vật đã mất vẫn Chơi tiếp như còn sống; revert tuổi nhỏ vẫn giữ quyền 18+/nghề/tiền người lớn.
- **P0-S02-05:** Thời gian thật ngoài game bị cộng vào tuổi/lương/quota khi mở lại.

---

## 4. S03 — Tạo nhân vật

### 4.1. Trạng thái đúng

- Preview 2D lớn, cân bằng: desktop khoảng 34–40% chiều ngang, mobile khoảng 38–45vh; không khoảng đen thừa, không crop đầu/chân/cằm.
- Tuổi bắt đầu chỉ **0 sơ sinh mặc định** hoặc **nhập 0–49**; 50+ bị chặn.
- Mọi lựa chọn phải sinh backstory hợp lệ theo tuổi, quốc gia, gia đình, học vấn, nghề, tài sản, nợ, quan hệ và giấy tờ.
- Chưa bấm Bắt đầu/Chào đời thì chưa tạo save chính thức, chưa chạy đồng hồ, chưa trừ quota/tiền.

### 4.2. Ma trận nút/control

| Nút/control | Tiền điều kiện | Hậu quả đúng | Thời gian/tuổi | Lỗi/khóa |
|---|---|---|---|---|
| Tên/họ | Tên hợp lệ theo văn hóa/quốc gia | Lưu tên khai sinh + tên gọi; đổi quốc gia chỉ đổi hiển thị nếu chọn | Sơ sinh do giám hộ đặt tên; người lớn tự chọn/đổi theo thủ tục | Tên rỗng/ký tự nguy hiểm: báo tại trường, không mất dữ liệu khác |
| Giới/tính cách/trình bày | Lựa chọn hợp lệ | Ảnh hưởng avatar/outfit/xưng hô theo lựa chọn, không ép khuôn mẫu nghề/tính cách | Trẻ em trình bày đúng tuổi, không sexualize | Không suy diễn xu hướng/hấp dẫn từ giới/ngoại hình |
| Xu hướng/hấp dẫn nếu có | Chỉ khai báo/điều chỉnh rõ ở nhân vật trưởng thành; trẻ em không gắn nhãn lãng mạn/tình dục | Lưu thông số riêng cho player; NPC vẫn tự quyết đồng ý/hoãn/từ chối | Dưới 18 không dating/sex/creator; trưởng thành mới mở quan hệ lãng mạn/thân mật | Không mặc định mọi NPC chấp nhận; không suy diễn từ nghề/ngoại hình |
| Quốc gia/thành phố sinh/sống | Địa điểm tồn tại trong dữ liệu | Đặt múi giờ, luật tuổi, ngôn ngữ, trường/nghề/giấy tờ, heritage/nơi sinh tách riêng | Đổi nước không tự cấp passport/visa/quyền cư trú | Thành phố không thuộc quốc gia: chặn và gợi ý đúng |
| Slider/nhập tuổi | 0–49 | Preview tiến hóa đúng mốc, backstory/quyền cập nhật ngay | 0 nghề trống; 6+ trường; 15–17 việc làm thêm giới hạn; 18+ quyền người lớn có điều kiện | 50+ chặn; kéo tuổi không giữ bằng cấp/nghề/vợ chồng/con không hợp lệ |
| Gia đình/tầng lớp | Phù hợp tuổi/quốc gia | Sinh cha mẹ/giám hộ, anh chị em, thu nhập/nợ/tài sản gia đình, gene/heritage | Trẻ em phụ thuộc giám hộ; giàu/nghèo ảnh hưởng cơ hội/chi phí thật | Không cho sơ sinh tự sở hữu nhà/xe/tiền lớn ngoài quỹ giám hộ ghi rõ |
| Tính cách/chỉ số | Tổng điểm/trần theo độ khó | Ảnh hưởng lựa chọn/NPC/học/nghề, điểm cộng ít và có đánh đổi | Chỉ số trẻ em là tiềm năng/phát triển, không phải năng lực nghề người lớn | Không build hoàn hảo mọi trục; random lại giữ phần đã khóa |
| Học vấn/nghề backstory | Đủ tuổi + thời gian học/kinh nghiệm | Sinh bằng cấp/chứng chỉ/kinh nghiệm/lương/nợ học nhất quán | 6 tuổi không đại học; 16 không nghề toàn thời gian người lớn; 35 có thể có nghề/tài sản/nợ | Nghề cần giấy phép: phải có chứng chỉ hoặc khóa + lý do |
| Quan hệ/con cái backstory | Trưởng thành, NPC đủ tuổi/đồng thuận trong backstory | Sinh bạn đời/con/gia phả có tuổi/identity/gene hợp lệ | Dưới 18 không vợ/chồng/con; con không lớn hơn cha mẹ hợp lý | NPC backstory không trùng identity với player/anh chị em mặc định |
| Tài sản/nợ ban đầu | Tuổi/thu nhập/tín dụng/gia đình hợp lệ | Ledger mở đầu truy vết được: tiền, nợ, nhà/xe, chi phí | Trẻ em tài sản do giám hộ giữ; người lớn vay theo khả năng trả | Không tiền vô hạn/nhà xe miễn phí không nguồn |
| Độ khó | Chọn Dễ/Thường/Khó/Sinh tồn | Ảnh hưởng kinh tế, cơ hội, rủi ro, điểm cộng; ghi rõ trước khi bắt đầu | Không hạ cổng tuổi/đồng thuận/identity ở mọi độ khó | Đổi độ khó giữa đời nếu cho phép phải ghi timeline và không farm |
| Random từng phần/toàn bộ | Phần chưa khóa | Random seed mới cho phần chọn, preview/backstory cập nhật đồng bộ | Random trẻ em không sinh quyền người lớn; random người lớn không sinh backstory phi thời gian | Khóa nhóm nào thì random không đổi nhóm đó |
| Khóa/mở khóa nhóm | Luôn dùng được | Giữ quốc gia/gia đình/tính cách/avatar khi random phần khác | Không khóa mâu thuẫn tuổi/nghề/quốc gia | Mâu thuẫn: báo cặp lựa chọn xung đột và cách sửa |
| Chọn avatar | Mở S04 | Chọn identity đúng tuổi/giới/vùng; preview S03 cùng mặt thumbnail | Sơ sinh/trẻ em đúng age stage; người lớn photoreal/painted đúng identity | Identity B/C/procedural/flat bị quarantine khỏi mặt chính |
| Xem tiến hóa tuổi | Có identity/gene | Xem mốc 0→100+ cùng gene, chỉ preview | Không đổi tuổi bắt đầu khi xem mốc tương lai | Mốc thiếu variant: dùng mốc gần nhất không vượt tuổi + ghi giới hạn, không đổi người |
| Lưu nháp | Có thay đổi | Lưu nháp nhân vật, quay lại S01/S02 không mất lựa chọn | Nháp không chạy đồng hồ/không tạo quan hệ/tiền | Lưu lỗi: giữ form, báo thử lại/export nháp nếu có |
| Quay lại/Hủy | Có thay đổi chưa lưu | Hỏi Lưu nháp / Bỏ thay đổi / Ở lại | Không tạo save chính thức | Back trình duyệt không làm mất form lặng lẽ |
| Chào đời/Bắt đầu cuộc đời | Mọi trường hợp lệ, identity khóa, backstory nhất quán | Tạo save, khóa person/identity/gene/seed, đặt ngày-giờ/múi giờ, mở S05 với hook onboarding | 0 tuổi qua giám hộ; custom tuổi bắt đầu đúng ngày sinh suy ra; nghề/giấy tờ/quota theo tuổi | Bấm đúp chỉ tạo một save; lỗi tạo save rollback, giữ nháp |

### 4.3. P0 S03

- **P0-S03-01:** Tuổi 50+ tạo được; tuổi nhỏ có nghề/bằng cấp/tài sản/dating/giấy tờ người lớn.
- **P0-S03-02:** Preview/thumbnail/S05 khác mặt; random/filter đổi identity đã khóa.
- **P0-S03-03:** Backstory phi thời gian: con lớn hơn cha mẹ, kinh nghiệm dài hơn tuổi trưởng thành, nợ/tài sản không nguồn.
- **P0-S03-04:** Bấm Bắt đầu hai lần tạo hai save/trừ quota/nhân đôi tiền; lỗi tạo save làm mất nháp.
- **P0-S03-05:** CTA sticky che trường nhập/preview trên mobile; crop mất đầu/chân/cằm.

---

## 5. S04 — Avatar picker + sticker/recipe

### 5.1. Trạng thái đúng

- Chỉ identity painted A/photoreal đã QC được làm mặt chính; B/C/procedural/fashion SVG/flat-vector quarantine.
- Picker lọc theo tuổi/giới/vùng/quốc gia/phong cách/trang phục; tìm không dấu; random seeded tránh lặp gần.
- Sticker là 2D layered/paper-doll, không phải 3D; đổi tóc/outfit/phụ kiện/biểu cảm/background không đổi cấu trúc mặt/gene.
- Part lỗi anchor/fringe/nền trắng/ghost cổ áo/bóng trắng phải ẩn khỏi picker chính hoặc ghi runtime-ready=false.

### 5.2. Ma trận nút/control

| Nút/control | Tiền điều kiện | Hậu quả đúng | Thời gian/tuổi | Lỗi/khóa |
|---|---|---|---|---|
| Lọc giới/tuổi/vùng/quốc gia | Có identity khớp | Grid cập nhật, preview giữ người đang chọn nếu còn khớp | Lọc tuổi trẻ em chỉ hiện age stage đúng; outfit gợi cảm chỉ 18+ | Không kết quả: empty state + Xóa lọc, không hiện mặt sai tuổi |
| Lọc phong cách/trang phục | Tag tồn tại | Lọc outfit/archetype, không đổi identity đã khóa | Chùa/nhà thờ/tang lễ lịch sự; biển bikini chỉ người lớn đúng bối cảnh | Tag mâu thuẫn dress code: báo và không áp dụng cho event đó |
| Tìm kiếm | Nhập tên/tag/quốc gia | Tìm có dấu/không dấu, kết quả đúng identity | Không tìm ra nhân vật dưới 18 bằng tag 18+ | Không kết quả: gợi ý xóa lọc/từ gần đúng |
| Sắp xếp | Có danh sách | Mới nhất/phù hợp/quốc gia/tuổi theo tiêu chí ghi rõ | Không đổi identity đang chọn | Sắp xếp không làm thumbnail/preview lệch người |
| Random avatar | Pool hợp lệ theo tuổi/lọc | Chọn identity seeded, tránh lặp 12 mẫu gần nhất nếu pool đủ | Random trẻ em đúng tuổi; người lớn đúng giới/vùng đã lọc | Pool rỗng: báo nới lọc, không fallback mặt khác |
| Chọn thumbnail | Identity runtime-ready | Preview lớn cùng mặt, hiện tuổi/vùng/phong cách/background | Thumbnail không crop đầu/chân; preview đúng age stage | Asset lỗi/thiếu file: ẩn/reject, log identity_id, không ảnh vỡ |
| Đổi background | Background hợp lệ | Resolver ổn định theo person/identity/context/outfit/mùa/event; lựa chọn người chơi thắng seed | Background không che mặt; trẻ em bối cảnh đúng tuổi | Không nền trắng trống; nền quá bận làm giảm độ tương phản phải làm mềm |
| Sticker tóc | Part QC, anchor khớp | Đổi kiểu/màu tóc tạm thời, giữ mặt/da/mắt/gene | Trẻ em tóc đúng tuổi; tóc người lớn không trưởng thành hóa trẻ | Part B/lệch anchor/fringe: ẩn hoặc disabled + lý do QC |
| Sticker outfit | Outfit đúng tuổi/dress code/ngân sách nếu trong gameplay | Đổi trang phục, giữ dáng/mặt; outfit event đúng bối cảnh | Bikini/bodycon/satin gợi cảm chỉ 18+; chùa/nhà thờ/tang lễ lịch sự | Outfit chưa sở hữu/thuê/mượn: hiện giá/thời gian giao hoặc khóa |
| Phụ kiện/biểu cảm/pose | Part QC | Ghép lớp đúng z-order/anchor, recipe lưu được | Pose/biểu cảm trẻ em trong sáng; pose gợi cảm chỉ 18+ | Part che mặt/lệch cổ/tay: reject, không ghép lỗi |
| Undo/Redo | Có lịch sử thay đổi | Quay lại/tiến tới recipe trước/sau, identity không đổi | Không đổi tuổi/gene khi undo outfit | Hết lịch sử: disabled có lý do |
| Reset | Có thay đổi | Về reference portrait/outfit gốc sau xác nhận nếu mất nhiều chỉnh sửa | Giữ identity/gene/seed | Reset không random người mới |
| Lưu recipe | Recipe hợp lệ | Lưu layer/background/transform/grade + identity bundle | Reload cho cùng kết quả | Recipe thiếu part: báo part thiếu, không thay mặt khác |
| Export nhân vật/recipe | Đủ quyền asset | Xuất `.lifechar`/recipe + manifest/hash/license | Export không tiến thời gian | Asset không có quyền phân phối: loại/ghi rõ, không đóng gói lậu |
| Import recipe/pack | File valid, namespace rõ | Preview sandbox → validator → áp dụng sau xác nhận | Validator tuổi/identity/hash/license; pack 18+ không áp cho trẻ em | Xung đột ID/hash: reject hoặc namespace mới sau xác nhận, không thay mặt lặng lẽ |
| Áp dụng/Xác nhận | Identity/recipe hợp lệ | Khóa identity vào S03/save; S05/profile/danh bạ/chat/gia phả cùng mặt | Đổi diện mạo gốc sau khi đời đã bắt đầu phải qua sự kiện/thủ tục, không đổi gene | Bấm đúp không tạo hai identity/person |
| Hủy/Quay lại | Có thay đổi chưa áp dụng | Hỏi Lưu recipe / Bỏ thay đổi / Ở lại | Không đổi save hiện tại | Back không làm mất recipe đã lưu |

### 5.3. P0 S04

- **P0-S04-01:** Thumbnail/preview/S05/profile khác mặt; archetype photoreal khác mặt gán cho nhân vật có tên.
- **P0-S04-02:** Identity B/C/procedural/flat/nền trắng/fringe lọt picker chính.
- **P0-S04-03:** Outfit/pose/makeup gợi cảm áp cho dưới 18; outfit sai dress code chùa/nhà thờ/tang lễ.
- **P0-S04-04:** Import recipe/pack thay mặt/gene lặng lẽ hoặc bỏ qua validator tuổi/license/hash.
- **P0-S04-05:** Crop mất đầu/chân/cằm, background che mặt, part sticker lệch anchor vẫn runtime-ready.

---

## 6. S05 — Cuộc sống / scene / Sự kiện tiếp theo

### 6.1. Trạng thái đúng

S05 là vòng lõi: **Mục tiêu → CTA tiếp theo → Beat/scene → Lựa chọn đánh đổi → Ledger một nguồn → Callback queue → Mục tiêu cập nhật**. Không màn hình chết, không cú nhảy trống, không nút cụt.

Header/scene phải hiện tối đa thông tin cần quyết định: tuổi, ngày-giờ, địa điểm, tiền, năng lượng/sức khỏe/mood chính, mục tiêu ngắn và CTA đổi nhãn theo chuyện sắp tới. NPC trong scene đúng identity, đúng tuổi, outfit đúng bối cảnh/dress code, BGM đúng bối cảnh nếu bật.

### 6.2. Ma trận nút/control

| Nút/control | Tiền điều kiện | Hậu quả đúng | Thời gian/tuổi | Lỗi/khóa |
|---|---|---|---|---|
| Sự kiện tiếp theo | Có scheduler/beat hợp lệ | Nhảy tới beat/mốc kế tiếp, montage ngắn, mở quyết định/NPC/callback/lịch hẹn/biến động | Trừ thời lượng/năng lượng/lịch; dừng must-stop; quota theo ngày/tuần | Không payload: sinh micro-beat/callback khớp trạng thái, không nhảy trống |
| Tiếp tục cảnh | Scene đang mở/chờ quyết định | Quay lại đúng node/lựa chọn, đồng hồ scene tiếp tục sau khi người chơi sẵn sàng | Quyết định quan trọng pause; reload giữ node | Scene hết hạn: thành hệ quả lỡ hẹn, không biến mất lặng lẽ |
| Lựa chọn A/B/C... | Đủ tiền/năng lượng/lịch/quan hệ/đồng thuận cho lựa chọn | Áp dụng delta qua ledger, ghi ký ức/timeline, đăng ký callback, cập nhật mục tiêu | Mỗi lựa chọn có thời lượng/hậu quả trì hoãn; điểm cộng ít, giảm lặp | Thiếu điều kiện: khóa + lý do; không lựa chọn giả cùng kết quả |
| Chậm/Nhanh/Skip cảnh | Scene cho phép nhịp | Chậm nhiều lượt tương tác; Nhanh rút gọn; Skip tóm tắt nhưng giữ tuổi/đồng thuận/an toàn/hậu quả | Skip không đổi seed/xác suất/quota/thời lượng cốt lõi | Skip không bỏ qua đồng thuận, tránh thai/STI, aftercare, must-stop |
| Mục tiêu ngắn/trung/dài | Luôn xem được | Hiện tiến độ, bước tiếp, hạn/callback liên quan; bấm mở đúng hệ | Mục tiêu theo tuổi: trẻ em qua giám hộ/trường; người lớn nghề/tiền/quan hệ | Mục tiêu hết hạn: thành hệ quả/điều chỉnh, không treo vô hạn |
| Hồ sơ/chỉ số nhân vật | Luôn mở được | Xem tuổi, sức khỏe, tiền, kỹ năng, giấy tờ, quan hệ chính; cùng identity | Giấy tờ/quyền khóa theo tuổi hiện ngày mở | Chỉ số đổi phải truy vết ledger/lý do, không nhảy số vô cớ |
| Cuộc sống | Đang ở hub khác | Về scene/đời sống hiện tại, giữ trạng thái | Không reset scene/quota | Nếu đang modal quyết định: quay lại đúng modal |
| Khám phá/Địa điểm | Địa điểm mở, đủ tuổi/giấy tờ/tiền/lịch | Di chuyển tốn thời gian/tiền/năng lượng; scene đúng bối cảnh/outfit | Trẻ em đi cùng giám hộ; casino/bar/creator 18+; chùa/nhà thờ dress code | Thiếu visa/vé/tiền: chặn + bước chuẩn bị, không teleport miễn phí |
| Quan hệ | Đủ tuổi cho loại quan hệ | Mở danh bạ/dating/chat đúng quota và identity | Dưới 18 không dating tình dục/18+; đồng tính dựa thông số + quyết định đối phương | NPC mất khỏi danh bạ/orphan là P0; quota hiện cạnh CTA |
| Nghề nghiệp/Học tập | Đủ tuổi/học vấn/chứng chỉ/lịch | Mở nghề/trường/KPI/lịch routine; hành động tốn ca/giờ học | 0–5 không nghề; 6–17 học là chính; việc làm thêm giới hạn; 18+ nghề theo bằng cấp | Cooldown tuyển dụng hiện ngày mở lại + lý do |
| Shopping | Đủ tuổi/tiền/phương thức thanh toán | Mua/tặng/dùng/mặc qua ledger, giao hàng/thời gian chờ nếu online | Trẻ em mua qua giám hộ/hạn mức; rượu/casino/18+ khóa tuổi | Thiếu tiền: không âm tiền lặng lẽ; quà không mua đồng thuận |
| Thêm | Luôn mở được | Drawer tính năng ít dùng + tìm kiếm, khóa hiện điều kiện | Tính năng 18+/nghề/giấy tờ khóa theo tuổi ở mọi đường vào | Thêm không chứa thoát/xóa save như luồng chính |
| Điện thoại | Đủ tuổi/thiết bị/quyền tài khoản | Mở app/chat/thông báo đúng NPC/badge/quota | 0–5 không điện thoại riêng; 6–14 giới hạn; dating/creator 18+ | Badge/thread orphan hoặc sai mặt là P0 |
| Bản đồ | Luôn xem được; đi lại cần điều kiện | Xem quốc gia/thành phố, so sánh, chuẩn bị visa/vé | Trẻ em đi cùng giám hộ; quốc tế cần passport/visa/vé | Bấm đi khi thiếu giấy tờ: chặn + checklist, không teleport |
| Ngủ/Hết hôm nay | Đủ điều kiện kết ngày hoặc chọn thức khuya có hậu quả | Kết toán ngày: routine, chi phí, sức khỏe, quota ngày mới đúng một lần, tóm tắt + cliffhanger | Ngủ thiếu gây mệt/sức khỏe; trẻ em giờ ngủ theo tuổi/giám hộ | Không hồi quota hai lần qua nửa đêm/reload |
| Chạy tuần này | Tuần ổn định, không must-stop chưa xử lý | Routine tự chạy, dừng 3–7 beat, tóm tắt tuần, kết toán quota tuần | Học/làm/ngủ/chăm con theo lịch; lương chỉ khi tới kỳ | Must-stop giữa tuần dừng đúng mốc, không xuyên qua |
| Tới mốc kết toán/Tháng sau | Có mốc lương/học kỳ/thai kỳ/hạn giấy tờ | Nhảy tới mốc gần nhất/must-stop trước đó, montage + ledger | Lương/chi phí theo tháng thật; thai kỳ theo tuần; học kỳ theo lịch | Không trả lương hai lần; không bỏ qua khám thai/thi/hạn visa |
| Qua chương/Năm sau | Chế độ chương, must-stop scheduler hoạt động | Nén routine, giữ 60–120 quyết định/năm, sinh nhật/tổng kết/Life Recap | Tuổi tăng đúng ngày sinh; giấy tờ/quyền mở đúng mốc | Không nhảy năm trống; tử vong/biến cố lớn phải có tín hiệu/hệ quả |
| Lưu nhanh | Save hợp lệ | Ghi checkpoint/autosave, hiện Đã lưu | Không tiến thời gian | Lưu lỗi: giữ state, báo thử lại/export |
| Menu hệ thống/Home | Luôn tìm thấy trong 1 thao tác | Pause → lưu → xác nhận rủi ro → Home/menu | Đồng hồ dừng ở Home/menu quyết định | Thoát khi modal/form/giỏ hàng: giữ đúng trạng thái hoặc hỏi giữ/bỏ |

### 6.3. Logic scene/beat

- Hook trong 30 giây đầu sau vào đời; onboarding có NPC neo, lựa chọn đánh đổi, callback thật, tóm tắt ngày và cliffhanger.
- Beat mỗi 20–45 giây trong onboarding; scene 1,5–3 quyết định/phút thật; day/week loop 0,8–1,5 quyết định/phút thật.
- Idle gap ngoài modal: p50 ≤35 giây, p95 ≤60 giây, max ≤90 giây.
- Repeat nguyên văn <5% trong mọi cửa sổ 90 ngày; callback thật ≥75%, đúng hạn ≥95%; flavor-only ≤25%.
- NPC có lịch sống, mood, ký ức, mục tiêu, ranh giới; có thể chủ động, hỏi ngược, hoãn, từ chối, đổi ý. Quà/tiền/outfit/BGM không mua đồng thuận.
- Quan hệ đồng tính: dựa thông số xu hướng/hấp dẫn lãng mạn-tình dục của từng nhân vật và quyết định riêng của đối phương; không mặc định chấp nhận, không suy diễn từ ngoại hình/nghề/phong cách.
- Have sex chỉ 18+ đồng thuận rõ, fade-to-black, aftercare, tránh thai/STI/thai kỳ theo logic; Skip không bỏ an toàn/đồng thuận.
- Điểm cộng ít: thường +0–2, tốt/đúng sở thích +2–4, bước ngoặt hiếm +5–8, ngoại lệ tối đa +10; lặp giảm 100% → 65% → 40% → 25% → 10–15%.

### 6.4. P0 S05

- **P0-S05-01:** Cú nhảy trống, hai khoảng lặng liên tiếp, must-stop bị xuyên qua.
- **P0-S05-02:** Routine chỉ cộng số/trừ tiền, không lịch giờ, không 3–7 beat/tuần, action không tốn thời lượng/năng lượng/lịch.
- **P0-S05-03:** Event/action sai tuổi, 18+ lọt cho dưới 18, NPC người lớn tán tỉnh trẻ em.
- **P0-S05-04:** Lựa chọn không hậu quả/callback, callback trang trí, repeat nguyên văn ≥5%/90 ngày.
- **P0-S05-05:** NPC sai mặt, mất danh bạ, badge/thread orphan, quota farm bằng nhảy/reload/hai tab.
- **P0-S05-06:** Đồng tính mặc định chấp nhận hoặc suy diễn; đối phương không có quyền đồng ý/hoãn/từ chối.

---

## 7. S06 — Header clock / menu / tìm kiếm

### 7.1. Trạng thái đúng

- Header gọn: icon buổi/thời tiết, giờ:phút, ngày ngắn; **ẩn giây** mặc định. Nhấn mới mở popover chi tiết.
- Nhãn tốc độ phải khớp hybrid Scene/Day/Week/Month/Year; không để nhãn 8x/16x cũ mâu thuẫn routine/must-stop.
- Menu chính tối đa 5 mục gameplay + Thêm; Home/menu hệ thống tìm thấy trong 1 thao tác.
- Tìm kiếm nhận tiếng Việt có dấu/không dấu, đồng nghĩa; kết quả khóa hiện điều kiện mở.

### 7.2. Ma trận nút/control

| Nút/control | Tiền điều kiện | Hậu quả đúng | Thời gian/tuổi | Lỗi/khóa |
|---|---|---|---|---|
| Đồng hồ/ngày giờ | Đang trong cuộc đời | Mở popover: thứ/ngày/tháng/năm, giây, tuổi, quý/mùa, thành phố/múi giờ, lịch sắp tới | Tuổi/ngày khớp save; đổi múi giờ khi di chuyển có ghi rõ | Popover không che CTA chính; Esc/Back đóng đúng lớp |
| Pause/Play | Không ở Home | Pause dừng đồng hồ scene/ambient; Play tiếp tục từ cùng mốc | Modal quyết định/Home/menu hệ thống tự pause | Pause không hồi quota/không bỏ must-stop |
| Tốc độ Scene chậm/Thường/Ambient | Scene/hub phù hợp | Đổi tốc độ ambient, không đổi outcome/seed/quota | Scene thường 1 giây thật = 1 phút game; ambient ngày 1 giây = 3 phút game nếu dùng | Tốc độ cao không xuyên must-stop; nhãn phải ghi quy đổi/đích đến |
| Tới tối nay/Hết tuần/Ngày lương/Cuối học kỳ | Có mốc đích hợp lệ | Jump scheduler tới mốc/must-stop đầu tiên + tóm tắt | Kết toán ledger/quota/cooldown đúng số ngày đã qua | Đích đã qua/không tồn tại: disabled + lý do |
| Menu chính 5 mục | Tính năng mở theo tuổi/trạng thái | Chuyển hub, giữ scene/form/scroll/focus hợp lý | Nghề/quan hệ/Shopping khóa theo tuổi/tiền/giấy tờ | Mục khóa hiện điều kiện, không mở màn trống |
| Thêm/Option | Luôn mở được | Drawer nhóm tính năng + tìm kiếm + gần đây/hay dùng tối đa 6 | Tính năng 18+/nghề/giấy tờ khóa ở cả drawer/tìm kiếm/deep link | Thêm không thay menu hệ thống/Home |
| Tìm kiếm tính năng | Nhập từ khóa | Kết quả đúng tính năng, breadcrumb rõ, bấm tới đúng màn | Kết quả khóa hiện tuổi/quốc gia/tiền/kỹ năng cần có | Không kết quả: gợi ý từ gần đúng, không nút chết |
| Breadcrumb/Back | Có ngữ cảnh trước | Quay lại đúng lớp/màn/scroll/focus; Esc đóng lớp trên cùng | Back không thoát game làm mất quyết định/form | Back trình duyệt/reload giữ state hoặc hỏi an toàn |
| Menu hệ thống | Luôn mở được trong game | Tiếp tục, Lưu, Tải/Checkpoint, Timeline, Cài đặt, Trợ giúp, Về màn hình chính | Mở menu pause đồng hồ quyết định | Menu hệ thống không chứa Shopping/nghề/quan hệ như hub gameplay |
| Lưu game | Save hợp lệ | Lưu nhanh/slot mới, hiện trạng thái lưu | Không tiến thời gian | Lưu lỗi: thử lại/export, không báo Đã lưu giả |
| Tải/Checkpoint/Revert | Có checkpoint | Preview khác biệt → xác nhận → nhánh/quay lại | Revert tuổi nhỏ khóa quyền; không reroll | Checkpoint hỏng: giữ save hiện tại, báo lỗi |
| Cài đặt | Luôn mở được | Âm thanh/BGM, cỡ chữ, reduced-motion, accessibility, lưu trữ | Cài đặt không đổi tuổi/tiền/quota | 3D disabled “Đang phát triển”, 0 WebGL/GLB |
| Trợ giúp | Luôn mở được | Hướng dẫn, phím tắt, save local, nguồn/license | Không chạy đồng hồ | Link lỗi báo rõ |
| Về màn hình chính | Pause + tự lưu xong hoặc người chơi chấp nhận rủi ro | Về S02/S01, thẻ Chơi tiếp cập nhật | Đồng hồ dừng ở Home | Modal/form/giỏ hàng/lệnh nháp: giữ trạng thái hoặc hỏi giữ/bỏ |
| Thông báo/badge | Có thông báo thật | Mở đúng NPC/sự kiện/lịch hẹn; đọc xong badge giảm đúng | Thông báo 18+ chỉ người lớn; trẻ em thông báo qua giám hộ/trường | Badge sai số/thread orphan/sai mặt là P0 |
| Avatar/profile nhỏ | Có nhân vật | Mở hồ sơ đúng identity/tuổi/trạng thái | Home chưa save không hiện avatar mặc định | Avatar header/profile/S05 cùng mặt |

### 7.3. P0 S06

- **P0-S06-01:** Header hiện giây gây nhấp nháy/che CTA; popover sai tuổi/ngày/múi giờ/lịch sắp tới.
- **P0-S06-02:** Nhãn tốc độ cũ mâu thuẫn hybrid; tua nhanh xuyên must-stop hoặc farm quota.
- **P0-S06-03:** Tìm kiếm/Thêm/deep link mở tính năng khóa tuổi/18+ mà dock đã khóa.
- **P0-S06-04:** Back/Esc/Home làm mất scene/form/giỏ hàng/quyết định hoặc đồng hồ vẫn chạy ở Home.
- **P0-S06-05:** Menu phình quá 5 mục + Thêm, tràn ngang mobile/landscape, focus/aria không dùng được bằng bàn phím.

---

## 8. P0 tổng hợp theo thứ tự sửa

1. **Không nút chết/khóa không lý do** trên S01–S06; mọi CTA có kết quả hoặc điều kiện mở rõ.
2. **Hybrid time đầy đủ:** lịch routine theo giờ/ngày, action tốn thời lượng/năng lượng/lịch, Week loop 3–7 beat, must-stop 0 xuyên, log 100 jump.
3. **Age/consent resolver toàn hệ:** fuzz 1.000 đời 0 event/action sai tuổi; chặn UI/import/revert/jump/action trực tiếp.
4. **Identity 0 mismatch:** S03 thumbnail = preview = S05 = profile/header; 0 fallback mặt khác/nền trắng/crop lỗi.
5. **Save/migration/idempotency:** Chơi tiếp đúng ngữ cảnh, migration idempotent, hai tab/bấm đúp/reload không nhân đôi/mất dữ liệu.
6. **Quan hệ/danh bạ/đồng tính agency:** tình một đêm đồng thuận → danh bạ → reload → chat/aftercare/callback; đồng tính theo thông số + quyết định đối phương.
7. **Onboarding/anti-AFK/chống lặp:** hook ≤30 giây, callback thật, cliffhanger, repeat <5%/90 ngày, idle p95 ≤60 giây ngoài modal.
8. **Mobile/accessibility:** 360/390/landscape 0 tràn/che CTA; CTA ≥48px, target ≥44px, body 15–16px, meta ≥13px, tương phản AA, focus/Esc/aria.

## 9. Acceptance tests LOGIC06

### 9.1. Chung — LOGIC06-01..12

- **LOGIC06-01:** Quét toàn bộ nút/control S01–S06 desktop/mobile: 0 nút chết, 0 nút mở màn trống.
- **LOGIC06-02:** Mọi nút khóa hiện lý do cụ thể + bước tiếp/mốc đủ điều kiện cạnh CTA.
- **LOGIC06-03:** Bấm đúp mọi CTA chính chỉ tạo một save/action/giao dịch/callback.
- **LOGIC06-04:** Reload giữa form/scene/modal khôi phục đúng trạng thái, không phát lại delta.
- **LOGIC06-05:** Hai tab cùng save không ghi đè/nhân đôi tiền/điểm/quota/giao dịch.
- **LOGIC06-06:** Back/Esc đóng đúng lớp, không mất form/scene/giỏ hàng/quyết định.
- **LOGIC06-07:** Action gọi trực tiếp khi thiếu tuổi/tiền/lịch/đồng thuận bị resolver từ chối như UI.
- **LOGIC06-08:** Import/revert/jump không bypass tuổi/18+/identity/license.
- **LOGIC06-09:** Mọi delta tiền/điểm/quota/KPI/thân mật truy vết ledger/idempotency key.
- **LOGIC06-10:** 0 console error, 0 ảnh hỏng, 0 tràn ngang, 0 request WebGL/GLB trên S01–S06.
- **LOGIC06-11:** Mobile 360/390/landscape CTA không bị che, target/typography/tương phản đạt ngưỡng.
- **LOGIC06-12:** Bàn phím Tab/Enter/Esc và screen reader label dùng được cho luồng chính.

### 9.2. S01/S02 — LOGIC06-13..24

- **LOGIC06-13:** Chưa save: không nhân vật mặc định, không Chơi tiếp giả, Cuộc đời mới là CTA chính.
- **LOGIC06-14:** Nhập tuổi 50, số âm, chữ đều bị chặn; 0 và 49 tạo được với backstory hợp lệ.
- **LOGIC06-15:** Random khóa nhóm nào thì random lại không đổi nhóm đó; seed tái lập được.
- **LOGIC06-16:** Import valid tạo save mới; invalid/script/hash sai bị rollback, Home nguyên vẹn.
- **LOGIC06-17:** Có save: thẻ Chơi tiếp đúng mặt/tên/tuổi/ngày-giờ/thành phố/nghề/tiền/độ khó.
- **LOGIC06-18:** Chơi tiếp khôi phục đúng scene/modal/form/quyết định đang chờ.
- **LOGIC06-19:** Thời gian thật ngoài game không cộng tuổi/lương/quota khi mở lại.
- **LOGIC06-20:** Migration save cũ chạy hai lần cho cùng mặt/tiền/tuổi/quan hệ/giấy tờ.
- **LOGIC06-21:** Xóa save chỉ xóa slot đã xác nhận; thẻ Chơi tiếp cập nhật đúng.
- **LOGIC06-22:** Export/import giữ identity bundle/hash; thiếu variant không thay mặt khác.
- **LOGIC06-23:** Nhân vật đã mất hiện Recap/thừa kế/revert, không Chơi tiếp như còn sống.
- **LOGIC06-24:** Revert về tuổi nhỏ khóa nghề/dating/18+/tiền người lớn và không rò callback nhánh cũ.

### 9.3. S03/S04 — LOGIC06-25..40

- **LOGIC06-25:** Tuổi 0: nghề trống, không điện thoại/tiền/dating/giấy tờ cá nhân; lựa chọn qua giám hộ.
- **LOGIC06-26:** Tuổi 6/11/15/18/25/35/49 backstory học/nghề/tài sản/quan hệ nhất quán thời gian.
- **LOGIC06-27:** Kéo tuổi xuống loại bỏ bằng cấp/nghề/vợ chồng/con/tài sản không còn hợp lệ hoặc báo xung đột rõ.
- **LOGIC06-28:** Quốc gia/thành phố/múi giờ/luật tuổi khớp; đổi nước không tự cấp passport/visa.
- **LOGIC06-29:** Tài sản/nợ ban đầu có nguồn và ledger; trẻ em tài sản do giám hộ giữ.
- **LOGIC06-30:** Xu hướng/hấp dẫn chỉ khai báo rõ ở trưởng thành; trẻ em không nhãn lãng mạn/tình dục.
- **LOGIC06-31:** Preview S03, thumbnail S04, header/profile/S05 cùng identity/gene/seed.
- **LOGIC06-32:** Lọc/tìm/random S04 chỉ trả identity đúng tuổi/giới/vùng; pool rỗng có empty state.
- **LOGIC06-33:** Identity B/C/procedural/flat/nền trắng/fringe không lọt picker chính.
- **LOGIC06-34:** Sticker tóc/outfit/phụ kiện/pose không đổi mặt/gene; part lỗi anchor bị ẩn/disabled.
- **LOGIC06-35:** Outfit gợi cảm chỉ 18+; chùa/nhà thờ/tang lễ luôn lịch sự đúng dress code.
- **LOGIC06-36:** Background không che mặt/không nền trắng; crop không mất đầu/chân/cằm desktop/mobile.
- **LOGIC06-37:** Undo/redo/reset/recipe reload cho cùng kết quả, identity không đổi.
- **LOGIC06-38:** Import recipe/pack xung đột ID/hash bị reject/namespace, không thay mặt lặng lẽ.
- **LOGIC06-39:** Lưu nháp/quay lại/back giữ form; hủy có hỏi lưu/bỏ/ở lại.
- **LOGIC06-40:** Bấm Chào đời/Bắt đầu hai lần chỉ tạo một save; lỗi tạo save rollback và giữ nháp.

### 9.4. S05 — LOGIC06-41..58

- **LOGIC06-41:** Hook onboarding ≤30 giây ở nhánh 0, trẻ em, thiếu niên, trưởng thành.
- **LOGIC06-42:** 10 phút đầu có NPC neo, lựa chọn đánh đổi, callback thật, tóm tắt ngày, cliffhanger.
- **LOGIC06-43:** 100 cú jump: 100/100 payload, 0 trống, 0 hai khoảng lặng liên tiếp.
- **LOGIC06-44:** Jump tuần/tháng/năm dừng must-stop đầu tiên và hiện tóm tắt/ledger.
- **LOGIC06-45:** Routine theo giờ/ngày: ngủ/học/làm/ăn/di chuyển/chăm con khớp tuổi/lịch.
- **LOGIC06-46:** Week loop 5–8 phút thật, 3–7 beat; năm đầy đủ 1,5–3 giờ hoặc chương 25–45 phút đo được.
- **LOGIC06-47:** Mọi action trừ thời lượng/năng lượng/lịch; ngày đi làm không dùng hết quota sâu phi thực tế.
- **LOGIC06-48:** Quota ngày/tuần không farm bằng nhảy trong ngày, nhảy nhiều ngày, reload, revert, hai tab.
- **LOGIC06-49:** Lương/chi phí/học kỳ/thai kỳ kết toán đúng kỳ, không trả hai lần, không bỏ mốc y tế/thi.
- **LOGIC06-50:** Fuzz 1.000 đời: 0 event/action sai tuổi ở UI/import/revert/jump/action trực tiếp.
- **LOGIC06-51:** Dưới 18 không dating tình dục/sex talk/creator/rượu/casino/kết hôn/con.
- **LOGIC06-52:** NPC đồng ý/hoãn/từ chối/đổi ý được tôn trọng; quà/tiền/outfit/BGM không mua đồng thuận.
- **LOGIC06-53:** Quan hệ đồng tính dựa thông số nhân vật + quyết định đối phương; không mặc định/suy diễn.
- **LOGIC06-54:** Tình một đêm đồng thuận → danh bạ ngay → reload còn → chat/aftercare/callback; 0 mất NPC/orphan/duplicate.
- **LOGIC06-55:** Repeat nguyên văn <5% mọi cửa sổ 90 ngày; callback thật ≥75%, đúng hạn ≥95%.
- **LOGIC06-56:** Idle gap ngoài modal p50 ≤35 giây, p95 ≤60 giây, max ≤90 giây.
- **LOGIC06-57:** Scene NPC đúng identity/outfit/dress code/BGM; thiếu variant dùng cutout đúng người.
- **LOGIC06-58:** Điểm cộng ít/giảm lặp/trần ngày-tuần đúng chuẩn; UI hiện tối đa 3 thay đổi chính kèm lý do.

### 9.5. S06 — LOGIC06-59..72

- **LOGIC06-59:** Header ẩn giây mặc định; popover đúng thứ/ngày/tháng/năm/tuổi/quý/mùa/thành phố/múi giờ.
- **LOGIC06-60:** Pause/Play/tốc độ đổi đúng quy đổi, không hồi tố, không reset khi chuyển hub.
- **LOGIC06-61:** Tua nhanh/jump không xuyên must-stop, không farm quota/lương/điểm.
- **LOGIC06-62:** Menu chính tối đa 5 mục + Thêm; Home/menu hệ thống tới trong 1 thao tác.
- **LOGIC06-63:** Thêm/tìm kiếm có dấu/không dấu trả đúng tính năng và breadcrumb.
- **LOGIC06-64:** Tính năng khóa tuổi/18+/tiền/kỹ năng khóa ở dock, Thêm, tìm kiếm, điện thoại, deep link.
- **LOGIC06-65:** Về Home pause + tự lưu + xác nhận rủi ro; Chơi tiếp khôi phục đúng ngữ cảnh.
- **LOGIC06-66:** Modal/form/giỏ hàng/lệnh nháp khi về Home được giữ hoặc hỏi giữ/bỏ rõ ràng.
- **LOGIC06-67:** Lưu/Tải/Checkpoint/Revert trong menu hệ thống cùng dữ liệu với S02, không hai danh sách lệch.
- **LOGIC06-68:** Cài đặt âm thanh/cỡ chữ/reduced-motion/accessibility lưu bền cấp thiết bị.
- **LOGIC06-69:** 3D disabled “Đang phát triển”, 0 WebGL context/GLB/texture request.
- **LOGIC06-70:** Badge/thông báo đúng số/NPC/sự kiện; đọc xong giảm đúng, reload không orphan.
- **LOGIC06-71:** Avatar header/profile/S05 cùng mặt; Home chưa save không avatar mặc định.
- **LOGIC06-72:** Screenshot S01–S06 desktop 1440×900, mobile 390×844/360×800, S05/S06 landscape, ghi seed/save/tuổi/thành phố/ngày-giờ/tiền/quota/độ khó/viewport.

## 10. Bằng chứng builder phải nộp

1. Screenshot S01–S06 desktop + mobile + landscape S05/S06 trên build ổn định.
2. Video/chuỗi screenshot: S01 tạo đời → S03/S04 khóa identity → S05 hook/callback → S06 pause/jump/Home → S02 Chơi tiếp đúng ngữ cảnh.
3. Log 100 jump đủ loại: from/to game time, payload, must-stop, delta ledger, quota, repeat hash, idle gap, CTA tiếp theo.
4. Fuzz tuổi 1.000 đời, fuzz quan hệ/danh bạ 1.000 chuỗi, identity audit 0 mismatch/fallback.
5. Migration/import/export/revert/hai tab/bấm đúp/reload với file thật valid + invalid và rollback.
6. Bảng pass/một phần/chưa đạt cho LOGIC06-01..72; mục chưa đạt ghi P0/P1, lý do và bước sửa tiếp.
7. Chỉ tuyên bố >8,5 khi từng màn S01–S06 ≥8,6 riêng desktop và riêng mobile, 0 P0, 0 nút chết, 0 sai tuổi/đồng thuận, 0 identity mismatch, 100/100 jump có payload.
