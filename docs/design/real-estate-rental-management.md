# Cho Thuê & Quản Lý Bất Động Sản — Game “Một Đời”

> Thiết kế hệ cho thuê/quản lý bất động sản (BĐS) mô phỏng như đời thật, bổ sung cho `investment-real-estate.md` (sàn mua bán, RE-01..36). UI/tên nền tảng nguyên bản, không copy giao diện/logo Batdongsan, Chợ Tốt, Zillow, Airbnb… Giá, thuế, luật là **mô phỏng game theo quốc gia/thành phố**, không phải tư vấn đầu tư/pháp lý thật.
>
> Tích hợp bắt buộc: đồng hồ realtime game bắt đầu 01/01/2026 (header gọn giờ:phút + ngày ngắn, ẩn giây; popover chi tiết; Pause/0.25x/0.5x/1x/2x/4x/16x, 1x = 1 giây thật = 2 phút game), độ khó Dễ/Thường/Khó/Sinh tồn, kinh tế khó/di truyền tầng lớp, giấy tờ theo tuổi/quốc gia, ngân hàng/vay/điểm tín dụng, Shopping/tài sản/nội thất, điện thoại mô phỏng, map 250 quốc gia/lãnh thổ + tỉnh/thành, NPC ký ức/đối thoại nhiều lượt, giới hạn tương tác NPC mỗi ngày, điểm cộng ít theo ngữ cảnh (+0–2 thường, +2–4 tốt, +5–8 bước ngoặt), save nhiều slot/checkpoint/revert/nhánh timeline, Life Recap, 6 trụ cột cốt truyện.

---

## 1. Nguyên tắc cốt lõi

1. **Cho thuê là một nghề/vận hành, không phải nút in tiền.** Mỗi căn có trống nhà, bảo trì, phí quản lý, thuế, bảo hiểm, lãi vay, khấu hao nội thất, khách chậm trả/hư hỏng/bỏ đi; tỷ suất ròng thực tế thường thấp hơn quảng cáo.
2. **Mọi bước quan trọng là tương tác câu hỏi–lựa chọn nhiều lượt**: đăng tin, sàng lọc khách, xem nhà, đàm phán, ký hợp đồng, bàn giao, xử lý sự cố, tranh chấp, gia hạn, thanh lý. NPC phản ứng theo tính cách, mood, ngân sách, lịch sử, ký ức.
3. **Thông tin mở dần, không lộ xác suất thắng chính xác.** Hồ sơ khách/tài sản có lớp công khai → quan sát được → tự chia sẻ → đã kiểm chứng, kèm nguồn/độ tin cậy. Kết quả lớn (vỡ nợ thuê, cháy, kiện) phải có tín hiệu báo trước, không mất tiền vô cớ.
4. **Pháp lý là gameplay.** Quyền cho thuê, đăng ký tạm trú/kinh doanh, PCCC, quy định tòa nhà/thành phố về thuê ngắn hạn, giấy phép vận hành nhà máy/thư viện/bảo tàng tư nhân, thuế thu nhập cho thuê — thiếu giấy tờ thì bị khóa/phạt, hiện điều kiện mở rõ ràng.
5. **Dòng tiền minh bạch, công thức hiện rõ.** Mọi chỉ số (tỷ suất gộp/ròng, NOI, cap rate, cash-on-cash, DSCR, IRR) hiện công thức + giả định; ledger từng giao dịch truy vết được.
6. **Chống farm:** giá/khách/sự kiện khóa seed theo save; reload/revert không reroll khách tốt hay xóa nợ; đàm phán lặp giảm hiệu quả; đăng tin ảo bị báo cáo/giảm uy tín; mua bán lướt bị phí/thuế bào mòn.

## 2. Danh mục tài sản cho thuê được (mở rộng theo yêu cầu)

Mỗi loại có listing riêng, ảnh/render 2D semi-realistic riêng (không icon chung), thông số, pháp lý, chi phí vận hành, đối tượng khách thuê, rủi ro đặc thù. Mục tiêu catalog sinh theo thành phố: **mỗi loại chính 30–60 mẫu listing mẫu** ở đô thị lớn, ít hơn ở thị trấn nhỏ; tổng sàn thuê + bán hướng tới **≥500 listing mẫu** xoay vòng theo thị trường (không tải toàn bộ thế giới một lúc, chunk theo thành phố).

| Nhóm | Loại hình | Khách thuê điển hình | Điểm vận hành riêng |
|---|---|---|---|
| Nhà ở | Phòng trọ, phòng trong nhà chung, studio, căn hộ 1–4PN, penthouse, nhà phố, biệt thự, nhà vườn, condotel, nhà ở xã hội (hạn chế chuyển nhượng/cho thuê theo luật mô phỏng) | Sinh viên, người đi làm, gia đình, expat, khách ngắn hạn | Phí quản lý tòa, nội quy chung cư, tạm trú, PCCC phòng trọ |
| Đất | Đất ở, đất vườn, đất nông nghiệp, đất thương mại/dịch vụ, đất công nghiệp, bãi đỗ xe, kho bãi ngoài trời | Hộ kinh doanh, nông hộ, logistics, làm bãi xe/chợ tạm | Mục đích sử dụng đất, thời hạn thuê đất, không xây trái phép |
| Thương mại | Shophouse, mặt bằng bán lẻ, ki-ốt chợ, văn phòng, co-working, nhà hàng/quán cafe nguyên căn, khách sạn/nhà nghỉ, resort nhỏ | Doanh nghiệp NPC, chuỗi bán lẻ, F&B | Giấy phép kinh doanh, biển hiệu, giờ hoạt động, doanh thu chia sẻ (revenue share) |
| Công nghiệp | Nhà xưởng, nhà máy, kho logistics, kho lạnh, xưởng cơ khí/may/gỗ, khu công nghiệp thuê lại | Doanh nghiệp sản xuất, logistics | PCCC, môi trường/xả thải, điện 3 pha, xe tải ra vào, bảo hiểm cháy nổ bắt buộc |
| Văn hóa – công cộng tư nhân | Thư viện tư nhân/phòng đọc, bảo tàng tư nhân, phòng trưng bày, nhà hát/sân khấu nhỏ, trường học/mầm non tư thục, phòng khám, trung tâm thể thao/sân bóng, bể bơi | Tổ chức, trường, bệnh viện tư, câu lạc bộ; hoặc người chơi tự vận hành | Giấy phép chuyên ngành, an toàn công cộng, bảo hiểm trách nhiệm, kiểm định định kỳ; tài sản công của nhà nước **không** mua/cho thuê được trừ nhượng quyền/concession có thời hạn |
| Đặc thù | Bến thuyền/marina, trang trại, homestay/farmstay, nhà trên cây, lâu đài/di sản (hạn chế cải tạo), hầm rượu, studio quay/phòng thu | Du lịch, sự kiện, sản xuất nội dung | Bảo tồn di sản, mùa vụ, bảo hiểm đặc thù |

Quy tắc chung:
- Tài sản thừa kế/tặng/mua đều vào cùng hệ quản lý; đồng sở hữu (vợ/chồng, anh em, đối tác) cần chữ ký/thỏa thuận chia doanh thu.
- Cho thuê toàn bộ / một phần (phòng, tầng, mặt bằng, khoang kho) — mỗi đơn vị thuê (unit) có hợp đồng, đồng hồ điện nước, hiện trạng riêng.
- Tài sản đang thế chấp vẫn cho thuê được nếu ngân hàng đồng ý; bán khi đang có khách thuê thì hợp đồng thuê chuyển cho chủ mới (khách được bảo vệ theo luật mô phỏng).

## 3. Đăng tin cho thuê

### 3.1. Tạo tin
- Chọn tài sản/unit, loại thuê: **dài hạn (≥6 tháng), trung hạn (1–6 tháng), ngắn hạn theo đêm/tuần, theo giờ (studio/sân bóng/phòng họp), thuê đất dài hạn, thuê vận hành (nhà máy/khách sạn/thư viện)**.
- Nội dung tin: tiêu đề, mô tả, ảnh/render gallery theo phòng/góc (chụp mới tốn thời gian game, ảnh đẹp tăng lượt xem), floor plan/dollhouse, tiện ích, nội thất kèm theo (liên kết Shopping: mua sắm bổ sung trước khi đăng), quy định nhà (thú cưng, hút thuốc, khách qua đêm, tiệc tùng), đối tượng phù hợp, thời gian trống sẵn.
- Giá thuê: gợi ý thị trường theo khu/loại/tình trạng (khoảng giá + độ tin cậy), người chơi tự đặt; đặt quá cao → ít khách, DOM dài; quá thấp → nhiều khách nhưng mất tiền, khách nghi tin ảo.
- Điều kiện: tiền cọc (thường 1–3 tháng), thanh toán trước, thời hạn tối thiểu, phí dịch vụ/quản lý, điện nước tính theo giá nhà nước hay giá chủ nhà (khai rõ, thu quá trần bị phạt ở một số quốc gia mô phỏng), tăng giá thuê hằng năm tối đa.
- Kênh đăng: tự đăng sàn, thuê môi giới (hoa hồng 0.5–1 tháng thuê), nền tảng ngắn hạn hư cấu (phí 3–15%), mạng xã hội/điện thoại; tin có thời hạn, gia hạn tốn phí/uy tín.
- Kiểm duyệt tin: thiếu ảnh/giấy tờ quyền cho thuê → tin bị gắn nhãn “chưa xác minh”, ít hiển thị; đăng tin ảo/ảnh không đúng → báo cáo, khóa tin, giảm uy tín chủ nhà.

### 3.2. Quản lý tin & khách quan tâm
- Dashboard tin: lượt xem, lưu, nhắn tin, đặt lịch xem, tỷ lệ chuyển đổi; gợi ý giảm giá/chụp lại ảnh khi tin ế.
- Hộp thư khách: chat nhiều lượt qua điện thoại, trả lời chậm khách bỏ đi; mẫu trả lời nhanh nhưng lạm dụng copy-paste giảm thiện cảm.
- Lịch xem nhà: xếp theo lịch NPC + thời gian di chuyển của nhân vật; xem nhà là scene tại địa điểm, khách hỏi–đáp, phát hiện điểm mạnh/yếu, thương lượng tại chỗ.
- Giới hạn tương tác NPC mỗi ngày áp dụng: năng lượng xã hội, trần phiên sâu/ngày; thuê môi giới/quản lý để giảm tải.

## 4. Khách thuê NPC & sàng lọc

### 4.1. Hồ sơ khách
- Nhân vật thật có avatar 2D, tuổi, nghề, thu nhập (khoảng), nơi làm/học, số người ở, thú cưng, lịch sử thuê (chủ cũ đánh giá), điểm tín dụng thuê nhà, tính cách (giữ gìn, ồn ào, hay chậm trả, khó tính, thân thiện), lý do thuê, thời gian dự kiến ở, ngân sách tối đa, nhu cầu đặc biệt.
- Khách doanh nghiệp/tổ chức: ngành nghề, quy mô, giấy phép, lịch sử thanh toán, kế hoạch sử dụng (nhà máy: sản phẩm, chất thải; bảo tàng/thư viện: giờ mở cửa, lượng khách).
- Thông tin mở dần: hồ sơ công khai → chat/xem nhà quan sát → khách tự chia sẻ → kiểm chứng (gọi chủ cũ, xác minh thu nhập/giấy tờ, tốn thời gian/chi phí, cần khách đồng ý). Phân biệt đối xử bị cấm theo luật mô phỏng một số quốc gia (từ chối vì lý do nhạy cảm → khiếu nại/phạt); từ chối vì thu nhập/lịch sử xấu thì hợp lệ nếu ghi lý do.
- Tín hiệu rủi ro: thu nhập < 3 lần tiền thuê, đổi nhà liên tục, né ký hợp đồng/cọc, trả tiền mặt không chứng từ, muốn ở đông hơn khai báo, doanh nghiệp mới thành lập thuê nhà máy lớn.

### 4.2. Đàm phán thuê
- Nhiều lượt: giá thuê, cọc, thời hạn, ngày vào ở, nội thất bổ sung, sửa chữa trước bàn giao, nuôi thú cưng, đăng ký kinh doanh/tạm trú, điều khoản chấm dứt sớm, tăng giá khi gia hạn.
- Khách có giá trần ẩn + mức độ cần nhà gấp; chủ nhà giữ giá quá cứng khách chọn căn khác; nhượng bộ nhỏ đúng ngữ cảnh cộng điểm quan hệ ít (+0–2), nhượng bộ lớn không lý do bị khách lấn tới.
- Nhiều khách tranh một căn: chọn khách tốt nhất hoặc đấu giá thuê kín (khách doanh nghiệp/mặt bằng hot); khách thua có thể giữ liên hệ cho căn khác.

## 5. Hợp đồng, cọc, bàn giao

- Hợp đồng thuê sinh tự động từ thỏa thuận, hiện rõ: các bên, tài sản/unit, giá thuê + lịch thanh toán + phương thức, cọc + điều kiện hoàn/trừ, thời hạn + gia hạn + tăng giá, trách nhiệm bảo trì (chủ nhà: kết cấu/điện nước chính; khách: hư hỏng do sử dụng, bóng đèn, vệ sinh), quy định nhà, chấm dứt sớm + phạt, xử lý khi bán nhà/chủ nhà chết/thừa kế, điều khoản tranh chấp/hòa giải/tòa.
- Công chứng/chứng thực khi luật mô phỏng yêu cầu (thuê dài hạn, mặt bằng, nhà máy, thuê đất); đăng ký tạm trú/kinh doanh cho khách.
- Tiền cọc giữ riêng trong ledger (escrow mô phỏng): không được tiêu lẫn nếu luật yêu cầu; hoàn cọc sau thanh lý trừ hư hỏng có chứng cứ ảnh hiện trạng.
- Biên bản bàn giao: ảnh/render hiện trạng từng phòng, chỉ số điện nước, chìa khóa/thẻ xe, nội thất kèm theo (mã tài sản Shopping), tình trạng thiết bị; thiếu biên bản → tranh chấp hư hỏng khó thắng.
- Khách vào ở: chuyển đồ, hàng xóm chào hỏi, đăng ký tạm trú, nối internet/điện nước; quan hệ chủ–khách bắt đầu có ký ức.

## 6. Vận hành hằng tháng

### 6.1. Thu tiền & nhắc nợ
- Lịch thu tự động theo hợp đồng (chuyển khoản qua ngân hàng game, tiền mặt gặp trực tiếp tốn thời gian); thông báo điện thoại trước hạn, quá hạn nhắc theo cấp độ: nhắc nhẹ → nhắc chính thức → phí chậm trả (trần luật) → thông báo chấm dứt → hòa giải/tòa/cưỡng chế theo quy trình, **không tự ý khóa cửa/cắt điện nước** (bị phạt/kiện).
- Khách chậm trả có lý do thật: mất việc, bệnh, doanh nghiệp khó khăn, hoặc chây ì; lựa chọn: gia hạn, giảm tạm thời, trả góp nợ thuê, hỗ trợ tìm việc/giới thiệu, chấm dứt hợp đồng. Điểm quan hệ cộng/trừ ít theo ngữ cảnh; khách nhớ ơn hoặc oán.
- Nợ thuê tích lũy, lãi/phí theo hợp đồng; khách bỏ đi để lại nợ → truy thu qua tòa/thuê đòi nợ hợp pháp, xác suất thu hồi theo hồ sơ khách.

### 6.2. Bảo trì & sửa chữa
- Tài sản xuống cấp theo tuổi, chất lượng xây, mức sử dụng, khí hậu; sự cố random có báo trước (rò nước, điện chập, điều hòa hỏng, mái dột, thang máy, PCCC nhà xưởng, hệ thống lạnh kho lạnh).
- Khách báo sự cố qua điện thoại kèm ảnh; phân loại khẩn cấp (mất nước/điện, rò gas → xử lý ngay, chậm bị phạt/giảm tiền thuê) và thường.
- Chọn thợ/nhà thầu NPC: báo giá, thời gian, bảo hành, uy tín; sửa rẻ nhanh hỏng lại, sửa tốt tốn tiền nhưng tăng giá trị/giá thuê; tự sửa nếu có kỹ năng (tốn thời gian, rủi ro chấn thương).
- Bảo trì định kỳ: sơn lại, chống thấm, kiểm định PCCC/thang máy/điện, vệ sinh máy lạnh, bảo dưỡng nhà máy; bỏ bê → khách khiếu nại, cơ quan kiểm tra phạt, giá trị tài sản giảm.
- Cải tạo nâng cấp giữa các đời khách: bếp/tắm/nội thất/smart home từ Shopping; tăng giá thuê kỳ sau, khấu hao theo thời gian.

### 6.3. Quan hệ chủ nhà – khách thuê
- Tương tác: thăm nhà báo trước (vào nhà không báo bị khiếu nại), tặng quà dịp lễ, hỗ trợ giấy tờ, giới thiệu việc/làm quen hàng xóm, xử lý tiếng ồn/thú cưng/khách qua đêm.
- Khách hài lòng: gia hạn lâu, giữ nhà tốt, giới thiệu khách mới, đánh giá chủ nhà 5 sao trên sàn; khách bất mãn: đánh giá xấu, báo cơ quan, rời đi sớm, kiện.
- Sự kiện đời sống khách (6 trụ cột): cưới xin, sinh con (cần nhà lớn hơn), mất việc, ly hôn, mở quán tại mặt bằng thuê thành công, nhà máy trúng đơn hàng lớn muốn thuê thêm kho — callback nhiều năm.

### 6.4. Quản lý chuyên nghiệp
- Thuê công ty quản lý/môi giới quản lý: phí 5–12% tiền thuê, lo đăng tin/sàng lọc/thu tiền/bảo trì cơ bản; chất lượng theo uy tín, có thể biển thủ/chậm báo cáo nếu chọn rẻ kém.
- Tự quản lý nhiều căn tốn thời gian/năng lượng mỗi tuần; quá tải → chậm xử lý sự cố, khách bỏ đi. Nghề “quản lý BĐS cho thuê” chơi được cho tài sản của NPC.
- Quản lý từ xa khi sống thành phố/quốc gia khác: bắt buộc có quản lý địa phương hoặc bay về xử lý việc lớn.

## 7. Thuế, phí, bảo hiểm, vay

- **Thuế cho thuê**: thuế thu nhập cá nhân/doanh nghiệp trên tiền thuê, thuế môn bài/kinh doanh, VAT với mặt bằng/nhà xưởng theo quốc gia mô phỏng; kê khai theo quý/năm qua thủ tục tương tác, khấu trừ chi phí hợp lệ (lãi vay, bảo trì, khấu hao, phí quản lý); khai thiếu → truy thu + phạt khi kiểm tra; trốn thuế dài hạn → án/phạt nặng.
- **Thuế tài sản hằng năm**, phí quản lý chung cư/khu công nghiệp, phí hạ tầng, bảo hiểm cháy nổ bắt buộc với nhà xưởng/kho/trường học/phòng khám.
- **Bảo hiểm**: cháy nổ, thiên tai/ngập, trách nhiệm công cộng (thư viện/bảo tàng/sân bóng), mất tiền thuê khi nhà hư hỏng, bảo hiểm khách thuê không trả (rent guarantee); điều khoản loại trừ, khấu trừ, giám định bồi thường nhiều lượt, gian lận bảo hiểm bị phát hiện có hậu quả.
- **Vay mua để cho thuê (buy-to-let)**: điều kiện DSCR (tiền thuê/ trả nợ), lãi cao hơn vay ở, tỷ lệ vay thấp hơn; tái cấp vốn (refinance) rút equity mua căn tiếp theo nhưng đòn bẩy chồng đòn bẩy nguy hiểm khi lãi tăng/trống nhà; cảnh báo dòng tiền âm, quỹ dự phòng 3–6 tháng.
- **Sổ sách**: dashboard từng căn + toàn danh mục: tiền thuê gộp, trống nhà %, chi phí, NOI, dòng tiền sau vay, tỷ suất ròng, equity, nợ; xuất báo cáo năm cho thuế/Life Recap.

## 8. Chấm dứt, gia hạn, thanh lý

- Hết hạn: gia hạn (đàm phán giá mới theo thị trường/quan hệ), chuyển thuê ngắn hạn, bán, tự ở, để trống sửa lớn.
- Chấm dứt sớm: khách chuyển việc/mua nhà/phá sản; chủ nhà cần nhà bán/ở; phạt theo hợp đồng, thương lượng giảm phạt giữ quan hệ.
- Trả nhà: kiểm tra hiện trạng so biên bản, khấu trừ cọc hư hỏng/vệ sinh/nợ điện nước có hóa đơn; tranh chấp cọc → hòa giải/tòa, chứng cứ ảnh quyết định.
- Khách không chịu rời khi hết hợp đồng: quy trình pháp lý nhiều bước theo quốc gia, tốn thời gian/chi phí; tự ý đuổi bị phạt nặng.
- Sau trả nhà: dọn dẹp, sơn sửa, đăng tin lại; thời gian trống là chi phí thật, mùa thấp điểm khách ít.

## 9. Tranh chấp & sự cố lớn

| Tranh chấp/sự cố | Tín hiệu báo trước | Lựa chọn xử lý | Hậu quả |
|---|---|---|---|
| Khách nợ thuê kéo dài | Chậm dần, né liên lạc, mất việc | Gia hạn/trả góp, giảm thuê, chấm dứt, tòa | Mất dòng tiền, chi phí pháp lý, nhà hư |
| Hư hỏng nặng do khách | Tiệc tùng, nuôi thú cưng trái phép, sửa trái phép | Trừ cọc, yêu cầu sửa, kiện | Chi phí vượt cọc khó thu |
| Hàng xóm khiếu nại | Tiếng ồn, để xe, kinh doanh trái phép | Nhắc khách, hòa giải, chấm dứt | Phạt hành chính, uy tín khu vực |
| Cháy nổ nhà trọ/xưởng | Điện cũ, PCCC hết hạn, chứa hàng nguy hiểm | Bảo hiểm, sửa chữa, trách nhiệm pháp lý | Thiệt hại lớn, án nếu cẩu thả |
| Khách dùng nhà vào việc phi pháp | Khách lạ ra vào, trả tiền mặt bất thường | Báo cơ quan, chấm dứt, hợp tác điều tra | Chủ nhà liên đới nếu biết mà lờ |
| Chủ nhà bị kiện ngược | Cắt điện nước, vào nhà trái phép, giữ cọc vô lý | Hòa giải, bồi thường, tòa | Phạt, đánh giá xấu, khó cho thuê |
| Thiên tai/ngập/sạt lở | Vùng trũng, cảnh báo thời tiết | Bảo hiểm, di dời khách, sửa chữa | Trống nhà dài, mất giá |
| Doanh nghiệp thuê phá sản | Báo cáo tài chính xấu, nợ lương nhân viên | Thu hồi mặt bằng/xưởng, xử lý tài sản thế chấp của khách | Nợ thuê khó đòi, xưởng bỏ hoang |
| Tranh chấp đất thuê dài hạn | Ranh giới mờ, quy hoạch thay đổi | Đo đạc, hòa giải, tòa | Kẹt vốn nhiều năm |
| Thư viện/bảo tàng tai nạn khách tham quan | Bảo trì kém, quá tải | Bảo hiểm trách nhiệm, đóng cửa sửa | Bồi thường, mất giấy phép |

- Hòa giải → trọng tài → tòa án nhiều lượt hỏi–đáp; luật sư NPC theo phí/kinh nghiệm; chứng cứ (hợp đồng, biên bản, ảnh, ledger, tin nhắn) quyết định kết quả; thời gian kéo dài theo quý, chi phí thật.
- Mọi sự cố lớn có 2–3 tín hiệu foreshadowing; độ khó cao tăng xác suất/giảm cảnh báo nhưng không mất tiền vô cớ.

## 10. Mua bán, flip, đấu giá, off-plan gắn với cho thuê

- **Mua căn đang có khách thuê**: giá thường thấp hơn nhà trống, nhận luôn hợp đồng/dòng tiền, nhưng không tự ở/sửa lớn ngay được; thẩm định hợp đồng thuê hiện hữu là thủ tục riêng.
- **Bán căn đang cho thuê**: khách thuê có quyền ưu tiên mua ở một số quốc gia mô phỏng; bán cho nhà đầu tư khác giữ hợp đồng; muốn bán nhà trống phải chờ hết hạn/thương lượng khách rời sớm.
- **Flip cho thuê (BRRRR mô phỏng)**: mua nhà cũ → sửa → cho thuê → tái định giá/vay lại rút vốn → mua căn tiếp; mỗi vòng phí/lãi/thuế bào mòn, thị trường giảm thì kẹt đòn bẩy.
- **Đấu giá/thanh lý ngân hàng**: nhà đang có khách thuê/người ở không hợp đồng; thắng đấu giá phải xử lý quan hệ người ở theo luật, không đuổi ngay.
- **Off-plan (dự án hình thành tương lai)**: mua căn hộ/shophouse/nhà xưởng xây sẵn trong khu công nghiệp trước bàn giao, thanh toán theo tiến độ, cam kết thuê lại của chủ đầu tư (condotel/shophouse) có rủi ro không trả đúng cam kết; bàn giao chậm, sổ chờ cấp; chỉ cho thuê được sau nghiệm thu/bàn giao (trừ thuê quyền khai thác theo hợp đồng riêng).
- **Chia nhỏ cho thuê**: mua nhà phố chia phòng trọ, căn hộ chia phòng (co-living), kho chia khoang, đất chia lô cho thuê; tỷ suất cao đổi lấy quản lý mệt, PCCC/pháp lý chặt.
- **Nhượng quyền vận hành**: thuê lại khách sạn/thư viện/bảo tàng/nhà máy của NPC hoặc nhà nước (concession) theo thời hạn, trả phí cố định + chia doanh thu, tự vận hành có lãi/lỗ theo KPI.

## 11. Cân bằng kinh tế & độ khó

- Giá thuê neo thu nhập trung vị thành phố: căn hộ trung tâm tỷ suất gộp mô phỏng ~3–6%/năm, phòng trọ/nhà xưởng/kho cao hơn nhưng rủi ro/quản lý nặng hơn; không có loại nào vừa an toàn vừa tỷ suất hai chữ số bền vững.
- Trống nhà nền 5–15% tùy loại/mùa; chi phí vận hành + bảo trì + quản lý + thuế ăn 20–40% tiền thuê gộp; nội thất khấu hao 3–7 năm.
- Dễ: khách tốt nhiều, sự cố ít, vay rẻ, thuế nhẹ. Thường: cân bằng trên. Khó: trống nhà/sự cố/lãi vay tăng, khách đàm phán cứng. Sinh tồn: thị trường biến động mạnh, kiểm tra thuế/PCCC gắt, đòn bẩy dễ vỡ — nhưng vẫn có đường phục hồi (bán bớt, tái cấu trúc nợ, giảm giá thuê giữ khách).
- Di truyền tầng lớp: thừa kế nhà cho thuê hưởng dòng tiền nhưng kèm thuế thừa kế, tranh chấp đồng thừa kế, nhà cũ cần sửa; nghèo bắt đầu thuê nhà của NPC, tích lũy mua căn đầu tiên là bước ngoặt đời.
- Điểm quan hệ chủ–khách cộng ít theo ngữ cảnh, trần ngày/tuần, lặp lại giảm dần; không farm thân mật bằng tặng quà/giảm thuê liên tục.

## 12. UI/UX & tích hợp

- Hub **Bất động sản** trong menu gọn: Sàn mua bán | Cho thuê của tôi | Tôi đang thuê | Danh mục & dòng tiền | Việc cần xử lý (sự cố, nợ, hết hạn, kiểm định). Badge số việc khẩn.
- Card tài sản: ảnh/render lớn, trạng thái (trống/đang thuê/sắp hết hạn/sự cố), tiền thuê, dòng tiền ròng tháng, khách hiện tại avatar, cảnh báo.
- Chi tiết căn: gallery/dollhouse, hợp đồng, ledger, lịch bảo trì/kiểm định, hồ sơ khách, chat, biểu đồ dòng tiền theo năm.
- Điện thoại: app BĐS + thông báo tiền thuê vào/chậm, sự cố, lịch xem nhà, hạn hợp đồng/thuế/bảo hiểm; trả lời nhanh khách.
- Map: pin tài sản của mình + listing thuê quanh thành phố; lớp quy hoạch/giá thuê trung bình khu.
- Desktop split list–map/panel; mobile bottom sheet, card vuốt; không tràn ngang, vùng bấm ≥44px, nhãn rủi ro kèm chữ không chỉ màu; đồng hồ header gọn vẫn hiện, tự pause khi ký hợp đồng/tranh chấp lớn.
- Timeline/Life Recap: căn cho thuê đầu tiên, khách thuê 10 năm, cháy nhà, trả hết nợ, sống bằng tiền thuê ghi mốc đời; tử vong → tài sản + hợp đồng thuê vào di sản, người thừa kế tiếp tục vận hành hoặc bán.

## 13. Dữ liệu (schema tối thiểu)

```text
Property { id, type, subtype, cityId, district, coords, areaLand, areaFloor, rooms, condition, legal, ownerIds[], mortgageId?, insuranceIds[], units[] }
Unit { id, propertyId, name, area, furnishing[], status: vacant|listed|reserved|occupied|renovating|seized, conditionScore }
Listing { id, unitId, rentType, price, depositMonths, terms, channels[], views, inquiries, listedAt, expiresAt, verifiedLevel }
Tenant { id, kind: person|household|business|org, profile, incomeBand, creditScore, traits[], history[], consentFlags }
Lease { id, unitId, tenantId, start, end, rent, dueDay, deposit, escrowBalance, escalation, clauses, status, arrears, ledger[] }
MaintenanceTicket { id, unitId, severity, reportedAt, contractorId?, quote, status, warrantyUntil }
Dispute { id, leaseId, kind, stage: negotiate|mediate|arbitrate|court, evidence[], lawyerId?, outcome }
```

- Mọi thay đổi tiền đi qua ledger có lý do + thời gian game; save/reload/revert/nhánh giữ nguyên hợp đồng, nợ, sự cố đang mở; export/import cuộc đời mang theo danh mục.

## 14. Thứ tự triển khai

1. **Đợt 1**: đăng tin thuê dài hạn nhà ở, sàng lọc khách, hợp đồng/cọc/bàn giao, thu tiền tháng, bảo trì cơ bản, gia hạn/thanh lý, dashboard dòng tiền, thuế cho thuê cơ bản.
2. **Đợt 2**: thuê ngắn hạn, mặt bằng/văn phòng/kho/xưởng/đất, quản lý chuyên nghiệp, bảo hiểm, tranh chấp/tòa, mua căn đang có khách, flip BRRRR, đấu giá có người ở, off-plan cam kết thuê lại.
3. **Đợt 3**: thư viện/bảo tàng/trường/phòng khám/sân bóng vận hành + nhượng quyền, đa thành phố/quốc gia quản lý từ xa, chia nhỏ co-living/khoang kho, nghề quản lý BĐS, sự kiện thị trường thuê lớn (siết thuê ngắn hạn, trần tăng giá thuê, sốt khu công nghiệp).

## 15. Acceptance tests

### Đăng tin & khách thuê
- **RENT-01**: Đăng tin cho thuê căn hộ có ảnh gallery, giá gợi ý thị trường, điều kiện cọc/thời hạn; tin hiện trên sàn + điện thoại, có lượt xem/nhắn tin theo thời gian game.
- **RENT-02**: Đặt giá thuê cao hơn thị trường 40% → rất ít khách, DOM dài, gợi ý giảm giá; giảm về mặt bằng → khách tăng rõ.
- **RENT-03**: Tin thiếu ảnh/giấy tờ quyền cho thuê bị gắn “chưa xác minh”, hiển thị thấp; bổ sung đủ thì gỡ nhãn.
- **RENT-04**: Ít nhất 3 hồ sơ khách NPC khác nhau cho một tin hot: thu nhập, tính cách, lịch sử thuê hiện theo lớp thông tin; kiểm chứng tốn thời gian và mở thêm dữ kiện.
- **RENT-05**: Khách thu nhập thấp hơn 3 lần tiền thuê có cảnh báo rủi ro; vẫn ký thì xác suất chậm trả cao hơn khách đủ điều kiện cùng seed.
- **RENT-06**: Đàm phán thuê nhiều lượt: khách cần nhà gấp chấp nhận cọc cao hơn; khách có nhiều lựa chọn từ chối giá cao và rời đi; kết quả ghi ký ức.
- **RENT-07**: Giới hạn tương tác NPC/ngày áp dụng cho chat/xem nhà; thuê môi giới giảm số phiên người chơi phải tự xử lý.

### Hợp đồng, cọc, bàn giao
- **RENT-08**: Ký hợp đồng sinh đủ điều khoản giá/cọc/thời hạn/bảo trì/chấm dứt; tiền cọc vào escrow ledger riêng, không lẫn tiền mặt tiêu dùng khi luật yêu cầu.
- **RENT-09**: Biên bản bàn giao có ảnh hiện trạng + chỉ số điện nước + nội thất kèm theo; thiếu biên bản làm yếu vị thế khi tranh chấp hư hỏng.
- **RENT-10**: Thuê mặt bằng/nhà xưởng/đất dài hạn yêu cầu công chứng + giấy phép liên quan; thiếu giấy tờ bị khóa ký kèm điều kiện mở.
- **RENT-11**: Nhân vật chưa đủ tuổi/không giấy tờ bị khóa đăng tin/ký hợp đồng/vay kèm lý do và tuổi/điều kiện mở.

### Thu tiền, nợ, bảo trì
- **RENT-12**: Tiền thuê vào tài khoản đúng ngày hợp đồng; ledger khớp dashboard dòng tiền ròng sau phí/thuế/bảo trì.
- **RENT-13**: Khách chậm trả kích hoạt nhắc theo cấp độ; không thể tự ý khóa cửa/cắt điện nước mà không bị phạt/kiện.
- **RENT-14**: Khách mất việc xin gia hạn: chấp nhận giữ được khách + điểm quan hệ cộng ít; từ chối cứng khách bỏ đi để lại nợ khó thu.
- **RENT-15**: Sự cố khẩn cấp (rò nước/mất điện) chậm xử lý → khách khiếu nại, giảm tiền thuê/phạt; xử lý nhanh tốn chi phí thợ nhưng giữ quan hệ.
- **RENT-16**: Chọn thợ rẻ kém → sửa hỏng lại trong bảo hành ngắn; thợ uy tín đắt hơn nhưng bền, hiện rõ báo giá/bảo hành trước khi chọn.
- **RENT-17**: Bỏ bê bảo trì định kỳ nhiều quý → tình trạng căn giảm, khách rời khi hết hạn, giá thuê kỳ sau giảm; cải tạo nâng cấp đảo ngược xu hướng.
- **RENT-18**: Trống nhà 3 tháng làm dòng tiền âm đúng công thức (phí quản lý + thuế + lãi vay vẫn trừ).

### Loại hình mở rộng
- **RENT-19**: Cho thuê nhà xưởng/kho yêu cầu PCCC + bảo hiểm cháy nổ; khách doanh nghiệp có giấy phép/ngành nghề, sự cố môi trường/xả thải có thể xảy ra và xử lý được.
- **RENT-20**: Cho thuê đất nông nghiệp/thương mại đúng mục đích sử dụng; khách xây trái phép bị cơ quan xử lý, chủ nhà liên đới nếu biết mà lờ.
- **RENT-21**: Thư viện/bảo tàng/phòng trưng bày tư nhân cho thuê vận hành hoặc tự vận hành: cần giấy phép chuyên ngành + bảo hiểm trách nhiệm; tai nạn khách tham quan xử lý qua bảo hiểm/tranh chấp.
- **RENT-22**: Tài sản công (thư viện/bảo tàng nhà nước) không mua được; chỉ nhượng quyền vận hành có thời hạn nếu đủ điều kiện, hết hạn trả lại.
- **RENT-23**: Mặt bằng bán lẻ có điều khoản chia doanh thu: tháng bán tốt chủ nhà được thêm, tháng xấu chỉ nhận tiền thuê nền.
- **RENT-24**: Chia nhà phố thành phòng trọ/co-living tăng tổng tiền thuê nhưng tăng việc quản lý, khiếu nại hàng xóm và yêu cầu PCCC.

### Thuế, bảo hiểm, vay
- **RENT-25**: Kê khai thuế cho thuê theo quý/năm khấu trừ chi phí hợp lệ; khai thiếu bị truy thu + phạt khi kiểm tra.
- **RENT-26**: Cháy/ngập hư nhà: có bảo hiểm được giám định chi trả một phần + mất tiền thuê nếu mua điều khoản; không bảo hiểm tự chịu toàn bộ.
- **RENT-27**: Vay buy-to-let xét DSCR: tiền thuê không đủ trả nợ bị giảm hạn mức/từ chối kèm lý do; lãi thả nổi tăng làm dòng tiền âm và có cảnh báo trước.
- **RENT-28**: Tái cấp vốn rút equity mua căn thứ hai chạy được, nhưng kịch bản lãi +2% + trống nhà làm danh mục âm rõ trong mô phỏng.

### Gia hạn, thanh lý, tranh chấp
- **RENT-29**: Hết hạn gia hạn tăng giá theo thị trường: khách hài lòng chấp nhận, khách bất mãn rời đi; tăng quá trần luật mô phỏng bị chặn.
- **RENT-30**: Trả nhà khấu trừ cọc hư hỏng có ảnh chứng cứ; khấu trừ vô lý khách kiện và chủ nhà thua nếu thiếu biên bản.
- **RENT-31**: Khách hết hợp đồng không rời: đi quy trình pháp lý nhiều bước tốn thời gian/chi phí; tự ý đuổi bị phạt nặng hơn.
- **RENT-32**: Tranh chấp nợ thuê/hư hỏng qua hòa giải → tòa nhiều lượt; kết quả phụ thuộc chứng cứ đã thu thập, chi phí luật sư trừ thật.
- **RENT-33**: Khách dùng nhà vào việc phi pháp có tín hiệu báo trước; báo cơ quan + chấm dứt hợp đồng bảo vệ chủ nhà, lờ đi bị liên đới.

### Mua bán/flip/đấu giá/off-plan gắn thuê
- **RENT-34**: Mua căn đang có khách thuê nhận luôn hợp đồng/dòng tiền, không tự ở ngay được; bán căn đang thuê chuyển hợp đồng cho chủ mới.
- **RENT-35**: Flip BRRRR trọn vòng mua–sửa–thuê–vay lại khớp số liệu; thị trường giảm giá làm vòng sau lỗ/kẹt đòn bẩy.
- **RENT-36**: Đấu giá nhà có người ở: thắng đấu giá vẫn phải xử lý người ở theo luật, không đuổi ngay; chi phí/thời gian hiện rõ.
- **RENT-37**: Off-plan thanh toán theo tiến độ, bàn giao chậm, cam kết thuê lại của chủ đầu tư có thể trả thiếu; chỉ đăng cho thuê sau bàn giao nghiệm thu.
- **RENT-38**: Thuê ngắn hạn lấp đầy theo mùa/lễ hội, phí nền tảng + dọn dẹp trừ đúng; tòa nhà/thành phố cấm mà cố làm bị phạt.

### Cân bằng, lưu trữ, UI
- **RENT-39**: Cùng seed, Sinh tồn trống nhà/sự cố/lãi vay/thuế gắt hơn Thường, Dễ nhẹ hơn; không loại hình nào cho tỷ suất ròng hai chữ số bền vững không rủi ro.
- **RENT-40**: Reload/revert không reroll khách tốt, không xóa nợ thuê/sự cố đang mở; nhánh timeline giữ hợp đồng riêng từng nhánh.
- **RENT-41**: Save cũ load lên giữ nguyên danh mục, hợp đồng, escrow cọc, ledger, lịch bảo trì/kiểm định; chơi tiếp và lưu lại thành công.
- **RENT-42**: Điểm quan hệ chủ–khách cộng ít theo ngữ cảnh (+0–2/+2–4/+5–8), lặp tặng quà/giảm thuê giảm dần, có trần ngày/tuần chống farm.
- **RENT-43**: Screenshot desktop/mobile: hub Cho thuê của tôi, đăng tin, hồ sơ khách, hợp đồng, dashboard dòng tiền, sự cố/tranh chấp — ảnh/render lớn không icon chung, không tràn ngang, đồng hồ header gọn hiện và tự pause khi ký hợp đồng/tranh chấp lớn.
- **RENT-44**: Catalog listing thuê theo thành phố lớn phủ đủ nhóm nhà ở/đất/thương mại/công nghiệp/văn hóa, mỗi loại chính 30–60 mẫu xoay vòng, ảnh phủ 100%, ảnh vỡ 0%, không thẻ toàn chữ.
