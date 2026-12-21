# Một Đời — Thiết kế cân bằng độ khó

> **Trạng thái migration:** Design specification — nhóm Core simulation / difficulty. Acceptance tests: DIFF-* (kèm tham chiếu ECON-*). Mức triển khai/kiểm chứng phải đối chiếu từng test trên bản game chơi được; tài liệu này không tự nó là bằng chứng đã hoàn thành. Tên game: **Một Đời / Lifeline**.

> Mục đích: tăng thử thách để mỗi quyết định có đánh đổi thật, nhưng vẫn công bằng, đọc được nguyên nhân và luôn có đường phục hồi. Tài liệu này là đặc tả cân bằng cho implementation; không tự nó chứng minh tính năng đã được triển khai trong bản game chơi được.

## 1. Nguyên tắc cốt lõi

### 1.1. Khó vì khan hiếm và đánh đổi, không khó vì phạt ngẫu nhiên

Độ khó tăng bằng năm nguồn áp lực có thể dự đoán:

1. **Khan hiếm:** tiền, thời gian, năng lượng, sự chú ý của NPC và cơ hội tốt đều có giới hạn.
2. **Chi phí cơ hội:** học thêm thì mất giờ làm; tăng ca thì mất sức khỏe/quan hệ; đầu tư thì mất thanh khoản.
3. **Hệ quả trì hoãn:** nợ, burnout, bệnh, uy tín xấu, quan hệ rạn nứt và hồ sơ pháp lý tích lũy rồi mới bùng phát.
4. **Cạnh tranh và bão hòa:** việc tốt, khách hàng, khán giả, nhà đẹp và cơ hội đầu tư không vô hạn; làm lặp một việc cho lợi ích giảm dần.
5. **Rủi ro có tín hiệu:** biến cố lớn phải có 2–3 dấu hiệu cảnh báo trước, trừ tai nạn cực hiếm có trần thiệt hại rõ ràng.

Không dùng các cách sau để tạo độ khó:

- Giảm xác suất thành công âm thầm mà UI không cho biết khoảng rủi ro.
- Nhân vật tự mất tiền/sức khỏe lớn không có nguyên nhân trong nhật ký.
- Khóa nội dung hợp pháp theo tuổi, đồng thuận, giấy tờ hoặc an toàn trẻ em theo độ khó. Các bất biến này giữ nguyên ở mọi mức.
- Ép người chơi cày một hành động lặp lại để qua cổng.
- Tạo vòng xoáy chết chắc chắn: âm tiền → mất nhà → mất việc → bệnh nặng → không thể hành động, mà không có điểm can thiệp.

### 1.2. Công bằng thông tin

- Trước hành động quan trọng, UI hiện: chi phí tiền/thời gian/năng lượng, điều kiện, khoảng kết quả, rủi ro chính và hệ quả trì hoãn có thể xảy ra.
- Sau hành động, nhật ký ghi nguyên nhân → kết quả → chỉ số/tiền thay đổi.
- Độ khó được chọn khi tạo đời. Có thể hạ độ khó giữa chừng nhưng mất điều kiện thành tựu của mức cao hơn; tăng độ khó giữa chừng chỉ áp dụng từ quý kế tiếp và không hồi tố nợ/bệnh/hình phạt.
- Mỗi mức có mô tả cụ thể bằng số tương đối, ví dụ “chi phí sống +18%, cơ hội tốt hiếm hơn”, thay vì chỉ ghi “khó hơn”.
- Seed, độ khó, phiên bản cân bằng và mọi hệ số đã áp dụng được lưu trong save để tái lập lỗi.

### 1.3. Nhịp thử thách mục tiêu

| Mức | Cảm giác mục tiêu | Sai lầm được phép | Thành tựu chính |
|---|---|---|---|
| **Dễ** | Thư giãn, khám phá nội dung, ít bị chặn | Nhiều; phục hồi nhanh | Sống trọn đời, thử nhiều nghề/quan hệ |
| **Thường** | Đời thực cân bằng; phải quản lý tiền, sức khỏe, thời gian | Vừa; sai lầm lớn để lại dấu vết vài quý/năm | Ổn định tài chính và quan hệ nếu chơi có kế hoạch |
| **Khó** | Luôn phải chọn ưu tiên; cơ hội tốt cạnh tranh, biến cố nối chuỗi | Ít; cần dự phòng và sửa sai chủ động | Vượt qua giai đoạn thiếu thốn, xây dựng vị thế bền |
| **Sinh tồn** | Áp lực cao, tài nguyên mỏng, hệ quả nặng nhưng vẫn có lối thoát | Rất ít; mỗi quý đều có đánh đổi | Sống sót và phục hồi sau khủng hoảng là thành tựu |

Độ khó không đổi tốc độ đồng hồ mặc định. Người chơi vẫn chọn Pause/1x/4x/16x; tốc độ thời gian không được nhân thu nhập, chi phí hay xác suất sự kiện theo cách tạo lợi thế.

---

## 2. Mô hình hệ số tổng thể

### 2.1. Quy ước

- **Thường = 1,00** là mốc cân bằng gốc.
- Hệ số >1 nghĩa là lượng đó tăng; hệ số <1 nghĩa là giảm. Với rủi ro/chi phí, >1 là khó hơn. Với thu nhập/hồi phục, <1 là khó hơn.
- Không nhân chồng mọi hệ số lên cùng một kết quả nếu làm kết quả vượt trần an toàn. Mỗi hệ thống có trần/trần sàn riêng ở mục 7.
- Hệ số theo quốc gia/thành phố, nghề, tuổi và gia cảnh vẫn tồn tại; độ khó chỉ nhân lên nền đó. Ví dụ chi phí sống Tokyo cao hơn thành phố nhỏ ở mọi mức.
- Tiền thưởng thành tựu, quà tặng và thừa kế cũng chịu hệ số độ khó để tránh phá kinh tế.

### 2.2. Bảng hệ số đề xuất

| Nhóm / biến | Dễ | Thường | Khó | Sinh tồn | Ghi chú áp dụng |
|---|---:|---:|---:|---:|---|
| Tiền/gia sản khởi đầu khi bắt đầu trưởng thành | 1,35 | 1,00 | 0,75 | 0,55 | Trẻ sơ sinh không có tiền riêng; áp vào hỗ trợ gia đình |
| Hỗ trợ gia đình/người giám hộ | 1,25 | 1,00 | 0,82 | 0,65 | Có trần theo thu nhập và quan hệ người hỗ trợ |
| Chi phí sinh hoạt thiết yếu | 0,82 | 1,00 | 1,18 | 1,35 | Ăn, ở, đi lại, điện nước, bảo hiểm cơ bản |
| Lạm phát nền theo năm | 0,75 | 1,00 | 1,20 | 1,40 | Nhân vào tỷ lệ lạm phát của quốc gia, không cộng cố định |
| Giá thuê/mua nhà và đặt cọc | 0,85 | 1,00 | 1,18 | 1,38 | Giá mua còn chịu lãi vay và phí giao dịch |
| Lãi vay tiêu dùng/thẻ tín dụng | 0,70 | 1,00 | 1,35 | 1,70 | Có trần pháp lý mô phỏng và cảnh báo nợ |
| Lãi vay thế chấp/kinh doanh | 0,80 | 1,00 | 1,25 | 1,50 | Điểm tín dụng vẫn là yếu tố chính |
| Phí phạt trả chậm/phí hành chính | 0,60 | 1,00 | 1,40 | 1,80 | Không phạt chồng vô hạn; có trần theo khoản nợ |
| Lương nền theo nghề/cấp bậc | 1,12 | 1,00 | 0,92 | 0,84 | Không giảm dưới mức sống tối thiểu của nghề hợp pháp |
| Thưởng/KPI/hoa hồng | 1,20 | 1,00 | 0,85 | 0,70 | Thưởng gắn hiệu suất và tình hình doanh nghiệp |
| Xác suất được nhận việc/thăng chức khi đủ điều kiện | 1,20 | 1,00 | 0,82 | 0,68 | Nhân xác suất rồi kẹp trong [2%, 95%] |
| Số ứng viên cạnh tranh việc tốt | 0,70 | 1,00 | 1,35 | 1,70 | Ảnh hưởng thời gian chờ và yêu cầu hồ sơ |
| Nhiệm vụ nghề mỗi quý | 0,80 | 1,00 | 1,20 | 1,40 | Thêm nhiệm vụ phải kèm phần thưởng hoặc lựa chọn từ chối có giá |
| XP kỹ năng từ học/training | 1,25 | 1,00 | 0,85 | 0,72 | Vẫn chịu giảm dần theo cấp và chất lượng khóa học |
| Học phí/chứng chỉ/sách/thiết bị học | 0,85 | 1,00 | 1,15 | 1,30 | Học bổng có thể bù một phần |
| Xác suất đậu kỳ thi khi đã chuẩn bị tương đương | 1,15 | 1,00 | 0,88 | 0,76 | Kẹp [5%, 97%]; chuẩn bị tốt vẫn thắng độ khó |
| Thời gian hồi năng lượng từ ngủ/thư giãn | 1,25 | 1,00 | 0,88 | 0,75 | Không cho hồi vượt trần chỉ số |
| Tốc độ tích stress từ áp lực tương đương | 0,75 | 1,00 | 1,25 | 1,50 | Stress có ngưỡng cảnh báo và khoảng lặng hồi phục |
| Tốc độ hồi sức khỏe tinh thần | 1,30 | 1,00 | 0,85 | 0,70 | Trị liệu/nghỉ phép/hỗ trợ xã hội tăng hiệu quả |
| Xác suất mắc bệnh theo tuổi/lối sống | 0,75 | 1,00 | 1,20 | 1,40 | Không áp cho bệnh bẩm sinh đã random từ đầu |
| Mức nghiêm trọng/biến chứng bệnh | 0,80 | 1,00 | 1,15 | 1,30 | Điều trị sớm giảm mạnh biến chứng ở mọi mức |
| Chi phí khám/điều trị/thuốc | 0,80 | 1,00 | 1,20 | 1,40 | Bảo hiểm và y tế công làm giảm theo quốc gia |
| Tai nạn/hư hỏng tài sản | 0,70 | 1,00 | 1,30 | 1,60 | Bảo trì/bảo hiểm giảm xác suất và thiệt hại |
| Hao mòn/khấu hao tài sản | 0,80 | 1,00 | 1,20 | 1,40 | Đồ chất lượng cao hao mòn chậm hơn |
| Giá shopping thông thường | 0,90 | 1,00 | 1,10 | 1,20 | Hàng xa xỉ/khan hiếm biến động mạnh hơn |
| Giảm giá/khuyến mãi thật | 1,30 | 1,00 | 0,75 | 0,55 | Nhân tần suất và độ sâu giảm giá, có trần |
| Giá bán lại tài sản | 1,10 | 1,00 | 0,88 | 0,76 | Trừ phí, tình trạng, thanh khoản và thời gian chờ |
| Lợi nhuận kỳ vọng đầu tư dài hạn | 1,10 | 1,00 | 0,90 | 0,80 | Chỉ nhân phần lợi nhuận kỳ vọng, không bảo đảm lãi |
| Biến động thị trường | 0,80 | 1,00 | 1,20 | 1,45 | Cổ phiếu/crypto biến động hơn ETF/trái phiếu |
| Phí giao dịch/thuế đầu tư | 0,80 | 1,00 | 1,20 | 1,40 | Theo quốc gia và loại tài sản |
| Xác suất khủng hoảng thị trường theo quý | 0,70 | 1,00 | 1,25 | 1,50 | Phải có tín hiệu vĩ mô trước ở Khó/Sinh tồn |
| Thu nhập freelance/affiliate/livestream | 1,15 | 1,00 | 0,88 | 0,75 | Chịu bão hòa khán giả/khách hàng và phí nền tảng |
| Tốc độ tăng follower/khách hàng | 1,25 | 1,00 | 0,82 | 0,68 | Nội dung chất lượng và ngách vẫn quyết định |
| Doanh thu doanh nghiệp | 1,12 | 1,00 | 0,90 | 0,80 | Trừ lương, thuê mặt bằng, tồn kho, thuế, marketing |
| Chi phí vận hành doanh nghiệp | 0,88 | 1,00 | 1,15 | 1,30 | Mở rộng quá nhanh tăng chi phí quản trị |
| Xác suất visa đậu khi hồ sơ tương đương | 1,15 | 1,00 | 0,85 | 0,70 | Kẹp [3%, 97%]; hồ sơ mạnh vẫn có lợi thế rõ |
| Phí/thời gian chờ giấy tờ, visa | 0,85 | 1,00 | 1,20 | 1,45 | Không kéo dài vô hạn; hiện ngày dự kiến |
| Giá vé/di chuyển | 0,90 | 1,00 | 1,12 | 1,25 | Mùa cao điểm và đặt sát ngày tăng thêm |
| Tốc độ tăng thân thiết/tin tưởng NPC | 1,20 | 1,00 | 0,88 | 0,76 | Hành động đúng tính cách/ranh giới hiệu quả hơn quà đắt |
| Tốc độ suy giảm quan hệ khi bỏ bê | 0,70 | 1,00 | 1,25 | 1,50 | NPC có lịch trình và nhu cầu riêng |
| Xác suất NPC tha thứ sau xung đột | 1,20 | 1,00 | 0,85 | 0,70 | Phụ thuộc mức độ lỗi, lời xin lỗi và sửa chữa thật |
| Rủi ro bị phát hiện ngoại tình/lừa dối | 0,80 | 1,00 | 1,25 | 1,50 | Dựa trên dấu vết, lịch trình, ký ức NPC; không lộ số chính xác |
| Quà tặng NPC/chi phí hẹn hò | 0,90 | 1,00 | 1,10 | 1,20 | Quà hợp sở thích hiệu quả hơn quà chỉ đắt |
| Sự kiện tích cực bất ngờ | 1,30 | 1,00 | 0,80 | 0,65 | Không thay thế thu nhập ổn định |
| Sự kiện tiêu cực bất ngờ | 0,70 | 1,00 | 1,25 | 1,50 | Có cooldown và ngân sách drama theo quý |
| Sự kiện trung tính/đời thường ấm áp | 1,15 | 1,00 | 1,00 | 0,90 | Giữ khoảng lặng sau biến cố ở mọi mức |
| Thu nhập mặt tối | 1,10 | 1,00 | 0,95 | 0,85 | Thu nhập cao đi kèm rủi ro pháp lý và uy tín |
| Xác suất bị điều tra/bắt khi làm mặt tối | 0,75 | 1,00 | 1,30 | 1,60 | Tăng theo dấu vết, lặp lại, quy mô và tiền bẩn |
| Án phạt tiền/phạt tù | 0,80 | 1,00 | 1,20 | 1,40 | Trong khung luật mô phỏng của quốc gia |
| Tiến độ cải tạo trong tù | 1,20 | 1,00 | 0,90 | 0,80 | Có trần giảm án; hành vi tốt vẫn có ý nghĩa |
| House edge casino/cá cược | 0,85 | 1,00 | 1,15 | 1,30 | Nhân vào house edge nền; không tạo kèo lời kỳ vọng dương bền vững |
| Giới hạn cược an toàn theo tài sản | 0,80 | 1,00 | 1,00 | 0,80 | Sinh tồn hạ giới hạn để tránh phá sản một lần bấm |
| Điểm thành tựu/xếp hạng cuối đời | 0,70 | 1,00 | 1,35 | 1,80 | Chỉ là điểm meta, không đổi thành tiền trong đời |

### 2.3. Hệ số không nên dùng đơn độc

Một số hệ thống cần thay đổi **cấu trúc lựa chọn**, không chỉ nhân số:

- **Nghề:** Khó/Sinh tồn thêm cạnh tranh, đánh giá KPI, nguy cơ cắt giảm, yêu cầu cập nhật kỹ năng; không chỉ giảm lương.
- **Học:** thêm hạn nộp, lịch thi trùng ca làm, yêu cầu tiên quyết và nguy cơ bỏ học vì tài chính.
- **Quan hệ:** NPC nhớ lời hứa, có lịch bận, ranh giới và mục tiêu riêng; không chỉ giảm điểm thân thiết.
- **Đầu tư:** thêm chu kỳ thị trường, thanh khoản, tin tức nhiễu, thuế/phí và rủi ro tập trung danh mục.
- **Visa:** hồ sơ yếu phải bổ sung bằng chứng; rớt visa để lại lịch sử xét duyệt.
- **Mặt tối:** dấu vết tích lũy, đối tác phản bội, tiền khó hợp thức hóa, cơ hội việc hợp pháp giảm sau án tích.
- **Casino:** giới hạn cược, tự khóa, nợ và nghiện; không biến casino thành nghề thu nhập ổn định.

---

## 3. Áp lực theo giai đoạn đời

Độ khó phải thay đổi theo tuổi. Trẻ sơ sinh không bị phạt kinh tế trực tiếp; áp lực nằm ở gia đình/người giám hộ và cơ hội phát triển. Người cao tuổi chịu áp lực sức khỏe/thu nhập cố định nhưng có kinh nghiệm, quan hệ và tài sản tích lũy làm đệm.

| Giai đoạn | Áp lực chính | Dễ | Thường | Khó | Sinh tồn | Đường phục hồi |
|---|---|---|---|---|---|---|
| 0–2 sơ sinh/nhũ nhi | Sức khỏe, chăm sóc, thu nhập người giám hộ | Hỗ trợ gia đình dồi dào | Biến cố gia đình nhẹ | Cha mẹ dễ stress/mất việc | Gia cảnh bấp bênh, ít đệm | Họ hàng, y tế công, trợ cấp, người giám hộ thay thế |
| 3–5 mẫu giáo | Dinh dưỡng, học sớm, bệnh trẻ em | Nhiều hoạt động phát triển | Chi phí lớp học vừa | Chỗ học tốt cạnh tranh | Thiếu chăm sóc chất lượng | Thư viện, lớp cộng đồng, họ hàng hỗ trợ |
| 6–11 tiểu học | Học tập, bạn bè, thói quen | Giáo viên hỗ trợ nhiều | Bài tập và chi phí vừa | Áp lực thành tích, bắt nạt có tín hiệu | Gia đình ít thời gian/tiền | Gia sư cộng đồng, đổi lớp/trường, nói với người lớn |
| 12–17 thiếu niên | Thi cử, bản sắc, bạn bè, cám dỗ | Sai lầm ít hệ quả dài | Chọn hướng học/nghề có giá | Cạnh tranh học bổng, áp lực xã hội | Nguy cơ bỏ học/làm sớm | Cố vấn, học nghề, học bổng, hỗ trợ tâm lý |
| 18–24 chuyển tiếp | Học phí, thuê nhà, việc đầu tiên, nợ | Nhiều việc bán thời gian | Phải cân học/làm | Việc tốt hiếm, thuê nhà đắt | Dễ nợ và burnout | Ở ghép, học nghề, việc gig có trần, vay ưu đãi |
| 25–34 xây dựng | Sự nghiệp, quan hệ, nhà, con nhỏ | Thăng tiến rõ | Đánh đổi gia đình/sự nghiệp | KPI, cạnh tranh, chi phí con cái | Khủng hoảng nối chuỗi nếu không dự phòng | Đổi nghề, trị liệu, chia sẻ chăm con, tái cấu trúc nợ |
| 35–49 đỉnh trách nhiệm | Cha mẹ già, con học, thế chấp, sức khỏe | Thu nhập bù chi phí | Áp lực hai đầu thế hệ | Bệnh nghề nghiệp, cắt giảm nhân sự | Ít thời gian hồi phục | Bảo hiểm, ủy quyền chăm sóc, giảm quy mô sống |
| 50–64 tiền hưu | Tuổi nghề, bệnh nền, hưu trí | Kinh nghiệm được trọng dụng | Cần cập nhật kỹ năng | Phân biệt tuổi nghề, chi phí y tế | Thất nghiệp dài, quỹ hưu mỏng | Tư vấn/freelance, đào tạo lại, bán tài sản có kế hoạch |
| 65+ cao tuổi | Sức khỏe, cô đơn, thu nhập cố định | Mạng lưới hỗ trợ mạnh | Chi phí y tế tăng | Bệnh mạn tính, mất bạn đời | Phụ thuộc chăm sóc, tài sản cạn | Lương hưu, gia đình, cộng đồng, nhà nhỏ hơn, di chúc |

### 3.1. Hệ số áp lực theo giai đoạn

Nhân thêm vào xác suất biến cố tiêu cực và chi phí bất ngờ, sau hệ số độ khó:

| Giai đoạn | Hệ số áp lực nền | Lý do |
|---|---:|---|
| 0–5 | 0,75 | Người giám hộ hấp thụ phần lớn biến cố |
| 6–11 | 0,85 | Trường học/gia đình là lưới an toàn |
| 12–17 | 1,00 | Bắt đầu chịu hệ quả lựa chọn |
| 18–24 | 1,15 | Chuyển tiếp, ít tài sản đệm |
| 25–34 | 1,10 | Xây dựng sự nghiệp/gia đình |
| 35–49 | 1,20 | Trách nhiệm chồng lớp |
| 50–64 | 1,10 | Sức khỏe và tuổi nghề |
| 65+ | 1,15 | Y tế và thu nhập cố định |

Trần biến cố tiêu cực lớn: tối đa **1 biến cố lớn mỗi quý** ở Dễ/Thường, **2** ở Khó và **2** ở Sinh tồn nhưng biến cố thứ hai phải liên quan nhân quả với biến cố đầu hoặc lựa chọn trước. Sau biến cố lớn, Story Director ưu tiên ít nhất một khoảng lặng đời thường/hồi phục trước biến cố độc lập tiếp theo.

---

## 4. Cân bằng từng hệ thống

### 4.1. Kinh tế cá nhân

- Mỗi quý tính riêng: thu nhập, thuế, nhà ở, ăn uống, đi lại, bảo hiểm, học phí, nợ, chăm sóc gia đình, giải trí và chi phí bất ngờ.
- Chỉ số **số tháng dự phòng** = tiền mặt khả dụng / chi phí thiết yếu mỗi tháng. Đây là tín hiệu trung tâm:
  - ≥6 tháng: an toàn.
  - 3–6 tháng: ổn.
  - 1–3 tháng: cảnh báo vàng.
  - <1 tháng: cảnh báo đỏ.
  - Âm tiền mặt: khủng hoảng thanh khoản.
- Ở Thường, người chơi làm việc đều, chi tiêu vừa phải nên đạt 3 tháng dự phòng sau khoảng 2–4 năm trưởng thành. Ở Khó cần 4–7 năm hoặc lựa chọn nghề/nhà ở tốt. Sinh tồn có thể chưa đạt nếu gia cảnh thấp, nhưng phải có đường tăng thu nhập/giảm chi phí.
- Nợ chỉ hợp lý khi mua tài sản tạo giá trị hoặc học kỹ năng có hoàn vốn. Vay tiêu dùng lãi cao phải hiện tổng tiền trả, không chỉ khoản trả mỗi quý.
- Thuế và bảo hiểm không phải “phạt”: chúng giảm rủi ro y tế, thất nghiệp, tai nạn và hưu trí. Trốn thuế tạo dấu vết pháp lý.

### 4.2. Nghề nghiệp và học tập

- Mỗi nghề có: yêu cầu tuổi/học vấn/chứng chỉ/kỹ năng, lương theo cấp, độ ổn định, KPI, nguy cơ burnout, nguy cơ AI thay thế, mạng lưới quan hệ và đường chuyển nghề.
- Thăng chức cần đồng thời: hiệu suất, kỹ năng, thời gian ở cấp, quan hệ với cấp trên/đồng nghiệp và vị trí trống. Training một mình không bảo đảm thăng chức.
- XP giảm dần: hành động lặp cùng loại trong quý cho 100% → 60% → 35% → 15% XP; đổi phương pháp/mentor/dự án thật khôi phục hiệu quả.
- Học đại học/chứng chỉ có chi phí cơ hội: học phí, thời gian, giảm giờ làm, hạn thi. Bằng cấp mở cửa nghề nhưng không tự cho lương cao nếu thiếu kinh nghiệm.
- Nghề thu nhập nhanh như shipper, bán hàng, affiliate, livestream có trần theo thời gian, sức khỏe, thuật toán, mùa vụ và bão hòa. Làm quá giờ tăng tai nạn/burnout.
- Ca sĩ/diễn viên/creator có phân phối thu nhập lệch mạnh: đa số thu nhập thấp/trung bình, số ít bùng nổ; danh tiếng có thể giảm nhanh vì scandal hoặc ngừng sản xuất.
- Khởi nghiệp/doanh nghiệp cần vốn, sản phẩm, khách hàng, nhân sự, dòng tiền và quản trị. Doanh thu không phải lợi nhuận; mở rộng khi biên lợi nhuận âm làm khủng hoảng nhanh hơn.

### 4.3. Sức khỏe, stress và thư giãn

- Sức khỏe thể chất, sức khỏe tinh thần, năng lượng và stress là bốn biến liên quan nhưng không trùng nhau.
- Thiếu ngủ, tăng ca, ăn uống kém, ít vận động và nợ kéo dài tạo **tải tích lũy**. Khi tải vượt ngưỡng, hiệu suất học/làm và quan hệ giảm trước khi bệnh nặng xuất hiện.
- Thư giãn có hiệu quả giảm dần nếu lặp cùng hoạt động; nghỉ thật, vận động, thiên nhiên, bạn bè, trị liệu và giảm nguồn stress có vai trò khác nhau.
- Bệnh có giai đoạn: triệu chứng nhẹ → chẩn đoán → điều trị → hồi phục/biến chứng. Khám sớm rẻ và hiệu quả hơn chờ nặng.
- Bảo hiểm/y tế công không xóa chi phí hoàn toàn ở Khó/Sinh tồn, nhưng phải ngăn một ca bệnh thông thường phá sản nhân vật có dự phòng hợp lý.

### 4.4. Quan hệ, hẹn hò và gia đình

- Thân thiết, tin tưởng, tôn trọng, hấp dẫn, cam kết và oán giận là các trục riêng. Quà đắt tăng hấp dẫn/thiện cảm ngắn hạn nhưng không sửa tin tưởng sau lừa dối.
- NPC có lịch trình, mục tiêu, ranh giới, ký ức và quan hệ với NPC khác. Bỏ bê, thất hứa, kiểm soát hoặc ngoại tình để lại dấu vết.
- Hẹn hò tiến giai đoạn cần thời gian, tương thích, tin tưởng và lựa chọn của NPC; không mua được hôn nhân chỉ bằng quà/nhẫn.
- Chi phí gia đình tăng theo số con, tuổi con, nơi ở và lựa chọn trường/y tế. Có con là quyết định dài hạn, không chỉ sự kiện hạnh phúc một lần.
- Quan hệ tốt là lưới an toàn thật: hỗ trợ tiền, chăm bệnh, giới thiệu việc, chỗ ở tạm. Lạm dụng hỗ trợ làm giảm tin tưởng và tăng nợ ân tình.

### 4.5. Shopping và tài sản

- Mọi món đồ có: giá mua, chi phí vận hành/bảo trì, hao mòn, giá bán lại, công dụng gameplay và giới hạn sử dụng theo thời gian.
- Đồ tăng chỉ số có trần và giảm dần: laptop tốt mở việc/học nhanh hơn nhưng không tự sinh tiền; nệm tốt hồi năng lượng nhưng không xóa burnout; xe tốt giảm thời gian đi lại nhưng tăng bảo hiểm/bảo dưỡng.
- Hàng xa xỉ tăng danh tiếng trong nhóm xã hội phù hợp, đồng thời tăng kỳ vọng chi tiêu và nguy cơ bị chú ý.
- Mua trả góp hiện tổng chi phí sở hữu. Bán lại mất phí, chờ người mua và giảm giá theo tình trạng; không mua-bán vòng lặp để kiếm lời vô hạn.
- Nhà là tài sản thanh khoản thấp: phí giao dịch, lãi vay, bảo trì, thuế, bảo hiểm và biến động khu vực. Cho thuê có trống phòng, hỏng hóc, người thuê chậm trả và quản lý.

### 4.6. Đầu tư

- Mỗi loại tài sản có lợi nhuận kỳ vọng, biến động, thanh khoản, phí, thuế và rủi ro riêng:
  - Tiết kiệm/trái phiếu: ổn định, lợi nhuận thấp.
  - ETF/quỹ: trung bình, đa dạng hóa.
  - Cổ phiếu riêng lẻ: biến động cao, tin tức doanh nghiệp.
  - Crypto/tài sản đầu cơ: biến động rất cao, nguy cơ sàn/lừa đảo/mất thanh khoản.
  - Bất động sản: đòn bẩy, chi phí quản lý, thanh khoản thấp.
  - Startup/angel: đa số thất bại hoặc khóa vốn nhiều năm, số ít thắng lớn.
- Giá không đi một chiều theo hành động người chơi. Mua nhiều làm tăng phí/trượt giá; bán tháo trong khủng hoảng giảm giá nhận được.
- Thông tin thị trường có độ trễ và nhiễu. “Mẹo chắc thắng” thường là lừa đảo hoặc rủi ro cao.
- Đòn bẩy/vay đầu tư có margin call, lãi vay và nguy cơ âm vốn. Ở Sinh tồn, đòn bẩy bị giới hạn chặt hơn để tránh thua một lần bấm.
- Lợi nhuận dài hạn mục tiêu sau phí/thuế ở Thường: tiết kiệm 1–3%/năm, trái phiếu 2–5%, ETF 5–9%, cổ phiếu chọn tốt có thể cao hơn nhưng phân phối rộng, crypto trung vị không bảo đảm dương.

### 4.7. Casino, đua xe, đua ngựa

- Mọi trò cá cược có house edge dương cho nhà cái; kỹ năng chỉ giảm thiệt hại hoặc tăng biến động, không tạo thu nhập kỳ vọng dương bền vững.
- Giới hạn cược theo tiền mặt, thu nhập và tự khóa. Không cho vay nóng ngay tại casino mà không hiện cảnh báo nợ/nghiện.
- Thắng lớn kích hoạt thuế, chú ý xã hội, cám dỗ cược tiếp và nguy cơ người quen xin tiền.
- Đua xe có chi phí xe, bảo trì, tai nạn, giấy phép và giải thưởng không đều. Đua ngựa/cá cược thể thao có thông tin không hoàn hảo và odds phản ánh xác suất.
- Nghiện cờ bạc là trạng thái có tín hiệu, trị liệu, tự khóa và phục hồi; không trình bày như trait hài hước vô hại.

### 4.8. Mặt tối, tù và cải tạo

- Thu nhập mặt tối cao trong ngắn hạn nhưng tạo **dấu vết pháp lý**, nợ với đối tác, rủi ro bạo lực, tiền khó dùng và mất cơ hội hợp pháp.
- Xác suất bị phát hiện tăng theo quy mô, tần suất, số người biết, tiền gửi bất thường, camera/chứng cứ và án tích trước.
- Bị bắt có các giai đoạn: điều tra → cáo buộc → luật sư → tòa → án phạt/tù → cải tạo → tái hòa nhập. Mỗi giai đoạn có lựa chọn và chi phí.
- Trong tù vẫn có hành động: học nghề, lao động, trị liệu, quan hệ gia đình, kỷ luật, nhiệm vụ cải tạo. Giảm án có trần, ví dụ tối đa 25–35% án tùy quốc gia/mức độ, không xóa án bằng cày một nút.
- Sau tù: khó xin việc/thuê nhà/visa một thời gian, nhưng có chương trình tái hòa nhập, việc cộng đồng, mentor và xóa án tích theo thời gian nếu không tái phạm.

### 4.9. Visa, giấy tờ và di chuyển

- Visa đậu dựa trên mục đích, tài chính, ràng buộc quê nhà, lịch sử du lịch, thư mời/học bổng/việc làm và tính nhất quán hồ sơ.
- Rớt visa không khóa vĩnh viễn: hiện lý do nhóm, thời gian chờ nộp lại, cách bổ sung hồ sơ và hệ quả nếu khai gian.
- Passport/visa/giấy phép hết hạn có nhắc trước. Đi quốc tế thiếu giấy tờ bị chặn rõ ràng, không phạt tiền oan.
- Chuyển quốc gia đổi chi phí sống, lương, ngôn ngữ, mạng lưới quan hệ, thuế, bảo hiểm và cơ hội nghề. Không có quốc gia “tốt nhất mọi mặt” để farm vô hạn.

### 4.10. Sự kiện và Story Director

- Ngân sách drama theo quý ngăn biến cố chồng chất vô lý. Sự kiện tiêu cực lớn tiêu ngân sách; sự kiện đời thường/ấm áp hồi ngân sách.
- Director xét trạng thái thật: tiền dự phòng, nợ, stress, sức khỏe, quan hệ, nghề, tuổi, địa điểm, ký ức và lựa chọn cũ.
- Biến cố lớn có foreshadowing: hóa đơn tăng dần, sếp cảnh báo KPI, triệu chứng nhẹ, NPC xa cách, tin thị trường xấu.
- Lựa chọn tốt không xóa mọi rủi ro; lựa chọn xấu không luôn bị phạt ngay. Hệ quả trì hoãn tạo cảm giác đời sống thật.
- Sau khủng hoảng, mở storylet phục hồi: xin hỗ trợ, tái cấu trúc, học lại, trị liệu, hòa giải, đổi môi trường.

---

## 5. Cơ chế chống “máy in tiền”

### 5.1. Nguyên tắc chung

Mọi vòng lặp kiếm tiền phải có ít nhất ba trong năm giới hạn sau:

1. **Thời gian/năng lượng:** làm việc chiếm giờ và gây mệt.
2. **Bão hòa:** khách hàng/khán giả/thị trường giảm dần.
3. **Chi phí:** phí nền tảng, thuế, vật liệu, bảo trì, marketing, nhân sự.
4. **Rủi ro:** bệnh, tai nạn, scandal, pháp lý, biến động, mất khách.
5. **Trần/trì hoãn:** cấp bậc, danh tiếng, thanh khoản, cooldown, thời gian chờ thanh toán.

Không hành động nào cho lợi nhuận ròng dương lặp vô hạn trong cùng một quý mà không tăng rủi ro hoặc giảm hiệu quả.

### 5.2. Bảng chống farm theo hệ thống

| Vòng lặp dễ bị farm | Giới hạn bắt buộc | Tín hiệu cho người chơi |
|---|---|---|
| Tăng ca/gig/shipper | Trần giờ, mệt, tai nạn, nhu cầu theo giờ/mùa, hao mòn xe | Thu nhập/giờ giảm, cảnh báo buồn ngủ |
| Freelance | Khách hàng hữu hạn, đánh giá, phí nền tảng, chậm thanh toán, cạnh tranh giá | Tỷ lệ thắng job giảm khi nhận quá nhiều |
| Livestream/creator/affiliate | Thuật toán, mệt khán giả, chi phí sản xuất, hoàn hàng, scandal | View/sub tăng chậm, burnout sáng tạo |
| Bán hàng/doanh nghiệp | Tồn kho, hoàn trả, thuê mặt bằng, lương, thuế, cạnh tranh | Biên lợi nhuận và dòng tiền tách riêng |
| Training/kỹ năng | XP giảm dần, trần cấp, cần dự án/mentor/chứng chỉ | “Bài tập này không còn dạy thêm nhiều” |
| Shopping/flip đồ | Chênh lệch mua-bán, phí, chờ người mua, tình trạng giảm | Giá bán lại dự kiến thấp hơn giá mua |
| Cho thuê nhà/tài sản | Trống phòng, bảo trì, người thuê, thuế, quản lý | Thu nhập ròng khác tiền thuê gộp |
| Cổ phiếu/crypto | Biến động, phí/thuế, trượt giá, tin nhiễu, thanh khoản | Cảnh báo tập trung danh mục |
| Vay để đầu tư/kinh doanh | Lãi, hạn mức tín dụng, margin call, dòng tiền trả nợ | Tỷ lệ nợ/thu nhập và ngày đáo hạn |
| Casino/cá cược | House edge, giới hạn cược, tự khóa, thuế thắng cược | Tổng thắng/thua trọn đời hiển thị |
| Mặt tối | Dấu vết, đối tác, tiền bẩn, án tích, bạo lực | Mức nóng pháp lý tăng theo hành vi |
| Quà/quan hệ xin tiền | NPC có ngân sách, tin tưởng giảm, nợ ân tình | NPC từ chối hoặc đặt điều kiện |
| Thừa kế/quà gia đình | Tài sản gia đình hữu hạn, chia thừa kế, thuế/phí | Không lặp lại cùng nguồn |
| Đổi quốc gia/thành phố | Visa, ngôn ngữ, chi phí chuyển, mạng lưới mất, thuế | So sánh lương ròng sau chi phí sống |
| Đổi tốc độ đồng hồ/reload | Mô phỏng theo thời gian game, không theo số lần bấm; seed cố định | Không nhân thu nhập khi đổi 1x/4x/16x |
| Save/load thử kết quả | Kết quả quan trọng khóa theo seed + quyết định; reload không đổi xúc xắc | Nhật ký ghi quyết định đã chốt |

### 5.3. Trần mềm thay vì tường cứng

- Thu nhập theo giờ giảm dần khi vượt ngưỡng bền vững, thay vì đột ngột về 0.
- XP và điểm quan hệ có đường cong giảm dần theo cấp/mức hiện tại.
- Giá tài sản tăng khi mua ồ ạt, giảm khi bán tháo.
- Cơ hội tốt có cooldown và yêu cầu điều kiện mới, không biến mất vĩnh viễn.
- Khi người chơi tìm được chiến lược mạnh hợp lệ, game cho hưởng thành quả nhưng thế giới thích ứng: cạnh tranh tăng, chi phí tăng, kỳ vọng NPC/xã hội tăng.

---

## 6. Tín hiệu cảnh báo sớm

### 6.1. Bảng điều khiển rủi ro

Profile/Cuộc sống cần một khu vực **Sức khỏe cuộc đời** gồm 6 đèn tín hiệu, mỗi đèn có nguyên nhân và nút xử lý:

| Tín hiệu | Vàng | Đỏ | Nút xử lý gợi ý |
|---|---|---|---|
| Dự phòng tiền mặt | <3 tháng | <1 tháng hoặc âm tiền | Giảm chi, việc phụ, bán tài sản, tái cấu trúc nợ |
| Nợ/thu nhập | Trả nợ >25% thu nhập | >40% hoặc quá hạn | Ưu tiên lãi cao, thương lượng, cố vấn nợ |
| Stress/burnout | Stress cao 2 quý liên tiếp | Mất ngủ, hiệu suất giảm, bệnh tâm lý | Nghỉ phép, giảm ca, trị liệu, đổi việc |
| Sức khỏe | Triệu chứng kéo dài/chỉ số giảm | Bệnh nặng, đau cấp, nguy cơ biến chứng | Khám sớm, bảo hiểm, nghỉ điều trị |
| Quan hệ | Tin tưởng/thân thiết giảm liên tục | Thất hứa lặp lại, NPC muốn rời đi | Xin lỗi, sửa chữa, hẹn chất lượng, tư vấn |
| Pháp lý/danh tiếng | Dấu vết/điều tra/scandal nhỏ | Cáo buộc, khóa tài khoản, mất việc | Luật sư, minh bạch, cải tạo, truyền thông |

### 6.2. Quy tắc cảnh báo

- Cảnh báo xuất hiện ít nhất **1 quý** trước khủng hoảng có thể dự đoán, hoặc ngay khi hành động làm rủi ro nhảy vọt.
- Mỗi cảnh báo ghi: chuyện gì đang xấu đi, vì sao, nếu không xử lý có thể xảy ra gì, 2–3 cách xử lý với chi phí khác nhau.
- Không spam: cùng một cảnh báo chỉ nhắc lại khi mức độ tăng, đến hạn hoặc người chơi mở bảng rủi ro.
- Đồng hồ realtime tự pause khi cảnh báo đỏ mới xuất hiện; cảnh báo vàng chỉ hiện badge/toast.
- NPC, bác sĩ, ngân hàng, sếp và gia đình có thể cảnh báo bằng thoại/storylet, không chỉ icon hệ thống.

### 6.3. Dự báo quý tới

Trước khi bấm **Sống tiếp (+1 Quý)**, UI hiện dự báo gọn:

- Thu nhập dự kiến, chi phí cố định, khoản nợ đến hạn.
- Số tháng dự phòng sau quý tới nếu không đổi hành động.
- Hạn giấy tờ/visa, lịch thi, lịch khám, sinh nhật, kỳ đánh giá nghề.
- Rủi ro nổi bật: burnout, bệnh, quan hệ, pháp lý, thị trường.
- Hành động chuẩn bị còn thiếu, ví dụ “chưa có bảo hiểm”, “hồ sơ visa thiếu chứng minh tài chính”.

Dự báo là khoảng ước lượng, không lộ kết quả xúc xắc chính xác.

---

## 7. Đường phục hồi và lưới an toàn

### 7.1. Nguyên tắc phục hồi

- Mọi khủng hoảng đều có ít nhất **ba đường ra**: tự lực, hỗ trợ xã hội/gia đình, và thay đổi cấu trúc sống. Mỗi đường có chi phí, thời gian và hệ quả riêng.
- Phục hồi không xóa ký ức: nợ đã tái cấu trúc, án tích, bệnh mạn tính, quan hệ rạn nứt và danh tiếng để lại dấu vết giảm dần.
- Lưới an toàn mạnh hơn ở Dễ, mỏng hơn ở Sinh tồn, nhưng không biến mất hoàn toàn.
- Trẻ em luôn có cơ chế bảo vệ: người giám hộ thay thế, y tế/học tập cơ bản, cơ quan bảo trợ. Độ khó không làm trẻ tự sinh tồn một mình.

### 7.2. Bảng phục hồi theo khủng hoảng

| Khủng hoảng | Tự lực | Hỗ trợ | Thay đổi cấu trúc | Hệ quả còn lại |
|---|---|---|---|---|
| Mất việc | Việc gig, học kỹ năng, bán tài sản | Bảo hiểm thất nghiệp, gia đình, giới thiệu việc | Đổi nghề/thành phố, giảm nhà ở | Thu nhập thấp tạm thời, tự tin giảm |
| Nợ quá hạn | Ưu tiên trả lãi cao, tăng thu nhập | Thương lượng ngân hàng, cố vấn nợ, gia đình cho vay | Tái cấu trúc/phá sản cá nhân, bán nhà/xe | Điểm tín dụng giảm vài năm |
| Burnout/trầm cảm | Nghỉ, vận động, giảm ca | Trị liệu, bạn bè/gia đình, nghỉ phép bệnh | Đổi việc, giảm quy mô sống | Nhạy stress hơn một thời gian |
| Bệnh nặng | Tuân thủ điều trị, phục hồi chức năng | Bảo hiểm, y tế công, người chăm sóc | Việc nhẹ hơn, nhà gần bệnh viện | Bệnh nền/theo dõi dài hạn |
| Quan hệ rạn nứt | Xin lỗi, sửa chữa, thời gian chất lượng | Tư vấn cặp đôi, hòa giải gia đình | Tạm xa, chia tay lành mạnh | Tin tưởng hồi chậm, ký ức còn lại |
| Scandal/mất danh tiếng | Minh bạch, bồi thường, ngừng hành vi | Luật sư/PR, cộng đồng hỗ trợ | Đổi ngách/môi trường, ẩn danh một thời gian | Cơ hội giảm, NPC nhớ lâu |
| Tù/án tích | Học nghề, cải tạo, trị liệu | Gia đình thăm nuôi, chương trình tái hòa nhập | Việc cộng đồng, chuyển nơi ở | Khó visa/việc tốt một thời gian |
| Nghiện cờ bạc/rượu/thuốc | Tự khóa, tránh kích hoạt | Trị liệu, nhóm hỗ trợ, gia đình quản lý tiền | Đổi môi trường/bạn bè | Nguy cơ tái phát khi stress |
| Visa rớt | Bổ sung hồ sơ, học ngôn ngữ | Thư mời/học bổng, tư vấn di trú | Chọn nước/chương trình khác | Lịch sử rớt ảnh hưởng lần sau |
| Doanh nghiệp thua lỗ | Cắt chi, đổi sản phẩm | Nhà đầu tư/mentor, tái cấu trúc nợ | Đóng cửa có trật tự, quay lại làm thuê | Nợ/uy tín kinh doanh giảm |

### 7.3. Hệ số lưới an toàn

| Lưới an toàn | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Bảo hiểm thất nghiệp/y tế chi trả | 1,25 | 1,00 | 0,85 | 0,70 |
| Hỗ trợ gia đình/bạn bè khi khủng hoảng | 1,30 | 1,00 | 0,80 | 0,60 |
| Học bổng/trợ cấp/chương trình cộng đồng | 1,30 | 1,00 | 0,80 | 0,65 |
| Khả năng thương lượng nợ/giãn hạn | 1,25 | 1,00 | 0,85 | 0,70 |
| Tốc độ hồi điểm tín dụng/danh tiếng | 1,30 | 1,00 | 0,85 | 0,70 |
| Cooldown xin hỗ trợ cùng nguồn | 0,70 | 1,00 | 1,30 | 1,60 |

Hỗ trợ lặp lại từ cùng NPC/tổ chức giảm hiệu quả và tăng điều kiện. Người chơi phải chứng minh thay đổi: đi học, trị liệu, trả một phần nợ, làm việc cộng đồng hoặc giảm chi tiêu.

---

## 8. Trần, sàn và chống vòng xoáy chết

- Xác suất thành công/thất bại quan trọng kẹp trong **[2%, 98%]**, trừ điều kiện bất khả thi về tuổi/pháp lý/giấy tờ/đồng thuận.
- Một quý không làm mất quá **60% tiền mặt khả dụng** vì biến cố ngẫu nhiên độc lập ở Dễ/Thường, **75%** ở Khó và **90%** ở Sinh tồn, trừ quyết định tự nguyện rủi ro cao như cược lớn, đòn bẩy, mặt tối hoặc bảo lãnh nợ.
- Bệnh thông thường không phá sản nhân vật có bảo hiểm và ≥3 tháng dự phòng ở Thường/Khó.
- Stress/burnout làm giảm hiệu suất trước khi gây bệnh nặng; luôn có giai đoạn cảnh báo.
- Quan hệ không tụt từ tốt xuống chia tay vì một hành động nhỏ; lỗi nghiêm trọng như bạo lực, lừa dối lớn, ngoại tình bị phát hiện có thể gây rạn nứt nhanh nhưng vẫn có thoại nguyên nhân.
- Điểm tín dụng, danh tiếng và án tích hồi phục theo thời gian nếu hành vi thay đổi.
- Phá sản cá nhân, mất nhà, ly hôn, tù và bệnh nặng là bước ngoặt chơi tiếp được, không phải màn hình thua ngay, trừ khi nhân vật chết theo hệ sức khỏe/tuổi thọ.
- Cái chết do tuổi/bệnh/tai nạn có xác suất theo tuổi và sức khỏe; độ khó không tạo chết bất ngờ ở tuổi trẻ nếu không có chuỗi rủi ro rõ ràng.

---

## 9. Mục tiêu mô phỏng nhiều seed

### 9.1. Chính sách người chơi mẫu

Chạy mô phỏng headless với cùng bộ seed cho mỗi độ khó và các chính sách:

1. **Cân bằng:** học/làm đều, giữ dự phòng, chăm sức khỏe/quan hệ.
2. **Cày tiền:** tăng ca/gig/freelance tối đa, ít nghỉ.
3. **Chi tiêu:** mua sắm/xa xỉ sớm, vay tiêu dùng.
4. **Học thuật:** đầu tư đại học/chứng chỉ dài hạn.
5. **Creator/doanh nhân:** livestream, affiliate, khởi nghiệp.
6. **Đầu tư thận trọng:** ETF/trái phiếu, đa dạng hóa.
7. **Đầu cơ:** cổ phiếu riêng lẻ/crypto/đòn bẩy.
8. **Cờ bạc:** casino/cá cược thường xuyên.
9. **Mặt tối:** thu nhập phạm pháp lặp lại.
10. **Quan hệ/gia đình:** ưu tiên bạn đời/con cái/họ hàng.
11. **Ngẫu nhiên:** chọn hành động hợp lệ ngẫu nhiên làm mốc dưới.
12. **Tối ưu farm:** cố khai thác vòng lặp mạnh nhất để phát hiện máy in tiền.

Mỗi chính sách chạy tối thiểu **1.000 seed** cho mỗi độ khó trong CI cân bằng mở rộng; bản kiểm tra nhanh có thể chạy 200 seed. Seed phải bao phủ quốc gia/thành phố, gia cảnh, giới tính/bản dạng hiển thị, tính cách, hoàn cảnh gia đình và tuổi bắt đầu 0/18/25/35/49.

### 9.2. Chỉ số cần báo cáo

Báo cáo theo độ khó × chính sách × giai đoạn đời:

- Tỷ lệ sống đến 30/50/65/80 tuổi.
- Thu nhập, chi phí, tiền mặt, tài sản ròng, nợ và số tháng dự phòng: trung vị, P10, P25, P75, P90.
- Tỷ lệ từng âm tiền mặt, quá hạn nợ, phá sản, mất nhà, mất việc dài hạn.
- Tỷ lệ đạt 3/6/12 tháng dự phòng trước 30/40/50 tuổi.
- Cấp nghề, lương, số lần thăng chức/sa thải/đổi nghề, burnout.
- Học vấn/chứng chỉ đạt được và thời gian hoàn vốn học tập.
- Sức khỏe thể chất/tinh thần, bệnh nặng, chi phí y tế, tuổi thọ.
- Quan hệ: bạn thân, bạn đời, kết hôn, ly hôn, con cái, cô đơn cuối đời.
- Đầu tư: lợi nhuận sau phí/thuế, sụt giảm tối đa, tỷ lệ mất >50% vốn.
- Casino/mặt tối: tổng thắng/thua, nợ cờ bạc, bị bắt, thời gian tù, tái phạm, phục hồi sau tù.
- Visa/di chuyển: tỷ lệ đậu theo chất lượng hồ sơ, số lần rớt, chi phí chuyển quốc gia.
- Số biến cố lớn/quý, chuỗi khủng hoảng, thời gian phục hồi sau khủng hoảng.
- Số lần cảnh báo vàng/đỏ và tỷ lệ khủng hoảng có cảnh báo trước.

### 9.3. Mục tiêu định lượng đề xuất

Các mục tiêu dưới đây là dải kiểm tra ban đầu cho chính sách **Cân bằng**, bắt đầu 0 tuổi hoặc 25 tuổi với gia cảnh trung bình. Cần hiệu chỉnh sau khi có dữ liệu mô phỏng thật; không dùng một seed đơn lẻ để kết luận.

| Chỉ số đến 40 tuổi | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Tỷ lệ từng âm tiền mặt | 5–12% | 15–25% | 30–45% | 45–65% |
| Tỷ lệ phá sản/mất nhà | <2% | 2–6% | 7–15% | 15–30% |
| Trung vị số tháng dự phòng | 6–12 | 3–6 | 1,5–4 | 0,5–2,5 |
| Tỷ lệ đạt ≥3 tháng dự phòng | 75–90% | 55–75% | 35–55% | 20–40% |
| Tỷ lệ burnout nghiêm trọng ít nhất một lần | 5–15% | 15–30% | 30–50% | 45–65% |
| Tỷ lệ bệnh nặng cần điều trị lớn | 5–12% | 10–20% | 15–28% | 22–40% |
| Tỷ lệ mất việc >2 quý | 3–8% | 8–18% | 18–32% | 28–45% |
| Tỷ lệ có quan hệ bền vững hoặc mạng lưới thân thiết | 70–90% | 55–80% | 40–65% | 30–55% |
| Tỷ lệ khủng hoảng lớn có cảnh báo trước | ≥90% | ≥85% | ≥80% | ≥75% |
| Tỷ lệ phục hồi về dự phòng ≥1 tháng trong 2 năm sau khủng hoảng | ≥85% | ≥75% | ≥60% | ≥45% |

Mục tiêu theo chính sách rủi ro:

- **Cày tiền:** thu nhập cao hơn Cân bằng trong 5 năm đầu nhưng burnout/bệnh/quan hệ xấu hơn rõ; đến 50 tuổi lợi thế tài sản ròng thu hẹp hoặc đảo chiều ở Khó/Sinh tồn.
- **Chi tiêu/vay:** danh tiếng/ngoại hình ngắn hạn tăng nhưng dự phòng và điểm tín dụng thấp; không thể duy trì xa xỉ bằng vay mãi.
- **Đầu tư thận trọng:** trung vị tài sản ròng cao hơn giữ tiền mặt sau 15–20 năm, nhưng vẫn có giai đoạn sụt giảm.
- **Đầu cơ/đòn bẩy:** P90 rất cao, P10/P25 thấp hơn Cân bằng; tỷ lệ mất >50% vốn tăng mạnh theo độ khó.
- **Cờ bạc:** trung vị tổng kết âm ở mọi mức; càng chơi lâu càng âm; không chính sách cược nào cho lợi nhuận kỳ vọng dương bền vững.
- **Mặt tối:** thu nhập ngắn hạn cao, nhưng đến 40 tuổi tỷ lệ tù/án tích/mất cơ hội làm tài sản ròng trung vị không vượt Cân bằng ở Khó/Sinh tồn.
- **Tối ưu farm:** không vòng lặp nào tạo lợi nhuận ròng/giờ game cao hơn 2,5 lần nghề hợp pháp cùng cấp trong thời gian dài mà không tăng rủi ro tương xứng.

### 9.4. Kiểm tra phân phối, không chỉ trung bình

- Không độ khó nào có >5% đời rơi vào trạng thái không hành động được ngoài bệnh/tù có lựa chọn.
- P10 của Sinh tồn vẫn phải có đường phục hồi; P90 của Dễ không được giàu vô hạn chỉ bằng lặp một nút.
- Chênh lệch kết quả theo quốc gia/giới tính/nguồn gốc phải đến từ chi phí, luật, cơ hội và gia cảnh mô phỏng, không phải hệ số ẩn phân biệt đối xử.
- Nhân vật gia cảnh thấp ở Thường vẫn có xác suất đáng kể đạt ổn định nếu học/làm/quan hệ tốt; gia cảnh cao ở Sinh tồn vẫn có thể sụp đổ nếu chi tiêu/rủi ro kém.

---

## 10. Acceptance tests

### 10.1. Chọn và hiển thị độ khó

- [ ] **DIFF-01:** Tạo đời mới thấy đủ Dễ/Thường/Khó/Sinh tồn, mô tả hệ số chính và cảnh báo Sinh tồn; mặc định Thường.
- [ ] **DIFF-02:** Đổi độ khó trước khi bắt đầu cập nhật tiền khởi đầu, chi phí dự kiến và mô tả áp lực; không đổi tuổi bắt đầu 0 sơ sinh hoặc nhập 0–49.
- [ ] **DIFF-03:** Hạ độ khó giữa chừng có xác nhận, ghi nhật ký, mất điều kiện thành tựu mức cao; tăng độ khó chỉ áp dụng từ quý kế tiếp.
- [ ] **DIFF-04:** Save/load giữ độ khó, seed, phiên bản cân bằng và hệ số đã áp dụng; save cũ mặc định Thường.

### 10.2. Kinh tế và nghề nghiệp

- [ ] **DIFF-ECON-01:** Cùng seed/nhân vật/quốc gia, chi phí thiết yếu quý đầu tăng dần Dễ < Thường < Khó < Sinh tồn.
- [ ] **DIFF-ECON-02:** Cùng hành động làm việc hợp pháp, thu nhập ròng sau thuế/chi phí giảm dần theo độ khó nhưng không âm vô lý ở nghề ổn định.
- [ ] **DIFF-ECON-03:** Vay tiêu dùng hiện lãi, tổng tiền trả, khoản trả/quý và cảnh báo khi trả nợ >25%/40% thu nhập.
- [ ] **DIFF-JOB-01:** Nhân vật đủ điều kiện ở Khó/Sinh tồn cạnh tranh việc tốt hơn Thường; hồ sơ mạnh vẫn tăng xác suất rõ rệt.
- [ ] **DIFF-JOB-02:** Training lặp cùng loại trong quý cho XP giảm dần; đổi mentor/dự án khôi phục một phần hiệu quả.
- [ ] **DIFF-JOB-03:** Tăng ca kéo dài tăng thu nhập ngắn hạn nhưng làm stress/burnout/quan hệ xấu đi và có cảnh báo trước bệnh/sa thải.

### 10.3. Sức khỏe, quan hệ và sự kiện

- [ ] **DIFF-HEALTH-01:** Cùng lối sống thiếu ngủ/tăng ca, stress tích lũy nhanh hơn và hồi chậm hơn ở Khó/Sinh tồn.
- [ ] **DIFF-HEALTH-02:** Khám sớm rẻ/hiệu quả hơn chờ bệnh nặng ở mọi mức; bảo hiểm giảm nguy cơ phá sản y tế.
- [ ] **DIFF-REL-01:** Quà đắt không sửa tin tưởng sau lừa dối; xin lỗi + sửa chữa + thời gian nhất quán mới hồi tin tưởng.
- [ ] **DIFF-REL-02:** Bỏ bê NPC làm quan hệ giảm nhanh hơn ở Khó/Sinh tồn và có thoại/cảnh báo trước chia tay.
- [ ] **DIFF-EVENT-01:** Không quá trần biến cố lớn mỗi quý; sau biến cố lớn có khoảng lặng/hồi phục trước biến cố độc lập tiếp theo.
- [ ] **DIFF-EVENT-02:** Ít nhất 75–90% khủng hoảng có thể dự đoán có cảnh báo trước theo mục tiêu từng mức.

### 10.4. Shopping, đầu tư, casino, mặt tối, visa

- [ ] **DIFF-SHOP-01:** Mua rồi bán lại ngay luôn lỗ sau phí/chênh lệch ở mọi mức, trừ biến cố thị trường hiếm có ghi rõ.
- [ ] **DIFF-SHOP-02:** Đồ tăng chỉ số có trần/giảm dần và chi phí vận hành; không món đồ nào tự sinh tiền vô hạn.
- [ ] **DIFF-INV-01:** Mô phỏng nhiều seed cho thấy ETF/trái phiếu ổn định hơn cổ phiếu riêng lẻ/crypto; phí/thuế/trượt giá được trừ.
- [ ] **DIFF-INV-02:** Đòn bẩy có lãi vay, margin call và cảnh báo; một lần bấm không phá sản nếu chưa xác nhận rủi ro cao.
- [ ] **DIFF-CASINO-01:** Mô phỏng dài hạn mọi chiến lược cược có tổng kết kỳ vọng âm; giới hạn cược/tự khóa hoạt động.
- [ ] **DIFF-DARK-01:** Làm mặt tối lặp lại làm dấu vết pháp lý tăng; thu nhập ngắn hạn cao nhưng rủi ro bắt/tù/án tích tăng theo quy mô.
- [ ] **DIFF-DARK-02:** Cải tạo trong tù giảm án có trần; sau tù có đường tái hòa nhập và án tích giảm dần nếu không tái phạm.
- [ ] **DIFF-VISA-01:** Hồ sơ visa mạnh đậu nhiều hơn hồ sơ yếu ở mọi mức; rớt visa hiện lý do nhóm và cách bổ sung.
- [ ] **DIFF-VISA-02:** Thiếu passport/visa bị chặn xuất cảnh rõ ràng, không bị phạt tiền oan; giấy tờ hết hạn có nhắc trước.

### 10.5. Chống farm và công bằng

- [ ] **DIFF-FARM-01:** Lặp một hành động kiếm tiền trong cùng quý cho hiệu quả giảm dần hoặc rủi ro tăng; không lợi nhuận ròng vô hạn.
- [ ] **DIFF-FARM-02:** Đổi tốc độ đồng hồ 1x/4x/16x không nhân thu nhập/chi phí/xác suất sự kiện ngoài thời gian game đã trôi.
- [ ] **DIFF-FARM-03:** Reload không đổi kết quả xúc xắc của quyết định đã chốt cùng seed.
- [ ] **DIFF-FAIR-01:** Mọi mất tiền/sức khỏe lớn đều có nguyên nhân, cảnh báo hoặc lựa chọn rủi ro trong nhật ký.
- [ ] **DIFF-FAIR-02:** Khủng hoảng tài chính/sức khỏe/quan hệ/pháp lý đều hiện ít nhất ba đường phục hồi khả thi.
- [ ] **DIFF-FAIR-03:** Trẻ em ở Sinh tồn vẫn có người giám hộ/lưới bảo vệ; độ khó không mở nội dung bị khóa tuổi/đồng thuận.
- [ ] **DIFF-SIM-01:** Chạy tối thiểu 200 seed kiểm tra nhanh cho mỗi độ khó × chính sách mẫu; báo cáo trung vị/P10/P90 và tỷ lệ khủng hoảng.
- [ ] **DIFF-SIM-02:** Chạy 1.000 seed cho mỗi độ khó × chính sách trong đợt cân bằng mở rộng; kết quả nằm trong dải mục tiêu hoặc có kế hoạch hiệu chỉnh hệ số.
- [ ] **DIFF-SIM-03:** Chính sách Tối ưu farm không tạo vòng lặp lợi nhuận ròng/giờ cao hơn 2,5 lần nghề hợp pháp cùng cấp trong dài hạn mà không tăng rủi ro tương xứng.

---

## 11. Thứ tự triển khai đề xuất

### Đợt 1 — Nền độ khó và cảnh báo

1. Config hệ số Dễ/Thường/Khó/Sinh tồn, lưu vào save, migration save cũ.
2. Áp hệ số vào kinh tế, nghề/học, sức khỏe/stress, quan hệ, sự kiện.
3. Bảng rủi ro 6 tín hiệu, dự báo quý tới, cảnh báo vàng/đỏ.
4. Trần biến cố, khoảng lặng sau khủng hoảng, đường phục hồi cơ bản.

### Đợt 2 — Chống máy in tiền

1. XP/thu nhập/điểm quan hệ giảm dần khi lặp.
2. Shopping bán lại, tài sản hao mòn/bảo trì, doanh nghiệp/creator bão hòa.
3. Đầu tư phí/thuế/trượt giá/thanh khoản, casino house edge/giới hạn cược.
4. Mặt tối dấu vết pháp lý, visa hồ sơ/lịch sử rớt.

### Đợt 3 — Mô phỏng và hiệu chỉnh

1. Headless simulator chạy nhiều seed × chính sách × độ khó.
2. Báo cáo phân phối và so với dải mục tiêu.
3. Hiệu chỉnh hệ số theo dữ liệu, không chỉnh theo cảm giác một đời chơi thử.
4. Lái UI thật các đời mẫu: Dễ thư giãn, Thường cân bằng, Khó thiếu dự phòng, Sinh tồn khủng hoảng rồi phục hồi.

## 12. Tiêu chí nghiệm thu tổng thể

Vòng cân bằng chỉ đạt khi:

- Người chơi cảm nhận rõ Dễ/Thường/Khó/Sinh tồn khác nhau trong quý đầu và sau vài năm, không chỉ khác nhãn.
- Thường đủ thử thách để phải quản lý dự phòng, sức khỏe và quan hệ; Khó/Sinh tồn buộc đánh đổi nhưng không biến thành chuỗi phạt ngẫu nhiên.
- Không vòng lặp kiếm tiền nào phá kinh tế trong mô phỏng farm.
- Khủng hoảng lớn thường có cảnh báo và luôn có đường phục hồi.
- Kết quả nhiều seed nằm trong dải mục tiêu hoặc sai lệch được giải thích và hiệu chỉnh bằng hệ số cụ thể.
- UI giải thích được vì sao nhân vật giàu lên, nghèo đi, bệnh, mất việc, rạn nứt quan hệ hoặc bị pháp lý, bằng nguyên nhân trong trạng thái và nhật ký.
