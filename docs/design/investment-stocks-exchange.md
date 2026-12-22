# Một Đời — Sàn cổ phiếu / ETF / trái phiếu mô phỏng

## 1. Mục đích và phạm vi

Tài liệu này đặc tả module đầu tư chứng khoán cho game **Một Đời** theo hướng một terminal giao dịch mô phỏng có cảm giác thật: bảng giá chạy theo thời gian game, biểu đồ nến, chỉ báo kỹ thuật, sổ lệnh, đặt lệnh thị trường/giới hạn/dừng, danh mục, watchlist, tin tức, báo cáo doanh nghiệp, giờ giao dịch, phí, thuế, cổ tức và margin.

Module phải nối với các hệ hiện có:

- Đồng hồ realtime của game, mặc định trung bình chậm; thị trường chỉ chạy trong giờ giao dịch của từng sàn.
- Kinh tế khó, lạm phát, tầng lớp gia đình, thu nhập, nợ và độ khó Dễ / Thường / Khó / Sinh tồn.
- Nghề nghiệp, doanh nghiệp, quan hệ NPC, danh tiếng, pháp lý, mặt tối, timeline, save/revert/nhánh.
- Điện thoại trong game: thông báo giá, lệnh khớp, cổ tức, margin call, tin tức và báo cáo.
- Mỗi quyết định quan trọng có tương tác câu hỏi–đáp án với NPC môi giới, cố vấn, bạn bè, đồng nghiệp hoặc người thân khi phù hợp.

### 1.1. Ranh giới an toàn và tính nguyên bản

- Đây là **mô phỏng trong game**, không phải dữ liệu thị trường thật, không phải khuyến nghị mua/bán và không kết nối tài khoản chứng khoán thật.
- Tên sàn, mã chứng khoán, công ty niêm yết, quỹ và trái phiếu trong game là hư cấu; cơ chế vận hành mô phỏng thị trường thật.
- Giao diện nguyên bản lấy cảm hứng từ terminal giao dịch phổ biến, không sao chép logo, tên thương hiệu, màu nhận diện độc quyền, bố cục độc quyền hoặc asset của sàn/công ty chứng khoán thật.
- Mọi màn hình giao dịch hiển thị nhãn nhỏ **“Mô phỏng — không phải tư vấn tài chính”**.
- Không hiển thị giá thật gắn với mã thật vì có thể gây hiểu nhầm. Nếu sau này dùng tên doanh nghiệp thật trong catalog sản phẩm, phần chứng khoán vẫn tách riêng bằng issuer hư cấu.
- Nội dung giáo dục trong game chỉ giải thích khái niệm và rủi ro; NPC không được hứa lợi nhuận chắc chắn.

## 2. Nguyên tắc thiết kế

1. **Thị trường sống độc lập với người chơi.** Giá biến động do nền kinh tế, ngành, doanh nghiệp, thanh khoản, tin tức, dòng tiền NPC/tổ chức và sự kiện; người chơi không phải trung tâm của mọi biến động.
2. **Không phải máy in tiền.** Lợi nhuận kỳ vọng dài hạn đi kèm biến động, phí, thuế, trượt giá, thanh khoản thấp, phá sản, hủy niêm yết, margin call và rủi ro tập trung.
3. **Minh bạch cơ chế, không lộ tương lai.** UI giải thích vì sao lệnh khớp/trượt giá/bị từ chối; không hiển thị xác suất thắng chắc chắn hoặc tín hiệu “mua ngay”.
4. **Quyết định có đánh đổi.** Mua thêm, bán cắt lỗ, dùng margin, giữ tiền mặt, đa dạng hóa hay tập trung đều có lợi ích và cái giá.
5. **Nhịp game tôn trọng đời sống.** Giao dịch tốn thời gian game, năng lượng và sự chú ý; nghiện giao dịch, stress, mất ngủ và ảnh hưởng quan hệ/công việc nếu lạm dụng.
6. **Deterministic theo seed.** Cùng save, seed, thời gian và hành động cho kết quả nhất quán; reload không reroll giá/lệnh/tin tức.
7. **Shell-first và hiệu năng.** Mở module hiện khung/bảng giá trước; biểu đồ, order book sâu và lịch sử dài tải lười, không treo UI.

## 3. Vũ trụ thị trường mô phỏng

### 3.1. Sàn và khu vực

Game có nhiều sàn hư cấu theo quốc gia/khu vực nhân vật sống hoặc đã mở tài khoản:

| Nhóm sàn | Đặc điểm mô phỏng |
|---|---|
| Sàn nội địa | Cổ phiếu, ETF, trái phiếu chính phủ/doanh nghiệp; tiền tệ địa phương; giờ giao dịch theo múi giờ thành phố |
| Sàn khu vực | Thanh khoản cao hơn, nhiều ngành, yêu cầu hồ sơ/visa/tài khoản quốc tế |
| Sàn toàn cầu | Chỉ số lớn, ETF đa quốc gia, trái phiếu quốc tế; rủi ro tỷ giá và phí chuyển đổi |
| Thị trường trái phiếu | Trái phiếu chính phủ, municipal/địa phương nếu phù hợp, doanh nghiệp, ETF trái phiếu |
| Thị trường phái sinh mô phỏng | Giai đoạn mở rộng: hợp đồng tương lai chỉ số/hàng hóa và quyền chọn đơn giản, khóa theo kinh nghiệm/tài sản/độ khó |

Mỗi sàn có:

- Tên hư cấu, quốc gia, tiền tệ, múi giờ, lịch nghỉ lễ.
- Phiên sáng/chiều hoặc phiên liên tục, phiên khớp lệnh mở/đóng cửa, giao dịch sau giờ nếu sàn hỗ trợ.
- Biên độ giá ngày, lô tối thiểu, bước giá, giới hạn lệnh, quy tắc tạm dừng giao dịch.
- Phí giao dịch, phí lưu ký, thuế bán/cổ tức/lãi trái phiếu theo mô hình quốc gia.
- Điều kiện mở tài khoản: tuổi, giấy tờ, cư trú, chứng minh thu nhập/tài sản, bài kiểm tra kiến thức/rủi ro.

### 3.2. Loại tài sản

#### Cổ phiếu

- Cổ phiếu thường theo ngành: công nghệ/AI, ngân hàng, bán lẻ, năng lượng, y tế, sản xuất, bất động sản, logistics, thực phẩm, giải trí/creator, viễn thông, vật liệu, tiện ích.
- Cổ phiếu ưu đãi ở một số công ty: cổ tức ổn định hơn, quyền biểu quyết thấp.
- Cổ phiếu tăng trưởng, giá trị, cổ tức, vốn hóa lớn/trung/nhỏ, penny/thanh khoản thấp.
- IPO, phát hành thêm, chia tách/gộp cổ phiếu, mua lại cổ phiếu quỹ, sáp nhập, hủy niêm yết, phá sản.

#### ETF và quỹ

- ETF chỉ số rộng, ngành, cổ tức, trái phiếu, quốc tế, hàng hóa.
- Phí quản lý hằng năm, tracking error, premium/discount so với NAV, thanh khoản nhà tạo lập thị trường.
- Quỹ mở mô phỏng mua/bán theo NAV cuối ngày nếu triển khai; không khớp intraday như ETF.

#### Trái phiếu

- Trái phiếu chính phủ ngắn/trung/dài hạn.
- Trái phiếu doanh nghiệp theo xếp hạng tín nhiệm mô phỏng.
- Trái phiếu chuyển đổi giai đoạn mở rộng.
- Coupon, kỳ trả lãi, ngày đáo hạn, mệnh giá, giá sạch/giá bẩn, lãi tích lũy, yield to maturity, duration, rủi ro vỡ nợ/hạ xếp hạng.
- ETF trái phiếu cho người chơi muốn đa dạng hóa mà không chọn từng trái phiếu.

### 3.3. Danh mục chứng khoán tối thiểu

Đợt đầu nên có dữ liệu đủ sâu thay vì hàng nghìn mã rỗng:

- 3 sàn chính.
- 120 cổ phiếu hư cấu, tối thiểu 8 ngành và nhiều mức vốn hóa.
- 24 ETF.
- 36 trái phiếu.
- 8 chỉ số mô phỏng: toàn thị trường, vốn hóa lớn, công nghệ, ngân hàng, cổ tức, trái phiếu, quốc tế, biến động.
- Mỗi issuer có hồ sơ doanh nghiệp, lãnh đạo NPC, lịch sử tài chính, cổ đông lớn, sự kiện và quan hệ với nghề/doanh nghiệp của người chơi.

Đợt mở rộng tăng theo quốc gia, nhưng chỉ thêm mã khi có đủ dữ liệu nền, thanh khoản, tin tức và lịch sử giá sinh nhất quán.

## 4. Hồ sơ chứng khoán

Mỗi mã có trang chi tiết gồm:

### 4.1. Header giá

- Mã, tên công ty/quỹ/trái phiếu, sàn, ngành, tiền tệ.
- Giá khớp gần nhất, thay đổi tuyệt đối/phần trăm, giá mở/cao/thấp/đóng cửa trước.
- Khối lượng, giá trị giao dịch, vốn hóa hoặc AUM, free float.
- Trạng thái: đang giao dịch, tạm dừng, hạn chế, sắp hủy niêm yết, ngoài giờ.
- Thời gian cập nhật theo đồng hồ game và độ trễ dữ liệu theo gói tài khoản.
- Nút Mua / Bán / Thêm watchlist / Cảnh báo giá / So sánh.

### 4.2. Chỉ số cơ bản cổ phiếu

- Doanh thu, lợi nhuận, biên lợi nhuận, EPS, P/E, P/B, ROE, ROA.
- Nợ/vốn chủ sở hữu, dòng tiền tự do, tiền mặt, tỷ lệ chi trả cổ tức, dividend yield.
- Tăng trưởng doanh thu/lợi nhuận 1–5 năm game.
- Beta, biến động 30/90/365 ngày, thanh khoản trung bình.
- Xếp hạng chất lượng/rủi ro mô phỏng kèm giải thích yếu tố, không đưa khuyến nghị mua/bán.
- Báo cáo quý/năm, guidance, kiểm toán, cảnh báo going concern nếu có.

### 4.3. ETF

- Chỉ số tham chiếu, danh mục nắm giữ lớn nhất, phân bổ ngành/quốc gia.
- NAV, premium/discount, phí quản lý, tracking error, AUM, khối lượng.
- Phân phối cổ tức/lãi và lịch chi trả.

### 4.4. Trái phiếu

- Tổ chức phát hành, xếp hạng tín nhiệm, coupon, kỳ hạn còn lại, đáo hạn.
- Giá, yield, duration, lãi tích lũy, mệnh giá tối thiểu.
- Điều khoản mua lại sớm, tài sản bảo đảm, lịch sử trả lãi/vỡ nợ.

## 5. Bảng giá thị trường

### 5.1. Cột mặc định

- Mã / tên.
- Giá khớp, thay đổi, phần trăm thay đổi.
- Giá mua tốt nhất / khối lượng mua.
- Giá bán tốt nhất / khối lượng bán.
- Mở cửa, cao, thấp, đóng cửa trước.
- Khối lượng, giá trị, vốn hóa.
- Trạng thái phiên và cảnh báo sự kiện.

Người chơi có thể chọn cột, ghim cột mã/giá, sắp xếp, lọc theo sàn/ngành/vốn hóa/thanh khoản/cổ tức/biến động, tìm kiếm mã/tên/ngành không dấu.

### 5.2. Nhóm bảng giá

- Watchlist.
- Danh mục đang nắm giữ.
- Tăng mạnh / giảm mạnh.
- Khối lượng đột biến.
- Cổ tức cao.
- IPO mới.
- Trái phiếu sắp đáo hạn/trả coupon.
- ETF.
- Mã có tin tức/báo cáo sắp công bố.

### 5.3. Heatmap và chỉ số

- Heatmap ngành theo vốn hóa và phần trăm thay đổi.
- Thẻ chỉ số có sparkline, độ rộng thị trường số mã tăng/giảm/đứng giá.
- Thanh khoản toàn thị trường, dòng tiền NPC/tổ chức/nước ngoài mô phỏng.
- Đồng hồ phiên: trước giờ, đang giao dịch, nghỉ giữa phiên, khớp đóng cửa, sau giờ, đóng cửa/nghỉ lễ.

Màu tăng/giảm phải kèm dấu +/− và biểu tượng để không phụ thuộc duy nhất vào màu.

## 6. Biểu đồ và phân tích kỹ thuật

### 6.1. Loại biểu đồ

- Nến Nhật.
- Đường, vùng, cột khối lượng.
- Heikin Ashi tùy chọn.
- Khung thời gian: 1 phút, 5 phút, 15 phút, 1 giờ, 1 ngày, 1 tuần, 1 tháng theo thời gian game.
- Thang giá tuyến tính/logarit, điều chỉnh cổ tức/chia tách hoặc giá chưa điều chỉnh.
- Crosshair hiển thị OHLCV, thay đổi, khối lượng và sự kiện tại điểm chọn.
- Zoom/pan, tự động theo giá mới, khóa trục, chụp ảnh biểu đồ vào nhật ký/timeline.

### 6.2. Chỉ báo

- SMA, EMA.
- Bollinger Bands.
- VWAP intraday.
- RSI.
- MACD.
- Stochastic.
- ATR.
- OBV hoặc khối lượng tích lũy.
- Đường hỗ trợ/kháng cự do người chơi vẽ, trendline, Fibonacci thoái lui.
- Marker cổ tức, chia tách, báo cáo, tin tức, lệnh mua/bán của người chơi.

Chỉ báo là công cụ mô tả lịch sử, không phải tín hiệu chắc chắn. Tooltip giải thích ngắn và cảnh báo tín hiệu giả trong thị trường biến động/thanh khoản thấp.

### 6.3. So sánh

- So sánh tối đa 4 mã/chỉ số theo phần trăm thay đổi chuẩn hóa.
- So sánh P/E, tăng trưởng, cổ tức, biến động, nợ và vốn hóa.
- Biểu đồ danh mục so với chỉ số tham chiếu.

## 7. Order book và dữ liệu khớp lệnh

### 7.1. Sổ lệnh

- Hiển thị tối thiểu 10 mức mua/bán tốt nhất; tài khoản nâng cao xem 20 mức.
- Mỗi mức: giá, khối lượng, số lệnh, tổng tích lũy, thanh độ sâu.
- Spread tuyệt đối/phần trăm, mid-price, mất cân bằng mua/bán.
- Cập nhật theo tick mô phỏng nhưng giới hạn tần suất render để không lag; có nút tạm dừng hiển thị mà không dừng thị trường.
- Lệnh của người chơi được đánh dấu trong sổ lệnh.

### 7.2. Time & Sales

- Thời gian, giá, khối lượng, phía chủ động mua/bán ước tính, điều kiện khớp.
- Lọc giao dịch lớn, giao dịch của người chơi, giao dịch thỏa thuận.
- Không tiết lộ danh tính NPC/tổ chức ngoài thông tin công khai mô phỏng.

### 7.3. Thanh khoản và tác động giá

- Mã thanh khoản thấp có spread rộng, khớp một phần, trượt giá và tác động giá khi đặt lệnh lớn.
- Lệnh lớn so với khối lượng trung bình bị chia nhỏ theo thời gian nếu chọn thuật toán mô phỏng VWAP/TWAP giai đoạn mở rộng.
- Nhà tạo lập thị trường rút thanh khoản khi biến động/tin xấu, khiến spread giãn.
- Tạm dừng giao dịch khi tin trọng yếu, biến động cực đoan hoặc lỗi hệ thống mô phỏng.

## 8. Đặt lệnh

### 8.1. Điều kiện mở tài khoản

- Đủ tuổi theo quốc gia, giấy tờ hợp lệ, tài khoản ngân hàng, địa chỉ/cư trú.
- Bài kiểm tra kiến thức và khẩu vị rủi ro bằng câu hỏi lựa chọn.
- Margin/phái sinh cần kinh nghiệm, tài sản tối thiểu, bài kiểm tra riêng và xác nhận rủi ro.
- Trẻ em chỉ có tài khoản giám hộ/ủy thác nếu luật mô phỏng cho phép; không tự giao dịch margin/phái sinh.
- Người chơi có án gian lận tài chính, nợ xấu nghiêm trọng hoặc đang bị điều tra có thể bị hạn chế.

### 8.2. Loại lệnh

| Lệnh | Hành vi |
|---|---|
| Thị trường | Khớp ngay theo giá tốt nhất hiện có; cảnh báo trượt giá/spread trước khi xác nhận |
| Giới hạn | Chỉ mua/bán tại giá tốt hơn hoặc bằng giới hạn; có thể khớp một phần |
| Dừng thị trường | Kích hoạt khi giá chạm ngưỡng, sau đó thành lệnh thị trường |
| Dừng giới hạn | Kích hoạt tại stop price, gửi limit order tại limit price; có rủi ro không khớp khi gap |
| Trailing stop | Ngưỡng dừng dịch chuyển theo giá thuận lợi theo phần trăm/số tiền |
| OCO | Hai lệnh liên kết, một khớp thì hủy lệnh còn lại |
| Bracket | Lệnh vào kèm chốt lời/cắt lỗ |
| IOC/FOK | Khớp ngay toàn bộ/một phần hoặc hủy phần còn lại theo quy tắc |
| Lệnh phiên mở/đóng | Tham gia khớp lệnh mở/đóng cửa |
| Lệnh điều kiện theo sự kiện | Giai đoạn mở rộng: kích hoạt theo chỉ số, ngày báo cáo hoặc giá mã khác |

### 8.3. Thời hạn lệnh

- Trong ngày.
- Đến khi hủy, tối đa theo quy định sàn.
- Đến ngày chọn.
- Chỉ phiên mở/đóng/sau giờ.
- Lệnh hết hạn tự hủy và thông báo; không âm thầm gia hạn.

### 8.4. Phiếu đặt lệnh

Phiếu lệnh hiển thị:

- Mua/Bán, mã, sàn, tiền tệ, giá hiện tại, bid/ask/spread.
- Số lượng, lô tối thiểu, bước giá, giá giới hạn/dừng.
- Ước tính giá trị, phí, thuế, tổng tiền cần hoặc tiền dự kiến nhận.
- Tiền mặt khả dụng, sức mua, margin khả dụng, vị thế hiện có, giá vốn.
- Tác động dự kiến: phần trăm danh mục sau lệnh, tập trung ngành/mã, thanh khoản.
- Cảnh báo: spread rộng, mã biến động, sắp báo cáo, sắp chia cổ tức, hạn chế giao dịch, dùng margin.
- Xác nhận hai bước cho lệnh lớn/margin/bán toàn bộ; có thể tắt xác nhận lệnh nhỏ trong cài đặt.

### 8.5. Vòng đời lệnh

`Nháp → Chờ xác nhận → Đã gửi → Đang chờ → Khớp một phần → Đã khớp / Đã hủy / Hết hạn / Bị từ chối`

- Sửa giá/số lượng phần chưa khớp, hủy lệnh, sao chép lệnh.
- Lý do từ chối rõ: thiếu tiền, vượt biên độ, sai bước giá, mã tạm dừng, tài khoản hạn chế, vượt hạn mức.
- Lịch sử lệnh có thời gian game, giá đặt, giá khớp trung bình, phí/thuế, trượt giá so với giá lúc đặt.
- Lệnh chờ vẫn hoạt động khi người chơi ở địa điểm khác, nhưng tự pause game khi khớp lớn/margin call/tin trọng yếu nếu cài đặt bật.

## 9. Danh mục và kế toán

### 9.1. Tổng quan

- Giá trị tài sản ròng, tiền mặt, giá trị chứng khoán, margin nợ, sức mua.
- Lãi/lỗ chưa thực hiện, đã thực hiện, cổ tức/lãi đã nhận, phí/thuế đã trả.
- Hiệu suất ngày/quý/năm/từ đầu, so với chỉ số tham chiếu.
- Phân bổ theo tài sản, ngành, quốc gia, tiền tệ, mức rủi ro.
- Biểu đồ giá trị danh mục, dòng tiền nạp/rút, drawdown lớn nhất.
- Cảnh báo tập trung: một mã/ngành/tiền tệ chiếm tỷ trọng cao.

### 9.2. Vị thế

Mỗi vị thế có:

- Số lượng, khả dụng, đang chờ bán, bị phong tỏa/cầm cố.
- Giá vốn bình quân, tổng vốn, giá hiện tại, giá trị thị trường.
- Lãi/lỗ chưa thực hiện, cổ tức/lãi đã nhận, ngày mua đầu/gần nhất.
- Tỷ trọng danh mục, beta/biến động đóng góp, thanh khoản.
- Hành động mua thêm, bán, đặt cảnh báo, xem lịch sử giao dịch/lô cổ phiếu.

### 9.3. Phương pháp giá vốn và thuế

- Hỗ trợ giá vốn bình quân mặc định; giai đoạn mở rộng FIFO hoặc chọn lô khi bán.
- Phí mua/bán, thuế bán, thuế cổ tức/lãi, phí lưu ký/quản lý.
- Chuyển lỗ, khấu trừ thuế theo mô hình quốc gia nếu có.
- Báo cáo thuế năm game: giao dịch, cổ tức, lãi trái phiếu, lãi/lỗ đã thực hiện, phí.
- Tỷ giá và lãi/lỗ quy đổi tiền tệ tách khỏi hiệu suất chứng khoán.

### 9.4. Nạp/rút và liên kết ngân hàng

- Nạp/rút qua tài khoản ngân hàng trong game, thời gian xử lý, hạn mức, phí.
- Tiền bán chứng khoán chờ thanh toán T+1/T+2 theo sàn; hiển thị tiền đã khớp nhưng chưa khả dụng.
- Không cho rút tiền đang bảo đảm margin/lệnh chờ nếu làm tài khoản thiếu ký quỹ.
- Lịch sử dòng tiền nối với tài chính cá nhân, nợ, thuế và timeline.

## 10. Watchlist và cảnh báo

- Nhiều watchlist đặt tên, kéo sắp xếp, ghi chú, mục tiêu giá cá nhân, lý do theo dõi.
- Cảnh báo giá chạm/vượt/xuống, phần trăm thay đổi, khối lượng đột biến, RSI, phá vỡ đường trung bình, tin tức, báo cáo, cổ tức, đáo hạn trái phiếu.
- Cảnh báo qua điện thoại, banner, trung tâm thông báo; giờ yên lặng và giới hạn spam.
- Cảnh báo không tự đặt lệnh trừ khi người chơi đã tạo lệnh điều kiện rõ ràng.
- Watchlist của NPC/bạn bè có thể chia sẻ trong game, kèm rủi ro chạy theo đám đông/FOMO.

## 11. Tin tức, báo cáo và sự kiện doanh nghiệp

### 11.1. Nguồn tin mô phỏng

- Công bố doanh nghiệp, báo cáo tài chính, họp cổ đông.
- Ngân hàng trung ương, lạm phát, lãi suất, thất nghiệp, GDP.
- Ngành: giá nguyên liệu, quy định, công nghệ, cạnh tranh.
- Địa chính trị, thiên tai, dịch bệnh, an ninh mạng.
- Tin đồn, mạng xã hội, analyst NPC, short seller report, tin giả/lừa đảo.

Mỗi tin có thời gian, nguồn, độ tin cậy, mã/ngành liên quan, mức tác động kỳ vọng và trạng thái đã xác nhận/chưa xác nhận. Giá có thể phản ứng trước tin chính thức nếu rò rỉ, nhưng không cho người chơi biết chắc hướng đi.

### 11.2. Báo cáo tài chính

- Lịch công bố, kỳ vọng thị trường, kết quả thực tế, guidance.
- Doanh thu/EPS/biên lợi nhuận/dòng tiền/nợ/cổ tức.
- Cuộc gọi báo cáo với CEO/CFO NPC: người chơi chọn câu hỏi, nghe câu trả lời có thể né tránh/mâu thuẫn dữ liệu.
- Sau báo cáo, giá gap, biến động tăng, spread giãn, analyst điều chỉnh dự báo.
- Giao dịch nội gián: nếu người chơi biết thông tin chưa công bố qua nghề/quan hệ và giao dịch, tạo rủi ro điều tra, phạt, tù và mất danh tiếng.

### 11.3. Sự kiện doanh nghiệp

- Cổ tức tiền/cổ phiếu, ngày giao dịch không hưởng quyền, ngày đăng ký, ngày thanh toán.
- Chia tách/gộp cổ phiếu, phát hành quyền mua, phát hành thêm.
- Mua lại cổ phiếu, sáp nhập/thâu tóm, thoái vốn.
- Thay CEO, kiểm toán, kiện tụng, thu hồi sản phẩm, vi phạm dữ liệu.
- Hạ xếp hạng tín nhiệm, chậm trả lãi, tái cấu trúc nợ, phá sản, hủy niêm yết.

## 12. Cổ tức, coupon và dòng tiền

- Lịch cổ tức/coupon trong danh mục và điện thoại.
- Điều kiện nắm giữ đến ngày đăng ký; mua sau ngày không hưởng quyền không nhận kỳ đó.
- Giá điều chỉnh quanh ngày không hưởng quyền theo cơ chế mô phỏng, không tạo lợi nhuận miễn phí.
- Cổ tức tiền vào tiền chờ thanh toán, trừ thuế tại nguồn, có chứng từ.
- Cổ tức cổ phiếu tăng số lượng và điều chỉnh giá vốn.
- Coupon trái phiếu trả định kỳ; lãi tích lũy khi mua/bán giữa kỳ.
- Tái đầu tư cổ tức tự động tùy chọn, có phí/lô tối thiểu/trượt giá.
- Công ty có thể cắt/hủy cổ tức khi lợi nhuận/dòng tiền xấu; trái phiếu có thể chậm/vỡ nợ.

## 13. Margin và bán khống

### 13.1. Điều kiện

- Chỉ tài khoản người lớn đủ điều kiện, kinh nghiệm tối thiểu, tài sản và bài kiểm tra rủi ro.
- Hạn mức theo tài sản, chất lượng tài sản bảo đảm, độ khó và lịch sử tín dụng.
- Mã thanh khoản thấp/biến động cao có tỷ lệ ký quỹ cao hoặc không được margin.
- Lãi margin tính theo ngày game, công bố lãi suất và phí.

### 13.2. Chỉ số margin

- Giá trị tài sản, nợ margin, vốn chủ sở hữu, tỷ lệ ký quỹ hiện tại/duy trì.
- Sức mua margin, số tiền có thể rút, mức giá ước tính gây margin call cho từng vị thế.
- Stress test: danh mục giảm 5/10/20/30% thì vốn còn bao nhiêu.

### 13.3. Margin call và thanh lý

- Cảnh báo sớm qua điện thoại/NPC môi giới.
- Người chơi chọn nạp tiền, bán vị thế, giảm nợ, thương lượng gia hạn hoặc chấp nhận thanh lý.
- Nếu không xử lý trong thời hạn, hệ thống bán tài sản thanh khoản nhất hoặc theo thứ tự đã chọn, có trượt giá/phí.
- Thanh lý có thể để lại nợ âm; nối với ngân hàng, điểm tín dụng, kiện tụng/phá sản cá nhân.
- Độ khó cao: biến động, lãi margin và tốc độ thanh lý khắc nghiệt hơn nhưng vẫn có cảnh báo công bằng.

### 13.4. Bán khống

- Chỉ mã có nguồn vay cổ phiếu, phí vay, ký quỹ cao, giới hạn vị thế.
- Rủi ro short squeeze, cổ tức phải bù cho bên cho vay, bị thu hồi cổ phiếu.
- Khóa ở độ khó Dễ hoặc yêu cầu kinh nghiệm cao; không cho bán khống mã penny/thanh khoản thấp.

## 14. Động cơ giá và cân bằng

### 14.1. Yếu tố tạo giá

Giá mô phỏng kết hợp:

- Lợi nhuận kỳ vọng dài hạn theo loại tài sản/ngành.
- Chu kỳ kinh tế, lãi suất, lạm phát, tỷ giá.
- Kết quả kinh doanh và định giá tương đối.
- Dòng tiền tổ chức/NPC, thanh khoản, tâm lý thị trường.
- Tin tức/sự kiện có độ lớn, độ tin cậy và thời gian hấp thụ.
- Mean reversion từng phần để tránh giá tăng/giảm vô hạn không nguyên nhân.
- Biến động riêng của mã, gap qua đêm, tạm dừng và giới hạn biên độ.

### 14.2. Chống farm và máy in tiền

- Reload/revert không reroll tick, tin tức, khớp lệnh hoặc báo cáo; nhánh revert ghi dấu và có thể khóa thành tích đầu tư.
- Giao dịch tần suất cao chịu phí, spread, trượt giá, thuế, stress và giới hạn thời gian.
- Lệnh lớn tác động giá; mã nhỏ không hấp thụ vốn lớn vô hạn.
- Tin đồn/analyst không chính xác tuyệt đối; chạy theo FOMO có rủi ro mua đỉnh.
- Lợi nhuận quá khứ không bảo đảm tương lai; chuỗi thắng làm tăng tự tin quá mức/storylet cảnh báo.
- Độ khó cao giảm thanh khoản, tăng biến động, phí, thuế, margin call và sự kiện bất lợi; không âm thầm đổi kết quả lệnh đã khớp.

### 14.3. Mục tiêu mô phỏng cân bằng

Kiểm tra bằng nhiều seed và chính sách người chơi:

- Giữ tiền mặt.
- ETF đa dạng hóa dài hạn.
- Chọn cổ phiếu cơ bản.
- Giao dịch ngắn hạn theo chỉ báo.
- Tập trung một mã.
- Dùng margin.
- Trái phiếu/cổ tức.

Báo cáo phân phối lợi nhuận, drawdown, phá sản/margin call, phí/thuế và tỷ lệ thắng theo độ khó. ETF đa dạng hóa nên ổn định hơn giao dịch ngắn hạn/margin, nhưng vẫn có giai đoạn thua lỗ dài.

## 15. Tương tác NPC và câu hỏi–đáp án

### 15.1. NPC liên quan

- Môi giới, cố vấn tài chính, nhân viên ngân hàng.
- CEO/CFO, quan hệ nhà đầu tư, analyst.
- Bạn bè/đồng nghiệp rủ đầu tư, người thân lo lắng, đối tác doanh nghiệp.
- KOL tài chính, nhóm chat, kẻ lừa đảo, short seller.
- Cơ quan quản lý, kiểm toán, luật sư khi có điều tra/tranh chấp.

Mỗi NPC có avatar, tính cách, mục tiêu, xung đột lợi ích, lịch sử tư vấn và ký ức. Môi giới có thể hưởng hoa hồng; KOL có thể được trả tiền quảng bá; cố vấn tốt giảm rủi ro hành vi nhưng thu phí.

### 15.2. Mẫu tương tác

- Mở tài khoản: chọn mục tiêu, thời gian, khẩu vị rủi ro, trả lời kiểm tra kiến thức.
- Trước lệnh lớn: NPC hỏi lý do, tỷ trọng, kế hoạch cắt lỗ, nguồn tiền.
- Sau thua lỗ: chọn giữ/bán/mua thêm, nói chuyện với người thân, kiểm soát stress.
- Tin đồn: kiểm chứng nguồn, hỏi công ty, chờ xác nhận, giao dịch ngay hoặc bỏ qua.
- Margin call: nạp tiền, bán vị thế, thương lượng, vay nóng mặt tối hoặc chấp nhận thanh lý.
- Lừa đảo: cam kết lợi nhuận, nhóm VIP, chuyển tiền ngoài sàn, tài khoản giả; người chơi có thể báo cáo.
- Họp cổ đông: biểu quyết cổ tức, ban lãnh đạo, sáp nhập, phát hành thêm.

Lựa chọn không có đáp án hoàn hảo tuyệt đối; hệ quả nối với tiền, stress, quan hệ, danh tiếng, pháp lý và timeline.

## 16. UI/UX terminal

### 16.1. Desktop/landscape

Bố cục nguyên bản 4 vùng:

- **Header thị trường:** sàn, trạng thái phiên, đồng hồ game, chỉ số chính, tiền mặt/sức mua, tìm kiếm mã, cảnh báo.
- **Cột trái:** watchlist/bảng giá rút gọn, nhóm ngành, chỉ số.
- **Trung tâm:** biểu đồ lớn, khung thời gian, chỉ báo, tin/sự kiện trên biểu đồ.
- **Cột phải:** phiếu đặt lệnh, order book, time & sales.
- **Panel dưới:** vị thế, lệnh chờ, lịch sử, cổ tức/coupon, tin tức/báo cáo.

Các panel có thể thu gọn, đổi kích thước, lưu layout. Chế độ tập trung chỉ biểu đồ + phiếu lệnh; chế độ danh mục ưu tiên bảng vị thế/phân bổ.

### 16.2. Mobile

- Bottom sheet cho đặt lệnh, order book và chi tiết mã.
- Tab: Thị trường / Biểu đồ / Lệnh / Danh mục / Tin tức.
- Bảng giá cột tối thiểu, vuốt ngang có cột mã cố định.
- Nút Mua/Bán cố định nhưng không che đồng hồ realtime/menu chính.
- Vùng bấm tối thiểu khoảng 44px, không tràn ngang toàn trang, không scroll lồng gây kẹt.

### 16.3. Trạng thái và khả năng tiếp cận

- Skeleton khi tải, trạng thái trống, lỗi dữ liệu/thử lại, ngoài giờ, mã tạm dừng.
- Bàn phím: tìm mã, chuyển khung thời gian, mở phiếu lệnh, xác nhận/hủy có phím tắt an toàn.
- Đọc màn hình: giá, thay đổi, trạng thái lệnh có nhãn văn bản.
- Giảm chuyển động: tắt nhấp nháy bảng giá, animation biểu đồ và banner.
- Không dùng màu đỏ/xanh duy nhất để truyền đạt tăng/giảm/lỗi.

### 16.4. Điện thoại trong game

App Đầu tư rút gọn:

- Danh mục, watchlist, biểu đồ sparkline, đặt lệnh cơ bản.
- Thông báo khớp lệnh, cảnh báo giá, cổ tức/coupon, margin call, báo cáo.
- Trả lời nhanh NPC môi giới bằng đáp án chọn.
- Deep link mở terminal đầy đủ khi cần order book/chỉ báo.

## 17. Dữ liệu và kiến trúc mô phỏng

### 17.1. Thực thể chính

- `ExchangeDef`, `TradingCalendar`, `TradingSession`.
- `Issuer`, `Security`, `Stock`, `Etf`, `Bond`.
- `Quote`, `Candle`, `OrderBookLevel`, `TradeTick`.
- `BrokerAccount`, `CashBalance`, `Position`, `TaxLot`.
- `Order`, `OrderFill`, `CorporateAction`, `Dividend`, `CouponPayment`.
- `Watchlist`, `PriceAlert`, `NewsEvent`, `EarningsReport`.
- `MarginAccount`, `MarginCall`, `ShortPosition`.
- `PortfolioSnapshot`, `TaxReport`.

### 17.2. Đồng bộ thời gian

- Một `GameClockState` duy nhất điều khiển header, điện thoại, sàn, NPC và timeline.
- Tick thị trường sinh theo thời gian game đã trôi, không theo số frame render.
- Khi tua nhanh/Sống tiếp +1 Quý, thị trường mô phỏng theo ngày/phiên và dừng ở sự kiện quan trọng: báo cáo lớn, margin call, hủy niêm yết, lệnh điều kiện kích hoạt, cổ tức lớn.
- Tab nền/thiết bị ngủ không cộng dồn biến động âm thầm; khi quay lại hiển thị tóm tắt hoặc pause theo cài đặt.
- Lệnh giới hạn/dừng được kiểm tra theo chuỗi giá mô phỏng, không chỉ giá cuối kỳ, để tránh bỏ qua kích hoạt.

### 17.3. Lưu trữ

- Lưu seed, trạng thái thị trường, lệnh chờ, vị thế, lô thuế, lịch sử giao dịch, cổ tức/coupon, margin và cảnh báo.
- Lịch sử nến dài nén/aggregate theo khung thời gian; không lưu từng tick vô hạn.
- Save/revert/nhánh khôi phục nhất quán thị trường và danh mục; không nhân đôi cổ tức/lệnh khớp.
- Migration save cũ: tiền đầu tư cũ chuyển thành tiền mặt hoặc vị thế ETF mặc định có ghi chú, không mất tài sản âm thầm.

## 18. Tích hợp hệ thống game

- **Kinh tế/tầng lớp:** gia đình giàu có vốn, cố vấn, tài khoản giám hộ; gia đình nghèo phí/tỷ trọng đầu tư ảnh hưởng lớn hơn, dễ bị lừa đảo.
- **Nghề/doanh nghiệp:** công ty người chơi có thể IPO, nhân viên nhận cổ phiếu thưởng, đối thủ niêm yết, giao dịch nội gián bị điều tra.
- **Quan hệ/gia phả:** thừa kế danh mục, tranh chấp tài sản, vợ/chồng quản lý tiền, cho con tài khoản giám hộ.
- **Sức khỏe/stress:** thua lỗ/margin call tăng stress/mất ngủ; thắng lớn có thể gây tự tin quá mức.
- **Pháp lý/mặt tối:** thao túng giá, pump-and-dump, giao dịch nội gián, lừa đảo, rửa tiền; hậu quả điều tra/tù/phạt.
- **Creator/mạng xã hội:** KOL tài chính, livestream phân tích, fan copy trade, scandal dự báo sai.
- **Timeline/Life Recap:** mốc mở tài khoản, lệnh lớn, cổ tức, margin call, phá sản, đạt mục tiêu tài chính.
- **Độ khó:** hệ số biến động, thanh khoản, phí/thuế, lãi margin, độ tin cậy tin tức và tần suất sự kiện.

## 19. Triển khai theo đợt

### Đợt 1 — Terminal chơi được thật

- 1–2 sàn, 60 cổ phiếu, 12 ETF, 18 trái phiếu.
- Bảng giá, biểu đồ nến/khối lượng, SMA/EMA/RSI/MACD/Bollinger/VWAP.
- Order book 10 mức, time & sales.
- Lệnh thị trường/giới hạn/dừng/dừng giới hạn, hủy/sửa, khớp một phần, phí/thuế.
- Danh mục, watchlist, cảnh báo, cổ tức/coupon, tin tức/báo cáo cơ bản.
- Giờ giao dịch, thanh toán T+1/T+2, nạp/rút ngân hàng.

### Đợt 2 — Chiều sâu thị trường

- 3 sàn, 120 cổ phiếu, 24 ETF, 36 trái phiếu.
- Margin, bán khống giới hạn, trailing/OCO/bracket.
- IPO, phát hành thêm, chia tách, sáp nhập, hủy niêm yết/phá sản.
- Báo cáo tài chính sâu, họp cổ đông, analyst/KOL/lừa đảo.
- Thuế/lô cổ phiếu, tỷ giá, tài khoản quốc tế.

### Đợt 3 — Hệ sinh thái

- Phái sinh mô phỏng đơn giản, thuật toán VWAP/TWAP.
- Công ty người chơi IPO, cổ phiếu nhân viên, thâu tóm doanh nghiệp.
- Quỹ mở, tài khoản hưu trí/giám hộ, cố vấn tự động mô phỏng.
- Sự kiện vĩ mô liên quốc gia và khủng hoảng thị trường dài hạn.

## 20. Acceptance tests

### Thị trường và dữ liệu

- **STK-01:** Mở module đầu tư hiện shell/bảng giá trước, không treo UI; biểu đồ/order book tải lười.
- **STK-02:** Header hiện sàn, trạng thái phiên, đồng hồ game, chỉ số, tiền mặt/sức mua và nhãn mô phỏng.
- **STK-03:** Ngoài giờ giao dịch, bảng giá giữ giá đóng cửa, ghi rõ phiên tiếp theo và chỉ cho đặt lệnh chờ hợp lệ.
- **STK-04:** Đổi sàn/múi giờ cập nhật giờ giao dịch, tiền tệ, lịch nghỉ và trạng thái phiên đúng.
- **STK-05:** Tìm kiếm mã/tên/ngành không dấu cho kết quả đúng; lọc/sắp xếp bảng giá không mất cột mã.
- **STK-06:** Heatmap và độ rộng thị trường khớp dữ liệu bảng giá tại cùng thời điểm game.

### Biểu đồ và order book

- **STK-07:** Biểu đồ nến hiển thị OHLCV đúng khung thời gian; crosshair, zoom/pan và marker sự kiện hoạt động.
- **STK-08:** SMA/EMA/Bollinger/VWAP/RSI/MACD tính đúng trên dữ liệu mẫu và có tooltip giải thích.
- **STK-09:** So sánh tối đa 4 mã/chỉ số chuẩn hóa phần trăm, không làm sai trục giá gốc.
- **STK-10:** Order book hiện tối thiểu 10 mức mua/bán, spread, độ sâu tích lũy và lệnh của người chơi.
- **STK-11:** Time & Sales ghi đúng thời gian/giá/khối lượng của giao dịch mô phỏng và giao dịch người chơi.
- **STK-12:** Mã thanh khoản thấp có spread rộng, khớp một phần và trượt giá; UI cảnh báo trước lệnh thị trường.

### Tài khoản và đặt lệnh

- **STK-13:** Chưa đủ tuổi/giấy tờ thì không mở được tài khoản; UI chỉ rõ điều kiện và ngày đủ tuổi.
- **STK-14:** Mở tài khoản yêu cầu kiểm tra kiến thức/rủi ro bằng câu hỏi lựa chọn và lưu hồ sơ rủi ro.
- **STK-15:** Lệnh thị trường mua khớp theo sổ lệnh, trừ tiền/phí/thuế và tạo vị thế đúng.
- **STK-16:** Lệnh giới hạn chưa chạm giá nằm chờ; khi giá chạm, khớp một phần/toàn bộ đúng thứ tự ưu tiên giá-thời gian mô phỏng.
- **STK-17:** Lệnh dừng kích hoạt khi giá chạm ngưỡng; dừng giới hạn có thể không khớp khi gap và UI giải thích.
- **STK-18:** Trailing stop dịch chuyển đúng chiều thuận lợi và không nới ngưỡng khi giá đảo chiều.
- **STK-19:** OCO/bracket hủy hoặc kích hoạt lệnh liên kết đúng khi lệnh chính khớp.
- **STK-20:** Sửa/hủy lệnh phần chưa khớp cập nhật sức mua/vị thế khả dụng; phần đã khớp không bị hoàn tác.
- **STK-21:** Lệnh thiếu tiền, sai bước giá, vượt biên độ, mã tạm dừng hoặc vượt hạn mức bị từ chối với lý do rõ.
- **STK-22:** Phiếu lệnh ước tính giá trị, phí, thuế, tổng tiền, tỷ trọng danh mục và cảnh báo rủi ro trước xác nhận.
- **STK-23:** Lịch sử lệnh ghi giá đặt, giá khớp trung bình, trượt giá, phí/thuế và thời gian game.

### Danh mục, cổ tức và trái phiếu

- **STK-24:** Danh mục tính đúng tiền mặt, giá trị chứng khoán, nợ margin, tài sản ròng, lãi/lỗ đã/chưa thực hiện.
- **STK-25:** Vị thế hiển thị số lượng khả dụng/chờ bán, giá vốn, giá hiện tại, tỷ trọng và lịch sử lô.
- **STK-26:** Nạp/rút nối tài khoản ngân hàng, có thời gian xử lý/hạn mức/phí và không rút tiền đang bảo đảm lệnh/margin.
- **STK-27:** Tiền bán chờ thanh toán T+1/T+2 hiển thị riêng và chỉ khả dụng đúng ngày.
- **STK-28:** Cổ tức chỉ trả cho vị thế đủ điều kiện ngày đăng ký, trừ thuế, vào tiền chờ thanh toán và ghi timeline.
- **STK-29:** Chia tách/gộp/cổ tức cổ phiếu điều chỉnh số lượng, giá vốn và biểu đồ nhất quán.
- **STK-30:** Trái phiếu hiển thị coupon, đáo hạn, yield, duration, lãi tích lũy; mua/bán và trả coupon tính đúng.
- **STK-31:** ETF hiển thị NAV, premium/discount, phí quản lý, phân bổ và phân phối; giá khớp có thể lệch NAV.
- **STK-32:** Báo cáo thuế năm tổng hợp giao dịch, cổ tức, coupon, phí và lãi/lỗ đã thực hiện.

### Tin tức, báo cáo và sự kiện

- **STK-33:** Tin tức có thời gian, nguồn, độ tin cậy, mã/ngành liên quan và tác động giá không bảo đảm hướng chắc chắn.
- **STK-34:** Báo cáo tài chính cập nhật chỉ số cơ bản, kỳ vọng/kết quả/guidance và có thể tạo gap/biến động.
- **STK-35:** Cuộc gọi báo cáo/họp cổ đông có câu hỏi–đáp án nhiều lượt với NPC và ký ức/callback.
- **STK-36:** IPO, phát hành thêm, sáp nhập, hủy niêm yết và phá sản xử lý vị thế/lệnh chờ/tiền mặt nhất quán.
- **STK-37:** Tin giả/lừa đảo/KOL có dấu hiệu kiểm chứng; chạy theo tin đồn có thể thua lỗ và NPC nhớ lịch sử.
- **STK-38:** Giao dịch bằng thông tin nội gián tạo rủi ro điều tra/phạt/danh tiếng, không phải lợi nhuận miễn phí.

### Margin và bán khống

- **STK-39:** Margin chỉ mở cho tài khoản đủ điều kiện và bài kiểm tra rủi ro; mã rủi ro có ký quỹ cao/không được margin.
- **STK-40:** Danh mục margin tính đúng nợ, lãi, vốn chủ sở hữu, tỷ lệ ký quỹ, sức mua và stress test.
- **STK-41:** Margin call gửi cảnh báo sớm, cho lựa chọn nạp tiền/bán vị thế/thương lượng/chấp nhận thanh lý.
- **STK-42:** Thanh lý cưỡng bức có trượt giá/phí, có thể để lại nợ và nối điểm tín dụng/pháp lý.
- **STK-43:** Bán khống trừ phí vay, bù cổ tức, có rủi ro short squeeze/thu hồi cổ phiếu và giới hạn mã.

### Thời gian, cân bằng và lưu trữ

- **STK-44:** Đồng hồ header, điện thoại, sàn, NPC và timeline dùng cùng thời gian game; đổi tốc độ không làm sai phiên giao dịch.
- **STK-45:** Tua nhanh/Sống tiếp mô phỏng lệnh điều kiện theo chuỗi giá và dừng ở margin call/báo cáo/hủy niêm yết quan trọng.
- **STK-46:** Reload không reroll giá, tin tức, khớp lệnh, cổ tức hoặc báo cáo.
- **STK-47:** Save/revert/nhánh khôi phục thị trường, lệnh chờ, vị thế, margin, cổ tức và lịch sử nhất quán, không nhân đôi tiền.
- **STK-48:** Mô phỏng nhiều seed cho thấy giao dịch ngắn hạn/margin có drawdown và phí cao hơn ETF đa dạng hóa; không chiến lược nào thắng chắc chắn.
- **STK-49:** Độ khó cao tăng biến động/phí/thanh khoản thấp/margin risk nhưng vẫn có cảnh báo và đường phục hồi.
- **STK-50:** Giao dịch lạm dụng tăng stress/mất ngủ/ảnh hưởng công việc-quan hệ; nghỉ ngơi/cố vấn giúp giảm rủi ro hành vi.

### UI/UX

- **STK-51:** Desktop terminal có bảng giá, biểu đồ, phiếu lệnh, order book và panel danh mục/lệnh/tin tức; panel thu gọn/lưu layout.
- **STK-52:** Mobile dùng tab/bottom sheet, bảng giá cột mã cố định, nút Mua/Bán không che đồng hồ/menu và vùng bấm đủ lớn.
- **STK-53:** Trạng thái ngoài giờ, tạm dừng, lỗi dữ liệu, trống danh mục/watchlist có hướng dẫn hành động tiếp theo.
- **STK-54:** Tăng/giảm/lỗi không chỉ dựa vào màu; hỗ trợ bàn phím, nhãn đọc màn hình và giảm chuyển động.
- **STK-55:** App điện thoại đồng bộ danh mục/watchlist/cảnh báo/lệnh với terminal; thông báo không spam và tôn trọng giờ yên lặng.

## 21. Tiêu chí nghiệm thu tổng thể

Module đạt khi người chơi có thể:

1. Mở tài khoản đúng điều kiện tuổi/giấy tờ/kiến thức.
2. Xem bảng giá, chỉ số, heatmap, biểu đồ nến/chỉ báo và order book sống theo giờ giao dịch.
3. Đặt, sửa, hủy và theo dõi lệnh thị trường/giới hạn/dừng với phí/thuế/trượt giá minh bạch.
4. Quản lý danh mục, watchlist, cảnh báo, cổ tức/coupon và báo cáo thuế.
5. Đọc tin tức/báo cáo, tương tác NPC và chịu hệ quả của quyết định.
6. Dùng margin/bán khống nếu đủ điều kiện và xử lý margin call.
7. Chơi qua nhiều quý/năm, save/reload/revert mà thị trường/danh mục vẫn nhất quán.
8. Cảm nhận thị trường như một sàn mô phỏng thật nhưng vẫn hiểu rõ đây là game, không phải tư vấn tài chính.
