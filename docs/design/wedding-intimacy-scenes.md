# Một Đời — Hôn lễ thực tế và cảnh thân mật 18+

Ngày lập chuẩn: 22/12/2026.

Phạm vi: biến đính hôn → chuẩn bị hôn lễ → đăng ký kết hôn → ngày cưới → đêm động phòng/trăng mật thành gameplay có lựa chọn, chi phí, gia đình, khách mời, ký ức và hệ quả. Đồng thời chuẩn hóa các cảnh thân mật/have sex 18+ giữa người lớn đồng thuận theo dạng **fade-to-black**, gồm đồng thuận, ranh giới, tránh thai/kế hoạch sinh con, aftercare và hệ quả.

Tài liệu này là chuẩn thiết kế/nghiệm thu cho builder. **Không sửa artifact trong nhiệm vụ này.**

Tài liệu liên quan:

- `relationship-dating-gameplay.md` — cua/làm quen, quota ngày, cooldown tuần, ghen/ngoại tình.
- `relationship-family-nextgen.md` — vòng đời quan hệ, have sex, mang thai, hôn nhân, con cái, thế hệ tiếp theo.
- `point-balance-context.md` — điểm cộng ít theo ngữ cảnh, giảm lặp, trần ngày/tuần.
- `shopping-detail-electronics-fashion.md/.json` — catalog trang sức 30 mẫu, đồng hồ 41 mẫu, trang phục/giày/túi; dùng sản phẩm thật trong Shopping, không tạo tên/giá trùng lặp tùy tiện.
- `qa-relationship-final.md`, `qa-content-npc-final.md`, `qa-ui-ux-final.md` — cổng QA quan hệ, nội dung/NPC và UI/UX.

---

## 0. Nguyên tắc không được phá

### 0.1. Hôn lễ là một dự án đời sống, không phải một nút bấm

Không chấp nhận chuỗi phẳng:

`Cầu hôn → Trừ tiền → Cưới xong → +20 hạnh phúc`.

Hôn lễ phải có:

1. Hai người cùng quyết định quy mô, ngân sách, ngày, địa điểm, khách mời và nghi lễ.
2. Nhẫn/trang sức, thiệp mời, trang phục, tiệc, ảnh/video, âm nhạc, di chuyển và chỗ ở là các lựa chọn có đánh đổi.
3. Gia đình hai bên, bạn bè, người yêu cũ, đồng nghiệp và khách mời là NPC có lịch, ngân sách, quan hệ và ký ức riêng.
4. Đặt cọc, hợp đồng, hủy/hoãn, thời tiết, trễ giờ, thiếu khách, sự cố nhà cung cấp và xung đột gia đình có thể xảy ra nhưng phải có tín hiệu, lựa chọn ứng phó và hệ quả hợp lý.
5. Đăng ký kết hôn pháp lý tách khỏi tiệc cưới/hôn lễ biểu tượng.
6. Đêm động phòng không phải nghĩa vụ và không tự động đồng nghĩa have sex. Mệt, say, đau, chưa sẵn sàng hoặc chỉ muốn ngủ/ôm/trò chuyện đều là lựa chọn hợp lệ.
7. Điểm quan hệ/chỉ số cộng ít theo ngữ cảnh: thường `+0–2`, tốt `+2–4`, bước ngoặt hiếm `+5–8`; không cộng hàng loạt chỉ vì chi nhiều tiền.

### 0.2. Đồng thuận và an toàn nội dung 18+

- Chỉ mở cảnh thân mật/have sex khi **mọi nhân vật tham gia đều từ 18 tuổi**, pack 18+ đã opt-in và mức thoại cho phép.
- Đồng thuận phải rõ ràng, tỉnh táo, tự nguyện, cụ thể theo hoạt động và có thể rút lại bất cứ lúc nào.
- Say xỉn nặng, bất tỉnh, bị đe dọa, bị kiểm soát, sợ hãi, chênh lệch quyền lực bị lợi dụng, đang khủng hoảng hoặc không đủ khả năng quyết định thì không có đồng thuận hợp lệ.
- Kết hôn, đã từng have sex, đang hẹn hò, mặc đồ gợi cảm, nhận quà hoặc vào phòng riêng **không** tự động là đồng thuận.
- Cảnh dùng fade-to-black: trước cảnh là đối thoại, ranh giới, riêng tư, tránh thai/an toàn; sau cảnh là aftercare, cảm xúc, ký ức và hệ quả. Không hiển thị/mô tả hành vi tình dục explicit trên avatar/model.
- Từ chối/hoãn/dừng không bị game phạt bằng cơ chế ép buộc. Phản ứng tôn trọng có thể tăng trust/respect ít; ép buộc, chuốc say, tháo bao cao su không đồng thuận, nói dối tránh thai, quay/chụp lén, tống tiền ảnh riêng tư phải có hậu quả quan hệ, danh tiếng, pháp lý và an toàn.
- Mọi giới tính/xu hướng dùng cùng hệ thống. Văn hóa/gia đình có thể tạo áp lực, nhưng game không mặc định kỳ thị và luôn có lựa chọn an toàn/tôn trọng.

### 0.3. Thông tin đồng ý làm quen/quan hệ phải đọc được nhưng không lộ toàn bộ máy móc

Người chơi cần biết đối tượng có xu hướng đồng ý làm quen, hẹn hò, chính thức, cầu hôn hoặc thân mật hay không qua thông tin trong thế giới game, không qua một thanh “xác suất thắng” khô cứng.

Mỗi NPC có các lớp thông tin:

| Lớp | Người chơi thấy | Cách mở |
|---|---|---|
| Ấn tượng ban đầu | Avatar, tuổi trưởng thành, nơi sống, nghề/học, phong cách, trạng thái quan hệ công khai, vài sở thích | Hồ sơ/gặp gỡ |
| Tín hiệu quan sát | Chủ động nhắn lại, hỏi tiếp, nhớ chi tiết, đồng ý gặp nơi công cộng, giữ khoảng cách, trả lời ngắn, ghosting | Đối thoại/hẹn |
| Thông tin khám phá | Mục tiêu quan hệ, độc quyền/mở, muốn/không muốn con, quan điểm tiền/hôn nhân, ranh giới, lịch bận | Trò chuyện nhiều lượt, bạn chung, gia đình |
| Thông tin riêng tư | Nỗi sợ cam kết, quá khứ, sức khỏe, tài chính, mong muốn thân mật | Chỉ khi đủ tin tưởng và NPC tự chia sẻ |
| Tín hiệu đỏ | Đang có bạn đời độc quyền, mới chia tay, không muốn hẹn hò, không thoải mái, ranh giới rõ | Phải hiện đủ sớm để người chơi không bị “bẫy” vô cớ |

UI dùng nhãn định tính như `Chưa rõ`, `Có thiện cảm`, `Muốn tìm hiểu`, `Cần chậm lại`, `Không muốn tiếp tục`, kèm bằng chứng gần nhất. Không hiện trọng số ẩn đầy đủ; nhưng kết quả lớn như từ chối cầu hôn, hủy cưới hoặc từ chối thân mật phải có tín hiệu/lý do đủ hiểu.

### 0.4. Giới hạn tương tác NPC theo ngày

- Quota làm quen giữ chuẩn hiện hành: **10 lượt random ngoài đời/ngày game** và **20 lượt app/ngày game dùng chung**; không dùng quota năm.
- Ngoài quota làm quen, mỗi ngày có ngân sách thời gian/năng lượng cho tương tác sâu: nhắn tin dài, hẹn, gặp gia đình, thử đồ, xem địa điểm, làm việc với nhà cung cấp, thủ tục pháp lý.
- Hành động nhỏ như trả lời một tin nhắn không trừ quota làm quen; nhưng spam nhắn, tặng quà liên tục hoặc gọi nhiều lần trong ngày giảm hiệu quả và có thể làm NPC khó chịu.
- NPC có lịch làm việc/học, ngủ, gia đình, sức khỏe và thời gian riêng. Không phải NPC nào cũng trả lời ngay.
- Chuẩn bị cưới dùng lịch ngày/tuần: mỗi ngày chỉ làm được một số việc lớn; việc gấp gần ngày cưới tốn tiền/năng lượng hoặc giảm chất lượng.
- Save/reload không reroll RSVP, nhà cung cấp, thời tiết, kết quả cầu hôn, đồng thuận, mang thai hoặc sự cố; revert tạo nhánh timeline riêng.

---

## 1. Điều kiện mở hôn lễ

### 1.1. Trạng thái quan hệ

Hôn lễ mở sau một trong các trạng thái:

- Đã đính hôn sau cầu hôn được chấp nhận.
- Hai bên cùng chọn tổ chức lễ cam kết/hôn lễ biểu tượng dù chưa đăng ký pháp lý.
- Đã đăng ký kết hôn trước và muốn tổ chức tiệc/lễ sau.
- Gia đình/văn hóa yêu cầu lễ hỏi, lễ ăn hỏi, lễ vu quy/thành hôn hoặc nghi lễ tương đương trước/sau đăng ký.

Không khóa cứng bằng một ngưỡng điểm duy nhất. Điều kiện gợi ý gồm:

- Cả hai đủ tuổi kết hôn theo luật mô phỏng nơi đăng ký; nếu chưa đủ, chỉ có thể đính hôn dài hạn hoặc hoãn, không lách luật.
- Không đang kết hôn hợp pháp với người khác nếu luật/quan hệ yêu cầu độc quyền pháp lý.
- Đã bàn ít nhất một phần về tiền, nơi ở, con cái, gia đình hai bên, độc quyền/mở và kế hoạch sau cưới.
- Có ngân sách tối thiểu cho phương án đã chọn hoặc chấp nhận vay/gia đình hỗ trợ/thu nhỏ quy mô.
- NPC có quyền từ chối, hoãn, đổi quy mô, yêu cầu đăng ký trước/sau, yêu cầu thỏa thuận tài sản hoặc hủy đính hôn.

### 1.2. Cầu hôn và nhẫn cầu hôn

Cầu hôn là cảnh tương tác nhiều lượt, không chỉ kiểm tra điểm:

1. Chọn thời điểm/địa điểm: riêng tư, nơi kỷ niệm, du lịch, nhà hàng, trước gia đình/bạn bè, sự kiện công khai.
2. Chọn cách chuẩn bị: nhẫn, không nhẫn, vật kỷ niệm, lời cầu hôn viết sẵn, nhờ bạn bè/gia đình hỗ trợ.
3. Đọc tín hiệu sẵn sàng: đã bàn tương lai, thái độ với hôn nhân, áp lực gia đình, tài chính, con cái, nơi sống.
4. NPC phản ứng theo tính cách: đồng ý, đồng ý nhưng muốn hoãn ngày cưới, cần thời gian, từ chối vì chưa sẵn sàng, từ chối vì không muốn kết hôn, chia tay nếu bị ép trước đám đông.
5. Sau đồng ý mới mở dự án hôn lễ; sau từ chối có nhánh tôn trọng/chờ đợi/chia tay/cầu hôn lại sau thay đổi thật, không spam mỗi ngày.

Nhẫn cầu hôn lấy từ Shopping/trang sức thật hoặc vật phẩm gia truyền:

- Chất liệu: vàng, bạch kim, bạc, titan, đá quý/kim cương/lab-grown, ngọc, vật liệu bền vững.
- Kiểu: solitaire, halo, three-stone, vintage, minimalist, nhẫn trơn, nhẫn đôi, không đá.
- Size ngón tay có thể sai; có lựa chọn đo trước, hỏi bạn thân, ước lượng, đổi size sau.
- Giá, bảo hành, giấy chứng nhận, bảo hiểm, khắc chữ, hộp nhẫn và thời gian chế tác/giao hàng.
- NPC có gu riêng: thích đơn giản, thích đá lớn, không thích kim cương, dị ứng kim loại, muốn tự chọn, coi trọng ý nghĩa hơn giá.
- Nhẫn đắt không mua được đồng ý. Vay nợ quá sức để mua nhẫn có thể làm NPC lo lắng hoặc giảm trust nếu trái thỏa thuận tài chính.

---

## 2. Dự án chuẩn bị hôn lễ

### 2.1. Màn hình dự án cưới

Khi đính hôn, mở mục `Hôn lễ` trong Quan hệ/Gia đình và app Lịch/Điện thoại:

- Ngày cưới dự kiến, địa điểm, quy mô, ngân sách tổng/đã chi/còn lại.
- Checklist theo mốc: 12–6 tháng, 6–3 tháng, 3–1 tháng, 1 tháng, 1 tuần, ngày cưới, sau cưới.
- Khách mời/RSVP, nhà cung cấp, đặt cọc, hạn thanh toán, giấy tờ, trang phục, nhẫn, thiệp, tiệc, ảnh/video, trăng mật.
- Cảnh báo: quá ngân sách, trùng lịch NPC quan trọng, giấy tờ chưa đủ, nhà cung cấp chưa xác nhận, khách chưa RSVP, thời tiết xấu, gia đình xung đột.
- Mỗi việc có thời lượng game, chi phí, người phụ trách, lựa chọn tự làm/thuê ngoài/nhờ gia đình và hệ quả nếu bỏ qua.

Không bắt người chơi bấm hàng chục việc vụn mỗi ngày. Việc nhỏ có thể gộp thành quyết định theo tuần; việc lớn như chọn địa điểm, thử váy/vest, gặp gia đình, ký hợp đồng, đăng ký kết hôn phải là cảnh tương tác.

### 2.2. Quy mô và phong cách

Các gói quy mô:

| Quy mô | Khách gợi ý | Đặc điểm gameplay |
|---|---:|---|
| Chỉ đăng ký | 0–4 | Nhanh, ít chi phí, gia đình có thể buồn nếu kỳ vọng tiệc |
| Thân mật | 10–30 | Nhà hàng, sân vườn, nhà riêng; ít nhà cung cấp |
| Trung bình | 50–150 | Nhà hàng/khách sạn, thiệp, tiệc, ảnh/video, MC/nhạc |
| Lớn | 200–500 | Nhiều bàn, điều phối, an ninh, bãi xe, khách sạn cho khách xa |
| Xa xỉ/điểm đến | 30–300 | Resort/nước ngoài, visa/vé/lưu trú, chi phí và rủi ro cao |

Phong cách: truyền thống Việt Nam, hiện đại tối giản, cổ điển, sân vườn, biển, khách sạn sang trọng, nhà thờ/tôn giáo, văn hóa hai nước, vintage, boho, luxury, tự làm DIY.

Phong cách ảnh hưởng trang phục, thiệp, hoa, âm nhạc, món ăn, ảnh, kỳ vọng gia đình và chi phí; không chỉ đổi màu nền.

### 2.3. Ngày cưới, mùa và thời tiết

- Chọn ngày theo lịch game, ngày nghỉ/lễ, lịch làm việc của hai người và khách quan trọng.
- Mùa cưới/giá địa điểm biến động; ngày đẹp theo quan niệm gia đình có thể đắt và khó đặt.
- Thời tiết theo thành phố/mùa: nắng, mưa, nóng, lạnh, bão; địa điểm ngoài trời cần phương án dự phòng.
- Đổi ngày sau khi gửi thiệp có chi phí thông báo lại, mất cọc, khách không đến được và xung đột gia đình.
- Đồng hồ header vẫn gọn; lịch cưới hiện trong popover/app Lịch, không làm header rối.

---

## 3. Nhẫn cưới và trang sức hôn lễ

### 3.1. Bộ trang sức cần chuẩn bị

Tùy văn hóa/giới tính/ngân sách, checklist có thể gồm:

- Nhẫn cầu hôn.
- Cặp nhẫn cưới/band cho hai người.
- Bông tai, dây chuyền, vòng tay, trâm cài, khuy măng sét, đồng hồ, trang sức gia truyền.
- Vàng cưới/quà cưới từ gia đình nếu phù hợp văn hóa và hai bên đồng thuận.
- Hộp nhẫn, khay lễ, người giữ nhẫn, khắc tên/ngày, bảo hiểm và giấy chứng nhận.

Không mặc định cô dâu phải đeo nhiều trang sức hoặc chú rể phải mua mọi thứ. Hai NPC/người chơi thỏa thuận chia chi phí, dùng đồ gia truyền, thuê, mượn, mua cũ hoặc bỏ qua.

### 3.2. Mua sắm và thử trang sức

Luồng tương tác:

1. Xem gu của bạn đời qua trò chuyện, hồ sơ, bạn thân, lần đi Shopping trước.
2. Lọc Shopping theo loại, chất liệu, giá, size, thương hiệu/dòng thật, thời gian giao.
3. Thử tại cửa hàng: avatar đeo nhẫn/trang sức, so sánh tối đa 3 mẫu, hỏi nhân viên về bảo hành/chứng nhận.
4. Chọn khắc chữ, hộp, gói quà, bảo hiểm, trả góp hoặc thanh toán một lần.
5. Giao hàng/chế tác theo ngày; trễ hàng gần ngày cưới tạo sự cố và lựa chọn mượn/thay thế.
6. Sau cưới, trang sức thành tài sản cá nhân/chung theo nguồn tiền/thỏa thuận; có thể đeo hằng ngày, cất két, bảo hiểm, mất/trộm/hỏng, sửa, bán, tặng, để thừa kế.

Giá phải lấy từ catalog Shopping/nguồn thực tế đã chuẩn hóa; nếu giá snapshot cũ, UI ghi “giá tham khảo” và ngày kiểm tra. Không tự đặt tên hãng/dòng hoặc giá live giả.

### 3.3. Hệ quả xã hội/tài chính

- Trang sức phù hợp gu/ngân sách tăng hài lòng ít; khoe khoang quá mức có thể gây áp lực/ghen tị/tranh cãi.
- Gia đình tặng vàng/trang sức có thể kèm kỳ vọng, tranh chấp sở hữu hoặc yêu cầu giữ làm của hồi môn.
- Mua bằng nợ xấu ảnh hưởng dòng tiền sau cưới, khả năng mua nhà/sinh con và stress.
- Mất nhẫn sau cưới là storylet: tìm lại, mua thay thế, thú nhận/giấu, ý nghĩa tình cảm khác nhau theo NPC.

---

## 4. Thiệp mời, khách mời và RSVP

### 4.1. Danh sách khách

Nguồn khách:

- Gia đình hai bên, họ hàng, bạn thân, bạn học, đồng nghiệp, cấp trên, hàng xóm, bạn đời cũ nếu còn quan hệ, con riêng, người chăm sóc, khách danh dự.
- Mỗi khách có quan hệ với cô dâu/chú rể, tuổi, nơi sống, khả năng đi lại, ngân sách quà, lịch bận, sức khỏe, chế độ ăn, nhu cầu hỗ trợ, mâu thuẫn với khách khác.
- Giới hạn sức chứa địa điểm và ngân sách theo đầu khách buộc người chơi cắt danh sách hoặc tăng quy mô.
- Gia đình có thể yêu cầu mời thêm họ hàng/đối tác; từ chối có hệ quả quan hệ/danh tiếng.

### 4.2. Thiết kế và gửi thiệp

Lựa chọn thiệp:

- Thiệp giấy truyền thống, thiệp hiện đại, thiệp điện tử, website cưới, video mời, thiệp song ngữ, thiệp có QR RSVP/bản đồ.
- Nội dung: tên hai người/gia đình, ngày giờ, địa điểm, dress code, lịch trình, hạn RSVP, thông tin gửi xe/khách sạn, yêu cầu không trẻ em/plus-one nếu có, tài khoản mừng cưới nếu văn hóa phù hợp.
- Chi phí in, giấy, phong bì, giao tận tay, gửi bưu điện, chụp ảnh cưới in thiệp.
- Gửi quá muộn giảm RSVP; sai tên/ngày/địa chỉ tạo sự cố phải sửa và xin lỗi.
- Thiệp điện tử qua điện thoại/mạng xã hội có trạng thái đã gửi/đã xem/đã trả lời; khách lớn tuổi có thể cần gọi điện/xác nhận qua gia đình.

### 4.3. RSVP và sơ đồ bàn

- Khách trả lời: đi, không đi, chưa chắc, đi cùng người thương/con, ăn chay/dị ứng, cần xe/khách sạn, đến muộn, chỉ dự lễ/không dự tiệc.
- Nhắc RSVP có giới hạn; nhắc quá nhiều làm khách khó chịu.
- Sơ đồ bàn theo gia đình, bạn bè, đồng nghiệp, ngôn ngữ, mâu thuẫn, người yêu cũ, trẻ em, khách VIP, nhu cầu tiếp cận.
- Khách không báo mà đến, khách báo đi nhưng vắng, khách dẫn thêm người tạo chi phí/sự cố ngày cưới.
- Quà cưới/tiền mừng phụ thuộc quan hệ, thu nhập, văn hóa, quy mô tiệc; không biến thành máy in tiền. Chi phí tiệc thường không tự hoàn vốn ở độ khó Thường/Khó/Sinh tồn.

---

## 5. Địa điểm, nghi lễ và nhà cung cấp

### 5.1. Địa điểm

Loại địa điểm:

- UBND/cơ quan đăng ký, nhà riêng, nhà hàng tiệc cưới, khách sạn, resort, sân vườn, bãi biển, nhà thờ/đền/chùa/nơi thờ tự, trang trại, bảo tàng, du thuyền, nước ngoài.
- Mỗi địa điểm có sức chứa, giá thuê, cọc, giờ giới hạn, âm thanh, bãi xe, phòng thay đồ, phương án mưa, chính sách hủy, khoảng cách, khả năng tiếp cận.
- Xem địa điểm là cảnh tương tác: đi cùng bạn đời/gia đình, hỏi giá, thương lượng, kiểm tra bếp/âm thanh/ánh sáng, đặt cọc.
- Địa điểm rẻ nhưng xa, ít chỗ đậu xe, âm thanh kém hoặc nhân viên thiếu kinh nghiệm có đánh đổi thật.

### 5.2. Nghi lễ

Nghi lễ tách thành các phần có thể bật/tắt theo văn hóa/tôn giáo/luật:

- Lễ dạm ngõ/ăn hỏi, lễ nạp tài nếu phù hợp, rước dâu/đón dâu, lễ gia tiên, lễ nhà thờ/tôn giáo, lễ dân sự, trao nhẫn, đọc lời thề, ký giấy, cắt bánh, rót rượu/champagne, first dance, tung hoa, chụp ảnh gia đình.
- Người chủ trì: cán bộ đăng ký, mục sư/linh mục/sư thầy/người chủ lễ, MC, bạn thân, người lớn trong gia đình.
- Lời thề có mẫu và lựa chọn tự viết; NPC phản ứng theo tính cách/ký ức, không cộng điểm lớn chỉ vì chọn câu “ngọt nhất”.
- Nghi lễ truyền thống phải tôn trọng, không caricature; nếu hai văn hóa khác nhau, có cảnh thương lượng để kết hợp hoặc làm hai lễ.

### 5.3. Nhà cung cấp

Danh mục nhà cung cấp:

- Địa điểm/tiệc, trang trí/hoa, chụp ảnh, quay video, makeup/tóc, trang phục, nhẫn/trang sức, thiệp/in ấn, MC/DJ/ban nhạc, bánh cưới, xe cưới, khách sạn, an ninh, điều phối cưới, phiên dịch, chăm trẻ, thuê thiết bị.

Mỗi nhà cung cấp có:

- Giá gói, cọc, hạn thanh toán, đánh giá, phong cách, lịch trống, điều khoản hủy/đổi ngày, chất lượng thật ẩn một phần, rủi ro trễ/hủy.
- Thương lượng, xem portfolio, thử món, thử makeup, fitting trang phục, họp timeline.
- Tự làm/nhờ bạn bè rẻ hơn nhưng tốn thời gian/năng lượng và rủi ro chất lượng.
- Hợp đồng rõ ràng giảm rủi ro; trả tiền mặt không giấy tờ rẻ hơn nhưng dễ mất cọc/tranh chấp.

Không cần mô phỏng từng nhà cung cấp như một nghề sâu, nhưng lựa chọn phải ảnh hưởng chi phí, chất lượng ảnh/tiệc/âm nhạc, sự cố và ký ức.

---

## 6. Trang phục và tạo hình ngày cưới

- Trang phục hai người: váy cưới, áo dài, vest/tuxedo, hanbok/kimono/sari/trang phục văn hóa, suit nữ, váy ngắn, trang phục phi giới tính, đồ thuê/mua/may đo.
- Mỗi mẫu thời trang avatar phải khác nhau rõ: silhouette, màu, chất liệu, cổ áo, tay áo, họa tiết, phụ kiện, giày, túi, tóc/makeup; không dùng một mẫu đổi màu rồi gọi là nhiều mẫu.
- Fitting theo số đo, cân nặng/sức khỏe/mang thai, thời gian may/sửa, tiền cọc, giày dự phòng, đồ thay sau lễ.
- Phù dâu/phù rể có dress code; bắt họ chi quá nhiều gây phản ứng.
- Avatar ngày cưới dùng cùng gene/seed, đẹp/sắc nét/sành điệu, đúng tuổi; trẻ em dự cưới mặc đồ phù hợp tuổi.
- Ảnh cưới trước/sau lễ: studio, ngoại cảnh, gia đình, bạn bè; chọn ảnh in thiệp/album/mạng xã hội, quyền riêng tư và retouch.

---

## 7. Tiệc cưới, ăn uống và giải trí

### 7.1. Thực đơn

- Set menu, buffet, tiệc gia đình, fine dining, BBQ, hải sản, chay, halal/kosher, món hai văn hóa, đồ ăn trẻ em, dị ứng.
- Thử món trước cưới; số bàn/món theo RSVP; chi phí theo khách, phí mở rượu, bánh cưới, đồ uống, nhân viên phục vụ.
- Rượu/bia/champagne có giới hạn tuổi và an toàn; khách say, lái xe sau tiệc, gây gổ, nôn, mất đồ là sự cố có lựa chọn xử lý.
- Thức ăn thừa có thể đóng gói/từ thiện/bỏ đi; thiếu món do khách đến thêm làm giảm hài lòng.

### 7.2. Chương trình

Timeline ngày cưới gợi ý:

1. Chuẩn bị/makeup/thay đồ.
2. Đón khách, chụp ảnh, lễ chính.
3. Trao nhẫn/lời thề/ký giấy nếu cùng ngày.
4. Khai tiệc, phát biểu gia đình/bạn thân.
5. Cắt bánh, first dance, trò chơi, tung hoa, biểu diễn.
6. Chụp ảnh bàn, cảm ơn khách, tiễn khách.
7. After-party hoặc về phòng nghỉ/trăng mật.

Người chơi chọn ưu tiên: ít nghi thức, nhiều thời gian với khách, tiệc hoành tráng, riêng tư, tiết kiệm, truyền thống. Mỗi lựa chọn tốn thời gian/năng lượng và ảnh hưởng khách/gia đình.

### 7.3. Sự cố ngày cưới

Sự cố chỉ xuất hiện khi có nguyên nhân/tín hiệu, ví dụ:

- Mưa, kẹt xe, mất điện, âm thanh hỏng, MC trễ, thợ ảnh quên thẻ nhớ, váy rách, nhẫn để quên, khách say, người yêu cũ xuất hiện, gia đình tranh cãi, trẻ em khóc, bánh đổ, xe cưới hỏng.
- Người chơi chọn xử lý bình tĩnh, nhờ phù dâu/phù rể, đổi timeline, chi tiền gấp, bỏ qua, đối chất.
- Kết quả ảnh hưởng ký ức, quan hệ gia đình, danh tiếng, chi phí; không phá hỏng hôn nhân chỉ vì một sự cố nhỏ nếu hai người xử lý tốt.

---

## 8. Ngân sách, quà cưới và tài chính sau cưới

### 8.1. Mô hình ngân sách

Ngân sách gồm:

- Nhẫn/trang sức, trang phục/makeup, địa điểm/tiệc, thiệp, ảnh/video, hoa/trang trí, âm nhạc/MC, bánh, xe, khách sạn, giấy tờ, trăng mật, dự phòng 5–15%.
- Nguồn tiền: tiết kiệm hai người, gia đình hỗ trợ, quà cưới dự kiến, vay ngân hàng/thẻ tín dụng, bán tài sản, trả góp nhà cung cấp.
- Đặt cọc và hạn thanh toán theo ngày; bỏ lỡ hạn có thể mất lịch nhà cung cấp.
- Vượt ngân sách kích hoạt cảnh bàn lại: cắt khách, đổi địa điểm, giảm trang sức/ảnh/tiệc, hoãn cưới, vay thêm, gia đình hỗ trợ kèm điều kiện.

Công thức cân bằng gợi ý:

```text
wedding_cost = fixed_cost
             + guest_count * cost_per_guest
             + venue_tier + vendor_quality + outfit_jewelry
             + travel_lodging + legal_fees + contingency

net_cost = wedding_cost - family_support - actual_gifts
```

- `actual_gifts` chỉ tính sau cưới, không được dùng để “farm” ngân sách trước cưới một cách chắc chắn.
- Ở độ khó Thường, tiệc trung bình không nên tự sinh lời lớn; Khó/Sinh tồn thường lỗ nếu tổ chức vượt thu nhập.
- Gia đình giàu có thể tài trợ nhưng kèm kỳ vọng khách mời/nghi lễ; gia đình nghèo hỗ trợ ít hoặc cần đôi trẻ tự lo, đúng di truyền tầng lớp.

### 8.2. Quà cưới và tiền mừng

- Khách tặng tiền, vàng/trang sức, đồ gia dụng, chuyến đi, quà cá nhân hoặc không tặng.
- Ghi sổ quà: người tặng, giá trị, lời chúc, nghĩa vụ đáp lễ tương lai.
- Tranh chấp quà cưới giữa hai gia đình/đôi vợ chồng nếu không thỏa thuận trước.
- Quà đắt từ người yêu cũ/đồng nghiệp/cấp trên có thể tạo ghen tuông, nghi ngờ hoặc nghĩa vụ xã hội.

### 8.3. Tài sản và nợ sau cưới

- Thỏa thuận trước cưới: tài sản riêng/chung, nợ cũ, quỹ gia đình, tài khoản chung, chi tiêu lớn, hỗ trợ cha mẹ, kế hoạch mua nhà/con cái.
- Nhẫn/trang sức, nhà, xe, tài khoản, doanh nghiệp và nợ ghi rõ nguồn tiền/thời điểm mua/chế độ sở hữu.
- Cưới không tự xóa nợ, không tự tăng thu nhập, không khóa hạnh phúc.

---

## 9. Gia đình hai bên và văn hóa

- Gặp gia đình trước cưới: ra mắt, ăn cơm, bàn ngày cưới, sính lễ/quà, nơi ở sau cưới, con cái, tôn giáo, họ của con, chăm cha mẹ già.
- Gia đình có thể ủng hộ, trung lập, phản đối vì tuổi/tiền/nghề/quốc tịch/tôn giáo/xu hướng/giới tính/quá khứ; phản đối không tự động chặn người lớn kết hôn nhưng tạo chi phí quan hệ.
- Sính lễ/quà cưới chỉ là lựa chọn văn hóa có thỏa thuận, không biến thành “mua cô dâu/chú rể” và không ép buộc.
- Hai gia đình khác ngôn ngữ/quốc gia cần phiên dịch, visa, vé, khách sạn, múi giờ, giấy tờ.
- Con riêng, cha mẹ ly hôn, người yêu cũ, bạn đời đã mất, gia đình tái cấu trúc cần sắp xếp chỗ ngồi/vai trò nhạy cảm.
- Sau cưới, quan hệ với gia đình hai bên tiếp tục: thăm hỏi, lễ Tết/sinh nhật, hỗ trợ tiền, chăm cháu, can thiệp đời sống vợ chồng.

---

## 10. Đăng ký kết hôn và giấy tờ

Đăng ký pháp lý là thủ tục tương tác câu hỏi–lựa chọn, tách khỏi tiệc:

1. Kiểm tra tuổi, tình trạng hôn nhân, giấy tờ tùy thân, hộ khẩu/cư trú, giấy xác nhận độc thân nếu luật mô phỏng yêu cầu.
2. Khác quốc tịch: hộ chiếu, visa, giấy tờ lãnh sự, dịch thuật/công chứng, phỏng vấn, thời gian chờ.
3. Chọn nơi đăng ký, ngày hẹn, lệ phí, người làm chứng nếu cần.
4. Thỏa thuận tài sản tiền hôn nhân, đổi họ, quyền thừa kế, bảo hiểm, người thụ hưởng, quyền y tế.
5. Nhận giấy chứng nhận; cập nhật giấy tờ, ngân hàng, bảo hiểm, thuế, visa/bảo lãnh, gia phả.
6. Nếu luật nơi sống không công nhận hôn nhân của cặp đôi, hiển thị rõ lựa chọn đăng ký nơi khác, sống chung, hôn lễ biểu tượng và giới hạn quyền pháp lý; không giả vờ đã có quyền không tồn tại.

Giấy tờ theo tuổi/quốc gia vẫn áp dụng: chưa đủ tuổi không đăng ký được; sơ sinh/trẻ em không có giấy tờ người lớn. Thủ tục có thể rớt/thiếu giấy, phải bổ sung, không thành công 100% chỉ vì bấm nút.

---

## 11. Trăng mật

- Lựa chọn: không đi, nghỉ ngắn trong nước, resort biển, thành phố, nước ngoài, về quê gia đình, du lịch mạo hiểm, staycation.
- Cần hộ chiếu/visa/vé/khách sạn/bảo hiểm nếu đi xa; chi phí và lịch nghỉ phép thật.
- Trăng mật là chuỗi cảnh: di chuyển, nhận phòng, ăn tối, tham quan, mệt/jet lag, mất hành lý, thời tiết, thân mật riêng tư, bàn kế hoạch con cái/tiền/nhà.
- Không đi trăng mật vì tiền/công việc/con nhỏ không bị phạt nặng nếu hai bên đồng thuận; kỳ vọng không được đáp ứng mới tạo xung đột.
- Ảnh trăng mật đăng mạng xã hội có lựa chọn riêng tư; khoe khoang ảnh hưởng danh tiếng/ghen tị.

---

## 12. Cảnh thân mật/have sex 18+

### 12.1. Bối cảnh mở cảnh

Cảnh thân mật có thể xuất hiện trong các bối cảnh người lớn đồng thuận:

- Đêm động phòng sau hôn lễ.
- Trăng mật/khách sạn/resort.
- Ở nhà sau hẹn hò, kỷ niệm, sinh nhật, làm hòa sau cãi nhau.
- Bạn đời sống chung/vợ chồng sau ngày làm việc, cuối tuần, sau khi con ngủ và có riêng tư.
- Casual/FWB/tình một đêm nếu thỏa thuận rõ.
- Quan hệ mở/polyamory theo thỏa thuận; ngoại tình bí mật có dấu vết/hậu quả riêng.
- Đang cố gắng có con, sau khám sinh sản, hoặc quyết định không con và dùng tránh thai.

Không mở cảnh khi một bên chưa đủ tuổi, đang say nặng, bệnh nặng, tang chế/khủng hoảng, bị ép, không riêng tư, đang chăm trẻ sơ sinh không hỗ trợ, hoặc NPC đặt ranh giới không thân mật.

### 12.2. Cấu trúc cảnh chuẩn

Mỗi cảnh gồm 4 pha:

1. **Dẫn cảnh:** địa điểm, thời gian, mood, mệt/stress, riêng tư, quan hệ hiện tại, ký ức gần nhất.
2. **Đối thoại và đồng thuận:** 3–5 lựa chọn khác sắc thái, ví dụ tiếp tục thân mật, chỉ ôm hôn/ngủ chung, trò chuyện, hoãn, dừng. NPC có thể chủ động, đồng ý, đặt giới hạn, đổi ý.
3. **An toàn và kế hoạch:** bao cao su, tránh thai đang dùng, không tránh thai, muốn có con, kiểm tra STI, riêng tư/điện thoại/khóa cửa. Lựa chọn phải qua đối thoại tự nhiên, không hiện bảng kỹ thuật khô cứng.
4. **Fade-to-black → aftercare:** chuyển cảnh ngắn, sau đó ôm/trò chuyện/uống nước/tắm/ngủ/nhắn tin sáng hôm sau/rời đi. Không mô tả hành vi explicit.

Người chơi có thể chọn không have sex mà vẫn có cảnh lãng mạn/thân mật cảm xúc. NPC tôn trọng lựa chọn nếu không bị thao túng; thất vọng nhẹ có thể xảy ra nhưng không biến thành ép buộc.

### 12.3. Đêm động phòng

Đêm động phòng là cảnh riêng sau hôn lễ, không sao chép cảnh have sex thông thường:

- Bối cảnh: phòng cưới/khách sạn/nhà mới, hoa/nến/quà, trang phục cưới, mệt sau tiệc, gia đình/khách còn ở gần, điện thoại chúc mừng, tiền mừng/sổ quà cần cất.
- Lựa chọn mở đầu: tắm/thay đồ, ăn nhẹ, đếm/cất quà, xem ảnh cưới, trò chuyện về ngày cưới, ôm nhau, ngủ ngay, thân mật nếu cả hai muốn.
- Kỳ vọng khác nhau: một bên muốn thân mật, bên kia mệt/đau/lo lắng/chưa sẵn sàng; cần đối thoại tôn trọng.
- Lần đầu thân mật, khác biệt kinh nghiệm, lo lắng, rượu tiệc, trang phục khó cởi, phòng không riêng tư là yếu tố ngữ cảnh; trình bày tinh tế, fade-to-black.
- Tránh thai/kế hoạch con phải rõ: chưa muốn con, muốn con ngay, để tự nhiên, đã dùng biện pháp dài hạn, cần mua bao cao su, hoãn vì chưa chuẩn bị.
- Aftercare sáng hôm sau: ăn sáng, cảm ơn khách, trả đồ thuê, thanh toán nhà cung cấp còn lại, về nhà gia đình, bắt đầu trăng mật hoặc đi làm.
- Không có “điểm đêm động phòng” lớn. Kết quả tốt thường `+2–4` intimacy/trust; bước ngoặt cảm xúc hiếm `+5–8`; tôn trọng khi hoãn có thể `+1–3` trust; ép buộc gây hậu quả nghiêm trọng.

### 12.4. Cảnh thân mật theo quan hệ

| Bối cảnh | Trọng tâm gameplay | Hệ quả riêng |
|---|---|---|
| Lần đầu với bạn tình mới | Đồng thuận, an toàn, riêng tư, kỳ vọng | Trust/intimacy, STI/mang thai nếu rủi ro, ghosting/nhắn lại |
| Hẹn hò chính thức | Gắn kết, ranh giới, tránh thai | Cam kết, ghen, kế hoạch tương lai |
| Sống chung/vợ chồng | Lịch trình, mệt, con cái, nhà ở | Hài lòng hôn nhân, stress, muốn con |
| Làm hòa sau cãi nhau | Xin lỗi thật hay né tránh vấn đề | Có thể gần lại hoặc vấn đề quay lại |
| Kỷ niệm/trăng mật | Lãng mạn, ký ức, ảnh riêng tư | Memory callback, danh tiếng nếu công khai |
| Casual/FWB | Thỏa thuận, an toàn, không độc quyền | Phát sinh tình cảm, ghen, STI |
| Ngoại tình | Bí mật, dấu vết, tội lỗi | Phát hiện, ly hôn, scandal, mang thai/xác định cha mẹ |
| Cố gắng có con | Thời điểm, sức khỏe, stress | Thai kỳ, khám sinh sản, áp lực |

### 12.5. Tránh thai, mang thai và STI

- Biện pháp: bao cao su, thuốc tránh thai, vòng/cấy/tiêm dài hạn, triệt sản, theo dõi chu kỳ, không tránh thai, đang cố gắng có con.
- Bao cao su giảm rủi ro mang thai và STI; biện pháp nội tiết/dài hạn không tự chống STI.
- Mua biện pháp qua Shopping/nhà thuốc/bệnh viện; thiếu tiền/không mang theo tạo lựa chọn hoãn, mua, đổi hoạt động hoặc chấp nhận rủi ro khi cả hai hiểu rõ.
- UI hiển thị khoảng rủi ro mô hình game trước lựa chọn không tránh thai/muốn con; không trình bày như tư vấn y tế cá nhân.
- Mang thai không xảy ra tức thì trong cảnh; chuyển sang dấu hiệu/thử thai/khám thai theo ngày/tuần game.
- STI có xét nghiệm, điều trị, thông báo bạn tình, kiêng quan hệ, chi phí và hậu quả trust nếu giấu bệnh.
- Giấu ý định sinh con, tháo bao cao su không đồng thuận, nói dối thuốc tránh thai là vi phạm đồng thuận nghiêm trọng.

### 12.6. Aftercare và ký ức

Aftercare là phần bắt buộc của cảnh, không cắt bỏ:

- Ôm, trò chuyện, uống nước/ăn nhẹ, tắm, ngủ chung, đưa về, nhắn tin sáng hôm sau, hỏi cảm xúc/ranh giới lần sau.
- Lạnh nhạt, bỏ đi ngay, không nhắn lại, chế giễu cơ thể/kinh nghiệm, chụp/quay lén gây giảm trust/intimacy và hậu quả pháp lý/danh tiếng.
- NPC nhớ lần đầu, đêm động phòng, kỷ niệm, lần bị từ chối tôn trọng, lần bị ép, aftercare tốt/xấu; callback xuất hiện trong cãi nhau, làm hòa, ly hôn, Life Recap ở mức riêng tư phù hợp.
- Ảnh/video thân mật chỉ khi mọi bên đồng thuận rõ; lưu trữ/chia sẻ/leak là hệ thống rủi ro riêng, không tự động tạo nội dung explicit.

### 12.7. Tần suất và chống farm

- Thân mật không phải nút farm hạnh phúc. Mỗi ngày/tuần có giới hạn năng lượng, lịch NPC, sức khỏe, stress, riêng tư và nhu cầu không gian.
- Lặp cùng hành động giảm điểm: `100% → 65% → 40% → 25% → 10–15%` theo chuẩn cân bằng điểm.
- Điểm thường `+0–2`, cảnh tốt/đúng ngữ cảnh `+2–4`, bước ngoặt hiếm `+5–8`; ngoại lệ hệ thống tối đa `+10`.
- NPC có thể từ chối vì mệt, đau, stress, đang giận, không muốn, cần thời gian riêng; từ chối không đồng nghĩa hết yêu.
- Save/reload không reroll đồng thuận, mang thai, STI, chất lượng cảnh hoặc phản ứng aftercare.

---

## 13. UI/UX và điện thoại

### 13.1. Màn hình hôn lễ

- Header đồng hồ gọn: icon buổi/thời tiết + giờ:phút + ngày ngắn; nhấn mở popover chi tiết. Không để giây chạy gây choáng.
- Mục Hôn lễ có tab: Tổng quan, Checklist, Ngân sách, Khách mời/RSVP, Nhà cung cấp, Trang phục/Trang sức, Giấy tờ, Ngày cưới, Trăng mật.
- Mỗi thẻ việc hiện hạn, chi phí, người phụ trách, trạng thái, lựa chọn chính và cảnh báo.
- Shopping deep-link tới nhẫn/trang sức/trang phục/giày/túi/thiệp/quà; mua xong quay lại checklist và cập nhật tài sản.
- Điện thoại nhận thông báo RSVP, nhà cung cấp, hạn thanh toán, gia đình, lịch thử đồ, giấy tờ; banner có trả lời nhanh nhưng không spam.
- Avatar hai người và khách quan trọng hiện trong thiệp, sơ đồ bàn, ảnh cưới, timeline; cùng gene/seed qua mọi màn hình.

### 13.2. Màn hình cảnh thân mật

- Chỉ hiện khi đủ tuổi/opt-in; có nút bỏ qua cảnh, giảm thoại 18+, tắt cảnh thân mật trong Cài đặt.
- Không dùng ảnh explicit; dùng bối cảnh phòng, ánh sáng, avatar mặc đồ phù hợp, đối thoại và fade-to-black.
- Lựa chọn rõ ràng: tiếp tục, chỉ ôm/ngủ chung, trò chuyện, hoãn, dừng. Không giấu lựa chọn từ chối.
- Sau cảnh hiện tối đa 3 thay đổi chính và lý do ngữ cảnh; không hiện bảng điểm dài.
- Riêng tư: cảnh thân mật không tự đăng lên mạng xã hội/timeline công khai; Life Recap chỉ ghi mốc quan hệ ở mức người chơi cho phép.

---

## 14. Dữ liệu và trạng thái

Schema gợi ý:

```ts
type WeddingPlan = {
  id: string;
  partnerIds: [string, string];
  status: "engaged" | "planning" | "registered" | "celebrated" | "postponed" | "cancelled";
  weddingDate?: GameDateTime;
  legalRegistration?: LegalMarriageRecord;
  scale: "registration_only" | "intimate" | "medium" | "large" | "destination";
  styleIds: string[];
  budget: Money;
  spent: Money;
  deposits: VendorDeposit[];
  guestIds: string[];
  rsvp: Record<string, RsvpRecord>;
  vendorBookings: VendorBooking[];
  checklist: WeddingTask[];
  jewelryItemIds: string[];
  outfitItemIds: string[];
  invitationDesignId?: string;
  honeymoonPlan?: HoneymoonPlan;
  memories: MemoryRef[];
};

type IntimacySceneState = {
  id: string;
  participantIds: string[];
  context: "wedding_night" | "honeymoon" | "dating" | "cohabiting" | "married" | "casual" | "fwb" | "affair" | "trying_for_baby";
  consent: Record<string, "yes" | "no" | "pause" | "boundaries">;
  contraception: string[];
  pregnancyIntent: "avoid" | "open" | "trying" | "undecided";
  privacyLevel: number;
  aftercareChoice?: string;
  outcomeSeed: string;
};
```

- Mọi vật phẩm nhẫn/trang sức/trang phục phải có `itemId` thật trong tài sản/Shopping, không chỉ là dòng chữ checklist.
- Khách mời và nhà cung cấp phải có lịch/trạng thái; không tạo khách vô danh chỉ để đủ số.
- Timeline ghi đính hôn, đăng ký, hôn lễ, trăng mật, sinh con; không ghi chi tiết thân mật riêng tư.
- Save cũ chưa có `WeddingPlan` phải migration an toàn: nếu đã cưới thì tạo hồ sơ hôn nhân tối thiểu, không mất bạn đời/con/tài sản.

---

## 15. Khối lượng nội dung tối thiểu

Để tránh cảm giác lặp, bản triển khai đầu tiên nên có:

- 12 phong cách hôn lễ, 8 quy mô/địa điểm chính, 40+ mẫu thiệp/layout, 30+ lựa chọn thực đơn/gói tiệc.
- Nhà cung cấp theo 12 nhóm, mỗi nhóm có nhiều gói chất lượng/giá/rủi ro; tên nhà cung cấp địa phương sinh theo thành phố, không copy thương hiệu thật nếu không có nguồn.
- 60+ storylet chuẩn bị cưới: gia đình, khách, nhà cung cấp, ngân sách, trang phục, nhẫn, thiệp, thời tiết, giấy tờ.
- 40+ cảnh ngày cưới/sự cố/phát biểu/lời thề.
- 60+ cảnh thân mật/aftercare theo bối cảnh, tính cách, quan hệ, tuổi trưởng thành, sức khỏe, con cái, trăng mật/đêm động phòng; không explicit.
- 30+ callback sau cưới: ảnh cưới, nhẫn mất, quà cưới, nợ cưới, gia đình can thiệp, kỷ niệm, trăng mật, con cái.

Số lượng không thay thế chất lượng: mỗi cảnh phải khớp trạng thái, có lựa chọn đánh đổi và ký ức/hệ quả.

---

## 16. Acceptance tests

### 16.1. Hôn lễ — WED

| ID | Kiểm chứng |
|---|---|
| WED-01 | Cầu hôn chỉ mở dự án hôn lễ sau khi NPC đồng ý; từ chối/hoãn không tự tạo ngày cưới. |
| WED-02 | Nhẫn cầu hôn lấy từ Shopping/tài sản thật, có chất liệu/size/giá/bảo hành; không nhẫn vẫn cầu hôn được. |
| WED-03 | NPC có gu trang sức riêng; nhẫn đắt nhưng sai gu/ngân sách không bảo đảm đồng ý. |
| WED-04 | Đính hôn mở checklist, ngân sách, khách mời, nhà cung cấp, giấy tờ, trang phục/trang sức và trăng mật. |
| WED-05 | Quy mô chỉ đăng ký/thân mật/trung bình/lớn/điểm đến có chi phí, khách và nhà cung cấp khác nhau. |
| WED-06 | Chọn ngày cưới xét lịch hai người, khách quan trọng, mùa, giá địa điểm và thời tiết dự báo. |
| WED-07 | Đổi/hoãn/hủy ngày cưới sau đặt cọc/gửi thiệp có chi phí và hệ quả quan hệ. |
| WED-08 | Cặp nhẫn cưới và trang sức khác mua/thuê/mượn/gia truyền được; sau cưới thành tài sản có bảo hiểm/mất/hỏng. |
| WED-09 | Thiệp giấy/điện tử/song ngữ/QR RSVP có chi phí, nội dung, trạng thái gửi/xem/trả lời. |
| WED-10 | Danh sách khách lấy từ gia đình/bạn bè/đồng nghiệp thật; sức chứa và ngân sách buộc cắt/tăng quy mô. |
| WED-11 | RSVP gồm đi/không đi/chưa chắc/plus-one/trẻ em/ăn kiêng/dị ứng/xe/khách sạn. |
| WED-12 | Sơ đồ bàn xét gia đình, bạn bè, đồng nghiệp, mâu thuẫn, người yêu cũ và nhu cầu tiếp cận. |
| WED-13 | Khách không RSVP mà đến, vắng mặt, dẫn thêm người tạo chi phí/sự cố hợp lý. |
| WED-14 | Địa điểm có sức chứa, cọc, giờ giới hạn, bãi xe, phòng thay đồ, phương án mưa và chính sách hủy. |
| WED-15 | Nghi lễ truyền thống/tôn giáo/dân sự/hai văn hóa bật/tắt được, không caricature. |
| WED-16 | Nhà cung cấp có giá, cọc, lịch trống, chất lượng, điều khoản hủy và rủi ro trễ/hủy. |
| WED-17 | Tự làm/nhờ bạn bè rẻ hơn nhưng tốn thời gian/năng lượng và rủi ro chất lượng. |
| WED-18 | Trang phục hai người khác mẫu rõ, fitting theo số đo/sức khỏe/mang thai, thuê/mua/may đo được. |
| WED-19 | Avatar ngày cưới cùng gene/seed, đẹp/sắc nét/sành điệu, trang sức/trang phục hiện đúng lựa chọn. |
| WED-20 | Thực đơn xét số khách, văn hóa, chay/halal/kosher/dị ứng/trẻ em và chi phí theo đầu khách. |
| WED-21 | Rượu/bia có giới hạn tuổi/an toàn; khách say/lái xe/gây gổ là sự cố có lựa chọn xử lý. |
| WED-22 | Timeline ngày cưới gồm chuẩn bị, lễ, trao nhẫn/lời thề, tiệc, phát biểu, cắt bánh, ảnh và tiễn khách. |
| WED-23 | Sự cố ngày cưới có nguyên nhân/tín hiệu, lựa chọn ứng phó và hệ quả; không random phá hôn nhân vô cớ. |
| WED-24 | Ngân sách gồm nhẫn/trang sức, trang phục, địa điểm/tiệc, thiệp, ảnh/video, hoa, nhạc, bánh, xe, giấy tờ, trăng mật, dự phòng. |
| WED-25 | Đặt cọc/hạn thanh toán theo ngày; quá hạn có thể mất lịch nhà cung cấp. |
| WED-26 | Vượt ngân sách mở cảnh cắt khách/đổi địa điểm/giảm hạng mục/hoãn/vay/gia đình hỗ trợ. |
| WED-27 | Quà cưới/tiền mừng tính sau cưới, ghi sổ quà và nghĩa vụ đáp lễ; tiệc không tự farm lời lớn. |
| WED-28 | Gia đình hỗ trợ có thể kèm kỳ vọng khách/nghi lễ; gia đình nghèo/giàu ảnh hưởng đúng tầng lớp. |
| WED-29 | Gặp gia đình bàn ngày cưới, sính lễ/quà, nơi ở, con cái, tôn giáo, chăm cha mẹ và họ của con. |
| WED-30 | Sính lễ/quà cưới là thỏa thuận văn hóa, không ép buộc và không biến thành mua bán người. |
| WED-31 | Khác quốc tịch/ngôn ngữ cần phiên dịch, visa/vé/khách sạn và giấy tờ lãnh sự nếu liên quan. |
| WED-32 | Đăng ký kết hôn tách khỏi tiệc; thiếu giấy/chưa đủ tuổi/đang kết hôn với người khác bị chặn đúng luật mô phỏng. |
| WED-33 | Thỏa thuận tài sản tiền hôn nhân, đổi họ, thừa kế, bảo hiểm và người thụ hưởng cập nhật sau đăng ký. |
| WED-34 | Nơi sống không công nhận hôn nhân thì hiển thị giới hạn quyền và lựa chọn đăng ký nơi khác/sống chung/biểu tượng. |
| WED-35 | Trăng mật cần tiền, nghỉ phép, hộ chiếu/visa/vé/khách sạn nếu đi xa; không đi vẫn hợp lệ nếu đồng thuận. |
| WED-36 | Sau cưới cập nhật quan hệ, gia phả, tài sản/nợ, bảo hiểm, ngân hàng, timeline và Life Recap. |
| WED-37 | Hủy đính hôn/hôn lễ xử lý cọc, nhẫn, quà, thiệp đã gửi, gia đình và danh tiếng. |
| WED-38 | NPC bạn đời có quyền đổi quy mô, hoãn, yêu cầu thỏa thuận tài sản, hủy hoặc chủ động chuẩn bị cưới. |
| WED-39 | Chuẩn bị cưới tiêu tốn thời gian/năng lượng theo ngày/tuần; không làm mọi việc lớn trong một ngày. |
| WED-40 | Điện thoại thông báo RSVP, nhà cung cấp, hạn thanh toán, gia đình và giấy tờ; không spam banner. |
| WED-41 | Shopping deep-link nhẫn/trang sức/trang phục/thiệp/quà và quay lại checklist sau mua. |
| WED-42 | Save/reload/revert giữ nguyên ngân sách, RSVP, nhà cung cấp, giấy tờ và kết quả sự cố; không reroll. |
| WED-43 | Save cũ đã cưới migration thành hồ sơ hôn nhân tối thiểu, không mất bạn đời/con/tài sản. |
| WED-44 | Điểm hôn lễ cộng ít theo ngữ cảnh; chi tiền lớn không tự cộng +20 hạnh phúc/trust. |
| WED-45 | Screenshot nghiệm thu: checklist, ngân sách, thiệp/RSVP, sơ đồ bàn, trang sức, trang phục, ngày cưới, đăng ký, trăng mật. |

### 16.2. Thân mật 18+ — INT

| ID | Kiểm chứng |
|---|---|
| INT-01 | Cảnh thân mật chỉ mở khi mọi bên từ 18 tuổi, opt-in 18+ và mức thoại cho phép. |
| INT-02 | Kết hôn/đã từng have sex/vào phòng riêng không tự động là đồng thuận. |
| INT-03 | Say nặng, bất tỉnh, bị ép, khủng hoảng, không riêng tư hoặc NPC đặt ranh giới thì không mở have sex. |
| INT-04 | Người chơi/NPC có lựa chọn tiếp tục, chỉ ôm/ngủ chung, trò chuyện, hoãn, dừng; từ chối được tôn trọng. |
| INT-05 | NPC có thể chủ động đề nghị, từ chối, đặt giới hạn, đổi ý hoặc dừng giữa chừng. |
| INT-06 | Trước fade-to-black có đối thoại đồng thuận, ranh giới, riêng tư và an toàn/tránh thai. |
| INT-07 | Không hiển thị/mô tả hành vi tình dục explicit trên avatar/model hoặc trong thoại. |
| INT-08 | Đêm động phòng là cảnh riêng: mệt sau tiệc, quà/thiệp, phòng cưới, kỳ vọng, lựa chọn ngủ/ôm/thân mật. |
| INT-09 | Không have sex trong đêm động phòng vẫn là kết quả hợp lệ; tôn trọng khi hoãn có thể tăng trust ít. |
| INT-10 | Trăng mật, kỷ niệm, làm hòa, sống chung, vợ chồng, casual/FWB, ngoại tình và cố gắng có con có bối cảnh riêng. |
| INT-11 | Bao cao su, tránh thai dài hạn, không tránh thai, muốn con và chưa quyết định có hệ quả khác nhau. |
| INT-12 | Thiếu biện pháp tránh thai tạo lựa chọn hoãn/mua/đổi hoạt động/chấp nhận rủi ro có đồng thuận. |
| INT-13 | Rủi ro mang thai hiển thị khoảng mô hình game trước lựa chọn; thai kỳ tiến triển theo ngày/tuần. |
| INT-14 | STI có xét nghiệm, điều trị, thông báo bạn tình, kiêng quan hệ và chi phí. |
| INT-15 | Giấu ý định sinh con/tháo bao cao su không đồng thuận/nói dối tránh thai là vi phạm nghiêm trọng. |
| INT-16 | Aftercare bắt buộc: ôm/trò chuyện/nước/tắm/ngủ/đưa về/nhắn sáng hôm sau hoặc rời đi có hệ quả. |
| INT-17 | Lạnh nhạt, bỏ đi, chế giễu, chụp/quay lén gây giảm trust và hậu quả pháp lý/danh tiếng. |
| INT-18 | Ảnh/video thân mật chỉ khi mọi bên đồng thuận; leak/chia sẻ là rủi ro riêng, không tạo nội dung explicit. |
| INT-19 | NPC nhớ đêm động phòng, lần đầu, kỷ niệm, aftercare tốt/xấu, lần bị ép/từ chối tôn trọng và callback sau này. |
| INT-20 | Tần suất thân mật bị giới hạn bởi lịch, năng lượng, sức khỏe, stress, riêng tư, con cái và nhu cầu không gian. |
| INT-21 | Lặp cảnh giảm điểm theo chuẩn 100% → 65% → 40% → 25% → 10–15%; không farm hạnh phúc. |
| INT-22 | Điểm cảnh thường +0–2, tốt +2–4, bước ngoặt hiếm +5–8; UI hiện tối đa 3 thay đổi và lý do. |
| INT-23 | Ngoại tình thân mật tạo dấu vết, ghen, phát hiện, mang thai/xác định cha mẹ và hậu quả hôn nhân. |
| INT-24 | Quan hệ mở/polyamory chỉ vi phạm khi vượt thỏa thuận, giấu giếm, không an toàn hoặc bỏ bê bạn đời. |
| INT-25 | Cố gắng có con có thời điểm, khám sinh sản, stress khi lâu chưa có, nhận nuôi/hỗ trợ sinh sản nếu mở. |
| INT-26 | Sau cảnh cập nhật mood, trust, intimacy, sức khỏe, ký ức, timeline riêng tư và kế hoạch thai kỳ nếu liên quan. |
| INT-27 | Cài đặt tắt/giảm thoại 18+ hoặc bỏ qua cảnh vẫn chơi được hôn nhân/gia đình đầy đủ. |
| INT-28 | Save/reload không reroll đồng thuận, mang thai, STI, chất lượng cảnh hoặc aftercare. |
| INT-29 | Screenshot nghiệm thu: dẫn cảnh đêm động phòng, lựa chọn đồng thuận/ranh giới, fade-to-black, aftercare/sáng hôm sau. |
| INT-30 | QA xác nhận không có nhân vật dưới 18, ép buộc được thưởng hoặc nội dung explicit trong cảnh. |

---

## 17. Thứ tự triển khai đề xuất

### Đợt 1 — Lõi chơi được

- Dự án hôn lễ: ngày, quy mô, ngân sách, checklist, khách/RSVP, nhẫn/trang sức, thiệp, địa điểm, đăng ký, ngày cưới, trăng mật.
- Cảnh đêm động phòng và thân mật fade-to-black với đồng thuận/tránh thai/aftercare.
- Điểm cộng ít, giới hạn tương tác ngày/tuần, save/reload không reroll.

### Đợt 2 — Độ sâu thực tế

- Nhà cung cấp, hợp đồng/cọc, sơ đồ bàn, thực đơn, trang phục/fitting, ảnh/video, gia đình hai bên, sự cố ngày cưới.
- Quà cưới/sổ quà, nợ cưới, tài sản chung/riêng, khác quốc tịch/tôn giáo/văn hóa.
- Cảnh thân mật theo bối cảnh: trăng mật, kỷ niệm, làm hòa, casual/FWB, ngoại tình, cố gắng có con.

### Đợt 3 — Callback dài hạn

- Kỷ niệm ngày cưới, xem lại ảnh/album, nhẫn mất/hỏng, nợ cưới, gia đình can thiệp, con cái hỏi về hôn lễ.
- Life Recap/gia phả hiển thị hôn lễ, trăng mật, sinh con và thế hệ tiếp theo.
- QA toàn bộ WED/INT trên desktop/mobile, save cũ, độ khó Sinh tồn và pack 18+ tắt.

---

## 18. Điều kiện coi là đạt

Chỉ coi hôn lễ/thân mật là hoàn thành khi người chơi lái được trọn luồng:

`đính hôn → mua nhẫn/trang sức → chọn ngày/địa điểm → gửi thiệp/RSVP → chuẩn bị trang phục/tiệc/nhà cung cấp → đăng ký kết hôn → ngày cưới → đêm động phòng → trăng mật/sáng hôm sau → cập nhật tài sản/gia phả/timeline`.

Nếu chỉ có nút “Cưới”, trừ tiền và cộng điểm, hoặc cảnh have sex chỉ là nút bấm không đồng thuận/ranh giới/tránh thai/aftercare, thì chưa đạt.
