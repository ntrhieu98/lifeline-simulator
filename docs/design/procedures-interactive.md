# Một Đời — Hệ thủ tục tương tác câu hỏi–lựa chọn nhiều bối cảnh

> Phạm vi: giấy phép lái xe, passport/visa, ngân hàng, bảo hiểm, sơ yếu lý lịch/CV xin việc, khai sinh/CCCD/ID, kết hôn/ly hôn, nhập học, chứng chỉ, kinh doanh, thuế, nhà/xe, thừa kế, tòa án và các thủ tục đời sống liên quan.
> Nguyên tắc: **mọi thủ tục đều là một chuỗi tương tác** — chuẩn bị hồ sơ → gặp NPC → câu hỏi/lựa chọn nhiều lượt → kiểm tra điều kiện → kết quả đậu/trượt/hoãn/bổ sung → hệ quả dài hạn. Không có nút “bấm là xong” cho thủ tục quan trọng.
> Lưu ý pháp lý trong game: đây là mô phỏng hư cấu lấy cảm hứng đời thực; điều kiện theo quốc gia trong game là bảng luật mô phỏng (curated cho nước lớn, modeled cho nước còn lại), không phải tư vấn pháp lý thật. UI ghi rõ “luật mô phỏng trong game”.

---

## 1. Mục tiêu trải nghiệm

1. Người chơi cảm thấy thủ tục là **một phần của câu chuyện đời**, không phải form khô: cán bộ khó tính, nhân viên ngân hàng tư vấn, giám khảo lái xe, lãnh sự hỏi xoáy, nhà tuyển dụng kiểm chứng CV.
2. Mỗi thủ tục có **điều kiện thật trong game**: tuổi, quốc tịch/nơi cư trú, giấy tờ nền, tiền/phí, sức khỏe, học vấn/chứng chỉ, lý lịch, điểm tín dụng, quan hệ/bảo lãnh, thời gian chờ.
3. **Đậu/trượt đều có lý do minh bạch** và đường sửa: học thêm, bổ sung giấy tờ, tiết kiệm chứng minh tài chính, thi lại sau cooldown, kháng nghị/khiếu nại.
4. Bám 6 trụ cột cốt truyện: storylet theo trạng thái, NPC ký ức/callback, đánh đổi không đáp án hoàn hảo, nhịp vi mô–chu kỳ–bước ngoặt, đời thường ấm áp, bản sắc/môi trường tích lũy.
5. Bám BitLife × The Sims: nhịp quyết định nhanh + diorama địa điểm (trung tâm sát hạch, ngân hàng, cơ quan hành chính, lãnh sự quán, trường học, tòa án), Smart Items (hồ sơ giấy, thẻ, sổ), NPC sinh hoạt.
6. Độ khó/kinh tế thực tế: phí, thời gian, cơ hội bị từ chối tăng theo độ khó và tầng lớp; gia đình giàu có người hỗ trợ/bảo lãnh, nghèo phải tự xoay, vay phí, chờ lâu hơn.

---

## 2. Kiến trúc chung của một thủ tục (Procedure Engine)

### 2.1. Schema dữ liệu

```ts
type ProcedureDef = {
  id: string;                    // vd "driver-license-car"
  category: ProcedureCategory;   // identity|travel|finance|insurance|career|education|family|business|property|legal
  title: string;
  icon: string;                  // icon/ảnh thẻ thủ tục
  locationTypes: string[];       // nơi làm: admin-office, bank, driving-center, consulate, school, court...
  minAgeByCountry: AgeRule;      // tuổi tối thiểu theo quốc gia mô phỏng
  prerequisites: Requirement[];   // giấy tờ nền, học vấn, sức khỏe, tiền...
  documents: DocumentSlot[];     // giấy tờ cần nộp, bản gốc/bản sao, hạn hiệu lực
  fees: FeeRule;                 // phí theo quốc gia/độ khó/tầng lớp, phí thi lại
  waitTime: DurationRule;        // thời gian xét/chờ kết quả theo realtime game
  stages: ProcedureStage[];      // các chặng tương tác
  outcomes: OutcomeRule[];       // đậu/trượt/hoãn/bổ sung/từ chối + hệ quả
  cooldownDays: number;          // thi/nộp lại sau bao lâu
  validityYears?: number;        // hạn giấy tờ cấp ra
  renewal?: ProcedureRef;        // thủ tục gia hạn
  memoryTags: string[];          // ký ức NPC/callback tạo ra
};

type Requirement = {
  kind: 'age'|'document'|'money'|'health'|'education'|'certificate'|'creditScore'
      | 'residency'|'citizenship'|'guardian'|'sponsor'|'cleanRecord'|'skill'|'relationship';
  label: string;                 // hiển thị cho người chơi
  check: string;                 // khóa kiểm tra trong headless core
  hardGate: boolean;             // true = thiếu là không nộp được; false = giảm điểm hồ sơ
  howToFix: string;              // gợi ý cách đạt điều kiện
};

type ProcedureStage = {
  id: string;
  kind: 'prepare'|'queue'|'npc-interview'|'exam'|'practical'|'review'|'payment'|'result'|'appeal';
  npcRole?: string;              // vai NPC phụ trách chặng
  turns: [number, number];       // số lượt câu hỏi min–max tùy ngữ cảnh
  questionBank: string;          // ngân hàng câu hỏi dùng
  passScore?: number;            // ngưỡng đậu chặng thi
};
```

### 2.2. Luồng chuẩn 7 chặng

| Chặng | Nội dung | Tương tác |
|---|---|---|
| 1. Tìm hiểu | Xem điều kiện, phí, giấy tờ, thời gian, tỷ lệ đậu ước tính | Thẻ thủ tục có checklist xanh/đỏ, nút “hỏi NPC tư vấn” 1–3 lượt |
| 2. Chuẩn bị hồ sơ | Thu thập giấy tờ, chụp ảnh, khám sức khỏe, học ôn, tiết kiệm tiền | Mini-lựa chọn: tự làm / nhờ người thân / thuê dịch vụ (tốn tiền, nhanh, rủi ro lừa đảo) |
| 3. Nộp hồ sơ | Đến địa điểm, xếp hàng, bốc số | NPC tiếp nhận kiểm tra từng giấy; thiếu → bổ sung hoặc về chuẩn bị lại |
| 4. Phỏng vấn/thi | Câu hỏi–đáp án nhiều lượt với NPC | 3–5 đáp án/lượt, sắc thái khác nhau, điểm ẩn + phản ứng NPC |
| 5. Thẩm định/chờ | Thời gian realtime trôi, có thể bị gọi bổ sung | Thông báo điện thoại, storylet chờ đợi, lo lắng, người thân hỏi thăm |
| 6. Kết quả | Đậu / trượt / hoãn / đậu có điều kiện | Nhận giấy tờ/thẻ, hoặc thư từ chối ghi lý do + cách sửa + cooldown |
| 7. Hậu quả | Giấy tờ mở khóa hành động mới; trượt để lại ký ức | Timeline, Life Recap, NPC nhớ, mở storylet mới |

### 2.3. Điểm hồ sơ minh bạch (Application Score)

Mọi thủ tục có điểm hồ sơ 0–100 hiển thị dạng khoảng ước tính trước khi nộp (vd “khả năng đậu: Trung bình 55–70%”), chi tiết từng yếu tố sau khi có kết quả:

- **Điều kiện cứng (hard gate):** thiếu tuổi/giấy tờ nền/quốc tịch → không nộp được, UI chỉ rõ thiếu gì, đủ tuổi ngày nào.
- **Điểm mềm:** tiền/chứng minh tài chính, học vấn, kinh nghiệm, điểm tín dụng, lý lịch sạch, quan hệ/bảo lãnh, chuẩn bị ôn thi, trả lời phỏng vấn, thái độ với NPC, độ khó, tầng lớp/vốn xã hội.
- **May rủi có giới hạn:** ±5–10 điểm, khóa theo seed của lần nộp (reload không reroll), ghi vào lịch sử để chống farm.
- Trượt không phải ngõ cụt: mỗi lần trượt cho **feedback cụ thể** + tăng nhẹ kinh nghiệm chuẩn bị lần sau (nếu người chơi chọn học/bổ sung).

### 2.4. NPC thủ tục

- Mỗi cơ quan có NPC cố định theo thành phố: cán bộ tiếp nhận, giám khảo, nhân viên ngân hàng, tư vấn bảo hiểm, lãnh sự, thư ký tòa… có avatar/model, tên, tính cách (khó tính, nhiệt tình, máy móc, hay gợi ý), lịch làm việc, ký ức.
- NPC nhớ lần nộp trước: “Lần trước anh thiếu giấy khám sức khỏe, lần này đủ chưa?”; thái độ thay đổi theo cách người chơi ứng xử, hối lộ (mặt tối), đi trễ, ăn mặc, đi cùng người thân.
- NPC phụ: người xếp hàng cùng, người thân đi kèm, môi giới/dịch vụ, người bị từ chối bên cạnh — tạo vignette đời thường và thông tin gợi ý.
- Hối lộ/làm giả giấy tờ thuộc mặt tối: có thể đậu nhanh nhưng rủi ro điều tra, hủy giấy tờ, án tích, mất uy tín; độ khó cao rủi ro lộ cao hơn.

### 2.5. Thời gian, phí, độ khó

- Thủ tục tốn **thời gian game thật** theo đồng hồ realtime: xếp hàng giờ, xét duyệt ngày–tuần–tháng; tự pause khi đến lượt phỏng vấn/thi/nhận kết quả quan trọng.
- Phí theo quốc gia/thành phố/độ khó; thi lại/nộp lại tốn phí lại; dịch vụ môi giới tốn thêm.
- Dễ: điều kiện mềm, NPC gợi ý nhiều, chờ ngắn. Thường: sát thực tế. Khó/Sinh tồn: xét kỹ, phí cao, chờ lâu, trượt nhiều hơn, nhưng luôn có đường sửa công bằng và cảnh báo trước.

---

## 3. Giấy phép lái xe — thi lý thuyết + thực hành

### 3.1. Điều kiện đăng ký (checklist)

- Đủ tuổi theo quốc gia mô phỏng và hạng xe (vd VN mô phỏng: xe máy/ô tô 18; US mô phỏng: lái xe 16, bằng đầy đủ 18; JP mô phỏng: xe máy 16, ô tô 18; DE mô phỏng: ô tô 18). UI hiện “Đủ X tuổi tại [nước] mới được đăng ký”, ngày đủ điều kiện.
- CCCD/ID hoặc passport còn hạn; giấy khám sức khỏe đạt (mắt, phản xạ, bệnh nền); ảnh thẻ.
- Đăng ký khóa học lái (trung tâm đào tạo) hoặc tự học lý thuyết tùy nước; đóng học phí/lệ phí thi.
- Không đang bị tước bằng/cấm lái do án; lý lịch vi phạm giao thông ảnh hưởng điểm.
- Hạng bằng: xe máy, ô tô con, ô tô tải/khách, xe điện công suất cao; nâng hạng cần thâm niên + thi lại.

### 3.2. Luồng tương tác

1. **Chọn trung tâm đào tạo** (Shopping/địa điểm): so sánh học phí, chất lượng giáo viên NPC, tỷ lệ đậu, khoảng cách; học viên nghèo chọn trung tâm rẻ, giáo viên khó tính; giàu học trường tốt, xe tập mới.
2. **Học lý thuyết:** chuỗi buổi học câu hỏi–đáp án biển báo, luật, tình huống; giáo viên NPC hỏi xoáy, bạn học cùng lớp tương tác; bỏ học → điểm thi giảm.
3. **Thi lý thuyết:** ngân hàng câu hỏi (mục 11.1), 10–20 câu/lần thi tùy hạng, mỗi câu 3–4 đáp án, có câu điểm liệt (sai là trượt) được cảnh báo; đồng hồ đếm ngược nhẹ, tự pause ở câu quyết định khi độ khó thấp.
4. **Học thực hành:** chọn số buổi, giáo viên NPC ngồi cạnh nhận xét từng tình huống (đề pa, lùi chuồng, đường trường, trời mưa, kẹt xe); lựa chọn xử lý ảnh hưởng kỹ năng lái + stress + quan hệ giáo viên.
5. **Thi thực hành:** giám khảo NPC chấm theo bài thi sa hình/đường trường; mỗi bài là 1–3 lượt lựa chọn (tốc độ, quan sát, nhường đường); lỗi nhẹ trừ điểm, lỗi nặng trượt ngay.
6. **Kết quả:** đậu → nhận bằng (thẻ có ảnh, hạng, ngày hết hạn), mở khóa lái xe, nghề tài xế/shipper, mua xe trả góp dễ hơn, bảo hiểm xe rẻ hơn. Trượt → feedback từng lỗi, cooldown thi lại, học bổ sung giảm rủi ro.

### 3.3. Hệ quả dài hạn

- Vi phạm giao thông, tai nạn, lái khi say → trừ điểm bằng, phạt, tước bằng, phải thi lại/học lại.
- Bằng hết hạn → gia hạn (khám sức khỏe + phí, không thi lại nếu sạch); quá hạn lâu → thi lại.
- NPC nhớ: giáo viên cũ gặp lại, giám khảo khó tính thành callback hài hước/lo lắng.

---

## 4. Passport & visa — điều kiện và phỏng vấn

### 4.1. Passport

Điều kiện:
- Khai sinh/quốc tịch đã đăng ký; CCCD/ID nếu đủ tuổi; ảnh thẻ đúng chuẩn (mini-lựa chọn chụp ảnh: tự chụp rẻ dễ bị trả lại, tiệm ảnh đẹp tốn tiền).
- Trẻ em: cha mẹ/người giám hộ đi cùng, giấy đồng ý; sơ sinh chưa có giấy tờ cá nhân, chỉ hồ sơ bệnh viện/khai sinh do người giám hộ làm.
- Phí + thời gian chờ cấp; mất/hỏng → cấp lại có thẩm định; hết hạn → gia hạn.
- Tương tác: cán bộ kiểm tra ảnh/thông tin, hỏi mục đích làm passport, người đi cùng; sai thông tin → bổ sung; làm giả → mặt tối.

### 4.2. Visa theo cặp quốc gia

- Bảng mô phỏng: miễn visa / visa điện tử / visa tại cửa khẩu / phải xin trước, theo quốc tịch → nước đến, mục đích du lịch/học/làm việc/định cư, thời hạn lưu trú.
- Điều kiện hồ sơ: passport còn hạn đủ tháng, chứng minh tài chính (số dư, thu nhập, sao kê), công việc/học tập ràng buộc về nước, vé khứ hồi/khách sạn/bảo hiểm du lịch, thư mời/bảo lãnh, lịch sử du lịch, lý lịch sạch.
- Điểm hồ sơ minh bạch từng yếu tố; nghèo/thất nghiệp/không tài sản → điểm thấp nhưng có đường cải thiện: tiết kiệm, có việc ổn định, đi nước dễ trước tạo lịch sử, thư mời người thân.

### 4.3. Phỏng vấn visa (chuỗi câu hỏi trọng tâm)

- Lãnh sự NPC hỏi 5–10 lượt: mục đích chuyến đi, đi với ai, ở đâu, ai trả tiền, công việc/thu nhập, gia đình ở lại, từng đi nước nào, dự định về khi nào, có người thân ở nước đến không.
- Đáp án nhất quán với hồ sơ thật của nhân vật → điểm cao; nói dối/mâu thuẫn (khai lương cao hơn thật, giấu người thân) → lãnh sự phát hiện theo xác suất, trượt + ghi dấu hồ sơ, lần sau khó hơn.
- Thái độ, ngôn ngữ (kỹ năng ngoại ngữ), chuẩn bị giấy tờ, đi cùng người bảo lãnh ảnh hưởng phản ứng.
- Kết quả: đậu (visa dán/điện tử, hạn lưu trú), trượt (thư lý do, cooldown nộp lại, bổ sung +điểm mỗi lần chuẩn bị thật), hoãn kiểm tra thêm.
- Sau đậu: mua vé máy bay, check-in, boarding pass, nhập cảnh bị hỏi thêm vài câu; ở quá hạn → phạt, cấm nhập cảnh, ảnh hưởng visa sau.

---

## 5. Ngân hàng — tài khoản, thẻ, vay

### 5.1. Mở tài khoản/thẻ

Điều kiện:
- Đủ tuổi theo nước (vd VN mô phỏng tài khoản 15, thẻ tín dụng 18+ có thu nhập); CCCD/ID/passport; số điện thoại; địa chỉ cư trú.
- Trẻ em: tài khoản giám hộ do cha mẹ mở, hạn mức thấp.
- Chọn ngân hàng (chi nhánh địa điểm/app điện thoại): phí duy trì, lãi tiết kiệm, hạn mức, chất lượng dịch vụ NPC, khuyến mãi.
- Tương tác: nhân viên tư vấn gói tài khoản, hỏi nhu cầu, gợi ý mở thêm thẻ/bảo hiểm (đánh đổi: tiện ích vs phí ẩn); đọc điều khoản là lựa chọn có hệ quả (không đọc → sau này phí bất ngờ).

### 5.2. Thẻ tín dụng & điểm tín dụng

- Điều kiện: thu nhập tối thiểu, thâm niên việc, điểm tín dụng, nợ hiện tại; hạn mức theo thu nhập/tầng lớp.
- Điểm tín dụng sống: trả đúng hạn tăng, trễ hạn/quỵt giảm, vay nhiều giảm; ảnh hưởng vay mua nhà/xe, thuê nhà, visa chứng minh tài chính, một số nghề tài chính.
- Storylet: quẹt thẻ quá tay shopping, trả góp, nợ xoay vòng, ngân hàng gọi nhắc, khóa thẻ.

### 5.3. Vay tiền (tiêu dùng/xe/nhà/kinh doanh)

Checklist điều kiện:
- Thu nhập ổn định, tỷ lệ nợ/thu nhập, điểm tín dụng, tài sản thế chấp (nhà/xe), người bảo lãnh, mục đích vay, giấy tờ nhà/xe/kinh doanh.
- Chuỗi tương tác: tư vấn viên hỏi mục đích/khả năng trả, thẩm định thu nhập, định giá thế chấp (NPC định giá có thể thấp hơn kỳ vọng), thương lượng lãi/kỳ hạn (đánh đổi lãi thấp–kỳ hạn ngắn áp lực cao), ký hợp đồng.
- Kết quả: duyệt toàn bộ/một phần, từ chối kèm lý do, duyệt lãi cao do rủi ro.
- Trả nợ theo kỳ realtime; trễ → phạt, điểm tín dụng giảm, đòi nợ NPC, siết thế chấp, phá sản cá nhân; trả tốt → hạn mức tăng, lãi lần sau giảm.
- Vay nóng/mặt tối: nhanh, không điều kiện, lãi cắt cổ, chủ nợ NPC, rủi ro bạo lực/tòa án.

---

## 6. Bảo hiểm — đăng ký và bồi thường

### 6.1. Đăng ký bảo hiểm

Loại: y tế, xe, nhà, nhân thọ, du lịch, thất nghiệp, thú cưng, thiết bị.
Điều kiện:
- Tuổi, sức khỏe khai báo (bệnh nền → phí cao/loại trừ), nghề rủi ro, giá trị tài sản, lịch sử bồi thường, khả năng đóng phí.
- Tương tác tư vấn viên NPC: chọn gói cơ bản/nâng cao, mức khấu trừ (deductible), điều khoản loại trừ; khai gian sức khỏe → rẻ trước mắt, bị từ chối bồi thường sau.
- Gia đình giàu mua gói tốt, bệnh viện tư; nghèo bảo hiểm công cơ bản hoặc không có → biến cố y tế thành nợ.

### 6.2. Bồi thường (claim)

- Khi tai nạn/bệnh/cháy/mất trộm: nộp claim qua app/chi nhánh, giấy tờ chứng minh, giám định viên NPC hỏi nhiều lượt, kiểm tra hiện trường/hồ sơ bệnh án.
- Kết quả: chi trả toàn bộ/một phần, từ chối do loại trừ/khai gian/quá hạn, điều tra gian lận nếu nghi ngờ.
- Gian lận bảo hiểm thuộc mặt tối: tiền nhanh, rủi ro điều tra/tù/hủy hợp đồng.
- Phí bảo hiểm tăng sau claim; không claim lâu được giảm phí.

---

## 7. Sơ yếu lý lịch / CV xin việc và kiểm chứng

### 7.1. Hồ sơ nhân vật (Profile → Sơ yếu lý lịch)

Tự động tổng hợp từ đời sống thật của nhân vật, người chơi chỉnh cách trình bày:
- Thông tin cá nhân, quốc tịch/nơi sống, liên hệ (điện thoại/email trong game).
- Học vấn: trường, ngành, GPA/thành tích, chứng chỉ, ngoại ngữ.
- Kinh nghiệm: nghề, công ty, level, KPI/thành tích, dự án/phim/sản phẩm.
- Kỹ năng cứng/mềm, portfolio, giải thưởng, hoạt động xã hội.
- Lý lịch: án tích, vi phạm, nợ xấu, khoảng trống nghề nghiệp — có lựa chọn khai/không khai tùy mục đích, hệ quả khi kiểm chứng.
- Mẫu CV: cơ bản/chuyên nghiệp/sáng tạo; ảnh chân dung từ avatar/model; viết mục tiêu nghề nghiệp bằng lựa chọn sắc thái.

### 7.2. Nộp hồ sơ & kiểm chứng

- Mỗi tin tuyển dụng yêu cầu CV + giấy tờ kèm: bằng cấp/chứng chỉ bản sao, CCCD, giấy khám sức khỏe, lý lịch tư pháp cho nghề nhạy cảm, portfolio.
- Nhà tuyển dụng NPC kiểm chứng: gọi trường/công ty cũ (NPC cũ xác nhận/phản hồi theo quan hệ), kiểm tra chứng chỉ thật/giả, tra điểm tín dụng/án tích nếu nghề yêu cầu.
- Khai gian CV (thổi phồng kinh nghiệm, bằng giả): điểm sàng lọc tăng trước mắt, rủi ro lộ khi phỏng vấn sâu/kiểm chứng/thử việc → mất offer, sa thải, danh tiếng giảm, một số nghề cấm hành nghề.
- Chuỗi apply khó: sàng lọc CV → test/casting → phỏng vấn nhiều câu → kiểm chứng → offer/thương lượng → thử việc (liên kết hệ nghề sâu/KPI).
- CV cập nhật sống theo đời: thăng chức, chứng chỉ mới, scandal, tù tội đều vào lịch sử; người chơi chọn nhấn mạnh/ẩn bớt trong giới hạn trung thực.

---

## 8. Các thủ tục khác

### 8.1. Khai sinh, CCCD/ID, hộ khẩu/cư trú
- Khai sinh: cha mẹ/người giám hộ làm sau sinh, đặt tên, quốc tịch theo cha mẹ/nơi sinh, giấy chứng sinh bệnh viện; chậm đăng ký bị phạt/thủ tục khó hơn.
- CCCD/ID: đủ tuổi theo nước, chụp ảnh/lăn tay, cán bộ hỏi thông tin; mất → cấp lại; đổi tên/thông tin → thủ tục riêng có lý do.
- Đăng ký cư trú khi chuyển nhà/thành phố/quốc gia: hợp đồng thuê/sở hữu, chủ nhà xác nhận; ảnh hưởng nhập học, bầu cử, vay, visa.

### 8.2. Kết hôn / ly hôn
- Điều kiện: đủ tuổi kết hôn theo nước/giới, độc thân/đã ly hôn, giấy tờ tùy thân, khám sức khỏe tiền hôn nhân (tùy nước), người nước ngoài cần giấy xác nhận tình trạng hôn nhân + visa.
- Tương tác: cán bộ hỏi tự nguyện, người thân hai bên, lễ cưới chi phí; đăng ký xong mở tài sản chung, bảo hiểm gia đình, thừa kế.
- Ly hôn: thỏa thuận/tòa án, chia tài sản/nợ, quyền nuôi con/cấp dưỡng, NPC luật sư/thẩm phán hỏi nhiều lượt, hòa giải bắt buộc một số nước mô phỏng.

### 8.3. Nhập học / học bổng / chuyển trường
- Điều kiện: tuổi, hồ sơ học bạ, khu vực cư trú, học phí, thi đầu vào/phỏng vấn cho trường tốt/đại học, chứng chỉ ngoại ngữ du học.
- Gia cảnh ảnh hưởng trường tốt/xấu; học bổng theo thành tích + hoàn cảnh; vay học phí qua ngân hàng.
- Tương tác: giáo viên/hiệu trưởng phỏng vấn, phụ huynh NPC họp, chọn ngành/trường đánh đổi danh tiếng–học phí–khoảng cách.

### 8.4. Chứng chỉ / giấy phép hành nghề
- Nghề cần chứng chỉ: bác sĩ, luật sư, giáo viên, kế toán, kỹ sư, môi giới, lái xe chuyên nghiệp, an ninh, thực phẩm…
- Luồng: học khóa → thi lý thuyết/thực hành câu hỏi chuyên môn → cấp chứng chỉ có hạn → gia hạn bằng đào tạo liên tục; hành nghề không phép → phạt/cấm.
- Chứng chỉ ngoại ngữ/tin học/AI: thi theo cấp độ, điểm thật theo kỹ năng + ôn luyện.

### 8.5. Kinh doanh / thành lập doanh nghiệp
- Điều kiện: vốn tối thiểu, địa điểm, giấy phép ngành (thực phẩm, y tế, tài chính, creator 18+…), đăng ký thuế, tài khoản doanh nghiệp.
- Tương tác: cán bộ đăng ký, ngân hàng mở tài khoản, thuê mặt bằng, tuyển nhân viên NPC, kiểm tra vệ sinh/an toàn.
- Vận hành: thuế, báo cáo, kiểm tra định kỳ, phạt vi phạm, phá sản/giải thể.

### 8.6. Thuế
- Khai thuế thu nhập hằng năm: tổng hợp lương/freelance/creator/đầu tư/bán tài sản; lựa chọn khai đủ/khai thiếu/trốn thuế (mặt tối).
- Hoàn thuế, truy thu, kiểm tra thuế NPC hỏi chứng từ; nợ thuế ảnh hưởng visa/vay/xuất cảnh.
- Thuế nhà đất, xe, thừa kế, quà tặng lớn.

### 8.7. Nhà / xe (mua bán, sang tên, đăng ký)
- Mua nhà: kiểm tra pháp lý sổ, vay thế chấp, công chứng, sang tên, thuế/phí, đăng ký cư trú; nhà giấy tờ yếu rẻ nhưng rủi ro tranh chấp.
- Mua xe: đăng ký biển số, đăng kiểm, bảo hiểm bắt buộc, sang tên xe cũ, kiểm tra xe cũ (NPC thợ máy) trước khi mua.
- Bán/tặng/cho thuê/cầm cố tài sản có thủ tục giấy tờ tương ứng, NPC công chứng/ngân hàng.

### 8.8. Thừa kế / di chúc
- Lập di chúc: công chứng, chọn người thừa kế, điều kiện; không di chúc → chia theo luật mô phỏng, tranh chấp anh chị em.
- Nhận thừa kế: giấy chứng tử, quan hệ gia phả, thuế thừa kế, nợ của người mất (thừa kế âm, quyền từ chối), tranh chấp tòa án.
- Tiếp tục chơi bằng con cháu giữ đúng tài sản/nợ còn lại.

### 8.9. Tòa án / pháp lý
- Vai: nguyên đơn, bị đơn, nhân chứng, bị cáo; thuê luật sư NPC theo tiền/chất lượng.
- Chuỗi: nộp đơn → hòa giải → phiên tòa câu hỏi–đáp án (thẩm phán, luật sư hai bên) → phán quyết → kháng cáo/thi hành án.
- Án dân sự (nợ, ly hôn, thừa kế, hợp đồng), hình sự (mặt tối), hành chính (phạt, tước giấy phép).
- Lý lịch án ảnh hưởng việc làm, visa, vay, giấy phép; cải tạo/xóa án theo thời gian + nhiệm vụ cải tạo trong tù.

### 8.10. Thủ tục đời sống khác
- Bầu cử/đăng ký cử tri, nghĩa vụ quân sự (tùy nước), đổi tên, nhận con nuôi, hỗ trợ sinh sản, hiến tạng, đăng ký thú cưng, giấy phép xây dựng/sửa nhà, visa lao động/du học, thẻ cư trú/thường trú/nhập tịch (thi ngôn ngữ + lịch sử câu hỏi–đáp án), giấy phép creator 18+/casino/rượu thuốc lá theo tuổi và luật nước.

---

## 9. Bối cảnh & biến thể câu hỏi

Mỗi thủ tục có nhiều bối cảnh để không lặp máy móc:

- **Theo địa điểm/quốc gia:** cơ quan đông/ vắng, thành phố lớn/thị trấn, ngôn ngữ địa phương, phong cách hành chính (số hóa nhanh vs giấy tờ chậm).
- **Theo NPC:** cán bộ khó tính/nhiệt tình/máy móc/tham nhũng gợi ý; nhân viên mới lóng ngóng; giám khảo nghiêm; lãnh sự xoáy.
- **Theo trạng thái nhân vật:** nghèo/giàu, ăn mặc, đi cùng người thân/bảo lãnh, trễ hẹn, thiếu giấy, lịch sử trượt, scandal, mang thai, bệnh, stress cao.
- **Theo thời gian:** cuối năm đông, hệ thống lỗi, mất điện, dịch bệnh xếp hàng giãn cách, lễ tết đóng cửa.
- **Biến cố giữa chừng:** mất giấy tờ, điện thoại hết pin không mở được app ngân hàng, người thân gọi khẩn, NPC quen cũ làm cán bộ, môi giới lừa đảo.
- Cooldown chủ đề + biến thể mở đầu + NPC nhớ câu trả lời cũ; giảm hiệu quả “nịnh” lặp lại.

---

## 10. UI/UX thủ tục

- **Hub Hồ sơ/Giấy tờ:** lưới thẻ thủ tục có icon/ảnh, trạng thái (chưa đủ điều kiện/đang chuẩn bị/đang chờ/đã có/sắp hết hạn), checklist điều kiện xanh/đỏ, phí, thời gian, khả năng đậu ước tính, nút hỏi NPC tư vấn.
- **Màn hình thủ tục:** breadcrumb chặng 1–7, checklist giấy tờ tick dần, NPC avatar/mood, câu hỏi nổi bật, đáp án nút lớn, đồng hồ chờ, lịch sử lần nộp.
- **Điện thoại:** app Giấy tờ/Ngân hàng/Email nhận thông báo bổ sung, kết quả, nhắc gia hạn, lịch hẹn; trả lời nhanh khi NPC hỏi bổ sung.
- **Ví giấy tờ:** thẻ CCCD/passport/bằng lái/thẻ ngân hàng/bảo hiểm có ảnh, số ẩn một phần, ngày cấp/hết hạn, trạng thái, nút gia hạn/cấp lại.
- Mobile bottom sheet, vùng bấm ~44px, shell-first không mount 3D trước khi vào địa điểm; scene diorama cơ quan/ngân hàng/trung tâm sát hạch khi vào sâu.
- Accessibility: chữ lớn, giảm chuyển động, đáp án có phím tắt số, không chỉ dựa màu để báo đậu/trượt.

---

## 11. Ngân hàng câu hỏi (mẫu + khối lượng tối thiểu)

### 11.1. Lý thuyết lái xe (mẫu)
- Biển báo cấm dừng/đỗ, tốc độ trong khu dân cư, nhường đường ngã tư, khoảng cách an toàn trời mưa, xử lý khi xe mất phanh, nồng độ cồn, điểm liệt: vượt đèn đỏ, đi ngược chiều.
- Khối lượng: ≥120 câu lý thuyết xe máy, ≥160 câu ô tô, ≥40 tình huống thực hành, biến thể theo nước (lái bên trái/phải).

### 11.2. Phỏng vấn visa (mẫu)
- Mục đích, lịch trình, tài chính, ràng buộc về nước, người thân nước đến, lịch sử du lịch, kế hoạch sau chuyến đi.
- Khối lượng: ≥80 câu hỏi, nhánh hỏi xoáy theo mâu thuẫn hồ sơ, biến thể du lịch/học/làm việc.

### 11.3. Ngân hàng/vay/bảo hiểm (mẫu)
- Mục đích vay, nguồn trả, thu nhập biến động, thế chấp, khai sức khỏe, nghề rủi ro, điều khoản loại trừ.
- Khối lượng: ≥60 câu tư vấn/thẩm định, ≥40 tình huống claim.

### 11.4. CV/phỏng vấn xin việc (liên kết nghề sâu)
- Kiểm chứng kinh nghiệm, khoảng trống nghề, lý do nghỉ việc cũ, chứng chỉ, thành tích KPI.
- Khối lượng: dùng chung ngân hàng phỏng vấn nghề, thêm ≥40 câu kiểm chứng lý lịch.

### 11.5. Hành chính/pháp lý khác
- Khai sinh/CCCD/kết hôn/nhập học/chứng chỉ/kinh doanh/thuế/nhà xe/thừa kế/tòa án/nhập tịch: mỗi nhóm ≥30 câu hỏi/biến thể.
- Tổng mục tiêu: **≥700 câu hỏi thủ tục** và ≥250 biến thể mở đầu NPC, content pack import được để user bổ sung.

---

## 12. Kết quả, hệ quả và chống farm

- Đậu: cấp giấy tờ/thẻ/chứng chỉ thật vào ví giấy tờ + inventory, mở khóa hành động/nghề/di chuyển/vay; timeline + Life Recap nếu cột mốc lớn.
- Trượt: thư/kết quả ghi lý do từng yếu tố, gợi ý sửa, cooldown, phí lần sau; NPC nhớ; trượt nhiều lần cùng lý do → storylet nản chí/hỗ trợ từ người thân.
- Đậu có điều kiện/hoãn: bổ sung giấy, khám lại, phỏng vấn vòng 2, bảo lãnh thêm.
- Chống farm: seed khóa kết quả lần nộp, cooldown thi/nộp lại, phí mỗi lần, điểm chuẩn bị tăng chỉ khi làm hành động thật (học, tiết kiệm, bổ sung), reload/revert ghi dấu nhánh.
- Gian lận/hối lộ/làm giả: đậu nhanh có thể, nhưng điều tra trì hoãn theo 6 trụ cột — tín hiệu nhỏ → kiểm tra → hủy giấy tờ/phạt/tù/danh tiếng; NPC môi giới có thể lừa tiền.

---

## 13. Tích hợp hệ thống

- **Tuổi/quốc gia:** bảng luật mô phỏng curated VN/US/JP/DE + nước lớn, modeled cho 250 quốc gia/lãnh thổ; sơ sinh không giấy tờ cá nhân, trẻ em qua giám hộ.
- **Kinh tế/tầng lớp:** phí, chứng minh tài chính, bảo lãnh, chất lượng dịch vụ theo gia cảnh; nghèo khó đậu visa/vay hơn nhưng có đường cải thiện.
- **Nghề:** CV/chứng chỉ/giấy phép mở khóa apply; án tích/nợ xấu khóa nghề nhạy cảm.
- **Quan hệ/gia phả:** người thân bảo lãnh, đi kèm, thừa kế, kết hôn, khai sinh con.
- **Điện thoại:** thông báo, lịch hẹn, app ngân hàng/giấy tờ, trả lời bổ sung.
- **Địa điểm:** cơ quan hành chính, trung tâm sát hạch, ngân hàng, lãnh sự quán, trường học, tòa án, công chứng, bệnh viện khám sức khỏe.
- **Save/revert/timeline:** trạng thái thủ tục đang chờ, lịch sử đậu/trượt, giấy tờ hết hạn giữ đúng qua reload/revert/nhánh.
- **Tử vong/thừa kế:** giấy tờ hủy sau mất, thừa kế/tài sản/nợ chuyển con cháu.

---

## 14. Thứ tự triển khai

**Đợt 1 (P0):** Procedure Engine + checklist/điểm hồ sơ + ví giấy tờ; bằng lái lý thuyết/thực hành; passport/visa phỏng vấn; ngân hàng tài khoản/thẻ/vay; CV/sơ yếu lý lịch + kiểm chứng; khai sinh/CCCD/kết hôn/nhập học cơ bản.
**Đợt 2 (P1):** bảo hiểm/claim; chứng chỉ hành nghề; kinh doanh/thuế; nhà/xe sang tên/đăng kiểm; thừa kế/di chúc; tòa án dân sự/hình sự.
**Đợt 3 (P2):** nhập tịch/thường trú, nhận con nuôi, giấy phép đặc thù, biến cố hành chính sâu, content pack câu hỏi mở rộng, mô phỏng cân bằng đậu/trượt theo tầng lớp/độ khó.

---

## 15. Acceptance tests

- **PROC-01:** Sơ sinh 0 tuổi không có giấy tờ cá nhân; hub chỉ hiện khai sinh qua giám hộ, các thủ tục khác khóa kèm tuổi yêu cầu/ngày đủ điều kiện.
- **PROC-02:** Nhân vật 13 tuổi VN mô phỏng: CCCD khóa tới 14, ngân hàng khóa tới 15, lái xe khóa tới 18; đến mốc tuổi có thông báo/storylet đi làm giấy tờ.
- **PROC-03:** Thi bằng lái: học lý thuyết → thi ≥10 câu có câu điểm liệt → thực hành với giám khảo NPC → đậu nhận bằng vào ví giấy tờ, mở lái xe/nghề tài xế.
- **PROC-04:** Trượt lý thuyết lái xe: feedback từng câu sai, cooldown + phí thi lại, học bổ sung tăng điểm lần sau, reload không reroll kết quả.
- **PROC-05:** Trượt thực hành do lỗi nặng: giám khảo nêu lỗi, NPC nhớ lần sau, thi lại sau cooldown.
- **PROC-06:** Làm passport thiếu ảnh chuẩn bị trả lại; chụp tiệm ảnh đạt; nhận passport có hạn, hết hạn nhắc gia hạn qua điện thoại.
- **PROC-07:** Visa nước cần xin trước: hồ sơ nghèo/thất nghiệp điểm thấp, lãnh sự hỏi ≥5 lượt, trượt có lý do + cách bổ sung; tiết kiệm/có việc/đi nước dễ trước làm điểm tăng và đậu lần sau.
- **PROC-08:** Nói dối phỏng vấn visa mâu thuẫn hồ sơ bị phát hiện: trượt + ghi dấu, lần nộp sau bị hỏi xoáy hơn.
- **PROC-09:** Đi nội địa không cần passport/visa; đi quốc tế thiếu passport/visa bị chặn, UI chỉ rõ thiếu gì và nút xử lý.
- **PROC-10:** Mở tài khoản ngân hàng đủ tuổi: nhân viên tư vấn gói, lựa chọn đọc/không đọc điều khoản có hệ quả phí sau; trẻ em chỉ tài khoản giám hộ hạn mức thấp.
- **PROC-11:** Thẻ tín dụng: thu nhập thấp bị từ chối/hạn mức thấp; trả đúng hạn điểm tín dụng tăng, trễ hạn giảm và ảnh hưởng vay sau.
- **PROC-12:** Vay mua nhà: thẩm định thu nhập/thế chấp/thương lượng lãi nhiều lượt; duyệt một phần hoặc từ chối có lý do; trả nợ theo kỳ, trễ hạn bị nhắc/siết thế chấp.
- **PROC-13:** Bảo hiểm y tế: khai gian bệnh nền phí rẻ, khi claim bị từ chối do khai gian; khai thật phí cao hơn nhưng claim được chi trả.
- **PROC-14:** Claim tai nạn xe: giám định viên hỏi nhiều lượt, chi trả một phần/toàn bộ theo gói/khấu trừ, phí năm sau tăng.
- **PROC-15:** Sơ yếu lý lịch tự tổng hợp học vấn/nghề/chứng chỉ/thành tích thật; người chơi đổi mẫu CV/ảnh/mục tiêu, xuất hồ sơ xin việc.
- **PROC-16:** Khai gian CV bị kiểm chứng lộ: mất offer/danh tiếng giảm; CV trung thực nhưng yếu có gợi ý học chứng chỉ/portfolio.
- **PROC-17:** Kết hôn đủ tuổi/độc thân: cán bộ hỏi tự nguyện, đăng ký xong mở tài sản chung/thừa kế; chưa đủ tuổi hoặc đang có vợ/chồng bị chặn rõ lý do.
- **PROC-18:** Ly hôn tòa án: hòa giải → chia tài sản/nợ → quyền nuôi con/cấp dưỡng, NPC luật sư/thẩm phán nhiều lượt, timeline ghi mốc.
- **PROC-19:** Nhập học trường tốt: thi/phỏng vấn đầu vào, gia cảnh/học bổng ảnh hưởng; trượt có trường dự phòng, không ngõ cụt.
- **PROC-20:** Chứng chỉ hành nghề: học → thi chuyên môn → cấp chứng chỉ có hạn → gia hạn đào tạo; hành nghề không phép bị phạt.
- **PROC-21:** Thành lập kinh doanh: vốn/địa điểm/giấy phép ngành/tài khoản doanh nghiệp/thuế; kiểm tra định kỳ NPC, vi phạm bị phạt.
- **PROC-22:** Khai thuế hằng năm: tổng hợp thu nhập nhiều nguồn, hoàn/truy thu; trốn thuế bị kiểm tra trì hoãn, nợ thuế chặn xuất cảnh/vay.
- **PROC-23:** Mua nhà vay thế chấp + công chứng + sang tên; nhà giấy tờ yếu rẻ nhưng tranh chấp sau; mua xe đăng ký biển/đăng kiểm/bảo hiểm.
- **PROC-24:** Thừa kế: di chúc công chứng chia đúng ý; không di chúc tranh chấp anh chị em; thừa kế âm có quyền từ chối nợ.
- **PROC-25:** Tòa án dân sự/hình sự: thuê luật sư, hòa giải, phiên tòa câu hỏi–đáp án, phán quyết/kháng cáo; án tích ảnh hưởng việc/visa/vay.
- **PROC-26:** Mọi thủ tục quan trọng đều có ≥1 chặng câu hỏi–lựa chọn nhiều lượt với NPC avatar/mood, không thủ tục nào chỉ bấm nút là xong.
- **PROC-27:** NPC thủ tục nhớ lần nộp trước và thái độ ứng xử; hối lộ/làm giả có thể đậu nhanh nhưng điều tra trì hoãn hủy giấy tờ/phạt/tù.
- **PROC-28:** Điểm hồ sơ/khả năng đậu hiển thị khoảng ước tính trước nộp, chi tiết yếu tố sau kết quả; độ khó/tầng lớp đổi phí/chờ/tỷ lệ đậu đúng hướng.
- **PROC-29:** Thông báo điện thoại khi cần bổ sung/có kết quả/sắp hết hạn; trả lời nhanh bổ sung được, giờ yên lặng không spam.
- **PROC-30:** Save/reload/revert giữa thủ tục đang chờ giữ đúng chặng, lịch sử đậu/trượt, giấy tờ/hạn hiệu lực và seed kết quả; nhánh mới không phá nhánh cũ.
- **PROC-31:** Kiểm chứng lái UI thật desktop/mobile: bằng lái, passport/visa, ngân hàng/vay, bảo hiểm claim, CV xin việc, kết hôn, nhập học, chứng chỉ, kinh doanh/thuế, nhà/xe, thừa kế, tòa án — mỗi luồng ít nhất một lần đậu và một lần trượt/bổ sung.
- **PROC-32:** Mô phỏng nhiều seed theo tầng lớp/độ khó: tỷ lệ đậu visa/vay/bằng lái/chứng chỉ, thời gian chờ, phí trung vị; nghèo khó hơn nhưng có đường lên, giàu không đậu 100% vô điều kiện.
