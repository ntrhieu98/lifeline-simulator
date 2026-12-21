# Cân bằng kiếm tiền nhanh + thời gian realtime/ngày — Game “Một Đời”

> **Trạng thái migration:** Design specification — nhóm Core simulation / money & time. Acceptance tests: MONEY-01..34. Mức triển khai/kiểm chứng phải đối chiếu từng test trên bản game chơi được; tài liệu này không tự nó là bằng chứng đã hoàn thành. Tên game: **Một Đời / Lifeline**.

> Phạm vi: giới hạn mọi kênh kiếm tiền nhanh (gig, freelance, bán đồ, creator, giao dịch, casino, vay nóng, quà/tiền NPC cho…) theo **ngày/tuần game**, gắn chi phí **giờ game + năng lượng + cooldown + thuế/phí + rủi ro + độ trễ thanh toán**, và **kéo dài ngày game mặc định** để nhịp kiếm tiền trong một ngày khớp thực tế. Tài liệu này bổ sung và thắng `realistic-economy-class.md` ở trần thu nhập theo ngày/tuần và tốc độ realtime mặc định; `difficulty-balance.md` vẫn thắng về hệ số độ khó, tài liệu payroll/thuế/bảo hiểm (sẽ migrate ở PR nhóm nghề nghiệp) thắng về lương/thuế/bảo hiểm, `point-balance-context.md` thắng về điểm cộng ít.
>
> Yêu cầu thiết kế gốc (22/12/2026): “Phần kiếm tiền nhanh cũng phải giới hạn thôi chứ. Tăng thời gian realtime lên chút để phù hợp với phần kiếm tiền trong một ngày.”

## 1. Nguyên tắc

1. **Tiền nhanh không bao giờ nhanh hơn thời gian.** Mọi khoản thu đều phải “mua” bằng giờ game, năng lượng, vốn, uy tín hoặc rủi ro — không có nút bấm ra tiền tức thì lặp vô hạn.
2. **Một ngày chỉ chứa được một ngày.** Tổng giờ hoạt động kiếm tiền trong ngày bị chặn bởi lịch sinh học: ngủ, ăn, đi lại, việc chính/học chiếm phần lớn; phần còn lại mới là giờ kiếm thêm.
3. **Trần theo thu nhập tham chiếu, không theo số tuyệt đối.** Trần ngày/tuần tính theo lương/ngày tham chiếu của nhân vật và trung vị thành phố, nên giàu nghèo, nước này nước kia đều cân bằng.
4. **Lặp lại giảm dần, đổi kênh không reset.** Giảm hiệu quả theo ledger chung của mọi kênh “tiền nhanh”, chống chia nhỏ, đổi tên hành động, đổi app, reload/revert.
5. **Tiền về chậm hơn tiền hứa.** Thu nhập phụ có độ trễ thanh toán (escrow, đối soát, khách trả sau); chỉ tiền mặt nhỏ mới nhận ngay.
6. **Thuế/phí/rủi ro luôn hiện trước khi bấm.** UI hiện số ròng dự kiến, giờ tốn, năng lượng tốn, cooldown còn lại và rủi ro chính — không giấu chi phí ẩn sau lưng.
7. **Kiếm nhanh là đánh đổi, không phải đường tắt.** Làm thêm nhiều thì mệt, stress, KPI việc chính/học tập/quan hệ giảm; vay nóng/casino/trading đòn bẩy có thể âm nặng.

## 2. Thời gian realtime: ngày game dài hơn

### 2.1. Định nghĩa mới của 1x

Chuẩn cũ: `1x = 1 giây thật = 2 phút game` → 1 ngày game = 12 phút thật. Với nhịp đó, một ca làm thêm 3 giờ game trôi qua trong 90 giây thật, người chơi spam được nhiều lượt kiếm tiền trong một phiên ngồi chơi và cảm giác “một ngày kiếm quá nhiều”.

Chuẩn mới: **`1x = 1 giây thật = 1,5 phút game`** (90 lần thời gian thật) → **1 ngày game = 16 phút thật** ở mặc định. Ngày dài hơn 33%, đủ để một ngày chứa trọn nhịp ngủ → việc chính/học → 1–2 lượt kiếm thêm → đời sống, mà không lê thê.

| Mức | Hệ số | 1 giây thật | 1 phút thật | 1 ngày game | Cách dùng |
|---|---:|---:|---:|---:|---|
| Rất chậm | 0.25x | 22,5 giây game | 22,5 phút game | 64 phút thật | Ngắm scene, chat NPC |
| Chậm | 0.5x | 45 giây game | 45 phút game | 32 phút thật | Thư giãn |
| **Mặc định** | **1x** | **1,5 phút game** | **1,5 giờ game** | **16 phút thật** | **Nhịp chuẩn kiếm tiền/đời sống** |
| Nhanh vừa | 2x | 3 phút game | 3 giờ game | 8 phút thật | Qua ngày làm việc/học |
| Nhanh | 4x | 6 phút game | 6 giờ game | 4 phút thật | Qua giai đoạn ít sự kiện |
| Rất nhanh | 16x | 24 phút game | 24 giờ game | 1 phút thật | Tua ngắn có kiểm soát |

Quy tắc kèm theo:

- Header vẫn gọn như đã chốt: icon buổi/thời tiết + giờ:phút + ngày ngắn, ẩn giây; popover mới hiện tốc độ và quy đổi “1 giây thật = 1,5 phút game”.
- Tự pause khi có quyết định quan trọng, storylet, đàm phán tiền, cảnh thân mật, tab ẩn; khôi phục đúng tốc độ trước pause, không tự tăng tốc.
- Đổi tốc độ **không** đổi trần tiền/ngày: trần tính theo ngày game, tua nhanh chỉ qua ngày nhanh hơn chứ không kiếm thêm trong cùng một ngày.
- Save cũ giữ tốc độ người chơi đã chọn; chỉ save mới dùng mặc định 1x mới. Ledger tiền theo ngày game không bị reset khi đổi tốc độ/múi giờ/reload.
- Hành động kiếm tiền luôn **tiêu tốn giờ game thật** (mục 4): ở 1x, một lượt gig 2 giờ game = 80 giây thật — đủ cảm nhận “đang làm việc”, không phải bấm là xong.

### 2.2. Ngân sách giờ trong một ngày

Ngày game 24 giờ được chia cứng theo sinh học và lịch, đây là trần vật lý của kiếm tiền:

| Khối | Giờ/ngày | Ghi chú |
|---|---:|---|
| Ngủ | 6–9 | Thiếu ngủ tích lũy mệt, giảm hiệu quả mọi kênh hôm sau |
| Ăn uống, vệ sinh, đi lại | 2–3 | Đi lại xa ăn vào giờ kiếm thêm |
| Việc chính / học | 6–10 | Theo hợp đồng/lịch học; tăng ca tính riêng, có trần |
| Đời sống tối thiểu (gia đình, quan hệ, sức khỏe) | 1–3 | Bỏ qua nhiều ngày gây hệ quả quan hệ/stress |
| **Giờ kiếm thêm tối đa** | **0–4** | Chỉ phần còn lại; ngày có việc chính 8 giờ + ngủ đủ thì tối đa ~3 giờ |

- Tổng giờ kiếm tiền (việc chính + tăng ca + gig/freelance/creator/bán hàng trực tiếp) **không vượt 12 giờ/ngày** ở Thường, 13 giờ ở Dễ, 11 giờ ở Khó/Sinh tồn; vượt là hệ thống chặn “hết giờ trong ngày”, không cho nợ giờ sang hôm sau.
- Năng lượng xã hội/thể chất dùng chung với giới hạn tương tác NPC: kiếm thêm buổi tối ăn vào năng lượng, hôm sau hồi phục kém nếu ngủ ít.

## 3. Thu nhập tham chiếu và trần ngày/tuần

### 3.1. Định nghĩa

- `W` = **lương ngày tham chiếu** của nhân vật = lương ròng tháng của việc chính / 22; chưa có việc chính thì lấy thu nhập trung vị ngày của thành phố × hệ số tầng lớp/học vấn (kẹp 0,3–1,0).
- `M` = thu nhập trung vị ngày của thành phố nơi sống (theo quốc gia/thành phố trong map).
- Mọi trần dưới đây tính theo `W` (và trần tuyệt đối theo `M` để nhân vật lương cao bất thường không phá trần), nhân hệ số độ khó mục 6.

### 3.2. Trần tiền nhanh

“Tiền nhanh” = mọi thu nhập ngoài lương việc chính định kỳ: gig, freelance, bán đồ/tài sản nhỏ, creator/stream, tip, giao dịch ngắn hạn, casino/xổ số, cho vay lấy lãi, NPC cho/tặng tiền, thưởng bất ngờ.

| Trần | Thường | Ý nghĩa |
|---|---:|---|
| Tiền nhanh **nhận ngay trong ngày** | ≤ **0,5 × W** và ≤ 1,0 × M | Phần vượt bị đẩy sang thanh toán chậm (mục 5), không mất nhưng không tiêu ngay |
| Tiền nhanh **ghi nhận trong ngày** (kể cả chờ thanh toán) | ≤ **1,0 × W** và ≤ 2,0 × M | Một ngày giỏi lắm kiếm thêm bằng một ngày lương |
| Tiền nhanh **trong tuần game** | ≤ **3,0 × W** và ≤ 6,0 × M | Không thể ngày nào cũng max; phải có ngày nghỉ/hồi phục |
| Một lượt hành động đơn lẻ | ≤ **0,35 × W** | Không có một cú bấm bằng cả ngày lương, trừ bước ngoặt hiếm mục 3.4 |
| NPC cho/tặng tiền | ≤ 0,2 × W/lần, ≤ 0,5 × W/tuần/NPC | Theo quan hệ/tầng lớp NPC; xin lặp giảm mạnh, tổn thương quan hệ |

- Lương việc chính, lương hưu, tiền thuê nhà dài hạn, cổ tức định kỳ **không** tính vào trần tiền nhanh (đã có hệ riêng), nhưng vẫn chịu thuế/phí và lịch thanh toán tháng/quý.
- Bán tài sản lớn (nhà, xe, doanh nghiệp) không tính trần ngày nhưng chịu thời gian rao bán, đàm phán nhiều lượt, phí môi giới/thuế chuyển nhượng và thanh toán theo đợt — không bán nhà lấy tiền mặt trong một buổi chiều.
- Vay tiền **không phải thu nhập**: vay nhanh có hạn mức theo điểm tín dụng/thu nhập, lãi cao, và khoản vay tính vào nợ/thu nhập; vay để đầu tư/casino bị chặn hoặc lãi phạt.

### 3.3. Giảm dần khi lặp (diminishing returns)

Ledger tiền nhanh theo cửa sổ trượt 7 ngày game, khóa theo **nhóm kênh + đối tượng/khách + bối cảnh**:

| Lượt trong ngày (cùng nhóm kênh) | Hiệu quả thu nhập |
|---|---:|
| Lượt 1 | 100% |
| Lượt 2 | 65% |
| Lượt 3 | 40% |
| Lượt 4+ | 20% và tăng mệt/stress rõ |

- Đổi app/nền tảng/địa điểm không reset giảm dần nếu cùng nhóm kênh; khách quen trả tốt hơn nhưng bão hòa nhu cầu theo tuần.
- Ngày nghỉ trọn vẹn (không kiếm thêm) hồi 50% mức giảm; hai ngày nghỉ liên tiếp hồi hết. Đây là lý do trần tuần thấp hơn 7 × trần ngày.

### 3.4. Bước ngoặt hiếm được vượt trần

Chỉ các sự kiện có tín hiệu trước và không farm được mới vượt trần ngày, tối đa **2–5 × W** một lần và tối đa vài lần trong đời: trúng thưởng lớn, bán tác phẩm/đồ sưu tầm giá trị, thưởng dự án đặc biệt, thừa kế/quà lớn từ gia đình, viral creator một lần. Kèm thuế, họ hàng vay mượn, lối sống phình và không lặp lại theo lịch.

## 4. Chi phí giờ / năng lượng / cooldown theo kênh

| Kênh | Giờ game/lượt | Năng lượng | Cooldown | Thanh toán | Rủi ro chính |
|---|---:|---:|---|---|---|
| Gig giao hàng/lái xe/dịch vụ | 1–3 giờ | Cao | Hết ca mới nhận ca khác; tối đa 2 ca/ngày | Cuối ca, phí nền tảng 15–30% | Tai nạn, phạt, khách đánh giá xấu |
| Freelance/dự án nhỏ | 2–4 giờ | Trung bình–cao | 1 dự án đang chạy; khách mới 1–2/ngày | Escrow, về sau 1–7 ngày | Khách quỵt/sửa bài, trễ deadline |
| Bán đồ cũ/đồ tự làm | 0,5–2 giờ (chụp, đăng, gặp khách) | Thấp–trung bình | Mỗi món 1 lần; đăng lại giảm giá | Khi giao hàng | Lừa đảo, hàng không bán được |
| Creator/stream/tip | 1–3 giờ | Trung bình | 1 buổi/ngày hiệu quả; buổi 2 giảm 65% | Đối soát tuần/tháng, phí nền tảng | Leak, khóa tài khoản, burnout |
| Trading cổ phiếu/crypto ngắn hạn | 0,25–1 giờ theo dõi/lệnh | Thấp giờ, cao stress | Lệnh theo phiên thị trường; không giao dịch ngoài giờ | T+1/T+2, phí + thuế | Lỗ, margin call, tin giả |
| Casino/cược/xổ số | 0,5–2 giờ | Trung bình | Trần cược/ngày theo tài sản; tự loại trừ được | Ngay nhưng trần thắng rút/ngày | Nghiện, mất trắng, nợ |
| Cho vay lấy lãi | 0,5–1 giờ đàm phán | Thấp | Mỗi con nợ 1 khoản; thu lãi theo kỳ | Theo kỳ, có thể chậm/mất | Mất vốn, tranh chấp, pháp lý |
| Xin/nhận tiền NPC | 0,25–0,5 giờ | Năng lượng xã hội | 1 lần/NPC/tuần hiệu quả | Ngay, trần mục 3.2 | Tổn thương quan hệ, mang nợ ân tình |
| Tăng ca việc chính | 1–3 giờ | Cao | Trần tăng ca tuần theo luật mô phỏng | Vào lương tháng, hệ số 150/200/300% | Burnout, KPI/sức khỏe giảm |

- Mọi lượt đều hiện trước: giờ tốn, năng lượng tốn, thu ròng dự kiến (khoảng), thời điểm tiền về, cooldown và rủi ro.
- Làm kiếm thêm sau 22:00 game giảm hiệu quả 30% và ăn giấc ngủ; làm xuyên đêm chỉ khi sự kiện đặc biệt, hôm sau phạt mệt nặng.

## 5. Thuế, phí và độ trễ thanh toán

- **Phí nền tảng/môi giới** trừ ngay khi ghi nhận: gig/creator 15–30%, bán hàng 5–15%, giao dịch theo sàn, rút tiền nhanh thêm phí 1–3%.
- **Thuế thu nhập phụ**: cộng dồn vào thu nhập chịu thuế năm; vượt ngưỡng miễn trừ thì khấu trừ tại nguồn hoặc quyết toán cuối năm, hiện rõ trong app Thuế/ngân hàng. Giấu thu nhập là lựa chọn mặt tối có rủi ro truy thu + phạt.
- **Độ trễ thanh toán**: tiền mặt nhỏ (≤0,2 × W) nhận ngay; phần còn lại vào trạng thái “đang chờ” 1–7 ngày game tùy kênh, hiện ngày dự kiến về và có thể bị khách hủy/tranh chấp một phần. Rút sớm chịu phí và trần rút/ngày.
- **Hoàn/tranh chấp**: một tỷ lệ nhỏ giao dịch bị hoàn tiền/chargeback theo uy tín và kênh; không phải mọi lượt đều chắc chắn giữ được tiền.

## 6. Hệ số độ khó

| Hệ số | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Trần tiền nhanh ngày/tuần | 1,30 | 1,00 | 0,80 | 0,65 |
| Giờ kiếm thêm tối đa/ngày | 5 giờ | 4 giờ | 3,5 giờ | 3 giờ |
| Phí nền tảng/thuế hiệu dụng | 0,85× | 1,00× | 1,10× | 1,20× |
| Độ trễ thanh toán | 0,7× | 1,00× | 1,3× | 1,6× |
| Xác suất sự cố (quỵt, hoàn, phạt) | 0,7× | 1,00× | 1,3× | 1,6× |
| Hồi năng lượng qua đêm | 1,2× | 1,00× | 0,9× | 0,8× |

Độ khó không đổi tốc độ realtime mặc định; người chơi tự chọn tốc độ, trần tiền vẫn theo ngày game.

## 7. Chống farm

1. **Ledger bền vững** theo ngày/tuần game cho mọi kênh tiền nhanh: giờ đã dùng, tiền đã ghi nhận/đã nhận, lượt theo nhóm kênh, cooldown, khoản chờ thanh toán. Reload, revert, đổi múi giờ, đổi tốc độ, đổi app/địa điểm không reset ledger của nhánh thời gian hiện tại; revert về trước thì ledger quay về trạng thái checkpoint đó, không nhân đôi tiền.
2. **Deterministic seed** theo hành động + ngày + đối tượng: reload không reroll khách tốt/giá tốt/kết quả cược.
3. **Chống chia nhỏ**: chia một dự án/món hàng/khoản vay thành nhiều lượt nhỏ vẫn tính chung nhóm kênh và trần lượt đơn lẻ cộng dồn.
4. **Chống vòng lặp mua–bán**: mua đồ rồi bán lại ngay chịu phí, khấu hao và thời gian rao; chênh lệch giá theo thị trường, không có arbitrage vô hạn trong cùng ngày.
5. **Chống tài khoản phụ/alt**: creator/bán hàng nhiều tài khoản dùng chung trần người và rủi ro khóa liên đới.
6. **Chống thao túng giá**: giao dịch nội gián/bơm thổi là mặt tối có điều tra, đóng băng tài khoản và phạt; giá mô phỏng không cho thắng chắc theo mẫu lặp.
7. **NPC không phải máy ATM**: xin tiền lặp giảm hiệu quả, tăng khó chịu, có thể chặn/báo cáo; NPC giàu cũng có trần theo quan hệ và ngân sách riêng.
8. **Casino/cược**: kỳ vọng âm dài hạn, trần cược và trần rút thắng/ngày, chuỗi thắng không tăng trần; vay để cược bị chặn ở Thường trở lên.

## 8. UI/UX

- Hub Tài chính hiện **“Hôm nay kiếm thêm: X / trần ngày”**, giờ kiếm thêm còn lại, tiền đang chờ thanh toán và ngày về, cooldown từng kênh — dạng thanh gọn, không tường số.
- Trước mỗi lượt kiếm tiền: thẻ xác nhận ngắn gồm giờ, năng lượng, thu ròng dự kiến, tiền về khi nào, rủi ro; nút bấm ghi rõ “Làm 2 giờ” thay vì “Kiếm tiền”.
- Khi chạm trần: thông báo lý do cụ thể (“Đã hết giờ kiếm thêm hôm nay”, “Khách tuần này đã bão hòa”, “Tiền đang chờ đối soát đến thứ Năm”) và gợi ý việc đời sống/nghỉ ngơi thay vì nút xám không giải thích.
- Báo cáo tuần: thu nhập phụ theo kênh, giờ đã bỏ ra, thu nhập/giờ hiệu dụng, thuế/phí đã trừ — để người chơi thấy kênh nào đáng làm.
- Mobile: thẻ xác nhận vừa một màn hình, vùng bấm ≥44px, không tràn ngang; header đồng hồ giữ chuẩn gọn ẩn giây.

## 9. Nhịp kỳ vọng (nghiệm thu cân bằng)

- Nhân vật Thường, có việc chính: tiền nhanh tối ưu vẫn chỉ bổ sung **10–25% thu nhập tháng** nếu làm đều; muốn giàu nhanh phải thăng chức, học kỹ năng, kinh doanh có vốn/rủi ro hoặc thừa kế — không phải spam gig.
- Chưa có việc chính: gig/freelance đủ sống tằn tiện ở thành phố trung bình, không đủ tích lũy mua nhà/xe trong vài tháng game.
- Mô phỏng tối ưu 30/90 ngày game (bot chơi tham lam) không vượt trần tuần, không âm năng lượng vô hạn, tài sản ròng tăng trong dải thiết kế của `realistic-economy-class.md`.
- Một phiên chơi thật 30 phút ở 1x ≈ 2 ngày game: người chơi kịp làm việc chính, 2–4 lượt kiếm thêm có ý nghĩa và đời sống — không phải hàng chục lượt bấm tiền.

## 10. Acceptance tests

### Thời gian realtime (TIME-MONEY)
- **MONEY-01**: Save mới mặc định 1x = 1 giây thật = 1,5 phút game; 1 ngày game ≈ 16 phút thật; header gọn ẩn giây, popover hiện quy đổi.
- **MONEY-02**: Các mức 0.25/0.5/1/2/4/16x đúng bảng mục 2.1; đổi tốc độ không đổi trần tiền/ngày và không reset ledger.
- **MONEY-03**: Tự pause ở quyết định tiền quan trọng/storylet/tab ẩn; khôi phục đúng tốc độ cũ.
- **MONEY-04**: Save cũ giữ tốc độ đã chọn; chỉ save mới nhận mặc định mới.
- **MONEY-05**: Lượt gig 2 giờ game ở 1x tiêu tốn đúng 2 giờ lịch game và khóa hành động chồng lấn trong lúc làm.

### Ngân sách giờ/năng lượng
- **MONEY-06**: Tổng giờ kiếm tiền/ngày không vượt trần theo độ khó; hết giờ thì chặn kèm lý do.
- **MONEY-07**: Ngủ ít/làm sau 22:00 giảm hiệu quả hôm sau; nghỉ trọn ngày hồi giảm dần theo mục 3.3.
- **MONEY-08**: Việc chính/học + tăng ca + kiếm thêm cộng chung một ngân sách giờ, không tách quỹ riêng để lách.
- **MONEY-09**: Năng lượng cạn thì lượt kiếm thêm bị chặn hoặc hiệu quả giảm rõ, có đường hồi phục (ngủ, ăn, nghỉ).

### Trần ngày/tuần
- **MONEY-10**: Tiền nhanh nhận ngay/ngày ≤ 0,5×W và ≤ 1,0×M (Thường); phần vượt chuyển chờ thanh toán.
- **MONEY-11**: Tiền nhanh ghi nhận/ngày ≤ 1,0×W và ≤ 2,0×M; tuần ≤ 3,0×W và ≤ 6,0×M.
- **MONEY-12**: Một lượt đơn lẻ ≤ 0,35×W trừ bước ngoặt hiếm có tín hiệu và giới hạn số lần/đời.
- **MONEY-13**: NPC cho tiền đúng trần lần/tuần/NPC; xin lặp giảm hiệu quả và tổn thương quan hệ.
- **MONEY-14**: Lương/thuê nhà/cổ tức định kỳ không tính trần tiền nhanh nhưng vẫn đúng lịch thanh toán và thuế.
- **MONEY-15**: Bán tài sản lớn cần rao/đàm phán/phí/thanh toán đợt, không tiền mặt tức thì trong ngày.
- **MONEY-16**: Vay không tính là thu nhập; hạn mức/lãi theo tín dụng, vay cược bị chặn theo độ khó.

### Giảm dần/cooldown/thanh toán
- **MONEY-17**: Lượt 2/3/4+ cùng nhóm kênh giảm 65/40/20%; đổi app/địa điểm không reset.
- **MONEY-18**: Cooldown từng kênh đúng bảng mục 4; UI hiện thời gian còn lại theo giờ game.
- **MONEY-19**: Phí nền tảng/môi giới/giao dịch trừ trước khi hiện số ròng; rút sớm chịu phí và trần rút.
- **MONEY-20**: Tiền chờ thanh toán hiện ngày về; đến hạn mới vào số dư tiêu được; tranh chấp/hoàn một phần xảy ra theo uy tín.
- **MONEY-21**: Thuế thu nhập phụ cộng dồn năm, khấu trừ/quyết toán hiện trong app Thuế; giấu thu nhập có rủi ro truy thu.

### Chống farm
- **MONEY-22**: Reload/revert/đổi múi giờ/tốc độ không reset trần, cooldown, ledger hay reroll kết quả.
- **MONEY-23**: Chia nhỏ dự án/món hàng/khoản vay vẫn tính chung trần và giảm dần.
- **MONEY-24**: Mua–bán vòng lặp trong ngày không lãi sau phí/khấu hao/thời gian rao.
- **MONEY-25**: Nhiều tài khoản creator/bán hàng dùng chung trần người; alt bị khóa liên đới khi vi phạm.
- **MONEY-26**: Casino kỳ vọng âm dài hạn, trần cược/rút thắng ngày, chuỗi thắng không nâng trần.
- **MONEY-27**: Trading ngoài giờ phiên bị chặn; lệnh thắng ghi nhận T+1/T+2 sau phí/thuế.

### Độ khó/UI/nhịp
- **MONEY-28**: Hệ số Dễ/Thường/Khó/Sinh tồn đúng bảng mục 6, kẹp trần an toàn không nhân chồng vô hạn.
- **MONEY-29**: Hub Tài chính hiện trần ngày, giờ còn lại, tiền chờ và cooldown; chạm trần có lý do + gợi ý thay thế.
- **MONEY-30**: Thẻ xác nhận trước lượt hiện giờ/năng lượng/thu ròng/tiền về/rủi ro trên desktop và mobile không tràn ngang.
- **MONEY-31**: Bot tối ưu 30/90 ngày không vượt trần tuần và tài sản tăng trong dải thiết kế; báo cáo kèm số đo.
- **MONEY-32**: Phiên thật 30 phút ở 1x qua khoảng 2 ngày game với số lượt kiếm thêm đúng nhịp mục 9, kiểm chứng bằng lái UI thật và screenshot.
- **MONEY-33**: Save cũ load/chơi/lưu/reload giữ nguyên số dư, khoản chờ, ledger và tốc độ; không mất/nhân đôi tiền khi migrate.
- **MONEY-34**: Điểm quan hệ/kỹ năng từ lượt kiếm tiền cộng ít theo ngữ cảnh (+0–2 thường), không farm điểm qua gig lặp.

## 11. Thứ tự triển khai

1. **Đợt 1 (chặn farm ngay)**: ledger tiền nhanh + trần ngày/tuần + ngân sách giờ + giảm dần + mặc định realtime 1x mới + UI trần/lý do chặn.
2. **Đợt 2**: độ trễ thanh toán, phí/thuế thu nhập phụ, cooldown từng kênh, báo cáo tuần thu nhập/giờ.
3. **Đợt 3**: bước ngoặt hiếm, tranh chấp/hoàn tiền, alt-account, điều tra thao túng giá, mô phỏng bot 30/90 ngày vào QA cuối.

Điều kiện nghiệm thu: lái UI thật trọn một ngày game ở 1x (việc chính + 2 lượt kiếm thêm + chạm trần + tiền chờ về hôm sau), screenshot desktop/mobile, 0 lỗi console, save cũ không mất tiền — không tính hoàn thành nếu chỉ có nút/UI mà trần không chặn thật.
