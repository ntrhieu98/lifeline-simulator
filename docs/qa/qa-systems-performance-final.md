# QA hệ thống & hiệu năng cuối — Game “Một Đời”

Ngày chuẩn bị: 22/12/2026  
Phạm vi: đồng hồ realtime, save/reload/revert/nhánh, map/quốc gia/thành phố, giấy tờ/visa, nghề/KPI, độ khó/kinh tế, đầu tư, tử vong, hiệu năng/tải lạnh/console.  
Ngoài phạm vi file này: đánh giá thẩm mỹ avatar, nội dung quan hệ chi tiết, Shopping visual và điện thoại visual; các phần đó có QA riêng nhưng vẫn phải chạy smoke test tích hợp ở mục 12.

## 1. Nguyên tắc nghiệm thu

1. **Không tính hoàn thành chỉ vì có nút/UI.** Mỗi hệ phải chơi được trọn luồng, có trạng thái trước/sau, hệ quả, lưu lại sau reload và không phá save cũ.
2. **Một nguồn sự thật cho thời gian, tiền, tuổi, nơi sống, giấy tờ, nghề và quan hệ.** Header, điện thoại, timeline, lịch hẹn, NPC, địa điểm, hạn visa/KPI và Life Recap phải khớp nhau.
3. **Mọi test P0 phải có bằng chứng:** screenshot hoặc video ngắn, số đo, seed/save dùng để tái hiện, console log và kết quả Pass/Fail/Blocked.
4. **Không tuyên bố đạt hiệu năng nếu chưa đo tải lạnh.** Tải lạnh nghĩa là reload cứng hoặc mở phiên mới, không dùng trạng thái đã warm trong cùng phiên.
5. **Không dùng dữ liệu thật để suy diễn quá mức.** Giá sản phẩm/đầu tư là mô phỏng hoặc snapshot có nguồn/ngày kiểm tra; QA kiểm tra tính nhất quán và cảnh báo, không kiểm chứng giá live.
6. **Lỗi mất save, nhân đôi tiền/tài sản, nhảy thời gian, khóa cứng tiến trình, crash hoặc console error lặp lại là lỗi chặn phát hành.**

## 2. Mức ưu tiên và điều kiện qua cổng

| Mức | Ý nghĩa | Điều kiện |
|---|---|---|
| P0 | Chặn chơi, mất dữ liệu, sai trạng thái cốt lõi, crash | Phải Pass 100% trước khi report “hoàn thành” |
| P1 | Hệ chính chơi được nhưng thiếu nhánh/hệ quả/độ sâu | Pass tối thiểu 90%; phần Fail phải ghi rõ giới hạn |
| P2 | Cải thiện cân bằng, nội dung phụ, tối ưu thêm | Có thể để vòng sau nếu không ảnh hưởng P0/P1 |
| Blocked | Không kiểm chứng được do thiếu save/seed/môi trường | Không được tính Pass; ghi rõ cần gì để mở khóa |

### Cổng phát hành đề xuất

- 0 lỗi P0 mở.
- 0 console error trong smoke test desktop/mobile.
- 0 tràn ngang, 0 scroll lồng gây kẹt thao tác chính.
- Save cũ mở được; save mới reload/revert/nhánh không mất dữ liệu.
- Tải lạnh đạt ngân sách ở mục 11 hoặc có số đo và kế hoạch sửa rõ ràng.
- Báo cáo cuối tách rõ: **đã lái UI thật**, **mới test code/mô phỏng**, **chưa đạt/giới hạn**.

## 3. Môi trường và dữ liệu test chuẩn

### 3.1 Viewport

- Desktop: 1440×900 và 1280×720.
- Mobile: 390×844 và 360×800.
- Kiểm tra cả khi bật/tắt mô hình 3D trong Option; mặc định avatar 2D.
- Kiểm tra reduced motion nếu hệ điều hành/trình duyệt hỗ trợ.

### 3.2 Save/seed chuẩn

Chuẩn bị tối thiểu các save sau, ghi seed và phiên bản build:

| Mã save | Trạng thái |
|---|---|
| SAVE-BABY | Sơ sinh 0 tuổi tại TP.HCM, nghề trống, chưa giấy tờ cá nhân |
| SAVE-TEEN | 16–17 tuổi, đang học, chưa đủ tuổi một số giấy tờ/nghề/18+ |
| SAVE-ADULT | 25 tuổi, có việc, tiền vừa đủ, có passport còn hạn |
| SAVE-CAREER | 32 tuổi, KPI sắp đến hạn, có đồng nghiệp/quản lý NPC |
| SAVE-POOR | Gia cảnh nghèo, nợ, độ khó Khó/Sinh tồn |
| SAVE-RICH | Gia cảnh giàu, tài sản/đầu tư, độ khó Dễ/Thường |
| SAVE-TRAVEL | Đang chờ visa, có lịch bay và giấy tờ sắp hết hạn |
| SAVE-OLD | 75–90 tuổi, bệnh nền, có con cháu/thừa kế |
| SAVE-LEGACY | Save cũ thiếu trường clock/avatar/quota để test migration |
| SAVE-BRANCH | Có checkpoint, ít nhất 2 nhánh và timeline dài |

### 3.3 Bằng chứng mỗi test

Mỗi dòng kết quả cần:

- Mã test, mức ưu tiên, save/seed, viewport.
- Thao tác đã làm.
- Kỳ vọng và thực tế.
- Screenshot/video hoặc số đo.
- Console error/warning liên quan.
- Pass/Fail/Blocked và mã lỗi nếu Fail.

## 4. Đồng hồ realtime và UI thời gian

### Chuẩn hiện hành cần QA

- Thời gian game là đồng hồ chính, bắt đầu 01/01/2026 theo múi giờ nơi nhân vật sống.
- Header mặc định gọn: icon buổi/thời tiết rõ ràng + `HH:MM` + ngày ngắn; **ẩn giây** để tránh choáng.
- Nhấn đồng hồ mới mở popover chi tiết: thứ/ngày/tháng/năm, giây, tuổi, quý, mùa, thành phố/múi giờ, Pause/tốc độ.
- Mặc định 1x = 1 giây thật = 2 phút game.
- Tốc độ: Pause, 0.25x, 0.5x, 1x, 2x, 4x, 16x.
- Tự pause khi quyết định quan trọng, storylet, phỏng vấn/thi/visa, cấp cứu, giao dịch lớn; tab ẩn không cộng dồn thời gian.

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-CLOCK-01 | P0 | Mở đời mới desktop/mobile | Header gọn hiện icon buổi/thời tiết, `HH:MM`, ngày ngắn; không hiện giây mặc định; không tràn ngang |
| QASYS-CLOCK-02 | P0 | Nhấn đồng hồ | Popover hiện thứ/ngày/tháng/năm, giây, tuổi, quý, mùa, thành phố/múi giờ, Pause/tốc độ |
| QASYS-CLOCK-03 | P0 | Đời mới tại TP.HCM | Bắt đầu đúng 01/01/2026, thứ đúng, múi giờ đúng; không lấy ngày giờ thiết bị làm giờ game |
| QASYS-CLOCK-04 | P0 | Chạy 1x trong 60 giây thật hoặc mô phỏng tương đương | Giờ game tăng khoảng 2 giờ; sai số ghi rõ |
| QASYS-CLOCK-05 | P1 | Đo 0.25x/0.5x/2x/4x/16x | Tăng lần lượt khoảng 30 phút/1 giờ/4 giờ/8 giờ/32 giờ game mỗi 60 giây thật |
| QASYS-CLOCK-06 | P0 | Pause rồi chờ | `gameTimeMs`, lịch NPC, hạn giấy tờ/KPI không tăng |
| QASYS-CLOCK-07 | P0 | Đổi tốc độ giữa chừng | Không hồi tố; tổng thời gian bằng tổng từng đoạn |
| QASYS-CLOCK-08 | P0 | Mở storylet quyết định ở 4x | Tự pause, hiện lý do; chọn xong khôi phục đúng tốc độ trước đó |
| QASYS-CLOCK-09 | P0 | Pause thủ công rồi mở/đóng Shopping/Profile | Vẫn pause, không tự Play |
| QASYS-CLOCK-10 | P0 | Ẩn tab/thiết bị ngủ mô phỏng | Không nhảy dồn; quay lại hiện đã tạm dừng |
| QASYS-CLOCK-11 | P0 | Reload tại thời điểm đã lưu | Giờ, tốc độ, trạng thái pause và quyết định đang chờ được khôi phục |
| QASYS-CLOCK-12 | P0 | Qua nửa đêm/sinh nhật/quý/năm | Ngày, tuổi, quý, năm cập nhật đúng một lần; không nhân đôi sự kiện sau reload |
| QASYS-CLOCK-13 | P1 | Bay đổi múi giờ, gồm nơi có DST | Clock tuyệt đối cộng thời gian di chuyển; header đổi thành phố/offset; timeline giữ ngữ cảnh |
| QASYS-CLOCK-14 | P1 | So header với điện thoại, timeline, lịch hẹn, hạn visa/KPI | Tất cả khớp trong sai số cho phép |
| QASYS-CLOCK-15 | P1 | Icon sáng/trưa/chiều/tối/đêm và thời tiết | Icon đổi đúng buổi/thời tiết, dễ nhận biết, không nhấp nháy gây choáng |
| QASYS-CLOCK-16 | P1 | Reduced motion/accessibility | Không đọc mỗi giây; nút có nhãn; chuyển động giảm rõ |

### Lỗi cần bắt riêng

- Header hiện giây chạy liên tục ở trạng thái mặc định.
- Nhiều interval làm đồng hồ chạy gấp đôi sau khi đổi tab/modal/tốc độ.
- Reload cộng thời gian offline.
- Sống tiếp +1 Quý nhảy qua storylet quyết định hoặc bỏ qua hạn quan trọng.

## 5. Save, reload, revert, nhánh, export/import

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-SAVE-01 | P0 | Tạo đời, chơi, tự lưu, reload | Nhân vật, tuổi, tiền, nơi sống, quan hệ, nghề, giấy tờ, avatar và clock giữ nguyên |
| QASYS-SAVE-02 | P0 | Lưu nhiều slot/cuộc đời | Slot độc lập; ghi đè/xóa có xác nhận; không xóa nhầm slot đang chơi |
| QASYS-SAVE-03 | P0 | Checkpoint tự động theo năm/bước ngoặt | Checkpoint liên kết đúng mốc timeline và khôi phục được |
| QASYS-SAVE-04 | P0 | Revert về năm/tuổi trước | Tạo nhánh mới; nhánh cũ vẫn xem/chơi lại được |
| QASYS-SAVE-05 | P0 | Undo revert | Quay lại đúng trạng thái, clock, tiền, quan hệ và tài sản trước revert |
| QASYS-SAVE-06 | P0 | Chơi hai nhánh khác nhau | Tiền, nghề, quan hệ, nơi sống, quota và timeline không rò rỉ giữa nhánh |
| QASYS-SAVE-07 | P1 | So sánh hai nhánh cùng tuổi | Hiện khác biệt tiền/nghề/quan hệ/sức khỏe/nơi sống rõ ràng |
| QASYS-SAVE-08 | P0 | Export rồi import save | Dữ liệu, checkpoint, nhánh, timeline, snapshot giữ nguyên |
| QASYS-SAVE-09 | P0 | Import file hỏng/sai phiên bản | Báo lỗi rõ; không ghi đè save hiện tại |
| QASYS-SAVE-10 | P0 | Load save cũ thiếu clock/avatar/quota | Migration hợp lý; không reset đời; ghi log/đánh dấu migrated |
| QASYS-SAVE-11 | P0 | Reload giữa storylet/phỏng vấn/visa/giao dịch | Khôi phục đúng bước đang chờ; không nhân đôi tiền/tài sản/kết quả |
| QASYS-SAVE-12 | P1 | Timeline hàng nghìn mốc | Cuộn/lọc/tìm kiếm mượt; virtualization hoặc phân trang hoạt động |
| QASYS-SAVE-13 | P1 | Life Recap sau reload/revert | Snapshot còn nguyên, thuộc đúng nhánh |
| QASYS-SAVE-14 | P0 | Quota quan hệ theo ngày sau reload/revert/đổi múi giờ | Không farm lượt bằng reload/revert; reset đúng ngày game |
| QASYS-SAVE-15 | P1 | Ẩn dữ liệu riêng tư khi export/chia sẻ | 18+, bệnh án, mặt tối được ẩn theo cài đặt |

## 6. Map, quốc gia, tỉnh/bang, thành phố

### Chuẩn dữ liệu cần đối chiếu

- Mục tiêu hiện hành: 250 quốc gia/lãnh thổ, tỉnh/bang/vùng hành chính và khoảng 237.873 thành phố/thị trấn GeoNames.
- Tìm kiếm không dấu, alias và tên thay thế.
- Breadcrumb: châu lục > quốc gia > tỉnh/bang > thành phố.
- Lazy-load/chunk/index; không render hàng trăm nghìn marker.
- Hành động quê quán, du lịch, du học, chuyển đến, tìm việc và gặp NPC gắn với giấy tờ/tiền/tuổi.

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-MAP-01 | P0 | Kiểm tra manifest dữ liệu | Số quốc gia/admin1/thành phố khớp báo cáo; sai lệch có giải thích |
| QASYS-MAP-02 | P0 | Kiểm tra mẫu thành phố nhiều châu lục | `geoname_id` duy nhất, quốc gia/tọa độ/múi giờ hợp lệ hoặc thiếu có nhãn |
| QASYS-MAP-03 | P0 | Tìm `da nang`, `Đà Nẵng`, `sai gon`, `ho chi minh` | Ra đúng nơi; kết quả chính xác xếp trước |
| QASYS-MAP-04 | P1 | Tìm `munchen/münchen/munich`, `paris`, `cambridge uk/massachusetts` | Alias đúng; nơi trùng tên có ngữ cảnh phân biệt |
| QASYS-MAP-05 | P0 | Chọn quốc gia > tỉnh/bang > thành phố | Breadcrumb và danh sách lọc đúng cấp |
| QASYS-MAP-06 | P1 | Quốc gia nhỏ/đảo/lãnh thổ | Vẫn chọn được nếu gameplay cho phép; không hiện cấp hành chính giả |
| QASYS-MAP-07 | P0 | Mở map tải lạnh | Shell/tìm kiếm/breadcrumb hiện trước; không màn hình trắng chờ WebGL |
| QASYS-MAP-08 | P1 | Kéo/zoom globe desktop/mobile | Cluster tách dần; marker quan trọng không biến mất; không giật nghiêm trọng |
| QASYS-MAP-09 | P1 | WebGL yếu/không khả dụng | Fallback danh sách/tìm kiếm vẫn chọn được nơi |
| QASYS-MAP-10 | P0 | Chọn quê quán sơ sinh | Tên/ngôn ngữ/gia đình/ngoại hình/giấy tờ phù hợp; nghề trống |
| QASYS-MAP-11 | P0 | Du lịch quốc tế thiếu passport/visa | Bị chặn đúng lý do, có nút xử lý giấy tờ |
| QASYS-MAP-12 | P0 | Du lịch nội địa | Không yêu cầu passport/visa; vé phù hợp khoảng cách |
| QASYS-MAP-13 | P1 | Du học/chuyển đến/tìm việc | Kiểm tra trường/học phí/visa/tài chính/nhà ở/quyền lao động |
| QASYS-MAP-14 | P1 | Gặp NPC tại Việt Nam và khu du lịch/sân bay | Pool NPC theo nơi sống; tỷ lệ quốc tế tăng ở điểm du lịch/sân bay |
| QASYS-MAP-15 | P0 | Reload/revert sau khi đổi nơi sống | Nơi sống, yêu thích, đã đến và lịch sử di chuyển thuộc đúng nhánh |
| QASYS-MAP-16 | P1 | So sánh tối đa 3 thành phố | Chi phí/việc/học/an toàn/khí hậu/visa hiển thị và chọn hành động được |

## 7. Giấy tờ, passport, visa, vé và thủ tục

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-DOC-01 | P0 | Sơ sinh mở giấy tờ | Chỉ hồ sơ chào đời/bệnh viện/khai sinh qua giám hộ; không CCCD/ID, passport, visa, bằng lái, thẻ ngân hàng |
| QASYS-DOC-02 | P0 | Nhân vật chưa đủ tuổi mở giấy tờ | Khóa rõ tuổi/ngày đủ điều kiện theo quốc gia |
| QASYS-DOC-03 | P0 | Đăng ký passport đủ điều kiện | Có câu hỏi/lựa chọn, phí, thời gian chờ, nhận passport và hạn dùng |
| QASYS-DOC-04 | P0 | Passport hết hạn/sắp hết hạn | Cảnh báo; gia hạn được; không dùng giấy tờ hết hạn để bay quốc tế |
| QASYS-DOC-05 | P0 | Xin visa đậu/rớt | Hồ sơ, phỏng vấn/câu hỏi, phí, thời gian, lý do đậu/rớt và cooldown rõ |
| QASYS-DOC-06 | P0 | Mua vé quốc tế thiếu passport/visa | Bị chặn trước thanh toán hoặc hoàn/hủy theo luật rõ ràng |
| QASYS-DOC-07 | P0 | Mua vé đủ giấy tờ | Boarding pass, lịch bay, clock cộng thời gian di chuyển, đến đúng nơi |
| QASYS-DOC-08 | P0 | Đi nội địa | Không cần passport/visa; vẫn cần vé/giấy tờ tùy thân phù hợp tuổi |
| QASYS-DOC-09 | P1 | Thi bằng lái | Lý thuyết/thực hành dạng câu hỏi-lựa chọn; đậu/rớt, phí, thi lại, cấp bằng |
| QASYS-DOC-10 | P1 | Mở tài khoản ngân hàng/bảo hiểm | Điều kiện tuổi/giấy tờ, phí, quyền lợi, loại trừ và hệ quả rõ |
| QASYS-DOC-11 | P1 | CV/sơ yếu lý lịch khai gian | Có kiểm chứng; bị phát hiện gây hệ quả nghề/pháp lý |
| QASYS-DOC-12 | P0 | Reload giữa thủ tục | Giữ bước, phí đã trả, lịch hẹn; không trừ tiền hai lần |
| QASYS-DOC-13 | P1 | Đổi quốc gia cư trú | Giấy tờ cũ/mới, quyền lao động/cư trú và hạn visa cập nhật nhất quán |

## 8. Nghề nghiệp, KPI, công ty và diễn viên

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-CAREER-01 | P0 | Nhân vật 0 tuổi mở nghề | Nghề trống; không apply/KPI/lương |
| QASYS-CAREER-02 | P0 | Apply thiếu bằng/chứng chỉ/giấy phép | Hard gate chặn rõ thiếu gì và cách bổ sung |
| QASYS-CAREER-03 | P1 | Apply senior bằng hồ sơ junior | Điểm thấp/trượt có lý do; không đậu vô lý |
| QASYS-CAREER-04 | P1 | Bổ sung chứng chỉ/portfolio rồi apply lại | Điểm tăng; cooldown và NPC nhớ lần trước |
| QASYS-CAREER-05 | P0 | Test/phỏng vấn/casting | Nhiều câu hỏi-lựa chọn; NPC phản hồi theo tính cách/CV/lựa chọn |
| QASYS-CAREER-06 | P1 | Thương lượng lương/offer hết hạn | Dải ngân sách, thưởng KPI, hạn offer và onboarding rõ |
| QASYS-CAREER-07 | P0 | Nhận việc | Có 3–6 KPI, mục tiêu, trọng số, hạn chót, tiến độ |
| QASYS-CAREER-08 | P1 | Làm nhiệm vụ đúng/sai kỹ năng | KPI, portfolio, stress, quan hệ thay đổi hợp lý |
| QASYS-CAREER-09 | P1 | Tăng ca lặp lại | Tiến độ ngắn hạn tăng; stress/burnout/quan hệ xấu đi có cảnh báo |
| QASYS-CAREER-10 | P1 | Training/thi chứng chỉ | Tốn thời gian/tiền; đậu mở việc/nhiệm vụ; trượt có điểm/lý do/cooldown |
| QASYS-CAREER-11 | P0 | Đánh giá quý/thăng chức/tăng lương | Tính từ KPI/chất lượng/teamwork/độ tin cậy; UI giải thích yếu tố chính |
| QASYS-CAREER-12 | P1 | KPI thấp kéo dài | Coaching/cảnh báo/PIP; qua PIP hồi phục, trượt PIP có hệ quả |
| QASYS-CAREER-13 | P1 | Sa thải/cắt giảm/nghỉ việc | Phân biệt lý do, trợ cấp, danh tiếng, thư giới thiệu, quan hệ NPC |
| QASYS-CAREER-14 | P1 | Diễn viên đóng phim A/B/C | Casting, lịch quay, training, đạo diễn/bạn diễn/agent, cát-xê/danh tiếng |
| QASYS-CAREER-15 | P1 | Sơ đồ công ty/nhân viên NPC | Phòng ban, quản lý, level, KPI, quan hệ; NPC thăng/nghỉ/cạnh tranh |
| QASYS-CAREER-16 | P0 | Reload/revert nghề | Ứng tuyển, lịch phỏng vấn, KPI, PIP, đồng nghiệp nhất quán; không nhân đôi lương/thưởng |
| QASYS-CAREER-17 | P1 | Cùng seed/cùng lựa chọn | Kết quả ổn định; đổi seed biến động trong giới hạn |

## 9. Độ khó, kinh tế và di truyền tầng lớp

### Chuẩn cần QA

- Độ khó: Dễ, Thường, Khó, Sinh tồn.
- Kinh tế khó sát thực tế, kiếm tiền chậm, chi phí sống/nợ/thuế/bảo hiểm rõ.
- Di truyền tầng lớp: giàu thì con cháu hưởng lợi thế; nghèo chịu thiếu thốn/nợ; trung bình phải tiết kiệm/vay.
- Thăng hạng có thể nhưng khó; tụt hạng có tín hiệu cảnh báo.

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-DIFF-01 | P0 | Tạo đời mới | Đủ 4 độ khó, mô tả hệ số/áp lực, mặc định Thường |
| QASYS-DIFF-02 | P1 | Đổi độ khó trước khi bắt đầu | Tiền khởi đầu/chi phí dự kiến cập nhật; tuổi bắt đầu vẫn 0 hoặc nhập 0–49 |
| QASYS-DIFF-03 | P1 | Đổi độ khó giữa chừng | Có xác nhận, ghi log, quy tắc thành tựu/hiệu lực rõ |
| QASYS-DIFF-04 | P0 | Save/load độ khó | Giữ độ khó, seed, phiên bản cân bằng; save cũ mặc định hợp lý |
| QASYS-DIFF-05 | P1 | Cùng seed/nhân vật/quốc gia ở 4 mức | Chi phí thiết yếu tăng dần Dễ < Thường < Khó < Sinh tồn |
| QASYS-DIFF-06 | P1 | Cùng việc hợp pháp ở 4 mức | Thu nhập ròng giảm dần theo độ khó nhưng không âm vô lý ở nghề ổn định |
| QASYS-DIFF-07 | P0 | Vay tiêu dùng/nhà/xe | Lãi, tổng trả, khoản trả kỳ, cảnh báo tỷ lệ trả nợ rõ |
| QASYS-DIFF-08 | P1 | Gia cảnh giàu/nghèo/trung bình | Nhà ở, y tế, trường học, vốn xã hội/tài chính, nợ/thừa kế khác nhau rõ |
| QASYS-DIFF-09 | P1 | Mô phỏng chuyển tầng lớp nhiều seed | Thăng hạng khó nhưng khả thi; tụt hạng có tín hiệu; không khóa cứng số phận |
| QASYS-DIFF-10 | P0 | Mua rồi bán lại ngay | Lỗ sau phí/chênh lệch, trừ biến cố hiếm có ghi rõ |
| QASYS-DIFF-11 | P0 | Farm tiền bằng lặp hành động | Trần thu nhập/giảm dần/chi phí vận hành chặn sinh tiền vô hạn |
| QASYS-DIFF-12 | P1 | Bệnh/bảo hiểm | Khám sớm rẻ/hiệu quả hơn chờ nặng; bảo hiểm giảm phá sản y tế |
| QASYS-DIFF-13 | P1 | Biến cố lớn liên tiếp | Có trần biến cố, khoảng lặng/hồi phục, cảnh báo trước phần lớn khủng hoảng |
| QASYS-DIFF-14 | P0 | Tiền âm/nợ quá hạn | Có cảnh báo, lựa chọn xử lý, hệ quả tín dụng/pháp lý; không soft-lock |

## 10. Đầu tư: cổ phiếu/ETF/trái phiếu, crypto, bất động sản

### Chuẩn cần QA

- Giao diện mô phỏng sàn: biểu đồ nến, order book, phiếu lệnh, danh mục, phí/thuế, rủi ro.
- Giá mô phỏng, không phải tư vấn tài chính thật.
- Giới hạn đã biết cần kiểm tra lại: crypto từng mới 4 cặp; bất động sản từng mới 8 listing dùng chung. Nếu chưa mở rộng, báo cáo phải ghi chưa đạt thay vì tính hoàn thành.

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-INV-01 | P0 | Mở sàn cổ phiếu | Danh sách mã, giá mô phỏng, biểu đồ nến, order book, danh mục hiển thị đúng |
| QASYS-INV-02 | P0 | Mua/bán cổ phiếu/ETF/trái phiếu | Phiếu lệnh, số lượng, phí/thuế/trượt giá, số dư và danh mục cập nhật đúng |
| QASYS-INV-03 | P1 | Lệnh giới hạn/lệnh chờ | Khớp lệnh theo giá mô phỏng; hủy/sửa lệnh; không khớp khi chưa đủ điều kiện |
| QASYS-INV-04 | P0 | Mua vượt tiền/bán vượt nắm giữ | Bị chặn rõ; không tạo tiền/cổ phiếu âm |
| QASYS-INV-05 | P1 | Cổ tức/lãi trái phiếu/phí lưu ký | Cộng/trừ đúng kỳ, ghi timeline/giao dịch |
| QASYS-INV-06 | P0 | Mở sàn crypto | Đếm số cặp thực tế; mục tiêu chuẩn 50–80 cặp nếu vẫn giữ chuẩn cũ |
| QASYS-INV-07 | P0 | Mua/bán/swap crypto | Phí, spread, biến động, ví/danh mục và cảnh báo rủi ro rõ |
| QASYS-INV-08 | P1 | Đòn bẩy/margin nếu có | Lãi vay, margin call, thanh lý và xác nhận rủi ro; không phá sản một cú bấm chưa cảnh báo |
| QASYS-INV-09 | P0 | Mở bất động sản | Đếm listing thực tế theo thành phố; không dùng một danh sách rút gọn cho mọi nơi nếu đã hứa mở rộng |
| QASYS-INV-10 | P1 | Lọc nhà theo khu vực/giá/diện tích/phòng | Kết quả đúng; bản đồ/danh sách và lịch sử giá nếu có |
| QASYS-INV-11 | P0 | Đàm phán/mua nhà | Nhiều lượt với môi giới, đặt cọc, hợp đồng, sang tên, vay/phí/thuế tách bước |
| QASYS-INV-12 | P1 | Cho thuê/flip/Airbnb/off-plan/đấu giá nếu có | Dòng tiền, trống phòng, sửa chữa, rủi ro pháp lý/thị trường rõ |
| QASYS-INV-13 | P0 | Reload/revert giao dịch đầu tư | Không nhân đôi tiền/tài sản; lịch sử giao dịch thuộc đúng nhánh |
| QASYS-INV-14 | P1 | Mô phỏng nhiều seed | ETF/trái phiếu ổn định hơn cổ phiếu riêng lẻ/crypto; phí/thuế làm giảm lợi nhuận |
| QASYS-INV-15 | P0 | Cảnh báo mô phỏng | UI ghi rõ giá mô phỏng, không phải tư vấn tài chính thật |

## 11. Tử vong, cấp cứu, thừa kế và thế hệ tiếp theo

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-MORT-01 | P0 | Nhân vật khỏe, lối sống an toàn | Không chết vô cớ; rủi ro nền thấp và có giải thích |
| QASYS-MORT-02 | P0 | Bệnh nền/lối sống xấu kéo dài | Có triệu chứng/cảnh báo/phòng ngừa trước biến cố nặng |
| QASYS-MORT-03 | P0 | Tai nạn/biến cố theo hoàn cảnh | Nguyên nhân khớp địa điểm/hành động/sức khỏe/tuổi; không random tách rời bối cảnh |
| QASYS-MORT-04 | P0 | Cấp cứu | Lựa chọn gọi cấp cứu/bệnh viện/chi phí/bảo hiểm; clock pause hoặc xử lý theo lượt rõ |
| QASYS-MORT-05 | P1 | Sống sót sau biến cố | Di chứng, phục hồi, chi phí, quan hệ/tâm lý thay đổi |
| QASYS-MORT-06 | P0 | Tử vong | Cáo phó, nguyên nhân, tuổi, timeline/Life Recap đầy đủ |
| QASYS-MORT-07 | P0 | Thừa kế/di chúc/nợ | Tài sản, nợ, tranh chấp và người thừa kế xử lý nhất quán |
| QASYS-MORT-08 | P0 | Tiếp tục bằng con cháu | Nhân vật kế tiếp giữ thế giới/gia phả/tầng lớp; không reset toàn bộ |
| QASYS-MORT-09 | P0 | Revert trước tử vong | Tạo nhánh mới; nhánh đã chết vẫn xem được |
| QASYS-MORT-10 | P1 | Độ khó Khó/Sinh tồn | Rủi ro cao hơn nhưng vẫn có cảnh báo/phòng ngừa; không chết oan hàng loạt |
| QASYS-MORT-11 | P1 | Mô phỏng tuổi thọ nhiều seed | Phân bố tuổi thọ hợp lý theo độ khó/sức khỏe/gia cảnh; ghi số đo |
| QASYS-MORT-12 | P0 | Reload ngay trước/sau tử vong | Không nhân đôi cáo phó/thừa kế; trạng thái chết/sống nhất quán |

## 12. Hiệu năng, tải lạnh, console và ổn định

### 12.1 Ngân sách đề xuất

Các mốc dưới đây là ngân sách QA đề xuất cho bản web; nếu builder dùng mốc khác, phải ghi rõ mốc và số đo thực tế.

| Hạng mục | Desktop | Mobile | Ghi chú |
|---|---:|---:|---|
| Shell đầu tiên thấy được sau tải lạnh | ≤ 2,5 giây | ≤ 4 giây | Header/menu/nút chính dùng được |
| Vào gameplay từ save có sẵn | ≤ 4 giây | ≤ 6 giây | Không chờ tải toàn bộ avatar/map/scene |
| Mở Khám phá tải lạnh | ≤ 2 giây shell | ≤ 3 giây shell | Danh sách/Nhà của tôi hiện trước scene nặng |
| Mở Map tải lạnh | ≤ 2 giây shell | ≤ 3 giây shell | Tìm kiếm/breadcrumb dùng được trước globe |
| Mở Shopping danh mục | ≤ 2 giây | ≤ 3 giây | Ảnh lazy-load, không chặn cuộn |
| Mở điện thoại | ≤ 1 giây | ≤ 1,5 giây | Home Screen/app chính phản hồi |
| Chuyển tab chính | ≤ 500ms | ≤ 800ms | Không reset trạng thái không cần thiết |
| Tìm kiếm map/Shopping | ≤ 300ms sau debounce | ≤ 500ms sau debounce | Không tải toàn bộ dữ liệu chi tiết |
| FPS tương tác thường | ≥ 50 | ≥ 30 | Đo khi cuộn/kéo map/scene nhẹ |
| Long task gây đơ | Không > 200ms lặp lại | Không > 300ms lặp lại | Ghi rõ nếu do tải chunk lần đầu |

### 12.2 Test hiệu năng

| Mã | Ưu tiên | Test | Kỳ vọng |
|---|---|---|---|
| QASYS-PERF-01 | P0 | Tải lạnh trang chủ/gameplay desktop | Đạt ngân sách; không màn hình trắng dài |
| QASYS-PERF-02 | P0 | Tải lạnh mobile | Đạt ngân sách; không tràn ngang/scroll lồng |
| QASYS-PERF-03 | P0 | Tải lạnh Khám phá | Shell/danh sách hiện trước; scene/model tải lười |
| QASYS-PERF-04 | P0 | Tải lạnh Map | Tìm kiếm/breadcrumb hiện trước globe/chunk thành phố |
| QASYS-PERF-05 | P1 | Tìm thành phố nhỏ toàn cầu | Không tải scene/model không cần thiết |
| QASYS-PERF-06 | P1 | Mở Shopping nhiều danh mục | Ảnh lazy-load; cuộn mượt; không broken image hàng loạt |
| QASYS-PERF-07 | P1 | Lưới avatar 500+ | Virtualized/lazy-load; không bundle/tải toàn bộ ảnh gốc cùng lúc |
| QASYS-PERF-08 | P1 | Timeline hàng nghìn mốc | Cuộn/lọc mượt; thumbnail lười tải |
| QASYS-PERF-09 | P1 | Bật/tắt 3D trong Option | Tắt 3D nhẹ hơn rõ; bật 3D không khóa UI; tắt lại giải phóng tài nguyên |
| QASYS-PERF-10 | P0 | Chơi liên tục 15–30 phút mô phỏng | Không rò rỉ bộ nhớ nghiêm trọng, không chậm dần bất thường |
| QASYS-PERF-11 | P0 | Đổi tab/modal/tốc độ nhiều lần | Không nhân đôi loop, không nhân đôi sự kiện/giao dịch |
| QASYS-PERF-12 | P1 | Mạng chậm/offline tạm thời | Có trạng thái chờ/lỗi rõ; không mất save; thử lại được |
| QASYS-PERF-13 | P0 | Console desktop/mobile smoke test | 0 error; warning phải liệt kê và đánh giá ảnh hưởng |
| QASYS-PERF-14 | P0 | Resize/xoay màn hình | Layout không vỡ, nút chính không bị che, trạng thái giữ nguyên |
| QASYS-PERF-15 | P1 | Ảnh/asset lỗi | Có placeholder/fallback; không vỡ layout hoặc chặn thao tác |

### 12.3 Console và lỗi runtime

- Ghi riêng `error`, `warning`, lỗi mạng, lỗi asset và lỗi WebGL.
- Console error do dữ liệu test cố ý phải tách khỏi lỗi thật.
- Warning lặp lại mỗi frame/giây được tính là lỗi hiệu năng P1; nếu gây đơ hoặc che lỗi thật thì nâng P0.
- Không chấp nhận lỗi im lặng làm sai tiền, tuổi, giấy tờ, KPI, quota hoặc trạng thái sống/chết.

## 13. Smoke test tích hợp toàn game

Chạy sau khi các hệ riêng đã Pass, trên desktop và mobile:

1. Tạo đời sơ sinh 0 tuổi tại TP.HCM.
2. Kiểm tra header gọn, popover đồng hồ, avatar sơ sinh, nghề trống, giấy tờ khóa đúng.
3. Sống tiếp, gặp storylet, đồng hồ tự pause, chọn xong chạy lại.
4. Mở điện thoại, đọc thông báo, trả lời NPC.
5. Mở Quan hệ, dùng quota ngày, làm quen một NPC.
6. Mở Khám phá/Nhà của tôi, vào một địa điểm.
7. Mở Map, tìm Đà Nẵng và một thành phố nước ngoài.
8. Thử đi quốc tế thiếu giấy tờ, sau đó xử lý passport/visa bằng save trưởng thành.
9. Mở Shopping, lọc một danh mục, xem chi tiết sản phẩm, mua/bán hoặc hủy giao dịch.
10. Mở nghề/KPI bằng save trưởng thành, làm một nhiệm vụ.
11. Mở đầu tư, mua/bán một lệnh mô phỏng nhỏ.
12. Lưu, reload, revert, chuyển nhánh, undo revert.
13. Kiểm tra timeline/Life Recap khớp các hành động vừa làm.
14. Kiểm tra console, tràn ngang, scroll lồng và thời gian tải lạnh.

## 14. Ma trận hồi quy bắt buộc sau sửa lỗi

| Khu vực sửa | Phải chạy lại tối thiểu |
|---|---|
| Đồng hồ | QASYS-CLOCK-01..14, SAVE-01/11/14, PERF-11/13 |
| Save/revert | QASYS-SAVE-01..15, CLOCK-11, MAP-15, CAREER-16, INV-13, MORT-12 |
| Map/giấy tờ | QASYS-MAP-01..16, DOC-01..13, PERF-04/05 |
| Nghề/kinh tế | QASYS-CAREER-01..17, DIFF-01..14 |
| Đầu tư | QASYS-INV-01..15, DIFF-10/11, SAVE-11/13 |
| Tử vong/thừa kế | QASYS-MORT-01..12, SAVE-04/05/08 |
| Hiệu năng/UI shell | QASYS-PERF-01..15 và smoke test mục 13 |

## 15. Mẫu báo cáo kết quả QA

```markdown
# Kết quả QA hệ thống & hiệu năng — build <phiên bản/ngày>

## Tóm tắt
- Tổng test:
- Pass:
- Fail:
- Blocked:
- Lỗi P0 mở:
- Console error desktop/mobile:
- Tải lạnh desktop/mobile:

## Đã lái UI thật
- ...

## Mới test code/mô phỏng
- ...

## Chưa đạt/giới hạn
- ...

## Bảng test
| Mã | Ưu tiên | Save/seed | Viewport | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|

## Lỗi cần sửa
| Mã lỗi | Mức | Cách tái hiện | Ảnh hưởng | Đề xuất sửa |
|---|---|---|---|---|
```

## 16. Điểm chưa đạt đã biết cần kiểm tra lại, không tự tính Pass

Dựa trên report trước vòng sửa hiện tại, QA cuối phải xác minh lại các điểm sau thay vì giả định đã xong:

- Avatar 2D đẹp/sắc nét/sành điệu và thư viện 500+ hình nam/nữ từ 0 đến 100+.
- Điện thoại iPhone-like: icon chi tiết, Control Center, app gameplay sâu.
- Đồng hồ header gọn, ẩn giây, icon buổi/thời tiết rõ.
- Shopping phân loại cụ thể, mỗi loại 30–60 mẫu, chi tiết nguồn thực tế.
- Quota quan hệ theo ngày/tuần, không theo năm; đã có người yêu/vợ chồng vẫn tìm người khác được.
- Crypto số cặp thực tế; bất động sản số listing và luồng đàm phán/hợp đồng.
- Địa điểm scene riêng, storylet/NPC đủ độ sâu, thai kỳ/ly hôn/thừa kế không còn rút gọn quá mức.
- Hiệu năng tải lạnh Khám phá/Map/Shopping/avatar và console error trên desktop/mobile.

Nếu các điểm trên chưa đạt, báo cáo cuối phải ghi **chưa đạt/giới hạn** kèm số lượng thực tế, không gộp vào phần hoàn thành.
