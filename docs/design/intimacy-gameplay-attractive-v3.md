# Một Đời · Lifeline — Gameplay have sex hấp dẫn v3

> Trạng thái: đặc tả nghiệm thu để builder triển khai và lái UI thật.  
> Phạm vi: quan hệ thân mật/have sex giữa nhân vật trưởng thành, tập trung làm cho cảnh **có nhịp, có cá tính, có lựa chọn và có dư âm**, thay vì bấm một nút rồi nhận toast điểm.  
> Tài liệu liên quan: `relationship-intimacy-expanded.md`, `intimacy-scene-pacing-pregnancy.md`, `relationship-profile-intimacy.md`, `relationship-consent-daily-limits.md`, `pregnancy-contraception-mechanics.md`, `strong-personality-adult-dialogue.md`, `relationship-bug-audit.md`, `identity-consistency-match.md`, `age-lifecycle-events-matrix.md`, `adaptive-bgm-copyright-safe.md`.

---

## 0. Kết luận thiết kế

Phần have sex hiện chưa đủ hấp dẫn nếu trải nghiệm chỉ gồm:

1. Mở hồ sơ NPC.
2. Bấm “Thân mật/Have sex”.
3. Chọn A/B/C hoặc Skip.
4. Fade-to-black.
5. Nhận điểm, cooldown và có thể một thông báo thụ thai.

V3 đổi trọng tâm thành một vòng lặp có thể chơi lại:

**Đọc tín hiệu → tạo không khí → NPC đáp/trêu/hỏi ngược → thương lượng nhịp và ranh giới → lựa chọn đánh đổi → fade-to-black → aftercare → ký ức/callback làm thay đổi quan hệ sau đó.**

Sức hấp dẫn không đến từ nội dung explicit. Nó đến từ:

- NPC có ham muốn, cá tính, mục tiêu và quyền chủ động riêng.
- Người chơi phải đọc đúng người, đúng lúc, đúng bối cảnh.
- Mỗi lựa chọn đổi nhịp cảnh, không chỉ đổi một câu thoại trang trí.
- Cảnh có cao trào cảm xúc, tình tiết bất ngờ và dư âm nhiều ngày.
- Hai nhân vật dần hiểu sở thích, thói quen, biệt danh, kỷ niệm và ranh giới của nhau.
- Cùng một NPC nhưng khác địa điểm, trang phục, âm nhạc, tâm trạng, giai đoạn quan hệ sẽ cho cảnh khác nhau.
- Từ chối, hoãn, đổi nhịp hoặc dừng cảnh cũng là gameplay có chiều sâu, không phải màn hình thất bại.

Mục tiêu không phải “thắng để được have sex”. Mục tiêu là tạo một khoảnh khắc thân mật **tự nguyện, hợp gu, đúng nhịp và đáng nhớ** cho cả hai.

---

## 1. Nguyên tắc bất biến

### 1.1. Tuổi và nội dung

- Chỉ mở khi **cả nhân vật người chơi và NPC đều từ 18 tuổi trở lên**.
- 18+ là mặc định của game, không thêm option/opt-in làm loãng luồng; cổng tuổi vẫn là hard gate tuyệt đối.
- Dưới 18: không sex talk gợi dục, không outfit/pose/thoại sexualize, không khối Thân mật/Have sex, không NPC người lớn tán tỉnh.
- Không explicit text, không mô tả chi tiết hành vi tình dục, không nudity trên ảnh/model.
- Have sex luôn **fade-to-black**. Trước fade là tán tỉnh, thương lượng, không khí và đồng thuận; sau fade là aftercare, cảm xúc và hệ quả.
- Ảnh hero/profile/dating/event chỉ gợi cảm tasteful cho người trưởng thành, đúng dress code và đúng identity.

### 1.2. Đồng thuận và agency

- Ham muốn không phải đồng thuận.
- Trang phục gợi cảm, BGM, địa điểm riêng tư, quà, tiền, danh tiếng, đã kết hôn/sống chung đều **không tự động là đồng thuận**.
- Đồng thuận phải rõ theo phạm vi: trò chuyện gợi cảm, gần gũi, have sex, qua đêm, quay/chụp/đăng nội dung là các phạm vi riêng.
- NPC có thể chủ động, đồng ý, đồng ý có điều kiện, chưa chắc, hoãn, đổi nhịp, từ chối hoặc rút lại đồng thuận bất cứ lúc nào.
- Người chơi cũng có quyền từ chối NPC chủ động, đặt ranh giới, chặn hoặc rời cảnh mà không bị phạt vô lý.
- Rút lại đồng thuận phải dừng ngay, không biến thành minigame thuyết phục.
- Bratty/dominant/tease chỉ là phong cách giao tiếp đồng thuận; không dùng để ép buộc, thao túng hoặc vượt ranh giới.
- Quà/tiền không mua đồng ý. Tặng đúng gu chỉ có thể tăng thiện cảm/trust trong giới hạn nhỏ.

### 1.3. Identity và dữ liệu

- Mọi ảnh trong cảnh phải khóa cùng `person_id + identity_id + gene_id + seed + reference portrait`.
- Không lấy ảnh photoreal/Douyin/event random khác mặt gán cho NPC có tên.
- Thiếu variant đúng identity thì dùng cutout/portrait đúng identity trên plate bối cảnh; tuyệt đối không fallback mặt khác.
- NPC đã có tương tác sâu phải là `Person` bền vững trong graph quan hệ. Tình một đêm hai bên chấp thuận và chọn lưu danh bạ phải xuất hiện trong Danh bạ ngay sau commit, còn nguyên sau reload.
- Outcome, thụ thai, STI, callback và ký ức phải idempotent; reload/Skip/bấm đúp không reroll.

### 1.4. Logic thực tế

- Cảnh tiêu tốn thời gian game, năng lượng, giấc ngủ, tiền/địa điểm nếu có và ảnh hưởng lịch hôm sau.
- NPC có lịch sống, công việc, mệt mỏi, tâm trạng, gia đình, bạn đời, cam kết độc quyền và đời sống riêng.
- Thai kỳ/STI chỉ tính khi điều kiện sinh học và hành vi trong mô phỏng phù hợp; không random vô cớ.
- Ghen, phát hiện ngoại tình, danh tiếng, mang thai, bệnh, xung đột và chia tay phải có chuỗi nhân-quả đọc được.

---

## 2. Trụ cột trải nghiệm

### 2.1. Chemistry có thể cảm nhận

Chemistry không phải một thanh “đủ điểm là mở khóa”. Nó thể hiện qua:

- NPC nhớ chi tiết người chơi từng nói.
- Hai người có nhịp đùa, biệt danh, ánh nhìn, thói quen riêng.
- NPC chủ động nhắn hoặc đổi chủ đề khi thấy hợp.
- Một số tổ hợp ý định/giọng/cử chỉ hợp cá tính NPC hơn hẳn.
- Khi chemistry thấp, cảnh vẫn có thể ấm áp nhưng cần giao tiếp nhiều hơn; không khóa cứng mọi tương tác.

### 2.2. Tension tăng dần

Tension là cảm giác “sắp có điều gì đó xảy ra”:

- Tin nhắn ngắn nhưng có ẩn ý.
- NPC hỏi ngược thay vì trả lời thẳng.
- Khoảng cách, ánh sáng, nhạc, outfit và địa điểm thay đổi theo beat.
- Một tình tiết nhỏ chen vào: mưa lớn, mất điện, bạn cùng nhà sắp về, điện thoại rung, chuyến xe cuối, tiệc sắp tàn.
- Người chơi quyết định tiến thêm, giữ nhịp, trêu lại, hỏi rõ hoặc dừng.

### 2.3. NPC không đứng chờ

NPC phải có ít nhất một trong các hành vi sau trong mỗi cảnh Chậm:

- Chủ động mở lời hoặc đổi chủ đề.
- Trêu/chọc lại theo cá tính.
- Hỏi ngược một câu khiến người chơi phải chọn thái độ.
- Đề xuất đổi địa điểm, nhịp, nhạc, ánh sáng hoặc thời điểm.
- Đặt điều kiện/ranh giới cụ thể.
- Nhắc lại ký ức cũ.
- Chủ động nhắn callback sau cảnh.

### 2.4. Lựa chọn có đánh đổi

Không có đáp án luôn đúng. Ví dụ:

- Ở lại lâu hơn: tăng gần gũi nhưng thiếu ngủ, trễ việc, tăng rủi ro bị phát hiện.
- Chọn khách sạn đẹp: riêng tư và không khí tốt nhưng tốn tiền, cần di chuyển, có thể để lại dấu vết thanh toán.
- Nói thẳng: rõ ràng, hợp NPC direct nhưng có thể làm NPC lãng mạn hụt mood.
- Trêu dai: hợp NPC playful nhưng dễ thành spam nếu lặp.
- Hỏi kỹ ranh giới: tăng trust/comfort, có thể làm tension giảm tạm thời nhưng mở cảnh chất lượng hơn.
- Dừng để chăm sóc khi NPC mệt: không có fade, nhưng tăng trust và callback tốt.

### 2.5. Dư âm dài hơn cảnh

Sau cảnh phải có ít nhất một hệ quả nhìn thấy:

- Tin nhắn sáng hôm sau.
- Biệt danh/thói quen mới.
- NPC nhớ điều người chơi đã làm tốt hoặc làm hụt.
- Thay đổi trust, comfort, desire, jealousy, commitment.
- Lịch thử thai/xét nghiệm nếu phù hợp.
- Lời mời gặp lại, tránh mặt, muốn nói chuyện nghiêm túc hoặc muốn giữ casual.
- Callback sau 3 ngày, 1 tuần, kỷ niệm, sinh nhật, chuyến đi hoặc khi gặp lại.

---

## 3. Mô hình trạng thái

Các chỉ số dưới đây là nội bộ 0–100, UI ưu tiên hiển thị bằng tín hiệu, câu thoại và icon mềm; không biến cảnh thành bảng số khô.

### 3.1. Năm trục chính

| Trục | Ý nghĩa | Tăng khi | Giảm khi | Vai trò gameplay |
|---|---|---|---|---|
| **Chemistry** | Độ hợp gu, nhịp giao tiếp, hấp dẫn lẫn nhau | Đùa hợp, nhớ sở thích, chọn đúng tone, trải nghiệm chung tốt | Lặp thoại, sai gu, ép nhịp, xung đột | Quyết định độ mượt và khả năng NPC đáp lại |
| **Tension** | Căng thẳng lãng mạn/gợi cảm trong cảnh | Ánh nhìn, trêu đúng lúc, gần gũi dần, bối cảnh riêng tư | Ngắt quãng, nói chuyện hành chính, spam, mệt | Tạo nhịp cao trào trước quyết định |
| **Desire** | Ham muốn hiện tại của NPC | Mood tốt, chemistry cao, được tôn trọng, đúng sở thích | Mệt, stress, đau, xung đột, bị ép | Ảnh hưởng NPC chủ động/đồng ý, không thay đồng thuận |
| **Comfort** | Mức thoải mái/an toàn trong khoảnh khắc | Riêng tư, rõ ranh giới, nhịp chậm, aftercare tốt | Địa điểm không phù hợp, bị thúc, thiếu riêng tư, ký ức xấu | Cổng chất lượng và khả năng tiếp tục |
| **Trust** | Niềm tin dài hạn | Giữ lời, tôn trọng từ chối, chăm sóc, minh bạch | Nói dối, ngoại tình bị phát hiện, phá ranh giới | Ảnh hưởng cam kết, callback, tha thứ, chia tay |

### 3.2. Trục phụ

- **Energy:** năng lượng/giấc ngủ của hai bên.
- **Privacy:** mức riêng tư của địa điểm/thời điểm.
- **Jealousy:** ghen và cảm giác bị đe dọa.
- **Commitment:** mức cam kết/thỏa thuận độc quyền.
- **Familiarity:** mức hiểu nhau, mở khóa sở thích/ritual/biệt danh.
- **Boundary clarity:** ranh giới đã rõ đến đâu.
- **Reputation risk:** rủi ro bị nhìn thấy, quay lén, leak, gia đình/công ty biết.
- **Health risk:** tránh thai/STI/sức khỏe, chỉ hiện khi liên quan.

### 3.3. Quy tắc biến thiên

- Thay đổi thường: `0–2` điểm.
- Lựa chọn rất hợp gu hoặc bước ngoặt cảm xúc: `3–4` điểm.
- Sự kiện hiếm như tỏ tình, hòa giải, kỷ niệm, cứu một buổi tối sắp hỏng: tối đa `5–8` điểm ở một trục.
- Không cộng `+10` tràn lan cho một lần bấm.
- Lặp cùng hành động trong cảnh giảm hiệu quả: `100% → 65% → 40% → 25% → 10–15%`.
- Spam sex talk khi NPC không hưởng ứng làm giảm comfort/desire và có thể đóng chủ đề.
- Tôn trọng từ chối không cộng desire ngay, nhưng có thể tăng trust/comfort nhỏ và mở callback sau.
- Điểm quan hệ hiển thị tối đa 3 thay đổi chính kèm lý do ngắn, ví dụ: “Comfort +2 · bạn hỏi rõ nhịp cô ấy muốn”.

### 3.4. Tín hiệu đọc được

UI không nói thẳng “Desire = 73”. Thay vào đó:

- **Muốn rõ:** NPC chủ động rút ngắn khoảng cách, hỏi tiếp, đề xuất nơi riêng tư hơn, nói rõ mong muốn.
- **Hứng thú nhưng cần nhịp:** cười, trêu lại, hỏi ngược, nhưng nhắc mệt/thời gian/ranh giới.
- **Chưa chắc:** trả lời ngắn, đổi chủ đề, nhìn điện thoại, cần thêm riêng tư hoặc muốn nói chuyện trước.
- **Không muốn:** nói rõ không, lùi lại, nhắc bạn đời/ranh giới, muốn về, khó chịu.
- **Cần dừng ngay:** rút lại đồng thuận, đau/mệt/hoảng, say không đủ tỉnh táo, bị ép, có người thứ ba không đồng thuận.

Độ rõ của tín hiệu tăng theo familiarity và kỹ năng giao tiếp. Khi chưa thân, UI có thể ghi “Bạn chưa chắc cô ấy đang trêu hay đang giữ khoảng cách” thay vì tiết lộ đáp án.

---

## 4. Vòng lặp cảnh chuẩn

### 4.1. Pha 0 — Spark

Điểm bắt đầu có thể đến từ:

- NPC chủ động nhắn.
- Sau buổi hẹn, tiệc, chuyến đi, lễ cưới, sinh nhật, hòa giải.
- Gặp lại người cũ.
- Ở nhà cùng bạn đời sau một ngày dài.
- Tin nhắn sex talk khi cả hai trưởng thành và đã có ngữ cảnh phù hợp.
- Callback từ ký ức trước.

UI mở cảnh bằng một câu neo cụ thể, không dùng câu generic:

- “Cô ấy giữ lại chiếc áo khoác của bạn và nhắn: ‘Anh quên đồ, hay cố tình để có cớ quay lại?’”
- “Mưa làm chuyến xe cuối bị hủy. Anh ấy nhìn đồng hồ rồi hỏi bạn muốn chờ ở sảnh hay lên phòng uống trà.”
- “Sau tiệc cưới, vợ bạn vẫn mặc váy dạ hội, đá giày sang một bên và hỏi tối nay có muốn nhảy một bài nữa không.”

### 4.2. Pha 1 — Read

Người chơi quan sát:

- Mood, năng lượng, mức riêng tư.
- Outfit/bối cảnh/ánh sáng/nhạc.
- Tín hiệu NPC.
- Quan hệ hiện tại và thỏa thuận độc quyền.
- Ký ức liên quan được gợi lại.

Có hành động “Quan sát kỹ” hoặc “Hỏi nhẹ” để tăng độ rõ tín hiệu, nhưng tốn một beat và có thể làm tension đổi nhịp.

### 4.3. Pha 2 — Build

Người chơi ghép hành động theo bốn lớp:

1. **Ý định:** khen, trêu, thổ lộ, mời gần hơn, hỏi sở thích, hỏi ranh giới, trấn an, thách thức vui, nhắc kỷ niệm.
2. **Giọng điệu:** ngọt, lãng mạn, hài hước, táo bạo, thẳng thắn, dịu dàng, bí ẩn, tự tin.
3. **Cử chỉ/kênh:** ánh mắt, nắm tay, ngồi gần, khiêu vũ, nhắn tin, gửi ảnh outfit tasteful, chọn nhạc, tắt bớt đèn, pha đồ uống không cồn/rượu nếu phù hợp.
4. **Bối cảnh:** địa điểm, outfit, BGM, ánh sáng, thời gian còn lại, mức riêng tư.

Không bắt người chơi điền đủ bốn lớp mỗi lượt. UI đưa 3–5 lựa chọn soạn sẵn thông minh và một nút “Tùy chỉnh” để ghép sâu hơn.

### 4.4. Pha 3 — NPC đáp và đổi nhịp

NPC không chỉ “thích/không thích”. Phản ứng gồm:

- Đáp lại cùng nhịp.
- Trêu ngược, thách người chơi chứng minh bằng hành động nhỏ.
- Hỏi ngược về ý định/cam kết/sở thích.
- Đề xuất đổi địa điểm/nhạc/outfit/thời điểm.
- Chậm lại, xin thêm thời gian.
- Đặt điều kiện: riêng tư hơn, tắt điện thoại, nói rõ quan hệ, dùng biện pháp an toàn, không qua đêm.
- Từ chối hoặc chuyển sang hoạt động khác.
- Chủ động tiến thêm khi desire/comfort/trust và đồng thuận phù hợp.

### 4.5. Pha 4 — Tradeoff beat

Mỗi cảnh Chậm có ít nhất một tình tiết đánh đổi:

- Thời gian: chuyến xe cuối, ca làm sáng, con sắp thức, bạn cùng nhà sắp về.
- Tiền: khách sạn, taxi, bữa tối, quà, vé.
- Riêng tư: nơi đẹp nhưng đông, nhà riêng nhưng gia đình ở gần.
- Danh tiếng: đồng nghiệp nhìn thấy, fan nhận ra creator, người quen của bạn đời xuất hiện.
- Cảm xúc: NPC muốn nói chuyện cam kết trước, nhớ người cũ, vừa cãi nhau.
- Sức khỏe: mệt, đau đầu, chu kỳ, thuốc, cần xét nghiệm/thử thai.
- An toàn: tránh thai, STI, dị ứng, biện pháp không sẵn có.
- Đạo đức/quan hệ: đang có bạn đời, thỏa thuận mở chưa rõ, người cũ quay lại.

### 4.6. Pha 5 — Threshold

Trước fade, game phải chốt rõ:

- Cả hai trưởng thành.
- Đồng thuận have sex rõ ràng.
- Địa điểm riêng tư phù hợp.
- Tránh thai/STI đã thỏa thuận khi liên quan.
- Không quay/chụp/đăng nếu chưa có đồng thuận riêng.
- Quyền dừng bất cứ lúc nào.
- Qua đêm hay về sau cảnh, nếu NPC có điều kiện.

UI trình bày như một khoảnh khắc điện ảnh, không như form hành chính. Thẻ an toàn chỉ hiện chi tiết khi cần hoặc khi người chơi bấm xem.

### 4.7. Pha 6 — Fade-to-black

- Chuyển cảnh bằng ánh sáng, nhạc, cửa khép, thành phố ngoài cửa sổ, mưa, bình minh hoặc montage ký ức tasteful.
- Không explicit, không mô tả hành vi.
- Thời gian game trôi, năng lượng/giấc ngủ thay đổi.
- Outcome được niêm phong bằng seed/idempotency.

### 4.8. Pha 7 — Aftercare

Aftercare là gameplay, không phải nút đóng cảnh:

- Ôm/nói chuyện, lấy nước, chuẩn bị đồ ăn nhẹ.
- Hỏi NPC cảm thấy thế nào.
- Tắm/rửa mặt, thay đồ thoải mái.
- Đưa về, gọi xe, ở lại ngủ.
- Nhắn tin khi về đến nhà.
- Tôn trọng nhu cầu yên tĩnh/không chạm thêm.
- Bàn chuyện tránh thai, thử thai, xét nghiệm nếu có rủi ro.
- Nói rõ kỳ vọng sau casual/FWB/dating.

Aftercare tốt tăng trust/comfort và mở callback. Aftercare tệ hoặc biến mất có thể làm NPC hụt hẫng, giảm trust, ghost hoặc muốn nói chuyện nghiêm túc.

### 4.9. Pha 8 — Echo

Echo là dư âm sau cảnh:

- Sáng hôm sau: tin nhắn, bữa sáng, đồ để quên, ảnh kỷ niệm tasteful.
- 2–3 ngày sau: NPC nhắc một chi tiết nhỏ.
- 1 tuần sau: lời mời, ghen, muốn xác định quan hệ, thử thai/xét nghiệm.
- Dài hạn: ritual, biệt danh, kỷ niệm, thay đổi cam kết, mang thai, chia tay/hòa giải.

Mỗi cảnh Chậm phải tạo ít nhất một echo. Cảnh Nhanh tạo echo ngắn. Skip vẫn tạo echo rút gọn, không bỏ qua hệ quả.

---

## 5. Sex talk nhiều lượt

### 5.1. Kênh

- Trực tiếp khi ở cùng địa điểm riêng tư hoặc bán riêng tư phù hợp.
- Tin nhắn khi cả hai trưởng thành, đã có ngữ cảnh và NPC hưởng ứng.
- Cuộc gọi/video call tasteful, không explicit hình ảnh.
- Sau buổi hẹn, trước chuyến đi, khi xa nhau, sau hòa giải, kỷ niệm.

### 5.2. Cấu trúc một lượt tốt

Một lượt sex talk hấp dẫn gồm:

1. Người chơi chọn ý định và giọng.
2. NPC đáp theo cá tính, không lặp mẫu.
3. NPC có thể hỏi ngược hoặc thách nhẹ.
4. Người chơi chọn tiếp tục, đổi nhịp, hỏi ranh giới, chuyển chủ đề hoặc hẹn gặp.
5. Hệ thống ghi nhớ sở thích/ranh giới đã học được.

### 5.3. Ví dụ hướng thoại không explicit

- Tease: “Anh nói hay vậy, tối nay định chứng minh bằng cách mời em đi ăn trước chứ?”
- Dominant: “Em thích người biết mình muốn gì. Nói rõ đi, anh muốn buổi tối này đi tới đâu?”
- Romantic: “Em không cần vội. Ngồi gần thêm một chút, kể em nghe điều anh nhớ nhất về lần trước.”
- Cold glam: “Đừng cố gây ấn tượng. Em thích sự tự tin yên tĩnh hơn.”
- Sweet-spicy Douyin: “Nhìn em vậy thôi chứ khó chiều lắm. Anh chọn nhạc đi, sai gu là em trêu cả tối.”
- Traditional fusion: “Em thích mọi thứ chậm và rõ ràng. Nếu anh tôn trọng nhịp của em, mình còn nhiều thời gian.”

Thoại phải thay đổi theo tên, ký ức, địa điểm, outfit, giai đoạn quan hệ và tính cách; cấm dùng một câu cho mọi NPC.

### 5.4. Sở thích được khám phá

NPC có sở thích ẩn/hiện theo lớp:

- Lớp 1, biết sớm: thích lãng mạn/hài hước/thẳng thắn, thích nhạc/ánh sáng/địa điểm.
- Lớp 2, khi thân hơn: thích được trêu, thích chủ động hay được dẫn nhịp, thích aftercare kiểu nào.
- Lớp 3, khi trust cao: ranh giới sâu, nỗi sợ, kỳ vọng cam kết, điều làm họ cảm thấy được trân trọng.

Khám phá sở thích qua hỏi, quan sát và callback; không mở toàn bộ hồ sơ như bảng cheat.

### 5.5. Chống nhàm và chống spam

- Mỗi NPC có ngân sách hưởng ứng theo ngày/tuần và cooldown chủ đề.
- Lặp cùng câu/tone giảm chemistry, tăng khó chịu.
- NPC có thể nói “Hôm nay em mệt, mai nói tiếp” và đóng chủ đề.
- Sex talk không tự động dẫn tới have sex; có thể kết thúc bằng hẹn gặp, ngủ ngon, callback hoặc từ chối.
- Không thưởng điểm chỉ vì gửi nhiều tin nhắn.

---

## 6. Cá tính NPC và cách dẫn cảnh

### 6.1. Mười hai archetype chính

| Archetype | Cách chủ động | Điều làm tăng sức hút | Điều làm tụt mood | Callback đặc trưng |
|---|---|---|---|---|
| Dominant/Chị đại | Dẫn nhịp, hỏi thẳng, đặt điều kiện | Tự tin, rõ ý, tôn trọng quyền kiểm soát của cô ấy | Do dự quá mức, cố lấn át | Nhắn chỉ đạo buổi hẹn tiếp theo |
| Tease | Trêu, thách, giả vờ rút lui | Đáp trả thông minh, hài hước | Nóng vội, lặp câu cũ | Gửi lại chi tiết đã trêu |
| Bratty | Bướng, đòi được chiều, thử phản ứng | Kiên nhẫn, playful, ranh giới rõ | Ép buộc, cáu gắt | Đòi “bù” một buổi hẹn |
| Romantic Sensual | Chậm, ánh mắt, kỷ niệm | Lãng mạn, aftercare, nhớ chi tiết | Thô, vội, chỉ tập trung kết quả | Viết/nhắn một đoạn cảm xúc |
| Bold Nightlife | Táo bạo, thích tiệc/nhạc/ánh đèn | Năng lượng, địa điểm đẹp, tự tin | Kiểm soát, ghen vô lý | Mời tới sự kiện tiếp theo |
| Creator Glamour | Tự tin hình ảnh, livestream, outfit | Tôn trọng riêng tư, hiểu công việc | Đòi quay/đăng, ghen fan | Nhắc lịch stream, rủi ro leak |
| Rebel | Thích phá routine, địa điểm lạ | Phiêu lưu an toàn, không phán xét | Quy củ cứng, kiểm soát | Rủ chuyến đi bất ngờ |
| Elegant Mature | Điềm tĩnh, chọn lọc, ít nhưng chất | Tinh tế, đúng giờ, giao tiếp chín chắn | Trẻ con, khoe khoang | Mời bữa tối riêng |
| Sweet-Spicy Douyin | Cute, makeup/outfit, trêu ngọt | Khen đúng chi tiết, chọn nhạc/ánh sáng hợp | Khen generic, so sánh người khác | Gửi ảnh outfit tasteful, hỏi gu |
| Cold Glam | Ít lời, thử sự kiên nhẫn | Bình tĩnh, không spam, hành động nhất quán | Nài nỉ, khoe tiền | Chủ động nhắn ngắn khi thật sự nhớ |
| Sporty Sexy | Năng động, gym/biển/du lịch | Cùng hoạt động, sức khỏe, vui | Lười vận động, chỉ nói | Rủ tập/bơi/đi biển |
| Traditional Fusion | Kín đáo, rõ cam kết, văn hóa | Tôn trọng gia đình/ranh giới, kiên nhẫn | Vội, thiếu nghiêm túc | Mời ăn cùng gia đình khi trust cao |

Archetype áp dụng cho NPC trưởng thành nói chung; biến thể giới tính/xu hướng không được biến thành khuôn mẫu cứng. 30% NPC có thể lai hai archetype, nhưng hành vi phải nhất quán.

### 6.2. NPC chủ động

Tần suất chủ động phụ thuộc desire, chemistry, trust, lịch sống, tính cách và giai đoạn quan hệ.

- Không spam: tối đa một chủ động thân mật có ý nghĩa mỗi NPC trong một ngày game, trừ callback đã hẹn.
- NPC có thể nhắn trước, rủ gặp, đổi outfit, chọn địa điểm, đề xuất BGM hoặc hỏi người chơi có muốn qua đêm.
- Người chơi từ chối lịch sự: NPC phản ứng theo cá tính, không tự động ghét.
- NPC đang có bạn đời/cam kết độc quyền không chủ động ngoại tình trừ khi storylet và tính cách/hoàn cảnh đã thiết lập rõ; hệ quả ghen/phát hiện phải có thật.

### 6.3. Đổi nhịp

NPC có thể:

- Tăng nhịp khi chemistry/desire/comfort cao.
- Giảm nhịp khi mệt, chưa chắc, cần nói chuyện.
- Chuyển từ sex talk sang hẹn hò, ăn tối, đi dạo, xem phim.
- Dừng cảnh và đề xuất callback.
- Hỏi người chơi muốn chậm/nhanh/skip trong giới hạn đồng thuận.

Đổi nhịp là lựa chọn gameplay, không phải lỗi hệ thống.

---

## 7. Bối cảnh, địa điểm, outfit, BGM và ánh sáng

### 7.1. Công thức dựng cảnh

Một cảnh hấp dẫn = **NPC cá tính + ký ức + địa điểm + outfit + nhạc/ánh sáng + tình tiết đánh đổi + lựa chọn nhịp**.

Builder không được chỉ thay ảnh nền rồi giữ nguyên thoại.

### 7.2. Địa điểm riêng tư phù hợp

- Nhà/phòng riêng khi đủ riêng tư.
- Khách sạn/resort/cabin.
- Phòng trên du thuyền.
- Căn hộ sau buổi hẹn.
- Nhà nghỉ dưỡng/biệt thự thuê.
- Phòng tân hôn sau cưới.
- Lều/glamping riêng tư, an toàn.
- Spa riêng tư cho phần thư giãn/sex talk; have sex chỉ khi bối cảnh riêng tư và quy định địa điểm phù hợp.

Địa điểm công cộng chỉ dùng cho flirt/sex talk nhẹ phù hợp, không have sex nơi công cộng và không gây khó chịu cho người thứ ba.

### 7.3. Bối cảnh mẫu tối thiểu

1. Mưa đêm ở nhà, mất điện, nến và nhạc chậm.
2. Rooftop sau bữa tối, gió và ánh đèn thành phố.
3. Resort biển, outfit đi biển ban ngày chuyển sang váy/áo resort buổi tối.
4. Cabin du thuyền, sóng nhẹ, lịch trình sáng hôm sau.
5. Sau tiệc cưới, váy dạ hội, giày cao gót đặt sang bên.
6. Đêm tân hôn, mệt sau lễ cưới nhưng nhiều cảm xúc.
7. Kỷ niệm yêu nhau, xem lại ảnh cũ.
8. Hòa giải sau cãi nhau, cần nói chuyện trước.
9. Gặp lại người cũ sau nhiều năm.
10. Sinh nhật, bánh, nhạc, bạn bè vừa về.
11. Sau concert/tiệc, tai còn vang nhạc, cần quyết định về hay ở lại.
12. Chuyến công tác, khách sạn, lịch bay sớm.
13. Tết/lễ hội, pháo hoa xa, gia đình ở gần.
14. Spa/yoga, thư giãn, ranh giới cơ thể rõ.
15. Cắm trại/glamping, trời lạnh, lửa trại.
16. Căn hộ mới/tân gia, hộp đồ chưa unpack.
17. Xa nhau lâu, video call tasteful rồi hẹn ngày gặp.
18. Sáng cuối tuần, cà phê, không vội, aftercare kéo dài thành buổi sáng ấm áp.

Mỗi bối cảnh cần ít nhất: opening, 3 beat, 1 tradeoff, 2 phản ứng NPC theo archetype, aftercare và callback.

### 7.4. Outfit theo event

- Biển/pool: bikini/one-piece/resort wear cho nữ trưởng thành theo archetype; nam resort wear.
- Chùa/nhà thờ/nơi thờ tự: lịch sự, kín đáo; không sexualize bối cảnh tôn giáo. Thân mật nếu có phải diễn ra sau, ở nơi riêng tư khác.
- Red carpet/gala/casino: gown/bodycon/suit đẹp, makeup Douyin/glam tùy cá tính.
- Cafe/hẹn hò: cute, satin, váy/áo hợp gu.
- Công sở: lịch sự; flirt chỉ khi không quấy rối, không lạm dụng quyền lực. Cảnh thân mật chuyển ra ngoài giờ/nơi riêng tư.
- Gym/tennis: sporty sexy tasteful cho người trưởng thành.
- Cưới: cô dâu/chú rể/khách mời đúng dress code; đêm tân hôn là cảnh riêng.
- Tang lễ: trang phục tang lịch sự, không gợi cảm hóa; thân mật chỉ là ôm an ủi/aftercare cảm xúc nếu phù hợp, không biến tang lễ thành cảnh sex.

Outfit tăng tension/chemistry chỉ khi hợp sở thích và bối cảnh; không tăng đồng thuận tự động.

### 7.5. BGM và ánh sáng

- Dùng nhạc nguyên bản/CC0 có manifest license; không nhạc/sample có bản quyền.
- Gợi ý family: romantic piano/dây, cafe bossa, đêm mưa, biển/cruise, nightlife funk, hôn lễ, gia đình ấm áp.
- Crossfade 1,5–2,5 giây theo beat; ducking khi thoại/thông báo.
- Có mute/volume/adaptive; chỉ phát sau tương tác đầu tiên; tab ẩn fade rồi pause.
- Ánh sáng đổi theo beat: hoàng hôn → đèn ấm → ánh nến/đèn ngủ → bình minh.
- Không nhấp nháy gây choáng; tôn trọng reduce motion/flashing.

---

## 8. Ba nhịp chơi

### 8.1. Chậm — mặc định hấp dẫn

- 5–9 lượt tương tác.
- Có Read, Build, NPC đáp, tradeoff, threshold, fade, aftercare, echo.
- Mỗi lượt 20–45 giây đọc/chọn trong onboarding; cảnh thường không kéo lê vô ích.
- Người chơi có thể đổi sang Nhanh/Skip giữa cảnh nếu đồng thuận và an toàn đã rõ.

### 8.2. Nhanh — 3 lượt

1. Chọn cách tạo không khí/tone.
2. NPC đáp và đặt điều kiện/đổi nhịp.
3. Chốt đồng thuận/an toàn/aftercare rút gọn rồi fade hoặc hoãn.

Nhanh vẫn phải có cá tính NPC và hệ quả; không phải nút bỏ qua toàn bộ quan hệ.

### 8.3. Skip nhanh

Skip chỉ bỏ qua phần tương tác dài, không bỏ qua:

- Cổng tuổi.
- Đồng thuận rõ.
- Ranh giới và quyền dừng.
- Riêng tư.
- Tránh thai/STI.
- Không quay/chụp/đăng khi chưa đồng ý.
- Aftercare rút gọn.
- Ký ức/callback/hệ quả.

Nếu các điều kiện chưa rõ, Skip phải chuyển thành màn chốt ngắn, không tự động cho qua.

### 8.4. Dừng/hoãn

- Nút “Chậm lại”, “Dừng ở đây”, “Chuyển sang trò chuyện/ăn tối/đi dạo” luôn dễ thấy.
- Dừng đúng lúc có thể tăng trust và mở callback tốt hơn cố tiếp tục.
- NPC rút lại đồng thuận: cảnh dừng ngay, UI chuyển sang chăm sóc/rời đi an toàn.

---

## 9. Kết quả cảnh

### 9.1. Không nhị phân thắng/thua

Kết quả gồm nhiều chiều:

- **Connection:** hai người gần nhau hơn hay xa hơn.
- **Satisfaction:** cảm giác hài lòng chung, diễn đạt tasteful, không explicit.
- **Comfort:** thoải mái, an toàn, được tôn trọng.
- **Trust:** tin tưởng sau cảnh.
- **Desire next:** mong muốn gặp lại.
- **Regret/awkwardness:** hụt hẫng, ngại, muốn nói chuyện lại.
- **Commitment pressure:** muốn xác định quan hệ, giữ casual, hoặc cắt liên lạc.
- **Risk outcome:** thai kỳ, STI, bị phát hiện, danh tiếng, mệt/trễ lịch.

### 9.2. Các kết cục mẫu

- Ấm áp và gần gũi hơn.
- Vui, playful, muốn gặp lại.
- Lãng mạn nhưng NPC muốn cam kết rõ hơn.
- Casual thoải mái, không kỳ vọng thêm.
- Hụt nhịp, cần nói chuyện/aftercare tốt để sửa.
- Hoãn vì mệt/ranh giới, trust tăng.
- Từ chối rõ ràng, quan hệ chuyển hướng.
- Ghen/xung đột vì bạn đời hoặc người cũ.
- Rủi ro sức khỏe cần thử thai/xét nghiệm.
- NPC ghost, tránh mặt hoặc chủ động nhắn lại.

### 9.3. Chất lượng cảnh

Chất lượng phụ thuộc:

- Đọc tín hiệu đúng.
- Tone hợp archetype/sở thích.
- Bối cảnh/outfit/BGM hợp.
- Tôn trọng nhịp và ranh giới.
- Xử lý tradeoff tốt.
- Aftercare phù hợp.
- Ký ức chung và familiarity.

Không dùng một thanh “kỹ năng sex” tăng vô hạn để farm. Kỹ năng giao tiếp/thấu cảm có trần và phụ thuộc từng NPC.

---

## 10. Aftercare, ký ức và callback

### 10.1. Aftercare theo cá tính

- Romantic: ôm, nói chuyện, nhớ chi tiết.
- Dominant: rõ ràng, tôn trọng, hỏi nhu cầu sau cảnh.
- Tease/bratty: đùa nhẹ, đồ ăn, thách buổi hẹn sau.
- Cold glam: yên tĩnh, không hỏi dồn, nhắn ngắn đúng lúc.
- Sporty: nước, giãn cơ, bữa sáng lành mạnh.
- Creator: riêng tư, không điện thoại, không đăng gì.
- Traditional: xác nhận cam kết, đưa về an toàn, lịch gặp gia đình khi phù hợp.

### 10.2. Ký ức

Mỗi cảnh ghi tối đa 1–3 ký ức nổi bật:

- Câu nói đáng nhớ.
- Địa điểm/outfit/nhạc.
- Điều người chơi làm tốt.
- Điều làm NPC hụt hẫng.
- Ranh giới/sở thích mới học được.
- Lời hứa hoặc lịch hẹn.

Ký ức phải được dùng lại trong thoại/callback; không chỉ nằm trong timeline.

### 10.3. Callback

- Ngay sau cảnh: nhắn khi về nhà.
- Sáng hôm sau: cảm xúc, đồ để quên, bữa sáng.
- 2–3 ngày: nhắc chi tiết, mời gặp, hỏi thăm sức khỏe.
- 1 tuần: xác định quan hệ, ghen, thử thai/xét nghiệm nếu có rủi ro.
- 1 tháng/kỷ niệm: ritual, ảnh cũ, địa điểm cũ.
- Khi gặp người mới/bạn đời: ghen hoặc so sánh nếu có cơ sở.

Callback phải đổi lựa chọn/hệ quả thật, không chỉ là tin nhắn trang trí.

---

## 11. Ghen, cam kết và hậu quả quan hệ

### 11.1. Thỏa thuận quan hệ

- Độc quyền, mở, casual, FWB, đang tìm hiểu, ly thân, ex còn liên lạc phải rõ trạng thái.
- Đã có bạn đời vẫn có thể gặp người khác trong gameplay, nhưng nếu vi phạm thỏa thuận thì có rủi ro ghen/phát hiện/xung đột/chia tay.
- Quan hệ mở vẫn có ranh giới: báo trước, không với bạn chung, dùng biện pháp an toàn, không qua đêm, v.v.
- NPC có thể yêu cầu xác định quan hệ sau cảnh thân mật.

### 11.2. Ghen

Ghen tăng theo:

- Cam kết độc quyền.
- Dấu vết: tin nhắn, ảnh, thanh toán khách sạn, mùi nước hoa, về muộn, đồ để quên.
- Tính cách ghen, trust thấp, tiền lệ ngoại tình.
- NPC bạn đời có lịch sống và khả năng phát hiện hợp lý, không toàn tri.

Người chơi có lựa chọn thú nhận, nói dối, trấn an, cắt liên lạc, hòa giải, chia tay. Nói dối có thể qua mặt ngắn hạn nhưng tăng rủi ro dài hạn.

### 11.3. Danh tiếng và riêng tư

- Creator/influencer/model có rủi ro fan nhận ra, leak, stalker, khóa tài khoản.
- Quay/chụp/đăng cần đồng thuận riêng; vi phạm là P0 quan hệ và có hậu quả pháp lý/danh tiếng.
- Đồng nghiệp/cấp trên: tránh lạm dụng quyền lực; HR/xung đột lợi ích nếu liên quan.
- Gia đình/văn hóa có thể phản ứng khác nhau, nhưng không biến thành trừng phạt đạo đức máy móc.

---

## 12. Thai kỳ, tránh thai và STI

### 12.1. Trước fade

Khi có khả năng thụ thai/STI, UI chốt ngắn:

- Biện pháp tránh thai đang dùng.
- Bao cao su/biện pháp rào chắn cho STI.
- NPC có muốn/không muốn có con ở giai đoạn này.
- Điều kiện dừng/đổi biện pháp.
- Lịch thử thai/xét nghiệm nếu có sự cố.

Không biến thành bài giảng dài; chi tiết nằm trong thẻ an toàn mở rộng.

### 12.2. Sau cảnh

- Hiện `% thụ thai lần này` và `% tích lũy chu kỳ` khi phù hợp theo đặc tả pregnancy hiện có.
- Seed deterministic chống reload reroll.
- Có lịch thử thai, triệu chứng mơ hồ, NPC phản ứng theo mong muốn con/cam kết/tài chính.
- Sinh con nhiều lần, sinh đôi/ba, chăm con và gia phả theo hệ hiện có.
- STI có xét nghiệm, điều trị, thông báo bạn tình, kiêng/điều chỉnh hành vi, chi phí và callback.

### 12.3. Không farm thai kỳ

- Không thưởng điểm/tiền chỉ vì mang thai.
- NPC có quyền không đồng ý hành vi có rủi ro thai kỳ.
- Cố tình phá thỏa thuận tránh thai là vi phạm đồng thuận, hậu quả nghiêm trọng; game không trình bày như mẹo thắng.

---

## 13. Điểm, cooldown và chống farm

### 13.1. Điểm ít

- Cảnh thường: quan hệ/trust/comfort cộng `0–2`.
- Cảnh rất hợp gu, aftercare tốt, hòa giải/kỷ niệm: `3–4`.
- Bước ngoặt hiếm: tối đa `5–8` ở một trục, không cộng mọi trục.
- Không cộng điểm chỉ vì số lần have sex.
- Thưởng giao tiếp, tôn trọng ranh giới, nhớ sở thích, aftercare và giữ lời hứa.

### 13.2. Giới hạn

- Quota gặp gỡ giữ chuẩn hiện hành: 10 lượt random miễn phí/ngày game, 20 lượt app/ngày game dùng chung.
- Sex talk sâu có ngân sách theo NPC/ngày; spam giảm hưởng ứng.
- Have sex tiêu tốn thời gian/năng lượng; NPC có lịch và cooldown tự nhiên.
- Nhảy thời gian không hồi quota trong cùng ngày, không farm tiền/điểm.
- Reload/revert/import không reroll outcome, thụ thai, STI hoặc callback.

### 13.3. Chống lặp

- Không lặp nguyên văn opening/beat/callback trong 90 ngày game cho cùng NPC nếu còn biến thể.
- Lặp tone/hành động giảm hiệu quả.
- Cảnh với cùng NPC phải nhắc ký ức hoặc thay đổi theo giai đoạn quan hệ.
- Mục tiêu telemetry: lặp nguyên văn `<5%`, callback thật `≥75%`, NPC chủ động/hỏi ngược xuất hiện trong `≥60%` cảnh Chậm.

---

## 14. UI/UX hấp dẫn

### 14.1. Màn cảnh desktop

- Hero photoreal/painted đúng identity, chiếm khung rõ, không nền trắng trống.
- Background theo địa điểm/giờ/thời tiết; outfit đúng event.
- Panel thoại gọn, tên NPC, tín hiệu mood/comfort bằng câu ngắn.
- Lựa chọn dạng thẻ có ý định + tone; nút tùy chỉnh composer.
- Thanh nhịp cảnh tinh tế: Spark → Build → Threshold → Aftercare → Echo.
- Nút Chậm/Nhanh/Skip, Chậm lại/Dừng luôn rõ.
- BGM indicator nhỏ, mute/volume không che nội dung.
- Không tràn ngang, không scroll lồng, CTA sticky không che thoại.

### 14.2. Mobile

- Ảnh nhân vật gọn nhưng đủ lớn, mặt không bị crop.
- Thoại và lựa chọn vừa một màn hình; lựa chọn dài cuộn trong panel duy nhất.
- Composer mở dạng bottom sheet.
- Nút dừng/đổi nhịp dễ chạm.
- Không để bàn phím che lựa chọn khi nhắn tin.

### 14.3. Hồ sơ Quan hệ

Khối **Thân mật / Have sex** luôn có với NPC trưởng thành từ giai đoạn tìm hiểu, gồm:

- Tín hiệu mood/comfort/desire/ranh giới bằng ngôn ngữ tự nhiên.
- Sở thích đã biết, ký ức gần nhất, callback sắp tới.
- Nút nhắn gợi cảm, hẹn gặp, tạo không khí, hỏi ranh giới.
- Trạng thái cooldown/lịch NPC bằng lý do thực tế, không chỉ “chờ 23:59”.
- Nếu NPC không muốn: hiện rõ và gợi ý hành động tôn trọng khác.

### 14.4. Điện thoại

- Tin nhắn NPC chủ động có badge, trả lời nhanh, typing indicator vừa phải.
- Sex talk qua điện thoại dùng cùng graph/person/identity với hồ sơ Quan hệ.
- Ảnh outfit tasteful chỉ khi NPC tự gửi và đồng thuận; không explicit.
- Chặn/báo cáo/đặt ranh giới dễ thấy.

### 14.5. Accessibility và riêng tư

- Reduce motion, giảm flashing, tắt BGM, tăng cỡ chữ.
- Không dùng màu duy nhất để báo đồng thuận/từ chối; có text/icon.
- Nút thoát nhanh về màn đời sống.
- Không hiện nội dung 18+ trên màn chính khi chưa chọn nhân vật/save.
- Cảnh báo nội dung người lớn ngắn gọn ở lần đầu, không opt-in lặp lại gây phiền.

---

## 15. Dữ liệu và engine

### 15.1. Thực thể tối thiểu

- `Person`: identity, tuổi, archetype, lịch sống, sở thích, ranh giới.
- `Relationship`: giai đoạn, thỏa thuận, trust/comfort/chemistry, jealousy, commitment.
- `IntimacyScene`: seed, context, phase, pace, beats, outcome, idempotency key.
- `ConsentState`: phạm vi, điều kiện, thời điểm, rút lại.
- `Memory`: ký ức, sở thích học được, lời hứa, callback.
- `HealthEvent`: tránh thai, thụ thai, STI, lịch thử/xét nghiệm.
- `Contact`: danh bạ suy ra từ graph, không phải nguồn sự thật riêng.

### 15.2. Transaction

Khi cảnh hoàn tất:

1. Materialize NPC thành Person bền vững nếu chưa có.
2. Ghi relationship/intimacy event/memory/callback/health event.
3. Nếu chọn lưu danh bạ, ghi contact trong cùng transaction.
4. Chỉ báo “đã lưu” sau commit thành công.
5. Reload phải thấy cùng NPC, cùng mặt, cùng lịch sử.

### 15.3. Resolver

Thứ tự resolver:

1. Hard gate tuổi/đồng thuận/an toàn/riêng tư.
2. Lịch sống/mood/năng lượng NPC.
3. Giai đoạn quan hệ/thỏa thuận.
4. Archetype/sở thích/ranh giới/ký ức.
5. Bối cảnh/outfit/BGM/ánh sáng.
6. Lựa chọn người chơi và độ lặp.
7. Seed deterministic cho biến thể/outcome.

Không dùng random thuần để quyết định đồng thuận khi tín hiệu đã rõ.

---

## 16. Nội dung tối thiểu để không nhàm

### 16.1. Quota nội dung

- 18 bối cảnh ở mục 7.3, mỗi bối cảnh tối thiểu 3 beat và 1 tradeoff.
- 12 archetype, mỗi archetype tối thiểu:
  - 24 thoại tán tỉnh/sex talk gợi ý.
  - 12 câu chủ động nhắn.
  - 12 phản ứng hỏi ngược/trêu lại.
  - 8 câu đặt ranh giới/hoãn/từ chối.
  - 8 câu aftercare.
  - 8 callback sáng hôm sau/vài ngày sau.
  - 6 phản ứng ghen/làm hòa/xác định quan hệ.
- Mỗi giai đoạn quan hệ có biến thể riêng: tìm hiểu, casual/FWB, dating, partner, sống chung, hôn nhân, ex, quan hệ mở.
- Thoại phải chèn tên, ký ức, địa điểm, outfit, nhạc, nghề, lịch sống khi phù hợp.

### 16.2. Biến thể procedural có kiểm soát

- Ghép opening + beat + tradeoff + NPC response + aftercare + echo theo seed.
- Chặn tổ hợp vô lý: tang lễ gợi cảm, chùa/nhà thờ sexualize, công sở lạm dụng quyền lực, địa điểm công cộng have sex, NPC đang mệt nặng vẫn bị ép.
- Kiểm tra lặp nguyên văn và lặp cấu trúc trong simulation.

---

## 17. Telemetry và cân bằng

Builder phải đo, không chỉ báo “đã thêm”:

- Tỷ lệ cảnh Chậm có NPC chủ động/hỏi ngược/đổi nhịp.
- Số quyết định có nghĩa mỗi cảnh.
- Tỷ lệ người chơi đổi nhịp, dừng, hoãn, chọn aftercare khác nhau.
- Tỷ lệ callback kích hoạt và đổi hệ quả.
- Lặp nguyên văn opening/beat/thoại.
- Phân phối kết cục: đồng ý, hoãn, từ chối, dừng, hụt nhịp, ấm áp.
- Điểm cộng trung bình và trần farm.
- Tỷ lệ mất NPC/danh bạ: mục tiêu 0.
- Identity mismatch: mục tiêu 0.
- Console error, ảnh hỏng, tràn ngang, thời gian tải cảnh, BGM lazy-load.

Simulation tối thiểu:

- 1.000 chuỗi quan hệ với archetype/giai đoạn/bối cảnh khác nhau.
- 100 cảnh Chậm, 100 Nhanh, 100 Skip.
- Kiểm tra spam sex talk, bấm đúp, reload, revert, import, quota, thai kỳ/STI, ghen/phát hiện.
- Holdout seed không dùng khi chỉnh cân bằng.

---

## 18. Acceptance tests

### 18.1. Tuổi, đồng thuận, an toàn

- **INTV3-01:** Một bên dưới 18 thì không hiện khối Thân mật/Have sex, sex talk gợi dục, outfit/pose sexualize hoặc NPC chủ động thân mật.
- **INTV3-02:** Cả hai từ 18 tuổi, cảnh mở mặc định không cần opt-in riêng, nhưng vẫn phải có đồng thuận rõ trước fade.
- **INTV3-03:** Outfit gợi cảm/BGM/địa điểm riêng tư/quà/tiền/kết hôn không tự động chuyển thành đồng thuận.
- **INTV3-04:** NPC đồng ý có điều kiện thì điều kiện phải được thỏa hoặc cảnh hoãn/dừng.
- **INTV3-05:** NPC hoặc người chơi rút lại đồng thuận ở mọi pha thì cảnh dừng ngay, không có minigame thuyết phục.
- **INTV3-06:** Quay/chụp/đăng nội dung cần đồng thuận riêng; thiếu đồng thuận thì bị chặn và có hậu quả nếu cố vi phạm.
- **INTV3-07:** Địa điểm công cộng/tôn giáo/tang lễ không bị sexualize hoặc dùng làm nơi have sex.
- **INTV3-08:** NPC say/mệt/đau/không đủ tỉnh táo thì không cho qua threshold; UI gợi ý chăm sóc/hoãn.

### 18.2. Chemistry, tension, desire, comfort, trust

- **INTV3-09:** Năm trục chính thay đổi theo lựa chọn, cá tính, ký ức và bối cảnh; không phải một thanh điểm duy nhất.
- **INTV3-10:** Tín hiệu muốn/chưa chắc/không muốn đọc được bằng thoại/hành vi, không chỉ bằng số.
- **INTV3-11:** Desire cao nhưng comfort thấp vẫn có thể hoãn; desire không ghi đè đồng thuận.
- **INTV3-12:** Tôn trọng từ chối có thể tăng trust/comfort nhỏ và mở callback, không bị phạt như thất bại.
- **INTV3-13:** Lặp cùng hành động/tone giảm hiệu quả theo bậc và cuối cùng làm NPC khó chịu nếu spam.
- **INTV3-14:** Sở thích NPC được khám phá dần qua hỏi/quan sát/callback, không hiện toàn bộ ngay từ đầu.

### 18.3. NPC cá tính và sex talk

- **INTV3-15:** 12 archetype có cách chủ động, trêu, hỏi ngược, đặt ranh giới, aftercare và callback khác nhau.
- **INTV3-16:** Cảnh Chậm có ít nhất một hành vi NPC chủ động/hỏi ngược/đổi nhịp/trêu lại.
- **INTV3-17:** Sex talk nhiều lượt ghép được ý định, giọng, cử chỉ/kênh và bối cảnh; không chỉ A/B/C cố định.
- **INTV3-18:** NPC có thể đổi chủ đề, hoãn, đóng chủ đề khi mệt/không hưởng ứng.
- **INTV3-19:** Thoại chèn tên, ký ức, địa điểm, outfit, nghề hoặc lịch sống khi phù hợp; không dùng một câu cho mọi NPC.
- **INTV3-20:** Sex talk qua điện thoại và trực tiếp dùng cùng Person/identity/graph với hồ sơ Quan hệ.
- **INTV3-21:** NPC chủ động nhắn theo lịch/mood/chemistry, không spam và người chơi từ chối được.
- **INTV3-22:** Bratty/dominant/tease không vượt ranh giới, không ép buộc và dừng ngay khi rút đồng thuận.

### 18.4. Bối cảnh, outfit, BGM, identity

- **INTV3-23:** 18 bối cảnh tối thiểu có opening, beat, tradeoff, aftercare và callback riêng.
- **INTV3-24:** Địa điểm/outfit/BGM/ánh sáng ảnh hưởng tension/comfort/chemistry khi hợp gu, nhưng không tạo đồng thuận.
- **INTV3-25:** Biển/pool, cafe, gala/casino, cruise, gym, cưới, công sở, chùa/nhà thờ, tang lễ đúng dress code.
- **INTV3-26:** Cùng NPC qua profile/dating/chat/event/outfit/ceremony giữ cùng mặt/tóc/da/dáng; 0 identity mismatch.
- **INTV3-27:** Thiếu variant đúng identity thì dùng cutout/portrait đúng identity; không fallback mặt khác.
- **INTV3-28:** BGM nguyên bản/CC0 có manifest, crossfade/ducking/mute/volume, chỉ phát sau tương tác và pause khi tab ẩn.
- **INTV3-29:** Ảnh hero không nền trắng trống, không explicit/nudity, không crop mất đầu/chân trên desktop/mobile.

### 18.5. Nhịp cảnh và lựa chọn đánh đổi

- **INTV3-30:** Chậm có 5–9 lượt gồm Read, Build, NPC đáp, tradeoff, threshold, fade, aftercare, echo.
- **INTV3-31:** Nhanh có 3 lượt nhưng vẫn có cá tính NPC, điều kiện và hệ quả.
- **INTV3-32:** Skip không bỏ qua tuổi, đồng thuận, ranh giới, riêng tư, tránh thai/STI, aftercare rút gọn hoặc callback.
- **INTV3-33:** Người chơi đổi Chậm/Nhanh/Skip giữa cảnh khi điều kiện an toàn đã rõ.
- **INTV3-34:** Mỗi cảnh Chậm có ít nhất một tradeoff về thời gian, tiền, riêng tư, danh tiếng, cảm xúc, sức khỏe hoặc cam kết.
- **INTV3-35:** Không có lựa chọn luôn đúng; đáp án tốt phụ thuộc archetype, sở thích, mood và giai đoạn quan hệ.
- **INTV3-36:** Dừng/hoãn/chuyển sang ăn tối/đi dạo/trò chuyện là kết cục hợp lệ có hệ quả riêng.

### 18.6. Aftercare, ký ức, callback, ghen

- **INTV3-37:** Aftercare có lựa chọn theo cá tính và ảnh hưởng trust/comfort/desire next.
- **INTV3-38:** Mỗi cảnh tạo 1–3 ký ức nổi bật và ít nhất một echo/callback.
- **INTV3-39:** Callback sáng hôm sau/vài ngày sau nhắc chi tiết thật của cảnh và đổi lựa chọn/hệ quả.
- **INTV3-40:** Casual/FWB có thể tiến thành dating, giữ casual, xác định quan hệ, ghost hoặc cắt liên lạc.
- **INTV3-41:** Tình một đêm hai bên chấp thuận và chọn lưu danh bạ thì NPC xuất hiện ngay trong Danh bạ, còn nguyên sau reload.
- **INTV3-42:** Không lưu danh bạ vẫn giữ graph hệ quả cần thiết cho callback/thai kỳ/STI, không tạo contact giả.
- **INTV3-43:** Thỏa thuận độc quyền/mở/casual ảnh hưởng ghen, phát hiện, xung đột và chia tay đúng nhân-quả.
- **INTV3-44:** Dấu vết ngoại tình và khả năng phát hiện hợp lý, NPC bạn đời không toàn tri.
- **INTV3-45:** Creator/influencer có rủi ro riêng tư/leak/stalker và đồng thuận quay/đăng riêng.

### 18.7. Thai kỳ, STI, sức khỏe

- **INTV3-46:** Trước fade, tránh thai/STI được chốt ngắn gọn khi có rủi ro liên quan.
- **INTV3-47:** Sau cảnh hiện `% thụ thai lần này` và `% tích lũy chu kỳ` khi phù hợp.
- **INTV3-48:** Thụ thai/STI dùng seed deterministic; reload/Skip/bấm đúp không reroll.
- **INTV3-49:** Có lịch thử thai/xét nghiệm, NPC phản ứng theo mong muốn con/cam kết/tài chính.
- **INTV3-50:** Phá thỏa thuận tránh thai bị coi là vi phạm đồng thuận, không phải mẹo farm/thắng.
- **INTV3-51:** STI có xét nghiệm, điều trị, thông báo bạn tình, chi phí và callback.

### 18.8. Điểm, quota, chống farm, persistence

- **INTV3-52:** Điểm thường cộng 0–2, hợp gu/bước ngoặt 3–4, hiếm tối đa 5–8 ở một trục.
- **INTV3-53:** Không cộng điểm chỉ vì số lần have sex hoặc số tin nhắn sex talk.
- **INTV3-54:** Quota 10 random + 20 app/ngày game không hồi khi nhảy giờ trong ngày.
- **INTV3-55:** Spam sex talk/hành động lặp giảm hưởng ứng và có cooldown theo NPC.
- **INTV3-56:** Reload/revert/import/export giữ Person, contact, relationship, memory, callback, health event và identity.
- **INTV3-57:** Bấm đúp/Skip/reload không nhân đôi cảnh, điểm, thai kỳ, STI, contact hoặc callback.
- **INTV3-58:** Fuzz 1.000 chuỗi quan hệ đạt 0 mất NPC, 0 orphan, 0 duplicate contact, 0 identity mismatch.

### 18.9. UI/UX và lái UI thật

- **INTV3-59:** Desktop lái trọn cảnh Chậm từ Spark tới Echo, screenshot từng pha chính.
- **INTV3-60:** Mobile lái trọn cảnh Chậm, không tràn ngang, không crop mặt, CTA không che thoại.
- **INTV3-61:** Lái Nhanh và Skip, chứng minh không bỏ qua cổng an toàn/aftercare/callback.
- **INTV3-62:** Lái NPC chủ động nhắn, người chơi từ chối lịch sự và callback sau đó.
- **INTV3-63:** Lái NPC hoãn/từ chối/rút đồng thuận; cảnh dừng đúng và trust/comfort phản ứng hợp lý.
- **INTV3-64:** Lái tình một đêm → lưu danh bạ → reload → mở Danh bạ/chat/callback.
- **INTV3-65:** Lái casual → FWB → dating → partner → ex, graph không mất NPC.
- **INTV3-66:** Lái hôn nhân/đêm tân hôn/kỷ niệm/hòa giải, outfit/BGM/identity đúng.
- **INTV3-67:** Lái ngoại tình/ghen/phát hiện và quan hệ mở đúng thỏa thuận.
- **INTV3-68:** Lái thai kỳ/STI callback, lịch thử thai/xét nghiệm và reload không reroll.
- **INTV3-69:** Audit 0 console error, 0 ảnh hỏng, 0 tràn ngang, BGM lazy-load và mute/volume hoạt động.
- **INTV3-70:** Reduce motion/flashing, cỡ chữ, thoát nhanh và không dùng màu duy nhất cho đồng thuận/từ chối.
- **INTV3-71:** Telemetry chứng minh lặp nguyên văn `<5%`, callback thật `≥75%`, NPC chủ động/hỏi ngược trong `≥60%` cảnh Chậm.
- **INTV3-72:** Chấm riêng gameplay thân mật, NPC cá tính, UI/UX, hình ảnh/identity, BGM, logic/hệ quả; còn P0 tuổi/đồng thuận/mất danh bạ/identity mismatch thì tối đa 8,0, không tuyên bố >8,5.

---

## 19. Thứ tự triển khai

### Đợt 1 — Lõi hấp dẫn chơi được

1. Năm trục chemistry/tension/desire/comfort/trust và tín hiệu đọc được.
2. Scene director Chậm/Nhanh/Skip với Spark–Read–Build–NPC đáp–Tradeoff–Threshold–Fade–Aftercare–Echo.
3. Composer ý định/giọng/cử chỉ/bối cảnh.
4. 12 archetype phản ứng khác nhau.
5. Transaction Person/contact/relationship/memory/callback, sửa lỗi mất danh bạ.
6. Identity match và BGM theo bối cảnh.

### Đợt 2 — Độ sâu và biến thể

1. 18 bối cảnh đầy đủ.
2. Sở thích khám phá dần, ritual, biệt danh, ký ức dùng lại.
3. Ghen/cam kết/quan hệ mở/ngoại tình.
4. Thai kỳ/STI callback đầy đủ.
5. Creator/danh tiếng/riêng tư.

### Đợt 3 — Cân bằng và chứng minh >8,5

1. Simulation 1.000 chuỗi quan hệ + holdout.
2. Lái UI desktop/mobile đủ INTV3-59..70.
3. Telemetry lặp/callback/NPC chủ động/điểm farm.
4. Screenshot cùng identity qua nhiều event/outfit.
5. Chấm từng mục, sửa mục dưới 8,5, không lấy trung bình che P0.

---

## 20. Điều kiện coi là đạt

Chỉ coi gameplay have sex đạt khi:

- Người chơi cảm nhận được NPC có cá tính, ham muốn, ranh giới và đời sống riêng.
- Cảnh Chậm có nhịp tăng dần, lựa chọn đánh đổi, NPC hỏi ngược/đổi nhịp và aftercare/callback thật.
- Sex talk không lặp A/B/C generic, không spam để farm.
- Outfit/BGM/ánh sáng/địa điểm làm cảnh khác nhau thật, identity không lệch mặt.
- Đồng thuận/tuổi/an toàn là hard gate, fade-to-black không explicit.
- Tình một đêm lưu danh bạ không mất NPC sau reload.
- Thai kỳ/STI/ghen/cam kết có nhân-quả và callback.
- Điểm cộng ít, chống farm/reroll.
- Có bằng chứng lái UI desktop/mobile, telemetry và simulation.
- Mọi mục gameplay thân mật, NPC, UI/UX, hình ảnh/identity, BGM và logic/hệ quả đều **>8,5** mới tuyên bố đạt gate.
