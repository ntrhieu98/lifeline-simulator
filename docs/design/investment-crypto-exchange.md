# Sàn crypto mô phỏng — Game “Một Đời”

> Phạm vi: thiết kế hệ thống trong game, chạy song song builder. Không sửa artifact trong tài liệu này.  
> Đây là **mô phỏng hư cấu phục vụ gameplay**, không phải dữ liệu thị trường trực tiếp, không phải khuyến nghị mua/bán, không phải tư vấn tài chính thật. Giá, biến động, APY, sự kiện sàn và nhân vật đều do engine game sinh ra.

## 0. Mục tiêu trải nghiệm

Người chơi mở một sàn giao dịch crypto trong game và có cảm giác đang dùng một sàn lớn thật:

- Danh sách thị trường nhiều cặp, tìm kiếm/lọc/sắp xếp, giá và biến động cập nhật theo đồng hồ game.
- Màn hình giao dịch có biểu đồ nến, khung thời gian, chỉ báo cơ bản, order book, recent trades, panel đặt lệnh spot.
- Ví spot/earn, nạp/rút mô phỏng, lịch sử lệnh/giao dịch, DCA, staking/earn, cảnh báo giá.
- Phí maker/taker, spread, trượt giá, thanh khoản, giới hạn lệnh, xác nhận lệnh lớn.
- Biến động mạnh, tin đồn, pump/dump, dự án lừa đảo, khóa rút, sập sàn, bảo trì, hack, depeg stablecoin mô phỏng.
- KYC, tuổi, quốc gia cư trú/quốc tịch, nguồn tiền, thuế và giới hạn rút ảnh hưởng thật tới quyền dùng sàn.
- NPC, điện thoại, quan hệ, nghề nghiệp, độ khó, tầng lớp gia đình, save/revert và dòng thời gian đời người đều nối vào hệ crypto.

Nguyên tắc cốt lõi:

1. **Giống sàn thật về luồng và mật độ thông tin**, nhưng giao diện, tên sàn, logo, màu nhận diện, icon và bố cục chi tiết phải nguyên bản; không sao chép Binance/Coinbase/OKX/Kraken hay bất kỳ sàn thật nào.
2. **Không biến crypto thành máy in tiền.** Lợi nhuận phải đi kèm biến động, phí, thuế, rủi ro thanh khoản, scam, khóa tài khoản/sàn và hậu quả tâm lý/quan hệ.
3. **Mọi số liệu phải giải thích được.** Người chơi xem được vì sao lệnh khớp một phần, vì sao giá thực nhận khác giá hiển thị, phí bao nhiêu, spread bao nhiêu, thuế ước tính bao nhiêu.
4. **Không dùng giá live thật.** Engine mô phỏng từ mốc 01/01/2026, có seed theo cuộc đời/nhánh timeline để save/reload/revert nhất quán và chống reroll.
5. **Không khuyến nghị đầu tư.** UI không có câu kiểu “nên mua ngay”, “kèo chắc thắng”, “lợi nhuận đảm bảo”. Mọi nội dung NPC/KOL quảng bá đều có thể sai hoặc lừa đảo.

---

## 1. Vị trí trong game và điều hướng

### 1.1. Điểm vào

- Menu chính giữ gọn: `Tài sản/Tài chính` → `Đầu tư` → `Crypto`.
- Điện thoại trong game có app `Sàn Crypto` nguyên bản, đồng bộ cùng tài khoản/ví/lệnh với bản desktop.
- Shopping/Tài sản hiển thị crypto như một nhóm tài sản, nhưng giao dịch sâu mở hub crypto riêng.
- Profile hiển thị tổng tài sản ròng gồm tiền mặt, ngân hàng, cổ phiếu, bất động sản, crypto, nợ; bấm vào crypto mở sàn.
- Option/tìm kiếm tính năng nhận từ khóa: `crypto`, `bitcoin`, `BTC`, `ETH`, `coin`, `staking`, `DCA`, `ví`, `sàn`.

### 1.2. Cấu trúc hub

Thanh điều hướng phụ trong hub crypto:

1. **Thị trường** — danh sách cặp, watchlist, top tăng/giảm, thanh khoản, mới niêm yết, sắp hủy niêm yết.
2. **Giao dịch** — chart + order book + recent trades + đặt lệnh.
3. **Ví** — spot, earn/staking, lịch sử nạp/rút/chuyển nội bộ, địa chỉ ví mô phỏng.
4. **DCA** — kế hoạch mua định kỳ.
5. **Earn/Staking** — sản phẩm linh hoạt/khóa kỳ hạn, validator/rủi ro.
6. **Lệnh & Lịch sử** — lệnh mở, lịch sử lệnh, lịch sử khớp, phí, thuế ước tính.
7. **Cảnh báo** — cảnh báo giá/biến động/sự kiện sàn.
8. **Tài khoản & KYC** — cấp xác minh, giới hạn, quốc gia, thuế, bảo mật.
9. **Tin tức/Sự kiện** — tin mô phỏng trong thế giới game, thông báo sàn, cảnh báo scam.

Mobile dùng bottom sheet/tab cuộn ngang; desktop dùng layout 3 cột ở màn hình giao dịch.

### 1.3. Tên sàn và nhận diện

- Tên sàn hư cấu trong game, ví dụ builder chọn một tên nguyên bản như `AuroraX`, `NorthPeak Exchange` hoặc tên tiếng Việt trung tính; không dùng tên/logo/màu/slogan của sàn thật.
- Coin lớn có thể dùng ticker quen thuộc `BTC`, `ETH`, `SOL`, `BNB`… chỉ như mã tài sản mô phỏng; không khẳng định giá thật, không dùng logo chính thức nếu chưa có quyền. Icon coin là hình khối/chữ cái nguyên bản.
- Coin nhỏ/coin rác dùng tên hư cấu nguyên bản để tạo scam, pump/dump, hủy niêm yết mà không vu khống dự án thật.
- Stablecoin mô phỏng dùng tên hư cấu, ví dụ `USDX`, `VNDX`, `EURX`; không tuyên bố được bảo chứng thật.

---

## 2. Điều kiện mở tài khoản: tuổi, KYC, quốc gia

### 2.1. Tuổi và năng lực pháp lý trong game

- Dưới tuổi trưởng thành tài chính của quốc gia cư trú: không mở tài khoản crypto độc lập, không nạp tiền thật trong game, không staking/DCA.
  - Trẻ em/thiếu niên chỉ xem chế độ học tập mô phỏng không dùng tiền, nếu gia đình/trường học mở khóa.
  - Cha mẹ/người giám hộ có thể mở tài khoản giám hộ ở một số quốc gia mô phỏng, giới hạn thấp, không coin rác/đòn bẩy.
- Đủ tuổi nhưng chưa có giấy tờ định danh: chỉ xem thị trường, chưa giao dịch.
- Nhân vật đang bị phong tỏa tài sản, phá sản chưa xử lý, tù giam hoặc bị tòa cấm giao dịch: sàn khóa theo trạng thái pháp lý.
- Độ khó không được bỏ qua khóa tuổi/KYC/đồng thuận.

### 2.2. Cấp KYC

| Cấp | Điều kiện mô phỏng | Quyền |
|---|---|---|
| K0 Chưa xác minh | Chỉ có tài khoản game | Xem giá, watchlist, học mô phỏng; không nạp/giao dịch/rút |
| K1 Cơ bản | Email/SĐT trong game, họ tên, ngày sinh, quốc gia cư trú | Giới hạn nạp/giao dịch/rút thấp; chỉ spot coin lớn |
| K2 Đầy đủ | CCCD/ID/passport còn hạn, ảnh selfie/liveness mô phỏng, địa chỉ | Giới hạn cao hơn, DCA, staking, rút về ngân hàng/ví ngoài |
| K3 Nâng cao | Chứng minh nguồn tiền/thu nhập, khai thuế, nghề nghiệp, giao dịch lớn | Hạn mức cao, OTC mô phỏng, tài khoản doanh nghiệp nếu có công ty |

Luồng KYC là thủ tục tương tác câu hỏi–lựa chọn:

- Chọn quốc gia cư trú/quốc tịch, loại giấy tờ, chụp/tải giấy tờ mô phỏng, kiểm tra hạn giấy tờ.
- NPC/hệ thống hỏi nguồn tiền: lương, kinh doanh, thừa kế, bán tài sản, vay, quà tặng.
- Sai thông tin, giấy tờ hết hạn, địa chỉ không khớp, nguồn tiền không giải thích được → bổ sung hồ sơ, giới hạn thấp hoặc từ chối.
- Khai gian có thể qua tạm thời nhưng bị rà soát trì hoãn, khóa rút, yêu cầu chứng minh, báo cáo thuế/pháp lý.
- KYC hết hạn khi đổi quốc gia cư trú, đổi giấy tờ, giao dịch vượt ngưỡng hoặc sàn yêu cầu rà soát định kỳ.

### 2.3. Quốc gia và pháp lý mô phỏng

Mỗi quốc gia/lãnh thổ có hồ sơ pháp lý crypto mô phỏng, cập nhật theo năm game:

- `allowed`: được giao dịch spot/staking.
- `restricted`: chỉ một số coin, không staking, không quảng bá, giới hạn rút.
- `bank_only`: chỉ mua qua ngân hàng/quỹ, không sàn độc lập.
- `banned`: cấm sàn giao dịch; người chơi chỉ xem hoặc vi phạm pháp luật nếu cố dùng chợ đen/VPN.
- `unclear`: luật chưa rõ, sàn có thể khóa bất ngờ, ngân hàng từ chối nạp/rút.

Yếu tố quyết định:

- Quốc gia cư trú hiện tại, quốc tịch, nơi mở tài khoản, ngân hàng nạp/rút, địa điểm đăng nhập.
- Di cư/đi du lịch dài hạn có thể kích hoạt rà soát KYC, đổi giới hạn, đóng một số sản phẩm.
- Dùng VPN/giấy tờ giả/chợ đen thuộc mặt tối: lợi ích truy cập nhưng rủi ro khóa tiền, lừa đảo, điều tra, án tích.
- Thuế: thuế thu nhập/lãi vốn, khấu trừ tại nguồn, nghĩa vụ khai báo, thuế staking/airdrop, lỗ được bù trừ tùy quốc gia mô phỏng.

UI phải nói rõ: “Luật trong game là mô phỏng, không phải tư vấn pháp lý/thuế thật.”

### 2.4. Bảo mật tài khoản

- Mật khẩu, 2FA mô phỏng, mã chống phishing, danh sách địa chỉ rút tin cậy, khóa rút 24–72 giờ game sau đổi mật khẩu/thiết bị.
- Đăng nhập thiết bị lạ, NPC xin mã OTP, email giả mạo, app giả, link airdrop giả → storylet bảo mật.
- Người chơi chọn chia sẻ seed phrase/mã OTP là lỗi nghiêm trọng, có thể mất ví; game không bao giờ yêu cầu nhập seed thật ngoài đời.
- Điện thoại mất/hỏng, SIM swap mô phỏng, bạn đời/người thân biết mật khẩu tạo rủi ro quan hệ/tài sản.

---

## 3. Danh mục cặp giao dịch

### 3.1. Nhóm tài sản

Tối thiểu khi ra mắt hub:

- **Coin lớn:** BTC, ETH, SOL, XRP, ADA, DOT, LINK, AVAX, LTC, BCH hoặc tương đương mô phỏng.
- **Stablecoin hư cấu:** USDX, VNDX, EURX.
- **Coin hệ sinh thái/game/AI/DePIN/meme hư cấu:** tối thiểu 30 coin nhỏ nguyên bản, thanh khoản và rủi ro khác nhau.
- **Coin mới niêm yết:** biến động cao, spread rộng, giới hạn lệnh thấp.
- **Coin sắp hủy niêm yết:** cảnh báo đỏ, thanh khoản cạn, rút/chuyển bị giới hạn.
- **Token staking/liquid staking hư cấu:** giá lệch nhẹ so với coin gốc, rủi ro depeg/smart contract.

Mục tiêu nội dung: **50–80 cặp giao dịch** ở bản đầy đủ, không cần hiển thị tất cả cùng lúc; lazy-load/virtualized list.

### 3.2. Cặp giao dịch

- Cặp chính: `BTC/USDX`, `ETH/USDX`, `SOL/USDX`, coin nhỏ/`USDX`.
- Cặp tiền địa phương nếu quốc gia cho phép: `BTC/VNDX`, `ETH/VNDX` hoặc quy đổi hiển thị VND.
- Cặp coin/coin chọn lọc: `ETH/BTC`, `SOL/ETH`.
- Mỗi cặp có:
  - Giá cuối, giá bid/ask, spread %, thay đổi 1 giờ/24 giờ/7 ngày game.
  - Khối lượng 24 giờ, thanh khoản, độ sâu sổ lệnh, biến động, vốn hóa mô phỏng.
  - Min order, tick size, lot size, phí maker/taker, trạng thái giao dịch.
  - Mức rủi ro: Thấp/Trung bình/Cao/Rất cao/Scam nghi vấn.
  - Ngày niêm yết, ngày hủy niêm yết nếu có, thông báo sàn.
  - Mô tả ngắn trung tính: công dụng mô phỏng, nguồn cung, cơ chế staking, rủi ro chính; không hứa lợi nhuận.

### 3.3. Danh sách thị trường

Cột desktop:

`Cặp | Giá | 24h % | 24h Cao/Thấp | Khối lượng | Thanh khoản | Spread | Rủi ro | Watchlist`

Tính năng:

- Tìm kiếm theo ticker/tên, lọc coin lớn/stablecoin/meme/AI/game/mới/hủy niêm yết.
- Sắp xếp giá, biến động, khối lượng, thanh khoản, spread.
- Watchlist, ghim cặp, cảnh báo nhanh.
- Badge: `Mới`, `Biến động mạnh`, `Thanh khoản thấp`, `Sắp hủy niêm yết`, `Tạm dừng`, `Chỉ bán`.
- Giá nhấp nháy xanh/đỏ nhẹ khi cập nhật; có tùy chọn giảm chuyển động/tắt nhấp nháy.
- Không dùng màu xanh/đỏ là tín hiệu duy nhất; luôn có dấu `+`/`-`, mũi tên và text.

---

## 4. Engine giá mô phỏng

### 4.1. Đồng hồ và nhịp cập nhật

- Giá tiến triển theo **thời gian game**, không theo giờ thật ngoài đời.
- Mặc định realtime 1x = 1 giây thật = 2 phút game; tick thị trường gom theo phút game, chart cập nhật mượt nhưng không rerender toàn trang mỗi tick.
- Pause game thì giá dừng; tua nhanh 4x/16x thì giá nhảy theo thời gian game đã trôi, sự kiện lớn vẫn dừng hoặc xếp hàng thông báo.
- Tab ẩn/thiết bị ngủ không cộng dồn biến động âm thầm; khi quay lại, engine xử lý khoảng thời gian vắng mặt theo quy tắc đã chốt và tóm tắt biến cố quan trọng.
- Save/reload không reroll giá; revert tạo nhánh timeline với seed/phân kỳ rõ ràng.

### 4.2. Mô hình biến động

Giá mỗi coin gồm các lớp:

1. **Xu hướng thị trường chung:** risk-on/risk-off, chu kỳ tăng/giảm/đi ngang kéo dài tuần–tháng game.
2. **Beta theo BTC/coin lớn:** coin nhỏ biến động mạnh hơn, tương quan thay đổi theo chế độ thị trường.
3. **Thanh khoản:** coin thanh khoản thấp có spread rộng, nến dài, trượt giá cao.
4. **Tin tức/sự kiện:** nâng cấp mạng, ETF mô phỏng, hack, kiện tụng, sàn gặp sự cố, KOL quảng bá, cá voi chuyển ví.
5. **Pump/dump/scam:** coin rác tăng dựng đứng rồi sập, đội lái xả hàng, thanh khoản rút.
6. **Sự kiện vĩ mô game:** lãi suất, lạm phát, khủng hoảng ngân hàng, chiến tranh/thiên tai theo địa điểm, luật crypto thay đổi.
7. **Hành động người chơi:** lệnh rất lớn so với thanh khoản làm giá dịch chuyển và để lại dấu vết; không thể mua/bán vô hạn ở một giá.

Mục tiêu cân bằng:

- Coin lớn vẫn có thể giảm 30–70% trong chu kỳ xấu.
- Coin nhỏ có thể tăng nhiều lần nhưng xác suất về gần 0 cao.
- Stablecoin thường ổn định nhưng có rủi ro depeg hiếm, đặc biệt khi sàn/ngân hàng bảo chứng gặp sự cố.
- Không có lịch giá lặp dễ đoán theo ngày/tháng để farm.
- Độ khó cao tăng spread/phí/biến động bất lợi/scam, nhưng không âm thầm sửa giá chống người chơi.

### 4.3. Dữ liệu nến

Khung thời gian:

- `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W` theo thời gian game.
- Mỗi nến: open/high/low/close/volume, số giao dịch mô phỏng, VWAP nếu cần.
- Khi tua quý/năm, chart vẫn xem được lịch sử; dữ liệu cũ nén theo khung lớn.
- Người chơi xem lại thời điểm mua/bán trên chart bằng marker lệnh.
- Timeline đời người liên kết mốc mua/bán lớn, sập sàn, scam, staking.

---

## 5. Màn hình giao dịch

### 5.1. Layout desktop nguyên bản

Bố cục 3 vùng:

- **Trái:** danh sách cặp/watchlist thu gọn, tìm kiếm nhanh.
- **Giữa:** header cặp, giá lớn, 24h change/high/low/volume, biểu đồ nến, khung thời gian, chỉ báo, marker lệnh/cảnh báo.
- **Phải:** order book, recent trades, panel đặt lệnh; hoặc order book/trades cột hẹp và panel lệnh dưới chart tùy độ rộng.

Header cặp hiển thị:

- Icon coin nguyên bản, `BTC/USDX`, tên tài sản, badge rủi ro/trạng thái.
- Giá cuối, quy đổi tiền địa phương, thay đổi 24h, cao/thấp, khối lượng, spread.
- Nút watchlist, cảnh báo giá, thông tin coin, thông báo sàn liên quan.

### 5.2. Biểu đồ nến

Tính năng tối thiểu:

- Nến xanh/đỏ hoặc màu tùy chọn thân thiện mù màu, volume bars.
- Crosshair hiển thị thời gian game, OHLC, volume, thay đổi %.
- Zoom/pan, reset view, khung thời gian, biểu đồ đường/nến/Heikin-Ashi mô phỏng nếu khả thi.
- Chỉ báo: MA7/MA25/MA99, EMA, Bollinger Bands, RSI, MACD; bật/tắt, không biến chỉ báo thành lời khuyên chắc thắng.
- Đường giá lệnh mở, giá vốn trung bình, cảnh báo giá, marker mua/bán/staking/DCA.
- Vẽ đường xu hướng/ghi chú đơn giản nếu hiệu năng cho phép; lưu theo cặp/cuộc đời.
- Khi giá biến động cực mạnh, chart có banner sự kiện: hack, hủy niêm yết, khóa rút, depeg.

Hiệu năng:

- Canvas/WebGL nhẹ hoặc thư viện chart có license rõ; không render lại toàn bộ UI mỗi tick.
- Giới hạn số nến hiển thị, nén dữ liệu cũ, tắt animation khi máy yếu/giảm chuyển động.
- Mobile chart toàn chiều rộng, order book/trades/lệnh dạng tab hoặc bottom sheet.

### 5.3. Order book

- Hiển thị ask đỏ phía trên, spread ở giữa, bid xanh phía dưới.
- Mỗi mức: giá, lượng, tổng, thanh độ sâu trực quan.
- Chọn độ chính xác giá, gom mức giá, bấm một mức để điền giá vào panel lệnh.
- Order book là mô phỏng thanh khoản; lệnh người chơi lớn sẽ ăn nhiều mức và gây trượt giá thật trong engine.
- Khi thanh khoản cạn: spread giãn, mức giá thưa, cảnh báo “sổ lệnh mỏng”.
- Không hiển thị order book giả không liên quan tới giá khớp; giá khớp market phải tính từ độ sâu này.

### 5.4. Recent trades

- Danh sách giao dịch gần nhất: thời gian game, giá, lượng, phía mua/bán, kích thước tương đối.
- Giao dịch của người chơi được đánh dấu riêng.
- Cá voi/lệnh lớn tạo dấu vết: recent trades dày, giá nhảy, tin đồn/NPC bàn tán.
- Có lọc chỉ giao dịch lớn; không spam hàng nghìn dòng, virtualized list.

---

## 6. Spot trading

### 6.1. Loại lệnh

Tối thiểu:

- **Market:** khớp ngay theo order book, có ước tính trượt giá và giá trung bình.
- **Limit:** đặt giá chờ, khớp một phần/toàn bộ khi thị trường chạm và thanh khoản đủ.
- **Stop-limit / Stop-market:** kích hoạt khi giá chạm ngưỡng; cảnh báo trượt giá khi biến động mạnh.
- **OCO mô phỏng:** chốt lời + cắt lỗ, một lệnh khớp thì hủy lệnh còn lại, nếu engine hỗ trợ.
- **Post-only:** chỉ maker, bị hủy/điều chỉnh nếu sẽ khớp taker ngay.
- **IOC/FOK** là tùy chọn nâng cao nếu không làm UI quá rối.

Không mở margin/futures/đòn bẩy ở giai đoạn đầu. Nếu bổ sung sau, phải có cổng tuổi/KYC/quốc gia, cảnh báo thanh lý, mô phỏng funding, không cho nhân vật nghèo vay quá khả năng và không dùng đòn bẩy làm đường tắt giàu nhanh.

### 6.2. Panel đặt lệnh

Tabs `Mua` / `Bán`, loại lệnh, giá, số lượng coin, tổng tiền, slider % số dư, số dư khả dụng, phí ước tính, giá trung bình ước tính, trượt giá tối đa.

Trước khi xác nhận, hiển thị rõ:

- Cặp, phía mua/bán, loại lệnh.
- Giá đặt/giá thị trường, số lượng, tổng tiền.
- Phí maker/taker ước tính và tài sản trừ phí.
- Spread, trượt giá ước tính, giá khớp trung bình dự kiến.
- Số dư sau lệnh, tỷ trọng danh mục sau lệnh.
- Cảnh báo nếu lệnh >10%/25%/50% tài sản ròng, coin thanh khoản thấp, coin sắp hủy niêm yết, giá lệch mạnh khỏi giá tham chiếu.
- Thuế ước tính khi bán có lãi, nếu quốc gia áp dụng.

Xác nhận hai bước cho lệnh lớn, bán toàn bộ, coin rủi ro rất cao, hoặc khi giá vừa biến động mạnh.

### 6.3. Khớp lệnh

- Market order ăn order book theo từng mức; khớp một phần nếu thanh khoản không đủ và tùy chọn cho phép.
- Limit order vào sổ lệnh, có vị trí hàng đợi mô phỏng; giá chạm chưa chắc khớp ngay nếu thanh khoản thấp.
- Lệnh mở có thể hủy; hủy không mất phí nhưng thời gian chờ và biến động vẫn trôi.
- Lệnh hết hạn theo thời gian game: GTC, ngày, tuần, quý.
- Khi sàn bảo trì/hack/sập: lệnh có thể bị đóng băng, hủy, khớp chậm hoặc không rút được tài sản.
- Mọi khớp lệnh ghi: thời gian, giá, lượng, phí, spread/trượt giá thực tế, số dư trước/sau, liên kết timeline.

### 6.4. Phí, spread, trượt giá

- Phí maker thấp hơn taker; cấp VIP theo khối lượng 30 ngày game và số dư coin sàn hư cấu nếu có.
- Phí hiển thị trước lệnh và trong lịch sử; không có phí ẩn không giải thích.
- Spread là chênh lệch bid/ask; người chơi mua market trả ask, bán market nhận bid.
- Trượt giá tăng theo kích thước lệnh/thanh khoản/biến động; panel lệnh cho đặt mức trượt giá tối đa.
- Coin nhỏ/mới/hủy niêm yết có phí/spread/trượt giá cao hơn.
- Độ khó Khó/Sinh tồn tăng phí/spread và giảm thanh khoản, nhưng UI vẫn minh bạch hệ số.

Ví dụ cân bằng ban đầu để builder hiệu chuẩn:

| Nhóm | Maker | Taker | Spread thường | Ghi chú |
|---|---:|---:|---:|---|
| Coin lớn | 0,08–0,15% | 0,10–0,25% | 0,01–0,10% | Thanh khoản sâu |
| Coin trung bình | 0,15–0,30% | 0,25–0,50% | 0,10–0,60% | Biến động cao hơn |
| Coin nhỏ/meme | 0,30–0,60% | 0,50–1,00% | 0,60–5%+ | Trượt giá lớn |
| Sắp hủy niêm yết | Theo thông báo | Theo thông báo | Rất rộng | Có thể chỉ bán/rút |

### 6.5. Chống fat-finger và lừa giao diện

- Cảnh báo giá limit lệch >5%/10%/20% khỏi giá thị trường.
- Chặn số lượng vượt số dư, dưới min order, sai tick/lot size; giải thích cách sửa.
- Không dùng nút mua/bán gây nhầm màu/vị trí; luôn có text và xác nhận.
- Giá quy đổi tiền địa phương ghi rõ tỷ giá mô phỏng và thời điểm cập nhật.

---

## 7. Ví, nạp/rút và chuyển tài sản

### 7.1. Các ví

- **Ví Spot:** số dư khả dụng, đang khóa trong lệnh mở, đang chờ rút.
- **Ví Earn/Staking:** linh hoạt, khóa kỳ hạn, phần thưởng chưa nhận/đã nhận.
- **Ví Funding/Nạp rút:** tiền pháp định mô phỏng, stablecoin, lịch sử ngân hàng.
- **Ví ngoài mô phỏng:** địa chỉ tự quản, seed phrase không bao giờ nhập thật; chỉ mô phỏng rủi ro mất khóa/gửi sai mạng.

Mỗi tài sản hiển thị: icon, ticker, số lượng, giá quy đổi, giá vốn trung bình, lãi/lỗ chưa thực hiện, tỷ trọng danh mục, trạng thái khóa/rút.

### 7.2. Nạp tiền

- Nạp từ ngân hàng trong game, ví tiền mặt, bán tài sản, thu nhập nghề/creator.
- Điều kiện: KYC, ngân hàng liên kết, nguồn tiền, giới hạn ngày/tháng, quốc gia, điểm tín dụng nếu vay để đầu tư.
- Phí nạp, thời gian chờ, ngân hàng có thể từ chối giao dịch crypto, yêu cầu giải trình.
- Vay tiền mua crypto bị cảnh báo mạnh; độ khó cao ngân hàng có thể từ chối hoặc lãi/phí làm lợi nhuận khó hơn.
- Tiền gia đình cho/thừa kế có lịch sử nguồn tiền; tiền mặt không rõ nguồn bị giới hạn.

### 7.3. Rút tiền/coin

- Rút về ngân hàng, chuyển sang ví ngoài mô phỏng, chuyển nội bộ cho NPC nếu có quan hệ/danh bạ.
- Kiểm tra KYC, giới hạn, địa chỉ, mạng lưới, phí mạng, thời gian xác nhận, khóa rút sau bảo mật.
- Chọn sai mạng/địa chỉ: cảnh báo, có thể mất tài sản nếu cố xác nhận; NPC lừa đảo thường gửi địa chỉ giả.
- Rút lớn kích hoạt rà soát nguồn tiền/thuế, chờ duyệt, câu hỏi tương tác.
- Sàn gặp sự cố: rút chậm, hàng đợi, giới hạn từng phần, đóng băng, bồi thường một phần hoặc mất trắng tùy sự kiện.

### 7.4. Lịch sử ví

- Nạp/rút/chuyển/staking reward/airdrop/phí/thuế, trạng thái chờ/thành công/thất bại/đóng băng.
- Mã giao dịch mô phỏng, thời gian game, địa chỉ rút gọn, phí mạng, liên kết NPC/sự kiện nếu liên quan.
- Xuất sao kê trong game cho thuế/kế toán/doanh nghiệp.

---

## 8. DCA — mua định kỳ

### 8.1. Tạo kế hoạch

Người chơi chọn:

- Coin/cặp, số tiền mỗi kỳ, tần suất ngày/tuần/tháng/quý game, ngày bắt đầu, ngày kết thúc hoặc tổng ngân sách.
- Nguồn tiền: ví spot, ngân hàng, lương/thu nhập tự động trích.
- Điều kiện dừng: giá vượt ngưỡng, số dư thấp, tổng đầu tư đạt trần, coin hủy niêm yết, sàn khóa giao dịch.
- Tùy chọn chỉ mua khi giá giảm X% từ đỉnh gần nhất; UI ghi rõ không đảm bảo lợi nhuận.

### 8.2. Vận hành

- Mỗi kỳ tự đặt market/limit mô phỏng, ghi giá khớp, phí, trượt giá, số coin nhận.
- Thiếu tiền: bỏ kỳ, cảnh báo, không tự vay trừ khi người chơi bật vay rõ ràng và đủ điều kiện.
- DCA vào coin rác/sắp hủy niêm yết bị cảnh báo, có thể tự dừng khi rủi ro vượt ngưỡng.
- Dashboard DCA: tổng đã đầu tư, giá vốn trung bình, số coin, lãi/lỗ, kỳ tiếp theo, lịch sử từng kỳ, biểu đồ tích lũy.
- Tạm dừng/sửa/hủy kế hoạch; sửa đổi ghi timeline.
- NPC bạn đời/gia đình có thể phản ứng nếu DCA chiếm tỷ lệ thu nhập quá lớn, ảnh hưởng tiền nhà/học phí/nợ.

### 8.3. Chống farm DCA

- DCA không loại bỏ rủi ro giảm dài hạn, scam, hủy niêm yết, sập sàn.
- Phí tối thiểu mỗi kỳ khiến DCA số tiền quá nhỏ kém hiệu quả.
- Giá khớp dùng cùng engine/order book, không có giá ưu đãi ẩn.

---

## 9. Staking / Earn

### 9.1. Sản phẩm

- **Linh hoạt:** rút bất cứ lúc nào nhưng APY biến động, có thể chờ xử lý khi thị trường căng thẳng.
- **Khóa 30/60/90/180 ngày game:** APY cao hơn, rút sớm mất thưởng/phạt.
- **Validator staking:** chọn validator mô phỏng theo phí hoa hồng, uptime, rủi ro slashing.
- **Liquid staking:** nhận token đại diện, giao dịch được nhưng có rủi ro depeg/smart contract.
- **Stablecoin earn:** APY thấp hơn, rủi ro sàn/depeg/đối tác cho vay.

Mỗi sản phẩm hiển thị:

- Coin, APY ước tính và khoảng biến động, kỳ hạn, min/max, phí, thời gian mở khóa.
- Rủi ro: giá coin giảm, slashing, validator offline, smart contract, sàn phá sản, khóa rút, thuế thưởng.
- Lịch sử APY mô phỏng, tổng người tham gia, giới hạn còn lại.
- Không dùng từ “lãi đảm bảo”, “không rủi ro”, “thu nhập thụ động chắc chắn”.

### 9.2. Vận hành

- Stake/unstake là thủ tục tương tác khi số tiền lớn: đọc điều khoản, chọn validator, xác nhận khóa, câu hỏi hiểu rủi ro.
- Phần thưởng trả theo ngày/tuần game, tự cộng dồn hoặc nhận thủ công; ghi giá trị tại thời điểm nhận để tính thuế.
- Giá coin giảm có thể làm tổng tài sản giảm dù số coin tăng.
- Sự kiện slashing/hack/validator bị phạt làm mất một phần stake.
- Sàn sập/khóa rút ảnh hưởng cả spot và earn; tài sản staking có thể bị đóng băng lâu hơn.
- NPC/KOL quảng bá APY phi thực tế là dấu hiệu scam; game cho người chơi kiểm tra nguồn, điều khoản, lịch sử.

### 9.3. Cân bằng APY mô phỏng

- Coin lớn linh hoạt: khoảng 1–6%/năm game.
- Coin lớn khóa: khoảng 3–10%/năm game, biến động.
- Stablecoin earn: khoảng 2–8%/năm game, rủi ro đối tác/depeg.
- Coin nhỏ APY hai/ba chữ số phải đi kèm lạm phát nguồn cung, giá giảm, thanh khoản thấp hoặc scam.
- APY >50%/năm gần như luôn là bẫy, Ponzi, token lạm phát hoặc điều kiện rút rất khó.

---

## 10. Danh mục, lãi/lỗ và báo cáo

### 10.1. Portfolio

- Tổng giá trị crypto, tiền mặt/stablecoin, coin lớn/nhỏ, staking, lệnh mở.
- Biểu đồ phân bổ, đường tài sản theo thời gian, drawdown lớn nhất, lãi/lỗ thực hiện/chưa thực hiện.
- Giá vốn trung bình theo FIFO/average cost mô phỏng tùy quốc gia; hiển thị phương pháp tính.
- Tỷ trọng crypto trên tài sản ròng, cảnh báo tập trung quá mức vào một coin/sàn.
- So sánh với giữ tiền mặt/ngân hàng/cổ phiếu/bất động sản trong cùng khoảng thời gian game, chỉ để nhìn lại, không khuyến nghị tương lai.

### 10.2. Thuế và sao kê

- Mỗi bán/swap/staking reward/airdrop tạo bản ghi thuế mô phỏng.
- Ước tính thuế theo quốc gia, năm game, lãi/lỗ, thời gian nắm giữ, thu nhập khác.
- Người chơi có thể thuê kế toán NPC, khai đúng, khai thiếu, trốn thuế; hậu quả trì hoãn gồm phạt, khóa tài khoản, điều tra.
- Doanh nghiệp/creator nhận crypto phải ghi doanh thu, quy đổi, thuế và rủi ro biến động.

### 10.3. Cảnh báo danh mục

- Coin giảm/tăng X% trong 1 giờ/24 giờ.
- Tỷ trọng một coin vượt ngưỡng, stablecoin depeg, sàn khóa rút, coin sắp hủy niêm yết.
- DCA sắp chạy nhưng thiếu tiền, staking sắp mở khóa, KYC sắp hết hạn.
- Cảnh báo gửi qua điện thoại game, có giờ yên lặng, mức ưu tiên, trả lời nhanh/hành động nhanh.

---

## 11. Biến động, scam và sập sàn

### 11.1. Sự kiện thị trường

- Bull run, bear market, đi ngang chán nản, flash crash, short squeeze mô phỏng, cá voi mua/bán, tin ETF/luật/hack.
- Coin mới niêm yết tăng mạnh rồi giảm, airdrop, hard fork, nâng cấp mạng, lỗi cầu nối.
- Stablecoin depeg nhẹ/nặng, sàn tạm dừng cặp, thanh khoản rút khỏi coin nhỏ.
- Sự kiện có foreshadowing 2–3 tín hiệu: khối lượng bất thường, spread giãn, tin đồn, rút tiền chậm, KOL đổi giọng, ví cá voi di chuyển.

### 11.2. Scam và lừa đảo

Các bối cảnh nguyên bản:

- KOL/NPC quảng bá coin rác, nhóm chat “kèo nội bộ”, hứa lợi nhuận cố định.
- Airdrop giả yêu cầu kết nối ví/ký giao dịch, app sàn giả, email/SMS phishing.
- Romance scam: người yêu online dụ nạp crypto, cho tiền, vay tiền, gửi mã OTP.
- Ponzi/staking APY phi thực tế, rút thử được tiền nhỏ rồi khóa tiền lớn.
- Pump-and-dump: NPC rủ mua trước khi “tin lớn”, đội lái xả, thanh khoản biến mất.
- Sàn giả/OTC giả: giá rẻ bất thường, yêu cầu chuyển trước, không rút được.
- Nhân viên hỗ trợ giả xin seed phrase/OTP/điều khiển màn hình.
- Đầu tư hộ qua người quen, quỹ gia đình, doanh nghiệp ma.

Người chơi có lựa chọn kiểm chứng:

- Kiểm tra thông báo sàn chính thức, hợp đồng/token, thanh khoản, lịch sử rút, danh tính NPC, hỏi bạn bè/kế toán/luật sư.
- Thử số tiền nhỏ, đặt giới hạn, từ chối, báo cáo, chặn NPC.
- Nếu bị lừa: mất tiền, stress, xấu hổ, quan hệ rạn nứt, báo cảnh sát/luật sư, khả năng thu hồi thấp, callback nhiều năm sau.

### 11.3. Sập sàn / khóa rút

Chuỗi sự kiện nhiều giai đoạn:

1. Tín hiệu sớm: rút chậm, bảo trì bất thường, spread giãn, tin đồn dự trữ, nhân viên nghỉ việc.
2. Giai đoạn căng thẳng: giới hạn rút, hàng đợi, stablecoin trên sàn lệch giá, hỗ trợ trả lời vòng vo.
3. Đóng băng: tạm dừng nạp/rút/giao dịch một số cặp, lệnh mở bị khóa.
4. Kết quả: khôi phục một phần, bồi thường theo đợt, chuyển giao cho sàn khác, phá sản mất một phần/toàn bộ.
5. Hậu quả dài hạn: kiện tụng, thuế lỗ, truyền thông, NPC cùng mất tiền, danh tiếng, bài học tài chính, timeline/Life Recap.

Công bằng gameplay:

- Không sập sàn hoàn toàn vô cớ không tín hiệu, trừ độ khó Sinh tồn vẫn phải có ít nhất tín hiệu yếu và cơ hội rút một phần.
- Người chơi để toàn bộ tài sản trên một sàn chịu rủi ro cao hơn người chia ví/ngân hàng/sàn khác.
- Revert có thể quay lại trước biến cố nhưng tạo nhánh mới và ghi dấu thành tích/độ khó; không reroll cùng một kết quả bằng reload.

### 11.4. Hủy niêm yết và coin về 0

- Thông báo trước theo mức rủi ro: giảm thanh khoản, chỉ bán, dừng giao dịch, mở rút cuối cùng, xóa cặp.
- Coin scam có thể mất thanh khoản gần như ngay lập tức; order book trống, market sell không khớp.
- Người chơi còn giữ coin sau hủy niêm yết có tài sản kẹt, chỉ bán OTC rủi ro hoặc chờ phục hồi rất thấp.
- NPC từng rủ mua có thể xin lỗi, trốn, đổ lỗi, bị điều tra; quan hệ thay đổi theo ký ức.

---

## 12. NPC, storylet và 6 trụ cột cốt truyện

### 12.1. Vai NPC

- Bạn bè đồng nghiệp rủ đầu tư, sếp trả thưởng crypto, nhân viên ngân hàng cảnh báo, kế toán thuế, luật sư.
- Bạn đời/gia đình lo lắng, xin tiền, giấu nợ, tranh cãi khi thua lỗ/thắng lớn.
- KOL/streamer/creator quảng bá coin, fan hỏi ý kiến, anti-fan bóc phốt.
- Nhân viên sàn, hỗ trợ kỹ thuật, cán bộ KYC, điều tra viên, cảnh sát, thẩm phán.
- Lừa đảo tình cảm, chủ nợ, cá voi, nhà sáng lập coin hư cấu, validator operator.

Mỗi NPC có avatar/model, tính cách, mục tiêu, kiến thức tài chính, lòng tham/sợ hãi, lịch sử lời khuyên đúng/sai, ký ức về tiền đã cho/vay/mất.

### 12.2. Storylet mẫu

- Lương vừa về, bạn thân gửi chart coin tăng 300% và rủ “vào nhanh kẻo lỡ”.
- Bạn đời phát hiện DCA chiếm tiền thuê nhà; chọn giảm DCA, giấu tiếp, bàn kế hoạch tài chính.
- Sàn báo rút chậm trong lúc cần tiền đóng học phí/viện phí; chọn chờ, bán lỗ, vay ngân hàng, xin gia đình.
- KOL từng giúp kiếm lời nay quảng bá coin rác; chọn tin, kiểm chứng, cảnh báo cộng đồng.
- Coin tăng mạnh đủ mua nhà/xe; chọn chốt lời, giữ tiếp, chia một phần cho gia đình, trả nợ.
- Mất tiền scam, người thân trách móc; chọn thú nhận, báo cáo, vay gỡ, cắt quan hệ.
- Thuế crypto đến hạn nhưng tiền đang khóa staking; chọn bán tài sản khác, vay, khai chậm, thuê kế toán.
- Nhân viên công ty xin trả lương crypto; chọn chấp nhận, từ chối, chia tỷ lệ, kiểm tra luật.

### 12.3. Ánh xạ 6 trụ cột

1. **Storylet mô-đun:** kích hoạt theo số dư, tỷ trọng danh mục, lãi/lỗ, nợ, stress, quan hệ, nghề, quốc gia, sự kiện sàn.
2. **NPC ký ức/callback:** NPC nhớ lần rủ đầu tư, vay tiền, cảnh báo, mất tiền, chốt lời; nhắc lại đúng ngữ cảnh.
3. **Đánh đổi:** chốt lời sớm an toàn nhưng tiếc nuối; giữ tiếp có thể giàu hơn hoặc mất; rút khỏi sàn an toàn nhưng mất staking/DCA tiện lợi.
4. **Nhịp vi mô–chu kỳ–bước ngoặt:** tick giá hằng ngày, chu kỳ thị trường theo quý/năm, sập sàn/thắng lớn/mất trắng là bước ngoặt.
5. **Đời thường ấm áp:** bữa cơm gia đình bàn tiền, cà phê với bạn đầu tư, khoảng lặng sau thua lỗ; không spam biến cố.
6. **Bản sắc tích lũy:** trait “kỷ luật DCA”, “đu đỉnh”, “sợ rủi ro”, “mê coin rác”, “cá voi khu phố”; nhà/xe/quà tặng phản ánh thắng/thua.

### 12.4. Mỗi lượt hành động có câu hỏi–đáp án

- Mở KYC, nạp/rút lớn, mua coin rủi ro, staking khóa dài, nghe KOL, xử lý scam, sập sàn đều có đối thoại 2–5 lựa chọn.
- Lệnh spot nhỏ lặp lại có chế độ nhanh, nhưng lệnh lớn/coin rác/giá biến động mạnh bắt xác nhận và câu hỏi rủi ro.
- Đáp án có sắc thái: thận trọng, kiểm chứng, mạo hiểm, hỏi chuyên gia, từ chối, báo cáo, giấu gia đình, thú nhận.
- NPC phản ứng theo tính cách/mood/quan hệ/ký ức; không có đáp án đúng tuyệt đối.

---

## 13. Tích hợp hệ thống game

### 13.1. Kinh tế, tầng lớp và độ khó

- Gia đình giàu có vốn, mạng lưới, kế toán/luật sư, khả năng chịu lỗ; gia đình nghèo mất một khoản nhỏ cũng ảnh hưởng ăn ở/học/y tế.
- Kiếm tiền khó: crypto không thay thế lương đều đặn; thắng lớn hiếm, thua/phí/thuế/scam phổ biến hơn khi thiếu kiến thức.
- Độ khó:
  - **Dễ:** spread/phí thấp hơn, cảnh báo rõ, scam dễ nhận diện, sập sàn có bồi thường cao hơn.
  - **Thường:** cân bằng thực tế mô phỏng.
  - **Khó:** biến động/spread/scam cao hơn, KYC/thuế chặt hơn, thanh khoản thấp hơn.
  - **Sinh tồn:** khủng hoảng thường hơn, khóa rút dài, bồi thường thấp, nhưng vẫn có tín hiệu và đường phục hồi.
- Kỹ năng tài chính, toán, công nghệ, ngoại ngữ, quan hệ chuyên gia giúp đọc rủi ro, không đảm bảo thắng.

### 13.2. Nghề nghiệp và doanh nghiệp

- Trader/analyst/creator tài chính có KPI, khán giả, trách nhiệm pháp lý khi quảng bá.
- Lập trình viên blockchain, bảo mật, validator operator, nhân viên sàn, kế toán crypto là nghề/chứng chỉ riêng.
- Doanh nghiệp nhận thanh toán crypto, trả lương, quản lý quỹ, rủi ro biến động và thuế.
- Thắng/thua crypto ảnh hưởng vốn khởi nghiệp, nợ, uy tín, khả năng vay ngân hàng.

### 13.3. Quan hệ/gia đình

- Cho/vay tiền đầu tư, góp vốn chung, đứng tên tài khoản, chia lãi/lỗ, giấu thua lỗ, ly hôn chia tài sản crypto.
- Thừa kế ví/tài khoản cần di chúc/mật khẩu ủy quyền mô phỏng; mất khóa có thể mất tài sản.
- Bạn đời/người thân có quyền truy cập chung tạo rủi ro và storylet tin tưởng.

### 13.4. Sức khỏe/tâm lý

- Biến động mạnh, mất ngủ xem chart, stress, nghiện giao dịch, FOMO, trầm cảm sau mất tiền.
- Thư giãn, giới hạn thời gian app, cảnh báo giá thay vì canh chart, trị liệu/tư vấn tài chính giúp hồi phục.
- Điện thoại thông báo giá ban đêm ảnh hưởng giấc ngủ nếu không bật giờ yên lặng.

### 13.5. Pháp lý/mặt tối

- Trốn thuế, rửa tiền, chợ đen, VPN vượt cấm, giấy tờ giả, pump-and-dump, lừa đảo người khác.
- Điều tra trì hoãn, đóng băng tài khoản, phạt, tù, án tích, tịch thu tài sản.
- Người chơi có thể làm kẻ lừa đảo nhưng hậu quả pháp lý/quan hệ/danh tiếng nặng; game không thưởng hành vi lừa đảo như đường giàu an toàn.

### 13.6. Save/revert/timeline

- Lưu số dư, lệnh mở, DCA, staking, KYC, cảnh báo, lịch sử giá/nến nén, sự kiện sàn, seed thị trường.
- Revert về trước lệnh/sập sàn tạo nhánh mới; nhánh cũ giữ lịch sử thua/thắng.
- Timeline ghi nạp/rút lớn, mua/bán lớn, DCA bắt đầu/dừng, staking, scam, sập sàn, thuế, thừa kế.
- Life Recap chụp mốc thắng lớn/mất lớn nếu là bước ngoặt, kèm tuổi/mood/bối cảnh.

---

## 14. UI/UX chi tiết

### 14.1. Phong cách

- Dark mode chuyên nghiệp mặc định cho màn hình giao dịch, có light mode.
- Màu nền, màu mua/bán, font số tabular, icon và logo nguyên bản; không sao chép nhận diện sàn thật.
- Số tiền/coin căn phải, dấu phân cách rõ, số thập phân phù hợp từng tài sản.
- Giá lớn dễ đọc; thông tin phụ không lấn át chart/lệnh.
- Badge rủi ro/trạng thái có icon + text, không chỉ màu.

### 14.2. Desktop

- Header hub: tổng tài sản crypto, lãi/lỗ hôm nay, KYC, cảnh báo, nạp/rút nhanh.
- Thị trường: bảng virtualized, lọc/sắp xếp/watchlist.
- Giao dịch: chart trung tâm, order book/trades, panel lệnh cố định, lệnh mở dưới chart.
- Ví/DCA/Staking: thẻ tài sản, biểu đồ phân bổ, bảng lịch sử.
- Phím tắt: tìm cặp, mua/bán, hủy lệnh, đổi khung thời gian; có hướng dẫn và tắt được.

### 14.3. Mobile/điện thoại trong game

- App crypto có màn hình chính: tổng tài sản, watchlist, mua/bán nhanh, DCA/staking, thông báo.
- Màn hình cặp: chart, giá, tab Lệnh/Sổ lệnh/Giao dịch/Thông tin.
- Panel lệnh bottom sheet, nút mua/bán lớn, xác nhận rõ phí/trượt giá.
- Thông báo giá/scam/sập sàn dạng banner/lock screen, trả lời nhanh hoặc mở app.
- Không tràn ngang, vùng bấm tối thiểu khoảng 44px, số liệu không bị bóp chữ.

### 14.4. Trạng thái trống/lỗi

- Chưa KYC: giải thích điều kiện và nút bắt đầu KYC.
- Chưa có tiền: hướng nạp từ ngân hàng, không dụ vay.
- Sàn bảo trì/khóa rút: banner nguyên nhân, thời gian dự kiến, quyền còn dùng được.
- Coin hủy niêm yết: cảnh báo, hạn bán/rút, rủi ro tài sản kẹt.
- Mất mạng trong game/điện thoại hỏng: giá đóng băng có nhãn “dữ liệu cũ”, không khớp lệnh âm thầm.

### 14.5. Accessibility

- Tùy chọn màu nến, giảm nhấp nháy, giảm chuyển động, cỡ chữ, tương phản cao.
- Screen reader đọc giá/biến động/lệnh xác nhận; chart có bảng OHLC thay thế.
- Không dùng hover là cách duy nhất xem thông tin; mobile chạm được mọi tooltip quan trọng.

---

## 15. Dữ liệu và kiến trúc đề xuất

### 15.1. Thực thể chính

- `CryptoAsset`: id, ticker, name, category, risk, supply, staking, status, listedAt, delistAt.
- `TradingPair`: base, quote, tickSize, lotSize, minOrder, makerFee, takerFee, status.
- `Candle`: pairId, timeframe, openTime, OHLCV, trades.
- `OrderBookLevel`: pairId, side, price, quantity, total.
- `Order`: id, pairId, side, type, price, quantity, filled, avgPrice, fee, status, createdAt, expiresAt.
- `Fill`: orderId, price, quantity, fee, slippage, timestamp.
- `WalletBalance`: assetId, available, locked, staked, pendingWithdrawal, avgCost.
- `DcaPlan`: pairId, amount, frequency, nextRunAt, budget, stopRules, status.
- `StakePosition`: assetId, amount, apy, lockUntil, validatorId, rewards, status.
- `KycProfile`: level, country, documentStatus, limits, sourceOfFunds, reviewedAt.
- `ExchangeEvent`: type, severity, startAt, endAt, affectedPairs, withdrawalStatus, compensation.
- `TaxLot`: assetId, acquiredAt, quantity, costBasis, disposedAt, proceeds, gainLoss.

### 15.2. Engine

- Headless simulation core tính giá/order book/khớp lệnh/phí/staking/DCA; UI chỉ hiển thị và gửi lệnh.
- Seed thị trường theo cuộc đời + nhánh timeline + cặp giao dịch; reload không reroll.
- Tick gom theo thời gian game; khi tua nhanh, xử lý sự kiện theo thứ tự và dừng ở quyết định quan trọng.
- Order book sinh từ thanh khoản/biến động/spread, nhưng khớp lệnh phải dùng cùng dữ liệu hiển thị.
- Lưu nến nén, không lưu mọi tick vô hạn; lịch sử lệnh/giao dịch của người chơi giữ đầy đủ.
- Kiểm tra bất biến: số dư không âm, coin/tiền bảo toàn trừ phí/thuế/sự kiện, lệnh khóa đúng số dư, staking không nhân đôi thưởng.

### 15.3. Chống farm/exploit

- Reload không đổi giá/kết quả lệnh/scam/sập sàn.
- Revert tạo nhánh và ghi dấu; độ khó cao giới hạn thành tích nếu lạm dụng quay thời gian.
- Lệnh lớn tự làm giá dịch chuyển, không mua/bán vòng tròn kiếm phí âm.
- DCA/staking không chạy khi pause/tab ẩn ngoài quy tắc thời gian game.
- Coin rác không có lịch pump cố định; NPC tip đúng/sai theo lịch sử và động cơ.
- Giới hạn nạp/rút/KYC/thuế không bỏ qua bằng đổi màn hình/điện thoại.

---

## 16. Nội dung tối thiểu và thứ tự triển khai

### Đợt 1 — Sàn spot chơi được

- KYC K0–K2, quốc gia allowed/restricted/banned mô phỏng.
- 30–50 cặp, thị trường/watchlist/tìm kiếm/lọc.
- Chart nến, khung thời gian, volume, MA/RSI cơ bản.
- Order book, recent trades, market/limit order, lệnh mở/hủy, phí/spread/trượt giá.
- Ví spot, nạp/rút ngân hàng mô phỏng, lịch sử lệnh/giao dịch.
- Cảnh báo giá, thông báo điện thoại, timeline mốc lớn.

### Đợt 2 — DCA, staking, rủi ro

- DCA đầy đủ, staking linh hoạt/khóa, validator, thưởng/thuế.
- Coin nhỏ/meme/AI/game hư cấu, niêm yết/hủy niêm yết, pump/dump.
- Scam NPC/KOL/romance/phishing, kiểm chứng và báo cáo.
- Sập sàn/khóa rút nhiều giai đoạn, bồi thường/mất một phần.
- Portfolio, lãi/lỗ, thuế, sao kê, cảnh báo tập trung.

### Đợt 3 — Sâu hệ thống

- 50–80 cặp, stop/OCO/post-only, nhiều sàn/ví ngoài mô phỏng.
- Nghề trader/creator/blockchain, doanh nghiệp nhận crypto, thừa kế ví.
- Pháp lý/mặt tối, điều tra, rửa tiền/trốn thuế, tòa án.
- Sự kiện vĩ mô/luật theo quốc gia, stablecoin depeg, liquid staking.
- Mô phỏng cân bằng nhiều seed/độ khó/tầng lớp và tinh chỉnh.

---

## 17. Acceptance tests

### Điều kiện/KYC/quốc gia

- **CRYPTO-01:** Nhân vật dưới tuổi tài chính của quốc gia cư trú không mở được tài khoản giao dịch; UI hiện tuổi yêu cầu, ngày đủ điều kiện và chế độ học mô phỏng nếu có.
- **CRYPTO-02:** K0 chỉ xem thị trường/watchlist; nạp, đặt lệnh, DCA, staking, rút đều bị khóa với lý do rõ ràng.
- **CRYPTO-03:** KYC K1 bằng giấy tờ còn hạn mở giới hạn thấp; giấy tờ hết hạn/sai thông tin bị yêu cầu bổ sung, không cấp quyền âm thầm.
- **CRYPTO-04:** KYC K2 mở DCA/staking/rút ví ngoài; K3 yêu cầu nguồn tiền khi giao dịch lớn.
- **CRYPTO-05:** Quốc gia `banned` chặn giao dịch hợp pháp; dùng VPN/chợ đen mở nhánh mặt tối có rủi ro điều tra/khóa tiền.
- **CRYPTO-06:** Đổi quốc gia cư trú kích hoạt rà soát KYC và thay đổi giới hạn/sản phẩm/thuế đúng hồ sơ nước mới.
- **CRYPTO-07:** Khai gian nguồn tiền có thể bị phát hiện trì hoãn, khóa rút và yêu cầu chứng minh; reload không xóa rà soát.

### Thị trường/chart/order book

- **CRYPTO-08:** Danh sách thị trường có tối thiểu 30 cặp ở đợt 1 và 50 cặp ở bản đầy đủ, tìm kiếm/lọc/sắp xếp/watchlist hoạt động.
- **CRYPTO-09:** Mỗi cặp hiển thị giá, bid/ask, spread, 24h change/high/low, volume, thanh khoản, rủi ro và trạng thái giao dịch.
- **CRYPTO-10:** Chart nến đổi được `1m/5m/15m/1H/4H/1D/1W`, có volume, crosshair OHLC và marker lệnh của người chơi.
- **CRYPTO-11:** MA/RSI hoặc chỉ báo cơ bản bật/tắt được; UI không ghi chỉ báo là tín hiệu chắc thắng.
- **CRYPTO-12:** Order book hiển thị ask/spread/bid, độ sâu và bấm mức giá điền vào panel lệnh.
- **CRYPTO-13:** Recent trades cập nhật theo thời gian game, đánh dấu giao dịch của người chơi và lệnh lớn.
- **CRYPTO-14:** Pause game làm giá/chart/order book dừng; 1x/4x/16x làm giá tiến triển đúng thời gian game, không nhảy theo giờ thật ngoài đời.
- **CRYPTO-15:** Reload cùng save không reroll giá; revert tạo nhánh timeline và lịch sử giá/lệnh của nhánh cũ vẫn xem được.

### Spot/phí/trượt giá

- **CRYPTO-16:** Market buy khớp theo ask/order book, hiển thị giá trung bình, phí, spread và trượt giá thực tế sau khớp.
- **CRYPTO-17:** Market sell nhận bid, không nhận giá cuối nếu spread rộng; lịch sử giải thích chênh lệch.
- **CRYPTO-18:** Lệnh lớn hơn thanh khoản bị trượt giá/khớp một phần đúng độ sâu sổ lệnh, không khớp toàn bộ ở một giá phi thực tế.
- **CRYPTO-19:** Limit order chờ khớp, khớp một phần, hủy được và khóa/mở khóa số dư đúng.
- **CRYPTO-20:** Stop-limit/stop-market kích hoạt đúng ngưỡng và cảnh báo trượt giá khi biến động mạnh.
- **CRYPTO-21:** Panel lệnh chặn thiếu số dư, dưới min order, sai tick/lot size và cảnh báo giá lệch thị trường.
- **CRYPTO-22:** Lệnh >25% tài sản ròng hoặc coin rủi ro rất cao yêu cầu xác nhận hai bước/câu hỏi rủi ro.
- **CRYPTO-23:** Phí maker/taker, cấp VIP và tài sản trừ phí hiển thị trước lệnh và khớp với lịch sử sau lệnh.
- **CRYPTO-24:** Coin tạm dừng/chỉ bán/hủy niêm yết không đặt được lệnh mua; UI hiện hạn bán/rút và rủi ro tài sản kẹt.

### Ví/nạp/rút/bảo mật

- **CRYPTO-25:** Nạp từ ngân hàng trừ đúng tiền, phí, thời gian chờ và giới hạn KYC/quốc gia.
- **CRYPTO-26:** Ngân hàng từ chối nạp crypto hoặc yêu cầu giải trình nguồn tiền trong bối cảnh phù hợp; người chơi có lựa chọn xử lý.
- **CRYPTO-27:** Rút về ngân hàng/ví ngoài kiểm tra địa chỉ/mạng/phí/giới hạn/khóa bảo mật; sai mạng có cảnh báo mất tài sản.
- **CRYPTO-28:** Rút lớn kích hoạt rà soát nguồn tiền/thuế và hàng đợi duyệt, không hoàn tất tức thì vô điều kiện.
- **CRYPTO-29:** NPC/email giả xin OTP/seed phrase kích hoạt storylet bảo mật; chia sẻ thông tin có hậu quả mất tiền, từ chối/báo cáo bảo vệ tài khoản.
- **CRYPTO-30:** Lịch sử ví ghi nạp/rút/chuyển/phí/thuế/trạng thái và liên kết timeline cho giao dịch lớn.

### DCA/staking

- **CRYPTO-31:** Tạo DCA chọn coin/số tiền/tần suất/nguồn tiền/ngày kết thúc/điều kiện dừng; kỳ tiếp theo hiển thị đúng.
- **CRYPTO-32:** DCA chạy đúng lịch thời gian game, khớp qua order book, ghi phí/trượt giá/giá vốn trung bình từng kỳ.
- **CRYPTO-33:** DCA thiếu tiền thì bỏ kỳ/cảnh báo, không tự vay hoặc tạo tiền âm.
- **CRYPTO-34:** DCA coin sắp hủy niêm yết/scam bị cảnh báo và tự dừng theo quy tắc người chơi đã đặt.
- **CRYPTO-35:** Staking linh hoạt/khóa hiển thị APY biến động, kỳ hạn, phí, mở khóa, rủi ro slashing/sàn/depeg trước khi stake.
- **CRYPTO-36:** Phần thưởng staking cộng đúng theo thời gian game, ghi giá trị/thuế; rút sớm khóa kỳ hạn bị phạt/mất thưởng đúng điều khoản.
- **CRYPTO-37:** Giá coin giảm làm tổng giá trị staking giảm dù số coin tăng; portfolio phản ánh đúng.
- **CRYPTO-38:** APY phi thực tế từ NPC/KOL được đánh dấu rủi ro scam và có lựa chọn kiểm chứng trước khi nạp.

### Biến động/scam/sập sàn

- **CRYPTO-39:** Coin lớn có chu kỳ tăng/giảm/đi ngang và drawdown sâu; không tăng đều để farm.
- **CRYPTO-40:** Coin nhỏ/meme có spread/trượt giá cao, pump/dump và khả năng mất thanh khoản/về gần 0.
- **CRYPTO-41:** Stablecoin mô phỏng có sự kiện depeg hiếm, cảnh báo và ảnh hưởng ví/DCA/staking.
- **CRYPTO-42:** Scam KOL/romance/phishing/airdrop giả có dấu hiệu kiểm chứng được; NPC nhớ lần rủ/mất tiền và callback sau này.
- **CRYPTO-43:** Sập sàn có tín hiệu sớm, rút chậm/giới hạn, đóng băng và kết quả bồi thường/mất một phần; không mất trắng vô cớ không cảnh báo ở độ khó thường.
- **CRYPTO-44:** Để toàn bộ tài sản trên một sàn chịu rủi ro cao hơn chia ví/ngân hàng; UI cảnh báo tập trung sàn.
- **CRYPTO-45:** Hủy niêm yết có thông báo, giai đoạn chỉ bán/rút và tài sản kẹt nếu người chơi không xử lý.
- **CRYPTO-46:** Thắng lớn/thua lớn ảnh hưởng stress, giấc ngủ, quan hệ gia đình/bạn đời, nợ và timeline/Life Recap.

### Portfolio/thuế/tích hợp

- **CRYPTO-47:** Portfolio hiển thị phân bổ, giá vốn, lãi/lỗ thực hiện/chưa thực hiện, drawdown và tỷ trọng trên tài sản ròng.
- **CRYPTO-48:** Bán/swap/staking reward/airdrop tạo bản ghi thuế mô phỏng theo quốc gia; khai đúng/thiếu/trốn thuế có hậu quả khác nhau.
- **CRYPTO-49:** Cảnh báo giá/depeg/khóa rút/KYC hết hạn gửi qua điện thoại, tôn trọng giờ yên lặng và mức ưu tiên.
- **CRYPTO-50:** NPC chủ động nhắn về crypto theo quan hệ/mood/ký ức, có câu hỏi–đáp án nhiều lượt và không spam.
- **CRYPTO-51:** Độ khó Dễ/Thường/Khó/Sinh tồn thay đổi phí/spread/thanh khoản/scam/sập sàn minh bạch, vẫn giữ khóa tuổi/KYC.
- **CRYPTO-52:** Gia cảnh nghèo/trung lưu/giàu chịu hậu quả thua lỗ khác nhau; crypto không xóa di truyền tầng lớp trong vài lệnh.
- **CRYPTO-53:** Save/reload/revert giữ số dư, lệnh mở, DCA, staking, KYC, cảnh báo, lịch sử và seed thị trường nhất quán.
- **CRYPTO-54:** Mô phỏng nhiều seed cho thấy đa số người chơi giao dịch coin rác/đòn bẩy tâm lý FOMO thua sau phí/thuế, DCA coin lớn vẫn có drawdown và không đảm bảo giàu.

### UI/UX/hiệu năng

- **CRYPTO-55:** Desktop giao dịch hiển thị chart, order book, recent trades và panel lệnh cùng lúc ở 1440×900 mà không tràn ngang.
- **CRYPTO-56:** Mobile khoảng 390×844 dùng tab/bottom sheet, nút mua/bán và xác nhận phí/trượt giá rõ, vùng bấm khoảng 44px.
- **CRYPTO-57:** Giá cập nhật không làm giật layout, không rerender toàn trang mỗi tick và không che nút Sống tiếp/đồng hồ header.
- **CRYPTO-58:** Tắt nhấp nháy/giảm chuyển động/màu nến tùy chọn hoạt động; thông tin tăng/giảm không chỉ dựa vào màu.
- **CRYPTO-59:** Trạng thái chưa KYC, chưa có tiền, bảo trì, khóa rút, hủy niêm yết và dữ liệu cũ đều có giải thích + hành động tiếp theo.
- **CRYPTO-60:** Screenshot nghiệm thu gồm thị trường, giao dịch desktop/mobile, order book/trades, xác nhận lệnh lớn, ví, DCA, staking, scam/sập sàn và KYC bị khóa theo tuổi/quốc gia.

---

## 18. Câu chữ an toàn trong UI

Nên dùng:

- “Giá mô phỏng trong game, không phải giá thị trường thật.”
- “APY ước tính, có thể thay đổi; staking có rủi ro mất giá trị.”
- “Lệnh này chiếm 42% tài sản ròng của bạn.”
- “Spread hiện tại 2,8%; bán market có thể nhận thấp hơn giá hiển thị.”
- “Sàn đang giới hạn rút. Đây là sự kiện mô phỏng trong game.”
- “NPC này đang quảng bá; thông tin có thể sai hoặc lừa đảo.”

Không dùng:

- “Mua ngay kẻo lỡ”, “kèo chắc thắng”, “lãi đảm bảo”, “không thể lỗ”.
- “Chuyên gia khuyên mua” như lời khuyên hệ thống.
- Logo/tên sàn thật, ảnh quảng cáo thật, tuyên bố bảo chứng stablecoin thật.
- Yêu cầu người chơi nhập seed phrase, mật khẩu, OTP thật ngoài đời.

---

## 19. Tiêu chí nghiệm thu tổng

Builder chỉ được báo hoàn thành khi lái UI thật và chứng minh:

1. Nhân vật chưa đủ tuổi/chưa KYC bị khóa đúng; nhân vật đủ điều kiện mở KYC và giao dịch được.
2. Thị trường có nhiều cặp, chart nến/order book/recent trades cập nhật theo đồng hồ game.
3. Market/limit order khớp với phí/spread/trượt giá minh bạch, lệnh lớn không khớp phi thực tế.
4. Ví nạp/rút, DCA, staking, lịch sử, portfolio/thuế hoạt động và reload giữ nguyên.
5. Ít nhất một scam và một sự kiện khóa rút/sập sàn có tín hiệu, lựa chọn, hậu quả và callback.
6. Desktop/mobile không tràn, đồng hồ header và nút Sống tiếp không bị che, hiệu năng tick giá ổn định.
7. Báo cáo rõ số cặp, phí/spread mẫu, kết quả mô phỏng seed/độ khó và phần nào chưa triển khai; không tuyên bố giá/APY là thật.
