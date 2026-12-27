# Định hướng hình ảnh chung cho 2D và 3D

Trạng thái: **đã duyệt**, áp dụng cho mọi màn, cả nền tối và nền sáng. Bổ sung cho [định hướng gameplay và giao diện](gameplay-ux-direction.md).

## Quy tắc chính

**Người là trung tâm, nền lùi lại.** Khi phân vân, chọn cách làm người chơi nhìn rõ nhân vật hơn.

- Thấy trọn người: màn chính và màn tạo nhân vật không cắt đầu hay chân.
- Nền ấm, ít màu, độ tương phản thấp hơn nhân vật. Không dùng nền tím, hạt lấp lánh hay viền sáng.
- Một màn chỉ có một nút màu hổ phách: việc chính cần làm.

## Màu

Cùng bộ màu cho giao diện, trang phục và nội thất 3D. Token nằm trong `src/styles/theme.css`, phần nền sáng trong `src/features/play/journal.css`. Vùng luôn tối dù đang ở nền sáng (điện thoại, thẻ ảnh, Living Diorama) dùng lớp `.keep-dark`.

| Vai trò | Màu | Dấu hiệu đi kèm, không chỉ dựa vào màu |
| --- | --- | --- |
| Nền, thẻ | than ấm `#15191d`, `#1f262b` | |
| Chữ | kem `#f6eddf`, phụ `#b3bab8` | |
| Việc chính | hổ phách `#e9a94b` | nút đầy, có động từ |
| Đang chọn, tích cực | xanh xô thơm `#86c5b3` | viền hoặc `aria-pressed` |
| Nút phụ | nền `--surface2`, viền `--border` | |
| Cảnh báo | đất nung `#f08d70` | chữ "Thấp" hoặc biểu tượng tam giác |
| Phông nhân vật | xám ấm `#d9d2c8` | |

## Nhân vật

- Tỷ lệ tự nhiên, bán hiện thực, dáng đứng thả lỏng. Trang phục hai đến ba lớp, tối đa bốn màu trầm.
- Từ 18 đến 59 tuổi có cả tranh 2D và mô hình 3D. Tuổi khác luôn dùng tranh 2D cho tới khi có mô hình.
- 3D dùng thân của An hoặc Minh, đổi theo da, tóc, màu áo và số đo của nhân vật. Trang phục chưa đổi theo nghề.

## Thẻ tham khảo

**Tranh 2D cũ** (`painted/`, `ages/`, `sticker/`) đã được xoá mảng trắng và vá lỗ thủng bằng `scripts/art/clean_cutout.swift`; bản gốc nằm trong `art-source/2d-originals/` (không đưa lên Git). Toàn bộ tranh (hay gặp trước, ít gặp sau) đang được vẽ lại theo nét **ảnh thật**, không chibi: người lớn theo kiểu lookbook như phần nhân vật mới bên dưới; người từ 55 tuổi có dáng và nếp nhăn tự nhiên; trẻ dưới 18 dùng mô tả riêng kiểu ảnh gia đình, mặc kín đáo, chỉ dựa trên tranh cũ của game. Ảnh nhóm 16–22 còn hiện ở tuổi trưởng thành nên vẽ là người 19 tuổi. Danh sách nằm trong `scripts/art/redraws.json`, vẽ bằng `generate_characters.py --people scripts/art/redraws.json`, đưa vào game bằng `install_redraws.sh`. Ảnh mới giữ tên tệp cũ, nên bản lưu cũ không đổi nhân vật.

Không tải ảnh hay chép mô tả nhân vật của gallery vào dự án. Nhân vật 2D mới do dự án tự viết và vẽ bằng `scripts/art/generate_characters.py`, tách nền bằng `cutout.swift`, nén bằng `to_webp.py`. Phong cách là **lookbook thời trang**: ánh sáng studio mềm, dáng tự nhiên, vải và tóc chi tiết. Người trong ảnh là hư cấu: không đưa tên hay ảnh người thật vào prompt, và khi phát hành phải ghi rõ hình do AI tạo. Bỏ qua phần 18+, đồ bơi và thẻ đồng phục học sinh. Điều khoản gốc không cho dùng để mô tả trẻ vị thành niên, nên trẻ em không lấy mẫu từ gallery.

| Bối cảnh | Thẻ | Học gì | Trạng thái |
| --- | --- | --- | --- |
| Cách trình bày | mọi thẻ nhân vật | phông xám ấm, thấy trọn người, dải màu trang phục | đã áp dụng |
| Ở nhà, nữ | `char_015` | áo len mở, quần jean ống loe | đã có trong 3D |
| Ở nhà, nam | `char_885` | áo khoác ve lật, quần ống rộng | đã có trong 3D |
| Đi làm | `char_002` | bộ vest xanh khói, sơ mi kem | chưa dựng |
| Trời lạnh, trung niên | `char_003` | áo măng tô nâu, áo len đỏ rượu | chưa dựng |
| Lễ, Tết | `char_006` | cổ đứng, vải dệt hoa văn; chuyển thành áo dài Việt Nam | chưa dựng |

## Giao diện

- Be Vietnam Pro cho mọi chữ, Georgia cho tên người và tiêu đề lớn.
- Biểu tượng nét của Lucide, không dùng emoji làm biểu tượng nút.
- Vùng chạm tối thiểu 44 px. Không lồng thẻ trong thẻ.
- Biểu mẫu dài chia thành bước, mỗi bước một chủ đề.

## Khung cảnh 3D

- Màn chính quay ngang tầm mắt trong phòng khách. Căn hộ quay từ trên cao để điều khiển.
- Ngày dùng nắng ấm, đêm dùng đèn vàng trên nền xanh than.
- Giới hạn: 25.000 tam giác mỗi nhân vật, 150 lần vẽ mỗi cảnh, tải lần đầu tối đa 20 MB.
