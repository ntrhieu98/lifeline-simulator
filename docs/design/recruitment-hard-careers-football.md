# Một Đời — Tuyển dụng khó, nghề thực tế sâu và cầu thủ bóng đá chuyên nghiệp

> Phạm vi: đặc tả triển khai cho builder. Tài liệu này bổ sung và làm chặt hơn `career-depth.md`, `career-event-scenes.md`, `education-credentials.md`, `payroll-tax-insurance.md`. Không thay thế các hệ đó; khi xung đột về độ khó tuyển dụng, cooldown, cạnh tranh ứng viên và nghề bóng đá, tài liệu này thắng.

## 0. Mục tiêu trải nghiệm

### 0.1. Tuyển dụng phải khó thật, nhưng không mù mờ

- Không còn mô hình “bấm Apply → quay xác suất → có việc”. Mỗi lần ứng tuyển là một quá trình có hồ sơ, thời gian chờ, cạnh tranh, vòng đánh giá, phản hồi và hệ quả.
- Thất bại có ý nghĩa: bị loại ở vòng nào, lý do chính là gì, khi nào được ứng tuyển lại, cần cải thiện điều gì. Người chơi vẫn có đường tiến bộ rõ ràng.
- Công ty tốt, vị trí lương cao, ngành hot và đội bóng mạnh phải khó hơn rõ rệt. Không thể farm bằng cách nộp hàng loạt hồ sơ giống nhau trong một ngày.
- Độ khó đến từ chuẩn đầu vào, số ứng viên NPC, chất lượng đối thủ, độ phù hợp, lịch tuyển dụng và năng lực thật của nhân vật; không đến từ RNG vô cớ.
- Mọi quyết định quan trọng đều lưu seed/ledger. Reload, đổi tốc độ thời gian, export/import hoặc revert cùng điều kiện không được reroll kết quả.
- Điểm cộng vẫn ít theo chuẩn chung: thường `+0–2`, tốt/đúng sở thích `+2–4`, bước ngoặt hiếm `+5–8`, lặp lại giảm dần. Tuyển dụng thành công không cộng một cục điểm lớn.
- Thời gian game là tài nguyên thật. Chuẩn hiện hành: `1x = 1 giây thật = 1,5 phút game`; chuẩn bị CV, làm test, đi phỏng vấn, thử việc, tập luyện và thi đấu đều tiêu tốn thời gian/năng lượng.

### 0.2. Nghề thực tế là vòng đời dài hạn

Mỗi nghề sâu phải có tối thiểu:

1. Điều kiện tuổi, học vấn, chứng chỉ, giấy phép, sức khỏe và kinh nghiệm.
2. Lộ trình đào tạo/học việc/thực tập.
3. Tuyển dụng nhiều vòng và cạnh tranh NPC.
4. Công việc hằng ngày dạng scene, không chỉ toast tiền/KPI.
5. KPI, đánh giá, thăng tiến, tăng/giảm lương, PIP, sa thải/chuyển nghề.
6. Thu nhập theo giờ/tháng/dự án/trận đấu, thuế, bảo hiểm, phúc lợi và chi phí nghề.
7. Rủi ro nghề nghiệp, chấn thương/burnout/kiện tụng/mất giấy phép nếu phù hợp.
8. NPC đồng nghiệp, quản lý, khách hàng, đối thủ có ký ức và callback.
9. Đỉnh cao nghề, suy giảm theo tuổi/sức khỏe, giải nghệ/nghỉ hưu và nghề thứ hai.

### 0.3. Bóng đá là nghề mẫu chuẩn sâu

Cầu thủ bóng đá chuyên nghiệp không phải một job card. Đây là một hệ mô phỏng gồm phát hiện tài năng, học viện, tuyển chọn, vị trí, chỉ số, huấn luyện, đội trẻ, đội một, hợp đồng, chuyển nhượng, cho mượn, trận đấu, chấn thương, lương/thưởng, đội tuyển, danh tiếng, giải nghệ và chuyển sang huấn luyện/truyền thông/kinh doanh.

Tên CLB, giải đấu, cầu thủ và nhà tài trợ trong game phải là hư cấu hoặc được cấp quyền sử dụng. Có thể mô phỏng cấu trúc bóng đá thật nhưng không sao chép logo, áo đấu, lịch thi đấu thật hay dữ liệu cá nhân của cầu thủ thật.

---

## 1. Mô hình dữ liệu tuyển dụng

### 1.1. Tin tuyển dụng `JobPosting`

Mỗi tin tuyển dụng tối thiểu có:

| Trường | Ý nghĩa |
|---|---|
| `posting_id`, `company_id`, `role_id`, `department_id` | Định danh ổn định, không đổi khi reload |
| `title`, `level`, `industry`, `location_id`, `work_mode` | Chức danh, cấp bậc, ngành, nơi làm việc, onsite/hybrid/remote |
| `open_at`, `close_at`, `start_window` | Thời gian mở/đóng hồ sơ và ngày bắt đầu dự kiến |
| `headcount`, `filled_count` | Số vị trí cần tuyển và đã tuyển |
| `salary_band`, `pay_type`, `benefits` | Lương giờ/tháng/dự án, thưởng, bảo hiểm, phúc lợi |
| `hard_requirements` | Tuổi, bằng cấp, chứng chỉ, giấy phép, ngôn ngữ, sức khỏe, quyền lao động |
| `soft_requirements` | Kỹ năng, kinh nghiệm, portfolio, tính cách, văn hóa công ty |
| `screening_rubric` | Trọng số chấm CV/test/phỏng vấn |
| `competition_profile` | Số ứng viên dự kiến, chất lượng đối thủ, độ hot của vị trí |
| `process_template` | Các vòng tuyển dụng và thời gian phản hồi |
| `reapply_policy` | Cooldown theo công ty/vị trí/cấp bậc sau từng loại thất bại |
| `source_channel` | Website công ty, job board, giới thiệu, headhunter, hội chợ việc làm, tuyển nội bộ |
| `seed` | Seed deterministic cho ứng viên NPC và biến động thị trường |

Tin tuyển dụng có vòng đời: `scheduled → open → screening → interviewing → offer → filled/closed/expired/cancelled`. Tin đã đóng không thể apply bằng cách quay lại UI cũ, reload hay dùng deep-link.

### 1.2. Hồ sơ ứng tuyển `Application`

Mỗi hồ sơ lưu:

- `application_id`, `character_id`, `posting_id`, `company_id`, `role_id`.
- Phiên bản CV, thư ứng tuyển, portfolio và câu trả lời sàng lọc tại thời điểm nộp.
- `submitted_at`, `current_stage`, `stage_history`, `decision`, `decision_reason_codes`.
- Điểm từng vòng, rubric, người phỏng vấn NPC, ghi chú nội bộ được phép hiển thị dạng feedback.
- `cooldown_until`, `cooldown_scope`, `reapply_count`, `last_rejection_stage`.
- `outcome_seed`, `ledger_id`, trạng thái đã niêm phong kết quả.
- Nguồn giới thiệu, quan hệ với nhân viên công ty, xung đột lợi ích nếu có.
- Lịch hẹn test/phỏng vấn, trạng thái xác nhận, đến muộn/vắng mặt/dời lịch.

Không lưu kết quả chỉ ở UI. Mọi chuyển trạng thái phải ghi vào save và timeline nghề nghiệp.

### 1.3. Ứng viên NPC `CandidateNPC`

Ứng viên cạnh tranh không phải con số trang trí. Mỗi đợt tuyển có một pool NPC gồm:

- Tên, tuổi, avatar painted A, nơi sống, học vấn, chứng chỉ, kinh nghiệm.
- Kỹ năng chính/phụ, portfolio, ngoại ngữ, mức lương kỳ vọng.
- Điểm mạnh/yếu, tính cách phỏng vấn, khả năng nhận offer hoặc rút hồ sơ.
- Trạng thái theo vòng: nộp hồ sơ, qua CV, làm test, phỏng vấn, vào shortlist, nhận offer, từ chối offer, bị loại.
- Một số NPC nổi bật có thể gặp lại ở công ty khác, trở thành đồng nghiệp, đối thủ, mentor hoặc người giới thiệu việc sau này.

Pool được sinh theo seed của tin tuyển dụng và thị trường lao động. Không sinh lại pool mới mỗi lần mở màn hình.

---

## 2. Giới hạn hồ sơ và nhịp tuyển dụng

### 2.1. Giới hạn nộp hồ sơ

Chuẩn mặc định theo độ khó:

| Hạng mục | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Hồ sơ mới tối đa/ngày game | 8 | 5 | 3 | 2 |
| Hồ sơ đang active tối đa | 20 | 14 | 10 | 7 |
| Phỏng vấn tối đa/ngày game | 3 | 2 | 2 | 1 |
| Test dài tối đa/ngày game | 2 | 1 | 1 | 1 |
| Thư ứng tuyển tùy chỉnh chất lượng cao/ngày | 5 | 3 | 2 | 1 |

- “Active” gồm hồ sơ đang chờ sàng lọc, đang test, đang phỏng vấn, đang chờ offer. Hồ sơ bị loại/đã rút không chiếm slot active nhưng vẫn tính lịch sử và cooldown.
- Nộp hồ sơ tốn thời gian: hồ sơ nhanh 15–30 phút game, hồ sơ tùy chỉnh 1–3 giờ game, portfolio/casting/trial có thể tốn nửa ngày đến nhiều ngày.
- Không thể nộp cùng một vị trí hai lần bằng CV khác nhau để tăng xác suất.
- Không thể nộp hai vị trí mâu thuẫn lịch phỏng vấn mà không chọn dời/hủy một lịch.
- Job board không hiện vô hạn tin hoàn hảo. Tin mới xuất hiện theo ngày/tuần, ngành, thành phố, mạng lưới quan hệ và biến động kinh tế.

### 2.2. Chất lượng hồ sơ thay vì spam

Điểm hồ sơ được tính từ:

- Mức khớp yêu cầu cứng và kỹ năng.
- Kinh nghiệm liên quan, thành tích có bằng chứng, portfolio.
- Chất lượng CV: rõ ràng, đúng chính tả, lượng hóa kết quả, không khai gian.
- Thư ứng tuyển có nhắc đúng công ty/vị trí hay chỉ sao chép mẫu.
- Giới thiệu từ nhân viên/mentor, uy tín nghề nghiệp, lịch sử làm việc.
- Khoảng trống nghề nghiệp, nhảy việc quá nhanh, bị sa thải, vi phạm kỷ luật.
- Mức lương kỳ vọng so với ngân sách.

Spam hồ sơ giống nhau làm giảm chất lượng trung bình, tốn năng lượng và có thể tạo tín hiệu xấu nếu nộp bừa vào cùng tập đoàn. Người chơi được khuyến khích chọn ít vị trí phù hợp và chuẩn bị kỹ.

### 2.3. Thời gian phản hồi

- Sàng lọc CV: 2–10 ngày game tùy quy mô công ty và số hồ sơ.
- Test: hạn nộp 2–7 ngày; chấm 2–7 ngày.
- Phỏng vấn: lịch hẹn trước 2–14 ngày; kết quả 1–7 ngày sau mỗi vòng.
- Offer: hạn phản hồi 2–5 ngày game.
- Công ty nhỏ có thể nhanh hơn; tập đoàn/cơ quan nhà nước/đội bóng lớn chậm hơn.
- Có trạng thái “chưa phản hồi”, “đã xem hồ sơ”, “đang chờ lịch”, “đã đóng vị trí”. Ghosting có thể xảy ra nhưng phải có xác suất thấp và feedback hệ thống giải thích thị trường, không treo hồ sơ vô hạn.
- Tăng tốc thời gian chỉ làm ngày game trôi nhanh hơn, không tăng xác suất đậu.

---

## 3. Cooldown ứng tuyển lại

### 3.1. Nguyên tắc

Cooldown áp dụng đồng thời theo nhiều phạm vi:

1. **Cùng tin tuyển dụng:** không nộp lại sau khi đã bị loại hoặc rút hồ sơ, trừ khi tin được mở lại thành đợt mới.
2. **Cùng vị trí + cùng công ty:** chờ theo vòng bị loại.
3. **Cùng phòng ban/cấp bậc:** cooldown ngắn hơn nhưng vẫn ngăn spam đổi tên vị trí.
4. **Toàn công ty/tập đoàn:** áp dụng khi gian lận, vắng phỏng vấn không báo, vi phạm nghiêm trọng hoặc bị blacklist có lý do.
5. **Ngành/cơ quan cấp phép:** áp dụng khi mất giấy phép, gian lận chứng chỉ, doping, vi phạm đạo đức nghề.

UI phải hiện rõ: “Chưa thể ứng tuyển lại vị trí này đến 14/08/2026. Lý do: bị loại ở vòng phỏng vấn chuyên môn. Bạn vẫn có thể ứng tuyển vị trí khác nếu đủ điều kiện.”

### 3.2. Bảng cooldown mặc định

| Tình huống | Cùng vị trí/công ty | Cùng phòng ban | Toàn công ty |
|---|---:|---:|---:|
| Không đủ điều kiện cứng | Đến khi đủ điều kiện, tối thiểu 14 ngày | 0–7 ngày | 0 |
| Bị loại sàng lọc CV | 60 ngày | 14 ngày | 0 |
| Bị loại test/bài tập | 90 ngày | 30 ngày | 0 |
| Bị loại phỏng vấn vòng 1 | 90 ngày | 30 ngày | 0 |
| Bị loại vòng cuối/shortlist | 120 ngày | 45 ngày | 0 |
| Từ chối offer sau khi đàm phán | 180 ngày | 60 ngày | 30 ngày |
| Nhận offer rồi không đi làm | 365 ngày | 180 ngày | 90 ngày |
| Vắng test/phỏng vấn không báo | 180 ngày | 90 ngày | 60 ngày |
| Khai gian CV/chứng chỉ | 365 ngày | 365 ngày | 365 ngày |
| Gian lận thi/test/doping | 1–3 năm tùy ngành | 1–3 năm | 1–3 năm |
| Rút hồ sơ lịch sự trước vòng cuối | 30 ngày | 0–14 ngày | 0 |
| Công ty hủy vị trí/không tuyển nữa | 0 | 0 | 0 |

Điều chỉnh theo độ khó:

- Dễ: cooldown bằng 70% bảng trên.
- Thường: 100%.
- Khó: 125%.
- Sinh tồn: 150%, nhưng vẫn phải hiện ngày mở lại và đường cải thiện.

Cooldown không bị xóa bởi reload, đổi tên CV, đổi avatar, chuyển thành phố, export/import hoặc revert cùng nhánh. Nếu revert về trước thời điểm nộp hồ sơ rồi chọn quyết định khác thật, đó là nhánh timeline riêng và phải ghi rõ.

### 3.3. Ngoại lệ hợp lệ

- Công ty chủ động mời ứng tuyển lại vì vị trí mới phù hợp hơn.
- Người giới thiệu cấp cao bảo lãnh sau khi nhân vật có thành tích mới đáng kể.
- Vị trí bị hủy rồi mở lại với yêu cầu khác rõ rệt.
- Lỗi hệ thống trong game: công ty gửi thư xin lỗi và mở lại hồ sơ, không phạt người chơi.
- Đạt chứng chỉ/bằng cấp mới có thể rút ngắn cooldown sàng lọc CV tối đa 50%, nhưng không xóa cooldown gian lận/vắng mặt.

Ngoại lệ phải là sự kiện có lý do, không phải nút “bỏ qua cooldown” miễn phí.

---

## 4. Cạnh tranh ứng viên NPC

### 4.1. Quy mô cạnh tranh

Số ứng viên theo độ hot và cấp bậc:

| Loại vị trí | Ứng viên nộp hồ sơ | Qua CV | Vào test/phỏng vấn | Shortlist |
|---|---:|---:|---:|---:|
| Việc phổ thông/thời vụ | 10–60 | 5–20 | 3–10 | 2–5 |
| Nhân viên văn phòng | 30–150 | 10–35 | 5–15 | 3–6 |
| Chuyên viên/senior | 20–100 | 8–25 | 4–12 | 2–5 |
| Quản lý/chuyên gia hiếm | 8–50 | 5–18 | 3–10 | 2–4 |
| Nghệ thuật/casting | 50–500 | 20–100 | 10–40 | 3–10 |
| Học viện bóng đá | 100–2.000 | 40–300 | 20–80 | 5–25 |
| Đội bóng chuyên nghiệp | 20–300 hồ sơ/agent đề cử | 10–60 | 5–25 trial | 1–5 |

Con số hiển thị cho người chơi là khoảng ước tính hoặc số đã biết qua job board, không nhất thiết lộ toàn bộ pool. Sau khi bị loại, feedback có thể nói “vị trí nhận 128 hồ sơ, 9 người vào phỏng vấn, bạn xếp nhóm 4–6” mà không lộ dữ liệu riêng tư của NPC.

### 4.2. Chất lượng đối thủ

Mỗi ứng viên NPC có điểm tổng hợp theo rubric của vị trí. Phân phối chất lượng phụ thuộc:

- Thương hiệu công ty, lương, phúc lợi, thành phố, remote.
- Ngành đang nóng hay suy thoái.
- Yêu cầu bằng cấp/chứng chỉ càng cao, pool càng ít nhưng chất lượng trung bình càng cao.
- Mùa tuyển dụng, kỳ tốt nghiệp, biến động kinh tế, layoff trong ngành.
- Độ khó game: Khó/Sinh tồn tăng chất lượng đối thủ và giảm số headcount.

Người chơi không đậu chỉ vì vượt một ngưỡng cố định; phải nằm trong nhóm được chọn theo headcount và thứ hạng tương đối, trừ vị trí thiếu người trầm trọng.

### 4.3. Biến động trong quá trình tuyển

- Ứng viên mạnh rút hồ sơ vì nhận offer khác.
- Công ty tăng/giảm headcount, đóng băng tuyển dụng, đổi quản lý tuyển dụng.
- Người được chọn từ chối offer, vị trí mở cho ứng viên dự bị.
- Nhân vật có thể vào waitlist; nếu được gọi lại, vẫn phải xác nhận lịch và điều kiện.
- Đối thủ NPC có thể trở thành đồng nghiệp nếu công ty tuyển nhiều người.
- Tin đồn thị trường và mạng lưới quan hệ cho tín hiệu sớm, nhưng không đảm bảo kết quả.

---

## 5. Quy trình CV → test → phỏng vấn → offer

### 5.1. Chuẩn bị CV và hồ sơ

Người chơi chọn hoặc xây CV theo ngành:

- Thông tin cá nhân, học vấn, chứng chỉ, kinh nghiệm, kỹ năng, dự án, thành tích, ngôn ngữ, người tham chiếu.
- Mỗi CV có phiên bản, ngày cập nhật, mức hoàn thiện và cảnh báo thiếu bằng chứng.
- Khai gian làm tăng điểm sàng lọc ngắn hạn nhưng tạo rủi ro kiểm chứng: gọi người tham chiếu, kiểm tra chứng chỉ, test kỹ năng, background check.
- CV phải khớp tuổi/lịch sử đời: sơ sinh/trẻ em không có CV nghề; học sinh chỉ có hồ sơ học tập/hoạt động; người chưa đủ tuổi lao động bị khóa việc không phù hợp.
- Portfolio nghề sáng tạo, hồ sơ bệnh án mẫu đã ẩn danh, code sample, số liệu bán hàng, video casting hoặc highlight bóng đá đều là bằng chứng riêng theo ngành.

### 5.2. Sàng lọc CV

Kết quả gồm:

- Qua vòng, bị loại, chờ bổ sung hồ sơ, vào waitlist.
- Lý do chính: thiếu chứng chỉ, kinh nghiệm chưa đủ, kỹ năng không khớp, lương kỳ vọng cao, hồ sơ trình bày yếu, đối thủ mạnh hơn.
- Feedback không lộ công thức đầy đủ nhưng đủ hành động: “Cần thêm chứng chỉ X hoặc 1 năm kinh nghiệm Y.”
- Nếu thiếu điều kiện cứng, không cho vào test chỉ vì điểm mềm cao.

### 5.3. Test/bài tập/trial

Theo ngành:

- Công nghệ: thuật toán, debug, system design, code review.
- Y tế: ca lâm sàng, an toàn người bệnh, đạo đức, thủ thuật mô phỏng.
- Giáo dục: soạn bài, dạy thử, xử lý lớp học.
- Tài chính: mô hình, kiểm tra số liệu, phát hiện rủi ro.
- Pháp lý: phân tích hồ sơ, tranh luận, đạo đức nghề.
- Bán hàng/marketing: pitch, xử lý khách khó, lập kế hoạch.
- Diễn viên/ca sĩ: casting, đọc thoại, hát, vũ đạo, chemistry với bạn diễn.
- Thể thao: kiểm tra thể lực, kỹ thuật, chiến thuật, thi đấu thử.
- Lao động phổ thông: an toàn, thao tác, sức bền, đúng giờ.

Test có giới hạn thời gian, mức mệt, nguy cơ gian lận bị phát hiện và feedback theo tiêu chí. Làm lại cùng test trong cooldown không đổi đề/đáp án để farm.

### 5.4. Phỏng vấn nhiều vòng

Tối thiểu theo cấp bậc:

| Cấp bậc | Số vòng |
|---|---:|
| Thời vụ/phổ thông | 1 |
| Junior/nhân viên | 2 |
| Senior/chuyên viên | 2–3 |
| Quản lý/chuyên gia | 3–4 |
| Giám đốc/nghề được cấp phép | 4–5 |
| Cầu thủ chuyên nghiệp | Scout → trial → HLV → y tế → đàm phán |

Mỗi vòng có người phỏng vấn NPC, mục tiêu riêng, câu hỏi theo hồ sơ và callback từ câu trả lời trước. Người chơi chọn cách trả lời, hỏi ngược, thương lượng hoặc thừa nhận điểm yếu. Không có đáp án hoàn hảo cho mọi công ty; văn hóa công ty và tính cách người phỏng vấn ảnh hưởng đánh giá.

Đến muộn, trang phục không phù hợp, thiếu giấy tờ, nói dối, thái độ kém hoặc không chuẩn bị đều có hệ quả. Dời lịch lịch sự trước hạn ít bị phạt hơn vắng mặt.

### 5.5. Kiểm chứng và offer

- Kiểm chứng bằng cấp/chứng chỉ, người tham chiếu, lý lịch tư pháp nếu ngành yêu cầu, khám sức khỏe, quyền lao động/visa.
- Offer gồm lương, giờ làm, địa điểm, thử việc, phúc lợi, điều khoản không cạnh tranh/bảo mật, ngày bắt đầu.
- Người chơi có thể đàm phán lương, chức danh, remote, ngày bắt đầu, thưởng ký hợp đồng. Đàm phán quá tay có thể làm công ty rút offer, đặc biệt khi có ứng viên dự bị mạnh.
- Nhận offer rồi bỏ việc ngay, không đi làm hoặc dùng offer để ép công ty khác đều ảnh hưởng uy tín.
- Thử việc là giai đoạn thật: KPI, mentor, đánh giá 30/60/90 ngày, khả năng không qua thử việc.

### 5.6. Feedback sau thất bại

Mỗi lần bị loại phải có tối thiểu:

1. Vòng bị loại.
2. Một đến ba lý do chính.
3. Mức cạnh tranh của vị trí.
4. Cooldown và ngày được ứng tuyển lại.
5. Gợi ý cải thiện cụ thể: học chứng chỉ, làm dự án, luyện phỏng vấn, giảm lương kỳ vọng, chọn công ty phù hợp hơn.
6. Có thể lưu vào nhật ký nghề nghiệp và tạo mục tiêu học tập.

Feedback của công ty có thể ngắn hoặc xã giao; hệ thống game bổ sung “phân tích của bạn” dựa trên rubric để người chơi hiểu cơ chế mà không phá vỡ tính thực tế.

---

## 6. Chống farm, reload và reroll

- `outcome_seed` được tạo khi nộp hồ sơ và niêm phong theo `character_id + posting_id + application_id + timeline_branch_id`.
- Điểm CV/test/phỏng vấn phụ thuộc lựa chọn và trạng thái nhân vật; reload không đổi câu hỏi, đối thủ, người phỏng vấn hay kết quả nếu lựa chọn không đổi.
- Không thể nộp, xem kết quả, reload rồi nộp lại để lấy pool yếu hơn.
- Không thể rút hồ sơ ngay trước khi bị loại để tránh cooldown nếu đã qua vòng test/phỏng vấn; rút muộn vẫn tính lịch sử.
- Không thể dùng nhiều CV, đổi tên hiển thị hoặc chuyển thành phố để né cooldown.
- Revert về trước quyết định tạo nhánh mới; nhánh cũ vẫn giữ ledger. Nếu lặp lại đúng quyết định và điều kiện, kết quả phải giống cũ.
- Save cũ migration phải giữ application history, cooldown và hợp đồng; không reset để người chơi farm lại.
- Thời gian chờ tuyển dụng vẫn trôi khi nhân vật làm việc khác; không đóng băng thế giới chỉ vì đang chờ kết quả.
- Giới hạn hồ sơ theo ngày và năng lượng ngăn spam; chất lượng hồ sơ giảm khi chuẩn bị quá nhiều trong thời gian ngắn.

---

## 7. Catalog nghề thực tế sâu

### 7.1. Nhóm nghề tối thiểu

Game cần catalog nghề có cấu trúc, không chỉ danh sách tên:

| Nhóm | Ví dụ nghề sâu |
|---|---|
| Công nghệ | Backend, frontend, mobile, DevOps, data, AI/ML, QA, security, product manager |
| Y tế | Bác sĩ, điều dưỡng, dược sĩ, kỹ thuật viên, vật lý trị liệu, tâm lý |
| Giáo dục | Giáo viên, giảng viên, gia sư, quản lý trường, huấn luyện viên |
| Tài chính | Kế toán, kiểm toán, ngân hàng, bảo hiểm, phân tích đầu tư |
| Pháp lý/hành chính | Luật sư, trợ lý pháp lý, công chức, nhân sự, hành chính |
| Kinh doanh | Bán hàng, marketing, chăm sóc khách hàng, vận hành, quản lý cửa hàng |
| Sản xuất/kỹ thuật | Kỹ sư, kỹ thuật viên, xây dựng, điện, cơ khí, logistics |
| Dịch vụ/F&B | Đầu bếp, phục vụ, barista, khách sạn, du lịch, làm đẹp |
| Nông nghiệp/thủ công | Nông dân, chăn nuôi, thủy sản, thợ mộc, thợ may |
| Nghệ thuật/creator | Diễn viên, ca sĩ, nhạc sĩ, streamer, nhà văn, thiết kế |
| Thể thao/esports | Cầu thủ bóng đá, vận động viên, HLV, trọng tài, tuyển thủ esports |
| Giao thông | Tài xế, shipper, phi công, tiếp viên, nhân viên sân bay |
| An ninh/quân đội mô phỏng | Bảo vệ, cảnh sát hư cấu, quân nhân mô phỏng, cứu hỏa |
| Tự do/khởi nghiệp | Freelancer, chủ shop, chủ nhà hàng, founder, nhà đầu tư |

Mỗi nghề có bậc thang riêng, điều kiện vào nghề, chứng chỉ, thu nhập, rủi ro, tuổi đỉnh cao và đường chuyển nghề.

### 7.2. Chuẩn “nghề sâu”

Một nghề chỉ được tính là sâu khi có:

- Ít nhất 5 cấp bậc hoặc giai đoạn nghề.
- Ít nhất 3 vòng tuyển dụng/đào tạo đặc thù.
- Ít nhất 12 scene công việc riêng, có NPC và callback.
- KPI/đánh giá/thăng tiến/PIP/sa thải hoặc cơ chế tương đương.
- Thu nhập, thuế, bảo hiểm, chi phí và phúc lợi.
- Sự kiện rủi ro và bước ngoặt nghề.
- Đường nghỉ hưu/chuyển nghề.

Nghề chưa đạt chuẩn phải ghi là “nghề cơ bản” trong report, không tuyên bố hoàn thành sâu.


---

## 8. Cầu thủ bóng đá chuyên nghiệp

### 8.1. Lộ trình tổng thể

```text
Chơi bóng phong trào/trường học
→ được scout phát hiện hoặc tự ứng tuyển học viện
→ trial học viện
→ đội U9/U11/U13/U15/U17/U19/U21/U23
→ hợp đồng học bổng/học việc/chuyên nghiệp đầu tiên
→ đội dự bị hoặc cho mượn
→ đội một
→ trụ cột/ngôi sao/đội trưởng
→ chuyển nhượng, đội tuyển quốc gia, danh hiệu
→ suy giảm thể chất, chấn thương, mất vị trí
→ giải nghệ
→ HLV, scout, bình luận viên, đại lý, kinh doanh, đào tạo trẻ
```

Không phải nhân vật nào cũng thành cầu thủ chuyên nghiệp. Tài năng bẩm sinh, thể chất, môi trường gia đình, chất lượng học viện, chấn thương, kỷ luật và may mắn đều ảnh hưởng. Game phải cho phép thất bại ở học viện và chuyển sang học văn hóa/nghề khác mà không khóa cuộc đời.

### 8.2. Điều kiện theo tuổi

| Giai đoạn | Tuổi gợi ý | Nội dung |
|---|---:|---|
| Làm quen bóng đá | 4–7 | Chơi ở trường/câu lạc bộ cộng đồng, kỹ năng cơ bản, không hợp đồng |
| Học viện nền tảng | 8–12 | Tuyển chọn nhẹ, học văn hóa bắt buộc, giới hạn giờ tập |
| Học viện phát triển | 13–16 | Trial cạnh tranh, vị trí bắt đầu rõ, học bổng, giám hộ |
| Học viện elite | 17–19 | Hợp đồng học việc, đội trẻ, nguy cơ bị loại cao |
| Chuyên nghiệp trẻ | 18–23 | Đội dự bị/cho mượn/đội một, hợp đồng đầu tiên |
| Đỉnh cao | 24–31 | Trụ cột, chuyển nhượng lớn, đội tuyển |
| Giai đoạn cuối | 32–38+ | Giảm tốc độ/sức bền, vai trò kinh nghiệm, giải nghệ |

Tuổi chỉ là khung tham chiếu; phát triển sớm/muộn, giới tính, vị trí và thể trạng tạo khác biệt. Trẻ vị thành niên phải có người giám hộ, giới hạn giờ tập, học văn hóa, bảo vệ khỏi bóc lột và không có nội dung 18+ trong bối cảnh học viện.

### 8.3. Phát hiện tài năng và ứng tuyển học viện

Kênh vào học viện:

- Scout xem giải trường học/phong trào.
- Ngày tuyển chọn mở của học viện.
- Giáo viên/HLV giới thiệu.
- Gia đình đăng ký trial.
- Video highlight gửi qua nền tảng tuyển trạch.
- Chuyển từ môn thể thao khác khi còn trẻ.
- Học viện liên kết trường học hoặc CLB địa phương.

Trial gồm nhiều buổi, không quyết định bằng một cú sút:

1. Kiểm tra tuổi, sức khỏe, thị lực, tim mạch, tiền sử chấn thương.
2. Kỹ thuật: kiểm soát bóng, chuyền, sút, rê bóng, đánh đầu theo tuổi.
3. Thể chất: tốc độ, tăng tốc, sức bền, bật nhảy, thăng bằng, phối hợp.
4. Chiến thuật: chọn vị trí, quan sát, ra quyết định, pressing, hỗ trợ đồng đội.
5. Thi đấu đối kháng nhiều trận ngắn.
6. Thái độ, kỷ luật, khả năng học, giao tiếp với đồng đội/HLV.
7. Phỏng vấn gia đình/giám hộ, điều kiện đi lại, học văn hóa, chi phí.

Kết quả: nhận học bổng toàn phần/một phần, vào danh sách chờ, mời trial lại sau 6–12 tháng, giới thiệu học viện nhỏ hơn, hoặc bị loại kèm feedback. Cooldown trial cùng học viện mặc định 6 tháng với trẻ em, 12 tháng với học viện elite; không spam trial hằng tuần.

### 8.4. Vị trí và vai trò

Vị trí chính/phụ:

- Thủ môn: phản xạ, bắt bóng, phát bóng, chỉ huy hàng thủ, chơi chân.
- Trung vệ: tranh chấp, không chiến, đọc tình huống, chuyền dài.
- Hậu vệ biên/wing-back: tốc độ, tạt bóng, phòng ngự 1v1, lên công về thủ.
- Tiền vệ phòng ngự: cắt bóng, che chắn, luân chuyển, kỷ luật vị trí.
- Tiền vệ trung tâm/box-to-box: chuyền, pressing, sức bền, xâm nhập.
- Tiền vệ tấn công: sáng tạo, chuyền quyết định, sút xa, rê bóng.
- Tiền đạo cánh: tốc độ, 1v1, tạt/cắt vào trong, pressing.
- Tiền đạo cắm: dứt điểm, làm tường, chạy chỗ, không chiến.
- Hộ công/false nine: liên kết, di chuyển, kiến tạo, ghi bàn.

Nhân vật có vị trí tự nhiên, vị trí phụ, chân thuận, chiều cao/cân nặng, thể hình, phong cách chơi. HLV có thể yêu cầu đổi vị trí; đổi vị trí cần thời gian học và có thể thành bước ngoặt hoặc thất bại.

### 8.5. Chỉ số cầu thủ

Chỉ số hiển thị theo thang 1–99 nhưng phải có độ không chắc chắn khi còn trẻ:

| Nhóm | Chỉ số |
|---|---|
| Kỹ thuật | Kiểm soát, rê bóng, chuyền ngắn/dài, tạt, sút, đánh đầu, đá phạt, penalty |
| Thể chất | Tốc độ, tăng tốc, sức bền, sức mạnh, bật nhảy, thăng bằng, hồi phục |
| Chiến thuật | Chọn vị trí, quan sát, quyết định, pressing, kỷ luật, hiểu hệ thống |
| Tâm lý | Tự tin, tập trung, bản lĩnh, lãnh đạo, kỷ luật, khả năng chịu áp lực |
| Thủ môn | Phản xạ, bắt bóng, đổ người, phát bóng, chỉ huy, chơi chân |
| Tiềm năng | Trần phát triển ước tính, tốc độ trưởng thành, độ ổn định, nguy cơ chấn thương |

Chỉ số không tăng vô hạn bằng cách bấm tập luyện. Tăng trưởng phụ thuộc tuổi, tiềm năng, chất lượng HLV/cơ sở vật chất, thời gian thi đấu, dinh dưỡng, giấc ngủ, chấn thương và mức độ phù hợp bài tập. Tập quá sức làm tăng mệt, chấn thương và giảm phong độ.

### 8.6. Học viện và phát triển trẻ

- Lịch tuần gồm học văn hóa, tập kỹ thuật, thể lực, chiến thuật, thi đấu, hồi phục, gia đình/bạn bè.
- Đánh giá mỗi quý/mùa: giữ học bổng, lên đội tuổi cao hơn, cho mượn học viện đối tác, cảnh báo, loại khỏi học viện.
- Cạnh tranh vị trí với NPC cùng lứa; một số đồng đội trở thành bạn thân, đối thủ hoặc ngôi sao tương lai.
- Gia đình có thể hy sinh tài chính/thời gian; nhân vật chịu áp lực kỳ vọng.
- Học kém, bỏ tập, vi phạm kỷ luật, dùng chất cấm hoặc chấn thương nặng có thể chấm dứt lộ trình.
- Bị loại khỏi học viện không phải game over: có thể xuống học viện nhỏ, bóng đá bán chuyên, học đại học, làm HLV trẻ hoặc chuyển nghề.

### 8.7. CLB, đội bóng và hệ sinh thái

Mỗi CLB hư cấu có:

- Quốc gia/thành phố, sân vận động, sức chứa, cơ sở tập luyện, học viện.
- Hạng đấu, ngân sách, quỹ lương, tham vọng, phong cách chơi, HLV.
- Đội một, đội dự bị, đội trẻ, đội ngũ y tế/scout/agent.
- Danh tiếng, lượng cổ động viên, nhà tài trợ, áp lực truyền thông.
- Chính sách chuyển nhượng: đào tạo trẻ, mua ngôi sao, bán cầu thủ, cho mượn.
- Quan hệ đối thủ, derby, lịch sử danh hiệu.

Hệ giải đấu gồm giải quốc nội, cúp, giải châu lục mô phỏng, đội tuyển trẻ/quốc gia. Lịch thi đấu theo mùa, kỳ chuyển nhượng, đợt tập trung đội tuyển, nghỉ đông/hè tùy quốc gia.

### 8.8. Hợp đồng chuyên nghiệp

Hợp đồng gồm:

- Thời hạn, lương cơ bản theo tuần/tháng, thưởng ra sân/ghi bàn/kiến tạo/sạch lưới/danh hiệu.
- Phí ký hợp đồng, điều khoản giải phóng, điều khoản gia hạn, quyền hình ảnh.
- Nhà ở, xe, vé máy bay, hỗ trợ gia đình, học ngoại ngữ nếu chuyển quốc gia.
- Điều khoản chấn thương, kỷ luật, chất cấm, mạng xã hội, nhà tài trợ cá nhân.
- Vai trò cam kết: dự bị, xoay tua, đá chính, ngôi sao, đội trưởng tương lai.
- Thuế, bảo hiểm, hưu trí, phí agent.

Đàm phán qua agent hoặc tự đàm phán. Lương phải khớp hạng đấu, danh tiếng CLB, tuổi, phong độ, vị trí và thị trường. Cầu thủ trẻ không nhận lương ngôi sao chỉ vì tiềm năng cao.

### 8.9. Chuyển nhượng và cho mượn

- Scout theo dõi phong độ, hợp đồng sắp hết, điều khoản giải phóng, nhu cầu vị trí của CLB mua.
- Tin đồn chuyển nhượng, agent chào hàng, CLB hỏi giá, đàm phán phí, kiểm tra y tế, thỏa thuận cá nhân.
- Người chơi có thể yêu cầu chuyển nhượng, từ chối gia hạn, ở lại cạnh tranh vị trí hoặc chấp nhận cho mượn.
- Cho mượn có mục tiêu: thời gian thi đấu, phát triển vị trí, điều khoản gọi lại, CLB mượn trả lương một phần/toàn phần.
- Chuyển quốc gia cần visa lao động, giấy phép, ngôn ngữ, thích nghi văn hóa, nhà ở và gia đình.
- Chuyển nhượng thất bại vì y tế, phí, giấy phép lao động, HLV đổi ý hoặc cầu thủ từ chối điều khoản.
- Cooldown đàm phán: CLB bị từ chối không quay lại ngay mỗi ngày; thường chờ kỳ chuyển nhượng tiếp theo trừ khi tình hình thay đổi lớn.

### 8.10. Trận đấu

Trận đấu là scene tương tác, không chỉ kết quả ngẫu nhiên:

- Trước trận: đội hình, vai trò, chỉ đạo HLV, thể lực, tâm lý, đối thủ, thời tiết, sân bãi.
- Trong trận: các beat quyết định theo vị trí, ví dụ pressing, chọn vị trí, chuyền/sút, tranh chấp, đá phạt, penalty, cứu thua.
- Người chơi có thể chơi chậm từng beat hoặc skip nhanh; skip không đổi seed kết quả nếu lựa chọn chiến thuật không đổi.
- Chỉ số trận: phút thi đấu, bàn thắng, kiến tạo, cơ hội tạo ra, chuyền chính xác, tranh chấp, cứu thua, thẻ, điểm phong độ.
- Sau trận: đánh giá HLV, truyền thông, cổ động viên, đồng đội, mệt/chấn thương, thưởng.
- Trận lớn có áp lực, khán giả, bình luận, ký ức và callback dài hạn.
- Dự bị không ra sân vẫn có scene khởi động, quan sát, thất vọng, cơ hội vào sân hoặc mâu thuẫn HLV.

Mô phỏng đội bóng phải tôn trọng sức mạnh tập thể. Một cầu thủ giỏi không tự thắng mọi trận; đồng đội NPC, chiến thuật, thẻ đỏ, chấn thương và đối thủ đều ảnh hưởng.

### 8.11. Huấn luyện, phong độ và kỷ luật

- Lịch tập theo tuần: kỹ thuật, thể lực, chiến thuật, hồi phục, phân tích video, gym, dinh dưỡng.
- Phong độ ngắn hạn dao động theo giấc ngủ, stress, quan hệ, truyền thông, thời gian thi đấu.
- HLV đánh giá thái độ, đúng giờ, tuân thủ chiến thuật, cạnh tranh vị trí.
- Vi phạm: đi muộn, tiệc tùng, phát ngôn mạng xã hội, xung đột đồng đội, từ chối tập, doping.
- Kỷ luật gồm cảnh cáo, phạt lương, dự bị, loại khỏi đội hình, chấm dứt hợp đồng.
- Doping/chất cấm có kiểm tra, án phạt dài, mất danh tiếng và ảnh hưởng sức khỏe; không phải đường tắt an toàn.

### 8.12. Chấn thương và y tế thể thao

Chấn thương có loại, mức độ, thời gian hồi phục và di chứng:

- Va chạm nhẹ, căng cơ, bong gân, gãy xương, dây chằng, chấn động não, đau mãn tính.
- Nguy cơ tăng khi quá tải, lịch thi đấu dày, sân xấu, thể lực kém, tuổi cao, tiền sử chấn thương.
- Chẩn đoán, phẫu thuật hay điều trị bảo tồn, vật lý trị liệu, trở lại tập luyện, trở lại thi đấu.
- Ép ra sân sớm có thể tái phát và rút ngắn sự nghiệp.
- CLB, bảo hiểm, lương trong thời gian chấn thương và áp lực mất vị trí đều được mô phỏng.
- Chấn thương nặng có thể buộc giải nghệ sớm; cần hỗ trợ tâm lý và chuyển nghề.

### 8.13. Lương, tài chính và danh tiếng

- Thu nhập: lương, thưởng trận/danh hiệu, tài trợ, quảng cáo, mạng xã hội, bản quyền hình ảnh.
- Chi phí: agent, thuế, nhà ở, xe, gia đình, bảo hiểm, đầu tư, lối sống.
- Danh tiếng ảnh hưởng fan, tài trợ, truyền thông, quan hệ, áp lực và cơ hội sau giải nghệ.
- Scandal, phát ngôn, đời tư, chuyển nhượng gây tranh cãi có thể làm mất tài trợ.
- Cầu thủ trẻ cần quản lý tiền; tiêu xài quá mức, bị lừa đầu tư, nuôi gia đình quá sức là sự kiện thực tế.
- Điểm danh tiếng/thân mật cộng ít, không farm bằng đăng bài lặp lại.

### 8.14. Đội tuyển và danh hiệu

- Đội tuyển trẻ theo tuổi, đội tuyển quốc gia dựa trên quốc tịch, phong độ, vị trí cạnh tranh và HLV.
- Giải trẻ, vòng loại, giải châu lục/thế giới mô phỏng bằng tên hư cấu.
- Danh hiệu CLB/cá nhân: vô địch giải, cúp, vua phá lưới, cầu thủ xuất sắc, đội hình tiêu biểu.
- Thất bại ở trận chung kết, bị loại khỏi danh sách đội tuyển, chấn thương trước giải lớn là bước ngoặt cảm xúc.
- Quốc tịch thứ hai, nhập tịch, lựa chọn đội tuyển có điều kiện pháp lý và hệ quả danh tiếng.

### 8.15. Giải nghệ và nghề thứ hai

Giải nghệ có thể do tuổi, chấn thương, mất hợp đồng, hết động lực hoặc lựa chọn chủ động:

- Trận chia tay, lễ tri ân, hồi tưởng sự nghiệp, Life Recap thể thao.
- Nghề sau giải nghệ: HLV, trợ lý, scout, giám đốc thể thao, bình luận viên, agent, đào tạo học viện, kinh doanh, creator.
- Cần chứng chỉ HLV, kinh nghiệm, mạng lưới quan hệ; ngôi sao cũ không tự động thành HLV giỏi.
- Sức khỏe sau giải nghệ: đau khớp, cân nặng, tâm lý mất bản sắc, tài chính.
- Con cái có thể vào học viện nhưng không tự thừa hưởng toàn bộ chỉ số; gene và môi trường chỉ ảnh hưởng một phần.

---

## 9. UI/UX tuyển dụng và bóng đá

### 9.1. Hub Nghề nghiệp

- Tab: Việc đang làm, Tìm việc, Hồ sơ ứng tuyển, CV/Portfolio, Lịch hẹn, Cooldown, Học chứng chỉ, Lịch sử nghề.
- Mỗi hồ sơ hiện trạng thái, vòng hiện tại, ngày nộp, ngày phản hồi dự kiến, bước tiếp theo.
- Tin tuyển dụng hiện lương, địa điểm, yêu cầu cứng, mức cạnh tranh ước tính, hạn nộp, số vòng.
- Nút Apply bị khóa phải hiện lý do và ngày mở lại, không chỉ màu xám.
- Bộ lọc theo ngành, cấp bậc, lương, thành phố, remote, độ phù hợp, còn hạn.
- Không dùng nền trắng trống cho avatar công ty/NPC; dùng background/pattern lung linh random theo seed, avatar painted A.

### 9.2. Màn hình hồ sơ ứng tuyển

- Timeline vòng tuyển dụng, feedback, lịch hẹn, tài liệu đã nộp.
- Cảnh báo deadline test/phỏng vấn/offer.
- Hành động: bổ sung hồ sơ, xác nhận lịch, xin dời lịch, rút hồ sơ, đàm phán offer.
- Sau thất bại: lý do, cooldown, gợi ý cải thiện, nút tạo mục tiêu học tập.

### 9.3. Hub Bóng đá

- Hồ sơ cầu thủ: avatar full-body, vị trí, chỉ số, tiềm năng ước tính, thể lực, chấn thương, hợp đồng.
- Đội bóng: đội hình, lịch thi đấu, bảng xếp hạng, đồng đội, HLV, cạnh tranh vị trí.
- Học viện: lịch học/tập, đánh giá quý, học bổng, nguy cơ bị loại.
- Chuyển nhượng: tin đồn, offer, agent, điều khoản, kiểm tra y tế.
- Trận đấu: scene 2D live-action, beat tương tác, skip nhanh, thống kê sau trận.
- Sự nghiệp: danh hiệu, số trận/bàn/kiến tạo, đội tuyển, thu nhập, Life Recap.

---

## 10. Cân bằng mục tiêu

Mô phỏng cân bằng tối thiểu 1.000 cuộc đời/seed cho mỗi độ khó:

- Nhân vật trung bình nộp hồ sơ phù hợp: tỷ lệ qua CV 25–45%, nhận offer sau 4–10 hồ sơ chất lượng.
- Nhân vật yếu/thiếu chứng chỉ: qua CV dưới 15% ở vị trí chuyên môn.
- Nhân vật mạnh/đúng ngành: qua CV 50–70%, nhưng vị trí top vẫn có cạnh tranh.
- Không thể nhận việc senior lương cao trong tuần đầu chỉ bằng spam hồ sơ.
- Thất bại 3–5 lần liên tiếp phải mở gợi ý học tập/chuyển hướng, không để người chơi bế tắc.
- Học viện elite: chỉ một thiểu số trẻ có tài năng/kỷ luật được nhận; học viện địa phương dễ hơn rõ rệt.
- Từ học viện elite lên đội một là bước lọc lớn; nhiều cầu thủ phải cho mượn, xuống hạng hoặc giải nghệ sớm.
- Cầu thủ trung bình không đạt lương ngôi sao; thu nhập tăng theo hạng đấu, phong độ và danh tiếng.
- Chấn thương nặng không xảy ra quá thường xuyên vô cớ, nhưng quá tải và tuổi cao làm tăng rủi ro rõ rệt.

---

## 11. Acceptance tests

### 11.1. Tuyển dụng khó và cooldown

- `RECRUIT-01`: Tin tuyển dụng có vòng đời mở/đóng; tin hết hạn không thể apply bằng reload/deep-link.
- `RECRUIT-02`: Giới hạn hồ sơ mới/ngày và hồ sơ active đúng theo độ khó.
- `RECRUIT-03`: Nộp hồ sơ tốn thời gian game và năng lượng; spam làm giảm chất lượng hồ sơ.
- `RECRUIT-04`: Không nộp trùng cùng vị trí bằng nhiều CV để tăng xác suất.
- `RECRUIT-05`: Thiếu điều kiện cứng bị loại ở sàng lọc, không vào test nhờ điểm mềm.
- `RECRUIT-06`: Bị loại CV tạo cooldown 60 ngày cùng vị trí/công ty ở độ khó Thường và UI hiện ngày mở lại.
- `RECRUIT-07`: Bị loại test/phỏng vấn tạo cooldown đúng bảng; cooldown phạm vi phòng ban/công ty áp dụng đúng tình huống.
- `RECRUIT-08`: Vắng phỏng vấn không báo và khai gian tạo cooldown dài hơn bị loại bình thường.
- `RECRUIT-09`: Cooldown không bị xóa bởi reload, đổi CV, chuyển thành phố, export/import hoặc save migration.
- `RECRUIT-10`: Ngoại lệ mời ứng tuyển lại chỉ xảy ra bằng sự kiện có lý do, không có nút bỏ qua miễn phí.
- `RECRUIT-11`: Hồ sơ có trạng thái chờ phản hồi, lịch hẹn, deadline và không treo vô hạn.
- `RECRUIT-12`: Rút hồ sơ muộn sau test/phỏng vấn vẫn ghi lịch sử và không né cooldown hoàn toàn.

### 11.2. Cạnh tranh NPC và quy trình đánh giá

- `RECRUIT-13`: Mỗi tin tuyển có pool ứng viên NPC theo seed; mở lại màn hình không sinh pool mới.
- `RECRUIT-14`: Số ứng viên và chất lượng đối thủ tăng theo lương/thương hiệu/độ hot; vị trí top khó hơn vị trí thường.
- `RECRUIT-15`: Người chơi phải xếp trong nhóm được chọn theo headcount, không chỉ vượt ngưỡng cố định.
- `RECRUIT-16`: Ứng viên NPC có thể rút hồ sơ, nhận offer khác, từ chối offer và mở cơ hội cho waitlist.
- `RECRUIT-17`: CV có phiên bản, bằng chứng, cảnh báo khai gian và kiểm chứng người tham chiếu/chứng chỉ.
- `RECRUIT-18`: Test theo ngành có deadline, rubric, feedback và chống làm lại để farm đáp án.
- `RECRUIT-19`: Phỏng vấn nhiều vòng có NPC, câu hỏi theo hồ sơ, callback và đánh giá văn hóa công ty.
- `RECRUIT-20`: Đến muộn/vắng mặt/thiếu giấy tờ/nói dối có hệ quả khác nhau; dời lịch lịch sự ít phạt hơn vắng mặt.
- `RECRUIT-21`: Offer gồm lương, thử việc, phúc lợi, điều khoản và hạn phản hồi; đàm phán quá tay có thể mất offer.
- `RECRUIT-22`: Nhận offer rồi không đi làm ảnh hưởng uy tín và cooldown công ty.
- `RECRUIT-23`: Thử việc có KPI/mentor/đánh giá 30-60-90 ngày và khả năng không qua thử việc.
- `RECRUIT-24`: Feedback thất bại gồm vòng loại, lý do, cạnh tranh, cooldown và gợi ý cải thiện cụ thể.

### 11.3. Chống farm/reload và cân bằng

- `RECRUIT-25`: Reload không đổi đối thủ, câu hỏi, người phỏng vấn hoặc kết quả nếu lựa chọn không đổi.
- `RECRUIT-26`: Revert lặp đúng quyết định không reroll; đổi quyết định thật tạo nhánh timeline riêng.
- `RECRUIT-27`: Save cũ migration giữ application history, cooldown, hợp đồng và lịch hẹn.
- `RECRUIT-28`: Mô phỏng cân bằng cho thấy nhân vật trung bình cần nhiều hồ sơ chất lượng mới có offer; spam không hiệu quả hơn chuẩn bị kỹ.
- `RECRUIT-29`: Điểm cộng tuyển dụng tuân thủ chuẩn cộng ít và giảm khi lặp lại.
- `RECRUIT-30`: UI desktop/mobile hiện rõ trạng thái, deadline, cooldown và lý do khóa Apply, không tràn ngang.

### 11.4. Nghề thực tế sâu

- `CAREERX-01`: Catalog nghề có nhóm ngành, cấp bậc, điều kiện, chứng chỉ, thu nhập, rủi ro và đường chuyển nghề.
- `CAREERX-02`: Nghề được gọi là sâu phải có ít nhất 5 cấp bậc, 3 vòng tuyển/đào tạo, 12 scene riêng, KPI/đánh giá và rủi ro nghề.
- `CAREERX-03`: Tuổi/học vấn/chứng chỉ/giấy phép khóa đúng nghề; trẻ em không có CV/hợp đồng người lớn.
- `CAREERX-04`: Thu nhập theo giờ/tháng/dự án/trận đấu có thuế, bảo hiểm, phúc lợi và chi phí nghề.
- `CAREERX-05`: NPC đồng nghiệp/quản lý/đối thủ có ký ức, callback và có thể gặp lại ở công ty khác.
- `CAREERX-06`: Thăng tiến, PIP, sa thải, mất giấy phép, burnout và chuyển nghề muộn đều có luồng chơi được.

### 11.5. Bóng đá: học viện và phát triển

- `FOOT-01`: Nhân vật trẻ có thể vào bóng đá qua scout, trial mở, giới thiệu, video highlight hoặc học viện địa phương.
- `FOOT-02`: Trial học viện gồm y tế, kỹ thuật, thể chất, chiến thuật, thi đấu đối kháng và phỏng vấn giám hộ.
- `FOOT-03`: Bị loại trial có feedback, cooldown 6–12 tháng và gợi ý học viện nhỏ hơn/luyện tập.
- `FOOT-04`: Học viện có lịch học văn hóa, tập luyện, thi đấu, hồi phục và đánh giá quý/mùa.
- `FOOT-05`: Cầu thủ trẻ có thể bị loại khỏi học viện, xuống học viện nhỏ, chuyển bóng đá bán chuyên hoặc đổi nghề.
- `FOOT-06`: Vị trí chính/phụ, chân thuận, thể hình và phong cách chơi ảnh hưởng chỉ số/trận đấu.
- `FOOT-07`: Chỉ số kỹ thuật/thể chất/chiến thuật/tâm lý/thủ môn và tiềm năng hiển thị có độ không chắc chắn khi còn trẻ.
- `FOOT-08`: Tập luyện tăng chỉ số theo tiềm năng/HLV/cơ sở vật chất/thời gian thi đấu; tập quá sức gây mệt/chấn thương.
- `FOOT-09`: Cạnh tranh vị trí với NPC cùng lứa; đồng đội có thể thành bạn, đối thủ hoặc ngôi sao tương lai.
- `FOOT-10`: Trẻ vị thành niên có giám hộ, giới hạn giờ tập, học văn hóa và bảo vệ khỏi bóc lột.

### 11.6. Bóng đá: CLB, hợp đồng, chuyển nhượng

- `FOOT-11`: CLB hư cấu có hạng đấu, ngân sách, quỹ lương, HLV, học viện, sân, phong cách và chính sách chuyển nhượng.
- `FOOT-12`: Hợp đồng gồm thời hạn, lương, thưởng, điều khoản giải phóng, quyền hình ảnh, thuế/bảo hiểm và vai trò cam kết.
- `FOOT-13`: Lương khớp hạng đấu, tuổi, phong độ, vị trí, danh tiếng và thị trường; cầu thủ trẻ không nhận lương ngôi sao vô cớ.
- `FOOT-14`: Chuyển nhượng có scout, tin đồn, đàm phán phí, kiểm tra y tế, thỏa thuận cá nhân và khả năng thất bại.
- `FOOT-15`: Cho mượn có mục tiêu thi đấu, điều khoản gọi lại và phân chia lương.
- `FOOT-16`: Chuyển quốc gia cần visa/giấy phép lao động, ngôn ngữ, nhà ở và thích nghi văn hóa.
- `FOOT-17`: Yêu cầu chuyển nhượng/từ chối gia hạn ảnh hưởng quan hệ CLB, fan và giá trị thị trường.
- `FOOT-18`: CLB bị từ chối không quay lại spam mỗi ngày; đàm phán lại theo kỳ chuyển nhượng hoặc biến cố lớn.

### 11.7. Bóng đá: trận đấu, chấn thương, sự nghiệp

- `FOOT-19`: Trận đấu có scene trước/trong/sau trận, beat theo vị trí, chơi chậm hoặc skip nhanh không reroll seed.
- `FOOT-20`: Thống kê trận gồm phút, bàn, kiến tạo, chuyền, tranh chấp/cứu thua, thẻ, điểm phong độ và thưởng.
- `FOOT-21`: Sức mạnh tập thể, chiến thuật, đồng đội NPC, đối thủ, thẻ đỏ và chấn thương ảnh hưởng kết quả; một ngôi sao không thắng mọi trận.
- `FOOT-22`: Dự bị không ra sân vẫn có scene, đánh giá HLV và hệ quả tâm lý/cạnh tranh vị trí.
- `FOOT-23`: Lịch tập, phong độ, kỷ luật, truyền thông và đời sống ảnh hưởng thi đấu; doping có kiểm tra và án phạt dài.
- `FOOT-24`: Chấn thương có loại/mức độ/thời gian hồi phục/di chứng; ép ra sân sớm tăng tái phát.
- `FOOT-25`: Lương/thưởng/tài trợ/thuế/agent/chi phí lối sống được mô phỏng; danh tiếng ảnh hưởng tài trợ và áp lực.
- `FOOT-26`: Đội tuyển trẻ/quốc gia, danh hiệu CLB/cá nhân và thất bại trận lớn có callback dài hạn.
- `FOOT-27`: Giải nghệ do tuổi/chấn thương/mất hợp đồng/chủ động đều có scene và Life Recap thể thao.
- `FOOT-28`: Nghề sau giải nghệ gồm HLV/scout/bình luận/agent/đào tạo/kinh doanh và cần chứng chỉ/kinh nghiệm phù hợp.
- `FOOT-29`: Con cái vào học viện không tự thừa hưởng toàn bộ chỉ số; gene/môi trường chỉ ảnh hưởng một phần.
- `FOOT-30`: Hub Bóng đá desktop/mobile hiện hồ sơ, chỉ số, đội hình, lịch, hợp đồng, chuyển nhượng, chấn thương và sự nghiệp không tràn ngang.

---

## 12. Thứ tự triển khai đề xuất

### Đợt 1 — Tuyển dụng khó dùng chung

1. `JobPosting`, `Application`, `CandidateNPC`, ledger/cooldown.
2. Giới hạn hồ sơ, CV, sàng lọc, test, phỏng vấn, offer, feedback.
3. UI hub nghề nghiệp và màn hình hồ sơ ứng tuyển.
4. Chống reload/reroll và migration save cũ.

### Đợt 2 — Nghề sâu mẫu

1. Bóng đá học viện → đội một → chuyển nhượng/trận đấu/chấn thương/giải nghệ.
2. Chuẩn hóa một nghề văn phòng, một nghề y tế, một nghề sáng tạo theo cùng framework.
3. Catalog nghề còn lại gắn cấp bậc/chứng chỉ/scene/KPI tối thiểu.

### Đợt 3 — Cân bằng và nội dung dài hạn

1. Mô phỏng 1.000 cuộc đời/seed cho tuyển dụng và bóng đá.
2. Bổ sung scene nghề, NPC đối thủ/đồng nghiệp, callback nhiều năm.
3. Kiểm chứng UI thật desktop/mobile, save cũ, tải lạnh, console và hiệu năng.

## 13. Điều kiện nghiệm thu tổng thể

Chỉ tuyên bố hoàn thành khi builder lái UI thật trọn các luồng:

- Nộp hồ sơ phù hợp, chờ sàng lọc, làm test, phỏng vấn nhiều vòng, nhận/từ chối offer.
- Bị loại ở CV/test/phỏng vấn, xem feedback/cooldown, không thể apply lại trước ngày mở.
- Cạnh tranh với pool NPC, vào waitlist hoặc được gọi lại khi ứng viên khác rút.
- Reload/revert không reroll kết quả; save cũ giữ cooldown/hồ sơ.
- Trẻ vào trial học viện, bị loại hoặc được nhận, học/tập/thi đấu, lên đội trẻ.
- Cầu thủ ký hợp đồng, cho mượn/chuyển nhượng, đá trận tương tác/skip, chấn thương/hồi phục.
- Giải nghệ và chuyển nghề thứ hai.
- Screenshot desktop/mobile, console error, tải lạnh và số lượng nghề sâu thực tế được report tách rõ đã kiểm chứng/một phần/chưa đạt.
