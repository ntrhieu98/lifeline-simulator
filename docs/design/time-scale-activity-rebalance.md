# Một Đời · Lifeline — Audit lệch hoạt động năm ↔ realtime & tái cân bằng thang thời gian

> Trạng thái: audit + đề xuất triển khai/nghiệm thu. Không sửa artifact trong tài liệu này.
> Vấn đề người chơi nêu: hoạt động trong một năm game lệch quá xa so với đồng hồ realtime.
> Kết luận ngắn: **đúng, đây là lỗi kiến trúc nhịp chơi, không chỉ là tốc độ đồng hồ.** Tăng tốc đơn thuần không sửa được; cần mô hình hybrid **Scene → Day → Week → Month/Season → Year/Chapter**, trong đó realtime chỉ là lớp ambient trong cảnh/ngày, còn tiến triển đời người đi bằng routine tự động + beat có ý nghĩa + kết toán chu kỳ.

---

## 1. Tóm tắt điều hành

### 1.1. Chẩn đoán

Game hiện đang trộn ba thang không tương thích vào một đồng hồ:

1. **Thang cảnh:** chat, hẹn hò, phỏng vấn, khám bệnh, ceremony — tính bằng phút/giờ, cần chậm để đọc và quyết định.
2. **Thang ngày:** quota quan hệ, năng lượng, ca làm, bài tập, cooldown — reset theo ngày.
3. **Thang đời:** lương tháng, học kỳ, thai kỳ, thăng chức, sinh nhật, gia phả, tử vong — tính bằng tháng/năm.

Khi ép cả ba vào realtime liên tục:

- Chơi chậm thì một năm dài tới mức không thể chạm các hệ tháng/năm.
- Chơi nhanh/nhảy ngày thì quota ngày reset liên tục, tạo farm và làm một năm chứa số hành động phi thực tế.
- Anti-AFK đòi nhiều quyết định/phút thật, nhưng nếu áp đều cho mọi ngày thì một năm thành hàng nghìn quyết định vụn.
- Routine chiếm phần lớn đời thật (ngủ, đi làm/học, ăn, di chuyển) lại bị bắt người chơi “sống tay” từng ngày.

### 1.2. Đề xuất chốt

Giữ đồng hồ realtime làm **đồng hồ bối cảnh**, không dùng nó làm động cơ tiến triển chính.

- **Scene clock:** trong cảnh tương tác, 1 giây thật = 1 phút game ở nhịp thường; quyết định quan trọng tự pause.
- **Day loop:** một ngày thường gói trong **60–120 giây thật** nếu người chơi đi theo CTA; ngày đặc biệt có thể dài hơn.
- **Week loop:** lập kế hoạch tuần, routine tự chạy, chỉ dừng ở **3–7 beat** đáng chơi; mục tiêu **5–8 phút thật/tuần**.
- **Month/season loop:** kết toán lương, chi phí, học tập, quan hệ, sức khỏe; **2–5 beat lớn/tháng**, mục tiêu **12–25 phút thật/tháng** khi chơi thường.
- **Year/chapter loop:** một năm trưởng thành ổn định mục tiêu **1,5–3 giờ thật** nếu chơi đầy đủ; chế độ chương có thể **25–45 phút/năm** bằng nhảy tuần/tháng nhưng vẫn dừng ở must-stop.
- **Routine tự động 80–92% thời lượng đời sống**, nhưng phải sinh hệ quả, ký ức, biến động nhỏ và callback — không phải bỏ trống.
- Quota ngày vẫn tồn tại như **trần chống farm**, nhưng hành động thật bị giới hạn thêm bởi **thời lượng + năng lượng + lịch trống**; không thể dùng hết 30 lượt quan hệ/ngày nếu còn đi làm/học/ngủ.

### 1.3. Nguyên tắc không đổi

- Không cú nhảy nào trống.
- Không farm bằng nhảy ngày/tua nhanh/reload.
- Tuổi, đồng thuận, dress code, identity, ledger và hard gate giữ nguyên ở mọi tốc độ.
- Điểm cộng ít, giảm lặp, trần ngày/tuần.
- NPC có lịch sống; không phải lúc nào cũng rảnh để tương tác.
- Mọi kết toán tháng/năm phải truy vết được về routine, quyết định và ledger.

---

## 2. Số liệu hiện tại

Chuẩn hiện hành trong đặc tả realtime: **1x = 1 giây thật = 3 phút game** (180× thời gian thật). Các mức khác nhân theo hệ số.

| Tốc độ | Quy đổi | 1 ngày game | 1 tuần | 1 tháng 30 ngày | 1 năm 365 ngày |
|---|---:|---:|---:|---:|---:|
| 0,5x | 1 giây = 1,5 phút game | 16 phút thật | 1,87 giờ | 8 giờ | **97,3 giờ** |
| **1x** | **1 giây = 3 phút game** | **8 phút thật** | **56 phút** | **4 giờ** | **48,7 giờ** |
| 2x | 1 giây = 6 phút game | 4 phút thật | 28 phút | 2 giờ | 24,3 giờ |
| 4x | 1 giây = 12 phút game | 2 phút thật | 14 phút | 1 giờ | 12,2 giờ |
| 8x | 1 giây = 24 phút game | 1 phút thật | 7 phút | 30 phút | 6,1 giờ |
| 16x | 1 giây = 48 phút game | 30 giây thật | 3,5 phút | 15 phút | 3,0 giờ |

Các số trên giả định đồng hồ chạy liên tục, chưa tính thời gian đọc modal, pause quyết định, load scene hay người chơi suy nghĩ. Thời gian thật để sống một năm ở 1x vì vậy **dài hơn 48,7 giờ**.

### 2.1. Hệ quả theo hệ

| Hệ | Chu kỳ hiện tại | Thời gian thật ở 1x | Lệch phát sinh |
|---|---|---:|---|
| Lương tháng | 30 ngày | ~4 giờ | Người chơi phải chơi rất lâu mới thấy payroll đầy đủ |
| Học kỳ ~4 tháng | ~120 ngày | ~16 giờ | Tiến bộ học tập gần như không cảm nhận được |
| Thai kỳ ~9 tháng | ~270 ngày | ~36 giờ | Callback thai kỳ quá xa nếu không nhảy |
| Đánh giá quý | ~90 ngày | ~12 giờ | KPI/thăng chức/PIP chậm hơn nhịp session |
| Sinh nhật/tuổi | 365 ngày | ~48,7 giờ | Nhân vật gần như không lớn lên trong trải nghiệm thường |
| Quota quan hệ | 10 random + 20 app/ngày | reset mỗi 8 phút thật | Nếu dùng hết: **10.950 lượt/năm** |
| Scene nghề | 1–3 scene/ngày làm | 365–1.095 scene/năm | Nội dung lặp và mệt quyết định |
| Anti-AFK | 1,5–3 quyết định/phút thật | 12–24 quyết định/ngày game | **4.380–8.760 quyết định/năm** |

### 2.2. Ba nghịch lý

#### Nghịch lý A — Năm quá dài, ngày quá đặc

Ở 1x, một ngày 8 phút thật là đủ dài để cảm thấy chậm, nhưng một năm 48,7 giờ lại quá dài để đời người tiến triển. Game vừa **chậm ở cấp ngày**, vừa **không tới được cấp năm**.

#### Nghịch lý B — Quota ngày không khớp lịch sống

30 lượt quan hệ/ngày có thể hợp lý như trần kỹ thuật chống spam, nhưng không hợp lý như lượng hoạt động kỳ vọng. Một người đi làm 8 giờ, ngủ 8 giờ, di chuyển/ăn/vệ sinh 3 giờ chỉ còn khoảng 5 giờ tự do. Nếu mỗi lượt sâu tốn 20–60 phút game, tối đa thực tế chỉ khoảng 5–15 tương tác ngắn/sâu, chưa tính mệt và NPC bận.

#### Nghịch lý C — Anti-AFK bị áp sai cấp

1,5–3 quyết định/phút phù hợp trong **scene/onboarding**, không phù hợp cho mọi phút của một năm. Nếu duy trì liên tục, người chơi bị ngập quyết định vụn; nếu không duy trì, idle gap tăng và game bị coi là AFK. Giải pháp là nén routine, không phải bịa thêm quyết định cho từng giờ.

---

## 3. Mô hình hybrid đề xuất

### 3.1. Năm lớp thời gian

| Lớp | Đơn vị chơi | Thời lượng thật mục tiêu | Nội dung chính | Khi dùng |
|---|---|---:|---|---|
| **Scene** | 5 phút–4 giờ game | 30 giây–5 phút | Chat, date, phỏng vấn, khám, ceremony beat | Tương tác sâu |
| **Day** | 1 ngày | 60–120 giây thường; 3–8 phút ngày đặc biệt | Routine + 1–3 beat | Đời thường |
| **Week** | 7 ngày | 5–8 phút | Kế hoạch tuần + 3–7 beat + tóm tắt | Nhịp mặc định trưởng thành |
| **Month/Season** | 4–13 tuần | 12–25 phút/tháng; quý theo chương | Payroll, học kỳ, quan hệ, sức khỏe, dự án | Tiến triển hệ |
| **Year/Chapter** | 1 năm | 1,5–3 giờ đầy đủ; 25–45 phút chế độ chương | Sinh nhật, đánh giá năm, bước ngoặt, Life Recap | Vòng đời/gia phả |

Không bắt người chơi chọn một lớp cố định. CTA chính luôn đề xuất lớp phù hợp với trạng thái:

- Có lịch hẹn/cảnh đang mở → **Tiếp tục cảnh**.
- Ngày thường, không có must-stop → **Sống hết hôm nay**.
- Tuần ổn định → **Chạy tuần này**.
- Đang chờ lương/học kỳ/thai kỳ → **Tới mốc kết toán**.
- Giai đoạn dài ít biến động → **Qua chương này** nhưng dừng ở must-stop.

### 3.2. Đồng hồ realtime mới

Đề xuất tách nhãn tốc độ khỏi tiến triển đời:

| Chế độ | Quy đổi ambient | Vai trò |
|---|---:|---|
| Pause | 0 | Đọc/quyết định |
| Scene chậm | 1 giây thật = 30 giây game | Thân mật, ceremony, cảnh cảm xúc |
| **Scene thường** | **1 giây thật = 1 phút game** | Chat/date/khám/phỏng vấn |
| Ambient ngày | 1 giây thật = 3 phút game | Hub/địa điểm, chờ lịch gần |
| Montage | Không chạy tuyến tính | Nhảy tới beat/mốc với chuyển cảnh 0,8–2 giây |

Tốc độ 8x/16x không còn là cách chính để qua tháng/năm; thay bằng **jump có scheduler**. UI không hiển thị “tua 16x” như giải pháp đời sống, mà hiển thị đích đến: “Tới tối nay”, “Hết tuần”, “Ngày nhận lương”, “Cuối học kỳ”.

### 3.3. Ngân sách một ngày

Mỗi ngày có ngân sách thời lượng cứng:

| Khối | Người trưởng thành đi làm | Học sinh/sinh viên | Trẻ nhỏ |
|---|---:|---:|---:|
| Ngủ | 7–9 giờ | 8–10 giờ | 10–14 giờ theo tuổi |
| Làm/học chính | 7–10 giờ | 5–8 giờ | Mầm non/trường theo tuổi |
| Di chuyển + ăn + vệ sinh | 2–4 giờ | 2–3 giờ | Qua giám hộ |
| Gia đình/nhà cửa | 0,5–2 giờ | 0,5–2 giờ | Chơi/chăm sóc |
| Tự do thật | **1–5 giờ** | **2–6 giờ** | Không tự chủ như người lớn |

Mọi hành động phải trừ thời lượng. Ví dụ:

| Hành động | Thời lượng game | Năng lượng | Ghi chú |
|---|---:|---:|---|
| Lướt app/quẹt hồ sơ | 5–15 phút | Rất thấp | Có thể gom thành phiên |
| Chat ngắn | 5–20 phút | Thấp | NPC trả lời theo lịch |
| Chat sâu/sex talk | 20–60 phút | Trung bình | Không spam liên tục |
| Cafe/date | 1–3 giờ | Trung bình | + di chuyển |
| Tập gym | 45–90 phút | Cao | + tắm/di chuyển |
| Mua sắm tại chỗ | 30–120 phút | Thấp–trung | Online nhanh hơn nhưng chờ giao |
| Khám bệnh | 1–4 giờ | Trung bình | Chờ đợi/bảo hiểm |
| Phỏng vấn | 1–3 giờ | Cao | + chuẩn bị/di chuyển |
| Ceremony | 2–10 giờ | Cao | Theo quy mô |
| Cruise/du lịch | Nhiều ngày | Theo lịch | Không chen quota ngày thường |

Nếu không đủ thời lượng/năng lượng, hành động bị hoãn hoặc thay bằng lựa chọn ngắn hơn; không cho “làm mọi thứ trong một ngày”.

### 3.4. Routine tự động có hệ quả

Người chơi đặt **kế hoạch/ưu tiên**, hệ thống tự chạy phần lặp:

- Lịch làm/học, ngủ, ăn, di chuyển, chăm con, thuốc, hóa đơn.
- Mức nỗ lực: Tiết kiệm sức / Bình thường / Cố gắng / Quá sức.
- Ưu tiên tuần: Tiền, Học, Sức khỏe, Quan hệ, Gia đình, Danh tiếng, Nghỉ ngơi.
- Ràng buộc: ngân sách, giờ về nhà, không tăng ca, giữ cuối tuần cho gia đình, tránh người nào, v.v.

Routine sinh:

1. Ledger tiền/thời gian/năng lượng.
2. Tiến độ KPI/học/kỹ năng/sức khỏe.
3. Micro-memory và callback.
4. Biến cố khi lệch kế hoạch: ốm, trễ xe, sếp giao việc, NPC nhắn, hóa đơn bất ngờ.
5. Tóm tắt ngày/tuần có nguyên nhân, không chỉ cộng/trừ số.

Routine không được là “bấm qua tuần nhận lương”. Mỗi tuần phải có ít nhất một đánh đổi hoặc biến động nhìn thấy được.

### 3.5. Beat density theo cấp

| Cấp | Beat bắt buộc | Beat tùy chọn | Không được |
|---|---:|---:|---|
| Scene | 1 quyết định/2–5 lượt | NPC hỏi ngược | Kéo dài bằng lựa chọn giả |
| Ngày thường | 1 beat chính | 1–2 micro-beat | 12–24 quyết định vụn |
| Tuần | 3–7 beat | 2–4 callback ngắn | 7 ngày giống hệt nhau |
| Tháng | 2–5 beat lớn | Kết toán + mục tiêu | Chỉ nhận lương/trừ tiền |
| Quý | 1 bước ngoặt/đánh giá | Arc tiến triển | Treo arc không tiến triển |
| Năm | Sinh nhật + tổng kết + 2–4 bước ngoặt | Life Recap | Nhảy năm không hệ quả |

Mật độ quyết định:

- Trong scene: **1,5–3 quyết định/phút thật**.
- Trong day/week loop: **0,8–1,5 quyết định/phút thật**.
- Idle gap ngoài modal: p50 ≤35 giây, p95 ≤60 giây, max ≤90 giây.
- Một năm trưởng thành chơi đầy đủ: khoảng **250–500 quyết định có ý nghĩa**, không phải 4.380–8.760.
- Chế độ chương: **60–120 quyết định/năm**, tập trung bước ngoặt; routine vẫn kết toán đầy đủ.

---

## 4. Tái cân bằng từng hệ

### 4.1. Quan hệ và quota

Giữ trần kỹ thuật **10 random + 20 app/ngày game** nếu muốn bảo toàn chuẩn đã chốt, nhưng đổi cách hiểu:

- Đây là **trần tối đa**, không phải lượng kỳ vọng.
- Lượt app được gom theo phiên 10–30 phút; quẹt nhiều hồ sơ không đồng nghĩa 20 cuộc trò chuyện sâu.
- Hành động sâu bị giới hạn bởi thời lượng, năng lượng xã hội, lịch NPC và cooldown từng NPC.
- Ngày đi làm/học đầy đủ: kỳ vọng **3–8 tương tác quan hệ**, trong đó tối đa 1–2 tương tác sâu.
- Ngày nghỉ: **6–14 tương tác**, tối đa 2–3 sâu nếu đủ năng lượng.
- Nhảy tuần không cộng dồn quota thành 210 lượt dùng một lúc; quota hết hạn theo ngày và routine chỉ tự xử lý tối đa phần đã lên kế hoạch.
- NPC chủ động nhắn theo lịch/mood/ký ức, không spam để lấp thời gian.

Đề xuất quota vận hành:

| Loại | Trần ngày | Trần tuần vận hành | Giới hạn thật |
|---|---:|---:|---|
| Random encounter | 10 | 25 | Địa điểm/giờ/năng lượng |
| App profile/session | 20 | 60 | Phiên lướt + thuật toán |
| Chat mới | 5 | 15 | NPC phản hồi |
| Date/casual sâu | 2 | 5 | Thời lượng/riêng tư/đồng thuận |
| Hành động quan hệ lớn | 1 | 2 | Callback/hệ quả |

Trần tuần không thay quota ngày; nó ngăn farm bằng cách nhảy ngày liên tục rồi dùng tối đa mỗi ngày.

### 4.2. Nghề và payroll

- Ngày làm thường: routine tự chạy, chỉ mở scene khi có việc đáng kể.
- Tuần làm việc: 1–3 scene nghề + 1 vignette đồng nghiệp.
- Tháng: payroll, KPI, tăng ca, nghỉ phép, bảo hiểm/thuế kết toán một lần.
- Quý: đánh giá, dự án, PIP/thăng chức/tăng lương.
- Năm: review, bonus, đổi việc, burnout tích lũy.

Không yêu cầu 1–3 scene nghề mỗi ngày. Chuẩn mới:

| Nhịp | Nội dung nghề |
|---|---|
| Ngày | Routine + biến động nhỏ nếu có |
| Tuần | 1–3 scene chính |
| Tháng | Payroll + KPI + 1 đánh đổi |
| Quý | Đánh giá/dự án/bước ngoặt |
| Năm | Review/thăng tiến/đổi hướng |

Lương tháng phải tới được trong một session hợp lý: nếu người chơi chọn chạy tuần, khoảng 4 tuần = 20–32 phút thật tới payroll; nếu chọn tới ngày lương, montage dừng ở must-stop và kết toán đầy đủ.

### 4.3. Học tập

- Ngày học: routine + bài tập/quiz ngắn khi có ý nghĩa.
- Tuần: 1–2 beat học tập/xã hội trường lớp.
- Tháng: kiểm tra, điểm, học phí, sức khỏe tinh thần.
- Học kỳ: thi, GPA, học bổng, chọn môn/ngành.
- Năm: lên lớp/tốt nghiệp/chuyển cấp.

Không bắt chơi từng buổi học. Tiến độ học là hàm của attendance, nỗ lực, sức khỏe, tiền, giáo viên/NPC và lựa chọn tuần.

### 4.4. Tuổi và vòng đời

Mật độ thời gian thay đổi theo tuổi:

| Giai đoạn | Đơn vị mặc định | Lý do |
|---|---|---|
| 0–2 | Tuần/tháng qua giám hộ | Ăn ngủ, y tế, mốc phát triển |
| 3–5 | Tuần | Mầm non, gia đình, chơi |
| 6–14 | Tuần/học kỳ | Trường lớp, bạn bè |
| 15–17 | Tuần | Học, bản sắc, gia đình |
| 18–24 | Ngày/tuần | Học/nghề/quan hệ biến động nhanh |
| 25–49 | Tuần/tháng | Nghề, tiền, hôn nhân, con cái |
| 50–64 | Tháng/quý | Sức khỏe, tài sản, gia đình |
| 65+ | Tháng/quý | Hưu trí, y tế, di sản, ký ức |

Tuổi nhỏ không được mở quota/nghề/dating như người lớn chỉ vì nhảy thời gian. Age gate áp dụng tại thời điểm hành động bắt đầu và kết thúc.

### 4.5. Tiền, đầu tư và chi phí sống

- Chi phí ngày gom vào routine; hóa đơn tuần/tháng kết toán rõ ràng.
- Nhảy thời gian luôn trừ ăn ở, đi lại, lãi vay, bảo hiểm, học phí, chăm con.
- Đầu tư biến động theo ngày/tuần nhưng không cho farm bằng tua qua lại; giá seed theo thời gian tuyệt đối.
- Side income bị giới hạn bởi giờ trống thật sau routine.
- Tiền nhanh có trần tuần/tháng và giảm lặp; nhảy tháng không nhân lợi nhuận vô hạn.

### 4.6. Sức khỏe, thai kỳ, bệnh và tử vong

- Bệnh nhẹ: beat ngày/tuần.
- Bệnh mạn/thai kỳ: mốc tuần/tháng, khám định kỳ là must-stop.
- Thai kỳ không cần chơi 270 ngày; chạy theo tuần/tháng với beat khám, triệu chứng, chuẩn bị sinh.
- Rủi ro tử vong tích lũy theo tuổi/sức khỏe/hành vi; cảnh báo và cơ hội phòng ngừa xuất hiện trước bước ngoặt khi hợp lý.
- Nhảy dài không bỏ qua cấp cứu, sinh nở, hạn thuốc, tái khám quan trọng.

### 4.7. Du lịch, ceremony và sự kiện dài

- Chuẩn bị: beat ngày/tuần.
- Sự kiện: scene nhiều beat trong ngày diễn ra.
- Cruise/du lịch nhiều ngày: mỗi ngày 1–3 beat, không quota đời thường đầy đủ.
- Sau sự kiện: kết toán tiền, ký ức, quan hệ, callback.

---

## 5. Jump scheduler

### 5.1. Đích nhảy chuẩn

UI nên đưa đích có nghĩa thay vì hệ số tua:

- `Sự kiện tiếp theo`
- `Tối nay`
- `Sáng mai`
- `Hết tuần`
- `Ngày nhận lương`
- `Cuối học kỳ`
- `Sinh nhật tiếp theo`
- `Qua chương này`

Mỗi đích hiển thị dự báo: thời lượng game, chi phí ước tính, lịch must-stop có thể dừng, mục tiêu đang theo.

### 5.2. Must-stop

Scheduler luôn dừng trước hoặc tại:

- Sinh nở, cấp cứu, tử vong sắp xảy ra có thể can thiệp.
- Phỏng vấn, thi, hạn visa/passport, chuyến bay/tàu.
- Hạn nợ lớn, phá sản, kiện tụng, PIP/sa thải.
- Đồng thuận thân mật, cầu hôn, ly hôn, quyết định con cái.
- Callback có hạn, NPC quan trọng chờ trả lời.
- Mốc tuổi mở/khóa hệ.
- Ceremony, tang lễ, sự kiện đã đặt lịch.

### 5.3. Payload cú nhảy

Mỗi cú nhảy trả về một gói:

```text
JumpResult {
  from, to, requested_target, stopped_reason,
  routine_ledger, money_delta, energy_delta, health_delta,
  beats[], callbacks_fired[], callbacks_created[],
  npc_messages[], goal_progress[], warnings[],
  summary, next_cta
}
```

- 100/100 cú nhảy có payload.
- Không hai khoảng lặng liên tiếp.
- Tóm tắt phải nêu nguyên nhân chính, không chỉ “+tiền/-stress”.
- Nếu không có beat xứng đáng, rút ngắn cú nhảy hoặc sinh micro-beat khớp trạng thái.

---

## 6. Chống farm và AFK

### 6.1. Chống farm thời gian

- Quota hết hạn theo ngày; không cộng dồn khi nhảy.
- Trần tuần/tháng cho quan hệ, tiền nhanh, điểm, quà, bồi thường, side income.
- Routine tự động có hiệu suất thấp hơn hành động tay tối ưu nhưng ổn định; không thể farm bằng lặp kế hoạch hoàn hảo vô hạn vì mệt, biến động, NPC và thị trường thay đổi.
- Seed theo `save_seed + absolute_time + entity_id + action_family`; reload/revert không reroll kết quả đã cam kết.
- Nhảy dài vẫn trừ chi phí sống, lỡ hẹn, lãi, hao mòn tài sản, sức khỏe.
- Tab ẩn/AFK tự pause; không tích lũy tiến triển khi không chơi.
- Bấm đúp/Skip/reload không nhân đôi payroll, quota, điểm, thai kỳ, ceremony reward.

### 6.2. Chống AFK mà không gây mệt

- CTA tiếp theo luôn rõ và đổi nhãn theo chuyện sắp tới.
- Mục tiêu ngắn/trung/dài luôn hiển thị.
- 2–4 vòng lặp mở: một gần, một trung, một dài.
- Routine montage có hình/âm/thông tin thay đổi, tối đa 2 giây cho nhảy tuần/tháng.
- Sau beat lớn có khoảng lặng có nội dung, không dồn biến cố.
- Tóm tắt cuối ngày/tuần/phiên cho cảm giác tiến triển.

---

## 7. Ba chế độ nhịp chơi

| Chế độ | Phù hợp | Ngày | Tuần | Năm |
|---|---|---:|---:|---:|
| **Sống chậm** | Roleplay/scene | 3–8 phút | 20–40 phút | 15–30 giờ |
| **Sống thường** | Mặc định | 60–120 giây | 5–8 phút | 1,5–3 giờ |
| **Chương đời** | Gia phả/dài hạn | Montage | 1–3 phút | 25–45 phút |

Chế độ chỉ đổi mật độ beat và mức tự động routine, không đổi hard gate, xác suất cốt lõi, ledger hay quyền lợi kinh tế. Người chơi đổi chế độ bất cứ lúc nào; save ghi lại để tránh farm chuyển chế độ.

---

## 8. Lộ trình triển khai

### P0 — Sửa kiến trúc nhịp

1. Thêm `TimeScale`/`JumpTarget`/`RoutinePlan`/`JumpResult`.
2. Mọi action có `duration_minutes`, `energy_cost`, `social_energy_cost`, `cooldown`, `must_stop`.
3. Ngân sách ngày và lịch trống; chặn hành động không đủ thời gian.
4. Week loop mặc định cho trưởng thành ổn định.
5. Payroll/học kỳ/thai kỳ kết toán theo mốc, không chờ realtime.
6. Quota tuần vận hành + quota hết hạn, chống nhảy ngày farm.
7. Telemetry thời gian thật/game, beat, idle, quyết định, repeat, farm.

### P1 — Làm routine sống động

1. Kế hoạch tuần và ưu tiên.
2. NPC lịch sống/callback theo tuần.
3. Tóm tắt ngày/tuần/tháng có nguyên nhân.
4. Montage theo bối cảnh, BGM adaptive, outfit/identity đúng cảnh.
5. Chế độ Sống chậm/Thường/Chương đời.

### P2 — Cân bằng dài hạn

1. Simulation nhiều seed/độ khó/tầng lớp/tuổi.
2. Điều chỉnh beat density theo churn/mệt quyết định.
3. Arc quý/năm, Life Recap, gia phả nhiều thế hệ.

---

## 9. Simulation và nghiệm thu

### 9.1. Chỉ số mục tiêu

| Chỉ số | Mục tiêu |
|---|---:|
| Ngày thường | 60–120 giây thật |
| Tuần thường | 5–8 phút thật |
| Tháng thường | 12–25 phút thật |
| Năm trưởng thành đầy đủ | 1,5–3 giờ thật |
| Năm chế độ chương | 25–45 phút thật |
| Quyết định có ý nghĩa/năm đầy đủ | 250–500 |
| Beat nghề/tuần | 1–3 chính |
| Tương tác quan hệ ngày đi làm | 3–8, sâu ≤2 |
| Jump payload | 100/100 |
| Khoảng lặng liên tiếp | 0 |
| Callback thật | ≥75% |
| Lặp nguyên văn 90 ngày | <5% |
| Farm quota/tiền/điểm | 0 exploit qua ngưỡng |
| Idle gap p95 ngoài modal | ≤60 giây |

### 9.2. Simulation bắt buộc

- Smoke: 36 đời × 1 năm.
- Chính: 480 đời × 10 năm, chia tuổi/độ khó/tầng lớp/quốc gia.
- Long-run: 144 đời × 30 năm.
- Holdout: 240 đời với seed không dùng khi cân bằng.
- Exploit probes: nhảy ngày, đổi chế độ, reload, revert, spam app, side income, payroll, đầu tư, ceremony reward.
- Đo phân phối thời gian thật ước tính, số beat, quyết định, quota dùng, tiền, sức khỏe, quan hệ, repeat và soft-lock.

### 9.3. Acceptance tests

- **TIMEBAL-01:** 1x ambient không còn là cách duy nhất qua năm; CTA tuần/tháng/mốc luôn khả dụng khi hợp lệ.
- **TIMEBAL-02:** Ngày thường hoàn thành trong 60–120 giây thật ở chế độ Thường khi đi theo CTA.
- **TIMEBAL-03:** Tuần thường hoàn thành trong 5–8 phút thật, có 3–7 beat và tóm tắt.
- **TIMEBAL-04:** Payroll tháng tới được bằng 4 week loop hoặc jump tới ngày lương, ledger khớp từng khoản.
- **TIMEBAL-05:** Học kỳ kết toán bằng week/month loop, không cần chơi từng buổi học.
- **TIMEBAL-06:** Thai kỳ chạy theo tuần/tháng, dừng ở khám/sinh/cấp cứu.
- **TIMEBAL-07:** Mọi action trừ thời lượng; tổng thời lượng ngày không vượt 24 giờ.
- **TIMEBAL-08:** Ngày đi làm 8 giờ + ngủ 8 giờ không thể dùng 30 tương tác sâu.
- **TIMEBAL-09:** Quota ngày không cộng dồn khi nhảy tuần/tháng.
- **TIMEBAL-10:** Trần tuần quan hệ/tiền nhanh/điểm chặn farm nhảy ngày.
- **TIMEBAL-11:** Nhảy dài trừ chi phí sống, lãi, lỡ hẹn và hao mòn.
- **TIMEBAL-12:** Must-stop chặn nhảy xuyên sinh nở/thi/phỏng vấn/hạn visa/nợ lớn/đồng thuận.
- **TIMEBAL-13:** 100/100 cú nhảy có payload; 0 hai khoảng lặng liên tiếp.
- **TIMEBAL-14:** Callback thật ≥75%, đúng hạn ≥95%.
- **TIMEBAL-15:** Lặp nguyên văn <5% trong mọi cửa sổ 90 ngày.
- **TIMEBAL-16:** Scene đạt 1,5–3 quyết định/phút; day/week loop đạt 0,8–1,5.
- **TIMEBAL-17:** Idle gap p50 ≤35 giây, p95 ≤60 giây, max ≤90 giây ngoài modal.
- **TIMEBAL-18:** Một năm đầy đủ có 250–500 quyết định có ý nghĩa trong simulation.
- **TIMEBAL-19:** Chế độ chương hoàn thành năm trong 25–45 phút thật mà không bỏ must-stop/ledger.
- **TIMEBAL-20:** Đổi chế độ nhịp không đổi xác suất cốt lõi, quota đã dùng hoặc kết quả đã cam kết.
- **TIMEBAL-21:** Tab ẩn/AFK tự pause, không tích lũy tiến triển.
- **TIMEBAL-22:** Reload/revert/import không reroll payroll, quota, callback, thai kỳ, đầu tư.
- **TIMEBAL-23:** Trẻ 0–2 chạy qua giám hộ theo tuần/tháng, 0 event sai tuổi.
- **TIMEBAL-24:** NPC bận/ngủ/làm việc không phản hồi tức thì vô hạn; lịch NPC được tôn trọng.
- **TIMEBAL-25:** Routine quá sức tích lũy mệt/burnout/bệnh; nghỉ ngơi phục hồi có đánh đổi.
- **TIMEBAL-26:** Side income chỉ dùng giờ trống thật và không vượt trần tuần/tháng.
- **TIMEBAL-27:** Đầu tư seed theo thời gian tuyệt đối, không farm bằng tua qua lại.
- **TIMEBAL-28:** Ceremony/du lịch chiếm lịch thật, quota đời thường giảm tương ứng.
- **TIMEBAL-29:** Tóm tắt tuần/tháng/năm truy vết được về ledger và quyết định.
- **TIMEBAL-30:** Screenshot desktop/mobile cho Scene/Day/Week/Month/Year loop, 0 tràn ngang/ảnh hỏng/console error.

### 9.4. Cổng điểm

Không tuyên bố nhịp chơi >8,5 nếu còn một trong các lỗi:

- Một năm thường vẫn cần hàng chục giờ realtime để tiến triển.
- Nhảy ngày tạo farm quota/tiền/điểm.
- Hành động không trừ thời lượng/năng lượng.
- Payroll/học kỳ/thai kỳ không tới được trong session hợp lý.
- Routine là hộp đen cộng/trừ số không nguyên nhân.
- Jump trống hoặc bỏ must-stop.
- Quyết định vụn hàng nghìn/năm hoặc idle gap vượt ngưỡng.

---

## 10. Quyết định cần người chơi chốt

Đề xuất mặc định nếu không có ý kiến khác:

1. **Chế độ Sống thường** là mặc định.
2. Trưởng thành ổn định chơi theo **tuần**, không ép từng ngày.
3. Một năm đầy đủ **1,5–3 giờ thật**; chế độ chương **25–45 phút**.
4. Giữ quota 10+20/ngày như trần kỹ thuật, thêm giới hạn thời lượng/năng lượng/trần tuần.
5. Realtime chậm lại trong scene, nhưng đời người tiến nhanh hơn nhờ routine/jump có nội dung.

Câu hỏi duy nhất đáng hỏi người chơi: muốn mặc định **Sống thường theo tuần** hay **Sống chậm theo ngày**? Nếu chưa chốt, dùng Sống thường vì đây là điểm cân bằng giữa hấp dẫn, tiến triển năm và không AFK.
