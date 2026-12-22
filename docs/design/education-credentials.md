# Một Đời — Thiết kế giáo dục, bằng cấp & chứng chỉ vào ngành

> Mục đích: biến giáo dục từ “bấm học → tăng chỉ số” thành một vòng đời thật: chọn trường, học theo kỳ, thi cử, học phí, học bổng, vay học tập, NPC thầy cô/bạn học, bằng cấp và chứng chỉ mở cửa nghề — từ mầm non/sơ cấp đến phổ thông, trung cấp/cao đẳng nghề, đại học, thạc sĩ, tiến sĩ và chứng chỉ hành nghề. Tài liệu này là đặc tả triển khai/nghiệm thu, không tự chứng minh tính năng đã có trong game.
>
> Liên kết hệ thống: `career-depth.md` (điều kiện vào nghề, hard gate bằng/chứng chỉ, CV, phỏng vấn), `realistic-economy-class.md` (tầng lớp, học phí, di truyền lợi thế), `difficulty-balance.md` (hệ số độ khó), `point-balance-context.md` (điểm cộng ít theo ngữ cảnh), `npc-contexts-dialogue.md` + `interactive-dialogue-turns.md` (NPC nhiều lượt), `procedures-interactive.md` (thủ tục hỏi–chọn), `life-timeline-realtime.md` (lịch học/thi theo đồng hồ game).

---

## 0. Nguyên tắc cốt lõi

### 0.1. Học là đầu tư dài hạn có đánh đổi, không phải nút tăng điểm

- [ ] Mỗi bậc học tiêu tốn **thời gian game thật** (kỳ học, năm học), tiền (học phí, sách, thiết bị, đi lại, ở trọ), năng lượng/sức khỏe tinh thần và chi phí cơ hội (ít giờ làm thêm, ít hẹn hò, ít chăm gia đình).
- [ ] Bằng cấp **mở cửa** nghề và tăng trần lương/thăng tiến, nhưng không tự cho lương cao nếu thiếu kinh nghiệm, kỹ năng, portfolio và quan hệ (đồng bộ `career-depth.md` mục 4.2).
- [ ] Có nhiều đường lên hợp lệ: trường công tốt, học nghề tay nghề cao, chứng chỉ ngắn hạn, tự học + portfolio, học bổng, du học, học buổi tối/vừa làm vừa học, quay lại học khi đã trưởng thành. Không khóa cứng “không đại học = thua”.
- [ ] Bỏ học, lưu ban, chuyển ngành, học lại, gap year đều là nhánh chơi được có hệ quả, không phải game over.
- [ ] Điểm học tập/kỹ năng cộng **ít theo ngữ cảnh** (thường +0–2, tốt +2–4, bước ngoặt hiếm +5–8), giảm dần khi lặp, có trần ngày/tuần chống farm; hiển thị lý do ngắn gọn.

### 0.2. Đúng tuổi, đúng bối cảnh, đúng quốc gia

- [ ] Tuổi bắt đầu chỉ 0 tuổi sơ sinh hoặc nhập 0–49; giáo dục khóa theo tuổi: sơ sinh/nhũ nhi chưa đi học, mầm non từ khoảng 3 tuổi, tiểu học từ khoảng 6 tuổi (tùy quốc gia), không cho trẻ nhỏ thi chứng chỉ người lớn hay học đại học.
- [ ] Hệ thống giáo dục **theo quốc gia nơi sống**: tên bậc học, tuổi nhập học, số năm phổ thông, kỳ thi chuyển cấp, thang điểm, học phí công/tư, ngôn ngữ giảng dạy và công nhận bằng nước ngoài khác nhau theo nước; đổi nước phải có thủ tục chuyển trường/công nhận tương đương.
- [ ] Giấy tờ học tập theo tuổi: hồ sơ chào đời/khai sinh → hồ sơ mầm non/tiểu học do người giám hộ nộp; học sinh chưa đủ tuổi không tự ký vay học tập, không có thẻ ngân hàng/CCCD nếu chưa đủ tuổi theo luật nước đó.
- [ ] Trường học là **địa điểm có bối cảnh riêng**: lớp học, sân trường, thư viện, phòng lab, căng tin, ký túc xá, phòng giáo viên; không dùng scene chung chung cho mọi bậc.

### 0.3. NPC và cốt truyện 6 trụ cột trong trường học

- [ ] Mỗi trường có NPC bền vững: giáo viên chủ nhiệm, giáo viên bộ môn, hiệu trưởng/phó, cố vấn học tập, bạn cùng lớp, bạn thân, đối thủ học tập, anh/chị khóa trên, nhân viên thư viện/căng tin, phụ huynh NPC (khi nhân vật còn nhỏ) hoặc sinh viên/học viên cùng lớp (khi trưởng thành).
- [ ] NPC trường học có tính cách, mood, lịch, ký ức và callback: thầy cô nhớ bài nộp trễ, bạn học nhớ lần giúp đỡ/bắt nạt, cố vấn nhớ kế hoạch ngành nghề; quan hệ trường học có thể thành bạn đời, đồng nghiệp, mentor, người giới thiệu việc sau này.
- [ ] Storylet trường học khớp trạng thái: điểm số, kỷ luật, tài chính gia đình, sức khỏe, quan hệ bạn bè, áp lực thi cử; lựa chọn có đánh đổi (ôn thi vs đi làm thêm, báo cáo bắt nạt vs giữ hòa khí, chọn ngành cha mẹ muốn vs ngành mình thích).
- [ ] Giới hạn tương tác NPC mỗi ngày áp dụng cả ở trường: không spam nói chuyện với giáo viên để farm điểm; hành động sâu có cooldown ngày/tuần, tốn thời gian/năng lượng.

---

## 1. Lộ trình bậc học

### 1.1. Bảng bậc học chuẩn (mẫu Việt Nam, ánh xạ theo quốc gia)

| Bậc | Tuổi điển hình | Thời lượng | Đầu ra | Ghi chú gameplay |
|---|---|---|---|---|
| Mầm non/mẫu giáo | 3–5 | 1–3 năm | Sẵn sàng vào lớp 1: ngôn ngữ, xã hội, vận động | Người giám hộ chọn trường; học phí theo hộ gia đình; storylet bạn bè, cô giáo, ốm vặt |
| Tiểu học (sơ cấp) | 6–10/11 | 5–6 năm | Biết đọc/viết/tính, thói quen học | Điểm theo môn, nhận xét giáo viên, họp phụ huynh, bắt nạt có tín hiệu |
| THCS (trung học cơ sở) | 11–14/15 | 3–4 năm | Định hướng môn mạnh/yếu | Câu lạc bộ, thi học sinh giỏi, dậy thì, áp lực bạn bè |
| THPT (phổ thông) | 15–17/18 | 3–4 năm | Bằng tốt nghiệp phổ thông | Chọn ban/tổ hợp môn, thi tốt nghiệp, xét tuyển đại học/cao đẳng/nghề |
| Trung cấp nghề / trường nghề | 15+ hoặc sau THCS/THPT | 1–3 năm | Bằng trung cấp + chứng chỉ nghề | Tay nghề thực hành, thực tập doanh nghiệp, ra nghề sớm |
| Cao đẳng | Sau THPT | 2–3 năm | Bằng cao đẳng | Liên thông đại học được; chi phí thấp hơn đại học |
| Đại học (cử nhân/kỹ sư/bác sĩ…) | Sau THPT | 3–6 năm tùy ngành | Bằng cử nhân/kỹ sư/chuyên khoa | Chọn ngành, tín chỉ, GPA, thực tập, luận văn/đồ án, tốt nghiệp |
| Thạc sĩ | Sau cử nhân | 1–2 năm | Bằng thạc sĩ | Điều kiện GPA/ngoại ngữ/kinh nghiệm tùy ngành; luận văn, nghiên cứu |
| Tiến sĩ | Sau thạc sĩ (hoặc cử nhân xuất sắc) | 3–6 năm | Bằng tiến sĩ | Đề tài, hội đồng, bài báo, bảo vệ luận án; mở nghề giảng dạy/nghiên cứu cấp cao |
| Sau tiến sĩ / chuyên khoa sâu | Sau tiến sĩ/chuyên khoa | 1–3 năm | Chứng nhận chuyên sâu | Bệnh viện/viện nghiên cứu/trường đại học; danh tiếng học thuật |
| Học suốt đời | Mọi tuổi trưởng thành | Ngắn hạn | Chứng chỉ/kỹ năng mới | Khóa online, buổi tối, chứng chỉ nghề, ngoại ngữ, lái xe, tin học |

- [ ] Mỗi quốc gia có bảng ánh xạ riêng (tên bậc, tuổi, số năm, thi chuyển cấp, thang điểm); UI hiển thị tên bậc theo nước đang sống kèm tên tương đương quốc tế khi cần.
- [ ] Nhân vật nhập tuổi bắt đầu 0–49: nếu bắt đầu ở tuổi trưởng thành, hồ sơ học vấn khởi tạo theo tầng lớp/gia đình/nghề đã chọn (có thể chưa tốt nghiệp phổ thông, có bằng nghề, cử nhân…) và vẫn học tiếp được; không ép mọi nhân vật 25 tuổi đều có bằng đại học.
- [ ] Học vượt lớp, học chậm/lưu ban, học lại môn, bảo lưu, chuyển trường, chuyển ngành, liên thông, văn bằng 2 đều có thủ tục và hệ quả thời gian/tiền.

### 1.2. Chọn trường

- [ ] Mỗi thành phố có danh sách trường theo bậc: trường công gần nhà, trường công điểm cao/chuyên, trường tư, trường quốc tế, trường nghề, cao đẳng/đại học địa phương, đại học top quốc gia, trường nước ngoài (du học).
- [ ] Mỗi trường có: học phí/năm, chất lượng giảng dạy, cơ sở vật chất, sĩ số, khoảng cách đi lại, ngôn ngữ, thế mạnh môn/ngành, tỷ lệ đậu tốt nghiệp/đại học, học bổng, ký túc xá, danh tiếng, môi trường bạn bè (tầng lớp), rủi ro (bắt nạt, áp lực, xa nhà).
- [ ] Tuyển sinh theo bậc: mầm non/tiểu học xét hộ khẩu/khu vực + hồ sơ người giám hộ; trường chuyên/chất lượng cao thi tuyển; đại học xét điểm thi/học bạ/phỏng vấn/portfolio tùy ngành; thạc sĩ/tiến sĩ xét hồ sơ + đề cương + thư giới thiệu.
- [ ] Trường tốt cho lợi thế thật (XP học tập, bạn bè chất lượng, giới thiệu, học bổng) nhưng tốn tiền/áp lực; trường yếu rẻ/gần nhà nhưng ít thiết bị, giáo viên quá tải — đúng tinh thần di truyền tầng lớp, không khóa cứng số phận.
- [ ] Ảnh/render 2D riêng cho từng loại trường (mầm non, tiểu học, THPT, trường nghề, đại học, thư viện, lab) đạt cảm giác 80–90% thật, không icon chung.

### 1.3. Năm học, kỳ học và lịch realtime

- [ ] Năm học chia kỳ (2–3 kỳ tùy nước), có lịch khai giảng, kiểm tra giữa kỳ, thi cuối kỳ, nghỉ lễ/tết/hè, họp phụ huynh, đăng ký môn/tín chỉ, hạn nộp học phí/học bổng.
- [ ] Đồng hồ game chạy realtime: giờ học chiếm khung giờ ban ngày; hành động học/ôn thi/làm bài tập tốn giờ game; thi quan trọng tự pause để người chơi chọn; tab ẩn tự pause theo chuẩn đồng hồ.
- [ ] Tăng tuổi không tự động qua lớp: phải đủ điều kiện điểm/chuyên cần/kỷ luật mới lên lớp/tốt nghiệp; trượt thì học lại/lưu ban/thi lại theo quy chế.
- [ ] Nghỉ học vì ốm, gia đình có việc, đi làm, mang thai, nghĩa vụ quân sự (tùy nước), tù giam… có thủ tục bảo lưu/quay lại, không mất trắng hồ sơ.

---

## 2. Học tập, điểm số và thi cử

### 2.1. Môn học và kỹ năng nền

- [ ] Phổ thông có môn lõi theo nước: ngôn ngữ mẹ đẻ/văn, toán, ngoại ngữ, khoa học, lịch sử/địa lý, tin học, thể dục, nghệ thuật/âm nhạc, giáo dục công dân/kỹ năng sống; mỗi môn có điểm, giáo viên, bài tập, kiểm tra.
- [ ] Đại học/cao đẳng/nghề học theo **tín chỉ/mô-đun**: môn đại cương, môn cơ sở ngành, môn chuyên ngành, thực hành/lab, thực tập, đồ án/luận văn; môn tiên quyết khóa môn sau nếu chưa đạt.
- [ ] Kỹ năng nền tích lũy chậm: đọc hiểu, viết, toán/logic, ngoại ngữ, tin học, thuyết trình, làm việc nhóm, kỷ luật tự học; dùng cho thi cử, phỏng vấn việc và storylet đời sống.
- [ ] Học thêm/gia sư/khóa online tăng hiệu quả nhưng tốn tiền/thời gian; tự học ở thư viện rẻ nhưng cần kỷ luật; học nhóm với bạn NPC vừa tăng điểm vừa tăng quan hệ (ít, theo ngữ cảnh).

### 2.2. Thi cử tương tác hỏi–chọn

- [ ] Mọi kỳ thi quan trọng là **chuỗi câu hỏi–lựa chọn nhiều lượt**: kiểm tra miệng, kiểm tra 15 phút/1 tiết, thi giữa/cuối kỳ, thi chuyển cấp, thi tốt nghiệp, thi đại học, thi chứng chỉ, bảo vệ đồ án/luận văn/luận án.
- [ ] Câu hỏi theo môn/ngành và độ khó thật: toán/logic, đọc hiểu, kiến thức ngành, tình huống nghề, đạo đức nghề; đáp án nhiễu hợp lý; thời gian làm bài theo đồng hồ game, hết giờ tự nộp.
- [ ] Điểm thi = kiến thức nền + ôn tập gần đây + trạng thái (ngủ, stress, sức khỏe, tâm lý phòng thi) + độ khó trường/đề + yếu tố may rủi có tín hiệu; không random vô cớ làm trượt oan khi đã chuẩn bị kỹ.
- [ ] Gian lận thi cử (quay cóp, dùng điện thoại, nhờ thi hộ, mua đề) là lựa chọn có rủi ro bị bắt, kỷ luật, hủy kết quả, mất học bổng, ghi hồ sơ; NPC giám thị/bạn học có thể phát hiện theo ngữ cảnh.
- [ ] Kết quả thi hiện chi tiết: điểm từng môn, xếp loại, nhận xét giáo viên, so với mặt bằng lớp, điều kiện lên lớp/học bổng/xét tuyển; trượt có đường thi lại/học lại/phúc khảo.

### 2.3. Xếp loại, GPA và hồ sơ học tập

- [ ] Hồ sơ học tập bền vững: trường đã học, năm học, điểm từng kỳ, GPA/tổng kết, xếp loại (giỏi/khá/trung bình… theo nước), chuyên cần, kỷ luật/khen thưởng, câu lạc bộ, giải thưởng, học bổng, bằng cấp đã nhận.
- [ ] GPA ảnh hưởng học bổng, xét tuyển thạc sĩ/tiến sĩ, thực tập tốt, việc đầu tiên và thư giới thiệu; nhưng kinh nghiệm/portfolio có thể bù dần theo năm làm việc.
- [ ] Học bạ/bảng điểm xem được trong Hồ sơ/Giấy tờ và trên điện thoại (app trường học); phụ huynh NPC xem điểm khi nhân vật còn nhỏ và phản ứng theo tính cách/tầng lớp.

---

## 3. Ngành học và bằng cấp vào ngành

### 3.1. Nhóm ngành đào tạo

- [ ] Tối thiểu các nhóm ngành: Y/dược/điều dưỡng, Luật, Kinh tế/tài chính/kế toán, Công nghệ thông tin/khoa học dữ liệu/AI, Kỹ thuật/xây dựng/điện/cơ khí, Sư phạm, Ngôn ngữ/truyền thông/báo chí, Nghệ thuật/thiết kế/âm nhạc/điện ảnh/sân khấu, Nông nghiệp/thú y/môi trường, Du lịch/khách sạn/ẩm thực, Thể thao, Quân sự/công an/hàng không/hàng hải, Tâm lý/xã hội, Khoa học tự nhiên, Quản trị/khởi nghiệp.
- [ ] Mỗi ngành có: bậc đào tạo khả dụng (nghề/cao đẳng/đại học/thạc sĩ/tiến sĩ), môn tiên quyết, thời lượng, học phí điển hình, độ khó, tỷ lệ có việc, dải lương khởi điểm, nghề mở khóa, chứng chỉ hành nghề cần thêm, rủi ro nghề nghiệp.
- [ ] Chọn ngành là quyết định bước ngoặt có tư vấn NPC: cố vấn học tập, cha mẹ, bạn bè, người trong ngành; hiển thị thị trường việc làm, chi phí, thời gian hoàn vốn ước tính — không đáp án hoàn hảo, có đánh đổi đam mê/thu nhập/áp lực gia đình.
- [ ] Chuyển ngành mất một phần tín chỉ/thời gian/tiền; học văn bằng 2, học liên thông, học thạc sĩ trái ngành (bổ sung kiến thức) đều được.

### 3.2. Bằng cấp là giấy tờ thật trong game

- [ ] Mỗi bằng có: loại bằng, ngành, trường cấp, ngày cấp, xếp loại/GPA, số hiệu, quốc gia cấp, tình trạng (hợp lệ/đình chỉ/thu hồi nếu gian lận), bản sao/công chứng, dịch thuật/công nhận nước ngoài khi đi làm/du học nước khác.
- [ ] Bằng hiển thị trong Hồ sơ/Giấy tờ, đính kèm CV tự sinh; khai gian bằng trong CV tạo rủi ro bị kiểm chứng khi tuyển dụng (đồng bộ `career-depth.md`).
- [ ] Mất bằng, xin cấp lại, xác minh văn bằng với nhà trường/cơ quan là thủ tục hỏi–chọn tốn thời gian/phí.
- [ ] Bằng giả/mua bằng là nhánh mặt tối: rẻ/nhanh nhưng rủi ro bị phát hiện, mất việc, truy tố, mất danh tiếng; NPC môi giới có thể lừa đảo.

---

## 4. Chứng chỉ và giấy phép hành nghề

### 4.1. Danh mục chứng chỉ tối thiểu

| Nhóm | Ví dụ chứng chỉ/giấy phép | Điều kiện điển hình | Hạn/gia hạn |
|---|---|---|---|
| Ngoại ngữ | IELTS/TOEFL/TOPIK/JLPT/HSK hoặc tên tương đương theo nước | Thi 4 kỹ năng, lệ phí, lịch thi | 2 năm, thi lại |
| Tin học/công nghệ | Tin học văn phòng, lập trình, cloud, bảo mật, dữ liệu/AI | Khóa học hoặc tự học + thi | 1–3 năm, cập nhật |
| Y tế | Chứng chỉ hành nghề khám chữa bệnh, điều dưỡng, dược | Bằng chuyên ngành + thực tập lâm sàng + thi đạo đức | Gia hạn + đào tạo liên tục |
| Pháp lý | Chứng chỉ hành nghề luật sư, công chứng | Bằng luật + kỳ thi nghề + tập sự | Gia hạn, kỷ luật nghề |
| Tài chính/kế toán | Kế toán, kiểm toán, tư vấn đầu tư, bảo hiểm | Bằng/kinh nghiệm + thi tuân thủ | Gia hạn hằng năm |
| Giáo dục | Chứng chỉ giảng dạy/sư phạm, dạy ngoại ngữ | Bằng chuyên ngành + thực tập dạy | Gia hạn theo nước |
| Kỹ thuật/xây dựng | Giám sát thi công, điện, an toàn lao động, vận hành máy | Bằng nghề/đại học + kinh nghiệm + thi an toàn | 3–5 năm |
| Vận tải | Bằng lái xe các hạng, lái tàu/thuyền, phi công, điều độ | Tuổi tối thiểu + sức khỏe + thi lý thuyết/thực hành | Theo luật nước, khám sức khỏe định kỳ |
| Dịch vụ/ẩm thực | An toàn thực phẩm, đầu bếp, pha chế, làm đẹp | Khóa ngắn + thi thực hành | 1–3 năm |
| Thể thao/nghệ thuật | Huấn luyện viên, trọng tài, chứng chỉ biểu diễn | Thành tích + khóa đào tạo | Gia hạn theo liên đoàn |
| An ninh/quân sự | Giấy phép bảo vệ, vũ khí (nơi hợp pháp), PCCC | Lý lịch + huấn luyện + sức khỏe | Gia hạn, thu hồi khi vi phạm |
| Kinh doanh | Đăng ký kinh doanh, chứng chỉ môi giới bất động sản, đại lý | Thủ tục + thi kiến thức | Gia hạn/kê khai |

- [ ] Mỗi chứng chỉ có: nơi đào tạo/thi, lệ phí, lịch thi, điểm đậu, số lần thi lại, thời gian chờ thi lại, hạn hiệu lực, điều kiện gia hạn/đào tạo liên tục, khả năng đình chỉ/thu hồi.
- [ ] Thi chứng chỉ là chuỗi câu hỏi–chọn theo ngành, có ôn luyện, thi thử, tài liệu, lớp luyện thi NPC; trượt có phản hồi yếu ở phần nào.
- [ ] Chứng chỉ hết hạn làm mất điều kiện hành nghề/apply việc cho đến khi gia hạn; hệ thống nhắc hạn qua điện thoại/lịch.
- [ ] Tên chứng chỉ thật chỉ dùng khi đúng ngữ cảnh quốc gia; nơi không chắc dùng tên mô tả chung, không tự bịa tổ chức cấp chứng chỉ.

### 4.2. Cổng vào ngành (hard gate và soft gate)

- [ ] Nghề nguy hiểm/y tế/pháp lý/tài chính/hàng không/an ninh/lái xe thương mại: thiếu bằng/chứng chỉ/giấy phép bắt buộc là **hard gate**, không qua vòng CV dù điểm khác cao.
- [ ] Nghề sáng tạo/kinh doanh/freelance: bằng cấp là **soft gate** — portfolio, kinh nghiệm, danh tiếng bù được; nhưng có bằng/trường tốt tăng điểm hồ sơ và trần thăng tiến ban đầu.
- [ ] UI Tìm việc hiển thị rõ: “Thiếu: chứng chỉ X (thi tại Y, lệ phí Z, lịch thi gần nhất…)” kèm nút đi học/thi, thay vì chỉ khóa mờ.
- [ ] Thăng chức cấp cao có thể yêu cầu thạc sĩ/chứng chỉ quản lý/kinh nghiệm quản lý; nhân viên NPC cấp dưới cũng có bằng/chứng chỉ theo level.

---

## 5. Học phí, học bổng, vay học tập và tài chính giáo dục

### 5.1. Chi phí học tập đầy đủ

- [ ] Chi phí theo kỳ/năm: học phí, lệ phí thi/tuyển sinh, sách/giáo trình, thiết bị (laptop, dụng cụ nghề, nhạc cụ, máy ảnh), đồng phục, ăn ở/ký túc xá, đi lại, bảo hiểm y tế học sinh/sinh viên, câu lạc bộ, học thêm.
- [ ] Học phí trường công thấp nhưng cạnh tranh đầu vào; trường tư/quốc tế cao gấp nhiều lần; đại học top/du học đắt nhất; học nghề/cao đẳng rẻ hơn và ra nghề sớm — hiển thị tổng chi phí toàn khóa và chi phí cơ hội trước khi chọn.
- [ ] Nộp học phí theo hạn kỳ; chậm nộp bị nhắc, phạt, khóa đăng ký môn/thi, đình chỉ học; gia đình nghèo có chính sách miễn/giảm, hỗ trợ xã hội tùy nước.
- [ ] Khi nhân vật còn nhỏ, chi phí do hộ gia đình chi trả theo tầng lớp; cha mẹ NPC có thể vay, cắt chi tiêu, cho con học trường rẻ hơn hoặc bắt con đi làm sớm — storylet có tín hiệu, không vô cớ.

### 5.2. Học bổng và hỗ trợ

- [ ] Loại học bổng: học bổng thành tích (GPA/giải thưởng), học bổng vượt khó (thu nhập hộ thấp), học bổng ngành thiếu nhân lực, học bổng thể thao/nghệ thuật, học bổng du học/toàn phần, trợ cấp nghiên cứu thạc sĩ/tiến sĩ, miễn giảm học phí chính sách.
- [ ] Hồ sơ học bổng là thủ tục hỏi–chọn: bảng điểm, bài luận, thư giới thiệu NPC, phỏng vấn, chứng minh thu nhập; cạnh tranh với NPC ứng viên, kết quả có phản hồi.
- [ ] Duy trì học bổng cần GPA/chuyên cần/kỷ luật; rớt điều kiện thì mất học bổng kỳ sau, có cảnh báo trước.
- [ ] Học bổng không xóa hết khó khăn: vẫn còn chi phí sinh hoạt, đi lại, thiết bị; học bổng toàn phần hiếm và cạnh tranh cao, nhất là ở độ khó Khó/Sinh tồn.

### 5.3. Vay học tập và nợ giáo dục

- [ ] Vay học tập qua ngân hàng/chính sách: hạn mức theo học phí, lãi suất, thời gian ân hạn khi còn học, lịch trả sau tốt nghiệp, điều kiện thu nhập/bảo lãnh của gia đình, bảo hiểm khoản vay.
- [ ] UI vay hiển thị **tổng tiền phải trả**, khoản trả mỗi tháng sau tốt nghiệp và so với lương khởi điểm dự kiến của ngành; cảnh báo vay vượt khả năng trả.
- [ ] Nợ học tập theo nhân vật nhiều năm, ảnh hưởng tín dụng, vay mua nhà/xe, quyết định hôn nhân/con cái; trả sớm được, cơ cấu nợ khi thất nghiệp/bệnh có thủ tục.
- [ ] Vay nóng/tín dụng đen để đóng học phí là nhánh rủi ro cao có tín hiệu lừa đảo/đòi nợ; không khuyến khích, hệ quả thật.
- [ ] Độ khó và tầng lớp tác động lãi suất/hạn mức/học bổng theo `difficulty-balance.md` và `realistic-economy-class.md`; kiếm tiền chậm, không “học xong giàu ngay”.

### 5.4. Vừa học vừa làm

- [ ] Việc bán thời gian cho học sinh/sinh viên đúng tuổi luật lao động: gia sư, phục vụ, bán hàng, thực tập, trợ giảng/trợ nghiên cứu, freelance, creator; lương theo giờ, ca làm trùng lịch học/thi gây đánh đổi điểm số/sức khỏe.
- [ ] Thực tập đúng ngành cho kinh nghiệm/portfolio/thư giới thiệu và cơ hội việc chính thức; thực tập không lương/bóc lột có storylet lựa chọn.
- [ ] Thu nhập khi đi học kê khai thuế/bảo hiểm theo quy định nước và loại hợp đồng (giao diện với hệ lương/thuế/BHXH/BHYT của nghề nghiệp).

---

## 6. NPC trường học và đời sống học đường

### 6.1. Vai NPC tối thiểu

- [ ] Giáo viên chủ nhiệm/cố vấn: điểm danh, nhận xét, họp phụ huynh, định hướng ngành, thư giới thiệu, kỷ luật, hỗ trợ khi gia đình khó khăn.
- [ ] Giáo viên bộ môn/giảng viên: dạy, chấm bài, office hours, đề tài nghiên cứu, khó/dễ tính theo tính cách; quan hệ tốt mở cơ hội học bổng/thực tập.
- [ ] Bạn cùng lớp/khóa: học nhóm, câu lạc bộ, thi đua, bạn thân, crush/hẹn hò đúng tuổi (nội dung lãng mạn chỉ phù hợp tuổi; 18+ chỉ khi cả hai trưởng thành và opt-in), bắt nạt, tẩy chay, hòa giải.
- [ ] Hiệu trưởng/trưởng khoa, nhân viên hành chính/thư viện/căng tin/bảo vệ/y tế học đường: thủ tục, kỷ luật, hỗ trợ, storylet đời thường.
- [ ] Phụ huynh NPC (khi nhân vật nhỏ) và bạn đời/con cái (khi học trưởng thành): kỳ vọng, hỗ trợ tài chính, áp lực chọn ngành, chăm con khi học thạc sĩ/tiến sĩ.
- [ ] Cựu học sinh/mentor ngành: chia sẻ nghề, giới thiệu thực tập/việc, callback nhiều năm sau.

### 6.2. Tương tác và giới hạn ngày

- [ ] Mỗi hành động trường học quan trọng có bối cảnh + câu hỏi/lời thoại + đáp án chọn; NPC phản ứng nhiều lượt theo tính cách, mood, quan hệ, ký ức.
- [ ] Giới hạn tương tác sâu mỗi ngày/từng NPC, năng lượng xã hội, lịch NPC (giáo viên bận họp, bạn học ôn thi); spam bị giảm hiệu quả, tăng khó chịu, cooldown.
- [ ] Điểm quan hệ trường học cộng ít theo ngữ cảnh (+0–2 thường, +2–4 tốt, +5–8 bước ngoặt), trần ngày/tuần, chống farm reload/revert bằng ledger/seed ổn định.
- [ ] Bắt nạt, quấy rối, phân biệt đối xử trong trường có tín hiệu báo trước, đường báo cáo giáo viên/cố vấn, hệ quả kỷ luật và hỗ trợ tâm lý; không biến thành trò đùa vô hại.

### 6.3. Câu lạc bộ, ngoại khóa và thành tích

- [ ] Câu lạc bộ: thể thao, âm nhạc, mỹ thuật, lập trình/robot, debate, tình nguyện, báo trường, khởi nghiệp, ngoại ngữ; sinh hoạt tốn thời gian, tăng kỹ năng/quan hệ/danh tiếng ít theo ngữ cảnh.
- [ ] Thi học sinh giỏi, olympic môn, nghiên cứu khoa học, thi nghề, giải thể thao/nghệ thuật: đăng ký, ôn luyện, thi đấu nhiều lượt, giải thưởng vào hồ sơ/học bổng/CV.
- [ ] Kỷ luật: đi trễ, trốn học, gian lận, đánh nhau, vi phạm nội quy → nhắc nhở, hạ hạnh kiểm, đình chỉ, buộc thôi học tùy mức; có đường sửa sai, khiếu nại, chuyển trường.

---

## 7. Du học và công nhận bằng quốc tế

- [ ] Du học cần: thư mời nhập học, chứng chỉ ngoại ngữ, chứng minh tài chính/học bổng, passport, visa du học (thủ tục hỏi–chọn, đậu/rớt có lý do), bảo hiểm, nhà ở/ký túc xá, vé máy bay.
- [ ] Học ở nước ngoài đổi ngôn ngữ giảng dạy, chi phí sinh hoạt, múi giờ/đồng hồ, bạn bè đa quốc gia, được làm thêm theo luật visa; vi phạm visa (bỏ học, làm quá giờ) có hệ quả trục xuất/cấm nhập cảnh.
- [ ] Bằng nước ngoài về nước làm việc cần công nhận tương đương/dịch thuật; một số ngành y/luật/giáo dục phải thi bổ sung chứng chỉ hành nghề địa phương.
- [ ] Trao đổi sinh viên ngắn hạn, học hè, hội thảo quốc tế là bước đệm rẻ hơn du học toàn phần.

---

## 8. Giao diện và tích hợp hệ thống

### 8.1. Hub Giáo dục

- [ ] Menu gọn: Giáo dục nằm trong mục chính hoặc Thêm/Option theo chuẩn menu 5–6 mục; hub gồm **Trường của tôi**, **Điểm & lịch thi**, **Chọn trường/ngành**, **Học bổng & vay**, **Bằng & chứng chỉ**, **Bạn học/thầy cô**.
- [ ] Màn hình trường hiển thị scene 2D đúng bối cảnh, lịch hôm nay, môn sắp học/thi, hạn nộp, học phí đến hạn, NPC có thể gặp; desktop/mobile không tràn ngang, không scroll lồng.
- [ ] Điện thoại có app trường học: thời khóa biểu, điểm, thông báo nghỉ học/hạn nộp, nhắn tin bạn học/giáo viên (giới hạn ngày), học bổng, lịch thi chứng chỉ; badge thông báo thật.
- [ ] Header đồng hồ gọn (icon buổi + giờ:phút + ngày ngắn, ẩn giây) vẫn áp dụng; lịch thi/hạn nộp hiện trong popover chi tiết và lịch game.

### 8.2. Tích hợp bắt buộc

- [ ] **Nghề nghiệp:** bằng/chứng chỉ là hard/soft gate apply việc, thăng chức, lương khởi điểm; CV tự sinh từ hồ sơ học tập thật.
- [ ] **Kinh tế/tầng lớp:** học phí, học bổng, vay, trường tốt/xấu theo tầng lớp gia đình; học vấn là đường di động xã hội chậm nhưng thật.
- [ ] **Quan hệ/gia đình:** bạn học thành bạn đời/đồng nghiệp; cha mẹ đầu tư học cho con; nhân vật trưởng thành quyết định trường cho con cái theo thu nhập.
- [ ] **Giấy tờ/visa:** hồ sơ nhập học, bằng cấp, chứng chỉ ngoại ngữ, visa du học, công nhận văn bằng.
- [ ] **Shopping/tài sản:** laptop, sách, dụng cụ học/nghề, xe đi học có công dụng thật và hao mòn; tặng quà bạn học/thầy cô tăng thân mật ít theo ngữ cảnh.
- [ ] **Save/revert/nhánh:** điểm, học bổng, vay, kỷ luật, bằng cấp lưu bền vững; revert không farm lại kết quả thi/học bổng (seed deterministic theo kỳ thi/hồ sơ).
- [ ] **Lịch sử đời/Life Recap:** mốc nhập học, tốt nghiệp, học bổng, bằng cấp, chứng chỉ vào timeline và recap snapshot.

---

## 9. Cân bằng và chống farm

- [ ] XP học tập giảm dần theo cấp và chất lượng trường/khóa; học lại môn đã giỏi cho rất ít điểm; trần ngày/tuần cho học/ôn thi/quan hệ trường học.
- [ ] Thi lại có lệ phí, thời gian chờ, giới hạn số lần trong kỳ; reload/revert không đổi kết quả cùng một kỳ thi/hồ sơ học bổng.
- [ ] Mua điểm, thi hộ, bằng giả, đạo văn luận văn: rủi ro phát hiện tăng theo danh tiếng trường/ngành; bị phát hiện mất bằng/học bổng/việc, ghi hồ sơ kỷ luật.
- [ ] Học nhiều bằng cùng lúc bị giới hạn thời gian/năng lượng/sức khỏe; burnout học tập có tín hiệu (mất ngủ, stress, điểm giảm) trước khi sụp đổ.
- [ ] Độ khó Dễ/Thường/Khó/Sinh tồn tác động học phí, cạnh tranh học bổng/trường tốt, lãi vay, áp lực thi cử theo hệ số đã chốt; Sinh tồn vẫn có đường học nghề/học bổng vượt khó, không tuyệt vọng vô cớ.

---

## 10. Thứ tự triển khai gợi ý

1. **Đợt 1 — Lõi phổ thông + nghề/cao đẳng/đại học:** bậc học theo tuổi/quốc gia, chọn trường, năm học/kỳ, môn học, thi hỏi–chọn, điểm/GPA, học phí, tốt nghiệp, bằng vào CV, hard gate nghề.
2. **Đợt 2 — Tài chính + NPC sâu:** học bổng, vay học tập, vừa học vừa làm/thực tập, NPC thầy cô/bạn học nhiều lượt, câu lạc bộ, kỷ luật/bắt nạt, app trường học trên điện thoại.
3. **Đợt 3 — Sau đại học + chứng chỉ + du học:** thạc sĩ/tiến sĩ, chứng chỉ hành nghề/gia hạn, du học/visa/công nhận bằng, bằng giả/mặt tối, cựu học sinh/mentor callback dài hạn.

---

## 11. Acceptance tests

### Lộ trình và tuổi (EDU-01..12)

- [ ] **EDU-01:** Nhân vật 0 tuổi không có trường/môn/điểm; UI ghi chưa đến tuổi đi học, chỉ có hồ sơ chào đời/khai sinh qua người giám hộ.
- [ ] **EDU-02:** Đến tuổi mầm non/tiểu học theo quốc gia, người giám hộ chọn trường được; trường hiển thị học phí, khoảng cách, chất lượng và scene đúng bối cảnh.
- [ ] **EDU-03:** Trẻ chưa đủ tuổi không đăng ký được đại học/chứng chỉ người lớn/vay học tập; UI hiện tuổi/ngày đủ điều kiện.
- [ ] **EDU-04:** Lên lớp chỉ khi đủ điểm/chuyên cần; trượt có thi lại/học lại/lưu ban, không tự qua lớp khi tăng tuổi.
- [ ] **EDU-05:** Tốt nghiệp THPT cấp bằng thật vào Hồ sơ/CV; chưa tốt nghiệp bị khóa ngành/đại học yêu cầu bằng phổ thông, nhưng học nghề/trung cấp khả dụng theo điều kiện.
- [ ] **EDU-06:** Học trung cấp nghề/cao đẳng ra nghề sớm, liên thông đại học được và mất thời gian/tín chỉ theo quy chế.
- [ ] **EDU-07:** Đại học học theo tín chỉ, môn tiên quyết khóa môn sau; GPA, thực tập, đồ án/luận văn quyết định tốt nghiệp và xếp loại.
- [ ] **EDU-08:** Thạc sĩ yêu cầu cử nhân + điều kiện GPA/ngoại ngữ/kinh nghiệm tùy ngành; tiến sĩ yêu cầu đề tài, hội đồng, bảo vệ luận án nhiều lượt.
- [ ] **EDU-09:** Nhân vật bắt đầu tuổi trưởng thành có hồ sơ học vấn khởi tạo đa dạng theo tầng lớp/nghề và học tiếp được ở mọi bậc còn thiếu.
- [ ] **EDU-10:** Chuyển trường/chuyển ngành/bảo lưu/quay lại học có thủ tục, mất thời gian/tiền/tín chỉ hợp lý, hồ sơ cũ không mất.
- [ ] **EDU-11:** Đổi quốc gia sống đổi tên bậc học, thang điểm, tuổi nhập học và yêu cầu công nhận tương đương khi chuyển trường.
- [ ] **EDU-12:** Học vượt lớp/học chậm theo năng lực và điều kiện trường; không vượt vô hạn bằng farm điểm.

### Thi cử và điểm số (EDU-13..22)

- [ ] **EDU-13:** Thi giữa/cuối kỳ, chuyển cấp, tốt nghiệp, đại học, chứng chỉ đều là chuỗi câu hỏi–chọn nhiều lượt theo môn/ngành, có thời gian làm bài theo đồng hồ game.
- [ ] **EDU-14:** Điểm thi phản ánh kiến thức, ôn tập, ngủ/stress/sức khỏe và độ khó đề; chuẩn bị kỹ không trượt vô cớ, không học thì điểm thấp có lý do.
- [ ] **EDU-15:** Kết quả thi hiện điểm từng môn, xếp loại, nhận xét giáo viên, điều kiện lên lớp/học bổng/xét tuyển và đường phúc khảo/thi lại.
- [ ] **EDU-16:** Gian lận thi cử có rủi ro bị bắt theo giám thị/bối cảnh; bị bắt hủy kết quả, kỷ luật, mất học bổng, ghi hồ sơ.
- [ ] **EDU-17:** Điểm học tập/kỹ năng cộng ít theo ngữ cảnh (+0–2/+2–4/+5–8), lặp giảm dần, trần ngày/tuần, hiện lý do cộng/trừ.
- [ ] **EDU-18:** Học thêm/gia sư/học nhóm/thư viện khác nhau về chi phí, hiệu quả, thời gian và quan hệ; không cách nào farm vô hạn.
- [ ] **EDU-19:** GPA/học bạ lưu bền vững, xem trong Hồ sơ và app điện thoại; phụ huynh NPC phản ứng khi nhân vật còn nhỏ.
- [ ] **EDU-20:** Thi lại có lệ phí, thời gian chờ, giới hạn lần; reload/revert không đổi kết quả cùng kỳ thi.
- [ ] **EDU-21:** Burnout học tập có tín hiệu trước (mất ngủ, stress, điểm giảm) và đường hồi phục (nghỉ, giảm môn, cố vấn, tâm lý học đường).
- [ ] **EDU-22:** Câu lạc bộ/giải thưởng/nghiên cứu vào hồ sơ, tăng học bổng/CV ít theo ngữ cảnh, tốn thời gian thật.

### Ngành, bằng và chứng chỉ vào nghề (EDU-23..34)

- [ ] **EDU-23:** Tối thiểu 15 nhóm ngành đào tạo, mỗi ngành có bậc khả dụng, môn tiên quyết, thời lượng, học phí, nghề mở khóa và chứng chỉ cần thêm.
- [ ] **EDU-24:** Chọn ngành có tư vấn NPC và thông tin thị trường/chi phí/hoàn vốn; cha mẹ/bạn bè tác động nhưng người chơi quyết định, có đánh đổi.
- [ ] **EDU-25:** Mỗi bằng có ngành, trường, ngày cấp, xếp loại, số hiệu, quốc gia, tình trạng; đính kèm CV tự sinh, khai gian bị kiểm chứng.
- [ ] **EDU-26:** Mất bằng xin cấp lại, xác minh văn bằng, dịch thuật/công nhận nước ngoài là thủ tục hỏi–chọn tốn thời gian/phí.
- [ ] **EDU-27:** Bằng giả/mua bằng/đạo văn có rủi ro phát hiện, mất bằng/việc/danh tiếng; NPC môi giới có thể lừa đảo.
- [ ] **EDU-28:** Danh mục chứng chỉ phủ ngoại ngữ, tin học/công nghệ, y tế, pháp lý, tài chính, giáo dục, kỹ thuật, vận tải, dịch vụ, thể thao/nghệ thuật, an ninh, kinh doanh.
- [ ] **EDU-29:** Mỗi chứng chỉ có nơi thi, lệ phí, lịch thi, điểm đậu, thi lại, hạn hiệu lực, gia hạn/đào tạo liên tục, đình chỉ/thu hồi.
- [ ] **EDU-30:** Thi chứng chỉ là chuỗi câu hỏi ngành, có ôn luyện/thi thử/lớp luyện NPC; trượt có phản hồi phần yếu.
- [ ] **EDU-31:** Chứng chỉ hết hạn khóa hành nghề/apply việc liên quan và có nhắc hạn; gia hạn xong mở lại.
- [ ] **EDU-32:** Nghề y/luật/tài chính/hàng không/an ninh/lái xe thương mại thiếu bằng/chứng chỉ là hard gate không qua CV; UI chỉ rõ thiếu gì, thi ở đâu, lệ phí/lịch thi.
- [ ] **EDU-33:** Nghề sáng tạo/freelance bằng cấp là soft gate, portfolio/kinh nghiệm bù được; có bằng tăng điểm hồ sơ/trần ban đầu.
- [ ] **EDU-34:** Thăng chức cấp cao có thể yêu cầu thạc sĩ/chứng chỉ quản lý; bổ sung xong cải thiện cơ hội thật, không tự thăng chức.

### Học phí, học bổng, vay, vừa học vừa làm (EDU-35..44)

- [ ] **EDU-35:** Chi phí học đầy đủ theo kỳ (học phí, sách, thiết bị, ăn ở, đi lại, bảo hiểm, câu lạc bộ); chọn trường hiện tổng chi phí toàn khóa và chi phí cơ hội.
- [ ] **EDU-36:** Chậm học phí bị nhắc/phạt/khóa đăng ký môn/thi theo hạn; hộ nghèo có miễn/giảm/hỗ trợ tùy nước, có cảnh báo trước khi đình chỉ.
- [ ] **EDU-37:** Khi nhân vật nhỏ, hộ gia đình trả học phí theo tầng lớp; cha mẹ NPC có thể vay, đổi trường rẻ hơn hoặc cho con đi làm sớm qua storylet có tín hiệu.
- [ ] **EDU-38:** Học bổng thành tích/vượt khó/ngành/thể thao/nghệ thuật/du học/nghiên cứu có hồ sơ hỏi–chọn, bài luận, thư giới thiệu, phỏng vấn, cạnh tranh NPC.
- [ ] **EDU-39:** Duy trì học bổng cần GPA/chuyên cần/kỷ luật; sắp mất có cảnh báo, mất học bổng không mất luôn chỗ học nếu đóng phí được.
- [ ] **EDU-40:** Vay học tập hiện hạn mức, lãi, ân hạn, tổng phải trả, khoản trả/tháng sau tốt nghiệp so với lương khởi điểm ngành; cảnh báo vay quá khả năng.
- [ ] **EDU-41:** Nợ học tập theo nhiều năm, ảnh hưởng tín dụng/vay nhà xe/quyết định gia đình; trả sớm/cơ cấu nợ khi thất nghiệp có thủ tục.
- [ ] **EDU-42:** Vừa học vừa làm đúng tuổi lao động, lương theo giờ, ca làm trùng lịch học/thi gây đánh đổi điểm/sức khỏe; thực tập đúng ngành cho kinh nghiệm/thư giới thiệu.
- [ ] **EDU-43:** Độ khó/tầng lớp tác động học phí, cạnh tranh học bổng, lãi vay đúng hệ số đã chốt; Sinh tồn vẫn có đường học nghề/học bổng vượt khó.
- [ ] **EDU-44:** Không nguồn tiền học tập vô hạn: học bổng/việc làm thêm/trợ cấp đều có trần, cạnh tranh, chi phí ẩn và bão hòa.

### NPC trường học và đời sống học đường (EDU-45..54)

- [ ] **EDU-45:** Mỗi trường có NPC bền vững: chủ nhiệm/cố vấn, giáo viên bộ môn/giảng viên, bạn học, hiệu trưởng/trưởng khoa, hành chính/thư viện/căng tin, cựu học sinh/mentor.
- [ ] **EDU-46:** NPC trường học có tính cách, mood, lịch, ký ức/callback; thầy cô nhớ bài trễ/kỷ luật, bạn học nhớ giúp đỡ/bắt nạt, cố vấn nhớ kế hoạch ngành.
- [ ] **EDU-47:** Hành động trường học quan trọng có bối cảnh + câu hỏi/lời thoại + đáp án; NPC phản ứng nhiều lượt, không một nút một toast.
- [ ] **EDU-48:** Giới hạn tương tác sâu mỗi ngày/từng NPC, năng lượng xã hội, cooldown; spam giảm hiệu quả, điểm quan hệ cộng ít, trần ngày/tuần.
- [ ] **EDU-49:** Bắt nạt/quấy rối/phân biệt có tín hiệu, đường báo cáo, kỷ luật và hỗ trợ tâm lý; lựa chọn giữ hòa khí/báo cáo có đánh đổi.
- [ ] **EDU-50:** Kỷ luật đi trễ/trốn học/gian lận/đánh nhau theo mức, hạ hạnh kiểm/đình chỉ/buộc thôi học; có sửa sai/khiếu nại/chuyển trường.
- [ ] **EDU-51:** Bạn học có thể thành bạn thân, bạn đời (đúng tuổi/đồng thuận), đồng nghiệp, mentor, người giới thiệu việc nhiều năm sau.
- [ ] **EDU-52:** Họp phụ huynh, nhận xét giáo viên, kỳ vọng chọn ngành của gia đình là storylet theo tầng lớp/tính cách, không đáp án hoàn hảo.
- [ ] **EDU-53:** Học trưởng thành (thạc sĩ/tiến sĩ/văn bằng 2) cân bằng việc làm, bạn đời, con cái, chăm cha mẹ; bạn đời NPC phản ứng theo thời gian/tiền bạc.
- [ ] **EDU-54:** Ảnh/scene trường học 2D đúng bậc (mầm non, tiểu học, THPT, nghề, đại học, thư viện, lab) đạt 80–90% cảm giác thật, không icon chung.

### Du học, tích hợp và kỹ thuật (EDU-55..64)

- [ ] **EDU-55:** Du học cần thư mời, ngoại ngữ, tài chính/học bổng, passport, visa du học hỏi–chọn đậu/rớt có lý do, bảo hiểm, nhà ở, vé.
- [ ] **EDU-56:** Học nước ngoài đổi ngôn ngữ, chi phí, đồng hồ/múi giờ, làm thêm theo visa; vi phạm visa có hệ quả trục xuất/cấm nhập cảnh.
- [ ] **EDU-57:** Bằng nước ngoài cần công nhận/dịch thuật; ngành y/luật/giáo dục thi bổ sung chứng chỉ hành nghề địa phương.
- [ ] **EDU-58:** Hub Giáo dục đủ Trường của tôi/Điểm & lịch thi/Chọn trường-ngành/Học bổng & vay/Bằng & chứng chỉ/Bạn học-thầy cô; desktop/mobile 0 tràn ngang, 0 scroll lồng.
- [ ] **EDU-59:** App trường học trên điện thoại có thời khóa biểu, điểm, thông báo hạn nộp/thi, nhắn tin giới hạn ngày, badge thật, đồng bộ trạng thái game.
- [ ] **EDU-60:** Bằng/chứng chỉ nối CV, Tìm việc, thăng chức, lương khởi điểm; thiếu điều kiện hiện rõ đường bổ sung.
- [ ] **EDU-61:** Laptop/sách/dụng cụ học-nghề/xe đi học có công dụng, hao mòn, chi phí; tặng quà bạn học/thầy cô tăng thân mật ít theo ngữ cảnh.
- [ ] **EDU-62:** Save cũ load được: nhân vật chưa có hồ sơ giáo dục được khởi tạo theo tuổi/tầng lớp/nghề, không mất save, không reset quan hệ/tài sản.
- [ ] **EDU-63:** Save/reload/revert/nhánh timeline giữ điểm, học bổng, vay, kỷ luật, bằng/chứng chỉ; không farm lại thi/học bổng bằng reload.
- [ ] **EDU-64:** Mốc nhập học/tốt nghiệp/học bổng/bằng/chứng chỉ vào lịch sử đời và Life Recap; screenshot desktop/mobile các màn hình trường/điểm/thi/học bổng/bằng cấp, 0 lỗi console, tải lạnh đạt chuẩn hiệu năng chung.

---

## 12. Điều kiện nghiệm thu trọn luồng

Không tính hoàn thành nếu chỉ có nút/UI. Builder phải lái UI thật trọn ít nhất các luồng:

1. Sơ sinh → mầm non → tiểu học: người giám hộ chọn trường, học kỳ, kiểm tra hỏi–chọn, nhận xét giáo viên, họp phụ huynh.
2. THPT chọn ban/ngành → thi tốt nghiệp → xét tuyển đại học/cao đẳng/nghề → học phí/học bổng/vay → học tín chỉ → thực tập → tốt nghiệp cử nhân → CV/apply việc đúng ngành.
3. Thiếu chứng chỉ hành nghề bị hard gate → ôn luyện → thi chứng chỉ → đậu → apply lại qua vòng CV → chứng chỉ hết hạn → gia hạn.
4. Học nghề/cao đẳng ra nghề sớm → đi làm → liên thông/văn bằng 2/thạc sĩ vừa học vừa làm → thăng chức.
5. Du học: ngoại ngữ → thư mời → visa → học nước ngoài → công nhận bằng khi về nước.
6. Trượt thi/mất học bổng/nợ học tập: cảnh báo, thi lại, cơ cấu nợ, đường phục hồi; save/reload/revert không farm kết quả.
