# Lộ trình 3D của Một Đời

[Thiết kế căn hộ](3d-apartment.md) mô tả trải nghiệm đích. Mỗi giai đoạn cần một bản chạy được và biên bản kiểm thử trước khi chuyển tiếp.

## Công việc và điều kiện nghiệm thu

| Mốc | Công việc | Kiểm tra trước khi chuyển tiếp |
| --- | --- | --- |
| P0 | Tải riêng trình dựng hình, camera, ánh sáng | Mở bằng `?apartment=1`, xoay, kéo, thu phóng, đặt lại góc, thử ngày đêm. Trở về 2D và xác nhận 2D không tải thư viện 3D. |
| P1 | Dựng căn hộ 74 m² và nội thất | Xem toàn cảnh trên máy tính và màn hình hẹp. Kiểm tra kích thước, khoảng trống trước đồ vật và lối thông phòng. |
| P2 | Tạo người chơi và một NPC trưởng thành | Thử chỉnh ngoại hình, kiểm tra 12–15 chuyển động nền và chuyển tiếp giữa chúng. |
| P3 | Tìm đường và tương tác | Thử 10 loại đồ vật. Hai người cùng chọn một ghế, chỉ một người được ngồi. Chặn lối và kiểm tra từ chối, không xuyên vật thể hoặc mất phí. |
| P4 | Sáu nhu cầu và AI tự chủ | Theo dõi NPC tự đáp ứng nhu cầu, thử bật tắt tự chủ và xử lý hàng đợi của người chơi. |
| P5 | Trang trí và lưu nhà | Mua, đặt, xoay, di chuyển, tải lại và so khớp bố cục. Kiểm tra nhà sở hữu và nhà thuê khi thừa kế. |
| P6 | Kết nối 2D và 3D | Mở bản lưu cũ. Đổi góc nhìn giữa hành động, xác nhận chỉ tính thời gian, tiền và năng lượng một lần. |
| P7 | Khu phố và thời tiết | Thử đổi địa điểm, kiểm tra giờ mở cửa, tuổi và thời tiết theo địa lý. |
| P8 | Nhân vật Blender và tối ưu điện thoại | Đo lại dung lượng, tam giác, lệnh vẽ và khả năng dự phòng khi có GLB. Đo hiệu năng trên điện thoại thật. |
| P9 | Chiều sâu sinh hoạt và địa điểm đông người | Thử các tốc độ 1×, 2×, 4×, 8×, tay chân bám đồ vật, cảm xúc có thời hạn, âm thanh căn hộ và 8–15 nhân vật trong ngân sách hiển thị. |
| P10 | Desktop Rust | Đối chiếu tiền, thời gian, lịch sử giao dịch và bố cục nhà với bản web. |

MVP kết thúc ở P6. Phần web của P8 đã đo xong, còn chờ thử trên điện thoại thật. P9 mới có phần tốc độ sinh hoạt, P10 chưa bắt đầu. Trước khi nghiệm thu, chạy typecheck, Vitest, build và kiểm tra console trình duyệt. Ghi lại thiết bị, GPU, trình duyệt, độ phân giải, cảnh và số đo thực tế. Không suy ra tốc độ điện thoại từ việc thu nhỏ cửa sổ trình duyệt.

## Ngân sách và tài nguyên

- Tải lạnh tối đa 20 MB tài nguyên cho căn hộ. Đo lưu lượng tải khi chưa có cache và tách riêng mã ứng dụng.
- Tối đa 50.000 tam giác cho nhân vật chính, 25.000 cho NPC chi tiết trung bình, 300.000 cho toàn cảnh và 150 lệnh vẽ mỗi khung hình. Dùng texture 1K thông thường, 2K cho chi tiết quan trọng.
- Mục tiêu 60 FPS trên máy bàn, 30 FPS trên điện thoại. Đây là mục tiêu riêng của cảnh 3D. Chưa có kết quả đo trên thiết bị đích.
- Dùng khối hình học để kiểm tra tỷ lệ và lối đi. Tiếp theo kiểm tra mẫu có vật liệu, xương và chuyển động. Với bản phát hành, kiểm tra từng GLB về đơn vị, trục, điểm gốc, vật liệu, chuyển động nếu có, chi phí hiển thị và giấy phép. Ghi nguồn vào `docs/ATTRIBUTION.md`.

## Phát hành

Trong giai đoạn thử nghiệm nội bộ, chạy `pnpm run dev` rồi thêm `?apartment=1` vào URL gốc. Cảnh độc lập chỉ lưu bố cục thử nghiệm, không sửa bản lưu cuộc đời. Sơ đồ thử nghiệm dùng phòng làm việc kiêm phòng ngủ thứ hai để đáp ứng mô tả căn hộ hai phòng ngủ. Công tắc ngày đêm chỉ xem trước ánh sáng.

Alpha cho người chơi tự bật. Beta đề xuất 3D trên thiết bị phù hợp. Bản ổn định ưu tiên 3D khi thiết bị đáp ứng yêu cầu và luôn cho phép trở về 2D.

## Kiểm tra tương tác P3

Trong toàn cảnh, chọn An hoặc Minh ở danh sách điều khiển. Chạm sàn để đi, chạm đồ vật để dùng, hoặc chọn từ danh sách nội thất rồi nhấn **Đến dùng**. Các nút tên ở chân trang mở trình xem ngoại hình. Quay lại **Toàn cảnh** để tiếp tục di chuyển.

1. Cho An đến sofa. Chuyển sang Minh và chọn TV. Kiểm tra thông báo chỗ đã được đặt trước cả khi An đang đi và khi đã ngồi.
2. Cho Minh đến giường chính. Quan sát hai nhân vật đến đúng chỗ, sau đó chọn một ô sàn trống để rời đồ vật.
3. Cho một người đứng giữa cửa phòng ngủ chính. Kiểm tra người còn lại nhận thông báo bị chặn khi chọn giường. Di chuyển người chắn cửa rồi thử lại.
4. Bật tạm dừng giữa đường, tiếp tục và kiểm tra nhân vật đi đến đúng đích.

Bản thử nghiệm dùng lưới A* 10 cm, giữ chỗ tại điểm tiếp cận và tạm dành hành lang còn lại của mỗi đường đi. Nếu hai đường giao nhau, lệnh sau có thể bị từ chối cho tới khi lối đi trống. Từ P4, lệnh thủ công tiếp theo được xếp hàng và tự thử lại khi đến lượt nếu đường bị chặn. Các động tác dùng đồ vật là tư thế minh họa, chưa dùng IK. Chưa ghi bản lưu hoặc thay đổi chỉ số, thời gian hay tiền của cuộc đời.

## Kiểm tra sinh hoạt P4

Mở `/?apartment=1` và chọn Minh trong danh sách **Điều khiển**. An mặc định do người chơi điều khiển. Minh bật **Tự chủ** và bắt đầu với mức no thấp để dễ quan sát quyết định đầu tiên. Cả hai dùng cùng quy tắc. Chỉ số càng cao thì nhu cầu càng được đáp ứng.

- Bật hoặc tắt **Tự chủ** riêng cho từng người. AI ưu tiên nhu cầu thấp, xét mức phục hồi, sở thích, khoảng cách và tăng ưu tiên nghỉ trên giường khi bật ban đêm. Nếu điểm đầu tiên không dùng được, AI thử lựa chọn tiếp theo. Giao tiếp trong bản này dùng trò chuyện qua máy tính.
- Lệnh thủ công hợp lệ thay thế hoạt động do AI chọn. Lệnh thủ công tiếp theo xếp hàng theo thứ tự. Lệnh trực tiếp bị chặn sẽ báo lỗi. Lệnh đang chờ đến lượt sẽ thử lại mỗi giây khi đường bị chặn.
- Bấm **Dừng** để hủy hoạt động hiện tại, hoặc **×** để bỏ riêng một lệnh chờ. Kiểm tra chỉ số chỉ tăng sau khi hoàn thành sáu giây tại đồ vật. Thời gian di chuyển tính riêng.
- Tạm dừng hoặc vào màn hình chỉnh nhân vật để ngừng mô phỏng căn hộ. Mở lại toàn cảnh để tiếp tục nếu chưa bấm tạm dừng.

Các mức suy giảm và thời lượng là giá trị thử nghiệm cục bộ. P4 chưa nối với đồng hồ, năng lượng hay bản lưu của cuộc đời chính. Tải lại trang sẽ khởi tạo lại nhân vật và các nhu cầu. Chạy `pnpm test apartment` để kiểm tra đường đi, phục hồi nhu cầu, tranh chỗ và thứ tự lệnh.

## Kiểm tra trang trí P5

Mở **Trang trí** trong toàn cảnh. Mô phỏng tạm dừng trong lúc chỉnh. Món đang chọn có màu vàng cam. Chọn món bằng danh sách hoặc chạm trực tiếp, sau đó chạm sàn để đặt. Các nút mũi tên dịch 10 cm theo trục căn hộ, nút xoay đổi hướng 90°.

- Có thể di chuyển bàn trà, hai cây, tủ quần áo, tủ lạnh và cụm bàn ăn. Các thiết bị cố định và đồ gắn với tư thế ngồi, nằm vẫn ở vị trí ban đầu.
- Mua đèn cây, kệ sách, ghế băng hoặc tủ thấp bằng 1.000 xu thử nghiệm. Đây là đồ trang trí có va chạm, chưa có hành động riêng. Trả lại món đã mua để nhận lại đủ xu. Số dư tính từ các món còn trong căn hộ.
- Đặt thử đèn ở cửa phòng ngủ. Kiểm tra nút lưu bị khóa và có cảnh báo. Dời ra lối trống, xoay, lưu và tải lại. Mở lại trình chỉnh sửa rồi hủy một thay đổi để đối chiếu với lần lưu gần nhất.
- Di chuyển cây rồi yêu cầu chăm sóc cây. Nhân vật phải đi tới điểm tiếp cận mới. Không được di chuyển món đã có người đặt trước hoặc chặn đường đang đi.
- Bố cục dùng khóa `preview.apartment.layout.v1` trong kho `meta` của IndexedDB trên cùng trình duyệt và địa chỉ. Chỉ ghi sau khi bấm **Lưu bố cục**. Bố cục này dùng chung cho bản thử nghiệm, chưa nằm trong bản sao lưu hay tài sản của từng cuộc đời. Việc liên kết với căn hộ trong save, chuyển bố cục cho người thừa kế và đối chiếu 2D thuộc P6. Quy tắc giữ nhà sở hữu và bỏ nhà thuê được kiểm tra riêng với dữ liệu nhà hiện tại.

## P6 · Căn hộ trong cuộc đời chính

Nhân vật từ 18 tuổi đang sở hữu hoặc thuê căn hộ hai phòng ngủ và không ở tù có thể chọn **Vào căn hộ 74 m²** ở tab Đời. Mở đầu bằng sơ đồ 2D. Nút **Bật 3D thử nghiệm** tải cảnh 3D khi cần. Đổi qua lại giữ nguyên vị trí, lệnh đang chạy, thời gian thực hiện, các nhu cầu và hàng đợi trong lần vào căn hộ đó.

- Chọn nhân vật chính rồi dùng một đồ vật. Trong lúc đi, đổi góc nhìn vài lần. Hoàn tất hoạt động mới áp dụng quy tắc sinh hoạt 2D, gồm hai giờ rảnh, năng lượng và hiệu ứng. Lịch có thể chuyển đến khoảng rảnh sau đó. Khi ở trong căn hộ liên kết, đồng hồ cuộc đời chỉ tiến theo hành động đã hoàn tất. Đi bộ, hủy, bị từ chối và hành động của Minh không trừ giờ của người chơi. Bật tự chủ cho nhân vật chính cũng áp dụng chi phí khi hoạt động hoàn tất.
- Giá gốc và tiền hoàn trả dùng giá P5, quy đổi hiển thị theo quốc gia. Bấm **Lưu bố cục** để ghi chênh lệch vào ví và sổ cái. Xoay hoặc di chuyển không mất tiền. Bố cục và số thứ tự giao dịch được lưu cùng cuộc đời. Không dùng ngân sách hoặc kho đồ của đường dẫn thử nghiệm.
- Bản lưu cũ chưa có bố cục dùng nội thất mặc định và giữ nguyên trang trí cũ. Khi kế thừa, nhà sở hữu mang theo bố cục, nhà thuê không chuyển sang người thừa kế.
- **Về cuộc đời** kết thúc phiên căn hộ. Hàng đợi, di chuyển dở dang, năm nhu cầu phụ và nhân vật mẫu Minh chỉ thuộc phiên hiện tại. Năng lượng, thay đổi chỉ số, thời gian, ví và bố cục đã xác nhận theo bản lưu chính.

## P7 · Khu phố trên web

Từ căn hộ chọn **Khu phố**. Bản lưu chính mở theo chế độ hiện tại của căn hộ. Chọn một ô trên sơ đồ 2D hoặc một mô hình trên bản đồ 3D. Có thể chọn theo tên nếu tòa nhà bị che khuất. Khu phố dùng chung chín dịch vụ và cách xếp địa danh của mục Khám phá.

- Tại địa điểm đang mở, chọn **Vào xem 3D**, chạm sàn để đi, rồi chọn **Ra khu phố**. Các cảnh mô phỏng nhà người thân, trường học, bệnh viện, công viên, quán cà phê, văn phòng, chợ, thư viện và sân bay. Người đứng cùng là nhân vật mẫu. Các điểm tham quan dùng nội thất hình khối và không lưu vị trí đi bộ khi rời cảnh.
- Trong cuộc đời chính, chọn hoạt động ở bảng thông tin để dùng quy tắc 2D. Kiểm tra giờ khi bắt đầu, trước khi hệ thống xếp thời gian thực hiện. Tuổi, chi phí, năng lượng và kết quả theo hoạt động. Khám chữa bệnh dùng màn hình bệnh viện hiện có. Đi lại trong mô hình miễn phí. Mô phỏng ở nhà tạm dừng khi ra khu phố.
- Thời tiết mô phỏng theo thành phố, ngày, giờ và vĩ độ. Khi bản lưu thiếu tọa độ, dùng dữ liệu thành phố hoặc vị trí đại diện của quốc gia. Đồng hồ và điện thoại trong game dùng chung cách tính. Bản đồ có xe chạy và hiệu ứng mưa hoặc tuyết. **Tạm dừng** dừng chuyển động ở khu phố.
- Tại `/?apartment=1`, thử chuyển ngày và đêm, chọn **Ngày sau** để xem biến đổi thời tiết ở Hà Nội. Kiểm tra quán cà phê đóng lúc 23 giờ và bệnh viện còn tiếp nhận cấp cứu. Chế độ này chỉ xem trước địa điểm.

## P8 · Trình duyệt và bàn giao

Màn hình dưới 640 px giới hạn tỷ lệ điểm ảnh ở 1 và dùng bản đồ bóng 512 × 512. Màn hình rộng dùng tối đa 1,5 và bóng 1024 × 1024. Thay đổi khi xoay màn hình. Xem [biên bản kiểm thử web](../qa/apartment-web.md).

- Đã xong ngày 2026-12-26: [nhân vật Blender](blender-handoff.md#kết-quả) chạy trên web. Căn hộ với hai nhân vật dùng 42 lệnh vẽ và 91.436 tam giác mỗi khung, tính cả bóng, tải lần đầu khoảng 8,7 MB. GLB thiếu hoặc hỏng thì nhân vật trở về hình khối. Xem [số đo chi tiết](../qa/apartment-web.md#trang-phục-theo-gallery).
- Chưa xong: bản deploy trực tuyến chưa có hai GLB nên vẫn hiện hình khối. Chưa đo thời gian tải qua mạng.
- Thử trên Android Chrome và iOS Safari thật. Ghi thiết bị, GPU, trình duyệt, kích thước canvas, FPS và nhiệt độ sau 15 phút. Kiểm tra thao tác hai ngón, xoay màn hình, chuyển nền, mất ngữ cảnh đồ họa và quay về 2D. Mục tiêu 30 FPS trên điện thoại vẫn cần xác minh.

## P9 · Chiều sâu sinh hoạt

Các mục tiêu dưới đây lấy từ [thiết kế căn hộ](3d-apartment.md). Trừ tốc độ sinh hoạt, các mục còn lại chưa có trong code và chưa chốt thứ tự làm.

- **Tốc độ sinh hoạt. Đã có 1×, 2×, 4× và 8×.** Nút nằm cạnh **Tạm dừng**, dùng được ở 2D và 3D, trở về 1× khi mở lại căn hộ. Mỗi hoạt động chỉ tính thời gian, tiền và năng lượng một lần ở mọi tốc độ. Còn một điểm chưa khớp [ADR 0006](../adr/0006-two-scales-of-life-simulation.md): ADR đặt 1× là hai phút game mỗi giây thực, nhưng một hoạt động kéo dài sáu giây lại trừ hai giờ rảnh. Muốn khớp phải kéo dài hoạt động lên 60 giây và cân bằng lại sáu nhu cầu.
- **Tay chân bám đồ vật (IK).** Thử với chiều cao ở hai đầu thang tại máy tính, bếp và tủ lạnh.
- **Cảm xúc có thời hạn.** Kiểm tra ảnh hưởng đến nét mặt, dáng đi và lựa chọn của NPC, và việc cảm xúc tự hết.
- **Âm thanh căn hộ.** Kiểm tra bật tắt, tạm dừng và chuyển sang 2D.
- **Địa điểm đông người.** Mỗi nhân vật hiện tốn khoảng 19 lệnh vẽ và 43.000 tam giác mỗi khung, tính cả bóng. Với ngân sách hiện tại, một cảnh chứa được khoảng bảy người, chưa đạt mục tiêu 8–15. Cần model nhẹ hơn cho người ở xa, sau đó đo lại.

## P10 · Desktop Rust

Để sau phần desktop Rust/Tauri và ứng dụng di động. Khi bắt đầu, dùng bản sao lưu thử để đối chiếu tiền, thời gian, lịch sử giao dịch và bố cục nhà trước và sau khi xuất nhập giữa các môi trường. Kho IndexedDB của các môi trường có thể tách biệt. Chưa có đồng bộ liên thiết bị.
