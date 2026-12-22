# Một Đời — Hồ sơ Quan hệ: mục Have sex từ giai đoạn tìm hiểu

> Mục tiêu: trong hồ sơ từng NPC ở mục **Quan hệ** luôn có khu vực **Thân mật / Have sex** ngay từ giai đoạn tìm hiểu (talking/dating), không phải chờ thành bạn trai/bạn gái hay vợ/chồng. Đây là một khả năng của quan hệ người lớn: có thể xảy ra sớm nếu cả hai muốn, cũng có thể bị hoãn hoặc từ chối tùy thân mật, hấp dẫn, tin tưởng, mood, ranh giới, bối cảnh và lịch sử tương tác. Không biến thành nút bấm farm điểm; không ép buộc; không explicit đồ họa.

## 0. Nguyên tắc bất biến

1. **18+ mặc định, không option/opt-in.** Nội dung thân mật tự có trong game khi nhân vật chính và NPC đều từ 18 tuổi.
2. **Khóa tuyệt đối dưới 18.** Nếu một trong hai dưới 18: không hiện mục Have sex, không sex talk, không tín hiệu tình dục; hồ sơ chỉ hiện quan hệ phù hợp tuổi.
3. **Đồng thuận rõ theo từng lần, từng phạm vi.** Đang tìm hiểu, đang yêu, sống chung, đính hôn hay vợ chồng đều **không tự động đồng ý**.
4. **NPC có quyền muốn / chưa chắc / có điều kiện / hoãn / từ chối / đổi ý / dừng giữa chừng.** Từ chối không bị phạt điểm vô lý và không mở đường ép bằng quà/tiền.
5. **Fade-to-black.** Cảnh thân mật thể hiện bằng bối cảnh 2D, thoại, lựa chọn, ánh sáng/âm thanh gợi ý rồi mờ dần; không mô tả/hiển thị hành vi explicit trên avatar/model.
6. **Điểm cộng ít.** Thân mật thành công không cộng điểm lớn; thường +0–2 cho một chỉ số liên quan, tối đa +4 nếu là bước ngoặt quan hệ hiếm. Lặp lại giảm dần.
7. **Giới hạn ngày và chống spam.** Mọi đề nghị, sex talk sâu, have sex đều tốn thời gian game, năng lượng xã hội/thể lực và có cooldown theo NPC.
8. **Kết quả khóa seed.** Đồng ý/từ chối, thụ thai, STI, sự cố tránh thai được niêm phong trước fade; reload/skip/export-import không reroll.
9. **Avatar/background đúng chuẩn.** Hồ sơ dùng avatar painted A cute/xinh/có nét, background lung linh họa tiết random theo nhân vật, không nền trắng trống, không flat/procedural/B/C.

## 1. Vị trí trong hồ sơ Quan hệ

### 1.1 Cấu trúc hồ sơ NPC

Hồ sơ Quan hệ của một NPC trưởng thành gồm các khối theo thứ tự:

1. **Hero profile:** avatar full-body/portrait painted A, background lung linh theo seed/tính cách/văn hóa/trang phục, tên, tuổi, thành phố, nghề, trạng thái quan hệ.
2. **Tín hiệu hiện tại:** mood, mức cởi mở, thoải mái, hứng thú, khả dụng, ranh giới — hiển thị bằng nhãn/độ mờ, không lộ toàn bộ số nội bộ.
3. **Quan hệ với bạn:** giai đoạn (mới quen / tìm hiểu / hẹn hò / bạn đời / sống chung / đính hôn / vợ chồng / người cũ / FWB / quan hệ mở), thân mật, tin tưởng, hấp dẫn, tôn trọng, xung đột, ký ức gần nhất.
4. **Tương tác:** Nhắn tin, Gặp mặt, Hẹn hò, Tặng quà, Hỏi han, Thương lượng/kế hoạch.
5. **Thân mật / Have sex:** khối riêng, luôn hiện với NPC trưởng thành khi nhân vật chính trưởng thành; trạng thái thay đổi theo ngữ cảnh.
6. **Lịch sử & ký ức:** mốc quan trọng, callback, ranh giới đã thống nhất, lần thân mật gần nhất nếu có, kế hoạch tránh thai/sinh con nếu đã bàn.

### 1.2 Trạng thái hiển thị của khối Thân mật

| Trạng thái | Khi nào | UI hiển thị | Hành động chính |
|---|---|---|---|
| `hidden_minor` | Một trong hai dưới 18 | Không hiện khối | Không có |
| `locked_context` | Trưởng thành nhưng bối cảnh không riêng tư/không phù hợp | Khối mờ, lý do ngắn | Đổi bối cảnh / nhắn tin |
| `signal_low` | NPC ít hứng thú hoặc ranh giới cao | “Chưa có tín hiệu thân mật rõ ràng” | Sex talk nhẹ / tìm hiểu thêm |
| `signal_mixed` | Có hứng thú nhưng còn do dự | “Có tín hiệu, nhưng NPC còn cân nhắc” | Hỏi cảm xúc / đề nghị nhẹ |
| `signal_open` | Hứng thú + thoải mái + khả dụng cao | “NPC đang cởi mở với sự gần gũi” | Đề nghị thân mật |
| `npc_initiated` | NPC chủ động nhắn/gợi ý | Banner tin nhắn/sex talk từ NPC | Trả lời / đặt ranh giới / từ chối |
| `cooldown` | Vừa đề nghị/bị từ chối/vừa thân mật | Đồng hồ chờ + lý do | Nhắn tin thường / hẹn khác |
| `boundary_set` | NPC đã đặt ranh giới rõ | Nhãn ranh giới, không dụ ép | Tôn trọng / hỏi lại sau thời gian dài nếu ngữ cảnh đổi |
| `pregnancy_risk_window` | Sau lần không phòng tránh an toàn | Nhắc lịch thử thai/% tích lũy | Xem chi tiết sức khỏe |

Không hiển thị phần trăm đồng ý chính xác như “87% sẽ đồng ý” trong UI thường; chỉ hiện tín hiệu định tính để giữ cảm giác người thật. Phần trăm chỉ dùng nội bộ và trong màn hình debug/QA.

## 2. Giai đoạn quan hệ và khả năng thân mật

Have sex **có mặt từ giai đoạn tìm hiểu**, nhưng xác suất và cách NPC phản ứng khác nhau:

| Giai đoạn | Có mục Have sex? | Đặc điểm |
|---|---:|---|
| Người lạ / mới match | Có tín hiệu rất hạn chế | Chủ yếu sex talk nhẹ nếu NPC cởi mở; đề nghị trực tiếp dễ bị từ chối/chặn nếu quá vội |
| Mới quen | Có | Cần bối cảnh riêng tư, hấp dẫn/tin tưởng tối thiểu; NPC thường đặt điều kiện |
| **Tìm hiểu / talking** | **Có đầy đủ** | Có nhu cầu thân mật, sex talk, đề nghị, đồng ý/hoãn/từ chối; đây là giai đoạn trọng tâm của thiết kế này |
| Hẹn hò | Có | Dễ cởi mở hơn nếu tin tưởng và trải nghiệm tốt; vẫn có ngày mệt/không muốn |
| Bạn trai/bạn gái | Có | Có thói quen, sở thích, ranh giới đã biết; xung đột/mệt mỏi vẫn làm giảm khả năng |
| Sống chung | Có | Bối cảnh nhà riêng, lịch sinh hoạt, con cái/công việc ảnh hưởng mood |
| Đính hôn/vợ chồng | Có | Không tự động đồng ý; có đêm động phòng, trăng mật, giai đoạn sau sinh/bệnh tật |
| FWB/casual | Có | Thỏa thuận rõ, ít ràng buộc cảm xúc nhưng vẫn cần đồng thuận/an toàn |
| Quan hệ mở | Có | Theo thỏa thuận với bạn đời chính; vi phạm thỏa thuận tạo hệ quả |
| Ngoại tình | Có | Rủi ro phát hiện, tội lỗi, ghen, scandal; không khuyến khích bằng điểm thưởng lớn |
| Người cũ | Có thể | Ký ức cũ làm tăng/giảm mạnh; dễ có điều kiện hoặc từ chối dứt khoát |
| Đã chặn/no-contact | Không | Không liên lạc, không đề nghị; chỉ mở lại nếu NPC chủ động bỏ chặn theo sự kiện hợp lý |

## 3. Nhu cầu và tín hiệu thân mật của NPC

### 3.1 Chỉ số nội bộ

Mỗi NPC trưởng thành có hồ sơ thân mật riêng, không dùng chung một công thức cho mọi người:

- `libido_base`: nhu cầu nền, ổn định theo tính cách/sức khỏe/tuổi.
- `intimacy_openness`: cởi mở với thân mật sớm hay cần cam kết.
- `romance_need`: cần lãng mạn/cảm xúc trước thân mật.
- `safety_need`: nhu cầu an toàn, tránh thai, riêng tư, xét nghiệm.
- `boundary_strength`: độ cứng của ranh giới.
- `novelty_seeking`: thích mới lạ/bất ngờ.
- `attachment_style`: an toàn/lo âu/né tránh, ảnh hưởng phản ứng sau thân mật.
- `fatigue`, `stress`, `mood`, `health`, `cycle_phase` nếu liên quan, `workload`, `sleep_debt`.
- `attraction_to_player`, `trust`, `comfort`, `respect`, `chemistry`, `conflict`, `jealousy`.
- `memory_intimacy`: ký ức các lần trước — tốt/xấu, bị ép, được tôn trọng, quên tránh thai, aftercare tốt/kém.

### 3.2 Tín hiệu hiển thị cho người chơi

Người chơi đọc tín hiệu qua nhiều lớp, không chỉ một thanh phần trăm:

- **Tin nhắn:** NPC chủ động nhắn tối, trêu, hỏi “đang làm gì”, gợi ý gặp riêng, sex talk nhẹ, hoặc trả lời lạnh/né chủ đề.
- **Ngôn ngữ cơ thể trong scene 2D:** khoảng cách, ánh mắt, cười, chạm nhẹ, khoanh tay, quay đi, kiểm tra điện thoại, ngáp/mệt.
- **Hồ sơ:** nhãn mood, mức thoải mái, ranh giới, lịch bận, sở thích hẹn hò.
- **Ký ức:** NPC nhắc lại lần trước, điều họ thích/không thích, điều kiện đã nói.
- **Bối cảnh:** riêng tư hay công cộng, có người thân/bạn bè gần đó, rượu/bia, mệt sau ca làm, vừa cãi nhau, vừa có tin vui.

Tín hiệu phải nhất quán: nếu hồ sơ hiện “đang rất mệt, muốn về sớm” thì xác suất đồng ý phải thấp; nếu NPC chủ động sex talk và rủ về nhà thì xác suất cao hơn nhưng vẫn không bảo đảm.

## 4. Sex talk trong hồ sơ và tin nhắn

### 4.1 Các mức sex talk

| Mức | Nội dung | Điều kiện |
|---|---|---|
| 0 — Trò chuyện thường | Hỏi han, sở thích, hẹn gặp | Luôn có với người lớn |
| 1 — Tán tỉnh | Khen, trêu, gợi ý hấp dẫn | Hứng thú tối thiểu, không bị chặn |
| 2 — Gợi ý thân mật | Hỏi cảm xúc về gần gũi, ranh giới, điều kiện | Thoải mái/trust đủ hoặc NPC chủ động |
| 3 — Sex talk rõ | Thoại người lớn đồng thuận, thương lượng bối cảnh/an toàn | Cả hai trưởng thành, NPC không đặt ranh giới cấm |
| 4 — Đề nghị have sex | Hỏi trực tiếp có muốn thân mật lúc này không | Bối cảnh riêng tư khả thi, không cooldown cứng |

Sex talk không phải thang leo bắt buộc; NPC có thể nhảy từ tán tỉnh sang đề nghị nếu rất cởi mở, hoặc dừng ở mức 1–2 nhiều tuần nếu cần thời gian.

### 4.2 Cách người chơi tương tác

Không chỉ chọn A/B/C. Người chơi ghép:

- **Ý định:** hỏi han / khen / trêu / gợi ý / hỏi ranh giới / đề nghị / rút lui tôn trọng.
- **Giọng điệu:** dịu dàng / hài hước / tự tin / lãng mạn / thẳng thắn / thận trọng.
- **Cử chỉ/bối cảnh:** nhắn tin, cafe, đi dạo, ở nhà, sau hẹn hò, du lịch, tiệc.
- **Vật phẩm/kế hoạch:** quà đúng gu, đặt phòng, chuẩn bị tránh thai, kế hoạch về nhà an toàn.
- **Thời điểm:** sáng/trưa/tối/đêm, sau ca làm, cuối tuần, kỳ nghỉ, sau sự kiện cảm xúc.

NPC phản ứng nhiều lượt: hỏi ngược, trêu lại, đổi nhịp, đặt điều kiện, nói chưa sẵn sàng, hoặc chủ động dẫn dắt. Thoại mẫu phải biến thiên theo tính cách, vùng văn hóa, giai đoạn quan hệ và ký ức; cấm lặp nguyên câu trong thời gian ngắn.

### 4.3 NPC chủ động

NPC trưởng thành có thể tự nhắn sex talk khi:

- hấp dẫn + thoải mái cao, mood tốt, đang rảnh;
- vừa có hẹn hò tốt, được tặng quà đúng gu, được tôn trọng ranh giới trước đó;
- tính cách cởi mở, đang tìm hiểu/hẹn hò/FWB/vợ chồng;
- ký ức thân mật trước tốt và chưa quá lâu;
- sự kiện đặc biệt: sinh nhật, kỷ niệm, du lịch, hòa giải sau xung đột.

Người chơi luôn có lựa chọn: hưởng ứng, hỏi thêm, đề nghị gặp, hoãn, từ chối, đặt ranh giới, chặn. Từ chối NPC một cách tôn trọng không làm quan hệ sụp đổ; phớt lờ nhiều lần hoặc trả lời thô lỗ có hệ quả.

## 5. Xác suất đồng ý

### 5.1 Công thức tổng quát

Xác suất đồng ý nội bộ được tính theo điểm ngữ cảnh, sau đó kẹp trong khoảng an toàn để không bao giờ chắc chắn tuyệt đối trừ khi NPC đã nói rõ muốn và điều kiện đã đủ:

```text
consent_score =
  base_openness
  + attraction * w_attraction
  + trust * w_trust
  + comfort * w_comfort
  + chemistry * w_chemistry
  + mood_bonus
  + context_privacy_bonus
  + relationship_stage_bonus
  + memory_bonus
  + approach_quality_bonus
  - boundary_penalty
  - fatigue_stress_penalty
  - conflict_penalty
  - rush_penalty
  - spam_penalty
  - safety_concern_penalty
  - exclusivity_conflict_penalty

p_agree = clamp(sigmoid(consent_score), p_min, p_max)
```

Giới hạn gợi ý:

- `p_min = 0.01` khi không có ranh giới cứng; nếu NPC đã nói không rõ ràng trong cùng ngữ cảnh thì `p_agree = 0` cho lần đề nghị đó.
- `p_max = 0.97` để vẫn có biến cố đổi ý/mệt/điều kiện phát sinh; nếu NPC chủ động đề nghị và người chơi đồng ý thì chuyển thẳng sang thương lượng an toàn, không roll lại để “từ chối hộ” NPC.
- Không dùng tiền/quà để cộng trực tiếp vào `p_agree` quá một ngưỡng nhỏ; quà đúng gu chỉ tăng mood/comfort gián tiếp và có diminishing return.

### 5.2 Trọng số theo giai đoạn tìm hiểu

Ở giai đoạn tìm hiểu, các yếu tố quan trọng nhất:

| Yếu tố | Ảnh hưởng | Ghi chú |
|---|---|---|
| Hấp dẫn/chemistry | Cao | NPC có nhu cầu nhưng không phải với bất kỳ ai |
| Thoải mái/an toàn | Rất cao | Riêng tư, tôn trọng, không bị dồn ép |
| Tin tưởng | Cao | Đặc biệt với NPC cần cam kết/an toàn |
| Mood/mệt/stress | Cao | Sau ca làm dài, bệnh, thiếu ngủ làm giảm mạnh |
| Ranh giới cá nhân | Rất cao | Một số NPC chỉ thân mật sau cam kết/hôn nhân |
| Cách đề nghị | Trung bình–cao | Dịu dàng/đúng lúc tốt hơn vội/thô |
| Bối cảnh | Cao | Nhà riêng/khách sạn/du lịch khác hẳn nơi công cộng |
| Rượu/bia | Hai chiều | Có thể tăng cởi mở nhưng giảm khả năng đồng thuận rõ; say rõ thì không tiến hành |
| Quà/tiền | Thấp | Không mua đồng ý; tặng sai lúc có thể bị hiểu là ép |
| Lịch sử bị từ chối | Trung bình | Tôn trọng lần trước tăng trust; spam làm giảm mạnh |

### 5.3 Phân loại kết quả

Không chỉ có đồng ý/từ chối. Kết quả gồm:

1. **Đồng ý rõ:** chuyển sang chọn bối cảnh, tránh thai, nhịp chậm/skip.
2. **Đồng ý có điều kiện:** chỉ khi dùng bao, chỉ ở nhà NPC, chỉ sau khi tắm/nghỉ, chỉ thân mật nhẹ rồi dừng, cần xét nghiệm, cần nói rõ quan hệ.
3. **Chưa chắc / cần thêm thời gian:** sex talk tiếp, hẹn khác, hỏi điều gì làm NPC thoải mái hơn.
4. **Hoãn:** mệt, bận, kỳ kinh, bệnh, nhà có người, mai làm sớm; đề xuất thời điểm khác nếu hứng thú vẫn cao.
5. **Từ chối nhẹ:** chưa muốn với người chơi ở giai đoạn này; quan hệ vẫn tiếp tục nếu tôn trọng.
6. **Từ chối cứng / đặt ranh giới:** không đề nghị lại trong thời gian dài; spam gây chặn/chia tay.
7. **NPC đổi ý giữa chừng:** dừng ngay, chuyển aftercare/hỏi han; không phạt, không cố thuyết phục trong cùng scene.
8. **NPC chủ động nhưng người chơi từ chối:** NPC phản ứng theo tính cách; tôn trọng lẫn nhau tăng trust nếu xử lý khéo.

## 6. Luồng tương tác trong hồ sơ

### 6.1 Luồng chuẩn

1. Mở hồ sơ NPC → xem tín hiệu mood/thoải mái/ranh giới.
2. Chọn **Nhắn tin** hoặc **Gặp mặt** để tạo bối cảnh.
3. Sex talk nhiều lượt hoặc đề nghị trực tiếp nếu tín hiệu mở.
4. NPC phản ứng: đồng ý / có điều kiện / hoãn / từ chối / hỏi ngược.
5. Nếu đồng ý: chọn địa điểm riêng tư, biện pháp tránh thai, nhịp **Chậm 5–9 lượt** hoặc **Skip nhanh**.
6. Fade-to-black.
7. Aftercare: hỏi han, ở lại/về nhà, nhắn tin sau đó, bàn kế hoạch tiếp theo.
8. Hệ quả: ký ức, mood, trust/comfort thay đổi ít, % thụ thai nếu không phòng tránh an toàn, lịch thử thai, STI risk nếu liên quan, callback sau này.

### 6.2 Nhịp chậm và Skip nhanh

- **Chậm:** 5–9 lượt tương tác NPC/sex talk/tình tiết/aftercare; phù hợp lần đầu, bước ngoặt, hòa giải, đêm động phòng, du lịch.
- **Nhanh:** khoảng 3 lượt tóm tắt.
- **Skip nhanh:** qua tóm tắt đồng thuận/an toàn rồi fade-to-black và aftercare rút gọn.
- Skip không bỏ qua tuổi, đồng thuận, ranh giới, riêng tư, tránh thai/STI, quyền dừng, aftercare tối thiểu.
- Chậm/Skip cùng thời gian game, năng lượng, cooldown, xác suất và seed; không farm bằng cách đổi nhịp.

### 6.3 Bối cảnh hấp dẫn

Scene 2D painted/live-action theo địa điểm và quan hệ:

- nhà người chơi/NPC, căn hộ thuê, khách sạn, resort/du lịch, sau tiệc, sau hẹn hò, đêm mưa, kỷ niệm, trăng mật, hòa giải.
- background hợp layout, safe zone cho avatar/NPC/UI, parallax/camera pan-zoom nhẹ, ánh sáng tối ấm, vật thể chuyển động.
- tình tiết thú vị: gián đoạn điện thoại, hàng xóm gõ cửa, thú cưng, mất điện, mưa lớn, NPC hồi hộp, cười vì sự cố nhỏ, đổi kế hoạch.
- gián đoạn không biến thành ép buộc; luôn có lựa chọn dừng/hoãn.

## 7. Tránh thai, thụ thai và STI

### 7.1 Trước khi fade

Nếu có khả năng thụ thai, UI hiện lựa chọn rõ:

- bao cao su;
- thuốc tránh thai hằng ngày/khẩn cấp theo tồn kho và thời gian;
- vòng/cấy/tiêm nếu NPC đã có biện pháp dài hạn;
- theo dõi chu kỳ/xuất tinh ngoài — hiệu quả thấp, NPC có thể không chấp nhận;
- không dùng biện pháp vì đang muốn có con;
- không dùng biện pháp dù chưa muốn con — cần xác nhận rủi ro và NPC đồng ý rõ.

NPC có thể yêu cầu biện pháp cụ thể; nếu người chơi không có/không muốn dùng, NPC có thể hoãn/từ chối.

### 7.2 Sau mỗi lần

Sau mỗi lần có khả năng thụ thai, hiện:

- **% thụ thai của lần này**;
- khoảng không chắc chắn;
- **% tích lũy trong chu kỳ**;
- yếu tố chính: tuổi, cửa sổ thụ thai, sức khỏe hai bên, biện pháp/tuân thủ/sự cố, số lần trong cửa sổ;
- lịch thử thai và dấu hiệu cần theo dõi.

Công thức không cộng thẳng phần trăm; dùng xác suất tích lũy có diminishing return. Sinh con nhiều lần được phép; sinh đôi/ba có xác suất riêng thấp. STI tính riêng theo bao cao su, lịch sử/xét nghiệm và thời gian ủ bệnh; trình bày trung tính, có xét nghiệm/điều trị/thông báo bạn tình.

### 7.3 Nếu mang thai

- NPC/người chơi mang thai tùy cặp đôi và cơ chế sinh học của nhân vật.
- Có khám thai, chi phí, chuẩn bị đồ em bé, sinh, đặt tên/khai sinh, chăm con theo tuổi.
- Con là nhân vật thật có gene/avatar/quan hệ/nghề/con cái riêng; tiếp tục chơi bằng con cháu được.
- Phản ứng của NPC phụ thuộc kế hoạch, quan hệ, tài chính, gia đình, tính cách; không mặc định vui hay giận.

## 8. Cooldown, giới hạn ngày và chống spam

### 8.1 Ngân sách tương tác

- Năng lượng xã hội chuẩn khoảng **20/ngày**, trần khoảng **12 phiên sâu/ngày** trên toàn bộ NPC.
- Quota gặp gỡ: **10 lượt random miễn phí/ngày game**, **20 lượt app/ngày game dùng chung** cho mạng xã hội/dating.
- Sex talk sâu, đề nghị thân mật, have sex tốn thời gian game thật: nhắn tin 5–20 phút, gặp mặt 1–4 giờ, scene thân mật + aftercare 1–3 giờ tùy bối cảnh.
- Thể lực/mood giảm sau scene; không thể lặp vô hạn trong một đêm.

### 8.2 Cooldown theo NPC

| Sự kiện | Cooldown gợi ý | Ghi chú |
|---|---|---|
| Sex talk nhẹ | 2–6 giờ game | NPC bận/mệt có thể trả lời chậm |
| Đề nghị bị hoãn | 12–48 giờ | Tôn trọng thời điểm NPC gợi ý |
| Đề nghị bị từ chối nhẹ | 2–7 ngày | Cần tăng trust/comfort trước khi hỏi lại |
| Từ chối cứng/ranh giới | 14–90 ngày hoặc tới khi NPC chủ động | Spam gây chặn/chia tay |
| Sau have sex | 6–24 giờ tùy thể lực/mood | NPC có nhu cầu cao vẫn bị giới hạn năng lượng |
| Sau xung đột lớn | 1–7 ngày | Cần hòa giải trước |
| Sau sinh/bệnh | Theo sức khỏe/bác sĩ | Không hiện đề nghị gây áp lực |

Cooldown hiển thị bằng ngôn ngữ tự nhiên: “NPC cần nghỉ tối nay”, “Hãy để vài ngày rồi hãy hỏi lại”, không chỉ hiện số giây khô khan.

### 8.3 Chống farm

- Lặp sex talk/have sex với cùng NPC giảm điểm và mood bonus: 100% → 65% → 40% → 25% → 10–15%.
- Quà/tiền không mua đồng ý; tặng lặp giảm hiệu quả, tặng sau từ chối để ép gây mất trust.
- Reload/revert/skip không reroll đồng ý, thụ thai, STI.
- Nhiều NPC cùng lúc tốn năng lượng, tăng rủi ro ghen/phát hiện/lịch trùng; không có lợi thế farm vô hạn.
- Creator 18+ tách riêng với doanh thu/phí/thuế/rủi ro; không dùng have sex riêng tư để farm tiền trực tiếp.

## 9. Điểm, hệ quả và ký ức

### 9.1 Điểm cộng ít

- Sex talk tốt: thường +0–1 comfort/chemistry.
- Được NPC đồng ý lần đầu ở giai đoạn tìm hiểu: +1–2 trust/comfort nếu aftercare tốt.
- Bước ngoặt quan hệ hiếm: tối đa +4 cho một chỉ số chính.
- Bị từ chối nhưng tôn trọng: +0–1 trust/respect, không cộng hấp dẫn.
- Spam/ép/thô lỗ: trừ trust/comfort/respect rõ hơn điểm cộng, có thể chặn/chia tay.
- UI hiện tối đa 3 thay đổi chính kèm lý do; không spam toast +điểm.

### 9.2 Ký ức/callback

NPC nhớ:

- lần đầu thân mật, bối cảnh, cảm xúc, điều kiện đã thống nhất;
- lần bị từ chối và cách người chơi phản ứng;
- quên tránh thai, sự cố bao, lo lắng thử thai;
- aftercare tốt/kém, nhắn tin sáng hôm sau hay biến mất;
- ranh giới đã đặt và việc người chơi có tôn trọng không.

Callback xuất hiện trong tin nhắn, hẹn hò, cãi nhau, cầu hôn, mang thai, gặp lại người cũ. Ký ức tốt tăng comfort; ký ức xấu làm NPC thận trọng hoặc từ chối cứng.

## 10. UI/UX chi tiết

### 10.1 Khối Thân mật trong hồ sơ

- Card riêng với icon/ảnh bối cảnh nhỏ, không dùng icon phẳng xấu; background gradient/họa tiết theo NPC.
- Dòng trạng thái định tính: tín hiệu, mood, ranh giới, cooldown.
- Nút chính thay đổi theo trạng thái: “Trò chuyện thân mật”, “Hỏi cảm xúc”, “Đề nghị gần gũi”, “Đang chờ NPC”, “Tôn trọng ranh giới”.
- Nút phụ: “Hỏi ranh giới”, “Bàn tránh thai/kế hoạch con”, “Đặt giới hạn của tôi”, “Chặn”.
- Không hiện nút Have sex như hành động chắc chắn thành công; nhãn phải là đề nghị/hỏi, không phải lệnh.

### 10.2 Màn hình sex talk/scene

- Avatar NPC painted A + background lung linh/bối cảnh live-action 2D.
- Bong bóng thoại, lựa chọn ghép ý định/giọng điệu/cử chỉ/bối cảnh.
- Thanh tín hiệu định tính: thoải mái, hứng thú, ranh giới; không lộ % đồng ý.
- Nút Dừng/Hoãn luôn thấy; Skip nhanh chỉ sau khi đồng thuận/an toàn rõ.
- Header đồng hồ gọn ẩn giây; scene tự pause khi chờ quyết định quan trọng.
- Mobile: một cột, nút chạm lớn, không tràn ngang, không scroll lồng, thoại không che mặt nhân vật.

### 10.3 Accessibility và an toàn cảm xúc

- Reduced-motion: tắt parallax/sparkle mạnh, chỉ fade.
- Tương phản chữ đủ, không chỉ dùng màu để báo tín hiệu.
- Có lịch sử ranh giới và nút chặn/báo cáo trong hồ sơ.
- Không dùng ngôn ngữ ép buộc, không thưởng cho hành vi vượt ranh giới.

## 11. Dữ liệu và save

Mỗi quan hệ lưu:

```json
{
  "npc_id": "...",
  "stage": "talking",
  "intimacy_profile": {
    "openness": 0.0,
    "boundary_strength": 0.0,
    "safety_need": 0.0,
    "romance_need": 0.0
  },
  "signals": {
    "mood": "...",
    "comfort": 0.0,
    "interest": 0.0,
    "availability": 0.0,
    "boundary": "..."
  },
  "consent_history": [],
  "cooldowns": {},
  "contraception_plan": {},
  "pregnancy_risk": {},
  "memories": []
}
```

- Lưu ID/seed, không lưu base64 ảnh trong save.
- Schema version + migration từng bước; save cũ thiếu khối Thân mật được bổ sung mặc định theo tuổi/quan hệ, không mất dữ liệu.
- Seed kết quả niêm phong trước fade; nhánh revert đổi quyết định thật tạo timeline riêng, lặp đúng điều kiện không reroll.
- Export/import giữ ranh giới, cooldown, ký ức, kế hoạch tránh thai và lịch thử thai.

## 12. Acceptance tests

### Hồ sơ và giai đoạn

- **RPI-01:** NPC trưởng thành ở giai đoạn tìm hiểu có khối Thân mật/Have sex trong hồ sơ Quan hệ.
- **RPI-02:** Nhân vật chính hoặc NPC dưới 18 thì không hiện khối Thân mật, sex talk hay tín hiệu tình dục.
- **RPI-03:** 18+ mặc định, không có toggle/opt-in/mức An toàn–Lãng mạn–18+ trong Option.
- **RPI-04:** Đang yêu/sống chung/vợ chồng không tự động đồng ý; vẫn phải hỏi từng lần.
- **RPI-05:** Người cũ/FWB/quan hệ mở/ngoại tình có trạng thái và hệ quả riêng, không dùng chung một nhãn.
- **RPI-06:** NPC đã chặn/no-contact không nhận đề nghị thân mật.

### Tín hiệu và sex talk

- **RPI-07:** Hồ sơ hiện mood, thoải mái, hứng thú, khả dụng, ranh giới bằng nhãn định tính nhất quán với xác suất nội bộ.
- **RPI-08:** NPC có thể chủ động nhắn sex talk khi hấp dẫn/thoải mái/mood/availability đủ cao.
- **RPI-09:** Người chơi từ chối/hoãn/đặt ranh giới với NPC chủ động mà không bị phạt vô lý.
- **RPI-10:** Sex talk có nhiều mức từ tán tỉnh đến đề nghị, không bắt buộc leo thang tuyến tính.
- **RPI-11:** Người chơi ghép ý định + giọng điệu + cử chỉ/bối cảnh, không chỉ A/B/C cố định.
- **RPI-12:** NPC hỏi ngược, trêu, đổi nhịp, đặt điều kiện hoặc né chủ đề theo tính cách/ký ức.
- **RPI-13:** Thoại không lặp nguyên câu trong thời gian ngắn với cùng NPC/ngữ cảnh.
- **RPI-14:** Sex talk tốn thời gian game và năng lượng xã hội; NPC bận/mệt trả lời chậm hoặc hoãn.

### Xác suất đồng ý

- **RPI-15:** Xác suất đồng ý tăng theo hấp dẫn, trust, comfort, chemistry, mood tốt, riêng tư và cách đề nghị phù hợp.
- **RPI-16:** Xác suất giảm theo ranh giới mạnh, mệt/stress, xung đột, vội vàng, spam và lo ngại an toàn.
- **RPI-17:** NPC ranh giới “chỉ sau cam kết/hôn nhân” gần như luôn hoãn/từ chối ở giai đoạn tìm hiểu, trừ khi tính cách/sự kiện thay đổi rõ.
- **RPI-18:** Quà/tiền không mua đồng ý; cộng gián tiếp tối đa nhỏ và diminishing return.
- **RPI-19:** Say rõ, bệnh, đau, vừa sinh, bối cảnh không riêng tư hoặc có người thứ ba không đồng thuận thì không tiến hành.
- **RPI-20:** UI không hiện % đồng ý chính xác; chỉ hiện tín hiệu định tính.
- **RPI-21:** Kết quả gồm đồng ý, đồng ý có điều kiện, chưa chắc, hoãn, từ chối nhẹ, từ chối cứng và đổi ý giữa chừng.
- **RPI-22:** NPC nói không rõ trong cùng ngữ cảnh thì đề nghị lại ngay có xác suất 0 và gây hệ quả nếu spam.
- **RPI-23:** NPC chủ động đề nghị và người chơi đồng ý thì chuyển sang thương lượng an toàn, không roll từ chối hộ NPC.
- **RPI-24:** Cách đề nghị dịu dàng/đúng lúc tốt hơn vội/thô trong cùng điều kiện nền.

### Scene, nhịp và bối cảnh

- **RPI-25:** Scene thân mật dùng background 2D painted/live-action hợp layout, không nền trắng/icon phẳng.
- **RPI-26:** Có nhịp Chậm 5–9 lượt, Nhanh khoảng 3 lượt và Skip nhanh sau đồng thuận/an toàn.
- **RPI-27:** Skip không bỏ qua tuổi, đồng thuận, ranh giới, riêng tư, tránh thai/STI, quyền dừng hoặc aftercare tối thiểu.
- **RPI-28:** Chậm/Skip cùng thời gian, năng lượng, cooldown, xác suất và seed.
- **RPI-29:** Fade-to-black, không explicit trên avatar/model.
- **RPI-30:** Gián đoạn/tình tiết thú vị có lựa chọn dừng/hoãn, không ép tiếp tục.
- **RPI-31:** Aftercare và sáng hôm sau ảnh hưởng trust/comfort/ký ức.
- **RPI-32:** Mobile scene không tràn ngang, không che mặt, nút Dừng/Hoãn luôn thấy.

### Tránh thai, thụ thai, STI

- **RPI-33:** Trước fade có lựa chọn biện pháp tránh thai và NPC có thể yêu cầu biện pháp cụ thể.
- **RPI-34:** Không có biện pháp yêu cầu thì NPC có thể hoãn/từ chối.
- **RPI-35:** Sau mỗi lần có khả năng thụ thai hiện % lần này, khoảng không chắc chắn và % tích lũy chu kỳ.
- **RPI-36:** % thụ thai tính theo tuổi, cửa sổ thụ thai, sức khỏe, biện pháp/tuân thủ/sự cố và số lần, không cộng thẳng.
- **RPI-37:** Không phòng tránh an toàn có thể mang thai và sinh con nhiều lần; sinh đôi/ba xác suất riêng.
- **RPI-38:** STI tính riêng, có xét nghiệm/điều trị/thông báo bạn tình, trình bày trung tính.
- **RPI-39:** Lịch thử thai và callback lo lắng xuất hiện sau lần rủi ro.
- **RPI-40:** Mang thai dẫn tới khám thai/sinh/khai sinh/chăm con và con là nhân vật thật.

### Cooldown, điểm và chống farm

- **RPI-41:** Đề nghị bị hoãn/từ chối có cooldown theo mức độ và hiển thị bằng ngôn ngữ tự nhiên.
- **RPI-42:** Spam sau từ chối làm giảm trust/comfort và có thể chặn/chia tay.
- **RPI-43:** Tôn trọng từ chối có thể tăng trust/respect ít, không tăng hấp dẫn vô lý.
- **RPI-44:** Have sex tốn thời gian/thể lực/năng lượng; không lặp vô hạn trong một đêm.
- **RPI-45:** Điểm cộng thường +0–2, bước ngoặt tối đa +4, lặp lại giảm dần.
- **RPI-46:** UI hiện tối đa 3 thay đổi điểm chính kèm lý do.
- **RPI-47:** Reload/skip/export-import không reroll đồng ý, thụ thai hoặc STI.
- **RPI-48:** Nhiều NPC cùng lúc tăng rủi ro lịch trùng/ghen/phát hiện và tốn năng lượng, không farm vô hạn.

### Avatar, UI và save

- **RPI-49:** Avatar hồ sơ/Quan hệ/dating/chat là painted A cute/xinh/có nét, cùng identity/seed mọi surface.
- **RPI-50:** Background avatar lung linh họa tiết random theo nhân vật, không nền trắng trống.
- **RPI-51:** Khối Thân mật có trạng thái locked/signal/cooldown/boundary rõ ràng và nút chính đổi theo trạng thái.
- **RPI-52:** Nút hành động dùng ngôn ngữ đề nghị/hỏi, không phải lệnh chắc chắn thành công.
- **RPI-53:** Header đồng hồ gọn ẩn giây; scene tự pause khi chờ quyết định quan trọng.
- **RPI-54:** Reduced-motion tắt parallax/sparkle mạnh, chỉ fade.
- **RPI-55:** Save cũ thiếu khối Thân mật được migration an toàn, không mất quan hệ/ký ức.
- **RPI-56:** Export/import giữ ranh giới, cooldown, ký ức, tránh thai và lịch thử thai.
- **RPI-57:** Revert lặp đúng điều kiện không reroll; đổi quyết định thật tạo nhánh timeline riêng.
- **RPI-58:** Screenshot desktop/mobile hồ sơ tìm hiểu, sex talk, NPC từ chối, đồng ý có điều kiện, tránh thai, aftercare và % thụ thai.
- **RPI-59:** Console error = 0 khi mở hồ sơ, sex talk, skip, reload và migration save cũ.
- **RPI-60:** Lái UI thật trọn luồng tìm hiểu → sex talk → đề nghị → hoãn/từ chối/đồng ý → tránh thai → fade → aftercare → % thụ thai → callback.

## 13. Thứ tự triển khai gợi ý

1. **P0:** khối Thân mật trong hồ sơ, khóa dưới 18, trạng thái tín hiệu/cooldown/boundary, sex talk nhiều lượt, xác suất đồng ý theo ngữ cảnh, kết quả hoãn/từ chối/điều kiện.
2. **P0:** tránh thai/% thụ thai sau mỗi lần, seed chống reroll, aftercare/ký ức, điểm cộng ít.
3. **P1:** NPC chủ động sex talk, scene live-action nhiều bối cảnh, gián đoạn/tình tiết, callback dài hạn.
4. **P1:** avatar/background lung linh đồng bộ mọi surface, screenshot desktop/mobile, migration save cũ.
5. **P2:** sở thích thân mật chi tiết theo NPC, kế hoạch sinh con dài hạn, tư vấn cặp đôi, xét nghiệm định kỳ.

## 14. Điều kiện nghiệm thu

Chỉ tính hoàn thành khi lái UI thật được một NPC trưởng thành ở giai đoạn tìm hiểu: mở hồ sơ thấy khối Thân mật, đọc tín hiệu, sex talk nhiều lượt, đề nghị và nhận ít nhất một nhánh hoãn/từ chối/điều kiện trong test seed, một nhánh đồng ý với tránh thai, chọn Chậm/Skip, fade-to-black, aftercare, hiện % thụ thai nếu không phòng tránh an toàn, reload không reroll, và NPC nhớ callback ở lần gặp sau. Chỉ có nút “Have sex” hoặc toast thành công thì chưa đạt.
