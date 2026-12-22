# Điện thoại mô phỏng iPhone — UI, ứng dụng, thông báo và gameplay

> Đặc tả triển khai cho builder game **“Một Đời”**. Điện thoại là một hệ thống gameplay hoàn chỉnh, không phải menu phụ được bọc trong khung máy. Mọi app phải đọc/ghi cùng trạng thái mô phỏng với nhân vật, NPC, tiền, lịch, quan hệ, nghề, sức khỏe, tài sản, địa điểm và dòng thời gian.
>
> **Giới hạn thương hiệu:** chỉ lấy cảm hứng từ trải nghiệm điện thoại thông minh cao cấp quen thuộc như màn hình khóa, Home Screen, dock, widget, banner và trung tâm thông báo. Không copy logo, tên hệ điều hành, icon, hình nền, âm thanh, font độc quyền, ảnh sản phẩm hoặc asset của Apple. Tên app, icon, màu sắc, bố cục chi tiết và nội dung phải là thiết kế nguyên bản của game.

---

## 1. Mục tiêu trải nghiệm

Điện thoại phải tạo cảm giác nhân vật đang sống trong năm 2026 trở đi:

1. **NPC chủ động liên lạc** vì có lý do thật: nhớ chuyện cũ, mời hẹn, xin giúp, chúc mừng, ghen, cảnh báo, đòi nợ, báo tin gia đình/công việc.
2. **Thông báo có trọng lượng:** tin nhắn, lịch hẹn, hóa đơn, lương, kết quả phỏng vấn, visa, bệnh viện, giao hàng, biến cố gia đình đều đến đúng thời điểm game.
3. **Mỗi app mở ra hành động:** không chỉ xem số liệu; người chơi có thể trả lời, hẹn gặp, chuyển tiền, mua/tặng/bán đồ, apply việc, đặt lịch khám, đăng bài, livestream, đầu tư, học kỹ năng hoặc đi đến địa điểm.
4. **Ký ức xuyên app:** NPC nhớ điều đã nói trong chat, quà đã tặng qua Shopping, tiền đã vay qua Ngân hàng, ảnh đã đăng, lời hứa trong lịch và lần bị từ chối trên Dating.
5. **Độ khó kinh tế thật:** điện thoại, gói cước, app trả phí, quảng cáo, phí nền tảng, mua sắm, vay tiêu dùng và creator economy đều tốn tiền/thời gian, có rủi ro lừa đảo, khóa tài khoản, lộ riêng tư và nghiện màn hình.
6. **Nhịp BitLife x The Sims:** quyết định nhanh, drama và hệ quả dài hạn của BitLife; cảm xúc, quan hệ, nhà ở, vật phẩm và bối cảnh sống của The Sims. Không sao chép giao diện, văn bản, icon hay nội dung của hai game.

### 1.1. Nguyên tắc không được vi phạm

- Không tạo một “menu game thứ hai” trùng lặp toàn bộ điều hướng chính. Điện thoại là lớp **liên lạc, dịch vụ số, lịch trình và đời sống online**.
- Không spam thông báo để giả lập bận rộn. Mỗi thông báo phải có nguồn, lý do, mức ưu tiên, hành động khả thi và thời hạn nếu có.
- Không cho NPC biết thông tin riêng tư nếu họ không có kênh biết hợp lý.
- Không mở dating, creator 18+, casino, vay tiêu dùng người lớn, nội dung tình dục hoặc giao dịch rủi ro cho trẻ vị thành niên.
- Sơ sinh không có điện thoại cá nhân. Trẻ nhỏ chỉ có thể dùng thiết bị gia đình/giới hạn theo tuổi và người giám hộ.
- Mở/đóng điện thoại không làm mất scene, storylet, vị trí cuộn, lựa chọn đang chờ hoặc tiến trình hành động.
- Thông báo quan trọng không hết hạn âm thầm. Nếu người chơi bỏ lỡ, hệ quả phải được báo rõ và có đường xử lý/phục hồi khi hợp lý.
- Mọi giao dịch tiền, quà, vay, đầu tư, mua/bán/tặng tài sản phải đồng bộ với kinh tế và inventory chính; không có “tiền điện thoại” tách rời.

---

## 2. Sở hữu điện thoại theo tuổi, gia cảnh và hoàn cảnh

### 2.1. Thiết bị là tài sản thật

Điện thoại của nhân vật là một tài sản có:

- Tên dòng máy hư cấu, năm sản xuất, màu, dung lượng, tình trạng pin/màn hình, giá mua, giá bán lại, bảo hành, bảo hiểm.
- Ảnh/render 3D trong Shopping, inventory và Profile; có thể mua mới, mua cũ, trả góp, sửa, nâng cấp, bán, tặng người thân/bạn bè, làm mất, bị trộm, hỏng do nước/rơi.
- Hiệu ứng gameplay: camera tốt mở creator/ảnh đẹp; máy yếu lag app nặng; pin chai giảm thời gian dùng; dung lượng đầy chặn chụp ảnh/quay video; máy đắt tăng danh tiếng ở một số bối cảnh nhưng cũng tăng nguy cơ bị trộm/khoe của gây phản cảm.
- Gói cước/data theo quốc gia: trả trước, trả sau, gia đình, doanh nghiệp; hết data làm chậm bản đồ/video/livestream, nợ cước có thể khóa SIM.
- Số điện thoại trong game, SIM/eSIM, danh bạ, tài khoản app, xác thực hai lớp mô phỏng và lịch sử đăng nhập.

### 2.2. Theo giai đoạn đời

| Tuổi/hoàn cảnh | Trạng thái điện thoại |
|---|---|
| 0–5 | Không có điện thoại cá nhân. Có thể xem ảnh/video gia đình trên thiết bị cha mẹ trong storylet, không có inbox riêng. |
| 6–11 | Có thể có máy gia đình/trẻ em nếu gia cảnh cho phép; chỉ gọi người thân, học tập, ảnh, trò chơi phù hợp tuổi, giới hạn thời gian và giám hộ. |
| 12–17 | Điện thoại cá nhân giới hạn: chat bạn bè/gia đình, học tập, mạng xã hội an toàn, bản đồ, ảnh, nhạc, ví giới hạn nếu luật/quốc gia cho phép. Khóa dating người lớn, creator 18+, casino, vay tín chấp, nội dung tình dục. |
| 18+ | Mở đầy đủ theo quốc gia, giấy tờ, tiền, nghề và opt-in nội dung người lớn. |
| Tù giam/cải tạo | Điện thoại bị tịch thu hoặc chỉ dùng kênh liên lạc được phép theo quy định; thông báo gia đình/luật sư đi qua hệ thống trại giam. |
| Bệnh viện/nguy kịch | Thông báo được lọc; người thân/liên hệ khẩn cấp có thể nhận tin thay nếu nhân vật không đủ khả năng. |
| Mất máy/hỏng máy | Mất quyền truy cập tạm thời, phải khóa SIM/tài khoản, mua/sửa máy, khôi phục danh bạ/ảnh nếu có sao lưu. |

### 2.3. Gia cảnh ảnh hưởng thật

- Gia đình giàu: máy tốt, gói cước cao, sửa/thay nhanh, nhiều thiết bị, học online/creator thuận lợi.
- Gia đình trung bình: máy tầm trung, trả góp, phải cân nhắc sửa hay nâng cấp.
- Gia đình nghèo: máy cũ, pin yếu, data hạn chế, dùng chung máy, dễ mất liên lạc việc làm/học tập khi hỏng máy.
- Cha mẹ có thể mua/tặng, kiểm soát giới hạn, tịch thu khi học kém/xung đột; NPC nhớ việc này trong quan hệ gia đình.

---

## 3. Khung điện thoại và bố cục tổng thể

### 3.1. Desktop/landscape

- Điện thoại mở dạng overlay trượt từ phải hoặc nổi giữa phải màn hình, không thay toàn bộ game.
- Kích thước tham chiếu: rộng 360–420 px, cao tối đa 92vh; tỷ lệ màn hình khoảng 19.5:9, bo góc lớn, viền máy mỏng, nút nguồn/âm lượng trang trí nguyên bản.
- Nền game phía sau mờ nhẹ nhưng vẫn nhận ra scene/NPC; storylet quan trọng đang chờ phải được giữ nguyên.
- Có nút đóng rõ ràng, phím `Esc`, phím tắt mở điện thoại và badge chưa đọc trên icon điện thoại ở top bar/dock game.
- Khi mở app sâu, có nút quay lại, vuốt cạnh trái bằng chuột/cảm ứng và breadcrumb ngắn nếu cần.
- Không mount scene 3D nặng chỉ để mở điện thoại. Avatar/ảnh dùng bản nhẹ, lazy-load.

### 3.2. Mobile

- Điện thoại trong game mở gần toàn màn hình nhưng vẫn có cách đóng rõ ràng, tránh nhầm với giao diện hệ điều hành thật.
- Vùng bấm tối thiểu khoảng 44×44 px; không đặt nút quan trọng sát mép dưới bị che bởi thanh điều hướng.
- Không cuộn lồng ba lớp. Mỗi app có một vùng cuộn chính; thanh tab của app cố định ở đáy khung điện thoại.
- Bàn phím ảo không che ô nhập/nút gửi; khi nhập chat, danh sách tin nhắn tự cuộn tới tin mới nhất.

### 3.3. Trạng thái máy

Khung điện thoại luôn có:

- Status bar: giờ game, ngày/thứ khi cần, sóng, Wi-Fi/data, pin, chế độ tập trung/yên lặng, vị trí/múi giờ nếu đang du lịch.
- Pin giảm theo thời gian dùng, app nặng, livestream, bản đồ, quay video; sạc khi ở nhà/công ty/xe hoặc dùng sạc dự phòng.
- Sóng/data thay đổi theo thành phố, vùng xa, nước ngoài/roaming, gói cước, thiên tai/mất điện.
- Thanh home indicator nguyên bản ở đáy; vuốt lên về Home Screen, vuốt giữ mở đa nhiệm, vuốt xuống mở thông báo.
- Haptic/âm thanh mô phỏng có thể tắt; không dùng âm thanh thương hiệu thật.

---

## 4. Màn hình khóa, Home Screen, dock, widget và đa nhiệm

### 4.1. Màn hình khóa

Màn hình khóa xuất hiện khi:

- Người chơi chủ động khóa máy.
- Nhân vật ngủ, đi học/làm trong chế độ tập trung, hoặc điện thoại bị giới hạn.
- Có thông báo mới khi điện thoại đang đóng và người chơi bấm badge.

Nội dung:

- Giờ lớn, ngày/thứ, thành phố, thời tiết, lịch hẹn sắp tới.
- Ảnh nền do người chơi chọn: phong cảnh thành phố, nhà, gia đình, bạn đời, thú cưng, ảnh Life Recap hoặc hình nền nguyên bản của game.
- Thông báo xếp theo mức ưu tiên và thời gian; thông báo riêng tư ẩn nội dung khi khóa.
- Nút tắt: đèn pin mô phỏng, camera, gọi khẩn cấp, ghi chú nhanh, chế độ tập trung.
- Mở khóa bằng vuốt/chạm; không yêu cầu mật khẩu thật. Nếu máy bị người khác cầm, storylet riêng tư có thể xảy ra theo quan hệ/ranh giới.

### 4.2. Home Screen

- Lưới app 4 cột, nhiều trang vuốt ngang; chấm trang ở trên dock.
- App có icon nguyên bản, tên ngắn tiếng Việt hoặc tên hư cấu, badge chưa đọc/hành động cần xử lý.
- Kéo thả sắp xếp, tạo thư mục, gỡ app khỏi Home Screen nhưng không xóa dữ liệu tài khoản nếu chưa đăng xuất.
- Tìm kiếm app/liên hệ/sự kiện bằng cách vuốt xuống hoặc nút tìm kiếm; tìm không dấu.
- App khóa theo tuổi/quốc gia/tiền/giấy tờ vẫn có thể hiện mờ kèm điều kiện mở, nhưng app người lớn không hiện với trẻ vị thành niên.
- Gợi ý app theo bối cảnh: sắp phỏng vấn hiện Lịch/Việc làm; sắp hẹn hò hiện Tin nhắn/Bản đồ/Shopping quà; hóa đơn đến hạn hiện Ngân hàng.

### 4.3. Dock

Dock mặc định 4 app:

1. **Điện thoại** — gọi, lịch sử cuộc gọi, liên hệ khẩn cấp.
2. **Tin nhắn** — chat NPC, nhóm gia đình/bạn bè/công việc.
3. **Mạng xã hội** — feed, đăng bài, follower, drama.
4. **Lịch** — hẹn, ca làm, lớp học, hạn giấy tờ/hóa đơn.

Người chơi đổi được dock. Badge dock cộng dồn đúng số chưa đọc, không tính thông báo đã tắt tiếng vào badge đỏ nếu người chơi chọn chỉ hiện chấm xám.

### 4.4. Widget

Widget nguyên bản, chọn kích thước nhỏ/vừa/lớn:

- **Lịch hôm nay:** hẹn tiếp theo, ca làm/lớp học, sinh nhật.
- **Thời tiết:** thành phố hiện tại, cảnh báo mưa/bão/nắng nóng.
- **Tài chính:** số dư, dòng tiền tháng, hóa đơn sắp hạn, nợ.
- **Quan hệ:** người thân/bạn đời cần liên lạc, kỷ niệm sắp tới.
- **Sức khỏe:** giấc ngủ, stress, lịch thuốc/tái khám.
- **Công việc/Học tập:** KPI, deadline, lịch phỏng vấn/thi.
- **Ảnh kỷ niệm:** ảnh gia đình/bạn đời/Life Recap.
- **Bản đồ:** nơi đang sống, chuyến đi sắp tới, thời gian di chuyển.

Bấm widget mở đúng màn hình chi tiết. Widget không tự thực hiện giao dịch tiền hoặc hành động không thể đảo ngược.

### 4.5. Đa nhiệm và trạng thái app

- Vuốt giữ mở thẻ app gần đây; quay lại đúng vị trí cuộn, bản nháp chat/bài đăng, giỏ hàng, bộ lọc dating/shopping.
- App nặng có thể bị tải lại nếu máy yếu/hết pin, nhưng dữ liệu đã lưu không mất.
- Bản nháp quan trọng được lưu tự động và ghi rõ “Bản nháp”.
- Đóng điện thoại rồi mở lại trong cùng phiên quay về app/màn hình gần nhất, trừ khi có thông báo khẩn cấp cần mở thẳng.

---

## 5. Trung tâm thông báo, banner, badge và trả lời nhanh

### 5.1. Loại thông báo

| Nhóm | Ví dụ | Hành động nhanh |
|---|---|---|
| Tin nhắn/cuộc gọi | NPC nhắn, gọi nhỡ, video call, nhóm gia đình | Trả lời, gọi lại, tắt tiếng, chặn |
| Quan hệ | Match mới, NPC tỏ tình/ghen/làm hòa, kỷ niệm | Xem hồ sơ, nhắn, hẹn gặp, hoãn |
| Gia đình | Sinh nhật, bệnh, họp mặt, tin báo tử, thừa kế | Gọi, đến thăm, gửi tiền/quà |
| Học tập | Lịch học/thi, điểm, học bổng, hạn nộp | Xem lịch, ôn tập, nộp hồ sơ |
| Công việc | Phỏng vấn, KPI, sếp nhắn, lương, PIP, sa thải | Xác nhận, chuẩn bị, xem nhiệm vụ |
| Tài chính | Lương, hóa đơn, nợ, giao dịch lạ, đầu tư | Thanh toán, kiểm tra, khóa thẻ |
| Shopping/giao hàng | Đơn xác nhận, đang giao, giao thất bại, hoàn tiền | Theo dõi, đổi địa chỉ, khiếu nại |
| Du lịch/giấy tờ | Visa, vé, check-in, trễ chuyến, passport hết hạn | Xem vé, check-in, gia hạn |
| Sức khỏe | Thuốc, tái khám, kết quả xét nghiệm, cảnh báo | Đặt lịch, gọi bác sĩ, xem kết quả |
| Creator/mạng xã hội | Follower, tip, sponsor, leak, khóa tài khoản | Xem, trả lời, báo cáo, rút tiền |
| Pháp lý/an toàn | Tòa án, cảnh sát, lừa đảo, đăng nhập lạ | Xem hồ sơ, gọi luật sư, khóa tài khoản |
| Thế giới | Thời tiết cực đoan, dịch bệnh, thị trường, sự kiện thành phố | Xem chi tiết, đổi kế hoạch |

### 5.2. Mức ưu tiên

- **Khẩn cấp:** nguy kịch gia đình, cấp cứu, cháy nhà, giao dịch gian lận lớn, cảnh báo thiên tai, cuộc gọi khẩn cấp. Có thể xuyên chế độ yên lặng nếu người chơi cho phép.
- **Quan trọng:** phỏng vấn, visa, hóa đơn quá hạn, lịch khám, hẹn hò sắp diễn ra, sếp/gia đình/bạn đời nhắn việc cần quyết định.
- **Thường:** tin nhắn bạn bè, giao hàng, lương, kết quả học/công việc.
- **Thấp:** khuyến mãi, gợi ý app, follower mới, tin tức không liên quan trực tiếp.

Thông báo thấp được gom theo app/thời gian. Không hiện banner cho mọi follower/lượt thích.

### 5.3. Banner khi đang chơi

- Banner trượt từ trên khung điện thoại hoặc góc phải desktop, hiện avatar/icon, tên người gửi/app, một dòng nội dung và thời gian.
- Bấm banner mở đúng cuộc trò chuyện/màn hình; vuốt lên bỏ qua; vuốt xuống mở hành động nhanh.
- Banner không che nút quyết định storylet, nút SỐNG TIẾP hoặc đáp án đối thoại.
- Khi đang trong storylet quan trọng, phỏng vấn, cấp cứu, mua bán lớn hoặc đối thoại sinh tử: thông báo thường/thấp xếp hàng; khẩn cấp hiện dạng thẻ nhỏ có lựa chọn tạm dừng để xử lý.
- Realtime tự pause khi người chơi mở thông báo quan trọng; đóng lại khôi phục tốc độ trước đó nếu người chơi bật tùy chọn này.

### 5.4. Trung tâm thông báo

- Vuốt xuống từ status bar hoặc bấm badge để mở.
- Nhóm theo **Khẩn cấp / Hôm nay / Trước đó**, lọc theo app/người gửi/chưa đọc/có hạn.
- Mỗi thông báo có avatar/icon, tiêu đề, nội dung, giờ game, địa điểm liên quan, hạn xử lý và nút hành động.
- Vuốt để tắt tiếng, đánh dấu đã đọc, lưu để xử lý sau, chặn người gửi hoặc xóa.
- “Xóa tất cả” không xóa lịch hẹn, hóa đơn, hồ sơ pháp lý hay sự kiện timeline; chỉ xóa khỏi trung tâm thông báo.
- Thông báo đã hết hạn phải chuyển trạng thái rõ: đã lỡ hẹn, hóa đơn quá hạn, vé không dùng, phỏng vấn bị hủy; kèm hệ quả và bước tiếp theo.

### 5.5. Badge

- Badge đỏ: chưa đọc/cần hành động.
- Badge vàng: sắp đến hạn.
- Chấm xám: nội dung mới nhưng đã tắt tiếng.
- Badge app bằng tổng mục chưa xử lý của app đó; badge điện thoại ngoài game bằng tổng khẩn cấp + quan trọng + tin chưa đọc theo cài đặt.
- Đọc tin nhắn làm giảm badge ngay; trả lời nhanh cũng đánh dấu đã đọc nếu người chơi chọn.
- Không dùng badge giả để ép mở app khuyến mãi.

### 5.6. Trả lời nhanh

Từ banner/trung tâm thông báo/màn hình khóa, người chơi có thể:

- Chọn 3–5 đáp án theo sắc thái: thân thiện, hài hước, thẳng thắn, lãng mạn, thận trọng, từ chối/đặt ranh giới.
- Nhập tin nhắn tự do ngắn nếu muốn; hệ thống vẫn phân tích ý định cơ bản để NPC phản ứng và ghi ký ức.
- Gửi ảnh, vị trí, lịch hẹn, quà, tiền hoặc sticker nguyên bản khi phù hợp.
- Hoãn trả lời, đặt nhắc lại, tắt tiếng cuộc trò chuyện, chặn/báo cáo.

Trả lời nhanh dùng cùng engine đối thoại với game chính. NPC phản ứng theo tính cách, mood, quan hệ, lịch trình, ký ức và nội dung đã chọn; không phải nút cộng điểm cố định.

### 5.7. Giờ yên lặng và chế độ tập trung

Chế độ:

- **Yên lặng:** tắt banner/âm thanh, vẫn lưu thông báo.
- **Ngủ:** chỉ liên hệ khẩn cấp/gia đình được phép xuyên qua.
- **Học/Làm:** chỉ gia đình, sếp/giáo viên và lịch quan trọng.
- **Hẹn hò/Gia đình:** giảm mạng xã hội/công việc, ưu tiên người đang ở cùng.
- **Du lịch:** ưu tiên vé, bản đồ, khách sạn, ngân hàng, cảnh báo an toàn.
- **Không làm phiền tuyệt đối:** chỉ cảnh báo hệ thống sinh tử nếu người chơi bật.

Người chơi đặt lịch theo giờ game, ngày trong tuần, địa điểm, lịch học/làm và danh sách người được xuyên qua. NPC có thể khó chịu nếu bị phớt lờ lâu, nhưng tôn trọng ranh giới hợp lý tùy tính cách/quan hệ.

---

## 6. Danh sách app và luồng gameplay

Tên dưới đây là tên hiển thị đề xuất, đều nguyên bản hoặc mô tả chung. Icon phải tự thiết kế, không sao chép bộ icon điện thoại thật.

### 6.1. Nhóm liên lạc và quan hệ

#### 1. Điện thoại

- **Màn hình:** yêu thích, gần đây, danh bạ, bàn phím số, thư thoại.
- **Luồng:** gọi NPC → đổ chuông/bận/không nghe → đối thoại câu hỏi–đáp án → hẹn gặp/gửi vị trí/kết thúc → ghi ký ức và lịch sử cuộc gọi.
- **Gameplay:** gọi gia đình, bạn đời, sếp, bác sĩ, luật sư, dịch vụ sửa chữa; cuộc gọi khẩn cấp; gọi nhỡ tạo callback.
- **NPC/ký ức:** NPC nhớ đã hứa gọi lại, bị gọi lúc nửa đêm, cuộc gọi xin lỗi/tỏ tình/đòi nợ; có thể chặn số.

#### 2. Tin nhắn

- **Màn hình:** danh sách hội thoại, chat 1-1, nhóm gia đình/bạn bè/công việc, tìm kiếm, ảnh/file/vị trí đã chia sẻ.
- **Luồng:** nhận tin → xem avatar/mood/trạng thái online → chọn đáp án hoặc nhập → NPC đang nhập/phản ứng → chuyển thành hẹn, quà, tiền, gọi, gặp mặt.
- **Gameplay:** tán tỉnh, làm hòa, ghen, xin tiền, vay/trả, báo bệnh, chia tay, tỏ tình, lời thoại 18+ khi đủ điều kiện/opt-in.
- **NPC/ký ức:** đã xem/chưa trả lời, ghosting, chặn/báo cáo, tin nhắn cũ được nhắc lại; xóa chat không xóa ký ức sự kiện quan trọng.

#### 3. Danh bạ

- **Màn hình:** gia đình, bạn bè, hẹn hò, công việc, dịch vụ, người quen, đã chặn; tìm kiếm/ghim/ghi chú.
- **Luồng:** mở hồ sơ NPC → xem quan hệ/lịch sử gặp/sở thích đã biết → nhắn/gọi/hẹn/tặng quà/chuyển tiền/chặn.
- **Gameplay:** lưu số sau app/cafe/công ty/trường học; liên hệ khẩn cấp; sinh nhật; địa chỉ chỉ hiện khi NPC chia sẻ.
- **NPC/ký ức:** nguồn gặp, lần liên lạc cuối, lời hứa, nợ/ân tình, trạng thái sống/chết/chuyển đi.

#### 4. Mạng xã hội — “Vòng Bạn”

- **Màn hình:** feed, hồ sơ, đăng bài/ảnh/video ngắn, bình luận, follower/following, trending, tin nhắn riêng.
- **Luồng:** chọn nội dung đăng → riêng tư → NPC tương tác/bình luận → tăng/giảm danh tiếng → sponsor/drama/callback.
- **Gameplay:** xây hình tượng, tìm bạn, affiliate, bán hàng, tuyển dụng, scandal, leak ảnh, khóa tài khoản.
- **NPC/ký ức:** NPC nhớ bài đăng, ảnh với người khác, lời hứa công khai, bình luận gây tranh cãi; gia đình/sếp có thể phát hiện.

#### 5. Video ngắn & Livestream — “Sóng Ngắn”

- **Màn hình:** feed dọc, quay/tải video, livestream, bình luận trực tiếp, quà/tip, thống kê.
- **Luồng:** chọn chủ đề/thiết bị/địa điểm → quay/live → khán giả/NPC tương tác → doanh thu/danh tiếng/burnout → clip viral hoặc flop.
- **Gameplay:** ca sĩ, diễn viên, bán hàng, affiliate, game streamer, giáo dục, đời sống; thuật toán biến động.
- **NPC/ký ức:** fan quen, anti-fan, sponsor, người yêu ghen, gia đình phát hiện; NPC có thể xuất hiện trong live.

#### 6. Dating — “Gặp Gỡ”

- **Màn hình:** hồ sơ, bộ lọc, swipe/thích/bỏ qua, match, chat, hẹn gặp, xác minh, an toàn.
- **Luồng:** xem hồ sơ theo nơi sống → match → đối thoại → lưu danh bạ → cafe/hẹn hò/tình một đêm người lớn đồng thuận/chặn.
- **Gameplay:** phân bố NPC chủ yếu địa phương, ít người nước ngoài tùy bối cảnh; catfish/lừa đảo, ghosting, red flag.
- **NPC/ký ức:** mục đích quan hệ, ranh giới, lần hẹn đầu, ex quay lại; khóa cứng trẻ vị thành niên khỏi dating người lớn.

#### 7. Creator 18+ — “VeloraFans”

- Chỉ hiện khi nhân vật đủ 18, pack 18+ đã opt-in và quốc gia/khu vực cho phép.
- **Màn hình:** hồ sơ creator, subscription, nội dung trả phí, tip, DM trả phí, lịch đăng, doanh thu, thuế, chặn vùng, watermark.
- **Luồng:** xác minh tuổi/danh tính → chọn ngách/giới hạn → sản xuất nội dung không explicit trên model → fan/NPC tương tác → thu nhập/rủi ro leak/stalker/khóa tài khoản.
- **NPC/ký ức:** fan quen, bạn đời ghen, gia đình/đồng nghiệp phát hiện, sponsor, người từng đăng ký quay lại.
- Không hiển thị hành vi tình dục explicit; dùng thẻ, thống kê, lời thoại và ảnh bìa không explicit.

### 6.2. Nhóm đời sống và dịch vụ

#### 8. Lịch

- **Màn hình:** ngày/tuần/tháng, lịch hẹn, sinh nhật, ca làm, lớp học, khám bệnh, chuyến bay, hạn giấy tờ/hóa đơn.
- **Luồng:** tạo/nhận lời mời → NPC xác nhận/đổi lịch/hủy → nhắc trước → đến địa điểm → kết quả và ký ức.
- **Gameplay:** quản lý thời gian realtime, xung đột lịch, đi muộn, quên hẹn, kỷ niệm.
- **NPC/ký ức:** NPC nhớ bị cho leo cây, đến đúng giờ, chuẩn bị quà; lịch gia đình/công ty dùng chung khi được mời.

#### 9. Bản đồ & Di chuyển — “Đường Đời”

- **Màn hình:** bản đồ thành phố/quốc gia, địa điểm gần đây, tuyến đường, vé xe/tàu/máy bay, lịch trình.
- **Luồng:** tìm địa điểm → xem thời gian/chi phí/giấy tờ → đặt vé/gọi xe → di chuyển → đến scene Khám phá.
- **Gameplay:** đi học/làm/hẹn hò/bệnh viện/du lịch; kẹt xe, trễ chuyến, lạc đường, visa/passport.
- **NPC/ký ức:** chia sẻ vị trí/lịch trình với người tin cậy; NPC có thể đón, đi cùng, lo lắng khi mất tín hiệu.

#### 10. Ngân hàng & Ví — “Ví Sống”

- **Màn hình:** số dư, tài khoản, thẻ, giao dịch, chuyển tiền, vay/trả góp, hóa đơn, tiết kiệm, điểm tín dụng.
- **Luồng:** chọn người nhận/hóa đơn → xác nhận số tiền/phí → giao dịch → biên nhận → hệ quả quan hệ/tài chính.
- **Gameplay:** lương, thuê nhà, học phí, cho tiền/vay NPC, trả nợ, lừa đảo, khóa thẻ, thấu chi.
- **NPC/ký ức:** ledger cho/vay/quà/hỗ trợ; NPC nhớ đã giúp, quỵt nợ, đòi tiền đúng lúc khó khăn.

#### 11. Shopping — “Chợ Đời”

- **Màn hình:** tìm kiếm, danh mục, sản phẩm có ảnh/model, so sánh, giỏ hàng, đơn hàng, hoàn/trả, quà tặng.
- **Danh mục:** thời trang, trang sức, điện tử/công cụ, nội thất/smart items, xe, nhà, quà, dịch vụ, đồ em bé, học tập, y tế.
- **Luồng:** xem ảnh/thông số/công dụng/giá → mua/trả góp → giao hàng → inventory/nhà/garage/mặc lên người/tặng NPC/bán lại.
- **Gameplay:** tặng bạn bè/người thân/bạn đời, mua nhẫn, laptop, điện thoại, xe, nhà; bán đồ cũ, cầm cố, sửa chữa.
- **NPC/ký ức:** NPC nhớ quà hợp sở thích hay phô trương, quà sinh nhật/cầu hôn, món đồ được tặng lại/bán đi.

#### 12. Việc làm — “Nghề Nghiệp”

- **Màn hình:** tin tuyển dụng, hồ sơ CV/portfolio, lịch phỏng vấn, KPI/nhiệm vụ, công ty, nhân viên NPC.
- **Luồng:** lọc việc theo bằng cấp/kỹ năng/thành phố → apply → test/casting/phỏng vấn hỏi–đáp → offer/thử việc → KPI/thăng chức/PIP.
- **Gameplay:** shipper, freelance, livestream, bán hàng, affiliate, ca sĩ, diễn viên, khởi nghiệp, nghề cần đại học/chứng chỉ.
- **NPC/ký ức:** nhà tuyển dụng, sếp, đồng nghiệp, mentor, đối thủ thăng chức nhớ hồ sơ và hiệu suất.

#### 13. Học tập & Kỹ năng — “Lớp Đời”

- **Màn hình:** khóa học, lịch học, bài tập, chứng chỉ, giáo viên/bạn học, tiến độ kỹ năng.
- **Luồng:** chọn kỹ năng/trường/trung tâm → đóng phí → học theo buổi → kiểm tra/biểu diễn → chứng chỉ/mở nghề.
- **Gameplay:** thanh nhạc, võ, ngoại ngữ, lập trình, giao tiếp, nấu ăn, lái xe, diễn xuất.
- **NPC/ký ức:** giáo viên nhận xét, bạn học thành bạn bè/người yêu/đối thủ; bỏ học có hệ quả.

#### 14. Sức khỏe — “Nhịp Sống”

- **Màn hình:** sức khỏe thể chất/tinh thần, giấc ngủ, vận động, thuốc, lịch khám, bảo hiểm, bệnh án riêng tư.
- **Luồng:** triệu chứng/cảnh báo → đặt lịch bệnh viện/phòng khám → bác sĩ/y tá hỏi–đáp → xét nghiệm/điều trị → thuốc/tái khám.
- **Gameplay:** bệnh tiến triển nếu bỏ khám, thai kỳ, sức khỏe sinh sản, burnout, thư giãn/hồi phục.
- **NPC/ký ức:** bác sĩ nhớ bệnh sử; gia đình/bạn đời chăm sóc; dữ liệu sức khỏe không tự chia sẻ.

#### 15. Ảnh & Kỷ niệm — “Cuộn Đời”

- **Màn hình:** thư viện ảnh, album gia đình/bạn đời/du lịch/công việc, Life Recap, ảnh đã chia sẻ.
- **Luồng:** chụp tại scene/sự kiện → chọn đăng/gửi/lưu riêng → NPC bình luận/nhớ → ảnh thành kỷ niệm/callback.
- **Gameplay:** bằng chứng ngoại tình/scandal, hồ sơ creator, ảnh cầu hôn/sinh con/tốt nghiệp, sao lưu khi mất máy.
- **NPC/ký ức:** người trong ảnh, địa điểm, cảm xúc, lời hứa; xóa ảnh không xóa sự kiện đã xảy ra.

#### 16. Camera

- **Màn hình:** chụp ảnh, quay video ngắn, selfie, chân dung, phong cảnh, tài liệu.
- **Luồng:** chọn bối cảnh/người đi cùng → tạo ảnh theo scene/model → lưu/đăng/gửi NPC → hệ quả danh tiếng/quan hệ.
- **Gameplay:** creator, dating profile, bán hàng, lưu kỷ niệm, chụp giấy tờ/hóa đơn.
- **Giới hạn:** chất lượng theo máy/ánh sáng/kỹ năng; không tạo ảnh explicit; xin phép NPC khi chụp riêng tư.

#### 17. Thời tiết & Tin tức — “Hôm Nay”

- **Màn hình:** thời tiết thành phố, cảnh báo thiên tai, tin địa phương/quốc gia, thị trường, thể thao, giải trí.
- **Luồng:** đọc tin → đổi kế hoạch du lịch/công việc/đầu tư → storylet thế giới.
- **Gameplay:** bão, dịch bệnh, lạm phát, xu hướng nghề, scandal người nổi tiếng, sự kiện lễ hội.
- **NPC/ký ức:** tin về công ty, trường học, khu dân cư, người quen; không biến tin tức thành đáp án đầu tư chắc chắn.

#### 18. Email — “Hộp Thư”

- **Màn hình:** hộp thư đến, quan trọng, hóa đơn, trường/công ty, chính phủ, spam/lừa đảo.
- **Luồng:** đọc thư → đính kèm/hồ sơ → trả lời/nộp giấy tờ/đặt lịch → kết quả visa/việc học/việc làm.
- **Gameplay:** offer việc, học bổng, visa, thuế, tòa án, bảo hiểm, hợp đồng nhà/xe.
- **NPC/ký ức:** tổ chức/NPC nhớ hồ sơ đã nộp, hạn chót, cam kết trong thư.

#### 19. Ghi chú & Việc cần làm — “Sổ Tay”

- **Màn hình:** ghi chú, checklist, mục tiêu quý/năm, danh sách quà, kế hoạch tài chính/học tập.
- **Luồng:** tạo mục tiêu → gắn lịch/NPC/địa điểm → nhắc việc → hoàn thành/thất bại → trait/kỷ luật.
- **Gameplay:** chuẩn bị phỏng vấn/cầu hôn/sinh con/khởi nghiệp; không thay thế quyết định storylet.

#### 20. Đầu tư — “Dòng Tiền”

- Chỉ mở theo tuổi/quốc gia/giấy tờ/tiền.
- **Màn hình:** danh mục, cổ phiếu hư cấu, ETF/quỹ, trái phiếu, crypto, vàng/ngoại tệ, biểu đồ, tin tức, cảnh báo rủi ro.
- **Luồng:** nghiên cứu → mua/bán → phí/thuế → biến động theo thế giới → lãi/lỗ và áp lực tâm lý.
- **Gameplay:** không máy in tiền; lừa đảo đầu tư, FOMO, vay để đầu tư, insider/mặt tối có pháp lý.
- **NPC/ký ức:** bạn bè rủ đầu tư, gia đình cảnh báo, cố vấn/NPC môi giới nhớ lịch sử.

#### 21. Giải trí, Thể thao & Trò chơi — “Giờ Chơi”

- **Màn hình:** mini-game, lịch thể thao, câu lạc bộ, vé sự kiện, casino/đua xe/đua ngựa nếu đủ tuổi/hợp pháp.
- **Luồng:** chọn hoạt động → chơi/thi/cược → kỹ năng/tiền/stress/quan hệ thay đổi → giải đấu/callback.
- **Gameplay:** cờ, bài, bi-a, bowling, câu cá, rhythm, quiz, esports, bóng đá/tennis/gym.
- **NPC/ký ức:** bạn chơi, đối thủ, huấn luyện viên; nghiện cờ bạc/game có cảnh báo và đường phục hồi.

#### 22. Nhà & Tài sản — “Tổ Ấm”

- **Màn hình:** nhà hiện tại, phòng/nội thất, xe, inventory giá trị, bảo trì, bảo hiểm, cho thuê/bán/tặng.
- **Luồng:** xem ảnh/model/thông số/công dụng → đặt vào phòng/garage → sửa/nâng cấp → bán/tặng/cho thuê.
- **Gameplay:** smart items, nhà dollhouse/floor plan, xe/laptop/điện thoại, quà tặng tài sản.
- **NPC/ký ức:** người sống cùng, khách đến nhà, người được tặng tài sản, tranh chấp thừa kế.

#### 23. Giấy tờ & Dịch vụ công — “Hồ Sơ”

- **Màn hình:** khai sinh, CCCD/ID, passport, visa, bằng lái, bảo hiểm, thẻ ngân hàng, giấy đăng ký kết hôn/khai sinh con.
- **Luồng:** kiểm tra tuổi/quốc gia → đăng ký → phí/chờ/xét duyệt → nhận/gia hạn → dùng khi du lịch/làm việc/kết hôn.
- **Gameplay:** sơ sinh chưa có giấy tờ cá nhân; trẻ em cần giám hộ; giấy tờ hết hạn tạo storylet.
- **Riêng tư:** số hiệu ẩn một phần, không dùng dữ liệu thật của người chơi.

#### 24. Cài đặt

- **Màn hình:** tài khoản, thông báo, giờ yên lặng, riêng tư, bảo mật, hình nền, app, dung lượng, pin, trợ năng, ngôn ngữ.
- **Luồng:** chỉnh mức thoại 18+, chia sẻ vị trí, ai xem bài đăng, chặn người dùng, sao lưu, xóa dữ liệu app.
- **Gameplay:** cài đặt riêng tư ảnh hưởng leak/scandal; tắt thông báo ảnh hưởng quan hệ/công việc; sao lưu cứu ảnh/danh bạ khi mất máy.

#### 25. Cửa hàng ứng dụng — “Kho App”

- **Màn hình:** app đề xuất, danh mục, app đã cài, cập nhật, app trả phí/subscription.
- **Luồng:** xem mô tả/ảnh/quyền riêng tư/phí → cài → đăng ký tài khoản → mở khóa gameplay.
- **Gameplay:** app học ngoại ngữ, hẹn hò, bán hàng, đầu tư, creator, trò chơi; app lừa đảo/phí ẩn.
- **Giới hạn:** không dùng tên/logo cửa hàng ứng dụng thật; app người lớn khóa tuổi/opt-in.

---

## 7. Luồng app mẫu phải chơi được trọn vẹn

### 7.1. NPC chủ động nhắn và hẹn gặp

1. NPC có lý do nhắn dựa trên lịch trình, mood, quan hệ và ký ức.
2. Banner hiện nếu không bị giờ yên lặng; badge Tin nhắn tăng.
3. Người chơi trả lời nhanh bằng đáp án sắc thái hoặc mở chat.
4. NPC phản ứng, có thể mời cafe, xin giúp, tỏ tình, ghen hoặc đặt ranh giới.
5. Người chơi xác nhận lịch; Lịch tạo sự kiện, Bản đồ tính thời gian đi, Shopping gợi ý quà nếu phù hợp.
6. Gặp mặt diễn ra ở scene địa điểm; kết quả ghi vào quan hệ, timeline và ký ức NPC.
7. Sau buổi hẹn, NPC nhắn cảm ơn, im lặng, muốn gặp lại hoặc nói rõ không hợp.

### 7.2. Mua quà và tặng người thân/bạn bè

1. Lịch nhắc sinh nhật/kỷ niệm; widget Quan hệ gợi ý người cần quan tâm.
2. Shopping lọc quà theo sở thích đã biết, ngân sách, độ thân thiết và dịp.
3. Sản phẩm hiện ảnh/model, giá, công dụng, thời gian giao, đánh giá và rủi ro hàng giả.
4. Mua bằng Ngân hàng/Ví; đơn hàng và giao hàng tạo thông báo.
5. Tặng trực tiếp hoặc gửi chuyển phát; NPC phản ứng theo sở thích, tính cách, hoàn cảnh và lịch sử quà.
6. Quà vào inventory/tài sản của NPC; NPC có thể dùng, trưng bày, tặng lại, bán hoặc nhớ mãi.
7. Quà đắt không mua đứt tình cảm; tặng phô trương/lặp lại giảm hiệu quả, có thể gây áp lực/ghen/tin đồn.

### 7.3. Apply việc và phỏng vấn qua điện thoại

1. Việc làm gợi ý vị trí theo học vấn, chứng chỉ, kỹ năng, thành phố và mạng lưới.
2. Người chơi xem yêu cầu, lương, cạnh tranh, công ty và nhân viên NPC.
3. Apply bằng CV/portfolio; Email/Tin nhắn báo sàng lọc.
4. Lịch tạo buổi test/casting/phỏng vấn; thông báo nhắc chuẩn bị.
5. Phỏng vấn là chuỗi câu hỏi–đáp án với NPC tuyển dụng/sếp.
6. Kết quả đến qua Email/Điện thoại; đậu thì thương lượng lương/onboarding, trượt thì feedback và gợi ý học thêm.
7. KPI, nhiệm vụ, sếp/đồng nghiệp tiếp tục liên lạc qua Tin nhắn/Lịch/Việc làm.

### 7.4. Hóa đơn, nợ và khủng hoảng tài chính

1. Ngân hàng dự báo dòng tiền và cảnh báo hóa đơn sắp hạn.
2. Người chơi thanh toán, hoãn, vay, bán tài sản, xin gia đình/bạn bè giúp hoặc cắt chi tiêu.
3. Nếu bỏ qua, phí phạt/điểm tín dụng/điện nước/thuê nhà bị ảnh hưởng theo mức độ.
4. NPC chủ nhà/ngân hàng/gia đình nhắn/gọi; lựa chọn có đánh đổi quan hệ và danh tiếng.
5. Lịch sử tài chính ghi vào timeline; phục hồi cần kế hoạch trả nợ, không xóa nợ bằng một nút.

### 7.5. Mất điện thoại

1. Sự kiện mất/trộm/hỏng xảy ra theo địa điểm, thói quen, giá trị máy và cảnh báo trước.
2. Người chơi khóa SIM/tài khoản từ thiết bị khác hoặc nhờ người thân.
3. Danh bạ/ảnh khôi phục theo sao lưu; tin nhắn chưa sao lưu có thể mất nhưng ký ức sự kiện quan trọng vẫn còn trong mô phỏng.
4. Mua/sửa máy qua Shopping; trong lúc chờ, bỏ lỡ một số liên lạc/cơ hội nhưng có kênh thay thế qua gia đình/công ty.
5. NPC lo lắng, giận vì mất liên lạc hoặc giúp đỡ tùy quan hệ.

---

## 8. Dữ liệu và kiến trúc trạng thái

### 8.1. Thực thể cốt lõi

```ts
type PhoneDevice = {
  id: string;
  ownerId: string;
  modelName: string;
  color: string;
  storageGb: number;
  batteryHealth: number;
  batteryLevel: number;
  condition: number;
  carrierPlanId?: string;
  phoneNumberMasked?: string;
  isLost: boolean;
  isLockedByGuardian: boolean;
  wallpaperId: string;
  homeLayout: PhoneHomeLayout;
  focusMode: FocusModeState;
};

type PhoneNotification = {
  id: string;
  appId: string;
  sourceNpcId?: string;
  sourceOrganizationId?: string;
  category: string;
  priority: "critical" | "important" | "normal" | "low";
  title: string;
  body: string;
  createdAtGameTime: string;
  expiresAtGameTime?: string;
  deepLink: PhoneDeepLink;
  actions: PhoneNotificationAction[];
  readAtGameTime?: string;
  dismissedAtGameTime?: string;
  privacyLevel: "public" | "private" | "sensitive";
  memoryEventId?: string;
  timelineEventId?: string;
};

type PhoneAppState = {
  appId: string;
  installed: boolean;
  accountId?: string;
  badgeCount: number;
  notificationSettings: AppNotificationSettings;
  lastOpenedAtGameTime?: string;
  draftState?: unknown;
  scrollState?: unknown;
};
```

### 8.2. Nguồn sự thật duy nhất

- Tin nhắn dùng cùng `NpcCharacter`, quan hệ, ký ức và dialogue engine.
- Lịch dùng cùng sự kiện học/làm/hẹn/khám/du lịch của simulation core.
- Ngân hàng/Shopping/Đầu tư dùng cùng tiền, nợ, inventory, tài sản và giao dịch.
- Ảnh dùng cùng scene, NPC, địa điểm, Life Recap và timeline.
- Việc làm/Học tập/Sức khỏe/Giấy tờ chỉ là giao diện dịch vụ số của hệ thống chính, không tạo bản sao trạng thái.
- Thông báo là lớp trình bày của sự kiện mô phỏng; xóa thông báo không xóa sự kiện gốc.

### 8.3. Deep link nội bộ

Mọi thông báo/widget/app phải mở đúng ngữ cảnh:

- `phone://messages/{conversationId}`
- `phone://contacts/{npcId}`
- `phone://calendar/{eventId}`
- `phone://bank/transactions/{transactionId}`
- `phone://shopping/orders/{orderId}`
- `phone://jobs/applications/{applicationId}`
- `phone://health/appointments/{appointmentId}`
- `phone://documents/{documentId}`
- `phone://photos/{photoId}`

Deep link phải kiểm tra tuổi, quyền riêng tư, trạng thái nhân vật và tính hợp lệ sau save/revert. Nếu mục tiêu không còn tồn tại, hiện trạng thái đã thay đổi thay vì màn hình trắng.

### 8.4. Save, revert và nhánh timeline

- Lưu thiết bị, bố cục Home Screen, app đã cài, cài đặt thông báo/yên lặng, hội thoại, bản nháp, thông báo chưa đọc, lịch, đơn hàng và tài khoản app.
- Revert về checkpoint khôi phục đúng điện thoại/thông báo/tin nhắn của nhánh đó; nhánh cũ vẫn xem được trong lịch sử.
- Reload giữa chat/trả lời nhanh không reroll phản ứng NPC.
- Export/import save không lộ số điện thoại, giấy tờ hay dữ liệu thật của người chơi.

---

## 9. NPC, ký ức và 6 trụ cột cốt truyện trên điện thoại

### 9.1. Storylet theo trạng thái

Thông báo và tin nhắn chỉ kích hoạt khi khớp tuổi, tiền, sức khỏe, nghề, địa điểm, quan hệ, lịch trình và lịch sử. Ví dụ: sếp chỉ nhắn KPI khi gần deadline; người yêu cũ chỉ quay lại khi có lý do/ký ức; ngân hàng chỉ cảnh báo khi dòng tiền thật sự nguy hiểm.

### 9.2. NPC có đời sống và callback

NPC có giờ học/làm/ngủ, mood, mục tiêu, bí mật, quan hệ khác và giới hạn trả lời. Họ nhớ:

- Tin nhắn đã hứa, bị seen không trả lời, cuộc gọi nhỡ.
- Quà, tiền vay, ảnh đã đăng, lời tỏ tình, lần chia tay.
- Hẹn bị hủy, sinh nhật bị quên, hỗ trợ lúc bệnh/khủng hoảng.
- Nội dung 18+ đã đồng thuận hoặc ranh giới đã đặt.

### 9.3. Đánh đổi không đáp án hoàn hảo

- Trả lời sếp ngay lúc hẹn hò: tốt công việc, xấu quan hệ.
- Cho bạn vay tiền: tăng tin tưởng nhưng rủi ro mất tiền/tình bạn.
- Đăng ảnh khoe thành công: tăng danh tiếng nhưng gia đình/bạn bè áp lực, kẻ xấu chú ý.
- Tắt thông báo để nghỉ ngơi: hồi stress nhưng có thể lỡ cơ hội/hẹn quan trọng.
- Mua máy đắt: creator/danh tiếng tốt hơn nhưng nợ và nguy cơ trộm tăng.

### 9.4. Nhịp vi mô – chu kỳ – bước ngoặt

- Vi mô: tin nhắn, giao hàng, thời tiết, ảnh kỷ niệm.
- Chu kỳ: lương, hóa đơn, lịch học/làm, sinh nhật, đánh giá KPI.
- Bước ngoặt: offer việc, visa đậu/rớt, tỏ tình/cầu hôn, mang thai, bệnh nặng, phá sản, tin báo tử.
- Story Director giới hạn mật độ, gom thông báo thấp và để khoảng lặng sau biến cố lớn.

### 9.5. Đời thường ấm áp và kịch tính

Điện thoại không chỉ chứa drama. Có ảnh gia đình, tin nhắn hỏi ăn cơm chưa, bạn bè gửi meme nguyên bản, lịch cafe, nhắc uống nước, kỷ niệm cũ. Những khoảnh khắc này làm biến cố lớn có trọng lượng.

### 9.6. Bản sắc tích lũy và môi trường

- Thói quen trả lời nhanh/chậm, phớt lờ, khoe của, giúp người, vay không trả tạo danh tiếng số.
- Hình nền, ảnh, app thường dùng, quà trong nhà và lịch sử chat phản ánh chặng đời.
- NPC cảnh giác hoặc tin tưởng dựa trên lịch sử online, không reset sau mỗi quý.

---

## 10. Riêng tư, an toàn và nội dung người lớn

- Màn hình khóa ẩn nội dung nhạy cảm mặc định; người chơi chọn hiện bản xem trước theo app.
- Chia sẻ vị trí, ảnh, danh bạ, sức khỏe, tài chính phải có quyền riêng theo app/NPC.
- Chặn/báo cáo hoạt động xuyên Tin nhắn, Dating, Mạng xã hội, Creator và Điện thoại.
- Lừa đảo tình cảm, đầu tư, việc làm, shopping có dấu hiệu cảnh báo, xác minh, báo cáo và khả năng mất tiền nếu bỏ qua.
- Thoại 18+, dating tình dục, creator 18+ chỉ khi cả nhân vật và NPC đủ 18, pack đã opt-in, mức nội dung cho phép và đồng thuận rõ ràng.
- NPC có thể từ chối, đặt ranh giới, dừng cuộc trò chuyện, chặn nếu bị quấy rối.
- Không hiển thị số điện thoại, địa chỉ, giấy tờ, bệnh án của NPC nếu chưa được chia sẻ hoặc không có lý do gameplay hợp lệ.
- Trẻ vị thành niên có cài đặt giám hộ, báo cáo an toàn và khóa nội dung người lớn; không dùng cơ chế này để theo dõi người chơi thật.

---

## 11. Hiệu năng, accessibility và chất lượng UI

### 11.1. Hiệu năng

- Mở điện thoại shell-first: khung, status bar, Home Screen hiện ngay; app nặng lazy-load.
- Danh sách chat/feed/đơn hàng/danh bạ dùng virtualized list.
- Avatar/ảnh có thumbnail nhẹ; ảnh lớn chỉ tải khi mở chi tiết.
- Không mount model 3D nhân vật/NPC trong mọi app; dùng avatar 2D/render nhẹ, chỉ mở 3D khi xem tài sản/nhà/nhân vật.
- Thông báo realtime dùng hàng đợi có giới hạn, gom sự kiện thấp, không render lại toàn game mỗi giây.
- Khi tab mất focus hoặc tua nhanh, sự kiện quan trọng được xếp hàng và tóm tắt, không spam banner.

### 11.2. Accessibility

- Hỗ trợ bàn phím: mở/đóng điện thoại, chuyển app, chọn đáp án bằng phím số, gửi tin nhắn, tìm kiếm.
- Focus rõ ràng, nhãn screen reader cho badge/thông báo/nút hành động.
- Không chỉ dùng màu để báo ưu tiên/khóa/lỗi; luôn có icon và chữ.
- Giảm chuyển động theo cài đặt; banner không nhấp nháy gây khó chịu.
- Cỡ chữ điện thoại chỉnh được mà không vỡ lưới app/chat.

### 11.3. Ngôn ngữ và văn hóa

- Tên app, thông báo, lịch lễ, tiền tệ, định dạng ngày/giờ, gói cước và dịch vụ thay đổi theo quốc gia/ngôn ngữ.
- NPC nhắn theo ngôn ngữ, tuổi, quan hệ, văn hóa và tính cách; có bản dịch khi nhân vật chưa biết ngôn ngữ.
- Không dùng khuôn mẫu quốc tịch/giới tính để quyết định hành vi NPC.

---

## 12. Thứ tự triển khai

### Đợt 1 — Điện thoại chơi được thật

- Khung máy, status bar, màn hình khóa, Home Screen, dock, widget cơ bản, đa nhiệm.
- Trung tâm thông báo, banner, badge, trả lời nhanh, giờ yên lặng.
- App: Điện thoại, Tin nhắn, Danh bạ, Lịch, Ngân hàng, Shopping, Bản đồ, Ảnh, Cài đặt.
- NPC chủ động nhắn, hẹn gặp, quà/tiền, hóa đơn, giao hàng, lịch nhắc.
- Khóa tuổi/gia cảnh/thiết bị; save/reload/revert.

### Đợt 2 — Đời sống số và nghề nghiệp

- Mạng xã hội, Video ngắn/Livestream, Dating, Email, Việc làm, Học tập, Sức khỏe, Giấy tờ, Tin tức/Thời tiết.
- Creator/affiliate/bán hàng, apply/phỏng vấn/KPI, khám bệnh, visa/vé, drama/scandal.
- App store nguyên bản, subscription, app lừa đảo, mất/hỏng điện thoại.

### Đợt 3 — Chiều sâu dài hạn

- Creator 18+ opt-in, đầu tư sâu, nhà/tài sản, giải trí/casino hợp pháp, sao lưu/khôi phục.
- Callback nhiều năm, danh tiếng số, gia phả/thừa kế qua điện thoại, NPC chết/báo tử, tiếp tục bằng con cháu.
- Cá nhân hóa Home Screen/widget/hình nền, gói cước/roaming, thiết bị theo gia cảnh và thị trường máy cũ.

---

## 13. Acceptance tests

### 13.1. Khung máy, Home Screen và điều hướng

- [ ] **PHN-01:** Nhân vật trưởng thành mở điện thoại từ top bar/dock: khung máy, status bar, Home Screen, dock và badge hiện đúng; đóng lại quay về đúng scene/panel trước đó.
- [ ] **PHN-02:** Vuốt/chạm khóa máy rồi mở lại: màn hình khóa hiện giờ/ngày/thời tiết/thông báo; nội dung nhạy cảm bị ẩn theo cài đặt.
- [ ] **PHN-03:** Kéo thả app, tạo thư mục, đổi dock và hình nền; reload vẫn giữ bố cục.
- [ ] **PHN-04:** Tìm kiếm app/liên hệ không dấu mở đúng kết quả; app khóa hiện điều kiện mở, app người lớn không hiện với trẻ vị thành niên.
- [ ] **PHN-05:** Widget Lịch/Tài chính/Quan hệ/Sức khỏe hiện dữ liệu thật và bấm mở đúng chi tiết, không tự giao dịch tiền.
- [ ] **PHN-06:** Mở đa nhiệm quay lại chat/Shopping/Dating: vị trí cuộn, bản nháp, giỏ hàng và bộ lọc được giữ.
- [ ] **PHN-07:** Desktop và mobile không tràn ngang, không che nút SỐNG TIẾP/đáp án storylet, vùng bấm đạt khoảng 44 px.
- [ ] **PHN-08:** Mở điện thoại không mount scene 3D nặng; Home Screen hiện shell-first và app nặng lazy-load.

### 13.2. Thông báo, banner, badge và yên lặng

- [ ] **PHN-09:** NPC nhắn tin khi điện thoại đóng: badge tăng, banner hiện đúng avatar/tên/nội dung, bấm mở đúng hội thoại.
- [ ] **PHN-10:** Trả lời nhanh từ banner bằng đáp án sắc thái: tin được gửi, badge giảm, NPC phản ứng theo tính cách/ký ức.
- [ ] **PHN-11:** Thông báo thấp như follower/khuyến mãi được gom nhóm, không spam banner che gameplay.
- [ ] **PHN-12:** Storylet quan trọng đang chờ: thông báo thường xếp hàng, thông báo khẩn cấp hiện lựa chọn xử lý mà không làm mất storylet.
- [ ] **PHN-13:** Trung tâm thông báo lọc theo app/chưa đọc/có hạn; vuốt tắt tiếng/đã đọc/lưu sau/chặn hoạt động.
- [ ] **PHN-14:** Xóa thông báo không xóa lịch hẹn, hóa đơn, hồ sơ pháp lý hay mốc timeline gốc.
- [ ] **PHN-15:** Giờ yên lặng/Ngủ/Học-Làm/Hẹn hò lọc banner đúng; người được phép xuyên qua vẫn liên lạc được.
- [ ] **PHN-16:** Hóa đơn/lịch hẹn/phỏng vấn hết hạn chuyển trạng thái đã lỡ/quá hạn, hiện hệ quả và bước xử lý, không biến mất âm thầm.
- [ ] **PHN-17:** Tua nhanh 4x/16x hoặc rời tab: thông báo quan trọng được xếp hàng/tóm tắt, không bỏ sót và không spam hàng chục banner.
- [ ] **PHN-18:** Badge từng app và badge điện thoại ngoài game khớp số chưa đọc/cần hành động sau đọc/trả lời/tắt tiếng.

### 13.3. Liên lạc, NPC và quan hệ

- [ ] **PHN-19:** Gọi NPC: đổ chuông/bận/không nghe/đối thoại hỏi–đáp/gọi lại hoạt động; lịch sử cuộc gọi và ký ức được ghi.
- [ ] **PHN-20:** Chat 1-1 và nhóm có đã xem/đang nhập/ảnh/vị trí/lịch hẹn; NPC chủ động nhắn có lý do theo lịch trình/mood/ký ức.
- [ ] **PHN-21:** Ghosting, chặn, báo cáo, đặt ranh giới và tắt tiếng hoạt động xuyên Tin nhắn/Dating/Mạng xã hội/Điện thoại.
- [ ] **PHN-22:** Danh bạ chỉ hiện số/địa chỉ khi NPC đã chia sẻ; hồ sơ hiện nguồn gặp, quan hệ, lịch sử, lời hứa và nợ/ân tình.
- [ ] **PHN-23:** Dating random chủ yếu người địa phương theo nơi sống, match/chat/lưu danh bạ/hẹn cafe diễn biến tiếp; trẻ vị thành niên bị khóa dating người lớn.
- [ ] **PHN-24:** Mạng xã hội đăng bài/ảnh/video: NPC bình luận, follower/danh tiếng thay đổi, drama/leak có callback.
- [ ] **PHN-25:** Video ngắn/Livestream có quay/live, khán giả/NPC tương tác, doanh thu/phí/burnout và thuật toán biến động.
- [ ] **PHN-26:** Creator 18+ chỉ hiện khi đủ 18/opt-in/quốc gia cho phép; subscription/tip/DM/doanh thu/rủi ro hoạt động, không explicit trên model.
- [ ] **PHN-27:** Thoại 18+ chỉ xuất hiện khi cả hai đủ 18, opt-in và đồng thuận; NPC có thể từ chối/đặt ranh giới/chặn.

### 13.4. Lịch, bản đồ, tiền, shopping và tài sản

- [ ] **PHN-28:** Tạo hẹn hò/ca làm/lớp học/khám bệnh: Lịch nhắc đúng giờ game, NPC xác nhận/đổi/hủy và xung đột lịch được cảnh báo.
- [ ] **PHN-29:** Bản đồ tìm địa điểm, tính thời gian/chi phí/giấy tờ, đặt vé/gọi xe và mở đúng scene Khám phá.
- [ ] **PHN-30:** Ngân hàng hiện số dư/giao dịch/hóa đơn/vay/điểm tín dụng đồng bộ tiền chính; chuyển tiền cho NPC ghi ledger và ký ức.
- [ ] **PHN-31:** Shopping có ảnh/model, thông số, công dụng, giá, so sánh, giỏ hàng, giao hàng, hoàn/trả và đồng bộ inventory.
- [ ] **PHN-32:** Mua quà tặng bạn bè/người thân/bạn đời: NPC phản ứng theo sở thích/quan hệ/lịch sử, quà vào tài sản của NPC.
- [ ] **PHN-33:** Bán/tặng điện thoại, laptop, xe hoặc tài sản qua app: tiền, inventory, người nhận và ký ức cập nhật nhất quán.
- [ ] **PHN-34:** Hóa đơn quá hạn, thấu chi, giao dịch lạ và lừa đảo tạo cảnh báo, lựa chọn xử lý và hệ quả tài chính/quan hệ.
- [ ] **PHN-35:** Đầu tư chỉ mở khi đủ điều kiện; mua/bán có phí/thuế/biến động/lừa đảo, không phải máy in tiền.

### 13.5. Việc làm, học tập, sức khỏe, giấy tờ và đời sống

- [ ] **PHN-36:** Việc làm lọc theo bằng cấp/chứng chỉ/kỹ năng/thành phố; apply/test/casting/phỏng vấn hỏi–đáp/offer/KPI hoạt động.
- [ ] **PHN-37:** Học tập đăng ký khóa, đóng phí, học theo buổi, kiểm tra/chứng chỉ và mở nghề/kỹ năng thật.
- [ ] **PHN-38:** Sức khỏe đặt lịch khám, bác sĩ/y tá hỏi–đáp, xét nghiệm/thuốc/tái khám/bảo hiểm đồng bộ bệnh án và tiền.
- [ ] **PHN-39:** Ảnh/Camera chụp theo scene/NPC, lưu album, đăng/gửi, thành kỷ niệm/Life Recap và callback.
- [ ] **PHN-40:** Email nhận offer/học bổng/visa/thuế/tòa án/spam; trả lời/nộp hồ sơ/đặt lịch tạo kết quả thật.
- [ ] **PHN-41:** Giấy tờ khóa/mở theo tuổi/quốc gia; sơ sinh không có giấy tờ cá nhân, passport/visa/bằng lái đăng ký và gia hạn được.
- [ ] **PHN-42:** Thời tiết/Tin tức cảnh báo bão/dịch/thị trường/sự kiện và làm thay đổi kế hoạch, không cho đáp án đầu tư chắc chắn.
- [ ] **PHN-43:** Giải trí/Thể thao/Trò chơi chơi được; casino/đua xe/đua ngựa khóa tuổi/quốc gia và có giới hạn nghiện/phục hồi.
- [ ] **PHN-44:** Nhà & Tài sản hiện ảnh/model/thông số/công dụng, đặt nội thất, sửa/nâng cấp/cho thuê/bán/tặng đồng bộ scene nhà/garage.

### 13.6. Tuổi, gia cảnh, thiết bị và hoàn cảnh đặc biệt

- [ ] **PHN-45:** Sơ sinh không có điện thoại cá nhân; trẻ em dùng máy giới hạn/giám hộ; thiếu niên không thấy dating/creator 18+/casino/vay người lớn.
- [ ] **PHN-46:** Gia đình giàu/nghèo/trung bình có máy, gói cước, sửa chữa và cơ hội học/creator khác nhau thật; cha mẹ có thể mua/tặng/giới hạn máy.
- [ ] **PHN-47:** Pin, sóng/data, dung lượng và tình trạng máy ảnh hưởng app/livestream/bản đồ/camera; sạc/sửa/nâng cấp hoạt động.
- [ ] **PHN-48:** Mất/trộm/hỏng điện thoại: khóa SIM/tài khoản, sao lưu khôi phục danh bạ/ảnh, bỏ lỡ liên lạc có kênh thay thế và hệ quả quan hệ.
- [ ] **PHN-49:** Trong tù/bệnh viện/nguy kịch, điện thoại bị giới hạn hợp lý; gia đình/luật sư/bác sĩ liên lạc qua kênh phù hợp.
- [ ] **PHN-50:** Mua điện thoại mới/cũ/trả góp/bán/tặng/sửa qua Shopping; máy là tài sản có ảnh, thông số, khấu hao và công dụng gameplay.

### 13.7. Save, riêng tư, hiệu năng và nghiệm thu tổng

- [ ] **PHN-51:** Reload giữa chat/banner/trả lời nhanh/đơn hàng: trạng thái giữ nguyên, không reroll phản ứng NPC hay giao dịch.
- [ ] **PHN-52:** Revert checkpoint khôi phục đúng thiết bị, Home Screen, thông báo, hội thoại, lịch, đơn hàng và cài đặt của nhánh.
- [ ] **PHN-53:** Màn hình khóa và cài đặt riêng tư ẩn nội dung nhạy cảm; chia sẻ vị trí/ảnh/sức khỏe/tài chính cần quyền rõ ràng.
- [ ] **PHN-54:** Lừa đảo tình cảm/đầu tư/việc làm/shopping có dấu hiệu, xác minh, báo cáo và mất tiền nếu bỏ qua cảnh báo.
- [ ] **PHN-55:** Danh sách chat/feed/danh bạ/đơn hàng dài dùng virtualized list, avatar/ảnh lazy-load, không treo UI.
- [ ] **PHN-56:** Bàn phím, focus, screen reader, giảm chuyển động và cỡ chữ hoạt động; ưu tiên/khóa/lỗi không chỉ báo bằng màu.
- [ ] **PHN-57:** Lái UI trọn luồng NPC nhắn → trả lời nhanh → hẹn lịch → bản đồ → gặp mặt → NPC nhắn lại; quan hệ/ký ức/timeline cập nhật.
- [ ] **PHN-58:** Lái UI trọn luồng sinh nhật → Shopping mua quà → Ngân hàng thanh toán → giao hàng → tặng NPC → phản ứng/ký ức.
- [ ] **PHN-59:** Lái UI trọn luồng apply việc → Email/Tin nhắn sàng lọc → Lịch phỏng vấn → hỏi–đáp → offer/trượt có feedback.
- [ ] **PHN-60:** Báo cáo hoàn thành phải nêu app nào đã sâu, app nào mới nền, số thông báo/NPC chủ động kiểm chứng, lỗi đã sửa và giới hạn còn lại; không nghiệm thu chỉ bằng danh sách icon.

---

## 14. Tiêu chí “đạt” của phần điện thoại

Phần điện thoại chỉ được coi là đạt khi:

1. Người chơi nhận ra đây là điện thoại của nhân vật, không phải menu game đổi tên.
2. Ít nhất các app cốt lõi ở Đợt 1 chơi được trọn luồng và đồng bộ trạng thái chính.
3. NPC chủ động liên lạc có lý do, ký ức và phản ứng khác nhau theo lựa chọn.
4. Thông báo/banner/badge/trả lời nhanh/yên lặng hoạt động đúng trong realtime và khi tua nhanh.
5. Shopping/Ngân hàng/Lịch/Bản đồ nối được thành chuỗi hành động đời sống thật.
6. Tuổi, gia cảnh, thiết bị, riêng tư và nội dung người lớn được khóa/mở đúng.
7. Save/reload/revert không làm mất hoặc nhân đôi tin nhắn, tiền, đơn hàng, lịch hẹn.
8. Không dùng asset/logo/icon/âm thanh/hình nền của Apple hoặc sao chép giao diện/nội dung BitLife/The Sims.
