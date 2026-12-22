# Một Đời — Nhịp cảnh thân mật 18+, bối cảnh hấp dẫn và xác suất thụ thai sau mỗi lần

> Phạm vi: bổ sung cho `relationship-intimacy-expanded.md`, `pregnancy-contraception-mechanics.md`, `wedding-intimacy-scenes.md` và `relationship-consent-daily-limits.md`.  
> Chuẩn mới nhất thắng tài liệu cũ: **18+ mặc định, không option/opt-in**; chỉ mở khi nhân vật chính và mọi NPC tham gia đều từ 18 tuổi, tỉnh táo, có khả năng đồng thuận và đồng ý rõ trong bối cảnh hiện tại. Trình bày bằng sex talk gợi cảm vừa phải, cảm xúc, lựa chọn, bối cảnh 2D painted và fade-to-black; không mô tả đồ họa hành vi tình dục, không nude/explicit, không dùng avatar dưới 18 trong bất kỳ phần nào của cảnh.

## 0. Quyết định chốt

1. **Hai nhịp chính, người chơi chọn từng cảnh:**
   - **Chậm — tương tác NPC:** 5–9 lượt sex talk/tán tỉnh/thương lượng/đọc tín hiệu, có tình tiết bất ngờ, NPC chủ động và aftercare nhiều lựa chọn.
   - **Skip nhanh:** tóm tắt 1 màn hình sau khi đã qua cổng tuổi, đồng thuận, địa điểm riêng tư, tránh thai/STI và xác suất; chuyển fade-to-black rồi tới aftercare rút gọn.
   - Có thể thêm **Nhanh 3 lượt** làm nhịp trung gian, nhưng không bắt buộc. Mặc định ghi nhớ lựa chọn gần nhất theo từng NPC; người chơi đổi bất cứ lúc nào trước fade.
2. **Skip không được skip an toàn:** không bỏ qua tuổi, đồng thuận hiện tại, ranh giới, tình trạng tỉnh táo/sức khỏe, thỏa thuận tránh thai, cảnh báo thụ thai/STI, quyền dừng và aftercare tối thiểu.
3. **Chậm và Skip dùng cùng lõi kết quả:** cùng thời gian game tối thiểu, năng lượng, cooldown, xác suất thụ thai/STI và seed đã niêm phong. Chậm cho thêm đối thoại, ký ức chi tiết và cơ hội đổi hướng; Skip không bị phạt xác suất, không reroll và không farm nhanh hơn.
4. **Sau mỗi lần có khả năng thụ thai, game tính và hiện nguy cơ của chính lần đó** nếu không phòng tránh an toàn hoặc biện pháp có nguy cơ thất bại. UI hiện:
   - `% thụ thai ước tính của lần này`;
   - khoảng không chắc chắn khi thiếu thông tin chu kỳ/sức khỏe;
   - `% tích lũy trong cửa sổ/chu kỳ hiện tại` sau khi cộng lần này;
   - yếu tố chính làm tăng/giảm;
   - thời điểm nên thử thai/xét nghiệm, không báo kết quả ngay.
5. **Không biến xác suất thành đáp án chắc chắn:** `%` là mô phỏng game, không phải tư vấn y tế. Kết quả thật chỉ lộ qua dấu hiệu, que thử thai, xét nghiệm/siêu âm đúng thời điểm.
6. **Chống reload reroll:** kết quả thụ thai/STI/sự cố được niêm phong bằng seed deterministic tại thời điểm khóa thỏa thuận trước fade. Reload, đổi Chậm/Skip, tắt/mở game hoặc xem lại cảnh không đổi kết quả.
7. **Điểm cộng ít:** cảnh tốt thường +0–2, đúng gu/đúng lúc +2–4, bước ngoặt hiếm +5–8; lặp lại giảm mạnh. Skip không cộng ít hơn một cách trừng phạt, Chậm không farm điểm nhờ bấm nhiều lượt.

## 1. Mục tiêu trải nghiệm

- Cảnh thân mật phải có cảm giác **đang ở trong một mối quan hệ**, không phải nút bấm đổi điểm: NPC có tâm trạng, lịch, ký ức, sở thích, ranh giới, điều muốn nói và điều đang lo.
- Bối cảnh hấp dẫn đến từ ánh sáng, âm thanh, trang phục lịch sự/đồ ở nhà, mùi hương, thức ăn, nhạc, thời tiết, kỷ niệm và sự căng thẳng cảm xúc; không cần explicit.
- Mỗi cảnh có ít nhất một **tình tiết riêng**: NPC chủ động, một câu nói thật lòng, gián đoạn nhỏ, lựa chọn khó, sự cố chuẩn bị, ký ức cũ quay lại, hoặc thay đổi tâm trạng khiến người chơi phải đọc lại tín hiệu.
- Người chơi bận có thể Skip nhanh mà vẫn hiểu chuyện gì đã xảy ra, rủi ro nào đã nhận và NPC cảm thấy thế nào.
- Người chơi thích nhập vai có thể đi chậm, sex talk nhiều lượt, thương lượng nhịp/địa điểm/tránh thai, đổi ý, dừng êm hoặc chuyển sang ôm/chat/ăn khuya/ngủ.
- Hệ quả dài hạn gồm gắn bó, tin tưởng, ham muốn, thói quen cặp đôi, ghen/phát hiện, thai kỳ, STI, chi phí, lịch thử thai/xét nghiệm và callback nhiều ngày sau.

## 2. Cổng bắt buộc trước khi chọn nhịp

Cảnh chỉ mở khi đồng thời thỏa:

| Cổng | Quy tắc |
|---|---|
| Tuổi | Nhân vật chính và mọi NPC đều `age >= 18` lúc mở cảnh và lúc khóa fade |
| Đồng thuận | NPC đồng ý rõ phạm vi thân mật hiện tại; đang yêu/sống chung/vợ chồng/từng đồng ý không tự động là đồng ý |
| Tỉnh táo | Không say, mất ý thức, bị đe dọa, bị ép bởi quyền lực/tiền bạc hoặc không thể nói không |
| Quan hệ | Đã quen/hẹn hò/bạn tình hợp lệ; không huyết thống gần bị cấm; không vượt chặn/no-contact |
| Địa điểm | Riêng tư, an toàn, hợp pháp; nơi công cộng/công ty/xe đang chạy không fade |
| Sức khỏe | Bệnh, đau, sau sinh/phẫu thuật, bác sĩ dặn kiêng hoặc mang thai có cảnh báo riêng; NPC có thể hoãn |
| Giới hạn | Còn thời gian game, năng lượng xã hội/thể chất, không vượt cooldown từng NPC/ngày |
| An toàn | Đã thỏa thuận tránh thai/STI hoặc cả hai chủ động chấp nhận không phòng tránh/đang muốn con |

Nếu thiếu một cổng, game không hiện nút Skip để lách. Thay vào đó hiện nhánh phù hợp: hỏi rõ, chỉ ôm/chat, chăm sóc, hoãn, đổi địa điểm, đi mua biện pháp, xét nghiệm, đưa NPC về, xin lỗi hoặc kết thúc êm.

## 3. Ba nhịp cảnh

### 3.1. Chậm — tương tác NPC nhiều lượt

**Thời lượng UI:** 5–9 lượt chính, mỗi lượt 1 quyết định có ý nghĩa. Không kéo dài bằng câu thoại lặp.

| Pha | Nội dung | Người chơi làm gì |
|---|---|---|
| 1. Mở bối cảnh | Địa điểm, giờ, thời tiết, trang phục, mood, ký ức liên quan | Chọn cách tiếp cận hoặc để NPC mở lời |
| 2. Sex talk vòng 1 | NPC trêu, hỏi ngược, gợi nhớ, thử phản ứng | Ghép ý định + giọng điệu + cử chỉ |
| 3. Đọc tín hiệu | 2–4 tín hiệu muốn/chưa chắc/không | Chậm lại, hỏi rõ, đổi chủ đề hoặc tiếp tục |
| 4. Tình tiết | Gián đoạn, thú nhận, ghen nhẹ, mệt, thiếu biện pháp, điện thoại reo, con khóc, người thân về | Xử lý theo tính cách NPC và quan hệ |
| 5. Thương lượng | Nhịp, địa điểm, giới hạn, tránh thai/STI, mong muốn con | Chốt thỏa thuận hoặc dừng/hoãn |
| 6. Khóa đồng thuận | NPC xác nhận rõ; hiện `%` thụ thai/STI nếu áp dụng | Xác nhận, đổi biện pháp, đổi sang thân mật nhẹ hoặc dừng |
| 7. Fade-to-black | Đèn dịu, cửa đóng, nhạc, đồng hồ trôi | Có thể bỏ qua chuyển cảnh hình ảnh |
| 8. Aftercare | Ôm, nói chuyện, nước/ăn khuya, tắm, ngủ, không gian riêng, bàn kế hoạch | Chọn 1–3 hành động hợp NPC |
| 9. Callback | Tin nhắn sáng hôm sau, ký ức, lịch thử thai/xét nghiệm nếu cần | Phản hồi hoặc lên lịch |

Quy tắc Chậm:

- NPC có thể chủ động đổi nhịp: đang trêu vui bỗng nghiêm túc; đang muốn nhưng mệt; muốn chỉ ôm; muốn nói chuyện về tương lai trước.
- Mỗi lượt phải thay đổi ít nhất một trạng thái đọc được: `desire`, `comfort`, `trust`, `energy`, `boundaryClarity`, `aftercareNeed`, rủi ro bị phát hiện hoặc thông tin mới.
- Không có đáp án đúng tuyệt đối. Cùng câu táo bạo hợp NPC chủ động nhưng làm NPC kín đáo/đang mệt khó chịu.
- Người chơi có nút **Chậm lại**, **Hỏi ranh giới**, **Đổi sang ôm/chat**, **Dừng êm** ở mọi lượt.
- Nếu NPC nói không/rút đồng thuận, cảnh dừng ngay; không cho năn nỉ, tặng quà hoặc dùng tiền để đổi ý.
- Sex talk dùng thẻ ý định/giọng điệu hoặc chat tự do có kiểm soát; hệ thống hiểu ý định, không yêu cầu người chơi gõ nội dung explicit.

### 3.2. Nhanh — 3 lượt (tùy chọn)

1. Đọc tín hiệu + chọn giọng điệu.
2. Chốt đồng thuận/địa điểm/tránh thai và xem `%` rủi ro.
3. Fade-to-black + aftercare 1 lựa chọn.

Nhanh phù hợp cặp đôi đã có thói quen, NPC đang muốn rõ và bối cảnh không có tình tiết phức tạp. Nếu xuất hiện tín hiệu chưa chắc, sự cố hoặc rủi ro cao, game tự đề nghị chuyển Chậm hoặc dừng; không tự Skip qua cảnh báo.

### 3.3. Skip nhanh

Skip chỉ khả dụng sau khi cổng an toàn đã đạt. Một màn hình tóm tắt hiện:

- NPC, quan hệ, địa điểm, thời gian game sẽ trôi;
- xác nhận đồng thuận hiện tại bằng một câu thoại ngắn của NPC;
- biện pháp tránh thai/STI đã thỏa thuận;
- `% thụ thai lần này`, khoảng ước tính và `% tích lũy chu kỳ` nếu áp dụng;
- nguy cơ STI dạng dải: rất thấp/thấp/trung bình/cao;
- năng lượng/thời gian/cooldown sẽ tiêu;
- nút **Xác nhận Skip**, **Chuyển Chậm**, **Đổi biện pháp**, **Hủy/dừng**.

Sau Skip:

- Fade-to-black ngắn 1–2 giây hoặc cắt cảnh nếu bật giảm chuyển động.
- Aftercare rút gọn 1 lựa chọn vẫn bắt buộc: ôm/nói chuyện, ăn/uống, ngủ, không gian riêng hoặc bàn kế hoạch an toàn.
- Nhật ký ghi 2–4 câu: bối cảnh, cảm xúc NPC, thỏa thuận an toàn, rủi ro và callback dự kiến.
- Không hiện kết quả thụ thai/STI ngay; chỉ tạo lịch theo dõi nếu cần.

### 3.4. Chuyển nhịp giữa cảnh

- Chậm → Skip: chỉ sau khi đã chốt đồng thuận và an toàn; các lựa chọn trước đó vẫn ảnh hưởng ký ức/điểm ít.
- Skip → Chậm: trước khi xác nhận Skip; không mất tiến trình.
- Sau khi khóa thỏa thuận/seed, đổi nhịp không đổi xác suất/kết quả.
- Ghi nhớ nhịp ưa thích theo NPC, nhưng NPC có thể yêu cầu chậm lại trong ngày mệt/căng thẳng; game hiện lý do thay vì khóa im lặng.

## 4. Bối cảnh hấp dẫn và tình tiết thú vị

### 4.1. Công thức dựng cảnh

Mỗi cảnh ghép tối thiểu:

```text
bối cảnh = địa điểm + thời điểm/thời tiết + giai đoạn quan hệ
         + mood/năng lượng NPC + ký ức gần nhất + vật phẩm/âm thanh/mùi hương
         + một tình tiết + một lựa chọn đánh đổi + aftercare riêng
```

Ảnh 2D painted hạng A dùng cho phòng ngủ ấm, sofa khuya, ban công, bếp ăn khuya, khách sạn/resort, phòng tắm hơi nước mờ không explicit, cửa đóng/ánh đèn, bữa sáng hôm sau. Avatar mặc đồ lịch sự/đồ ở nhà, pose tự tin/gần gũi vừa phải; không nude, không pose explicit, không dùng model 3D khi 3D đang disable.

### 4.2. Nhóm bối cảnh tối thiểu

| Nhóm | Biến thể | Tình tiết mẫu |
|---|---|---|
| Nhà/sống chung | Sofa sau phim, bếp khuya, ban công mưa, phòng ngủ sáng sớm | Con vừa ngủ, việc nhà chưa xong, NPC mệt nhưng muốn gần gũi |
| Hẹn hò mới | Sau bữa tối, trước cửa nhà, khách sạn cuối tuần | NPC mời vào nhưng đặt ranh giới; thiếu biện pháp; ngại ngùng |
| Kỷ niệm | Sinh nhật, ngày yêu, cầu hôn, trăng mật, sau chuyến đi | Quà đúng gu, playlist cũ, lời hứa tương lai, gia đình gọi |
| Làm hòa | Sau cãi nhau, sau ghen, sau xa cách | Xin lỗi thật hay chỉ muốn né vấn đề; NPC cần nói chuyện trước |
| Nhắn tin | Sex talk khuya, NPC chủ động, xóa tin nhắn vì ngại | Đang ở công ty, pin yếu, bạn đời ở cạnh, hẹn gặp cuối tuần |
| Du lịch | Resort, cabin, thành phố lạ, lệch múi giờ | Mệt chuyến đi, phòng đẹp, lễ tân gọi, lịch trình sáng sớm |
| Quan hệ mở/bạn tình | Thỏa thuận rõ, kiểm tra STI, giới hạn cảm xúc | Ghen bất ngờ, muốn đổi thỏa thuận, bạn tình khác nhắn tin |
| Ngoại tình | Nhà trống, khách sạn, tin nhắn bí mật | Bạn đời gọi, dấu vết lịch trình, NPC muốn dừng vì tội lỗi |
| Sức khỏe/ranh giới | Sau bệnh, sau sinh, đang stress, muốn con/không muốn con | Hoãn, thân mật nhẹ, bàn tránh thai, đi khám/xét nghiệm |
| Sáng hôm sau | Bữa sáng, đi làm, tin nhắn callback | NPC nhắc chi tiết tối qua, lo thử thai, muốn gặp lại hoặc cần không gian |

Mục tiêu nội dung: tối thiểu **18 archetype bối cảnh**, **90 beat tình tiết**, **36 gián đoạn/sự cố**, **48 mẫu sex talk nhiều lượt**, **24 mẫu aftercare/callback**. Beat phải lọc theo tuổi, quan hệ, tính cách, địa điểm, mood, ký ức và lịch; không random vô cớ.

### 4.3. Tình tiết đánh đổi

- NPC muốn gần gũi nhưng mai họp sớm: tiếp tục ngắn, chỉ ôm/ngủ, hay hoãn cuối tuần.
- Thiếu bao cao su: đi mua, đổi biện pháp NPC chấp nhận, thân mật không giao hợp, hoãn hoặc dừng.
- NPC muốn không dùng biện pháp vì đang muốn con, người chơi chưa sẵn sàng: thương lượng kế hoạch tài chính/nhà ở/thời điểm.
- Người chơi muốn Skip, NPC muốn nói chuyện: tôn trọng nhịp NPC hoặc hoãn; ép Skip làm giảm comfort.
- Điện thoại bạn đời/người thân reo: nghe, tắt, nói thật, nói dối; hệ quả ký ức/phát hiện.
- NPC thú nhận lo lắng về cơ thể, bệnh, thai kỳ trước hoặc người cũ: chăm sóc/hỏi rõ thay vì tiếp tục máy móc.
- Aftercare xung đột lịch: NPC cần ôm/nói chuyện, người chơi phải đi làm sớm; chọn ở lại, hẹn sáng hôm sau hoặc rời đi khéo.

### 4.4. Sex talk không nhàm chán

Bộ soạn hành động mỗi lượt:

- **Ý định:** khen, trêu, gợi nhớ, bày tỏ ham muốn, hỏi cảm xúc, hỏi ranh giới, đề nghị gặp riêng, đề nghị chậm lại, chăm sóc, dừng.
- **Giọng điệu:** dịu dàng, lãng mạn, hài hước, táo bạo vừa phải, thẳng thắn, ngại ngùng, xin lỗi/làm hòa.
- **Cử chỉ/bối cảnh:** nắm tay, ôm, ngồi gần, tắt điện thoại, pha trà, chuẩn bị phòng, chọn playlist, lấy đồ ăn khuya.
- **Vật phẩm:** hoa, quà đúng gu, nến thơm, đồ ăn, trang sức dịp đặc biệt, biện pháp tránh thai đã chuẩn bị.

NPC phản ứng bằng thoại, biểu cảm avatar 2D, tín hiệu cơ thể lịch sự và thay đổi trạng thái. NPC có thể hỏi ngược, trêu lại, đổi chủ đề, đặt giới hạn hoặc chủ động đề nghị nhịp khác.

## 5. Xác suất thụ thai sau mỗi lần

### 5.1. Khi nào tính

Chỉ tính khi cảnh có khả năng thụ thai sinh học và không có trạng thái loại trừ tuyệt đối như sau mãn kinh, triệt sản hiệu quả đã xác nhận, không có tử cung/buồng trứng hoặc cặp đôi không có khả năng thụ thai tự nhiên. Các trường hợp còn lại vẫn tính nguy cơ nhỏ nếu biện pháp thất bại.

Mỗi lần have sex là **một encounter riêng** trong ledger. Game tính:

1. `pEncounter`: xác suất thụ thai ước tính do lần này, hiển thị dạng `%`.
2. `pCycleCumulative`: xác suất tích lũy trong cửa sổ/chu kỳ hiện tại sau khi cộng lần này.
3. `pIncremental`: phần tăng thêm của lần này so với tích lũy trước đó.
4. Khoảng `pLow–pHigh` khi chu kỳ/sức khỏe/biện pháp chưa rõ.
5. Yếu tố chính: tuổi, cửa sổ thụ thai, biện pháp, tuân thủ/sự cố, sức khỏe, số lần trong cửa sổ.

Ví dụ UI sau cảnh:

> Nguy cơ thụ thai ước tính của lần này: **12,4%** (khoảng 8–17% vì chu kỳ chưa đều).  
> Tích lũy trong cửa sổ hiện tại: **18,9%**. Yếu tố chính: gần ngày rụng trứng, không dùng biện pháp.  
> Chưa thể biết kết quả ngay. Lịch gợi ý thử thai: sau trễ kinh hoặc theo hướng dẫn xét nghiệm.

Nếu dùng biện pháp hiệu quả, vẫn hiện nguy cơ nhỏ thay vì ghi 0% tuyệt đối, trừ trạng thái loại trừ sinh học rõ.

### 5.2. Công thức lõi

```text
baseCycle = xác suất tối đa mô phỏng trong một chu kỳ thuận lợi theo tuổi người có khả năng mang thai
cycleFactor = vị trí trong cửa sổ thụ thai và độ chắc chắn chu kỳ
healthFactor = sức khỏe sinh sản, bệnh nền, stress, giấc ngủ, rượu/thuốc, hồi phục sau sinh
partnerFactor = tuổi/sức khỏe sinh sản bạn tình
contraceptionFactor = nguy cơ còn lại sau biện pháp + tuân thủ + sự cố
exposureFactor = mức phơi nhiễm của encounter trong cùng cửa sổ, có diminishing return

pEncounterRaw = baseCycle * cycleFactor * healthFactor * partnerFactor
              * contraceptionFactor * exposureFactor

pEncounter = clamp(pEncounterRaw, 0, 0.40)
```

`exposureFactor` ngăn cộng dồn phi thực tế khi nhiều lần trong cùng ngày/cửa sổ:

| Lần trong cùng cửa sổ 6 ngày | `exposureFactor` gợi ý |
|---:|---:|
| 1 | 1,00 |
| 2 | 0,72 |
| 3 | 0,52 |
| 4 | 0,38 |
| 5+ | 0,28, đồng thời chạm trần năng lượng/cooldown |

Tích lũy chu kỳ dùng phần bù có hiệu chỉnh tương quan:

```text
pCycleCumulative = 1 - Π(1 - pEncounter_i * correlationAdjustment_i)
```

- `correlationAdjustment` mặc định 0,85–1,00; thấp hơn khi nhiều lần rất gần nhau trong cùng ngày.
- Trần tích lũy mô phỏng một chu kỳ: tối đa **45%** ở nhóm tuổi/sức khỏe thuận lợi nhất, thấp hơn theo tuổi/biện pháp.
- Không cộng thẳng `%` các lần. Ví dụ 10% rồi 8% không thành 18% tuyệt đối; UI hiện tích lũy đã hiệu chỉnh.

### 5.3. Tuổi và sức khỏe

`baseCycle` kế thừa chuẩn hiện hành:

| Tuổi người có khả năng mang thai | Base tối đa/chu kỳ |
|---:|---:|
| 18–24 | 30% |
| 25–29 | 28% |
| 30–34 | 24% |
| 35–39 | 16% |
| 40–44 | 7% |
| 45–49 | 1,5% |
| 50+ | 0,1–0,5% tùy trạng thái mãn kinh |
| Sau mãn kinh/triệt sản xác nhận | 0% tự nhiên |

Điều chỉnh:

- Bạn tình 18–39: `partnerFactor` khoảng 1,00; 40–49: 0,92; 50–59: 0,82; 60+: 0,65–0,80 tùy sức khỏe.
- Bệnh sinh sản, STI chưa điều trị, BMI cực đoan, stress/thiếu ngủ kéo dài, rượu/thuốc/chất kích thích, thuốc điều trị liên quan: mỗi nhóm dịch chuyển khoảng ±5–25%, có trần cộng dồn.
- Sau sinh, cho con bú, mới sảy thai, mới tháo vòng/que, mới ngừng thuốc: có giai đoạn hồi phục riêng; cho con bú không phải biện pháp tuyệt đối.
- Đang cố thụ thai không tự tăng sinh học; chỉ thay đổi lựa chọn thời điểm, tần suất, khám/tư vấn và cảm xúc hai bên.

### 5.4. Chu kỳ và độ không chắc chắn

| Thời điểm ước tính | `cycleFactor` |
|---|---:|
| Ngoài cửa sổ rõ | 0,02–0,08 |
| Đầu cửa sổ | 0,35 |
| Gần rụng trứng | 0,75 |
| Ngày rụng trứng ước tính | 1,00 |
| Sau rụng trứng 1 ngày | 0,25 |
| Không rõ chu kỳ | 0,35–0,60, khoảng hiển thị rộng |

- Chu kỳ mặc định 21–35 ngày, mỗi NPC/nhân vật có độ dài, độ đều và lịch sử riêng.
- App sức khỏe chỉ ước tính; không biến app thành máy báo chắc chắn ngày an toàn.
- Nếu người chơi chưa biết chu kỳ NPC, UI hiện khoảng rộng và nhãn “thiếu thông tin”, không lộ dữ liệu NPC chưa chia sẻ.
- Khi NPC chia sẻ lịch chu kỳ/kết quả khám, khoảng hẹp lại; đây là phần thưởng của tin tưởng/thông tin, không phải buff farm.

### 5.5. Biện pháp tránh thai và sự cố

`contraceptionFactor` là nguy cơ còn lại mô phỏng, không phải cam kết y tế:

| Biện pháp/trạng thái | Nguy cơ còn lại gợi ý | STI |
|---|---:|---|
| Không dùng | 1,00 | Không bảo vệ |
| Bao cao su dùng đúng | 0,02 | Bảo vệ cao |
| Bao rách/trượt/dùng sai | 0,35–0,80 tùy sự cố | Giảm bảo vệ mạnh |
| Thuốc hằng ngày đều | 0,01 | Không |
| Thuốc hay quên | 0,07–0,25 | Không |
| Vòng tránh thai còn hạn | 0,005 | Không |
| Que cấy còn hạn | 0,001 | Không |
| Tiêm đúng lịch | 0,01 | Không |
| Tiêm trễ lịch | 0,05–0,20 | Không |
| Miếng dán/vòng đúng lịch | 0,01 | Không |
| Tính ngày/chu kỳ | 0,12–0,24 | Không |
| Xuất tinh ngoài | 0,04–0,22 | Không |
| Triệt sản xác nhận | 0–0,001 | Không |

Quy tắc:

- NPC có thể bắt buộc bao cao su dù đã có biện pháp nội tiết/vòng/que để phòng STI.
- Không có cơ chế lén phá tránh thai, giấu thuốc, tháo bao hoặc ép không dùng biện pháp.
- Hết bao/quên thuốc/hết hạn biện pháp phải hiện trước khóa fade nếu nhân vật biết; sự cố phát hiện sau cảnh mở nhánh xử lý thẳng thắn.
- Thuốc tránh thai khẩn cấp là lựa chọn sau sự cố theo tư vấn y tế trong game, càng sớm càng hiệu quả, không bảo đảm và không bảo vệ STI. Khi dùng, game tính lại nguy cơ còn lại bằng một sự kiện y tế riêng, không sửa ledger gốc.
- Đang muốn con: UI vẫn hiện `%` để người chơi hiểu cơ hội không chắc chắn; NPC có thể vui/lo/thất vọng theo kết quả và số chu kỳ đã cố.

### 5.6. Ví dụ hiển thị

| Tình huống | `%` lần này gợi ý | Cách hiện |
|---|---:|---|
| 25 tuổi, ngày rụng trứng, không biện pháp, lần đầu cửa sổ | 20–30% | Cao; tích lũy chu kỳ hiện riêng |
| 25 tuổi, ngoài cửa sổ, không biện pháp | 0,5–2% | Thấp nhưng không bằng 0 |
| 25 tuổi, gần rụng trứng, bao dùng đúng | 0,3–0,8% | Rất thấp |
| 35 tuổi, gần rụng trứng, thuốc đều | 0,1–0,4% | Rất thấp |
| 42 tuổi, gần rụng trứng, không biện pháp | 3–7% | Trung bình, kèm cảnh báo sức khỏe thai kỳ |
| Vòng/que còn hạn | Dưới 0,1% | Không ghi tuyệt đối 0 nếu chưa loại trừ sinh học |
| Lần thứ 3 cùng cửa sổ, không biện pháp | Thấp hơn lần đầu tương đương | Hiện phần tăng tích lũy, không cộng thẳng |

Làm tròn UI: dưới 0,1% hiện `<0,1%`; 0,1–9,9% hiện 1 chữ số thập phân; từ 10% hiện số nguyên hoặc 1 chữ số thập phân nhất quán. Không hiện 12 chữ số giả chính xác.

### 5.7. Kết quả, thử thai và sinh con nhiều lần

- Internal state có thể đã niêm phong `conceived = true/false`, nhưng UI không lộ ngay.
- Dấu hiệu xuất hiện dần: trễ kinh, mệt, buồn nôn, nhạy mùi, mood; không chắc chắn.
- Que thử quá sớm có thể âm tính giả; xét nghiệm máu/siêu âm xác nhận chắc hơn.
- Người có khả năng mang thai quyết định khi nào báo bạn tình/gia đình; NPC phản ứng theo mong muốn con, tài chính, nhà ở, sức khỏe và tin tưởng.
- Sinh đôi tự nhiên khoảng 1–2% khi đã thụ thai, tăng nhẹ theo tuổi 30–39, tiền sử gia đình/hỗ trợ sinh sản; sinh ba rất hiếm tự nhiên.
- Sinh con nhiều lần được phép; mỗi thai kỳ riêng, có hồi phục sau sinh, ý muốn sinh thêm, chi phí, nhà ở, nghề nghiệp và gia phả.
- Nếu không thụ thai sau nhiều chu kỳ đang cố, mở nhánh khám hiếm muộn/hỗ trợ sinh sản/nhận nuôi, không đổ lỗi một bên.

## 6. STI và sức khỏe tình dục

STI tính riêng khỏi thụ thai:

```text
pSTI = baseExposure * barrierFactor * partnerHistoryFactor
     * testingFactor * symptom/incubationFactor
```

- Bao cao su giảm mạnh nhưng không loại bỏ hoàn toàn mọi STI.
- Không dùng bao, bạn tình mới, nhiều bạn tình, lịch sử không rõ, chưa xét nghiệm làm tăng dải nguy cơ.
- Biện pháp nội tiết/vòng/que cấy/triệt sản không bảo vệ STI.
- UI hiện dải **rất thấp/thấp/trung bình/cao** và yếu tố chính; không cần hiện `%` STI chi tiết nếu dữ liệu nền không đủ, tránh giả chính xác.
- Một số STI không triệu chứng; phát hiện qua xét nghiệm sau thời gian phù hợp.
- Luồng xử lý: cảnh báo trước cảnh, xét nghiệm, chờ kết quả qua điện thoại/bệnh viện, điều trị, kiêng quan hệ theo chỉ định, thông báo bạn tình, chi phí/bảo hiểm, callback quan hệ.
- Trình bày trung tính, không dùng STI như hình phạt đạo đức. NPC phản ứng theo trung thực, lịch sử và cách xử lý.

## 7. Chống reload reroll và save/revert

### 7.1. Niêm phong encounter

Khi người chơi/NPC chốt đồng thuận, địa điểm và biện pháp, trước fade game tạo `encounterId` và niêm phong:

```text
seed = hash(
  saveId + timelineBranchId + encounterOrdinal + npcId
  + gameDateTimeBucket + sceneArchetypeId + contraceptionPlan
)
```

Ledger lưu:

- `encounterId`, NPC, quan hệ, địa điểm, thời gian game, nhịp Chậm/Nhanh/Skip;
- thỏa thuận đồng thuận/biện pháp, sự cố đã biết;
- `pEncounter`, khoảng, `pCycleCumulative`, yếu tố chính;
- seed/hash kết quả đã niêm phong, trạng thái lộ kết quả;
- lịch thử thai/xét nghiệm, aftercare, ký ức/callback;
- schema version và checksum.

Kết quả thụ thai/STI/sự cố ẩn được suy ra deterministic từ seed. Reload, đổi nhịp, xem lại nhật ký, tắt/mở app hoặc load autosave sau khóa không đổi kết quả.

### 7.2. Revert và nhánh dòng thời gian

- Revert về trước encounter tạo nhánh mới; ledger nhánh gốc vẫn giữ để Life Recap/undo revert không mất dữ liệu.
- Nếu người chơi lặp lại đúng NPC, ngày/giờ bucket, bối cảnh, thỏa thuận và ordinal tương đương, kết quả deterministic giống nhau; không farm bằng reload/revert cùng điều kiện.
- Nếu đổi ngày, NPC, biện pháp hoặc quyết định thật sự khác, đó là encounter mới trong nhánh mới; game ghi rõ nhánh, không coi là gian lận.
- Không phạt người chơi vì revert; chỉ ngăn reroll vô hạn cùng một encounter.
- Export/import giữ seed/ledger/checksum; import không gieo lại kết quả.
- Save cũ thiếu ledger được migration bằng encounter ordinal suy ra từ lịch sử; không tự tạo thai/STI hồi tố.

### 7.3. Chống farm

- Chậm/Skip cùng thời gian game tối thiểu, năng lượng, cooldown và trần phiên sâu/ngày.
- Lặp cùng NPC/bối cảnh giảm điểm và tăng mệt/chán; NPC có thể muốn đổi nhịp hoặc hoãn.
- Không thưởng tiền/thành tựu lặp cho số lần have sex; thành tựu nếu có chỉ theo mốc quan hệ/kỷ niệm không farm.
- `%` thụ thai không tăng vì bấm Chậm nhiều lượt; chỉ phụ thuộc sinh học/biện pháp/số lần thật trong cửa sổ.
- Skip liên tục vẫn chạm giới hạn ngày, sức khỏe, lịch NPC và aftercare.

## 8. UI/UX

### 8.1. Màn hình chọn nhịp

Hiện sau khi bối cảnh mở và tín hiệu ban đầu đủ rõ:

```text
[Ảnh bối cảnh 2D]  NPC — quan hệ — địa điểm — giờ game
Tín hiệu: muốn rõ / chưa chắc / chỉ muốn ôm
“Câu thoại ngắn của NPC”

[Chậm — tương tác 5–9 lượt] [Nhanh — 3 lượt] [Skip nhanh]
[Chỉ ôm/chat] [Hỏi ranh giới] [Dừng êm]
```

- Nút Skip có phụ đề: “Vẫn qua đồng thuận, tránh thai và aftercare”.
- Nếu tín hiệu chưa chắc/không, Skip bị khóa kèm lý do đọc được; Chậm chỉ mở nhánh hỏi rõ/chăm sóc/dừng, không ép tiến triển.
- Header đồng hồ vẫn gọn, ẩn giây; thời gian cảnh hiện dạng “khoảng 45–90 phút game”.
- Mobile: nút lớn, không tràn ngang, không scroll lồng; ảnh bối cảnh không che thoại/lựa chọn.

### 8.2. Thẻ an toàn và xác suất

Trước khóa fade, thẻ ngắn hiện:

- Đồng thuận: NPC đồng ý phạm vi nào, giới hạn nào.
- Biện pháp: loại, còn hạn/tuân thủ, ai chuẩn bị, sự cố đã biết.
- Thụ thai: `% lần này`, khoảng, `% tích lũy chu kỳ`, yếu tố chính.
- STI: dải nguy cơ, xét nghiệm gần nhất nếu đã chia sẻ.
- Lựa chọn: xác nhận, đổi biện pháp, đi mua, thân mật nhẹ, hoãn, dừng.

Không hiện toàn bộ số thô của NPC. Chỉ hiện thông tin nhân vật biết hoặc NPC đã chia sẻ.

### 8.3. Sau cảnh và nhật ký

Sau fade/aftercare, nhật ký hiện:

- Bối cảnh và cảm xúc chính, không explicit.
- Aftercare đã chọn và phản ứng NPC.
- Điểm thay đổi tối đa 3 dòng kèm lý do, cộng ít.
- Nếu có nguy cơ: `% thụ thai lần này`, tích lũy chu kỳ, dải STI, lịch thử thai/xét nghiệm gợi ý.
- Callback dự kiến: tin nhắn sáng hôm sau, kỷ niệm, bàn kế hoạch, kiểm tra sức khỏe.

Điện thoại chỉ hiện thông báo kín đáo “Tin nhắn riêng từ …”, không hiện sex talk/`%` trên lock screen.

### 8.4. Accessibility và giảm khó chịu

- Giảm chuyển động: fade cắt cảnh, không nhấp nháy, không zoom gây choáng.
- Tốc độ chữ và tự động qua thoại có cài đặt; nút dừng luôn thấy.
- Màu tín hiệu không là kênh duy nhất; kèm chữ/biểu tượng.
- Skip giúp người chơi không muốn đọc nhiều thoại nhưng không xóa hệ quả quan hệ/sức khỏe.

## 9. Dữ liệu và engine

```text
IntimacyEncounter {
  encounterId, saveId, timelineBranchId, encounterOrdinal
  playerId, npcId, relationshipStage, sceneArchetypeId, locationId
  gameDateTimeStart, gameDateTimeEnd, pacingMode
  consentScope, boundaryNotes, npcSignals
  contraceptionPlan, adherenceState, knownIncident
  pregnancyApplicable, pEncounter, pLow, pHigh, pCycleCumulative
  stiRiskBand, sealedSeedHash, outcomeRevealState
  aftercareChoice, memoryTags, callbackSchedule
  testSchedule, schemaVersion, checksum
}
```

Engine cần:

- Scene director chọn beat theo quan hệ/tính cách/mood/ký ức/địa điểm, chống lặp beat gần nhất.
- Consent state machine theo phạm vi, rút lại được mọi lúc trước fade.
- Fertility/STI calculator tách khỏi UI, có unit test biên tuổi/chu kỳ/biện pháp/số lần.
- Deterministic RNG theo seed đã niêm phong; không dùng `Math.random` trực tiếp cho kết quả encounter.
- Ledger append-only theo nhánh; sửa sự cố y tế bằng sự kiện mới, không ghi đè lịch sử.
- Migration save cũ, export/import, revert/undo revert giữ ledger và lịch thử thai/xét nghiệm.

## 10. Thứ tự triển khai

### Đợt 1 — Lõi chơi được

- Chọn Chậm/Skip, cổng tuổi/đồng thuận/an toàn, fade-to-black, aftercare rút gọn.
- 18 archetype bối cảnh, sex talk nhiều lượt cơ bản, NPC chủ động/đặt giới hạn.
- `% thụ thai lần này` + tích lũy chu kỳ, STI dải nguy cơ, lịch thử thai/xét nghiệm.
- Seed niêm phong, ledger, chống reload reroll.

### Đợt 2 — Độ sâu quan hệ

- 90 beat, 36 gián đoạn, ký ức/callback, thói quen cặp đôi, quan hệ mở/ngoại tình/người cũ.
- Chu kỳ/sức khỏe/biện pháp chi tiết, sự cố, thuốc khẩn cấp, khám hiếm muộn.
- Ảnh bối cảnh 2D painted theo địa điểm/thời điểm, điện thoại sex talk kín đáo.

### Đợt 3 — Dài hạn

- Thai kỳ/sinh con nhiều lần nối gia phả, chăm con, ý muốn sinh thêm.
- STI điều trị/thông báo bạn tình, scandal/phát hiện, kỷ niệm nhiều năm.
- Cân bằng mô phỏng 30/90/365 ngày, chống farm xuyên hệ.

## 11. Acceptance tests

### 11.1. Tuổi, đồng thuận và nhịp cảnh

- **ISP-01:** Nhân vật hoặc NPC dưới 18 tuổi: không hiện sex talk, nút Chậm/Nhanh/Skip, ảnh/pose gợi cảm hoặc hành động have sex.
- **ISP-02:** 18+ mặc định, không option/opt-in; save mới và save cũ migration đều không hỏi bật pack.
- **ISP-03:** Đang yêu/sống chung/vợ chồng nhưng NPC nói không: cảnh dừng, Skip khóa, không năn nỉ bằng quà/tiền.
- **ISP-04:** NPC đồng ý sex talk nhưng chưa đồng ý have sex: chỉ mở chat/ôm/hỏi ranh giới/dừng.
- **ISP-05:** NPC rút đồng thuận ở bất kỳ lượt Chậm nào: dừng ngay, chuyển chăm sóc/đưa về/kết thúc êm.
- **ISP-06:** Chậm có 5–9 lượt có ý nghĩa, NPC chủ động/hỏi ngược/đổi nhịp/đặt giới hạn ít nhất một lần trong cảnh mẫu.
- **ISP-07:** Skip chỉ mở sau cổng tuổi/đồng thuận/địa điểm/an toàn; màn hình tóm tắt hiện biện pháp, `%`, STI, thời gian/năng lượng.
- **ISP-08:** Skip vẫn có fade-to-black, aftercare rút gọn, nhật ký và callback; không phải nút cộng điểm tức thì.
- **ISP-09:** Chuyển Chậm ↔ Skip trước khóa không mất lựa chọn; sau khóa không đổi xác suất/kết quả.
- **ISP-10:** NPC muốn chậm, người chơi chọn Skip: game hiện thương lượng/hoãn, ép Skip làm giảm comfort.
- **ISP-11:** Địa điểm công cộng/công ty/xe đang chạy không fade; chỉ tán tỉnh nhẹ hợp bối cảnh hoặc đổi địa điểm.
- **ISP-12:** Say/bệnh/đau/sau sinh/bác sĩ dặn kiêng: hiện cảnh báo, NPC có thể hoãn/chuyển thân mật nhẹ.

### 11.2. Bối cảnh và tình tiết

- **ISP-13:** Có tối thiểu 18 archetype bối cảnh, 90 beat, 36 gián đoạn, 48 sex talk, 24 aftercare/callback; đếm từ dữ liệu runtime.
- **ISP-14:** Mỗi cảnh ghép địa điểm + thời điểm + quan hệ + mood + ký ức + tình tiết + lựa chọn đánh đổi.
- **ISP-15:** Beat lọc theo tính cách/giai đoạn quan hệ/địa điểm/mood/ký ức; không random sự cố vô cớ.
- **ISP-16:** Cùng ý định sex talk cho phản ứng khác nhau theo NPC kín đáo/chủ động/đang mệt/đang giận.
- **ISP-17:** Gián đoạn điện thoại/con khóc/người thân về/thiếu biện pháp tạo lựa chọn thật và ký ức sau cảnh.
- **ISP-18:** Ảnh bối cảnh 2D painted hạng A, avatar lịch sự/đồ ở nhà, không nude/explicit, 3D disable không tải GLB.
- **ISP-19:** Aftercare bỏ qua nhiều lần tạo callback giảm gắn bó; aftercare tốt chỉ cộng ít, không farm.
- **ISP-20:** Sáng hôm sau NPC nhắc đúng chi tiết cảnh/aftercare/ranh giới đã tôn trọng hoặc bị bỏ qua.

### 11.3. Xác suất thụ thai

- **ISP-21:** Mỗi encounter có khả năng thụ thai đều tính `pEncounter` riêng và hiện `%` trước khóa hoặc trong tóm tắt Skip.
- **ISP-22:** Sau cảnh, nhật ký hiện `% lần này`, khoảng không chắc chắn, `% tích lũy chu kỳ`, yếu tố chính và lịch thử thai gợi ý.
- **ISP-23:** Không phòng tránh ở cửa sổ thuận lợi cho `%` cao hơn rõ rệt so với ngoài cửa sổ cùng tuổi/sức khỏe.
- **ISP-24:** Tuổi 18–24, 30–34, 35–39, 40–44, 45–49 cho base giảm dần đúng bảng; sau mãn kinh/triệt sản xác nhận bằng 0 tự nhiên.
- **ISP-25:** Chu kỳ không rõ cho khoảng rộng hơn chu kỳ đều đã chia sẻ; UI không lộ dữ liệu NPC chưa chia sẻ.
- **ISP-26:** Bao dùng đúng/thuốc đều/vòng/que còn hạn cho nguy cơ rất thấp nhưng không ghi 0 tuyệt đối nếu chưa loại trừ sinh học.
- **ISP-27:** Quên thuốc, bao rách/trượt, tiêm trễ, hết hạn biện pháp làm tăng `%` và mở nhánh xử lý sự cố.
- **ISP-28:** Nhiều lần cùng cửa sổ dùng diminishing return; tích lũy không cộng thẳng và không vượt trần chu kỳ.
- **ISP-29:** Lần thứ 2/3 cùng cửa sổ hiện phần tăng tích lũy thấp hơn lần đầu tương đương.
- **ISP-30:** Cặp đôi không có khả năng thụ thai tự nhiên hiện không áp dụng/`0%` thụ thai nhưng vẫn tính STI nếu có nguy cơ.
- **ISP-31:** Đang muốn con vẫn hiện `%` và không bảo đảm thụ thai sau một lần.
- **ISP-32:** Thuốc khẩn cấp sau sự cố tạo sự kiện y tế riêng, giảm nguy cơ còn lại nhưng không sửa ledger gốc/không bảo đảm.
- **ISP-33:** Kết quả thụ thai không lộ ngay sau cảnh; chỉ qua dấu hiệu/thử thai/xét nghiệm đúng thời điểm.
- **ISP-34:** Thử thai quá sớm có thể âm tính giả; xét nghiệm/siêu âm xác nhận chắc hơn.
- **ISP-35:** Sinh con nhiều lần được phép, mỗi thai kỳ riêng, có hồi phục sau sinh và ý muốn sinh thêm của NPC.
- **ISP-36:** Sinh đôi/ba chỉ gieo sau khi đã thụ thai, tỷ lệ hiếm và mỗi bé là nhân vật thật riêng.

### 11.4. STI và sức khỏe

- **ISP-37:** STI tính riêng khỏi thụ thai; biện pháp nội tiết/vòng/que không làm giảm dải STI.
- **ISP-38:** Bao dùng đúng giảm dải STI; không bao/bạn tình mới/lịch sử không rõ tăng dải nguy cơ.
- **ISP-39:** STI có thể không triệu chứng, phát hiện qua xét nghiệm sau thời gian phù hợp.
- **ISP-40:** Luồng điều trị gồm chờ kết quả, chi phí/bảo hiểm, kiêng quan hệ, thông báo bạn tình và callback.
- **ISP-41:** STI trình bày trung tính, có đường điều trị/phục hồi, không phạt đạo đức.
- **ISP-42:** NPC có thể bắt buộc bao cao su để phòng STI dù đã có biện pháp tránh thai khác.

### 11.5. Chống reload, farm và save

- **ISP-43:** Seed niêm phong tại khóa thỏa thuận; reload sau khóa không đổi thụ thai/STI/sự cố.
- **ISP-44:** Đổi Chậm/Nhanh/Skip không reroll xác suất/kết quả.
- **ISP-45:** Revert rồi lặp đúng NPC/ngày bucket/bối cảnh/biện pháp/ordinal cho kết quả deterministic giống nhau.
- **ISP-46:** Đổi ngày/NPC/biện pháp/quyết định thật tạo encounter nhánh mới và ghi rõ timeline branch.
- **ISP-47:** Export/import giữ ledger/seed/checksum/lịch thử thai; import không gieo lại.
- **ISP-48:** Save cũ migration không tự tạo thai/STI hồi tố và không mất quan hệ/ký ức.
- **ISP-49:** Chậm/Skip cùng thời gian tối thiểu, năng lượng, cooldown, trần phiên sâu/ngày; Skip không farm nhanh hơn.
- **ISP-50:** Điểm thường +0–2, đúng gu +2–4, bước ngoặt hiếm +5–8; lặp giảm mạnh, UI hiện tối đa 3 thay đổi kèm lý do.
- **ISP-51:** Không thưởng tiền/thành tựu lặp theo số lần have sex.
- **ISP-52:** Mô phỏng tối ưu 30/90 ngày không tạo vòng farm điểm/thai/STI/thành tựu vô hạn.

### 11.6. UI/UX và kiểm chứng

- **ISP-53:** Màn hình chọn nhịp hiện tín hiệu NPC, Chậm/Nhanh/Skip, chỉ ôm/chat, hỏi ranh giới, dừng êm.
- **ISP-54:** Skip bị khóa khi tín hiệu chưa chắc/không hoặc thiếu an toàn, kèm lý do đọc được.
- **ISP-55:** Thẻ an toàn hiện đồng thuận, biện pháp, `% lần này`, tích lũy chu kỳ, STI và lựa chọn đổi/hoãn/dừng.
- **ISP-56:** `%` làm tròn đúng chuẩn `<0,1%`, 1 chữ số thập phân khi cần, không giả chính xác.
- **ISP-57:** Điện thoại/lock screen không hiện sex talk hoặc `%` nhạy cảm đầy đủ.
- **ISP-58:** Desktop/mobile không tràn ngang/scroll lồng, nút dừng luôn thấy, header đồng hồ gọn ẩn giây.
- **ISP-59:** Giảm chuyển động tắt fade nhấp nháy/zoom; màu tín hiệu kèm chữ/biểu tượng.
- **ISP-60:** Lái UI thật trọn luồng Chậm: sex talk → tình tiết → thỏa thuận → `%` → fade → aftercare → callback.
- **ISP-61:** Lái UI thật trọn luồng Skip: tóm tắt → xác nhận → fade → aftercare → nhật ký/`%`/lịch theo dõi.
- **ISP-62:** Lái UI thật nhánh NPC từ chối, thiếu biện pháp, không phòng tránh, sự cố biện pháp và thử thai.
- **ISP-63:** Console error = 0 trong các luồng trên; screenshot desktop/mobile cho chọn nhịp, thẻ an toàn, aftercare, nhật ký.
- **ISP-64:** Report tách rõ đã lái UI kiểm chứng/mới test code/chưa đạt; chỉ có nút/UI không tính hoàn thành.

## 12. Điều kiện coi là đạt

- Người chơi cảm nhận rõ khác biệt Chậm và Skip, nhưng cả hai đều tôn trọng đồng thuận, an toàn và hệ quả.
- Bối cảnh hấp dẫn, tình tiết không lặp máy móc, NPC có ý muốn/ranh giới/ký ức riêng.
- Sau mỗi lần không phòng tránh an toàn, `% thụ thai lần này` và tích lũy chu kỳ minh bạch, đúng yếu tố tuổi/chu kỳ/sức khỏe/biện pháp/số lần.
- STI, thử thai, thai kỳ/sinh con nhiều lần và aftercare nối thành hệ quả dài hạn.
- Reload/revert/đổi nhịp không reroll; Skip không farm; điểm cộng ít.
- Đủ bằng chứng lái UI thật desktop/mobile, screenshot, console và save cũ trước khi tuyên bố hoàn thành.
