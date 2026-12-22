# Một Đời — Gameplay logic S12–S16: Shopping / tài sản / cho thuê

> Ưu tiên: mọi màn phải **thực hiện được và đúng logic thực tế**, không chỉ có nút/UI.  
> Lưu ý đối chiếu screen map hiện hành: **S12 là Gia phả đa quốc gia**, S13 Shopping hub, S14 chi tiết sản phẩm/mua/tặng, S15 bất động sản listing, S16 cho thuê/dashboard. Vì nhiệm vụ gộp “S12–S16 Shopping/tài sản/cho thuê”, tài liệu này tập trung S13–S16 và chỉ xét S12 ở giao điểm tài sản chung/thừa kế/chuyển nhượng trong gia đình. Không tự đổi số màn.
>
> Điểm runtime tham chiếu gần nhất: S13 **8,1 desktop / 8,0 mobile**, S14 **7,8/7,7**, S15 **7,8/7,6**, S16 **7,2/7,0**. Chưa màn nào qua gate **>8,5** vì chưa lái trọn mua–dùng–tặng–bán lại, mua/thuê nhà, khách thuê–hợp đồng–bảo trì–tranh chấp và chưa có ledger/simulation chứng minh chống farm.

## 0. Phán quyết P0

Năm màn này chỉ đạt logic thực tế khi cùng dùng một **ledger tài sản–tiền–thời gian** duy nhất. Các lỗi sau là P0, còn một lỗi thì nhóm tối đa **8,0**:

1. Mua trừ tiền nhưng không nhận instance, nhận trùng khi bấm đúp/reload, hoặc bán/tặng mà tài sản vẫn còn trong inventory.
2. Giá hiển thị khác giá thanh toán; phí giao hàng, thuế, đăng ký, bảo hiểm, lãi trả góp bị giấu hoặc cộng hai lần.
3. Tài sản không có vòng đời: dùng vô hạn, không hao mòn/hỏng/bảo dưỡng/hết hạn/khấu hao, bán lại gần giá mới.
4. Quà tặng mua được đồng ý/thân mật vô hạn, NPC không có sở thích/ranh giới/ký ức, hoặc quà bị nhân đôi qua revert/import.
5. Bất động sản mua được bất chấp tuổi, pháp lý sở hữu, quốc tịch, quy hoạch, giấy tờ, khả năng vay; thư viện/bảo tàng/trường/bệnh viện công bị bán đứt như nhà ở.
6. Cho thuê thành máy in tiền: không trống nhà, khách luôn trả đúng hạn, cọc bị tính là thu nhập/tiêu lẫn, không bảo trì/thuế/phí quản lý/lãi vay.
7. NOI/cap rate/cash-on-cash/DSCR hiển thị đẹp nhưng không khớp ledger thật.
8. Nhảy tuần/tháng/năm làm reset tồn kho, khách thuê, giá, quota hoặc bỏ qua hạn trả tiền/bảo trì/tranh chấp.
9. Reload/revert/import/hai tab reroll giá, khách tốt, kết quả đàm phán, tình trạng tài sản hoặc nhân đôi tiền/tài sản.
10. Trẻ em mua/lái xe, vay, ký hợp đồng, sở hữu/cho thuê tài sản như người lớn; thú cưng bị xử lý như đồ vật khấu hao.

## 1. Mô hình logic dùng chung

### 1.1. Bốn lớp dữ liệu không được trộn

| Lớp | Ví dụ | Quy tắc |
|---|---|---|
| Catalog | SKU, listing mẫu, giá tham chiếu, thông số | Không phải tài sản người chơi sở hữu |
| Instance | Chiếc xe/laptop/căn nhà cụ thể, serial, tình trạng | Một chủ, một nơi, một trạng thái tại một thời điểm |
| Giao dịch | Đơn hàng, đặt cọc, hợp đồng, khoản vay, lease | Có trạng thái, hạn, phí, bằng chứng, idempotency key |
| Ledger | Tiền mặt, escrow, pending, collateral, frozen, nợ | Mọi delta có phía đối ứng; tài sản ròng tính một lần |

Catalog Shopping chuẩn hiện tại là **713 SKU / 17 loại chính**, mỗi loại 30–60 mẫu, hero riêng 713/713. Catalog bất động sản mục tiêu **15 nhóm × 40 = 600 mẫu**. Số lượng catalog không chứng minh logic mua/bán/cho thuê đã đúng; QA phải đếm và lái từ runtime registry.

### 1.2. Túi tiền và tài sản ròng

```text
availableCash
escrow            // cọc thuê/cọc mua đang giữ hộ
pendingSettlement // tiền bán/chuyển khoản chưa về
collateral        // tài sản/tiền đang bảo đảm vay
frozen            // bị khóa do tranh chấp/pháp lý/ngân hàng
debtPrincipal
accruedInterest
```

- Tiền cọc của khách thuê là **nợ phải trả/escrow**, không phải thu nhập.
- Tiền đặt cọc mua nhà chưa sang tên không được tính đồng thời là tiền mặt và giá trị nhà.
- Tài sản thế chấp vẫn thuộc chủ sở hữu nhưng bị khóa bán/chuyển nhượng nếu chưa giải chấp.
- Tài sản ròng = tiền khả dụng + giá trị thanh khoản ước tính của tài sản + pending có haircut − toàn bộ nợ − nghĩa vụ escrow/thuế phải trả.
- Mọi giao dịch lớn phải ghi `transaction_id`, thời gian game, các chân debit/credit, phí/thuế, trạng thái và idempotency key.

### 1.3. Thời gian hybrid và lịch

- Xem catalog/lọc/so sánh: vài phút game, không farm quota.
- Mua online: đặt hàng → thanh toán/escrow → giao hàng sau thời gian thật theo khoảng cách/tồn kho → kiểm hàng.
- Mua xe/nhà: xem trực tiếp, kiểm tra, đàm phán, đặt cọc, vay, công chứng/sang tên theo ngày/tuần; không hoàn tất tức thì nếu thủ tục chưa xong.
- Bảo dưỡng, sửa chữa, rao bán, tìm khách thuê, tranh chấp đều chiếm lịch và có hạn must-stop.
- Nhảy tuần/tháng phải kết toán tiền thuê, lãi, phí, bảo trì, hết hạn bảo hành/hợp đồng và dừng ở sự kiện cần quyết định.
- Chia nhỏ cú nhảy không được làm tăng thu nhập, giảm chi phí, reset quota hay tránh hạn thanh toán.

### 1.4. Giá theo năm, quốc gia và thành phố

Giá gốc 2026 không được đứng yên suốt đời nhân vật:

```text
displayPrice = basePrice
  × priceIndex(country, year)
  × cityFactor
  × conditionFactor
  × marketCycleFactor
  × scarcityFactor
```

- Lương, giá nhà, giá thuê, phí dịch vụ và chi phí bảo trì cùng neo theo năm/quốc gia.
- Đổi quốc gia phải quy đổi tiền tệ, thuế nhập khẩu/phí vận chuyển và pháp lý sở hữu; không teleport tài sản miễn phí.
- Giá listing khóa theo seed/mốc thị trường; reload không reroll giá rẻ hơn.
- Giá bất động sản phải neo hai phía: giá/m² khu vực và `annualRent / capRate` không lệch vô lý. Yield gộp nhà ở dài hạn thường khoảng **2,5–6%** trong mô phỏng; cao hơn phải đi kèm rủi ro/trống nhà/chi phí tương xứng.

### 1.5. Tuổi, giấy tờ và năng lực pháp lý

- Dưới 18: không tự vay/trả góp, ký thuê/mua nhà, lái ô tô/xe máy khi chưa đủ tuổi/bằng, mua hàng hạn chế tuổi; mua sắm nhỏ qua giám hộ/tiền tiêu vặt có trần.
- Xe: cần bằng lái đúng hạng để lái hợp lệ; sở hữu và lái là hai quyền khác nhau.
- Nhà/đất: kiểm tra tuổi, tình trạng hôn nhân/tài sản chung, quốc tịch/cư trú, loại quyền sở hữu, thời hạn sử dụng đất, quy hoạch và tranh chấp.
- Tài sản công cộng/đặc biệt chỉ được thuê vận hành, góp vốn, concession hoặc mua bản tư nhân khi đủ điều kiện; không bán đứt tự do.
- Mọi chặn phải hiện lý do cụ thể và điều kiện mở khóa, không chỉ disable nút.

## 2. S13 — Shopping hub

### 2.1. Logic phải thực hiện

1. Taxonomy nhiều cấp, tìm kiếm không dấu/alias, lọc loại/giá/tình trạng/công dụng/tuổi/pháp lý; kết quả lọc khớp dữ liệu thật.
2. Mỗi card hiện ảnh hero riêng của SKU, tên hãng/dòng/năm/phiên bản, giá đầy đủ dự kiến, chi phí vận hành và điều kiện sở hữu.
3. Tồn kho theo cửa hàng/thành phố/kênh online; hết hàng không mua được, giữ hàng có TTL.
4. Giá thay đổi theo thị trường/khuyến mãi có hạn, nhưng không reset khi reload; khuyến mãi không tạo vòng mua–trả–mua farm.
5. So sánh tối đa một số SKU bằng thông số cùng đơn vị; thiếu dữ liệu phải ghi “chưa có”, không bịa số.
6. Danh sách yêu thích/lịch sử xem không làm thay đổi giá/quota; gợi ý quà chỉ định tính theo thông tin đã biết về NPC.
7. Lazy-load/virtualization: mở hub không tải toàn bộ 713 ảnh lớn; ảnh lỗi có fallback cùng SKU, không thay bằng sản phẩm khác.

### 2.2. P0 S13

- Card dùng icon/flat/ảnh chung cho nhiều SKU hoặc ảnh không khớp tên/thông số.
- Lọc cho kết quả sai loại, sai tuổi/pháp lý, giá âm/0, loại chính ngoài 30–60 mẫu mà không ghi taxonomy mới.
- Giá card thấp hơn giá checkout do giấu phí bắt buộc.
- Hết hàng vẫn mua được; tồn kho âm; hai tab mua cùng món cuối cùng đều thành công.
- Tìm kiếm/lọc làm mất trạng thái quay lại, nhảy scroll hoặc tải lại toàn bộ gây đơ mobile.

## 3. S14 — Chi tiết sản phẩm / mua / dùng / tặng / bán lại

### 3.1. Instance và vòng đời

Mỗi lần mua tạo `OwnedItem` riêng:

```text
instance_id, sku_id, serial, owner_id, location,
purchase_price, purchase_date, condition, wear,
warranty_until, insurance_id, loan_id,
maintenance_due, consumables, status
```

Trạng thái tối thiểu: `ordered → in_transit → owned → in_use / stored / lent / listed_for_sale → sold / gifted / disposed`. Một instance không thể đồng thời ở nhà, đang cho mượn, đã tặng và đang rao bán.

### 3.2. Mua và thanh toán

- Checkout hiện giá hàng, giảm giá, thuế, giao hàng, lắp đặt, đăng ký/biển số/bảo hiểm bắt buộc và tổng cuối.
- Trả góp/vay hiện tiền trả trước, lãi suất, kỳ hạn, khoản trả tháng, tổng lãi, phí trễ hạn và điều kiện thu nhập/nợ.
- Tổng trả nợ mọi hệ phải xét DSR chung; không vay Shopping, vay nhà, thẻ và margin chồng nhau vô hạn.
- Thanh toán thất bại không trừ tiền/không tạo đồ; thanh toán thành công nhưng giao hàng lỗi phải hoàn tiền hoặc giao lại có truy vết.
- Bấm đúp, reload giữa checkout, hai tab cùng mua: chỉ một giao dịch thắng nhờ idempotency/tồn kho nguyên tử.
- Trả hàng có hạn, điều kiện tình trạng, phí vệ sinh/khấu trừ; đồ đã dùng dự tiệc không trả 100% vô hạn.
- Bảo hành theo serial/chủ sở hữu/thời hạn/loại lỗi; lỗi do người dùng không tự động được sửa miễn phí.

### 3.3. Sử dụng thật

- Mọi SKU có công dụng chính, công dụng theo bối cảnh, chi phí vận hành, hao mòn và hậu quả khi dùng sai.
- Xe tốn nhiên liệu/điện, gửi xe, bảo dưỡng, đăng kiểm, bảo hiểm; laptop tốn pin/phần mềm/sửa chữa và có rủi ro dữ liệu; đồ gia dụng tốn điện/nước/vật tư.
- Dùng sản phẩm chiếm thời gian/năng lượng/lịch trống; không bấm liên tục để farm điểm/kỹ năng/tiền.
- Hiệu ứng cộng ít theo ngữ cảnh, giảm khi lặp; sản phẩm đắt không tự động thắng mọi tình huống.
- Thú cưng là sinh thể: ăn, khám thú y, tuổi thọ, phúc lợi, không khấu hao/bán lại như đồ; nhân giống có điều kiện/phúc lợi/trần.
- Hàng giả, hàng trộm, không giấy tờ có giá bán lại thấp và rủi ro pháp lý/uy tín; không bán giá đầy đủ.

### 3.4. Khấu hao và bán lại

Giá bán lại phải qua tình trạng, tuổi, nhu cầu thị trường, phí sàn/môi giới, thời gian rao và haircut thanh khoản. Chỉ đồ sưu tầm hiếm mới tăng giá khi có sự kiện thị trường rõ ràng.

| Nhóm | Logic tối thiểu |
|---|---|
| Điện tử | Mất giá nhanh theo đời máy, pin/tình trạng, bảo hành còn lại |
| Xe | Mất giá theo năm, km, tai nạn, bảo dưỡng, đăng kiểm/bảo hiểm |
| Thời trang/túi/giày | Mất giá mạnh sau dùng; hàng hiệu cần chứng thực |
| Nội thất/smart home | Giá trị gắn lắp đặt, tháo dỡ/vận chuyển tốn phí |
| Trang sức/đồng hồ | Giá vật liệu/thương hiệu/chứng thư; spread mua–bán rõ |
| Nhạc cụ/công cụ/gym | Tình trạng, bảo dưỡng, nhu cầu ngách, thời gian rao |

Mua–bán vòng lặp trong ngày/tuần phải lỗ ròng sau phí/khấu hao/thời gian rao; không arbitrage vô hạn.

### 3.5. Tặng quà và agency NPC

- NPC có sở thích, nhu cầu, ranh giới, tình trạng tài chính/không gian sống và ký ức; quà đắt không mua đồng ý, tình yêu hay quan hệ tình dục.
- Phản ứng gồm thích, trung tính, ngại vì quá đắt, không dùng được, từ chối, nghi ngờ động cơ; NPC có thể trả lại/bán/tặng tiếp theo tính cách.
- Điểm thân mật cộng ít, giảm lặp, trần ngày/tuần; quà lớn có cooldown dài và hệ quả xã hội/thuế khi cần.
- Sau khi tặng, quyền sở hữu chuyển thật; người chơi không còn dùng/bán instance đó. NPC dùng/mặc/trưng bày và callback sau vài ngày/tuần.
- Thông tin sở thích học dần và có sai số; UI không gợi ý đáp án hoàn hảo tuyệt đối.
- Tặng xe/nhà/tài sản lớn cần sang tên, thuế/phí, điều kiện người nhận đủ tuổi/pháp lý; không tặng để trốn nợ/thuế mà không có hậu quả.

### 3.6. P0 S14

- Mua xong không có công dụng, không vào inventory, reload mất đồ hoặc nhân đôi.
- Dùng/tặng/bán không đổi trạng thái instance; NPC nhận quà nhưng người chơi vẫn sở hữu.
- Trả góp không sinh nợ/lãi/hậu quả trễ hạn; vay vượt khả năng vẫn duyệt.
- Bán lại ≥90% giá mua phổ biến sau thời gian dài dùng, hoặc mua–bán lặp có lãi bền vững.
- Quà lặp farm thân mật, quà lớn ép NPC đồng ý quan hệ/thân mật.

## 4. S15 — Bất động sản listing / mua / thuê ở

### 4.1. Listing phải là tài sản cụ thể

Mỗi listing có vị trí, loại hình, diện tích đất/sàn, phòng, tầng, hướng, tuổi nhà, tình trạng, nội thất, tiện ích, pháp lý, thời hạn quyền, quy hoạch, rủi ro ngập/ồn/an ninh, giá bán, giá thuê kỳ vọng, phí quản lý, thuế, bảo hiểm, chi phí bảo trì và ảnh/gallery/mặt bằng riêng.

- Ảnh listing không dùng chung cho căn khác; ảnh minh họa phải ghi rõ nếu không phải ảnh thật của căn.
- Listing hết hạn/đã bán/đang đặt cọc phải đổi trạng thái; không mua căn đã bán.
- Giá chào, giá đàm phán, giá thẩm định và giá sang tên là bốn số khác nhau.
- Thông tin pháp lý thiếu/rủi ro phải hiện cảnh báo; giá rẻ bất thường đi kèm lý do như tranh chấp, quy hoạch, hư hỏng, pháp lý yếu.

### 4.2. Luồng mua đúng thực tế

```text
tìm/lọc → xem nhà → kiểm tra pháp lý/tình trạng → đàm phán
→ đặt cọc escrow → thẩm định/vay → công chứng → sang tên
→ bàn giao → bảo hiểm/bảo trì/vận hành
```

- Đặt cọc có hạn, điều kiện mất/hoàn cọc và bằng chứng; tiền vào escrow, không tiêu lẫn.
- Vay thế chấp xét thu nhập, DSR tổng, lịch sử nợ, tỷ lệ vay, lãi suất, kỳ hạn, bảo hiểm và giá thẩm định độc lập.
- Refinance/BRRRR không tự cấp vốn vô hạn: thẩm định có sai số/trần comparables, DSCR ≥1,2 cho buy-to-let, tổng nợ bị kẹp, mỗi vòng trừ phí/thuế/lãi/trống nhà.
- Mua khi đang kết hôn/tài sản chung cần chữ ký/đồng thuận theo chế độ tài sản; ly hôn/thừa kế ở S12 phải đọc cùng ledger.
- Người nước ngoài/cư trú ngắn hạn bị giới hạn loại tài sản/thời hạn theo quốc gia; đổi nước không tự hợp thức hóa quyền sở hữu.
- Sau mua phát sinh phí sang tên, thuế, bảo hiểm, phí quản lý, sửa chữa, khấu hao nội thất và rủi ro thị trường.

### 4.3. Thuê để ở

- Thuê nhà cũng là hợp đồng: cọc escrow, tiền thuê, ngày đến hạn, tăng giá, bảo trì, chấm dứt sớm, hoàn cọc theo biên bản.
- Chủ nhà NPC có thể từ chối vì hồ sơ, thu nhập, lịch sử thuê, thú cưng/số người ở theo điều khoản hợp lệ; không phân biệt đối xử trái luật trong mô phỏng.
- Người chơi chậm trả bị nhắc, phí, ảnh hưởng tín dụng, hòa giải/chấm dứt hợp đồng theo quy trình; không bị đuổi tức thì vô lý, cũng không ở miễn phí vô hạn.

### 4.4. P0 S15

- Mua nhà tức thì bằng một nút, không cọc/vay/công chứng/sang tên/phí.
- Giá nhà và giá thuê sinh độc lập tạo yield 15–20% bền vững.
- Vay 100% mọi căn, không xét thu nhập/DSR/DSCR/thẩm định.
- Listing công cộng/đặc biệt bán đứt tự do; pháp lý/quy hoạch không ảnh hưởng quyền mua.
- Mua căn đang thế chấp/tranh chấp mà không giải chấp/cảnh báo; bán lại không phí/thuế/thời gian rao.

## 5. S16 — Cho thuê / dashboard dòng tiền

### 5.1. Vận hành là nghề, không phải nút in tiền

Luồng chuẩn:

```text
chuẩn bị căn → đăng tin → khách quan tâm → sàng lọc/đàm phán
→ hợp đồng + cọc escrow → bàn giao hiện trạng
→ thu tiền/bảo trì/quan hệ khách → gia hạn/chấm dứt/thanh lý
```

- Giá thuê quá cao làm tăng trống nhà; giá thấp lấp nhanh nhưng giảm dòng tiền và có thể thu hút khách rủi ro.
- Khách NPC có thu nhập, lịch sử thuê, số người ở, thú cưng, nhu cầu, tính cách, khả năng trả và quyết định riêng; không phải mọi khách đều chấp nhận mọi giá/điều khoản.
- Sàng lọc phải dựa tiêu chí hợp lệ, minh bạch; từ chối có lý do và không dùng thuộc tính nhạy cảm làm bộ lọc.
- Hợp đồng ghi tiền thuê, cọc, hạn, ngày trả, tăng giá, bảo trì, chấm dứt, phạt, bàn giao và hiện trạng bằng ảnh/biên bản.
- Cọc nằm escrow; khấu trừ chỉ khi có hư hỏng/nợ chứng minh được, phần còn lại hoàn đúng hạn.

### 5.2. Dòng tiền tháng/năm

```text
grossPotentialRent = rent × 12
vacancyLoss        = grossPotentialRent × vacancyRate
effectiveRent      = grossPotentialRent − vacancyLoss − concessions − badDebt
operatingExpenses  = management + maintenance + insurance + propertyTax
                   + utilitiesOwnerPays + leasingCost + reserves
NOI                = effectiveRent − operatingExpenses
capRate            = NOI / currentPropertyValue
cashFlowAfterDebt  = NOI − debtService
cashOnCash         = cashFlowAfterDebt / cashInvested
DSCR               = NOI / debtService
```

- Dashboard phải hiện công thức, giả định và ledger từng căn/toàn danh mục; số tổng bằng tổng các căn.
- Trống nhà nền mô phỏng khoảng **5–15%** tùy loại/mùa; chi phí vận hành/bảo trì/quản lý/thuế thường ăn **20–40%** tiền thuê gộp.
- Nội thất khấu hao **3–7 năm**; sửa lớn là capex/reserve, không giấu khỏi NOI/cash flow.
- Lãi vay, gốc vay, thuế thu nhập cho thuê, phí nền tảng/dọn dẹp ngắn hạn và bảo hiểm phải tách dòng.
- Dòng tiền âm phải cảnh báo trước khi mua/refinance; quỹ dự phòng 3–6 tháng là khuyến nghị gameplay, không phải tiền miễn phí.

### 5.3. Khách chậm trả, bảo trì, tranh chấp

- Chậm trả theo bậc: nhắc → phí hợp lệ → kế hoạch trả → hòa giải → chấm dứt/đuổi theo quy trình pháp lý; thời gian và chi phí thật.
- Hư hỏng thiết yếu như nước/điện/mái dột phải sửa trong hạn; trì hoãn làm giảm uy tín, khách đòi giảm thuê/chấm dứt/kiện.
- Khách gây hư hỏng: đối chiếu biên bản/ảnh, khấu trừ cọc có chứng cứ, phần vượt cọc thành khoản phải thu/tranh chấp.
- Hàng xóm/tòa nhà khiếu nại tiếng ồn, cho thuê ngắn hạn trái quy định, quá số người ở đều có hậu quả.
- Quản lý chuyên nghiệp tốn phí % tiền thuê nhưng giảm việc/trống nhà; tự quản lý tốn thời gian/lịch và có giới hạn số căn.

### 5.4. Cho thuê ngắn hạn

Doanh thu không phải `giá đêm × 365`:

```text
revenue = ADR × occupiedNights(season, location, reviews, price)
        − platformFee − cleaning − utilities − maintenance
        − taxes − permits − furnishingDepreciation
```

Một số tòa/khu cấm hoặc giới hạn đêm; cố vận hành bị phạt/khóa listing. Cùng một căn phải so sánh được dài hạn vs ngắn hạn bằng số ròng, không mặc định ngắn hạn luôn thắng.

### 5.5. P0 S16

- Khách thuê xuất hiện tức thì mọi giá, trả đủ mọi tháng, không trống nhà/nợ xấu.
- Cọc tính là thu nhập hoặc tiêu được như tiền mặt; hoàn cọc không đối chiếu hiện trạng.
- Dashboard NOI/cap rate/DSCR không khớp ledger, hoặc bỏ qua phí/thuế/bảo trì/lãi vay.
- Bảo trì/tranh chấp chỉ là toast, không tốn tiền/thời gian/uy tín và không ảnh hưởng khách.
- Nhảy năm nhận đủ 12 tháng thuê nhưng không trừ chi phí, không dừng ở nợ/tranh chấp/hết hợp đồng.
- Refinance rút equity lặp vô hạn để mua căn tiếp theo không cần thu nhập/DSCR.

## 6. Giao điểm S12 — gia phả, tài sản chung, thừa kế

Dù S12 là gia phả, logic tài sản phải nối đúng:

- Tài sản chung vợ/chồng, tài sản riêng, thỏa thuận tiền hôn nhân và nợ chung ghi rõ chủ sở hữu/tỷ lệ.
- Tặng/cho con cháu nhà/xe/tiền lớn cần sang tên, thuế/phí, tuổi/pháp lý người nhận; không chuyển để né nợ/thuế vô hậu quả.
- Ly hôn phân chia tài sản/nợ theo chế độ đã chọn, quyền nuôi con/cấp dưỡng tách khỏi quyền sở hữu nhà.
- Thừa kế qua probate/di chúc/tranh chấp nhiều tuần–tháng; không nhận nhà/tiền tức thì ngay khi người thân mất.
- Con lai/đa quốc gia có thể bị giới hạn sở hữu theo quốc tịch/cư trú từng nước; dual-flag/heritage không tự tạo quyền sở hữu.
- Identity/avatar trong gia phả không đổi khi tài sản chuyển chủ; NPC nhận tài sản vẫn là cùng person/identity.

## 7. Thứ tự sửa P0

1. **Ledger + instance + idempotency:** một chủ/một nơi, túi tiền escrow/pending/collateral/frozen, chống bấm đúp/reload/hai tab.
2. **Checkout thật:** giá đầy đủ, tồn kho, giao hàng, trả góp/DSR, trả hàng/bảo hành.
3. **Vòng đời tài sản:** dùng, hao mòn, bảo dưỡng, khấu hao, bán lại, tặng/chuyển chủ.
4. **Mua nhà thật:** pháp lý, cọc escrow, thẩm định, vay DSR/DSCR, công chứng/sang tên, phí/thuế.
5. **Cho thuê thật:** khách NPC agency, hợp đồng/cọc, trống nhà, nợ, bảo trì, tranh chấp, thuế/phí.
6. **Dashboard khớp ledger:** NOI/cap rate/cash-on-cash/DSCR có công thức và đối soát từng căn.
7. **Hybrid time:** hạn thanh toán/bảo trì/hợp đồng là must-stop; nhảy tuần/tháng/năm kết toán đầy đủ, không farm.
8. **Chứng minh:** lái UI desktop/mobile trọn luồng, simulation/exploit probes, screenshot S13–S16 và bảng điểm từng màn.

## 8. Acceptance tests

### 8.1. Chung / ledger / thời gian

- [ ] **LOGIC1216-01:** Mua một SKU: tiền giảm đúng tổng checkout, inventory tăng đúng một instance, ledger đối ứng khớp.
- [ ] **LOGIC1216-02:** Bấm đúp/reload/hai tab mua món cuối cùng: chỉ một giao dịch thành công, tồn kho không âm, không nhân đôi đồ/tiền.
- [ ] **LOGIC1216-03:** Thanh toán thất bại không trừ tiền/không tạo instance; giao hàng thất bại hoàn tiền hoặc giao lại có truy vết.
- [ ] **LOGIC1216-04:** Cọc mua/thuê nằm escrow, không tiêu được như tiền mặt và không tính là thu nhập.
- [ ] **LOGIC1216-05:** Tài sản thế chấp không bán/chuyển nhượng được trước giải chấp; tài sản ròng không tính hai lần.
- [ ] **LOGIC1216-06:** Nhảy tuần/tháng/năm kết toán lãi, phí, thuê, bảo trì, hết hạn; chia nhỏ cú nhảy cho kết quả tương đương.
- [ ] **LOGIC1216-07:** Reload/revert/import không reroll giá, tồn kho, khách thuê, đàm phán, tình trạng tài sản hay nhân đôi ledger.
- [ ] **LOGIC1216-08:** Giá/lương/thuê/chi phí đổi theo năm/quốc gia/thành phố; đời dài không giàu phi lý vì giá đứng yên.
- [ ] **LOGIC1216-09:** Dưới 18 không vay/ký thuê/mua nhà/lái xe trái tuổi-bằng; chặn hiện lý do và điều kiện mở.
- [ ] **LOGIC1216-10:** Mọi action lớn tốn thời gian/năng lượng/lịch hoặc có lý do không tốn; không farm bằng bấm lặp.

### 8.2. S13 Shopping hub

- [ ] **LOGIC1216-11:** Runtime đếm đúng taxonomy; baseline 713 SKU/17 loại, mỗi loại chính 30–60 hoặc taxonomy mới được ghi rõ.
- [ ] **LOGIC1216-12:** 713/713 SKU join đúng hero riêng; không icon/flat/ảnh chung, ảnh khớp tên/thông số.
- [ ] **LOGIC1216-13:** Tìm không dấu/alias và lọc loại/giá/công dụng/tuổi/pháp lý cho kết quả đúng dữ liệu.
- [ ] **LOGIC1216-14:** Giá card bằng giá nền checkout; phí bắt buộc không bị giấu.
- [ ] **LOGIC1216-15:** Hết hàng không mua được; giữ hàng hết TTL trả tồn kho; khuyến mãi hết hạn không reset khi reload.
- [ ] **LOGIC1216-16:** So sánh SKU dùng cùng đơn vị, thiếu dữ liệu ghi rõ, không bịa thông số.
- [ ] **LOGIC1216-17:** Mở hub lazy-load/virtualization, network log chứng minh không tải toàn bộ 713 ảnh lớn; mobile không tràn/đơ.
- [ ] **LOGIC1216-18:** Quay lại từ chi tiết giữ lọc/scroll/vị trí; ảnh lỗi fallback cùng SKU.

### 8.3. S14 mua/dùng/tặng/bán lại

- [ ] **LOGIC1216-19:** Checkout hiện đủ giá, thuế, giao hàng, lắp đặt/đăng ký/bảo hiểm bắt buộc và tổng cuối.
- [ ] **LOGIC1216-20:** Trả góp hiện lãi/kỳ hạn/khoản trả/tổng lãi/phí trễ; duyệt theo thu nhập và DSR tổng mọi nợ.
- [ ] **LOGIC1216-21:** Giao hàng theo thời gian/khoảng cách/tồn kho; kiểm hàng, đổi trả có hạn/tình trạng/phí.
- [ ] **LOGIC1216-22:** Bảo hành theo serial/chủ/thời hạn/loại lỗi; claim gian/lỗi người dùng bị xử lý đúng.
- [ ] **LOGIC1216-23:** 713/713 SKU có công dụng chính/bối cảnh, chi phí vận hành, hao mòn và trạng thái tặng được/không.
- [ ] **LOGIC1216-24:** Dùng xe/laptop/đồ gia dụng trừ nhiên liệu/pin/vật tư, tăng hao mòn và đến hạn bảo dưỡng.
- [ ] **LOGIC1216-25:** Hiệu ứng dùng đồ cộng ít, giảm lặp, không farm điểm/kỹ năng/tiền bằng bấm liên tục.
- [ ] **LOGIC1216-26:** Thú cưng có nhu cầu/sức khỏe/tuổi thọ/phúc lợi, không khấu hao/bán như đồ; bỏ bê/nhân giống có hậu quả.
- [ ] **LOGIC1216-27:** Khấu hao theo nhóm/tình trạng; bán lại qua phí/thời gian rao/haircut, mua–bán lặp lỗ ròng.
- [ ] **LOGIC1216-28:** Hàng giả/trộm/không giấy tờ bán giá thấp, có rủi ro pháp lý/uy tín, không bán giá đầy đủ.
- [ ] **LOGIC1216-29:** Tặng quà chuyển quyền sở hữu thật; người chơi không còn dùng/bán instance đã tặng.
- [ ] **LOGIC1216-30:** NPC phản ứng theo sở thích/ranh giới/ngữ cảnh, có thể từ chối/trả lại; quà đắt không mua đồng ý/thân mật.
- [ ] **LOGIC1216-31:** Điểm quà cộng ít, giảm lặp, trần ngày/tuần/cooldown quà lớn; NPC dùng/mặc/trưng bày và callback.
- [ ] **LOGIC1216-32:** Tặng xe/nhà/tài sản lớn cần sang tên/thuế/phí/điều kiện người nhận; không né nợ/thuế vô hậu quả.

### 8.4. S15 bất động sản

- [ ] **LOGIC1216-33:** Listing có vị trí/diện tích/pháp lý/tình trạng/phí/thuế/bảo hiểm/ảnh-gallery-mặt bằng riêng.
- [ ] **LOGIC1216-34:** Listing đã bán/đang cọc/hết hạn không mua được; trạng thái đổi theo thị trường NPC.
- [ ] **LOGIC1216-35:** Giá chào/đàm phán/thẩm định/sang tên tách riêng; giá rẻ bất thường có lý do rủi ro.
- [ ] **LOGIC1216-36:** Giá nhà neo giá/m² và rent/capRate trong biên độ; yield dài hạn bất thường kèm rủi ro tương xứng.
- [ ] **LOGIC1216-37:** Luồng mua đủ xem nhà, kiểm tra pháp lý, đàm phán, cọc escrow, vay/thẩm định, công chứng, sang tên, bàn giao.
- [ ] **LOGIC1216-38:** Vay nhà xét thu nhập, DSR tổng, lịch sử nợ, LTV, lãi/kỳ hạn, bảo hiểm và thẩm định độc lập.
- [ ] **LOGIC1216-39:** Refinance/BRRRR bị kẹp thẩm định, DSCR ≥1,2, tổng nợ, phí/thuế/trống nhà; không tự cấp vốn vô hạn.
- [ ] **LOGIC1216-40:** Pháp lý sở hữu theo tuổi/quốc tịch/cư trú/quy hoạch/thời hạn quyền; tài sản công/đặc biệt không bán đứt tự do.
- [ ] **LOGIC1216-41:** Tài sản chung vợ/chồng cần đồng thuận/chữ ký đúng chế độ; nợ chung ghi đúng chủ thể.
- [ ] **LOGIC1216-42:** Sau mua phát sinh sang tên/thuế/bảo hiểm/quản lý/bảo trì/khấu hao nội thất; bán lại có phí/thuế/thời gian rao.
- [ ] **LOGIC1216-43:** Thuê để ở có cọc escrow, hạn trả, tăng giá, bảo trì, chấm dứt/hoàn cọc theo biên bản.
- [ ] **LOGIC1216-44:** Chậm thuê ở bị nhắc/phí/tín dụng/hòa giải/chấm dứt theo quy trình; không ở miễn phí vô hạn, không đuổi tức thì vô lý.

### 8.5. S16 cho thuê/dashboard

- [ ] **LOGIC1216-45:** Đăng tin giá cao tăng trống nhà; giá thấp lấp nhanh hơn nhưng dòng tiền thấp hơn, có đánh đổi đo được.
- [ ] **LOGIC1216-46:** Khách NPC có hồ sơ/quyết định riêng, có thể từ chối giá/điều khoản; sàng lọc hợp lệ, minh bạch.
- [ ] **LOGIC1216-47:** Hợp đồng đủ tiền thuê/cọc/hạn/ngày trả/tăng giá/bảo trì/chấm dứt/bàn giao hiện trạng.
- [ ] **LOGIC1216-48:** Cọc escrow không phải thu nhập; khấu trừ cần biên bản/ảnh/hóa đơn, hoàn phần còn lại đúng hạn.
- [ ] **LOGIC1216-49:** Thu tiền theo hạn, chậm trả theo bậc nhắc/phí/kế hoạch/hòa giải/chấm dứt pháp lý, có chi phí/thời gian.
- [ ] **LOGIC1216-50:** Bảo trì thiết yếu có hạn/chi phí; trì hoãn giảm uy tín, khách đòi giảm thuê/chấm dứt/kiện.
- [ ] **LOGIC1216-51:** Khách gây hư hỏng đối chiếu hiện trạng; vượt cọc thành khoản phải thu/tranh chấp, không tự biến mất.
- [ ] **LOGIC1216-52:** Dashboard từng căn/toàn danh mục hiện gross rent, vacancy, bad debt, opex, NOI, debt service, cash flow, equity, nợ.
- [ ] **LOGIC1216-53:** NOI/cap rate/cash-on-cash/DSCR khớp công thức và ledger thật; tổng danh mục bằng tổng từng căn.
- [ ] **LOGIC1216-54:** Trống nhà, quản lý, bảo trì, thuế, bảo hiểm, leasing, reserve/capex và khấu hao nội thất đều bị trừ đúng kỳ.
- [ ] **LOGIC1216-55:** Cho thuê ngắn hạn trừ mùa vụ, phí nền tảng, dọn dẹp, thuế/phép, khấu hao; khu cấm bị phạt/khóa.
- [ ] **LOGIC1216-56:** Tự quản lý tốn thời gian/giới hạn số căn; thuê quản lý tốn phí nhưng giảm việc/trống nhà đo được.
- [ ] **LOGIC1216-57:** Nhảy năm dừng ở nợ lớn, hết hợp đồng, tranh chấp, bảo trì khẩn; không nhận đủ thuê mà bỏ chi phí.
- [ ] **LOGIC1216-58:** Simulation nhiều seed: buy-to-let không thắng mọi căn/mọi thị trường; lãi tăng/trống nhà làm dòng tiền âm có cảnh báo.

### 8.6. S12 giao điểm gia đình/thừa kế

- [ ] **LOGIC1216-59:** Tài sản chung/riêng/nợ chung hiển thị đúng chủ sở hữu/tỷ lệ trên S12, S15, S16.
- [ ] **LOGIC1216-60:** Tặng/chuyển tài sản lớn cho người thân cần sang tên/thuế/phí/điều kiện tuổi-pháp lý.
- [ ] **LOGIC1216-61:** Ly hôn phân chia tài sản/nợ theo chế độ đã chọn; cấp dưỡng/quyền nuôi con tách khỏi sở hữu nhà.
- [ ] **LOGIC1216-62:** Thừa kế qua di chúc/probate/tranh chấp theo thời gian; không nhận nhà/tiền tức thì.
- [ ] **LOGIC1216-63:** Heritage/dual-flag không tự tạo quyền sở hữu ở nước khác; kiểm tra quốc tịch/cư trú thật.
- [ ] **LOGIC1216-64:** Chuyển chủ tài sản không đổi person/identity/avatar của người nhận.

### 8.7. Bằng chứng lái UI và chấm điểm

- [ ] **LOGIC1216-65:** Lái UI thật desktop + mobile S13: lọc/tìm/so sánh/hết hàng, screenshot 17 danh mục, 0 ảnh vỡ/tràn ngang/console error.
- [ ] **LOGIC1216-66:** Lái trọn S14: mua → giao hàng → dùng → bảo dưỡng → tặng NPC → callback → bán lại một món khác → reload còn đúng ledger.
- [ ] **LOGIC1216-67:** Lái trọn S15: lọc listing → xem nhà → đàm phán → cọc → vay/thẩm định → sang tên → reload còn nhà/nợ đúng.
- [ ] **LOGIC1216-68:** Lái trọn S16: đăng tin → khách → hợp đồng/cọc → thu tiền → bảo trì → chậm trả/tranh chấp → thanh lý/hoàn cọc.
- [ ] **LOGIC1216-69:** Exploit probes mua–bán, trả hàng, quà lặp, vay chồng, BRRRR, cọc thuê, nhảy thời gian đều 0 vi phạm invariant.
- [ ] **LOGIC1216-70:** Simulation smoke/chuyên sâu/chính/long-run/holdout báo phân phối xấu nhất theo độ khó/tầng lớp/quốc gia, không chỉ trung bình.
- [ ] **LOGIC1216-71:** Bảng điểm từng màn S12–S16 desktop/mobile kèm bằng chứng E3 lái UI + E4 log/simulation; còn P0 thì tối đa 8,0.
- [ ] **LOGIC1216-72:** Chỉ tuyên bố >8,5 khi từng màn riêng lẻ qua gate, 0 P0 mở, không lấy Shopping mạnh che S16 yếu.

## 9. Kết luận

Nguyên liệu catalog/asset đã dày: Shopping 713 SKU hero riêng, bất động sản có taxonomy/catalog mục tiêu 600, spec cho thuê/dashboard đã có công thức và rủi ro. Phần còn thiếu để đúng logic thực tế không phải thêm sản phẩm/ảnh, mà là **instance + ledger + thời gian + pháp lý + agency NPC + simulation** chạy xuyên S13–S16. Ưu tiên sửa P0 theo mục 7, lái trọn bốn luồng ở tests 65–68, rồi mới chấm lại từng màn.
