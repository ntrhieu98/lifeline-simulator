# Shopping mục riêng giàu hình ảnh — Game “Một Đời”

> Mục tiêu: **Shopping là mục riêng, nhìn là muốn bấm**. Mọi sản phẩm có **giá + hình ảnh/render/icon riêng gắn trực tiếp trên thẻ**, biến thể màu, thông số, công dụng, mua/bán/tặng. Không còn catalog toàn chữ, không dùng một icon chung cho cả danh mục, không để ô trống/placeholder xám trong bản chơi thật.
>
> Phạm vi tài liệu: catalog chi tiết xe máy, ô tô, thú cưng và mọi danh mục khác; audit visual toàn game; nguồn asset/license; acceptance tests screenshot. Không sửa artifact trong tài liệu này.

---

## 1. Quyết định sản phẩm

### 1.1 Shopping là mục riêng

- Menu chính/Option phải có lối vào rõ **🛍️ Shopping**; nếu menu chính đã đủ 5 mục, Shopping nằm đầu Option và có badge giảm giá/mới, đồng thời có nút nhanh trong điện thoại và Tài sản.
- Tab trong Shopping:
  1. **Trang chủ** — banner khuyến mãi, danh mục có ảnh bìa, flash sale, gợi ý theo tuổi/nghề/tiền/quan hệ.
  2. **Danh mục** — lưới ảnh lớn.
  3. **Xe máy** — mục con nổi bật.
  4. **Ô tô** — mục con nổi bật.
  5. **Thú cưng** — mục con nổi bật.
  6. **Tài sản của tôi** — inventory có ảnh từng món.
  7. **Quà tặng** — chọn người nhận, dịp, món đúng sở thích.
  8. **Bán lại / Cho thuê / Cầm cố**.
  9. **Giỏ hàng / Đơn hàng / Lịch sử**.
- Tìm kiếm không dấu theo tên, loại, công dụng, màu, khoảng giá, người nhận quà.
- Lọc/sắp xếp: giá thấp–cao, chất lượng, đánh giá, mới/cũ, trả góp, giảm giá, phù hợp nghề/tuổi/thành phố, chi phí vận hành, giá bán lại.
- So sánh tối đa 3 sản phẩm cùng loại bằng bảng ảnh + thông số.

### 1.2 Chuẩn hình ảnh bắt buộc cho từng sản phẩm

Mỗi sản phẩm trong catalog phải có tối thiểu:

| Trường | Yêu cầu |
|---|---|
| `thumbnail` | Ảnh/render riêng, tỷ lệ 4:3 hoặc 1:1, nền sạch, sản phẩm chiếm 65–85% khung |
| `gallery[]` | Ít nhất 3 góc: chính diện, 3/4, chi tiết; xe/nhà/thú cưng có thêm nội thất/môi trường sống |
| `icon` | Icon danh mục/loại riêng, không thay thế thumbnail |
| `colorVariants[]` | Mỗi màu có thumbnail/render đổi màu thật, không chỉ chấm màu |
| `model3d` | Bắt buộc với xe máy, ô tô, nhà, laptop/PC, nội thất lớn, thú cưng chính; xoay/zoom ở chi tiết |
| `altText` | Mô tả ngắn cho accessibility |
| `assetLicense` | Nguồn, tác giả, license, attribution, hash như manifest ở `shopping-assets-sources.md` |

Quy tắc hiển thị:

- Thẻ sản phẩm: **ảnh chiếm ít nhất 55% chiều cao thẻ**, tên, giá nổi bật, giá cũ nếu giảm, đánh giá sao, badge Mới/Cũ/Trả góp/Giảm giá/Khóa tuổi, 2–3 thông số chính, công dụng một dòng.
- Không dùng emoji làm hình sản phẩm. Emoji chỉ là điểm nhấn phụ nếu cần.
- Không dùng cùng một ảnh cho nhiều sản phẩm khác nhau, trừ biến thể cùng model nhưng phải đổi màu/chi tiết nhìn thấy được.
- Ảnh lỗi phải có fallback render/icon cùng loại và báo lỗi asset trong audit; không hiện ô trống, ảnh vỡ, chữ “No image”.
- Thumbnail tải lười, có skeleton cùng tỷ lệ; model 3D chỉ tải khi mở chi tiết/showroom để không treo mobile.
- Ảnh phải nhất quán ánh sáng/nền/góc máy trong cùng danh mục để catalog trông như cửa hàng thật.

### 1.3 Giá và kinh tế

- Giá gốc trong tài liệu là **VND tại thành phố trung bình năm 2026**, dùng làm mốc cân bằng; khi vào game nhân hệ số quốc gia/thành phố/lạm phát/độ khó/tình trạng mới-cũ.
- Mỗi thẻ hiện: giá mua, trả góp/tháng nếu có, chi phí vận hành ước tính, giá bán lại dự kiến sau 1 năm.
- Kiếm tiền khó: giá không được “rẻ cho vui”; mua xe/nhà/thú cưng phải tính bảo hiểm, bảo dưỡng, thức ăn, bác sĩ, phí gửi xe, điện/xăng, khấu hao.
- Sản phẩm cũ rẻ hơn nhưng có tình trạng %, lịch sử, rủi ro hỏng, chi phí sửa; ảnh cũ phải thể hiện xước/bụi/màu phai ở mức vừa phải.

---

## 2. Catalog xe máy — mục riêng

### 2.1 Cấu trúc trang Xe máy

- Ảnh bìa showroom xe máy; lọc theo: xe số, tay ga, côn tay, mô tô, xe điện, xe ga cao cấp, xe địa hình, xe cũ.
- Lọc dung tích, giá, mức tiêu hao, ABS, cốp, phù hợp đi học/đi làm/shipper/du lịch.
- Thẻ xe: ảnh 3/4, tên hư cấu, giá, dung tích/motor, tiêu hao, cốp, ABS, đánh giá.
- Chi tiết: gallery màu, model 3D xoay, thông số đầy đủ, chi phí xăng/điện + bảo dưỡng/năm, điều kiện bằng lái/tuổi, biển số/đăng ký/bảo hiểm, lái thử bằng interaction câu hỏi-đáp án.
- Hành động: mua thẳng/trả góp, bán lại, tặng, cho mượn, cho thuê, cầm cố, sửa, độ xe, bảo dưỡng, mua bảo hiểm.

### 2.2 Danh sách tối thiểu 24 mẫu xe máy

Tên dưới đây là **tên hư cấu tương đương**, không dùng thương hiệu/logo thật.

| Mã | Loại | Mẫu hư cấu | Giá gốc VND | Thông số chính | Công dụng gameplay |
|---|---|---|---:|---|---|
| MB-01 | Xe số 110 | WaveLite 110 | 19–24 tr | 110cc, 1,7L/100km, cốp nhỏ | Đi học/đi làm rẻ, bền |
| MB-02 | Xe số 125 | CityCub 125 | 25–32 tr | 125cc, 1,9L/100km, phanh đĩa | Đi làm hằng ngày |
| MB-03 | Tay ga 125 | MetroGo 125 | 32–42 tr | CVT, cốp 18L, khóa thông minh | Đô thị, chở đồ nhẹ |
| MB-04 | Tay ga 150 | MetroGo 150 | 48–62 tr | 150cc, ABS trước, cốp 25L | Đi làm xa, du lịch ngắn |
| MB-05 | Tay ga cao cấp | Velora 160 | 72–95 tr | 160cc, ABS 2 kênh, màn hình TFT | Danh tiếng, tiện nghi |
| MB-06 | Côn tay 150 | StreetFox 150 | 46–58 tr | 150cc, 6 số, côn tay | Thể thao, kỹ năng lái |
| MB-07 | Côn tay 155 | StreetFox R155 | 62–78 tr | 155cc, VVA mô phỏng, ABS | Đua/creator xe |
| MB-08 | Mô tô naked 300 | NakedWolf 300 | 105–135 tr | 300cc, 35hp, ABS | Phượt, danh tiếng |
| MB-09 | Mô tô sport 400 | ApexR 400 | 145–185 tr | 400cc, 45hp, fairing | Đua xe, rủi ro cao |
| MB-10 | Cruiser 500 | HighwayCat 500 | 165–220 tr | 500cc, mô-men lớn, yên thấp | Du lịch đường dài |
| MB-11 | Adventure 500 | TrailBear 500 | 175–240 tr | Gầm cao, thùng đồ, ABS địa hình | Phượt/địa hình |
| MB-12 | Xe điện phổ thông | E-Scoot Lite | 18–28 tr | 60–80km/lần sạc, pin tháo rời | Đi học, tiết kiệm |
| MB-13 | Xe điện tầm trung | E-Scoot City | 32–48 tr | 100–130km, sạc nhanh | Đi làm đô thị |
| MB-14 | Xe điện cao cấp | E-Velora X | 65–95 tr | 160km, ABS, màn hình lớn | Công nghệ/danh tiếng |
| MB-15 | Xe đạp điện | PedalVolt | 9–16 tr | 40–60km, trợ lực | Học sinh, gần nhà |
| MB-16 | Xe ba bánh chở hàng | CargoTrike 200 | 35–55 tr | Thùng 300kg, số lùi | Bán hàng/chở đồ |
| MB-17 | Xe shipper chuyên dụng | DeliverPro 125 | 28–38 tr | Giá đỡ thùng, cốp lớn, bền | Shipper/giao hàng |
| MB-18 | Xe ga mini | PocketRide 110 | 26–36 tr | Nhỏ gọn, yên thấp | Người mới lái |
| MB-19 | Xe cổ điển | RetroBee 125 | 38–55 tr | Phong cách retro, yên da | Thời trang/chụp ảnh |
| MB-20 | Xe địa hình 150 | DirtFox 150 | 55–75 tr | Lốp gai, phuộc dài | Off-road/thể thao |
| MB-21 | Xe tay ga cũ | MetroGo cũ 2019 | 14–22 tr | Tình trạng 65–85%, km cao | Ngân sách thấp, rủi ro sửa |
| MB-22 | Xe số cũ | CityCub cũ 2017 | 8–14 tr | Tình trạng 55–80% | Khởi đầu nghèo |
| MB-23 | Mô tô cũ | NakedWolf cũ | 55–85 tr | Tình trạng 60–85%, bảo dưỡng đắt | Đam mê giá rẻ |
| MB-24 | Xe điện cũ | E-Scoot cũ | 10–20 tr | Pin chai theo %, thay pin đắt | Tiết kiệm nhưng rủi ro pin |

Biến thể màu tối thiểu mỗi mẫu: đen, trắng, đỏ, xanh, xám; mẫu cao cấp thêm vàng/ bạc/2 tông. Mỗi màu có thumbnail riêng.

Thông số chi tiết bắt buộc: năm, dung tích/motor, công suất, mô-men, hộp số, phanh/ABS, tiêu hao/tầm hoạt động, bình xăng/pin, cốp, chiều cao yên, trọng lượng, lốp, đèn, khóa, bảo hành, chi phí bảo dưỡng, giá bán lại.

---

## 3. Catalog ô tô — mục riêng

### 3.1 Cấu trúc trang Ô tô

- Ảnh bìa showroom; lọc hatchback, sedan, SUV, MPV, pickup, xe điện, hybrid, xe sang, xe thể thao, xe cũ.
- Lọc số ghế, giá, nhiên liệu/pin, hộp số, an toàn, phù hợp gia đình/kinh doanh/du lịch/danh tiếng.
- Chi tiết: gallery ngoại thất/nội thất/cốp/màn hình, model 3D xoay, thông số, chi phí xăng/điện + bảo hiểm + đăng kiểm + bảo dưỡng/năm, điều kiện bằng lái, chỗ đậu, vay/trả góp.
- Hành động: mua/bán/tặng/cho mượn/cho thuê/cầm cố/sửa/độ/bảo hiểm; lái thử, chở gia đình, chạy dịch vụ nếu đủ điều kiện.

### 3.2 Danh sách tối thiểu 24 mẫu ô tô

| Mã | Loại | Mẫu hư cấu | Giá gốc VND | Thông số chính | Công dụng gameplay |
|---|---|---|---:|---|---|
| CAR-01 | Hatchback A | PicoCity | 380–480 tr | 5 chỗ, 1.2L, 5,5L/100km | Xe đầu tiên đô thị |
| CAR-02 | Sedan B | SedanLite | 480–620 tr | 5 chỗ, CVT, cốp lớn | Gia đình nhỏ |
| CAR-03 | Sedan C | ComfortLine | 720–950 tr | 2.0L, ADAS cơ bản | Đi làm/danh tiếng |
| CAR-04 | SUV B | UrbanTrail | 620–820 tr | Gầm cao, 5 chỗ | Gia đình/du lịch |
| CAR-05 | SUV C | FamilyTrail | 850 tr–1,15 tỷ | 5–7 chỗ, AWD tùy chọn | Gia đình đông |
| CAR-06 | SUV D | GrandTrail | 1,25–1,8 tỷ | 7 chỗ, nội thất da | Khá giả/danh tiếng |
| CAR-07 | MPV 7 chỗ | VanFamily | 650–900 tr | 7 chỗ, cửa trượt | Gia đình/dịch vụ |
| CAR-08 | Pickup | WorkTruck | 650–950 tr | Thùng hàng, 4x4 tùy chọn | Kinh doanh/địa hình |
| CAR-09 | Xe điện mini | E-Pico | 280–380 tr | 180–220km, sạc tại nhà | Đô thị tiết kiệm |
| CAR-10 | Xe điện B | E-City | 550–750 tr | 320–400km, sạc nhanh | Đi làm công nghệ |
| CAR-11 | Xe điện SUV | E-Trail | 850 tr–1,25 tỷ | 450km, ADAS | Gia đình/xanh |
| CAR-12 | Hybrid sedan | EcoSedan H | 780–1,05 tỷ | 3,8L/100km | Tiết kiệm xăng |
| CAR-13 | Hybrid SUV | EcoTrail H | 980 tr–1,35 tỷ | 7 chỗ, AWD điện | Gia đình tiết kiệm |
| CAR-14 | Xe sang sedan | Velora Executive | 1,8–2,8 tỷ | Da thật, massage, ADAS | Doanh nhân/danh tiếng |
| CAR-15 | Xe sang SUV | Velora Grand | 2,4–3,8 tỷ | 7 chỗ, treo khí | Gia đình giàu |
| CAR-16 | Coupe thể thao | Apex Coupe | 1,6–2,6 tỷ | 300hp, RWD | Đam mê/đua |
| CAR-17 | Roadster | Apex Roadster | 2,2–3,5 tỷ | Mui trần, 350hp | Xa xỉ/hẹn hò |
| CAR-18 | Siêu xe | Apex Hyper | 8–18 tỷ | 650hp+, carbon | Siêu giàu/scandal |
| CAR-19 | Xe dịch vụ | TaxiPro | 450–600 tr | Bền, tiết kiệm, cốp lớn | Chạy dịch vụ |
| CAR-20 | Xe van chở hàng | CargoVan | 550–800 tr | Tải 800kg | Kinh doanh/logistics |
| CAR-21 | Xe cũ phổ thông | SedanLite cũ | 220–380 tr | Tình trạng 60–85% | Ngân sách thấp |
| CAR-22 | SUV cũ | UrbanTrail cũ | 320–550 tr | Km cao, sửa đắt hơn | Gia đình tiết kiệm |
| CAR-23 | Xe điện cũ | E-City cũ | 300–500 tr | Pin chai %, thay pin đắt | Công nghệ giá rẻ |
| CAR-24 | Xe cổ sưu tầm | RetroClassic 1970 | 900 tr–3 tỷ | Hiếm, bảo dưỡng khó | Sưu tầm/danh tiếng |

Thông số chi tiết: năm, động cơ/motor, công suất/mô-men, hộp số/dẫn động, nhiên liệu/pin/tầm hoạt động, số ghế/cốp, an toàn/ADAS, màn hình/âm thanh, bảo hành, bảo hiểm/đăng kiểm, chi phí sở hữu/năm, giá bán lại.

---

## 4. Catalog thú cưng — mục riêng

### 4.1 Nguyên tắc

- Thú cưng không phải “món đồ vô tri”: mỗi con là character có tên, tuổi, giới tính, tính cách, sức khỏe, nhu cầu, ký ức với chủ, avatar/model nhất quán trong nhà/điện thoại/timeline.
- Mua/nhận nuôi có kiểm tra nhà ở, thời gian chăm, tiền dự phòng, dị ứng/thành viên gia đình, luật địa phương; nhận nuôi từ trạm cứu hộ rẻ hơn mua giống thuần.
- Chi phí thật: thức ăn, cát/vệ sinh, đồ chơi, tiêm phòng, khám, triệt sản, gửi chăm khi du lịch, bảo hiểm thú cưng.
- Hành động: cho ăn, chơi, dắt đi dạo, tắm/chải lông, huấn luyện, khám bác sĩ thú y, chụp ảnh đăng mạng xã hội, tặng/cho người thân nhận nuôi, bán lại chỉ khi hợp lệ và có hệ quả tình cảm; bỏ rơi/ngược đãi bị phạt/giảm đạo đức.
- Thú cưng già/bệnh/mất theo tuổi thọ loài; có tang lễ/tưởng niệm/callback, không biến mất im lặng.

### 4.2 Danh sách tối thiểu 36 thú cưng

| Nhóm | Mẫu/giống hư cấu hoặc mô tả | Giá nhận nuôi/mua gốc VND | Chi phí/tháng | Tính cách/nhu cầu |
|---|---|---:|---:|---|
| Chó nhỏ | Poodle mini | 6–15 tr | 0,8–1,8 tr | Thông minh, cần chải lông |
| Chó nhỏ | Corgi | 10–25 tr | 1–2,2 tr | Vui vẻ, dễ béo |
| Chó nhỏ | Shiba | 12–30 tr | 1–2 tr | Độc lập, rụng lông |
| Chó trung | Golden | 8–20 tr | 1,5–3 tr | Thân thiện, cần vận động |
| Chó trung | Labrador | 8–18 tr | 1,5–3 tr | Ham ăn, bơi giỏi |
| Chó trung | Border Collie | 10–25 tr | 1,2–2,5 tr | Rất thông minh, cần việc |
| Chó lớn | Husky | 10–25 tr | 1,8–3,5 tr | Nhiều năng lượng, hú |
| Chó lớn | German Shepherd | 12–35 tr | 1,8–3,5 tr | Bảo vệ, huấn luyện |
| Chó cứu hộ | Chó lai trạm cứu hộ | 0,3–2 tr | 0,8–2 tr | Biết ơn, lịch sử riêng |
| Mèo | Mèo ta | 0,2–1,5 tr | 0,5–1,2 tr | Độc lập, bắt chuột |
| Mèo | British Shorthair | 6–18 tr | 0,8–1,8 tr | Điềm tĩnh, dễ béo |
| Mèo | Scottish Fold | 8–22 tr | 0,8–2 tr | Hiền, cần khám khớp |
| Mèo | Maine Coon | 15–40 tr | 1,2–2,5 tr | Lớn, thân thiện |
| Mèo | Siamese | 5–15 tr | 0,7–1,6 tr | Nói nhiều, quấn chủ |
| Mèo | Mèo không lông | 12–35 tr | 1–2,2 tr | Cần giữ ấm/tắm da |
| Mèo cứu hộ | Mèo trạm cứu hộ | 0,2–1 tr | 0,5–1,2 tr | Tính cách random |
| Chim | Vẹt Budgerigar | 0,3–1,5 tr | 0,2–0,6 tr | Hót, học tiếng |
| Chim | Cockatiel | 1,5–5 tr | 0,3–0,8 tr | Thân thiện, mào đẹp |
| Chim | Lovebird đôi | 1–4 tr | 0,3–0,7 tr | Quấn nhau, kêu |
| Chim | Vẹt xám | 25–70 tr | 1–3 tr | Thông minh, sống lâu |
| Cá | Cá beta | 0,05–0,5 tr | 0,1–0,4 tr | Bể nhỏ, màu đẹp |
| Cá | Cá vàng | 0,05–1 tr | 0,2–0,8 tr | Cần lọc nước |
| Cá | Cá koi mini | 0,5–5 tr | 0,5–2 tr | Hồ/bể lớn, may mắn |
| Cá | Cá cảnh nhiệt đới đàn | 0,3–3 tr | 0,4–1,5 tr | Bể cộng đồng |
| Hamster | Hamster Syrian | 0,1–0,6 tr | 0,15–0,5 tr | Đêm hoạt động |
| Hamster | Hamster Roborovski | 0,15–0,8 tr | 0,15–0,5 tr | Nhỏ, nhanh |
| Thỏ | Thỏ Holland Lop | 0,8–3,5 tr | 0,4–1 tr | Tai cụp, cần cỏ khô |
| Thỏ | Thỏ Rex | 0,6–2,5 tr | 0,4–1 tr | Lông mịn |
| Rùa | Rùa tai đỏ | 0,1–0,8 tr | 0,2–0,7 tr | Cần bể/đèn UV |
| Rùa | Rùa cạn mini | 1,5–8 tr | 0,4–1,2 tr | Sống lâu, chậm |
| Bò sát | Gecko | 0,8–4 tr | 0,3–0,9 tr | Ăn côn trùng |
| Bò sát | Rắn cảnh hiền | 1,5–10 tr | 0,4–1,2 tr | Luật/khóa nơi ở |
| Thú nhỏ | Guinea pig | 0,4–1,8 tr | 0,3–0,9 tr | Kêu, sống cặp |
| Thú nhỏ | Chinchilla | 3–12 tr | 0,6–1,5 tr | Tắm cát, lông dày |
| Thú nhỏ | Nhím kiểng | 0,8–3 tr | 0,3–0,9 tr | Đêm, gai |
| Ngựa | Ngựa cưỡi | 80–300 tr | 8–25 tr | Cần chuồng/trang trại, xa xỉ |

Mỗi thú cưng có gallery: chân dung, toàn thân, đang chơi/ăn/ngủ, môi trường sống; biến thể màu lông/mắt; model/avatar trong nhà. Đồ đi kèm bán riêng: chuồng/lồng/bể, thức ăn, cát, đồ chơi, dây dắt, giường, máy lọc nước, đèn UV, bảo hiểm, dịch vụ grooming/bác sĩ.

---

## 5. Catalog mọi danh mục khác

Tổng catalog mục tiêu: **ít nhất 320 sản phẩm** ở bản giàu hình ảnh, trong đó xe máy 24, ô tô 24, thú cưng 36, còn lại tối thiểu 236 món. Mỗi danh mục có ảnh bìa riêng và ít nhất 16 món.

| Danh mục | Tối thiểu | Ví dụ sản phẩm có ảnh riêng | Giá gốc tham chiếu |
|---|---:|---|---:|
| Thời trang nữ | 24 | váy hoa, váy dạ hội, áo khoác dài, blazer, jeans, giày cao gót, túi xách, kính | 0,2–30 tr |
| Thời trang nam | 24 | áo da cropped, thun trắng, cargo, suit, sơ mi, sneaker chunky, đồng hồ, balo | 0,2–35 tr |
| Trang sức/đồng hồ | 20 | nhẫn bạc/vàng/kim cương, dây chuyền, vòng, đồng hồ cơ/thông minh | 0,5–500 tr |
| Điện thoại/tablet | 16 | điện thoại phổ thông/trung/cao cấp/gập, tablet học/vẽ | 2–45 tr |
| Laptop/PC | 20 | laptop văn phòng/gaming/creator, PC gaming/AI, màn hình, bàn phím, chuột | 8–120 tr |
| Camera/creator | 16 | máy ảnh, lens, gimbal, đèn, micro, tripod, phông nền | 1–90 tr |
| Nội thất phòng khách | 20 | sofa, bàn trà, TV, kệ, thảm, đèn, tranh, cây | 0,5–80 tr |
| Nội thất phòng ngủ | 16 | giường, nệm, tủ, bàn trang điểm, đèn ngủ | 1–70 tr |
| Bếp/điện máy | 20 | tủ lạnh, bếp, lò, máy pha cà phê, máy giặt, điều hòa, robot hút bụi | 1–60 tr |
| Smart Items | 16 | nệm thông minh, đèn mood, máy lọc không khí, loa, khóa thông minh | 0,8–40 tr |
| Công cụ/thiết bị | 16 | bộ đồ nghề, khoan, thang, máy rửa xe, thiết bị sửa nhà | 0,3–25 tr |
| Gym/thể thao | 20 | dumbbell, rack, treadmill, xe đạp, vợt, giày chạy, đồ bơi | 0,3–80 tr |
| Nhạc cụ/giải trí | 16 | guitar, piano điện, violin, trống điện, console, board game | 0,5–120 tr |
| Nhà/bất động sản | 20 | phòng trọ, căn hộ, nhà phố, biệt thự, penthouse, đất, shophouse | thuê/mua theo thành phố |
| Quà tặng/hoa | 24 | hoa, chocolate, gấu bông, nước hoa, sách, vé concert, kỳ nghỉ | 0,1–50 tr |
| Học tập/kỹ năng | 16 | khóa học, sách, chứng chỉ, gia sư, nhạc/võ/ngoại ngữ | 0,3–80 tr |
| Sức khỏe/làm đẹp | 16 | bảo hiểm, khám tổng quát, spa, skincare, salon, nha khoa | 0,3–60 tr |
| Dịch vụ đời sống | 16 | vệ sinh nhà, sửa chữa, luật sư, kế toán, chuyển nhà, bảo mẫu | 0,2–50 tr |
| Du lịch/trải nghiệm | 16 | vé máy bay/tàu, khách sạn, tour, cắm trại, lặn, trượt tuyết | 0,5–150 tr |
| Đồ trẻ em/gia đình | 16 | nôi, xe đẩy, ghế ăn, đồ chơi, sách thiếu nhi, máy hút sữa | 0,2–30 tr |

Mỗi sản phẩm vẫn phải có: thumbnail riêng, gallery, màu/biến thể, giá, thông số, công dụng, chi phí vận hành, khấu hao, điều kiện mở, mua/bán/tặng nếu là hiện vật; dịch vụ có ảnh bối cảnh, thời hạn, lịch hẹn, hiệu quả.

---

## 6. Audit visual toàn game — giảm thiếu hình ảnh/toàn chữ

### 6.1 Nguyên tắc audit

Chấm từng màn hình theo 5 tiêu chí, mỗi tiêu chí 0–2 điểm:

1. **Ảnh chính**: có nhân vật/scene/sản phẩm/địa điểm nhìn thấy ngay.
2. **Ảnh phụ/icon**: card/list có thumbnail/icon riêng, không toàn chữ.
3. **Avatar NPC**: mọi NPC nhắc tên đều có avatar/model nhất quán.
4. **Bối cảnh**: nền/scene đúng nơi, giờ, thời tiết, mức sống.
5. **Phản hồi hình ảnh**: chọn hành động thấy biểu cảm/animation/thay đổi tiền/chỉ số bằng icon/màu.

Màn hình dưới **7/10** là lỗi visual P1; dưới **5/10** là P0 phải sửa trước khi coi là hoàn thành.

### 6.2 Bảng audit bắt buộc

| Màn hình | Hình ảnh bắt buộc | Lỗi toàn chữ cần tránh | Chuẩn đạt |
|---|---|---|---|
| Tạo nhân vật | Model 3D lớn, preset có ảnh, tóc/trang phục thumbnail | Slider dài không preview | Thấy mặt/toàn thân đổi ngay |
| Cuộc sống/Diorama | Nhân vật, phòng, nội thất, NPC, mood lighting | Chỉ thanh chỉ số | Scene sống, smart items bấm được |
| Storylet/đối thoại | Avatar/model NPC, bối cảnh, biểu cảm, đáp án có icon | Hộp chữ dài | Câu hỏi + 3–5 đáp án nhìn rõ |
| Điện thoại | Home Screen app icon, widget, thông báo avatar | Danh sách menu chữ | Giống điện thoại thật |
| Tin nhắn/danh bạ | Avatar từng NPC, badge, ảnh gửi kèm | Tên + chữ | Nhận diện người ngay |
| Khám phá | Ảnh bìa từng địa điểm, Nhà của tôi nổi bật | Danh sách địa điểm chữ | Lưới ảnh địa điểm |
| Địa điểm/scene | Scene đúng gym/trường/công ty/công viên, hotspot icon | Nền chung chung | Nhìn biết đang ở đâu |
| Bản đồ | Globe, marker, cờ, ảnh thành phố | Danh sách tỉnh/thành chữ | Breadcrumb + thẻ ảnh |
| Quan hệ/gia đình | Avatar/model, giai đoạn quan hệ icon, ảnh kỷ niệm | Bảng chỉ số | Thấy người và lịch sử |
| Gia phả | Ảnh/avatar từng người, cây có màu thế hệ | Cây tên chữ | Bấm người mở hồ sơ ảnh |
| Nghề nghiệp | Logo hư cấu công ty, ảnh văn phòng, avatar nhân viên/level | Danh sách việc chữ | Thấy công ty/người/KPI |
| Shopping | Ảnh sản phẩm lớn, giá, màu, badge | Catalog chữ/icon chung | Như sàn thương mại điện tử |
| Tài sản/inventory | Ảnh từng món, tình trạng, vị trí nhà/garage | Danh sách tài sản chữ | Thấy món mình sở hữu |
| Nhà ở | Mặt tiền, dollhouse, floor plan, nội thất từng phòng | Thông số nhà chữ | Tour nhà bằng hình |
| Tài chính/đầu tư | Biểu đồ, icon ngành, ảnh công ty hư cấu | Bảng số khô | Biểu đồ + tin tức có ảnh |
| Bệnh viện/sức khỏe | Scene bệnh viện, bác sĩ/y tá avatar, icon bệnh/thuốc | Danh sách bệnh chữ | Thấy người khám và phác đồ |
| Timeline/Life Recap | Ảnh snapshot, avatar NPC, icon mốc, biểu đồ | Nhật ký chữ dài | Cuộn xem đời bằng hình |
| Profile | Ảnh/model nhân vật, giấy tờ dạng thẻ, thành tựu icon | Hồ sơ chữ | Thẻ nhân vật trực quan |
| Save/revert | Thumbnail đời, tuổi/tiền/địa điểm, ảnh checkpoint | Danh sách slot chữ | Nhận diện nhánh ngay |

### 6.3 Chỉ số bao phủ hình ảnh

Builder phải báo số liệu thật sau build:

- `productImageCoverage`: % sản phẩm có thumbnail riêng. Mục tiêu **100%**.
- `productGalleryCoverage`: % sản phẩm có ≥3 ảnh/gallery. Mục tiêu **≥90%**, xe/ô tô/thú cưng/nhà **100%**.
- `colorVariantImageCoverage`: % biến thể màu có ảnh đổi màu. Mục tiêu **100%** với xe/thời trang/nội thất.
- `npcAvatarCoverage`: % NPC có tên có avatar/model. Mục tiêu **100%**.
- `locationCoverCoverage`: % địa điểm có ảnh bìa/scene riêng. Mục tiêu **100%**.
- `textOnlyCardRate`: % card/list chỉ có chữ. Mục tiêu **<5%**, riêng Shopping **0%**.
- `brokenImageRate`: % ảnh lỗi/placeholder. Mục tiêu **0%** trong bản nghiệm thu.
- Thời gian mở Shopping/Khám phá lần đầu và sau reload; thumbnail không mount model 3D hàng loạt.

### 6.4 Ưu tiên sửa visual

- **P0**: Shopping, Khám phá, Điện thoại/thông báo, Quan hệ/danh bạ, Nghề nghiệp, Tài sản — đây là nơi user thấy thiếu hình nhất.
- **P1**: Timeline/Life Recap, Profile/giấy tờ, Bệnh viện, Bản đồ thẻ thành phố, Save/revert.
- **P2**: Credits/license, cài đặt, trợ giúp — vẫn cần icon/minh họa nhưng không cần ảnh lớn.

---

## 7. Nguồn asset và pipeline hình ảnh

### 7.1 Nguồn ưu tiên

| Nguồn | Dùng cho | License cần ghi |
|---|---|---|
| Kenney | Xe, nội thất, props, food, city, cube pets, icon/UI | CC0; credit tự nguyện |
| KayKit | Nội thất, nhà hàng, city, props | CC0 theo pack |
| Quaternius | Xe, động vật, props, nhân vật nền | CC0 hoặc QAL theo pack; QAL không redistribute standalone |
| Poly Haven | Props/nội thất realistic, texture PBR, HDRI | CC0; tối ưu model/texture |
| ambientCG | Texture da/vải/gỗ/kim loại/đá | CC0 |
| Lucide/Tabler | Icon UI/danh mục/hành động | ISC/MIT; giữ notice |
| Game-icons.net | Icon quà/trang sức/công cụ | CC BY theo tác giả |
| Openverse/OpenGameArt/Sketchfab | Ảnh/model đặc thù | Chỉ từng item CC0/CC BY, lưu attribution/hash |

Không dùng ảnh sản phẩm thương hiệu thật, logo xe/điện thoại, ảnh thú cưng có watermark, model Sketchfab Standard/Editorial/NC/ND. Tên sản phẩm dùng hư cấu tương đương.

### 7.2 Pipeline thumbnail/render

1. Chọn model/ảnh license rõ → ghi manifest.
2. Chuẩn hóa scale, hướng, nền, ánh sáng, camera 3/4.
3. Render thumbnail 512×384 hoặc 512×512 WebP; gallery 1024px; model GLB nén Draco/Meshopt, texture 1K–2K KTX2 nếu pipeline hỗ trợ.
4. Biến thể màu render lại từ material, không tô màu bằng CSS lên ảnh cũ.
5. Thú cưng render chân dung + toàn thân + môi trường; xe render ngoại thất + nội thất/chi tiết; nhà render mặt tiền + dollhouse + floor plan.
6. Kiểm tra ảnh không méo, không cắt mất sản phẩm, không nền đen/trắng chói, không chữ/logo lạ.
7. Đóng gói lazy-load theo danh mục; trang chủ Shopping chỉ tải thumbnail, chi tiết mới tải gallery/model.

### 7.3 Ngân sách hiệu năng

- Thumbnail WebP mục tiêu ≤60KB/món; gallery ≤180KB/ảnh; icon SVG.
- Model chi tiết xe/ô tô/thú cưng/nhà mục tiêu ≤3MB sau nén; nội thất/điện tử ≤1,5MB.
- Catalog cuộn ảo/virtualized khi >60 món; không mount >1 model 3D cùng lúc trong lưới.
- Mobile 390px: lưới 2 cột Shopping, ảnh 4:3, giá không tràn, nút bấm ≥44px.

---

## 8. Luồng mua/bán/tặng giàu hình ảnh

### 8.1 Mua

Thẻ ảnh → chi tiết gallery/model → chọn màu/biến thể bằng ảnh → mua thẳng/trả góp → xác nhận tổng chi phí → giao hàng/nhận tại showroom/trạm thú cưng → inventory có ảnh → đặt vào nhà/garage/chuồng → timeline có ảnh món.

### 8.2 Bán

Inventory ảnh → định giá theo tình trạng → chọn bán cửa hàng/rao NPC/bán bạn bè người thân → NPC xem ảnh/thương lượng bằng câu hỏi-đáp án → nhận tiền → lịch sử bán có ảnh và lãi/lỗ.

### 8.3 Tặng

Chọn người nhận có avatar → chọn món/quà có ảnh → thiệp/lời nhắn → NPC phản ứng biểu cảm → món vào inventory/nhà NPC → ký ức/callback. Quà đúng sở thích hiệu quả hơn quà đắt sai gu; tặng xe/thú cưng/nhẫn có storylet riêng và kiểm tra điều kiện chăm sóc/giấy tờ.

---

## 9. Acceptance tests screenshot

Mỗi test phải có screenshot desktop 1440×900 và mobile 390×844, trừ khi ghi khác. Screenshot phải thấy ảnh thật, không chỉ báo cáo code.

- `VIS-SHOP-01`: Mở Shopping thấy mục riêng, banner, danh mục có ảnh bìa, flash sale có ảnh + giá; không danh sách toàn chữ.
- `VIS-SHOP-02`: Trang Xe máy hiện ≥24 mẫu, mỗi thẻ có ảnh riêng, giá, dung tích/motor, tiêu hao; lọc tay ga/xe điện/cũ hoạt động.
- `VIS-SHOP-03`: Chi tiết 1 xe máy có gallery ≥3 ảnh, đổi màu thấy ảnh đổi, model 3D xoay/zoom, thông số/công dụng/chi phí.
- `VIS-SHOP-04`: Trang Ô tô hiện ≥24 mẫu, mỗi thẻ có ảnh riêng, giá, số ghế, nhiên liệu/pin; lọc SUV/xe điện/cũ hoạt động.
- `VIS-SHOP-05`: Chi tiết 1 ô tô có ngoại thất/nội thất/cốp, đổi màu, model 3D, chi phí sở hữu/năm.
- `VIS-SHOP-06`: Trang Thú cưng hiện chó/mèo/chim/cá/hamster/thỏ/rùa, mỗi thẻ có ảnh riêng, giá, chi phí/tháng, tính cách.
- `VIS-SHOP-07`: Nhận nuôi/mua 1 thú cưng, đặt tên, thấy avatar/model trong nhà và điện thoại, chi phí chăm sóc trừ đúng.
- `VIS-SHOP-08`: Mọi danh mục khác có ảnh bìa và ≥16 món; kiểm tra ngẫu nhiên 30 món không trùng ảnh/icon chung.
- `VIS-SHOP-09`: Tìm kiếm không dấu “xe may dien”, “cho corgi”, “laptop gaming” ra đúng thẻ có ảnh + giá.
- `VIS-SHOP-10`: So sánh 3 xe máy/ô tô/thú cưng bằng ảnh + thông số + chi phí sở hữu.
- `VIS-SHOP-11`: Mua 1 món vào inventory, ảnh/tình trạng/vị trí hiện đúng; bán lại và tặng NPC cập nhật tiền/quan hệ/timeline.
- `VIS-SHOP-12`: Tặng quà đúng/sai sở thích, NPC avatar/biểu cảm/phản ứng và ký ức callback hiện rõ.
- `VIS-SHOP-13`: Audit visual 19 màn hình ở mục 6.2, mỗi màn ≥7/10; Shopping/Khám phá/Điện thoại/Quan hệ ≥8/10.
- `VIS-SHOP-14`: Báo `productImageCoverage=100%`, `textOnlyCardRate Shopping=0%`, `brokenImageRate=0%` kèm cách đo.
- `VIS-SHOP-15`: Mobile Shopping lưới 2 cột, ảnh không méo/cắt, giá/nút không tràn, cuộn 100 món không treo.
- `VIS-SHOP-16`: Tải lạnh Shopping/Khám phá sau reload hiện skeleton rồi ảnh, không mount model 3D hàng loạt, không timeout.
- `VIS-SHOP-17`: Credits/license hiện nguồn asset; asset thiếu license/source/hash bị chặn build/audit.
- `VIS-SHOP-18`: Reload/revert giữ inventory, thú cưng, màu xe, lịch sử mua/bán/tặng và ảnh thumbnail đúng món.

---

## 10. Thứ tự triển khai đề xuất

1. **Đợt 1 — hết cảm giác toàn chữ**: Shopping mục riêng, ảnh bìa danh mục, thumbnail 100% sản phẩm hiện có, xe máy/ô tô/thú cưng đủ catalog tối thiểu, Khám phá/Điện thoại/Quan hệ có ảnh/avatar.
2. **Đợt 2 — sâu và đẹp**: gallery/model 3D xe/ô tô/thú cưng/nhà/điện tử, biến thể màu render thật, so sánh, tặng/bán có NPC phản ứng, audit visual 19 màn hình.
3. **Đợt 3 — mở rộng**: catalog 320+ món, seasonal/flash sale/livestream bán hàng, đồ cũ NPC rao bán, thú cưng sinh sản/nhận nuôi đặc biệt, nhà/xe độ theo phong cách.

Tiêu chí nghiệm thu cuối: mở game lên phải thấy **người, nơi chốn, sản phẩm, thú cưng và câu chuyện bằng hình ảnh** trước khi đọc chữ; Shopping nhìn như cửa hàng thật trong Life Simulator/BitLife/The Sims, không như bảng danh sách.
