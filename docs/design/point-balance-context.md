# Cân bằng điểm cộng ít theo ngữ cảnh — “Một Đời”

> **Trạng thái migration:** Design specification — nhóm Core simulation / point balance. Acceptance tests: POINT-01..44. Mức triển khai/kiểm chứng phải đối chiếu từng test trên bản game chơi được; tài liệu này không tự nó là bằng chứng đã hoàn thành. Tên game: **Một Đời / Lifeline**.

> Mục tiêu: điểm tăng chậm, có ý nghĩa, đúng bối cảnh; không bấm lặp một hành động để max chỉ số, cua đổ NPC, lên kỹ năng, nổi tiếng hoặc thăng chức trong vài ngày.
>
> Áp dụng cho quan hệ, chỉ số đời sống, kỹ năng, danh tiếng và nghề. Tài liệu này chỉ là đặc tả thiết kế.

## 1. Nguyên tắc chốt

1. **Thang điểm hiển thị 0–100** cho quan hệ/chỉ số/kỹ năng/danh tiếng/KPI; nội bộ dùng số thập phân để cộng 0,2–0,8 mà không mất tiến trình.
2. **Thường +0–2**, **tốt +2–4**, **bước ngoặt +5–8**. Không hành động thường nào cộng quá +2 vào một chỉ số hiển thị.
3. Một hành động có thể tác động nhiều trục, nhưng tổng điểm dương hiển thị thường **≤3**, tốt **≤5**, bước ngoặt **≤10**; phần còn lại đổi thành ký ức, mở lựa chọn, giảm rủi ro hoặc tiến trình ẩn.
4. Điểm chỉ tăng khi có **thời gian, chi phí, rủi ro, nỗ lực hoặc thay đổi trạng thái thật**. Xem hồ sơ, mở app, bấm nút không cộng điểm.
5. Ngữ cảnh quyết định điểm: đúng người, đúng lúc, đúng nhu cầu, đúng văn hóa, đúng khả năng tài chính và lịch sử quan hệ.
6. Lặp lại cùng hành động với cùng đối tượng/bối cảnh cho hiệu quả giảm mạnh; đổi bối cảnh thật mới hồi hiệu quả.
7. Càng gần trần càng khó tăng. Điểm cao cần duy trì; bỏ bê, thất hứa, quá tải hoặc scandal làm giảm.
8. Độ khó không biến điểm thành “cộng 0”; độ khó đổi chi phí, xác suất, trần mềm, tốc độ hồi và hệ quả.
9. UI không hiện mưa số. Chỉ hiện thay đổi chính, lý do ngắn và xu hướng; chi tiết nằm trong popover/lịch sử.
10. Save/reload/revert/đổi múi giờ/đổi tốc độ đồng hồ không được farm điểm, reroll kết quả hoặc reset trần.

## 2. Thang điểm theo chất lượng ngữ cảnh

| Mức | Điểm một trục | Khi dùng | Ví dụ |
|---|---:|---|---|
| Không đáng kể | +0–0,4 | Hành vi lịch sự, lặp lại, ít nỗ lực | Chào hỏi, thả tim, đọc tin |
| Thường | +0,5–2 | Hành động đúng nhưng phổ biến | Chat tốt, tập gym vừa, hoàn thành việc thường |
| Tốt | +2–4 | Đúng nhu cầu/thời điểm, có chuẩn bị/chi phí | Quà đúng sở thích, hẹn hò thành công, dự án tốt |
| Rất tốt | +4–5 | Hiếm, nhiều điều kiện cùng khớp | Giúp đúng lúc khó khăn, trình diễn xuất sắc |
| Bước ngoặt | +5–8 | Sự kiện đời sống lớn, không lặp thường xuyên | Cầu hôn được nhận, thăng chức, giải thưởng lớn, hòa giải sau biến cố |
| Ngoại lệ hệ thống | Tối đa +10 | Chỉ storylet đặc biệt có đánh đổi lớn | Cứu người, thành tựu quốc gia, khủng hoảng được xử lý xuất sắc |

### 2.1. Điểm âm

| Mức | Điểm | Ví dụ |
|---|---:|---|
| Nhẹ | −0,5 đến −2 | Trễ hẹn, trả lời hời hợt, bỏ tập, lỗi nhỏ |
| Trung bình | −2 đến −5 | Thất hứa, tặng quà sai bối cảnh, KPI trễ, phát ngôn gây tranh cãi |
| Nặng | −5 đến −12 | Ngoại tình bị phát hiện, gian lận, sa thải, scandal lớn |
| Bước ngoặt xấu | −12 đến −25 | Phá sản danh tiếng, tội phạm nghiêm trọng, ly hôn xung đột |

Điểm âm có thể lớn hơn điểm dương vì mất niềm tin nhanh hơn xây niềm tin, nhưng phải có cảnh báo, cơ hội sửa sai và không khóa chết game vô cớ.

## 3. Công thức chung

```text
điểm thô = điểm nền hành động
         × hệ số ngữ cảnh (0–1,6)
         × hệ số mới lạ (0,15–1)
         × hệ số lặp (0–1)
         × hệ số gần trần (0,15–1)
         × hệ số độ khó (0,75–1,15)
         × hệ số trạng thái nhân vật (0,6–1,1)

điểm cuối = clamp(điểm thô, trần hành động, trần ngày còn lại, trần tuần còn lại)
```

### 3.1. Hệ số ngữ cảnh

| Yếu tố | Hệ số gợi ý |
|---|---:|
| Sai người/sai nhu cầu/sai thời điểm | 0–0,4 |
| Trung tính | 0,7–0,9 |
| Đúng sở thích/mục tiêu | 1,0–1,2 |
| Đúng nhu cầu cấp thiết + thời điểm hiếm | 1,2–1,6 |
| Quá phô trương, vượt khả năng, gây áp lực | 0,3–0,8 và tăng rủi ro |
| Tôn trọng ranh giới/đồng thuận | Điều kiện bắt buộc cho điểm dương quan hệ thân mật |

### 3.2. Hệ số gần trần

| Điểm hiện tại | Hệ số |
|---:|---:|
| 0–39 | 1,00 |
| 40–59 | 0,85 |
| 60–74 | 0,70 |
| 75–84 | 0,55 |
| 85–92 | 0,40 |
| 93–97 | 0,25 |
| 98–100 | 0,15 |

Ví dụ hành động tốt nền +3 ở điểm 90 chỉ còn khoảng +1,2 trước các hệ số khác.

### 3.3. Giảm lặp

Tính theo khóa `actor + target + actionFamily + contextTag`.

| Lần trong cửa sổ | Hệ số |
|---:|---:|
| 1 | 1,00 |
| 2 | 0,65 |
| 3 | 0,40 |
| 4 | 0,25 |
| 5+ | 0,10–0,15 |

Cửa sổ mặc định: quan hệ 7 ngày, kỹ năng/chỉ số 3 ngày, danh tiếng 14 ngày, nghề theo chu kỳ KPI. Đổi địa điểm, mục tiêu, người tham gia, độ khó bài tập hoặc nội dung thật có thể tăng hệ số mới lạ, nhưng không reset hoàn toàn nếu bản chất vẫn lặp.

## 4. Trần ngày/tuần

Trần là **điểm dương hiển thị**, tính riêng từng trục và từng đối tượng quan hệ. Điểm âm không bị trần ngày che giấu.

| Nhóm | Trần/ngày | Trần/tuần | Ghi chú |
|---|---:|---:|---|
| Quan hệ với một NPC | +4 | +10 | Bước ngoặt được vượt trần ngày tối đa +8 nhưng vẫn tính vào tuần |
| Tổng quan hệ mọi NPC | +10 | +30 | Tránh xã giao hàng loạt để tăng mọi mối quan hệ |
| Một chỉ số đời sống | +3 | +8 | Sức khỏe, hạnh phúc, stress đảo chiều, ngoại hình, trí tuệ |
| Tổng chỉ số đời sống | +8 | +20 | Một ngày tốt không max mọi thứ |
| Một kỹ năng | +2,5 | +7 | Học/tập có giáo viên tốt vẫn chậm |
| Tổng kỹ năng | +6 | +16 | Tránh học mọi thứ cùng lúc |
| Danh tiếng địa phương | +3 | +8 | Viral tốt tối đa +5/ngày |
| Danh tiếng quốc gia/toàn cầu | +2 | +5 | Cần sự kiện thật, không spam bài đăng |
| KPI nghề | +4 | +12 | Đánh giá quý mới chốt thăng chức/tăng lương |
| Điểm hồ sơ nghề | +3 | +8 | Chứng chỉ/thành tích bước ngoặt tối đa +8 |

### 4.1. Vượt trần

- Phần vượt trần không mất hoàn toàn: chuyển thành **tiến trình ẩn tối đa 30%**, ký ức, thiện cảm tạm thời hoặc mở cơ hội.
- Tiến trình ẩn không cộng dồn vô hạn; hết hạn sau 7–14 ngày nếu không có hành động củng cố.
- Bước ngoặt có cờ `milestone=true`, được vượt trần ngày nhưng không vượt trần tuần quá 2 điểm.
- UI ghi “Hôm nay đã gần chạm giới hạn tiến triển” thay vì âm thầm cho +0.

## 5. Quan hệ

### 5.1. Các trục riêng

Không dùng một thanh “tình yêu” duy nhất. Tối thiểu: quen thuộc, thoải mái, hấp dẫn, tin tưởng, cam kết, tôn trọng, ghen/nghi ngờ, xung đột. Mỗi hành động chỉ tăng 1–3 trục chính.

| Hành động | Điểm thường | Điểm tốt | Điều kiện ngữ cảnh |
|---|---:|---:|---|
| Chào hỏi/bắt chuyện | +0–0,5 quen thuộc | +1 | Đúng nơi, không làm phiền |
| Chat một lượt tốt | +0,3–1 thoải mái | +1,5 | Nhớ chi tiết, đúng giọng NPC |
| Chat sâu nhiều lượt | +1–2 tin tưởng | +3 | Chia sẻ phù hợp mức quan hệ |
| Tặng quà nhỏ | +0–1 hấp dẫn/thoải mái | +2 | Đúng sở thích, không quá sớm |
| Tặng quà lớn | +1–2 | +3–4 | Đúng dịp, vừa khả năng, không tạo nợ ân tình |
| Hẹn cafe | +1–2 | +3 | Địa điểm/thời gian/chủ đề hợp |
| Hẹn đặc biệt/du lịch | +2–3 | +4 | Có chuẩn bị, không vượt ngân sách |
| Giúp đỡ đúng lúc | +1,5–3 tin tưởng | +4 | Nhu cầu thật, không kiểm soát |
| Xin lỗi + sửa sai | +1–2 tin tưởng | +3 | Nhận trách nhiệm và hành động bù đắp |
| Tỏ tình được nhận | +3–5 cam kết | +6 | Đủ nền tảng, đúng thời điểm |
| Cầu hôn được nhận | +5–8 cam kết | +8 | Bước ngoặt, có kế hoạch dài hạn |
| Have sex 18+ đồng thuận | +0,5–2 thân mật | +3 | Chỉ người lớn, opt-in, ranh giới rõ; không phải nút cộng tình yêu |
| Sinh con/cùng chăm con | +2–5 cam kết/tin tưởng | +6 | Kèm stress, chi phí, trách nhiệm |

### 5.2. Chống farm quan hệ

- Nhắn tin liên tục trong ngày: sau 3 lượt tốt, điểm giảm còn 40%, 25%, 10%.
- Tặng cùng loại quà cho cùng NPC trong 7 ngày giảm mạnh; quà đắt không tự động điểm cao.
- Hẹn cùng địa điểm/cùng kịch bản giảm mới lạ; đổi hoạt động thật mới hồi.
- NPC bận, mệt, đang giận, chưa sẵn sàng hoặc có người yêu: điểm tán tỉnh có thể 0/âm nếu cố ép.
- Đã có bạn đời vẫn tìm người khác được, nhưng điểm với người mới đi kèm nghi ngờ/dấu vết; không cộng cam kết cho cả hai phía vô hạn.
- Ghosting, từ chối, ranh giới rõ: tiếp tục spam làm giảm tôn trọng/tin tưởng và kích hoạt cooldown.
- Quota 10 random + 20 app/ngày chỉ mở cơ hội; không bảo đảm điểm. Match không cộng hấp dẫn quá +1.

### 5.3. Nhịp tiến triển kỳ vọng

| Giai đoạn | Thời gian điển hình ở Thường | Điều kiện |
|---|---|---|
| Người lạ → quen | 1–3 ngày | 2–5 tương tác tốt |
| Quen → bạn/tìm hiểu | 1–3 tuần | Chat, gặp, nhớ chi tiết |
| Tìm hiểu → hẹn hò | 2–6 tuần | Nhiều buổi hẹn, tin tưởng |
| Hẹn hò → bạn trai/gái | 1–3 tháng | Tỏ tình/chốt quan hệ |
| Bạn đời → sống chung/cầu hôn | 6–24 tháng | Cam kết, tài chính, gia đình, kế hoạch |
| Hôn nhân bền | Nhiều năm | Duy trì, sửa xung đột, trách nhiệm |

Người chơi tối ưu vẫn có thể nhanh hơn, nhưng không từ người lạ thành vợ/chồng trong một ngày nếu không có storylet đặc biệt và đánh đổi lớn.

## 6. Chỉ số đời sống

| Chỉ số | Hành động thường | Trần thực tế | Lưu ý |
|---|---|---|---|
| Sức khỏe | Ngủ đủ +0,5–1,5; ăn tốt +0,3–1; khám/chữa đúng +1–3 | +3/ngày | Bệnh, tuổi, di truyền, stress giới hạn |
| Thể lực | Tập vừa +0,5–1,5; tập nặng +1–2 nhưng mệt | +2,5/ngày | Quá tải giảm sức khỏe |
| Hạnh phúc | Việc vui +0,5–2; thành tựu +2–4 | +3/ngày | Thích ứng khoái cảm: lặp giảm |
| Stress | Nghỉ ngơi giảm 1–3; khủng hoảng tăng 3–10 | Không cộng dương vô hạn | Stress cao giảm hiệu quả học/làm/quan hệ |
| Ngoại hình | Chăm sóc +0,3–1; trang phục đẹp tạm +1–2 | +2/ngày | Gene/tuổi/sức khỏe tạo trần mềm |
| Trí tuệ | Đọc/học +0,3–1,2 | +2/ngày | Không tăng IQ thật quá nhanh; tách kiến thức/kỹ năng |
| Kỷ luật | Giữ thói quen +0,3–1 | +1,5/ngày | Chuỗi ngày tốt hơn một lần cố sức |
| May mắn | Không farm trực tiếp | Sự kiện ± | Chỉ đổi xác suất nhỏ, không mua điểm |

Chỉ số có **điểm nền dài hạn** và **trạng thái ngắn hạn**. Ví dụ trang phục đẹp tăng hấp dẫn tạm thời, không tăng ngoại hình vĩnh viễn +5.

## 7. Kỹ năng

| Hoạt động | Điểm thường | Điểm tốt | Giới hạn |
|---|---:|---:|---|
| Tự học 1 buổi | +0,3–0,8 | +1,2 | Cần tài liệu/mục tiêu |
| Lớp học/giáo viên | +0,8–1,5 | +2 | Chi phí, lịch, chất lượng |
| Thực hành dự án thật | +1–2 | +3 | Có phản hồi/rủi ro |
| Thi/chứng chỉ đậu | +2–4 hồ sơ | +5 bước ngoặt | Không tự max kỹ năng |
| Trình diễn/cuộc thi tốt | +1–3 danh tiếng nghề | +5 | Phụ thuộc khán giả/cạnh tranh |
| Dạy người khác | +0,5–1,5 | +2 | Củng cố, không thay thực hành |

### 7.1. Cấp kỹ năng

| Điểm kỹ năng | Ý nghĩa | Tốc độ tăng |
|---:|---|---|
| 0–19 | Mới bắt đầu | Nhanh nhất |
| 20–39 | Cơ bản | Thường |
| 40–59 | Khá | Cần thực hành đều |
| 60–74 | Giỏi | Cần dự án/phản hồi |
| 75–89 | Chuyên gia | Cần mentor/thành tích |
| 90–100 | Đỉnh cao | Rất chậm, cần bước ngoặt |

Không luyện một kỹ năng từ 0 lên 80 trong vài tuần ở độ khó Thường nếu không có nền tảng, giáo viên, thời gian toàn thời gian và đánh đổi sức khỏe/tiền.

## 8. Danh tiếng

| Hành động | Điểm thường | Điểm tốt | Rủi ro |
|---|---:|---:|---|
| Đăng bài mạng xã hội | +0–0,5 | +1,5 | Spam giảm reach |
| Nội dung chất lượng | +0,5–1,5 | +3 | Thuật toán, chủ đề, khán giả |
| Viral tích cực | +2–4 | +5 | Hiếm, kéo theo soi xét |
| Việc thiện thật | +0,5–2 | +3 | Phô trương quá mức giảm tin tưởng |
| Thành tích nghề | +1–3 | +5 | Cần bằng chứng |
| Giải thưởng lớn | +4–6 | +8 | Bước ngoặt |
| Scandal | −3 đến −12 | — | Hồi phục chậm |

- Danh tiếng tách theo cộng đồng: gia đình, công ty, ngành, địa phương, mạng xã hội, quốc gia.
- Followers không đồng nghĩa danh tiếng tốt; tách nổi tiếng, uy tín và tai tiếng.
- Creator 18+ có danh tiếng riêng, rủi ro leak/gia đình phát hiện/stalker; doanh thu không tự cộng uy tín xã hội.
- Trần tuần ngăn đăng bài liên tục để nổi tiếng toàn quốc.

## 9. Nghề và KPI

| Hành động | Điểm KPI/hồ sơ thường | Điểm tốt | Ghi chú |
|---|---:|---:|---|
| Hoàn thành việc thường | +0,5–1,5 KPI | +2 | Đúng hạn/chất lượng |
| Việc khó/dự án tốt | +1,5–3 | +4 | Có phối hợp, rủi ro |
| Sáng kiến được dùng | +2–3 | +4 | Cần bằng chứng tác động |
| Training áp dụng được | +0,5–1,5 | +2 | Học xong chưa dùng chỉ +0–0,5 |
| Chứng chỉ liên quan | +2–4 hồ sơ | +5 | Chi phí/thời gian/thi thật |
| Đánh giá quý xuất sắc | +3–5 | +6 | Bước ngoặt chu kỳ |
| Thăng chức | +5–8 vị thế | +8 | Kèm kỳ vọng/KPI mới |
| Lỗi/trễ hạn | −1 đến −4 | — | Lặp lại nặng hơn |
| PIP/sa thải | −5 đến −15 hồ sơ | — | Có đường hồi phục |

- KPI không tự đổi thành thăng chức ngay khi chạm 100; cần vị trí trống, ngân sách, quản lý, cạnh tranh và chu kỳ đánh giá.
- Apply hàng loạt không cộng điểm hồ sơ; CV tùy biến và kinh nghiệm thật mới tăng.
- Nhảy việc, khởi nghiệp, diễn viên đóng phim, creator và đầu tư dùng cùng nguyên tắc: thành tích hiếm mới +5–8.
- Lương/thưởng là tiền, không cộng điểm chỉ số thay thế.

## 10. Độ khó

| Hệ số điểm dương | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Hành động thường | 1,15 | 1,00 | 0,88 | 0,78 |
| Hành động tốt | 1,10 | 1,00 | 0,90 | 0,82 |
| Bước ngoặt | 1,05 | 1,00 | 0,95 | 0,90 |
| Trần ngày/tuần | +20% | Chuẩn | −10% | −20% |
| Giảm lặp | Nhẹ hơn | Chuẩn | Mạnh hơn | Mạnh nhất |
| Điểm âm | 0,8× | 1,0× | 1,15× | 1,3× |
| Hồi phục danh tiếng/tin tưởng | 1,3× | 1,0× | 0,85× | 0,7× |

Độ khó không giảm quota quan hệ gốc 10 random + 20 app/ngày. Sinh tồn vẫn phải có đường tiến bộ nếu chơi đúng ngữ cảnh.

## 11. Chống farm và khai thác

1. **Ledger điểm:** lưu mọi lần cộng/trừ theo ngày game, đối tượng, hành động, ngữ cảnh, seed và nguồn.
2. **Deterministic seed:** reload không reroll điểm/kết quả; revert tạo nhánh ledger riêng từ checkpoint.
3. **Cooldown:** quà lớn, tỏ tình lại, boost hồ sơ, hòa giải, thi lại, apply lại, viral và sự kiện đặc biệt có cooldown riêng.
4. **Mệt mỏi/chi phí cơ hội:** mỗi hành động tốn thời gian game, năng lượng, tiền hoặc lịch; không làm 50 việc lớn trong một ngày.
5. **NPC có lịch và giới hạn:** không phải máy nhận quà/chat vô hạn.
6. **Chống đổi tên hành động:** các hành động cùng bản chất dùng chung `actionFamily`.
7. **Chống chia nhỏ:** tách một buổi học/chat/dự án thành nhiều lần bấm không nhân điểm.
8. **Chống mua điểm:** tiền giúp mở cơ hội/chất lượng, nhưng điểm giảm dần theo giá và không vượt trần ngữ cảnh.
9. **Chống farm người mới:** gặp 30 người/ngày không cộng quan hệ sâu cho tất cả; tổng trần quan hệ áp dụng.
10. **Chống farm danh tiếng:** spam bài, mua follow, tự tạo scandal rồi xin lỗi đều giảm uy tín.
11. **Chống farm nghề:** làm việc dễ lặp lại cho KPI thấp; việc khó cần điều kiện và rủi ro.
12. **Audit mô phỏng:** chạy chính sách tối ưu 30/90/365 ngày, kiểm tra không max trục chính quá nhanh.

## 12. Hiển thị UI/UX

- Chỉ hiện tối đa **3 thay đổi chính** sau hành động, ví dụ `Tin tưởng +1,2 · Thoải mái +0,6`.
- Điểm dưới 0,5 hiện xu hướng `↑ nhẹ` thay vì số thập phân dài.
- Lý do ngắn theo ngữ cảnh: “Quà đúng sở thích”, “Lặp lại nên hiệu quả giảm”, “Đã gần trần hôm nay”.
- Không hiện công thức đầy đủ mặc định; popover chi tiết cho người chơi muốn xem.
- Thanh điểm chuyển động nhẹ, không nhấp nháy; tôn trọng giảm chuyển động.
- Mốc giai đoạn quan hệ/kỹ năng/nghề hiện điều kiện còn thiếu, không chỉ phần trăm.
- Lịch sử điểm lọc theo ngày/tuần/NPC/kỹ năng/nghề và nguồn.

## 13. Dữ liệu đề xuất

```ts
type PointDelta = {
  id: string;
  dayKey: string;
  weekKey: string;
  actorId: string;
  targetId?: string;
  axis: string;
  actionFamily: string;
  contextTags: string[];
  base: number;
  contextMultiplier: number;
  noveltyMultiplier: number;
  repeatMultiplier: number;
  ceilingMultiplier: number;
  difficultyMultiplier: number;
  requestedDelta: number;
  appliedDelta: number;
  overflowProgress: number;
  milestone: boolean;
  reasonCode: string;
  seed: string;
};
```

Ledger phải đi cùng save/export/import/revert/nhánh timeline.

## 14. Acceptance tests

### 14.1. Thang điểm và ngữ cảnh

- [ ] **POINT-01:** Hành động thường không cộng quá +2 vào một trục hiển thị.
- [ ] **POINT-02:** Hành động tốt chỉ cộng +2–4 khi đủ ngữ cảnh; sai người/sai lúc giảm xuống 0–1 hoặc âm.
- [ ] **POINT-03:** +5–8 chỉ xuất hiện ở bước ngoặt có cờ milestone và điều kiện rõ.
- [ ] **POINT-04:** Một hành động thường không cộng tổng quá +3 mọi trục; hành động tốt không quá +5.
- [ ] **POINT-05:** Điểm nội bộ giữ thập phân; UI làm tròn/xu hướng không làm mất tiến trình.
- [ ] **POINT-06:** Càng gần 100 điểm tăng càng chậm theo hệ số gần trần.
- [ ] **POINT-07:** Quà đắt nhưng sai sở thích cho điểm thấp hơn quà vừa tiền đúng sở thích.
- [ ] **POINT-08:** Tôn trọng ranh giới là điều kiện điểm dương thân mật; ép buộc không được thưởng.

### 14.2. Lặp và trần

- [ ] **POINT-09:** Lặp cùng hành động/cùng NPC giảm theo 100% → 65% → 40% → 25% → 10–15%.
- [ ] **POINT-10:** Đổi tên nút nhưng cùng `actionFamily` vẫn bị giảm lặp.
- [ ] **POINT-11:** Chia nhỏ một hoạt động thành nhiều lần bấm không nhân tổng điểm.
- [ ] **POINT-12:** Quan hệ một NPC không vượt +4/ngày và +10/tuần, trừ milestone theo quy tắc.
- [ ] **POINT-13:** Tổng quan hệ mọi NPC không vượt +10/ngày và +30/tuần.
- [ ] **POINT-14:** Một kỹ năng không vượt +2,5/ngày và +7/tuần.
- [ ] **POINT-15:** Danh tiếng quốc gia không vượt +2/ngày và +5/tuần nếu không có bước ngoặt.
- [ ] **POINT-16:** KPI không vượt +4/ngày và +12/tuần.
- [ ] **POINT-17:** Phần vượt trần chuyển tối đa 30% thành tiến trình ẩn và hết hạn đúng hạn.
- [ ] **POINT-18:** UI báo gần chạm trần thay vì âm thầm cộng 0.

### 14.3. Quan hệ

- [ ] **POINT-19:** Match app không cộng hấp dẫn quá +1.
- [ ] **POINT-20:** Chat tốt thường cộng +0,3–1; chat sâu tốt tối đa +3 tin tưởng.
- [ ] **POINT-21:** Tặng quà lớn có cooldown 7 ngày/NPC và giảm lặp.
- [ ] **POINT-22:** Have sex 18+ đồng thuận không cộng quá +3 thân mật và không tự tăng cam kết lớn.
- [ ] **POINT-23:** Đã có bạn đời vẫn tìm người khác được nhưng phát sinh nghi ngờ/dấu vết.
- [ ] **POINT-24:** Người lạ không thành vợ/chồng trong một ngày ở mô phỏng tối ưu Thường.
- [ ] **POINT-25:** NPC từ chối/ghosting/ranh giới rõ, spam tiếp làm giảm điểm và kích hoạt cooldown.

### 14.4. Chỉ số, kỹ năng, danh tiếng, nghề

- [ ] **POINT-26:** Tập gym một buổi không cộng sức khỏe/thể lực quá trần ngày.
- [ ] **POINT-27:** Trang phục đẹp chỉ tăng hấp dẫn tạm thời, không tăng ngoại hình vĩnh viễn lớn.
- [ ] **POINT-28:** Kỹ năng 0→80 không đạt trong vài tuần ở Thường nếu không có nền tảng/đánh đổi lớn.
- [ ] **POINT-29:** Spam mạng xã hội không tạo danh tiếng quốc gia cao trong một tuần.
- [ ] **POINT-30:** Viral tích cực tối đa +5 danh tiếng/ngày và có hệ quả soi xét.
- [ ] **POINT-31:** Việc thường lặp lại cho KPI giảm dần; dự án khó tốt tối đa +4.
- [ ] **POINT-32:** Đạt KPI cao không tự thăng chức nếu thiếu vị trí/ngân sách/chu kỳ đánh giá.
- [ ] **POINT-33:** Chứng chỉ đậu cộng hồ sơ +2–5, không max kỹ năng ngay.

### 14.5. Độ khó, save và mô phỏng

- [ ] **POINT-34:** Dễ/Thường/Khó/Sinh tồn áp dụng hệ số và trần đúng bảng.
- [ ] **POINT-35:** Sinh tồn vẫn tiến bộ được khi chơi đúng ngữ cảnh, không khóa chết.
- [ ] **POINT-36:** Save/reload không reroll điểm, reset trần hoặc hồi cooldown.
- [ ] **POINT-37:** Revert tạo nhánh ledger riêng, không cộng điểm hai nhánh vào nhau.
- [ ] **POINT-38:** Đổi múi giờ/tốc độ đồng hồ không reset trần ngày hai lần trong 20 giờ game.
- [ ] **POINT-39:** Export/import giữ ledger, tiến trình ẩn, cooldown và milestone.
- [ ] **POINT-40:** Mô phỏng tối ưu 30 ngày không max quan hệ/kỹ năng/danh tiếng/KPI từ mức trung bình.
- [ ] **POINT-41:** Mô phỏng tối ưu 90 ngày có tiến triển rõ nhưng vẫn cần bước ngoặt để qua mốc lớn.
- [ ] **POINT-42:** UI chỉ hiện tối đa 3 thay đổi chính và lý do ngữ cảnh ngắn.
- [ ] **POINT-43:** Lịch sử điểm truy vết được nguồn, ngày, đối tượng, hệ số và phần vượt trần.
- [ ] **POINT-44:** Điểm âm nặng có cảnh báo/hệ quả và đường hồi phục, không khóa chết vô cớ.

## 15. Điều kiện đạt

Chỉ coi là đạt khi implementation chứng minh bằng số đo/mô phỏng và UI thật:

1. hành động thường +0–2, tốt +2–4, bước ngoặt +5–8;
2. lặp giảm mạnh và trần ngày/tuần hoạt động;
3. quan hệ/kỹ năng/danh tiếng/nghề không farm max nhanh;
4. ngữ cảnh làm thay đổi điểm rõ ràng;
5. độ khó khác nhau nhưng vẫn chơi được;
6. save/reload/revert không khai thác được điểm;
7. UI giải thích được vì sao điểm tăng ít, tăng nhiều hoặc gần trần.
