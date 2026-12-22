# Tương tác NPC hấp dẫn hơn A/B/C — “Một Đời” v2

> Mục tiêu: người chơi không còn cảm giác “đọc ba đáp án rồi bấm đáp án đúng”. Mỗi cuộc gặp là một cảnh sống có bối cảnh, ý định, giọng điệu, cử chỉ, vật phẩm, địa điểm, thời điểm, thông tin chưa biết, mục tiêu riêng của NPC và hệ quả được nhớ lại. Lựa chọn A/B/C chỉ còn là lối tắt hỗ trợ, không phải toàn bộ gameplay.

Tài liệu này bổ sung cho `npc-contexts-dialogue.md`, `interactive-dialogue-turns.md`, `relationship-consent-daily-limits.md`, `npc-interaction-density.md` và `point-balance-context.md`. Khi có xung đột, ưu tiên: an toàn/đồng thuận > giới hạn tương tác mỗi ngày > điểm cộng ít theo ngữ cảnh > cơ chế v2 trong tài liệu này.

---

## 1. Quyết định thiết kế chốt

1. **Đơn vị gameplay là “hành động giao tiếp”**, không phải đáp án trắc nghiệm. Một lượt có thể gồm: nói/hỏi + giọng điệu + cử chỉ + đưa/tặng vật phẩm + chọn địa điểm/thời điểm.
2. **Chat tự do là lớp nhập ý định**, không phải chatbot vô hạn. Hệ thống hiểu chủ đề, ý định, thái độ, câu hỏi, lời hứa, lời mời, ranh giới và thực thể được nhắc tới; NPC phản hồi bằng nội dung nguyên bản có trạng thái.
3. **NPC có mục tiêu và quyền từ chối.** NPC có thể đổi chủ đề, hỏi ngược, trì hoãn, kết thúc, đặt điều kiện, thương lượng, chủ động liên lạc hoặc nhớ một chi tiết nhỏ sau nhiều tuần.
4. **Không có đáp án hoàn hảo.** Cùng một câu nói có thể tốt với NPC này, sai thời điểm với NPC khác, hoặc đúng nội dung nhưng sai giọng điệu/cử chỉ.
5. **Thông tin là tài nguyên khám phá.** Người chơi học về NPC qua quan sát, trò chuyện, bạn chung, mạng xã hội, quà tặng, hoạt động chung và kiểm chứng; thông tin có nguồn, độ tin cậy và ngày cập nhật.
6. **Mini-interaction phải đổi trạng thái.** Nấu ăn, sửa đồ, đi dạo, chơi game, chụp ảnh, học nhóm, mua sắm, giúp việc, khiêu vũ, chăm thú cưng… không chỉ cộng điểm; chúng tạo ký ức, kỹ năng, vật phẩm, lịch hẹn, xung đột hoặc cơ hội mới.
7. **Điểm cộng ít.** Thường `+0–2`, tốt/đúng ngữ cảnh `+2–4`, bước ngoặt hiếm `+5–8`; lặp lại giảm dần, sai ngữ cảnh `0` hoặc trừ nhẹ. Không mua được đồng ý bằng quà/tiền.
8. **Giới hạn ngày vẫn giữ.** Làm quen mới: 10 lượt random + 20 lượt app/ngày game; hành động sâu tốn thời gian/năng lượng xã hội, có trần từng NPC/tổng NPC và lịch/mood của NPC.
9. **18+ tách riêng.** Nội dung thân mật chỉ khi mọi bên từ 18 tuổi, pack 18+ opt-in và đồng thuận rõ trong ngữ cảnh hiện tại; cảnh thân mật fade-to-black. Trẻ em/thiếu niên chỉ có tương tác phù hợp tuổi.
10. **Không tính hoàn thành nếu chỉ có nút/UI.** Phải lái UI thật trọn luồng: gặp NPC → chat tự do/chọn hành động → NPC phản ứng nhiều lượt → thương lượng/khám phá thông tin → kết quả → ký ức/callback → save/reload/revert.

---

## 2. Vòng lặp tương tác mới

### 2.1. Năm lớp của một cảnh

| Lớp | Câu hỏi gameplay | Ví dụ |
|---|---|---|
| Bối cảnh | Đang ở đâu, lúc nào, ai chứng kiến, việc gì vừa xảy ra? | Quán cafe đông, NPC vừa tan ca, trời sắp mưa |
| Ý định | Người chơi muốn gì? | Làm quen, xin lỗi, hỏi thông tin, mời đi chơi, thương lượng, an ủi |
| Cách thể hiện | Nói thế nào, cử chỉ gì, có vật phẩm nào? | Nhẹ nhàng + mỉm cười + đưa ô; hoặc đùa cợt + chạm vai |
| Phản ứng NPC | NPC hiểu/ cảm thấy/ muốn gì? | Hứng thú nhưng ngại người lạ; hỏi ngược; đặt điều kiện |
| Hệ quả | Điều gì thay đổi và được nhớ? | Biết sở thích, hẹn cuối tuần, NPC nhớ lời hứa, tăng khó chịu |

### 2.2. Lượt chơi mẫu

1. Cảnh mở bằng hình/avatar, địa điểm, thời gian, mood quan sát được và một chi tiết gây tò mò.
2. Người chơi chọn **hành động chính**: Nói, Hỏi, Đùa, Khen, An ủi, Xin lỗi, Mời, Thương lượng, Tặng/Đưa đồ, Làm cùng, Im lặng/Quan sát, Rời đi.
3. Người chơi có thể tinh chỉnh **giọng điệu** và **cử chỉ**; hoặc nhập chat tự do.
4. NPC phản ứng bằng lời thoại + biểu cảm/cử chỉ + hành động của chính NPC.
5. Trạng thái cảnh thay đổi: thoải mái, hứng thú, tin tưởng, căng thẳng, ngượng, khó chịu, tò mò, sẵn sàng tiếp tục.
6. Cảnh có thể chuyển sang mini-interaction, thương lượng, khám phá thông tin, hẹn gặp, xung đột hoặc kết thúc tự nhiên.
7. Kết cảnh ghi ký ức: ai nói/làm gì, ở đâu, cảm xúc, lời hứa, thông tin mới, vật phẩm đã trao, điều chưa giải quyết.

### 2.3. Nhịp cảnh

- Chào/giao dịch: 1–3 lượt.
- Làm quen/tư vấn: 2–5 lượt.
- Hẹn hò/phỏng vấn/khám bệnh/đàm phán: 4–12 lượt.
- Biến cố/cầu hôn/tòa án/cấp cứu: 8–15 lượt.
- Quan hệ dài hạn: nhiều phiên ngắn qua ngày/tuần/tháng, không dồn hết trong một lần bấm.
- Người chơi luôn có lối thoát lịch sự; rời cảnh không tự động bị phạt nếu đúng ngữ cảnh.

---

## 3. Bộ soạn hành động giao tiếp

### 3.1. Ý định chính

- **Kết nối:** chào, bắt chuyện, giới thiệu, hỏi thăm, chia sẻ, lắng nghe.
- **Khám phá:** hỏi sở thích, công việc, gia đình, kế hoạch, quan điểm, ký ức, ranh giới.
- **Cảm xúc:** khen, đùa, tán tỉnh phù hợp tuổi/đồng thuận, an ủi, xin lỗi, cảm ơn, bày tỏ lo lắng.
- **Đề nghị:** mời cafe/đi dạo/hoạt động, xin liên lạc, hẹn lại, giới thiệu bạn, đề xuất giúp đỡ.
- **Thương lượng:** giá, lương, lịch, điều kiện, phân công, bồi thường, hòa giải, mua/bán/thuê.
- **Hành động:** tặng/đưa/mượn đồ, làm cùng, chụp ảnh, chơi mini-game, di chuyển địa điểm, gọi người thứ ba.
- **Ranh giới:** giảm tốc, từ chối, hoãn, kết thúc, chặn/báo cáo khi bị quấy rối.

### 3.2. Giọng điệu

Giọng điệu là lựa chọn chiến thuật, không phải nhãn tốt/xấu tuyệt đối:

- Ấm áp, lịch sự, thẳng thắn, hài hước, tinh nghịch, nghiêm túc, tự tin, khiêm tốn, lãng mạn, chuyên nghiệp, thận trọng, quyết đoán.
- Giọng điệu có thể không khớp nội dung: xin lỗi nhưng đùa cợt; khen nhưng quá vồ vập; thương lượng nhưng đe dọa.
- NPC nhạy với giọng điệu theo tính cách, văn hóa, tuổi, quan hệ, mood và bối cảnh công cộng/riêng tư.
- UI gợi ý định tính như “có vẻ hơi vội”, không hiện xác suất thắng chính xác.

### 3.3. Cử chỉ và khoảng cách

- Mỉm cười, gật đầu, vẫy tay, bắt tay, đưa đồ bằng hai tay, ngồi cạnh, đi song song, tránh ánh nhìn, khoanh tay, nhìn điện thoại, im lặng chờ.
- Cử chỉ thân mật chỉ mở khi phù hợp tuổi, quan hệ và đồng thuận; NPC có thể lùi lại, đổi chỗ hoặc nói rõ ranh giới.
- Cử chỉ sai thời điểm tạo ngượng/khó chịu; cử chỉ tinh tế đúng lúc có thể mạnh hơn một câu nói hay.
- Biểu cảm avatar NPC thay đổi theo lượt: vui, ngạc nhiên, ngại, mệt, căng, khó chịu, xúc động, thờ ơ.

### 3.4. Vật phẩm, quà và đạo cụ cảnh

- Người chơi chọn vật phẩm thật trong túi/tài sản: hoa, sách, đồ ăn, vé, ô, thuốc, công cụ, quà sinh nhật, nhẫn, tài liệu, ảnh, thú cưng.
- Vật phẩm có trạng thái: mới/cũ, size/màu, hạn dùng, giá trị, người tặng trước, ký ức gắn kèm.
- NPC phản ứng theo nhu cầu/sở thích/dị ứng/ranh giới/khả năng nhận; có thể nhận, từ chối, trả/đổi, dùng ngay, trưng bày hoặc nhắc lại sau.
- Quà đúng gu vừa tiền thắng quà đắt sai gu. Điểm thân mật thường `+0–1`, tốt `+2`, xuất sắc hiếm `+3–4`; cooldown và trần ngày/tuần chống farm.
- Đạo cụ môi trường cũng dùng được: ghế trống, menu, bản đồ, đàn, máy ảnh, bàn cờ, xe, thú cưng của NPC, vật bị rơi, trời mưa.

### 3.5. Địa điểm và thời điểm

- Cùng một lời mời khác nhau ở nơi công cộng, nơi làm việc, nhà riêng, bệnh viện, trường học, tiệc, tang lễ hoặc lúc NPC đang vội.
- Chọn thời điểm: ngay bây giờ, sau ca làm, cuối tuần, sinh nhật, sau khi NPC bình tĩnh, khi không có người chứng kiến.
- Địa điểm có affordance riêng: cafe để trò chuyện, công viên để đi dạo, thư viện để học, gym để tập cùng, chợ để mặc cả, bệnh viện để chăm sóc, văn phòng để thương lượng.
- Di chuyển địa điểm tốn thời gian/tiền, có thể gặp NPC phụ, thời tiết, sự cố hoặc bị người quen nhìn thấy.
- NPC có lịch riêng; nhắn/gọi lúc ngủ, họp, thi, chăm con hoặc đang mệt sẽ bị trì hoãn/khó chịu tùy quan hệ.

---

## 4. Chat tự do có kiểm soát

### 4.1. Người chơi nhập gì

- Gõ câu tự do tiếng Việt/có dấu hoặc không dấu; chọn câu gợi ý; chỉnh sửa câu gợi ý trước khi gửi.
- Có thể hỏi nhiều ý trong một tin nhắn, nhưng NPC chỉ trả lời phần họ sẵn sàng và có thể nhắc “hỏi từng chuyện thôi”.
- Có nút hành động nhanh đi kèm ô chat: gửi ảnh/vị trí/lịch hẹn/quà/chuyển tiền khi phù hợp và đủ tuổi/quyền.
- Voice-to-text nếu thiết bị hỗ trợ chỉ là cách nhập; nội dung vẫn qua cùng bộ hiểu ý định.

### 4.2. Bộ hiểu ý định

Hệ thống phân tích tối thiểu:

- Ý định: chào, hỏi, khen, đùa, mời, xin lỗi, an ủi, thương lượng, từ chối, đặt ranh giới, hứa, thú nhận, nói dối, hỏi thông tin nhạy cảm.
- Chủ đề/thực thể: sở thích, công việc, gia đình, tiền, địa điểm, thời gian, vật phẩm, người thứ ba, sự kiện đã qua.
- Thái độ: ấm áp, lịch sự, hài hước, thô lỗ, đe dọa, vồ vập, lạnh lùng, mỉa mai.
- Mức riêng tư: công khai, cá nhân, nhạy cảm, 18+.
- Tính nhất quán: có mâu thuẫn với hồ sơ/lời hứa/ ký ức trước không.
- Câu hỏi mở/đóng, câu hỏi dẫn dắt, câu hỏi dồn dập, im lặng có chủ ý.

Không cần tuyên bố “AI hiểu mọi thứ”. Khi không chắc, NPC phản ứng tự nhiên: “Ý bạn là…?”, “Mình chưa hiểu đoạn này”, hoặc trả lời phần rõ nhất. Không tự bịa thông tin NPC chưa biết.

### 4.3. NPC trả lời thế nào

Phản hồi NPC gồm 4 phần có thể thiếu một phần tùy cảnh:

1. **Phản ứng cảm xúc:** vui, ngại, ngạc nhiên, khó chịu, xúc động.
2. **Nội dung trả lời:** thông tin, quan điểm, ký ức, điều kiện.
3. **Hành động/cử chỉ:** cười, lùi lại, đưa menu, nhìn đồng hồ, gọi bạn.
4. **Móc nối tiếp:** hỏi ngược, đề nghị hoạt động, hẹn lại, đổi chủ đề, kết thúc.

NPC không trả lời như máy tra cứu. Câu trả lời phụ thuộc tính cách, mood, quan hệ, độ tin cậy của thông tin, mục tiêu hiện tại và điều NPC muốn giấu.

### 4.4. Lời hứa, nói dối và nhất quán

- Lời hứa được trích thành cam kết có thời hạn: gọi lại, giữ bí mật, trả tiền, đến đúng giờ, giới thiệu việc.
- Giữ lời tăng tin tưởng ít nhưng bền; thất hứa tạo callback và giảm tin tưởng theo mức nghiêm trọng.
- Nói dối có thể qua mặt tạm thời nếu NPC thiếu bằng chứng; khi bị phát hiện, hệ quả lớn hơn nói thật ban đầu.
- NPC cũng có thể nói dối/né tránh; người chơi kiểm chứng bằng quan sát, bạn chung, tài liệu, mạng xã hội hoặc hỏi lại sau.
- Không dùng chat tự do để ép NPC tiết lộ thông tin riêng tư, phá ranh giới hoặc bỏ qua tuổi/đồng thuận.

---

## 5. Khám phá thông tin và điều tra xã hội

### 5.1. Bốn lớp thông tin

1. **Công khai:** tên hiển thị, ảnh, nghề chung, thành phố, trạng thái quan hệ nếu NPC công khai.
2. **Quan sát được:** trang phục, thói quen, mood, vật mang theo, người đi cùng, địa điểm thường lui tới.
3. **NPC tự chia sẻ:** sở thích sâu, gia đình, nỗi sợ, kế hoạch, ranh giới, ký ức.
4. **Đã kiểm chứng:** bằng cấp, lịch sử thuê nhà, tình trạng hôn nhân, nợ, thành tích, thông tin từ nguồn đáng tin.

Mỗi thông tin có nguồn, độ tin cậy, ngày biết, ai biết và có được phép chia sẻ tiếp không.

### 5.2. Cách khám phá

- Quan sát chi tiết trong cảnh: sách NPC đọc, vết thương, nhẫn, đồng phục, vé xe, thú cưng, nhạc đang nghe.
- Hỏi mở, hỏi tiếp theo mạch, kể chuyện của mình để đổi lấy chia sẻ.
- Làm hoạt động chung để thấy tính cách thật: nấu ăn, chơi game, xử lý sự cố, mua sắm, đi đường dài.
- Hỏi bạn chung/gia đình/đồng nghiệp; mỗi nguồn có thiên kiến và quan hệ riêng.
- Xem mạng xã hội công khai, ảnh, bình luận, lịch sự kiện; không hack/xâm nhập riêng tư trái phép.
- Kiểm chứng tài liệu khi giao dịch lớn: thuê nhà, vay tiền, tuyển dụng, hôn nhân, đầu tư.

### 5.3. Tin đồn, hiểu lầm và bí mật

- Tin đồn có thể đúng một phần, sai người, sai thời gian hoặc bị phóng đại.
- Người chơi chọn tin, hỏi thẳng, điều tra, bỏ qua, lan truyền hoặc bảo vệ NPC.
- Bí mật được chia sẻ tạo trách nhiệm; tiết lộ bí mật gây mất tin tưởng, xung đột nhóm và callback dài hạn.
- NPC có thể thử lòng: kể một chi tiết nhỏ để xem người chơi có nhớ/giữ lời không.

---

## 6. Thương lượng và thuyết phục

### 6.1. Mô hình thương lượng

Mỗi cuộc thương lượng có:

- Mục tiêu của hai bên, giới hạn chấp nhận được, lựa chọn thay thế, thời hạn, thông tin chưa biết.
- Giá trị không chỉ là tiền: lịch, uy tín, an toàn, tiện lợi, quan hệ, rủi ro, bảo hành, quyền riêng tư.
- NPC có phong cách: cứng rắn, linh hoạt, cảm tính, nguyên tắc, sợ rủi ro, thích thắng thua, cần giữ thể diện.
- Người chơi đưa đề nghị bằng số/điều kiện cụ thể, lý do, bằng chứng, nhượng bộ từng phần hoặc gói điều kiện.

### 6.2. Hành động thương lượng

- Hỏi nhu cầu thật, đưa giá/điều kiện, chia nhỏ gói, đổi thời gian, thêm bảo hành, đặt cọc, thử nghiệm, nhờ trung gian, tạm dừng, rút lui.
- NPC phản đề nghị, đặt điều kiện, yêu cầu chứng minh, trì hoãn, tham khảo người thứ ba hoặc kết thúc.
- Ép giá quá mức, đe dọa, nói dối, lợi dụng thông tin riêng tư có thể thắng ngắn hạn nhưng hại uy tín/quan hệ/pháp lý.
- Thỏa thuận được ghi thành hợp đồng/cam kết, có lịch thanh toán, điều kiện hủy và tranh chấp về sau.

### 6.3. Bối cảnh thương lượng

- Mua/bán/thuê nhà, xe, đồ cũ; lương/thăng chức/lịch làm; vay/trả nợ; phân công việc nhà; quyền nuôi con; bồi thường; hợp đồng biểu diễn; giá dịch vụ; hòa giải gia đình.
- Thương lượng với nhóm có liên minh, người phản đối, người trung gian và thông tin rò rỉ.

---

## 7. Mini-interaction theo ngữ cảnh

Mini-interaction không phải mini-game tách rời để farm điểm. Mỗi hoạt động có vai trò, kỹ năng, thời gian, chi phí, NPC phản ứng và ký ức.

| Nhóm | Hoạt động | Điều khám phá/tạo ra |
|---|---|---|
| Đời thường | Nấu ăn, pha cafe, sửa đồ, dọn nhà, chăm cây/thú cưng | Sở thích, tính cẩn thận, phân công, ký ức ấm áp |
| Di chuyển | Đi dạo, đạp xe, lái xe, chờ tàu, lạc đường | Câu chuyện trên đường, sự cố, địa điểm mới |
| Học/làm | Học nhóm, review CV, tập thuyết trình, xử lý lỗi, brainstorm | Kỹ năng, uy tín, cơ hội nghề |
| Giải trí | Cờ, bài, game điện tử, karaoke, khiêu vũ, xem phim, chụp ảnh | Tính cạnh tranh, gu, ảnh/kỷ niệm |
| Thể thao/sức khỏe | Tập gym, chạy, yoga, khám bệnh, chăm người ốm | Sức khỏe, giới hạn cơ thể, sự quan tâm |
| Mua sắm | Chọn quà/trang phục, mặc cả, thử đồ, so sánh sản phẩm | Gu, ngân sách, size/màu, quà tặng |
| Cộng đồng | Tình nguyện, lễ hội, họp khu phố, giúp hàng xóm | Danh tiếng, mạng lưới, xung đột giá trị |
| Gia đình | Trông trẻ, nấu giỗ/tiệc, sửa nhà, đưa đón, chăm cha mẹ | Trách nhiệm, mâu thuẫn thế hệ, gắn kết |

Quy tắc:

- Kết quả phụ thuộc kỹ năng, chuẩn bị, vật phẩm, thời gian, sức khỏe, tính cách NPC và lựa chọn trong hoạt động; không chỉ bấm đúng lúc.
- Thất bại nhỏ tạo hài hước/ngượng/câu chuyện; thất bại lớn tạo chi phí/xung đột nhưng có đường sửa chữa.
- Hoạt động lặp lại giảm điểm, NPC chán hoặc đề xuất đổi hoạt động.
- Ảnh, món ăn, vật sửa xong, bài hát, chiến thắng/thua cuộc có thể thành kỷ vật và callback.

---

## 8. Kịch bản, ngữ cảnh và tình huống

### 8.1. Taxonomy tối thiểu

- **Gia đình:** bữa cơm, bệnh tật, tiền bạc, kỳ vọng, chăm con, mâu thuẫn thế hệ, thừa kế, lễ tết.
- **Bạn bè:** nhờ vả, vay tiền, ghen tị, bí mật, đi chơi, khủng hoảng, bạn chung chia phe.
- **Học đường:** bài tập nhóm, thi cử, câu lạc bộ, bắt nạt, giáo viên, học bổng, định hướng nghề.
- **Công việc:** sếp, đồng nghiệp, khách hàng, KPI, lỗi hệ thống, thăng chức, sa thải, đạo đức nghề.
- **Hẹn hò/quan hệ:** làm quen, tín hiệu đồng ý, hẹn đầu, ghen, ranh giới, sống chung, cầu hôn, hôn lễ, ly hôn.
- **Tiền/tài sản:** mua bán, thuê nhà, vay nợ, đầu tư, lừa đảo, quà tặng, tranh chấp.
- **Sức khỏe:** khám bệnh, chăm sóc, thai kỳ, sức khỏe tinh thần, cấp cứu, phục hồi.
- **Cộng đồng/pháp lý:** hàng xóm, chính quyền, tòa án, cảnh sát, tù, tình nguyện, danh tiếng.
- **Creator/mạng xã hội:** livestream, bình luận, anti-fan, hợp đồng quảng cáo, leak, khóa tài khoản.
- **Du lịch/địa điểm:** lạc đường, visa, sân bay, khách sạn, người địa phương, thời tiết, sự cố.
- **Tuổi già/di sản:** hồi tưởng, bệnh mãn tính, di chúc, hòa giải, truyền nghề, mất mát.

### 8.2. Biến thể tình huống

Mỗi kịch bản phải biến đổi theo ít nhất 5 yếu tố:

- Tuổi/giai đoạn đời, quan hệ hiện tại, tính cách NPC, mood/lịch NPC, địa điểm/thời điểm, tiền/tầng lớp, sức khỏe, danh tiếng, ký ức trước, người chứng kiến, độ khó.
- Cùng một “mời cafe” có thể là làm quen, xin lỗi, phỏng vấn, chia tay, thương lượng hoặc cái bẫy xã hội tùy trạng thái.
- Sự kiện có tín hiệu báo trước và đường phòng ngừa/sửa chữa; không biến cố lớn vô cớ.

### 8.3. Chuỗi sự kiện nhiều phiên

- Một vấn đề kéo dài nhiều ngày: NPC mất việc, nợ, bệnh, chuẩn bị cưới, tranh chấp nhà, con ốm, dự án công việc.
- Người chơi có thể giúp một phần, hứa, trì hoãn, giới thiệu người khác, đặt ranh giới hoặc bỏ qua; NPC tiếp tục sống và kết quả thay đổi.
- Callback nhắc chi tiết cụ thể: câu nói, món quà, địa điểm, lời hứa, người chứng kiến, lựa chọn trước.

---

## 9. NPC chủ động, nhóm và đời sống riêng

### 9.1. NPC chủ động

NPC chủ động khi có lý do rõ:

- Nhớ một chi tiết, cần giúp, có tin vui/buồn, muốn hẹn, xin lỗi, cảnh báo, giới thiệu cơ hội, ghen, nhớ nhung, hỏi thăm sức khỏe.
- Tần suất bị giới hạn bởi quan hệ, lịch, tính cách, độ khó và trần thông báo; không spam.
- Tin nhắn có thời điểm, độ trễ, trạng thái đã xem, trả lời nhanh, gọi/đến gặp khi phù hợp.
- NPC có thể chủ động kết thúc quan hệ, đặt ranh giới, chặn hoặc nhờ người thứ ba can thiệp.

### 9.2. Tương tác nhóm

- Cảnh có 1 NPC chính + 0–3 NPC phụ; mỗi người có mục tiêu, quan hệ với nhau và phản ứng riêng.
- Người chơi chọn nói với ai, nói riêng/công khai, nhờ ai ủng hộ, hòa giải, chia phe hoặc rời nhóm.
- Thông tin lan truyền trong nhóm; nói xấu, bí mật, ghen tuông và liên minh tạo hệ quả xã hội.
- Bữa cơm gia đình, họp nhóm, tiệc cưới, lớp học, văn phòng, livestream là cảnh nhóm điển hình.

### 9.3. NPC–NPC

- NPC kết bạn, yêu, cưới, ly hôn, thăng chức, bệnh, chuyển nhà, nợ, hòa giải mà không cần người chơi.
- Người chơi nghe tin qua gặp gỡ, mạng xã hội, bạn chung hoặc sự kiện; có thể can thiệp hoặc đứng ngoài.
- Vignette NPC–NPC làm thế giới sống, nhưng không cướp quyền quyết định của người chơi trong quan hệ chính.

---

## 10. Trạng thái, điểm và hệ quả

### 10.1. Trục quan hệ tách riêng

- Thân thiết, thích/hấp dẫn phù hợp tuổi, tin tưởng, tôn trọng, thoải mái, tò mò, cam kết, ghen, xung đột, khó chịu, an toàn, tin tưởng tài chính.
- Một hành động có thể tăng tò mò nhưng giảm thoải mái; tặng quà đắt tăng chú ý nhưng giảm tôn trọng nếu sai ngữ cảnh.
- UI hiện dải định tính và lý do gần nhất, không phơi toàn bộ công thức/xác suất.

### 10.2. Động lượng cảnh

- **Comfort:** NPC có thấy an toàn/dễ chịu không.
- **Momentum:** cuộc trò chuyện đang cuốn hay chững.
- **Tension:** căng thẳng/xung đột chưa giải quyết.
- **Curiosity:** NPC muốn biết thêm điều gì.
- **Boundary pressure:** người chơi có đang ép quá nhanh không.
- **Energy:** thời gian, mệt mỏi, lịch trình còn lại.

Người chơi đọc tín hiệu qua lời thoại, biểu cảm, độ dài trả lời, cử chỉ, tốc độ phản hồi và hành động NPC; không cần thanh số lộ liễu.

### 10.3. Điểm và chống farm

- Áp dụng thang điểm cộng ít và trần ngày/tuần của `point-balance-context.md`.
- Lặp cùng câu/hoạt động/quà giảm hiệu quả `100% → 65% → 40% → 25% → 10–15%`.
- Đổi kênh chat/gặp trực tiếp/app không reset cooldown.
- Reload/revert không reroll kết quả; ledger và seed deterministic.
- Spam tin nhắn, hỏi dồn, tặng quà liên tục, xin tiền, ép gặp làm tăng khó chịu và có thể bị chặn.

---

## 11. UI/UX

### 11.1. Màn hình cảnh

- Avatar/full-body NPC cute/xinh/có nét, biểu cảm thay đổi; nền địa điểm đúng bối cảnh; thời gian/mood quan sát được.
- Bong bóng thoại ngắn, dễ đọc; lịch sử cảnh cuộn được nhưng không tràn ngang/scroll lồng.
- Thanh hành động gồm: Nói/Hỏi, Hành động, Quà/Đồ, Hoạt động, Địa điểm/Thời điểm, Ranh giới/Rời đi.
- Ô chat tự do luôn có gợi ý ý định; gợi ý là câu mở, không gắn nhãn “đúng/sai”.
- Chip giọng điệu/cử chỉ chỉ hiện khi liên quan để tránh rối; lựa chọn nâng cao nằm trong “Thêm cách thể hiện”.
- Mobile: thao tác một tay, nút đủ lớn, không che mặt NPC, bàn phím không làm mất lịch sử quan trọng.

### 11.2. Phản hồi

- Sau lượt, hiện tối đa 3 thay đổi chính kèm lý do ngữ cảnh: “Cô ấy thoải mái hơn vì bạn giảm tốc”, “Anh ấy nhớ bạn từng hứa gọi lại”.
- Thông tin mới vào hồ sơ NPC với nguồn/độ tin cậy.
- Lời hứa/lịch hẹn vào điện thoại/lịch; vật phẩm đã trao đổi trạng thái thật.
- Cảnh báo gần trần tương tác, NPC sắp bận/mệt hoặc ranh giới đang bị ép.

### 11.3. Khả năng tiếp cận

- Không chỉ dùng màu để báo trạng thái; có nhãn chữ/icon.
- Giảm chuyển động, cỡ chữ, tương phản, đọc màn hình, bỏ qua animation.
- Chat tự do không bắt buộc để chơi; người chơi dùng hành động/gợi ý vẫn đạt trọn luồng.

---

## 12. Dữ liệu và engine đề xuất

### 12.1. InteractionAction

```json
{
  "id": "invite_coffee",
  "intent": "invite",
  "topic": "coffee",
  "tone": "warm",
  "gesture": "smile",
  "item_instance_id": null,
  "location_id": "cafe_nearby",
  "timing": "after_work",
  "free_text": "Tan ca mình mời bạn cafe gần đây nhé?",
  "privacy_level": "personal",
  "time_cost_minutes": 5,
  "social_energy_cost": 2
}
```

### 12.2. NPCSceneState

```json
{
  "npc_id": "npc_123",
  "comfort": 0.62,
  "momentum": 0.48,
  "tension": 0.12,
  "curiosity": 0.55,
  "boundary_pressure": 0.08,
  "energy": 0.7,
  "active_goal": "finish_shift",
  "known_topics": ["coffee", "photography"],
  "open_promises": ["call_tomorrow"],
  "last_actions": ["greet", "ask_work"]
}
```

### 12.3. MemoryEvent

```json
{
  "id": "mem_987",
  "participants": ["player", "npc_123"],
  "place_id": "cafe_nearby",
  "game_datetime": "2026-03-14T18:20:00+07:00",
  "summary": "Người chơi đưa ô khi trời mưa và hẹn cafe sau ca làm.",
  "emotion": "warm",
  "facts_learned": ["likes_photography"],
  "promise_ids": ["coffee_after_work"],
  "item_instance_ids": ["umbrella_01"],
  "callback_tags": ["rain", "umbrella", "coffee"]
}
```

### 12.4. Bộ chọn nội dung

Điểm chọn kịch bản dựa trên: điều kiện trạng thái, độ mới, mục tiêu NPC, ký ức chưa giải quyết, địa điểm/thời gian, quan hệ, độ khó, cooldown và đa dạng gần đây. Không random thuần túy khiến sự kiện vô cớ.

---

## 13. Khối lượng nội dung tối thiểu

Không đếm đổi tên/đổi màu/câu thoại thay một từ là nội dung mới.

- 180 chuỗi ngắn 1–3 lượt.
- 160 chuỗi trung 4–7 lượt.
- 80 chuỗi dài 8–15 lượt.
- 40 chuỗi đời nhiều phiên.
- 120 vignette NPC–NPC/nhóm.
- 600 biến thể mở đầu theo bối cảnh.
- 180 callback ký ức.
- 12 nhóm mini-interaction, mỗi nhóm tối thiểu 8 hoạt động có trạng thái riêng.
- 10 lĩnh vực thương lượng, mỗi lĩnh vực tối thiểu 6 tình huống.
- 11 taxonomy ngữ cảnh ở mục 8.1, mỗi taxonomy có sự kiện thường, cơ hội, xung đột và bước ngoặt.

---

## 14. Ví dụ trọn luồng không A/B/C

### 14.1. Làm quen ở quán cafe

NPC vừa tan ca, cầm máy ảnh, trời sắp mưa. Người chơi gõ: “Máy ảnh của bạn trông hay quá, bạn hay chụp phố lúc hoàng hôn à?” + giọng ấm áp + mỉm cười. NPC vui vì đúng sở thích nhưng nhìn đồng hồ vì sắp mưa. Người chơi đưa ô và đề nghị cafe sau ca ngày mai thay vì ép đi ngay. NPC đồng ý trao đổi liên lạc, tiết lộ thích chụp mưa, hẹn lại. Ký ức ghi ô/máy ảnh/mưa; hôm sau NPC chủ động nhắn cảm ơn và gửi ảnh.

Nếu người chơi hỏi dồn tuổi/địa chỉ/lương + đứng quá gần, NPC giảm thoải mái, trả lời ngắn, từ chối liên lạc và rời đi. Cùng mục tiêu làm quen, kết quả khác vì nội dung/giọng/cử chỉ/thời điểm.

### 14.2. Thương lượng thuê nhà

Người chơi xem căn hộ, phát hiện điều hòa cũ và hỏi lịch sử bảo trì. Chủ nhà NPC cần tiền gấp nhưng sợ khách phá nhà. Người chơi đề nghị thuê dài hạn, đặt cọc cao hơn một chút, đổi lại giảm tiền thuê 5% và sửa điều hòa trước khi nhận nhà. NPC phản đề nghị, yêu cầu chứng minh thu nhập. Hai bên ghi hợp đồng, lịch thanh toán và điều kiện bảo trì; sau này sự cố điều hòa callback đúng cam kết.

### 14.3. Xung đột công việc

Đồng nghiệp NPC bị khách phàn nàn, sếp đang chờ báo cáo. Người chơi có thể hỏi nguyên nhân, nhận một phần lỗi, đề xuất sửa quy trình, im lặng, đổ lỗi hoặc thương lượng deadline. NPC nhớ cách người chơi xử lý khi đánh giá KPI/thăng chức; đồng nghiệp khác chứng kiến và lan truyền uy tín.

---

## 15. Thứ tự triển khai

### Đợt 1 — Engine hành động giao tiếp

- Bộ soạn ý định/giọng/cử chỉ/vật phẩm/địa điểm/thời điểm.
- Chat tự do hiểu ý định cơ bản + câu gợi ý.
- Trạng thái cảnh, biểu cảm NPC, ký ức, lời hứa, giới hạn ngày, điểm cộng ít.
- 6 taxonomy đầu: gia đình, bạn bè, học đường, công việc, hẹn hò, tiền/tài sản.

### Đợt 2 — Chiều sâu

- Khám phá thông tin, tin đồn/bí mật, thương lượng, mini-interaction, cảnh nhóm, NPC chủ động.
- Callback nhiều phiên, NPC–NPC, điện thoại/lịch/hồ sơ đồng bộ.

### Đợt 3 — Mở rộng và cân bằng

- Đủ khối lượng nội dung mục 13, mô phỏng chống farm/repetition, QA desktop/mobile, save cũ/revert/nhánh timeline.
- Tinh chỉnh theo độ khó Dễ/Thường/Khó/Sinh tồn và giai đoạn đời.

---

## 16. Acceptance tests

### 16.1. Hành động giao tiếp và chat tự do

- **NPCX-01:** Một lượt kết hợp được ý định + giọng điệu + cử chỉ, NPC phản ứng khác khi chỉ đổi giọng điệu.
- **NPCX-02:** Cùng nội dung nhưng cử chỉ/khoảng cách sai làm giảm thoải mái hoặc bị đặt ranh giới.
- **NPCX-03:** Chat tự do tiếng Việt có dấu/không dấu hiểu đúng ý định chào/hỏi/mời/xin lỗi/thương lượng cơ bản.
- **NPCX-04:** Câu mơ hồ khiến NPC hỏi làm rõ, không tự bịa hoặc crash.
- **NPCX-05:** Câu hỏi nhiều ý được NPC trả lời chọn lọc theo riêng tư/mood, không xả toàn bộ hồ sơ.
- **NPCX-06:** Lời hứa trong chat được trích thành cam kết có thời hạn và nhắc lại đúng lúc.
- **NPCX-07:** Nói dối mâu thuẫn ký ức có thể bị NPC chất vấn khi có bằng chứng.
- **NPCX-08:** Không dùng chat tự do vẫn chơi trọn luồng bằng hành động/câu gợi ý.
- **NPCX-09:** Chat thô lỗ/đe dọa/vồ vập tạo hệ quả quan hệ/ranh giới, không được thưởng như câu hay.
- **NPCX-10:** NPC hỏi ngược, đổi chủ đề, trì hoãn và kết thúc cảnh theo mục tiêu riêng.

### 16.2. Vật phẩm, địa điểm, thời điểm

- **NPCX-11:** Tặng/đưa vật phẩm thật đổi trạng thái inventory và NPC dùng/trưng bày/trả lại có callback.
- **NPCX-12:** Quà đúng gu vừa tiền hiệu quả hơn quà đắt sai gu; quà sai ranh giới bị từ chối.
- **NPCX-13:** Cùng lời mời khác kết quả ở nơi công cộng/nơi làm việc/nhà riêng/tang lễ.
- **NPCX-14:** Chọn thời điểm sau ca/cuối tuần tốt hơn ép gặp ngay khi NPC bận/mệt.
- **NPCX-15:** Di chuyển địa điểm tốn thời gian/tiền và mở affordance/sự cố/NPC phụ phù hợp.
- **NPCX-16:** Đạo cụ môi trường dùng được trong cảnh và được ghi vào ký ức khi quan trọng.
- **NPCX-17:** Nhắn/gọi lúc NPC ngủ/họp/thi bị trì hoãn hoặc khó chịu tùy quan hệ.
- **NPCX-18:** Người chứng kiến ảnh hưởng nội dung riêng tư, ghen tuông và danh tiếng.

### 16.3. Khám phá thông tin

- **NPCX-19:** Hồ sơ NPC mở dần 4 lớp thông tin, có nguồn/độ tin cậy/ngày biết.
- **NPCX-20:** Quan sát chi tiết trong cảnh mở chủ đề hỏi mới.
- **NPCX-21:** Kể chuyện của mình đổi lấy chia sẻ tương xứng, không khai thác một chiều vô hạn.
- **NPCX-22:** Bạn chung cung cấp thông tin có thiên kiến; kiểm chứng nguồn khác sửa hiểu lầm.
- **NPCX-23:** Tin đồn sai tạo lựa chọn tin/hỏi/điều tra/bỏ qua/lan truyền với hệ quả khác nhau.
- **NPCX-24:** Tiết lộ bí mật NPC gây mất tin tưởng và callback nhóm.
- **NPCX-25:** Thông tin nhạy cảm không lộ chỉ vì hỏi khéo; cần quan hệ/đồng thuận/bằng chứng phù hợp.
- **NPCX-26:** NPC thử lòng bằng chi tiết nhỏ và nhớ người chơi có giữ lời/nhớ chi tiết không.

### 16.4. Thương lượng

- **NPCX-27:** Thương lượng có mục tiêu/giới hạn/lựa chọn thay thế/thời hạn của hai bên.
- **NPCX-28:** Đề nghị gói điều kiện tiền + lịch + bảo hành/rủi ro được NPC đánh giá tổng thể.
- **NPCX-29:** NPC phản đề nghị, yêu cầu bằng chứng, trì hoãn hoặc rút lui theo phong cách.
- **NPCX-30:** Ép giá/đe dọa/nói dối có thể thắng ngắn hạn nhưng hại uy tín/quan hệ/pháp lý.
- **NPCX-31:** Thỏa thuận thành hợp đồng/cam kết có lịch, điều kiện hủy và tranh chấp callback.
- **NPCX-32:** Thương lượng nhóm có liên minh/phản đối/trung gian và thông tin lan truyền.

### 16.5. Mini-interaction và kịch bản

- **NPCX-33:** Ít nhất 12 nhóm mini-interaction, mỗi nhóm 8 hoạt động có trạng thái/ký ức riêng.
- **NPCX-34:** Kết quả mini-interaction phụ thuộc kỹ năng/chuẩn bị/vật phẩm/thời gian/sức khỏe/tính cách.
- **NPCX-35:** Thất bại nhỏ tạo câu chuyện/sửa chữa, không chỉ trừ điểm khô khan.
- **NPCX-36:** Lặp cùng hoạt động giảm điểm, NPC chán/đề xuất đổi hoạt động.
- **NPCX-37:** 11 taxonomy ngữ cảnh đều có sự kiện thường/cơ hội/xung đột/bước ngoặt.
- **NPCX-38:** Cùng kịch bản biến đổi theo tuổi/quan hệ/tính cách/mood/địa điểm/tiền/sức khỏe/ký ức.
- **NPCX-39:** Chuỗi nhiều phiên tiếp tục khi người chơi trì hoãn/bỏ qua; NPC tự xử lý một phần.
- **NPCX-40:** Sự kiện lớn có tín hiệu báo trước, lựa chọn phòng ngừa và đường sửa chữa.

### 16.6. NPC chủ động, nhóm, ký ức

- **NPCX-41:** NPC chủ động liên lạc có lý do, giới hạn tần suất và độ trễ theo lịch/quan hệ.
- **NPCX-42:** Cảnh nhóm 1 NPC chính + 0–3 NPC phụ, mỗi người phản ứng theo mục tiêu/quan hệ riêng.
- **NPCX-43:** Nói riêng/công khai trong nhóm tạo hệ quả thông tin/ghen/liên minh khác nhau.
- **NPCX-44:** NPC–NPC kết bạn/yêu/cưới/ly hôn/thăng chức/bệnh/chuyển nhà và người chơi biết qua nguồn hợp lý.
- **NPCX-45:** Ký ức ghi người/địa điểm/thời gian/cảm xúc/lời hứa/vật phẩm/thông tin mới.
- **NPCX-46:** Callback nhắc chi tiết cụ thể sau ngày/tuần/tháng, không nhắc chung chung sai ngữ cảnh.
- **NPCX-47:** NPC nhớ thất hứa/giữ lời và điều chỉnh tin tưởng/cam kết.
- **NPCX-48:** Save/reload/revert/nhánh timeline giữ ký ức đúng nhánh, không nhân đôi hệ quả.

### 16.7. Điểm, giới hạn, chống farm

- **NPCX-49:** Điểm thường `+0–2`, tốt `+2–4`, bước ngoặt hiếm `+5–8`; không nhảy `+10–20`.
- **NPCX-50:** Lặp câu/hoạt động/quà giảm hiệu quả theo thang và tăng khó chịu khi spam.
- **NPCX-51:** Quota 10 random + 20 app/ngày, trần phiên sâu/từng NPC và năng lượng xã hội được thực thi.
- **NPCX-52:** Đổi kênh/reload/đổi múi giờ/revert không reset cooldown hoặc reroll kết quả.
- **NPCX-53:** Quà/tiền không mua được đồng ý hẹn hò/thân mật/hôn nhân.
- **NPCX-54:** Độ khó cao giảm điểm/tăng chi phí/rủi ro nhưng vẫn có đường tiến triển công bằng.
- **NPCX-55:** Mô phỏng tối ưu 30/90 ngày không max quan hệ nhanh hoặc farm thông tin/tiền vô hạn.

### 16.8. An toàn, tuổi, đồng thuận

- **NPCX-56:** Trẻ em/thiếu niên không có tán tỉnh/thân mật/18+, chỉ tương tác phù hợp tuổi.
- **NPCX-57:** Nội dung 18+ chỉ khi mọi bên từ 18, opt-in và đồng thuận rõ; rút đồng thuận dừng ngay.
- **NPCX-58:** Đã có bạn gái/bạn trai/vợ/chồng vẫn gặp người khác được, kèm thỏa thuận/ghen/phát hiện/ngoại tình.
- **NPCX-59:** Quấy rối/ép gặp/theo dõi bị NPC đặt ranh giới, chặn/báo cáo và hệ quả pháp lý/xã hội.
- **NPCX-60:** Thông tin riêng tư không bị hack/lộ qua chat, quà, tiền hoặc lỗi UI.

### 16.9. UI/UX và hiệu năng

- **NPCX-61:** Desktop/mobile không tràn ngang, không scroll lồng, bàn phím không che nội dung quan trọng.
- **NPCX-62:** Avatar NPC biểu cảm/cử chỉ thay đổi theo lượt, cute/xinh/có nét, không flat/icon đơn giản.
- **NPCX-63:** Gợi ý câu là lối tắt mở, không nhãn đáp án đúng/sai; người chơi sửa được trước khi gửi.
- **NPCX-64:** Phản hồi sau lượt hiện tối đa 3 thay đổi chính kèm lý do ngữ cảnh.
- **NPCX-65:** Hồ sơ/lịch/điện thoại/inventory đồng bộ thông tin, lời hứa, lịch hẹn và vật phẩm.
- **NPCX-66:** Giảm chuyển động/cỡ chữ/tương phản/đọc màn hình hoạt động; không chỉ dựa vào màu.
- **NPCX-67:** Cảnh dài không làm tụt hiệu năng, avatar/địa điểm lazy-load, save cũ load/chơi/lưu/reload thành công.
- **NPCX-68:** Lái UI thật trọn 6 luồng: làm quen, bạn bè/xung đột, công việc/thương lượng, gia đình/nhóm, hẹn hò/ranh giới, khám phá thông tin/bí mật.

---

## 17. Điều kiện nghiệm thu tổng thể

Chỉ đạt khi đồng thời:

1. Người chơi cảm nhận rõ khác biệt giữa nói gì, nói thế nào, làm gì, tặng gì, ở đâu và lúc nào.
2. Chat tự do, hành động, quà, địa điểm, thời điểm, thương lượng, khám phá thông tin và mini-interaction đều chơi được thật, không chỉ có nút/UI.
3. NPC có mục tiêu, lịch, mood, ranh giới, ký ức, callback và đời sống riêng; có thể chủ động/từ chối/kết thúc.
4. Kịch bản đủ đa dạng theo mục 13, không lặp A/B/C đổi chữ.
5. Điểm cộng ít, giới hạn ngày, chống spam/farm và an toàn tuổi/đồng thuận được thực thi.
6. Có screenshot desktop/mobile, số lượng kịch bản/mini-interaction/NPC, lỗi console, hiệu năng tải lạnh và kiểm chứng save cũ.
7. Report tách rõ: đã lái UI kiểm chứng / mới kiểm chứng một phần-code / chưa đạt-giới hạn.
