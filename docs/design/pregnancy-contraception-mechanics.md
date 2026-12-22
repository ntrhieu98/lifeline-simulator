# Một Đời — Cơ chế have sex đồng thuận, tránh thai, thụ thai và sinh con

> Phạm vi: thiết kế gameplay cho builder. Không sửa artifact trong tài liệu này.  
> Nguyên tắc trình bày: chỉ người trưởng thành, opt-in pack 18+, đồng thuận rõ ràng, fade-to-black, không explicit.  
> Mục tiêu: NPC có ý muốn/ranh giới riêng; người chơi không “bấm là được”; tránh thai và thụ thai có xác suất minh bạch, hệ quả dài hạn, sinh con nhiều lần và chăm con thành nhân vật thật.

---

## 1. Điều kiện mở have sex

### 1.1. Cổng bắt buộc

Một cảnh thân mật chỉ được mở khi đồng thời thỏa:

1. Nhân vật chính và mọi NPC tham gia đều **từ 18 tuổi**.
2. Pack 18+ đang bật và người chơi đã opt-in mức nội dung tương ứng.
3. NPC đang tỉnh táo, không bị ép buộc, không ở trạng thái mất khả năng đồng thuận.
4. NPC thể hiện **muốn** hoặc **đồng ý rõ** trong ngữ cảnh hiện tại.
5. Không vi phạm ranh giới đã đặt: độc quyền, không qua đêm, không tình một đêm, chỉ sau hôn nhân, không sinh con, bắt buộc tránh thai, v.v.
6. Địa điểm riêng tư, an toàn, đủ thời gian và năng lượng.
7. Không vượt giới hạn tương tác sâu mỗi ngày/từng NPC.

Nếu thiếu một điều kiện, game phải đưa lựa chọn khác: trò chuyện, hẹn hò lãng mạn, ôm/hôn nếu NPC đồng ý, hoãn, tôn trọng ranh giới, ra về, hoặc đặt lịch gặp lại.

### 1.2. NPC muốn không đồng nghĩa luôn đồng ý

Mỗi NPC có các trạng thái riêng:

- `desire`: mức hứng thú thân mật hiện tại.
- `consentState`: `unknown | interested | yes | no | not_now | boundary`.
- `relationshipIntent`: casual, FWB, dating, exclusive, marriage, open, poly, secret affair.
- `pregnancyIntent`: muốn con ngay, muốn sau này, chưa muốn, không muốn con, muốn nhận nuôi.
- `contraceptionPreference`: bắt buộc bao cao su, thuốc, vòng tránh thai, cấy que, không dùng biện pháp, muốn thụ thai.
- `riskTolerance`: thấp/trung bình/cao đối với mang thai, STI, scandal.
- `mood`, `energy`, `stress`, `trust`, `attraction`, `respect`, `safety`.

NPC có thể chủ động gợi ý khi `desire + attraction + trust + mood` đủ cao và ngữ cảnh phù hợp. NPC cũng có thể từ chối dù đang yêu, đang cưới hoặc từng đồng ý trước đó.

### 1.3. Luồng đồng thuận nhiều lượt

1. **Tín hiệu:** NPC nhắn tin, ánh mắt, lời mời riêng, hoặc người chơi đề nghị.
2. **Hỏi rõ:** lựa chọn đáp án:
   - Hỏi NPC có muốn gần gũi hơn không.
   - Đề nghị chỉ ôm/hôn.
   - Hỏi về ranh giới.
   - Hoãn và hẹn dịp khác.
   - Tôn trọng, không tiếp tục.
3. **NPC phản hồi:** đồng ý, đồng ý có điều kiện, chưa sẵn sàng, từ chối, đổi ý.
4. **Thỏa thuận an toàn:** biện pháp tránh thai, kế hoạch sinh con, địa điểm, thời gian, điều gì được/không được.
5. **Fade-to-black:** cảnh phòng/đêm động phòng/hotel/nhà riêng chuyển tối, không mô tả hành vi explicit.
6. **Aftercare:** trò chuyện, ôm, ngủ lại/ra về, kiểm tra cảm xúc, hẹn gặp lại, xử lý lo lắng mang thai/STI.
7. **Hệ quả:** ký ức, quan hệ, danh tiếng, nguy cơ mang thai/STI, callback ngày hôm sau.

Người chơi hoặc NPC có thể dừng ở bất kỳ bước nào. Dừng đúng lúc tăng `respect/trust` nhỏ; cố ép sau khi bị từ chối gây mất tin tưởng, chặn liên lạc, scandal hoặc hậu quả pháp lý tùy mức độ.

---

## 2. Biện pháp tránh thai

### 2.1. Danh mục biện pháp

| Biện pháp | Cách dùng trong game | Hiệu quả mô phỏng mỗi lần* | STI | Ghi chú gameplay |
|---|---|---:|---|---|
| Không dùng | Chủ động không dùng | 0% | Không bảo vệ | Chỉ khi cả hai đồng ý; tăng rủi ro rõ |
| Bao cao su | Mua ở Shopping/nhà thuốc, mang theo, dùng đúng | 98% | Bảo vệ cao | Có thể hết hàng, rách/trượt hiếm |
| Thuốc tránh thai hằng ngày | Uống đều theo lịch | 99% nếu đều; 93% nếu hay quên | Không | Cần mua lại, nhắc lịch, tác dụng phụ nhẹ |
| Thuốc tránh thai khẩn cấp | Sau sự cố, càng sớm càng tốt | Giảm mạnh nguy cơ, không tuyệt đối | Không | Chỉ dùng sau cảnh, có chi phí/lo lắng |
| Vòng tránh thai | Khám/lắp tại bệnh viện | 99,5% | Không | Chi phí đầu cao, hiệu quả dài hạn |
| Que cấy | Khám/cấy tại bệnh viện | 99,9% | Không | Nhiều năm, tháo khi muốn con |
| Tiêm tránh thai | Tái khám định kỳ | 99% nếu đúng lịch | Không | Quên lịch làm giảm hiệu quả |
| Miếng dán/vòng âm đạo | Thay theo chu kỳ | 99% nếu đúng; 93% nếu sai lịch | Không | Cần quản lý lịch |
| Tính ngày/chu kỳ | Theo dõi app sức khỏe | 76–88% tùy đều chu kỳ | Không | Rủi ro cao, NPC có thể không chấp nhận |
| Xuất tinh ngoài | Thỏa thuận trước | 78–96% tùy kiểm soát | Không | Không trình bày như biện pháp chắc chắn |
| Triệt sản | Phẫu thuật vĩnh viễn | 99,9% | Không | Quyết định lớn, tư vấn y tế, khó đảo ngược |
| Hỗ trợ sinh sản | IVF/IUI/nhận nuôi | Theo phác đồ | Không liên quan | Cho cặp khó thụ thai/đồng giới/đơn thân |

\* Phần trăm là **hệ số mô phỏng game**, hiển thị cho người chơi dưới dạng khoảng nguy cơ, không thay tư vấn y tế thật.

### 2.2. Điều kiện và xung đột biện pháp

- NPC có thể yêu cầu bao cao su dù người chơi muốn không dùng.
- NPC đang dùng thuốc/vòng/que vẫn có thể yêu cầu thêm bao cao su để phòng STI.
- Nếu một bên muốn con và bên kia không, cảnh chỉ tiếp tục khi đạt thỏa thuận rõ; không có cơ chế lén phá tránh thai.
- Bao cao su phải có trong túi/nhà/hotel; nếu hết, lựa chọn đi mua, đổi biện pháp NPC chấp nhận, hoãn hoặc dừng.
- Thuốc hằng ngày cần trạng thái tuân thủ: `perfect`, `good`, `missed_1`, `missed_many`.
- Vòng/que/tiêm có ngày hết hạn, lịch tái khám và chi phí.
- Sau sự cố rách bao/quên thuốc, mở lựa chọn thuốc khẩn cấp, xét nghiệm STI, thử thai sau thời gian phù hợp, nói chuyện với NPC.

### 2.3. Chi phí và chuẩn bị

- Shopping/nhà thuốc: bao cao su, thuốc, que thử thai, vitamin.
- Bệnh viện: khám phụ khoa/nam khoa, vòng tránh thai, que cấy, tiêm, triệt sản, hỗ trợ sinh sản.
- Điện thoại: lịch uống thuốc, lịch chu kỳ, nhắc tái khám, kết quả xét nghiệm.
- Bảo hiểm có thể chi trả một phần tùy quốc gia/gói.
- Chi phí phải theo thu nhập/tầng lớp/độ khó; không biến tránh thai thành vật phẩm quá đắt khiến người chơi bị ép mang thai.

---

## 3. Mô hình xác suất thụ thai

### 3.1. Nguyên tắc

- Chỉ tính thụ thai khi có khả năng sinh học phù hợp và cảnh không dùng biện pháp hiệu quả tuyệt đối.
- Xác suất hiển thị dạng **khoảng nguy cơ** trước khi xác nhận: rất thấp, thấp, trung bình, cao, rất cao; chi tiết % nằm trong tooltip/popover.
- Không dùng một % cố định cho mọi cặp.
- Seed deterministic theo save + ngày + NPC + lần tương tác để reload không farm kết quả.
- Mỗi lần have sex là một lần gieo riêng, nhưng có trần tương tác sâu/ngày và giảm điểm quan hệ khi lặp.

### 3.2. Công thức mô phỏng

```text
baseFertility = theo tuổi người mang thai
cycleFactor = theo ngày chu kỳ / cửa sổ thụ thai
healthFactor = sức khỏe, bệnh nền, stress, giấc ngủ, rượu/thuốc
partnerFactor = sức khỏe sinh sản bạn tình
contraceptionFactor = 1 - hiệu quả biện pháp
frequencyFactor = số lần trong cửa sổ thụ thai, có diminishing return

pPregnancy = clamp(
  baseFertility * cycleFactor * healthFactor * partnerFactor
  * contraceptionFactor * frequencyFactor,
  0, 0.45
)
```

### 3.3. Base fertility theo tuổi người mang thai

Giá trị là xác suất tối đa mô phỏng trong một chu kỳ/cửa sổ thuận lợi, không phải mỗi lần quan hệ ngoài cửa sổ:

| Tuổi | Base tối đa/chu kỳ | Ghi chú |
|---:|---:|---|
| 18–24 | 0,30 | Cao nhất |
| 25–29 | 0,28 | Cao |
| 30–34 | 0,24 | Giảm dần |
| 35–39 | 0,16 | Cần theo dõi y tế nhiều hơn |
| 40–44 | 0,07 | Thấp, rủi ro thai kỳ cao hơn |
| 45–49 | 0,015 | Rất thấp |
| 50+ | 0,001–0,005 | Gần như không, tùy trạng thái mãn kinh |
| Sau mãn kinh/triệt sản | 0 | Không thụ thai tự nhiên |

Tuổi bạn tình nam ảnh hưởng nhẹ qua `partnerFactor`: 18–39 = 1,0; 40–49 = 0,92; 50–59 = 0,82; 60+ = 0,65–0,8 tùy sức khỏe.

### 3.4. Chu kỳ và thời điểm

- Chu kỳ mặc định 21–35 ngày, mỗi NPC có độ dài và độ đều riêng.
- Cửa sổ thụ thai: khoảng 5 ngày trước rụng trứng đến ngày rụng trứng.
- `cycleFactor`:
  - Ngoài cửa sổ: 0,02–0,08.
  - Đầu cửa sổ: 0,35.
  - Gần rụng trứng: 0,75.
  - Ngày rụng trứng: 1,0.
  - Sau rụng trứng 1 ngày: 0,25.
  - Không rõ chu kỳ: 0,35–0,6 tùy độ đều.
- App sức khỏe chỉ ước tính; chu kỳ không đều làm khoảng dự báo rộng.
- Sau sinh, đang cho con bú, mới sảy thai, mới tháo vòng/que hoặc mới ngừng thuốc có giai đoạn hồi phục riêng.

### 3.5. Sức khỏe và lối sống

`healthFactor` và `partnerFactor` bị ảnh hưởng bởi:

- Sức khỏe tổng thể, BMI cực đoan, bệnh mãn tính, bệnh sinh sản.
- Stress cao, thiếu ngủ kéo dài, kiệt sức.
- Rượu, thuốc lá, chất kích thích.
- Nhiễm trùng/STI chưa điều trị.
- Thuốc điều trị có tác dụng phụ.
- Tập luyện cân bằng và dinh dưỡng tốt chỉ tăng nhẹ, không biến thành buff farm.

Mỗi yếu tố chỉ dịch chuyển khoảng ±5–25%; không cộng dồn vô hạn.

### 3.6. Ví dụ xác suất hiển thị

- 25 tuổi, ngày rụng trứng, không tránh thai: khoảng **20–30%** trong cửa sổ đó.
- 25 tuổi, ngoài cửa sổ, không tránh thai: khoảng **0,5–2%**.
- 25 tuổi, ngày rụng trứng, bao cao su đúng: khoảng **0,3–0,8%**.
- 35 tuổi, gần rụng trứng, thuốc đều: khoảng **0,1–0,4%**.
- 42 tuổi, không tránh thai, gần rụng trứng: khoảng **3–7%**.
- Vòng/que còn hạn: **dưới 0,1%**, nhưng không ghi tuyệt đối 0 nếu chưa triệt sản/mãn kinh.

### 3.7. Sinh đôi/ba

Khi đã thụ thai:

- Sinh một: mặc định.
- Sinh đôi tự nhiên: khoảng 1–2%, tăng nhẹ theo tuổi 30–39, tiền sử gia đình và hỗ trợ sinh sản.
- Sinh ba: rất hiếm tự nhiên; cao hơn khi hỗ trợ sinh sản.
- Mỗi bé có gene, giới tính, sức khỏe, tính cách và avatar riêng.
- Chi phí, không gian nhà, thời gian chăm sóc và áp lực gia đình tăng tương ứng.

---

## 4. Sinh con nhiều lần

### 4.1. Không giới hạn cứng số con

- Một nhân vật/NPC có thể mang thai và sinh con nhiều lần trong đời.
- Mỗi lần mang thai là một thai kỳ riêng, có hồ sơ, chi phí, sức khỏe và ký ức riêng.
- Sau sinh có thời gian hồi phục; bác sĩ khuyến nghị khoảng cách thai kỳ.
- Mang thai quá sớm sau sinh tăng rủi ro sức khỏe/stress/chi phí.
- Số con ảnh hưởng nhà ở, ngân sách, thời gian, nghề nghiệp, quan hệ và thừa kế.
- Con cùng cha/mẹ, khác cha/mẹ, con nuôi, con hỗ trợ sinh sản đều vào gia phả đúng quan hệ.

### 4.2. Khoảng cách và hồi phục

- 0–3 tháng sau sinh: cơ thể hồi phục, NPC thường không muốn hoặc bác sĩ khuyên hoãn.
- 3–6 tháng: có thể nhưng rủi ro/stress cao hơn.
- 6–18 tháng: vẫn cần theo dõi.
- Trên 18 tháng: hồi phục tốt hơn nếu sức khỏe ổn.
- Sinh mổ, biến chứng, trầm cảm sau sinh hoặc bệnh nền kéo dài thời gian hồi phục.
- Cho con bú không phải biện pháp tuyệt đối; game chỉ giảm nhẹ xác suất trong điều kiện phù hợp.

### 4.3. Ý muốn sinh thêm

NPC đánh giá:

- Số con hiện có, tuổi con nhỏ nhất.
- Thu nhập, nhà ở, nợ, hỗ trợ gia đình.
- Sức khỏe, tuổi, trải nghiệm thai kỳ trước.
- Mong muốn cá nhân, áp lực gia đình/văn hóa.
- Mức tin tưởng và ổn định quan hệ.
- Kế hoạch nghề nghiệp/học tập.

NPC có thể muốn thêm con, muốn chờ, hoặc không muốn nữa. Người chơi không thể ép NPC mang thai.

---

## 5. STI và sức khỏe tình dục

### 5.1. Nguy cơ

- Bao cao su giảm mạnh nhưng không loại bỏ hoàn toàn mọi STI.
- Không dùng bao, nhiều bạn tình, bạn tình mới, lịch sử không rõ làm tăng nguy cơ.
- Xét nghiệm định kỳ, điều trị, thông báo bạn tình là hành động gameplay.
- Một số STI không triệu chứng; chỉ phát hiện qua xét nghiệm.
- STI chưa điều trị có thể ảnh hưởng sức khỏe, khả năng thụ thai, thai kỳ và quan hệ.

### 5.2. Luồng xử lý

1. Cảnh báo nguy cơ trước cảnh nếu thông tin đủ rõ.
2. Sau cảnh có lựa chọn xét nghiệm khi có sự cố/triệu chứng.
3. Kết quả qua điện thoại/bệnh viện sau thời gian chờ.
4. Điều trị, kiêng quan hệ theo chỉ định, thông báo bạn tình.
5. NPC phản ứng theo tin tưởng, lịch sử, mức trung thực.
6. Ký ức/callback và chi phí y tế.

Không dùng STI như hình phạt đạo đức; trình bày trung tính, có đường điều trị/phục hồi.

---

## 6. Phát hiện mang thai

### 6.1. Dấu hiệu và thử thai

- Trễ kinh, mệt, buồn nôn, nhạy mùi, thay đổi mood xuất hiện dần, không chắc chắn ngay.
- Que thử thai mua ở nhà thuốc; thử quá sớm có thể âm tính giả.
- Xét nghiệm máu/siêu âm tại bệnh viện xác nhận chắc chắn hơn.
- Người mang thai quyết định khi nào báo bạn tình/gia đình.
- NPC có phản ứng riêng: vui, sốc, lo, muốn giữ, muốn chờ xác nhận, cần thời gian suy nghĩ.

### 6.2. Lựa chọn thai kỳ

Game trình bày lựa chọn theo luật/quốc gia và mong muốn nhân vật, không ép một đáp án:

- Tiếp tục thai kỳ và nuôi con.
- Tiếp tục thai kỳ, chuẩn bị nhận nuôi.
- Thảo luận với bạn tình/gia đình/bác sĩ.
- Can thiệp y tế hợp pháp theo quốc gia, tuổi thai và điều kiện sức khỏe; trình bày kín đáo, không graphic.
- Điều trị thai ngoài tử cung/biến chứng khẩn cấp.

Mọi lựa chọn có chi phí, sức khỏe, quan hệ, ký ức và hệ quả dài hạn.

---

## 7. Khám thai và thai kỳ

### 7.1. Mốc thai kỳ

| Giai đoạn | Nội dung gameplay |
|---|---|
| Tuần 4–8 | Xác nhận thai, khám đầu, vitamin, kế hoạch tài chính |
| Tuần 9–12 | Siêu âm, xét nghiệm, báo gia đình/công ty nếu muốn |
| Tuần 13–20 | Theo dõi sức khỏe, mua đồ em bé, chọn nơi sinh |
| Tuần 21–28 | Xét nghiệm đường huyết, lớp tiền sản, chuẩn bị phòng |
| Tuần 29–36 | Khám dày hơn, kế hoạch sinh, nghỉ thai sản |
| Tuần 37–40 | Dấu hiệu chuyển dạ, nhập viện, sinh |
| Sau sinh | Hồi phục, khám mẹ/bé, tiêm chủng, khai sinh |

### 7.2. Hệ thống đi kèm

- Lịch khám trên điện thoại, nhắc hẹn, chi phí, bảo hiểm.
- Sức khỏe mẹ, dinh dưỡng, stress, giấc ngủ, công việc.
- Bạn tình tham gia khám, mua đồ, chuẩn bị nhà, học chăm bé.
- Biến chứng có cảnh báo/phòng ngừa/cấp cứu, không random chết vô cớ.
- Thai đôi/ba cần khám nhiều hơn và chi phí cao hơn.
- Nghỉ thai sản, giảm thu nhập, hỗ trợ gia đình/xã hội theo quốc gia.

---

## 8. Sinh con và chăm con

### 8.1. Cảnh sinh

- Chuyển dạ tại nhà/bệnh viện tùy kế hoạch và tình trạng.
- Lựa chọn người đi cùng, phương án sinh theo chỉ định y tế.
- Sinh thường/sinh mổ, biến chứng, hồi phục.
- Đặt tên, giới tính, cân nặng, sức khỏe, gene, avatar sơ sinh.
- Khai sinh, bảo hiểm, giấy tờ theo quốc gia.
- Ảnh gia đình, thông báo người thân, Life Recap/timeline.

### 8.2. Chăm con theo tuổi

- Sơ sinh: cho bú/pha sữa, thay tã, ru ngủ, khám định kỳ, tiêm chủng.
- Nhũ nhi/chập chững: ăn dặm, vận động, an toàn nhà ở, gửi trẻ.
- Mẫu giáo/tiểu học: trường học, bạn bè, kỹ năng, chi phí.
- Thiếu niên: học tập, tâm lý, quan hệ, định hướng nghề.
- Trưởng thành: nghề, quan hệ, hôn nhân, con cái thế hệ tiếp theo.
- Cha mẹ có thể chia sẻ chăm sóc, thuê bảo mẫu, nhờ ông bà, hoặc một bên gánh nhiều hơn gây xung đột.

### 8.3. Con là nhân vật thật

Mỗi đứa trẻ có:

- Tên, tuổi, giới tính, quốc gia/nơi sống.
- Gene ngoại hình/tính cách/sức khỏe từ cha mẹ, có biến thiên.
- Avatar tiến hóa 0→100+.
- Quan hệ với cha mẹ, anh chị em, họ hàng.
- Học vấn, kỹ năng, nghề, tài sản, quan hệ riêng khi lớn.
- Có thể tiếp tục chơi bằng con/cháu sau khi nhân vật chính qua đời hoặc chuyển thế hệ.

---

## 9. Điểm quan hệ và giới hạn ngày

- Have sex không cộng điểm lớn mặc định.
- Cảnh đồng thuận, aftercare tốt: quan hệ +1–3 tùy ngữ cảnh.
- Đêm động phòng/bước ngoặt: +3–6, không nhảy +10–20.
- Lặp lại cùng ngày: giảm mạnh, bị giới hạn năng lượng/lịch NPC.
- Ép buộc, lừa tránh thai, bỏ mặc aftercare: trừ tin tưởng/tôn trọng.
- Mang thai không tự động tăng tình yêu; phản ứng tùy ý muốn và hoàn cảnh.
- Sinh con/chăm con tốt tạo ký ức dài hạn, điểm tăng chậm theo thời gian.

---

## 10. UI/UX cần hiển thị

### 10.1. Trước cảnh

- Avatar/hồ sơ NPC, trạng thái quan hệ, tín hiệu đồng ý.
- Lựa chọn biện pháp tránh thai và tồn kho.
- Khoảng nguy cơ mang thai/STI.
- Ý muốn sinh con của hai bên nếu đã biết.
- Nút dừng/hoãn luôn rõ.

### 10.2. Sau cảnh

- Aftercare và phản ứng NPC.
- Nhắc thuốc khẩn cấp/xét nghiệm nếu có sự cố.
- Lịch thử thai/xét nghiệm nếu nguy cơ đáng kể.
- Ký ức quan hệ và callback.

### 10.3. Thai kỳ

- Tuần thai, lịch khám, sức khỏe mẹ/bé, chi phí, chuẩn bị đồ.
- Danh sách việc cần làm: khám, mua đồ, chọn bệnh viện, nghỉ thai sản, đặt tên.
- Bạn tình/gia đình tham gia hoặc xung đột.

---

## 11. Dữ liệu cần lưu

```ts
type IntimacyEvent = {
  id: string;
  dateTime: string;
  partnerIds: string[];
  consent: Record<string, "yes" | "no" | "not_now">;
  contraception: string[];
  pregnancyRiskRange: [number, number];
  stiRiskRange: [number, number];
  seed: string;
  outcome?: "none" | "pregnancy" | "sti" | "pregnancy_and_sti";
};

type Pregnancy = {
  id: string;
  pregnantCharacterId: string;
  otherParentIds: string[];
  conceptionDate: string;
  dueDate: string;
  fetusCount: number;
  status: "suspected" | "confirmed" | "ongoing" | "born" | "ended" | "complication";
  health: number;
  appointments: string[];
  birthPlan?: string;
};
```

Save/reload/revert không được gieo lại kết quả khác cho cùng sự kiện. Nhánh timeline mới có thể rẽ kết quả nhưng phải ghi rõ là nhánh.

---

## 12. Acceptance tests

### Đồng thuận và NPC muốn

- **PREG-01:** Nhân vật hoặc NPC dưới 18 tuổi không mở được have sex, kể cả đã yêu/cưới trong dữ liệu lỗi.
- **PREG-02:** Pack 18+ tắt thì chỉ còn lãng mạn an toàn, không hiện lựa chọn explicit.
- **PREG-03:** NPC không muốn thì cảnh dừng, người chơi có lựa chọn tôn trọng/hoãn/ra về.
- **PREG-04:** NPC đồng ý có điều kiện bắt buộc bao cao su; thiếu bao thì không tự bỏ điều kiện.
- **PREG-05:** NPC từng đồng ý trước đó vẫn có thể từ chối lần sau.
- **PREG-06:** NPC chủ động gợi ý khi desire/trust/mood/ngữ cảnh phù hợp, không spam mỗi ngày.
- **PREG-07:** Dừng giữa chừng không bị phạt quan hệ; cố ép gây mất tin tưởng/hậu quả.
- **PREG-08:** Đã cưới/đêm động phòng vẫn cần đồng thuận hiện tại.
- **PREG-09:** NPC say/mất khả năng đồng thuận thì không mở cảnh.
- **PREG-10:** Giới hạn tương tác sâu/ngày và lịch NPC ngăn farm have sex.

### Tránh thai

- **PREG-11:** Bao cao su phải có tồn kho hoặc mua được trước cảnh.
- **PREG-12:** Thuốc hằng ngày đều/quên có hiệu quả khác nhau.
- **PREG-13:** Vòng/que/tiêm có hạn, lịch tái khám và chi phí.
- **PREG-14:** Không dùng biện pháp chỉ khi cả hai đồng ý rõ.
- **PREG-15:** Một bên muốn con, một bên không thì phải thỏa thuận lại hoặc dừng.
- **PREG-16:** Không có cơ chế lén phá/lừa tránh thai.
- **PREG-17:** Rách bao/quên thuốc mở lựa chọn thuốc khẩn cấp/xét nghiệm/thử thai.
- **PREG-18:** Triệt sản cần tư vấn y tế và xác nhận quyết định lớn.
- **PREG-19:** Biện pháp phòng thai không tự động phòng STI, trừ bao cao su.
- **PREG-20:** Chi phí tránh thai theo quốc gia/bảo hiểm/độ khó, không ép mang thai vì nghèo.

### Xác suất thụ thai

- **PREG-21:** Cùng cặp, ngày rụng trứng có % cao hơn ngoài cửa sổ.
- **PREG-22:** Tuổi 25 có base cao hơn 35, 35 cao hơn 42, sau mãn kinh bằng 0.
- **PREG-23:** Bao cao su/thuốc/vòng/que giảm % đúng thứ tự hiệu quả.
- **PREG-24:** Chu kỳ không đều cho khoảng % rộng hơn chu kỳ đều.
- **PREG-25:** Sức khỏe/stress/bệnh sinh sản ảnh hưởng có trần, không cộng dồn vô hạn.
- **PREG-26:** UI hiện khoảng nguy cơ và lý do chính trước xác nhận.
- **PREG-27:** Reload cùng sự kiện không đổi kết quả thụ thai.
- **PREG-28:** Revert tạo nhánh rõ ràng, không farm trong cùng timeline.
- **PREG-29:** Nhiều lần trong cửa sổ tăng cơ hội có diminishing return và giới hạn ngày.
- **PREG-30:** Sinh đôi/ba có xác suất riêng, tăng khi hỗ trợ sinh sản.

### Sinh con nhiều lần và thai kỳ

- **PREG-31:** Sau một lần sinh, nhân vật có thể mang thai/sinh thêm nhiều lần.
- **PREG-32:** Khoảng cách thai kỳ ngắn tăng rủi ro/stress/chi phí.
- **PREG-33:** NPC có thể muốn chờ/không muốn thêm con dù người chơi muốn.
- **PREG-34:** Thử thai quá sớm có thể chưa chắc; xét nghiệm/siêu âm xác nhận rõ hơn.
- **PREG-35:** Thai kỳ có mốc khám, chi phí, bảo hiểm, nghỉ thai sản và chuẩn bị đồ.
- **PREG-36:** Biến chứng có cảnh báo/phòng ngừa/cấp cứu, không chết vô cớ.
- **PREG-37:** Sinh đôi/ba tạo đủ nhân vật con, gene/avatar/hồ sơ riêng.
- **PREG-38:** Đặt tên/khai sinh/giấy tờ/bảo hiểm cho bé hoạt động.
- **PREG-39:** Chăm con theo tuổi ảnh hưởng thời gian, tiền, stress, quan hệ và nghề.
- **PREG-40:** Con lớn thành nhân vật đầy đủ, có quan hệ/nghề/con cái riêng.

### STI, điểm và hệ quả

- **PREG-41:** Không bao/nhiều bạn tình tăng nguy cơ STI; bao cao su giảm mạnh.
- **PREG-42:** Xét nghiệm/điều trị/thông báo bạn tình hoạt động, có chi phí và callback.
- **PREG-43:** Have sex thường chỉ cộng điểm quan hệ nhỏ theo ngữ cảnh, lặp lại giảm dần.
- **PREG-44:** Mang thai ngoài kế hoạch tạo phản ứng NPC theo ý muốn, tài chính, quan hệ và gia đình.
- **PREG-45:** Aftercare tốt tăng tin tưởng nhỏ; bỏ mặc/lừa dối gây trừ điểm.
- **PREG-46:** Timeline/Life Recap ghi mốc thân mật quan trọng, mang thai, sinh con kín đáo.
- **PREG-47:** Save cũ load được, nhân vật/NPC/con không mất gene/avatar/quan hệ.
- **PREG-48:** Screenshot nghiệm thu: đồng thuận/biện pháp/% nguy cơ, aftercare, thử thai, khám thai, sinh con, gia đình nhiều con.
