# Một Đời · Lifeline — Logic gameplay S17–S21: nghề / học / payroll / thủ tục

> Phạm vi ưu tiên: mọi màn phải **thực thi được và đúng logic thực tế**, không chỉ có nút/UI/toast.  
> Phân bổ lát cắt này: **S17 Nghề & tuyển dụng · S18 Học & bằng cấp · S19 Công việc/KPI/scene · S20 Payroll/thuế/bảo hiểm · S21 Thủ tục/giấy tờ**.  
> **Cảnh báo mã màn:** review UI hiện tại đang dùng S17–S21 cho du thuyền/map/Khám phá. Builder phải đối soát registry route trước khi code, giữ nguyên các màn đó và ánh xạ lát cắt nghề/học/payroll/thủ tục sang mã màn thật; không ghi đè, không đổi tên lặng lẽ.

## 0. Phán quyết và cổng điểm

- Đây là chuẩn nghiệm thu logic, không phải bằng chứng runtime đã đạt.
- Còn bất kỳ P0 nào dưới đây mở thì lát cắt tối đa **8,0/10**, không tuyên bố >8,5.
- Chỉ chấm >8,5 khi từng màn qua: lái UI thật desktop + mobile, luồng thành công + bị chặn đúng lý do, reload/save cũ, log ledger/thời gian, simulation/fuzz và screenshot.
- Mọi kết quả phải truy vết được: `actor_id, action_id, started_at, ended_at, duration, energy_delta, money_delta, source, seed, idempotency_key, before/after`.
- Không hệ nào được tự cộng tiền/điểm/KPI ngoài ledger chung. Không reload/revert/nhảy thời gian để reroll kết quả đã khóa.

## 1. Invariant dùng chung S17–S21

### 1.1 Thời gian hybrid và lịch sống

1. Năm lớp thời gian: **Scene → Day → Week → Month/Season → Year/Chapter**; mặc định “Sống thường” theo tuần.
2. Mọi hành động có thời lượng thật trong game, năng lượng, địa điểm/di chuyển và xung đột lịch. Không học/làm/thi/phỏng vấn/thủ tục chồng giờ nhau.
3. Routine học/làm/ngủ/chăm sóc tự chạy 80–92% nhưng sinh ledger, ký ức, biến động và callback; không suy luận máy móc kiểu `d*5/7` thay lịch thật.
4. Nhảy ngày/tuần/tháng phải dừng ở must-stop: hạn nộp hồ sơ, phỏng vấn, thi, kỳ lương, học phí, giấy tờ hết hạn, visa, kỷ luật/PIP, callback quan trọng.
5. Chia nhỏ cú nhảy, reload, revert, đổi chế độ nhịp hoặc mở hai tab không tạo thêm lương, quota, điểm, cơ hội thi/apply hay kết quả mới.
6. Tuổi là cổng cứng theo ngày sinh + luật quốc gia + agency/giám hộ. Import pack, deep-link, gọi action trực tiếp và save cũ đều qua cùng resolver.
7. 0–2 tuổi: không trường lớp tự chủ/tiền/điện thoại/nghề/thủ tục cá nhân; 3–5 mầm non qua giám hộ; 6+ trường theo bậc; lao động/thi cử/giấy tờ theo tuổi và luật nước, sàn an toàn game không bị hạ khi đổi quốc gia.

### 1.2 Ledger, chống farm và nhân-quả

1. Tiền, nợ, thuế, bảo hiểm, học phí, lệ phí, lương, thưởng, phạt và hoàn tiền đi qua một sổ cái; mỗi bút toán có nguồn và kỳ.
2. Điểm cộng ít theo ngữ cảnh, giảm khi lặp, có trần ngày/tuần; không farm bằng spam nút, nhảy ngày hoặc làm lại thủ tục đã khóa.
3. Năng lượng/mệt/stress/sức khỏe giới hạn số phiên sâu; ngủ/thời gian hồi phục có chi phí cơ hội.
4. NPC/cơ quan/nhà tuyển dụng có lịch, ngân sách, tiêu chí và quyền quyết định riêng; quà/tiền không mua chắc chắn việc làm, điểm thi, giấy phép hay quyết định hành chính.
5. Khai gian, giấy tờ giả, gian lận thi/apply có xác suất phát hiện tích lũy, hậu quả pháp lý/nghề nghiệp và callback; không phải nút thắng miễn phí.
6. Mọi thất bại phải có lý do đọc được, ngày được thử lại/cooldown và đường phục hồi khả thi; không soft-lock.

## 2. S17 — Nghề & tuyển dụng

### Logic bắt buộc

- Tin tuyển dụng có: ngành, cấp bậc, nơi làm, hình thức, lương/khoảng lương, giờ làm, yêu cầu tuổi/học vấn/chứng chỉ/kinh nghiệm/kỹ năng/ngôn ngữ/giấy phép, hạn nộp, số suất, mức cạnh tranh và lịch phản hồi.
- Hard gate chặn apply khi thiếu tuổi/bằng/chứng chỉ/giấy phép/quyền lao động; soft gate chỉ giảm điểm hồ sơ, UI phân biệt rõ hai loại.
- Hồ sơ ứng tuyển dùng dữ liệu thật của nhân vật: học vấn, kinh nghiệm, kỹ năng, chứng chỉ, lịch sử việc, khoảng trống, thành tích và khai báo. CV không tự bịa bằng cấp.
- Quy trình có trạng thái: `draft → submitted → screening → test/casting → interview(s) → verification → offer → probation → employed/rejected/withdrawn/expired`.
- Ứng viên NPC cạnh tranh thật theo pool của tin; kết quả dựa điểm hồ sơ, test, phỏng vấn, nhu cầu tổ chức và biến động có seed, không chỉ random một lần.
- Giới hạn số hồ sơ theo ngày/tuần và chất lượng chuẩn bị; spam apply làm giảm chất lượng/thời gian, không tăng cơ hội tuyến tính.
- Thất bại có feedback theo vòng và cooldown riêng theo tin/vị trí/công ty/phòng ban/ngành; UI hiện ngày mở lại. Không reload để đổi kết quả.
- Offer ghi lương, giờ, địa điểm, thử việc, phúc lợi, ngày bắt đầu và điều kiện; người chơi thương lượng/chấp nhận/từ chối, NPC có giới hạn ngân sách.
- Nghề đặc thù có cổng riêng: y tế/pháp lý/hàng không/giáo dục cần giấy phép; diễn viên/creator/model có casting/portfolio; cầu thủ có học viện/trial/vị trí/thể lực/chấn thương; nghề nguy hiểm/mặt tối có rủi ro pháp lý.
- Đang có việc vẫn apply được nhưng tốn thời gian, có rủi ro lộ thông tin, xung đột lịch và điều khoản hợp đồng.

### P0 S17

1. Apply thành công dù thiếu hard gate hoặc chưa đủ tuổi.
2. Bấm apply nhận việc ngay, không sàng lọc/test/phỏng vấn/offer/thử việc.
3. Không cooldown sau thất bại hoặc reload reroll kết quả.
4. Lương/hours trong offer khác payroll thực nhận mà không giải thích.
5. NPC cạnh tranh chỉ là số trang trí, không ảnh hưởng kết quả.

## 3. S18 — Học, thi, bằng cấp & chứng chỉ

### Logic bắt buộc

- Lộ trình theo tuổi/quốc gia: mầm non → tiểu học → THCS → THPT → nghề/cao đẳng/đại học → sau đại học/chuyên khoa; chuyển bậc cần điều kiện và thời gian thật.
- Chọn trường xét học phí, khoảng cách/di chuyển, chất lượng, ngành, học bổng, ký túc xá, ngôn ngữ, visa/du học và khả năng tài chính gia đình.
- Lịch học chiếm thời gian tuần; chuyên cần, bài tập, dự án, thi giữa/cuối kỳ, GPA/học bạ và cảnh báo học vụ tích lũy theo kỳ.
- Thi tương tác hỏi–chọn phản ánh kiến thức/kỹ năng/ôn tập/mệt/stress; không trả lời đúng vài câu là nhảy bậc hoặc nhận bằng ngay.
- Bằng cấp/chứng chỉ là giấy tờ có ngày cấp, cơ quan cấp, ngành, hạng, hạn hiệu lực/gia hạn và trạng thái xác minh; dùng làm hard gate cho S17/S21.
- Học phí, sách, thiết bị, đi lại, ký túc xá, vay học tập, học bổng và việc làm thêm qua ledger; nợ học tập có lãi/kỳ trả sau tốt nghiệp.
- Vừa học vừa làm bị giới hạn giờ, ảnh hưởng điểm/sức khỏe/quan hệ; trẻ vị thành niên theo luật lao động và giám hộ.
- NPC trường học có lịch/mục tiêu/ký ức; giáo viên/bạn học không chỉ là nút cộng điểm.
- Du học cần passport/visa, chứng minh tài chính, ngôn ngữ, công nhận bằng và chi phí sinh hoạt; đổi nước không tự công nhận mọi bằng/chứng chỉ.
- Bỏ học, lưu ban, chuyển trường/ngành, bảo lưu, học lại và tốt nghiệp muộn đều có hệ quả thời gian/tiền/cơ hội.

### P0 S18

1. 0 tuổi hoặc sai bậc vẫn vào trường/lớp không phù hợp.
2. Nhận bằng/chứng chỉ tức thì không qua thời lượng, thi và điều kiện.
3. Học toàn thời gian + làm toàn thời gian + hoạt động khác không xung đột lịch/năng lượng.
4. Học phí/vay/học bổng không vào ledger hoặc vay không thành nợ.
5. Bằng/chứng chỉ không được S17/S21 kiểm tra khi vào nghề/thủ tục.

## 4. S19 — Công việc, KPI, scene & thăng tiến

### Logic bắt buộc

- Việc hiện tại có hợp đồng, ca/lịch, địa điểm/remote, quản lý, đồng nghiệp NPC, nhiệm vụ, KPI, deadline, ngân sách và chu kỳ đánh giá.
- Không “bấm Làm việc → toast +tiền/+KPI”. Mỗi ngày/tuần có mở ca/routine, 1–3 scene hoặc beat có lựa chọn đánh đổi, kết ca/tóm tắt và callback.
- KPI gồm sản lượng, chất lượng, deadline, khách hàng, teamwork, tuân thủ và học hỏi; trọng số theo ngành/cấp bậc. Làm nhanh có thể giảm chất lượng/sức khỏe.
- Training tốn thời gian/tiền, tăng kỹ năng có trần và cần áp dụng; mentor/NPC có lịch và giới hạn.
- Đánh giá theo kỳ dùng dữ liệu KPI, chuyên cần, feedback, sự cố và mục tiêu; thăng chức cần suất trống, cấp bậc, kỹ năng, thâm niên và quyết định tổ chức.
- Tăng lương/thưởng theo ngân sách, hiệu suất, thị trường và đàm phán; không tăng vô hạn mỗi lần bấm.
- Cảnh báo/PIP có nguyên nhân, thời hạn, mục tiêu cải thiện và kết quả; sa thải/nghỉ việc có thông báo, trợ cấp, bảo hiểm, danh tiếng và cooldown/ảnh hưởng apply sau.
- Nghỉ phép/ốm/thai sản/chăm con/du lịch xung đột lịch làm việc; vắng không phép ảnh hưởng KPI/kỷ luật.
- Đồng nghiệp/quản lý có đời sống, ký ức, xung đột, hỗ trợ, cạnh tranh và callback; quan hệ công sở không reset mỗi scene.
- Nghề tự do/kinh doanh có khách hàng, đơn hàng, chi phí, thuế, dòng tiền và rủi ro; không phải lương cố định trá hình.

### P0 S19

1. KPI/tiền tăng không tốn thời gian/năng lượng hoặc không gắn nhiệm vụ/deadline.
2. Thăng chức/tăng lương không cần đánh giá, suất trống hay điều kiện.
3. PIP/sa thải/nghỉ việc không ảnh hưởng payroll, bảo hiểm, danh tiếng và apply sau.
4. Scene nghề lặp nguyên văn, lựa chọn không đổi KPI/quan hệ/callback.
5. Lịch làm không xung đột học, thủ tục, gia đình, sức khỏe và du lịch.

## 5. S20 — Payroll, thuế, bảo hiểm & hưu trí

### Logic bắt buộc

- Hợp đồng là nguồn sự thật: loại hợp đồng, lương cơ bản/giờ/sản phẩm/hoa hồng, giờ chuẩn, thử việc, ngày trả, phúc lợi, khấu trừ và policy version theo quốc gia/năm.
- Chấm công từ lịch/routine/nghỉ phép/ốm/tăng ca/ca đêm/lễ; lương kỳ = thu nhập đủ điều kiện − thuế − bảo hiểm − khấu trừ hợp lệ ± thưởng/phạt/ứng/hoàn.
- Lương tháng trả theo kỳ thật, ghi sổ từng tháng; cuối năm chỉ quyết toán phần còn lại, không trả hai lần. Nhảy qua kỳ lương phải kết toán hoặc dừng must-stop.
- Tăng ca/ca đêm/lễ có hệ số, trần giờ, mệt/sức khỏe và phê duyệt; không farm tăng ca vô hạn.
- Thuế theo thu nhập chịu thuế, giảm trừ, người phụ thuộc, nguồn thu nhập khác và quyết toán năm; policy mẫu phải ghi rõ là mô phỏng, có version/ngày hiệu lực.
- BHXH/BHYT/BHTN hoặc tương đương theo nước: tỷ lệ người lao động/doanh nghiệp, trần đóng, quá trình đóng, quyền lợi ốm/thai sản/thất nghiệp/hưu trí.
- Nghỉ phép tích lũy/tiêu dùng; ốm/thai sản/chăm con có điều kiện, giấy tờ, tỷ lệ hưởng và ảnh hưởng lịch/KPI.
- Thôi việc/sa thải/thất nghiệp có trợ cấp nếu đủ điều kiện, thời gian chờ, nghĩa vụ tìm việc và hết hạn quyền lợi.
- Hưu trí dựa tuổi, năm đóng, mức đóng và policy; tử tuất/thừa kế không nhân đôi tài sản.
- Payslip hiển thị đủ gross, từng khoản cộng/trừ, net, kỳ, ngày trả, số dư và link ledger; khiếu nại payroll có quy trình/kết quả.
- Làm chủ doanh nghiệp: quỹ lương, thuế/bảo hiểm cho nhân viên, dòng tiền và nợ lương là chi phí thật, không tạo tiền từ hư không.

### P0 S20

1. Net lương không đối soát được với hợp đồng/chấm công/payslip/ledger.
2. Nhảy tháng/năm làm mất lương, trả hai lần hoặc bỏ thuế/bảo hiểm.
3. Tăng ca/thưởng/ứng lương farm vô hạn, không mệt/trần/phê duyệt.
4. Nghỉ ốm/thai sản/thất nghiệp/hưu trí nhận tiền không điều kiện/quá trình đóng.
5. Đổi việc/đổi nước làm mất hoặc nhân đôi quá trình bảo hiểm/thuế.

## 6. S21 — Thủ tục, giấy tờ & pháp lý

### Logic bắt buộc

- Mỗi thủ tục có: điều kiện tuổi/cư trú/quốc tịch, giấy tờ đầu vào, lệ phí, thời gian xử lý, lịch hẹn, câu hỏi/kiểm tra, cơ quan/NPC quyết định, kết quả, hạn hiệu lực và đường khiếu nại/thử lại.
- Luồng chuẩn: kiểm tra điều kiện → chuẩn bị hồ sơ → nộp/đặt lịch → hỏi/kiểm tra/phỏng vấn → bổ sung nếu thiếu → quyết định → cấp/từ chối → lưu giấy tờ/callback.
- Giấy tờ là vật phẩm dữ liệu thật: loại, số định danh nội bộ, chủ sở hữu, ngày cấp/hết hạn, cơ quan, trạng thái xác minh/thu hồi/mất; không dùng giấy tờ của người khác.
- Sơ sinh chỉ có hồ sơ chào đời/khai sinh qua giám hộ; chưa đủ tuổi thì khóa CCCD/passport/bằng lái/tài khoản/nghề và hiện tuổi/ngày đủ điều kiện.
- Bằng lái cần tuổi, sức khỏe, học/thi lý thuyết + thực hành, phí, thi lại/cooldown; có bằng mới lái hợp pháp, vi phạm ảnh hưởng điểm/giấy phép/bảo hiểm.
- Passport/visa xét quốc tịch, cư trú, lịch sử đi lại, tài chính, mục đích, phỏng vấn và quan hệ cặp nước; đậu visa không bảo đảm nhập cảnh tuyệt đối nếu điều kiện thay đổi.
- Ngân hàng/vay/bảo hiểm xét tuổi, thu nhập, lịch sử tín dụng, tài sản bảo đảm, DSR tổng, rủi ro và khả năng trả; không vay vô hạn để farm.
- CV/chứng chỉ/giấy phép hành nghề phải kiểm chứng với S17/S18; khai gian có phát hiện và hậu quả.
- Kết hôn/ly hôn, khai sinh, cư trú, nhập học, kinh doanh, thuế, mua bán nhà/xe, thừa kế/di chúc, tòa án đều có điều kiện, phí, thời gian, bên liên quan và hệ quả pháp lý/tài chính.
- Thủ tục ở nước ngoài xét ngôn ngữ, hợp pháp hóa/công nhận, visa/cư trú và luật địa phương; không bê nguyên mẫu Việt Nam cho mọi nước.
- Câu hỏi thủ tục phải thay đổi theo hồ sơ/bối cảnh, có đáp án sai hợp lý và hậu quả; không học thuộc một đáp án để qua mọi lần.

### P0 S21

1. Cấp giấy tờ/quyền khi chưa đủ tuổi, thiếu hồ sơ hoặc sai chủ sở hữu.
2. Thủ tục xong tức thì, không phí/thời gian/lịch hẹn/quyết định của cơ quan.
3. Visa/bằng lái/vay/bảo hiểm/chứng chỉ không được hệ liên quan kiểm tra khi dùng.
4. Khai gian không rủi ro, reload reroll quyết định, thử lại không cooldown/phí.
5. Giấy tờ hết hạn/mất/thu hồi vẫn dùng như còn hiệu lực.

## 7. Chuỗi nhân-quả xuyên màn bắt buộc

1. **Học → nghề:** S18 cấp bằng/chứng chỉ → S17 kiểm hard gate → offer tạo hợp đồng → S19 KPI → S20 payroll.
2. **Thủ tục → đời sống:** S21 cấp ID/passport/bằng lái/tài khoản → mở apply, du lịch, lái xe, vay, kinh doanh; hết hạn/thu hồi khóa lại đúng phạm vi.
3. **Thời gian:** lịch học/làm/thi/phỏng vấn/thủ tục dùng chung calendar; nhảy tuần/tháng dừng must-stop và kết toán đúng kỳ.
4. **Tiền:** học phí/vay/lệ phí/lương/thuế/bảo hiểm/trợ cấp cùng ledger; không khoản nào tự sinh/mất khi đổi màn.
5. **NPC:** giáo viên, nhà tuyển dụng, quản lý, đồng nghiệp, cán bộ thủ tục có ký ức/quyết định riêng và callback xuyên màn.
6. **Thất bại:** trượt thi/apply/PIP/từ chối thủ tục tạo cooldown, chi phí, danh tiếng và đường phục hồi; không xóa tiến trình vô lý.

## 8. Acceptance tests

### Chung và thời gian

- **LOG1721-01:** Lịch học/làm/thi/phỏng vấn/thủ tục chồng giờ bị chặn hoặc buộc chọn đánh đổi, có hậu quả rõ.
- **LOG1721-02:** Nhảy 1 tuần/tháng/năm dừng đúng must-stop gần nhất, không xuyên hạn apply/thi/lương/học phí/giấy tờ.
- **LOG1721-03:** Chia nhỏ cú nhảy, reload, revert, đổi nhịp và hai tab cho cùng tổng lương/quota/điểm/kết quả khóa.
- **LOG1721-04:** Fuzz tuổi 1.000 đời: 0 event học/nghề/thủ tục sai tuổi hoặc sai agency/giám hộ.
- **LOG1721-05:** Mọi delta tiền/điểm/KPI truy vết được tới action, thời gian, nguồn và idempotency key.

### S17 Nghề/tuyển dụng

- **LOG1721-06:** Thiếu tuổi/bằng/chứng chỉ/giấy phép bị hard-block với lý do và đường bổ sung.
- **LOG1721-07:** Apply đi đủ screening/test/phỏng vấn/verification/offer/probation; không nhận việc tức thì.
- **LOG1721-08:** Pool ứng viên NPC mạnh/yếu làm thay đổi kết quả theo seed và điểm hồ sơ.
- **LOG1721-09:** Trượt từng vòng có feedback, cooldown đúng cấp và ngày mở lại; reload không reroll.
- **LOG1721-10:** Spam apply bị giới hạn quota/chất lượng/thời gian, không farm cơ hội.
- **LOG1721-11:** Offer thương lượng bị giới hạn ngân sách; lương/giờ/ngày bắt đầu khớp hợp đồng S20.
- **LOG1721-12:** Nghề y/pháp lý/hàng không/diễn viên/cầu thủ áp cổng đặc thù riêng.
- **LOG1721-13:** Khai gian CV có phát hiện tích lũy, rút offer/kỷ luật và callback danh tiếng.

### S18 Học/bằng cấp

- **LOG1721-14:** 0–2, 3–5, 6–10, 11–14, 15–17, 18+ vào đúng bậc/agency; sai bậc bị chặn.
- **LOG1721-15:** Chọn trường tính học phí, di chuyển, học bổng, tài chính, ngôn ngữ và visa nếu du học.
- **LOG1721-16:** Một kỳ học tích lũy chuyên cần/bài tập/thi/GPA; không nhận bằng trước thời lượng tối thiểu.
- **LOG1721-17:** Thi phản ánh ôn tập/kỹ năng/mệt/stress; gian lận có rủi ro và hậu quả học vụ.
- **LOG1721-18:** Học phí/vay/học bổng/việc làm thêm đối soát ledger; vay thành nợ có kỳ trả.
- **LOG1721-19:** Vừa học vừa làm xung đột lịch, ảnh hưởng điểm/sức khỏe/KPI.
- **LOG1721-20:** Bằng/chứng chỉ có hạn/xác minh và được S17/S21 dùng làm hard gate.
- **LOG1721-21:** Bỏ học/lưu ban/bảo lưu/chuyển ngành/tốt nghiệp muộn có hệ quả thời gian/tiền/cơ hội.

### S19 Công việc/KPI

- **LOG1721-22:** Ngày/tuần làm việc có routine + scene lựa chọn, không nút cộng KPI/tiền vô hồn.
- **LOG1721-23:** KPI thay đổi theo nhiệm vụ, deadline, chất lượng, teamwork, tuân thủ và lựa chọn đánh đổi.
- **LOG1721-24:** Training tốn thời gian/tiền, tăng kỹ năng có trần và cần áp dụng vào KPI.
- **LOG1721-25:** Đánh giá kỳ dùng dữ liệu thật; thăng chức cần suất trống/điều kiện/quyết định tổ chức.
- **LOG1721-26:** Tăng lương/thưởng bị giới hạn ngân sách/hiệu suất/đàm phán, khớp payroll kỳ sau.
- **LOG1721-27:** PIP có nguyên nhân/mục tiêu/thời hạn; đạt/không đạt dẫn kết quả khác nhau.
- **LOG1721-28:** Sa thải/nghỉ việc cập nhật payroll, bảo hiểm, danh tiếng, trợ cấp và apply sau.
- **LOG1721-29:** Nghỉ phép/ốm/thai sản/du lịch xung đột lịch và ảnh hưởng KPI đúng mức.
- **LOG1721-30:** Đồng nghiệp/quản lý nhớ lựa chọn, hỗ trợ/xung đột/callback xuyên scene.
- **LOG1721-31:** Freelance/kinh doanh có khách/đơn/chi phí/thuế/dòng tiền, không lương cố định trá hình.

### S20 Payroll/thuế/bảo hiểm

- **LOG1721-32:** Payslip đối soát gross → từng khoản cộng/trừ → net → ledger → số dư.
- **LOG1721-33:** Nhảy qua nhiều kỳ lương kết toán từng kỳ một lần, không mất/trả hai lần.
- **LOG1721-34:** Thử việc, chấm công, vắng, tăng ca, ca đêm, lễ tính đúng policy và trần/mệt.
- **LOG1721-35:** Thuế tính theo thu nhập/giảm trừ/người phụ thuộc/nguồn khác và quyết toán năm.
- **LOG1721-36:** Bảo hiểm bắt buộc tính đúng tỷ lệ/trần/quá trình đóng khi đổi việc/đổi nước.
- **LOG1721-37:** Nghỉ phép/ốm/thai sản/chăm con đủ điều kiện mới hưởng, ảnh hưởng lịch/KPI.
- **LOG1721-38:** Thất nghiệp/thôi việc/sa thải xét điều kiện, thời gian chờ, hạn quyền lợi và tìm việc.
- **LOG1721-39:** Hưu trí/tử tuất dựa tuổi/năm đóng/mức đóng, không nhân đôi tài sản.
- **LOG1721-40:** Ứng lương/khiếu nại payroll có giới hạn, khấu trừ kỳ sau và kết quả truy vết.
- **LOG1721-41:** Doanh nghiệp trả lương/thuế/bảo hiểm nhân viên từ dòng tiền thật, nợ lương có hậu quả.

### S21 Thủ tục/giấy tờ

- **LOG1721-42:** Thiếu tuổi/hồ sơ/cư trú/quốc tịch bị chặn với checklist bổ sung và ngày đủ điều kiện.
- **LOG1721-43:** Thủ tục đi đủ chuẩn bị/nộp/lịch hẹn/hỏi-kiểm tra/quyết định/cấp hoặc từ chối.
- **LOG1721-44:** Lệ phí/thời gian xử lý/cooldown thử lại vào ledger/calendar; reload không reroll.
- **LOG1721-45:** Giấy tờ có chủ sở hữu, ngày cấp/hết hạn, cơ quan, xác minh/mất/thu hồi và bị khóa khi hết hiệu lực.
- **LOG1721-46:** Sơ sinh/trẻ nhỏ không có ID/passport/bằng lái/tài khoản/nghề tự chủ; giám hộ làm đúng phạm vi.
- **LOG1721-47:** Bằng lái cần tuổi/sức khỏe/lý thuyết/thực hành; chưa có bằng không lái hợp pháp.
- **LOG1721-48:** Passport/visa xét cặp nước, tài chính, mục đích, lịch sử và phỏng vấn; kết quả có hạn/điều kiện.
- **LOG1721-49:** Ngân hàng/vay/bảo hiểm xét thu nhập/tín dụng/DSR/tài sản bảo đảm/rủi ro, không vay vô hạn.
- **LOG1721-50:** CV/chứng chỉ/giấy phép hành nghề kiểm chứng chéo S17/S18; khai gian có hậu quả.
- **LOG1721-51:** Kết hôn/ly hôn/khai sinh/cư trú/kinh doanh/thuế/nhà-xe/thừa kế/tòa án có bên liên quan, phí, thời gian và hệ quả pháp lý.
- **LOG1721-52:** Thủ tục nước ngoài xét ngôn ngữ/công nhận/visa/cư trú/luật địa phương.

### Xuyên màn, save và bằng chứng

- **LOG1721-53:** Chuỗi học → bằng → apply → offer → KPI → payroll chạy trọn trên UI desktop + mobile.
- **LOG1721-54:** Chuỗi ID/passport/bằng lái/tài khoản → apply/du lịch/lái xe/vay chạy trọn; hết hạn khóa lại đúng.
- **LOG1721-55:** Save cũ migration giữ học vấn, việc, hợp đồng, quá trình bảo hiểm, giấy tờ và cooldown; không nhân đôi/mất dữ liệu.
- **LOG1721-56:** Import/revert không cấp bằng/việc/giấy tờ/tiền trái điều kiện và không reroll quyết định đã khóa.
- **LOG1721-57:** Simulation nhiều seed/độ khó/tầng lớp/quốc gia: 0 soft-lock, 0 farm vô hạn, phân phối lương/nợ/thất nghiệp/học vấn hợp lý.
- **LOG1721-58:** Log 100 cú nhảy có payload, must-stop, delta ledger, CTA tiếp theo và 0 cú nhảy trống.
- **LOG1721-59:** Screenshot từng màn desktop/mobile ở trạng thái đủ điều kiện, bị chặn, đang xử lý, thất bại và thành công; 0 console error/ảnh vỡ/tràn ngang.
- **LOG1721-60:** Bảng điểm từng màn kèm bằng chứng E3 lái UI + E4 log/simulation; mục <8,5 có P0 và vòng sửa, không lấy trung bình che yếu.

## 9. Thứ tự sửa ưu tiên

1. Đối soát mã màn/route, calendar + ledger + age resolver dùng chung.
2. Hard gate học/bằng/chứng chỉ/giấy tờ và chuỗi S18 → S17 → S19 → S20.
3. Tuyển dụng nhiều vòng/cooldown/cạnh tranh NPC, bỏ nhận việc tức thì.
4. KPI/scene/đánh giá/PIP/thăng tiến gắn dữ liệu thật.
5. Payroll từng kỳ, thuế/bảo hiểm/quyền lợi đối soát payslip.
6. Procedure engine 7 chặng và giấy tờ có vòng đời/hết hạn.
7. Simulation/fuzz/log 100 jump/screenshot 5 màn desktop + mobile rồi mới chấm lại.
