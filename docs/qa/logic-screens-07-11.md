# Một Đời · Lifeline — Gameplay logic màn S07–S11

> Phạm vi: S07 Điện thoại lock/Home/dock/badge; S08 Notification/quick reply/Control Center;
> S09 Quan hệ + quota/danh bạ; S10 Hồ sơ NPC + Thân mật 18+; S11 Chat NPC.
> Trạng thái: đặc tả logic/nghiệm thu ưu tiên P0, **không phải bằng chứng runtime đã đạt**.
> Chuẩn thắng khi mâu thuẫn: tuổi/đồng thuận/agency > tính toàn vẹn graph/save > identity/riêng tư
> > thời gian/lịch sống thực tế > quota/chống farm > tiện ích UI.

## 1. Kết luận điều hành

Năm màn này không được là năm UI rời nhau. Chúng là năm cửa vào **cùng một graph quan hệ**:

`Person → Contact → Relationship → Thread/Message → Memory/Callback → IntimacyEvent/Hệ quả`

Mọi badge, notification, quick reply, hồ sơ, chat và danh bạ phải trỏ về cùng `person_id`,
`contact_id`, `relationship_id`, `thread_id` và `identity_id`. Nếu một NPC xuất hiện ở bất kỳ
màn nào, NPC đó phải tồn tại bền vững trong save; không có NPC tạm chỉ sống trong modal,
toast, notification hoặc pool random.

Ba lỗi phải đóng trước khi chấm bất kỳ màn nào trong nhóm trên 8,5:

1. **Mất NPC sau tình một đêm:** cả hai chấp thuận và người chơi chọn lưu danh bạ nhưng NPC
   không xuất hiện trong danh bạ/chat sau reload.
2. **Agency đồng tính chưa thành logic runtime:** quan hệ đồng tính phải dựa trên thông số
   xu hướng/hấp dẫn của từng nhân vật và quyết định đồng ý/hoãn/từ chối của đối phương;
   không mặc định mọi NPC chấp nhận, không suy diễn từ ngoại hình, nghề hay phong cách.
3. **Thời gian/quota chưa khóa vào hành động:** chat, hẹn, thân mật, notification và callback
   phải tốn thời lượng/năng lượng/lịch trống thật trong thang hybrid; nhảy ngày/tuần không
   được reset quota để farm người mới, điểm, tiền hoặc kết quả thân mật.

## 2. Mô hình dữ liệu một nguồn sự thật

### 2.1. Thực thể bắt buộc

| Thực thể | Khóa | Vai trò |
|---|---|---|
| `Person` | `person_id` | NPC/player bền vững: tuổi, nơi sống, nghề, gia đình, lịch sống, identity, xu hướng |
| `Contact` | `contact_id`, unique `(owner_id, person_id)` | Quyền liên lạc và nhóm danh bạ; không phải bản sao NPC |
| `Relationship` | `relationship_id`, unique cặp người theo nhánh save | Loại quan hệ, cam kết, thỏa thuận, lịch sử chuyển trạng thái |
| `Thread` | `thread_id`, unique theo cặp/kênh | Hội thoại; không tạo thread mới mỗi lần mở chat |
| `Message` | `message_id` | Tin nhắn, trạng thái gửi/đọc, thời gian game, nguồn callback |
| `Notification` | `notification_id` | Chỉ là con trỏ tới message/event/person, không chứa NPC độc lập |
| `Memory` | `memory_id` | Ký ức hai phía, callback, ranh giới, sự kiện quan trọng |
| `IntimacyEvent` | `intimacy_event_id` | Đồng thuận theo phạm vi, an toàn, aftercare, hệ quả, idempotency |
| `QuotaLedger` | `(owner_id, quota_kind, window_id)` | Lượt random/app/chat sâu theo ngày và trần tuần |
| `OrientationProfile` | `person_id` | Nhãn tự chọn, vector hấp dẫn lãng mạn/tình dục, mức công khai |

### 2.2. Bất biến graph

- Mọi `contact`, `relationship`, `thread`, `message`, `notification`, `memory`,
  `intimacy_event`, thai kỳ/STI/callback phải resolve được về `Person` thật.
- Một cặp owner/person chỉ có một contact active; lưu lại là upsert, không nhân đôi.
- Block/ghost/no-contact/ex/unmatch là **trạng thái**, không xóa person/contact/thread/memory.
- NPC từ chối cho liên lạc thì không tạo contact giả, không hiện nút chat như đã có số.
- Chọn không lưu danh bạ sau casual vẫn giữ person/history/hệ quả nội bộ, nhưng không báo
  “đã lưu” và không mở kênh liên lạc nếu NPC không đồng ý.
- Reload/revert/import/export giữ nguyên graph closure; import lỗi rollback toàn bộ.
- Identity khóa theo `person_id + identity_id + gene_id + seed`; avatar ở S07–S11 và mọi
  event phải cùng mặt. Ảnh archetype/photoreal chưa gắn identity không được gán cho NPC có tên.
- Orientation sinh ổn định theo `save_seed + person_id`; reload/revert/import không reroll
  xu hướng, chemistry outcome hoặc quyết định của NPC.

### 2.3. Bốn trục trạng thái quan hệ

Không dùng một enum duy nhất kiểu `single/dating/married` để suy ra mọi quyền hành động.

1. **Nhận biết/liên lạc:** stranger → seen → matched → contactable → contact_saved;
   nhánh phụ declined_contact, ghosted, blocked, no_contact.
2. **Loại quan hệ:** acquaintance, friend, talking, dating, partner, spouse, casual, FWB,
   ex, co_parent; casual/FWB có thể song song với thỏa thuận quan hệ chính.
3. **Đồng thuận thân mật:** unknown, interested, conditional, deferred, declined,
   withdrawn; xét riêng từng phạm vi và từng lần, không kế thừa vĩnh viễn.
4. **Hệ quả:** callback pending, pregnancy risk/pregnancy, STI exposure, jealousy risk,
   reputation/family visibility, debt/gift obligation, ceremony pending.

Chuyển trạng thái chỉ qua transaction có `revision`, `idempotency_key`, thời gian game và
lý do. UI chỉ báo thành công sau commit.

## 3. Logic thời gian, năng lượng và quota dùng chung

### 3.1. Thang hybrid

- **Scene:** chat trực tiếp, date, tỏ tình, thương lượng thân mật, aftercare chạy chậm theo
  phút/giờ game; người chơi đọc tín hiệu và NPC đáp theo lịch/mood.
- **Day:** ngày thường 60–120 giây thật, 1–3 beat quan trọng; routine học/làm/ngủ/chăm con
  tự chạy nhưng sinh ledger, tin nhắn, mệt mỏi và callback.
- **Week:** nhịp mặc định cho người trưởng thành, 5–8 phút thật/tuần, 3–7 quyết định;
  routine tự động 80–92% nhưng không tự quyết thay các mốc quan hệ quan trọng.
- **Month/Season:** lương, học kỳ, thai kỳ, sức khỏe, cam kết và quan hệ kết toán theo mốc.
- **Year/Chapter:** năm đầy đủ 1,5–3 giờ thật hoặc chương 25–45 phút/năm; vẫn dừng ở
  must-stop như sinh nhật, kỳ lương, thi, khám thai, sinh con, callback chín, đồng thuận 18+.

### 3.2. Chi phí hành động

Mọi hành động ở S07–S11 phải khai báo và trừ đúng:

- `duration_minutes`: thời lượng game thực tế.
- `energy_cost`: năng lượng xã hội/thể chất.
- `calendar_slot`: lịch trống, giờ làm/học/ngủ, khoảng cách địa lý.
- `quota_cost`: chỉ trừ khi thật sự gặp/match người mới hoặc dùng lượt app.
- `cooldown_until`: chống spam cùng NPC/hành động.
- `privacy_requirement`: chat thường, tỏ tình, sex talk và thân mật có mức riêng tư khác nhau.

Ví dụ logic thực tế: mở điện thoại xem badge tốn gần như không đáng kể; quick reply tốn vài
phút; chat sâu tốn 15–60 phút; cafe date tốn 1–3 giờ cộng di chuyển; qua đêm chiếm buổi tối/đêm
và ảnh hưởng giấc ngủ/sáng hôm sau. Không có hành động quan hệ sâu nào “miễn phí thời gian”.

### 3.3. Quota không farm được

- Trần kỹ thuật hiện hành: **10 lượt random/ngày + 20 lượt app/ngày**, cộng trần tuần
  **35 random + 70 app** để nhảy ngày không farm.
- Ngày đi làm/học chỉ kỳ vọng 3–8 tương tác quan hệ, tối đa 1–2 tương tác sâu; quota là trần,
  không phải mục tiêu phải dùng hết.
- Chat/lưu danh bạ với người đã match không trừ quota người mới.
- Hết quota không xóa/khóa contact cũ, không chặn trả lời callback quan trọng hoặc aftercare.
- Nhảy tuần/tháng vẫn tính quota theo cửa sổ đã trôi, chi phí sống, lỡ hẹn và callback hết hạn;
  không hồi quota trong cùng cửa sổ khi reload/revert/đổi chế độ/mở hai tab.
- Điểm quan hệ cộng ít theo ngữ cảnh, giảm khi lặp, có trần ngày/tuần; lưu danh bạ, spam chat
  hoặc lặp casual không farm điểm/tiền.

## 4. S07 — Điện thoại lock/Home/dock/badge

### 4.1. Mục đích gameplay

S07 là cổng vào đời sống số của nhân vật, không phải màn trang trí. Nó phải trả lời đúng:
ai đang chờ trả lời, việc gì sắp đến hạn, NPC nào vừa chủ động liên lạc, và hành động tiếp theo
có tốn thời gian/quota hay không.

### 4.2. Logic bắt buộc

- Badge là số đếm suy ra từ message/notification chưa đọc thật; mở S07 không tự xóa badge.
- Mỗi badge/thread/notification resolve về đúng `person_id/thread_id`; không badge mồ côi.
- Avatar, tên, tuổi hiển thị và trạng thái quan hệ khớp S09/S10/S11; 0 lệch mặt.
- Lock screen tôn trọng riêng tư: nội dung nhạy cảm/18+ chỉ hiện tóm tắt trung tính nếu nhân vật
  đặt ẩn preview; không lộ xu hướng/coming out trên màn hình khóa.
- Home/dock chỉ mở app/hành động hợp tuổi và bối cảnh: trẻ nhỏ không có điện thoại cá nhân,
  dating/casino/creator 18+ khóa cứng khi dưới 18.
- Giờ trên điện thoại là giờ game tại nơi nhân vật sống; tab ẩn/pause không làm notification
  nhân đôi hoặc callback nhảy qua must-stop.
- Mở app quan hệ/chat từ S07 giữ nguyên vị trí, filter, thread đang đọc và draft chưa gửi.
- Nếu NPC đã block/no-contact, S07 không hiện CTA nhắn như bình thường; chỉ hiện trạng thái
  và hành động hợp lệ như xem lịch sử, tôn trọng ranh giới hoặc xử lý hệ quả cần thiết.

### 4.3. Lỗi P0 của S07

- Badge đếm một số, mở vào không có thread tương ứng.
- Notification trỏ tới NPC không còn trong danh bạ/graph.
- Avatar/tên ở notification khác người trong chat.
- Preview lộ nội dung thân mật/xu hướng riêng tư.
- Điện thoại mở dating/18+ cho nhân vật hoặc NPC dưới 18.

## 5. S08 — Notification/quick reply/Control Center

### 5.1. Mục đích gameplay

S08 xử lý sự kiện đến trong lúc nhân vật đang sống: NPC chủ động nhắn, callback chín, lỡ hẹn,
aftercare, thai kỳ/STI, gia đình/công việc. Quick reply là hành động thật, không phải nút bấm
miễn phí ngoài thời gian.

### 5.2. Logic bắt buộc

- Notification chỉ sinh từ event/message/callback thật, có `person_id`, thời gian game, hạn xử lý
  và mức ưu tiên; không random thông báo vô nghĩa để chống AFK.
- Quick reply đi qua cùng resolver với S11: tuổi, block/no-contact, quota/cooldown, năng lượng,
  lịch trống, đồng thuận và ranh giới của NPC.
- Gửi quick reply tạo đúng một `Message`, cập nhật thread/badge/memory và trừ thời lượng;
  bấm đúp/reload không gửi hai lần.
- Đọc notification chỉ giảm badge của đúng item; mở thread đánh dấu đã đọc theo message thật.
- Callback hết hạn thành hệ quả lỡ hẹn hoặc tin nhắn follow-up, không biến mất lặng lẽ.
- Control Center chỉ đổi cài đặt thiết bị/âm thanh/ánh sáng/riêng tư; không bypass tuổi,
  đồng thuận, quota, block hoặc must-stop.
- Bàn phím ảo mobile không che ô nhập/nút gửi; draft giữ nguyên khi xoay màn hình/đổi app.
- NPC có thể không trả lời ngay theo lịch sống, múi giờ, giấc ngủ, công việc và mức quan tâm;
  không phải mọi tin nhắn đều có phản hồi tức thì.

### 5.3. Lỗi P0 của S08

- Quick reply gửi được cho NPC đã block/no-contact hoặc dưới tuổi cho nội dung 18+.
- Notification orphan, badge âm, badge không giảm sau khi đọc.
- Callback bị bỏ qua khi nhảy tuần/tháng mà không thành hệ quả.
- Quick reply không tốn thời gian/năng lượng hoặc spam không cooldown.

## 6. S09 — Quan hệ + quota/danh bạ

### 6.1. Mục đích gameplay

S09 là bản đồ xã hội thật của nhân vật: người quen, bạn bè, dating, partner, casual/FWB, ex,
gia đình, đồng nghiệp và người đã chặn/ghost. Đây là màn phải chứng minh graph không mất NPC.

### 6.2. Danh bạ và filter

- Danh bạ là view suy ra từ graph một nguồn sự thật, không phải mảng UI riêng.
- Filter mặc định không ẩn casual/FWB/ex/no-contact/blocked; người chơi lọc chủ động mới ẩn.
- Tìm kiếm không dấu theo tên, biệt danh, nghề, nơi gặp, nhóm quan hệ; NPC vừa lưu phải tìm thấy ngay.
- List/grid giữ vị trí cuộn và lựa chọn hiển thị theo thiết bị; crop avatar không mất đầu/cằm/chân.
- Mỗi card hiện đúng tuổi, nghề/nơi sống nếu đã biết, loại quan hệ, lần tương tác cuối,
  trạng thái liên lạc và callback sắp đến; không hiện thông tin riêng tư chưa được chia sẻ.
- Quota ngày/tuần hiện cạnh CTA gặp người mới, kèm thời điểm reset theo giờ game và lý do bị chặn.

### 6.3. Gặp người mới

- Pool NPC theo nơi sống, tuổi, bối cảnh, nghề, văn hóa và kênh gặp; ở Việt Nam phần lớn gặp
  người Việt, tỷ lệ người nước ngoài tùy bối cảnh, không random đều 250 nước.
- NPC tương tác sâu phải materialize thành `Person` bền vững trước outcome quan hệ/thân mật.
- Đã có partner/vợ/chồng vẫn có thể gặp người khác theo thỏa thuận độc quyền/mở/ngoại tình,
  kèm rủi ro ghen/phát hiện; không khóa cứng nhưng cũng không miễn hậu quả.
- Match không đồng nghĩa có quyền chat vô hạn, hẹn hò, thân mật hoặc lưu danh bạ.
- NPC có thể không match, không trả lời, hoãn, từ chối, ghost hoặc block theo thông số và lịch sống.

### 6.4. Transaction tình một đêm → danh bạ

Đây là repro gốc bắt buộc:

1. Cả hai trưởng thành, đủ riêng tư và đồng thuận rõ theo phạm vi.
2. Trước cảnh, NPC đã là `Person` bền vững với identity/orientation/memory riêng.
3. Cảnh hoàn tất hoặc dừng giữa chừng đều ghi outcome đúng một lần bằng idempotency key.
4. Nếu cả hai đồng ý giữ liên lạc và người chơi chọn lưu, transaction nguyên tử tạo/upsert
   `Contact + Relationship + Thread + Memory + Callback + QuotaLedger`.
5. Chỉ sau commit mới hiện toast “đã lưu danh bạ”.
6. Mở S09 ngay thấy NPC ở nhóm Casual; tìm không dấu thấy; mở S11 chat tiếp được.
7. Reload, nhảy thời gian, revert/undo và import không làm mất/nhân đôi NPC.
8. Nếu NPC từ chối giữ liên lạc, không tạo contact giả; hệ quả/aftercare cần thiết vẫn xử lý
   qua kênh hợp lệ hoặc ghi nhận không liên lạc.

### 6.5. Lỗi P0 của S09

- Lưu danh bạ báo thành công nhưng không thấy NPC.
- Filter mặc định ẩn casual/FWB/ex.
- Quota cleanup xóa contact cũ hoặc reset quota farm được bằng nhảy ngày/reload.
- Hai contact/thread cho cùng một NPC, hoặc hai NPC dùng chung identity/mặt.
- Card hiện xu hướng riêng tư chưa được NPC chia sẻ.

## 7. S10 — Hồ sơ NPC + Thân mật 18+

### 7.1. Hồ sơ theo lớp thông tin

Hồ sơ mở dần theo quan hệ thật:

- **Công khai:** tên gọi, avatar, tuổi trưởng thành/thiếu niên đúng ngữ cảnh, nghề/nơi sống nếu công khai.
- **Đã biết qua tương tác:** tính cách, sở thích, lịch sống, gia đình, tài sản ở mức NPC chia sẻ.
- **Tin cậy:** ranh giới, mục tiêu quan hệ, xu hướng tự chia sẻ, nỗi lo gia đình, lịch sử quan trọng.
- **Không bao giờ hiện:** vector hấp dẫn số thô, xác suất đồng ý, “thanh gay”, thông tin mua bằng tiền.

Nghề influencer/TikToker/model/creator, tài sản và gia đình NPC phải nhất quán với thu nhập,
lịch sống, danh tiếng và callback; không phải nhãn trang trí random mỗi lần mở hồ sơ.

### 7.2. Agency và quan hệ đồng tính

Thông số tối thiểu của player/NPC trưởng thành:

- `self_label`: dị tính, đồng tính, song tính, toàn tính, vô tính, vô ái, á tính,
  đang khám phá, không gắn nhãn hoặc chưa chia sẻ.
- `romantic_attraction` và `sexual_attraction` độc lập theo nhóm giới.
- `relationship_intent`: bạn bè, dating, casual, lâu dài, hôn nhân, chưa tìm.
- `monogamy_preference`, mức thoải mái công khai, mức thoải mái với gia đình.
- Chemistry với đúng người, trust, comfort, desire, tension, boundary clarity, lịch sống,
  cam kết hiện tại, an toàn và riêng tư.

Resolver phải theo thứ tự:

1. Cổng cứng tuổi/block/no-contact/luật và an toàn.
2. Thông số xu hướng/hấp dẫn của cả hai.
3. Ý định quan hệ và thỏa thuận cam kết hiện tại.
4. Chemistry/trust/comfort/desire với đúng người.
5. Lịch sống, năng lượng, riêng tư, bối cảnh và cách đề nghị.
6. NPC tự quyết: chủ động, đồng ý, đồng ý có điều kiện, hoãn, từ chối nhẹ/cứng, đổi ý.

Quy tắc không được phá:

- NPC đồng tính vẫn có thể không thích player; NPC song/toàn tính vẫn xét chemistry và cam kết.
- NPC dị tính không bị “thuyết phục đổi xu hướng” bằng quà, tiền, spam hoặc farm điểm.
- Đang khám phá cần thời gian; game không ép gắn nhãn hoặc phạt điểm.
- Không suy diễn xu hướng từ mặt, tóc, trang phục, giọng, dáng, nghề, sở thích, quốc tịch,
  tôn giáo, avatar hay việc thân với người đồng giới.
- Chưa biết thì hiện “chưa chia sẻ”, không mặc định dị tính.
- Coming out là quyết định riêng tư của NPC; người chơi không được tự công khai thay NPC.
- Hôn nhân/nhận con/bảo lãnh/gia đình theo luật nơi cư trú và lựa chọn của cả hai; luật không
  làm mất agency, nhưng tạo thủ tục/hệ quả thực tế.

### 7.3. Thân mật/have sex

- Khối Thân mật chỉ mở khi cả hai từ 18 tuổi; dưới 18 khóa cứng ở UI, resolver, import,
  revert, nhảy thời gian và gọi action trực tiếp.
- Đồng ý chat/date/kết hôn không tự động là đồng ý thân mật; đồng thuận xét từng phạm vi/lần
  và rút lại được ngay.
- Vòng lặp hấp dẫn: đọc tín hiệu → tạo không khí → NPC đáp/trêu/hỏi ngược → thương lượng
  nhịp/ranh giới → lựa chọn đánh đổi → fade-to-black → aftercare → ký ức/callback.
- Năm trục chemistry, tension, desire, comfort, trust hiển thị bằng thoại/hành vi, không thanh số khô.
- Chậm 5–9 lượt, Nhanh 3 lượt, Skip không bỏ tuổi/đồng thuận/riêng tư/tránh thai/STI/aftercare.
- Outfit/BGM/địa điểm đúng bối cảnh và dress code; gợi cảm không tự tạo đồng thuận.
- Sau cảnh có aftercare, echo sáng hôm sau/vài ngày sau, ghen/cam kết, thai kỳ/STI khi liên quan;
  % thụ thai chỉ áp dụng khi có khả năng sinh học và biện pháp tránh thai tương ứng.
- Quà/tiền/điểm không mua đồng ý; spam làm giảm comfort/trust và tăng cooldown.

### 7.4. Lỗi P0 của S10

- Hồ sơ hiện xu hướng chưa được chia sẻ hoặc suy diễn từ ngoại hình/nghề.
- NPC chấp nhận quan hệ đồng tính/thân mật chỉ vì người chơi bấm nút.
- Toast lưu danh bạ hiện trước commit hoặc contact giả khi NPC từ chối liên lạc.
- Ảnh profile khác mặt với danh bạ/chat/event.
- Thân mật mở cho dưới 18, block/no-contact, thiếu riêng tư hoặc sau khi rút đồng thuận.

## 8. S11 — Chat NPC

### 8.1. Mục đích gameplay

Chat là nơi quan hệ diễn biến theo thời gian: làm quen, tán tỉnh, thương lượng, hẹn, xin lỗi,
aftercare, ghen, coming out, chia tay và callback. Chat không phải máy trả lời A/B/C vô hạn.

### 8.2. Logic hội thoại

- Mỗi cặp/kênh có một thread bền vững; mở từ S07/S08/S09/S10 đều vào đúng thread.
- Tin nhắn có thời gian game, trạng thái gửi/đã đọc, nguồn sự kiện và memory liên quan.
- Người chơi ghép ý định + giọng điệu + cử chỉ/kênh + bối cảnh; NPC đáp theo cá tính,
  xu hướng, chemistry, trust, comfort, mood, lịch sống và ký ức.
- NPC có thể chủ động nhắn, hỏi ngược, đổi chủ đề, hoãn, từ chối, đặt ranh giới, ghost hoặc block.
- NPC không trả lời tức thì khi đang ngủ/làm/học, ở múi giờ khác hoặc không muốn trả lời.
- Sex talk chỉ giữa người lớn, riêng tư, đúng mức đồng thuận; NPC có thể dừng/đổi nhịp bất cứ lúc nào.
- Chat sâu tốn thời lượng/năng lượng và có cooldown; spam giảm thiện cảm, không farm điểm.
- Draft, vị trí cuộn, badge và trạng thái đã đọc giữ nguyên sau reload/đổi app.
- Avatar header/bong bóng cùng identity với S09/S10; không fallback mặt khác.
- Block/no-contact khóa gửi tin mới nhưng giữ lịch sử; hệ quả y tế/pháp lý/co-parent đi qua
  kênh trung gian hợp lệ nếu cần, không ép NPC nhận tin.

### 8.3. Callback và ký ức

- Lời hứa, hẹn, ranh giới, coming out, aftercare, ghen và xung đột phải thành memory có hạn.
- Callback thật phải đổi lựa chọn, thoại hoặc hệ quả; flavor-only không tính là callback.
- Mục tiêu callback thật ≥75%, đúng hạn ≥95%, exact repeat <5% trong mọi cửa sổ 90 ngày.
- Nhảy tuần/tháng dừng ở callback chín/must-stop; callback lỡ hạn thành hệ quả, không biến mất.

### 8.4. Lỗi P0 của S11

- Thread orphan hoặc mở chat tạo NPC/thread mới.
- Badge/memory/mặt thay đổi sau reload.
- NPC trả lời như máy, không lịch sống/ranh giới/ký ức.
- Chat 18+ lọt qua tuổi/block/no-contact/rút đồng thuận.
- Spam chat farm điểm/quan hệ hoặc reroll kết quả bằng reload.

## 9. Luồng xuyên màn bắt buộc phải chạy thật

### 9.1. Tình một đêm → danh bạ → chat → callback

`S09 gặp NPC → S10 đọc tín hiệu/đồng thuận → cảnh thân mật → aftercare → lưu danh bạ →
S09 thấy NPC → S11 chat → reload → S07 badge đúng → S08 callback → S11 tiếp tục`

### 9.2. Quan hệ đồng tính có agency

`S09 gặp NPC chưa chia sẻ xu hướng → S11 làm quen → NPC tự chia sẻ hoặc không →
S10 hiện đúng lớp thông tin → đề nghị dating → NPC đồng ý/hoãn/từ chối theo thông số →
nếu đồng ý mới mở date/cam kết; nếu từ chối vẫn giữ bạn bè hoặc kết thúc tôn trọng`

### 9.3. Từ chối/block/no-contact

`Đề nghị vượt ranh giới → NPC từ chối/đặt giới hạn → S10 cập nhật ranh giới →
S11 cooldown/khóa đúng phạm vi → S07/S08 không spam notification → graph/history vẫn còn`

### 9.4. Nhảy thời gian

`S11 hẹn/callback → nhảy tuần/tháng → routine chạy → dừng must-stop →
S08 notification đúng NPC → S10/S11 xử lý → quota/ledger/callback cập nhật đúng một lần`

## 10. P0 ưu tiên đóng theo thứ tự

1. **Graph/contact transaction:** 0 mất NPC, 0 orphan, 0 duplicate, 0 contact giả,
   0 outcome reroll; repro tình một đêm lái trọn desktop/mobile.
2. **Agency đồng tính:** thông số xu hướng/hấp dẫn hai phía, NPC tự quyết, riêng tư/coming out,
   cấm suy diễn và cấm thuyết phục đổi xu hướng.
3. **Tuổi/đồng thuận:** 18+ khóa cứng mọi đường vào; rút đồng thuận dừng ngay; Skip không bỏ an toàn.
4. **Identity:** 0 lệch mặt, 0 fallback archetype khác mặt, crop không mất đầu/cằm/chân.
5. **Hybrid time/quota:** routine lịch thật, action tốn thời lượng/năng lượng/lịch trống,
   quota ngày + trần tuần chống farm, must-stop không bị xuyên.
6. **Chat/notification thật:** thread/badge/memory/callback bền vững, NPC theo lịch sống,
   quick reply qua cùng resolver với chat.
7. **Intimacy loop:** chemistry/tension/desire/comfort/trust, NPC chủ động/hỏi ngược/đổi nhịp,
   aftercare/echo/hệ quả, đo repeat/callback.
8. **Save/import/revert:** graph closure, migration sửa orphan không xóa lặng lẽ, rollback file thật.
9. **Screenshot/telemetry:** đủ S07–S11 desktop/mobile, log 100 jump, repeat/callback/quota/ledger.

## 11. Acceptance tests

### Graph, danh bạ và persistence

- **LOGIC0711-01:** Tình một đêm cả hai chấp thuận + lưu danh bạ tạo đúng một contact active nhóm Casual.
- **LOGIC0711-02:** Toast “đã lưu” chỉ hiện sau transaction commit thành công.
- **LOGIC0711-03:** Mở S09 ngay thấy NPC, tìm không dấu thấy NPC, không cần reload.
- **LOGIC0711-04:** Reload giữ đúng NPC, identity, thread, memory, relationship và callback.
- **LOGIC0711-05:** Filter mặc định không ẩn casual/FWB/ex/no-contact/blocked.
- **LOGIC0711-06:** Một cặp owner/person chỉ có một contact/thread; lưu/mở lại là upsert.
- **LOGIC0711-07:** Mọi contact/relationship/thread/message/notification/memory không orphan person.
- **LOGIC0711-08:** Bấm đúp/Skip/reload giữa scene không nhân đôi event/contact/message/memory.
- **LOGIC0711-09:** Autosave revision cũ không ghi đè transaction danh bạ mới.
- **LOGIC0711-10:** Chọn không lưu danh bạ không báo đã lưu nhưng giữ history/hệ quả nội bộ.
- **LOGIC0711-11:** NPC từ chối liên lạc không tạo contact/thread giả.
- **LOGIC0711-12:** Ghost/block/no-contact/unmatch không xóa person/contact/thread/memory.
- **LOGIC0711-13:** Casual → FWB → dating → partner → ex giữ cùng `person_id`.
- **LOGIC0711-14:** Cưới/ly hôn/co-parent giữ cùng person/contact/lịch sử.
- **LOGIC0711-15:** Thai kỳ/STI callback đúng NPC dù ghost/ex/no-contact.
- **LOGIC0711-16:** Revert/undo/nhánh/import/export không mất hoặc nhân đôi NPC; import lỗi rollback.
- **LOGIC0711-17:** Migration save cũ sửa orphan, không xóa quan hệ lặng lẽ.
- **LOGIC0711-18:** Fuzz ≥1.000 chuỗi quan hệ đạt 0 mất NPC/orphan/duplicate/reroll.

### S07/S08 điện thoại và notification

- **LOGIC0711-19:** Badge S07 bằng đúng số message/notification chưa đọc thật.
- **LOGIC0711-20:** Mở notification vào đúng thread/NPC và giảm đúng badge.
- **LOGIC0711-21:** Quick reply tạo đúng một message, trừ thời lượng/năng lượng và cập nhật memory.
- **LOGIC0711-22:** Quick reply bị chặn đúng lý do khi block/no-contact/dưới tuổi/hết lịch trống.
- **LOGIC0711-23:** Lock screen không lộ nội dung 18+/xu hướng/coming out khi ẩn preview.
- **LOGIC0711-24:** Tab ẩn/pause/reload không nhân đôi notification hoặc xuyên must-stop.
- **LOGIC0711-25:** Callback hết hạn thành hệ quả lỡ hẹn/follow-up, không biến mất.
- **LOGIC0711-26:** Mobile keyboard không che ô nhập/nút gửi; draft giữ nguyên khi đổi app.

### S09 quota và gặp gỡ

- **LOGIC0711-27:** Pool NPC theo nơi sống/tuổi/bối cảnh/nghề, không random đều 250 nước.
- **LOGIC0711-28:** NPC tương tác sâu materialize thành Person trước outcome quan hệ/thân mật.
- **LOGIC0711-29:** Quota 10 random + 20 app/ngày và trần tuần 35/70 hiển thị đúng cạnh CTA.
- **LOGIC0711-30:** Nhảy ngày/tuần/reload/revert/hai tab không farm quota người mới.
- **LOGIC0711-31:** Chat/lưu danh bạ với người đã match không trừ quota người mới.
- **LOGIC0711-32:** Hết quota không xóa/khóa contact cũ hoặc chặn aftercare/callback quan trọng.
- **LOGIC0711-33:** Đang có partner vẫn gặp người khác theo thỏa thuận/rủi ro ghen/phát hiện.
- **LOGIC0711-34:** Điểm quan hệ cộng ít, giảm lặp, có trần; lưu danh bạ không farm điểm/tiền.

### S10 agency đồng tính và thân mật

- **LOGIC0711-35:** Player/NPC có orientation profile riêng, sinh ổn định, không reroll khi reload/import.
- **LOGIC0711-36:** Chưa chia sẻ xu hướng thì UI hiện “chưa chia sẻ”, không mặc định dị tính.
- **LOGIC0711-37:** Resolver không dùng ngoại hình/tóc/trang phục/giọng/nghề/sở thích để suy diễn xu hướng.
- **LOGIC0711-38:** NPC đồng tính có thể từ chối vì không thích đúng người; không tự động đồng ý.
- **LOGIC0711-39:** NPC song/toàn tính vẫn xét chemistry, cam kết, lịch sống và ranh giới.
- **LOGIC0711-40:** NPC dị tính không bị quà/tiền/spam/điểm thuyết phục đổi xu hướng.
- **LOGIC0711-41:** Đang khám phá được hoãn/gắn nhãn theo thời gian, không bị ép hoặc phạt điểm.
- **LOGIC0711-42:** Coming out chỉ do NPC quyết định; người chơi không công khai thay NPC.
- **LOGIC0711-43:** Đồng ý chat/date/kết hôn không tự động là đồng ý thân mật.
- **LOGIC0711-44:** Thân mật chỉ mở khi cả hai ≥18, riêng tư, không block/no-contact và đồng thuận rõ.
- **LOGIC0711-45:** Rút đồng thuận dừng cảnh ngay, không tạo intimacy outcome/contact giả.
- **LOGIC0711-46:** Chậm/Nhanh/Skip không bỏ tuổi/đồng thuận/an toàn/aftercare/callback.
- **LOGIC0711-47:** Outfit/BGM/địa điểm đúng bối cảnh; gợi cảm không tự tạo đồng thuận.
- **LOGIC0711-48:** Aftercare/echo/ghen/thai kỳ/STI callback đúng NPC và đúng thời gian.

### S11 chat, ký ức và chống lặp

- **LOGIC0711-49:** Mở chat từ S07/S08/S09/S10 đều vào cùng thread/NPC/identity.
- **LOGIC0711-50:** NPC đáp theo cá tính, xu hướng, chemistry, trust, comfort, mood và ký ức.
- **LOGIC0711-51:** NPC có thể chủ động, hỏi ngược, hoãn, từ chối, ghost hoặc block.
- **LOGIC0711-52:** NPC không trả lời tức thì khi ngủ/làm/học/múi giờ khác/không muốn trả lời.
- **LOGIC0711-53:** Chat sâu tốn thời lượng/năng lượng, có cooldown; spam giảm comfort/trust.
- **LOGIC0711-54:** Sex talk chỉ người lớn, riêng tư, đúng đồng thuận; dừng/đổi nhịp được ngay.
- **LOGIC0711-55:** Draft/vị trí cuộn/badge/trạng thái đã đọc giữ nguyên sau reload.
- **LOGIC0711-56:** Lời hứa/hẹn/ranh giới/coming out/aftercare thành memory/callback có hạn.
- **LOGIC0711-57:** Callback thật ≥75%, đúng hạn ≥95%, flavor-only ≤25%.
- **LOGIC0711-58:** Exact repeat <5% trong mọi cửa sổ trượt 90 ngày; không lát cắt nào ≥10%.
- **LOGIC0711-59:** Reload/revert không reroll câu trả lời, outcome hoặc quyết định của NPC.
- **LOGIC0711-60:** Block/no-contact khóa gửi mới nhưng giữ lịch sử và kênh hệ quả hợp lệ.

### Thời gian, identity và bằng chứng UI

- **LOGIC0711-61:** Mọi action S07–S11 trừ đúng duration/energy/calendar/quota/cooldown.
- **LOGIC0711-62:** Week loop có 3–7 quyết định, routine 80–92% và tóm tắt ledger/callback.
- **LOGIC0711-63:** Nhảy tuần/tháng dừng đúng must-stop, 0 xuyên callback/lương/thi/thai kỳ/đồng thuận.
- **LOGIC0711-64:** Log 100/100 cú nhảy có payload, delta ledger, repeat hash, idle gap và CTA tiếp theo.
- **LOGIC0711-65:** Identity audit 100 lượt mở S07–S11 đạt 0 mismatch/0 fallback mặt khác.
- **LOGIC0711-66:** Crop profile/danh bạ/chat/dating đạt 0 mất đầu/cằm/chân, 0 nền trắng trống.
- **LOGIC0711-67:** Fuzz tuổi ≥1.000 đời đạt 0 dating/sex talk/thân mật sai tuổi mọi đường vào.
- **LOGIC0711-68:** Screenshot S07–S11 desktop + mobile đủ trạng thái thường, bị chặn, sau casual,
  sau reload, callback và quan hệ đồng tính đồng ý/hoãn/từ chối.
- **LOGIC0711-69:** Audit UI đạt 0 console error, 0 ảnh vỡ, 0 tràn ngang, badge/thread đúng số thật.
- **LOGIC0711-70:** Simulation quan hệ/thời gian báo phân phối và lát cắt xấu nhất, không chỉ trung bình.

## 12. Cổng điểm >8,5

Không màn nào trong S07–S11 được tuyên bố >8,5 nếu còn một trong các điều sau:

- Mất NPC/contact/thread sau casual, reload, revert hoặc import.
- Quan hệ đồng tính không dựa trên thông số nhân vật + quyết định của đối phương.
- Suy diễn xu hướng từ ngoại hình/nghề hoặc lộ thông tin riêng tư chưa chia sẻ.
- Dưới 18/block/no-contact/rút đồng thuận vẫn vào chat 18+/thân mật.
- Identity lệch mặt hoặc fallback ảnh archetype khác mặt cho NPC có tên.
- Badge/notification/thread orphan hoặc quick reply bypass resolver.
- Nhảy thời gian farm quota/điểm/tiền, xuyên must-stop hoặc làm callback biến mất.
- Chưa lái UI thật desktop/mobile trọn repro gốc và chưa có log/fuzz/simulation tương ứng.

Điểm chỉ tăng khi có bằng chứng runtime: lái UI thật, screenshot từng màn/trạng thái, raw log
100 jump, fuzz quan hệ/tuổi, telemetry repeat/callback/quota và audit identity/graph. Spec,
catalog, contact sheet hoặc toast thành công không tự cộng điểm.
