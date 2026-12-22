# QA UI/UX tổng thể sau build — Game “Một Đời”

Ngày lập: 22/12/2026
Phạm vi: kiểm tra chất lượng UI/UX sau khi builder hoàn tất các yêu cầu đã giao — điều hướng, menu/Home/Option, header đồng hồ gọn, điện thoại iPhone-like, Shopping phân loại chi tiết, avatar 2D 500+ nam/nữ tuổi 0→100+, quan hệ quota ngày/tuần, responsive desktop/mobile, accessibility, hiệu năng cảm nhận và lỗi P0–P3.
Nguyên tắc: **chỉ nghiệm thu bằng lái UI thật + screenshot + số đo**. File thiết kế/catalog/prototype không phải bằng chứng tính năng đã vào game. Tính năng chỉ có nút/UI mà chưa chơi được trọn luồng thì không tính hoàn thành.

Tài liệu chuẩn đối chiếu:

- `full-requirements-audit.md` — trạng thái đã làm/làm một phần/chưa đạt, P0–P2.
- `ui-ux-audit.md` — lỗi/rủi ro P0–P3, kiến trúc điều hướng, tiêu chí nghiệm thu A–J.
- `menu-home-ui-ux.md` — MENU-01..60, Home/menu hệ thống/Option/responsive/accessibility.
- `realtime-header-clock.md` — RTC-01..50, mô hình thời gian game, tự pause, save/revert. **Lưu ý cập nhật mới nhất của user ghi đè phần hiển thị:** header mặc định chỉ hiện gọn icon buổi/thời tiết + giờ:phút + ngày ngắn, ẩn giây, bỏ chi tiết rườm rà; nhấn vào mới mở popover chi tiết.
- `phone-iphone-apps.md` — PHN-01..60, 25 app, thông báo/badge/trả lời nhanh; prototype visual `maintainer-local source` (6 màn hình, 24 icon nguyên bản).
- `shopping-visual-catalog.md` — VIS-SHOP-01..18; catalog chi tiết mới: `shopping-detail-vehicles.md/.json` (60 xe máy + 60 ô tô), `shopping-detail-electronics-fashion.md/.json` (357 sản phẩm), `shopping-detail-home-pets.md/.json` (236 mẫu). **Giới hạn mới: mỗi loại 30–60 mẫu.**
- `avatar-2d-500-system.md` — AV2D-01..20; `avatar-2d-sources-pipeline.md` — tối thiểu 160 identity gốc, >500 ảnh dùng được, không đếm recolor/thumbnail. Chuẩn hình đã được user duyệt: sheet tiến hóa 0→100+ theo prompt nam châu Á tóc two-block/áo da/cargo, cộng 4 sheet mẫu nam/nữ/trẻ/trung niên–cao tuổi trong `maintainer-local source`.
- `relationship-dating-gameplay.md` — DATE-01..74; `relationship-family-nextgen.md` — FAM-01..72. **Quota theo ngày game, cooldown theo tuần; đã có người yêu/vợ chồng vẫn tìm người khác được.**

---

## 1. Điều kiện bắt đầu QA (entry criteria)

QA tổng thể chỉ bắt đầu khi đủ các điều kiện sau; thiếu điều kiện nào thì ghi rõ “chưa đủ điều kiện QA” thay vì kiểm tra nửa vời:

- [ ] Builder đã báo hoàn thành vòng sửa hiện tại, kèm bảng trạng thái từng nhóm: đã lái UI kiểm chứng / mới code-design-catalog / chưa làm.
- [ ] Có bản build mở được ổn định, không còn builder đang sửa song song trên cùng artifact.
- [ ] Có ít nhất 3 save kiểm chứng: sơ sinh 0 tuổi, trưởng thành 18–30 tuổi, trung niên/cao tuổi; save cũ từ bản trước vẫn load được.
- [ ] Có danh sách số lượng thực tế builder tuyên bố: avatar identity/base/lớp, sản phẩm từng loại Shopping, storylet, NPC, địa điểm, app điện thoại.
- [ ] Console sạch khi tải lạnh; nếu có lỗi console phải liệt kê trước, không giấu.
- [ ] Xác định rõ các mục builder tự nhận chưa đạt (ví dụ avatar chưa semi-realistic, crypto/bất động sản rút gọn) để QA không báo trùng thành lỗi mới, nhưng vẫn kiểm tra mức độ ảnh hưởng UI/UX.

## 2. Môi trường, viewport và dữ liệu kiểm chứng

### 2.1. Viewport bắt buộc

| Mã | Viewport | Mục đích |
|---|---|---|
| VP-D1 | Desktop 1920×1080 landscape | Bố cục chuẩn web-first |
| VP-D2 | Desktop 1366×768 landscape | Laptop phổ biến, header/menu dễ chật |
| VP-T1 | Tablet 1024×768 | Điểm gãy trung gian |
| VP-M1 | Mobile 390×844 dọc | Mobile chính, kiểm tra che panel/tràn ngang |
| VP-M2 | Mobile 360×740 dọc | Màn nhỏ, chữ/vùng bấm |
| VP-M3 | Mobile 844×390 ngang | Landscape mobile, dock/header |

Mỗi luồng P0 phải chạy tối thiểu VP-D1 + VP-M1; luồng header/menu/điện thoại/Shopping chạy thêm VP-D2 + VP-M2.

### 2.2. Save/seed kiểm chứng

| Mã | Nhân vật | Kiểm tra trọng tâm |
|---|---|---|
| SV-0 | Sơ sinh 0 tuổi, Việt Nam | Avatar em bé trong nôi, nghề trống, giấy tờ khóa, quota quan hệ khóa đúng tuổi |
| SV-6 | Trẻ 6 tuổi | Avatar trẻ em đúng tuổi, trường học, không dating/18+/casino |
| SV-16 | Thiếu niên 16 tuổi | Học tập, bạn bè, khóa 18+ rõ điều kiện |
| SV-25 | Trưởng thành 25 tuổi, có việc, có người yêu | Điện thoại, Shopping, quan hệ quota ngày, tìm người khác khi đã có đôi, nghề/KPI |
| SV-45 | Trung niên 45 tuổi, có vợ/chồng + con | Hôn nhân/gia đình, tài sản, đầu tư, ngoại tình rủi ro |
| SV-75 | Cao tuổi 75 tuổi | Avatar tóc bạc/nếp nhăn, sức khỏe, thừa kế, chữ dễ đọc |
| SV-100 | 100+ tuổi (preview/tiếp tục) | Avatar 100+, hiệu năng danh sách dài, timeline |
| SV-OLD | Save cũ bản trước vòng mở rộng | Tương thích save, không mất nhân vật/tiền/quan hệ |
| SV-RICH / SV-POOR | Gia cảnh giàu / nghèo | Shopping giá, kinh tế tầng lớp, khóa/mở theo tiền |

### 2.3. Quy tắc ghi bằng chứng

- Mỗi test P0/P1 phải có: bước lái, kết quả mong đợi, kết quả thật, screenshot hoặc số đo, mức lỗi nếu fail.
- Screenshot đặt tên: `qa-<mã test>-<viewport>-<mô tả ngắn>.png`, ví dụ `qa-QA-CLK-01-VP-M1-header-gon.png`.
- Số đo bắt buộc: thời gian tải lạnh từng hub, thời gian phản hồi bấm nút chính, số lỗi console, có/không tràn ngang, số sản phẩm/avatar đếm được trong UI.
- Không dùng ảnh prototype/thiết kế thay screenshot game thật.

## 3. Định nghĩa mức lỗi P0–P3

| Mức | Định nghĩa | Ví dụ | Quy tắc xử lý |
|---|---|---|---|
| **P0** | Chặn trải nghiệm, sai dữ liệu/save, lộ nội dung khóa tuổi, không tìm thấy tính năng chính user đã phản hồi thiếu | Điện thoại không mở được; đồng hồ che/nhấp nháy gây choáng; menu che nút Sống tiếp; sơ sinh hiện nghề/dating; mất save; tràn ngang chặn bấm | Phải sửa trước khi report nghiệm thu; QA fail toàn vòng nếu còn P0 |
| **P1** | Ảnh hưởng mạnh khả năng tìm/hiểu/chơi trọn luồng | Shopping không phân loại/tìm không ra; avatar NPC đổi mặt sau reload; quota quan hệ vẫn theo năm; app điện thoại chỉ icon trang trí; quay lại mất ngữ cảnh | Sửa trong vòng hiện tại; chỉ nghiệm thu có điều kiện nếu user chấp nhận rõ |
| **P2** | Chất lượng cảm nhận, độ cuốn hút, nhất quán thị giác | Icon lệch hệ, thẻ sản phẩm thiếu ảnh phụ, avatar chưa đủ sành điệu ở một số nhóm, animation giật nhẹ | Lên danh sách sửa vòng sau, ghi rõ ảnh hưởng |
| **P3** | Hoàn thiện nhỏ, polish | Căn lề lệch vài px, tooltip thiếu, nhãn phụ chưa tối ưu | Gom sửa khi luồng chính ổn |

### 3.1. Sổ rủi ro đã biết phải kiểm tra lại (không được bỏ qua)

- [ ] R-01: User từng phản hồi chưa thấy điện thoại iPhone và chưa thấy đồng hồ header — hai mục này kiểm tra đầu tiên, screenshot rõ vị trí nút/màn hình.
- [ ] R-02: Đồng hồ realtime bản trước chạy nhìn choáng/khó chịu — kiểm tra bản gọn mới không nhấp nháy, không cập nhật giây ở header.
- [ ] R-03: Khám phá từng tải lạnh 10,1–22,2 giây — đo lại shell-first, không mount 3D trước danh sách.
- [ ] R-04: Avatar 2D từng là SVG flat-vector, chưa semi-realistic như ảnh mẫu — đối chiếu chuẩn sheet user đã duyệt, báo thẳng nhóm nào chưa đạt.
- [ ] R-05: Shopping từng thiếu hình ảnh, tablet/máy ảnh từng 29 mẫu — đếm lại từng loại trong khoảng 30–60 và tỷ lệ thẻ có ảnh.
- [ ] R-06: Quota quan hệ từng theo năm — kiểm tra reset theo ngày game và cooldown tuần.
- [ ] R-07: Crypto từng 4 cặp, bất động sản 8 listing — nếu vẫn rút gọn, ghi P1/P2 theo mức ảnh hưởng, không tuyên bố “như sàn thật”.
- [ ] R-08: MPFB2/3D chưa y chang ảnh mẫu — 3D chỉ là Option bật/tắt mặc định tắt; QA không chấm 3D như avatar chính, chỉ kiểm tra bật/tắt không vỡ save/gene.

## 4. Checklist điều hướng tổng thể (QA-NAV)

- [ ] QA-NAV-01: Từ màn hình chính vào được mọi hub chính trong tối đa 2 lần bấm; không tính năng chính nào chỉ tìm thấy qua tìm kiếm.
- [ ] QA-NAV-02: Menu chính tối đa 5–6 mục + Thêm/Option + nút SỐNG TIẾP; không dock cuộn ngang dài, mọi icon có nhãn chữ.
- [ ] QA-NAV-03: Không có hai nơi cùng mở một tính năng với hai tên khác nhau gây nhầm (trừ deep link điện thoại có breadcrumb rõ).
- [ ] QA-NAV-04: Option/Thêm có nhóm rõ ràng + tìm kiếm tính năng theo từ khóa thật: passport, visa, casino, bệnh viện, nhẫn, shipper, livestream, tù, gia phả, điện thoại, bằng lái, bảo hiểm, CV.
- [ ] QA-NAV-05: Kết quả tìm kiếm hiện breadcrumb đường dẫn, ví dụ `Shopping > Trang sức > Nhẫn`, `Khám phá > Giải trí > Casino`.
- [ ] QA-NAV-06: Tính năng bị khóa tuổi/tiền/giấy tờ vẫn tìm thấy, ghi rõ điều kiện mở và thời điểm dự kiến đủ điều kiện; không biến mất im lặng.
- [ ] QA-NAV-07: Có mục Gần đây và badge việc cần làm: tin nhắn chưa đọc, lịch hẹn, giấy tờ sắp hết hạn, nhiệm vụ nghề, bệnh cần khám.
- [ ] QA-NAV-08: Breadcrumb và nút quay lại nhất quán mọi hub; quay lại giữ đúng tab, vị trí cuộn, bộ lọc và NPC/sản phẩm đang xem.
- [ ] QA-NAV-09: Back của trình duyệt và reload giữa luồng không đẩy về màn hình lạ, không mất quyết định đang chọn dở mà không cảnh báo.
- [ ] QA-NAV-10: Chuyển màn hình có phản hồi tức thì (skeleton/progress), không màn trắng, không khóa toàn UI khi tải scene/danh sách dài.
- [ ] QA-NAV-11: Khám phá mở shell ngay: “Nhà của tôi” nổi bật đầu tiên, tìm kiếm, nhóm địa điểm; không mount canvas/model trước khi chọn địa điểm.
- [ ] QA-NAV-12: Mỗi địa điểm có ảnh/icon, tên, khoảng cách/thời gian, chi phí, điều kiện tuổi/giấy tờ, trạng thái mở/khóa.
- [ ] QA-NAV-13: Nút SỐNG TIẾP luôn nhìn thấy và bấm được ở mọi viewport, không bị drawer/modal phụ/right panel che.
- [ ] QA-NAV-14: Storylet/quyết định quan trọng mở lên thì đồng hồ tự pause và hiện trạng thái tạm dừng; chọn xong mới chạy tiếp.
- [ ] QA-NAV-15: Không scroll lồng khó chịu: mỗi màn hình một lớp cuộn chính; card nhỏ không cuộn riêng trừ danh sách chat/log có chủ đích.

## 5. Checklist menu / Home / Option (QA-HOME)

Đối chiếu MENU-01..60 trong `menu-home-ui-ux.md`.

- [ ] QA-HOME-01: Home có Chơi tiếp, Cuộc đời mới, Cuộc đời đã lưu, Tạo nhân vật, Cài đặt, Trợ giúp; bố cục desktop/mobile rõ, không tường chữ.
- [ ] QA-HOME-02: Thẻ Chơi tiếp hiện avatar, tên, tuổi, ngày giờ game, thành phố, nghề/gia cảnh và thời điểm lưu gần nhất.
- [ ] QA-HOME-03: Cuộc đời đã lưu hiện nhiều slot/checkpoint/nhánh, phân biệt được bằng avatar/tuổi/ngày, có xác nhận trước khi xóa/ghi đè.
- [ ] QA-HOME-04: Trạng thái rỗng/lỗi/dữ liệu hỏng có thông điệp dễ hiểu và đường khôi phục, không màn trắng/crash.
- [ ] QA-HOME-05: Nút Home trong game luôn tìm thấy; bấm Home tự lưu/checkpoint trước khi thoát.
- [ ] QA-HOME-06: Thoát khi đang có quyết định chưa chọn, hội thoại dở, giao dịch dở: hiện xác nhận theo mức rủi ro, nêu rõ dữ liệu nào được giữ/mất.
- [ ] QA-HOME-07: Sau khi về Home rồi Chơi tiếp, khôi phục đúng ngữ cảnh: màn hình, tab, NPC, hội thoại, vị trí cuộn, đồng hồ và tốc độ.
- [ ] QA-HOME-08: Menu hệ thống có Tiếp tục, Lưu, Tải, Cài đặt, Trợ giúp, Thoát ra màn hình chính; lưu thủ công có chỉ báo thành công/thất bại.
- [ ] QA-HOME-09: Option chứa hiển thị nhân vật Avatar 2D/Mô hình 3D/Tự động; mặc định Avatar 2D, 3D tắt; đổi chế độ không mất gene/save/trang phục.
- [ ] QA-HOME-10: Option có mức nội dung An toàn/Lãng mạn/Người lớn 18+ với age gate rõ; tắt 18+ thì thoại/app creator 18+ ẩn hoặc khóa đúng.
- [ ] QA-HOME-11: Cài đặt tốc độ đồng hồ, giảm chuyển động, cỡ chữ, âm thanh/thông báo lưu bền qua reload.
- [ ] QA-HOME-12: Random nhân vật toàn diện và từng phần (quốc gia/tính cách/chỉ số/ngoại hình), có khóa nhóm, undo và thẻ tóm tắt sau random.
- [ ] QA-HOME-13: Tuổi bắt đầu chỉ 0 sơ sinh mặc định hoặc nhập 0–49; nhập từ 50 bị chặn với thông điệp rõ; preview cao tuổi không biến thành tuổi bắt đầu.
- [ ] QA-HOME-14: Random không ra tổ hợp vô lý: sơ sinh có nghề/tiền riêng lớn, trẻ em có bạn đời, giấy tờ không khớp quốc gia/tuổi.

## 6. Checklist header đồng hồ gọn (QA-CLK)

Chuẩn mới nhất của user: **gọn, dễ nhìn, không choáng**. Đối chiếu RTC-01..50 nhưng phần hiển thị theo chuẩn gọn dưới đây.

- [ ] QA-CLK-01: Header mặc định chỉ hiện icon buổi/thời tiết rõ ràng + giờ:phút + ngày ngắn; **không hiện giây**, không hiện quý/mùa/múi giờ/tuổi chen chúc ở lớp ngoài.
- [ ] QA-CLK-02: Icon sáng/trưa/chiều/tối/đêm và thời tiết phân biệt được trong 1 giây, có nhãn chữ phụ khi cần, không chỉ dựa vào màu.
- [ ] QA-CLK-03: Phút chỉ đổi khi qua phút game; không nhấp nháy, không nhảy layout, không animation gây choáng; tôn trọng cài đặt giảm chuyển động.
- [ ] QA-CLK-04: Nhấn vào đồng hồ mở popover chi tiết: thứ/ngày/tháng/năm, giờ:phút:giây, tuổi, quý, mùa, thành phố/múi giờ, trạng thái chạy/pause, Pause và tốc độ 0.25x/0.5x/1x/2x/4x/16x.
- [ ] QA-CLK-05: Mặc định 1x = 1 giây thật = 2 phút game; đo thực tế 10 giây thật ở 1x và đối chiếu phút game tăng, ghi số đo.
- [ ] QA-CLK-06: Đồng hồ tự chạy ngay khi vào game ở mọi màn hình chính; giờ thật ngoài đời chỉ hiện phụ trong popover/Cài đặt, không tranh vai trò đồng hồ chính.
- [ ] QA-CLK-07: Tự pause khi storylet/quyết định quan trọng, modal giao dịch/giấy tờ, điện thoại nhắn tin quan trọng, tab ẩn/mất focus; hiện rõ “Đang tạm dừng” và lý do.
- [ ] QA-CLK-08: Quay lại tab sau thời gian dài: không nhảy thời gian gây sốc chỉ số; có tóm tắt thời gian đã trôi hoặc giới hạn bước nhảy rõ ràng.
- [ ] QA-CLK-09: Sự kiện quan trọng không hết hạn âm thầm vì đồng hồ chạy; có hàng đợi thông báo/sự kiện chờ.
- [ ] QA-CLK-10: Save/reload/revert/nhánh giữ đúng ngày giờ game, tốc độ và trạng thái pause; quota ngày quan hệ reset đúng 00:00 giờ địa phương nơi nhân vật sống.
- [ ] QA-CLK-11: Đổi thành phố/múi giờ khi du lịch/chuyển nhà: header và popover cập nhật đúng, không lệch ngày sinh/tuổi.
- [ ] QA-CLK-12: Mobile VP-M1/VP-M2 header vẫn gọn, không che tên nhân vật/tiền/nút Sống tiếp; vùng bấm đồng hồ tối thiểu khoảng 44px.

## 7. Checklist điện thoại iPhone-like (QA-PHN)

Đối chiếu PHN-01..60 và prototype `maintainer-local source`. UI nguyên bản lấy cảm hứng bố cục iPhone, không copy asset/logo/hình nền/âm thanh Apple.

- [ ] QA-PHN-01: Nút điện thoại nổi bật ở header/dock, tìm thấy trong 3 giây ở desktop và mobile; badge chưa đọc khớp số thông báo thật.
- [ ] QA-PHN-02: Mở điện thoại hiện khung máy rõ: viền, Dynamic Island/notch, status bar giờ game/sóng/wifi/pin, home indicator; không giống panel web thường.
- [ ] QA-PHN-03: Màn hình khóa có ngày/giờ game lớn, widget, thông báo, shortcut; vuốt/bấm mở khóa vào Home Screen mượt.
- [ ] QA-PHN-04: Home Screen có wallpaper, widget thời tiết/lịch, lưới icon app bo góc có nhãn/badge, chấm trang, tìm kiếm/App Library, dock 4 app kính mờ.
- [ ] QA-PHN-05: Đủ app chính và mỗi app mở màn hình riêng gắn gameplay, không icon trang trí: Điện thoại, Tin nhắn, Danh bạ, Mạng xã hội, Video ngắn, Dating, Creator 18+, Lịch, Bản đồ, Ngân hàng, Shopping, Việc làm, Học tập, Sức khỏe, Ảnh/Camera, Thời tiết/Tin tức, Email, Ghi chú, Đầu tư, Giải trí, Nhà/Tài sản, Giấy tờ, Cài đặt, Kho App.
- [ ] QA-PHN-06: Control Center mở được, bật/tắt máy bay/wifi/bluetooth/Focus/độ sáng/âm lượng có phản hồi và ảnh hưởng trạng thái máy nếu thiết kế yêu cầu.
- [ ] QA-PHN-07: Notification Center nhóm Khẩn cấp/Hôm nay/Trước đó; banner tin nhắn hiện khi đang chơi, bấm vào mở đúng hội thoại/app.
- [ ] QA-PHN-08: Trả lời nhanh 3–5 đáp án từ thông báo/tin nhắn; NPC phản ứng theo tính cách/mood/ký ức, không đáp án nào cũng cùng kết quả.
- [ ] QA-PHN-09: Luồng trọn vẹn: NPC chủ động nhắn → trả lời → hẹn gặp → lịch hẹn xuất hiện → đến hẹn có storylet; kiểm tra bằng SV-25.
- [ ] QA-PHN-10: App Shopping/Việc làm/Ngân hàng/Đầu tư trong điện thoại dùng chung tiền/tài sản/hồ sơ với game chính, không hai sổ sách lệch nhau.
- [ ] QA-PHN-11: Điện thoại là tài sản theo tuổi/gia cảnh: sơ sinh/trẻ nhỏ không có điện thoại riêng như người lớn; pin/sóng/data/dung lượng/mất/hỏng ảnh hưởng gameplay có thông báo rõ.
- [ ] QA-PHN-12: Đóng điện thoại quay về đúng scene/panel/NPC trước đó; mở điện thoại không reset đồng hồ, hội thoại hay bộ lọc Shopping.
- [ ] QA-PHN-13: Thoại 18+/creator chỉ khi nhân vật và NPC đều từ 18, opt-in rõ; có từ chối/đặt ranh giới/chặn/báo cáo; SV-0/SV-6/SV-16 không thấy nội dung 18+.
- [ ] QA-PHN-14: Mobile: điện thoại chiếm màn hình hợp lý, không tràn ngang, bàn phím/ô nhập không che đáp án chọn, nút đóng/quay lại luôn bấm được.
- [ ] QA-PHN-15: Icon app là SVG nguyên bản chi tiết, nhất quán nét/màu/badge; không còn glyph đơn giản của prototype ở bản nghiệm thu.

## 8. Checklist Shopping phân loại chi tiết (QA-SHOP)

Đối chiếu VIS-SHOP-01..18 và ba catalog chi tiết mới. Giới hạn mỗi loại **30–60 mẫu**.

- [ ] QA-SHOP-01: Shopping là mục riêng dạng thương mại điện tử: trang chủ, danh mục, tìm kiếm, lọc, giỏ hàng, yêu thích, khuyến mãi, đơn hàng, tài sản của tôi.
- [ ] QA-SHOP-02: Phân loại cụ thể nhiều cấp và đếm được trong UI, mỗi loại 30–60 mẫu: xe máy, ô tô, laptop/PC, smartphone, tablet, máy ảnh, trang phục, giày, túi/balo/vali, trang sức, đồng hồ, thú cưng, nội thất, smart home/điện máy, công cụ, nhạc cụ, gym tại nhà.
- [ ] QA-SHOP-03: Phân loại con rõ, ví dụ xe máy: xe số/tay ga/xe điện/côn tay/adventure/classic; ô tô: SUV/sedan/hatchback/bán tải/MPV/coupe; thú cưng theo loài/giống.
- [ ] QA-SHOP-04: 100% thẻ sản phẩm có ảnh/render riêng chiếm phần chính của thẻ; tỷ lệ thẻ toàn chữ = 0%, ảnh lỗi = 0%; ghi số đo theo từng danh mục.
- [ ] QA-SHOP-05: Ảnh/render nhận diện đúng hãng/dòng khoảng 90%, không copy ảnh quảng cáo/logo khi không có quyền; biến thể màu đổi ảnh/màu thật.
- [ ] QA-SHOP-06: Trang chi tiết có hãng/dòng/năm/phiên bản, giá cụ thể, thông số, mô tả/công dụng, chi phí vận hành, khấu hao, điều kiện tuổi/giấy phép, nguồn và ngày kiểm tra.
- [ ] QA-SHOP-07: Kiểm tra mẫu thật bắt buộc: Honda Air Blade 125 bản 2018 và 2019, một MacBook, một iPhone, một mẫu tablet và máy ảnh sau khi nâng từ 29 lên tối thiểu 30.
- [ ] QA-SHOP-08: Tìm kiếm không dấu, lọc theo hãng/giá/phân loại con, sắp xếp giá, so sánh tối đa 3 sản phẩm; bộ lọc giữ nguyên khi quay lại từ chi tiết.
- [ ] QA-SHOP-09: Luồng mua trọn vẹn: chọn biến thể → giỏ/mua ngay → xác nhận tiền/phí → sản phẩm vào đúng nơi (mặc/inventory/phòng/garage/thú cưng) → nút hành động tiếp theo.
- [ ] QA-SHOP-10: Bán lại, tặng bạn bè/người thân, cho mượn/cho thuê/cầm cố nếu đã tuyên bố có: giá bán lại theo tình trạng/khấu hao, tặng đúng NPC và quay lại hồ sơ NPC.
- [ ] QA-SHOP-11: Thiếu tiền, chưa đủ tuổi, thiếu giấy phép lái xe, nhà không đủ chỗ nuôi thú cưng/để xe: chặn rõ lý do và gợi ý bước tiếp theo, không trừ tiền oan.
- [ ] QA-SHOP-12: Giá hiển thị nhất quán giữa thẻ, chi tiết, giỏ hàng, hóa đơn và tài sản; ghi rõ giá tham khảo/snapshot, không tuyên bố giá live.
- [ ] QA-SHOP-13: Danh sách dài cuộn mượt, lazy-load ảnh, không giật/nhảy layout; tải lạnh Shopping và từng danh mục lớn được đo thời gian.
- [ ] QA-SHOP-14: Mobile: thẻ sản phẩm không bóp chữ, giá/nút mua không bị che, lọc mở dạng sheet dễ đóng, ảnh vẫn là điểm nhấn.

## 9. Checklist avatar 2D 500+ (QA-AVT)

Đối chiếu AV2D-01..20, pipeline 160 identity gốc và chuẩn sheet user đã duyệt.

- [ ] QA-AVT-01: Đếm manifest trong game: tổng hình/biến thể dùng được >500, số identity gốc, số base, số lớp tóc/mặt/trang phục/biểu cảm/phụ kiện; không đếm recolor/thumbnail/layer rời để thổi số.
- [ ] QA-AVT-02: Cân bằng nam/nữ và độ tuổi: sơ sinh, nhũ nhi, trẻ em, thiếu niên, trưởng thành, trung niên, cao tuổi, 100+ đều có mẫu; không lệch hẳn về một nhóm.
- [ ] QA-AVT-03: Chuẩn đẹp/sắc nét/sành điệu: mặt thanh tú, mắt/mày/mũi/môi chi tiết, da có gradient/highlight, tóc nhiều lớp bóng, trang phục nếp vải/chất liệu, phụ kiện, pose tự tin, viền sạch, render retina không mờ/vỡ.
- [ ] QA-AVT-04: Preset chuẩn nam châu Á tóc two-block/áo da đen/thun trắng/cargo charcoal/sneaker chunky hiện đúng và tiến hóa cùng gene 0→100+.
- [ ] QA-AVT-05: Mốc tuổi kiểm tra trực quan: 0, 1, 3, 6, 10, 14, 18, 25, 35, 45, 55, 65, 75, 85, 95, 100+; tỷ lệ đầu/thân, tóc, nếp nhăn, dáng và trang phục đúng tuổi.
- [ ] QA-AVT-06: Sơ sinh là em bé thật trong nôi/quấn khăn; trẻ em dễ thương đúng tuổi, không trang điểm/tóc idol/pose ca sĩ người lớn.
- [ ] QA-AVT-07: Đa dạng quốc gia/nguồn gốc/tông da tự nhiên, không caricature/stereotype; NPC ở Việt Nam chủ yếu người Việt, tỷ lệ nước ngoài tăng ở khu du lịch/sân bay.
- [ ] QA-AVT-08: Avatar ổn định theo seed/gene: cùng NPC giữ nguyên mặt qua danh bạ/chat/gia phả/công ty/storylet/timeline; reload/revert không đổi mặt.
- [ ] QA-AVT-09: Con cái pha trộn gene cha mẹ nhận ra được; lớn lên đổi tuổi/trang phục/biểu cảm nhưng vẫn là cùng người.
- [ ] QA-AVT-10: Random 500 avatar không trùng seed, phân bố tuổi/giới/quốc gia hợp lý; screenshot lưới avatar đa dạng desktop/mobile.
- [ ] QA-AVT-11: Avatar dùng xuyên suốt tạo nhân vật, Cuộc sống, Quan hệ/danh bạ/chat, gia phả, công ty, điện thoại, storylet, Life Recap; không nơi nào còn placeholder chữ cái nếu đã tuyên bố có avatar.
- [ ] QA-AVT-12: Option bật/tắt 3D: tắt dùng avatar 2D mượt/nhẹ; bật mới hiện Phòng tạo hình/model 3D; đổi qua lại không mất gene/trang phục/save.
- [ ] QA-AVT-13: Hiệu năng avatar: lazy-load theo seed, nén WebP/AVIF hoặc SVG sắc nét, danh sách NPC dài không tải toàn bộ thư viện cùng lúc.

## 10. Checklist quan hệ quota ngày/tuần (QA-REL)

Đối chiếu DATE-01..74 và FAM-01..72.

- [ ] QA-REL-01: Quota hiện rõ trong UI: 10 lượt random miễn phí/ngày game + 20 lượt app/ngày game dùng chung; không còn quota theo năm ở bất kỳ màn hình nào.
- [ ] QA-REL-02: Chỉ trừ lượt khi mở cơ hội với người mới; xem feed/hồ sơ, nhắn người cũ, trả lời NPC chủ động, tương tác đồng nghiệp/danh bạ cũ không trừ oan.
- [ ] QA-REL-03: Reset quota đúng 00:00 giờ địa phương; reload/revert/đổi múi giờ không farm thêm lượt.
- [ ] QA-REL-04: Cooldown tuần cho bắt chuyện lại, mời hẹn, tỏ tình, quà lớn, boost hồ sơ, hòa giải hiện rõ thời gian chờ còn lại.
- [ ] QA-REL-05: Đã có bạn gái/bạn trai/vợ/chồng vẫn tìm/làm quen người khác được; UI cảnh báo rủi ro ghen/phát hiện theo thỏa thuận độc quyền/mở, không khóa cứng.
- [ ] QA-REL-06: Cua/làm quen trọn luồng: hồ sơ/avatar → bắt chuyện nhiều lượt → tán tỉnh → tặng quà từ Shopping → hẹn cafe/ăn tối/du lịch → tỏ tình/chốt quan hệ hoặc từ chối/ghosting.
- [ ] QA-REL-07: NPC chủ động nhắn theo tính cách/mood/ký ức; người yêu cũ quay lại, danh tiếng tình trường và callback hoạt động.
- [ ] QA-REL-08: Ghen/nghi ngờ/bằng chứng/phát hiện ngoại tình/đối chất/tha thứ/ly thân/chia tay/ly hôn có lựa chọn và hệ quả rõ; NPC cũng có thể ngoại tình.
- [ ] QA-REL-09: Have sex 18+ chỉ người lớn đồng thuận, fade-to-black, lựa chọn tránh thai/kế hoạch sinh con/aftercare; hệ quả mang thai/STI/scandal minh bạch.
- [ ] QA-REL-10: Hôn nhân/con cái trọn luồng: sống chung, mua nhẫn/cầu hôn, cưới/đăng ký, tài sản chung, mang thai/khám thai/sinh/đặt tên/khai sinh, chăm con theo tuổi.
- [ ] QA-REL-11: Con lớn thành character đầy đủ có đời sống/quan hệ/nghề; thừa kế và tiếp tục chơi bằng con/cháu trong cùng thế giới/nhánh timeline.
- [ ] QA-REL-12: Mỗi hành động quan trọng có bối cảnh, câu hỏi/lời thoại và 3–5 đáp án; reload giữa hội thoại giữ đúng lượt đang nói.

## 11. Checklist responsive desktop/mobile (QA-RSP)

- [ ] QA-RSP-01: VP-D1/VP-D2 không tràn ngang, không panel che nhân vật/hành động chính, chữ không bị cắt cụt vô lý.
- [ ] QA-RSP-02: VP-M1/VP-M2 dùng bottom sheet/panel thu gọn, không giữ right panel cố định như desktop; nhân vật và nút Sống tiếp vẫn thấy/bấm được.
- [ ] QA-RSP-03: VP-M3 landscape mobile: header/dock không chiếm quá nửa chiều cao, modal cuộn được, đáp án chọn không bị che.
- [ ] QA-RSP-04: Vùng bấm tối thiểu khoảng 44px trên mobile; khoảng cách nút nguy hiểm (xóa save, chia tay, bán tài sản) đủ xa nút thường.
- [ ] QA-RSP-05: Xoay màn hình/resize giữa luồng không mất trạng thái, không reset hội thoại/giỏ hàng/bộ lọc.
- [ ] QA-RSP-06: Danh sách dài (thành phố, sản phẩm, NPC, timeline) dùng lazy-load/virtualized list, cuộn mượt, tìm kiếm không dấu hoạt động.
- [ ] QA-RSP-07: Ảnh avatar/sản phẩm/địa điểm giữ tỷ lệ, không méo, không nhảy layout khi tải xong; có placeholder/skeleton.
- [ ] QA-RSP-08: Bàn phím ảo mobile không che ô nhập/đáp án; nút gửi/xác nhận vẫn bấm được.

## 12. Checklist accessibility (QA-A11Y)

- [ ] QA-A11Y-01: Mọi nút/icon chính có nhãn chữ hoặc aria-label; trạng thái active/locked/badge không chỉ truyền bằng màu.
- [ ] QA-A11Y-02: Tương phản chữ/nền đạt mức đọc được ở theme sáng/tối; chữ phụ nhỏ nhất vẫn đọc được ở VP-M2 và với nhân vật cao tuổi SV-75.
- [ ] QA-A11Y-03: Điều hướng bàn phím: Tab tới được menu/header/đồng hồ/điện thoại/Shopping/đáp án storylet; focus ring nhìn thấy rõ; Esc đóng popover/modal đúng thứ tự.
- [ ] QA-A11Y-04: Cài đặt cỡ chữ lớn không vỡ layout header/menu/thẻ sản phẩm; cài đặt giảm chuyển động tắt animation nhấp nháy/chuyển cảnh mạnh.
- [ ] QA-A11Y-05: Icon buổi/thời tiết, mood, sức khỏe, khóa tuổi có nhãn chữ đi kèm; biểu đồ đầu tư/chỉ số có số liệu dạng chữ, không chỉ màu xanh/đỏ.
- [ ] QA-A11Y-06: Thông báo quan trọng không chỉ hiện banner thoáng qua; vào Notification Center/hàng đợi sự kiện để đọc lại.
- [ ] QA-A11Y-07: Ảnh avatar/sản phẩm có alt text mô tả ngắn; trang trí thuần túy được ẩn khỏi trình đọc màn hình.
- [ ] QA-A11Y-08: Không nội dung nào nhấp nháy nhanh gây khó chịu; đồng hồ gọn không cập nhật giây ở header.

## 13. Checklist hiệu năng cảm nhận và độ ổn định (QA-PERF)

Ngân sách đề xuất để builder/QA cùng đo; nếu builder có ngân sách khác phải ghi rõ trước khi QA.

- [ ] QA-PERF-01: Tải lạnh vào game hiện shell/Home trong khoảng 3 giây trên desktop, 5 giây trên mobile giả lập; ghi số đo thật.
- [ ] QA-PERF-02: Bấm Khám phá/Shopping/Quan hệ/Điện thoại hiện shell/skeleton ngay, nội dung chính trong khoảng 1–2 giây; không màn trắng.
- [ ] QA-PERF-03: Mở scene địa điểm/gym/nhà có progress và nút quay lại; không khóa toàn UI, không timeout im lặng.
- [ ] QA-PERF-04: Cuộn danh sách sản phẩm/NPC/thành phố không giật rõ, ảnh lazy-load, bộ nhớ không phình sau khi mở/đóng điện thoại và Shopping nhiều lần.
- [ ] QA-PERF-05: Console 0 lỗi trong các luồng P0; warning lặp lại phải liệt kê và phân mức.
- [ ] QA-PERF-06: Save cũ SV-OLD load được, chơi tiếp 1 quý, lưu lại và reload không mất dữ liệu.
- [ ] QA-PERF-07: Chơi liên tục 30 phút game-time tăng tốc 16x không crash, không rò rỉ thông báo trùng, quota/ngày reset đúng.

## 14. Checklist screenshot nghiệm thu

Mỗi dòng tối thiểu 1 screenshot desktop VP-D1 và 1 mobile VP-M1, trừ khi ghi khác. Screenshot phải chụp game thật sau build, thấy rõ trạng thái cần chứng minh, không cắt mất header/nút chính.

| Mã | Màn hình/trạng thái | Bằng chứng phải thấy |
|---|---|---|
| SS-01 | Home/màn hình chính | Chơi tiếp, Cuộc đời mới, Cuộc đời đã lưu, avatar thẻ save |
| SS-02 | Menu chính + Thêm/Option | 5–6 mục chính, Option có nhóm/tìm kiếm, nút Sống tiếp |
| SS-03 | Header đồng hồ gọn | Icon buổi/thời tiết + giờ:phút + ngày ngắn, không giây |
| SS-04 | Popover đồng hồ chi tiết | Ngày/tháng/năm, giây, tuổi/quý/mùa/thành phố, Pause/tốc độ |
| SS-05 | Tạo nhân vật sơ sinh | Em bé trong nôi, nghề trống, tuổi bắt đầu 0 |
| SS-06 | Tạo nhân vật custom 25 và chặn 50 | Nhập tuổi hợp lệ và thông điệp chặn từ 50 |
| SS-07 | Lưới avatar 500+ mẫu | Nam/nữ, nhiều tuổi/quốc gia, đẹp/sắc nét/sành điệu |
| SS-08 | Avatar tiến hóa 0→100+ | Cùng gene qua các mốc tuổi chính |
| SS-09 | Option Avatar 2D/3D | Mặc định 2D, 3D tắt, đổi chế độ không vỡ |
| SS-10 | Điện thoại màn hình khóa | Khung máy, Dynamic Island, giờ game, thông báo |
| SS-11 | Điện thoại Home Screen | Widget, lưới app, badge, dock 4 app |
| SS-12 | Điện thoại Notification Center + trả lời nhanh | Nhóm thông báo, đáp án chọn |
| SS-13 | Điện thoại Tin nhắn NPC | Avatar NPC, bong bóng chat, đáp án, đang nhập/đã xem |
| SS-14 | Điện thoại Control Center/App Library | Control, tìm kiếm, thư mục app |
| SS-15 | Shopping trang chủ/danh mục | Phân loại cụ thể, ảnh lớn, tìm/lọc/giỏ hàng |
| SS-16 | Shopping xe máy | Phân loại con, Air Blade 2018/2019, giá/ảnh |
| SS-17 | Shopping ô tô | Phân loại con, giá/thông số/ảnh |
| SS-18 | Shopping laptop/smartphone | Hãng/dòng/cấu hình/giá/ảnh |
| SS-19 | Shopping tablet/máy ảnh | Đếm được tối thiểu 30 mẫu mỗi loại |
| SS-20 | Shopping thời trang/giày/túi/trang sức/đồng hồ | Mỗi loại 30–60, ảnh riêng từng thẻ |
| SS-21 | Shopping thú cưng/nội thất/smart home/công cụ/nhạc cụ/gym | Mỗi loại 30–60, chi tiết chăm sóc/công dụng |
| SS-22 | Chi tiết sản phẩm | Thông số, công dụng, chi phí, nguồn/ngày kiểm tra |
| SS-23 | Quan hệ quota ngày | 10 random + 20 app/ngày, cooldown tuần |
| SS-24 | Cua/làm quen hồ sơ NPC | Avatar, hồ sơ, bắt chuyện nhiều lượt, đáp án |
| SS-25 | Đã có người yêu vẫn tìm người khác | Cảnh báo rủi ro ghen/phát hiện, không khóa cứng |
| SS-26 | Hôn nhân/gia đình/con cái | Vợ/chồng, con, gia phả, chăm con theo tuổi |
| SS-27 | Khám phá/Nhà của tôi | Shell-first, Nhà của tôi nổi bật, địa điểm có ảnh/điều kiện |
| SS-28 | Nghề/KPI/phỏng vấn | Tin tuyển dụng, yêu cầu, KPI, tiến trình thăng chức |
| SS-29 | Đầu tư cổ phiếu/crypto/bất động sản | Biểu đồ/order book/listing; ghi rõ nếu còn rút gọn |
| SS-30 | Giấy tờ/thủ tục | Khóa theo tuổi, passport/visa/bằng lái/ngân hàng/bảo hiểm/CV |
| SS-31 | Timeline/Life Recap | Mốc đời lọc/tìm được, snapshot reload còn nguyên |
| SS-32 | Mobile các màn hình chính | Header gọn, dock, Sống tiếp không bị che, không tràn ngang |

## 15. Phân công QA bằng nhiều subagent sau khi hoàn tất

Theo yêu cầu của user, sau khi hoàn tất các yêu cầu thì tạo nhiều subagent kiểm tra chất lượng game như UI/UX. Đề xuất chia làn độc lập, mỗi làn nộp bảng pass/fail + screenshot/số đo + lỗi P0–P3, không sửa artifact trong lúc QA:

| Làn | Phạm vi | Checklist chính | Đầu ra |
|---|---|---|---|
| QA-A | Điều hướng, menu/Home/Option, header đồng hồ gọn | QA-NAV, QA-HOME, QA-CLK, SS-01..SS-06 | Báo cáo điều hướng + số đo đồng hồ |
| QA-B | Điện thoại iPhone-like và thông báo | QA-PHN, SS-10..SS-14 | Báo cáo app/thông báo/trả lời nhanh |
| QA-C | Shopping phân loại và chi tiết sản phẩm | QA-SHOP, SS-15..SS-22 | Bảng đếm từng loại 30–60, tỷ lệ ảnh |
| QA-D | Avatar 2D 500+ nam/nữ 0→100+ | QA-AVT, SS-07..SS-09 | Đếm manifest, lưới avatar, nhận xét chất lượng |
| QA-E | Quan hệ quota ngày/tuần, hôn nhân/con cái | QA-REL, SS-23..SS-26 | Luồng cua/hẹn/hôn nhân trọn vẹn |
| QA-F | Responsive, accessibility, hiệu năng, save cũ | QA-RSP, QA-A11Y, QA-PERF, SS-32 | Ma trận viewport, console, tải lạnh |
| QA-G | Đối chiếu yêu cầu tổng thể và hồi quy | full-requirements-audit, R-01..R-08 | Bảng đã đạt/chưa đạt cuối cùng |

Quy tắc phối hợp:

- Các làn QA chạy trên cùng một bản build và cùng bộ save SV-* để kết quả so sánh được.
- Lỗi trùng giữa các làn gộp theo mã test và mức P0–P3, giữ screenshot rõ nhất.
- Không làn nào tuyên bố “hoàn thành” cho tính năng chỉ có UI/nút mà chưa chơi trọn luồng.
- Tổng hợp cuối tách rõ: đã lái UI kiểm chứng / kiểm chứng một phần / chưa đạt và lý do, kèm số lượng thực tế avatar/sản phẩm/storylet/NPC/địa điểm.

## 16. Mẫu báo cáo lỗi

```markdown
### [P0/P1/P2/P3] QA-XXX-00 — Tiêu đề ngắn
- Viewport/save: VP-M1 / SV-25
- Bước tái hiện: 1... 2... 3...
- Mong đợi: ...
- Thực tế: ...
- Bằng chứng: qa-QA-XXX-00-VP-M1-mo-ta.png; console: ...; số đo: ...
- Ảnh hưởng: chặn luồng / khó tìm tính năng / cảm nhận / polish
- Đề xuất sửa: ...
- Kiểm tra lại sau sửa: bước + screenshot cần chụp lại
```

## 17. Điều kiện kết thúc QA và nghiệm thu (exit criteria)

- [ ] Không còn lỗi P0 mở.
- [ ] Lỗi P1 hoặc đã sửa, hoặc được user chấp nhận rõ là giới hạn của vòng này với kế hoạch sửa vòng sau.
- [ ] Đủ screenshot SS-01..SS-32 desktop/mobile theo quy định, đặt tên đúng mã.
- [ ] Có số đo: tải lạnh, phản hồi hub chính, lỗi console, tràn ngang, đếm avatar/sản phẩm từng loại, quota quan hệ reset.
- [ ] Save cũ load/chơi/lưu/reload thành công.
- [ ] Báo cáo tổng thể tách rõ ba nhóm: đã hoàn thành và lái UI kiểm chứng; đã có nhưng kiểm chứng một phần; chưa đạt/giới hạn và lý do.
- [ ] Không tuyên bố avatar >500, Shopping 30–60 mỗi loại, điện thoại đầy đủ app hay quota ngày nếu chưa đếm/lái trực tiếp trong game.
