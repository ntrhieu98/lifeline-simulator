# Một Đời — Gameplay cua, làm quen và hẹn hò

> Phạm vi: đặc tả triển khai cho builder game “Một Đời”. Tài liệu này không sửa artifact.  
> Mục tiêu: biến quan hệ thành gameplay có nhịp ngày/tuần, lựa chọn, đánh đổi, ký ức và hệ quả dài hạn; không phải bấm “tán tỉnh” để cộng điểm tới khi NPC tự đổ.

## 0. Quyết định chốt

1. **Quota gặp người mới tính theo ngày game**, không theo năm:
   - **10 lượt random ngoài đời/ngày game**.
   - **20 lượt khám phá app/ngày game dùng chung** cho mạng xã hội, video ngắn, app hẹn hò và cộng đồng.
2. Quota chỉ giới hạn việc **mở cơ hội với người mới**. Chat, hẹn, tặng quà, tỏ tình và tương tác với NPC đã quen không bị khóa bởi quota ngày.
3. **Cooldown theo tuần** áp dụng cho hành động có tác động lớn hoặc dễ spam: tỏ tình lại sau khi bị từ chối, quà lớn, mời hẹn lại sau lời từ chối, boost hồ sơ, sự kiện đặc biệt và hòa giải sau chia tay.
4. Đã có bạn trai/bạn gái, vợ/chồng **không khóa** tính năng tìm người khác. Người chơi vẫn có thể:
   - giữ độc quyền;
   - đề nghị quan hệ mở/đa ái có thỏa thuận;
   - bí mật ngoại tình và chịu rủi ro ghen tuông, phát hiện, chia tay, ly hôn, mất danh tiếng/tài sản/quyền nuôi con;
   - chia tay/ly thân trước khi tìm người mới.
5. NPC cũng có đời sống riêng: có thể chủ động tán tỉnh, từ chối, ghosting, ghen, ngoại tình, thú nhận, đặt ranh giới, chặn hoặc rời đi.
6. Mọi tương tác quan trọng là **chuỗi câu hỏi/lời thoại–đáp án nhiều lượt**, có phản ứng theo tính cách, mood, quan hệ, ký ức và bối cảnh.
7. Nội dung hẹn hò tình dục, have sex, tình một đêm, FWB, quan hệ mở và creator 18+ chỉ mở khi **mọi người liên quan từ 18 tuổi**, pack 18+ đã opt-in và có đồng thuận rõ ràng. Cảnh thân mật dùng fade-to-black, không mô tả explicit.

---

## 1. Nguyên tắc gameplay

### 1.1. Sáu trụ cột cốt truyện

| Trụ cột | Áp dụng cho cua/hẹn hò |
|---|---|
| Storylet theo trạng thái | Cuộc gặp đổi theo tuổi, nơi sống, nghề, tiền, sức khỏe, mood, mùa, giờ, danh tiếng, tình trạng quan hệ và lịch sử với NPC |
| NPC có đời sống/ký ức | NPC nhớ lời hứa, món quà, câu đùa, lần thất hẹn, bí mật, người yêu cũ và callback sau nhiều ngày/năm |
| Lựa chọn đánh đổi | Thành thật có thể mất cơ hội; nói dối có lợi ngắn hạn nhưng tạo bằng chứng; quà đắt gây ấn tượng hoặc áp lực; hẹn xa tốn tiền/thời gian |
| Nhịp vi mô–chu kỳ–bước ngoặt | Tin nhắn vài phút, quota mỗi ngày, cooldown mỗi tuần, kỷ niệm theo tháng/năm, tỏ tình/cưới/sinh con là bước ngoặt |
| Đời thường và kịch tính | Cafe, đi dạo, nấu ăn, chăm bệnh xen ghen tuông, người cũ quay lại, gia đình phản đối, scandal, phát hiện ngoại tình |
| Bản sắc tích lũy | Phong cách tán tỉnh, mức chung thủy, danh tiếng đào hoa/lãng mạn/tử tế/lừa dối ảnh hưởng NPC tương lai |

### 1.2. Không có nút thắng tuyệt đối

- Ngoại hình, tiền, quà và danh tiếng chỉ là một phần sức hút.
- NPC đánh giá thêm: tương thích giá trị, cách nói chuyện, tôn trọng ranh giới, độ tin cậy, lối sống, mục tiêu gia đình, khoảng cách, thời điểm và cảm xúc hiện tại.
- Một lựa chọn tốt với NPC này có thể tệ với NPC khác.
- NPC có thể thích người chơi nhưng vẫn từ chối vì đã có người yêu, sắp chuyển thành phố, chưa sẵn sàng, khác quan điểm con cái/tiền bạc hoặc không muốn quan hệ casual.
- Từ chối không phải lỗi hệ thống; đó là kết quả hợp lệ và có thể mở nhánh bạn bè, đồng nghiệp, người quen hoặc callback sau này.

### 1.3. Minh bạch vừa đủ

UI hiển thị tín hiệu quan sát được, không lộ toàn bộ công thức:

- `Có vẻ hợp gu`, `Đang dè chừng`, `Thích cách bạn lắng nghe`, `Không thoải mái với quà đắt`, `Đang ghen`, `Có dấu hiệu nghi ngờ`.
- Trước hành động rủi ro, hiện chi phí thời gian/tiền/năng lượng, cooldown và loại rủi ro.
- Không hiện xác suất chính xác cho tỏ tình/ngoại tình bị phát hiện; chỉ hiện mức định tính như thấp/trung bình/cao/rất cao.
- Sau kết quả, giải thích nguyên nhân chính bằng ký ức/sự kiện, ví dụ: “Cô ấy từ chối vì bạn từng thất hẹn hai lần và đang giấu việc đã có bạn gái.”

---

## 2. Quota ngày và cooldown tuần

### 2.1. Hai quỹ lượt mỗi ngày game

| Quỹ | Số lượt | Reset | Dùng cho |
|---|---:|---|---|
| Random ngoài đời | 10/ngày | 00:00 giờ địa phương nơi nhân vật đang sống | Mở cơ hội gặp NPC mới hoặc biến cố xã hội mới tại địa điểm/bối cảnh |
| Khám phá app | 20/ngày dùng chung | 00:00 giờ địa phương | Thích/bỏ qua/siêu thích, kết bạn, theo dõi, bình luận mở đầu, nhắn tin đầu tiên với người mới |

Quy tắc:

1. Một lượt random mở **một cuộc gặp/chuỗi đối thoại**, không tính từng câu thoại.
2. Quỹ app là quỹ chung. Ví dụ dùng 8 lượt app hẹn hò, 7 lượt mạng xã hội và 5 lượt video ngắn thì hết 20 lượt.
3. Chỉ trừ lượt khi hành động mở quan hệ/cơ hội mới có ý nghĩa.
4. Không trừ lượt cho:
   - xem hồ sơ, feed, video, ảnh, bình luận;
   - đổi bộ lọc, quay lại, lưu hồ sơ;
   - nhắn tiếp NPC đã match/đã quen;
   - trả lời NPC chủ động;
   - tương tác thường nhật với gia đình, bạn bè, đồng nghiệp;
   - tiếp tục chuỗi đang dang dở.
5. NPC chủ động tìm đến vì ký ức, công việc, gia đình, lời hứa, biến cố hoặc quan hệ cũ không trừ quota.
6. Hết quota vẫn chơi quan hệ bình thường với danh bạ; chỉ không mở thêm người mới qua random/app.
7. Quota không cộng dồn. Save/reload không hồi lượt. Revert tạo nhánh có ledger riêng từ checkpoint.
8. Di chuyển qua múi giờ không reset hai lần trong vòng 20 giờ game.
9. Độ khó không giảm quota gốc 10/20. Độ khó đổi chất lượng match, ghosting, chi phí, cạnh tranh, lừa đảo và hệ quả.

### 2.2. Mở thêm cơ hội hợp lệ

Người chơi có thể nhận cơ hội ngoài quota qua gameplay:

- sự kiện, lớp học, câu lạc bộ, tiệc, hội chợ, chuyến đi đã có trong lịch;
- bạn bè, đồng nghiệp, gia đình giới thiệu;
- NPC chủ động;
- vé sự kiện, khóa học giao tiếp, gói tăng hiển thị hồ sơ mua bằng tiền trong game;
- mốc danh tiếng/kỹ năng xã hội: tối đa +2 random và +5 app/ngày, UI ghi rõ nguồn cộng thêm.

Không dùng tiền thật và không biến quota thành paywall.

### 2.3. Cooldown tuần

| Hành động | Cooldown mặc định | Quy tắc |
|---|---:|---|
| Bắt chuyện lại sau khi NPC từ chối rõ ràng | 7 ngày | Trước hạn chỉ có thể xin lỗi ngắn nếu bối cảnh cho phép; spam làm tăng khó chịu/chặn |
| Mời hẹn lại sau khi bị từ chối | 3–7 ngày | Tùy lý do: bận lịch 3 ngày, chưa sẵn sàng 7 ngày, không có hứng thú 14 ngày hoặc khóa vĩnh viễn nếu NPC đặt ranh giới |
| Tỏ tình lại sau khi bị từ chối | 14 ngày | Chỉ mở lại nếu quan hệ/ký ức thay đổi đáng kể; không tỏ tình lặp để reroll xác suất |
| Quà lớn cùng một NPC | 7 ngày | Quà nhỏ đúng sở thích không cooldown cứng nhưng hiệu quả giảm nếu tặng dồn dập |
| Boost hồ sơ app | 7 ngày | Tăng hiển thị, không bảo đảm match và có thể thu hút lừa đảo/người không hợp |
| Sự kiện hẹn hò đặc biệt cùng địa điểm | 7 ngày | Tránh farm cùng một event/NPC/quà |
| Hòa giải sau chia tay | 14 ngày | NPC có thể chủ động sớm hơn nếu ký ức/mood cho phép |
| Đề nghị quan hệ mở lại sau khi bạn đời từ chối | 30 ngày | Tránh ép buộc; nhắc sớm gây mất tin tưởng |
| Xin tha thứ sau ngoại tình bị phát hiện | Theo chuỗi | Không có nút bấm lặp; phải qua thú nhận, bồi đắp, tư vấn, ly thân hoặc chia tay |

Cooldown hiển thị bằng ngày game cụ thể, ví dụ `Có thể thử lại sau 14/01/2026`, không chỉ ghi “đang chờ”.

### 2.4. Chi phí thời gian và năng lượng

- Mỗi cuộc gặp tiêu thời gian game thật: bắt chuyện 10–30 phút, cafe 45–90 phút, hẹn tối 2–4 giờ, chuyến đi cuối tuần nhiều giờ/ngày.
- Người chơi không thể dùng hết 30 lượt trong cùng một khoảnh khắc nếu lịch trình không cho phép; UI gợi ý xếp lịch hoặc chọn cơ hội ngắn.
- Mệt, bệnh, say, stress cao, vừa chia tay hoặc đang có lịch hẹn khác làm giảm chất lượng lựa chọn và tăng rủi ro nói sai/thất hẹn.
- Tự pause đồng hồ khi vào quyết định quan trọng; thời gian vẫn ghi nhận khi hành động hoàn tất.

---

## 3. Đã có người yêu/vợ chồng vẫn tìm người khác

### 3.1. Thỏa thuận quan hệ

Mỗi quan hệ chính có `agreementType`:

| Loại | Ý nghĩa | Hệ quả khi tìm người khác |
|---|---|---|
| `exclusive` | Độc quyền một vợ/một chồng hoặc một người yêu | Tìm người khác là bí mật/ngoại tình nếu vượt ranh giới đã thỏa thuận |
| `open` | Quan hệ mở có đồng thuận | Được gặp người khác trong giới hạn đã chốt; vượt giới hạn vẫn là phản bội |
| `polyamorous` | Đa ái có thỏa thuận | Nhiều quan hệ tình cảm cùng lúc, cần thời gian, lịch và giao tiếp |
| `casual` | FWB/tình một đêm không cam kết | Không mặc định độc quyền, nhưng vẫn có ghen và ranh giới riêng |
| `separated` | Ly thân/chia tay chưa dứt pháp lý | Có thể hẹn hò tùy thỏa thuận; ly hôn/tài sản/con cái vẫn phát sinh hệ quả |
| `secret_affair` | Quan hệ bí mật song song | Có thanh bằng chứng, nghi ngờ và rủi ro phát hiện riêng |

Người chơi có thể đề nghị đổi thỏa thuận qua chuỗi đối thoại. NPC có quyền từ chối, đặt điều kiện hoặc chia tay.

### 3.2. Không khóa UI tìm người

- Khi đã có người yêu/vợ chồng, tab Gặp gỡ, app hẹn hò và random ngoài đời vẫn mở.
- Hồ sơ công khai có thể hiện hoặc giấu tình trạng quan hệ theo lựa chọn người chơi.
- Nếu giấu tình trạng:
  - tăng cơ hội match với NPC muốn độc quyền;
  - tạo ký ức nói dối và bằng chứng;
  - NPC mới có thể phát hiện qua bạn chung, mạng xã hội, địa điểm, ảnh, tin nhắn hoặc người quen.
- Nếu công khai đã có bạn đời:
  - NPC muốn độc quyền thường từ chối;
  - NPC chấp nhận quan hệ mở/casual có thể tiếp tục;
  - giảm rủi ro lừa dối nhưng có thể làm bạn đời ghen nếu chưa thỏa thuận.

### 3.3. Ranh giới theo từng NPC

Mỗi NPC có mức chấp nhận riêng với:

- nhắn tin tán tỉnh;
- hẹn cafe riêng;
- ôm/hôn;
- have sex;
- qua đêm;
- tặng quà đắt;
- giới thiệu với bạn bè/gia đình;
- đăng ảnh công khai;
- quan hệ mở/đa ái;
- giữ bí mật khỏi bạn đời chính.

Vượt ranh giới không tự động thành công. NPC có thể dừng, hỏi rõ, yêu cầu thú nhận, rời đi hoặc chấm dứt quan hệ.

---

## 4. Mô hình sức hút và tương thích

### 4.1. Chỉ số quan hệ hai chiều

Mỗi cặp nhân vật–NPC lưu riêng:

- `familiarity`: mức quen biết;
- `attraction`: sức hút tình cảm/thể chất;
- `chemistry`: độ hợp nhịp khi trò chuyện;
- `trust`: tin tưởng;
- `respect`: tôn trọng;
- `comfort`: thoải mái/an toàn;
- `commitment`: cam kết;
- `jealousy`: ghen tuông;
- `suspicion`: nghi ngờ;
- `conflict`: xung đột chưa giải quyết;
- `desire`: ham muốn người lớn, chỉ áp dụng khi đủ tuổi và có đồng thuận;
- `compatibility`: tương thích dài hạn về giá trị/lối sống;
- `memoryWeight`: sức nặng ký ức tích cực/tiêu cực.

Không gộp tất cả thành một thanh “tình yêu”. Một NPC có thể bị hấp dẫn nhưng không tin tưởng, hoặc tin tưởng nhưng không có chemistry.

### 4.2. Yếu tố ảnh hưởng

- Ngoại hình, phong cách, vệ sinh, sức khỏe, tự tin.
- Tính cách: hài hước, tử tế, tham vọng, hướng nội/ngoại, lãng mạn, thực tế, ghen, độc lập.
- Sở thích, nghề, học vấn, ngôn ngữ, văn hóa, tôn giáo, quan điểm tiền bạc/con cái.
- Khoảng cách địa lý, lịch trình, giai đoạn đời, thu nhập/tầng lớp và áp lực gia đình.
- Danh tiếng: lãng mạn, chung thủy, đào hoa, lừa dối, nổi tiếng, tai tiếng.
- Ký ức: giúp đỡ, thất hứa, quà đúng gu, câu nói chạm cảm xúc, bí mật được giữ, lần bị làm bẽ mặt.
- Bối cảnh: nơi gặp, giờ, mood, rượu bia, sự kiện, bạn chung, người yêu cũ xuất hiện.

### 4.3. Chống farm điểm

- Lặp cùng câu khen/quà/hành động cho hiệu quả giảm dần và có thể gây khó chịu.
- Quà đắt không bù được thiếu tin tưởng hoặc khác giá trị.
- Tặng tiền liên tục có thể tạo kỳ vọng, phụ thuộc, lừa đảo hoặc cảm giác bị mua chuộc.
- NPC nhớ số lần spam, thất hẹn, nói dối và vi phạm ranh giới.
- Kết quả có độ ngẫu nhiên nhưng bị chặn bởi trạng thái; không reroll bằng save/reload trong cùng nhánh.

---

## 5. Kênh gặp gỡ

### 5.1. Random ngoài đời — 10 lượt/ngày

Nguồn cơ hội theo địa điểm và lịch trình:

- cafe, công viên, gym, thư viện, hiệu sách, chợ, siêu thị;
- trường học, lớp học, câu lạc bộ, workshop;
- công sở, hội nghị, coworking, sự kiện nghề nghiệp;
- bệnh viện, ngân hàng, sân bay, ga tàu, khách sạn, khu du lịch;
- bar/club chỉ cho người lớn hợp lệ;
- tiệc, đám cưới, họp lớp, sinh nhật, tình nguyện;
- sự cố đời thường: nhặt đồ, xếp hàng, mưa bất chợt, xe hỏng, thú cưng chạy lạc, bạn chung giới thiệu.

Mỗi thẻ cơ hội hiện:

- scene/avatar NPC;
- địa điểm, giờ, chi phí thời gian/tiền/năng lượng;
- lý do có thể bắt chuyện;
- tín hiệu tương thích/red flag quan sát được;
- số lượt đối thoại dự kiến;
- nút bắt chuyện, quan sát thêm, bỏ qua, lưu để sau.

Pool NPC theo nơi sống: ở Việt Nam chủ yếu người đang sống tại Việt Nam; tỷ lệ nước ngoài tăng ở sân bay, khu du lịch, trường quốc tế, công ty đa quốc gia và sự kiện quốc tế.

### 5.2. App — 20 lượt/ngày dùng chung

| Kênh | Gameplay chính | Hành động tốn lượt |
|---|---|---|
| Mạng xã hội/Facebook-like | Feed, nhóm, sự kiện, bạn chung, bình luận, hồ sơ | Kết bạn, bình luận mở đầu, nhắn đầu tiên, tham gia nhóm/sự kiện để gặp người mới |
| Video ngắn/TikTok-like | Video dọc, livestream, creator, bình luận, duet/collab | Theo dõi để mở quan hệ, bình luận làm quen, vào live tương tác, collab với người mới |
| App hẹn hò/Tinder-like | Swipe, match, chat, hẹn cafe | Thích/bỏ qua/siêu thích hồ sơ mới |
| Cộng đồng nghề/sở thích | Nhóm chuyên môn, lớp học, câu lạc bộ | Tham gia nhóm mới, nhắn người mới, đăng ký offline |

Tên app trong game dùng tên hư cấu, bố cục quen thuộc nhưng không copy logo/asset/giao diện độc quyền.

### 5.3. Công sở và địa điểm quen thuộc

- Đồng nghiệp, khách hàng, đối tác, nhân viên dịch vụ và người quen tại địa điểm có lịch trình lặp lại.
- Tương tác thường nhật không tốn quota; cơ hội làm quen người mới hoặc biến cố xã hội mới mới tốn lượt random.
- Hẹn hò công sở có thêm rủi ro: tin đồn, xung đột lợi ích, cấp trên–cấp dưới, đánh giá KPI, chuyển team, nghỉ việc.
- NPC tại địa điểm nhớ lần ghé trước, món thường gọi, cách cư xử và người đi cùng.

### 5.4. Giới thiệu và mạng lưới xã hội

- Bạn bè/gia đình/đồng nghiệp có thể giới thiệu NPC phù hợp hoặc không phù hợp.
- Người giới thiệu trở thành nhân chứng xã hội: nếu người chơi cư xử tệ, quan hệ với cả hai cùng giảm.
- Bạn chung, người yêu cũ, đồng nghiệp và gia đình tạo callback, ghen tuông và nguy cơ phát hiện ngoại tình.

---

## 6. State machine quan hệ

```text
Người lạ
  -> Đã chú ý / Match
  -> Đang trò chuyện (talking)
  -> Bạn bè hoặc Đang hẹn hò
  -> Bạn trai/bạn gái
  -> Sống chung / Đính hôn
  -> Vợ/chồng
  -> Ly thân -> Ly hôn -> Ex / Co-parent

Nhánh song song:
Talking/Hẹn hò -> Casual/FWB -> Tình một đêm -> Kết thúc hoặc chuyển thành hẹn hò
Quan hệ chính -> Quan hệ mở/đa ái có thỏa thuận
Quan hệ chính -> Ngoại tình bí mật -> Thú nhận/Bị phát hiện -> Tha thứ/Ly thân/Chia tay/Ly hôn
Bất kỳ giai đoạn nào -> Ghosting / Chặn / Từ chối / Bạn bè / Người quen
```

Điều kiện chuyển giai đoạn không chỉ dựa một chỉ số:

- **Match → Talking:** cả hai phản hồi, không vi phạm ranh giới, có chủ đề chung.
- **Talking → Hẹn gặp:** đủ thoải mái/tin tưởng, lịch phù hợp, địa điểm an toàn.
- **Hẹn gặp → Hẹn hò:** chemistry, tôn trọng, muốn gặp lại, mục đích không xung đột quá mạnh.
- **Hẹn hò → Chính thức:** tỏ tình/chốt quan hệ, thỏa thuận độc quyền/mở, công khai hay giữ riêng tư.
- **Chính thức → Sống chung:** tài chính, nhà ở, thói quen, gia đình, thú cưng, con cái, phân chia việc nhà.
- **Sống chung/Hẹn hò → Cầu hôn:** cam kết, tin tưởng, kế hoạch dài hạn, nhẫn/chi phí, gia đình, thời điểm.
- **Cưới → Gia đình:** con cái/nhận nuôi, tài chính chung, nhà ở, chăm sóc hai bên, sự nghiệp và sức khỏe.

NPC có thể dừng ở bất kỳ giai đoạn nào hoặc quay lại bạn bè nếu còn tôn trọng.

---

## 7. Đối thoại cua và làm quen nhiều lượt

### 7.1. Cấu trúc một chuỗi

| Loại chuỗi | Số lượt | Ví dụ |
|---|---:|---|
| Bắt chuyện ngắn | 2–4 | Cafe, xếp hàng, gym |
| Làm quen | 3–6 | App match, nhóm sở thích, sự kiện |
| Hẹn đầu | 6–10 | Cafe, đi dạo, triển lãm, ăn tối |
| Tỏ tình/chốt quan hệ | 4–8 | Nói rõ tình cảm, thỏa thuận, công khai |
| Ghen/phát hiện ngoại tình | 6–12 | Đối chất, bằng chứng, thú nhận, quyết định |
| Cầu hôn/chia tay/ly hôn | 8–15 | Gia đình, tài sản, con cái, pháp lý |

Mỗi lượt gồm:

1. bối cảnh/scene/avatar/biểu cảm;
2. lời thoại hoặc câu hỏi của NPC;
3. 3–5 đáp án khác sắc thái;
4. phản ứng NPC;
5. thay đổi chỉ số/ký ức/lịch hẹn;
6. nhánh tiếp theo hoặc kết thúc có hệ quả.

### 7.2. Sắc thái đáp án

- chân thành;
- hài hước;
- lãng mạn;
- tự tin;
- dè dặt;
- tò mò/lắng nghe;
- thực tế;
- táo bạo người lớn khi đủ điều kiện;
- né tránh/nói dối;
- đặt ranh giới/từ chối;
- xin lỗi/sửa sai.

Đáp án khóa vẫn hiển thị khi là mục tiêu phấn đấu, kèm điều kiện mở như kỹ năng giao tiếp, ngôn ngữ, tiền, địa điểm, mức tin tưởng hoặc pack 18+.

### 7.3. Chủ đề đối thoại

- Sở thích, công việc, học tập, quê quán, gia đình, bạn bè.
- Quan điểm tình yêu, độc quyền, con cái, tiền bạc, nhà ở, sự nghiệp.
- Ký ức tuổi thơ, người yêu cũ, vết thương lòng, ước mơ, nỗi sợ.
- Tin tức, thời tiết, sự kiện địa phương, văn hóa, du lịch.
- Lời hứa, kế hoạch cuối tuần, sinh nhật, kỷ niệm.
- Ghen tuông, nghi ngờ, ranh giới, bí mật.
- Thoại tán tỉnh/18+ chủ động từ NPC trưởng thành theo tính cách và quan hệ, luôn có lựa chọn từ chối/đặt ranh giới/chặn.

### 7.4. Chất lượng lựa chọn

Hệ thống chấm lựa chọn theo:

- phù hợp tính cách NPC;
- đúng bối cảnh và thời điểm;
- nhớ chi tiết NPC từng nói;
- tôn trọng ranh giới;
- nhất quán với lời nói trước;
- không khoe khoang, ép buộc, xúc phạm hoặc nói dối bị phát hiện;
- mục tiêu quan hệ hai bên có khớp không.

Ví dụ: NPC thích sách và đang mệt; đáp án rủ đi club ồn ào có thể kém hơn rủ cafe yên tĩnh, nhưng NPC hướng ngoại lại thích club.

---

## 8. Tán tỉnh, tặng quà, hẹn và tỏ tình

### 8.1. Tán tỉnh

Hành động mở theo giai đoạn:

- khen cụ thể, không khen sáo rỗng lặp lại;
- trêu nhẹ, gọi biệt danh khi đủ thân;
- nhắn tin chúc ngủ ngon, gửi meme/ảnh/nhạc;
- rủ đi cùng, giữ chỗ, đưa về, che mưa, giúp việc nhỏ;
- nắm tay, ôm, hôn khi NPC thoải mái và đồng thuận;
- thoại gợi cảm người lớn khi đủ tuổi, pack 18+ và quan hệ phù hợp.

NPC phản ứng bằng lời thoại, biểu cảm, mood và ký ức. Tán tỉnh quá sớm/quá dồn dập có thể làm NPC dè chừng hoặc chặn.

### 8.2. Tặng quà và tiền

Quà lấy từ Shopping/tài sản thật trong game:

- hoa, sách, nước hoa, trang sức, đồng hồ, điện thoại, laptop, xe, thú cưng, vé du lịch;
- quà tự làm, món ăn, thư tay, playlist, ảnh kỷ niệm;
- cho tiền, trả nợ, hỗ trợ gia đình, đầu tư chung.

Hiệu quả phụ thuộc:

- đúng sở thích/giai đoạn quan hệ;
- giá trị so với thu nhập hai bên;
- thời điểm: sinh nhật, kỷ niệm, xin lỗi, cầu hôn;
- nguồn gốc tiền và tính minh bạch;
- NPC có cảm thấy bị áp lực/mua chuộc không.

Quà lớn có cooldown 7 ngày/NPC. Tặng quà khi đang có bạn đời chính tạo bằng chứng tài chính nếu dùng tài khoản chung/thẻ chung.

### 8.3. Hẹn hò

Người chơi lên kế hoạch hẹn:

- loại hẹn: cafe, ăn uống, phim, triển lãm, gym, đi dạo, picnic, du lịch, về nhà, sự kiện;
- địa điểm theo thành phố, khoảng cách, an toàn, riêng tư;
- thời gian, ngân sách, trang phục, quà, phương tiện;
- ai trả tiền, chia hóa đơn, đưa đón;
- mục tiêu: tìm hiểu, lãng mạn, xin lỗi, chốt quan hệ, cầu hôn, chia tay.

Trong buổi hẹn có mini-chain đối thoại và sự cố:

- đến muộn, mưa, hết bàn, gặp người quen/người yêu cũ;
- NPC mệt, nhận tin gia đình/công việc;
- hóa đơn cao hơn dự kiến;
- bạn đời chính gọi điện/nhắn tin;
- NPC hỏi thẳng về tình trạng quan hệ;
- cơ hội nắm tay/hôn/qua đêm khi đủ điều kiện.

Sau hẹn, NPC có thể nhắn cảm ơn, im lặng, muốn gặp lại, đề nghị bạn bè hoặc kết thúc.

### 8.4. Tỏ tình và chốt quan hệ

Tỏ tình là chuỗi riêng, không phải một nút xác suất:

1. Chọn thời điểm/địa điểm/cách nói.
2. NPC hỏi về mục đích, độc quyền, tương lai, người cũ/bạn đời hiện tại.
3. Người chơi chọn thành thật, né tránh, hứa hẹn hoặc đặt điều kiện.
4. NPC đồng ý, cần thời gian, đề nghị casual/bạn bè, từ chối hoặc yêu cầu chia tay người hiện tại trước.
5. Nếu đồng ý, chốt thỏa thuận, mức công khai, lịch gặp, ranh giới và kỳ vọng.

Tỏ tình lại sau từ chối có cooldown 14 ngày và cần thay đổi trạng thái thật.

---

## 9. NPC chủ động và ký ức

### 9.1. NPC chủ động

NPC có thể tự:

- nhắn tin, gửi ảnh/meme/nhạc, rủ cafe, mời sự kiện;
- khen, tán tỉnh, tỏ tình, ghen, hỏi về người thứ ba;
- tặng quà, giúp đỡ, chăm bệnh, giới thiệu bạn/gia đình;
- nhắc lời hứa, kỷ niệm, sinh nhật, món quà cũ;
- thú nhận tình cảm/ngoại tình, xin lỗi, đề nghị quay lại;
- ghosting, chặn, chia tay, ly hôn.

Tần suất phụ thuộc tính cách, quan hệ, lịch trình, mood và ký ức. Chống spam: tối đa 1–3 chủ động lãng mạn/NPC/ngày, trừ biến cố khẩn cấp.

### 9.2. Ký ức có cấu trúc

Mỗi ký ức lưu:

- thời gian, địa điểm, người liên quan;
- hành động/lời nói/lựa chọn;
- cảm xúc và mức quan trọng;
- lời hứa, bí mật, nợ, quà, bằng chứng;
- điều kiện callback;
- thời hạn phai mờ hoặc vĩnh viễn.

Callback ví dụ:

- NPC nhắc món cafe lần đầu gặp;
- bạn chung kể lại lần người chơi thất hẹn;
- ảnh cũ xuất hiện trên mạng xã hội;
- quà tặng người thứ ba bị bạn đời nhìn thấy;
- NPC cũ quay lại khi người chơi sắp cưới;
- con cái hỏi về người yêu cũ của cha/mẹ.

### 9.3. Đời sống NPC ngoài người chơi

NPC có lịch học/làm, gia đình, bạn bè, người yêu, sức khỏe, tài chính và mục tiêu riêng. Họ có thể:

- bắt đầu/kết thúc quan hệ với NPC khác;
- chuyển thành phố, đổi việc, thăng chức, phá sản, bệnh;
- kết hôn, sinh con, ly hôn;
- nổi tiếng, tai tiếng, mất liên lạc;
- thay đổi quan điểm về người chơi theo thời gian.

---

## 10. Ghen tuông, nghi ngờ và phát hiện ngoại tình

### 10.1. Nguồn ghen tuông

- Nhắn tin/hẹn riêng với người khác.
- Quà, ảnh, bình luận, lượt thích, tag địa điểm.
- Về muộn, hủy hẹn, thay đổi thói quen, giấu điện thoại.
- Bạn chung, đồng nghiệp, gia đình chứng kiến.
- Người thứ ba chủ động liên lạc với bạn đời chính.
- Chi tiêu bất thường, hóa đơn khách sạn/nhà hàng/quà.
- Mùi nước hoa, dấu vết trang phục, lịch trình không khớp.
- Thai kỳ, bệnh lây truyền, kết quả xét nghiệm hoặc lời thú nhận.

### 10.2. Thanh nghi ngờ và bằng chứng

Mỗi quan hệ chính có:

- `suspicion`: mức nghi ngờ hiện tại;
- `evidence`: bằng chứng tích lũy;
- `jealousy`: phản ứng cảm xúc;
- `trust`: niềm tin còn lại.

Bằng chứng mạnh hơn tin đồn. Một bình luận thân mật chỉ tăng nghi ngờ nhẹ; ảnh hẹn riêng + hóa đơn + lời chứng bạn chung có thể kích hoạt đối chất.

Người chơi có thể:

- thành thật thú nhận;
- giải thích hợp lý;
- nói dối che giấu;
- xóa tin nhắn/ảnh;
- nhờ bạn bè làm chứng giả;
- chấm dứt quan hệ thứ ba;
- đề nghị quan hệ mở;
- ly thân/chia tay.

Mỗi cách đều có rủi ro và ký ức. Xóa bằng chứng không xóa ký ức của NPC/bạn chung.

### 10.3. Chuỗi đối chất

1. Bạn đời hỏi vòng vo hoặc đưa bằng chứng.
2. Người chơi chọn thú nhận, phủ nhận, đổ lỗi, xin lỗi, im lặng, phản công.
3. NPC thứ ba/bạn chung/gia đình có thể xuất hiện.
4. Bạn đời quyết định tha thứ có điều kiện, giám sát, tư vấn, ly thân, chia tay/ly hôn, công khai scandal.
5. Hệ quả dài hạn: tin tưởng giảm, ghen tăng, tài sản/con cái/danh tiếng bị ảnh hưởng.

### 10.4. NPC ngoại tình

Bạn đời NPC cũng có thể ngoại tình theo tính cách, mức hài lòng, cơ hội và ký ức. Người chơi phát hiện qua dấu hiệu tương tự và có lựa chọn đối chất, tha thứ, trả đũa, ly hôn hoặc quan hệ mở. Không mặc định NPC luôn chung thủy.

---

## 11. Thân mật người lớn, hôn nhân và thế hệ tiếp theo

### 11.1. Have sex 18+

Điều kiện:

- mọi người từ 18 tuổi;
- pack 18+ opt-in;
- đồng thuận rõ ràng, có thể rút lại;
- quan hệ/bối cảnh phù hợp;
- không say/mất khả năng đồng thuận;
- lựa chọn tránh thai/bảo vệ khi liên quan.

Trước fade-to-black, người chơi chọn bối cảnh, mức lãng mạn/casual, bảo vệ/tránh thai, qua đêm hay về nhà, công khai hay bí mật. Sau cảnh, hệ quả gồm gắn kết, ngại ngùng, hối hận, ghen, thai kỳ, bệnh, danh tiếng, ký ức và callback.

### 11.2. Hôn nhân

- Cầu hôn, đính hôn, chuẩn bị cưới, đăng ký kết hôn theo quốc gia.
- Chi phí nhẫn, tiệc, nhà ở, tài sản chung/riêng, nợ, gia đình hai bên.
- Sau cưới vẫn có hẹn hò, kỷ niệm, xung đột, ngoại tình, quan hệ mở, ly thân/ly hôn.
- Vợ/chồng vẫn có thể tìm người khác theo thỏa thuận hoặc bí mật.

### 11.3. Con cái và gia đình

- Ý định sinh con, tránh thai, mang thai, sinh con, nhận nuôi, hỗ trợ sinh sản.
- Con có gene/avatar/tính cách từ cha mẹ, lớn dần theo tuổi.
- Ngoại tình có thể dẫn tới con ngoài hôn nhân, xét nghiệm huyết thống, cấp dưỡng, quyền nuôi con và xung đột gia đình.
- Người chơi có thể tiếp tục bằng con cháu sau khi nhân vật chết, mang theo gia phả, tài sản, danh tiếng và ký ức gia đình.

---

## 12. Cân bằng, độ khó và kinh tế

| Yếu tố | Dễ | Thường | Khó | Sinh tồn |
|---|---|---|---|---|
| Match/chất lượng cơ hội | Cao | Trung bình | Thấp hơn | Rất cạnh tranh |
| Ghosting/từ chối | Ít | Vừa | Nhiều | Nhiều, NPC dè chừng |
| Chi phí hẹn/quà | Rẻ hơn | Sát thực tế | Đắt, thu nhập chậm | Rất khó tích lũy |
| Phát hiện ngoại tình | Chậm | Cân bằng | Nhanh | Bằng chứng lan nhanh |
| Gia đình/xã hội | Dễ chấp nhận | Có áp lực | Khắt khe | Danh tiếng dễ sụp |
| Quota | 10+20 | 10+20 | 10+20 | 10+20 |

Kinh tế hẹn hò phải sát thực tế:

- cafe, ăn uống, vé phim, quà, khách sạn, du lịch, nhẫn, cưới, nuôi con đều tốn tiền;
- tầng lớp gia đình ảnh hưởng nơi hẹn, kỳ vọng quà, áp lực môn đăng hộ đối;
- vay tiền để tán tỉnh tạo nợ và rủi ro;
- tặng quà vượt khả năng có thể gây ấn tượng ngắn hạn nhưng làm tài chính xấu đi.

---

## 13. UI/UX

### 13.1. Hub Quan hệ

Tab chính:

1. **Gặp gỡ hôm nay** — quota 10 random + 20 app, cooldown, gợi ý bối cảnh.
2. **Danh bạ** — gia đình, bạn bè, hẹn hò, người yêu, vợ/chồng, ex, casual, đã chặn.
3. **Tin nhắn** — hộp thư hợp nhất, badge, trả lời nhanh 3–5 đáp án.
4. **Lịch hẹn** — hẹn sắp tới, sinh nhật, kỷ niệm, lời hứa, cooldown.
5. **Gia đình/Gia phả** — bạn đời, con cái, họ hàng, thừa kế.
6. **Ký ức** — mốc quan hệ, bí mật, bằng chứng, callback sắp tới.

### 13.2. Thẻ NPC

- Avatar 2D sắc nét, tên, tuổi, thành phố, nghề, mục đích quan hệ.
- Trạng thái: đang talking, hẹn hò, người yêu, vợ/chồng, casual, ex.
- Tín hiệu: chemistry, tin tưởng, ghen, nghi ngờ bằng biểu tượng/nhãn định tính.
- Hành động: nhắn tin, tán tỉnh, tặng quà, mời hẹn, tỏ tình, hỏi thỏa thuận, chia tay, chặn.
- Hành động khóa hiện điều kiện/cooldown cụ thể.

### 13.3. Điện thoại

- App mạng xã hội, video ngắn, hẹn hò dùng chung quota 20/ngày.
- Thông báo match, tin nhắn, NPC chủ động, lịch hẹn, ghen tuông, bằng chứng.
- Banner trả lời nhanh; mở app đi thẳng tới chuỗi đối thoại.
- Điện thoại là nguồn bằng chứng nếu bạn đời kiểm tra, nhưng việc xâm phạm riêng tư cũng có hệ quả tin tưởng/pháp lý.

### 13.4. Desktop/mobile

- Desktop: scene/avatar lớn, đối thoại trung tâm, đáp án rõ, quota/cooldown ở cột phụ.
- Mobile: thẻ vuốt, bottom sheet chi tiết, đáp án không bị dock che, quota cố định gọn.
- Không tràn ngang, không scroll lồng, giữ trạng thái khi chuyển tab/reload.

---

## 14. Dữ liệu và engine

### 14.1. Quota ledger

```ts
type EncounterQuotaLedger = {
  localDate: string;
  timezone: string;
  randomLimit: 10;
  randomUsed: number;
  appLimit: 20;
  appUsed: number;
  appUsedByChannel: Record<string, number>;
  bonusRandom: number;
  bonusApp: number;
  lastResetAtGameTime: string;
};
```

### 14.2. Relationship record

```ts
type DatingRelationship = {
  npcId: string;
  stage: string;
  agreementType: 'exclusive' | 'open' | 'polyamorous' | 'casual' | 'separated' | 'secret_affair';
  publicStatus: 'public' | 'private' | 'hidden';
  scores: Record<string, number>;
  boundaries: Record<string, boolean>;
  cooldowns: Record<string, string>;
  memories: string[];
  evidence: string[];
  promises: string[];
  lastInteractionAt: string;
  nextCallbackAt?: string;
};
```

### 14.3. Encounter session

```ts
type EncounterSession = {
  id: string;
  channel: 'random' | 'social' | 'video' | 'dating_app' | 'workplace' | 'location' | 'introduction';
  npcId: string;
  locationId?: string;
  startedAtGameTime: string;
  quotaCost: 0 | 1;
  dialogueNodeId: string;
  choicesMade: string[];
  outcome?: string;
};
```

### 14.4. Save/revert

- Quota, cooldown, ký ức, bằng chứng, thỏa thuận và lịch hẹn lưu cùng save.
- Reload không reroll match/tỏ tình/phát hiện ngoại tình.
- Revert tạo nhánh mới; timeline giữ dấu vết nhánh cũ trong Life Recap nếu người chơi chọn xem.
- Export/import giữ nguyên NPC ID, gene/avatar, quan hệ và ký ức.

---

## 15. Khối lượng nội dung tối thiểu

| Nội dung | Tối thiểu nghiệm thu |
|---|---:|
| Bối cảnh random ngoài đời | 80 |
| Hồ sơ/mẫu NPC hẹn hò theo tuổi/vùng/nghề/tính cách | 300 |
| Chuỗi làm quen | 60 |
| Chuỗi hẹn đầu | 40 |
| Chuỗi tán tỉnh/tặng quà | 40 |
| Chuỗi tỏ tình/chốt quan hệ | 25 |
| Chuỗi ghen/nghi ngờ/phát hiện | 35 |
| Chuỗi NPC chủ động | 50 |
| Chuỗi chia tay/hòa giải/ly hôn | 30 |
| Callback ký ức | 80 |
| Sự cố buổi hẹn | 50 |

Nội dung phải biến thiên theo quốc gia, thành phố, tuổi, nghề, tầng lớp, tính cách, tình trạng quan hệ và ký ức; không dùng một đoạn thoại cho mọi NPC.

---

## 16. Thứ tự triển khai

### Đợt 1 — Quota và cua cơ bản

- Quota 10 random + 20 app/ngày, UI rõ ràng.
- Random địa điểm, app mạng xã hội/video/hẹn hò.
- Đối thoại làm quen nhiều lượt, match/chat/hẹn/tỏ tình.
- Đã có người yêu vẫn tìm người khác.

### Đợt 2 — Chiều sâu quan hệ

- Tặng quà Shopping, lịch hẹn, NPC chủ động, ký ức/callback.
- Thỏa thuận độc quyền/mở/đa ái/casual.
- Ghen tuông, bằng chứng, phát hiện ngoại tình, đối chất.
- Cooldown tuần và chống spam/farm.

### Đợt 3 — Gia đình dài hạn

- Sống chung, cầu hôn, cưới, con cái, ly thân/ly hôn, quyền nuôi con.
- NPC đời sống riêng, ngoại tình của NPC, người cũ quay lại.
- Danh tiếng tình trường, gia phả và tiếp tục bằng con cháu.

---

## 17. Acceptance tests

### 17.1. Quota ngày

- **DATE-01:** Ngày game mới bắt đầu với đúng 10 lượt random và 20 lượt app; UI hiện `10/10` và `20/20`.
- **DATE-02:** Mở một cuộc gặp random trừ đúng 1 lượt; toàn bộ chuỗi đối thoại trong cuộc gặp không trừ thêm.
- **DATE-03:** Dùng lượt ở mạng xã hội, video ngắn và app hẹn hò đều trừ vào cùng quỹ 20 lượt app.
- **DATE-04:** Xem hồ sơ/feed/video, đổi bộ lọc, quay lại và lưu hồ sơ không trừ lượt.
- **DATE-05:** Nhắn tiếp NPC đã match/đã quen không trừ quota.
- **DATE-06:** Trả lời NPC chủ động không trừ quota.
- **DATE-07:** Hết quota vẫn chat/hẹn/tặng quà/tỏ tình với danh bạ được.
- **DATE-08:** Quota reset lúc 00:00 giờ địa phương và không cộng dồn lượt thừa.
- **DATE-09:** Save/reload không hồi quota hoặc reroll NPC/match.
- **DATE-10:** Bay qua múi giờ không reset quota hai lần trong 20 giờ game.
- **DATE-11:** Bonus quota từ sự kiện/danh tiếng hiển thị nguồn và không vượt trần +2 random/+5 app/ngày.
- **DATE-12:** Độ khó Dễ/Thường/Khó/Sinh tồn đều giữ quota gốc 10+20.

### 17.2. Cooldown tuần và chống spam

- **DATE-13:** NPC từ chối rõ ràng kích hoạt cooldown bắt chuyện lại 7 ngày và hiện ngày mở lại.
- **DATE-14:** Mời hẹn bị từ chối vì bận lịch có cooldown 3 ngày; chưa sẵn sàng 7 ngày; không hứng thú tối thiểu 14 ngày.
- **DATE-15:** Tỏ tình bị từ chối có cooldown 14 ngày; bấm lặp không reroll kết quả.
- **DATE-16:** Quà lớn cùng NPC có cooldown 7 ngày; quà nhỏ lặp dồn dập giảm hiệu quả.
- **DATE-17:** Boost hồ sơ app có cooldown 7 ngày.
- **DATE-18:** Hòa giải sau chia tay bị khóa 14 ngày trừ khi NPC chủ động theo ký ức hợp lệ.
- **DATE-19:** Đề nghị quan hệ mở bị từ chối có cooldown 30 ngày.
- **DATE-20:** Spam tin nhắn sau khi NPC đặt ranh giới làm tăng khó chịu và có thể dẫn tới chặn/báo cáo.

### 17.3. Gặp gỡ địa điểm và app

- **DATE-21:** Random ngoài đời sinh cơ hội theo địa điểm, giờ, mùa, nghề, mood và lịch trình.
- **DATE-22:** Ở Việt Nam, pool random chủ yếu là người sống tại Việt Nam; sân bay/khu du lịch có tỷ lệ nước ngoài cao hơn cafe khu dân cư.
- **DATE-23:** App mạng xã hội có feed, nhóm, sự kiện, bạn chung, bình luận và chuỗi chuyển sang chat/hẹn.
- **DATE-24:** App video ngắn có feed dọc, livestream, bình luận, creator chủ động và callback.
- **DATE-25:** App hẹn hò có swipe, match, inbox, bộ lọc, hồ sơ chi tiết và cảnh báo lừa đảo.
- **DATE-26:** Công sở tạo cơ hội với đồng nghiệp/khách hàng và rủi ro tin đồn/xung đột lợi ích.
- **DATE-27:** Giới thiệu qua bạn bè/gia đình tạo nhân chứng xã hội và hệ quả hai chiều.
- **DATE-28:** Mỗi thẻ cơ hội hiện chi phí thời gian/tiền/năng lượng, quota và số lượt đối thoại dự kiến.

### 17.4. Đối thoại, tán tỉnh, quà, hẹn, tỏ tình

- **DATE-29:** Làm quen tối thiểu 3–6 lượt; hẹn đầu 6–10 lượt; mỗi lượt có 3–5 đáp án.
- **DATE-30:** Đáp án đổi theo tính cách, mood, tuổi, nghề, nơi sống, quan hệ và ký ức NPC.
- **DATE-31:** NPC nhớ chi tiết người chơi từng nói và callback ở chuỗi sau.
- **DATE-32:** Khen/tán tỉnh lặp cùng câu giảm hiệu quả; khen cụ thể đúng bối cảnh hiệu quả hơn.
- **DATE-33:** Quà đúng sở thích/giai đoạn hiệu quả hơn quà đắt nhưng không hợp; quà quá đắt có thể gây áp lực.
- **DATE-34:** Lên kế hoạch hẹn chọn được loại hẹn, địa điểm, thời gian, ngân sách, trang phục, quà và cách trả tiền.
- **DATE-35:** Buổi hẹn có sự cố như đến muộn, mưa, gặp người quen, bạn đời gọi điện hoặc NPC hỏi tình trạng quan hệ.
- **DATE-36:** Sau hẹn NPC có thể nhắn cảm ơn, muốn gặp lại, đề nghị bạn bè, ghosting hoặc kết thúc.
- **DATE-37:** Tỏ tình là chuỗi nhiều lượt, NPC có thể đồng ý, cần thời gian, đề nghị casual/bạn bè hoặc từ chối.
- **DATE-38:** Chốt quan hệ lưu thỏa thuận độc quyền/mở/đa ái/casual và mức công khai.
- **DATE-39:** NPC có quyền từ chối, hoãn, đặt ranh giới, ghosting, chặn và chia tay.
- **DATE-40:** Không có đáp án/quà nào bảo đảm NPC đổ trong mọi trường hợp.

### 17.5. Đã có người yêu/vợ chồng vẫn tìm người khác

- **DATE-41:** Đã có bạn trai/bạn gái vẫn mở được random, app hẹn hò và gặp người mới.
- **DATE-42:** Đã kết hôn vẫn mở được random, app hẹn hò và gặp người mới.
- **DATE-43:** Người chơi chọn công khai hoặc giấu tình trạng quan hệ trên hồ sơ.
- **DATE-44:** Giấu tình trạng tăng cơ hội match nhưng tạo ký ức nói dối và bằng chứng.
- **DATE-45:** NPC muốn độc quyền có thể từ chối khi biết người chơi đã có bạn đời.
- **DATE-46:** NPC chấp nhận quan hệ mở/casual có thể tiếp tục trong ranh giới đã thỏa thuận.
- **DATE-47:** Đề nghị quan hệ mở/đa ái là chuỗi đối thoại; bạn đời có thể đồng ý, đặt điều kiện, từ chối hoặc chia tay.
- **DATE-48:** Vượt giới hạn quan hệ mở vẫn bị tính là phản bội.
- **DATE-49:** Quan hệ bí mật song song có thanh nghi ngờ/bằng chứng riêng.
- **DATE-50:** Người thứ ba có thể yêu cầu người chơi chia tay bạn đời chính, thú nhận hoặc chấm dứt quan hệ bí mật.

### 17.6. Ghen tuông và phát hiện

- **DATE-51:** Nhắn tin/hẹn riêng/quà/ảnh/bình luận với người khác làm tăng ghen hoặc nghi ngờ theo tính cách bạn đời.
- **DATE-52:** Bằng chứng mạnh hơn tin đồn; nhiều bằng chứng độc lập kích hoạt đối chất.
- **DATE-53:** Bạn chung, đồng nghiệp, gia đình, hóa đơn, tag địa điểm và mạng xã hội đều có thể làm lộ ngoại tình.
- **DATE-54:** Xóa tin nhắn/ảnh giảm một nguồn bằng chứng nhưng không xóa ký ức NPC/bạn chung.
- **DATE-55:** Chuỗi đối chất có lựa chọn thú nhận, phủ nhận, nói dối, xin lỗi, đổ lỗi, im lặng và phản công.
- **DATE-56:** Kết quả đối chất gồm tha thứ có điều kiện, giám sát, tư vấn, ly thân, chia tay, ly hôn hoặc scandal.
- **DATE-57:** Bạn đời NPC cũng có thể ngoại tình và bị người chơi phát hiện qua dấu hiệu/bằng chứng.
- **DATE-58:** Ngoại tình ảnh hưởng danh tiếng, tài sản, quyền nuôi con, gia đình và NPC tương lai.

### 17.7. NPC chủ động, ký ức và đời sống riêng

- **DATE-59:** NPC chủ động nhắn tin, rủ hẹn, tặng quà, tán tỉnh, tỏ tình, ghen hoặc xin lỗi theo tính cách/ký ức.
- **DATE-60:** NPC chủ động lãng mạn bị giới hạn chống spam 1–3 lần/NPC/ngày trừ biến cố khẩn cấp.
- **DATE-61:** Ký ức lưu thời gian, địa điểm, lựa chọn, cảm xúc, lời hứa, bí mật, quà và bằng chứng.
- **DATE-62:** Callback xảy ra sau nhiều ngày/tháng/năm, không chỉ ngay phiên sau.
- **DATE-63:** NPC có lịch học/làm, gia đình, bạn bè, người yêu, sức khỏe, tài chính và mục tiêu riêng.
- **DATE-64:** NPC có thể chuyển thành phố, đổi việc, kết hôn, sinh con, ly hôn hoặc mất liên lạc ngoài người chơi.
- **DATE-65:** Người yêu cũ có thể quay lại khi người chơi sắp cưới hoặc đang khủng hoảng quan hệ.
- **DATE-66:** Danh tiếng lãng mạn/chung thủy/đào hoa/lừa dối ảnh hưởng pool và phản ứng NPC mới.

### 17.8. Tuổi, đồng thuận, gia đình và lưu trữ

- **DATE-67:** Nhân vật hoặc NPC dưới 18 tuổi không mở dating tình dục, have sex, FWB, quan hệ mở hoặc creator 18+.
- **DATE-68:** Have sex chỉ diễn ra khi mọi người từ 18 tuổi, pack 18+ opt-in, đồng thuận rõ và dùng fade-to-black.
- **DATE-69:** Người chơi/NPC có thể từ chối, đặt ranh giới, dừng thân mật hoặc chặn bất kỳ lúc nào.
- **DATE-70:** Tránh thai, thai kỳ, sinh con, nhận nuôi và con ngoài hôn nhân nối đúng vào gia phả/ký ức/tài chính.
- **DATE-71:** Sống chung, cầu hôn, cưới, ly thân, ly hôn, quyền nuôi con và cấp dưỡng có chuỗi đối thoại/hệ quả riêng.
- **DATE-72:** Save/reload/revert/export/import giữ quota, cooldown, thỏa thuận, ký ức, bằng chứng, lịch hẹn và NPC ID.
- **DATE-73:** Desktop/mobile không tràn ngang, quota/cooldown/đáp án luôn nhìn thấy và không bị dock che.
- **DATE-74:** Screenshot nghiệm thu gồm Gặp gỡ hôm nay, app hẹn hò, chuỗi làm quen, buổi hẹn, tỏ tình, đã có bạn đời vẫn tìm người, đối chất ngoại tình và NPC chủ động.

---

## 18. Điều kiện nghiệm thu tổng thể

Chỉ coi gameplay cua/hẹn hò đạt khi đồng thời có bằng chứng UI thật cho:

1. quota **10 random + 20 app mỗi ngày game**, reset đúng và không tính theo năm;
2. cooldown tuần hiển thị ngày mở lại;
3. gặp người qua địa điểm, công sở, mạng xã hội, video ngắn và app hẹn hò;
4. đối thoại nhiều lượt, tán tỉnh, tặng quà, hẹn, tỏ tình và NPC chủ động;
5. đã có người yêu/vợ chồng vẫn tìm người khác được;
6. thỏa thuận độc quyền/mở/đa ái/casual/ngoại tình bí mật;
7. ghen tuông, nghi ngờ, bằng chứng, phát hiện và đối chất;
8. ký ức/callback và đời sống riêng của NPC;
9. khóa tuổi/đồng thuận cho nội dung 18+;
10. save/reload/revert không farm quota, match, tỏ tình hoặc phát hiện ngoại tình.

Nếu chỉ có nút “Tán tỉnh”, thanh tình yêu hoặc danh sách NPC mà không có quota ngày, cooldown tuần, đối thoại nhiều lượt, ký ức và hệ quả khi đã có bạn đời, tính năng chưa đạt.
