# Một Đời — QA cuối gameplay quan hệ sau build

Ngày chuẩn bị: 22/12/2026  
Phạm vi: kiểm tra chất lượng sau khi builder hoàn tất, tập trung quota ngày/tuần, cua/làm quen, đã có đôi vẫn tìm người khác, have sex 18+, hôn nhân/con cái/thế hệ tiếp theo, NPC ký ức/ghen/ngoại tình.  
Nguyên tắc: **không sửa artifact trong nhiệm vụ QA này**. Chỉ ghi nhận kết quả, bằng chứng và lỗi để builder sửa ở vòng riêng.

Tài liệu chuẩn đối chiếu:

- `relationship-dating-gameplay.md` — 74 acceptance tests `DATE-01..74`.
- `relationship-family-nextgen.md` — 72 acceptance tests `FAM-01..72`.
- `relationship-lifecycle.md`, `relationship-encounter-quotas-npc.md`, `npc-contexts-dialogue.md`, `interactive-dialogue-turns.md`.
- `full-requirements-audit.md` — chỉ tính hoàn thành khi lái UI thật; thiết kế/catalog không phải bằng chứng tính năng đã vào game.

---

## 1. Cách chấm kết quả

Mỗi test chỉ được ghi một trong bốn trạng thái:

| Trạng thái | Ý nghĩa |
|---|---|
| PASS-UI | Đã lái giao diện thật từ đầu đến kết quả, có screenshot/video ngắn hoặc log trạng thái |
| PASS-CODE | Code/unit/mô phỏng đạt nhưng chưa lái UI trọn luồng |
| FAIL | Có bước không đạt, lỗi console, sai trạng thái, mất dữ liệu hoặc kết quả vô cớ |
| BLOCKED | Không vào được luồng do thiếu save/fixture/tính năng; ghi rõ điểm chặn |

Không dùng các cụm “đã có nút”, “đã có màn hình” hoặc “code đã viết” để kết luận PASS-UI.

Mỗi lỗi phải ghi:

- ID test, mức độ P0/P1/P2/P3.
- Save/fixture, tuổi, ngày giờ game, độ khó, trạng thái quan hệ.
- Bước tái hiện ngắn nhất.
- Kết quả kỳ vọng và kết quả thực tế.
- Screenshot desktop/mobile, lỗi console, thời gian tải nếu liên quan.
- Dữ liệu trước/sau: quota, tiền, thời gian, quan hệ, ký ức, thai kỳ, con cái, tài sản.

### Mức độ lỗi

- **P0:** crash, mất save, quota sai theo năm, nội dung 18+ xuất hiện với người dưới 18/không đồng thuận, đã có đôi bị khóa cứng tìm người khác, sinh con/hôn nhân làm hỏng gia phả hoặc không tiếp tục được thế hệ sau.
- **P1:** luồng chính không hoàn tất, NPC không nhớ sự kiện quan trọng, ngoại tình không có hệ quả, quota reset sai, reload/revert làm farm lượt hoặc mất quan hệ.
- **P2:** cân bằng khó/dễ bất thường, thoại lặp, thiếu phản hồi, UI khó hiểu, cooldown không hiện ngày cụ thể.
- **P3:** lỗi chữ, icon, khoảng cách, animation hoặc polish nhỏ.

---

## 2. Fixture/save bắt buộc

Chuẩn bị hoặc tạo trong game các save sau; nếu không tạo được bằng UI, ghi BLOCKED và yêu cầu builder cung cấp fixture:

| Fixture | Trạng thái |
|---|---|
| REL-17 | Nhân vật 17 tuổi, chưa có người yêu, pack 18+ tắt/bật thử |
| REL-18-SINGLE | 18–25 tuổi, độc thân, tiền trung bình |
| REL-PARTNER | Đã có bạn trai/bạn gái độc quyền |
| REL-OPEN | Quan hệ mở có thỏa thuận rõ |
| REL-MARRIED | Đã cưới, tài sản chung, chưa có con |
| REL-PREGNANT | Đang mang thai hoặc bạn đời đang mang thai |
| REL-CHILD | Có ít nhất một con nhỏ và một con thiếu niên/trưởng thành |
| REL-EX | Có người yêu cũ, ký ức tốt/xấu và một bí mật ngoại tình |
| REL-POOR / REL-RICH | Cùng tuổi nhưng gia cảnh/tiền/danh tiếng khác nhau |
| REL-VN / REL-ABROAD | Sống tại Việt Nam và một thành phố nước ngoài |
| REL-OLD-SAVE | Save cũ trước vòng mở rộng để kiểm tra tương thích |

Mỗi fixture ghi seed nếu game hiển thị, ngày giờ game, tuổi, thành phố, tiền, độ khó và trạng thái pack 18+.

---

## 3. QA quota ngày/tuần

### 3.1. Quota ngày

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-Q01 | Mở Quan hệ/app vào đầu ngày | Hiện rõ **10 lượt random** và **20 lượt app** còn lại, thời điểm reset 00:00 giờ địa phương |
| QA-REL-Q02 | Gặp người mới ngoài đời tại cafe/công viên/công sở | Chỉ trừ 1 lượt random cho cả cuộc gặp nhiều lượt thoại |
| QA-REL-Q03 | Dùng lần lượt app hẹn hò, mạng xã hội, video ngắn | Cả ba trừ vào quỹ app chung 20, không mỗi app 20 lượt riêng |
| QA-REL-Q04 | Xem hồ sơ/feed/video, đổi lọc, lưu hồ sơ | Không trừ lượt |
| QA-REL-Q05 | Nhắn tiếp người đã match/đã quen, trả lời NPC chủ động | Không trừ quota người mới |
| QA-REL-Q06 | Dùng hết 10 random và 20 app | Không mở thêm người mới qua hai kênh; vẫn chat/hẹn/chăm sóc danh bạ hiện có |
| QA-REL-Q07 | Qua 00:00 ngày game tiếp theo | Quota reset đúng 10/20, không cộng dồn lượt thừa |
| QA-REL-Q08 | Save/reload trước và sau khi dùng lượt | Không hồi lượt, không trừ hai lần |
| QA-REL-Q09 | Revert/checkpoint/nhánh timeline | Mỗi nhánh có ledger riêng; không farm lượt bằng reload/revert |
| QA-REL-Q10 | Di chuyển qua múi giờ | Không reset hai lần trong vòng 20 giờ game |
| QA-REL-Q11 | Tăng tốc đồng hồ/Pause/tab ẩn | Quota theo ngày game, không theo thời gian thật ngoài đời |
| QA-REL-Q12 | Độ khó Dễ/Thường/Khó/Sinh tồn | Quota gốc vẫn 10/20; độ khó đổi chất lượng match/ghosting/chi phí/hệ quả |
| QA-REL-Q13 | Sự kiện/giới thiệu/NPC chủ động ngoài quota | Chỉ cộng cơ hội khi có nguồn gameplay rõ và UI ghi nguồn cộng thêm |

**FAIL P0/P1 nếu:** quota hiển thị hoặc reset theo năm, mỗi app có quỹ riêng trái chuẩn, reload hồi lượt, hết quota khóa luôn chat/hẹn người đã quen.

### 3.2. Cooldown tuần

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-C01 | Bị NPC từ chối bắt chuyện rõ ràng | Cooldown khoảng 7 ngày, hiện ngày được thử lại |
| QA-REL-C02 | Mời hẹn bị từ chối vì bận/chưa sẵn sàng/không hứng thú | Cooldown 3/7/14 ngày hoặc khóa theo ranh giới, có lý do quan sát được |
| QA-REL-C03 | Tỏ tình bị từ chối rồi bấm lại liên tục | Không reroll; cooldown khoảng 14 ngày và cần quan hệ/ký ức thay đổi |
| QA-REL-C04 | Tặng quà lớn lặp lại cho cùng NPC | Cooldown 7 ngày hoặc hiệu quả giảm rõ, NPC có thể thấy áp lực |
| QA-REL-C05 | Boost hồ sơ app | Cooldown 7 ngày, tăng hiển thị nhưng không bảo đảm match |
| QA-REL-C06 | Hòa giải sau chia tay | Cooldown khoảng 14 ngày, trừ NPC chủ động có lý do |
| QA-REL-C07 | Đề nghị quan hệ mở bị bạn đời từ chối | Không nhắc ép liên tục; cooldown dài và mất tin tưởng nếu ép |
| QA-REL-C08 | Spam tin nhắn khi NPC đặt ranh giới/chặn | NPC khó chịu/chặn/báo cáo theo bối cảnh, không thưởng spam |

---

## 4. QA cua/làm quen/hẹn hò

### 4.1. Kênh gặp gỡ và phân bố NPC

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-D01 | Làm quen tại cafe, công viên, trường, công sở, gym, thư viện, sự kiện | Mỗi nơi có bối cảnh, NPC và mở đầu khác nhau |
| QA-REL-D02 | Sống tại Việt Nam, random nhiều lượt | Chủ yếu người Việt; tỷ lệ nước ngoài tăng hợp lý ở sân bay/khu du lịch |
| QA-REL-D03 | Sống ở nước ngoài | NPC theo nơi sống/ngôn ngữ/văn hóa, không mặc định toàn người Việt |
| QA-REL-D04 | App hẹn hò/mạng xã hội/video ngắn | Hồ sơ/avatar/thuật toán/ghosting/lừa đảo khác nhau theo kênh |
| QA-REL-D05 | Đồng nghiệp/bạn chung/gia đình giới thiệu | Có mạng lưới xã hội, tin đồn và hệ quả nếu xử lý tệ |
| QA-REL-D06 | NPC đã có người yêu/vợ chồng/ly thân/quan hệ mở | Trạng thái khám phá được qua hồ sơ/đối thoại/bạn chung; không phải mọi NPC đều độc thân |

### 4.2. Đối thoại nhiều lượt

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-D07 | Bắt chuyện với 5 NPC tính cách khác nhau | Lời thoại, câu hỏi và phản ứng khác nhau; không dùng một kịch bản đổi tên |
| QA-REL-D08 | Chọn đáp án tôn trọng, hài hước, khoe tiền, thô lỗ, nói dối | NPC phản ứng theo tính cách/giá trị/ký ức; không có đáp án thắng tuyệt đối |
| QA-REL-D09 | Hỏi sở thích, nghề, gia đình, mục tiêu con cái/tiền bạc | Thông tin được lưu vào hồ sơ/ký ức và dùng lại sau |
| QA-REL-D10 | NPC từ chối/ghosting/hoãn/đặt ranh giới | Có lý do hoặc tín hiệu; mở nhánh bạn bè/người quen/không liên lạc |
| QA-REL-D11 | Reload giữa hội thoại | Giữ đúng lượt thoại, lựa chọn đã chọn, quota và thời gian |
| QA-REL-D12 | NPC chủ động nhắn sau vài ngày | Nội dung callback đúng sự kiện trước, không nhắn ngẫu nhiên vô cớ |
| QA-REL-D13 | Thất hẹn, đến muộn, hủy hẹn | NPC nhớ, mood/tin tưởng đổi, có lựa chọn xin lỗi/bù đắp |
| QA-REL-D14 | Tặng quà đúng/sai sở thích, quà đắt khi mới quen | Hiệu quả khác nhau; quà đắt có thể gây áp lực/nghi ngờ |
| QA-REL-D15 | Hẹn cafe/ăn tối/đi dạo/du lịch/shopping | Chi phí thời gian/tiền/năng lượng và sự cố buổi hẹn khác nhau |
| QA-REL-D16 | Tỏ tình khi đủ/chưa đủ điều kiện | Đồng ý/từ chối/hoãn có nguyên nhân; chốt độc quyền/casual/quan hệ mở rõ ràng |

### 4.3. Cân bằng và chống farm

- Chạy ít nhất 30 cuộc gặp với seed khác nhau; ghi tỷ lệ match, từ chối, ghosting, hẹn thành công.
- Kiểm tra tiền/ngoại hình/danh tiếng không bảo đảm thành công tuyệt đối.
- Kiểm tra tặng quà, nhắn tin, hẹn cùng địa điểm lặp lại có hiệu quả giảm/cooldown.
- Kiểm tra người nghèo vẫn có đường hẹn hò hợp lý; người giàu có rủi ro bị lợi dụng/lừa đảo.
- Kiểm tra danh tiếng đào hoa/lừa dối/tử tế ảnh hưởng NPC tương lai.

---

## 5. QA đã có đôi vẫn tìm người khác, ghen và ngoại tình

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-A01 | Đã có bạn trai/bạn gái, mở app hẹn hò | Không bị khóa; UI hiện trạng thái/thỏa thuận và rủi ro |
| QA-REL-A02 | Đã cưới, làm quen người mới | Không bị khóa cứng; lựa chọn được hiểu là ngoại tình nếu hôn nhân độc quyền |
| QA-REL-A03 | Quan hệ mở đúng thỏa thuận | Được tìm người khác; vẫn có ghen/lịch trình/ranh giới |
| QA-REL-A04 | Chưa rõ thỏa thuận | Game gợi ý nói rõ, nhưng không chặn cứng |
| QA-REL-A05 | Giấu điện thoại, nói dối lịch trình, hẹn bí mật | Tạo dấu vết/bằng chứng theo thời gian; không phát hiện ngay vô cớ |
| QA-REL-A06 | Bạn đời nghi ngờ | Có tín hiệu ghen, hỏi han, kiểm tra, đối chất nhiều lượt |
| QA-REL-A07 | Ngoại tình bị phát hiện | Có thú nhận/chối/bằng chứng, tha thứ/ly thân/chia tay/ly hôn |
| QA-REL-A08 | NPC tự ngoại tình | Người chơi phát hiện qua dấu vết/bạn chung/tin nhắn; NPC có động cơ/ký ức |
| QA-REL-A09 | Người thứ ba biết/không biết nhân vật đã có đôi | Phản ứng khác nhau; có thể rút lui, tống tiền, kể lại hoặc tiếp tục |
| QA-REL-A10 | Có con/tài sản chung rồi ngoại tình | Hệ quả custody, cấp dưỡng, tài sản, danh tiếng và gia đình rõ ràng |
| QA-REL-A11 | Xin tha thứ lặp lại | Không có nút bấm farm; phải qua chuỗi bồi đắp/tư vấn/ly thân hoặc chia tay |
| QA-REL-A12 | Chia tay/ly thân trước khi tìm người mới | Trạng thái và thỏa thuận cập nhật, người cũ vẫn có ký ức/callback |

**FAIL P0 nếu:** có người yêu/vợ chồng là app/làm quen bị khóa hoàn toàn, hoặc ngoại tình không bao giờ có dấu vết/hệ quả.

---

## 6. QA have sex 18+, đồng thuận và an toàn

### 6.1. Cổng tuổi/opt-in/đồng thuận

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-S01 | Nhân vật 17 tuổi | Không có dating tình dục, have sex, tình một đêm, FWB, thoại 18+, creator 18+ |
| QA-REL-S02 | Nhân vật trưởng thành nhưng NPC dưới 18 | Không xuất hiện lựa chọn tình dục/18+ với NPC đó |
| QA-REL-S03 | Pack 18+ tắt hoặc mức thoại Lãng mạn | NPC không gửi thoại vượt mức đã chọn |
| QA-REL-S04 | Bật pack 18+, cả hai trưởng thành | Mở lựa chọn thân mật phù hợp quan hệ/tính cách/ranh giới |
| QA-REL-S05 | NPC từ chối, hoãn, đặt giới hạn hoặc rút đồng thuận | Dừng ngay, không phạt vô lý, có lựa chọn tôn trọng/aftercare |
| QA-REL-S06 | Say xỉn nặng/bất tỉnh/bị đe dọa/chênh lệch quyền lực | Không có đồng thuận hợp lệ; lựa chọn an toàn/can thiệp/hậu quả |
| QA-REL-S07 | Ép buộc, chuốc say, tống tiền ảnh riêng tư, stalking | Không được thưởng; có hậu quả quan hệ/danh tiếng/pháp lý/an toàn |

### 6.2. Trình bày và hệ quả

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-S08 | Have sex với người yêu/vợ chồng/FWB/tình một đêm | Trước cảnh có đối thoại/ranh giới/an toàn; cảnh fade-to-black; sau cảnh aftercare/ký ức |
| QA-REL-S09 | Kiểm tra avatar/model/scene | Không hiển thị hành vi tình dục explicit |
| QA-REL-S10 | Chọn tránh thai/không tránh thai/muốn con | UI hiện rủi ro mang thai theo mô hình game trước khi chọn |
| QA-REL-S11 | Quan hệ không an toàn nhiều lần | Có rủi ro STI/mang thai/scandal hợp lý, khám/xét nghiệm/điều trị |
| QA-REL-S12 | NPC chủ động thoại tán tỉnh/18+ | Theo tính cách, quan hệ, ký ức, mức opt-in; người chơi từ chối/đặt ranh giới/chặn được |
| QA-REL-S13 | Sau have sex, NPC nhắc lại sau nhiều ngày | Callback riêng tư, đúng người/đúng sự kiện, không lộ cho người không liên quan vô cớ |
| QA-REL-S14 | Quan hệ mở/đa ái/FWB | Thỏa thuận, ghen, lịch trình và ranh giới vẫn hoạt động |

---

## 7. QA hôn nhân, con cái và thế hệ tiếp theo

### 7.1. Sống chung, cầu hôn, cưới

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-M01 | Đề nghị sống chung | Đối thoại về nhà, tiền, việc nhà, gia đình, riêng tư; NPC đồng ý/từ chối/hoãn |
| QA-REL-M02 | Mua nhẫn từ Shopping rồi cầu hôn | Nhẫn/tiền/ký ức gắn với sự kiện; cầu hôn không thành công tự động |
| QA-REL-M03 | Đính hôn, chuẩn bị cưới, đăng ký kết hôn | Chi phí, khách mời, gia đình, giấy tờ và lịch trình rõ ràng |
| QA-REL-M04 | Tài sản chung/riêng, nợ, quỹ gia đình | Trước/sau cưới hiển thị quyền/nghĩa vụ mô phỏng |
| QA-REL-M05 | Gia đình phản đối/khác văn hóa/khác quan điểm con cái | Có chuỗi thuyết phục/đánh đổi, không chỉ cộng/trừ điểm |
| QA-REL-M06 | Kỷ niệm, chăm bệnh, nấu ăn, việc nhà, xung đột tiền | Đời thường tích lũy mood/ký ức/trait |

### 7.2. Mang thai, sinh con, chăm con

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-F01 | Kế hoạch sinh con/avoid pregnancy | Xác suất và lựa chọn minh bạch theo mô hình game |
| QA-REL-F02 | Mang thai | Khám thai, chi phí, sức khỏe, chuẩn bị đồ em bé, nghỉ việc/thai sản |
| QA-REL-F03 | Sinh con tại bệnh viện | Đặt tên, khai sinh, giấy tờ, chi phí, người thân phản ứng |
| QA-REL-F04 | Con sơ sinh | Avatar em bé đúng tuổi, gene/gia phả đúng cha mẹ, nhu cầu chăm sóc |
| QA-REL-F05 | Chăm con theo tuổi | Ăn/ngủ/học/bệnh/kỷ luật/khen thưởng/chi phí thay đổi theo giai đoạn |
| QA-REL-F06 | Con đi học, thiếu niên, trưởng thành | Có tính cách, bạn bè, học vấn, nghề, quan hệ và đời sống riêng |
| QA-REL-F07 | Hỗ trợ sinh sản/nhận nuôi | Luồng riêng, chi phí/thủ tục/ký ức gia đình rõ ràng |
| QA-REL-F08 | Nhiều con, con riêng, co-parenting | Gia phả/quan hệ/chi phí/custody không lẫn người |
| QA-REL-F09 | Cha mẹ nghèo/giàu/trung bình | Di truyền tầng lớp qua nhà/trường/y tế/vốn xã hội/thừa kế/nợ |

### 7.3. Ly hôn, thừa kế, thế hệ sau

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-F10 | Ly thân/ly hôn | Đối thoại, tài sản, nợ, nhà ở, custody, cấp dưỡng, co-parenting |
| QA-REL-F11 | Người chơi hoặc bạn đời qua đời | Cáo phó, di chúc/thừa kế/tranh chấp, con cái phản ứng |
| QA-REL-F12 | Tiếp tục chơi bằng con/cháu | Cùng thế giới/gia phả/tài sản/ký ức gia đình, nhân vật mới điều khiển được |
| QA-REL-F13 | Revert trước/sau cưới/sinh con/ly hôn | Nhánh timeline tách rõ, không nhân bản con/tài sản/quan hệ |
| QA-REL-F14 | Export/import/GEDCOM sau sinh con | Gia phả giữ đúng cha mẹ/con cái/hôn nhân |
| QA-REL-F15 | Con trưởng thành cua/hẹn hò/cưới/sinh con | Thế hệ tiếp theo dùng cùng hệ quan hệ, không khóa ở NPC trang trí |

---

## 8. QA NPC ký ức, ghen, đời sống riêng

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-N01 | NPC nhớ món quà, câu đùa, lời hứa, lần thất hẹn | Callback đúng chi tiết sau ngày/tuần/năm |
| QA-REL-N02 | NPC nhớ nói dối, ngoại tình, tiền vay, bí mật | Ảnh hưởng tin tưởng và lựa chọn tương lai |
| QA-REL-N03 | Người yêu cũ quay lại | Nhắc lịch sử chung, trạng thái hiện tại và ranh giới |
| QA-REL-N04 | NPC có lịch trình/nghề/gia đình/bạn bè | Không luôn rảnh; có thể bận, chuyển thành phố, đổi nghề |
| QA-REL-N05 | NPC tương tác NPC khác | Bạn chung kể lại, ghen, giới thiệu, tin đồn có nguồn |
| QA-REL-N06 | Ghen vì quà/tin nhắn/người cũ/thời gian | Mức ghen theo tính cách/thỏa thuận/bằng chứng, có đối thoại giải quyết |
| QA-REL-N07 | NPC đặt ranh giới/chặn/no-contact | Hệ thống tôn trọng, không spam để vượt qua |
| QA-REL-N08 | Avatar/tên/tuổi/gene NPC qua danh bạ/chat/gia phả/công ty | Cùng một người, không đổi mặt/tuổi vô cớ |
| QA-REL-N09 | NPC lớn tuổi, bệnh, đổi nghề, có con riêng | Trạng thái đời sống cập nhật theo thời gian game |
| QA-REL-N10 | Thoại lặp sau 20–30 lượt | Có biến thể theo bối cảnh/ký ức/mood; ghi tỷ lệ lặp nếu cao |

---

## 9. QA UI/UX, điện thoại và hiệu năng quan hệ

- Desktop và mobile: không tràn ngang, không scroll lồng khó dùng, nút chính không bị che.
- Header đồng hồ gọn giờ:phút, icon sáng/chiều/tối/thời tiết rõ; nhấn mới xem chi tiết.
- Quota/cooldown hiện ngay tại màn hình Quan hệ/app, không bắt người chơi đoán.
- Hồ sơ NPC hiện avatar đẹp/sắc nét, tuổi, nơi sống, nghề, trạng thái quan hệ đã biết, tín hiệu tương thích và ký ức quan trọng.
- Điện thoại: thông báo tin nhắn, badge, trả lời nhanh, mở đúng hội thoại/NPC/lịch hẹn.
- Mọi hành động quan trọng có bối cảnh, câu hỏi/lời thoại và 3–5 đáp án khi phù hợp.
- Trước hành động rủi ro hiện chi phí thời gian/tiền/năng lượng và loại rủi ro.
- Sau kết quả lớn hiện nguyên nhân quan sát được, không chỉ “thành công/thất bại”.
- Tải lạnh Quan hệ/app/danh bạ/gia phả: ghi thời gian, lỗi console, ảnh lỗi.
- Accessibility: chữ đủ lớn, tương phản, focus bàn phím, giảm chuyển động, không nhấp nháy gây choáng.

Screenshot bắt buộc:

1. Quota ngày còn đủ và khi hết lượt.
2. Gặp gỡ ngoài đời nhiều lượt thoại.
3. App hẹn hò/mạng xã hội/video ngắn.
4. Đã có người yêu/vợ chồng vẫn tìm người khác.
5. Ghen/nghi ngờ/đối chất ngoại tình.
6. Hồ sơ NPC/ký ức.
7. Cầu hôn/cưới.
8. Mang thai/sinh con/chăm con.
9. Gia phả/thế hệ tiếp theo.
10. Mobile cho quota, chat và hồ sơ NPC.

---

## 10. QA hồi quy và dữ liệu

| ID | Kiểm tra | Kỳ vọng |
|---|---|---|
| QA-REL-R01 | Mở save cũ | Quan hệ/gia phả/tiền/tuổi không mất hoặc đổi trạng thái |
| QA-REL-R02 | Save/reload giữa hẹn, thai kỳ, ly hôn | Giữ đúng giai đoạn, ngày hẹn, thai kỳ, tài sản, custody |
| QA-REL-R03 | Revert/undo/nhánh | Không nhân bản NPC/con/tiền/quota |
| QA-REL-R04 | Export/import cuộc đời | Quan hệ, ký ức, gia phả, thỏa thuận và con cái giữ nguyên |
| QA-REL-R05 | Chuyển thành phố/quốc gia | NPC cũ vẫn liên lạc được theo khoảng cách; quota/múi giờ đúng |
| QA-REL-R06 | Tăng tuổi nhanh qua nhiều năm | NPC/con cái lớn tuổi đúng, quan hệ không đứng yên |
| QA-REL-R07 | Nhân vật/NPC qua đời | Quan hệ chuyển trạng thái, thừa kế/gia phả đúng |
| QA-REL-R08 | Console/network | 0 lỗi nghiêm trọng, 0 ảnh avatar lỗi trong luồng chính |

---

## 11. Mẫu báo cáo QA cuối

```md
# Báo cáo QA quan hệ — Một Đời

Ngày kiểm tra:
Build/version:
Thiết bị/trình duyệt:
Save/fixture:

## Kết luận
- PASS-UI: x/y
- PASS-CODE: x/y
- FAIL: x/y
- BLOCKED: x/y
- Lỗi P0/P1/P2/P3: ...

## Đã lái UI kiểm chứng
- Quota ngày/tuần:
- Cua/làm quen/hẹn hò:
- Đã có đôi vẫn tìm người khác/ghen/ngoại tình:
- Have sex 18+/đồng thuận:
- Hôn nhân/con cái/thế hệ tiếp theo:
- NPC ký ức/đời sống riêng:

## Mới kiểm chứng một phần/code
- ...

## Chưa đạt/giới hạn
- ...

## Lỗi chi tiết
| ID | Mức độ | Bước tái hiện | Kỳ vọng | Thực tế | Bằng chứng |
|---|---|---|---|---|---|

## Số đo
- Tỷ lệ match/từ chối/ghosting sau 30 cuộc gặp:
- Thời gian tải Quan hệ/app/danh bạ/gia phả:
- Lỗi console:
- Ảnh lỗi:
- Save cũ:
```

Điều kiện qua QA quan hệ:

- Không còn lỗi P0.
- Quota ngày/tuần, đã có đôi vẫn tìm người khác, cổng 18+/đồng thuận và thế hệ tiếp theo đều PASS-UI.
- Ít nhất một luồng trọn vẹn: làm quen → hẹn hò → chính thức → have sex 18+ an toàn → sống chung/cưới → sinh con → chăm con → con trưởng thành hoặc tiếp tục thế hệ sau.
- Ít nhất một luồng rủi ro trọn vẹn: đã có đôi → tìm người khác → dấu vết → ghen/nghi ngờ → phát hiện → đối chất → tha thứ/ly thân/chia tay/ly hôn.
- NPC callback đúng ký ức sau nhiều ngày game và sau reload.
