# Một Đời — Sự kiện & bối cảnh nghề nghiệp chống click nhàm chán

> Mục đích: biến công việc từ "click Làm việc → +tiền/+KPI" thành **chuỗi scene có bối cảnh**: địa điểm thật, NPC có tên/mood/ký ức, vấn đề cụ thể, lựa chọn nhiều lượt, hệ quả trì hoãn và callback. Tài liệu này bổ sung cho `career-depth.md` (tuyển dụng/KPI/thăng chức/PIP), `npc-contexts-dialogue.md`, `interactive-dialogue-turns.md`, `point-balance-context.md`, `payroll-tax-insurance.md`, `education-credentials.md`. Đây là đặc tả triển khai/nghiệm thu, không tự chứng minh tính năng đã có trong game.

## 0. Nguyên tắc chống nhàm chán

### 0.1. Không nút bấm vô hồn
- [ ] **Cấm** hành động nghề chỉ gồm: bấm nút → toast "+X tiền, +Y KPI". Mọi ca làm việc có ý nghĩa phải mở ít nhất một scene: bối cảnh (ở đâu, lúc nào, ai có mặt) + vấn đề/mục tiêu + lựa chọn.
- [ ] Hành động lặp thường nhật (chấm công, check mail, họp standup) được phép rút gọn thành **vignette 1 lượt** nhưng vẫn có nội dung thay đổi theo ngày/NPC/trạng thái, không lặp nguyên văn quá 2 lần liên tiếp.
- [ ] Mỗi ngày làm việc gồm nhịp: **mở ca** (bối cảnh + ưu tiên) → 1–3 **scene chính** → các vignette xen kẽ → **kết ca** (tổng kết, hệ quả, hẹn callback). Người chơi chọn phân bổ thời gian/năng lượng giữa các việc, không làm hết mọi thứ.
- [ ] Thời gian game trôi thật trong scene: scene tốn 15 phút – 4 giờ game tùy loại; đồng hồ header chạy, quá giờ tan ca thì tính tăng ca/burnout theo `payroll-tax-insurance.md`.
- [ ] Điểm cộng ít theo ngữ cảnh (`point-balance-context.md`): thường +0–2, tốt +2–4, bước ngoặt +5–8; lặp cùng một cách giải quyết giảm dần 100% → 65% → 40% → 25% → 10–15%.

### 0.2. Sáu trụ cột cốt truyện áp vào nghề
1. **Storylet khớp trạng thái**: sự kiện chỉ kích hoạt khi khớp ngành, level, công ty, KPI hiện tại, quan hệ NPC, mùa/vụ, tình hình tài chính công ty.
2. **NPC có đời sống/ký ức**: sếp, đồng nghiệp, khách hàng nhớ cách người chơi xử lý lần trước; callback sau ngày/tuần/tháng.
3. **Đánh đổi không đáp án hoàn hảo**: nhanh vs chất lượng, trung thực vs KPI, giúp đồng nghiệp vs việc của mình, nhận dự án lớn vs burnout/gia đình.
4. **Nhịp vi mô–chu kỳ–bước ngoặt**: vignette ngày → dự án tuần/tháng → đánh giá quý, khủng hoảng, thăng chức, PIP, sa thải, nhảy việc.
5. **Đời thường xen kịch tính**: cafe sáng, sinh nhật đồng nghiệp, máy in hỏng — xen deadline cháy, khách khiếu nại, kiểm toán, tai nạn lao động.
6. **Bản sắc tích lũy**: trait nghề (cẩn thận, liều, khéo ngoại giao, tham vọng), danh tiếng ngành, portfolio và "phong cách làm việc" hình thành từ lựa chọn lặp lại.

### 0.3. Công bằng và minh bạch
- [ ] Trước lựa chọn rủi ro, UI gợi ý định tính: kỹ năng liên quan, mức rủi ro (thấp/trung/cao), ai sẽ biết, tốn bao lâu; không hiện % thắng chính xác.
- [ ] Thất bại phải có lý do đọc được: thiếu kỹ năng X, NPC đang khó chịu vì việc Y, công ty hết ngân sách, thị trường xấu — không "random xui" vô cớ.
- [ ] Mọi hệ quả lớn (kỷ luật, PIP, sa thải, kiện tụng, tai nạn) có **tín hiệu báo trước** ít nhất một scene và cơ hội phòng ngừa/khắc phục.
- [ ] Độ khó Dễ/Thường/Khó/Sinh tồn đổi tần suất biến cố xấu, độ gắt KPI, ngân sách công ty, cơ hội thăng tiến; không đổi khóa tuổi/giấy phép/an toàn.

---

## 1. Kiến trúc scene nghề nghiệp

### 1.1. Cấu trúc một scene
```ts
type CareerScene = {
  id: string;
  industry: string[];          // ngành áp dụng, hoặc 'any'
  roleTags: string[];          // vai trò: dev, nurse, actor, driver...
  levelRange: [number, number];// cấp bậc nhân vật
  companyTypes: string[];      // startup, sme, corp, state, hospital, studio...
  location: string;            // văn phòng, bệnh viện, phim trường, nhà xưởng...
  trigger: SceneTrigger;       // điều kiện trạng thái + trọng số + cooldown
  cast: CastSlot[];            // NPC vai: sếp, đồng nghiệp, khách, đối thủ...
  beats: SceneBeat[];          // 2–8 lượt: thoại/vấn đề → lựa chọn → phản ứng
  choices: SceneChoice[];      // mỗi lựa chọn: kỹ năng, chi phí giờ/năng lượng, hệ quả
  outcomes: OutcomeRule[];     // KPI, tiền, quan hệ, danh tiếng, sức khỏe, ký ức
  callbacks: CallbackSpec[];   // hẹn sự kiện nối tiếp sau X ngày/tuần
  rarity: 'daily'|'weekly'|'monthly'|'milestone'|'crisis';
};
```

- [ ] Scene ngắn (vignette): 1–2 lượt. Scene thường: 3–5 lượt. Scene lớn (khủng hoảng, đàm phán, bảo vệ dự án, casting, phiên tòa, cấp cứu): 6–12 lượt, có checkpoint hỏi ý và điểm rẽ nhánh.
- [ ] Mỗi lượt: **thoại/mô tả bối cảnh → câu hỏi hoặc tình huống → 2–4 đáp án** khác nhau thật về cách tiếp cận (kỹ thuật, ngoại giao, liều lĩnh, né tránh, nhờ giúp), không phải 4 cách nói cùng một việc.
- [ ] NPC phản ứng theo tính cách, mood, quan hệ, ký ức và lợi ích riêng; cùng một lựa chọn cho kết quả khác nhau với NPC khác nhau.
- [ ] Người chơi có thể **rút lui/hoãn/đặt ranh giới** trong scene xã hội; rút lui có hệ quả nhẹ thay vì khóa cứng.

### 1.2. Bộ máy chọn sự kiện (director)
- [ ] Mỗi ca làm việc, director chấm điểm ứng viên scene theo: khớp ngành/level/công ty, KPI đang thiếu, quan hệ NPC liên quan, sự kiện đang treo (callback đến hạn), mùa/vụ ngành, tình hình công ty, trait nhân vật.
- [ ] Chống lặp: scene vừa chơi bị giảm trọng số mạnh trong 7–30 ngày game tùy rarity; biến thể thoại/bối cảnh phải đổi (NPC khác, địa điểm khác, mức độ khác) nếu lặp.
- [ ] Callback đến hạn **ưu tiên hơn** scene random: hứa với khách, nợ báo cáo, đồng nghiệp nhờ vả, sếp hẹn đánh giá — đến ngày là nổ.
- [ ] Trần mật độ: tối đa 1 scene khủng hoảng/ngày, 2–3 scene chính/ngày làm việc; ngày nghỉ chỉ có sự kiện nhẹ (tin nhắn công việc, cơ hội freelance) và người chơi được từ chối không phạt nặng.
- [ ] Seed deterministic theo save: reload/revert không reroll kết quả scene đã chốt; nhánh timeline riêng có seed riêng.

### 1.3. Gắn với KPI và chu kỳ đánh giá
- [ ] Mỗi scene chính gắn 1–2 KPI của vị trí (xem `career-depth.md`): chất lượng, tốc độ, doanh số, hài lòng khách, an toàn, tuân thủ, hợp tác.
- [ ] Kết quả scene ghi vào **ledger KPI** có nguồn: ngày, scene, lựa chọn, điểm cộng/trừ ít theo ngữ cảnh, NPC chứng kiến. Đánh giá quý/năm đọc từ ledger, không phải một con số bí ẩn.
- [ ] KPI tụt dưới ngưỡng → scene cảnh báo của sếp → kế hoạch cải thiện/PIP có scene theo dõi hằng tuần → đạt thì gỡ, không đạt thì sa thải có quy trình.
- [ ] KPI vượt xa + quan hệ tốt + ngân sách công ty đủ → scene đề cử thăng chức/tăng lương, có đàm phán nhiều lượt; công ty khó khăn thì hoãn kèm lý do và callback.

---

## 2. NPC nghề nghiệp

- [ ] Mỗi công ty có dàn NPC bền vững: sếp trực tiếp, sếp cấp trên, 3–8 đồng nghiệp cùng phòng, 1–3 đối thủ cạnh tranh thăng chức, HR, khách hàng/đối tác recurring theo ngành, mentor (nếu có).
- [ ] NPC có: level, kỹ năng, KPI riêng, tính cách, tham vọng, mood theo ngày, lịch bận, quan hệ với người chơi (thân/thích/tin/tôn trọng/ghen), ký ức sự kiện nghề, đời sống riêng (ốm, nghỉ phép, thăng chức, nghỉ việc, kết hôn...).
- [ ] NPC chủ động: nhờ giúp, rủ cafe/ăn trưa, cảnh báo tin đồn, giới thiệu việc, mời dự án phụ, nhắn tin ngoài giờ (có giới hạn tần suất, người chơi đặt ranh giới được).
- [ ] NPC tương tác lẫn nhau: đồng nghiệp mâu thuẫn, sếp thiên vị, khách phàn nàn về người khác — người chơi bị kéo vào làm trung gian/chứng kiến.
- [ ] Giới hạn tương tác sâu mỗi ngày theo `relationship-consent-daily-limits.md`: năng lượng xã hội, lịch NPC, chống spam xin xỏ/farm quan hệ; điểm quan hệ cộng ít.
- [ ] Đồng nghiệp có thể thành bạn, bạn đời, đối tác khởi nghiệp, người giới thiệu việc ở công ty khác — nối sang hệ quan hệ/gia đình.
- [ ] Khi nghỉ việc/nhảy việc: scene chia tay, bàn giao, giữ liên lạc hay cắt đứt; danh tiếng và reference đi theo.

---

## 3. Sự kiện theo ngành (catalog tối thiểu)

Mỗi ngành tối thiểu **12 scene thường + 4 scene lớn + 6 vignette**, viết riêng theo bối cảnh ngành, không đổi tên ngành cho cùng một khung. Dưới đây là khung bắt buộc; builder mở rộng thêm.

### 3.1. Công nghệ / phần mềm
- Scene thường: bug production lúc nửa đêm, review code của đồng nghiệp khó tính, khách đổi yêu cầu phút chót, họp ước lượng bị ép deadline, máy chủ quá tải ngày sale, junior hỏi bài, tranh luận kiến trúc, deploy thất bại phải rollback.
- Scene lớn: sự cố mất dữ liệu/khách hàng lớn đe dọa hủy hợp đồng, bảo vệ dự án trước ban giám đốc, rò rỉ bảo mật phải ứng phó, đàm phán tăng lương bằng offer đối thủ.
- KPI: chất lượng code, tốc độ giao, số bug lọt, hài lòng khách nội bộ, hợp tác review.
- Bối cảnh: văn phòng, phòng họp, chat nhóm, on-call tại nhà; NPC: tech lead, PM, QA, khách hàng, junior.

### 3.2. Y tế
- Scene thường: ca trực đông bệnh nhân, người nhà bệnh nhân bức xúc, thiếu thuốc/vật tư, đồng nghiệp nhờ đổi ca, hồ sơ bệnh án sai sót, bệnh nhân từ chối điều trị, tư vấn lối sống khó nghe.
- Scene lớn: cấp cứu đa chấn thương, dịch bệnh bùng phát, sai sót y khoa phải báo cáo trung thực hay che giấu, kiện tụng y tế, quyết định phân bổ giường/ICU khan hiếm.
- KPI: an toàn người bệnh, tuân thủ quy trình, hài lòng bệnh nhân, hồ sơ chính xác. Thiếu chứng chỉ hành nghề = hard gate, không được làm việc lâm sàng.
- Hệ quả sức khỏe/stress ca đêm, nguy cơ lây nhiễm, burnout thật.

### 3.3. Giáo dục
- Scene thường: học sinh cá biệt, phụ huynh khiếu nại điểm, giáo án bị kiểm tra, đồng nghiệp nhờ dạy thay, học sinh giỏi cần bồi dưỡng, bạo lực học đường phải xử lý, thiếu thiết bị dạy học.
- Scene lớn: thi cử gian lận tập thể, học sinh khủng hoảng tâm lý, kiểm định trường, tranh suất biên chế/thăng hạng.
- KPI: chất lượng giảng dạy, tiến bộ học sinh, hài lòng phụ huynh, hồ sơ/sổ sách.

### 3.4. Tài chính / ngân hàng / bảo hiểm
- Scene thường: khách VIP đòi ưu đãi ngoài quy định, hồ sơ vay có dấu hiệu gian lận, chỉ tiêu thẻ/tín dụng cuối tháng, kiểm toán nội bộ, khách mất tiền đầu tư đến chất vấn, đồng nghiệp "mượn" khách.
- Scene lớn: khủng hoảng thanh khoản chi nhánh, phát hiện rửa tiền, sập thị trường khách hoảng loạn, đàm phán khoản vay doanh nghiệp lớn.
- KPI: doanh số, nợ xấu, tuân thủ, hài lòng khách. Gian lận KPI có rủi ro pháp lý/thu hồi chứng chỉ.

### 3.5. Pháp lý
- Scene thường: khách hàng giấu thông tin, đối tác đàm phán cứng, hồ sơ thiếu chứng cứ, deadline nộp đơn, đồng nghiệp tranh vụ việc, thân chủ muốn làm trái luật.
- Scene lớn: phiên tòa nhiều lượt (hỏi đáp, tranh luận, bằng chứng bất ngờ), hòa giải vụ lớn, xung đột lợi ích.
- KPI: thắng/thua vụ, hài lòng thân chủ, tuân thủ đạo đức nghề.

### 3.6. Nghệ thuật / diễn viên / creator
- Scene thường: casting bị chê ngoại hình/kỹ năng, đạo diễn đổi kịch bản, bạn diễn khó hợp tác, quay đêm liên tục, fan nhận ra ngoài đời, nhãn hàng mời quảng cáo sản phẩm đáng ngờ, bình luận tiêu cực viral.
- Scene lớn: phim A/B/C quyết định danh tiếng, scandal truyền thông, đàm phán hợp đồng độc quyền, giải thưởng/đề cử, khủng hoảng hủy show.
- KPI: doanh thu, đánh giá, lượng fan, uy tín. Pack creator 18+ tách riêng, opt-in, fade-to-black như quy tắc chung.

### 3.7. Kinh doanh / bán lẻ / F&B / dịch vụ
- Scene thường: khách khó tính đòi hoàn tiền, hết hàng giờ cao điểm, nhân viên nghỉ đột xuất, nhà cung cấp giao trễ/hàng lỗi, đối thủ phá giá, kiểm tra vệ sinh/an toàn thực phẩm.
- Scene lớn: mở chi nhánh, khủng hoảng truyền thông vì đánh giá 1 sao viral, đàm phán thuê mặt bằng, nhân viên trộm cắp nội bộ.
- KPI: doanh thu, hài lòng khách, hao hụt, tuân thủ vệ sinh/an toàn.

### 3.8. Sản xuất / xây dựng / logistics / vận tải
- Scene thường: máy hỏng giữa ca, vật liệu thiếu/sai quy cách, công nhân mới thao tác nguy hiểm, tiến độ chậm do mưa, khách đổi thiết kế, xe giao hàng hỏng giữa đường, kiểm tra an toàn lao động.
- Scene lớn: tai nạn lao động (có cảnh báo/phòng ngừa trước), đình công đòi lương, sập tiến độ dự án lớn bị phạt hợp đồng, cháy kho.
- KPI: sản lượng, chất lượng, an toàn, đúng hạn. Bỏ qua an toàn để kịp KPI tăng rủi ro tai nạn thật, không chỉ trừ điểm.

### 3.9. Nông nghiệp / ngư nghiệp / thủ công
- Scene thường: thời tiết đổi xấu, sâu bệnh/dịch vật nuôi, thương lái ép giá, máy nông cụ hỏng, thiếu lao động mùa vụ, khách đặt hàng lớn bất ngờ.
- Scene lớn: mất mùa, lũ/hạn, hợp đồng xuất khẩu cần chứng nhận chất lượng, tranh chấp đất/nước.
- KPI: năng suất, chất lượng, chi phí, đúng mùa vụ. Thu nhập theo mùa, không đều hằng tháng.

### 3.10. Hành chính / nhà nước / an ninh / quân đội (mô phỏng hư cấu)
- Scene thường: dân đến khiếu nại, hồ sơ tồn đọng, cấp trên giao việc gấp ngoài giờ, kiểm tra đột xuất, đồng nghiệp nhờ "linh động" thủ tục.
- Scene lớn: thanh tra, khủng hoảng trật tự địa phương, thiên tai cứu hộ, bê bối tham nhũng phải chọn đứng ngoài/báo cáo/nhúng chàm.
- KPI: xử lý hồ sơ, hài lòng người dân, tuân thủ. Nhận hối lộ = tiền nhanh nhưng rủi ro pháp lý/danh tiếng dài hạn.

### 3.11. Freelance / khởi nghiệp / tự kinh doanh
- Scene thường: khách quỵt tiền, dự án phình scope không trả thêm, đối tác rút vốn, thuê nhân viên đầu tiên, thuế/hóa đơn rối, sản phẩm lỗi bị khách bóc phốt.
- Scene lớn: gọi vốn nhiều lượt, đối thủ lớn sao chép, khủng hoảng dòng tiền, bán công ty/sáp nhập, phá sản có quy trình.
- KPI: dòng tiền, khách quay lại, tăng trưởng, uy tín. Không lương cố định; thu nhập biến động, giới hạn kiếm tiền nhanh theo cân bằng kinh tế.

### 3.12. Thể thao chuyên nghiệp
- Scene thường: chấn thương nhẹ trước trận, HLV thay chiến thuật, đồng đội cạnh tranh vị trí, báo chí phỏng vấn gài, fan quá khích, lịch tập quá tải.
- Scene lớn: trận chung kết, chuyển nhượng đàm phán, doping cám dỗ (rủi ro cấm thi đấu), chấn thương nặng quyết định sự nghiệp.
- KPI: phong độ, thể lực, kỷ luật, hình ảnh. Tuổi nghề ngắn, phải tính đường lui.

---

## 4. Sự kiện theo level và vòng đời nghề

### 4.1. Thực tập / học việc / junior
- [ ] Scene: được giao việc quá sức, mentor bận không hướng dẫn, sai lầm đầu tiên bị phát hiện, đồng nghiệp giao việc vặt, cơ hội thể hiện trước sếp, cân nhắc ở lại hay nhảy việc sau thực tập.
- [ ] KPI nhẹ, sai lầm được tha thứ lần đầu nếu trung thực; giấu lỗi thì callback nặng hơn.

### 4.2. Nhân viên chính thức / mid-level
- [ ] Scene: dự án độc lập đầu tiên, khách khó, đồng nghiệp mới cần kèm, đề xuất cải tiến bị bác, tăng ca triền miên, so sánh lương với bạn cùng khóa.
- [ ] Mở đường chuyên gia hoặc quản lý; lựa chọn scene tích lũy trait theo hướng.

### 4.3. Senior / chuyên gia
- [ ] Scene: review quyết định của người khác, cứu dự án cháy, đào tạo junior, tranh luận với quản lý về chuyên môn, được săn đầu người, kiến thức lỗi thời phải học lại.
- [ ] Danh tiếng ngành bắt đầu mở cơ hội diễn giả, cố vấn, freelance giá cao.

### 4.4. Quản lý / trưởng phòng / giám đốc
- [ ] Scene: phân bổ ngân sách/thưởng, nhân viên giỏi đòi nghỉ, sa thải người yếu kém (nhiều lượt, nhân văn), xung đột giữa hai đội, báo cáo số xấu cho cấp trên, chính trị nội bộ, khủng hoảng truyền thông.
- [ ] KPI đội nhóm thay KPI cá nhân; quyết định ảnh hưởng mood/năng suất NPC cấp dưới thật.
- [ ] Cám dỗ tham nhũng, thiên vị, báo cáo gian — hệ quả pháp lý/danh tiếng dài hạn.

### 4.5. Chủ doanh nghiệp
- [ ] Scene nối hệ bất động sản/doanh nghiệp: thuê mặt bằng, tuyển/sa thải, vay vốn, kiểm tra thuế, đối tác lừa, mở rộng/đóng cửa chi nhánh, truyền nghiệp cho con cháu.
- [ ] Payroll nhân viên NPC theo `payroll-tax-insurance.md`: chậm lương gây đình công/mất người.

### 4.6. Nghỉ hưu / chuyển nghề muộn
- [ ] Scene: bàn giao, tiệc chia tay, lương hưu/BHXH, làm cố vấn bán thời gian, học nghề mới ở tuổi trung niên, sức khỏe giới hạn ca kíp.
- [ ] Kinh nghiệm cũ chuyển đổi một phần sang nghề gần; không reset trắng vô lý.

---

## 5. Sự kiện theo loại công ty / tổ chức

- [ ] **Startup**: tiền ít, việc nhiều vai, cổ phiếu giấy, nguy cơ sập, cơ hội thăng nhanh; scene gọi vốn, pivot, cắt giảm.
- [ ] **Doanh nghiệp vừa/nhỏ (SME)**: chủ trực tiếp quản, quan hệ gia đình trị, quy trình lỏng; scene người nhà sếp can thiệp, chậm lương khi khó khăn.
- [ ] **Tập đoàn lớn**: quy trình chặt, chính trị phòng ban, KPI số hóa, cơ hội luân chuyển nước ngoài; scene tái cấu trúc, sáp nhập, layoff hàng loạt có cảnh báo.
- [ ] **Nhà nước/trường/bệnh viện công**: biên chế, thâm niên, thủ tục; scene thanh tra, thiếu ngân sách, áp lực chỉ tiêu.
- [ ] **Hộ kinh doanh/gia đình**: ranh giới nhà–việc mờ, con cháu kế nghiệp, mâu thuẫn họ hàng.
- [ ] Tình hình tài chính công ty biến động theo quý: tốt → thưởng/tuyển thêm; xấu → cắt phúc lợi, đóng băng tăng lương, layoff. Người chơi đọc được tín hiệu (tin nội bộ, báo cáo, mood sếp) trước khi nổ.

---

## 6. Nhịp ngày/tuần/tháng/quý

| Nhịp | Nội dung | Ví dụ |
|---|---|---|
| Mở ca | Bối cảnh + ưu tiên ngày + mood NPC | "Thứ Hai, mưa. Sếp nhắn: khách X đổi deadline." |
| Trong ca | 1–3 scene chính + vignette | Xử lý bug, họp, khách khiếu nại |
| Kết ca | Tổng kết KPI/giờ/năng lượng, callback hẹn | "Mai phải gửi báo cáo cho chị Lan" |
| Tuần | Họp tuần, dự án tiến độ, đào tạo, tăng ca cuối tuần | Sprint review, kiểm tra chất lượng |
| Tháng | Lương gross→net, thưởng/phạt, hóa đơn, đánh giá nhanh | Bảng lương waterfall |
| Quý | Đánh giá KPI, xét tăng lương/thăng chức/PIP | Đàm phán nhiều lượt |
| Năm | Thưởng Tết/lương 13, nghỉ phép, kiểm sức khỏe, xét bậc | Tiệc cuối năm, kế hoạch năm mới |
| Mùa vụ ngành | Sale, Tết, mùa thi, mùa gặt, mùa du lịch | Quá tải hoặc ế ẩm theo ngành |

- [ ] Người chơi chọn **phân bổ ngày**: việc chính, việc phụ, học/training, quan hệ đồng nghiệp, nghỉ ngơi. Ôm hết → burnout, lỗi tăng; bỏ bê → KPI/ quan hệ tụt.
- [ ] Tăng ca có tiền nhưng tốn sức khỏe/gia đình; từ chối tăng ca có hệ quả quan hệ tùy văn hóa công ty, không phạt máy móc.
- [ ] Ngày nghỉ/lễ: sự kiện công việc chỉ dạng nhẹ và từ chối được; ép làm ngày lễ phải trả lương lễ theo payroll.

---

## 7. Hệ quả, ký ức và callback

- [ ] Mỗi scene ghi **ký ức** cho NPC liên quan và hồ sơ nghề: đã giúp ai, đã hứa gì, đã gây lỗi gì, phong cách xử lý.
- [ ] Callback 3 tầng: ngắn (1–7 ngày: gửi lại tài liệu, khách phản hồi), trung (2–8 tuần: dự án nghiệm thu, đồng nghiệp trả ơn/trả đũa), dài (quý/năm: đánh giá, thăng chức, kiện tụng, người cũ giới thiệu việc).
- [ ] Lựa chọn gian dối/gian lận KPI: lợi ngắn hạn, tạo "nợ rủi ro" ẩn; kiểm toán/khách phát hiện sau đó nổ scene lớn. Trung thực báo lỗi sớm: phạt nhẹ, tăng tin tưởng.
- [ ] Thành tích nghề vào portfolio/CV thật: dự án cứu cháy, khách khen, giải thưởng nội bộ — dùng khi nhảy việc/đàm phán lương.
- [ ] Burnout tích lũy từ tăng ca, scene căng thẳng, thiếu ngủ; biểu hiện qua lựa chọn bị khóa/giảm chất lượng, scene sức khỏe, nghỉ ốm có giấy tờ/BHXH.
- [ ] Quan hệ nghề–gia đình: về muộn triền miên ảnh hưởng bạn đời/con; thu nhập ổn định mở lựa chọn nhà ở/học cho con; mất việc gây áp lực tài chính thật theo tầng lớp.

---

## 8. UI/UX scene nghề

- [ ] Màn hình scene: ảnh/avatar NPC cute/xinh/có nét theo chuẩn avatar, bối cảnh địa điểm (văn phòng/bệnh viện/phim trường...), đồng hồ game, thanh năng lượng/stress, KPI liên quan hiển thị gọn.
- [ ] Thoại NPC có giọng riêng theo tính cách/level/vùng; không dùng một mẫu câu cho mọi NPC.
- [ ] Lựa chọn hiện chi phí: thời gian, năng lượng, kỹ năng liên quan, rủi ro định tính; lựa chọn khóa hiện điều kiện thiếu (chứng chỉ, quan hệ, tiền).
- [ ] Kết scene: tóm tắt thay đổi (tối đa 3 dòng chính + "chi tiết" mở ledger), callback đã hẹn hiện trong lịch/điện thoại.
- [ ] Điện thoại: tin nhắn sếp/đồng nghiệp/khách, lịch họp, app HR/bảng lương, thông báo KPI; trả lời nhanh có lựa chọn, không chỉ đọc.
- [ ] Desktop/mobile: không tràn ngang, nút lựa chọn đủ lớn, giữ trạng thái scene khi chuyển tab/app, tự pause đồng hồ khi chờ lựa chọn quan trọng.
- [ ] Lịch sử nghề xem lại được: timeline scene lớn, ledger KPI, đánh giá từng quý, thành tích/kỷ luật.

---

## 9. Khối lượng nội dung tối thiểu

- [ ] ≥12 ngành ở mục 3, mỗi ngành ≥12 scene thường + 4 scene lớn + 6 vignette riêng ngành = ≥264 scene ngành.
- [ ] Scene dùng chung mọi ngành (họp, tăng ca, sinh nhật đồng nghiệp, máy in hỏng, tin đồn layoff, đào tạo, kiểm sức khỏe...): ≥60, có biến thể theo loại công ty/level.
- [ ] Scene vòng đời (phỏng vấn, thử việc, đánh giá, PIP, thăng chức, sa thải, nghỉ việc, nghỉ hưu): ≥40, nối `career-depth.md`.
- [ ] Mỗi scene ≥3 biến thể mở đầu thoại và ≥2 biến thể kết quả theo NPC/trạng thái; không tính đổi tên/đổi màu là scene mới.
- [ ] Tổng tối thiểu ~364 scene; báo cáo nghiệm thu đếm từ runtime/data thật, tách scene ngành/scene chung/scene vòng đời.

---

## 10. Acceptance tests

### Kiến trúc & chống nhàm chán
- **CEV-01**: Bấm "Làm việc" mở scene có bối cảnh/NPC/vấn đề/lựa chọn; không tồn tại luồng chỉ toast +tiền/+KPI.
- **CEV-02**: Một ngày làm việc đủ nhịp mở ca → scene chính → kết ca; đồng hồ game trôi theo thời gian scene.
- **CEV-03**: Cùng một scene không lặp nguyên văn trong 7 ngày game; lặp lại phải đổi NPC/bối cảnh/mức độ.
- **CEV-04**: Callback đến hạn (lời hứa, deadline) kích hoạt đúng ngày, ưu tiên hơn scene random.
- **CEV-05**: Tối đa 1 khủng hoảng/ngày và 2–3 scene chính/ngày; ngày nghỉ chỉ sự kiện nhẹ, từ chối được.
- **CEV-06**: Reload/revert không reroll kết quả scene đã chốt; nhánh timeline có seed riêng.
- **CEV-07**: Điểm KPI/quan hệ cộng ít theo ngữ cảnh (+0–2/+2–4/+5–8), lặp cùng cách giải giảm dần.
- **CEV-08**: Lựa chọn rủi ro hiện kỹ năng liên quan, chi phí giờ/năng lượng, mức rủi ro định tính; không hiện % thắng chính xác.
- **CEV-09**: Thất bại scene có lý do đọc được (kỹ năng/NPC/ngân sách/thị trường), không random vô cớ.
- **CEV-10**: Hệ quả lớn (PIP/sa thải/kiện/tai nạn) có scene cảnh báo trước và cơ hội phòng ngừa.

### NPC & quan hệ
- **CEV-11**: Công ty có dàn NPC bền vững (sếp, đồng nghiệp, đối thủ, HR, khách recurring) có level/KPI/tính cách/ký ức.
- **CEV-12**: NPC nhớ cách người chơi xử lý scene trước và nhắc lại trong callback.
- **CEV-13**: NPC chủ động nhờ vả/rủ rê/cảnh báo có giới hạn tần suất; người chơi đặt ranh giới được.
- **CEV-14**: Giới hạn tương tác sâu/ngày và năng lượng xã hội áp dụng; spam xin xỏ giảm hiệu quả, tăng khó chịu.
- **CEV-15**: Đồng nghiệp có thể thăng chức/nghỉ việc/ốm/kết hôn theo đời sống riêng, ảnh hưởng scene.
- **CEV-16**: Nghỉ việc có scene chia tay/bàn giao; reference và danh tiếng đi theo sang công ty mới.

### KPI & chu kỳ
- **CEV-17**: Scene chính gắn 1–2 KPI vị trí; ledger KPI ghi ngày/scene/lựa chọn/điểm/NPC chứng kiến.
- **CEV-18**: Đánh giá quý đọc từ ledger; kết quả tăng lương/thăng chức/PIP giải thích được bằng dữ kiện.
- **CEV-19**: KPI tụt → cảnh báo → PIP có scene theo dõi tuần → gỡ PIP hoặc sa thải đúng quy trình.
- **CEV-20**: Thăng chức cần KPI + quan hệ + ngân sách công ty; công ty khó khăn thì hoãn kèm lý do/callback.
- **CEV-21**: Lương tháng hiện gross→net, thuế/BHXH/BHYT theo payroll; tăng ca/lễ tính đúng hệ số.
- **CEV-22**: Phân bổ ngày (việc chính/phụ/học/quan hệ/nghỉ) có đánh đổi thật; ôm hết gây burnout/lỗi.

### Ngành & level
- **CEV-23**: ≥12 ngành, mỗi ngành ≥12 scene thường + 4 lớn + 6 vignette riêng; đếm từ runtime/data.
- **CEV-24**: Scene ngành khớp bối cảnh thật (bệnh viện, phim trường, nhà xưởng...) và thuật ngữ/KPI ngành.
- **CEV-25**: Nghề cần giấy phép (y tế, pháp lý, lái xe thương mại...) thiếu chứng chỉ là hard gate.
- **CEV-26**: Scene khác nhau theo level: junior được tha lỗi trung thực, quản lý chịu KPI đội và quyết định nhân sự.
- **CEV-27**: Scene khác nhau theo loại công ty: startup/SME/tập đoàn/nhà nước/hộ gia đình.
- **CEV-28**: Tình hình tài chính công ty biến động theo quý, có tín hiệu trước layoff/đóng băng lương.
- **CEV-29**: Diễn viên/creator có casting, phim A/B/C, scandal, đàm phán hợp đồng; pack 18+ opt-in riêng.
- **CEV-30**: Freelance/khởi nghiệp thu nhập biến động, khách quỵt/scope phình/dòng tiền; không lương cố định.

### Hệ quả & callback
- **CEV-31**: Gian lận KPI lợi ngắn hạn, tạo nợ rủi ro; kiểm toán phát hiện nổ scene lớn sau đó.
- **CEV-32**: Trung thực báo lỗi sớm phạt nhẹ hơn giấu lỗi; giấu lỗi callback nặng hơn.
- **CEV-33**: Thành tích scene vào portfolio/CV, dùng được khi nhảy việc/đàm phán lương.
- **CEV-34**: Burnout tích lũy khóa/giảm chất lượng lựa chọn, có scene sức khỏe/nghỉ ốm/BHXH.
- **CEV-35**: Tăng ca triền miên ảnh hưởng quan hệ gia đình; mất việc gây áp lực tài chính theo tầng lớp.
- **CEV-36**: Bỏ qua an toàn lao động tăng rủi ro tai nạn thật; tai nạn có cấp cứu/di chứng/bảo hiểm.
- **CEV-37**: Nhận hối lộ/báo cáo gian có rủi ro pháp lý/danh tiếng dài hạn, không chỉ trừ điểm.
- **CEV-38**: Callback đủ 3 tầng ngắn/trung/dài và hiện trong lịch/điện thoại.

### UI/UX & tích hợp
- **CEV-39**: Màn hình scene có avatar NPC, bối cảnh địa điểm, đồng hồ, năng lượng/stress, KPI liên quan.
- **CEV-40**: Thoại NPC khác giọng theo tính cách/level; không một mẫu câu cho mọi NPC.
- **CEV-41**: Kết scene tóm tắt tối đa 3 thay đổi chính + chi tiết ledger; callback đã hẹn hiển thị rõ.
- **CEV-42**: Điện thoại có tin nhắn công việc trả lời chọn được, lịch họp, app HR/bảng lương/KPI.
- **CEV-43**: Desktop/mobile không tràn ngang; chuyển tab giữ trạng thái scene; quyết định quan trọng tự pause.
- **CEV-44**: Lịch sử nghề xem lại timeline scene lớn, ledger KPI, đánh giá quý, thành tích/kỷ luật.
- **CEV-45**: Save cũ load được: nhân vật đang có việc nhận dàn NPC/KPI ledger khởi tạo hợp lý, không mất lương/vị trí.
- **CEV-46**: Nhân vật 0 tuổi/trẻ em không có scene nghề; việc bán thời gian khóa theo tuổi lao động quốc gia.
- **CEV-47**: Độ khó Dễ→Sinh tồn đổi tần suất biến cố/KPI/ngân sách; không đổi khóa tuổi/giấy phép.
- **CEV-48**: Mô phỏng tối ưu 30 ngày làm việc: không farm được tiền/KPI/quan hệ vượt trần ngày/tuần.
- **CEV-49**: Lái UI thật trọn luồng 1 tuần làm việc ở 3 ngành khác nhau (scene, callback, kết ca, lương tháng).
- **CEV-50**: Lái UI thật trọn luồng đánh giá quý → thăng chức hoặc PIP → kết quả, kèm screenshot desktop/mobile.

---

## 11. Thứ tự triển khai đề xuất

1. **Đợt 1 — khung scene**: director chọn sự kiện, nhịp ngày, ledger KPI, callback, NPC công ty bền vững, 60 scene chung + vòng đời đánh giá/PIP/thăng chức.
2. **Đợt 2 — ngành lõi**: công nghệ, y tế, giáo dục, tài chính, kinh doanh/F&B, sản xuất/logistics (6 ngành × 22 scene).
3. **Đợt 3 — ngành còn lại + sâu**: pháp lý, nghệ thuật/creator, nông nghiệp, hành chính/an ninh, freelance/khởi nghiệp, thể thao; scene khủng hoảng, chính trị nội bộ, truyền nghiệp.

Điều kiện nghiệm thu cuối: không còn nút "Làm việc" vô hồn ở bất kỳ ngành/level nào; đủ số scene đếm từ runtime; lái UI thật CEV-49/CEV-50; report tách rõ đã lái kiểm chứng / kiểm chứng một phần / chưa đạt.
