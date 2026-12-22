# Một Đời — Sử dụng sản phẩm Shopping và tặng quà theo ngữ cảnh

> Phạm vi: mọi sản phẩm trong Shopping phải **dùng được trong gameplay** và, khi phù hợp, **tặng được cho NPC** để tăng thân mật ít nhưng có ý nghĩa. Tài liệu này bổ sung cho catalog Shopping 713 mẫu/17 loại chính, `point-balance-context.md` và `relationship-consent-daily-limits.md`. Không sửa artifact.

## 0. Quyết định chốt

1. **Không có sản phẩm chết.** Mỗi SKU có tối thiểu:
   - 1 công dụng chính chơi được;
   - 1 công dụng theo bối cảnh/nghề/quan hệ/địa điểm;
   - 1 hành động quản lý vòng đời: bảo dưỡng, sửa, bán, cho mượn, trưng bày, tiêu hao hoặc thải bỏ;
   - trạng thái tặng quà: tặng được, tặng có điều kiện, chỉ tặng dịch vụ/phiếu, hoặc không tặng được vì pháp lý/an toàn.
2. Mua sản phẩm không tự cộng điểm. Điểm chỉ đến từ **dùng thật, đúng lúc, có thời gian/chi phí/rủi ro**, hoặc tặng đúng người/đúng dịp/đúng nhu cầu.
3. Quà đắt không tự động tốt. Quà vừa tiền nhưng đúng sở thích, đúng nhu cầu và có lời nhắn tinh tế phải hơn quà xa xỉ sai gu, gây áp lực hoặc không dùng được.
4. Tăng thân mật ít theo ngữ cảnh:
   - thường: **+0–1**;
   - tốt: **+2**;
   - xuất sắc/đúng dịp hiếm: **+3–4**;
   - bước ngoặt thật như nhẫn cầu hôn được chấp nhận: **+5–8 cam kết**, không phải mọi món trang sức đều được mức này.
5. Một NPC không phải máy nhận quà. NPC có sở thích, điều kiêng kỵ, lịch, mood, quan hệ, tài chính, đồ đã sở hữu, ranh giới và ký ức; có thể vui, lịch sự nhận, từ chối, trả lại, đổi, cho người khác hoặc khó chịu.
6. Hình ảnh sản phẩm phải đủ thật để người chơi hiểu món đồ: ưu tiên ảnh/render 2D chi tiết đạt cảm giác **80–90% hình thật**, hoặc ảnh thật/AI vẽ lại khi có quyền sử dụng rõ ràng. Không dùng icon chung, emoji hoặc ảnh quảng cáo/logo sao chép trái phép. Ảnh phải khớp màu/biến thể/tình trạng của instance được tặng.
7. Tặng quà không mua được đồng ý hẹn hò, thân mật hay have sex. Quà chỉ mở cơ hội trò chuyện/ký ức; mọi phạm vi quan hệ vẫn cần đồng thuận riêng.
8. Save/reload/revert không reroll phản ứng, không reset cooldown và không nhân bản món quà/điểm.

---

## 1. Mô hình sản phẩm

### 1.1. Catalog SKU và instance sở hữu

Catalog mô tả mẫu sản phẩm; inventory lưu từng món cụ thể.

| Lớp | Trường bắt buộc |
|---|---|
| SKU | `id`, tên, hãng/dòng, năm/phiên bản, loại/phân loại con, giá, thông số, công dụng, chi phí vận hành, nguồn/ngày kiểm tra, asset ảnh và license |
| Instance | `instanceId`, chủ sở hữu, vị trí, màu/biến thể, tình trạng %, pin/nhiên liệu/số lần dùng, bảo hành, giấy tờ/đăng ký, lịch sử sửa, người tặng, dịp tặng, lời nhắn, ký ức gắn kèm |
| Gameplay | `primaryUses[]`, `contextUses[]`, `giftProfile`, điều kiện tuổi/kỹ năng/giấy phép/địa điểm, thời gian dùng, vật tư tiêu hao, cooldown, rủi ro, hiệu ứng tối đa |
| Vòng đời | hao mòn, hỏng, bảo dưỡng, hết hạn, khấu hao, bán/cho mượn/tặng lại/thải bỏ, bảo hiểm |

Hai món cùng SKU nhưng khác màu, tình trạng, người tặng hoặc lời nhắn là hai instance khác nhau. Khi tặng, chuyển đúng instance; không tạo bản sao.

### 1.2. Công dụng được sinh và kiểm chứng thế nào

- Mỗi phân loại con có bộ hành động nền.
- Thông số thật của SKU sửa hành động nền: dung lượng pin, sức chứa, công suất, kích thước, chất liệu, độ bền, tính năng đặc biệt.
- Sản phẩm nổi bật có override riêng: nhẫn cầu hôn, xe thể thao, thú cưng sống, máy ảnh chuyên nghiệp, nhạc cụ biểu diễn, thiết bị y tế.
- Audit tự động phải báo SKU nào thiếu công dụng, thiếu điều kiện, thiếu phản ứng tặng quà hoặc chỉ có mô tả chữ.
- Không chấp nhận nút “Sử dụng” chung chung chỉ hiện một câu rồi cộng điểm. Hành động phải đổi trạng thái: thời gian trôi, tiền/vật tư giảm, kỹ năng/tiến trình công việc tăng ít, quan hệ có ký ức, địa điểm/scene thay đổi, hoặc mở lựa chọn mới.

### 1.3. Luồng sử dụng chuẩn

1. Người chơi chọn món trong inventory/nhà/garage/điện thoại.
2. Game hiện bối cảnh và 2–5 lựa chọn: dùng một mình, dùng cùng NPC, dùng cho công việc/học, bảo dưỡng, trưng bày, bán/tặng.
3. Kiểm tra tuổi, kỹ năng, giấy phép, địa điểm, thời gian, năng lượng, vật tư, tình trạng món và lịch NPC nếu dùng chung.
4. Cảnh tương tác ngắn có câu hỏi/đáp án khi hành động quan trọng; hành động thường có thể rút gọn nhưng vẫn hiện kết quả cụ thể.
5. Cập nhật thời gian, chi phí, hao mòn, chỉ số ít, ký ức, timeline và callback tương lai.
6. Nếu lặp cùng hành động trong thời gian ngắn, hiệu quả giảm; đổi mục tiêu/bối cảnh thật mới hồi một phần.

---

## 2. Công dụng theo 17 loại Shopping

Baseline hiện tại: xe máy 60, ô tô 60, thú cưng 60, smart home/điện máy 56, nội thất 30, công cụ 30, nhạc cụ 30, gym 30, laptop/PC 60, smartphone 60, tablet 36, máy ảnh 36, trang phục 34, giày 30, túi/balo/vali 30, trang sức 30, đồng hồ 41.

| Loại | Công dụng chính | Dùng cùng NPC/quan hệ | Chi phí/rủi ro/vòng đời |
|---|---|---|---|
| Xe máy | Đi làm/học, giao hàng, phượt, chở người, học lái/thi bằng | Đưa đón, đi cafe/du lịch ngắn, cho mượn có điều kiện | Xăng/điện, bảo dưỡng, bảo hiểm, phạt, tai nạn, trộm, giấy tờ |
| Ô tô | Đi xa, chở gia đình, công việc, chạy dịch vụ hợp lệ, cắm trại | Road trip, đưa đón sân bay/bệnh viện, hẹn hò, chở đồ cưới | Nhiên liệu, gửi xe, bảo dưỡng, đăng kiểm, bảo hiểm, khấu hao lớn |
| Thú cưng | Cho ăn, chơi, huấn luyện, dắt dạo, khám thú y, chụp ảnh | Cùng chăm, hẹn công viên, trẻ học trách nhiệm, an ủi khi buồn | Thức ăn, vaccine, bệnh, lông/mùi, luật nhà thuê, không bỏ rơi |
| Smart home/điện máy | Nấu ăn, giặt, làm mát, chiếu sáng, an ninh, tiết kiệm điện | Nấu bữa chung, xem phim, chăm con/người già, tiệc tại nhà | Điện/nước, lắp đặt, hỏng, bảo hành, an toàn cháy/điện |
| Nội thất | Ngủ, học/làm việc, lưu trữ, trang trí, tăng tiện nghi nhà | Tiếp khách, sống chung, phòng em bé, góc kỷ niệm | Vận chuyển/lắp đặt, diện tích, hao mòn, chuyển nhà |
| Công cụ | Sửa nhà/xe, DIY, nghề kỹ thuật, làm vườn, dự án nhỏ | Giúp NPC sửa đồ, dạy kỹ năng, làm quà handmade | Vật tư, chấn thương, cần kỹ năng, bảo hộ, mài/bảo dưỡng |
| Nhạc cụ | Luyện tập, biểu diễn, sáng tác, dạy học, thu âm | Chơi tặng NPC, song tấu, biểu diễn sự kiện/cầu hôn | Dây/phụ kiện, lên dây, tiếng ồn, cần thời gian luyện |
| Gym tại nhà | Tập sức mạnh/cardio/yoga, phục hồi theo hướng dẫn | Tập cùng bạn đời/bạn bè, thử thách tuần | Chấn thương nếu quá sức, diện tích, bảo dưỡng, vệ sinh |
| Laptop/PC | Học, code, văn phòng, thiết kế, game, creator, đầu tư | Làm dự án chung, xem ảnh/phim, dạy NPC kỹ năng số | Pin, phần mềm, sửa chữa, dữ liệu, bảo mật, khấu hao |
| Smartphone | Liên lạc, app quan hệ/ngân hàng/bản đồ, chụp ảnh, creator | Nhắn/gọi/video, chia sẻ ảnh, hẹn hò, quà kỹ thuật số | Pin, cước, vỡ màn hình, mất dữ liệu, riêng tư |
| Tablet | Đọc/học/vẽ/ghi chú, giải trí, điều khiển nhà | Đọc truyện cho con, xem phim, học cùng NPC | Bút/phụ kiện, pin, màn hình, tài khoản trẻ em |
| Máy ảnh | Chụp chân dung/du lịch/sản phẩm, nghề nhiếp ảnh/creator | Chụp kỷ niệm cặp đôi/gia đình, tặng album ảnh | Thẻ nhớ, lens, pin, bảo quản, quyền riêng tư khi đăng |
| Trang phục | Mặc theo mùa/sự kiện/nghề, tăng tự tin tạm thời, cosplay | Chọn đồ hẹn hò/cưới, tặng đúng size/phong cách | Giặt/ủi, phai màu, size, thời tiết, quy định nơi làm |
| Giày | Đi bộ/chạy/thể thao/công sở/sự kiện | Đi dạo/chạy cùng NPC, tặng đúng size/môn thể thao | Mòn đế, đau chân nếu sai size, vệ sinh, thời tiết |
| Túi/balo/vali | Đựng đồ học/làm/du lịch, bảo vệ laptop/máy ảnh | Chuẩn bị chuyến đi chung, quà cho người hay di chuyển | Khóa/hỏng dây, mất đồ, giới hạn hành lý |
| Trang sức | Đeo sự kiện, thể hiện phong cách, cầu hôn/cưới, tài sản | Tặng dịp đặc biệt, nhẫn đính hôn/cưới, kỷ vật gia đình | Mất/trộm, bảo hiểm, kích cỡ, chất liệu/dị ứng, giá trị cảm xúc |
| Đồng hồ | Xem giờ, thể thao/sức khỏe nếu smartwatch, phong cách, sưu tầm | Quà kỷ niệm, nhắc lịch hẹn/thuốc/tập luyện | Pin, dây, chống nước, bảo dưỡng, dữ liệu sức khỏe |

### 2.1. Sản phẩm tiêu hao và dịch vụ đi kèm

Catalog có thể bổ sung hoa, chocolate, sách, nước hoa, vé sự kiện, voucher spa/nhà hàng/du lịch, khóa học và quà handmade. Các món này vẫn cần instance/hạn dùng:

- Hoa héo theo ngày; chocolate/thực phẩm có hạn và dị ứng.
- Vé có ngày/giờ/địa điểm, đổi/trả theo điều kiện; lỡ hẹn tạo ký ức xấu hoặc cơ hội sửa sai.
- Voucher có điều khoản, phụ phí, hết hạn; NPC có thể không rảnh đúng lịch.
- Khóa học cần thời gian học thật, không mua xong tăng kỹ năng ngay.
- Quà handmade dùng công cụ/vật liệu/thời gian; giá trị nằm ở công sức và đúng sở thích.

### 2.2. Hiệu ứng khi tự sử dụng

| Nhóm hiệu ứng | Mức thường | Giới hạn |
|---|---:|---|
| Tâm trạng/năng lượng/thoải mái ngắn hạn | +0–2 | Trần ngày, giảm khi lặp |
| Kỹ năng qua luyện tập thật | +0,2–1,5 mỗi phiên | Cần thời gian, độ khó và hồi phục |
| Tiến trình học/công việc | Theo nhiệm vụ | Thiết bị tốt giảm thời gian/rủi ro, không tự hoàn thành KPI |
| Ngoại hình/tự tin tạm thời | +0–2 | Hết khi đổi trang phục/bối cảnh; không tăng gene vĩnh viễn |
| Tiện nghi nhà/chất lượng sống | +0–1 mỗi món phù hợp | Trần theo nhà, diện tích, tầng lớp và chi phí vận hành |
| Danh tiếng | 0 với dùng thường | Chỉ khi biểu diễn/đăng nội dung/thi đấu có khán giả và rủi ro |

Thiết bị đắt tiền mở trần chất lượng và lựa chọn mới, nhưng không nhân điểm vô hạn. Ví dụ laptop cao cấp giúp render nhanh, ít lỗi; vẫn cần kỹ năng và thời gian để tạo sản phẩm tốt.

---

## 3. Hồ sơ tặng quà của sản phẩm

Mỗi SKU/instance có `giftProfile`:

```text
giftability: open | conditional | service_only | not_giftable
giftTags: practical, romantic, luxury, playful, creative, tech, fashion,
          wellness, home, travel, family, professional, collectible, intimate
occasions: birthday, anniversary, apology, thanks, holiday, wedding,
           housewarming, graduation, new_baby, just_because, proposal
ageRange, genderPresentationFit (không khóa cứng), sizeRequired
personalization: card, engraving, color, photo, handmade, wrapping
burden: storage, maintenance, recurringCost, paperwork, careTime
tabooTags: allergy, alcohol, religious, mourning, workplace, ex, debt
resaleAfterGift, returnable, exchangeable, warrantyTransfer
```

### 3.1. Phân tầng quà

| Tầng | Ví dụ | Nhịp phù hợp | Điểm tối đa thông thường |
|---|---|---|---:|
| Nhỏ/tiêu hao | Hoa, sách, chocolate, cafe voucher | Dịp nhỏ, cảm ơn, làm quen đã có tín hiệu tốt | +1 |
| Cá nhân | Nước hoa, trang phục, giày, túi, đồng hồ phổ thông | Sinh nhật, kỷ niệm, đúng sở thích | +2 |
| Thực dụng lớn | Laptop, điện thoại, nội thất, thiết bị gym | Nhu cầu rõ, quan hệ đủ thân, có thỏa thuận | +3 |
| Xa xỉ/cam kết | Trang sức cao cấp, xe, đồng hồ sưu tầm | Cột mốc lớn, khả năng tài chính thật | +4 |
| Bước ngoặt | Nhẫn cầu hôn, nhẫn cưới, nhà/xe chung có pháp lý | Đủ nền tảng và NPC đồng ý | +5–8 cam kết |
| Trách nhiệm sống | Thú cưng, cây cần chăm, thiết bị y tế | Chỉ khi người nhận chủ động muốn và đủ điều kiện | Không cộng chỉ vì giá |

### 3.2. Điều kiện tặng

- Người nhận đủ tuổi với rượu, sản phẩm 18+, xe, thú cưng, thiết bị nguy hiểm và dịch vụ người lớn.
- Xe cần giấy tờ, bảo hiểm, chỗ đỗ, khả năng vận hành; tặng xe không tự chuyển quyền nếu chưa làm thủ tục.
- Thú cưng cần đồng ý rõ, nhà ở cho phép, thời gian/tiền chăm sóc; không tặng bất ngờ để ép trách nhiệm.
- Trang phục/giày cần size; trang sức cần kích cỡ/chất liệu/dị ứng; nước hoa/mỹ phẩm cần dị ứng/mùi.
- Quà nơi làm việc tuân chính sách chống hối lộ; quà cho sếp/khách hàng có giới hạn giá trị và minh bạch.
- Quà cho người đã có bạn đời không bị khóa cứng, nhưng có thể gây nghi ngờ/ghen nếu bối cảnh tán tỉnh và quan hệ độc quyền.
- Quà vay tiền/mua trả góp vẫn là nợ của người tặng trừ khi thỏa thuận khác; UI phải cảnh báo trước.

---

## 4. Sở thích và thông tin NPC

### 4.1. Dữ liệu sở thích

Mỗi NPC có:

- thích/ghét theo tag và phân loại con;
- nhu cầu hiện tại: đồ hỏng, sắp chuyển nhà, chuẩn bị thi, sinh em bé, đi du lịch, tập thể thao;
- phong cách/màu/size/mùi/chất liệu;
- dị ứng, kiêng kỵ văn hóa/tôn giáo, giá trị sống: tiết kiệm, bền vững, tối giản, xa xỉ, handmade;
- đồ đã sở hữu và mức trùng lặp;
- quan hệ/giai đoạn, ranh giới nhận quà/tiền, mức thoải mái với quà đắt;
- dịp sắp tới và lịch rảnh;
- ký ức quà trước: thích, dùng thường xuyên, đã đổi/bán, từng khó xử;
- khả năng gánh chi phí vận hành/chăm sóc.

### 4.2. Mức thông tin người chơi biết

| Lớp | Người chơi thấy |
|---|---|
| Công khai | Sở thích trên hồ sơ, phong cách quan sát được, dịp công khai |
| Đã chia sẻ | Size, màu thích, nhu cầu, kiêng kỵ NPC từng nói |
| Suy đoán | Gợi ý định tính: “Có vẻ hợp”, “Chưa chắc”, “Có rủi ro sai gu” |
| Ẩn | Trọng số chính xác, phản ứng sẽ xảy ra, sở thích chưa khám phá |

UI không hiện “+4 thân mật” trước khi tặng. Chỉ hiện lý do định tính dựa trên thông tin đã biết. Sau khi tặng, hiện tối đa 3 thay đổi chính và lý do.

### 4.3. Khám phá sở thích qua gameplay

- Trò chuyện, đi shopping cùng, xem nhà/phòng NPC, nhớ chi tiết NPC nhắc, hỏi bạn chung.
- NPC có thể nói bóng gió dịp sinh nhật hoặc món đang cần; không phải mọi NPC đều đòi quà.
- Ghi chú quan hệ tự lưu thông tin đã biết, kèm nguồn và độ tin cậy.
- Đoán sai vẫn là câu chuyện; không phạt nặng nếu người chơi đã chuẩn bị hợp lý và tôn trọng phản ứng.

---

## 5. Công thức phản ứng và điểm

### 5.1. Điểm phù hợp quà

```text
giftFit =
  sở thích/nhu cầu (0–35)
+ đúng dịp/thời điểm (0–20)
+ cá nhân hóa/công sức/lời nhắn (0–15)
+ hợp quan hệ/ranh giới (0–15)
+ hữu ích/dùng được ngay (0–10)
+ vừa khả năng hai bên (0–5)
- trùng lặp/gánh nặng/dị ứng/kiêng kỵ (0–60)
- quá sớm/quá đắt/gây nợ ân tình (0–35)
- lặp quà/cooldown (0–35)
```

`giftFit` chỉ là lớp nội bộ. Giá trị tiền đóng góp tối đa 5 điểm phù hợp và giảm dần theo log giá; tăng giá gấp 10 không nhân điểm thân mật gấp 10.

### 5.2. Chuyển thành điểm quan hệ

| Kết quả | Điều kiện điển hình | Thay đổi chính |
|---|---|---|
| Từ chối/khó xử | Sai ranh giới, dị ứng, quá sớm, gánh nặng lớn | Thân mật 0/−1, tôn trọng/tin tưởng −1–3 nếu cố ép |
| Lịch sự nhận | Không hợp nhưng không xúc phạm | Thoải mái +0–0,5, ký ức trung tính |
| Vui | Đúng sở thích/dịp | Thân mật +1, thoải mái +0,5–1 |
| Rất cảm động | Đúng nhu cầu + cá nhân hóa + đúng lúc | Thân mật +2, tin tưởng +1 |
| Cột mốc | Quà gắn bước ngoặt quan hệ và được chấp nhận | Thân mật +2–3, cam kết +3–5; tổng hiển thị ≤8 |
| Thất vọng nhưng sửa được | Sai size/màu, NPC nói thật | 0/+0,5 nếu đổi quà tôn trọng; −1 nếu tự ái/cãi |

Điểm thân mật từ một món quà thường không vượt **+2**; +3–4 chỉ khi quà xuất sắc và đúng dịp hiếm. Nhẫn cầu hôn không tự cộng nếu NPC từ chối lời cầu hôn.

### 5.3. Hệ số ngữ cảnh

- Đúng nhu cầu cấp thiết: ×1,2–1,5.
- Đúng dịp nhưng quà chung chung: ×0,8–1.
- Không dịp, quan hệ đã thân: ×0,7–1.
- Mới làm quen, quà nhỏ lịch sự: ×0,5–0,8; quà đắt: ×0–0,3 và rủi ro khó xử.
- NPC đang giận: quà không thay lời xin lỗi; nếu né tránh vấn đề, ×0–0,5.
- NPC tối giản/tiết kiệm: quà xa xỉ giảm; handmade/thực dụng tăng.
- NPC thích xa xỉ nhưng quan hệ chưa đủ: vẫn có thể khó xử vì áp lực/động cơ.
- Tặng công khai trước đám đông: tăng nếu NPC thích chú ý/dịp phù hợp; giảm mạnh nếu NPC riêng tư hoặc là cầu hôn bất ngờ chưa có tín hiệu.
- Lời nhắn chân thành, nhớ chi tiết: cộng vào cá nhân hóa; lời nhắn sao chép/lặp giảm.

### 5.4. Trần và giảm lặp

- Trần điểm dương quan hệ với một NPC: **+4/ngày, +10/tuần** theo chuẩn điểm chung.
- Quà có ý nghĩa: tối đa **1 lần/NPC/ngày**; món tiêu hao nhỏ thứ hai trong ngày chỉ tạo ký ức, thường +0.
- Cùng phân loại quà cho cùng NPC trong 7 ngày: hiệu quả **100% → 50% → 25% → 10%**.
- Quà lớn/xa xỉ: cooldown **30 ngày/NPC**; quà bước ngoặt theo sự kiện, không farm.
- Tổng quà cho nhiều NPC vẫn chịu trần quan hệ toàn cục và năng lượng xã hội; không tặng 30 người để tăng thân mật sâu với tất cả.
- Phần vượt trần chuyển tối đa 30% thành tiến trình ẩn/ký ức tốt có hạn, không cộng dồn vô hạn.

---

## 6. Luồng tặng quà

1. Chọn người nhận từ quan hệ/danh bạ/điện thoại; thấy avatar, quan hệ, dịp gần, thông tin sở thích đã biết và cooldown.
2. Chọn món từ inventory hoặc mua mới; lọc theo dịp, ngân sách, tag, người nhận.
3. Chọn biến thể/size/màu, gói quà, thiệp/lời nhắn, khắc tên/ảnh nếu có.
4. Chọn cách tặng: gặp trực tiếp, gửi giao hàng, để ở nhà, tặng trong tiệc/sự kiện, ẩn danh nếu hợp lệ.
5. UI cảnh báo rủi ro đã biết: sai size, dị ứng, quá đắt so với quan hệ, chi phí vận hành, giấy tờ, cooldown.
6. Cảnh trao quà nhiều lượt: mở đầu → phản ứng đầu tiên → lựa chọn đáp lại → NPC nhận/từ chối/đổi ý → aftercare/ký ức.
7. Món chuyển vào inventory/nhà NPC hoặc bị trả lại; tiền/nợ/bảo hành cập nhật.
8. Callback sau 1–30 ngày: NPC mặc/dùng/trưng bày, gửi ảnh cảm ơn, nhắc lại khi hẹn hò, hoặc nói món không dùng được.

### 6.1. Phản ứng mẫu theo ngữ cảnh

- Đúng sở thích: NPC nhắc chi tiết cụ thể, dùng ngay/thử size/chụp ảnh.
- Sai size/màu: NPC có thể nói thật nếu đủ thân; người chơi đổi hàng hoặc giữ hóa đơn.
- Quá đắt: NPC hỏi khả năng tài chính, sợ nợ ân tình, đề nghị trả lại/chia sẻ chi phí.
- Quà thực dụng: NPC dùng trong đời sống, callback khi món giúp giải quyết việc thật.
- Quà lãng mạn khi NPC chưa sẵn sàng: NPC đặt ranh giới; tôn trọng ranh giới giữ tôn trọng, cố ép làm giảm tin tưởng.
- Quà xin lỗi: chỉ hiệu quả nếu kèm nhận trách nhiệm và thay đổi hành vi.
- Quà cho người yêu cũ: có thể mở hòa giải, bị từ chối, hoặc gây hiểu lầm với bạn đời hiện tại.
- Quà sinh nhật quên đúng ngày: tặng muộn vẫn có giá trị nếu thành thật; giả vờ đúng ngày dễ bị phát hiện.

### 6.2. NPC sử dụng quà sau khi nhận

- Trang phục/giày/túi/đồng hồ/trang sức xuất hiện trên avatar NPC ở dịp phù hợp.
- Laptop/điện thoại/máy ảnh/nhạc cụ/gym được NPC dùng theo nghề/sở thích; có thể tăng kỹ năng NPC chậm.
- Nội thất/smart home xuất hiện trong nhà NPC; thú cưng có lịch chăm sóc riêng.
- Xe được NPC lái nếu đủ giấy tờ; chi phí vận hành thuộc chủ mới trừ thỏa thuận hỗ trợ.
- Món không hợp có thể nằm tủ, đổi, tặng lại, bán hoặc quyên góp; game không giả vờ NPC dùng mọi món.
- Nếu quan hệ xấu đi, NPC có thể trả quà, giữ kỷ vật, bán đồ xa xỉ hoặc nhắc lại trong xung đột/ly hôn.

---

## 7. Chống farm và khai thác

1. **Ledger quà:** lưu người tặng/nhận, instance, ngày game, dịp, giftFit band, điểm, cooldown, seed và kết quả.
2. **Deterministic seed:** reload không đổi phản ứng; revert tạo nhánh ledger riêng.
3. **Chống chia nhỏ:** tách bộ quà thành nhiều lần tặng trong ngày không nhân điểm; hệ thống gộp theo phiên/dịp.
4. **Chống quà rẻ spam:** hoa/chocolate lặp giảm nhanh, NPC chán/khó chịu nếu tặng mỗi ngày không dịp.
5. **Chống mua điểm:** giá đóng góp thấp, trần ngày/tuần, quà đắt sai gu thua quà vừa đúng gu.
6. **Chống vòng mua–tặng–bán:** NPC bán lại không trả tiền cho người chơi; mua lại món đã tặng không reset ký ức/cooldown.
7. **Chống regift vòng tròn:** instance giữ lịch sử người tặng; tặng lại cho người cũ có phản ứng riêng.
8. **Chống fake/stolen:** hàng giả, trộm, không giấy tờ có rủi ro phát hiện, pháp lý và mất tin tưởng.
9. **Chống đổi kênh:** tặng qua app, giao hàng, gặp trực tiếp hoặc nhờ bạn chung dùng chung cooldown.
10. **Chống alt NPC:** trần tổng quan hệ/năng lượng xã hội ngăn farm hàng loạt.
11. **Không reroll bằng đổi lời nhắn:** sửa thiệp trước khi gửi được; sau khi NPC đã phản ứng, kết quả khóa theo seed.
12. **Không farm bằng revert:** checkpoint giữ ledger của nhánh; quay lại không cộng điểm hai nhánh.

---

## 8. UI/UX

### 8.1. Thẻ và chi tiết sản phẩm

- Ảnh/render lớn, đúng biến thể; gallery 3 góc hoặc cảnh dùng thật.
- Dòng “Dùng để”: 2–4 công dụng cụ thể, không chỉ thông số.
- Nút: Mua, Dùng thử nếu có, So sánh, Tặng, Thêm wishlist.
- Chi tiết hiện chi phí sở hữu, điều kiện tuổi/giấy phép, bảo hành, tình trạng, khả năng tặng và gánh nặng vận hành.
- Gợi ý người nhận chỉ dựa thông tin đã biết: “Hợp với sở thích chụp ảnh của NPC”, không lộ điểm ẩn.

### 8.2. Inventory

- Lọc: dùng được ngay, cần bảo dưỡng, sắp hết hạn, tặng được, đang cho mượn, kỷ vật.
- Mỗi instance hiện ảnh, tình trạng, vị trí, người tặng/dịp nếu là kỷ vật.
- Hành động theo loại: mặc, lái, tập, chơi nhạc, chụp ảnh, đặt vào phòng, cho ăn, sửa, bán, tặng.
- Cảnh báo món sắp hỏng/hết hạn bằng badge nhẹ, không nhấp nháy gây khó chịu.

### 8.3. Màn hình tặng quà

- Avatar NPC, quan hệ, dịp, sở thích đã biết, món đã tặng gần đây và cooldown.
- Ngân sách gợi ý theo thu nhập/quan hệ, không ép mua đắt.
- Chọn gói/thiệp/lời nhắn; xem trước ảnh món đúng màu/size.
- Cảnh báo định tính: “Có thể quá sớm”, “Chưa biết size”, “Chi phí chăm sóc cao”.
- Sau tặng: biểu cảm/avatar NPC, thoại, tối đa 3 thay đổi điểm và lý do ngắn.

### 8.4. Lịch dịp và ký ức

- Điện thoại nhắc sinh nhật/kỷ niệm/dịp gia đình nếu người chơi đã biết.
- Hồ sơ NPC có lịch sử quà, món đang dùng, sở thích đã khám phá và callback.
- Timeline/Life Recap lưu ảnh món, người nhận, dịp và phản ứng đáng nhớ.

---

## 9. Nội dung tối thiểu

| Nội dung | Mức tối thiểu |
|---|---:|
| Hành động dùng theo phân loại con | 3 hành động/phân loại |
| Override công dụng SKU nổi bật | 100 SKU |
| Phản ứng tặng quà theo tầng kết quả | 12 biến thể/tầng |
| Phản ứng riêng theo loại quà | 6 biến thể/loại chính |
| Callback sau tặng | 4 biến thể/loại chính |
| Thoại từ chối/ranh giới lịch sự | 40 biến thể |
| Thoại quà quá đắt/gây áp lực | 30 biến thể |
| Thoại sai size/màu/dị ứng/trùng lặp | 40 biến thể |
| Cảnh dùng chung NPC | 3 cảnh/loại chính |
| Ký ức kỷ vật/cầu hôn/cưới/sinh con | 60 biến thể |

Thoại phải nhắc chi tiết món, dịp, sở thích hoặc ký ức; không dùng một câu “Cảm ơn, mình thích lắm” cho mọi NPC/mọi món.

---

## 10. Dữ liệu đề xuất

```json
{
  "productGameplay": {
    "skuId": "camera-001",
    "primaryUses": ["photo_portrait", "photo_travel", "creator_content"],
    "contextUses": ["couple_memory", "family_album", "product_photo"],
    "requirements": {"minAge": 0, "skill": "photography", "location": ["home", "park"]},
    "timeMinutes": [20, 120],
    "consumables": ["battery", "memory_card"],
    "wearPerUse": 0.2,
    "giftProfile": {
      "giftability": "open",
      "tags": ["creative", "tech", "travel"],
      "occasions": ["birthday", "graduation", "just_because"],
      "burden": ["maintenance", "accessories"],
      "personalization": ["card", "wrapping", "photo_album"]
    }
  },
  "giftLedgerEntry": {
    "id": "gift-...",
    "instanceId": "item-...",
    "giverId": "player",
    "receiverId": "npc-...",
    "gameDate": "2026-12-22",
    "occasion": "birthday",
    "fitBand": "great",
    "pointDelta": {"intimacy": 2, "trust": 1},
    "cooldownUntil": "2026-12-29",
    "seed": "deterministic",
    "callbackIds": ["npc_uses_gift", "thank_you_photo"]
  }
}
```

---

## 11. Thứ tự triển khai

1. **Đợt 1:** schema công dụng/giftProfile, audit 713 SKU, inventory action theo 17 loại, tặng quà cơ bản, điểm ít/cooldown/ledger.
2. **Đợt 2:** sở thích NPC khám phá dần, dịp/lời nhắn/gói quà, phản ứng nhiều lượt, NPC dùng quà và callback.
3. **Đợt 3:** quà bước ngoặt, xe/thú cưng/trang sức pháp lý, quà nơi làm việc, regift/fake/stolen, ly hôn/trả quà, Life Recap ảnh kỷ vật.

Không nghiệm thu nếu chỉ có nút “Tặng” cộng điểm cố định hoặc nút “Sử dụng” hiện toast.

---

## 12. Acceptance tests

### 12.1. Công dụng sản phẩm

- [ ] **USE-01:** Audit 713 SKU, 100% có công dụng chính, công dụng bối cảnh, vòng đời và trạng thái tặng quà.
- [ ] **USE-02:** Mỗi phân loại con có tối thiểu 3 hành động dùng khác nhau, không dùng một nút chung cho mọi món.
- [ ] **USE-03:** Dùng laptop/PC đổi tiến trình học/công việc/creator theo kỹ năng và thời gian, không cộng kỹ năng tức thì.
- [ ] **USE-04:** Smartphone mở liên lạc/app/chụp ảnh đúng instance, pin/cước/hỏng ảnh hưởng sử dụng.
- [ ] **USE-05:** Máy ảnh tạo ảnh/kỷ niệm/album và có thể dùng cho nghề/creator.
- [ ] **USE-06:** Xe máy/ô tô kiểm tra giấy tờ, nhiên liệu, bảo dưỡng, địa điểm và người đi cùng.
- [ ] **USE-07:** Thú cưng cần ăn/chơi/khám/chăm sóc; bỏ bê có hệ quả, không phải vật trang trí.
- [ ] **USE-08:** Nội thất/smart home đặt vào nhà, đổi tiện nghi/scene và chi phí vận hành.
- [ ] **USE-09:** Công cụ sửa/DIY cần vật tư/kỹ năng và có rủi ro chấn thương hợp lý.
- [ ] **USE-10:** Nhạc cụ/gym tăng kỹ năng/chỉ số chậm qua phiên thật, lặp giảm hiệu quả.
- [ ] **USE-11:** Trang phục/giày/túi/đồng hồ/trang sức mặc/đeo được, hiện trên avatar và hợp bối cảnh.
- [ ] **USE-12:** Sản phẩm hỏng/hết hạn/hết pin không dùng như mới; sửa/bảo dưỡng/nạp lại hoạt động.
- [ ] **USE-13:** Dùng chung NPC kiểm tra lịch, đồng ý, quan hệ và tạo ký ức/callback.
- [ ] **USE-14:** Hành động dùng lặp cùng bối cảnh giảm điểm; đổi mục tiêu thật hồi một phần.
- [ ] **USE-15:** Save/reload/revert giữ instance, tình trạng, vị trí, hao mòn và lịch sử dùng.

### 12.2. Hình ảnh và thông tin sản phẩm

- [ ] **GIFT-01:** 100% SKU có ảnh/render riêng đủ thật, không icon chung/emoji/placeholder.
- [ ] **GIFT-02:** Ảnh khớp màu/biến thể/tình trạng instance khi mua, dùng và tặng.
- [ ] **GIFT-03:** Chi tiết sản phẩm hiện công dụng, chi phí sở hữu, điều kiện, bảo hành và khả năng tặng.
- [ ] **GIFT-04:** Asset ảnh có nguồn/license; không copy ảnh quảng cáo/logo trái phép.
- [ ] **GIFT-05:** Mobile/desktop xem ảnh, chọn size/màu/gói quà không tràn ngang hoặc che nút.

### 12.3. Sở thích, dịp và phản ứng NPC

- [ ] **GIFT-06:** NPC có thích/ghét/nhu cầu/size/màu/dị ứng/kiêng kỵ/giá trị sống riêng.
- [ ] **GIFT-07:** Thông tin sở thích mở dần qua trò chuyện/shopping chung/ký ức, có nguồn/độ tin cậy.
- [ ] **GIFT-08:** UI chỉ gợi ý định tính, không hiện điểm thân mật chính xác trước khi tặng.
- [ ] **GIFT-09:** Quà đúng sở thích cho phản ứng/thoại khác quà sai gu, trùng lặp hoặc dị ứng.
- [ ] **GIFT-10:** Đúng dịp sinh nhật/kỷ niệm/cảm ơn/xin lỗi cho kết quả khác tặng không dịp.
- [ ] **GIFT-11:** Lời nhắn/cá nhân hóa/handmade tăng phù hợp; lời nhắn lặp/sao chép giảm.
- [ ] **GIFT-12:** NPC có thể nhận vui, lịch sự, từ chối, trả lại, đổi, quyên góp hoặc đặt ranh giới.
- [ ] **GIFT-13:** Tôn trọng từ chối giữ tôn trọng; cố ép tặng làm giảm tin tưởng và kích hoạt cooldown.
- [ ] **GIFT-14:** Quà quá sớm/quá đắt gây khó xử theo quan hệ, tính cách và khả năng tài chính.
- [ ] **GIFT-15:** Quà xin lỗi không thay nhận trách nhiệm/thay đổi hành vi.
- [ ] **GIFT-16:** Tặng công khai khác tặng riêng tư theo tính cách NPC và dịp.
- [ ] **GIFT-17:** NPC dùng/mặc/trưng bày quà sau nhận và callback nhắc chi tiết món.
- [ ] **GIFT-18:** Món không hợp có thể nằm tủ/đổi/bán/tặng lại, không giả vờ dùng mãi.

### 12.4. Điểm, cooldown và chống farm

- [ ] **GIFT-19:** Quà thường chỉ +0–1 thân mật; quà tốt +2; xuất sắc hiếm +3–4.
- [ ] **GIFT-20:** Chỉ bước ngoặt được chấp nhận mới +5–8 cam kết; trang sức thường không đạt mức này.
- [ ] **GIFT-21:** Quà vừa tiền đúng gu thắng quà đắt sai gu trong mô phỏng cùng NPC/dịp.
- [ ] **GIFT-22:** Giá đóng góp giảm dần, tăng giá gấp 10 không nhân điểm tương ứng.
- [ ] **GIFT-23:** Trần quan hệ +4/ngày và +10/tuần/NPC áp dụng cho quà.
- [ ] **GIFT-24:** Tối đa 1 quà có ý nghĩa/NPC/ngày; món nhỏ thứ hai thường +0.
- [ ] **GIFT-25:** Cùng loại quà trong 7 ngày giảm 100% → 50% → 25% → 10%.
- [ ] **GIFT-26:** Quà lớn/xa xỉ cooldown 30 ngày/NPC.
- [ ] **GIFT-27:** Chia bộ quà thành nhiều lần tặng không nhân điểm.
- [ ] **GIFT-28:** Tặng nhiều NPC chịu trần tổng/năng lượng xã hội.
- [ ] **GIFT-29:** Đổi kênh giao quà không reset cooldown/ledger.
- [ ] **GIFT-30:** Reload không reroll phản ứng; revert không cộng điểm hai nhánh.
- [ ] **GIFT-31:** Mua lại/regift món đã tặng giữ lịch sử và không reset ký ức.
- [ ] **GIFT-32:** Hàng giả/trộm/không giấy tờ có rủi ro phát hiện và hệ quả quan hệ/pháp lý.
- [ ] **GIFT-33:** UI hiện tối đa 3 thay đổi điểm chính kèm lý do ngữ cảnh.

### 12.5. Điều kiện đặc biệt và vòng đời

- [ ] **GIFT-34:** Xe tặng cần giấy tờ/bảo hiểm/chỗ đỗ/khả năng vận hành; chưa thủ tục chưa chuyển quyền.
- [ ] **GIFT-35:** Thú cưng chỉ tặng khi người nhận đồng ý và đủ điều kiện chăm sóc/nhà ở.
- [ ] **GIFT-36:** Trang phục/giày/trang sức kiểm tra size/chất liệu/dị ứng; sai size đổi được nếu còn điều kiện.
- [ ] **GIFT-37:** Quà 18+/rượu/thiết bị nguy hiểm khóa theo tuổi và opt-in/ranh giới.
- [ ] **GIFT-38:** Quà nơi làm việc tuân giới hạn chống hối lộ và chính sách công ty.
- [ ] **GIFT-39:** Quà mua trả góp/vay tiền hiện rõ nợ còn thuộc người tặng.
- [ ] **GIFT-40:** Đã có bạn đời vẫn tặng người khác được, nhưng có rủi ro ghen/phát hiện theo thỏa thuận quan hệ.
- [ ] **GIFT-41:** Nhẫn cầu hôn bị từ chối không cộng cam kết; được chấp nhận mới mở đính hôn/hôn lễ.
- [ ] **GIFT-42:** Quà cưới/trang sức/thiệp mời nối với dự án hôn lễ, ngân sách và gia đình hai bên.
- [ ] **GIFT-43:** Sau chia tay/ly hôn, quà/kỷ vật có thể trả/giữ/bán và ảnh hưởng ký ức/tài sản.
- [ ] **GIFT-44:** Vé/voucher/hoa/thực phẩm có hạn dùng; lỡ hạn/dị ứng tạo hệ quả và cơ hội sửa sai.
- [ ] **GIFT-45:** Export/import giữ instance, người tặng, lời nhắn, ledger, cooldown và callback.

### 12.6. Mô phỏng cân bằng

- [ ] **GIFT-46:** Mô phỏng tặng quà tối ưu 30 ngày không max thân mật một NPC chỉ bằng quà.
- [ ] **GIFT-47:** Mô phỏng 90 ngày cho thấy trò chuyện/hẹn hò/ký ức vẫn cần thiết bên cạnh quà.
- [ ] **GIFT-48:** Người chơi thu nhập thấp vẫn tăng quan hệ bằng quà nhỏ đúng gu/handmade/thời gian.
- [ ] **GIFT-49:** Người chơi giàu không bỏ qua giai đoạn quan hệ bằng quà xa xỉ liên tục.
- [ ] **GIFT-50:** Độ khó Dễ/Thường/Khó/Sinh tồn đổi chi phí/cooldown/hệ quả nhưng không khóa quà nhỏ ý nghĩa.

---

## 13. Điều kiện đạt

Chỉ coi là hoàn thành khi:

1. 100% SKU có công dụng chơi được và trạng thái tặng quà rõ ràng;
2. ảnh sản phẩm riêng, đủ thật, khớp biến thể và có license;
3. NPC phản ứng theo sở thích/dịp/quan hệ/ranh giới, không cộng điểm cố định;
4. điểm thân mật tăng ít, quà đúng gu thắng quà đắt sai gu;
5. cooldown/trần/ledger chống farm hoạt động qua save/reload/revert;
6. NPC thật sự dùng/mặc/trưng bày hoặc xử lý món quà sau khi nhận;
7. screenshot desktop/mobile chứng minh luồng mua → dùng → tặng → phản ứng → callback.
