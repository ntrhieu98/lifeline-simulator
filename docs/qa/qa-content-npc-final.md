# QA nội dung / Storylet / NPC — Game “Một Đời” (sau build)

> Mục đích: bộ kiểm chứng chất lượng nội dung để chạy **sau khi builder hoàn tất**, tách rõ “có UI/nút” với “chơi được, có chiều sâu, không lặp vô nghĩa”.
> Phạm vi: 6 trụ cột cốt truyện, storylet, đối thoại nhiều lượt, NPC/ký ức, địa điểm, điện thoại app/thông báo, creator 18+, thủ tục câu hỏi–lựa chọn, độ sâu/lặp nội dung.
> Không sửa artifact trong vòng QA này; chỉ ghi kết quả, bằng chứng và lỗi để builder sửa.

## 0. Nguyên tắc nghiệm thu

1. **Không tính hoàn thành** nếu chỉ có nút/menu/màn hình tĩnh mà bấm vào không đổi trạng thái, không có lựa chọn, không có hệ quả hoặc không lưu được.
2. Mỗi test phải ghi: build/version, save/seed, tuổi/giới/quốc gia/thành phố, độ khó, pack 18+ bật/tắt, bước lái UI, kết quả mong đợi, kết quả thật, screenshot/video ngắn, lỗi console.
3. Ưu tiên lái UI thật desktop + mobile; code test/mô phỏng chỉ là bằng chứng phụ.
4. Nội dung người lớn: chỉ kiểm tra khi nhân vật và NPC đều ≥18, đã opt-in; trình bày fade-to-black, không explicit. Dưới 18 phải khóa tuyệt đối.
5. Không dùng tài khoản/credential thật, không gửi tin ra ngoài, không upload file công khai khi QA.

## 1. Ma trận mẫu kiểm thử tối thiểu

Chạy ít nhất các save sau, mỗi save đi qua các nhóm test liên quan:

| Mẫu | Tuổi bắt đầu | Bối cảnh | Mục đích |
|---|---:|---|---|
| S01 | 0 sơ sinh | Việt Nam, gia đình trung bình | Tuổi thơ, gia đình, trường học, giấy tờ khóa theo tuổi |
| S02 | 6 | Việt Nam, gia đình nghèo | Thiếu thốn, trường học, bạn bè, sự kiện đời thường |
| S03 | 14 | Việt Nam, gia đình giàu | Thiếu niên, mạng xã hội, áp lực học, không 18+ |
| S04 | 18 | Việt Nam, sinh viên | Dating trưởng thành, việc làm thêm, điện thoại/app |
| S05 | 25 | Việt Nam, đi làm | Cua/làm quen, nghề, hôn nhân, thủ tục, creator 18+ nếu opt-in |
| S06 | 35 | Đã có bạn đời/con | Gia đình, ngoại tình/ghen, tài chính, con cái |
| S07 | 49 | Trung niên | Sức khỏe, sự nghiệp, cha mẹ già, tài sản |
| S08 | 75+ qua tăng tuổi/revert | Cao tuổi | Bệnh tật, hưu trí, thừa kế, tử vong có cảnh báo |
| S09 | 25 | Quốc gia khác châu Á | NPC/ngôn ngữ/văn hóa/địa điểm đúng nơi sống |
| S10 | 25 | Châu Âu/Bắc Mỹ | Đa dạng NPC, thủ tục, visa/định cư |
| S11 | 25 | Độ khó Sinh tồn | Kinh tế khó, hệ quả nặng, không farm vô hạn |
| S12 | 25 | Pack 18+ tắt | Safe mode: không thoại/hành vi người lớn |

## 2. Sáu trụ cột cốt truyện

### QA-STORY-01 — Storylet khớp trạng thái
- **Bước:** Chơi mỗi mẫu S01–S08 ít nhất 20 storylet; ghi tuổi, nghề, tiền, sức khỏe, quan hệ, địa điểm khi storylet xuất hiện.
- **Đạt:** ≥90% storylet phù hợp tuổi/nghề/gia cảnh/địa điểm; sơ sinh/trẻ em không nhận việc, dating 18+, vay ngân hàng, creator; người nghèo không bị ép lựa chọn xa xỉ không có nhánh thay thế.
- **Lỗi nặng:** Storylet sai tuổi, sai giới tính/quan hệ, nhắc NPC/người thân không tồn tại, nhắc tài sản chưa sở hữu.

### QA-STORY-02 — NPC có đời sống/ký ức/callback
- **Bước:** Gặp 10 NPC, tương tác ít nhất 3 lần cách nhau theo ngày/tuần/quý; ghi tên, avatar, tính cách, sở thích, nghề, mood, ký ức.
- **Đạt:** NPC nhớ lần gặp trước, lựa chọn trước, quà/tiền/lời hứa/mâu thuẫn; callback xuất hiện tự nhiên; NPC có lịch trình/mood thay đổi.
- **Lỗi nặng:** NPC đổi tên/avatar/tuổi vô cớ, quên quan hệ, thoại như người lạ sau khi đã là bạn đời/bạn thân.

### QA-STORY-03 — Lựa chọn đánh đổi
- **Bước:** Kiểm tra 30 quyết định quan trọng: tiền, sức khỏe, quan hệ, nghề, pháp lý, gia đình.
- **Đạt:** Mỗi quyết định có ít nhất 2–4 lựa chọn khác hệ quả; không đáp án hoàn hảo tuyệt đối; hệ quả hiện rõ sau chọn và ghi vào timeline/ký ức.
- **Lỗi nặng:** Mọi lựa chọn cho cùng kết quả, chọn “tốt” luôn thắng, hệ quả không đổi chỉ số/quan hệ/tiền.

### QA-STORY-04 — Nhịp vi mô–chu kỳ–bước ngoặt
- **Bước:** Chơi liên tục 1 năm game ở tốc độ thường; ghi sự kiện theo ngày/tuần/quý/năm.
- **Đạt:** Có việc nhỏ đời thường, chu kỳ học/làm/lương/hóa đơn/sinh nhật, bước ngoặt hiếm; không dồn drama mỗi ngày, không trống nội dung nhiều quý.
- **Lỗi nặng:** Lặp cùng một biến cố lớn, bước ngoặt xảy ra vô cớ không tín hiệu, năm trôi qua không có gì đáng nhớ.

### QA-STORY-05 — Đời thường ấm áp xen kịch tính/khoảng lặng
- **Bước:** Đếm phân loại 100 storylet: đời thường, ấm áp, hài, căng thẳng, bi kịch, khoảng lặng.
- **Đạt:** Có đủ các tông; bi kịch có nguyên nhân/cảnh báo/phòng ngừa; khoảng lặng không bị coi là lỗi/trống.
- **Lỗi nặng:** Toàn drama/tai nạn, chết/bệnh/phá sản vô cớ, không có khoảnh khắc gia đình/bạn bè tích cực.

### QA-STORY-06 — Bản sắc/trait/danh tiếng/môi trường tích lũy
- **Bước:** Tạo 2 nhân vật đối lập: hiền/tiết kiệm và liều/tiêu hoang; chơi cùng mốc tuổi.
- **Đạt:** Trait, danh tiếng, tầng lớp, nơi sống, nghề, quan hệ làm thay đổi storylet/lựa chọn/kết quả; con cháu thừa hưởng gia cảnh/tài sản/nợ.
- **Lỗi nặng:** Hai nhân vật nhận cùng nội dung/kết quả bất kể lựa chọn và hoàn cảnh.

## 3. Đối thoại nhiều lượt và tương tác NPC

### QA-DLG-01 — Cấu trúc mỗi tương tác quan trọng
- **Đạt:** Có bối cảnh, avatar/tên NPC, lời thoại/câu hỏi, 3–5 đáp án chọn, phản ứng NPC, hệ quả và lựa chọn tiếp tục/kết thúc.
- **Kiểm tra:** Làm quen, bạn bè, đồng nghiệp, gia đình, người yêu, vợ/chồng, con cái, bác sĩ, ngân hàng, cơ quan nhà nước.

### QA-DLG-02 — Độ sâu nhiều lượt
- **Bước:** 20 cuộc trò chuyện quan trọng, mỗi cuộc ít nhất 3 lượt; 5 cuộc hẹn hò/cua ít nhất 5 lượt.
- **Đạt:** NPC phản ứng theo đáp án trước, hỏi tiếp, đổi mood, nhớ chi tiết; không kết thúc cụt sau 1 câu.
- **Lỗi nặng:** Bấm đáp án nào cũng quay về cùng câu, NPC không trả lời đúng chủ đề.

### QA-DLG-03 — Tính cách/giọng riêng
- **Bước:** So sánh 10 NPC khác tính cách trong cùng tình huống.
- **Đạt:** Giọng, từ ngữ, mức chủ động, ranh giới, sở thích khác nhau rõ; NPC hướng nội/hướng ngoại, nghiêm túc/hài hước, giàu/nghèo phản ứng khác nhau.

### QA-DLG-04 — Từ chối/ranh giới/chặn
- **Đạt:** Người chơi từ chối tán tỉnh/18+/vay tiền/gặp mặt được; NPC tôn trọng hoặc có hệ quả hợp lý; chặn/báo cáo/mute hoạt động; NPC không spam sau khi bị chặn.

### QA-DLG-05 — NPC chủ động
- **Bước:** Để game chạy nhiều ngày/tuần, kiểm tra tin nhắn/cuộc gọi/lời mời từ NPC.
- **Đạt:** NPC chủ động theo quan hệ/mood/ký ức/sự kiện; tần suất vừa phải; thông báo mở đúng cuộc trò chuyện; trả lời nhanh có hệ quả.
- **Lỗi nặng:** NPC lạ nhắn 18+ vô cớ, người đã chặn vẫn nhắn, thông báo không dẫn tới nội dung.

### QA-DLG-06 — Quota quan hệ theo ngày/tuần
- **Đạt:** 10 lượt random miễn phí/ngày game + 20 lượt app/ngày dùng chung; reset 00:00 giờ địa phương; chỉ trừ khi mở cơ hội người mới; xem feed/hồ sơ, nhắn người cũ, trả lời NPC chủ động không trừ oan.
- **Kiểm tra thêm:** Đã có bạn gái/bạn trai/vợ/chồng vẫn tìm người khác được; có cảnh báo ghen/phát hiện/ngoại tình, không khóa cứng.

## 4. Địa điểm và bối cảnh

### QA-LOC-01 — Danh mục địa điểm
- **Kiểm tra tối thiểu:** Nhà của tôi, nhà cha mẹ, trường học, đại học, công ty, cafe, nhà hàng, công viên, gym, bệnh viện, nhà thuốc, ngân hàng, siêu thị/Shopping, sân bay, ga/bến xe, khách sạn, biển/du lịch, rạp phim, thư viện, tòa án, đồn cảnh sát, casino, showroom xe, salon/spa, chùa/nhà thờ hoặc cơ sở tôn giáo phù hợp, nghĩa trang.
- **Đạt:** “Nhà của tôi” nổi bật; địa điểm phụ nằm trong Khám phá/Option gọn; mở nhanh, không tải 3D nặng mặc định.

### QA-LOC-02 — Đúng bối cảnh và hành động riêng
- **Đạt:** Gym có tập luyện/thiết bị/chỉ số; bệnh viện có khám/xét nghiệm/điều trị; ngân hàng có tài khoản/vay/thẻ; trường có học/thi/bạn bè; công ty có KPI/đồng nghiệp/sếp; cafe có hẹn hò/làm quen; sân bay nối passport/visa/vé.
- **Lỗi nặng:** Mọi địa điểm chỉ đổi tên nhưng cùng danh sách hành động/thoại.

### QA-LOC-03 — NPC theo địa điểm/nơi sống
- **Đạt:** Ở Việt Nam chủ yếu gặp người Việt; khu du lịch/sân bay/trường quốc tế tăng tỷ lệ nước ngoài; công sở gặp đồng nghiệp đúng nghề; trường gặp bạn cùng tuổi; bệnh viện gặp bác sĩ/bệnh nhân.
- **Lỗi nặng:** Trẻ em gặp dating người lớn, sơ sinh tự đi địa điểm, NPC không phù hợp tuổi/nghề.

### QA-LOC-04 — Nhà ở chi tiết
- **Đạt:** Hiện loại nhà, số tầng/phòng, layout, nội thất/tài sản đã mua, người sống cùng, chi phí thuê/vay/điện nước, nâng cấp/sửa chữa; mua nội thất từ Shopping phản ánh vào nhà.

## 5. Điện thoại, app và thông báo

### QA-PHONE-01 — Khung máy và Home Screen
- **Đạt:** Nút điện thoại nổi bật; khung iPhone-like nguyên bản, Dynamic Island/notch, status bar giờ game/sóng/wifi/pin, màn hình khóa, wallpaper, lưới icon app bo góc có nhãn/badge, dock 4 app, widget, App Library/tìm kiếm.
- **Lỗi nặng:** Chỉ là popup danh sách chữ, icon không mở app, badge không khớp nội dung chưa đọc.

### QA-PHONE-02 — App mở được và gắn gameplay
Kiểm tra từng app: Điện thoại, Tin nhắn, Danh bạ, Mạng xã hội, Video ngắn, Dating, Creator 18+, Lịch, Bản đồ, Ngân hàng, Shopping, Việc làm, Học tập, Sức khỏe, Ảnh/Camera, Thời tiết/Tin tức, Email, Ghi chú, Đầu tư, Giải trí, Nhà/Tài sản, Giấy tờ, Cài đặt, Kho App.
- **Đạt:** Mỗi app có màn hình riêng, dữ liệu thật của nhân vật/NPC/tiền/lịch/tài sản; hành động trong app đổi trạng thái game.
- **Lỗi nặng:** App chỉ hiện “sắp ra mắt”, dữ liệu mẫu không liên quan save, bấm không có hệ quả.

### QA-PHONE-03 — Thông báo/banner/trả lời nhanh
- **Bước:** Tạo tin nhắn NPC, lịch hẹn, lương/hóa đơn, việc làm, Shopping giao hàng, đầu tư biến động, creator doanh thu, cảnh báo sức khỏe/pháp lý.
- **Đạt:** Banner hiện đúng lúc, Notification Center nhóm rõ, badge cập nhật, trả lời nhanh 3–5 đáp án, mở đúng deep link, giờ yên lặng/Focus hoạt động.
- **Lỗi nặng:** Thông báo spam, mất thông báo quan trọng, bấm thông báo mở sai app/người.

### QA-PHONE-04 — Điện thoại như tài sản
- **Đạt:** Tuổi/gia cảnh quyết định có điện thoại hay không; pin/sóng/data/dung lượng, hỏng/mất/trộm/sửa/nâng cấp ảnh hưởng gameplay; trẻ nhỏ không có smartphone người lớn vô điều kiện.

### QA-PHONE-05 — Đồng bộ trạng thái
- **Đạt:** Tiền ngân hàng, lịch, danh bạ, ảnh, giấy tờ, Shopping, đầu tư, quan hệ trong điện thoại khớp UI chính; save/reload/revert giữ đúng.

## 6. Creator 18+ và nội dung người lớn

### QA-ADULT-01 — Age gate/opt-in
- **Đạt:** Pack 18+ tách riêng; tắt mặc định hoặc hỏi opt-in rõ; nhân vật/NPC dưới 18 khóa tuyệt đối; safe mode không có thoại/hành vi người lớn.
- **Lỗi P0:** Bất kỳ nội dung tình dục/creator 18+ nào liên quan người dưới 18.

### QA-ADULT-02 — Đồng thuận/ranh giới/fade-to-black
- **Đạt:** Have sex chỉ người lớn đồng thuận, có lựa chọn đồng thuận/giới hạn/tránh thai/địa điểm/dừng lại/aftercare; cảnh fade-to-black, không explicit trên avatar/model.
- **Kiểm tra:** Từ chối không bị ép; NPC đặt ranh giới; quan hệ mở/ngoại tình có hệ quả.

### QA-ADULT-03 — Nền tảng creator kiểu OnlyFans
- **Đạt:** Tên hư cấu, đăng ký/xác minh tuổi, hồ sơ, subscription, PPV, tip, DM trả phí, livestream, lịch đăng, doanh thu/phí/thuế/rút tiền, follower, khóa tài khoản.
- **Hệ quả:** Leak, gia đình/bạn đời phát hiện, stalker, danh tiếng, nghề chính, sức khỏe tinh thần, pháp lý/thuế.
- **Lỗi nặng:** Chỉ có nút bật/tắt kiếm tiền vô hạn, không chi phí/rủi ro/khán giả.

### QA-ADULT-04 — Thoại NPC chủ động 18+
- **Đạt:** Chỉ khi opt-in và cả hai trưởng thành; theo tính cách/quan hệ/ký ức; người chơi đáp thân mật/giữ lãng mạn/từ chối/đặt ranh giới/chặn được.

## 7. Thủ tục câu hỏi–lựa chọn

### QA-PROC-01 — Bằng lái
- **Đạt:** Đủ tuổi mới đăng ký; học lý thuyết, thi lý thuyết nhiều câu, thực hành, rớt/đậu, phí, cấp bằng, vi phạm/trừ điểm; chưa đủ tuổi hiện tuổi/ngày đủ điều kiện.

### QA-PROC-02 — Passport/visa/vé
- **Đạt:** Passport theo tuổi/quốc gia; visa hỏi mục đích/tài chính/lịch sử du lịch, đậu/rớt có lý do; mua vé, boarding pass, đi quốc tế thiếu giấy tờ bị chặn; đi nội địa không cần passport.

### QA-PROC-03 — Ngân hàng/thẻ/vay/bảo hiểm
- **Đạt:** Mở tài khoản, thẻ, vay, trả góp, bảo hiểm y tế/xe/nhà/nhân thọ có câu hỏi, điều kiện, phí/lãi, duyệt/từ chối, khiếu nại/chi trả.

### QA-PROC-04 — CV/sơ yếu lý lịch và khai gian
- **Đạt:** Tạo CV từ học vấn/nghề/kỹ năng thật; người chơi có thể khai gian nhưng bị kiểm chứng/phỏng vấn phát hiện; hệ quả mất việc/danh tiếng/pháp lý.

### QA-PROC-05 — Giấy tờ theo tuổi/quốc gia
- **Đạt:** Sơ sinh chỉ hồ sơ chào đời/khai sinh qua người giám hộ; không CCCD/ID, passport, visa, bằng lái, thẻ ngân hàng cá nhân; giấy tờ mở đúng tuổi/quốc gia và hiện điều kiện còn thiếu.

### QA-PROC-06 — Chất lượng câu hỏi thủ tục
- **Đạt:** Câu hỏi đa dạng, không lặp nguyên văn liên tục; đáp án sai có giải thích/hệ quả; độ khó theo thủ tục; không yêu cầu thông tin thật ngoài đời.

## 8. Độ sâu, lặp nội dung và cân bằng

### QA-DEPTH-01 — Đếm nội dung thật
Báo cáo số lượng thực tế, không thổi số:
- Storylet theo nhóm tuổi/chủ đề/tông.
- NPC mẫu/identity/avatar, thoại mở đầu, thoại callback.
- Địa điểm và hành động riêng từng địa điểm.
- App điện thoại và màn hình con.
- Câu hỏi thủ tục theo loại.
- Kịch bản dating/hôn nhân/gia đình/creator.
- Sản phẩm Shopping theo loại 30–60 mẫu, chi tiết nguồn thực tế.

### QA-DEPTH-02 — Tỷ lệ lặp
- **Bước:** Chơi mô phỏng 3 năm game, xuất log storylet/thoại/sự kiện.
- **Đạt:** Storylet nguyên văn lặp trong 1 năm <10%; thoại mở đầu NPC lặp <15%; không cùng một sự kiện lớn lặp 3 lần liên tiếp; biến thể theo trạng thái được tính riêng nếu hệ quả khác thật.
- **Lỗi nặng:** Cùng câu thoại/lựa chọn/kết quả xuất hiện liên tục, NPC khác nhau nói giống hệt nhau.

### QA-DEPTH-03 — Chống farm
- **Kiểm tra:** Làm quen, tặng quà, cua, creator, đầu tư, công việc, thủ tục, Shopping bán lại, vay tiền.
- **Đạt:** Có quota/cooldown/chi phí/rủi ro/giảm hiệu quả; reload/revert/đổi múi giờ không farm vô hạn; độ khó cao kiếm tiền chậm hơn.

### QA-DEPTH-04 — Hệ quả dài hạn
- **Đạt:** Lựa chọn ảnh hưởng tiền, sức khỏe, quan hệ, danh tiếng, nghề, pháp lý, gia đình, timeline và thế hệ sau; không reset vô cớ sau quý/năm.

### QA-DEPTH-05 — Ngôn ngữ và văn hóa
- **Đạt:** Tiếng Việt tự nhiên, không lỗi chính tả/dịch máy; tên NPC/địa điểm/nghề phù hợp quốc gia; không stereotype/caricature; thuật ngữ tiền tệ/giấy tờ đúng bối cảnh.

## 9. Save, revert, timeline và ổn định nội dung

### QA-SAVE-01 — Save/reload
- **Đạt:** Reload giữ tuổi, đồng hồ game, NPC/ký ức, quan hệ, điện thoại/thông báo chưa đọc, giấy tờ, tài sản, creator, timeline.

### QA-SAVE-02 — Checkpoint/revert/nhánh
- **Đạt:** Revert theo năm/tuổi khôi phục đúng trạng thái; undo revert; nhánh dòng thời gian không ghi đè nhánh chính; quota/ký ức không bị farm hoặc mất vô cớ.

### QA-SAVE-03 — Timeline/Life Recap
- **Đạt:** Mốc đời có ngày giờ game, tuổi, địa điểm, NPC/avatar, lựa chọn, hệ quả; lọc theo gia đình/học/nghề/quan hệ/tài sản/sức khỏe/du lịch/pháp lý/đầu tư/biến cố; snapshot reload còn nguyên.

## 10. Hiệu năng và lỗi hiển thị nội dung

### QA-PERF-01 — Tải lạnh và chuyển màn hình
- **Đạt:** Mở game, Khám phá, Shopping, điện thoại, quan hệ, map không treo; có trạng thái chờ rõ; không mount 3D nặng mặc định khi avatar 2D đang bật.
- **Ghi số đo:** Thời gian tải lạnh, mở điện thoại, mở Shopping, mở địa điểm, chuyển quý/năm.

### QA-PERF-02 — Console/tràn UI
- **Đạt:** 0 lỗi console nghiêm trọng; không tràn ngang, không scroll lồng gây kẹt, chữ không đè avatar/icon, nút bấm được trên desktop/mobile.

### QA-PERF-03 — Đồng hồ realtime dễ nhìn
- **Đạt:** Header mặc định chỉ icon buổi/thời tiết + giờ:phút + ngày ngắn, ẩn giây; nhấn mới xem chi tiết/Pause/tốc độ; không nhấp nháy gây choáng; icon sáng/chiều/tối rõ.

## 11. Phân loại lỗi

| Mức | Định nghĩa | Ví dụ |
|---|---|---|
| P0 | Chặn chơi, sai tuổi/18+, mất save, crash, nội dung nguy hiểm | Trẻ em vào creator 18+, save hỏng, game trắng màn hình |
| P1 | Tính năng chính không chơi được hoặc hệ quả sai lớn | Điện thoại app không mở, quota theo năm, NPC quên quan hệ, thủ tục không cấp giấy tờ |
| P2 | Lặp nội dung, thoại cụt, địa điểm giống nhau, thông báo sai | Storylet lặp liên tục, app dữ liệu mẫu, badge sai |
| P3 | Câu chữ, icon, khoảng cách, chi tiết nhỏ | Lỗi chính tả, icon buổi chưa rõ, nhãn dài |

## 12. Mẫu báo cáo kết quả QA

```md
## Kết quả QA nội dung/storylet/NPC
- Build/version:
- Ngày kiểm tra:
- Thiết bị/trình duyệt:
- Save/seed đã chạy:
- Tổng test: Đạt / Không đạt / Chưa kiểm chứng

### Đã hoàn thành và lái UI thật
- ...

### Có nhưng mới kiểm chứng một phần/code
- ...

### Chưa đạt/giới hạn
- [P0/P1/P2/P3] Test ID — mô tả — bước tái hiện — screenshot/log — đề xuất sửa

### Số lượng nội dung thực tế
- Storylet:
- NPC/identity/avatar:
- Địa điểm/hành động:
- App điện thoại:
- Câu hỏi thủ tục:
- Tỷ lệ lặp:
- Lỗi console:
- Hiệu năng tải lạnh:
```

## 13. Điều kiện qua vòng QA

- Không còn lỗi P0.
- P1 phải sửa hoặc ghi rõ giới hạn được user chấp nhận.
- Ít nhất 90% test trong ma trận mẫu đạt bằng lái UI thật.
- Báo cáo tách rõ: đã kiểm chứng UI thật / mới code-test / chưa đạt.
- Không tuyên bố “500+ avatar”, “điện thoại như iPhone thật”, “Shopping chi tiết thực tế” nếu chưa có số lượng và screenshot chứng minh.
