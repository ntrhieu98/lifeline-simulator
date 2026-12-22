# Một Đời · Lifeline — Gameplay logic ưu tiên: Map / Cruise / Ceremonies / Gia phả

Ngày: 22/12/2026. Phạm vi được giao: “S22–S26 map/cruise/ceremonies/gia phả”.

> **Cảnh báo đánh số màn hình:** trong `score-review-uiux-85.md`, S22–S26 lần lượt là
> Nghề/cooldown, Phỏng vấn, Ngày làm việc, Giáo dục và Giấy tờ. Map là S19–S20,
> cruise là S17–S18, gia phả là S12; ceremonies chưa có mã S riêng. File này xử lý
> đúng bốn cụm gameplay được giao và ghi mã canonical để builder không sửa nhầm màn.
> Không đổi số màn trong tài liệu này; việc cấp mã S riêng cho ceremonies là quyết
> định riêng của vòng review tổng.

Nguyên tắc chấm: spec/catalog/asset không phải runtime. Chỉ lái UI thật trọn luồng
desktop + mobile (E3) hoặc simulation/log/screenshot lặp lại được (E4) mới được tuyên
bố >8,5. Còn P0 mất dữ liệu, sai tuổi/đồng thuận, identity mismatch, ledger sai,
farm/reroll hoặc teleport miễn phí thì trần **8,0**.

## 1. Phán quyết hiện tại

| Cụm | Mã canonical | Runtime hiện tại | Trạng thái logic |
|---|---|---:|---|
| Map | S19–S20 | **7,5** | Dữ liệu lớn, chưa lái trọn chọn nơi → điều kiện đi → di chuyển/định cư |
| Cruise/thuyền đảo | S17–S18 | **7,3** | Catalog/spec dày, chưa lái trọn một tuyến tới hệ quả sau chuyến |
| Ceremonies | chưa có S riêng | **7,3** | Engine/spec 14 loại, chưa lái trọn cưới + tang/giỗ + tiệc nhỏ |
| Gia phả đa quốc gia | S12 | **7,6** | Dual-flag/heritage/gene/tên lai có nền, chưa lái UI ba thế hệ + migration |

**0/4 cụm qua gate >8,5.** Ưu tiên không phải thêm địa điểm, ảnh ceremony hay quốc
gia; ưu tiên là mọi nút trên các màn này phải đổi trạng thái đời sống thật, đúng
thời gian/tiền/tuổi/giấy tờ/quan hệ và không thể farm bằng reload/revert/nhảy giờ.

## 2. Invariant dùng chung — vi phạm một dòng là P0

1. **Một nguồn sự thật:** vị trí hiện tại, nơi cư trú, lịch trình, vé/booking, dự án
   ceremony, quan hệ họ hàng và ledger tiền không được có bản sao UI tự suy diễn.
2. **Thời gian hybrid:** Scene chạy chậm; Day/Week routine tự chạy; Month/Year kết
   toán theo mốc. Di chuyển, cruise và ceremony tốn thời lượng, năng lượng, lịch
   trống; nhảy tuần/tháng dừng ở hạn visa, chuyến đi, RSVP, cọc, ngày lễ, sinh nở,
   tang lễ và callback chín.
3. **Không teleport gameplay:** xem map không đổi vị trí. Chỉ hành trình đã đặt và
   hoàn thành mới đổi `current_location`; đổi nơi cư trú là thủ tục riêng, kéo theo
   nhà ở, trường/việc, thuế/bảo hiểm/y tế, ngôn ngữ và quan hệ xa.
4. **Ledger nguyên tử:** vé, cabin, cọc, nhà cung cấp, quà/mừng/phúng điếu, hoàn
   hủy và chi phí phát sinh đi qua sổ cái một nguồn; bấm đúp/reload/revert/import
   không nhân đôi, không reroll giá/khách/thời tiết/sự cố.
5. **Tuổi và giám hộ:** 0–2 không tự đi/đặt vé/tổ chức; trẻ đi cùng giám hộ; dưới
   18 không tự đặt yacht/cabin 18+, rượu/casino/kết hôn; sàn 18+ của game không hạ
   theo quốc gia. Người cao tuổi/bệnh có giới hạn sức khỏe và hỗ trợ đi lại thật.
6. **Identity match:** cùng nhân vật phải cùng mặt/tóc/da/dáng ở map profile, cruise,
   ceremony và gia phả. Ảnh archetype chưa gắn `identity_id` chỉ dùng anonymous;
   thiếu variant thì dùng cutout/portrait đúng identity, cấm fallback mặt khác.
7. **NPC có agency và lịch sống:** khách mời, bạn đồng hành, họ hàng và NPC trên tàu
   có thể từ chối, bận, lỡ hẹn, đổi ý hoặc không đủ tiền/thời gian. Quan hệ đồng
   tính phải dựa trên thông số xu hướng/hấp dẫn của nhân vật và quyết định của đối
   phương; không mặc định chấp nhận, không suy diễn từ ngoại hình/nghề.
8. **Dữ liệu thật có provenance:** địa điểm/tuyến/giá/luật hiển thị như dữ liệu hiện
   hành phải có nguồn + ngày kiểm tra; giá mô phỏng phải ghi là khoảng mô phỏng.
   Attribution GeoNames CC BY phải có trong game/NOTICE trước public.

## 3. Map S19–S20 — logic địa lý và di chuyển

### 3.1. Trạng thái phải tách rõ

- `current_location`: nơi nhân vật đang ở theo giờ game.
- `residence`: nơi cư trú pháp lý/thực tế; đi du lịch không tự đổi residence.
- `visited/favorite/recent`: lịch sử khám phá, không cấp quyền đi/ở/làm việc.
- Mỗi thành phố có quốc gia, vùng hành chính, tọa độ, múi giờ, ngôn ngữ, chi phí
  sống, khí hậu/mùa, an toàn, việc/học/y tế và điều kiện nhập cảnh theo quốc tịch.
- So sánh thành phố phải dùng cùng năm/nguồn/đơn vị; thiếu dữ liệu thì ghi “chưa
  có dữ liệu mô phỏng”, không bịa số chính xác.

### 3.2. Hành động từ map

1. **Xem/tìm/so sánh:** không tốn tiền, không đổi vị trí; tìm không dấu/alias đúng
   cấp hành chính, breadcrumb không nhảy cấp.
2. **Đi thăm:** kiểm tra tuổi/giám hộ, passport/visa, vé, thời gian di chuyển, chi
   phí, lịch học/làm, sức khỏe và hạn quay về; thiếu giấy tờ bị chặn trước thanh toán.
3. **Chuyển đến sống:** thêm nhà ở, đăng ký cư trú, trường/việc hoặc thất nghiệp,
   bảo hiểm/y tế, thuế, ngôn ngữ, quan hệ xa và chi phí chuyển đồ; không giữ nguyên
   mọi lợi ích của nơi cũ.
4. **Về nhà:** phải có hành trình ngược hoặc vé khứ hồi; lỡ chuyến/hết hạn visa tạo
   hệ quả và must-stop, không tự reset về nhà.
5. **Đổi quốc gia:** không tự đổi quốc tịch, heritage, gene, tên khai sinh hay avatar;
   quyền ở/làm/học/kết hôn/nhận nuôi xét theo giấy tờ và luật mô phỏng của nước đích.

### 3.3. P0 Map

- **MAP-P0-01:** lái trọn nước → tỉnh/bang → thành phố → so sánh → visa/vé → đến nơi
  → quay về trên desktop + mobile; vị trí/múi giờ/lịch/ledger khớp từng bước.
- **MAP-P0-02:** tìm không dấu/alias và clustering/lazy-load có log; mở map không
  tải nguyên cục dữ liệu thành phố, không block main thread, 0 tràn ngang.
- **MAP-P0-03:** trẻ em/thiếu niên không tự di chuyển quốc tế; người bệnh/cao tuổi
  có cảnh báo sức khỏe; hành trình dài trừ năng lượng và ngày học/làm thật.
- **MAP-P0-04:** attribution GeoNames CC BY + provenance dữ liệu so sánh.

## 4. Cruise S17–S18 — logic tuyến, vé và hành trình

### 4.1. Tuyến và tồn kho

- Tuyến là chuỗi cảng có thứ tự, ngày/giờ cập/rời cảng, ngày biển, múi giờ và điều
  kiện nhập cảnh từng cảng; không bán cabin cho tuyến đã khởi hành hoặc quá hạn
  check-in.
- Cabin/ghế có tồn kho seed theo chuyến; giữ chỗ có hạn, thanh toán nguyên tử, vé
  định danh hành khách. Reload không reroll cabin/giá/thời tiết; mua–hủy–mua lại
  không farm hoàn tiền/điểm/quota quan hệ.
- Giá gồm vé, thuế/cảng phí, ăn uống, wifi, excursion, bảo hiểm, tiền tip/phí dịch
  vụ và chi phí tới cảng; UI hiện tổng trước xác nhận, không cộng phí ẩn sau mua.

### 4.2. Giấy tờ, tuổi và an toàn

- Passport/visa xét theo quốc tịch, từng cảng, thời gian lưu trú và ngày hết hạn;
  thiếu giấy tờ bị chặn trước thanh toán với lý do + bước sửa.
- Trẻ em đi cùng giám hộ, cabin/phòng đúng số người; rượu/casino/yacht riêng và
  hoạt động nguy hiểm khóa 18+ hoặc chứng chỉ/sức khỏe tương ứng.
- Biển động, hủy cảng, đổi lịch, say sóng, bệnh trên tàu, lỡ tàu khi excursion và
  cứu hộ phải đổi lịch/chi phí/sức khỏe/callback thật; hoàn/đổi vé theo điều kiện
  đã hiện lúc mua, không hoàn 100% vô điều kiện để farm.
- Outfit biển/cruise/gala đúng dress code và cùng identity; bikini chỉ nữ trưởng
  thành 18+ trong bối cảnh biển/pool, chùa/nhà thờ/tang lễ luôn lịch sự.

### 4.3. NPC và hệ quả sau chuyến

- Bạn đồng hành phải đồng ý, có lịch/tiền/giấy tờ riêng; NPC gặp trên tàu là
  `Person` bền vững nếu tương tác sâu, lưu danh bạ không mất sau reload.
- Quan hệ/casual/FWB/have sex trên cruise vẫn cần 18+, xu hướng/hấp dẫn, đồng
  thuận theo phạm vi, riêng tư, tránh thai/STI, fade-to-black và aftercare.
- Sau chuyến có ký ức, ảnh/album đúng identity, chi phí phát sinh, quan hệ mới,
  mệt/say sóng hồi phục và callback; nhảy tháng không bỏ qua ngày khởi hành/kết thúc.

### 4.4. P0 Cruise

- **CRUISE-P0-01:** lái trọn 1 tuyến nhiều cảng + 1 đảo xa: chọn cabin → giấy tờ
  từng cảng → thanh toán → scene tàu/đảo → biển động/hủy/hoàn → về nhà → callback.
- **CRUISE-P0-02:** ca bị chặn thiếu passport/visa, trẻ không giám hộ, cabin hết,
  quá hạn check-in và không đủ tiền; không trừ tiền khi bị chặn.
- **CRUISE-P0-03:** idempotency vé/cabin/giá/thời tiết qua reload/revert/import;
  bấm đúp không mua hai vé, hủy không nhân đôi hoàn tiền.

## 5. Ceremonies — logic dự án đời sống

### 5.1. Engine và điều kiện mở sự kiện

- 14 loại sự kiện dùng chung trạng thái: proposed → planning → booking →
  invitations/RSVP → preparation → event day → settlement → memory/callback;
  hoãn/thu nhỏ/hủy có hệ quả và hoàn cọc theo hợp đồng.
- Điều kiện mở phải đúng đời sống: cưới cần hai người trưởng thành cùng đồng ý và
  đủ điều kiện pháp lý mô phỏng; tang/giỗ cần người đã mất; đầy tháng/thôi nôi cần
  em bé đúng tuổi; tốt nghiệp cần hoàn thành chương trình; tân gia cần nhà mới.
- Kết hôn xã hội/nghi lễ, đăng ký pháp lý và đồng thuận thân mật là ba việc riêng;
  cưới không tự cấp quốc tịch, không tự đổi heritage/tên, không tự đồng ý have sex.

### 5.2. Khách, ngân sách và ngày sự kiện

- Khách lấy từ gia phả/danh bạ/đồng nghiệp thật; RSVP theo lịch, khoảng cách,
  tiền đi lại, sức khỏe, quan hệ và agency của NPC. Người đã mất/bị block/no-contact
  không tự xuất hiện; trẻ em đi cùng giám hộ.
- Ngân sách qua ledger: báo giá, cọc, thanh toán đợt, phát sinh, hoàn hủy, tiền
  mừng/phúng điếu có trần và sổ nghĩa vụ đáp lễ. Tổ chức tiệc lặp lại không farm
  tiền/điểm/quan hệ; quà/mừng không mua đồng ý hay tha thứ tự động.
- Ngày sự kiện nhiều beat theo quy mô; Chậm/Nhanh/Skip không bỏ quyết định quan
  trọng, không nhân đôi chi phí/quà/điểm. Sự cố thời tiết/nhà cung cấp/khách đến
  muộn có lựa chọn đánh đổi và callback.
- Nghi lễ, trang phục, ẩm thực, ngôn ngữ và BGM đúng văn hóa/tôn giáo/bối cảnh;
  hai họ khác đạo/quốc gia phải thương lượng. Tang lễ trang trọng, không nhạc tiệc,
  không outfit gợi cảm; dưới 18 không sexualize ở mọi surface.

### 5.3. P0 Ceremonies

- **CER-P0-01:** lái trọn 1 cưới, 1 tang/giỗ và 1 tiệc nhỏ từ kế hoạch/RSVP/ngân
  sách → ngày sự kiện → settlement → callback, desktop + mobile.
- **CER-P0-02:** chứng minh đủ 14 loại hoặc báo rõ loại thiếu; loại chưa đủ logic
  không được mở bằng nút giả/toast thành công.
- **CER-P0-03:** reload/revert không reroll khách/thời tiết/sự cố/tiền mừng; hoãn/
  hủy hoàn cọc đúng ledger; RSVP/hạn cọc/ngày lễ là must-stop khi nhảy thời gian.
- **CER-P0-04:** identity ceremony 0 lệch mặt; ảnh archetype không gán cho nhân vật
  hoặc NPC có tên khác mặt.

## 6. Gia phả S12 — logic họ hàng, gene và bản sắc

### 6.1. Graph họ hàng

- Mỗi người là một `Person` bền vững; quan hệ cha/mẹ/con/vợ chồng/anh chị em suy ra
  từ graph một nguồn sự thật, không lưu cây UI riêng gây lệch danh bạ/timeline.
- Tuổi cha mẹ–con, thứ tự sinh, hôn nhân/ly hôn/tái hôn, tử vong và thừa kế phải
  nhất quán theo thời gian; người đã mất không sinh con/kết hôn/dự tiệc sau ngày mất
  trừ callback ký ức/giỗ.
- Con nuôi, cha mẹ kế, hiến giao tử, mang thai hộ, cùng cha khác mẹ/cùng mẹ khác
  cha và unknown heritage phải tách quan hệ sinh học, pháp lý và chăm sóc.

### 6.2. Heritage, quốc tịch, gene, tên và avatar

- Heritage % tính từ cha mẹ sinh học và luôn tổng 100%; quốc tịch, nơi sinh, nơi
  sống, ngôn ngữ, văn hóa và avatar identity là các lớp riêng.
- Gene dùng allele/polygenic seeded theo conception; anh chị em cùng heritage nhưng
  không phải bản sao; reload/import/revert cùng conception không reroll gene/mặt.
- Không có gene trí tuệ/đạo đức/nghề/chung thủy/hấp dẫn/“độ thuần”; tính cách và xu
  hướng quan hệ không suy diễn cứng từ quốc gia, gene, ngoại hình hay nghề.
- Tên khai sinh giữ họ cha/mẹ/kép và thứ tự gốc; đổi nơi sống chỉ đổi cách hiển thị
  nếu người chơi chọn, không tự đổi giấy tờ. Anh chị em nhất quán quy ước họ trừ
  khi có sự kiện đổi tên thật.
- Dual-flag/multi-flag hiển thị heritage; quốc tịch hiện riêng bằng nhãn giấy tờ.
  Avatar chọn theo phenotype + heritage + mức giống cha mẹ, giữ cùng identity khi
  lớn lên; anh chị em mặc định không trùng identity.

### 6.3. Gia đình đa dạng và pháp lý

- Cặp đồng tính, cha mẹ đơn thân, gia đình tái hợp và nhận nuôi phải đi qua quyết
  định của đối phương, điều kiện chăm sóc và luật mô phỏng theo quốc gia; game không
  mặc định mọi NPC muốn kết hôn/nhận nuôi/sinh con.
- Sinh con cần thai kỳ hoặc thủ tục nhận nuôi/hỗ trợ sinh sản thật; không sinh con
  tức thì từ nút gia phả. Khai sinh, quốc tịch của trẻ, quyền nuôi và thừa kế xét
  theo nơi sinh/quốc tịch cha mẹ/luật mô phỏng, có giải thích ngắn.
- Quyền riêng tư: NPC có thể không công khai xu hướng, quan hệ, con nuôi hoặc nguồn
  gốc; UI gia phả không tự “outing” nhân vật khi chưa có sự kiện đồng ý/công khai.

### 6.4. P0 Gia phả

- **FAM-P0-01:** lái UI gia phả Việt–Hàn ba thế hệ: heritage 50/50 → 75/25,
  dual-flag, gene/avatar, tên họ cha/mẹ/kép, ngôn ngữ và quốc tịch tách rõ.
- **FAM-P0-02:** fuzz graph/gene: 0 vòng lặp tổ tiên, 0 cha mẹ sai tuổi, 0 heritage
  khác 100%, 0 trùng identity anh chị em mặc định, 0 reroll qua save/revert/import.
- **FAM-P0-03:** migration save cũ không mất người/đổi mặt/đổi họ; orphan được sửa
  có báo cáo, không xóa lặng lẽ.

## 7. Luồng xuyên màn bắt buộc

1. **Map → Cruise → Gia phả:** chọn cảng trên map, đặt cruise, bạn đời/họ hàng đồng
   ý đi cùng, giấy tờ từng cảng, về nhà còn ký ức/callback và danh bạ không mất NPC.
2. **Gia phả → Ceremony → Map:** cưới đa quốc gia, khách từ hai nước RSVP theo khoảng
   cách/lịch, nghi lễ hai văn hóa, trăng mật là hành trình thật, đăng ký pháp lý riêng.
3. **Ceremony tang/giỗ → Gia phả:** người mất chuyển trạng thái, thừa kế/quyền nuôi
   cập nhật, giỗ theo ngày mất, grief/callback dài hạn, không mời người đã mất dự tiệc.
4. **Map định cư → Gia phả/trường/việc:** chuyển nước làm đổi trường/việc/y tế/thuế/
   ngôn ngữ/quan hệ xa; con sinh ở nước mới có heritage cha mẹ nhưng quốc tịch xét riêng.
5. **Nhảy thời gian xuyên hệ:** nhảy tuần/tháng dừng đúng hạn visa, ngày tàu chạy,
   RSVP/cọc, ngày cưới/tang/giỗ, sinh nhật/thôi nôi và callback; không farm quota,
   tiền mừng, vé hoặc quà.

## 8. Acceptance tests

### Map — LOGIC22-26-01..10

1. Tìm “Phu Quoc”, “Phú Quốc” và alias cho cùng một địa điểm đúng cấp hành chính.
2. Xem/so sánh thành phố không đổi vị trí, tiền, quota hay lịch.
3. Đi thăm thiếu passport/visa bị chặn trước thanh toán, hiện lý do + bước sửa.
4. Hành trình hoàn thành đổi `current_location`, múi giờ, năng lượng và lịch học/làm.
5. Chuyển nơi cư trú cập nhật nhà/trường/việc/y tế/thuế/ngôn ngữ; không giữ lợi ích cũ vô điều kiện.
6. Trẻ 10 tuổi không tự đi quốc tế; đi cùng giám hộ thì qua đúng thủ tục.
7. Lỡ chuyến/hết hạn visa tạo must-stop và hệ quả, không tự về nhà.
8. Đổi quốc gia không đổi quốc tịch/heritage/gene/tên/avatar.
9. Clustering/lazy-load có network log; mobile 360×800 không tràn ngang/block UI.
10. Attribution GeoNames CC BY và provenance số so sánh hiển thị đúng.

### Cruise — LOGIC22-26-11..22

11. Tuyến nhiều cảng giữ đúng thứ tự cảng, ngày biển, múi giờ và giờ cập/rời cảng.
12. Cabin hết/quá hạn check-in/tuyến đã khởi hành không bán được.
13. Thiếu visa một cảng bị chặn trước thanh toán; đủ giấy tờ mới trừ ledger.
14. Tổng giá hiện đủ thuế/phí/excursion/bảo hiểm trước xác nhận.
15. Bấm đúp/reload không mua hai vé hoặc reroll cabin/giá/thời tiết.
16. Hủy/đổi vé hoàn đúng điều kiện; mua–hủy lặp không farm tiền/điểm.
17. Biển động/hủy cảng đổi lịch/chi phí/callback; không xuyên must-stop.
18. Trẻ không giám hộ, rượu/casino/yacht dưới 18 và lặn thiếu chứng chỉ bị khóa.
19. Bạn đồng hành từ chối/bận/thiếu giấy tờ thì không bị ép đi.
20. NPC tương tác sâu trên tàu vào danh bạ bền vững sau reload.
21. Casual/have sex cần 18+, xu hướng/hấp dẫn, đồng thuận, riêng tư, aftercare.
22. Outfit biển/cruise/gala đúng dress code và 0 lệch identity.

### Ceremonies — LOGIC22-26-23..36

23. Cưới bị chặn khi một bên dưới 18, chưa đồng ý hoặc chưa đủ điều kiện pháp lý mô phỏng.
24. Tang/giỗ chỉ mở cho người đã mất; thôi nôi chỉ mở khi em bé đúng tuổi.
25. Khách RSVP theo lịch/khoảng cách/sức khỏe/quan hệ; người mất/block không tự đến.
26. Ngân sách/cọc/phát sinh/hoàn hủy đối soát ledger; bấm đúp không nhân đôi.
27. Tiền mừng/phúng điếu có trần + sổ đáp lễ; tổ chức lặp không farm.
28. Hoãn/thu nhỏ/hủy đổi khách/nhà cung cấp/chi phí/callback thật.
29. Ngày cưới/tang/tiệc nhiều beat; Skip không bỏ quyết định quan trọng.
30. Hai họ khác văn hóa/tôn giáo có thương lượng nghi lễ/ngôn ngữ/ẩm thực.
31. Tang lễ dùng outfit/BGM trang trọng; dưới 18 không sexualize.
32. Reload/revert không reroll khách/thời tiết/sự cố/tiền mừng.
33. RSVP/hạn cọc/ngày lễ là must-stop khi nhảy tuần/tháng.
34. Settlement sinh ký ức, quan hệ, nghĩa vụ đáp lễ và callback sau sự kiện.
35. Đủ 14 loại sự kiện chơi được hoặc loại thiếu bị khóa kèm lý do rõ.
36. Ảnh ceremony 0 lệch mặt, 0 fallback archetype cho người có tên.

### Gia phả — LOGIC22-26-37..50

37. Việt Nam + Hàn Quốc cho con heritage 50/50; thế hệ sau tính đúng 75/25 khi áp dụng.
38. Heritage luôn tổng 100%; quốc tịch/nơi sinh/nơi sống/ngôn ngữ tách riêng.
39. Kết hôn/đổi nơi sống không tự đổi heritage, gene, tên khai sinh hay avatar.
40. Anh chị em cùng heritage nhưng gene/mặt khác nhau; sinh đôi đúng loại.
41. Reload/import/revert cùng conception không reroll gene, mặt, họ hoặc tên.
42. Họ cha/mẹ/kép và thứ tự tên giữ nhất quán cho anh chị em, trừ sự kiện đổi tên.
43. Con nuôi/cha mẹ kế/hiến giao tử tách quan hệ sinh học, pháp lý và chăm sóc.
44. Cha mẹ sai tuổi, vòng lặp tổ tiên và sự kiện sau ngày mất bị validator chặn.
45. Cặp đồng tính/nhận nuôi cần quyết định đối phương + điều kiện pháp lý/chăm sóc.
46. UI không outing xu hướng/quan hệ/nguồn gốc khi nhân vật chưa công khai.
47. Con sinh ở nước khác xét quốc tịch riêng, heritage vẫn từ cha mẹ.
48. Dual-flag/multi-flag không che mặt; quốc tịch hiện bằng nhãn giấy tờ riêng.
49. Migration save cũ không mất người, đổi mặt, đổi họ hoặc tạo orphan lặng lẽ.
50. Thừa kế/quyền nuôi cập nhật sau tử vong/ly hôn và khớp timeline/danh bạ.

### Xuyên hệ và bằng chứng — LOGIC22-26-51..60

51. Map → cruise → về nhà → callback chạy trọn desktop + mobile trên cùng save.
52. Gia phả → cưới đa quốc gia → trăng mật → đăng ký pháp lý chạy trọn.
53. Tang/giỗ cập nhật gia phả, thừa kế, grief và callback dài hạn.
54. Định cư nước mới cập nhật trường/việc/y tế/thuế/ngôn ngữ/quan hệ xa.
55. Nhảy tuần/tháng dừng đúng mọi must-stop của map/cruise/ceremony/gia phả.
56. 100 cú nhảy có payload, 0 trống, 0 xuyên hạn visa/ngày tàu/ngày lễ.
57. Fuzz tuổi/quan hệ/gia phả: 0 event sai tuổi, 0 mất NPC, 0 orphan/duplicate.
58. Simulation repeat <5% trong cửa sổ 90 ngày, callback thật ≥75%, đúng hạn ≥95%.
59. Screenshot gate map/cruise/ceremony/gia phả ở 1440×900, 390×844, 360×800;
    0 console error, 0 ảnh vỡ, 0 tràn ngang, 0 crop mất đầu/chân.
60. Bảng điểm từng cụm desktop/mobile kèm log; chỉ tuyên bố >8,5 khi 0 P0 mở và
    đủ bằng chứng E3/E4, không lấy trung bình che cụm yếu.

## 9. Thứ tự sửa cho builder

1. **Chốt state dùng chung:** location/residence/itinerary/booking/ceremony project/
   family graph/ledger/must-stop; gỡ mọi bản sao UI tự suy diễn.
2. **Cruise + ceremonies lái trọn trước:** đây là hai cụm 7,3 và dễ lộ lỗi ledger,
   giấy tờ, RSVP, identity, farm nhất.
3. **Map nối hành trình/định cư thật:** bỏ teleport, nối visa/vé/lịch/chi phí và
   hệ quả chuyển nơi sống.
4. **Gia phả ba thế hệ + migration/fuzz:** khóa graph, heritage/gene/tên/avatar và
   quyền riêng tư/agency.
5. **Nghiệm thu xuyên hệ:** 60 tests trên, screenshot/log/simulation; cụm nào dưới
   8,5 thì sửa tiếp, không nâng điểm bằng spec/asset mới.
