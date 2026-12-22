# QA cuối — Shopping & Avatar 2D game “Một Đời”

> Phạm vi: chuẩn bị kiểm tra chất lượng sau khi builder hoàn tất. Tài liệu này **không sửa artifact** và không tự tuyên bố tính năng đã đạt. Mọi kết luận “đạt” phải dựa trên bản build thật, dữ liệu thật, screenshot và thao tác UI thật.
>
> Chuẩn user đã chốt:
>
> - Shopping phân loại cụ thể; **mỗi loại chính 30–60 mẫu**; chi tiết theo nguồn thực tế; có ảnh/render, giá và thông số.
> - Avatar 2D **500+ hình**, nam/nữ, từ **0 đến 100+ tuổi**, đẹp, sắc nét, xinh đẹp, sành điệu; seed/gene ổn định.
> - Tạo hình 3D nằm trong Option bật/tắt để làm sau; avatar 2D là mặc định hiện tại. Hình ảnh sản phẩm Shopping giữ nguyên hướng tạo hình riêng, không thay bằng avatar.

---

## 1. Baseline dữ liệu/asset đã đối chiếu khi lập QA

### 1.1 Shopping — catalog chi tiết hiện có

| Nguồn chuẩn hóa | Số mẫu | Loại chính và số lượng |
|---|---:|---|
| `shopping-detail-vehicles.json` | 120 | Xe máy 60; ô tô 60 |
| `shopping-detail-electronics-fashion.json` | 357 | Laptop/PC 60; smartphone 60; tablet 36; máy ảnh 36; trang phục 34; giày 30; túi/balo/vali 30; trang sức 30; đồng hồ 41 |
| `shopping-detail-home-pets.json` | 236 | Thú cưng 60; nội thất 30; smart home & điện máy 56; công cụ 30; nhạc cụ 30; gym tại nhà 30 |
| **Tổng baseline** | **713** | **17 loại chính**, mỗi loại đang nằm trong khoảng **30–60** |

Các file nguồn:

- `maintainer-local source`
- `maintainer-local source`
- `maintainer-local source`
- Chuẩn hình ảnh: `maintainer-local source`
- Chuẩn nguồn/license: `maintainer-local source`

**Lưu ý nghiệm thu:** 713 là số mẫu trong catalog chuẩn hóa, chưa tự động chứng minh game đã hiển thị đủ 713, không trùng ID, không thiếu ảnh hoặc mua/bán được. QA phải đếm lại từ dữ liệu runtime/UI sau build.

### 1.2 Avatar — asset hiện có và giới hạn phải kiểm tra

| Bộ asset | Bằng chứng hiện có | Giới hạn/rủi ro QA |
|---|---|---|
| `character-asset/avatar-2d-500/` | 576 seed duy nhất; 576 full-body PNG, 576 SVG layered, 576 portrait; manifest/metrics/contact sheet | README ghi rõ là **flat-vector khung/sườn**, chưa đạt semi-realistic/painted như ảnh mẫu; PNG chưa nền trong suốt; SVG không pixel-identical với PNG |
| `character-asset/avatar-2d-v2/` | README mô tả mục tiêu 576 full-body + 576 portrait painted fashion | Tại thời điểm lập QA chỉ thấy khoảng 276 full-body và 275 portrait trong thư mục, chưa thấy `manifest.json`/`metrics.json` của v2; phải đếm lại sau khi quá trình sinh asset kết thúc |
| `character-asset/avatar-2d-age-0-100/` | Identity mẫu nam châu Á tóc two-block/áo da/cargo; mapping 0, 1, 3, 6, 10, 14, 18, 25, 35, 45, 55, 65, 75, 85, 95, 100+; full-body/portrait một số mốc | `INTEGRATION.md` ghi mốc 0–14 còn procedural và cần paint-over/image-gen để cùng chất lượng; chưa thấy `manifest.json` tại thời điểm lập QA |
| `character-asset/avatar-2d-500-plus/` | Các character sheet nam/nữ/trẻ/trung niên–cao tuổi và source sheet | Sheet mẫu chưa tự động thành 500+ avatar tách riêng, có seed/gene/manifest và dùng được trong game |

**Kết luận QA:** không được cộng dồn v1 + v2 + sheet mẫu để tuyên bố “500+ hình đẹp” nếu chúng trùng seed, chưa tách file, chưa có manifest hoặc chất lượng không đồng nhất. Chỉ tính hình **dùng được trong game**, truy xuất được bằng seed/identity và đạt rubric thị giác ở mục 6.

---

## 2. Nguyên tắc pass/fail

### 2.1 Mức độ lỗi

| Mức | Định nghĩa | Quyết định |
|---|---|---|
| **P0 — chặn phát hành** | Mất save/seed, avatar đổi người, trẻ em bị styling người lớn, sản phẩm sai loại/giá âm, mua trừ tiền nhưng không nhận đồ, crash, ảnh vỡ hàng loạt, vi phạm license/likeness | Không đạt |
| **P1 — lỗi lớn** | Loại ngoài 30–60, thiếu ảnh/giá/thông số/nguồn, avatar mờ/xấu rõ, phân loại khó tìm, lọc/tìm kiếm sai, reload mất trạng thái | Không đạt cho đến khi sửa |
| **P2 — lỗi vừa** | Một số ảnh chưa nhất quán, mô tả ngắn, badge/thứ tự chưa tối ưu, hiệu năng chậm nhưng dùng được | Có thể đạt có điều kiện nếu ghi rõ |
| **P3 — trau chuốt** | Khoảng cách, màu nhấn, microcopy, animation phụ | Không chặn |

### 2.2 Bằng chứng bắt buộc

Mỗi vòng QA phải nộp:

1. Phiên bản build/thời điểm kiểm tra, viewport desktop và mobile.
2. Bảng đếm Shopping theo loại lấy từ runtime/UI, không chỉ từ file catalog.
3. Báo cáo validation dữ liệu: tổng mẫu, trùng ID/tên, thiếu trường, giá bất thường, URL nguồn, ngày kiểm tra.
4. Screenshot Shopping: trang chủ/danh mục, từng nhóm loại, chi tiết sản phẩm, giỏ hàng, tài sản đã mua.
5. Bảng đếm avatar: tổng hình dùng được, nam/nữ/androgynous nếu có, nhóm tuổi, vùng/quốc gia, identity/base, seed duy nhất.
6. Contact sheet avatar ngẫu nhiên tối thiểu 72 hình và sheet tiến hóa tuổi 0→100+ của ít nhất 3 identity nam, 3 identity nữ.
7. Video hoặc chuỗi screenshot chứng minh cùng seed/gene qua tạo nhân vật, hồ sơ, danh bạ/chat, gia phả, điện thoại, reload/revert.
8. Console error, thời gian tải lạnh, dung lượng tải đầu, số request ảnh và lỗi ảnh 404.
9. Danh sách lỗi P0–P3, test ID liên quan và trạng thái sửa/kiểm tra lại.

---

## 3. QA dữ liệu Shopping

### 3.1 Phân loại và số lượng

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-SHOP-01` | Đếm sản phẩm runtime theo loại chính | Đúng 17 loại baseline hoặc taxonomy mới được ghi rõ; **mỗi loại 30–60 mẫu** |
| `QA-SHOP-02` | Tổng số mẫu | Không thấp hơn tổng baseline đã tích hợp; nếu loại bỏ mẫu phải có lý do và vẫn giữ mỗi loại ≥30 |
| `QA-SHOP-03` | Phân loại con | Mỗi sản phẩm có department/category/subcategory hợp lý; không dồn mọi thứ vào “Khác” |
| `QA-SHOP-04` | Điều hướng danh mục | Người chơi tới từng loại trong tối đa 3 thao tác từ Shopping; breadcrumb/quay lại giữ vị trí cuộn và bộ lọc |
| `QA-SHOP-05` | Tìm kiếm không dấu/có dấu | Tìm đúng hãng/dòng/model; ví dụ “air blade”, “MacBook”, “iPhone”, tên giống thú cưng |
| `QA-SHOP-06` | Lọc/sắp xếp | Lọc theo phân loại con, hãng/giống, khoảng giá, năm/phiên bản khi phù hợp; sắp xếp giá tăng/giảm, mới, phổ biến không làm mất mẫu |
| `QA-SHOP-07` | Trùng lặp | ID duy nhất 100%; không trùng cùng hãng+dòng+năm+phiên bản trừ khi khác cấu hình/màu có chủ đích |
| `QA-SHOP-08` | Mẫu biểu tượng | Có Honda Air Blade 125 đời 2018 và 2019; laptop MacBook và smartphone iPhone đúng dòng/năm trong catalog |

### 3.2 Chi tiết nguồn thực tế

Mỗi sản phẩm phải có tối thiểu:

- ID ổn định.
- Department/category/subcategory.
- Hãng hoặc giống/loài; tên dòng/model/reference thật, không tự đặt tên.
- Năm/model year/phiên bản/cấu hình hoặc chất liệu/kích thước.
- Giá cụ thể, tiền tệ, loại giá (MSRP, giá niêm yết, giá ra mắt, snapshot thị trường, giá xe cũ...), thị trường áp dụng.
- Thông số chính đủ để so sánh trong loại.
- Công dụng/mô tả ngắn đúng thực tế.
- Chi phí vận hành/chăm sóc/bảo trì nếu áp dụng.
- `source_url`, ngày nguồn nếu có và ngày kiểm tra.
- Hướng render/asset ID và license.
- Điều kiện mua/sở hữu: tuổi, bằng lái, không gian, pháp lý địa phương, thu nhập/tầng lớp nếu game áp dụng.

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-SHOP-09` | Thiếu trường bắt buộc | 0 mẫu thiếu tên, loại, giá, thông số, mô tả, nguồn hoặc ngày kiểm tra |
| `QA-SHOP-10` | Giá | Giá >0, đúng định dạng tiền tệ; không hiển thị giá snapshot như giá live; quy đổi VND ghi rõ là ước tính nếu có |
| `QA-SHOP-11` | Nguồn | URL mở được hoặc có trạng thái kiểm tra; nguồn khớp hãng/dòng/thông số/giá, không chỉ là trang chủ chung chung |
| `QA-SHOP-12` | Ngày kiểm tra | Có ngày kiểm tra; dữ liệu cũ được gắn nhãn snapshot, không tuyên bố cập nhật realtime |
| `QA-SHOP-13` | Thông số theo loại | Xe có động cơ/motor, công suất, hộp số/dẫn động, nhiên liệu/pin; điện tử có cấu hình; thời trang/trang sức có chất liệu/kích thước; thú cưng có giống, kích thước, chăm sóc, tuổi thọ/chi phí |
| `QA-SHOP-14` | Chi phí sở hữu | Xe/nội thất/smart home/thú cưng/gym có chi phí vận hành hoặc chăm sóc; giả định tính toán được ghi rõ |
| `QA-SHOP-15` | Pháp lý/điều kiện | Xe hiển thị bằng lái; thú cưng/sản phẩm nhạy cảm hiển thị cảnh báo luật/không gian; không cho mua khi chưa đủ điều kiện mà không giải thích |
| `QA-SHOP-16` | Không bịa dữ liệu | Mẫu thiếu SKU/thông số phải ghi “chưa xác minh” hoặc loại khỏi catalog; không tự suy diễn thành dữ kiện |

### 3.3 Ảnh/render sản phẩm

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-SHOP-17` | Độ phủ ảnh | **100% thẻ sản phẩm có ảnh/render riêng**; tỷ lệ thẻ chỉ có chữ = 0% |
| `QA-SHOP-18` | Ảnh vỡ | Broken image rate = 0%; có fallback không làm vỡ layout khi tải lỗi |
| `QA-SHOP-19` | Nhận diện | Ảnh/render nhận diện đúng loại, dáng, màu và đặc điểm chính của model; mục tiêu khoảng 90% nhận diện như user yêu cầu, không dùng một icon chung cho cả loại |
| `QA-SHOP-20` | Tỷ lệ thẻ | Ảnh chiếm phần nổi bật của thẻ, tối thiểu khoảng 55% diện tích thẻ theo chuẩn Shopping giàu hình ảnh |
| `QA-SHOP-21` | Chi tiết sản phẩm | Mở chi tiết thấy ảnh lớn/gallery hoặc nhiều góc/biến thể nếu có; ảnh không bị cắt mất phần quan trọng |
| `QA-SHOP-22` | Màu/biến thể | Đổi màu/biến thể thì ảnh hoặc swatch thay đổi tương ứng; không ghi màu không tồn tại |
| `QA-SHOP-23` | License | Không copy ảnh quảng cáo/logo/watermark khi không có quyền; mọi asset có nguồn, license, hash hoặc ghi rõ là render/minh họa nguyên bản |
| `QA-SHOP-24` | Sắc nét/hiệu năng | Thumbnail đủ nét trên retina, không mờ/vỡ pixel; lazy-load, kích thước ảnh hợp lý, không tải toàn bộ 713 ảnh lớn ở lần mở đầu |

---

## 4. QA gameplay Shopping

| ID | Luồng | Tiêu chí đạt |
|---|---|---|
| `QA-SHOP-25` | Xem chi tiết | Giá, thông số, công dụng, chi phí, nguồn/ngày kiểm tra và điều kiện mua hiển thị rõ; không tràn chữ |
| `QA-SHOP-26` | So sánh | So sánh tối đa 3 sản phẩm cùng loại; thông số căn hàng, khác biệt dễ thấy |
| `QA-SHOP-27` | Yêu thích/giỏ hàng | Thêm/xóa, số lượng, tổng tiền, phí/thuế/vận chuyển nếu có; reload giữ trạng thái |
| `QA-SHOP-28` | Mua đủ tiền | Trừ đúng tiền, nhận đúng sản phẩm/biến thể, vào tài sản, có lịch sử giao dịch |
| `QA-SHOP-29` | Không đủ tiền/điều kiện | Chặn rõ lý do, không trừ tiền, gợi ý vay/trả góp/kiếm tiền nếu hệ thống hỗ trợ |
| `QA-SHOP-30` | Trả góp/vay | Lãi, kỳ hạn, khoản trả, nợ và hậu quả trễ hạn minh bạch; không farm tiền vô hạn |
| `QA-SHOP-31` | Bán lại/tặng/cho thuê/cầm cố | Giá trị khấu hao/tình trạng hợp lý; người nhận NPC phản ứng và ghi nhớ; không nhân đôi tài sản |
| `QA-SHOP-32` | Sử dụng tài sản | Laptop/điện thoại/xe/thú cưng/nội thất/gym mở đúng chức năng hoặc scene; công dụng không chỉ là chữ trang trí |
| `QA-SHOP-33` | Bảo trì/hỏng hóc | Chi phí, tình trạng, sửa chữa/nâng cấp ảnh hưởng gameplay và tài chính |
| `QA-SHOP-34` | Save/reload/revert | Tài sản, giỏ hàng, yêu thích, nợ và lịch sử giao dịch nhất quán; revert không nhân đôi/mất tiền |
| `QA-SHOP-35` | Tuổi/tầng lớp/độ khó | Trẻ em không tự mua tài sản người lớn; giá/chi phí tạo áp lực kinh tế phù hợp độ khó, không phá cân bằng |
| `QA-SHOP-36` | Điện thoại | App Mua sắm dùng cùng catalog/giỏ/tài sản với Shopping chính; badge/thông báo đơn hàng đúng |

---

## 5. QA số lượng và phân bố avatar

### 5.1 Cách đếm hợp lệ

Chỉ tính một “hình avatar dùng được” khi thỏa đồng thời:

1. Có file ảnh tách riêng hoặc sprite/layer render được độc lập.
2. Có seed/identity truy xuất được trong manifest.
3. Hiển thị được trong game ở ít nhất một ngữ cảnh thật.
4. Đạt rubric thị giác tối thiểu ở mục 6.
5. Không phải thumbnail, crop portrait của cùng full-body, bản recolor đơn thuần hoặc ảnh trùng hash được tính thành identity mới.

Portrait và full-body của cùng seed là **hai định dạng của một avatar**, không tính thành hai nhân vật. Sheet chứa nhiều người chỉ được tính sau khi tách và gắn metadata từng người.

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-AV-01` | Tổng avatar dùng được | **>500** seed/identity hoặc biến thể hợp lệ; báo rõ identity gốc, base, lớp và tổ hợp lý thuyết riêng |
| `QA-AV-02` | Seed duy nhất | 100% seed không trùng; random 500 lần không lặp seed ngoài ý muốn |
| `QA-AV-03` | Cân bằng nam/nữ | Có nhiều mẫu nam và nữ; phân bố không lệch cực đoan, mục tiêu mỗi nhóm chính tối thiểu 40% nếu không có lý do thiết kế |
| `QA-AV-04` | Tuổi 0–100+ | Có đủ sơ sinh, nhũ nhi, chập chững, mẫu giáo, tiểu học, thiếu niên, trưởng thành, trung niên, cao tuổi và 100+ |
| `QA-AV-05` | Quốc gia/nguồn gốc | Nhiều vùng/quốc gia, tông da/tóc/khuôn mặt/trang phục biến thiên trong vùng; không caricature/stereotype |
| `QA-AV-06` | Tóc/trang phục/biểu cảm | Đủ kiểu tóc, outfit theo tuổi/nghề/tầng lớp/mùa, biểu cảm/mood và phụ kiện; không chỉ đổi màu |
| `QA-AV-07` | Identity/base | Báo số identity gốc và base; mục tiêu dài hạn tối thiểu 160 identity gốc theo research pipeline, không thổi số bằng recolor |
| `QA-AV-08` | Manifest | Mỗi avatar có seed, gene/identity, giới tính trình bày, tuổi/nhóm tuổi, vùng/quốc gia, tóc, outfit, biểu cảm, phụ kiện, file full-body/portrait và license |
| `QA-AV-09` | File thực tế | Mọi đường dẫn trong manifest tồn tại, mở được, đúng kích thước/định dạng; 0 file thiếu/hỏng |
| `QA-AV-10` | Hash/trùng ảnh | Kiểm tra hash và perceptual duplicate; ảnh trùng không được tính nhiều lần |

### 5.2 Tiến hóa tuổi

Mapping tối thiểu:

`0, 1, 3, 6, 10, 14, 18, 25, 35, 45, 55, 65, 75, 85, 95, 100+`

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-AV-11` | Cùng một người | Ít nhất 3 identity nam và 3 identity nữ giữ nhận diện khuôn mặt/gene qua toàn bộ mốc tuổi |
| `QA-AV-12` | Sơ sinh | 0 tuổi là em bé thật trong nôi/quấn khăn, không phải người lớn thu nhỏ |
| `QA-AV-13` | Trẻ em/thiếu niên | Tỷ lệ cơ thể, tóc, trang phục, pose đúng tuổi; không trang điểm/tóc idol/pose ca sĩ cho trẻ nhỏ |
| `QA-AV-14` | Trưởng thành | Đẹp, sắc nét, sành điệu; trang phục/tóc/phụ kiện phù hợp nghề, thu nhập, văn hóa và bối cảnh |
| `QA-AV-15` | Trung niên/cao tuổi | Tóc bạc, nếp nhăn, dáng đi, kính/phụ kiện và trang phục tiến triển tự nhiên; 95/100+ vẫn dignified, không caricature |
| `QA-AV-16` | Tuổi giữa mốc | Tuổi không trùng mốc dùng mốc thấp hơn gần nhất hoặc nội suy nhất quán; trên 100 dùng mốc 100+ |
| `QA-AV-17` | Tăng tuổi trong game | Avatar đổi đúng mốc khi nhân vật/NPC lớn lên, không random lại thành người khác |
| `QA-AV-18` | Preview tuổi | Preview 0–100+ không phá quy tắc tuổi bắt đầu 0 sơ sinh hoặc nhập 0–49 |

---

## 6. Rubric thị giác avatar: đẹp, sắc nét, sành điệu

Chấm mẫu ngẫu nhiên tối thiểu 72 avatar, gồm đủ giới/tuổi/vùng, theo thang 1–5. Điểm trung bình mỗi tiêu chí phải **≥4,0**; không tiêu chí cốt lõi nào có hơn 10% mẫu dưới 3.

| Tiêu chí | Đạt khi |
|---|---|
| Khuôn mặt | Thanh tú/hài hòa theo tuổi, mắt/mày/mũi/môi rõ, không méo, không mắt lệch, không mặt phẳng như icon |
| Da/ánh sáng | Gradient, highlight/shadow mềm, tông da tự nhiên, không bệt màu |
| Tóc | Nhiều lớp/sợi, bóng tóc, đường chân tóc sạch, kiểu tóc nhận diện được |
| Cơ thể/tỷ lệ | Tỷ lệ gần người thật/idol ở tuổi trưởng thành; trẻ em đúng tỷ lệ trẻ em; tay/chân không dị dạng |
| Trang phục | Nếp vải, chất liệu, cổ áo/túi/khóa/seam rõ; outfit phối màu sành điệu, phù hợp tuổi/nghề/văn hóa |
| Pose/biểu cảm | Tự tin, tự nhiên, biểu cảm khớp mood; không cứng như ma-nơ-canh |
| Viền/độ nét | Viền sạch, không răng cưa, không mờ khi hiển thị full-body và portrait; retina vẫn rõ |
| Nền/cắt ảnh | Nền trắng/trong suốt hoặc studio nhất quán; không còn mảnh nhân vật khác, chữ, logo, watermark |
| Nhất quán phong cách | Toàn bộ thư viện cùng ngôn ngữ semi-realistic/painted; không trộn flat-vector thô với ảnh render đẹp trong cùng luồng chính |
| Đa dạng | Khác biệt thật về mặt, tóc, da, trang phục; không phải một khuôn mặt đổi màu |

### Lỗi thị giác chặn đạt

- Mặt/tóc/vải phẳng, đơn giản như prototype flat-vector nhưng được tuyên bố là bản đẹp cuối.
- Tay thừa/thiếu ngón, khớp gãy, chân/giày méo rõ.
- Mắt/miệng lệch, tóc xuyên mặt, trang phục xuyên cơ thể.
- Trẻ em mang styling, trang điểm hoặc pose người lớn.
- Avatar nam/nữ chỉ khác màu tóc/quần áo trên cùng một khuôn mặt.
- Ảnh bị cắt đầu/chân, nền còn chữ/logo/watermark, độ phân giải thấp.

---

## 7. QA seed/gene và tích hợp avatar

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-AV-19` | Random nhân vật chính | Random tạo seed/gene mới, khóa được ngoại hình yêu thích, undo/reset hoạt động |
| `QA-AV-20` | Random NPC | NPC theo nơi sống/quốc gia/tuổi/giới; ở Việt Nam chủ yếu người Việt, tỷ lệ nước ngoài tăng hợp lý ở sân bay/khu du lịch |
| `QA-AV-21` | Nhất quán đa màn hình | Cùng seed hiển thị cùng người ở tạo nhân vật, Cuộc sống, Quan hệ/danh bạ/chat, gia phả, công ty, điện thoại, storylet, timeline/Life Recap |
| `QA-AV-22` | Biểu cảm/trang phục | Đổi mood/outfit/phụ kiện không đổi identity; trang phục mua từ Shopping phản ánh lên avatar nếu hệ thống tuyên bố hỗ trợ |
| `QA-AV-23` | Gene gia đình | Con pha trộn gene cha/mẹ có kiểm soát; anh chị em có nét liên quan nhưng không giống hệt |
| `QA-AV-24` | Save/reload | Seed/gene/outfit/biểu cảm giữ nguyên sau reload |
| `QA-AV-25` | Revert/nhánh timeline | Revert về tuổi nhỏ dùng đúng avatar mốc tuổi; nhánh mới không ghi đè identity nhánh cũ |
| `QA-AV-26` | Option 2D/3D | Mặc định avatar 2D; bật 3D trong Option mới hiện cơ chế 3D; tắt/bật không mất gene, save, trang phục |
| `QA-AV-27` | Tuổi bắt đầu | Sơ sinh mặc định hoặc nhập 0–49; nhập từ 50 bị chặn; preview cao tuổi không thành tuổi bắt đầu |
| `QA-AV-28` | Hiệu năng | Lazy-load theo seed/mốc tuổi; không bundle/tải toàn bộ 500+ ảnh lớn ở tải đầu; danh sách NPC cuộn mượt |
| `QA-AV-29` | Fallback | Ảnh lỗi có fallback cùng seed/placeholder đẹp, không vỡ layout hoặc đổi thành người khác |
| `QA-AV-30` | Accessibility | Alt text/tên nhân vật rõ; avatar không phải thông tin duy nhất để phân biệt NPC; tương phản badge/trạng thái đạt |

---

## 8. QA UI/UX chung cho Shopping và avatar

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| `QA-UX-01` | Desktop | Không tràn ngang, không scroll lồng khó chịu, header/menu không che nội dung |
| `QA-UX-02` | Mobile | Thẻ, nút, bộ lọc và avatar vừa viewport; vùng chạm đủ lớn; không chữ quá nhỏ |
| `QA-UX-03` | Trạng thái tải | Skeleton/loading rõ, không nhảy layout mạnh, không trắng trang lâu |
| `QA-UX-04` | Trạng thái rỗng/lỗi | Tìm không thấy, hết hàng, ảnh lỗi, không đủ tiền đều có thông báo và hành động tiếp theo |
| `QA-UX-05` | Giữ trạng thái | Quay lại từ chi tiết giữ danh mục, tìm kiếm, lọc, sắp xếp và vị trí cuộn |
| `QA-UX-06` | Đồng hồ header | Chỉ hiện gọn icon buổi/thời tiết + giờ:phút + ngày ngắn; ẩn giây; nhấn mới mở chi tiết; không nhấp nháy gây choáng |
| `QA-UX-07` | Menu | Menu chính gọn; Shopping/avatar dễ tìm; chi tiết phụ nằm trong Thêm/Option |
| `QA-UX-08` | Console | 0 lỗi console nghiêm trọng trong luồng Shopping/avatar |
| `QA-UX-09` | Tải lạnh | Ghi thời gian mở Shopping, mở danh mục lớn, mở chi tiết, random avatar và mở danh bạ nhiều NPC |
| `QA-UX-10` | Giảm chuyển động | Tôn trọng reduced motion; animation không gây chóng mặt |

---

## 9. Kịch bản kiểm tra thủ công tối thiểu

### Shopping

1. Mở Shopping từ menu chính và từ app điện thoại; xác nhận cùng catalog/giỏ.
2. Đếm 17 loại chính; mở từng loại, kiểm tra phân loại con và số mẫu 30–60.
3. Tìm “Air Blade”, mở bản 2018/2019; kiểm tra ảnh, giá, thông số, nguồn, bằng lái, chi phí.
4. Tìm MacBook, iPhone, tablet, máy ảnh; so sánh 3 mẫu cùng loại.
5. Lọc giày/túi/trang sức/đồng hồ theo giá và phân loại con.
6. Mở thú cưng, nội thất, smart home, công cụ, nhạc cụ, gym; kiểm tra chăm sóc/bảo trì/chi phí.
7. Thêm giỏ, mua đủ tiền, mua không đủ tiền, bán/tặng một tài sản.
8. Reload và revert; kiểm tra tiền, tài sản, giỏ hàng, lịch sử.
9. Kiểm tra mobile: cuộn danh mục lớn, lọc, chi tiết, giỏ hàng.

### Avatar

1. Random 500 avatar; xuất seed và kiểm tra trùng.
2. Lọc mẫu nam/nữ theo tuổi/vùng; chấm rubric 72 hình.
3. Chọn 3 nam, 3 nữ; xem tiến hóa 0→100+ và kiểm tra cùng identity.
4. Tạo nhân vật sơ sinh, tăng tuổi qua các mốc; kiểm tra avatar đổi đúng.
5. Tạo custom 18, 25, 49 tuổi; thử nhập 50 và xác nhận bị chặn.
6. Gặp NPC qua random/app/địa điểm; kiểm tra avatar ở hồ sơ, chat, danh bạ, điện thoại.
7. Sinh con hoặc xem gia phả; kiểm tra gene con và avatar theo tuổi.
8. Bật/tắt Option 3D; reload/revert; xác nhận không đổi người.
9. Kiểm tra danh sách nhiều NPC trên mobile về độ nét, tải ảnh và cuộn.

---

## 10. Mẫu báo cáo kết quả QA

```markdown
# Kết quả QA Shopping & Avatar — [build/ngày]

## Kết luận
- Đạt / Đạt có điều kiện / Không đạt
- P0: ... | P1: ... | P2: ... | P3: ...

## Shopping
| Loại | Runtime | Catalog | Ảnh phủ | Thiếu giá/thông số/nguồn | Kết quả |
|---|---:|---:|---:|---:|---|
| Xe máy |  | 60 |  |  |  |
| ... |  |  |  |  |  |

## Avatar
- Tổng hình dùng được:
- Identity gốc/base:
- Nam/nữ/androgynous:
- Nhóm tuổi:
- Vùng/quốc gia:
- Seed trùng:
- Điểm rubric trung bình:

## Bằng chứng
- Screenshot:
- Contact sheet:
- Console/performance:
- Validation data:

## Lỗi cần sửa
| ID | Mức | Mô tả | Bằng chứng | Trạng thái |
|---|---|---|---|---|
```

---

## 11. Cổng đạt cuối

Chỉ kết luận **đạt** khi đồng thời:

- Shopping có phân loại cụ thể, mọi loại chính **30–60 mẫu** trong runtime.
- 100% sản phẩm có ảnh/render riêng, giá, thông số, mô tả, nguồn và ngày kiểm tra.
- Không có ảnh vỡ, ID trùng, giá bất thường hoặc lỗi mua/bán làm sai tiền/tài sản.
- Avatar có **>500 hình dùng được** theo cách đếm hợp lệ, cân bằng nam/nữ, đủ tuổi 0–100+.
- Avatar đạt rubric đẹp/sắc nét/sành điệu, không còn chất lượng flat-vector thô trong luồng chính.
- Seed/gene giữ cùng identity qua tuổi, màn hình, save/reload/revert và Option 2D/3D.
- Desktop/mobile không tràn ngang, không lỗi console nghiêm trọng, tải ảnh/avatar đủ mượt.
- Mọi giới hạn còn lại được ghi thẳng, không dùng số tổ hợp lý thuyết thay cho hình thật.
