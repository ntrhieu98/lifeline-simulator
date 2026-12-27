# Kiểm thử căn hộ và khu phố trên web

Đã chạy `pnpm run typecheck`, `pnpm run test` (300 kiểm thử trong 29 tệp) và `pnpm run build`. Bộ kiểm thử khu phố nằm trong `tests/apartmentDistrict.test.ts`.

## Kiểm tra trình duyệt

Chrome 159.0.8154.113 chạy headless trên Mac Apple M4, hồ sơ tạm. Hai cửa sổ 1200 × 800 và 390 × 844. Cửa sổ hẹp mô phỏng cảm ứng và DPR 2. Không thấy lỗi console trong các luồng dưới đây.

- Trên bản build chạy qua Vite preview, mở `/?apartment=1`, vào khu phố, chọn lần lượt chín địa điểm, mở cảnh, chạm canvas và quay lại bản đồ. Chuyển sang ban đêm, xác nhận quán cà phê báo mở lúc 7 giờ. Đổi sang 2D và về nhà. Thao tác chạm tự động chưa kiểm tra được độ tự nhiên của từng bước chân.
- Trên máy chủ phát triển, tạo bản lưu tạm bằng `makeLife(30)`, thuê nhà `canho`, vào căn hộ và khu phố bằng 2D. Danh sách tài nguyên chưa có yêu cầu Three.js. Chọn quán cà phê và **Networking khởi nghiệp** một lần. Trở về cuộc đời rồi đọc IndexedDB. Cả hai cửa sổ đều có `cafe2` ở đầu danh sách gần đây, ví từ 20.000 còn 19.969 và đồng hồ từ 10 đến 22 giờ theo lịch của bản lưu thử.

## Đo bản build

Đếm các mốc thời gian riêng biệt của `document.timeline.currentTime` khi WebGPU gọi `GPUCanvasContext.getCurrentTexture()` trong ba giây sau khi mở cảnh. Kết quả mô tả tần suất yêu cầu khung hình, chưa đo thời điểm hiển thị vật lý hoặc độ ổn định dài hạn.

| Cửa sổ | Canvas căn hộ | Khung/giây | Canvas khu phố | Khung/giây |
| --- | --- | ---: | --- | ---: |
| 1200 × 800 | 960 × 620 | 59,96 | 880 × 732 | 59,98 |
| 390 × 844 | 390 × 427 | 59,94 | 390 × 333 | 59,97 |

Khi ẩn WebGPU ở cửa sổ rộng, WebGL2 dựng được cả ba cảnh. Đếm các lệnh draw và tam giác theo số instance, gồm lượt tạo bóng, trong hai khung liên tiếp của mỗi cảnh ban ngày.

| Cảnh | Lệnh vẽ mỗi khung | Tam giác mỗi khung |
| --- | ---: | ---: |
| Căn hộ | 6 | 60.792 |
| Khu phố | 6 | 7.200 |
| Quán cà phê | 6 | 57.720 |

Các số đo trên được lấy khi nhân vật còn là hình khối, chưa gồm model Blender hoặc thiết bị di động thật. Xem [công việc bàn giao](../design/3d-roadmap.md#p8--trình-duyệt-và-bàn-giao).

## Nhân vật Blender

Kiểm tra ngày 2026-12-26 trong trình duyệt tích hợp của Claude, ở `/?apartment=1`, trên máy chủ phát triển và bản build. `pnpm run typecheck`, `pnpm run test` (304 kiểm thử trong 30 tệp) và `pnpm run build` đều đạt.

Đã kiểm tra:

- An và Minh ở cận cảnh, toàn cảnh, khu phố và quán cà phê. Cửa sổ rộng và 390 × 844.
- Bốn thanh kéo ở hai đầu thang, màu da, tóc, áo và hai kiểu tóc trên An. Đổi vai và tóc của Minh khi đang tạm dừng, An không đổi theo.
- Ngồi sofa và toilet, gõ máy tính, nằm giường chính, nấu ăn, ăn, đi bộ. Ngày, đêm và quay lại toàn cảnh.
- GLB của An bị hỏng và GLB của Minh bị thiếu cùng lúc. Cả hai trở về hình khối, cảnh vẫn chạy.
- Tắt WebGPU trước khi mở trang trên bản build. Căn hộ và cận cảnh An hiện đúng bằng WebGL2, khoảng 120 khung/giây.
- Không có lỗi console từ ứng dụng, trừ lỗi tải có chủ đích ở phép thử GLB hỏng.
- Căn hộ trên bản build, cửa sổ 348 × 743: khoảng 120 yêu cầu khung hình mỗi giây. Hai GLB tổng cộng 7,40 MB.
- Trong Blender: nhập lại GLB vào cảnh trống, xem 23 clip ở bốn thời điểm và toàn bộ shape key của từng nhân vật.
- Giường phụ, tủ đồ, tủ lạnh, hai cây và gương trên web. Tư thế khớp với đồ vật.
- Hai bản lưu tạm 30 tuổi, một nam một nữ, thuê nhà `canho` và vào bằng nút **Vào căn hộ 74 m²**. Mỗi nhân vật dùng đúng thân. Đổi 2D và 3D sáu lần khi đang đi đến sofa, năng lượng chỉ giảm một lần từ 95 xuống 82.

### Số đo với model mới

Đo trên bản build khi tắt WebGPU, theo cách đếm ở phần trên, gồm lượt tạo bóng. Khu phố không có nhân vật và cho kết quả giống lần đo trước.

| Cảnh | Lệnh vẽ mỗi khung | Tam giác mỗi khung |
| --- | ---: | ---: |
| Căn hộ, hai nhân vật, ngày hoặc đêm | 38 | 88.924 |
| Cận cảnh An | 19 | 43.272 |
| Cận cảnh Minh | 19 | 42.268 |
| Khu phố | 6 | 7.200 |
| Quán cà phê, hai nhân vật | 38 | 85.852 |

Tải lần đầu khoảng 8,2 MB cho căn hộ, trong đó hai GLB chiếm 7,4 MB. Mở khu phố tải thêm dữ liệu thành phố, tổng cộng 13,1 MB. Số liệu là dung lượng nhận từ Vite preview, chưa gồm tệp phông chữ.

Mỗi nhân vật tốn khoảng 17 lệnh vẽ và 42.000 tam giác mỗi khung, tính cả bóng. Theo ngân sách 150 lệnh vẽ và 300.000 tam giác, một cảnh chứa được khoảng bảy nhân vật.

Chưa kiểm tra:

- Điện thoại thật và thời gian tải qua mạng.
- Độ trượt bàn chân khi đi bộ mới được xem bằng mắt.

## Trang phục theo gallery

Kiểm tra ngày 2026-12-26 sau khi dựng lại trang phục và dáng đứng. `pnpm run typecheck`, `pnpm run test` (306 kiểm thử trong 30 tệp) và `pnpm run build` đều đạt. Các số trong mục này thay cho bảng ở trên.

| Cảnh | Lệnh vẽ mỗi khung | Tam giác mỗi khung |
| --- | ---: | ---: |
| Căn hộ, hai nhân vật, ngày hoặc đêm | 42 | 91.436 |
| Cận cảnh An | 21 | 43.932 |
| Cận cảnh Minh | 21 | 44.120 |

- Bản build, WebGPU, cửa sổ 348 × 803: khoảng 120 yêu cầu khung hình mỗi giây. Tải lần đầu 8,7 MB, hai GLB chiếm 7,7 MB.
- Đã xem trên web: sofa, giường chính, bếp, tủ lạnh, tủ đồ, máy tính, toilet, gương, đi bộ, cận cảnh cả hai người, đổi màu áo và kiểu tóc của An, ngày và đêm. Không có lỗi console.
- Đã xem trong Blender: tám clip dễ làm rách áo ở hai thời điểm, 14 cực trị thân và cổ cùng 14 shape key mặt được chọn cho mỗi nhân vật.
- Chưa xem lại 15 clip còn lại, khu phố, quán cà phê, GLB hỏng và bản lưu thật với trang phục mới. Chưa thử trên điện thoại thật.

## Tốc độ sinh hoạt

Kiểm tra ngày 2026-12-26. `pnpm run typecheck`, `pnpm run test` (306 kiểm thử trong 30 tệp) và `pnpm run build` đều đạt.

- Trên bản build, An đi đến cây phòng ngủ và chăm sóc xong trong 9,3 giây ở 1×, 4,6 giây ở 2×, 2,4 giây ở 4× và 1,3 giây ở 8×.
- Bản lưu tạm ở 8× với hai lượt dùng sofa xếp hàng. Năng lượng giảm từ 95 xuống 82 rồi 69, mỗi lượt trừ một lần.
- Cửa sổ 348 × 803 ở 8× đạt khoảng 120 yêu cầu khung hình mỗi giây. Không có lỗi console.
- Chưa thử trên điện thoại thật và chưa xem kỹ bước chân ở 8×.
