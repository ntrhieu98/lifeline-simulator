# Catalog Bất Động Sản Mở Rộng — Game “Một Đời”

## 1. Mục tiêu

Mở rộng bất động sản thành một hệ thống chơi được thật, không chỉ là danh sách mua nhà:

- **15 nhóm tài sản chính**: căn hộ, nhà đất/nhà phố, biệt thự, đất, nhà máy, công xưởng, kho/logistics, văn phòng, mặt bằng thương mại, khách sạn/resort, thư viện, bảo tàng, trường học, bệnh viện/phòng khám, trang trại.
- Mỗi nhóm có **30–60 mẫu/variant**, mục tiêu chuẩn **40 mẫu/nhóm = 600 mẫu catalog**.
- Mỗi mẫu sinh listing theo quốc gia, tỉnh/bang, thành phố, khu vực, tình trạng, pháp lý và thời điểm thị trường; không phải mọi mẫu luôn có sẵn để mua.
- Người chơi có thể **mua, bán, thuê để ở/kinh doanh, cho thuê, thuê vận hành, nhượng quyền/concession, cải tạo, thế chấp, bảo hiểm, cầm cố, góp vốn, đấu giá, thừa kế**.
- Tài sản gắn với đời sống thật: ở, nuôi gia đình, mở công ty, thuê nhân viên NPC, khách thuê, bảo trì, tranh chấp, giấy phép, thuế, rủi ro thị trường và sự kiện theo 6 trụ cột cốt truyện.
- Mỗi listing có **ảnh 2D semi-realistic riêng**, giá, diện tích, pháp lý, chi phí vận hành, dòng tiền dự kiến và rủi ro.

> Giá trong tài liệu là **dải mô phỏng cho game năm 2026**, không phải báo giá thị trường thật hay tư vấn đầu tư. Khi triển khai, giá phải biến động theo thành phố, khu vực, chu kỳ kinh tế, lãi suất, pháp lý và độ khó.

---

## 2. Nguyên tắc thiết kế

### 2.1. Nhiều nhưng không trùng

- 600 mẫu phải khác nhau thật ở ít nhất 4 trong các trục: loại hình, silhouette, số tầng, mặt tiền, vật liệu, màu, bố cục, cảnh quan, nội thất, khu vực, tầng lớp, tình trạng.
- Không tính đổi màu đơn thuần, đổi tên, lật ảnh, crop ảnh hoặc thumbnail là một mẫu mới.
- Mỗi mẫu có `templateId`, `seed`, `visualHash`, `layoutHash`; hệ thống chặn trùng hash và cảnh báo mẫu quá giống.
- Listing sinh từ cùng template ở thành phố khác vẫn phải đổi bối cảnh, biển hiệu hư cấu, cảnh quan, giá, pháp lý và một phần chi tiết kiến trúc.

### 2.2. Pháp lý quyết định quyền sở hữu

Không phải tài sản nào cũng mua đứt được:

| Chế độ | Ý nghĩa | Ví dụ |
|---|---|---|
| `own` | Sở hữu cá nhân/doanh nghiệp | Căn hộ, nhà phố, biệt thự, đất đủ điều kiện |
| `leasehold` | Quyền sử dụng/thuê dài hạn có thời hạn | Căn hộ nước ngoài, đất thuê, mặt bằng trung tâm thương mại |
| `operate` | Thuê vận hành, không sở hữu đất/tòa nhà | Thư viện tư nhân, bảo tàng, trường, bệnh viện |
| `concession` | Nhượng quyền/PPP có điều kiện nhà nước | Bảo tàng công, bệnh viện công tư, hạ tầng văn hóa |
| `co_own` | Đồng sở hữu/góp vốn | Khách sạn, nhà máy, trang trại lớn |
| `restricted` | Chỉ xem/thuê ngắn hạn hoặc cần giấy phép đặc biệt | Di sản, đất quốc phòng, cơ sở y tế công |

- Thư viện, bảo tàng, trường học và bệnh viện công **không được bán tự do như nhà ở**. Người chơi chỉ mua bản tư nhân, thuê vận hành, góp vốn hoặc nhận concession khi đủ vốn, uy tín, giấy phép và quan hệ.
- Nhà máy/công xưởng/bệnh viện/trang trại phải có giấy phép ngành, PCCC, môi trường, lao động và kiểm định định kỳ.
- Đất nông nghiệp, đất rừng, đất ven biển, đất di sản có giới hạn chuyển mục đích và đối tượng sở hữu theo quốc gia.

### 2.3. Điểm cộng ít, tiền kiếm chậm

- Mua đúng tài sản không cộng điểm lớn ngay; chỉ số tài chính/uy tín tăng ít theo ngữ cảnh.
- Lợi nhuận đến từ thời gian, vận hành, cải tạo, chọn vị trí và chịu rủi ro; không có vòng lặp mua–bán tức thời tạo tiền vô hạn.
- Độ khó cao: lãi vay cao hơn, thanh khoản thấp hơn, chi phí pháp lý/bảo trì cao hơn, khách thuê khó tính hơn, biến động giá mạnh hơn.
- Mọi dự báo phải hiện khoảng và giả định, không hứa lợi nhuận chắc chắn.

---

## 3. Quy mô catalog

### 3.1. Chuẩn số lượng

| Hạng mục | Chuẩn tối thiểu | Mục tiêu |
|---|---:|---:|
| Nhóm tài sản | 15 | 15 |
| Mẫu mỗi nhóm | 30 | 40 |
| Tổng mẫu catalog | 450 | 600 |
| Listing đang mở trên thị trường toàn game | 120 | 180–300 |
| Listing mỗi thành phố lớn | 12 | 20–40 |
| Ảnh chính mỗi mẫu | 1 | 1 |
| Ảnh gallery mỗi mẫu | 3 | 4–6 |
| Sơ đồ mặt bằng/mặt cắt | 1 | 1–2 |

Thị trường xoay vòng theo tuần/tháng game. Listing hết hạn, bị người khác mua, đổi giá, rút bán hoặc chuyển sang đấu giá. Thành phố nhỏ ít listing hơn nhưng giá thuê/mua thấp hơn.

### 3.2. Phân bổ 40 mẫu mỗi nhóm

Mỗi nhóm gồm:

- 8 mẫu phổ thông/giá thấp.
- 12 mẫu trung cấp.
- 8 mẫu cao cấp.
- 4 mẫu đặc biệt/di sản/độc đáo.
- 4 mẫu cũ cần cải tạo.
- 4 mẫu mới/dự án/off-plan hoặc xây theo yêu cầu.

Tổng phụ theo tầng: 120 phổ thông, 180 trung cấp, 120 cao cấp, 60 đặc biệt, 60 cải tạo, 60 mới/off-plan.

---

## 4. Taxonomy 15 nhóm tài sản

Giá dưới đây dùng **VND mô phỏng** cho thị trường Việt Nam; quốc gia khác quy đổi theo hệ số thành phố và tiền tệ. “Giá thuê/tháng” là dải tham chiếu khi tài sản ở khu vực trung bình, chưa trừ trống phòng và chi phí.

### 4.1. Căn hộ

- **Phân loại con**: studio, 1PN, 2PN, 3PN, duplex, penthouse, officetel, căn hộ dịch vụ, nhà ở xã hội, căn hộ ven biển, căn hộ gần trường/khu công nghiệp.
- **Diện tích**: 25–350 m².
- **Giá mua**: 700 triệu–35 tỷ VND; penthouse/trung tâm có thể cao hơn.
- **Cho thuê**: 3–120 triệu/tháng; yield gộp mục tiêu 3–6%/năm.
- **Pháp lý**: sổ hồng/sở hữu căn hộ, thời hạn sở hữu nếu người nước ngoài, phí quản lý, quỹ bảo trì, quy định cho thuê ngắn hạn, chỗ đậu xe.
- **Gameplay**: ở, cho thuê dài/ngắn hạn, ở ghép, Airbnb-like, cải tạo nội thất, tranh chấp hàng xóm/ban quản lý.
- **Ảnh**: mặt tiền tòa nhà, phòng khách, phòng ngủ, ban công/view, mặt bằng.

### 4.2. Nhà đất / nhà phố

- **Phân loại con**: nhà hẻm, nhà mặt phố, nhà liền kề, shophouse, nhà cấp 4, nhà 2–6 tầng, nhà sân vườn, nhà cổ, nhà cho thuê phòng trọ.
- **Diện tích đất**: 30–500 m²; diện tích sàn 40–1.200 m².
- **Giá mua**: 1,2–80 tỷ VND.
- **Cho thuê**: 5–250 triệu/tháng; yield gộp 2,5–5,5%/năm.
- **Pháp lý**: sổ đỏ/sổ hồng, thổ cư, lộ giới, quy hoạch, hoàn công, tranh chấp ranh giới, giấy phép kinh doanh nếu shophouse.
- **Gameplay**: ở nhiều thế hệ, mở cửa hàng, chia phòng cho thuê, xây thêm tầng, bán đất tách thửa nếu hợp lệ.
- **Ảnh**: mặt tiền đường/hẻm, sân, phòng khách, bếp, mặt cắt số tầng.

### 4.3. Biệt thự

- **Phân loại con**: biệt thự đơn lập, song lập, ven hồ, ven biển, trên đồi, sân golf, nghỉ dưỡng, dinh thự cổ, biệt thự thông minh.
- **Diện tích đất**: 200–5.000 m²; diện tích sàn 180–2.500 m².
- **Giá mua**: 8–300 tỷ VND.
- **Cho thuê**: 40 triệu–1,5 tỷ/tháng; yield thường thấp 1,5–4%/năm nhưng tăng giá trị/uy tín.
- **Pháp lý**: quyền sử dụng đất, sở hữu nhà, bảo vệ cảnh quan/di sản, phí khu compound, an ninh, bảo hiểm tài sản lớn.
- **Gameplay**: ở, tiệc gia đình, cho thuê sự kiện/nghỉ dưỡng, thuê quản gia NPC, bảo trì hồ bơi/sân vườn.
- **Ảnh**: toàn cảnh, cổng/sân, hồ bơi, phòng khách lớn, phòng ngủ chính, mặt bằng.

### 4.4. Đất

- **Phân loại con**: đất thổ cư, đất nền dự án, đất nông nghiệp, đất vườn, đất rừng sản xuất, đất công nghiệp, đất thương mại dịch vụ, đất ven biển, đất đảo, đất trang trại.
- **Diện tích**: 50 m²–100 ha.
- **Giá mua**: 300 triệu–500 tỷ VND tùy vị trí/mục đích.
- **Cho thuê**: 2 triệu–2 tỷ/tháng hoặc thuê theo năm/ha.
- **Pháp lý**: mục đích sử dụng, thời hạn, quy hoạch, chuyển mục đích, hạn mức, điều kiện người mua, tranh chấp, giải phóng mặt bằng.
- **Gameplay**: giữ đất, xây nhà/xưởng, cho thuê mặt bằng, trồng cây, phân lô hợp lệ, rủi ro quy hoạch treo.
- **Ảnh**: ảnh 2D từ trên cao, ranh giới, đường vào, địa hình, bản đồ quy hoạch mô phỏng.

### 4.5. Nhà máy

- **Phân loại con**: thực phẩm, may mặc, điện tử, cơ khí, vật liệu xây dựng, dược phẩm, chế biến gỗ, pin/năng lượng, tái chế.
- **Diện tích đất**: 2.000 m²–50 ha; diện tích sàn 1.500–200.000 m².
- **Giá mua/chuyển nhượng**: 20 tỷ–3.000 tỷ VND.
- **Thuê vận hành**: 100 triệu–20 tỷ/tháng.
- **Pháp lý**: đất công nghiệp, giấy phép đầu tư/sản xuất, PCCC, môi trường, lao động, an toàn, xử lý nước thải/khí thải.
- **Gameplay**: sản xuất hàng cho Shopping/doanh nghiệp, thuê công nhân/kỹ sư NPC, KPI, tai nạn lao động, đình công, kiểm tra môi trường.
- **Ảnh**: cổng nhà máy, nhà xưởng, dây chuyền, kho nguyên liệu, văn phòng, sơ đồ khu đất.

### 4.6. Công xưởng / xưởng sản xuất nhỏ

- **Phân loại con**: xưởng gỗ, cơ khí, may, in ấn, thực phẩm nhỏ, sửa xe, đóng gói, thủ công mỹ nghệ.
- **Diện tích**: 100–5.000 m².
- **Giá mua**: 2–80 tỷ VND.
- **Cho thuê**: 10–500 triệu/tháng.
- **Pháp lý**: mục đích đất, tiếng ồn, PCCC, giấy phép kinh doanh, an toàn lao động, khu dân cư xung quanh.
- **Gameplay**: khởi nghiệp sản xuất, nhận đơn hàng, thuê thợ, nâng cấp máy móc, khiếu nại hàng xóm.
- **Ảnh**: mặt tiền xưởng, khu máy, kho, văn phòng nhỏ, sân bốc xếp.

### 4.7. Kho / logistics

- **Phân loại con**: kho thường, kho lạnh, kho ngoại quan, trung tâm phân phối, kho thương mại điện tử, bãi container, kho tự quản mini.
- **Diện tích**: 200–100.000 m².
- **Giá mua**: 5–1.500 tỷ VND.
- **Cho thuê**: 30.000–250.000 VND/m²/tháng mô phỏng; kho lạnh cao hơn.
- **Pháp lý**: đất kho bãi/logistics, PCCC, tải trọng sàn, chiều cao trần, giấy phép kho ngoại quan/lạnh, giao thông xe tải.
- **Gameplay**: lưu hàng Shopping, cho doanh nghiệp thuê, vận hành logistics, hư hỏng hàng, cháy kho, biến động nhu cầu thương mại điện tử.
- **Ảnh**: mặt tiền kho, kệ hàng, xe nâng, bến bốc xếp, kho lạnh, sơ đồ luồng hàng.

### 4.8. Văn phòng

- **Phân loại con**: văn phòng hạng A/B/C, coworking, văn phòng nhỏ, trụ sở công ty, văn phòng trong nhà phố, campus công nghệ.
- **Diện tích**: 30–20.000 m².
- **Giá mua**: 2–1.000 tỷ VND.
- **Cho thuê**: 150.000–1.500.000 VND/m²/tháng mô phỏng.
- **Pháp lý**: sở hữu/thuê dài hạn, phí quản lý, PCCC, chỗ đậu xe, giấy phép trụ sở, điều khoản fit-out.
- **Gameplay**: mở công ty, thuê nhân viên, cho startup thuê, coworking, sự kiện networking, KPI và văn hóa công ty.
- **Ảnh**: lobby, không gian làm việc, phòng họp, pantry, view thành phố, mặt bằng.

### 4.9. Mặt bằng thương mại

- **Phân loại con**: shophouse, cửa hàng mặt phố, ki-ốt chợ, gian hàng trung tâm thương mại, showroom, nhà hàng, cafe, siêu thị mini, rạp chiếu nhỏ.
- **Diện tích**: 10–5.000 m².
- **Giá mua**: 1–300 tỷ VND.
- **Cho thuê**: 5 triệu–2 tỷ/tháng.
- **Pháp lý**: mục đích thương mại, giấy phép ngành, biển hiệu, PCCC, vệ sinh thực phẩm, hợp đồng thuê trung tâm thương mại.
- **Gameplay**: mở quán/shop/showroom, thuê mặt bằng, cho thuê lại nếu hợp đồng cho phép, lưu lượng khách theo vị trí.
- **Ảnh**: mặt tiền, biển hiệu hư cấu, nội thất bán hàng, kho sau, vỉa hè/bãi xe.

### 4.10. Khách sạn / resort

- **Phân loại con**: homestay, khách sạn 1–5 sao, boutique hotel, resort biển, resort núi, căn hộ khách sạn, hostel, khu nghỉ dưỡng suối khoáng.
- **Quy mô**: 5–1.000 phòng.
- **Giá mua/chuyển nhượng**: 10–5.000 tỷ VND.
- **Thuê vận hành**: 100 triệu–50 tỷ/tháng hoặc chia doanh thu.
- **Pháp lý**: đất thương mại dịch vụ, giấy phép lưu trú, PCCC, an ninh, xếp hạng sao, môi trường ven biển, lao động.
- **Gameplay**: vận hành phòng, nhân viên NPC, khách theo mùa, đánh giá sao, sự cố, cưới/sự kiện, trăng mật của nhân vật/NPC.
- **Ảnh**: mặt tiền, lobby, phòng mẫu, hồ bơi/nhà hàng, cảnh quan, mặt bằng tầng.

### 4.11. Thư viện

- **Phân loại con**: thư viện tư nhân, thư viện cộng đồng, thư viện trường, thư viện số, không gian đọc/co-working sách, thư viện di sản.
- **Diện tích**: 100–20.000 m².
- **Giá mua bản tư nhân/tòa nhà**: 3–500 tỷ VND; thư viện công chỉ concession/vận hành.
- **Thuê vận hành**: 20 triệu–5 tỷ/tháng cộng ngân sách tài trợ.
- **Pháp lý**: sở hữu bộ sưu tập, bản quyền số, quy định mượn trả, bảo quản sách cổ, tài trợ/PPP, an toàn trẻ em.
- **Gameplay**: tăng học vấn/kỹ năng, tổ chức lớp, câu lạc bộ đọc, thuê thủ thư NPC, nhận tài trợ, bảo quản tài liệu quý.
- **Ảnh**: mặt tiền, sảnh đọc, kệ sách, phòng trẻ em, phòng số, mặt bằng.

### 4.12. Bảo tàng

- **Phân loại con**: lịch sử, mỹ thuật, khoa học, tự nhiên, công nghệ, bảo tàng tư nhân, nhà trưng bày, di sản công nghiệp.
- **Diện tích**: 300–50.000 m².
- **Giá mua bản tư nhân**: 20–2.000 tỷ VND; bảo tàng công chỉ concession/góp vốn.
- **Thuê vận hành**: 100 triệu–20 tỷ/tháng cộng vé/tài trợ.
- **Pháp lý**: nguồn gốc hiện vật, bảo hiểm, an ninh, bảo quản nhiệt/ẩm, xuất khẩu hiện vật, di sản văn hóa.
- **Gameplay**: triển lãm, bán vé, thuê curator NPC, mượn hiện vật, trộm cắp, uy tín văn hóa, giáo dục trường học.
- **Ảnh**: mặt tiền, sảnh lớn, phòng trưng bày, hiện vật hư cấu, kho bảo quản, mặt bằng.

### 4.13. Trường học

- **Phân loại con**: mầm non, tiểu học, trung học, trường quốc tế, trung tâm ngoại ngữ, trường nghề, đại học tư, campus đào tạo doanh nghiệp.
- **Diện tích**: 500 m²–30 ha.
- **Giá mua/chuyển nhượng tư nhân**: 10–3.000 tỷ VND.
- **Thuê vận hành**: 50 triệu–30 tỷ/tháng.
- **Pháp lý**: đất giáo dục, giấy phép thành lập/hoạt động, chương trình, giáo viên, an toàn học sinh, kiểm định.
- **Gameplay**: tuyển sinh, học phí, thuê giáo viên NPC, KPI chất lượng, phụ huynh, học bổng, con cái theo học.
- **Ảnh**: cổng trường, sân, lớp học, thư viện, phòng lab, nhà ăn, mặt bằng campus.

### 4.14. Bệnh viện / phòng khám

- **Phân loại con**: phòng khám đa khoa, nha khoa, thẩm mỹ hợp pháp, bệnh viện tư, trung tâm phục hồi chức năng, viện dưỡng lão y tế.
- **Diện tích**: 200 m²–20 ha.
- **Giá mua/chuyển nhượng tư nhân**: 10–5.000 tỷ VND.
- **Thuê vận hành**: 100 triệu–50 tỷ/tháng.
- **Pháp lý**: đất y tế, giấy phép hoạt động, chứng chỉ hành nghề, PCCC, rác thải y tế, bảo hiểm, kiểm định chất lượng.
- **Gameplay**: khám chữa bệnh cho nhân vật/NPC, thuê bác sĩ, bảo hiểm y tế, cấp cứu, dịch bệnh, uy tín và kiện tụng y khoa.
- **Ảnh**: mặt tiền, sảnh tiếp nhận, phòng khám, phòng bệnh, phòng mổ mô phỏng không graphic, mặt bằng.

### 4.15. Trang trại

- **Phân loại con**: trồng trọt, chăn nuôi, thủy sản, trang trại hữu cơ, vườn cây ăn trái, ranch, trang trại năng lượng mặt trời kết hợp, agritourism.
- **Diện tích**: 1.000 m²–1.000 ha.
- **Giá mua**: 1–1.000 tỷ VND.
- **Cho thuê**: 5 triệu–10 tỷ/tháng hoặc theo ha/năm.
- **Pháp lý**: đất nông nghiệp/thủy sản, thời hạn, nguồn nước, môi trường, kiểm dịch, chuyển mục đích, lao động mùa vụ.
- **Gameplay**: trồng/chăn nuôi, bán nông sản, thuê nông dân NPC, thời tiết, dịch bệnh, du lịch nông trại, thừa kế đất gia đình.
- **Ảnh**: cổng trang trại, cánh đồng/vườn, chuồng trại, ao, nhà kho, nhà ở nông trại, bản đồ thửa.

---

## 5. Dữ liệu bắt buộc của mỗi listing

### 5.1. Nhận diện và vị trí

- `listingId`, `templateId`, `category`, `subcategory`, `ownershipMode`.
- Quốc gia, tỉnh/bang, thành phố, quận/huyện/khu, tọa độ mô phỏng, khoảng cách trung tâm/trường/bệnh viện/sân bay/khu công nghiệp.
- Tên listing hư cấu hoặc mô tả vị trí; không dùng tên dự án/thương hiệu thật nếu không có quyền.
- Trạng thái: đang bán, cho thuê, đấu giá, sắp mở bán, đã cọc, đã bán, rút khỏi thị trường.

### 5.2. Diện tích và cấu trúc

- Diện tích đất, diện tích sàn, diện tích sử dụng, mặt tiền, chiều sâu, số tầng, số phòng, phòng ngủ/tắm, chỗ đậu xe.
- Năm xây, tuổi công trình, tình trạng 0–100, chất lượng xây dựng, nội thất, tiện ích, hướng, view, tiếng ồn, ngập lụt, an ninh khu vực.
- Với tài sản vận hành: sức chứa, số phòng khách/phòng học/giường bệnh/kệ kho/dây chuyền, công suất tối đa.

### 5.3. Giá và tài chính

- Giá chào, giá/m² đất, giá/m² sàn, giá thuê/tháng, tiền cọc, phí môi giới, thuế/phí sang tên, phí quản lý.
- Giá trị thẩm định, khoảng đàm phán, lịch sử giá, số ngày trên thị trường.
- Chi phí vận hành/tháng: quản lý, bảo trì, bảo hiểm, thuế tài sản, điện nước, nhân viên, giấy phép, quỹ dự phòng.
- Dòng tiền dự kiến: doanh thu thuê/vận hành, tỷ lệ trống, yield gộp/ròng, ROI, thời gian hoàn vốn, điểm hòa vốn.
- Vay: tỷ lệ vay tối đa, lãi suất, kỳ hạn, khoản trả tháng, điều kiện thu nhập/tài sản thế chấp.

### 5.4. Pháp lý

- Loại giấy tờ, tình trạng sổ/quyền sử dụng, thời hạn còn lại, mục đích sử dụng, quy hoạch, hoàn công.
- Tranh chấp, thế chấp hiện hữu, nợ thuế/phí, vi phạm xây dựng, PCCC, môi trường, giấy phép ngành.
- Điều kiện người mua: quốc tịch, doanh nghiệp, vốn tối thiểu, giấy phép, uy tín, tuổi trưởng thành.
- Mức rủi ro pháp lý: thấp/trung bình/cao/không giao dịch được, kèm lý do dễ hiểu.

### 5.5. Ảnh và media

- Ảnh chính 2D semi-realistic, gallery 4–6 ảnh, mặt bằng/mặt cắt, bản đồ vị trí mô phỏng.
- Ảnh phải nhận diện được loại tài sản và đạt khoảng **80–90% cảm giác hình thật** về tỷ lệ, vật liệu, ánh sáng, bối cảnh; không dùng icon phẳng làm ảnh chính.
- Không copy ảnh quảng cáo, logo dự án, biển hiệu thương hiệu hoặc kiến trúc độc quyền khi không có quyền. AI vẽ lại phải là hình nguyên bản, không giả mạo listing thật.
- Mỗi ảnh có `assetId`, nguồn, license, prompt/seed, hash, kích thước, ngày tạo/kiểm tra.
- Trạng thái ảnh: mới, cũ, xuống cấp, đang cải tạo, sau cải tạo, ban ngày/ban đêm nếu phù hợp.

---

## 6. Mô hình giá và thị trường

### 6.1. Công thức giá

```text
Giá trị cơ sở = diện tích tính giá × giá/m² khu vực
Giá chào = giá trị cơ sở
  × hệ số vị trí
  × hệ số loại hình
  × hệ số tình trạng
  × hệ số pháp lý
  × hệ số tiện ích/view
  × hệ số chu kỳ thị trường
  × hệ số độ khó
  × nhiễu listing có giới hạn
```

- Pháp lý rõ ràng làm tăng giá và thanh khoản; tranh chấp/quy hoạch làm giảm giá nhưng tăng rủi ro.
- Tài sản vận hành định giá thêm theo EBITDA mô phỏng, công suất, giấy phép, thương hiệu hư cấu và chi phí nâng cấp.
- Giá không nhảy vô cớ mỗi ngày; biến động theo tuần/tháng, tin tức, lãi suất, hạ tầng, dân số, du lịch, công nghiệp.

### 6.2. Hệ số thành phố

| Cấp khu vực | Hệ số giá mua | Hệ số thuê | Thanh khoản |
|---|---:|---:|---|
| Trung tâm siêu đô thị | 2,5–5,0 | 2,0–4,0 | Cao |
| Đô thị lớn | 1,5–2,5 | 1,4–2,2 | Cao |
| Đô thị vừa | 0,8–1,4 | 0,8–1,3 | Trung bình |
| Thị trấn/nông thôn | 0,35–0,8 | 0,35–0,8 | Thấp |
| Khu du lịch/công nghiệp nóng | 1,2–3,0 | 1,2–2,8 | Biến động |

### 6.3. Cho thuê nhà đất/căn hộ và mọi tài sản

- Thuê dài hạn: 6–36 tháng, cọc 1–3 tháng, tăng giá theo năm, điều khoản sửa chữa/chấm dứt.
- Thuê ngắn hạn: theo đêm/tuần, phí dọn dẹp, đánh giá khách, quy định địa phương.
- Thuê vận hành: khách sạn, trường, bệnh viện, thư viện, bảo tàng, nhà máy; có KPI và điều khoản bàn giao.
- Cho thuê lại chỉ khi hợp đồng cho phép; vi phạm có thể bị phạt/chấm dứt.
- Khách thuê NPC có thu nhập, nghề, gia đình, tính cách, lịch sử thanh toán, mức giữ gìn tài sản.
- Trống phòng, nợ tiền thuê, hư hỏng, khiếu nại, tranh chấp và kiện tụng phải có cảnh báo trước.

---

## 7. Luồng chơi tương tác

Mỗi bước quan trọng là chuỗi câu hỏi–lựa chọn, không bấm một nút là xong.

### 7.1. Tìm và xem tài sản

1. Lọc theo loại, giá, diện tích, thành phố, pháp lý, mục đích ở/đầu tư/kinh doanh.
2. Xem ảnh, mặt bằng, bản đồ, chi phí, rủi ro, dòng tiền.
3. Đặt lịch xem với môi giới/chủ nhà NPC.
4. Hỏi về pháp lý, hàng xóm, ngập, tiếng ồn, phí, lý do bán.
5. Kiểm tra thực tế: phát hiện vết nứt, thấm, mùi, giao thông, an ninh.
6. Thuê thẩm định/pháp lý nếu muốn giảm rủi ro.

### 7.2. Đàm phán và mua

1. Trả giá, điều kiện thanh toán, thời hạn cọc.
2. NPC phản ứng theo tính cách, nhu cầu bán, số người quan tâm, lịch sử đàm phán.
3. Ký cọc, vay ngân hàng, kiểm tra giấy tờ.
4. Công chứng/sang tên theo quốc gia.
5. Bàn giao, đổi khóa, bảo hiểm, đăng ký điện nước/cư trú/doanh nghiệp.
6. Tài sản vào danh mục, có thể ở, cho thuê, cải tạo hoặc vận hành.

### 7.3. Thuê và cho thuê

1. Xem nhà, hỏi điều khoản, kiểm tra thu nhập/lịch sử thuê.
2. Thương lượng giá/cọc/thời hạn/nội thất/thú cưng.
3. Ký hợp đồng, bàn giao hiện trạng bằng ảnh/checklist.
4. Trả tiền theo tháng, nhắc hạn qua điện thoại.
5. Sự cố sửa chữa, tăng giá, gia hạn, chấm dứt, hoàn cọc/tranh chấp.

### 7.4. Vận hành tài sản đặc biệt

- Nhà máy/công xưởng: đơn hàng, nguyên liệu, nhân công, máy móc, an toàn, môi trường.
- Khách sạn: giá phòng, công suất, nhân viên, đánh giá, mùa vụ.
- Thư viện/bảo tàng: bộ sưu tập, vé/tài trợ, chương trình giáo dục, bảo quản.
- Trường/bệnh viện: giấy phép, nhân sự chuyên môn, chất lượng, uy tín, kiểm định.
- Trang trại: mùa vụ, thời tiết, nước, giống, dịch bệnh, giá nông sản.

---

## 8. Cải tạo, bảo trì và vòng đời tài sản

- Tình trạng giảm theo thời gian, cường độ sử dụng, thời tiết và chất lượng ban đầu.
- Bảo trì nhỏ, sửa lớn, cải tạo nội thất, nâng cấp PCCC, mở rộng, đổi công năng nếu pháp lý cho phép.
- Cải tạo có ngân sách, thời gian, nhà thầu NPC, rủi ro đội vốn/chậm tiến độ, ảnh trước/sau.
- Tài sản xuống cấp làm giảm giá thuê, tăng khiếu nại, nguy cơ cháy/ngập/sập nếu bỏ mặc.
- Bảo hiểm: cháy nổ, ngập, trộm, trách nhiệm dân sự, gián đoạn kinh doanh; phí và điều khoản loại trừ rõ ràng.
- Thừa kế: chia tài sản, tranh chấp gia đình, thuế thừa kế, tiếp tục chơi bằng con cháu.

---

## 9. Sự kiện và NPC

- Môi giới, chủ nhà, khách thuê, hàng xóm, ban quản lý, ngân hàng, công chứng viên, nhà thầu, thanh tra, nhân viên vận hành.
- NPC có ký ức: đã xem nhà, trả giá thấp, thanh toán đúng hạn, gây hư hỏng, hỗ trợ cải tạo.
- Sự kiện 6 trụ cột: hàng xóm tốt/xấu, quy hoạch mới, đường mở, khu công nghiệp đến, du lịch sụt, cháy nhỏ, ngập, tranh chấp ranh, khách thuê mất việc, nhà máy bị kiểm tra, bảo tàng nhận hiện vật quý.
- Sự kiện lớn phải có tín hiệu, lựa chọn phòng ngừa và hệ quả; không tịch thu tài sản vô cớ.
- Điểm quan hệ/uy tín cộng ít: thường +0–2, tốt +2–4, bước ngoặt +5–8.

---

## 10. UI/UX

### 10.1. Cấu trúc màn hình

- **Bất động sản** là mục riêng trong Shopping/Đầu tư hoặc Khám phá, không chôn sâu trong menu phụ.
- Tab: Mua, Thuê, Cho thuê của tôi, Tài sản của tôi, Đấu giá, Dự án mới, Vận hành.
- Bộ lọc nhanh: loại tài sản, thành phố, giá, diện tích, pháp lý, mục đích, dòng tiền.
- Thẻ listing: ảnh chiếm ít nhất 55% thẻ, giá, diện tích, vị trí, pháp lý, yield/rủi ro.
- Chi tiết: gallery, mặt bằng, bản đồ, thông số, pháp lý, chi phí, dòng tiền, lịch sử giá, nút xem nhà/đàm phán/thuê/mua.
- Danh mục của tôi: giá trị, nợ vay, dòng tiền tháng, tình trạng, khách thuê, bảo trì, giấy phép sắp hết hạn.

### 10.2. Hiển thị thông tin

- Không hiện tường số khô khan; dùng biểu đồ giá, dòng tiền, thanh tình trạng, nhãn pháp lý màu rõ.
- Mọi số tiền có tiền tệ, kỳ hạn và giả định.
- Cảnh báo rủi ro bằng ngôn ngữ dễ hiểu, không chỉ mã kỹ thuật.
- Mobile: thẻ dọc, gallery vuốt, bộ lọc bottom sheet, không tràn ngang.
- Desktop: lưới 3–4 cột, so sánh tối đa 3 tài sản, bản đồ + danh sách song song.

---

## 11. Schema dữ liệu đề xuất

```json
{
  "listingId": "re_vn_hcm_apt_0001",
  "templateId": "apt_2pn_mid_07",
  "category": "apartment",
  "subcategory": "2_bedroom",
  "ownershipMode": "own",
  "countryCode": "VN",
  "cityId": "ho_chi_minh",
  "district": "Khu vực mô phỏng",
  "title": "Căn hộ 2 phòng ngủ gần metro",
  "status": "for_sale",
  "landAreaM2": null,
  "floorAreaM2": 72,
  "usableAreaM2": 68,
  "frontageM": null,
  "floors": 1,
  "rooms": 3,
  "bedrooms": 2,
  "bathrooms": 2,
  "parking": 1,
  "builtYear": 2019,
  "condition": 82,
  "quality": 76,
  "legal": {
    "documentType": "ownership_certificate",
    "purpose": "residential",
    "remainingYears": null,
    "planningRisk": "low",
    "dispute": false,
    "mortgaged": false,
    "permits": []
  },
  "price": {
    "currency": "VND",
    "asking": 4200000000,
    "appraised": 4050000000,
    "perFloorM2": 58333333,
    "rentMonthly": 16000000,
    "depositMonths": 2
  },
  "finance": {
    "monthlyOpex": 2500000,
    "vacancyRate": 0.06,
    "grossYield": 0.046,
    "netYield": 0.034,
    "maxLoanRatio": 0.7,
    "interestRate": 0.095
  },
  "media": {
    "heroAssetId": "re_img_apt_07_hero",
    "galleryAssetIds": [],
    "floorPlanAssetId": "re_plan_apt_07",
    "visualHash": "...",
    "license": "original_ai_illustration"
  },
  "risks": ["management_fee_increase"],
  "seed": "RE-APT-0007"
}
```

---

## 12. Thứ tự triển khai

### Đợt 1 — Nền tảng chơi được

- 15 nhóm, tối thiểu 30 mẫu/nhóm.
- Mua/thuê/cho thuê căn hộ, nhà phố, đất, mặt bằng.
- Ảnh chính + gallery, pháp lý, vay, sang tên, khách thuê, bảo trì.
- Danh mục tài sản, dòng tiền, save/reload/revert.

### Đợt 2 — Tài sản kinh doanh

- Biệt thự, kho, văn phòng, khách sạn, công xưởng, nhà máy, trang trại.
- Vận hành, nhân viên NPC, giấy phép, KPI, sự cố.
- Cải tạo, đấu giá, dự án off-plan, bảo hiểm.

### Đợt 3 — Tài sản văn hóa/xã hội

- Thư viện, bảo tàng, trường, bệnh viện.
- Concession/PPP, tài trợ, kiểm định, uy tín, chương trình cộng đồng.
- Thừa kế, đồng sở hữu, góp vốn, tiếp tục thế hệ.

---

## 13. Acceptance tests

### Catalog và dữ liệu

- **RECAT-01**: Có đủ 15 nhóm tài sản; mỗi nhóm có tối thiểu 30 mẫu, mục tiêu 40 mẫu.
- **RECAT-02**: Tổng catalog tối thiểu 450 mẫu, mục tiêu 600 mẫu; không tính recolor/crop/lật ảnh là mẫu mới.
- **RECAT-03**: Mỗi mẫu có `templateId`, seed, visual hash và layout hash duy nhất.
- **RECAT-04**: Mỗi listing có vị trí, diện tích, giá, pháp lý, tình trạng, chi phí và trạng thái thị trường.
- **RECAT-05**: Căn hộ/nhà phố/biệt thự/đất có đủ phân loại con, diện tích đất/sàn và giá/m².
- **RECAT-06**: Nhà máy/công xưởng/kho/văn phòng/mặt bằng có công suất hoặc diện tích vận hành rõ ràng.
- **RECAT-07**: Khách sạn/thư viện/bảo tàng/trường/bệnh viện/trang trại có sức chứa và giấy phép vận hành.
- **RECAT-08**: Listing hết hạn/đã bán không còn mua được nhưng vẫn xem được lịch sử nếu đã tương tác.

### Ảnh 2D

- **RECAT-09**: 100% mẫu có ảnh chính 2D semi-realistic riêng; icon phẳng không được dùng làm ảnh chính.
- **RECAT-10**: Mỗi mẫu có tối thiểu 3 ảnh gallery và 1 mặt bằng/mặt cắt/bản đồ thửa.
- **RECAT-11**: Ảnh nhận diện đúng loại tài sản, tỷ lệ/vật liệu/ánh sáng đạt cảm giác 80–90% hình thật.
- **RECAT-12**: Không có ảnh quảng cáo/logo/thương hiệu thật khi thiếu quyền sử dụng.
- **RECAT-13**: Manifest ảnh có nguồn, license, seed/prompt, hash, kích thước và ngày kiểm tra.
- **RECAT-14**: Ảnh vỡ 0%, lazy-load theo danh mục/thành phố, không tải toàn bộ 600 mẫu khi mở game.

### Giá, pháp lý và tài chính

- **RECAT-15**: Giá biến động theo thành phố/khu vực/tình trạng/pháp lý/chu kỳ, không random vô cớ mỗi lần mở màn hình.
- **RECAT-16**: Pháp lý rõ ràng có giá/thanh khoản cao hơn tài sản tranh chấp/quy hoạch tương đương.
- **RECAT-17**: Người chơi thấy giá chào, thẩm định, giá/m², thuế/phí, chi phí vận hành và lịch sử giá.
- **RECAT-18**: Yield gộp/ròng, trống phòng, dòng tiền và hoàn vốn tính đúng theo giả định hiển thị.
- **RECAT-19**: Vay thế chấp kiểm tra thu nhập, tỷ lệ vay, lãi suất, kỳ hạn và khoản trả tháng.
- **RECAT-20**: Không đủ tiền/vốn đối ứng thì không mua được; không tạo tiền âm vô hạn.
- **RECAT-21**: Độ khó cao làm lãi vay/chi phí/rủi ro tăng và lợi nhuận ròng giảm so với độ khó thấp.
- **RECAT-22**: Mua–bán lặp nhanh bị phí, thuế, thời gian thanh khoản và biến động giá chặn farm tiền.

### Mua, thuê và cho thuê

- **RECAT-23**: Xem nhà là chuỗi tương tác nhiều lượt với môi giới/chủ nhà NPC.
- **RECAT-24**: Đàm phán giá có phản ứng theo tính cách NPC, nhu cầu bán và lịch sử trả giá.
- **RECAT-25**: Đặt cọc, kiểm tra pháp lý, vay, công chứng/sang tên và bàn giao là các bước riêng.
- **RECAT-26**: Thuê căn hộ/nhà đất có hợp đồng, cọc, hiện trạng, tiền thuê tháng và điều khoản chấm dứt.
- **RECAT-27**: Cho thuê có khách thuê NPC, thu nhập, lịch sử thanh toán, trống phòng và hư hỏng.
- **RECAT-28**: Cho thuê lại bị chặn hoặc phạt nếu hợp đồng không cho phép.
- **RECAT-29**: Tăng giá thuê, gia hạn, chấm dứt và hoàn cọc có lựa chọn/tranh chấp rõ ràng.
- **RECAT-30**: Điện thoại nhận nhắc tiền thuê, bảo trì, giấy phép và hạn hợp đồng.

### Vận hành tài sản đặc biệt

- **RECAT-31**: Nhà máy/công xưởng cần giấy phép sản xuất, PCCC, môi trường và nhân công.
- **RECAT-32**: Kho/logistics tính doanh thu theo diện tích/công suất, hư hỏng hàng và nhu cầu thị trường.
- **RECAT-33**: Văn phòng/mặt bằng có lưu lượng khách, fit-out, phí quản lý và điều khoản thuê.
- **RECAT-34**: Khách sạn/resort có công suất phòng, mùa vụ, nhân viên, đánh giá và sự cố khách.
- **RECAT-35**: Thư viện có bộ sưu tập, thành viên, chương trình đọc, tài trợ và bảo quản.
- **RECAT-36**: Bảo tàng có hiện vật, triển lãm, vé, bảo hiểm, an ninh và uy tín văn hóa.
- **RECAT-37**: Trường học cần giấy phép, giáo viên, tuyển sinh, học phí và kiểm định chất lượng.
- **RECAT-38**: Bệnh viện/phòng khám cần giấy phép y tế, nhân sự chuyên môn, bảo hiểm và kiểm định.
- **RECAT-39**: Trang trại có mùa vụ, thời tiết, nước, giống, dịch bệnh và giá nông sản.
- **RECAT-40**: Thư viện/bảo tàng/trường/bệnh viện công không bán đứt tự do; chỉ concession/vận hành/góp vốn.

### Cải tạo, rủi ro và vòng đời

- **RECAT-41**: Tình trạng tài sản giảm theo thời gian/sử dụng và ảnh hưởng giá thuê/bán.
- **RECAT-42**: Cải tạo có ngân sách, thời gian, nhà thầu, rủi ro đội vốn và ảnh trước/sau.
- **RECAT-43**: Bảo hiểm có phí, phạm vi, loại trừ và quy trình bồi thường.
- **RECAT-44**: Sự cố cháy/ngập/tranh chấp/quy hoạch có tín hiệu cảnh báo và lựa chọn phòng ngừa.
- **RECAT-45**: Tài sản có thể thế chấp, cầm cố, đồng sở hữu, góp vốn và thừa kế.
- **RECAT-46**: Ly hôn/phá sản/tử vong xử lý tài sản, nợ và quyền sở hữu nhất quán.
- **RECAT-47**: Tiếp tục chơi bằng con cháu giữ được tài sản, hợp đồng thuê và lịch sử pháp lý.

### UI/UX, hiệu năng và lưu trữ

- **RECAT-48**: Desktop hiển thị lưới listing, bộ lọc, so sánh tối đa 3 tài sản và bản đồ.
- **RECAT-49**: Mobile không tràn ngang; gallery, bộ lọc và chi tiết thao tác được bằng một tay.
- **RECAT-50**: Thẻ listing có ảnh lớn, giá, diện tích, vị trí, pháp lý và rủi ro/yield.
- **RECAT-51**: Tìm kiếm không dấu theo loại, thành phố, khu vực và mục đích sử dụng.
- **RECAT-52**: Sắp xếp theo giá, diện tích, yield, pháp lý, thời gian trên thị trường.
- **RECAT-53**: Mở danh mục không tải toàn bộ ảnh; cuộn dài không giật nghiêm trọng.
- **RECAT-54**: Save/reload giữ listing đã mua/thuê, khách thuê, nợ vay, cải tạo và giấy phép.
- **RECAT-55**: Revert/nhánh timeline không nhân đôi tài sản, tiền thuê hoặc khoản vay.
- **RECAT-56**: Export/import giữ seed, pháp lý, hợp đồng và lịch sử giá.
- **RECAT-57**: Save cũ thiếu trường bất động sản vẫn load được với giá trị mặc định an toàn.
- **RECAT-58**: Console không có lỗi khi mở danh mục, xem chi tiết, mua, thuê và cho thuê.

### Kiểm chứng trọn luồng

- **RECAT-59**: Lái UI thật mua một căn hộ bằng vay, sang tên, cho thuê, nhận tiền thuê và bảo trì.
- **RECAT-60**: Lái UI thật thuê một nhà phố, trả tiền tháng, gia hạn và chấm dứt hợp đồng.
- **RECAT-61**: Lái UI thật mua đất, kiểm tra quy hoạch, xây/cải tạo và bán lại.
- **RECAT-62**: Lái UI thật thuê vận hành một mặt bằng/khách sạn và xử lý một sự cố.
- **RECAT-63**: Lái UI thật nhận concession thư viện/bảo tàng hoặc bị từ chối vì thiếu điều kiện.
- **RECAT-64**: Lái UI thật vận hành trang trại/nhà máy qua một chu kỳ doanh thu–chi phí.
- **RECAT-65**: Screenshot desktop/mobile đủ danh mục, chi tiết, pháp lý, dòng tiền và tài sản của tôi.
- **RECAT-66**: Report nghiệm thu nêu số mẫu thực tế từng nhóm, ảnh phủ, listing đang mở và giới hạn còn lại.

---

## 14. Điều kiện nghiệm thu

Chỉ tính hoàn thành khi:

1. Catalog đạt tối thiểu **450 mẫu** và báo rõ tiến độ tới **600 mẫu**.
2. Mỗi nhóm có ảnh 2D riêng, giá/diện tích/pháp lý/chi phí đầy đủ.
3. Mua, thuê, cho thuê và ít nhất một tài sản vận hành đặc biệt chơi được trọn luồng trên UI thật.
4. Thư viện/bảo tàng/trường/bệnh viện xử lý đúng quyền sở hữu/concession, không bán công sản tự do.
5. Save/reload/revert không nhân đôi tài sản hoặc dòng tiền.
6. Report tách rõ: đã lái UI kiểm chứng, đã có nhưng kiểm chứng một phần, chưa đạt/giới hạn.
