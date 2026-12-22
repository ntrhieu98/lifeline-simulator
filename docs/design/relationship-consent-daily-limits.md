# Một Đời — Tín hiệu đồng ý làm quen, hồ sơ NPC và giới hạn tương tác mỗi ngày

> Phạm vi: thiết kế lớp tương tác quan hệ sâu dùng chung cho gặp gỡ ngoài đời, app, công sở, địa điểm, danh bạ, điện thoại và storylet. Tài liệu này bổ sung cho `relationship-dating-gameplay.md`, `relationship-encounter-quotas-npc.md` và `point-balance-context.md`; không thay quota gặp người mới **10 random + 20 app/ngày game** đã chốt.

## 0. Quyết định chốt

1. **Đồng ý làm quen không phải một nút thắng/thua ẩn.** Người chơi đọc tín hiệu quan sát được của NPC, chọn cách tiếp cận phù hợp, rồi NPC phản hồi theo tính cách, mood, lịch, năng lượng, ký ức, bối cảnh và mức thoải mái.
2. Đồng ý được tách theo **phạm vi**: chào hỏi, trò chuyện, trao đổi liên lạc, gặp mặt, hẹn hò, tán tỉnh/chạm thân mật, nội dung người lớn, chụp/đăng ảnh, tặng quà/cho tiền. Đồng ý phạm vi này không tự động đồng ý phạm vi khác.
3. Mọi đồng ý đều **có thể rút lại**. NPC có thể đổi ý, hoãn, đặt ranh giới, ghosting, chặn/báo cáo hoặc kết thúc bất kỳ lúc nào. Người chơi cũng có các lựa chọn tương đương.
4. Hồ sơ NPC mở dần theo quan hệ: thông tin công khai → điều quan sát được → điều NPC tự chia sẻ → thông tin đã kiểm chứng. Không hiển thị toàn bộ chỉ số ẩn, bí mật, lịch trình riêng tư hoặc vị trí chính xác của người lạ.
5. Ngoài quota mở cơ hội người mới, game có **giới hạn tương tác có ý nghĩa mỗi ngày** và **giới hạn riêng từng NPC**. Mục tiêu là tạo nhịp đời thật, tránh spam 30 cuộc trò chuyện sâu trong một khoảnh khắc, nhưng không khóa cứng đời sống xã hội.
6. Một phiên đối thoại nhiều lượt tính là **một phiên tương tác**, không tính từng câu thoại. Người chơi không bị phạt vì đọc kỹ hoặc chọn đáp án trong cùng một phiên.
7. Điểm quan hệ tăng ít theo ngữ cảnh: thường **+0–2**, tốt **+2–4**, bước ngoặt hiếm **+5–8**. Lặp lại cùng hành động với cùng NPC giảm hiệu quả và tăng khó chịu nếu NPC đã phát tín hiệu dừng.
8. NPC có lịch, mood, năng lượng xã hội, sức khỏe, công việc/học tập, gia đình và đời sống riêng. NPC bận hoặc mệt không đồng nghĩa ghét người chơi; UI phải phân biệt **bận**, **chưa sẵn sàng**, **không hứng thú** và **đã đặt ranh giới**.
9. Đổi kênh từ app sang nhắn tin, gọi điện, gặp ngoài đời hoặc nhờ bạn chung **không reset** giới hạn, cooldown, ký ức spam hay ranh giới.
10. Save/reload không reroll tín hiệu, câu trả lời, match, cooldown hoặc giới hạn ngày. Revert tạo nhánh ledger riêng từ checkpoint.

---

## 1. Nguyên tắc trải nghiệm

### 1.1. Sáu trụ cột cốt truyện

| Trụ cột | Áp dụng |
|---|---|
| Storylet theo trạng thái | Tín hiệu và đáp án đổi theo tuổi, nơi sống, nghề, tiền, sức khỏe, mood, giờ, mùa, danh tiếng, tình trạng quan hệ và lịch sử với NPC |
| NPC có đời sống/ký ức | NPC nhớ cách người chơi tiếp cận, tôn trọng hay vượt ranh giới, thất hẹn, spam, lời hứa và callback sau nhiều ngày/tháng |
| Lựa chọn đánh đổi | Tiếp cận ngay có thể bỏ lỡ tín hiệu; chờ đúng lúc tốn thời gian; hỏi thẳng rõ ràng nhưng có thể gây áp lực; rút lui lịch sự giữ thiện cảm |
| Nhịp vi mô–chu kỳ–bước ngoặt | Ánh mắt/tin nhắn vài phút, giới hạn mỗi ngày, cooldown mỗi tuần, tỏ tình/cưới/sinh con là bước ngoặt |
| Đời thường và khoảng lặng | Không phải ngày nào cũng có drama; NPC bận, cần nghỉ, trả lời chậm hoặc chỉ muốn trò chuyện nhẹ |
| Bản sắc tích lũy | Cách cư xử tạo danh tiếng: lịch sự, kiên nhẫn, hào phóng, đeo bám, hay thất hẹn, tôn trọng ranh giới |

### 1.2. Minh bạch vừa đủ

- UI hiện tín hiệu bằng **chữ + biểu tượng + lý do ngắn**, không chỉ màu.
- Không hiện xác suất thắng chính xác kiểu `73% đồng ý`. Dùng dải định tính: `Rất cởi mở`, `Có vẻ cởi mở`, `Trung tính`, `Đang dè chừng`, `Có vẻ bận`, `Chưa thoải mái`, `Không muốn tiếp tục`.
- Trước hành động tốn lượt/năng lượng/thời gian, nút ghi rõ chi phí và giới hạn còn lại.
- Khi bị từ chối, game cho biết loại lý do ở mức NPC sẵn sàng chia sẻ: bận lịch, chưa sẵn sàng, không tương thích, đã có thỏa thuận độc quyền, không thoải mái với cách tiếp cận, hoặc không muốn nói rõ.
- Không dùng thông tin riêng tư để “giải mã” NPC như một bài toán tối ưu. Một số tín hiệu có thể mơ hồ hoặc bị hiểu sai, nhưng ranh giới rõ ràng luôn phải rõ ràng.

### 1.3. An toàn và tuổi

- Trẻ em chỉ có tương tác gia đình/bạn bè/học tập phù hợp tuổi, có người giám hộ/bối cảnh an toàn khi cần; không có dating, tán tỉnh, thoại 18+, creator 18+ hay hẹn riêng người lớn.
- Thiếu niên chỉ có quan hệ tình cảm phù hợp tuổi theo luật chơi và bối cảnh, không nội dung tình dục explicit, không hẹn riêng nguy hiểm, không trao đổi ảnh riêng tư.
- Nội dung người lớn chỉ khi mọi bên đều từ 18 tuổi, đã opt-in pack 18+, đồng thuận rõ theo từng phạm vi và có thể dừng bất kỳ lúc nào; cảnh thân mật dùng fade-to-black.
- Không hiển thị địa chỉ nhà, vị trí realtime, số điện thoại thật, lịch trình chi tiết hoặc dữ liệu nhạy cảm của NPC người lạ.
- Hành vi đeo bám, đe dọa, tống tiền, phát tán ảnh riêng tư hoặc vượt ranh giới có hệ quả xã hội/pháp lý trong game; không thưởng cho spam.

---

## 2. Hồ sơ và thông tin NPC

### 2.1. Bốn lớp thông tin

| Lớp | Cách mở | Ví dụ | Độ tin cậy |
|---|---|---|---|
| **Công khai** | Hồ sơ app, giới thiệu, bối cảnh gặp | Tên hiển thị, avatar, khoảng tuổi, thành phố/khu vực, ngôn ngữ, sở thích công khai, mục đích kết nối | Có thể chưa kiểm chứng |
| **Quan sát được** | Nhìn bối cảnh, hành vi, trang phục, bạn chung | Đang đi cùng ai, có vẻ bận, phong cách, hoạt động hiện tại, mức cởi mở ban đầu | Suy đoán, có thể sai |
| **NPC tự chia sẻ** | Đối thoại, tin tưởng, ký ức chung | Nghề/học vấn, gia đình, mục tiêu, ranh giới, lịch rảnh, tình trạng quan hệ, sở thích sâu | Tin cậy tăng theo quan hệ |
| **Đã kiểm chứng** | Gặp mặt, bạn chung xác nhận, giấy tờ/sự kiện hợp lệ | Danh tính cơ bản, nơi làm/học, tình trạng hôn nhân công khai, thành tích | Cao, nhưng vẫn có thể lỗi thời |

Thông tin riêng tư như bí mật, chấn thương, tài chính chi tiết, sức khỏe, lịch trình chính xác, địa chỉ, mật khẩu, ảnh riêng tư không bao giờ là phần thưởng mặc định. NPC chỉ chia sẻ khi có lý do, đủ tin tưởng và đúng ngữ cảnh.

### 2.2. Thẻ hồ sơ người mới

Thẻ cơ hội/hồ sơ hiển thị tối đa các mục sau, tùy kênh:

1. Avatar 2D toàn thân hoặc portrait, tên hiển thị và khoảng tuổi hợp lệ.
2. Thành phố/khu vực chung, khoảng cách tương đối, ngôn ngữ.
3. Nghề/học vấn công khai hoặc `Chưa chia sẻ`.
4. Ba sở thích/chủ đề chung nổi bật.
5. Mục đích kết nối: bạn bè, hẹn hò, công việc, sở thích, cộng đồng, casual người lớn nếu đủ tuổi/opt-in.
6. Tình trạng quan hệ công khai nếu NPC chọn hiển thị; nếu không, ghi `Chưa chia sẻ`, không suy diễn là độc thân.
7. Bạn chung, cộng đồng chung, địa điểm thường gặp công khai.
8. Tín hiệu hiện tại: cởi mở/bận/dè chừng/chưa thoải mái và lý do quan sát được.
9. Khung giờ thường hoạt động ở mức chung: sáng, giờ nghỉ trưa, tối, cuối tuần; không hiện lịch phút-by-phút của người lạ.
10. Mức xác minh hồ sơ: chưa xác minh, ảnh thật, bạn chung, đã gặp ngoài đời, tài khoản lâu năm.
11. Chi phí mở cơ hội: quota random/app, thời gian, năng lượng xã hội, tiền dự kiến.
12. Cảnh báo bối cảnh: đang đi cùng bạn đời/gia đình, đang làm việc, nơi đông người, sự kiện sắp kết thúc, khoảng cách xa.

### 2.3. Hồ sơ NPC đã quen

Khi quan hệ tiến triển, hồ sơ bổ sung:

- trạng thái quan hệ và thỏa thuận hiện tại;
- mức thân thiết, tin tưởng, thoải mái, hứng thú, tôn trọng và khó chịu ở dạng dải định tính hoặc thanh rút gọn;
- sở thích, điều không thích, ranh giới đã nói rõ;
- sinh nhật, kỷ niệm, lời hứa, lịch hẹn, món quà đã tặng;
- ký ức/callback quan trọng;
- lịch rảnh/bận ở mức NPC đã chia sẻ;
- gia đình/bạn chung đã biết;
- kênh liên lạc đã được đồng ý;
- cooldown/giới hạn còn lại trong ngày và ngày mở lại;
- lịch sử từ chối/ranh giới để người chơi không vô tình spam.

### 2.4. Tin đồn, hiểu lầm và thông tin sai

- Thông tin từ bạn chung, mạng xã hội hoặc tin đồn được gắn nhãn nguồn: `Bạn chung nói`, `Hồ sơ tự khai`, `Đã gặp trực tiếp`, `Chưa kiểm chứng`.
- NPC có thể dùng tên hiển thị khác, ảnh cũ, giấu tình trạng quan hệ, nói quá nghề nghiệp hoặc là catfish/lừa đảo; game phải có cách kiểm chứng an toàn qua video call, gặp nơi công cộng, bạn chung và dấu hiệu bất thường.
- Người chơi cũng có thể khai gian hồ sơ/CV/tình trạng quan hệ; NPC và hệ thống có thể phát hiện qua ký ức, bạn chung, ảnh, lịch trình và bằng chứng.
- Khi thông tin thay đổi, hồ sơ cập nhật theo thời gian; không tự động biết NPC vừa đổi việc, chuyển nhà, chia tay hay kết hôn nếu chưa có nguồn tin.

---

## 3. Mô hình tín hiệu đồng ý làm quen

### 3.1. Năm trục tín hiệu

Mỗi NPC có năm trục nội bộ, UI chỉ hiện dải định tính và lý do:

| Trục | Ý nghĩa | Tín hiệu quan sát được |
|---|---|---|
| **Cởi mở** | Sẵn sàng tiếp nhận người mới trong bối cảnh hiện tại | Chủ động nhìn/mỉm cười, hồ sơ mở kết nối, tham gia sự kiện xã hội, trả lời nhanh |
| **Thoải mái** | Cảm giác an toàn với người chơi/cách tiếp cận | Giọng điệu mềm, hỏi lại, ở lại trò chuyện; hoặc lùi lại, trả lời cụt, nhìn đồng hồ |
| **Hứng thú** | Muốn tiếp tục vì tương thích/tò mò/thu hút | Hỏi sâu, nhớ chi tiết, đề xuất chủ đề/gặp lại; hoặc lịch sự nhưng không mở thêm |
| **Khả dụng** | Có thời gian/năng lượng/lịch phù hợp | Đang rảnh, sắp vào ca, mệt, chăm con, đi cùng gia đình, đang di chuyển |
| **Ranh giới** | Giới hạn rõ ràng về chủ đề/kênh/tốc độ/thân mật | `Mình chỉ muốn làm bạn`, `Đừng nhắn khuya`, `Mình đã có người yêu`, `Không muốn gặp riêng` |

Không gộp năm trục thành một “điểm cua” duy nhất. NPC có thể hứng thú nhưng bận, cởi mở làm bạn nhưng không hẹn hò, hoặc thoải mái trò chuyện nhưng không đồng ý trao đổi liên lạc.

### 3.2. Trạng thái đồng ý theo phạm vi

Mỗi phạm vi có trạng thái riêng:

```ts
type ConsentScope =
  | "hello"
  | "conversation"
  | "contact_exchange"
  | "meet_public"
  | "date"
  | "flirt"
  | "physical_touch"
  | "adult_intimacy"
  | "photo_public"
  | "gift_money";

type ConsentState =
  | "unknown"
  | "open"
  | "cautious"
  | "accepted"
  | "deferred"
  | "declined"
  | "boundary_set"
  | "revoked"
  | "blocked";
```

Quy tắc:

- `accepted` chỉ áp dụng cho đúng phạm vi, đúng bối cảnh và thời gian hợp lý.
- Đồng ý chat không đồng nghĩa đồng ý gặp; đồng ý gặp cafe không đồng nghĩa hẹn hò; đồng ý hẹn hò không đồng nghĩa thân mật.
- `deferred` phải có điều kiện mở lại nếu NPC chia sẻ: sau ca làm, cuối tuần, khi quen hơn, sau khi giải quyết việc gia đình.
- `declined` không phải thử thách để spam thuyết phục. Chỉ mở lại khi trạng thái thật thay đổi và hết cooldown, hoặc NPC chủ động.
- `boundary_set` và `blocked` khóa hành động liên quan; cố vượt qua tạo ký ức xấu, tăng khó chịu và có thể bị báo cáo/chặn vĩnh viễn.
- NPC có thể đồng ý với điều kiện: gặp nơi công cộng, đi cùng bạn, chỉ nhắn ban ngày, không công khai quan hệ, không tặng quà đắt, không nhắc chuyện cũ.

### 3.3. Dải tín hiệu hiển thị

| Dải UI | Ý nghĩa | Gợi ý hành động |
|---|---|---|
| **Rất cởi mở** | NPC chủ động hoặc phản hồi ấm, có chủ đề chung | Bắt chuyện tự nhiên, hỏi tiếp, đề xuất trao đổi liên lạc khi đúng nhịp |
| **Có vẻ cởi mở** | Tín hiệu tích cực nhưng chưa chắc chắn | Chào ngắn, quan sát phản hồi, không dồn dập |
| **Trung tính** | Chưa đủ thông tin | Hỏi một câu nhẹ, tôn trọng nếu trả lời cụt |
| **Đang dè chừng** | Thiếu tin tưởng, bối cảnh chưa an toàn hoặc cách tiếp cận chưa phù hợp | Giảm tốc, giới thiệu rõ, chọn nơi/chủ đề an toàn hoặc rút lui |
| **Có vẻ bận/mệt** | Khả dụng thấp, chưa đánh giá hứng thú | Hẹn lúc khác, để lại lời chào ngắn, không nhắn dồn |
| **Chưa thoải mái** | Thoải mái thấp hoặc chủ đề chạm ranh giới | Dừng chủ đề, xin lỗi ngắn nếu cần, đổi hướng hoặc kết thúc lịch sự |
| **Không muốn tiếp tục** | Từ chối/ranh giới rõ | Kết thúc, không thử kênh khác, chờ cooldown hoặc khóa vĩnh viễn tùy mức |

UI luôn kèm một lý do ngắn, ví dụ:

- `Đang cởi mở · cùng thích nhiếp ảnh, đang ở triển lãm`
- `Có vẻ bận · sắp vào ca làm`
- `Đang dè chừng · chưa có bạn chung, hồ sơ chưa xác minh`
- `Chưa thoải mái · bạn hỏi chuyện riêng tư quá sớm`
- `Muốn nói tiếp · đã hỏi lại về chuyến đi của bạn`

### 3.4. Yếu tố ảnh hưởng tín hiệu

Tín hiệu được tính từ nhiều yếu tố, không chỉ ngoại hình/tiền:

1. Tương thích sở thích, giá trị, mục tiêu sống, ngôn ngữ, văn hóa, giai đoạn đời.
2. Bối cảnh: nơi công cộng riêng tư, sự kiện, công sở, app, bạn chung giới thiệu, thời gian còn lại.
3. Cách tiếp cận: lịch sự, hài hước, thẳng thắn, khoe khoang, quá thân mật, hỏi riêng tư, spam.
4. Mood, năng lượng, stress, sức khỏe, rượu bia, vừa chia tay, áp lực gia đình/công việc của cả hai.
5. Lịch trình và khoảng cách: ca làm, học, chăm con, di chuyển, múi giờ.
6. Danh tiếng người chơi: tôn trọng ranh giới, thất hẹn, ngoại tình bị phát hiện, hào phóng, đáng tin.
7. Tình trạng quan hệ và thỏa thuận của cả hai; đã có bạn đời không khóa tìm người khác nhưng ảnh hưởng đồng ý/rủi ro.
8. Ký ức với NPC: lần gặp trước, lời hứa, quà, mâu thuẫn, callback, người yêu cũ.
9. Độ khó: Khó/Sinh tồn tăng dè chừng, cạnh tranh, ghosting, chi phí và hệ quả; không giảm quota gốc.
10. Ngẫu nhiên có kiểm soát theo seed để NPC không hoàn toàn dự đoán được, nhưng không reroll bằng reload.

---

## 4. Luồng tiếp cận và đối thoại nhiều lượt

### 4.1. Cấu trúc một lần làm quen

Một cơ hội làm quen gồm 5 pha, có thể dừng sớm:

1. **Quan sát:** xem hồ sơ/tín hiệu/bối cảnh, chọn không tiếp cận mà không bị phạt.
2. **Chào hỏi:** một câu mở đầu theo bối cảnh; NPC phản hồi ấm, trung tính, bận, dè chừng hoặc từ chối.
3. **Tìm điểm chung:** 2–4 lượt hỏi/đáp về sở thích, công việc/học tập, địa điểm, sự kiện, bạn chung.
4. **Kiểm tra nhịp:** NPC hỏi lại, chia sẻ thêm, giữ khoảng cách, đề xuất dừng hoặc muốn nói tiếp.
5. **Chốt bước tiếp theo:** trao đổi liên lạc, hẹn gặp công cộng, kết bạn app, hẹn lúc khác, chỉ làm quen xã giao, hoặc kết thúc lịch sự.

Độ dài chuẩn:

| Loại tương tác | Số lượt thoại | Ghi chú |
|---|---:|---|
| Chào hỏi nhanh ngoài đời | 2–4 | Không ép thành cuộc trò chuyện dài |
| Làm quen qua app | 4–8 | Có thể ngắt quãng theo lịch trả lời |
| Gặp tại sự kiện/công sở | 3–6 | Bối cảnh và người xung quanh ảnh hưởng |
| Hẹn đầu | 6–10 | Có sự cố, lựa chọn địa điểm/chi phí/ranh giới |
| Hòa giải/đối chất/tỏ tình | 5–10 | Ký ức và thỏa thuận quyết định nhánh |
| NPC chủ động | 2–6 | Người chơi có thể từ chối/hoãn/chặn |

### 4.2. Đáp án mỗi lượt

Mỗi lượt có 3–5 đáp án khác sắc thái, ví dụ:

- thân thiện/tò mò;
- hài hước nhẹ;
- thẳng thắn về mục đích;
- chia sẻ bản thân vừa đủ;
- hỏi ý/ranh giới;
- giảm tốc/đổi chủ đề;
- kết thúc lịch sự;
- đặt ranh giới/từ chối;
- lựa chọn rủi ro như khoe khoang, hỏi riêng tư, tán tỉnh quá sớm, nói dối.

Đáp án phải đổi theo tính cách, tuổi, nghề, nơi sống, mood, quan hệ và ký ức NPC. Không có đáp án “đúng tuyệt đối” dùng cho mọi NPC.

### 4.3. Điểm kiểm tra đồng ý trong đối thoại

Game chèn checkpoint tự nhiên trước các bước nhạy cảm:

- `Mình nhắn tiếp lúc khác được không?`
- `Bạn có thoải mái trao đổi liên lạc không?`
- `Gặp cafe ở nơi công cộng cuối tuần này có ổn không?`
- `Mình nói thẳng là mình muốn tìm hiểu nghiêm túc, bạn thấy sao?`
- `Chủ đề này có làm bạn khó chịu không? Mình đổi chủ đề nhé.`
- `Bạn muốn dừng ở đây hay nói tiếp một lúc nữa?`

NPC có thể đồng ý, đồng ý có điều kiện, hoãn, đề nghị làm bạn, từ chối hoặc đặt ranh giới. Người chơi tôn trọng câu trả lời được cộng điểm tin tưởng/tôn trọng ít nhưng bền; cố ép bị trừ và ghi ký ức.

### 4.4. Kết quả sau làm quen

Kết quả không chỉ là match/không match:

- muốn nói tiếp ngay;
- trao đổi liên lạc;
- kết bạn/cộng đồng;
- hẹn gặp công cộng;
- cần thời gian;
- chỉ xã giao tại địa điểm/công sở;
- không tương thích nhưng lịch sự;
- ghosting sau một thời gian;
- từ chối rõ;
- đặt ranh giới/chặn/báo cáo;
- NPC chủ động nhắn lại sau vài giờ/ngày vì ký ức tốt.

Mỗi kết quả ghi ký ức, trạng thái đồng ý, cooldown và bước tiếp theo hợp lệ.

---

## 5. Giới hạn tương tác mỗi ngày

### 5.1. Ba lớp giới hạn

| Lớp | Mục đích | Ví dụ |
|---|---|---|
| **Quota mở cơ hội người mới** | Giới hạn khám phá random/app | 10 random + 20 app/ngày game |
| **Ngân sách năng lượng xã hội** | Giới hạn tổng tương tác có ý nghĩa của người chơi | Chat sâu, gọi, hẹn, tặng quà, đối chất tốn năng lượng |
| **Giới hạn từng NPC** | Ngăn spam một người | Một phiên làm quen/ngày với người mới, số lần nhắc khi chưa trả lời, cooldown sau từ chối |

Ba lớp độc lập: còn quota app không có nghĩa được spam một NPC; hết quota người mới vẫn tương tác được với danh bạ trong giới hạn năng lượng/từng NPC.

### 5.2. Năng lượng xã hội của người chơi

Người trưởng thành khỏe mạnh có **20 điểm năng lượng xã hội/ngày game** làm chuẩn. Đây là ngân sách nhịp chơi, không phải thanh sức khỏe thứ hai quá phức tạp.

| Hành động | Chi phí chuẩn | Ghi chú |
|---|---:|---|
| Xem hồ sơ/cơ hội, không tiếp cận | 0 | Không phạt tò mò |
| Chào hỏi ngắn/mở cơ hội | 1 | Quota random/app trừ riêng nếu là người mới |
| Phiên chat làm quen 4–8 lượt | 2 | Tính một phiên, không tính từng tin |
| Chat sâu với người đã quen | 2 | Giảm còn 1 với gia đình/bạn đời nếu chỉ sinh hoạt thường nhật |
| Gọi thoại/video ngắn | 3 | Cần NPC khả dụng và đồng ý kênh |
| Tặng quà kèm đối thoại | 2 | Quà lớn còn cooldown riêng |
| Hẹn cafe/ăn uống/đi dạo | 5 | Cộng thời gian di chuyển/lịch |
| Hẹn dài/du lịch/sự kiện lớn | 8 | Có thể chiếm phần lớn ngày |
| Tỏ tình/cầu hôn/đối chất/hòa giải | 4 | Bước ngoặt, không spam |
| Chăm sóc người bệnh/con nhỏ/gia đình | 2–5 | Tùy thời lượng, có thể vượt ngân sách với hệ quả mệt |

Điều chỉnh năng lượng tối đa:

| Trạng thái | Năng lượng/ngày |
|---|---:|
| Trẻ em | 8, chủ yếu gia đình/bạn học/có giám hộ |
| Thiếu niên | 14 |
| Trưởng thành khỏe mạnh | 20 |
| Trung niên bận gia đình/công việc | 16–20 tùy lịch |
| Cao tuổi khỏe | 14 |
| Bệnh, thiếu ngủ, stress cao, vừa sinh con, làm ca đêm | Giảm 25–60% |
| Ngày nghỉ, sức khỏe tốt, tính cách hướng ngoại | Tăng tối đa +4 |
| Hướng nội | Không bị phạt cố định; hồi năng lượng nhanh hơn khi ở một mình, tốn nhiều hơn ở tiệc đông |

Vượt ngân sách không khóa cứng mọi hành động khẩn cấp. Người chơi có thể cố thêm nhưng nhận mệt, giảm chất lượng đáp án, tăng nói sai/thất hẹn và giảm năng lượng ngày hôm sau. Hành động xã giao thường bị gợi ý hoãn.

### 5.3. Giới hạn tổng số phiên mỗi ngày

Ngoài năng lượng, áp trần phiên để tránh tối ưu hóa máy móc:

| Nhóm | Trần phiên tương tác có ý nghĩa/ngày |
|---|---:|
| Người mới qua random/app | Tối đa 10 phiên được NPC chấp nhận tiếp tục; các lần chào bị từ chối/bận vẫn tính quota cơ hội nhưng chỉ tốn 1 năng lượng |
| NPC đã quen | Tối đa 8 phiên sâu/ngày |
| Tổng mọi NPC | Tối đa 12 phiên sâu/ngày với người trưởng thành khỏe mạnh |
| Gia đình/bạn đời/con cái | Sinh hoạt thường nhật không tính phiên sâu; đối thoại quan trọng vẫn tính |
| Công việc/học tập bắt buộc | Không tính vào trần xã hội, nhưng tốn thời gian/mệt nếu kéo dài |

Nếu người chơi dùng hết 30 quota cơ hội, phần lớn sẽ dừng ở xem hồ sơ, chào ngắn, bận/từ chối hoặc chờ trả lời; chỉ một phần thành phiên sâu. Điều này giữ quota khám phá rộng nhưng đời sống vẫn có nhịp.

### 5.4. Giới hạn từng NPC

| Quan hệ/trạng thái | Giới hạn chuẩn |
|---|---|
| Người lạ chưa phản hồi | 1 lần tiếp cận; 1 lời nhắc lịch sự sau 24–72 giờ nếu kênh cho phép; sau đó cooldown 7 ngày |
| Người mới đang trò chuyện | 1 phiên sâu/ngày; có thể nhắn ngắn xác nhận lịch hẹn không tính phiên mới |
| Người quen/bạn bè | 2 phiên sâu/ngày; phiên thứ ba chỉ khi có biến cố/lời hứa/khẩn cấp |
| Bạn thân/người yêu/bạn đời | 3 phiên sâu/ngày; sinh hoạt thường nhật không tính, nhưng spam kiểm soát/ghen tuông vẫn bị ghi nhận |
| Gia đình/con cái | Không khóa chăm sóc cần thiết; đối thoại sâu vẫn chịu năng lượng/mood/lịch |
| Đồng nghiệp/khách hàng | Tương tác công việc theo ca/dự án; tán tỉnh ngoài giờ chịu giới hạn như người quen và ranh giới công sở |
| NPC đã từ chối rõ | Cooldown 7–14 ngày tùy lý do; không nhắn qua kênh khác để lách |
| NPC đặt ranh giới/chặn | Khóa phạm vi liên quan; chặn là khóa liên lạc cho tới khi NPC chủ động mở lại, nếu có |
| Người yêu cũ sau chia tay | Cooldown hòa giải 14 ngày; chỉ liên lạc việc chung/tài sản/con cái nếu cần |

Giới hạn từng NPC reset theo ngày địa phương của người chơi, nhưng cooldown nhiều ngày tính theo thời gian game tuyệt đối và không reset bởi đổi múi giờ.

### 5.5. Thời gian, lịch và độ trễ phản hồi

- Mỗi phiên chiếm thời gian game thật: chào ngắn 5–15 phút, chat sâu 20–60 phút, gọi 15–45 phút, hẹn 1–4 giờ, du lịch nửa ngày/cả ngày.
- NPC trả lời theo lịch: đang làm/học/ngủ/chăm con/di chuyển có thể trả lời sau vài giờ; NPC chủ động có khung giờ riêng.
- Người chơi không thể chồng nhiều hẹn cùng giờ. UI cảnh báo trùng lịch, thời gian di chuyển và nguy cơ thất hẹn.
- Nhắn khuya làm giảm thoải mái nếu NPC chưa đồng ý kênh/giờ liên lạc; bạn đời/gia đình có thỏa thuận riêng.
- Cuối tuần, ngày lễ, mùa du lịch, sự kiện địa phương tăng cơ hội gặp nhưng cũng tăng cạnh tranh, giá cả và mệt.
- Đồng hồ header gọn chỉ hiện giờ:phút; popover chi tiết hiện lịch, năng lượng xã hội, quota và cooldown sắp mở.

### 5.6. Mood, năng lượng và trạng thái NPC

NPC có các trạng thái ngày:

```ts
type NpcDailyState = {
  dateKey: string;
  mood: "bright" | "calm" | "tired" | "stressed" | "sad" | "irritated" | "busy";
  socialEnergy: number;      // 0..100 nội bộ
  availability: "free" | "limited" | "busy" | "unavailable" | "sleeping";
  stress: number;
  healthFlags: string[];
  scheduleBlocks: ScheduleBlock[];
  interactionCount: number;
  lastInteractionAt?: string;
  irritation: number;
};
```

- Mood đổi theo giấc ngủ, công việc, tiền, sức khỏe, gia đình, thời tiết, sự kiện và ký ức gần đây.
- NPC mệt/bận có thể hoãn mà không giảm hứng thú dài hạn nếu người chơi tôn trọng.
- NPC đang vui/cởi mở không tự động đồng ý mọi phạm vi.
- NPC khó chịu vì spam cần thời gian nguội; tặng quà đắt không xóa khó chịu ngay.
- Người chơi mệt/stress/say/bệnh có đáp án kém tinh tế hơn, dễ hiểu sai tín hiệu và tăng rủi ro thất hẹn.

---

## 6. Chống spam và farm quan hệ

### 6.1. Hành vi bị tính spam

- Nhắn nhiều lần khi NPC chưa trả lời, đặc biệt đổi kênh để gây áp lực.
- Lặp cùng câu khen, quà, lời mời hẹn, tỏ tình, xin lỗi, đề nghị thân mật.
- Tặng quà dồn dập để mua điểm.
- Hỏi riêng tư, tán tỉnh hoặc chạm thân mật sau khi NPC dè chừng/đặt ranh giới.
- Dùng bạn chung, tài khoản phụ, sự kiện hoặc công sở để lách chặn/cooldown.
- Save/reload, revert trong cùng nhánh, đổi múi giờ, đổi tên hành động để reroll hoặc reset giới hạn.

### 6.2. Giảm hiệu quả và tăng khó chịu

Hiệu quả điểm lặp lại theo cùng NPC/hành động/bối cảnh:

| Lần lặp trong cửa sổ ngắn | Hiệu quả điểm | Khó chịu |
|---|---:|---:|
| Lần đầu đúng ngữ cảnh | 100% | 0 |
| Lần hai | 65% | +0–1 |
| Lần ba | 40% | +1–2 |
| Lần bốn | 25% | +2–4 |
| Từ lần năm | 10–15% | +4 trở lên, nguy cơ ranh giới/chặn |

- Điểm cộng vẫn bị trần ngày/tuần theo `point-balance-context.md`.
- Hành động mới lạ, đúng sở thích, đúng thời điểm hoặc giải quyết nhu cầu thật có hiệu quả tốt hơn lặp máy móc.
- Xin lỗi chân thành một lần có thể giảm khó chịu ít; xin lỗi lặp lại để ép trả lời làm tăng khó chịu.
- NPC nhớ spam trong ký ức và kể lại qua callback, bạn chung hoặc danh tiếng nếu nghiêm trọng.

### 6.3. Ledger chống farm

Mọi giới hạn dùng ledger bền vững:

```ts
type RelationshipDailyLedger = {
  branchId: string;
  dateKey: string;
  timezone: string;
  encounterQuota: { randomUsed: number; appUsed: number };
  socialEnergySpent: number;
  meaningfulSessions: number;
  perNpc: Record<string, {
    approaches: number;
    deepSessions: number;
    unansweredNudges: number;
    gifts: number;
    lastActionAt?: string;
    irritation: number;
  }>;
  actionKeys: Record<string, number>;
};
```

- Ledger lưu cùng save, export/import và checkpoint.
- Reload không hồi năng lượng, quota, phiên hoặc cooldown.
- Revert tạo nhánh mới từ checkpoint; trong nhánh mới ledger bắt đầu từ trạng thái checkpoint, không cộng dồn lợi ích từ nhánh cũ.
- Đổi múi giờ không reset hai lần trong 20 giờ game.
- NPC ID ổn định qua app, danh bạ, gia phả, công ty và storylet; đổi kênh không tạo NPC mới.

---

## 7. UI/UX

### 7.1. Hub Quan hệ

Hub hiển thị gọn:

1. **Hôm nay:** quota random/app, năng lượng xã hội, số phiên sâu còn lại, lịch hẹn.
2. **Đang chờ:** NPC chưa trả lời, NPC chủ động, lời hứa, cooldown sắp mở.
3. **Danh bạ:** lọc gia đình, bạn bè, hẹn hò, công sở, người yêu cũ, đã chặn.
4. **Tín hiệu cần chú ý:** NPC muốn nói tiếp, đang bận, đặt ranh giới, ghen/nghi ngờ, sắp sinh nhật/kỷ niệm.

Không biến hub thành bảng số dày đặc. Chi tiết mở theo thẻ/bottom sheet.

### 7.2. Thẻ NPC và nút hành động

Thẻ NPC hiện:

- avatar, tên, khoảng tuổi, thành phố, quan hệ hiện tại;
- tín hiệu hiện tại + lý do;
- thông tin công khai/chia sẻ và mức xác minh;
- lịch khả dụng ở mức phù hợp quan hệ;
- giới hạn hôm nay với NPC này, ví dụ `Đã trò chuyện sâu 1/1 hôm nay`;
- cooldown/ngày mở lại nếu có;
- nút hành động ghi chi phí: `Chat sâu · 2 năng lượng`, `Mời cafe · 5 năng lượng + 2 giờ`, `Dùng 1 lượt app`.

Hành động khóa phải nói rõ lý do và điều kiện mở, không chỉ làm mờ nút.

### 7.3. Màn hình đối thoại

- Scene/avatar NPC lớn, bối cảnh địa điểm/app, biểu cảm/mood rõ.
- Tín hiệu hiện tại cập nhật sau mỗi lượt bằng chữ ngắn.
- Đáp án 3–5 lựa chọn, luôn có lối giảm tốc/kết thúc lịch sự khi phù hợp.
- Thay đổi điểm chỉ hiện tối đa 3 mục chính và lý do, ví dụ `Thoải mái +2 · bạn tôn trọng nhịp của cô ấy`.
- Khi NPC đặt ranh giới, UI dừng lựa chọn ép buộc và chuyển sang tôn trọng/xin lỗi ngắn/kết thúc.
- Mobile: đáp án không bị dock che, thẻ tín hiệu cố định gọn, không tràn ngang.

### 7.4. Thông báo điện thoại

- Thông báo match, NPC trả lời, NPC chủ động, lịch hẹn, cooldown mở, sinh nhật/kỷ niệm.
- Banner/trả lời nhanh chỉ dùng đáp án ngắn an toàn; đối thoại sâu mở app tương ứng.
- Giờ yên lặng/Focus tôn trọng lịch ngủ của người chơi và NPC.
- Badge không khuyến khích spam; NPC chưa trả lời không tạo thông báo nhắc liên tục.

---

## 8. Cân bằng theo giai đoạn quan hệ

| Giai đoạn | Tín hiệu trọng tâm | Giới hạn/nhịp kỳ vọng |
|---|---|---|
| Người lạ | Cởi mở, thoải mái, khả dụng | 1 tiếp cận, đọc phản hồi, không dồn dập |
| Đang làm quen | Hứng thú, tin tưởng ban đầu | 1 phiên sâu/ngày, vài ngày mới trao đổi liên lạc/gặp |
| Bạn bè | Thoải mái, tương thích, lịch chung | 2 phiên sâu/ngày, hoạt động nhóm/sở thích |
| Tìm hiểu/hẹn hò | Hứng thú, tin tưởng, ranh giới, thỏa thuận | Hẹn có chi phí/lịch, điểm tăng chậm, ghen/nghi ngờ nếu thiếu minh bạch |
| Người yêu/bạn đời | Tin tưởng, tôn trọng, đời sống chung | 3 phiên sâu/ngày, sinh hoạt thường nhật không farm điểm |
| Gia đình/con cái | Chăm sóc, trách nhiệm, ký ức | Không khóa chăm sóc cần thiết, nhưng mệt/lịch/tiền vẫn giới hạn |
| Người yêu cũ | Ký ức, ranh giới, điều kiện hòa giải | Cooldown dài, không spam xin quay lại |

Nhịp kỳ vọng: người lạ → nói tiếp trong vài ngày; làm quen → hẹn đầu sau vài phiên; hẹn hò → chốt quan hệ sau tuần/tháng; hôn nhân cần lịch sử, tài chính, gia đình và chuẩn bị thực tế, không max trong vài ngày farm quà/chat.

---

## 9. Dữ liệu và engine

### 9.1. Relationship record bổ sung

```ts
type RelationshipConsentRecord = {
  npcId: string;
  stage: string;
  scopes: Record<ConsentScope, {
    state: ConsentState;
    conditions: string[];
    updatedAt: string;
    cooldownUntil?: string;
  }>;
  signals: {
    openness: number;
    comfort: number;
    interest: number;
    availability: number;
    irritation: number;
    lastReasonKeys: string[];
  };
  profileKnowledge: Record<string, {
    value: unknown;
    source: "public" | "observed" | "shared" | "verified" | "rumor";
    confidence: number;
    learnedAt: string;
  }>;
  boundaries: string[];
  memories: string[];
};
```

### 9.2. Quy tắc tính tín hiệu

```text
signal = basePersonality
       + compatibility
       + contextSafety
       + approachQuality
       + memoryEffect
       + mood/energy/schedule
       + reputation
       - spam/irritation
       - boundaryViolation
       + seededNoise
```

- Mỗi trục có công thức/trọng số riêng; không dùng một điểm tổng cho mọi phạm vi.
- Ranh giới rõ và điều kiện tuổi/an toàn là cổng cứng, không bị điểm cao ghi đè.
- Seed theo `branchId + npcId + dateKey + encounterId` để reload không reroll.
- Khi trạng thái thật thay đổi, tín hiệu mới được tính lại và ghi lý do.

### 9.3. Save, revert và đồng bộ

- Lưu quota, năng lượng, ledger từng NPC, cooldown, trạng thái đồng ý, hồ sơ đã biết, ký ức, lịch hẹn và mood ngày.
- Export/import giữ NPC ID, gene/avatar, quan hệ, ranh giới và ledger.
- Revert về checkpoint khôi phục đúng trạng thái tại checkpoint và tạo nhánh riêng; không giữ lợi ích tương lai.
- Điện thoại, hub Quan hệ, Khám phá, công ty, gia phả và storylet dùng cùng relationship record.

---

## 10. Thứ tự triển khai

### Đợt 1 — Tín hiệu và giới hạn cốt lõi

- Hồ sơ bốn lớp thông tin, thẻ tín hiệu năm trục dạng định tính.
- Trạng thái đồng ý theo phạm vi cho chào hỏi/chat/liên lạc/gặp/hẹn.
- Năng lượng xã hội, trần phiên tổng/từng NPC, ledger chống reload.
- Đối thoại làm quen 3–8 lượt với checkpoint đồng ý và lối kết thúc lịch sự.

### Đợt 2 — Lịch, mood và chống spam sâu

- Lịch NPC, độ trễ trả lời, mood/năng lượng ngày, trùng lịch/di chuyển.
- Giảm hiệu quả lặp, khó chịu, ranh giới/chặn/báo cáo, danh tiếng cư xử.
- NPC chủ động theo ký ức/lịch, thông báo điện thoại và giờ yên lặng.

### Đợt 3 — Quan hệ dài hạn

- Thỏa thuận độc quyền/mở/casual, ghen/nghi ngờ/bằng chứng.
- Hôn nhân, gia đình, con cái, người yêu cũ, hòa giải/ly hôn dùng cùng consent/limit engine.
- QA mô phỏng 30/90 ngày, cân bằng điểm và kiểm chứng save/revert.

---

## 11. Acceptance tests

### 11.1. Hồ sơ và thông tin NPC

- **CONSENT-01:** Thẻ người mới chỉ hiện thông tin công khai/quan sát được; không hiện bí mật, địa chỉ, lịch trình chi tiết hoặc chỉ số ẩn.
- **CONSENT-02:** Thông tin NPC tự chia sẻ chỉ mở sau đối thoại/tin tưởng phù hợp và ghi nguồn/thời điểm học được.
- **CONSENT-03:** Tin đồn, hồ sơ tự khai, quan sát và thông tin đã kiểm chứng được gắn nhãn nguồn/độ tin cậy khác nhau.
- **CONSENT-04:** Tình trạng quan hệ chưa chia sẻ hiển thị `Chưa chia sẻ`, không tự suy diễn độc thân.
- **CONSENT-05:** Hồ sơ chưa xác minh có dấu hiệu catfish/lừa đảo và lựa chọn kiểm chứng an toàn.
- **CONSENT-06:** NPC đổi việc/chuyển nhà/chia tay không tự cập nhật hồ sơ nếu người chơi chưa có nguồn tin.
- **CONSENT-07:** Avatar/gene/tên/NPC ID nhất quán qua app, danh bạ, chat, gia phả, công ty và storylet.

### 11.2. Tín hiệu đồng ý

- **CONSENT-08:** UI hiện tín hiệu bằng chữ + biểu tượng + lý do; không chỉ dùng màu và không hiện xác suất thắng chính xác.
- **CONSENT-09:** Năm trục cởi mở/thoải mái/hứng thú/khả dụng/ranh giới có thể cho kết quả khác nhau trên cùng NPC.
- **CONSENT-10:** NPC hứng thú nhưng bận hiển thị hoãn vì lịch, không bị ghi là từ chối tình cảm.
- **CONSENT-11:** NPC cởi mở làm bạn nhưng không hẹn hò có trạng thái đồng ý khác nhau theo phạm vi.
- **CONSENT-12:** Đồng ý chat không tự mở trao đổi liên lạc, gặp mặt, hẹn hò, tán tỉnh hoặc thân mật.
- **CONSENT-13:** Đồng ý có điều kiện hiển thị và áp dụng đúng điều kiện nơi công cộng/giờ liên lạc/mức công khai.
- **CONSENT-14:** NPC rút lại đồng ý hoặc đặt ranh giới thì hành động liên quan khóa ngay và có lối kết thúc lịch sự.
- **CONSENT-15:** Tín hiệu đổi theo mood, lịch, bối cảnh, cách tiếp cận, ký ức và danh tiếng; không cố định theo ngoại hình/tiền.
- **CONSENT-16:** Reload không reroll tín hiệu/câu trả lời của cùng encounter.

### 11.3. Đối thoại nhiều lượt

- **CONSENT-17:** Chào hỏi nhanh có 2–4 lượt; làm quen app 4–8 lượt; hẹn đầu 6–10 lượt; mỗi lượt 3–5 đáp án.
- **CONSENT-18:** Đáp án đổi theo tính cách, tuổi, nghề, nơi sống, mood, quan hệ và ký ức NPC.
- **CONSENT-19:** Trước trao đổi liên lạc/gặp/hẹn/thân mật có checkpoint hỏi ý tự nhiên.
- **CONSENT-20:** Người chơi luôn có lựa chọn giảm tốc, đổi chủ đề, kết thúc lịch sự hoặc đặt ranh giới khi phù hợp.
- **CONSENT-21:** Tôn trọng từ chối cộng điểm tin tưởng/tôn trọng ít; cố ép bị trừ điểm và ghi ký ức.
- **CONSENT-22:** Kết quả làm quen gồm nói tiếp, trao đổi liên lạc, kết bạn, hẹn gặp, hoãn, xã giao, ghosting, từ chối, ranh giới/chặn.
- **CONSENT-23:** NPC có thể chủ động nhắn lại sau vài giờ/ngày vì ký ức tốt; tần suất bị giới hạn chống spam.

### 11.4. Giới hạn ngày và từng NPC

- **CONSENT-24:** Quota người mới giữ đúng 10 random + 20 app/ngày game và hiển thị riêng khỏi năng lượng xã hội.
- **CONSENT-25:** Người trưởng thành khỏe mạnh bắt đầu ngày với 20 năng lượng xã hội; chi phí hành động hiển thị trước khi bấm.
- **CONSENT-26:** Một phiên chat nhiều lượt chỉ tính một phiên và một lần chi phí năng lượng, không tính từng câu thoại.
- **CONSENT-27:** Tổng phiên sâu không vượt 12/ngày với người trưởng thành khỏe mạnh, trừ biến cố khẩn cấp có hệ quả mệt.
- **CONSENT-28:** Người mới đang trò chuyện tối đa 1 phiên sâu/ngày; nhắn xác nhận lịch hẹn không tính phiên mới.
- **CONSENT-29:** Bạn bè tối đa 2 phiên sâu/ngày; bạn thân/người yêu/bạn đời tối đa 3 phiên sâu/ngày.
- **CONSENT-30:** Sinh hoạt thường nhật với gia đình/bạn đời không farm điểm và không khóa chăm sóc cần thiết.
- **CONSENT-31:** NPC chưa trả lời chỉ nhận tối đa 1 lời nhắc lịch sự sau 24–72 giờ, sau đó cooldown 7 ngày.
- **CONSENT-32:** Hết quota người mới vẫn tương tác được với danh bạ trong giới hạn năng lượng/từng NPC.
- **CONSENT-33:** Hết năng lượng xã hội gợi ý hoãn; cố thêm gây mệt/giảm chất lượng và ảnh hưởng ngày hôm sau.
- **CONSENT-34:** Giới hạn reset theo ngày địa phương; đổi múi giờ không reset hai lần trong 20 giờ game.

### 11.5. Lịch, mood, năng lượng NPC

- **CONSENT-35:** NPC có lịch học/làm/ngủ/gia đình/di chuyển và độ trễ trả lời phù hợp.
- **CONSENT-36:** Nhắn khuya khi chưa đồng ý giờ liên lạc làm giảm thoải mái; thỏa thuận riêng với bạn đời/gia đình được tôn trọng.
- **CONSENT-37:** NPC mệt/stress/bệnh có thể hoãn mà không giảm hứng thú dài hạn nếu người chơi tôn trọng.
- **CONSENT-38:** Người chơi mệt/stress/say/bệnh dễ hiểu sai tín hiệu, nói sai và thất hẹn hơn.
- **CONSENT-39:** Hẹn trùng lịch hoặc thiếu thời gian di chuyển bị cảnh báo trước khi xác nhận.
- **CONSENT-40:** Cuối tuần/lễ/hội tăng cơ hội gặp nhưng cũng tăng cạnh tranh, chi phí và mệt theo bối cảnh.

### 11.6. Chống spam, điểm và ranh giới

- **CONSENT-41:** Lặp cùng hành động với cùng NPC giảm hiệu quả 100% → 65% → 40% → 25% → 10–15%.
- **CONSENT-42:** Điểm thường +0–2, tốt +2–4, bước ngoặt +5–8; không nhảy +10–20 từ hành động thường.
- **CONSENT-43:** Spam sau ranh giới tăng khó chịu, có thể dẫn tới chặn/báo cáo và ký ức/danh tiếng xấu.
- **CONSENT-44:** Đổi kênh app/chat/gọi/gặp/bạn chung không reset giới hạn, cooldown, khó chịu hoặc chặn.
- **CONSENT-45:** Quà đắt không mua đứt đồng ý và không xóa khó chịu/ranh giới ngay.
- **CONSENT-46:** Save/reload không hồi quota, năng lượng, phiên, cooldown hoặc reroll match/câu trả lời.
- **CONSENT-47:** Revert tạo nhánh ledger riêng từ checkpoint và không giữ lợi ích từ nhánh tương lai.

### 11.7. Tuổi, an toàn và quan hệ đã có bạn đời

- **CONSENT-48:** Trẻ em không có dating/tán tỉnh/thoại 18+/hẹn riêng người lớn; tương tác phù hợp tuổi và an toàn.
- **CONSENT-49:** Thiếu niên không có nội dung tình dục explicit, ảnh riêng tư hoặc hẹn riêng nguy hiểm.
- **CONSENT-50:** Nội dung người lớn chỉ mở khi mọi bên từ 18 tuổi, opt-in và đồng thuận rõ; dừng bất kỳ lúc nào, fade-to-black.
- **CONSENT-51:** Đã có bạn gái/bạn trai/vợ/chồng vẫn tìm người khác được; thỏa thuận độc quyền/mở/casual quyết định rủi ro và hệ quả.
- **CONSENT-52:** NPC có thể từ chối vì thỏa thuận độc quyền, yêu cầu minh bạch, đề nghị quan hệ mở hoặc kết thúc.
- **CONSENT-53:** Người chơi có thể từ chối, hoãn, đặt ranh giới, chặn NPC chủ động và hệ thống tôn trọng lựa chọn đó.

### 11.8. UI/UX và đồng bộ

- **CONSENT-54:** Hub Quan hệ hiện quota, năng lượng xã hội, phiên còn lại, lịch hẹn, NPC chờ trả lời và cooldown sắp mở.
- **CONSENT-55:** Thẻ NPC hiện tín hiệu + lý do, lớp thông tin, giới hạn hôm nay và chi phí hành động.
- **CONSENT-56:** Hành động khóa ghi rõ lý do, điều kiện mở và ngày/giờ mở lại.
- **CONSENT-57:** Màn hình đối thoại hiện tối đa 3 thay đổi điểm chính kèm lý do ngữ cảnh.
- **CONSENT-58:** Điện thoại, hub Quan hệ, Khám phá, công ty, gia phả và storylet dùng cùng relationship record.
- **CONSENT-59:** Desktop/mobile không tràn ngang; tín hiệu, đáp án, quota và giới hạn không bị dock che.
- **CONSENT-60:** Export/import giữ NPC ID, hồ sơ đã biết, trạng thái đồng ý, ranh giới, ký ức, ledger và lịch hẹn.

---

## 12. Điều kiện nghiệm thu tổng thể

Tính năng đạt khi đồng thời có:

1. hồ sơ NPC mở dần theo lớp thông tin và nguồn tin;
2. tín hiệu đồng ý năm trục, hiển thị định tính kèm lý do;
3. đồng ý tách theo phạm vi, có điều kiện và rút lại được;
4. đối thoại làm quen nhiều lượt với checkpoint hỏi ý;
5. quota người mới 10 random + 20 app/ngày game;
6. năng lượng xã hội, trần phiên tổng và giới hạn từng NPC;
7. lịch/mood/năng lượng/độ trễ phản hồi của NPC và người chơi;
8. chống spam, giảm hiệu quả lặp, điểm cộng ít theo ngữ cảnh;
9. ranh giới/chặn/cooldown không bị lách bằng đổi kênh, reload hoặc đổi múi giờ;
10. UI desktop/mobile rõ tín hiệu, chi phí, giới hạn và lý do khóa.

Nếu chỉ có nút “Làm quen”, thanh tình yêu hoặc xác suất match ẩn mà không có hồ sơ mở dần, tín hiệu quan sát được, đồng ý theo phạm vi, giới hạn ngày/từng NPC và hệ quả spam, tính năng chưa đạt.
