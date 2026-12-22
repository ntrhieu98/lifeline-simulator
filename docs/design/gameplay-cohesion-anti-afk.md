# Một Đời · Lifeline — Gameplay Cohesion & Anti-AFK

> Trạng thái: đặc tả triển khai + nghiệm thu. Không sửa artifact trong tài liệu này.
> Yêu cầu gốc của user (22/12/2026): "Gameplay phải bám sát không rời rạc tạo sự nhàm chán, phải liên tục cho user cảm giác không bị AFK".
> Bám nội dung hiện tại, không thêm hệ mới rời rạc: tài liệu này là **lớp keo** nối các hệ đã có thành một vòng nhân-quả duy nhất.
> Chuẩn nền giữ nguyên: `realtime-event-onboarding.md` (1x = 1 giây thật = 3 phút game, nút Sự kiện tiếp theo, không cú nhảy trống), `qa-onboarding-85.md` (beat 20–45s, 100/100 cú nhảy có payload), `gameplay-upgrade-85.md` (ledger một nguồn, callback graph, chống farm), `point-balance-context.md` (điểm cộng ít), `money-time-balance.md` (trần tiền/giờ), quota quan hệ 10 random + 20 app/ngày game, 18+ mặc định chỉ người lớn đồng thuận fade-to-black, tuổi bắt đầu 0 hoặc nhập 0–49, save cá nhân IndexedDB, 3D disable cứng, photoreal cho hero/profile/dating/event.

## 0. Vấn đề cần giải quyết

Game hiện có rất nhiều hệ (tiền, nghề, học, quan hệ, gia đình, sức khỏe, tài sản, Shopping, điện thoại, hôn lễ/tang/tiệc, du lịch, đầu tư, pháp lý...). Rủi ro lớn nhất không còn là thiếu tính năng mà là:

1. **Rời rạc:** mỗi hệ là một tab/menu riêng; làm việc ở hệ này không đổi gì ở hệ kia. Người chơi cảm giác đang bấm qua các minigame không liên quan, không phải đang sống một cuộc đời.
2. **AFK / màn hình chết:** có lúc không biết làm gì tiếp, đồng hồ trôi mà không có chuyện, hoặc vào một màn hình chỉ để xem số rồi thoát ra. Người chơi chờ game thay vì chơi game.
3. **Click nhận điểm:** bấm nút → toast +điểm/+tiền → lặp lại. Không lựa chọn, không đánh đổi, không hệ quả; nhanh nhàm và dễ farm.
4. **Mất phương hướng:** không thấy mục tiêu gần/xa, không thấy tiến độ, không biết lựa chọn vừa rồi có ý nghĩa gì; phiên chơi kết thúc không có lý do quay lại.

Nguyên tắc chốt của tài liệu này:

> **Mọi hành động phải sinh ra ít nhất một trong ba thứ: một lựa chọn tiếp theo, một hệ quả trì hoãn (callback), hoặc một tiến độ nhìn thấy được về phía một mục tiêu.** Hành động không sinh ra cả ba là hành động chết và phải bị loại hoặc nối lại vào vòng nhân-quả.

> **Người chơi không bao giờ phải tự hỏi "giờ làm gì?".** Tại mọi thời điểm, game luôn trả lời sẵn câu đó bằng một CTA tiếp theo rõ ràng, một hàng đợi chuyện sắp tới, và một mục tiêu đang dở.

## 1. Vòng lõi duy nhất (Core Loop)

Mọi hệ trong game phải chạy qua cùng một vòng, không hệ nào có vòng riêng tách biệt:

```text
MỤC TIÊU (ngắn / trung / dài, luôn nhìn thấy)
   ↓  gợi ý hành động liên quan
CTA TIẾP THEO (một nút chính, nhãn theo ngữ cảnh)
   ↓  bấm / chọn hành động ở bất kỳ hệ nào
BEAT (20–45 giây thật: scene, tin nhắn NPC, quyết định, biến động)
   ↓  người chơi lựa chọn (đánh đổi, không đáp án hoàn hảo)
LEDGER (một nguồn: tiền, thời gian, năng lượng, điểm, quota, KPI, thân mật...)
   ↓  ghi delta + lý do + đăng ký hệ quả trì hoãn
CALLBACK QUEUE (NPC nhớ, lịch hẹn, deadline, hệ quả hẹn giờ)
   ↓  tới hạn thì chen vào hàng đợi sự kiện
MỤC TIÊU CẬP NHẬT (tiến độ nhích, mục tiêu mới mở, cliffhanger mới gieo)
   ↺  quay lại CTA tiếp theo — không bao giờ về trạng thái trống
```

Quy tắc cứng của vòng lõi:

- **Không có trạng thái "không có gì để làm".** Nếu hàng đợi sự kiện rỗng, Director phải sinh micro-beat khớp trạng thái (mục 4.4) thay vì để người chơi đứng nhìn đồng hồ.
- **Không có hành động cụt.** Mọi nút hành động trong mọi hệ phải khai báo trong dữ liệu: `goalLinks` (mục tiêu nào được tiến), `callbackSeeds` (hệ quả trì hoãn nào có thể gieo), `crossEffects` (hệ khác nào bị ảnh hưởng). Nút không khai báo được ba trường này là nút trang trí — gỡ hoặc thiết kế lại.
- **Một ledger, một hàng đợi.** Tiền/điểm/quota/KPI/thân mật đi qua ledger duy nhất (theo `gameplay-upgrade-85.md`); mọi sự kiện tương lai (lịch hẹn, deadline, callback, NPC chủ động nhắn) đi qua một hàng đợi sự kiện duy nhất do Director điều phối. Không hệ nào tự hẹn giờ riêng ngoài hàng đợi.
- **Kết quả luôn kèm "rồi sao nữa".** Màn hình kết quả của bất kỳ hành động nào cũng hiện: tối đa 3 thay đổi chính + lý do ngắn + **một gợi ý bước tiếp theo** (CTA hoặc mục tiêu vừa nhích). Cấm kết quả chỉ là toast số rồi im lặng.

## 2. Mục tiêu ba tầng — luôn có đích để đi tới

### 2.1. Cấu trúc mục tiêu

Tại mọi thời điểm, người chơi luôn có đồng thời:

| Tầng | Chân trời | Số lượng hiển thị | Ví dụ |
|---|---|---|---|
| Ngắn | Hôm nay / vài ngày game | 1–3 | "Trả lời tin nhắn của mẹ", "Đủ tiền đóng học phí kỳ này còn thiếu 1,2tr", "Đi khám lại vết thương trước thứ 6" |
| Trung | Tuần–quý game | 1–2 | "Qua vòng phỏng vấn thứ 2", "Tiết kiệm đủ cọc thuê nhà", "Làm hòa với bạn thân trước sinh nhật cô ấy" |
| Dài | Năm–cả đời | 1 | Mục tiêu đời theo hoàn cảnh: thoát nghèo, mua nhà đầu tiên, thành cầu thủ chuyên nghiệp, nuôi con vào đại học, về hưu an nhàn... |

- Mục tiêu dài là **mục tiêu đời theo hoàn cảnh** đã có (xuất thân/tầng lớp/độ khó), không phải khẩu hiệu chung; nó phải bẻ nhỏ được thành mục tiêu trung/ngắn cụ thể. Mục tiêu dài không bẻ nhỏ được là mục tiêu chết.
- Mục tiêu sinh ra từ **trạng thái thật**, không random vô cớ: nợ đến hạn → mục tiêu ngắn trả nợ; NPC giận → mục tiêu làm hòa có hạn; KPI thấp → mục tiêu cải thiện trước kỳ đánh giá; sắp cưới → chuỗi mục tiêu chuẩn bị hôn lễ. Nguồn sinh mục tiêu phải đa hệ: tại bất kỳ thời điểm nào, 3 mục tiêu ngắn hiển thị không được cùng thuộc một hệ (tránh cảm giác game chỉ có một việc).
- Hoàn thành mục tiêu phải **mở mục tiêu kế tiếp** trong cùng chuỗi (chuỗi mục tiêu có hướng), kèm phần thưởng là mở lựa chọn/cơ hội/quan hệ — không chỉ cộng điểm. Thất bại/hết hạn mục tiêu cũng phải sinh hệ quả và mục tiêu sửa sai, không biến mất lặng lẽ.
- Người chơi được **tự chọn/ghim** mục tiêu trong số gợi ý, và được bỏ qua gợi ý không hợp ý; nhưng game không bao giờ để trống cả ba tầng — bỏ mục tiêu này thì Director đề xuất mục tiêu khác từ hệ khác.

### 2.2. Tiến độ nhìn thấy được

- Mỗi mục tiêu có thanh tiến độ hoặc mốc đếm được (số tiền còn thiếu, số ngày còn lại, giai đoạn quan hệ, % KPI, số buổi học còn lại). Tiến độ nhích **ngay sau hành động liên quan**, kèm hiệu ứng/chú thích ngắn "vì bạn vừa...".
- Màn hình chính luôn có thẻ mục tiêu gọn: mục tiêu ngắn gần nhất + tiến độ + hạn. Nhấn vào mở danh sách ba tầng.
- Cuối ngày game có tóm tắt: hôm nay tiến được gì, mục tiêu nào nhích/lùi, ngày mai có gì chờ (cliffhanger mục 7). Tóm tắt là phần thưởng cảm xúc, không phải bảng số khô.

## 3. CTA tiếp theo — một nút trả lời "giờ làm gì?"

- Nút chính **Sự kiện tiếp theo** (đã chốt ở `realtime-event-onboarding.md`) là CTA mặc định, luôn thấy ở dock gameplay trên desktop và mobile, không bị menu/modal phụ che.
- Nhãn CTA **đổi theo ngữ cảnh** để người chơi biết trước mình sắp vào chuyện gì: "💬 Mẹ đang chờ trả lời", "📅 Phỏng vấn lúc 14:00", "💍 Chọn nhẫn cưới", "⚠️ Hóa đơn đến hạn mai", "✨ Sự kiện tiếp theo" khi chưa có chuyện cụ thể. Nhãn mơ hồ kiểu "Tiếp tục" chỉ được dùng khi thật sự không có ngữ cảnh nào — và Director phải coi đó là tín hiệu hàng đợi đang đói (mục 4.4).
- Bên cạnh CTA chính luôn có tối đa 2–3 lối rẽ phụ gợi ý theo mục tiêu (ví dụ: "Nhắn cho Lan", "Xem việc làm thêm", "Nghỉ ngơi hồi sức"). Lối rẽ phụ giúp người chơi có quyền tự chủ mà không bị lạc trong menu 5–6 mục.
- **Không màn hình chết:** mọi màn hình/tab/modal đều phải thỏa một trong ba: (a) có hành động làm thay đổi trạng thái, (b) có quyết định đang chờ, hoặc (c) có đường quay lại CTA/mục tiêu rõ ràng trong một chạm. Màn hình chỉ để xem số liệu phải gắn ít nhất một hành động liên quan (ví dụ xem tài sản → sửa chữa/cho thuê/bán/tặng; xem hồ sơ NPC → nhắn tin/tặng quà/hẹn gặp; xem lịch sử đời → mở checkpoint/revert/đặt mục tiêu mới).
- Khi người chơi đang ở sâu trong một hệ (Shopping, điện thoại, bản đồ...), badge/thông báo của hàng đợi vẫn hiện (tin nhắn NPC, deadline sắp tới) để họ cảm nhận đời sống vẫn chạy và có lý do quay ra — nhưng không giật màn hình khi họ đang thao tác dở.

## 4. Hàng đợi sự kiện & Director — đời sống tự tìm đến người chơi

### 4.1. Nguồn sự kiện

Hàng đợi duy nhất nhận sự kiện từ mọi nguồn:

| Nguồn | Ví dụ |
|---|---|
| Callback từ lựa chọn cũ | NPC nhớ lời hứa/thất hứa, giúp đỡ được đền đáp, mâu thuẫn bùng lại |
| Lịch hẹn người chơi đã đặt | Hẹn hò, phỏng vấn, khám bệnh/thai, thi cử, chuyến bay, ngày cưới/tang/tiệc |
| Deadline hệ thống | Hóa đơn, học phí, hạn visa/passport, hạn nộp hồ sơ, kỳ đánh giá KPI, cooldown ứng tuyển mở lại |
| NPC chủ động | Nhắn tin, gọi điện, rủ đi chơi, hỏi vay, tỏ tình, ghen, báo tin gia đình |
| Biến động môi trường | Giá thuê tăng, công ty cắt ca/tái cấu trúc, thời tiết xấu, dịch bệnh, biến động thị trường đầu tư |
| Mục tiêu đến mốc | Đủ tiền cọc nhà, đủ điều kiện thăng chức, con đến tuổi đi học |
| Storylet theo trạng thái | Sự kiện khớp tuổi/nghề/tầng lớp/mùa/địa điểm theo 6 trụ cột cốt truyện |
| Sự kiện đời sống lớn | Sinh nở, hôn lễ, tang lễ, tiệc, tốt nghiệp, nghỉ hưu, thừa kế |

### 4.2. Ưu tiên và nhịp

- Ưu tiên: **mustStop** (sinh nở, phỏng vấn, chuyến bay, hạn visa, nợ lớn, đồng thuận 18+, tang lễ) > callback đến hạn > lịch hẹn > deadline > NPC chủ động > biến động > storylet > micro-beat. Tua nhanh 8x/16x không được nhảy xuyên qua mustStop.
- **Chống dồn dập:** không quá 1 sự kiện nặng (bước ngoặt/xấu) trong một ngày game trừ khi do lựa chọn của người chơi gây ra; sự kiện nặng phải có khoảng lặng hồi phục sau đó. Ngược lại **chống đói sự kiện:** không quá 1 khoảng lặng liên tiếp (đã chốt), và khoảng lặng phải có nội dung (mục 4.4).
- **Chống lặp:** Director theo dõi lịch sử NPC/loại sự kiện/bối cảnh gần nhất; không cùng một NPC chủ động nhắn 3 lần liên tiếp không có lý do, không cùng một mẫu storylet lặp trong 90 ngày game vượt ngưỡng đo ở mục 10. Lặp nguyên văn thoại/sự kiện là lỗi Director, không phải lỗi nội dung.
- **Hết hạn thành hệ quả:** sự kiện/lịch hẹn bị bỏ qua không biến mất; nó chuyển thành hệ quả lỡ hẹn (NPC giận, mất cơ hội, phí phạt, mục tiêu sửa sai) và được ghi vào ký ức/timeline. Đây là cách game "nhớ" người chơi đã AFK/bỏ mặc điều gì.

### 4.3. Xem trước hàng đợi

- Người chơi luôn xem được **3 chuyện sắp tới** (lịch hẹn/deadline/callback đã biết) dạng dải gọn trên màn hình chính hoặc trong điện thoại lịch. Biết trước điều gì sắp đến tạo cảm giác đời sống có hướng và cho phép chuẩn bị (mua quà trước sinh nhật, ôn thi, tiết kiệm trước hóa đơn) — chuẩn bị là gameplay, không phải chờ đợi.
- Sự kiện bất ngờ (biến động, NPC nhắn đột xuất) không nằm trong xem trước, nhưng tỷ lệ bất ngờ phải vừa đủ: gợi ý 60–70% chuyện đến từ hàng đợi đã biết/callback, 30–40% bất ngờ khớp trạng thái. Toàn bất ngờ thì rời rạc; toàn lịch trình thì máy móc.

### 4.4. Khi hàng đợi đói — micro-beat thay vì khoảng trống

Nếu không có sự kiện nào xứng đáng trong cửa sổ thời gian kế tiếp, Director **rút ngắn cú nhảy** và sinh micro-beat khớp trạng thái hiện tại, ví dụ: đồng nghiệp rủ ăn trưa (mở quan hệ), thấy tin tuyển dụng hợp hồ sơ (mở nghề), mẹ nhắc chuyện cũ (callback nhẹ), cơ thể mệt bất thường (gợi ý sức khỏe), món đồ đang dùng hỏng (Shopping/sửa chữa), hàng xóm mới chuyển đến (NPC mới). Micro-beat phải chạm ít nhất một hệ khác ngoài hệ người chơi vừa thao tác, để đời sống luôn đan chéo.

## 5. Ma trận liên kết hệ thống — nhân-quả chéo hệ

Đây là phần cốt lõi chống rời rạc. Mỗi hệ phải vừa **nhận** ảnh hưởng từ hệ khác, vừa **phát** ảnh hưởng sang hệ khác. Hệ nào chỉ nhận hoặc chỉ phát là hệ cụt.

### 5.1. Ma trận tổng quan

Ký hiệu: ● liên kết mạnh (phải có ít nhất một cạnh nhân-quả triển khai + test), ○ liên kết nhẹ (có thì tốt, qua trung gian), — không liên kết trực tiếp.

Hệ: **TIỀN** tiền/nợ · **NGHỀ** nghề/KPI/tuyển dụng · **HỌC** học vấn/chứng chỉ · **QH** quan hệ/hẹn hò · **GĐ** gia đình/gia phả · **SK** sức khỏe · **TS** tài sản/bất động sản · **SHOP** Shopping/quà · **ĐT** điện thoại/mạng xã hội · **SKIỆN** hôn lễ/tang/tiệc · **DL** du lịch/di chuyển · **ĐTƯ** đầu tư · **PL** pháp lý/tù/danh tiếng.

| Từ ↓ → Đến → | TIỀN | NGHỀ | HỌC | QH | GĐ | SK | TS | SHOP | ĐT | SKIỆN | DL | ĐTƯ | PL |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **TIỀN** | — | ● | ● | ● | ● | ● | ● | ● | ○ | ● | ● | ● | ● |
| **NGHỀ** | ● | — | ○ | ● | ○ | ● | ○ | ○ | ● | ○ | ○ | ○ | ● |
| **HỌC** | ○ | ● | — | ● | ○ | ○ | — | ○ | ○ | ○ | ● | — | ○ |
| **QH** | ● | ○ | ○ | — | ● | ● | ○ | ● | ● | ● | ● | — | ● |
| **GĐ** | ● | ○ | ● | ● | — | ● | ● | ○ | ● | ● | ○ | ○ | ○ |
| **SK** | ● | ● | ● | ● | ● | — | ○ | ○ | ○ | ○ | ● | — | ○ |
| **TS** | ● | ○ | — | ○ | ● | ○ | — | ● | ○ | ● | ○ | ● | ● |
| **SHOP** | ● | ○ | ○ | ● | ● | ● | ● | — | ● | ● | ● | ○ | ○ |
| **ĐT** | ● | ● | ○ | ● | ● | ○ | ○ | ● | — | ● | ● | ● | ● |
| **SKIỆN** | ● | ○ | — | ● | ● | ○ | ○ | ● | ● | — | ○ | — | ○ |
| **DL** | ● | ○ | ○ | ● | ● | ● | ○ | ● | ● | ○ | — | ○ | ● |
| **ĐTƯ** | ● | ○ | — | ○ | ● | ● | ● | ○ | ● | ○ | ○ | — | ● |
| **PL** | ● | ● | ○ | ● | ● | ○ | ● | ○ | ● | ○ | ● | ○ | — |

Quy tắc đọc ma trận:

- Mỗi ô ● phải có **ít nhất một cạnh nhân-quả cụ thể** trong catalog mục 5.2 được triển khai và có test; ô ● trống là nợ cohesion ghi vào backlog, không được tuyên bố hệ đã "liên kết".
- Mỗi hệ phải có ít nhất **3 cạnh phát ● và 3 cạnh nhận ●** đang hoạt động; dưới ngưỡng đó hệ bị coi là rời rạc.
- Cạnh nhân-quả phải có **độ trễ và điều kiện**, không phải cộng/trừ tức thì mọi lúc: ví dụ làm thêm nhiều → mệt tích lũy → KPI tuần sau giảm → nguy cơ PIP. Độ trễ là thứ tạo callback và cảm giác đời sống có trí nhớ.

### 5.2. Catalog cạnh nhân-quả chuẩn (tối thiểu phải có)

| # | Cạnh | Trigger | Hệ quả chéo | Độ trễ / callback |
|---|---|---|---|---|
| E01 | NGHỀ → TIỀN | Lương/thưởng/KPI | Thu nhập, thuế, bảo hiểm qua ledger | Cuối kỳ lương; KPI thấp → thưởng giảm kỳ sau |
| E02 | NGHỀ → SK | Tăng ca, ca đêm, stress KPI | Mệt, bệnh nghề nghiệp, giấc ngủ kém | Tích lũy 1–4 tuần mới bùng |
| E03 | SK → NGHỀ | Ốm, chấn thương, thai kỳ | Nghỉ phép, KPI giảm, đồng nghiệp gánh việc (quan hệ đổi) | Ngay + callback đồng nghiệp |
| E04 | HỌC → NGHỀ | Bằng/chứng chỉ mới | Mở tin tuyển dụng, lương khởi điểm, vòng phỏng vấn dễ hơn | Khi apply; cooldown tuyển dụng vẫn áp dụng |
| E05 | TIỀN → HỌC | Học phí, vay học | Chọn trường/ngành, nợ sinh viên, áp lực làm thêm | Theo kỳ; nợ đến hạn thành mục tiêu ngắn |
| E06 | QH → GĐ | Hẹn hò nghiêm túc, sống chung, cầu hôn | Ra mắt gia đình, ý kiến cha mẹ, hôn lễ, con cái, gia phả | Chuỗi mục tiêu nhiều bước |
| E07 | GĐ → TIỀN | Cha mẹ già, con nhỏ, thừa kế | Chi phí chăm sóc, hỗ trợ, thừa kế kèm tranh chấp/điều kiện | Theo tuổi đời người thân |
| E08 | SHOP → QH | Quà đúng gu, nhẫn, trang phục event | Thân mật tăng ít, NPC dùng/mặc/trưng bày, callback nhắc quà | NPC nhắc lại sau vài ngày/tuần |
| E09 | SHOP → SK | Gym gear, thực phẩm, thuốc bổ, xe đạp | Hiệu quả tập/sức khỏe đổi theo đồ đang sở hữu | Theo thói quen sử dụng |
| E10 | ĐT → QH | Tin nhắn, app hẹn hò, mạng xã hội | Quota 10+20/ngày, NPC chủ động, ghen từ dấu vết thật | Tin nhắn đến theo lịch NPC |
| E11 | ĐT → PL | Đăng bài gây tranh cãi, leak ảnh creator 18+ | Danh tiếng, stalker, khóa tài khoản, kiện tụng | Bùng sau vài ngày, có cảnh báo trước |
| E12 | TIỀN → QH | Vay bạn, cho tiền, chênh lệch giàu nghèo | Nợ ân tình, tự ái, rạn nứt hoặc gắn bó | Đến hạn trả là callback bắt buộc |
| E13 | QH → TIỀN | Sống chung, cưới, ly hôn, con cái | Tài sản chung, cấp dưỡng, chi phí gia đình | Theo mốc quan hệ |
| E14 | SKIỆN → GĐ/QH | Hôn lễ, tang lễ, tiệc | Họ hàng gặp nhau, mâu thuẫn cũ bùng/hòa giải, NPC mới quen | Sau sự kiện 1–2 tuần có callback |
| E15 | SKIỆN → TIỀN | Tổ chức cưới/tang/tiệc | Ngân sách, tiền mừng/phúng điếu, nợ nếu vay tổ chức | Quyết toán sau sự kiện |
| E16 | DL → QH/GĐ | Du lịch cùng nhau, thuyền/đảo xa | Kỷ niệm chung, ảnh, mệt/say sóng, gắn bó hoặc cãi nhau | Ảnh/kỷ niệm callback khi xem lại |
| E17 | DL → PL | Visa, giấy tờ, quá hạn | Bị từ chối nhập cảnh, phạt, cấm nhập cảnh có hạn | Deadline visa là mustStop |
| E18 | TS → TIỀN | Cho thuê, vay thế chấp, sửa chữa | Dòng tiền, lãi vay, chi phí bảo trì bất ngờ | Theo tháng; hỏng hóc là biến động |
| E19 | TS → SKIỆN/GĐ | Nhà mới, nhà rộng | Tân gia, đón cha mẹ ở cùng, tiệc tại nhà | Mở chuỗi mục tiêu tân gia |
| E20 | ĐTƯ → SK/TIỀN | Lãi/lỗ lớn, margin call | Stress, mất ngủ, phải bán tài sản/vay bù | Biến động thị trường theo ngày |
| E21 | PL → NGHỀ | Tiền án, scandal, tù | Mất việc, khó tuyển dụng, cooldown dài | Sau mãn hạn vẫn còn dấu vết |
| E22 | NGHỀ → ĐT | Đồng nghiệp, sếp nhắn ngoài giờ | Nhóm chat công ty, drama công sở, cơ hội nội bộ | Tin nhắn theo lịch làm việc |
| E23 | HỌC → QH | Lớp học, câu lạc bộ, du học | Bạn cùng lớp thành NPC bền, quan hệ xa khi du học | Theo năm học |
| E24 | GĐ → HỌC | Tầng lớp gia đình, kỳ vọng cha mẹ | Trường tốt/xấu, học bổng, áp lực ngành học | Từ nhỏ tích lũy tới chọn ngành |
| E25 | SK → DL/QH | Bệnh nền, mang thai, tuổi già | Hạn chế chuyến đi, cần người chăm, đổi kế hoạch hẹn hò | Khám định kỳ là lịch hẹn |
| E26 | TIỀN → SK | Bảo hiểm, viện phí, khám tư | Chất lượng điều trị, thời gian hồi phục, nợ y tế | Hóa đơn viện là deadline |
| E27 | SHOP → SKIỆN | Trang phục/nhẫn/thiệp/decor | Dress code đạt/không, ấn tượng khách mời, ảnh đẹp | Phản ứng NPC trong sự kiện |
| E28 | ĐT → NGHỀ/TIỀN | App việc làm, creator, bán hàng online | Thu nhập phụ có trần, follower, burnout | Đối soát thanh toán trễ |
| E29 | QH → SK | Quan hệ tốt/xấu, chia tay, bạo lực tinh thần | Tâm trạng, giấc ngủ, sức khỏe tinh thần | Sau biến cố vài tuần |
| E30 | GĐ → SKIỆN | Sinh, cưới, mất người thân | Đầy tháng/thôi nôi, hôn lễ, tang lễ/giỗ tự sinh lịch | Tự đăng ký vào hàng đợi |

Catalog này là sàn tối thiểu; mỗi cạnh khi triển khai phải ghi rõ: điều kiện kích hoạt, delta qua ledger, độ trễ, callback gieo, và cách người chơi **nhìn thấy** mối liên hệ (thông báo lý do, timeline, ký ức NPC). Liên kết vô hình không tính điểm cohesion.

### 5.3. Hiển thị nhân-quả cho người chơi

- Mọi delta đáng kể đều kèm lý do truy vết được: "KPI −3 vì tuần trước bạn tăng ca 4 đêm và ngủ thiếu", "Lan thân mật +2 vì món quà đúng sở thích cô ấy nhắc tháng trước". Người chơi phải học được hệ thống qua hệ quả, không cần đọc hướng dẫn.
- Timeline đời sống ghi các mốc kèm liên kết nguyên nhân (lựa chọn gốc → hệ quả), bấm vào xem chuỗi. Đây là bằng chứng cohesion nhìn thấy được và là nội dung Life Recap.
- Khi một lựa chọn sắp gây hệ quả chéo lớn, UI cảnh báo trước ở mức vừa đủ (chi phí giờ/tiền/năng lượng, rủi ro chính) nhưng không lộ hết tương lai — giữ bất ngờ có căn cứ.

## 6. Nhịp beat và cảm giác không AFK

### 6.1. Mật độ beat

- **Beat có nghĩa** (định nghĩa theo `qa-onboarding-85.md`): người chơi phải chọn/trả lời/đi đâu/làm gì, hoặc nhận thông tin làm đổi kế hoạch. Toast trang trí, đồng hồ chạy, animation không tính.
- Onboarding 10 phút đầu: beat mỗi **20–45 giây thật**, hook ≤30 giây (đã chốt).
- Sau onboarding, trong lúc chơi chủ động: mục tiêu **1,5–3 quyết định có nghĩa/phút thật** khi người chơi bấm đều theo CTA; khoảng không có beat (không tính thời gian người chơi tự đọc/suy nghĩ ở modal quyết định) **p95 ≤ 60 giây**, tuyệt đối không quá **90 giây** liên tiếp mà game không đưa ra lựa chọn/thông tin mới.
- Beat không đồng nghĩa sự kiện lớn: trả lời tin nhắn NPC, chọn món ăn ảnh hưởng sức khỏe/tiền, quyết định đi bộ hay gọi xe (tiền/thời gian/mệt), chọn outfit đúng dress code... đều là beat nếu có đánh đổi nhỏ và hệ quả ghi ledger.

### 6.2. Nhịp căng–lặng

- Ngày game có cung nhịp: sáng (kế hoạch/lịch hẹn) → trưa (việc/học + biến động nhỏ) → chiều (quyết định/callback) → tối (quan hệ/gia đình/đời thường ấm) → đêm (tóm tắt + cliffhanger ngày mai). Không phải ngày nào cũng kịch tính; đời thường ấm áp là một trụ cột, nhưng đời thường cũng phải có lựa chọn nhỏ và ký ức.
- Tuần game có ít nhất một mốc đáng nhớ (callback lớn, lịch hẹn quan trọng, biến động, hoặc tiến bộ mục tiêu trung) và ít nhất một khoảng lặng có nội dung. Ba ngày liên tiếp không mốc đáng nhớ = Director đói, phải gieo biến động/cơ hội khớp trạng thái.
- Sau bước ngoặt lớn (cưới, tang, mất việc, sinh con) có giai đoạn hồi phục nhịp chậm 2–5 ngày game với beat nhẹ, rồi mục tiêu mới kéo nhịp lên lại. Dồn bước ngoặt liên tục gây mệt và làm mất giá trị từng mốc.

### 6.3. Chống AFK mà không quấy rối

Phân biệt ba trạng thái, xử lý khác nhau:

| Trạng thái | Dấu hiệu | Xử lý |
|---|---|---|
| Đang đọc/suy nghĩ | Modal quyết định mở, đang cuộn/đọc | Không tính là AFK; không chèn sự kiện, không đếm giờ chết |
| Đang ở hub, không thao tác | 30–60s không input, không modal | Gợi ý nhẹ: CTA đổi nhãn cụ thể hơn, badge tin nhắn, NPC "đang soạn tin..." — đời sống vẫn động đậy |
| AFK thật / tab ẩn | >90s không input hoặc tab ẩn | Tự pause đồng hồ (đã chốt); khi quay lại hiện tóm tắt ngắn "Trong lúc bạn vắng: 2 tin nhắn, hóa đơn đến hạn mai" và CTA rõ ràng, không nhảy dồn thời gian |

- Cấm cơ chế phạt AFK kiểu trừ điểm vì không bấm; game mô phỏng đời sống, không phải game clicker. Chống AFK ở đây nghĩa là **game luôn có chuyện chờ người chơi**, không phải ép người chơi bấm liên tục.
- Ambient sống động (thời tiết đổi, NPC đi lại trong scene 2D, điện thoại rung nhẹ, tiếng động môi trường nếu có) hỗ trợ cảm giác đời sống đang chạy, nhưng không thay thế beat có nghĩa trong đo lường.

### 6.4. Phiên chơi và điểm dừng tự nhiên

- Phiên 15–40 phút phải chứa ít nhất một vòng trọn: mục tiêu nhích rõ + một callback được giải quyết hoặc gieo mới + một cliffhanger cho phiên sau.
- Điểm dừng tự nhiên là cuối ngày game/tóm tắt tuần, kèm cliffhanger cụ thể; game không nên kết thúc phiên giữa khoảng trống. Nếu người chơi thoát giữa chừng, lần mở sau khôi phục đúng ngữ cảnh + tóm tắt "bạn đang dở việc gì".

## 7. Cliffhanger và vòng lặp mở (open loops)

- Luôn duy trì **2–4 vòng lặp mở** cùng lúc ở các chân trời khác nhau: một câu hỏi ngày mai (NPC hẹn trả lời, kết quả phỏng vấn), một chuyện tuần này (chuẩn bị tiệc/cưới, hạn trả nợ), một chuyện dài (mục tiêu đời, bí mật gia đình, quan hệ chưa rõ ràng). Ít hơn 2 là đói; nhiều hơn 5 là rối.
- Cliffhanger phải **cụ thể và có hạn**: "Mai 9h Lan trả lời về chuyến đi Đà Lạt", không phải "Ngày mai sẽ có điều thú vị". Cliffhanger gieo ra phải được giải quyết đúng hẹn hoặc trễ có lý do thành hệ quả; gieo mà quên là lỗi Director.
- Tỷ lệ giải quyết: trong một tuần game, số vòng lặp được đóng/mở mới phải cân bằng; vòng lặp mở quá 30 ngày game không tiến triển phải được Director nhắc lại qua NPC/mục tiêu hoặc đóng bằng hệ quả.
- Cuối ngày/tuần/phiên chơi, tóm tắt luôn nêu vòng lặp mở quan trọng nhất — đây là lý do quay lại chơi tiếp.

## 8. Chống click-nhận-điểm, spam và farm

- **Không nút nào chỉ cho điểm/tiền.** Mọi hành động có chi phí (giờ game, năng lượng, tiền, quota, rủi ro) và/hoặc lựa chọn đánh đổi; kết quả phụ thuộc ngữ cảnh (đúng người/đúng lúc/đúng nhu cầu) theo `point-balance-context.md`.
- **Điểm cộng ít giữ nguyên:** thường +0–2, tốt/đúng sở thích +2–4, bước ngoặt hiếm +5–8, ngoại lệ tối đa +10; lặp giảm 100% → 65% → 40% → 25% → 10–15%; trần ngày/tuần; UI hiện tối đa 3 thay đổi chính kèm lý do. Cohesion không được mua bằng mưa điểm.
- **Quota/cooldown giữ nguyên:** quan hệ 10 random + 20 app/ngày game dùng chung, hành động sâu cooldown ngày/tuần, giờ kiếm tiền ≤12 giờ/ngày và tiền nhanh có trần theo lương ngày tham chiếu (`money-time-balance.md`). Nhảy thời gian không hồi quota, không farm tiền/điểm; tua xa vẫn trừ chi phí sống và lỡ hẹn thành hệ quả.
- **Chống spam một hệ:** nếu người chơi lặp cùng một hành động/hệ nhiều lần liên tiếp, hiệu quả giảm và Director chủ động kéo sự chú ý sang hệ khác bằng callback/tin nhắn/deadline của hệ đó. Game tự cân bằng nhịp thay vì để người chơi tự farm một nút.
- **Idempotency/seed:** bấm đúp, reload, hai tab, revert không nhân đôi kết quả, không reroll outcome; mọi delta qua ledger một nguồn (theo `gameplay-upgrade-85.md`).

## 9. Cohesion theo giai đoạn tuổi và độ khó

- **Sơ sinh–mẫu giáo:** vòng lõi chạy qua người giám hộ (cha mẹ NPC quyết định, người chơi chọn phản ứng/sự kiện gia đình); mục tiêu là mốc phát triển, sức khỏe, gắn bó gia đình. Không giấy tờ/nghề/18+; beat vẫn 20–45s ở onboarding qua sự kiện gia đình.
- **Tiểu học–thiếu niên:** học/bạn bè/gia đình/sở thích đan chéo; điểm số ảnh hưởng kỳ vọng cha mẹ và cơ hội sau này; không sexualize ở mọi surface.
- **Trưởng thành:** đầy đủ ma trận mục 5; nghề/tiền/quan hệ/gia đình là trục chính, sự kiện cưới/tiệc/du lịch là mốc nhịp.
- **Trung niên–cao tuổi:** sức khỏe/con cháu/thừa kế/hồi tưởng tăng trọng số; callback từ lựa chọn nhiều năm trước quay lại (con cái trưởng thành, bạn cũ, hậu quả sức khỏe tích lũy) — đây là nơi cohesion dài hạn tỏa sáng nhất.
- **Độ khó** (Dễ/Thường/Khó/Sinh tồn) đổi chi phí, xác suất, trần và độ nặng hệ quả, **không** đổi mật độ beat tối thiểu: khó hơn không được đồng nghĩa chờ lâu hơn hay ít chuyện hơn.

## 10. Đo lường và cổng nghiệm thu

### 10.1. Chỉ số đo (telemetry/log bắt buộc có)

| Chỉ số | Định nghĩa | Ngưỡng đạt |
|---|---|---|
| Time-to-first-decision | Từ vào đời sống tới quyết định đầu tiên | ≤30s thật |
| Idle gap | Khoảng liên tiếp không beat có nghĩa, trừ thời gian đọc modal (`playerThinkTime`) | p50 ≤35s, p95 ≤60s, max ≤90s khi bấm đều |
| Decisions/minute | Quyết định có nghĩa/phút thật trong phiên chủ động | 1,5–3 |
| Jump payload rate | % cú nhảy thời gian kết thúc bằng payload A–G | 100/100, 0 trống, 0 hai khoảng lặng liên tiếp |
| Callback thật | % callback làm đổi lựa chọn/hệ quả (không chỉ nhắc thoại) | ≥75% |
| Open loops | Số vòng lặp mở tại thời điểm đo | 2–4, không vòng nào quá 30 ngày game không tiến triển |
| Goal coverage | % thời gian cả ba tầng mục tiêu đều có mục tiêu hiển thị | ≥95% thời gian phiên |
| Cross-system touch | Số hệ khác nhau bị chạm trong một ngày game điển hình | ≥4 hệ/ngày, ≥7 hệ/tuần |
| Repeat rate | Lặp nguyên văn sự kiện/thoại trong 90 ngày game | <5% |
| Dead screen | Màn hình không hành động/quyết định/đường ra một chạm | 0 |
| Quit point | Điểm người chơi thoát phiên | ≥70% thoát tại điểm dừng tự nhiên hoặc sau cliffhanger, không thoát giữa khoảng trống |

### 10.2. Kịch bản đo

Đo trên tối thiểu các save/seed sau, lái UI thật desktop + mobile, không chỉ gọi hàm nội bộ (kế thừa ma trận seed của `qa-onboarding-85.md` và bổ sung):

| Mã | Bối cảnh | Đo trọng tâm |
|---|---|---|
| COH-S0 | Sơ sinh, gia đình trung bình VN | Beat qua người giám hộ, mục tiêu phát triển |
| COH-S16 | Thiếu niên đi học | Học–bạn bè–gia đình đan chéo |
| COH-S25 | 25 tuổi tìm việc, trung bình | Nghề–tiền–quan hệ–điện thoại |
| COH-S35 | 35 tuổi có nghề + nợ | Deadline, KPI, callback công việc |
| COH-WED | Đang chuẩn bị hôn lễ | Chuỗi mục tiêu cưới chạm ≥6 hệ |
| COH-FUN | Vừa mất người thân | Tang lễ/giỗ, nhịp hồi phục, thừa kế |
| COH-POOR / COH-RICH | Nghèo / giàu | Không farm, không nhàm vì quá dễ |
| COH-OLD | 65+ tuổi, con cháu | Callback dài hạn, sức khỏe, gia phả |
| COH-AFK | Để yên hub 3 phút, ẩn tab 5 phút | Gợi ý nhẹ, tự pause, tóm tắt khi quay lại |
| COH-SPAM | Lặp một hành động 30 lần | Giảm hiệu quả, Director kéo sang hệ khác, không farm |

Mỗi seed: phiên tối thiểu 20 phút thật hoặc tua có kiểm soát ghi rõ; log timestamp thật + giờ game cho từng beat/quyết định/callback.

### 10.3. Acceptance tests COH-01..48

**Vòng lõi & mục tiêu**
- COH-01: Mọi nút hành động trong game khai báo `goalLinks`, `callbackSeeds`, `crossEffects`; audit dữ liệu không còn nút cụt.
- COH-02: Tại mọi thời điểm đo, cả ba tầng mục tiêu đều có mục tiêu hiển thị; goal coverage ≥95%.
- COH-03: Ba mục tiêu ngắn hiển thị không cùng thuộc một hệ.
- COH-04: Hoàn thành mục tiêu mở mục tiêu kế tiếp trong chuỗi; thất bại/hết hạn sinh hệ quả + mục tiêu sửa sai.
- COH-05: Tiến độ mục tiêu nhích ngay sau hành động liên quan kèm lý do truy vết.
- COH-06: Mục tiêu dài bẻ nhỏ được thành mục tiêu trung/ngắn cụ thể theo hoàn cảnh.

**CTA & màn hình chết**
- COH-07: CTA chính luôn thấy ở dock desktop/mobile, không bị menu/modal phụ che.
- COH-08: Nhãn CTA đổi theo ngữ cảnh; không dùng "Tiếp tục" mơ hồ khi hàng đợi có chuyện cụ thể.
- COH-09: Audit mọi màn hình/tab/modal: 0 màn hình chết theo định nghĩa mục 3.
- COH-10: Màn hình xem số liệu nào cũng có ít nhất một hành động liên quan một chạm.
- COH-11: Đang ở sâu trong một hệ vẫn thấy badge hàng đợi; không bị giật màn hình khi đang thao tác.

**Hàng đợi & Director**
- COH-12: Mọi sự kiện tương lai đi qua hàng đợi duy nhất; không hệ nào hẹn giờ riêng ngoài hàng đợi.
- COH-13: Tua 8x/16x không nhảy xuyên mustStop.
- COH-14: Không quá 1 sự kiện nặng/ngày game trừ do lựa chọn người chơi; có khoảng hồi phục sau bước ngoặt.
- COH-15: Không hai khoảng lặng liên tiếp; khoảng lặng luôn có nội dung.
- COH-16: Bỏ qua lịch hẹn/deadline chuyển thành hệ quả lỡ hẹn + ký ức, không biến mất.
- COH-17: Xem trước được 3 chuyện sắp tới; tỷ lệ chuyện đã biết/bất ngờ trong khoảng 60–70/30–40 qua một tuần game.
- COH-18: Hàng đợi đói thì Director rút ngắn cú nhảy và sinh micro-beat chạm hệ khác hệ vừa thao tác.
- COH-19: Không cùng NPC chủ động nhắn 3 lần liên tiếp không lý do; repeat rate <5% trong 90 ngày game.

**Ma trận liên kết**
- COH-20: Mọi ô ● trong ma trận 5.1 có ít nhất một cạnh nhân-quả triển khai + test, hoặc ghi nợ cohesion rõ ràng.
- COH-21: Mỗi hệ có ≥3 cạnh phát ● và ≥3 cạnh nhận ● đang hoạt động.
- COH-22: Catalog cạnh E01–E30 triển khai đủ, mỗi cạnh có điều kiện/độ trễ/callback/cách hiển thị lý do.
- COH-23: Một ngày game điển hình chạm ≥4 hệ, một tuần ≥7 hệ (đo bằng log ledger).
- COH-24: Delta đáng kể luôn kèm lý do truy vết tới lựa chọn/trạng thái gốc.
- COH-25: Timeline ghi mốc kèm liên kết nguyên nhân; bấm xem được chuỗi lựa chọn → hệ quả.

**Nhịp beat & anti-AFK**
- COH-26: Hook đầu ≤30s; onboarding beat mỗi 20–45s.
- COH-27: Idle gap p50 ≤35s, p95 ≤60s, max ≤90s khi bấm đều (trừ `playerThinkTime`).
- COH-28: Decisions/minute trong phiên chủ động đạt 1,5–3.
- COH-29: 100/100 cú nhảy có payload A–G, 0 trống.
- COH-30: Ba ngày game liên tiếp luôn có ít nhất một mốc đáng nhớ; Director tự gieo khi đói.
- COH-31: Ở hub không thao tác 30–60s thì có gợi ý nhẹ; không phạt điểm vì AFK.
- COH-32: Tab ẩn/AFK >90s tự pause; quay lại có tóm tắt vắng mặt + CTA, không nhảy dồn.
- COH-33: Thoát giữa chừng rồi mở lại khôi phục đúng ngữ cảnh + tóm tắt việc đang dở.

**Cliffhanger & vòng lặp mở**
- COH-34: Luôn duy trì 2–4 vòng lặp mở ở các chân trời khác nhau.
- COH-35: Cliffhanger cụ thể có hạn; được giải quyết đúng hẹn hoặc trễ thành hệ quả.
- COH-36: Không vòng lặp nào mở quá 30 ngày game không tiến triển mà không bị nhắc/đóng.
- COH-37: Tóm tắt cuối ngày/tuần/phiên nêu tiến độ + vòng lặp mở quan trọng nhất.

**Chống click-nhận-điểm / farm**
- COH-38: Không hành động nào chỉ cho điểm/tiền mà không có chi phí/lựa chọn/ngữ cảnh.
- COH-39: Điểm cộng đúng thang ít + giảm lặp + trần ngày/tuần; UI tối đa 3 thay đổi chính kèm lý do.
- COH-40: Quota 10+20/ngày, cooldown, trần giờ kiếm tiền giữ nguyên khi nhảy thời gian/tua nhanh.
- COH-41: Lặp một hành động 30 lần: hiệu quả giảm rõ, Director kéo sự chú ý sang hệ khác, không farm được.
- COH-42: Bấm đúp/reload/hai tab/revert không nhân đôi, không reroll.

**Tuổi, độ khó, sự kiện lớn**
- COH-43: Sơ sinh/trẻ em có vòng lõi qua người giám hộ/gia đình/trường; không giấy tờ/nghề/18+; beat vẫn đạt mật độ.
- COH-44: Cao tuổi có callback dài hạn từ lựa chọn nhiều năm trước quay lại thành lựa chọn/hệ quả.
- COH-45: Bốn độ khó cùng đạt mật độ beat tối thiểu; khó không đồng nghĩa chờ lâu hơn.
- COH-46: Chuỗi chuẩn bị hôn lễ chạm ≥6 hệ (tiền, quan hệ, gia đình, Shopping, điện thoại/thiệp, tài sản/địa điểm) qua mục tiêu nhiều bước.
- COH-47: Tang lễ/giỗ tự sinh lịch từ biến cố gia đình, có nhịp hồi phục và callback thừa kế/quan hệ.
- COH-48: Tiệc/sinh nhật/tân gia/tốt nghiệp sinh từ trạng thái thật, có ngân sách/khách/dress code/hệ quả quan hệ, không phải nút bấm nhận vui.

### 10.4. Cổng điểm

- Chỉ tuyên bố cohesion/nhịp chơi >8,5 khi đồng thời đạt: idle gap, decisions/minute, jump payload 100/100, callback thật ≥75%, goal coverage ≥95%, cross-system touch đạt ngưỡng, 0 màn hình chết, và ma trận ● không còn ô trống chưa ghi nợ.
- Thiếu một cổng cứng: điểm cohesion tối đa **8,0**. Thiếu log đo thật (chỉ đọc code/catalog): không chấm lại, giữ điểm cũ. Catalog nhiều không bù cho nhịp rời rạc.

## 11. Thứ tự triển khai

**P0 — keo nối tối thiểu:**
1. Hàng đợi sự kiện duy nhất + Director ưu tiên/mustStop/chống lặp/chống đói (mục 4).
2. Mục tiêu ba tầng sinh từ trạng thái + thẻ mục tiêu + tiến độ nhích kèm lý do (mục 2).
3. CTA ngữ cảnh + audit gỡ màn hình chết (mục 3).
4. Khai báo `goalLinks/callbackSeeds/crossEffects` cho mọi nút hành động; gỡ/nối nút cụt (mục 1).
5. Telemetry idle gap/decisions/callback/open loops để đo được (mục 10.1).

**P1 — đan chéo sâu:**
6. Triển khai đủ catalog cạnh E01–E30, lấp ô ● còn trống trong ma trận.
7. Xem trước hàng đợi 3 chuyện sắp tới + chuẩn bị trước sự kiện thành gameplay.
8. Cliffhanger/vòng lặp mở quản lý theo hạn + tóm tắt cuối ngày/tuần/phiên.
9. Chống spam một hệ: Director kéo sự chú ý chéo hệ.

**P2 — tinh chỉnh cảm xúc:**
10. Cung nhịp ngày/tuần, giai đoạn hồi phục sau bước ngoặt, ambient sống động.
11. Timeline nhân-quả bấm xem chuỗi, Life Recap dùng chuỗi nguyên nhân.
12. Cá nhân hóa nhịp theo thói quen người chơi (thích quan hệ/nghề/tiền) mà không phá cân bằng.

## 12. Anti-patterns bị cấm

- Thêm tab/hệ mới không khai báo cạnh nhân-quả với ít nhất 3 hệ cũ.
- Nút "Nhận thưởng/Điểm danh/Tập luyện +5" không chi phí, không lựa chọn, không hệ quả.
- Đồng hồ trôi qua khoảng trống dài rồi mới có sự kiện; bắt người chơi chờ realtime vô nghĩa.
- Toast số không lý do, không bước tiếp theo.
- Mục tiêu dạng khẩu hiệu không đo được tiến độ ("Sống hạnh phúc hơn").
- Cliffhanger chung chung hoặc gieo rồi quên giải quyết.
- Phạt AFK trừ điểm/ép bấm liên tục kiểu clicker.
- Sự kiện random không khớp trạng thái/tuổi/nơi sống chỉ để lấp khoảng trống.
- Callback chỉ nhắc thoại, không đổi lựa chọn/hệ quả.
- Dồn nhiều sự kiện nặng cùng ngày để tạo "kịch tính" rồi để trống nhiều ngày sau.

---

*Tài liệu này là đặc tả nghiệm thu, không phải bằng chứng đã triển khai. Builder cần lái UI thật theo kịch bản mục 10.2, nộp log đo idle gap/decisions/callback/cross-system và audit ma trận liên kết trước khi chấm cohesion >8,5.*
