# Sàn Bất Động Sản Mô Phỏng Thật — Game "Một Đời"

> Thiết kế hệ đầu tư bất động sản (BĐS) mô phỏng như sàn thật, UI nguyên bản (không copy giao diện/logo Batdongsan, Chotot, Zillow, Redfin...). Dữ liệu giá là mô phỏng game theo thành phố/quốc gia, không phải tư vấn đầu tư thật.
> Tích hợp: đồng hồ realtime header (1x = 1 giây thật = 2 phút game), độ khó Dễ/Thường/Khó/Sinh tồn, kinh tế/tầng lớp gia phả, thủ tục tương tác câu hỏi–lựa chọn, ngân hàng/vay, giấy tờ theo tuổi/quốc gia, Shopping/tài sản, map 250 quốc gia, save/revert/nhánh timeline, 6 trụ cột cốt truyện.

---

## 1. Nguyên tắc cốt lõi

1. **Như sàn thật**: listing có ảnh/render, giá, giá/m², diện tích, pháp lý, lịch sử giá, môi giới, thời gian đăng, lượt xem/lưu, trạng thái (đang bán/đã cọc/đã bán/cho thuê).
2. **Không máy in tiền**: mua bán có phí, thuế, thời gian thanh khoản, lãi vay, chi phí giữ nhà; flip sai thời điểm lỗ thật; đòn bẩy cao + lãi suất tăng = áp lực dòng tiền.
3. **Mọi giao dịch là thủ tục tương tác**: xem nhà, đàm phán, đặt cọc, thẩm định vay, công chứng/sang tên đều có NPC + câu hỏi lựa chọn nhiều lượt, không bấm nút là xong.
4. **Pháp lý là gameplay**: sổ đỏ/sổ hồng, quy hoạch, tranh chấp, thế chấp ngân hàng, nhà chưa hoàn công, đất nông nghiệp/lấn chiếm — rủi ro hiện rõ từng phần, phần ẩn phải điều tra mới biết.
5. **Dòng tiền minh bạch**: mọi chỉ số (tỷ suất cho thuê, NOI, cap rate, cash-on-cash, DSCR, IRR ước tính) hiện công thức và giả định, người chơi tự quyết.

## 2. Cấu trúc sàn (UI nguyên bản)

### 2.1. Trang chủ sàn
- Thanh tìm kiếm lớn: nhập khu vực/đường/dự án/từ khóa (hỗ trợ không dấu, alias tên cũ).
- Tab chính: **Mua bán | Cho thuê | Dự án mới | Đấu giá | Danh mục của tôi | Phân tích thị trường**.
- Khu vực nổi bật theo thành phố đang sống + quê quán; tin mới, tin giảm giá, tin sắp đấu giá.
- Chỉ số thị trường thành phố: giá trung vị/m² theo loại, biến động quý/năm, lượng tin đăng, thời gian bán trung bình (DOM), lãi suất vay tham chiếu.

### 2.2. Danh sách listing
- Card listing: ảnh/render chính (≥55% thẻ), badge (Mới/Giảm giá/Độc quyền/Pháp lý rõ/Ngân hàng thanh lý), giá + giá/m², diện tích đất/sàn, phòng ngủ/tắm, hướng, tầng, pháp lý tóm tắt, khu vực, môi giới avatar + đánh giá, thời gian đăng, nút Lưu/So sánh/Chat môi giới.
- Chế độ xem: lưới / danh sách / bản đồ (split view desktop: list trái, map phải; mobile: toggle + bottom sheet).
- Sắp xếp: mới nhất, giá tăng/giảm, giá/m², diện tích, giảm giá nhiều, gần nhất, tỷ suất cho thuê ước tính.
- Virtualized list, lazy-load ảnh; shell-first không treo tải lạnh.

### 2.3. Tìm kiếm & lọc
- Địa lý: quốc gia → tỉnh/bang → quận/huyện → phường/xã → đường/dự án; bán kính quanh điểm (nơi ở/nơi làm/trường học).
- Loại hình: căn hộ chung cư, nhà phố, biệt thự, đất nền, đất nông nghiệp, shophouse, văn phòng, mặt bằng kinh doanh, kho/xưởng, phòng trọ cho thuê, condotel, nhà ở xã hội.
- Khoảng giá, giá/m², diện tích, phòng ngủ/tắm, tầng, hướng, năm xây, nội thất (trống/cơ bản/full), pháp lý (sổ riêng/sổ chung/hợp đồng mua bán/vi bằng/chưa sổ), tình trạng (mới/cũ/cần sửa), người bán (chính chủ/môi giới/ngân hàng/chủ đầu tư), cho vay được không.
- Lọc đầu tư: tỷ suất cho thuê tối thiểu, dòng tiền dương sau vay, dưới giá thị trường X%, gần metro/trường/bệnh viện, quy hoạch hạ tầng sắp tới.
- Lưu bộ lọc + cảnh báo tin mới khớp tiêu chí (thông báo điện thoại), tìm kiếm gần đây.

### 2.4. Bản đồ listing
- Map thành phố (dùng hệ map sẵn có): pin giá rút gọn (vd "3,2 tỷ"), cluster theo zoom, màu theo loại hình/trạng thái.
- Lớp phủ bật/tắt: quy hoạch (đường/metro/công viên/trường/bệnh viện sắp xây), giá trung bình theo khu (heatmap), ngập lụt, tiếng ồn, an ninh, mật độ dân.
- Bấm pin mở thẻ tóm tắt; vẽ vùng tìm kiếm tự do; đo khoảng cách tới nơi ở/nơi làm.
- Listing không có tọa độ chính xác hiện vùng mờ (mô phỏng tin đăng giấu vị trí).

### 2.5. Trang chi tiết listing
- Gallery ảnh/render nhiều góc + tour 3D dollhouse/floor plan (dùng hệ nhà ở sẵn có), video quay nhà mô phỏng.
- Thông số đầy đủ: diện tích đất/sàn, kích thước ngang×dài, số tầng, phòng, hướng, đường trước nhà, năm xây, kết cấu, nội thất kèm theo, tiện ích tòa/khu.
- **Pháp lý chi tiết**: loại sổ, số thửa/tờ (ẩn một phần), mục đích sử dụng đất, thời hạn, thế chấp đang có, quy hoạch 1/500, tranh chấp, hoàn công; mức độ xác minh (môi giới khai / đã kiểm tra giấy tờ / ngân hàng thẩm định).
- **Lịch sử giá**: biểu đồ giá đăng theo thời gian, các lần giảm giá, giá bán các căn tương tự gần đây (comparables), giá trung vị khu vực, nhận định đắt/rẻ so với thị trường kèm độ tin cậy.
- **Ước tính cho thuê**: giá thuê khu vực, tỷ suất gộp/ròng, thời gian trống ước tính.
- **Máy tính vay**: giá, vốn tự có, tỷ lệ vay, lãi suất, kỳ hạn → tiền trả tháng, tổng lãi, DSCR nếu cho thuê.
- Môi giới NPC: avatar, tên, công ty, số tin, đánh giá, thời gian phản hồi; nút Chat/Gọi/Đặt lịch xem nhà/Trả giá.
- Tin tương tự, lịch sử xem, báo cáo tin sai.

## 3. Dữ liệu thị trường mô phỏng

### 3.1. Mô hình giá
- Giá nền theo thành phố × quận × loại hình × chất lượng; hệ số theo vị trí (mặt tiền/hẻm), hướng, tầng, pháp lý, tuổi nhà, nội thất, tiện ích, hạ tầng xung quanh.
- Chu kỳ thị trường theo quý/năm: tăng trưởng, đóng băng, sốt đất, suy giảm; chịu ảnh hưởng lãi suất, GDP mô phỏng, quy hoạch hạ tầng, sự kiện (metro khánh thành, khu công nghiệp mới, thiên tai, siết tín dụng).
- Mỗi listing có giá "thật" ẩn (fair value) và giá đăng lệch theo tính cách người bán/môi giới; đàm phán tốt mua dưới fair value, vội vàng mua hớ.
- Thanh khoản theo loại/khu: căn hộ đô thị bán nhanh, đất xa/ pháp lý yếu rao nhiều quý không ai mua; DOM trung bình hiện trên sàn.

### 3.2. Nguồn listing
- Người bán NPC (chính chủ), môi giới NPC, chủ đầu tư (dự án mới, bán theo đợt, tiến độ thanh toán), ngân hàng thanh lý tài sản thế chấp (giá rẻ, thủ tục khó, có thể có người đang ở), đấu giá thi hành án.
- Listing sinh theo thành phố người chơi sống/quan tâm; số lượng theo quy mô đô thị; tin hết hạn/bán mất khi người chơi chần chừ (NPC khác mua).
- Người chơi đăng bán/cho thuê tài sản của mình: chọn môi giới hoặc tự đăng, chụp ảnh/render, định giá (gợi ý thị trường), nhận liên hệ NPC, đàm phán, chốt.

### 3.3. Dự án mới (off-plan)
- Chủ đầu tư, tiến độ xây dựng theo quý, đợt mở bán, giá theo đợt, tiến độ thanh toán theo giai đoạn, bàn giao chậm, chủ đầu tư yếu tài chính có rủi ro dừng dự án/mất tiền cọc.
- Hợp đồng mua bán, bảo lãnh ngân hàng, sổ hồng chờ cấp sau bàn giao.

## 4. Luồng giao dịch tương tác (câu hỏi–lựa chọn)

### 4.1. Xem nhà
- Đặt lịch qua môi giới (chat hỏi–đáp), đến xem: scene nhà/dollhouse, NPC môi giới/chủ nhà giới thiệu, người chơi chọn hỏi về pháp lý/giá/thương lượng/thời gian bàn giao; phát hiện điểm yếu (ẩm mốc, tiếng ồn, hàng xóm, ngập) tùy kỹ năng quan sát/thuê thẩm định.
- Xem nhiều căn tốn thời gian game; đi xa tốn chi phí; trời mưa/giờ cao điểm ảnh hưởng trải nghiệm.

### 4.2. Đàm phán môi giới/chủ nhà
- Môi giới NPC có tính cách, hoa hồng, mục tiêu riêng (chốt nhanh vs giữ giá), ký ức lần trả giá trước.
- Trả giá nhiều lượt: đề nghị giá, điều kiện thanh toán, thời gian công chứng, để lại nội thất, chia phí; chủ nhà có giá sàn ẩn, mức độ cần bán gấp, có thể từ chối/giữ giá/tăng giá nếu nhiều người hỏi.
- Chiêu trò thị trường: tin ảo giá rẻ dụ khách, môi giới thổi giá, "có người sắp cọc" gây áp lực, kê giá hai bên; người chơi có lựa chọn kiểm chứng (hỏi hàng xóm, tra quy hoạch, yêu cầu xem sổ) tốn thời gian/tiền nhưng giảm rủi ro.
- Đàm phán qua chat điện thoại hoặc gặp trực tiếp; mỗi lượt 3–5 đáp án sắc thái (thân thiện, cứng rắn, lý trí đưa comparables, hào phóng, rút lui).

### 4.3. Đặt cọc
- Hợp đồng đặt cọc: số tiền (thường 5–10%), thời hạn công chứng, điều khoản phạt cọc (mất cọc nếu bỏ, đền gấp đôi nếu chủ nhà đổi ý — theo luật mô phỏng từng quốc gia), điều kiện vay được ngân hàng.
- Rủi ro: cọc cho người không phải chủ, cọc vi bằng, chủ nhà nhận cọc nhiều người; kiểm tra giấy tờ trước cọc là lựa chọn có đánh đổi thời gian.

### 4.4. Vay thế chấp ngân hàng
- Điều kiện: tuổi, thu nhập chứng minh, điểm tín dụng, tỷ lệ trả nợ/thu nhập (DTI), tài sản thế chấp pháp lý rõ, định giá ngân hàng (thường thấp hơn giá mua), bảo hiểm nhà/cháy nổ, bảo hiểm khoản vay.
- Luồng: nộp hồ sơ → thẩm định tài sản (NPC thẩm định viên đến xem) → xét duyệt thu nhập (hỏi–đáp về công việc/nợ khác) → phê duyệt hạn mức/lãi suất (cố định/thả nổi, ưu đãi kỳ đầu) → ký hợp đồng tín dụng → giải ngân cho bên bán.
- Lãi suất thả nổi biến động theo thị trường; trả trước hạn có phí; chậm trả giảm điểm tín dụng, quá hạn dài ngân hàng phát mại nhà.
- Vay mua để ở vs vay đầu tư: điều kiện/lãi khác nhau; khai gian mục đích/thu nhập bị phát hiện có hậu quả.

### 4.5. Công chứng & sang tên
- Kiểm tra sổ, thuế thu nhập cá nhân chuyển nhượng, lệ phí trước bạ, phí công chứng, đăng bộ sang tên; thời gian chờ theo quốc gia/độ khó; hồ sơ thiếu phải bổ sung (thủ tục tương tác).
- Bàn giao nhà: kiểm tra hiện trạng, đồng hồ điện nước, phí quản lý còn nợ, người thuê cũ còn ở, tranh chấp ranh giới.

### 4.6. Sau mua
- Tài sản vào danh mục: giá mua, chi phí vốn hóa, giá trị thị trường cập nhật theo quý, khoản vay còn lại, vốn chủ sở hữu (equity), dòng tiền.
- Bảo trì, sửa chữa, phí quản lý, thuế nhà đất hằng năm, bảo hiểm; nhà xuống cấp nếu bỏ bê.

## 5. Chiến lược đầu tư

### 5.1. Cho thuê dài hạn
- Đăng cho thuê, chọn người thuê NPC (hồ sơ thu nhập, tính cách, lịch sử), đàm phán giá thuê/thời hạn/cọc, hợp đồng.
- Dòng tiền: tiền thuê − phí quản lý − bảo trì − thuế − trống nhà − trả vay = dòng tiền ròng; chỉ số tỷ suất gộp, cap rate, cash-on-cash, DSCR.
- Sự kiện: người thuê chậm trả, hư hỏng, đòi giảm giá, bỏ đi, hàng xóm phàn nàn, tăng giá thuê khi hết hợp đồng; thuê quản lý chuyên nghiệp tốn phí nhưng đỡ việc.
- Nhà trọ/phòng cho thuê: nhiều phòng, tỷ suất cao, quản lý mệt, rủi ro cháy nổ/pháp lý PCCC.

### 5.2. Cho thuê ngắn hạn (kiểu Airbnb)
- Tên nền tảng hư cấu trong game; nội thất đẹp + ảnh tốt + đánh giá khách NPC quyết định lấp đầy theo mùa/lễ hội/du lịch thành phố.
- Chi phí dọn dẹp, nền tảng thu phí, quy định tòa nhà/thành phố có thể cấm cho thuê ngắn hạn; khách gây hư hỏng/tiệc tùng bị phạt.
- So sánh trực tiếp dòng tiền ngắn hạn vs dài hạn trên cùng căn.

### 5.3. Flip (mua sửa bán)
- Mua nhà cũ giá rẻ, dự toán sửa chữa (chọn mức sửa: sơn lại / cải tạo bếp-tắm / cơi nới), thuê thợ NPC, tiến độ + phát sinh chi phí, giấy phép sửa chữa/cơi nới.
- Bán lại sau sửa: giá tăng theo chất lượng sửa + thị trường; giữ lâu tốn lãi vay/phí; flip trong thị trường giảm giá lỗ thật.
- Kỹ năng đàm phán/thẩm định/tay nghề ảnh hưởng dự toán và chất lượng.

### 5.4. Mua giữ tăng giá / đất nền
- Đất theo quy hoạch hạ tầng: mua trước khi metro/đường mở giá tăng, nhưng quy hoạch có thể chậm/hủy, đất dính quy hoạch treo không xây được.
- Phân lô, chuyển mục đích sử dụng đất (thủ tục khó, tốn phí/thời gian, có thể bị từ chối).

### 5.5. Đấu giá & thanh lý ngân hàng
- Phiên đấu giá theo lịch: đặt cọc tham gia, trả giá trực tiếp với NPC, thắng phải thanh toán nhanh; nhà thanh lý có thể đang có người ở/tranh chấp, giá rẻ đổi lấy rủi ro và thời gian xử lý.

### 5.6. Danh mục & phân tích
- Dashboard danh mục: tổng giá trị, nợ, equity, dòng tiền tháng, tỷ suất bình quân, phân bổ theo thành phố/loại hình, biểu đồ giá trị theo năm, cảnh báo lãi suất sắp hết ưu đãi/hợp đồng thuê sắp hết hạn/thuế đến hạn.
- Mô phỏng kịch bản: lãi suất +2%, giá thuê −10%, trống nhà 3 tháng, giá nhà −15% → dòng tiền/equity thay đổi.
- Mục tiêu đầu tư theo giai đoạn đời (căn đầu tiên, dòng tiền thay lương, nghỉ hưu bằng tiền thuê).

## 6. Rủi ro pháp lý & thị trường

| Rủi ro | Tín hiệu cảnh báo | Cách phòng ngừa | Hậu quả |
|---|---|---|---|
| Sổ giả / bán nhà người khác | Giá rẻ bất thường, hối cọc, không cho xem sổ gốc | Kiểm tra sổ tại cơ quan, công chứng | Mất cọc/tiền, kiện tụng dài |
| Quy hoạch treo / giải tỏa | Khu vực có tin đồn, giá thấp hơn mặt bằng | Tra quy hoạch (tốn thời gian/phí) | Không xây/sang tên được, đền bù thấp |
| Tranh chấp thừa kế/ly hôn | Nhiều đồng sở hữu, chủ nhà né tránh | Yêu cầu chữ ký tất cả đồng sở hữu | Giao dịch vô hiệu, kẹt vốn |
| Thế chấp ngân hàng chưa giải | Sổ đang ở ngân hàng | Giải chấp đồng thời khi công chứng | Không sang tên được |
| Nhà chưa hoàn công / xây sai phép | Diện tích thực khác sổ | Đo đạc/thẩm định | Phạt, buộc tháo dỡ phần sai |
| Đất nông nghiệp/lấn chiếm | Giá rất rẻ, vi bằng | Kiểm tra mục đích sử dụng | Không lên thổ cư, bị thu hồi |
| Chủ đầu tư chậm/dừng dự án | Tiến độ ì, tin tức xấu | Chọn CĐT uy tín, bảo lãnh ngân hàng | Kẹt tiền nhiều năm |
| Lãi suất tăng | Hết ưu đãi, thị trường biến động | Vay vừa sức, quỹ dự phòng | Dòng tiền âm, phát mại |
| Thanh khoản kém | DOM khu vực dài | Mua khu có nhu cầu thật | Bán gấp phải giảm sâu |
| Người thuê xấu | Hồ sơ yếu, cọc ít | Sàng lọc, hợp đồng chặt | Nợ tiền thuê, hư nhà |
| Thiên tai/ngập/cháy | Vùng trũng, nhà cũ | Bảo hiểm, kiểm tra hiện trạng | Chi phí sửa lớn, mất giá |
| Thuế/phí thay đổi | Chính sách mới theo năm | Dự phòng dòng tiền | Tỷ suất giảm |

- Mọi rủi ro lớn có 2–3 tín hiệu foreshadowing trước khi nổ (6 trụ cột); độ khó cao tăng xác suất và giảm cảnh báo nhưng không mất tiền vô cớ không dấu hiệu.
- Kiện tụng: thuê luật sư NPC, hòa giải, ra tòa nhiều lượt hỏi–đáp, thời gian kéo dài theo quý, chi phí và kết quả theo chứng cứ người chơi đã thu thập.

## 7. Kinh tế & cân bằng

- Giá nhà theo thành phố neo vào thu nhập trung vị địa phương (hệ kinh tế/tầng lớp): người thu nhập trung bình vay mua căn hộ phải tích lũy đặt cọc nhiều năm; giàu thừa kế mua dễ hơn nhưng thuế thừa kế/quản lý vẫn áp.
- Phí giao dịch mua: trước bạ, công chứng, môi giới (nếu người mua trả), thẩm định, bảo hiểm; bán: thuế chuyển nhượng, môi giới 1–3%, phí trả nợ trước hạn.
- Đòn bẩy tối đa theo độ khó và điểm tín dụng; Sinh tồn: vay khó hơn, lãi cao hơn, thị trường biến động mạnh hơn.
- Chống farm: mua bán liên tục bị phí/thuế bào mòn, giá listing không reset theo reload (seed khóa), đàm phán lặp giảm hiệu quả, môi giới nhớ mặt.
- Thu nhập cho thuê tính thuế; khai thiếu bị truy thu + phạt khi kiểm tra.

## 8. Tích hợp hệ thống khác

- **Map**: listing gắn tọa độ thành phố/quận thật trong dữ liệu 250 quốc gia; chuyển nhà/định cư qua sàn.
- **Ngân hàng/thủ tục**: vay thế chấp dùng Procedure Engine; điểm tín dụng chung.
- **Quan hệ/gia phả**: mua nhà chung với bạn đời, bố mẹ hỗ trợ đặt cọc, thừa kế nhà/đất, tranh chấp chia thừa kế, tặng nhà cho con.
- **Nghề**: môi giới BĐS là nghề chơi được (hoa hồng, KPI, chứng chỉ hành nghề); nhà đầu tư chuyên nghiệp, quản lý cho thuê, flipper.
- **Địa điểm**: văn phòng môi giới, ngân hàng, phòng công chứng, cơ quan đất đai là địa điểm khám phá có NPC.
- **Điện thoại**: app Sàn BĐS, thông báo tin mới/giảm giá/lịch xem nhà/hạn trả vay; chat môi giới/người thuê.
- **Timeline/Life Recap**: mốc mua căn đầu tiên, trả hết nợ, phá sản vì đòn bẩy ghi vào dòng thời gian lịch sử.
- **Tử vong/thừa kế**: nhà đất vào di sản, nợ thế chấp trừ vào tài sản thừa kế.

## 9. UI/UX & hiệu năng

- Desktop: split list–map, panel lọc trái, chi tiết mở overlay phải; mobile: bottom sheet, toggle list/map, card vuốt được.
- Ảnh/render: mỗi listing có thumbnail riêng theo loại hình/phong cách/thành phố (render nguyên bản, không ảnh thật của sàn khác); gallery lazy-load, placeholder mờ dần.
- Biểu đồ lịch sử giá/dòng tiền vẽ canvas nhẹ; số tiền định dạng theo tiền tệ quốc gia nhân vật.
- Tìm kiếm/lọc phản hồi tức thì trên dữ liệu đã tải theo thành phố (chunk theo khu vực), không tải toàn bộ listing thế giới.
- Accessibility: vùng bấm ≥44px, nhãn rõ, không chỉ dùng màu để báo rủi ro (kèm icon/chữ).

## 10. Thứ tự triển khai

1. **Đợt 1**: sàn mua bán + cho thuê cơ bản theo thành phố đang sống, listing/card/chi tiết/lịch sử giá, lọc + bản đồ pin, xem nhà + đàm phán môi giới, đặt cọc/công chứng/sang tên, vay thế chấp cơ bản, danh mục của tôi.
2. **Đợt 2**: cho thuê dài hạn/ngắn hạn đầy đủ, flip sửa chữa, dự án off-plan, đấu giá/thanh lý, rủi ro pháp lý sâu + kiện tụng, dashboard phân tích/kịch bản.
3. **Đợt 3**: nghề môi giới chơi được, đa thành phố/quốc gia đầu tư từ xa + quản lý từ xa, thuế BĐS theo quốc gia chi tiết, sự kiện thị trường lớn (sốt đất/siết tín dụng) theo chu kỳ nhiều năm.

## 11. Acceptance tests

### Sàn & listing
- **RE-01**: Mở sàn thấy listing thành phố đang sống với ảnh, giá, giá/m², diện tích, pháp lý tóm tắt, môi giới; không thẻ toàn chữ.
- **RE-02**: Lọc theo loại hình + khoảng giá + phòng ngủ + pháp lý cho kết quả đúng; xóa lọc khôi phục danh sách.
- **RE-03**: Tìm kiếm không dấu theo khu vực/dự án ra đúng listing; lưu bộ lọc và nhận thông báo khi có tin mới khớp.
- **RE-04**: Bản đồ hiện pin giá + cluster theo zoom; bấm pin mở thẻ; bật lớp quy hoạch/heatmap giá hoạt động.
- **RE-05**: Chi tiết listing có gallery/tour, thông số, pháp lý, lịch sử giá biểu đồ, comparables, ước tính cho thuê, máy tính vay.
- **RE-06**: Listing đã bán/đã cọc đổi trạng thái; chần chừ lâu căn tốt bị NPC mua mất.
- **RE-07**: So sánh tối đa 3 listing cạnh nhau (giá/m², pháp lý, tỷ suất thuê, DOM).

### Giao dịch & đàm phán
- **RE-08**: Đặt lịch xem nhà qua chat môi giới; đến xem phát hiện ít nhất một điểm mạnh/yếu theo hiện trạng.
- **RE-09**: Trả giá nhiều lượt: chủ nhà cần bán gấp chấp nhận thấp hơn; chủ nhà không gấp từ chối giá thấp; kết quả ghi ký ức môi giới.
- **RE-10**: Tin ảo giá rẻ bị phát hiện khi kiểm chứng; không kiểm chứng mà cọc vội có thể mất cọc.
- **RE-11**: Đặt cọc có hợp đồng, thời hạn, điều khoản phạt; bỏ cọc mất tiền, chủ nhà đổi ý đền cọc.
- **RE-12**: Công chứng/sang tên trừ đúng thuế/phí, nhà vào danh mục, sổ đứng tên nhân vật, timeline ghi mốc.

### Vay thế chấp
- **RE-13**: Thiếu thu nhập/điểm tín dụng thấp bị từ chối vay kèm lý do và cách cải thiện.
- **RE-14**: Định giá ngân hàng thấp hơn giá mua làm giảm hạn mức vay thực tế.
- **RE-15**: Lãi thả nổi tăng sau ưu đãi làm tiền trả tháng tăng; cảnh báo trước qua điện thoại.
- **RE-16**: Chậm trả nhiều kỳ giảm điểm tín dụng; quá hạn dài ngân hàng phát mại, mất nhà và equity.
- **RE-17**: Trả nợ trước hạn tính phí; trả hết nợ giải chấp sổ.

### Cho thuê & dòng tiền
- **RE-18**: Đăng cho thuê, sàng lọc người thuê NPC, ký hợp đồng, tiền thuê vào tài khoản đúng lịch.
- **RE-19**: Dashboard hiện tỷ suất gộp/cap rate/cash-on-cash/DSCR khớp công thức từ số liệu thật của căn.
- **RE-20**: Người thuê chậm trả/hư nhà kích hoạt sự kiện xử lý nhiều lựa chọn; trống nhà làm dòng tiền âm đúng số.
- **RE-21**: Cho thuê ngắn hạn lấp đầy theo mùa; tòa nhà cấm cho thuê ngắn hạn bị phạt nếu cố làm.
- **RE-22**: Tăng giá thuê khi hết hợp đồng: người thuê chấp nhận hoặc rời đi theo thị trường/quan hệ.

### Flip, dự án, đấu giá
- **RE-23**: Flip: mua nhà cũ, chọn mức sửa, phát sinh chi phí/tiến độ, bán lại lãi/lỗ khớp giá thị trường lúc bán.
- **RE-24**: Dự án off-plan thanh toán theo đợt; CĐT yếu chậm bàn giao; bảo lãnh ngân hàng bảo vệ một phần tiền.
- **RE-25**: Đấu giá thanh lý: đặt cọc tham gia, trả giá với NPC, thắng thanh toán nhanh, nhà có người ở cần xử lý thêm.

### Rủi ro & pháp lý
- **RE-26**: Mua đất quy hoạch treo không tra cứu → không sang tên/xây được; tra quy hoạch trước phát hiện và tránh được.
- **RE-27**: Tranh chấp thừa kế sau mua dẫn tới hòa giải/tòa án nhiều lượt; kết quả theo chứng cứ.
- **RE-28**: Thiên tai/ngập làm hư nhà; có bảo hiểm được chi trả một phần, không bảo hiểm tự chịu.
- **RE-29**: Siết tín dụng/lãi suất tăng làm giá khu vực giảm, DOM dài ra, flip/đòn bẩy cao chịu lỗ rõ.

### Danh mục, cân bằng, lưu trữ
- **RE-30**: Danh mục tổng hợp giá trị/nợ/equity/dòng tiền đúng tổng từng căn; biểu đồ theo năm.
- **RE-31**: Mô phỏng kịch bản lãi +2%/trống nhà 3 tháng cho số dòng tiền thay đổi đúng công thức.
- **RE-32**: Mua bán lướt liên tục bị phí/thuế làm lỗ ròng; không farm tiền bằng reload (giá/kết quả đàm phán khóa seed).
- **RE-33**: Save/reload/revert giữ listing đã lưu, hợp đồng cọc/vay/thuê, lịch sử giá và trạng thái thị trường.
- **RE-34**: Độ khó Sinh tồn vay khó/lãi cao/thị trường biến động hơn Thường với cùng seed; Dễ ngược lại.
- **RE-35**: Nhân vật chưa đủ tuổi/không có giấy tờ bị khóa mua bán/vay kèm điều kiện mở rõ ràng.
- **RE-36**: Screenshot desktop/mobile: sàn, bản đồ pin, chi tiết listing, máy tính vay, dashboard danh mục — không tràn ngang, đồng hồ header vẫn hiện và tự pause khi đàm phán/công chứng.
