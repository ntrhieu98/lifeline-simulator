# Căn hộ 3D thử nghiệm

Theo [ADR 0004](../adr/0004-share-one-life-across-2d-and-3d.md), bản thử nghiệm chạy trên web và dùng chung cuộc đời với giao diện 2D. Quy định trong AGENTS.md cho phép thử nghiệm 3D sau cờ tính năng mặc định tắt. Các mục dưới đây là mục tiêu thiết kế.

## Trải nghiệm cần kiểm chứng

- Người chơi tùy chỉnh ngoại hình nhân vật theo phong cách bán hiện thực, với tỷ lệ cơ thể tự nhiên và khuôn mặt biểu cảm. Dùng AI Pose Gallery làm nguồn tham khảo tạo hình.
- Người chơi xoay, thu phóng và di chuyển camera trong một căn hộ có một NPC tự chọn hoạt động.
- Khi người chơi chọn đồ vật hoặc NPC rồi chọn hành động, nhân vật tự đi đến đích và thực hiện các hoạt động theo hàng đợi.
- Kiểm tra đi, đứng, ngồi, ăn uống và ngủ với đồ nội thất tương ứng. Đối chiếu giờ và chỉ số nhân vật với giao diện 2D trên cùng bản lưu.
- Đánh giá hình ảnh, độ mượt và khả năng điều khiển trước khi mở rộng sang khu phố.

## Kiến trúc đã chọn

Theo [ADR 0005](../adr/0005-interactive-locations-and-character-rig.md), phần mô phỏng quản lý vị trí, hàng đợi và tiến trình. Khi chuyển sang 2D lúc nhân vật đang đi đến ghế, nhân vật vẫn tiếp tục hoạt động đã chọn. Kiểm tra khi quay lại 3D để bảo đảm hoạt động không bị thực hiện hai lần.

- Dựng cảnh bằng Three.js, React Three Fiber v9 và Drei. Ưu tiên WebGPU khi tương thích, dự phòng bằng WebGL2 và cho phép chuyển sang 2D.
- Dùng GLB/glTF với bộ xương hình người chuẩn hóa. Bắt đầu với người trưởng thành, chỉnh mặt bằng morph targets và thay riêng tóc, quần áo, giày, phụ kiện. Giai đoạn sau mở rộng sang thay đổi theo tuổi và di truyền ngoại hình.
- Tải từng địa điểm riêng. Sau thử nghiệm một NPC, hướng tới 8–15 nhân vật cùng hiện diện ở một địa điểm. Mô phỏng đơn giản hơn cho NPC ở nơi khác.

## Mục tiêu hiệu năng chưa đo

| Thiết bị | Mục tiêu |
| --- | --- |
| Máy bàn cấu hình tốt | 60 FPS |
| Laptop phổ thông | 30–60 FPS |
| Điện thoại | 30 FPS |
| Thiết bị yếu | Duy trì chế độ 2D |

Tự điều chỉnh bóng, độ phân giải bề mặt, ánh sáng và khoảng cách hiển thị theo khả năng thiết bị.

## Sinh hoạt và tua nhanh

Theo [ADR 0006](../adr/0006-two-scales-of-life-simulation.md), chế độ sinh hoạt 3D có tạm dừng, 1×, 2×, 4× và 8×. Ở 1×, 10 giây thực tương ứng 20 phút trong game. Đây là mục tiêu riêng cho sinh hoạt 3D. Đồng hồ hiện tại vẫn chạy ở 1.280 giây game mỗi giây thực. Khi tua theo ngày hoặc năm, nhân vật tự lo sinh hoạt theo lịch trình.

- Giữ chung năng lượng hiện có. Bổ sung dần năm nhu cầu về ăn uống, vệ sinh cá nhân, bài tiết, giải trí và giao tiếp. Cân bằng từng giai đoạn.
- NPC dùng Utility AI để chấm điểm hành động theo nhu cầu, tính cách, sở thích và lịch trình. Người chơi có thể bật hoặc tắt quyền tự chủ của nhân vật chính.
- Tìm đường bằng A* trên lưới mặt bằng, tránh tường và đồ đạc. Đặt trước vị trí tương tác để hai nhân vật không chiếm cùng một ghế. Dùng động học nghịch (IK) để căn tay và chân với vật thể.
- Khi không thể tới đích, báo cho người chơi. Hành động bị từ chối không mất thời gian, năng lượng hoặc tiền.
- Cảm xúc có thời hạn ảnh hưởng đến lựa chọn, nét mặt, dáng đi và phản ứng của NPC. Sự kiện quan trọng có thể để lại ký ức sau khi cảm xúc qua đi.

## Tạo hình và chuyển động

Theo [ADR 0007](../adr/0007-preserve-character-appearance-across-generations.md), bản thử nghiệm bắt đầu với người trưởng thành. Các mục về tuổi, di truyền và tủ đồ mô tả phạm vi mở rộng.

- Phong cách bán hiện thực Á Đông hiện đại, đa dạng sắc tộc và màu da. Giữ tỷ lệ tự nhiên, nét mặt giàu biểu cảm, tóc chia lọn, trang phục có chất liệu và nếp gấp.
- Trình tạo nhân vật cho phép xoay 360°, chọn mẫu, tạo ngẫu nhiên theo seed và lưu công thức. Giữ 34 thông số khuôn mặt, 6 thông số cơ thể, tùy chỉnh tóc, da, trang điểm, phối đồ theo lớp và phụ kiện.
- Dùng AI Pose Gallery để tham khảo tư thế và tạo hình. Ưu tiên thiết kế nguyên bản. Dựng hình, tạo vật liệu và gắn xương trong Blender, xuất GLB có morph targets, kiểm tra chuyển động và IK trong Three.js. Kiểm tra giấy phép và ghi nguồn trước khi đưa tài nguyên bên thứ ba vào game.
- Mục tiêu ban đầu là 12–15 chuyển động nền thuộc năm nhóm gồm di chuyển, sinh hoạt, giao tiếp, cảm xúc và tương tác đồ vật. Kết hợp chuyển tiếp mượt, cử động mắt và nhịp thở.

### Phạm vi mở rộng

- Các mốc tạo hình gồm 0–2, 3–5, 6–11, 12–17, 18–29, 30–44, 45–59, 60–74 và từ 75 tuổi. Chọn mẫu cơ thể phù hợp, thay đổi dần vóc dáng, khuôn mặt, tóc bạc và nếp nhăn. Giữ nguyên các giới hạn tuổi về nội dung.
- Con có thể thừa hưởng từng nhóm nét từ cha mẹ hoặc ông bà với biến thiên nhỏ. Kiểm tra tính nhất quán khi tải lại và giữ nguyên ngoại hình trong bản lưu cũ.
- Tủ đồ gắn với mua sắm, nghề nghiệp và tài sản. Nhân vật có trang phục ở nhà, đi học, đi làm, thể thao, dự tiệc và đi ngủ. NPC tự chọn theo hoàn cảnh, mùa và thời tiết.

## Nhà ở và khu phố

- Quan sát nhà từ ngoài vào theo kiểu nhà mô hình bán hiện thực. Chuyển tầng và tự ẩn tường che nhân vật. Ánh sáng qua cửa sổ, bóng mềm và đèn tự bật khi tối thể hiện chu kỳ ngày đêm. Bản đầu có âm thanh căn hộ. Các giai đoạn sau thêm thời tiết theo địa lý, gió, người đi đường, xe cộ và âm thanh theo địa điểm.
- Camera có bốn chế độ gồm tổng quan, tự do, theo nhân vật và cận cảnh điện ảnh khi có sự kiện hoặc hội thoại. Hỗ trợ chuột, bàn phím và cảm ứng, tránh vật cản và trả quyền điều khiển ngay khi người chơi thao tác.
- Bản thử nghiệm cho mua, đặt, xoay và di chuyển nội thất. Sau khi tìm đường ổn định, mở rộng sang sơn tường, lát sàn, thay cửa và chia phòng. Giai đoạn cuối cho dựng tường, thêm tầng, cầu thang và sân vườn.
- Đồ vật chuyển động khi sử dụng. Giường dùng để ngủ hoặc nghỉ, tủ lạnh để xem và lấy thực phẩm, bếp để nấu ăn, sofa để ngồi trò chuyện, TV để giải trí. Máy tính phục vụ học tập, làm việc và chơi game. Tủ đồ dùng để thay đồ, gương để chỉnh ngoại hình, bồn rửa để rửa tay hoặc bát, cây cảnh để tưới và chăm sóc. Cân bằng riêng ảnh hưởng của chất lượng đến hiệu quả, độ bền và chi phí bảo trì.
- Giữ bản đồ hiện tại cho hành trình dài. Tổ chức địa điểm theo quốc gia, thành phố và khu phố. Tải riêng nhà ở, nhà hàng xóm, công viên, trường học, văn phòng, quán cà phê, bệnh viện và trung tâm mua sắm. Giữ kiểm tra giờ mở cửa và tuổi hiện có.
- Theo [ADR 0008](../adr/0008-persist-home-layouts-independently-of-models.md), lưu bố cục theo cuộc đời. Kiểm tra khi tải lại, mở bản lưu cũ và chuyển sang người thừa kế. Nhà sở hữu được truyền lại theo luật hiện hành, nhà thuê không tự chuyển cho người thừa kế.
