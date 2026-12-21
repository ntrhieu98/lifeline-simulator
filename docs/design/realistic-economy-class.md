# Một Đời — Kinh tế khó sát thực tế & di truyền tầng lớp gia phả

> **Trạng thái migration:** Design specification — nhóm Core simulation / economy & class. Acceptance tests: ECON-01..28. Mức triển khai/kiểm chứng phải đối chiếu từng test trên bản game chơi được; tài liệu này không tự nó là bằng chứng đã hoàn thành. Tên game: **Một Đời / Lifeline**.

> Đặc tả cân bằng cho implementation. Mục tiêu: kiếm tiền chậm và khó như đời thực; gia đình giàu thì con cháu được hưởng lợi thế thật, gia đình nghèo thì con cháu chịu thiệt thòi thật, gia đình trung bình thì ở mức trung bình — nhưng di động xã hội vẫn có thể xảy ra theo cả hai chiều qua nhiều thế hệ. Tài liệu này không tự chứng minh tính năng đã có trong bản game chơi được.

## 0. Quan hệ với tài liệu độ khó hiện có

- Tài liệu này **bổ sung và siết chặt** `difficulty-balance.md`: hệ số độ khó ở đó vẫn dùng, nhưng kinh tế nền phải chậm hơn, và tầng lớp gia đình trở thành biến trạng thái bền vững truyền qua gia phả.
- Khi xung đột: tài liệu này thắng về (a) tốc độ tích lũy tiền, (b) lợi thế/thiệt thòi theo tầng lớp, (c) thừa kế/nợ, (d) chống máy in tiền. `difficulty-balance.md` thắng về nhịp drama, cảnh báo rủi ro, đường phục hồi và trần biến cố.
- Mọi con số dưới đây là **mô hình game**, không phải số liệu thống kê thật của từng quốc gia. UI phải ghi "ước lượng trong game" khi hiện chỉ số kinh tế theo địa phương.

## 1. Nguyên tắc cốt lõi

### 1.1. Tiền kiếm chậm, tiêu nhanh, tích lũy khó

1. **Thu nhập chính là lương/doanh thu ròng theo tháng/quý**, không phải thưởng sự kiện. Sự kiện tiền lớn phải hiếm và có điều kiện.
2. **Chi phí cố định ăn phần lớn thu nhập** ở tầng lớp thấp/trung bình: nhà ở, ăn uống, đi lại, y tế, học hành, trả nợ. Tiết kiệm được 10–20% thu nhập đã là chơi tốt ở mức Thường.
3. **Mua tài sản lớn là cột mốc nhiều năm**: xe máy tốt, ô tô, nhà, mở doanh nghiệp đều cần tích lũy + vay + trả góp dài hạn, không mua bằng vài quý lương.
4. **Lạm phát và chi phí leo thang theo tuổi**: có con, cha mẹ già, bệnh, nhà xuống cấp, học phí tăng — thu nhập phải tăng kịp mới giữ nguyên mức sống.
5. **Không có nguồn tiền vô hạn lặp lại**: mọi kênh kiếm tiền đều có bão hòa, chi phí ẩn, thuế/phí, rủi ro và trần theo kỹ năng/danh tiếng/thị trường.

### 1.2. Tầng lớp là lợi thế cấu trúc, không phải số tiền khởi đầu

- Sinh ra trong nhà giàu không chỉ là "nhiều tiền hơn": đó là nhà ở tốt, trường tốt, y tế tốt, dinh dưỡng, mạng lưới quan hệ, vốn khởi nghiệp, khả năng chịu rủi ro và thừa kế.
- Sinh ra trong nhà nghèo không chỉ là "ít tiền hơn": đó là nhà chật/xa, trường yếu, y tế hạn chế, phải đi làm sớm, ít quan hệ, nợ và rủi ro kéo cả đời.
- Tầng lớp **truyền qua gia phả nhưng không khóa cứng**: mỗi thế hệ có xác suất giữ hạng, lên hạng, tụt hạng tùy quyết định, hôn nhân, học vấn, biến cố và may rủi có tín hiệu.
- Người chơi phải **nhìn thấy** lợi thế/thiệt thòi qua scene, lựa chọn khả dụng và hệ quả — không chỉ qua một con số ẩn.

### 1.3. Công bằng thông tin và đường lên

- UI hiện rõ: tầng lớp hiện tại, yếu tố đang kéo lên/kéo xuống, chi phí cố định/thu nhập, tỷ lệ tiết kiệm, nợ/thu nhập, và "cần bao lâu để đạt mục tiêu X với nhịp hiện tại".
- Khó nhưng không tuyệt vọng: học bổng, nghề tay nghề cao, di cư lao động, khởi nghiệp nhỏ, hôn nhân, đầu tư kỷ luật, mạng lưới bạn bè/mentor đều là đường lên thật, chỉ là chậm và có đánh đổi.
- Không phạt người chơi vì xuất thân bằng biến cố vô cớ; thiệt thòi đến từ cấu trúc lựa chọn và chi phí, có thể giảm dần bằng quyết định tốt.

## 2. Mô hình tầng lớp

### 2.1. Thang tầng lớp 7 bậc

Dùng điểm tầng lớp liên tục `classScore` 0–100, hiển thị thành 7 bậc. Điểm tính từ thu nhập hộ, tài sản ròng, nhà ở, học vấn, nghề, vốn xã hội và độ ổn định (mục 2.3).

| Bậc | Tên hiển thị | classScore | Đặc trưng đời sống |
|---|---|---:|---|
| 1 | Nghèo khó | 0–14 | Thu nhập bấp bênh, nhà thuê chật/xa hoặc ở nhờ, nợ tiêu dùng, y tế tối thiểu, con dễ bỏ học đi làm |
| 2 | Lao động thấp | 15–29 | Việc tay chân/dịch vụ, thuê nhà nhỏ, ít dự phòng, một biến cố là vay nợ |
| 3 | Trung bình thấp | 30–44 | Việc ổn định lương thấp, thuê/căn hộ nhỏ, tiết kiệm mỏng, học nghề/trường công |
| 4 | Trung bình | 45–59 | Lương ổn định, nhà thuê tốt hoặc mua trả góp dài, con học trường khá, có bảo hiểm/dự phòng vài tháng |
| 5 | Trung bình khá | 60–74 | Nghề chuyên môn/quản lý nhỏ, nhà riêng/căn hộ tốt, trường tốt, đầu tư đều, mạng lưới rộng |
| 6 | Giàu | 75–89 | Thu nhập cao + tài sản sinh lời, nhà đẹp khu tốt, trường quốc tế/tư thục, y tế tư, vốn khởi nghiệp cho con |
| 7 | Rất giàu / tinh hoa | 90–100 | Tài sản lớn nhiều thế hệ, doanh nghiệp/bất động sản, quan hệ cấp cao, thừa kế đáng kể, rủi ro chính là tranh chấp/scandal |

### 2.2. Phân bố khi tạo đời mới

- Random nhân vật: tầng lớp gia đình gốc random theo phân bố hình chuông lệch thấp, ví dụ: bậc 1: 12%, 2: 22%, 3: 26%, 4: 22%, 5: 11%, 6: 5%, 7: 2%. Quốc gia/thành phố dịch chuyển phân bố (nước giàu ít bậc 1–2 hơn; thành phố đắt đỏ tăng chi phí nhưng cũng tăng cơ hội).
- Người chơi được chọn/khóa tầng lớp khi custom; random toàn diện thì không chọn trước.
- Độ khó không đổi phân bố tầng lớp gốc (xuất thân là số phận), nhưng đổi mức độ **dính** của tầng lớp: Khó/Sinh tồn thì lợi thế giàu bền hơn và thiệt thòi nghèo khó thoát hơn (mục 7).

### 2.3. Công thức classScore

```
classScore = 0.30*incomeScore      // thu nhập hộ so với trung vị thành phố
           + 0.25*wealthScore      // tài sản ròng (tiền + nhà + đầu tư - nợ) theo tuổi
           + 0.15*housingScore     // chất lượng/vị trí nhà ở, sở hữu hay thuê
           + 0.12*educationScore   // học vấn cao nhất trong hộ + trường của con
           + 0.10*occupationScore  // uy tín/ổn định nghề
           + 0.08*socialCapital    // mạng lưới quan hệ có ích
```

- Mỗi thành phần chuẩn hóa 0–100 theo phân vị trong thành phố/quốc gia đang sống, không theo số tiền tuyệt đối — giàu ở thành phố nhỏ chuyển lên đô thị đắt đỏ có thể tụt bậc tương đối.
- classScore cập nhật mỗi quý, làm mượt (tối đa ±3 điểm/quý trừ biến cố lớn như thừa kế, phá sản, trúng số) để tránh nhảy bậc vì một tháng lương thưởng.
- Trẻ em mang classScore của hộ gia đình; khi trưởng thành tách hộ, điểm riêng khởi đầu từ điểm hộ gốc rồi tiến hóa theo đời sống của chính nhân vật.

## 3. Di truyền tầng lớp qua gia phả

### 3.1. Kênh truyền lợi thế/thiệt thòi

| Kênh | Nhà giàu (bậc 6–7) | Trung bình (bậc 3–5) | Nghèo (bậc 1–2) |
|---|---|---|---|
| Nhà ở tuổi thơ | Nhà riêng khu tốt, phòng riêng, yên tĩnh học tập | Thuê/mua căn hộ vừa, chia phòng | Nhà chật, xa trường, ồn, dễ chuyển nhà |
| Dinh dưỡng/sức khỏe | Ăn đủ chất, khám định kỳ, nha khoa, thể thao | Đủ ăn, khám khi bệnh, bảo hiểm cơ bản | Thiếu chất, trì hoãn khám, bệnh tích lũy |
| Trường học | Trường tư/quốc tế, gia sư, ngoại ngữ sớm, du học | Trường công khá, học thêm chọn lọc | Trường yếu, ít sách/thiết bị, dễ bỏ học |
| Thời gian của cha mẹ | Cha mẹ có thời gian/người giúp việc, kèm học | Cha mẹ bận vừa, hỗ trợ khi cần | Cha mẹ làm nhiều ca, con tự lo, chăm em |
| Vốn xã hội | Quan hệ giới thiệu việc, mentor, đối tác | Quan hệ đồng nghiệp/bạn bè phổ thông | Ít quan hệ, dễ bị lừa/thiếu thông tin |
| Vốn tài chính | Cho vốn khởi nghiệp, mua nhà, trả học phí | Hỗ trợ một phần, vay ngân hàng được | Không vốn, vay nóng/lãi cao, nợ truyền đời |
| Chịu rủi ro | Thất bại có đệm, thử lại được | Thất bại đau nhưng phục hồi được | Một lần thất bại có thể sập cả hộ |
| Thừa kế | Nhà, đất, doanh nghiệp, cổ phần | Nhà ở, ít tiền/đồ giá trị | Nợ, chi phí tang lễ, tranh chấp nhỏ |

### 3.2. Hệ số ảnh hưởng cụ thể (áp lên nhân vật con)

Áp theo bậc của hộ khi nhân vật 0–17 tuổi, tích lũy thành "vốn khởi đầu trưởng thành":

| Ảnh hưởng | Bậc 1 | Bậc 2 | Bậc 3 | Bậc 4 | Bậc 5 | Bậc 6 | Bậc 7 |
|---|---:|---:|---:|---:|---:|---:|---:|
| XP học tập nền (trường + môi trường) | 0,72 | 0,82 | 0,92 | 1,00 | 1,10 | 1,22 | 1,35 |
| Sức khỏe nền khi trưởng thành | -12 | -8 | -4 | 0 | +4 | +8 | +12 |
| Stress nền tuổi thơ | +14 | +10 | +5 | 0 | -4 | -8 | -10 |
| Xác suất học bổng/trường tốt khi đủ điểm | 0,7 | 0,85 | 0,95 | 1,0 | 1,1 | 1,25 | 1,4 |
| Vốn xã hội khởi đầu (0–100) | 5 | 12 | 22 | 35 | 50 | 68 | 85 |
| Hỗ trợ tài chính cha mẹ khi 18–30 (× thu nhập trung vị năm) | 0 | 0,05 | 0,15 | 0,4 | 1,0 | 3,0 | 8,0 |
| Xác suất phải đi làm sớm/bỏ học vì tiền | 0,35 | 0,22 | 0,10 | 0,04 | 0,01 | 0 | 0 |
| Nợ hộ truyền sang khi cha mẹ mất (× thu nhập năm) | 0,8 | 0,5 | 0,25 | 0,1 | 0 | 0 | 0 |

- Các hệ số này **không cộng dồn vô hạn với độ khó**: tổng hệ số XP học tập kẹp trong [0,5; 1,6], sức khỏe/stress kẹp theo trần chỉ số.
- Lợi thế giàu có mặt trái: kỳ vọng gia đình, áp lực giữ vị thế, tranh chấp thừa kế, scandal, con cái dễ ỷ lại (trait "thìa vàng" giảm động lực nếu không rèn), mục tiêu của lừa đảo/bắt cóc tống tiền trong mặt tối.
- Thiệt thòi nghèo có mặt sáng: trait chịu khó, gắn kết gia đình/hàng xóm, kỹ năng sinh tồn, câu chuyện vượt khó tăng danh tiếng khi thành công.

### 3.3. Thừa kế và nợ truyền đời

- Khi NPC cha mẹ/ông bà mất: tài sản chia theo di chúc/luật mô phỏng của quốc gia, trừ thuế thừa kế, nợ, chi phí tang lễ, tranh chấp anh em. Nhận thừa kế là storylet có lựa chọn (nhận, từ chối phần nợ, kiện tranh chấp, nhường anh em).
- Nhà giàu: thừa kế có thể gồm nhà/đất/doanh nghiệp/cổ phần — nhưng kèm nghĩa vụ quản lý, thuế, người thân đòi chia, nhân viên cũ.
- Nhà nghèo: thừa kế thường âm (nợ + tang lễ); người chơi chọn gánh, thương lượng giảm, hoặc từ chối thừa kế theo luật (mất cả phần tài sản ít ỏi và quan hệ họ hàng).
- Thừa kế không đến bất ngờ kiểu trúng số: UI hồ sơ gia đình hiện ước lượng tài sản/nợ của cha mẹ khi quan hệ đủ thân hoặc khi lập di chúc.

### 3.4. Hôn nhân và tầng lớp

- NPC bạn đời có tầng lớp riêng; kết hôn gộp hộ: classScore hộ mới là trung bình có trọng số theo thu nhập/tài sản hai bên, cộng/trừ theo quan hệ hai gia đình.
- Lấy người giàu hơn nhiều: lợi thế vật chất nhưng storylet chênh lệch lối sống, gia đình bên kia coi thường/kiểm soát, thỏa thuận tài sản trước hôn nhân.
- Lấy người nghèo hơn: gánh thêm họ hàng, chi phí, nhưng có thể tăng hạnh phúc/gắn kết nếu tương thích.
- Ly hôn chia tài sản/nợ theo đóng góp và luật mô phỏng; tụt bậc sau ly hôn là phổ biến, đặc biệt khi có con nhỏ.

## 4. Kinh tế theo quốc gia – thành phố – nghề

### 4.1. Chỉ số địa phương (modeled, ghi rõ ước lượng)

Mỗi quốc gia có bộ tham số; thành phố nhân hệ số riêng:

| Tham số | Ý nghĩa | Ví dụ biến thiên |
|---|---|---|
| `medianIncome` | Thu nhập trung vị năm của thành phố | Đô thị lớn nước giàu cao gấp nhiều lần thị trấn nước nghèo |
| `costIndex` | Chi phí sống thiết yếu so với mốc 1,0 | Nhà ở là thành phần biến động mạnh nhất |
| `housingIndex` | Giá thuê/mua nhà | Trung tâm đô thị 2–4× vùng ven |
| `taxRate` | Thuế thu nhập hiệu dụng + bảo hiểm xã hội | 10–45% tùy nước và bậc thu nhập |
| `inflation` | Lạm phát nền/năm | 1–8% thường; khủng hoảng cao hơn |
| `interestRate` | Lãi vay thế chấp/tiêu dùng nền | Nước nghèo/lạm phát cao lãi cao |
| `jobMarket` | Độ dày thị trường việc làm theo ngành | Thành phố lớn nhiều việc chuyên môn; thị trấn ít |
| `publicServices` | Y tế/giáo dục công chất lượng | Giảm chi phí túi tiền cho hộ nghèo/trung bình |
| `safetyNet` | Trợ cấp thất nghiệp/bệnh/tuổi già | Nước phúc lợi cao giảm rơi tự do |
| `corruption` | Chi phí bôi trơn/rủi ro pháp lý | Ảnh hưởng kinh doanh, giấy tờ, mặt tối |

- Dữ liệu curated cho thành phố lớn; thành phố còn lại sinh tham số từ quốc gia + dân số + vị trí, đánh dấu `modeled`. Không trình bày số modeled như thống kê thật.
- Chuyển thành phố/quốc gia đổi toàn bộ tham số: lương danh nghĩa cao hơn nhưng nhà đắt, thuế khác, visa/giấy tờ, mạng lưới quan hệ reset một phần.

### 4.2. Lương theo nghề và cấp bậc

- Lương nền nghề = `medianIncome × nghềHệSố × cấpBậcHệSố × kỹNăngHệSố × côngTyHệSố`, kẹp theo sàn lương tối thiểu mô phỏng của địa phương.
- Hệ số nghề tham khảo: lao động phổ thông 0,55; shipper/tài xế 0,7 (biến động); nhân viên dịch vụ 0,8; kỹ thuật viên 1,0; giáo viên/điều dưỡng 1,05; lập trình viên 1,8; bác sĩ/luật sư 2,6; quản lý cấp cao 3,5; diễn viên/ca sĩ nổi tiếng biến động 0,5–20 theo danh tiếng.
- Tăng lương thật chậm: điều chỉnh theo lạm phát + hiệu suất 0–5%/năm; nhảy lương lớn chủ yếu qua thăng chức, đổi việc, đổi nghề, lên tay nghề — đều cần thời gian và cạnh tranh.
- Lương ròng sau thuế/bảo hiểm mới là tiền tiêu được; UI hiện lương gộp → khấu trừ → ròng, không để người chơi tưởng lương gộp là tiền túi.

### 4.3. Chi phí cố định theo hộ

Mỗi quý trừ tự động, hiện hóa đơn chi tiết:

| Khoản | Tỷ lệ thu nhập trung vị hộ (tham khảo) | Ghi chú |
|---|---:|---|
| Nhà ở (thuê hoặc trả góp + phí) | 25–40% | Bậc thấp ở thành phố đắt có thể >45% → áp lực storylet |
| Ăn uống + sinh hoạt | 18–28% | Nhà giàu tuyệt đối cao hơn, tỷ lệ thấp hơn |
| Đi lại | 5–12% | Xe riêng cộng bảo hiểm/bảo dưỡng/xăng |
| Y tế + bảo hiểm | 3–10% | Tăng theo tuổi/bệnh; nước y tế công thấp hơn |
| Học hành con cái | 0–20% | Trường tư/quốc tế là lựa chọn đắt của bậc 5+ |
| Trả nợ | 0–35% | Vượt 35% thu nhập → cảnh báo đỏ, nguy cơ vỡ nợ |
| Hỗ trợ cha mẹ/họ hàng | 0–15% | Phổ biến ở văn hóa châu Á; storylet đánh đổi |
| Thuế/phí địa phương | Theo quốc gia | Trừ dần, quyết toán năm |

- Mức sống (lifestyle) có **quán tính**: đã quen chi tiêu bậc nào thì cắt giảm gây stress/hạnh phúc giảm và quan hệ gia đình căng; nâng mức sống thì chi phí cố định khóa cao hơn (bẫy thu nhập tăng mà không giàu lên).

### 4.4. Thuế, vay, lạm phát

- Thuế lũy tiến theo bậc thu nhập của quốc gia mô phỏng; thu nhập cao, doanh nghiệp, đầu tư, thừa kế, bất động sản đều có thuế riêng. Trốn thuế là lựa chọn mặt tối có rủi ro truy thu + phạt.
- Vay: hạn mức theo thu nhập/điểm tín dụng/tài sản thế chấp; lãi theo loại vay + độ khó + điểm tín dụng. Trả góp nhà 15–30 năm, xe 3–7 năm, tiêu dùng 1–3 năm. Trả chậm → phí, điểm tín dụng tụt, siết nợ, mất tài sản thế chấp.
- Lạm phát bào mòn tiền mặt và lương không tăng; gửi tiết kiệm lãi thấp hơn lạm phát ở nhiều nước → giữ tiền mặt lâu là nghèo dần. Đầu tư có lợi nhuận kỳ vọng dương dài hạn nhưng biến động và phí/thuế.
- Khủng hoảng kinh tế theo chu kỳ 7–12 năm game: thất nghiệp tăng, nhà/đầu tư giảm, doanh nghiệp phá sản; có tín hiệu vĩ mô trước 2–4 quý để người chơi giảm nợ/tăng dự phòng.

## 5. Kiếm tiền khó: chống máy in tiền

### 5.1. Trần thu nhập theo kênh

| Kênh | Trần thực tế | Chi phí/rủi ro ẩn |
|---|---|---|
| Lương nghề | Theo cấp bậc; tăng chậm | KPI, burnout, sa thải, kỹ năng lỗi thời |
| Freelance | Giờ làm có hạn; khách bão hòa | Không bảo hiểm, thu nhập bấp bênh, khách quỵt |
| Shipper/tài xế/bán hàng | Trần giờ + sức khỏe | Xe hao mòn, tai nạn, đánh giá khách |
| Livestream/creator/affiliate | Phân phối lệch: đa số rất ít, top rất cao | Thuật toán đổi, burnout, scandal, phí nền tảng, thuế |
| Creator 18+ | Tương tự creator, thêm rủi ro lộ danh tính | Khóa tài khoản, chargeback, kỳ thị, quan hệ |
| Kinh doanh/doanh nghiệp | Lợi nhuận ròng 5–20% doanh thu khi tốt | Thuê mặt bằng, lương, tồn kho, thuế, phá sản |
| Đầu tư | Lợi nhuận kỳ vọng dài hạn ~ lạm phát + 2–5%/năm | Biến động, khủng hoảng, phí, thuế, lừa đảo |
| Bất động sản cho thuê | Lợi suất thuê ròng 3–6%/năm | Trống phòng, sửa chữa, lãi vay, thuế |
| Casino/cá cược/đua | Kỳ vọng âm (house edge) | Nghiện, nợ, mất quan hệ |
| Mặt tối | Tiền nhanh nhưng không bền | Điều tra, tù, tịch thu, uy tín, an toàn |
| Trúng số/quà lớn | Cực hiếm, không farm được | Thuế, họ hàng vay, lối sống phình |

### 5.2. Cơ chế chống farm

1. **Giảm dần theo lặp lại:** cùng hành động kiếm tiền lặp trong quý cho hiệu quả giảm; NPC/khách/khán giả nhận ra máy móc.
2. **Bão hòa thị trường:** mỗi thành phố/ngách có sức chứa; càng nhiều NPC đối thủ và càng làm lâu, giá/cơ hội càng giảm.
3. **Chi phí cơ hội thời gian:** mỗi kênh tốn giờ/năng lượng thật trên đồng hồ realtime; không thể vừa full-time vừa freelance 40 giờ/tuần mà không burnout/bệnh.
4. **Khóa kết quả theo seed:** reload không reroll lương thưởng, giá đầu tư, kết quả kinh doanh trong cùng mốc.
5. **Thuế/phí tự động:** thu nhập phụ cũng bị khấu trừ khi vượt ngưỡng; giấu thu nhập là lựa chọn rủi ro pháp lý.
6. **Trần theo danh tiếng/kỹ năng:** không có kỹ năng/danh tiếng thì khách tốt không đến; xây dựng mất nhiều quý/năm.
7. **Biến động hai chiều:** tháng tốt phải có tháng xấu; UI hiện thu nhập trung bình 4 quý thay vì tháng đỉnh.

### 5.3. Nhịp tích lũy mục tiêu (mức Thường, hộ trung bình bậc 4)

- Dự phòng 3 tháng chi phí: 1–2 năm tiết kiệm kỷ luật.
- Xe máy tốt trả thẳng: 6–18 tháng tiết kiệm.
- Ô tô phổ thông: vay 3–5 năm hoặc tiết kiệm 3–6 năm.
- Đặt cọc mua nhà (20–30%): 5–12 năm; trả góp tiếp 15–25 năm.
- Vốn mở quán/doanh nghiệp nhỏ: 3–8 năm tích lũy hoặc vay thế chấp.
- Tự do tài chính (tài sản sinh lời ≥ chi phí): chỉ đạt ở cuối đời với thu nhập cao + kỷ luật, hoặc thừa kế/khởi nghiệp thành công hiếm.

Bậc 1–2 các mốc trên dài gấp 2–4 lần hoặc cần đường vòng (học nghề, di cư, ở ghép, nhà ở xã hội). Bậc 6–7 rút ngắn nhờ hỗ trợ gia đình/thừa kế nhưng kèm kỳ vọng và nghĩa vụ.

## 6. Di động xã hội: lên hạng, tụt hạng

### 6.1. Ma trận chuyển bậc giữa hai thế hệ (mục tiêu mô phỏng)

Xác suất bậc của con khi trưởng thành (30 tuổi) theo bậc hộ gốc, mức Thường, người chơi hành động "trung tính":

| Hộ gốc \ Con | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 Nghèo khó | 38% | 34% | 18% | 7% | 2% | 1% | 0% |
| 2 Lao động thấp | 16% | 38% | 28% | 13% | 4% | 1% | 0% |
| 3 Trung bình thấp | 6% | 20% | 38% | 24% | 9% | 2% | 1% |
| 4 Trung bình | 2% | 8% | 24% | 38% | 20% | 6% | 2% |
| 5 Trung bình khá | 1% | 3% | 12% | 28% | 36% | 16% | 4% |
| 6 Giàu | 0% | 1% | 4% | 14% | 30% | 36% | 15% |
| 7 Rất giàu | 0% | 0% | 2% | 6% | 20% | 38% | 34% |

- Đây là **mục tiêu hiệu chuẩn** cho mô phỏng seed, không phải xác suất cố định từng cá nhân: quyết định người chơi (học hành, nghề, hôn nhân, tiết kiệm, rủi ro) dịch chuyển mạnh kết quả trong ma trận.
- Lên ≥2 bậc trong một thế hệ phải hiếm nhưng có thật (học bổng + nghề hot, khởi nghiệp thành công, hôn nhân, di cư). Tụt ≥2 bậc cũng vậy (phá sản, bệnh nặng, ly hôn + nợ, tù).

### 6.2. Đường lên hạng (chậm, có đánh đổi)

1. **Học vấn/tay nghề:** học bổng, trường nghề, chứng chỉ, ngoại ngữ, đại học — tốn năm và tiền, mở nghề lương cao.
2. **Nghề khan hiếm:** kỹ thuật, y tế, công nghệ, tay nghề đặc biệt; cạnh tranh apply và KPI thật.
3. **Di cư:** chuyển thành phố/quốc gia lương cao; chi phí visa, xa gia đình, mạng lưới reset.
4. **Khởi nghiệp nhỏ:** vốn tích lũy, rủi ro phá sản, thành công thì lên bậc nhanh nhất nhưng hiếm.
5. **Đầu tư kỷ luật:** đều đặn nhiều năm, không làm giàu nhanh.
6. **Hôn nhân/đối tác:** gộp thu nhập hai người là đường lên phổ biến nhất của bậc 3–4.
7. **Mạng lưới/mentor:** quan hệ tốt mở việc, khách, vốn; xây bằng thời gian và uy tín.
8. **Giảm chi phí cố định:** ở ghép, vùng ven, nhà ở xã hội, xe cũ — tăng tỷ lệ tiết kiệm.

### 6.3. Đường tụt hạng (có tín hiệu, có điểm can thiệp)

- Mất việc dài hạn, ngành suy thoái, kỹ năng lỗi thời.
- Bệnh nặng/tai nạn không bảo hiểm.
- Nợ tiêu dùng/casino/lừa đảo đầu tư.
- Ly hôn + cấp dưỡng + chia nhà.
- Doanh nghiệp phá sản, bảo lãnh nợ cho người thân.
- Tù/án tích làm mất nghề và uy tín.
- Lối sống phình nhanh hơn thu nhập; hỗ trợ họ hàng quá sức.
- Khủng hoảng kinh tế đúng lúc vay lớn.

Mỗi đường tụt có 2–3 tín hiệu cảnh báo và lựa chọn can thiệp sớm rẻ hơn xử lý muộn.

## 7. Hệ số độ khó cho kinh tế & tầng lớp

Thường = 1,00. Nhân lên nền địa phương/nghề/tầng lớp, kẹp trần từng hệ thống.

| Biến | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Lương ròng thực nhận | 1,10 | 1,00 | 0,92 | 0,85 |
| Chi phí thiết yếu | 0,85 | 1,00 | 1,15 | 1,30 |
| Giá nhà/thuê | 0,88 | 1,00 | 1,15 | 1,32 |
| Lãi vay tiêu dùng | 0,75 | 1,00 | 1,35 | 1,70 |
| Lãi vay thế chấp/kinh doanh | 0,85 | 1,00 | 1,25 | 1,50 |
| Lạm phát nền | 0,80 | 1,00 | 1,20 | 1,40 |
| Học phí/chứng chỉ | 0,85 | 1,00 | 1,15 | 1,30 |
| Học bổng/trợ cấp xã hội | 1,30 | 1,00 | 0,80 | 0,65 |
| Hỗ trợ cha mẹ (bậc 3+) | 1,20 | 1,00 | 0,85 | 0,70 |
| Gánh nợ/họ hàng (bậc 1–2) | 0,70 | 1,00 | 1,25 | 1,50 |
| Độ dính tầng lớp (giữ bậc gốc) | 0,85 | 1,00 | 1,15 | 1,30 |
| Xác suất lên bậc khi đủ điều kiện | 1,25 | 1,00 | 0,82 | 0,68 |
| Xác suất tụt bậc khi có biến cố | 0,75 | 1,00 | 1,25 | 1,50 |
| Lợi nhuận kỳ vọng đầu tư | 1,10 | 1,00 | 0,90 | 0,80 |
| Biến động thị trường/khủng hoảng | 0,80 | 1,00 | 1,25 | 1,50 |
| Doanh thu freelance/creator/kinh doanh | 1,15 | 1,00 | 0,88 | 0,75 |
| Thuế/phí hiệu dụng | 0,90 | 1,00 | 1,08 | 1,15 |
| Thừa kế ròng sau thuế/tranh chấp | 1,10 | 1,00 | 0,90 | 0,80 |
| Chi phí y tế túi tiền | 0,80 | 1,00 | 1,20 | 1,40 |
| Cạnh tranh việc tốt | 0,75 | 1,00 | 1,35 | 1,70 |

- Độ khó không đổi phân bố xuất thân, không khóa đường lên; chỉ đổi độ dốc của đường lên/xuống.
- UI chọn độ khó hiện ví dụ cụ thể: "Khó: chi phí +15%, lương ròng -8%, vay đắt hơn, thoát nghèo chậm hơn".

## 8. Trải nghiệm người chơi theo tầng lớp

### 8.1. Scene và lựa chọn khác nhau thật

- **Nhà của tôi** phản ánh bậc: diện tích, khu vực, nội thất, số người/phòng, khoảng cách trường/nơi làm. Nâng cấp nhà là cột mốc lớn, không phải bấm mua.
- **Khám phá** địa điểm khóa mềm theo tiền/quan hệ: nhà hàng sang, trường quốc tế, câu lạc bộ, bệnh viện tư hiện giá và điều kiện; người nghèo vẫn xem được nhưng phải cân nhắc chi phí cơ hội.
- **Shopping** hiện "mua món này = X tháng tiết kiệm của bạn" để cảm nhận độ đắt theo tầng lớp.
- **Quan hệ:** NPC giàu/nghèo có kỳ vọng chi tiêu hẹn hò, quà, cưới hỏi khác nhau; chênh lệch tầng lớp sinh storylet hai chiều.
- **Nghề:** vốn xã hội mở giới thiệu việc; thiếu quan hệ phải apply lạnh cạnh tranh hơn.

### 8.2. Chỉ số tài chính hiển thị

- Thu nhập ròng/quý, chi phí cố định/quý, thặng dư, tỷ lệ tiết kiệm %, quỹ dự phòng (tháng), nợ/thu nhập, tài sản ròng, classScore + bậc + xu hướng, dự báo quý tới.
- Cảnh báo vàng/đỏ: dự phòng <1 tháng, nợ >35% thu nhập, chi phí nhà >40%, âm dòng tiền 2 quý liên tiếp.
- Mục tiêu tài chính người chơi tự đặt (mua nhà, học cho con, nghỉ hưu) hiện tiến độ và thời gian dự kiến theo nhịp hiện tại.

### 8.3. Storylet tầng lớp (mẫu)

- Con nhà nghèo đậu trường tốt nhưng học phí vượt khả năng: vay, học bổng bán phần, trường rẻ hơn, đi làm thêm.
- Cha mẹ giàu cho vốn mở công ty kèm điều kiện ngành nghề/kiểm soát.
- Họ hàng nghèo vay tiền chữa bệnh; cho thì hụt dự phòng, không cho thì rạn quan hệ.
- Bạn đời giàu muốn cưới lớn; gia đình mình không theo kịp phong bì/sính lễ.
- Thừa kế nhà nhưng anh em tranh chấp; bán chia, ở chung, kiện.
- Lên bậc rồi bị bạn cũ xa cách, họ hàng nhờ vả, cảm giác tội lỗi người sống sót.
- Tụt bậc phải chuyển nhà nhỏ hơn, con đổi trường, giấu bạn bè.

## 9. Mô phỏng hiệu chuẩn

### 9.1. Thiết lập

- Chạy headless nhiều seed × 4 độ khó × 7 bậc xuất thân × chính sách người chơi (thận trọng, trung tính, mạo hiểm, chi tiêu cao) × ít nhất 3 thế hệ nối tiếp qua gia phả.
- Quy mô: 200 seed kiểm tra nhanh mỗi tổ hợp khi phát triển; 1.000 seed cho bản cân bằng chính thức.
- Ghi phân phối: classScore theo tuổi, tài sản ròng theo tuổi, tỷ lệ tiết kiệm, nợ, tuổi mua nhà đầu tiên, bậc của con cháu, nguyên nhân lên/tụt bậc.

### 9.2. Mục tiêu hiệu chuẩn (mức Thường, chính sách trung tính)

| Chỉ tiêu | Mục tiêu |
|---|---|
| Tỷ lệ tiết kiệm trung vị bậc 3–4 | 5–15% thu nhập |
| Hộ bậc 1–2 có dự phòng ≥3 tháng ở tuổi 40 | 15–30% |
| Hộ bậc 4 mua nhà (trả góp) trước 45 tuổi | 40–60% |
| Hộ bậc 6–7 giữ bậc ≥6 sang đời con | 60–80% |
| Con bậc 1 lên bậc ≥4 ở tuổi 30 | 8–15% |
| Con bậc 4 tụt xuống bậc ≤2 ở tuổi 30 | 8–15% |
| Phá sản/vỡ nợ trọn đời bậc 3–4 | 5–12% |
| Tài sản ròng trung vị tuổi 60 bậc 4 | 3–6× thu nhập năm |
| Kênh kiếm tiền phụ vượt lương chính bền vững | <5% số đời, chỉ khi kỹ năng/danh tiếng cao |
| Casino/đầu tư mạo hiểm làm giàu bền | <1% số đời |

- Nếu mô phỏng lệch mục tiêu >20% tương đối, chỉnh hệ số nền (chi phí, lương, bão hòa) trước khi thêm nội dung mới.
- Báo cáo cân bằng phải kèm bảng phân phối theo bậc xuất thân, không chỉ trung bình toàn cục — trung bình đẹp mà nghèo không thoát nổi hoặc giàu không bao giờ tụt đều là hỏng.

## 10. Tích hợp hệ thống khác

- **Nghề sâu:** lương/KPI/thăng chức theo mục 4.2; vốn xã hội ảnh hưởng giới thiệu và phỏng vấn nhưng không thay thế bằng cấp/kỹ năng.
- **Shopping/tài sản:** giá hiện theo tháng tiết kiệm; mua trả góp cộng vào chi phí cố định; tài sản khấu hao và chi phí vận hành thật.
- **Quan hệ/hôn nhân:** mục 3.4; cho tiền/vay tiền trong quan hệ ghi ledger và ảnh hưởng dự phòng.
- **Bệnh viện:** chi phí theo bậc/bảo hiểm/quốc gia; bệnh nặng là nguyên nhân tụt bậc hàng đầu của bậc 1–3, có bảo hiểm và y tế công làm đệm.
- **Mặt tối/tù/casino:** tiền nhanh không đổi bậc bền vững; tịch thu/án tích thường kéo tụt bậc.
- **Save/revert/nhánh:** classScore, nợ, thừa kế, lịch sử tầng lớp theo nhánh; revert không farm thừa kế/trúng số nhờ khóa seed.
- **Timeline/Life Recap:** ghi mốc đổi bậc, mua nhà, vỡ nợ, thừa kế, lên/tụt hạng kèm nguyên nhân.
- **Tử vong/thừa kế:** mục 3.3; tiếp tục bằng con cháu giữ nguyên tầng lớp hộ và tài sản/nợ sau chia.

## 11. Acceptance tests

### Tầng lớp & xuất thân
- **ECON-01:** Tạo đời random 1.000 seed: phân bố bậc xuất thân khớp mục 2.2 trong sai số ±3 điểm phần trăm; custom khóa bậc hoạt động.
- **ECON-02:** Nhân vật bậc 1 và bậc 7 cùng thành phố có nhà ở, trường, y tế, vốn xã hội và lựa chọn khả dụng khác nhau rõ trong UI/scene, không chỉ khác số tiền.
- **ECON-03:** Hệ số tuổi thơ mục 3.2 áp đúng theo bậc hộ và kẹp trần; đổi bậc hộ giữa tuổi thơ thì tích lũy theo thời gian ở từng bậc.
- **ECON-04:** classScore cập nhật theo công thức mục 2.3, làm mượt ±3/quý trừ biến cố lớn có nhật ký nguyên nhân.
- **ECON-05:** Chuyển từ thành phố rẻ sang đô thị đắt: lương, chi phí, classScore tương đối thay đổi đúng hướng và UI giải thích.

### Kinh tế nền
- **ECON-06:** Lương hiện gộp → thuế/bảo hiểm → ròng; chi phí cố định trừ theo hóa đơn quý, tổng khớp thay đổi tiền.
- **ECON-07:** Hộ bậc 4 mức Thường chính sách trung tính: tỷ lệ tiết kiệm trung vị 5–15% trong mô phỏng seed.
- **ECON-08:** Mua nhà/xe/doanh nghiệp cần đặt cọc + vay theo thu nhập/điểm tín dụng; trả góp cộng chi phí cố định; trả chậm có phí và tụt điểm tín dụng.
- **ECON-09:** Lạm phát làm giảm sức mua tiền mặt và lương không tăng qua 5 năm game; UI hiện giá theo năm hiện tại.
- **ECON-10:** Khủng hoảng kinh tế có tín hiệu trước, ảnh hưởng việc làm/giá tài sản/doanh nghiệp, và phục hồi dần; không sập vô cớ.
- **ECON-11:** Thuế lũy tiến, thuế đầu tư/thừa kế/bất động sản áp đúng; trốn thuế là lựa chọn rủi ro có truy thu.

### Chống máy in tiền
- **ECON-12:** Lặp một hành động kiếm tiền phụ 20 lần: hiệu quả giảm dần, tổng thu không vượt trần kênh mục 5.1.
- **ECON-13:** Freelance/creator/affiliate: thu nhập trung bình 4 quý của đa số seed thấp hơn lương nghề tương đương; chỉ top danh tiếng/kỹ năng mới vượt.
- **ECON-14:** Casino/đua/cá cược 1.000 seed: kỳ vọng ròng âm ở mọi độ khó; không chiến lược lặp nào lời bền.
- **ECON-15:** Đầu tư dài hạn lợi nhuận kỳ vọng quanh lạm phát +2–5%/năm, có năm lỗ và khủng hoảng; reload không reroll giá.
- **ECON-16:** Kinh doanh trừ đủ thuê/lương/tồn kho/thuế/marketing; mở rộng quá nhanh tăng chi phí và rủi ro phá sản.
- **ECON-17:** Mặt tối kiếm nhanh nhưng sau điều tra/tịch thu/tù, tài sản ròng kỳ vọng không vượt đường hợp pháp tương đương.

### Di truyền & di động xã hội
- **ECON-18:** Thừa kế nhà giàu gồm tài sản + thuế + tranh chấp; thừa kế nhà nghèo có thể âm và chọn từ chối được.
- **ECON-19:** Hỗ trợ cha mẹ bậc 5–7 và gánh họ hàng bậc 1–2 xuất hiện đúng điều kiện, ghi ledger, ảnh hưởng quan hệ.
- **ECON-20:** Hôn nhân chênh bậc sinh storylet lối sống/gia đình hai bên; ly hôn chia tài sản/nợ và có thể tụt bậc.
- **ECON-21:** Mô phỏng 3 thế hệ: ma trận chuyển bậc gần mục tiêu mục 6.1 trong sai số hiệu chuẩn; lên/tụt ≥2 bậc hiếm nhưng xảy ra.
- **ECON-22:** Đường lên bằng học vấn/nghề/di cư/khởi nghiệp/đầu tư kỷ luật đều đạt được trong mô phỏng chính sách tương ứng, với thời gian nhiều năm.
- **ECON-23:** Tụt bậc do bệnh/nợ/ly hôn/mất việc có tín hiệu cảnh báo và lựa chọn can thiệp sớm rẻ hơn xử lý muộn.
- **ECON-24:** Tiếp tục chơi bằng con cháu sau tử vong giữ tầng lớp, tài sản/nợ sau thừa kế và lịch sử gia phả nhất quán.

### Độ khó & UI
- **ECON-25:** Bốn độ khó áp hệ số mục 7; cùng seed/chính sách, Khó/Sinh tồn tiết kiệm chậm hơn, nợ đắt hơn, thoát nghèo chậm hơn Dễ/Thường theo đúng thứ tự.
- **ECON-26:** UI hiện bậc tầng lớp, classScore, dòng tiền, dự phòng tháng, nợ/thu nhập, cảnh báo và dự báo; shopping hiện giá theo tháng tiết kiệm.
- **ECON-27:** Save/reload/revert/nhánh giữ classScore, nợ, ledger, thừa kế; revert không farm thừa kế/trúng số/đầu tư.
- **ECON-28:** Timeline/Life Recap ghi mốc đổi bậc, mua nhà, vỡ nợ, thừa kế kèm nguyên nhân; báo cáo cân bằng kèm phân phối theo bậc xuất thân.

## 12. Thứ tự triển khai đề xuất

1. **Đợt 1 — Nền:** classScore/bậc, tham số địa phương, lương ròng, chi phí cố định, hóa đơn quý, nợ/vay, UI tài chính, hệ số độ khó mục 7.
2. **Đợt 2 — Di truyền:** hệ số tuổi thơ, hỗ trợ/gánh họ hàng, thừa kế/nợ truyền đời, hôn nhân chênh bậc, scene/nhà/trường/y tế theo bậc.
3. **Đợt 3 — Hiệu chuẩn:** chống farm toàn kênh, khủng hoảng chu kỳ, mô phỏng nhiều seed/3 thế hệ, chỉnh hệ số theo mục 9, storylet tầng lớp mở rộng.
