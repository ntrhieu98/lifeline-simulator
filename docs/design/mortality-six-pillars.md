# Một Đời — Hệ tử vong theo hoàn cảnh và 6 trụ cột cốt truyện

Ngày thiết kế: 21/12/2026  
Phạm vi: nhân vật chính, NPC, realtime, storylet, bệnh/tai nạn/nghề/địa điểm/mặt tối/thiên tai, cảnh báo, phòng ngừa, cấp cứu, di chứng, cáo phó, thừa kế, tiếp tục bằng con cháu, revert/nhánh thời gian, độ khó và mô phỏng seed.  
Trạng thái: tài liệu thiết kế để builder triển khai; không sửa artifact.

> Lưu ý: mọi xác suất trong tài liệu là tham số cân bằng game hư cấu, không phải thống kê y tế, dự báo tuổi thọ hay lời khuyên sức khỏe ngoài đời. Game phải ghi rõ điều này trong phần trợ giúp/cài đặt.

---

## 1. Mục tiêu trải nghiệm

Người chơi phải cảm thấy cái chết trong “Một Đời”:

1. **Có nguyên nhân và hoàn cảnh**, không phải một lần tung xúc xắc vô danh.
2. **Có thể nhìn thấy nguy cơ tích lũy** qua tuổi, bệnh, thói quen, nghề, địa điểm, quan hệ và môi trường.
3. **Có cơ hội phòng ngừa, lựa chọn đánh đổi và cấp cứu**, nhưng không có lựa chọn nào bảo đảm bất tử.
4. **Để lại hệ quả truyện**: ký ức NPC, lời hứa dang dở, gia đình, tài sản, nợ, danh tiếng, căn phòng, ảnh và dòng thời gian.
5. **Khác nhau theo từng đời** vì storylet, NPC, bản sắc và hoàn cảnh va chạm, không chỉ vì seed khác.
6. **Công bằng theo thời gian game**: tăng tốc realtime không làm nhân vật chết nhanh hơn trên cùng một khoảng thời gian game; pause thật sự dừng nguy cơ.

Câu hỏi thiết kế trung tâm không phải “hôm nay có chết không?”, mà là:

> Cuộc sống mà người chơi đã xây đang tạo ra những nguy cơ nào, ai nhận ra chúng, người chơi đánh đổi điều gì để giảm chúng, và nếu biến cố xảy ra thì ai/cái gì còn lại?

---

## 2. Nguyên tắc bất biến

### 2.1. Không chết “từ hư không”

- Mọi ca tử vong phải có `causeChain`: nguyên nhân trực tiếp, yếu tố nền, hoàn cảnh kích hoạt, cảnh báo đã xuất hiện, lựa chọn gần nhất và cơ hội can thiệp.
- Tử vong đột ngột vẫn có thể xảy ra, nhưng phải thuộc một họ nguyên nhân hợp lệ với trạng thái hiện tại: bệnh tim mạch tiềm ẩn, tai nạn, thiên tai, bạo lực, biến chứng bệnh, nghề nguy hiểm, v.v.
- Không dùng một biến cố tử vong hoàn toàn không liên quan để “tăng độ khó”. Ví dụ nhân vật khỏe mạnh ở nhà không tự nhiên chết vì cá mập; nếu đi biển, bơi xa, có cảnh báo dòng chảy xa bờ thì mới mở họ nguy cơ tương ứng.
- Ít nhất 80% ca tử vong ở độ khó Thường phải có một trong các dấu hiệu trước: triệu chứng, cảnh báo môi trường, thói quen nguy cơ, bệnh nền, dự báo thiên tai, xung đột leo thang hoặc lựa chọn rủi ro rõ ràng. Phần còn lại là biến cố hiếm nhưng vẫn có cause chain.

### 2.2. Random có cấu trúc, không random trừng phạt

Random quyết định:

- thời điểm nguy cơ nền bùng phát;
- biến cố nào trong các họ nguy cơ đủ điều kiện xuất hiện;
- mức độ nặng;
- NPC nào có mặt/can thiệp;
- kết quả cấp cứu sau khi đã tính mọi hệ số.

Random **không** được bỏ qua:

- tuổi và giai đoạn đời;
- bệnh/thương tích hiện tại;
- địa điểm, mùa, thời tiết, nghề và hành động;
- trang bị an toàn, bảo hiểm, tiền, khoảng cách bệnh viện;
- quan hệ và khả năng được phát hiện/cứu giúp;
- lựa chọn phòng ngừa trước đó;
- độ khó và cài đặt nội dung.

### 2.3. Khó nhưng có đường sống

- Nguy cơ cao phải đi kèm hành động giảm nguy cơ: khám, điều trị, nghỉ ngơi, đổi việc, trang bị bảo hộ, tránh địa điểm, hòa giải, trả nợ, rời nhóm nguy hiểm, sơ tán, mua bảo hiểm, nhờ NPC hỗ trợ.
- Phòng ngừa tốn tiền/thời gian/cơ hội và có thể gây hệ quả phụ; không có nút “an toàn tuyệt đối”.
- Sau biến cố nặng luôn có một khoảng lặng hồi phục nếu nhân vật sống sót, trừ khi người chơi chủ động lao vào nguy cơ mới.
- Không xếp chồng nhiều biến cố chết người trong cùng một quý chỉ vì nhiều hệ thống cùng kích hoạt.

### 2.4. Tôn trọng nội dung nhạy cảm

- Không mô tả chi tiết máu me, phương pháp tự gây hại, tra tấn hoặc cái chết của trẻ em theo hướng giật gân.
- Cài đặt nội dung có các mức: **Nhẹ / Thường / Kịch tính** cho mức chi tiết cáo phó và biến cố; cài đặt riêng cho tử vong trẻ em, tử vong người thân gần, bệnh nan y, bạo lực và tự gây hại.
- Nếu người chơi tắt một họ nội dung, engine chuyển trọng số sang bệnh/tai nạn/hoàn cảnh khác phù hợp hoặc giảm biến cố, không lách bằng cách đổi tên cùng một cảnh.
- Khủng hoảng sức khỏe tinh thần phải có lựa chọn tìm hỗ trợ, liên hệ người thân/chuyên gia và khoảng lặng; không biến nó thành mini-game hay phần thưởng.
- NPC trẻ em không bao giờ bị đưa vào ngữ cảnh 18+, mặt tối tình dục hoặc nhiệm vụ phạm tội nguy hiểm.

---

## 3. Ánh xạ đúng 6 trụ cột cốt truyện

| Trụ cột | Cách hệ tử vong thể hiện | Dấu hiệu nghiệm thu |
|---|---|---|
| 1. Storylet theo trạng thái | Nguy cơ chỉ mở khi tuổi, bệnh, nghề, địa điểm, tiền, quan hệ, mùa và lịch sử khớp. Story Director chọn họ nguy cơ theo trạng thái, không rút thẻ chết chung. | Cùng một seed nhưng đổi nghề/địa điểm/bệnh sẽ đổi tập storylet đủ điều kiện. |
| 2. NPC có đời sống và ký ức/callback | NPC nhận ra triệu chứng, nhắc khám, cảnh báo, cứu giúp, gây nguy cơ, đau buồn, thừa kế hoặc nhắc lại lời hứa sau khi nhân vật/NPC chết. | Ít nhất một callback sau biến cố nhắc đúng người, việc và thời điểm cũ. |
| 3. Đánh đổi, không đáp án hoàn hảo | Khám/điều trị tốn tiền và thời gian; nghỉ việc giảm nguy cơ nhưng mất thu nhập; sơ tán mất tài sản; hòa giải mất thể diện/tiền; cấp cứu tư nhân nhanh nhưng nợ. | Mỗi quyết định nguy cơ lớn có lợi ích và cái giá rõ. |
| 4. Nhịp vi mô–chu kỳ–bước ngoặt | Vi mô: ho, mệt, đường trơn, tin nhắn nhắc thuốc. Chu kỳ: khám định kỳ, mùa bão, kiểm tra an toàn nghề. Bước ngoặt: chẩn đoán nặng, tai nạn, thiên tai, mất người thân. | Không biến cố lớn liên tục; có foreshadowing và khoảng lặng. |
| 5. Tương phản đời thường ấm áp/kịch tính | Bữa cơm, ảnh gia đình, căn phòng yên bình làm nền; sau biến cố có chăm sóc, thăm hỏi, hồi phục, tưởng niệm. | Sau sống sót/mất mát có cảnh đời thường, không nhảy ngay sang drama mới. |
| 6. Bản sắc tích lũy và môi trường | Thức khuya, hút thuốc, lái ẩu, làm việc quá sức, giữ lời hứa, tập luyện, nhà an toàn/bừa bộn, vật kỷ niệm và danh tiếng đều để lại dấu vết nguy cơ hoặc bảo vệ. | Timeline giải thích được vì sao đời này nguy cơ khác đời khác. |

### 3.1. Ba lớp truyện cho mỗi nguy cơ

Mỗi họ nguy cơ phải có tối thiểu ba lớp:

1. **Dấu hiệu đời thường**: triệu chứng nhẹ, NPC nhận xét, vật dụng hỏng, dự báo thời tiết, lịch khám bị hoãn.
2. **Điểm quyết định**: tiếp tục, phòng ngừa, tìm giúp đỡ, đánh đổi tiền/thời gian/quan hệ.
3. **Hệ quả/callback**: hồi phục, di chứng, thay đổi thói quen, NPC thay đổi thái độ, cáo phó/thừa kế hoặc ký ức nhiều năm sau.

Không phải mọi dấu hiệu đều dẫn tới chết. Phần lớn dấu hiệu phải kết thúc bằng hồi phục, chẩn đoán nhẹ, thay đổi thói quen hoặc một cảnh ấm áp; nếu mọi cơn ho đều là ung thư, game sẽ mất tính đời thường và người chơi sẽ bỏ qua cảnh báo.

---

## 4. Mô hình trạng thái nguy cơ

### 4.1. State machine

```text
Ổn định
  -> Có yếu tố nguy cơ
  -> Có dấu hiệu/cảnh báo
  -> Cần quyết định phòng ngừa
  -> Biến cố cấp tính hoặc bệnh tiến triển
  -> Nguy kịch/cấp cứu
  -> Hồi phục | Di chứng | Tử vong
  -> Khoảng lặng/chăm sóc/tưởng niệm
  -> Ổn định mới với bản sắc đã thay đổi
```

Bệnh mạn tính có vòng riêng:

```text
Chưa phát hiện -> Nghi ngờ -> Đã chẩn đoán -> Kiểm soát tốt/kém
-> Biến chứng -> Nhập viện -> Hồi phục/di chứng/tử vong
```

Xung đột/mặt tối có vòng riêng:

```text
Mâu thuẫn -> Đe dọa/cảnh báo -> Leo thang -> Cơ hội rút lui/hòa giải
-> Bạo lực/truy đuổi/bắt giữ -> Thương tích/tù/tử vong
```

### 4.2. Hồ sơ nguy cơ của một character

Mỗi nhân vật chính và NPC quan trọng có `MortalityProfile`:

- `ageYears`, `lifeStage`, `sexForModel` nếu mô hình game cần, `frailty` 0–100.
- `health`, `energy`, `stress`, `sleepDebt`, `nutrition`, `fitness`.
- Bệnh nền, bệnh đang tiến triển, thương tích, dị ứng, thai kỳ nếu áp dụng.
- Thói quen: hút thuốc, rượu/chất kích thích, vận động, lái xe, thức khuya, tuân thủ thuốc.
- Nghề, ca làm, mức phơi nhiễm, trang bị bảo hộ, đào tạo an toàn.
- Địa điểm sống/làm việc, chất lượng nhà ở, an ninh khu vực, nguy cơ thiên tai, khoảng cách cấp cứu.
- Tiền dự phòng, bảo hiểm y tế/tai nạn/nhân thọ, khả năng nghỉ làm.
- Mạng lưới hỗ trợ: sống cùng ai, NPC gần nhất, tần suất liên lạc, người có thể gọi cấp cứu.
- Lịch sử biến cố, di chứng, lần khám gần nhất, cảnh báo đang mở.
- Trait/bản sắc: liều lĩnh, cẩn trọng, nghiện việc, sợ bệnh viện, thích tốc độ, trách nhiệm gia đình.
- Cài đặt độ khó/nội dung của save.

NPC nền có thể dùng bản rút gọn, nhưng khi NPC trở thành người thân, bạn đời, đồng nghiệp quan trọng, đối thủ hoặc người trong danh bạ thường xuyên tương tác, phải nâng lên hồ sơ đầy đủ và giữ avatar/character nhất quán.

### 4.3. Chỉ số suy yếu `frailty`

`frailty` không thay thế sức khỏe; nó đo khả năng chịu đựng biến cố:

```text
frailty = clamp(
  ageComponent
  + chronicDiseaseBurden
  + injuryBurden
  + sleepDebt * 0.12
  + stress * 0.08
  - fitness * 0.18
  - treatmentControl * 0.15,
  0, 100
)
```

- Trẻ khỏe mạnh thường 0–15.
- Trung niên có bệnh nền kiểm soát kém: 25–50.
- Cao tuổi nhiều bệnh/di chứng: 55–90.
- `frailty` tăng xác suất biến chứng và tử vong khi biến cố xảy ra, đồng thời kéo dài hồi phục.
- Tập luyện, ngủ đủ, điều trị và dinh dưỡng giảm dần; không giảm 30 điểm sau một lần đi gym.

---

## 5. Công thức nguy cơ minh bạch

### 5.1. Nguy cơ nền theo tuổi

Bảng dưới đây là **tham số game** cho độ khó Thường, trước hệ số quốc gia/sức khỏe/hoàn cảnh. `qYear` là xác suất tử vong nền trong một năm nếu không có hệ số khác.

| Tuổi | `qYear` nền | Diễn giải UI |
|---:|---:|---|
| 0 | 0,0040 | Sơ sinh cần chăm sóc; biến cố hiếm nhưng nghiêm trọng |
| 1–4 | 0,00030 | Rất thấp |
| 5–14 | 0,00015 | Rất thấp |
| 15–24 | 0,00070 | Thấp; tai nạn/hành vi chiếm tỷ trọng cao hơn |
| 25–39 | 0,00120 | Thấp |
| 40–54 | 0,00300 | Bắt đầu tăng theo bệnh nền/thói quen |
| 55–64 | 0,00800 | Trung bình |
| 65–74 | 0,01800 | Cao hơn rõ |
| 75–84 | 0,04500 | Cao |
| 85–94 | 0,12000 | Rất cao |
| 95+ | 0,28000 | Cuối đời; tập trung chất lượng sống/di sản |

Không dùng bảng này để tuyên bố tuổi thọ thật của bất kỳ quốc gia nào. Quốc gia/thành phố chỉ tạo hệ số game tương đối qua y tế, an toàn giao thông, thiên tai, ô nhiễm, an ninh và khả năng tiếp cận cấp cứu.

### 5.2. Hazard theo thời gian game

Chuyển xác suất năm thành hazard mỗi ngày:

```text
lambdaBasePerDay = -ln(1 - qYear) / 365.25
lambdaTotalPerDay = lambdaBasePerDay * exp(sum(logModifiers))
pDeathInDays(d) = 1 - exp(-lambdaTotalPerDay * d)
```

Trong đó `logModifiers` là tổng log của các hệ số nhân. Cách này bảo đảm:

- xác suất luôn nằm trong [0, 1];
- chia nhỏ tick realtime không làm đổi tổng xác suất;
- pause không tích lũy nguy cơ;
- tua 16x chỉ rút ngắn thời gian thật, không tăng nguy cơ trên cùng số ngày game;
- nhiều yếu tố nguy cơ cộng dồn có kiểm soát thay vì cộng phần trăm vô hạn.

Hệ số nhân tổng phải được clamp mềm:

```text
relativeRisk = clamp(exp(sum(logModifiers)), 0.15, 12.0)
```

Ở độ khó Sinh tồn có thể nâng trần lên 16, nhưng vẫn phải có cảnh báo và đường giảm nguy cơ. Không để một thói quen đơn lẻ biến nhân vật trẻ khỏe thành gần như chắc chắn chết trong một quý.

### 5.3. Các nhóm hệ số

| Nhóm | Ví dụ hệ số nhân | Ghi chú |
|---|---:|---|
| Quốc gia/thành phố | 0,75–1,60 | Y tế, giao thông, an ninh, ô nhiễm, thiên tai |
| Sức khỏe tổng thể | 0,65–2,20 | Suy ra từ health/frailty, không nhân trùng bệnh cụ thể quá mức |
| Bệnh nền kiểm soát tốt | 1,05–1,40 | Vẫn cần theo dõi |
| Bệnh nền kiểm soát kém | 1,50–3,50 | Tùy bệnh/giai đoạn |
| Hút thuốc/rượu/chất kích thích | 1,10–2,50 | Tích lũy theo thời gian, giảm dần khi cai |
| Ngủ kém/burnout kéo dài | 1,05–1,60 | Chủ yếu tăng tai nạn/biến chứng |
| Thể lực/dinh dưỡng tốt | 0,75–0,95 | Không triệt tiêu tuổi/bệnh nặng |
| Nghề văn phòng an toàn | 0,90–1,05 | Áp lực tâm lý xử lý riêng |
| Nghề lao động/xây dựng/giao hàng | 1,20–2,20 | Giảm mạnh bằng đào tạo/bảo hộ |
| Nghề cực nguy hiểm/mặt tối | 1,80–5,00 | Kèm họ biến cố riêng |
| Sống một mình, ít liên lạc | 1,05–1,35 | Chủ yếu làm chậm phát hiện/cấp cứu |
| Có người chăm sóc/mạng lưới tốt | 0,80–0,95 | Không giảm mọi nguyên nhân như nhau |
| Bảo hiểm/tiếp cận y tế tốt | 0,75–0,95 | Tác động mạnh hơn ở cấp cứu/điều trị |
| Độ khó | xem mục 12 | Không thay đổi khóa tuổi/nội dung |

Để tránh nhân trùng:

- `health` tổng thể chỉ đóng góp một phần; bệnh cụ thể đóng góp phần còn lại.
- Nghề nguy hiểm tăng họ tai nạn nghề, không đồng thời nhân toàn bộ bệnh tuổi già nếu không có phơi nhiễm liên quan.
- Địa điểm thiên tai chỉ tăng trong mùa/khung cảnh báo hoặc khi đang ở vùng ảnh hưởng.
- Mặt tối tăng bạo lực/truy đuổi/tù, không làm tăng ung thư.

### 5.4. Nguy cơ cạnh tranh theo nguyên nhân

Mỗi họ nguyên nhân có hazard riêng:

```text
lambdaCause[i] = lambdaBasePerDay * causeShare[i] * causeModifier[i]
lambdaTotal = sum(lambdaCause[i]) + lambdaAcuteContext
pAnyDeath(d) = 1 - exp(-lambdaTotal * d)
pCauseGivenDeath[i] = lambdaCause[i] / lambdaTotal
```

`causeShare` thay đổi theo tuổi và hoàn cảnh. Ví dụ:

- 15–24: tai nạn giao thông, đuối nước, bạo lực/xung đột, bệnh cấp tính chiếm tỷ trọng cao hơn bệnh mạn tính.
- 40–64: tim mạch, chuyển hóa, ung thư, gan/thận, tai nạn nghề/giao thông.
- 75+: bệnh mạn tính, nhiễm trùng, té ngã, suy yếu, biến chứng sau nhập viện.
- Đang ở biển: đuối nước/dòng chảy xa bờ được cộng hazard cấp tính riêng.
- Đang làm mặt tối: bạo lực/truy đuổi được cộng hazard cấp tính riêng.

Khi một biến cố cấp tính đã được Story Director mở thành cảnh chơi được, không tung thêm một lần chết nền độc lập trong cùng cảnh. Kết quả cảnh quyết định thương tích/cấp cứu/tử vong; hazard nền của khoảng thời gian đó được coi là đã tích hợp vào cảnh.

### 5.5. Biến cố cấp tính theo hành động

Tai nạn và biến cố theo hành động dùng hai bước:

```text
pIncident = 1 - exp(-incidentRatePerExposure * exposureCount * incidentModifier)
pDeathGivenIncident = logistic(
  baseLogit
  + severity
  + frailtyEffect
  - protectionEffect
  - rescueEffect
)
pDeath = pIncident * pDeathGivenIncident
```

Ví dụ tham số game cho một chuyến xe máy:

- `incidentRatePerTrip = 0,00008`
- mưa lớn ×2,0; mệt/thiếu ngủ ×1,7 → `pIncident ≈ 0,000272`
- tử vong nếu tai nạn: nền 4%; không mũ bảo hiểm làm tăng mạnh, tốc độ cao tăng, cấp cứu gần giảm.
- Nếu `pDeathGivenIncident = 8,8%`, xác suất chết một chuyến khoảng `0,00239%`; 100 chuyến tương tự khoảng `0,239%`.

UI không cần hiện mọi số thập phân trong chơi thường. UI hiện dải nguy cơ và yếu tố chính; màn hình chi tiết/debug hiện công thức, hệ số và xác suất theo ngày/quý/năm.

### 5.6. Cấp cứu và sống sót

Khi biến cố nặng xảy ra:

```text
survivalLogit =
  2.4
  - severityScore * 0.055
  - frailty * 0.018
  - delayMinutes * 0.012
  + firstAid * 0.55
  + nearbyHelp * 0.45
  + hospitalQuality * 0.70
  + insuranceAccess * 0.25
  - difficultyPenalty

pSurvive = 1 / (1 + exp(-survivalLogit))
```

Quy tắc:

- `severityScore` 0–100 do biến cố và lựa chọn trước đó quyết định.
- Người chơi có thể chọn gọi cấp cứu, nhờ NPC, tự lái, chờ xem, dùng bệnh viện gần/xa; mỗi lựa chọn đổi thời gian, tiền, nguy cơ cho người khác và kết quả.
- NPC có kỹ năng sơ cứu/y tế tạo khác biệt thật và được ghi vào ký ức.
- Sống sót không đồng nghĩa hồi phục hoàn toàn: có thể có di chứng, nợ viện phí, mất việc, thay đổi quan hệ hoặc trait mới.
- Không cho người chơi reload/revert để reroll cùng một kết quả mà không tạo nhánh; xem mục 11.

### 5.7. Ví dụ tính minh bạch

Nhân vật 35 tuổi, `qYear = 0,0012`:

- hút thuốc lâu năm ×1,6
- tăng huyết áp kiểm soát kém ×1,8
- stress/thiếu ngủ ×1,2
- tiếp cận y tế tốt ×0,85
- hệ số tổng `RR = 2,938`

```text
lambdaBase/day = -ln(1 - 0,0012) / 365,25 ≈ 0,000003287
lambdaTotal/day ≈ 0,00000966
pDeath(90 ngày) = 1 - exp(-0,00000966 * 90) ≈ 0,0869%
pDeath(1 năm) ≈ 0,352%
```

UI nên nói: “Nguy cơ nền năm nay cao hơn khoảng 2,9 lần người cùng tuổi trong mô hình game. Yếu tố chính: huyết áp chưa kiểm soát, hút thuốc, thiếu ngủ. Khám và điều trị có thể giảm đáng kể.” Không nói “bạn có 0,352% chết” như một dự báo y tế thật.

---

## 6. Họ nguyên nhân và hoàn cảnh

### 6.1. Tuổi và suy yếu

- Sơ sinh/trẻ nhỏ: bệnh nhiễm trùng, tai nạn trong nhà, chăm sóc không đủ, biến chứng bẩm sinh; người chơi điều khiển qua quyết định của gia đình/người giám hộ, không phạt trẻ vì lựa chọn của trẻ.
- Thiếu niên/thanh niên: giao thông, thể thao mạo hiểm, đuối nước, xung đột, chất kích thích, khủng hoảng tinh thần.
- Trung niên: bệnh mạn tính, burnout, tai nạn nghề/giao thông, biến chứng do hoãn khám.
- Cao tuổi: té ngã, nhiễm trùng, bệnh mạn tính, suy yếu, biến chứng phẫu thuật/nhập viện, cô đơn/chậm phát hiện.
- Tuổi rất cao: cái chết có thể đến trong giấc ngủ hoặc sau một ngày đời thường; tập trung vào di sản, lời chào, gia đình và cảm giác trọn vẹn, không biến mọi ngày thành cảnh cấp cứu.

### 6.2. Bệnh và sức khỏe

Hệ bệnh phải có giai đoạn, không nhảy từ khỏe mạnh sang chết:

1. Yếu tố nguy cơ.
2. Triệu chứng mơ hồ.
3. Khám/xét nghiệm.
4. Chẩn đoán.
5. Điều trị và tuân thủ.
6. Kiểm soát, tái phát hoặc biến chứng.
7. Nhập viện/cấp cứu.
8. Hồi phục, di chứng hoặc tử vong.

Nhóm bệnh game:

- tim mạch/huyết áp/đột quỵ;
- chuyển hóa/tiểu đường;
- hô hấp;
- gan/thận;
- ung thư;
- nhiễm trùng/dịch bệnh;
- thần kinh/sa sút trí tuệ;
- sức khỏe tinh thần;
- thai kỳ/sinh nở và hậu sản;
- dị ứng/sốc phản vệ;
- bệnh nghề nghiệp/phơi nhiễm;
- biến chứng thuốc/phẫu thuật.

Mỗi bệnh có:

- điều kiện mở theo tuổi/gene/thói quen/nghề/môi trường;
- triệu chứng sớm và triệu chứng báo động;
- chi phí/thời gian khám và điều trị;
- tác dụng phụ;
- khả năng kiểm soát;
- biến chứng;
- NPC bác sĩ/y tá/người chăm sóc;
- ảnh hưởng KPI, quan hệ, tiền, bảo hiểm;
- callback khi người thân từng mắc bệnh tương tự.

### 6.3. Tai nạn đời thường và giao thông

- Đi bộ, xe đạp, xe máy, ô tô, tàu, máy bay, thuyền.
- Ngã cầu thang, điện, cháy nhà, ngộ độc thực phẩm/khí, vật rơi, sửa nhà.
- Bơi, leo núi, thể thao, gym quá sức, đua xe/đua ngựa.
- Yếu tố: thời tiết, giờ, mệt, rượu, tốc độ, bảo hộ, bảo dưỡng phương tiện, kỹ năng, địa hình, người đi cùng.
- Cảnh báo: đèn phanh hỏng, lốp mòn, dự báo mưa, NPC nhắc đội mũ, cơ thể đau bất thường.
- Lựa chọn: hoãn chuyến, đổi phương tiện, sửa xe, nghỉ ngơi, thuê tài xế, bỏ cuộc thi; đánh đổi tiền/thời gian/cơ hội/danh tiếng.

### 6.4. Nghề nghiệp

- Văn phòng: burnout, bệnh chuyển hóa, tai nạn đi lại, khủng hoảng tinh thần; nguy cơ trực tiếp thấp.
- Shipper/tài xế: giao thông, mệt, thời tiết, cướp giật, áp lực KPI.
- Xây dựng/khai khoáng/công nghiệp: ngã cao, máy móc, điện, bụi/hóa chất, cháy nổ.
- Y tế/cứu hộ/lính cứu hỏa: phơi nhiễm, kiệt sức, biến cố hiện trường.
- Diễn viên/ca sĩ/vận động viên: quay cảnh nguy hiểm, lưu diễn, chấn thương, áp lực danh tiếng/chất kích thích.
- Freelance/creator/doanh nghiệp: burnout, nợ, khủng hoảng tinh thần, đe dọa/stalker.
- Nông nghiệp/ngư nghiệp: máy móc, thời tiết, biển, hóa chất, động vật.
- Mặt tối: bạo lực, truy đuổi, trả thù, tù, bệnh không được điều trị.

KPI cao không tự động gây chết; nó tạo thiếu ngủ, bỏ khám, lái nhanh, dùng chất kích thích hoặc chấp nhận nhiệm vụ nguy hiểm. Người chơi phải thấy chuỗi nguyên nhân.

### 6.5. Địa điểm và thiên tai

- Bão, lũ, động đất, sóng thần, cháy rừng, nắng nóng, rét đậm, lở đất, dịch bệnh khu vực.
- Nguy cơ theo tọa độ/thành phố, mùa, nhà ở, tầng lầu, khả năng sơ tán, cảnh báo chính quyền/NPC, tiền, phương tiện, người phụ thuộc.
- Foreshadowing: dự báo nhiều ngày, mưa kéo dài, nứt tường, khói, mất điện, NPC hàng xóm chuẩn bị.
- Lựa chọn: sơ tán sớm, ở lại giữ nhà, giúp hàng xóm, quay lại lấy giấy tờ/tài sản, trú tại nhà người thân.
- Sau thiên tai: mất nhà, thương tích, bệnh do nước bẩn, mất giấy tờ, bảo hiểm, cộng đồng hỗ trợ, di cư.
- Không dùng thiên tai như nút xóa save; phần lớn người chơi phải có cơ hội sơ tán nếu chú ý cảnh báo.

### 6.6. Bạo lực, mặt tối và tù

- Xung đột gia đình/quan hệ, cướp, stalker, băng nhóm, trả thù, truy đuổi cảnh sát, bạo lực trong tù.
- Nguy cơ tăng theo nợ, danh tiếng xấu, lãnh thổ, nhiệm vụ, vũ khí, chất kích thích, phản bội, lời đe dọa đã bỏ qua.
- Luôn có điểm rút lui: trả nợ, hòa giải, báo cảnh sát, rời thành phố, bỏ nghề, vào chương trình bảo vệ, cải tạo.
- Tù không phải vùng chết ngẫu nhiên thuần túy: sức khỏe, tuổi, bạo lực, chăm sóc y tế, quan hệ trong tù, nhiệm vụ cải tạo và thời gian thụ án cùng tác động.
- Tử vong do bạo lực phải có chuỗi leo thang hoặc hoàn cảnh địa điểm/thời gian rõ; không để NPC vô danh giết nhân vật chỉ vì đi cafe bình thường, trừ biến cố cực hiếm có cảnh báo khu vực/thời gian.

### 6.7. Quan hệ và gia đình

- Người thân có thể phát hiện triệu chứng, ép đi khám, chăm sóc, gọi cấp cứu hoặc vô tình tạo nguy cơ qua xung đột/lái xe/chất kích thích.
- Thai kỳ, chăm con nhỏ, chăm cha mẹ già làm tăng mệt/thiếu ngủ nhưng cũng tăng mạng lưới hỗ trợ.
- Ngoại tình/threesome/quan hệ mở không tự gây chết; nguy cơ chỉ đến từ ghen tuông bạo lực, bệnh lây truyền, scandal, stalker hoặc lựa chọn không an toàn, và phải có cảnh báo/ranh giới.
- Mất người thân có thể gây khủng hoảng sức khỏe, bỏ thuốc, tai nạn do mất tập trung; đồng thời mở hỗ trợ gia đình/cộng đồng.

---

## 7. Cảnh báo, phòng ngừa và UI nguy cơ

### 7.1. Bảng rủi ro đời sống

Profile/Điện thoại có mục **Sức khỏe & An toàn** gồm 6 tín hiệu:

1. Bệnh/triệu chứng.
2. Mệt/burnout/thiếu ngủ.
3. Nghề/di chuyển.
4. Nhà ở/môi trường/thiên tai.
5. Xung đột/mặt tối/pháp lý.
6. Hỗ trợ/cấp cứu/bảo hiểm.

Mỗi tín hiệu có mức **Thấp / Cần chú ý / Cao / Nguy cấp**, nguyên nhân chính, xu hướng 30/90 ngày và hành động giảm nguy cơ. Không hiện một thanh “xác suất chết” duy nhất gây ám ảnh; chi tiết số nằm trong trang phân tích.

### 7.2. Foreshadowing bắt buộc

Story Director phải thả 2–3 tín hiệu trước biến cố lớn khi hoàn cảnh cho phép:

- cơ thể: đau, khó thở, sốt, sụt cân, mệt bất thường;
- môi trường: dự báo bão, đường trơn, mùi khét, thiết bị hỏng;
- NPC: “Dạo này trông bạn xanh quá”, “Đừng lái đêm nay”, “Khu đó đang căng”;
- hệ thống: lịch khám quá hạn, bảo hiểm sắp hết, KPI quá tải, nợ đến hạn;
- môi trường sống: thuốc hết, nhà bừa, ảnh gia đình, giường chưa dọn, xe chưa bảo dưỡng.

Tín hiệu có thể là báo động giả. Người chơi đi khám và nhận kết quả nhẹ vẫn nhận giá trị: yên tâm, quan hệ tốt hơn, phát hiện yếu tố nguy cơ khác hoặc một cảnh đời thường.

### 7.3. Hành động phòng ngừa

| Nguy cơ | Phòng ngừa | Đánh đổi |
|---|---|---|
| Bệnh mạn tính | Khám định kỳ, thuốc, ăn/ngủ/vận động | Tiền, thời gian, tác dụng phụ |
| Tai nạn giao thông | Bảo dưỡng, mũ/dây an toàn, nghỉ, đổi phương tiện | Chậm, tốn tiền, lỡ KPI |
| Nghề nguy hiểm | Đào tạo, bảo hộ, từ chối nhiệm vụ, đổi ca/việc | Thu nhập, thăng chức, quan hệ sếp |
| Thiên tai | Sơ tán, gia cố nhà, bảo hiểm, dự trữ | Mất tài sản/thời gian, xa gia đình |
| Mặt tối | Rút lui, hòa giải, trả nợ, báo cảnh sát, chuyển nơi sống | Tiền, danh tiếng, nguy cơ trả thù |
| Burnout/khủng hoảng | Nghỉ, trị liệu, giảm KPI, nhờ người thân | Thu nhập, tiến độ, kỳ vọng gia đình |
| Sống một mình | Liên lạc định kỳ, hàng xóm, thiết bị cảnh báo, người chăm sóc | Riêng tư, tiền, phụ thuộc |

### 7.4. Khi biến cố xảy ra

- Realtime tự pause ở quyết định cấp cứu quan trọng.
- Hiển thị rõ: chuyện gì đang xảy ra, ai đang ở đó, thời gian đã trôi, lựa chọn khả dụng và rủi ro đã biết.
- Không bắt người chơi bấm nhanh theo thời gian thật; áp lực nằm trong thời gian game và lựa chọn.
- Sau biến cố, timeline ghi cause chain và các yếu tố đã cứu/làm nặng tình hình.
- Nếu nhân vật chết, không hiện màn hình “Game Over” khô khan ngay lập tức; chuyển sang chuỗi cáo phó/di sản ở mục 10.

---

## 8. Storylet tử vong và gần tử vong

### 8.1. Schema bổ sung

Mỗi storylet nguy cơ có metadata:

```yaml
id: mort-cardiac-warning-01
family: cardiovascular
tier: micro | cycle | turning_point | crisis | aftermath
conditions:
  age_min: 35
  any: [hypertension_uncontrolled, smoking_long_term, family_history]
  location: [home, work, cafe]
warning_level: 1
cooldown_days: 180
once: false
foreshadowing:
  - npc_notice_pale
  - missed_medication
choices:
  - id: go_to_clinic
    effects: [money_down, time_down, risk_down, relationship_up]
  - id: finish_kpi_first
    effects: [kpi_up, stress_up, risk_up]
delayed_consequences:
  - after_days: [7, 45]
    unlock: mort-cardiac-crisis-01
npc_roles: [spouse, coworker, doctor]
stage:
  camera: closeup
  lighting: warm_to_cold
  expression: anxious
  animation: clutch_chest_sit
mortality:
  hazard_family: cardiovascular
  severity_range: [35, 85]
  preventable: true
  emergency_possible: true
```

### 8.2. Nhịp Story Director

- **Vi mô**: triệu chứng nhẹ, NPC nhắc, thời tiết, thiết bị hỏng, lịch khám.
- **Chu kỳ**: khám định kỳ, mùa bão, kiểm tra an toàn, đánh giá KPI, ngày giỗ, bảo hiểm hết hạn.
- **Bước ngoặt**: chẩn đoán nặng, tai nạn, thiên tai, xung đột bạo lực, mất người thân.
- **Khoảng lặng**: hồi phục, chăm sóc, bữa cơm gia đình, tưởng niệm, thay đổi thói quen.
- Trần biến cố nguy kịch: mặc định tối đa 1 biến cố nguy kịch trong 90 ngày game ở Thường, trừ khi người chơi chủ động lặp lại hành vi cực nguy hiểm hoặc đang trong chiến tranh/thiên tai kéo dài.
- Sau tử vong NPC gần, không kích hoạt ngay một biến cố chết người khác cho nhân vật chính trong cùng quý nếu không có nguyên nhân trực tiếp.

### 8.3. Mẫu chuỗi storylet

#### Chuỗi A — Hoãn khám vì KPI

1. Vi mô: đồng nghiệp nhận xét nhân vật hay mệt; thuốc huyết áp sắp hết.
2. Chu kỳ: lịch khám trùng deadline thăng chức.
3. Đánh đổi: đi khám mất KPI; uống thuốc đều tốn tiền; giấu gia đình để tránh lo.
4. Callback: bạn đời tìm thấy toa thuốc chưa mua.
5. Bước ngoặt: đau ngực khi tăng ca; đồng nghiệp gọi cấp cứu hoặc nhân vật tự lái.
6. Kết quả: hồi phục và đổi lối sống, di chứng, mất cơ hội thăng chức hoặc tử vong.
7. Môi trường: hộp thuốc và lịch khám xuất hiện trên bàn; ảnh gia đình trong phòng bệnh.

#### Chuỗi B — Shipper mùa mưa

1. Vi mô: lốp mòn, mưa lớn, KPI đơn hàng tăng.
2. NPC: bạn cùng phòng nhắc nghỉ; khách hàng thúc giao nhanh.
3. Đánh đổi: nhận đơn xa để trả nợ hoặc hủy đơn giữ an toàn.
4. Biến cố: đường ngập, xe trượt; mũ bảo hiểm và tốc độ quyết định mức nặng.
5. Cấp cứu: người đi đường/NPC quen nhận ra và gọi giúp.
6. Sau đó: bảo hiểm, nợ viện phí, đổi nghề, trait cẩn trọng hoặc di chứng.

#### Chuỗi C — Người thân già và lời hứa

1. Đời thường: ông/bà kể chuyện, nhờ sửa mái nhà, hẹn về quê.
2. Dấu hiệu: quên thuốc, ngã nhẹ, ăn ít.
3. Đánh đổi: thuê người chăm sóc, chuyển về sống cùng, vẫn đi làm xa.
4. Callback: NPC nhắc lời hứa cũ; gia đình tranh luận trách nhiệm.
5. Biến cố: nhập viện; nhân vật chọn về ngay hay hoàn thành dự án.
6. Kết quả: hồi phục, di chứng, tử vong thanh thản hoặc đột ngột.
7. Di sản: thư, vật kỷ niệm, thừa kế, giỗ, căn phòng thay đổi.

#### Chuỗi D — Mặt tối và đường rút lui

1. Vi mô: tin nhắn đe dọa, nợ tăng, đồng bọn đổi thái độ.
2. Cảnh báo: NPC cũ khuyên rời đi; cảnh sát xuất hiện gần khu vực.
3. Đánh đổi: trả nợ, phản bội nhóm, báo cảnh sát, bỏ trốn, tiếp tục nhiệm vụ lớn.
4. Bước ngoặt: truy đuổi/đối đầu/tù.
5. Kết quả: thương tích, án tù, bảo vệ nhân chứng, tử vong hoặc tái hòa nhập.
6. Callback: gia đình biết sự thật qua cáo phó, thư hoặc điều tra.

#### Chuỗi E — Thiên tai và căn nhà

1. Dự báo bão/lũ; hàng xóm gia cố nhà.
2. Nhân vật chọn sơ tán, ở lại, giúp người già, quay lại lấy giấy tờ.
3. Mất điện, nước dâng, NPC mất liên lạc.
4. Cứu hộ, trú ẩn, bệnh sau lũ.
5. Nhà hư hỏng, ảnh/vật kỷ niệm còn hoặc mất, bảo hiểm, di cư.
6. Nhiều năm sau, mốc nước lũ trên tường trở thành dấu vết bản sắc.

---

## 9. NPC tử vong

### 9.1. Cùng engine, độ chi tiết theo vai trò

- NPC quan trọng dùng cùng `MortalityProfile`, bệnh, nghề, địa điểm, quan hệ và lịch trình như nhân vật chính.
- NPC nền dùng hazard rút gọn theo tuổi/nghề/thành phố, nhưng khi chết phải sinh cause chain hợp lý và thông báo qua kênh phù hợp: gia đình, đồng nghiệp, mạng xã hội, báo địa phương.
- NPC không chết chỉ để tạo drama nếu họ đang là trung tâm của một chuỗi chưa có foreshadowing; Story Director phải chuẩn bị dấu hiệu hoặc hoàn cảnh.
- NPC có thể chết khi người chơi không có mặt. Người chơi nhận tin qua điện thoại/gia đình/công ty, có lựa chọn về dự tang lễ, gửi hoa, hỗ trợ gia đình, điều tra nếu bất thường hoặc bỏ qua và chịu hệ quả quan hệ/danh tiếng.

### 9.2. Hệ quả NPC chết

- Quan hệ chuyển thành `deceased`, giữ avatar, hồ sơ, chat cũ, ảnh, ký ức và ngày mất; không xóa khỏi danh bạ/gia phả.
- Bạn đời/con cái/cha mẹ/đồng nghiệp phản ứng theo tính cách và ký ức.
- Công ty có vị trí trống, người thay thế, KPI/dự án bị ảnh hưởng.
- Gia đình có tang lễ, giỗ, thừa kế, tranh chấp, người giám hộ mới.
- NPC từng hứa/ nợ/ giữ bí mật tạo callback: thư, di chúc, món đồ, khoản nợ, sự thật được tiết lộ.
- Nếu NPC là người yêu cũ/ex, phản ứng phụ thuộc lịch sử và trạng thái quan hệ hiện tại, không mặc định đau buồn như bạn đời.

### 9.3. Tránh “NPC chết hàng loạt”

- Giới hạn biến cố tử vong NPC gần theo quý, trừ thiên tai/dịch bệnh/chiến tranh có cảnh báo.
- Tuổi thọ NPC phải phân tán; không để cả thế hệ cùng chết một năm chỉ vì cùng cohort.
- Khi mô phỏng thời gian dài/tua nhanh, xử lý NPC theo thứ tự thời gian và dừng ở tin quan trọng thay vì dồn 20 cáo phó.
- NPC trẻ khỏe chết đột ngột phải hiếm và có cause chain; không dùng làm cách xóa nhân vật thừa.

---

## 10. Khi nhân vật chính tử vong

### 10.1. Chuỗi kết thúc một đời

1. **Khoảnh khắc cuối/cấp cứu**: lựa chọn cuối nếu còn ý thức, người có mặt, lời nhắn.
2. **Xác nhận và thông báo**: gia đình/NPC nhận tin theo quan hệ và khoảng cách.
3. **Cáo phó**: tuổi, nơi sống, nghề, gia đình, thành tựu, nguyên nhân ở mức chi tiết người chơi cho phép, ảnh/avatar và mốc đời nổi bật.
4. **Tang lễ/tưởng niệm**: quy mô theo tiền, danh tiếng, tôn giáo/văn hóa, quan hệ; NPC phát biểu dựa trên ký ức thật.
5. **Di chúc/thừa kế**: tài sản, nợ, nhà, xe, doanh nghiệp, tài khoản creator, vật kỷ niệm, quyền giám hộ con, tranh chấp.
6. **Life Recap cuối đời**: timeline, chương đời, biểu đồ, ảnh snapshot, quan hệ quan trọng, quyết định bước ngoặt, điều dang dở.
7. **Lựa chọn tiếp tục**: chơi bằng con/cháu/người thừa kế, xem lại đời, revert tạo nhánh, bắt đầu đời mới.

### 10.2. Thừa kế và nợ

- Di chúc có thể lập/cập nhật khi trưởng thành; không có di chúc thì chia theo luật game của quốc gia/nơi sống và quan hệ gia đình.
- Tài sản gồm tiền, nhà, xe, inventory, cổ phiếu, doanh nghiệp, bản quyền/nội dung creator, vật gia truyền.
- Nợ, thuế, viện phí, phí tang lễ, tranh chấp và nghĩa vụ cấp dưỡng được trừ/xử lý minh bạch.
- Người thừa kế có thể từ chối tài sản kèm nợ, bán nhà, giữ vật kỷ niệm, tiếp quản doanh nghiệp hoặc đóng cửa.
- NPC có thể tranh chấp nếu bị bỏ rơi, từng được hứa, chăm sóc cuối đời hoặc có quan hệ phức tạp.
- Bảo hiểm nhân thọ chi trả theo điều khoản; gian lận bảo hiểm là nhánh mặt tối riêng, không tự động thành công.

### 10.3. Tiếp tục bằng con cháu

- Nhân vật kế tiếp giữ gene, gia phả, nhà/môi trường, danh tiếng gia đình, một phần ký ức được kể lại và vật kỷ niệm.
- Không sao chép toàn bộ kỹ năng/tiền/quan hệ của người đã mất; người kế tiếp có đời sống, tính cách và nguy cơ riêng.
- NPC còn sống nhớ người đã mất và đối xử với con cháu dựa trên ký ức.
- Timeline thế hệ nối tiếp, có điểm phân kỳ nếu revert.
- Nếu không có con/cháu phù hợp, cho chọn người thân/người thừa kế khác hoặc kết thúc dòng họ và bắt đầu đời mới.

### 10.4. Revert sau tử vong

- Trước biến cố nguy kịch, hệ thống tạo checkpoint tự động nhưng không thông báo kiểu “sắp chết” làm lộ kết quả.
- Sau chết, người chơi có thể:
  - chấp nhận kết thúc và tiếp tục con cháu;
  - revert về checkpoint trước biến cố để tạo nhánh mới;
  - revert xa hơn theo năm;
  - xem nhánh đã chết như một dòng thời gian hoàn chỉnh.
- Nhánh mới ghi dấu “đã dùng quay lại thời gian”; thành tích Sinh tồn có thể tách hạng nhưng không khóa tính năng.
- Seed nhánh mới suy ra từ seed gốc + checkpoint + lựa chọn khác đầu tiên. Nếu lặp lại y hệt mọi lựa chọn và thời điểm, kết quả có thể lặp lại; đổi hành động phòng ngừa mới đổi nguy cơ thật.
- Không cho revert chỉ để reroll cấp cứu vô hạn trong cùng một nhánh mà không tạo nhánh/ghi dấu.

---

## 11. Realtime, tick và seed

### 11.1. Tích hợp hazard theo thời gian game

- Engine tích lũy `elapsedGameDays` từ đồng hồ realtime và tốc độ đã chọn.
- Mỗi tick tính hazard theo khoảng thời gian game đã trôi, không theo số frame hay số giây thật.
- Tốc độ mặc định 1x = 1 giây thật = 2 phút game; 0.25x/0.5x/2x/4x/16x chỉ đổi tốc độ trải nghiệm.
- Pause, mở storylet quan trọng, phỏng vấn, cấp cứu và modal quyết định làm dừng tích lũy nguy cơ.
- Khi tab mất focus hoặc quay lại sau lâu, giới hạn bước nhảy và tóm tắt; không mô phỏng âm thầm nhiều tháng rồi báo nhân vật đã chết.
- Sống tiếp +1 Quý xử lý theo thứ tự: cảnh báo, quyết định, biến cố, cấp cứu, khoảng lặng; dừng ở mốc nguy kịch thay vì chạy hết quý.

### 11.2. Seed stream

Tách seed độc lập:

- `mortalityBaseSeed`: nguy cơ nền/tuổi thọ tiềm ẩn.
- `acuteEventSeed`: thời điểm/loại biến cố.
- `severitySeed`: mức nặng.
- `rescueSeed`: kết quả cấp cứu.
- `npcMortalitySeed`: NPC.
- `storyDirectorSeed`: chọn storylet/callback.

Mỗi stream khóa theo `saveId + branchId + characterId + eventFamily + timeBucket`. Reload không đổi kết quả nếu trạng thái và lựa chọn không đổi. Revert tạo branch mới; hành động khác tạo đường nguy cơ khác.

### 11.3. Chống reroll và farm

- Không cho lưu/load lặp lại để đổi kết quả cấp cứu trong cùng nhánh.
- Lặp lại hành vi nguy hiểm làm tăng phơi nhiễm thật; không có “miễn nhiễm” sau vài lần sống sót.
- Sống sót sau biến cố có thể để lại di chứng/trait thận trọng hoặc liều lĩnh hơn tùy lựa chọn.
- Bảo hiểm không biến tử vong thành máy in tiền cho người thừa kế: phí, điều khoản, điều tra, thuế, nợ và giới hạn chi trả.
- Cố ý gây nguy cơ cho NPC để thừa kế tạo dấu vết pháp lý/quan hệ và rủi ro điều tra; không thưởng trực tiếp.

---

## 12. Cân bằng theo độ khó

| Hệ số | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Hazard nền tuổi/bệnh | 0,70 | 1,00 | 1,30 | 1,65 |
| Biến cố cấp tính do hoàn cảnh | 0,75 | 1,00 | 1,35 | 1,80 |
| Mức nặng khi biến cố | 0,85 | 1,00 | 1,12 | 1,25 |
| Hiệu quả cảnh báo sớm | 1,25 | 1,00 | 0,90 | 0,80 |
| Hiệu quả phòng ngừa | 1,20 | 1,00 | 0,92 | 0,85 |
| Cấp cứu sống sót | +0,35 logit | 0 | -0,25 logit | -0,50 logit |
| Chi phí y tế/bảo hiểm | 0,80 | 1,00 | 1,20 | 1,40 |
| Trần biến cố nguy kịch/quý | 1 | 1 | 1–2 nếu tự gây nguy cơ | 1–2 nếu tự gây nguy cơ |
| Revert sau chết | Không giới hạn | Không giới hạn, ghi nhánh | Ghi dấu thành tích | Ghi dấu, tách hạng Sinh tồn |

Nguyên tắc:

- Độ khó tăng nguy cơ và chi phí, không xóa cảnh báo hoặc khóa đường phòng ngừa.
- Sinh tồn vẫn phải có đời sống đời thường và cơ hội sống thọ nếu chơi cẩn trọng.
- Dễ không bất tử: tuổi già, bệnh nặng và hành vi cực nguy hiểm vẫn có thể gây chết.
- Đổi độ khó giữa đời phải ghi vào timeline; không áp dụng hồi tố cho biến cố đã qua.

---

## 13. Mô phỏng seed và mục tiêu cân bằng

### 13.1. Chính sách người chơi mẫu

Mô phỏng tối thiểu 5 chính sách:

1. **Cẩn trọng**: khám định kỳ, ngủ đủ, bảo hộ, tránh mặt tối, sơ tán sớm.
2. **Trung bình**: thỉnh thoảng hoãn khám, làm việc bình thường, ít hành vi nguy hiểm.
3. **Tham vọng/burnout**: KPI cao, tăng ca, hoãn chăm sóc, đầu tư/doanh nghiệp áp lực.
4. **Liều lĩnh**: tốc độ, thể thao mạo hiểm, chất kích thích, casino/đua xe, bỏ qua cảnh báo.
5. **Mặt tối**: nghề phạm pháp, nợ, xung đột, tù, rút lui muộn hoặc không rút lui.

Mỗi chính sách chạy ở 4 độ khó, nhiều quốc gia/thành phố, gia cảnh, nghề và giới tính/tuổi bắt đầu. Tối thiểu:

- kiểm tra nhanh: 200 seed/độ khó/chính sách;
- cân bằng chính: 1.000 seed/độ khó/chính sách;
- kiểm tra đuôi phân phối: 5.000 seed cho Thường và Sinh tồn nếu hiệu năng cho phép.

### 13.2. Chỉ số báo cáo

- Tuổi thọ trung vị, phân vị 10/25/75/90.
- Tỷ lệ chết trước 18, 40, 65, 80 tuổi.
- Phân phối nguyên nhân theo tuổi/nghề/địa điểm/độ khó.
- Tỷ lệ ca chết có cảnh báo trước; thời gian cảnh báo trung vị.
- Tỷ lệ biến cố nguy kịch sống sót, di chứng, hồi phục hoàn toàn.
- Tỷ lệ chết có thể phòng ngừa theo mô hình counterfactual: nếu thực hiện hành động phòng ngừa khả dụng thì nguy cơ giảm bao nhiêu.
- Số biến cố nguy kịch/quý và khoảng lặng trung bình.
- NPC gần tử vong theo thập kỷ; tỷ lệ NPC trẻ khỏe chết đột ngột.
- Thừa kế ròng, nợ sau chết, tranh chấp, tiếp tục con cháu thành công.
- Khác biệt theo quốc gia/thành phố không biến thành định kiến: kiểm tra hệ số địa lý có quá lớn không.

### 13.3. Mục tiêu định lượng đề xuất

Các dải dưới đây là mục tiêu game để hiệu chỉnh, không phải thống kê thật:

| Chỉ số | Dễ | Thường | Khó | Sinh tồn |
|---|---:|---:|---:|---:|
| Tuổi thọ trung vị, chính sách trung bình | 82–90 | 76–85 | 70–80 | 63–75 |
| Chết trước 40, chính sách trung bình | <1% | 1–3% | 3–6% | 6–12% |
| Chết trước 65, chính sách trung bình | 3–8% | 8–16% | 16–28% | 28–45% |
| Ca chết có cảnh báo/hoàn cảnh rõ | ≥90% | ≥85% | ≥80% | ≥75% |
| Biến cố nguy kịch sống sót khi cấp cứu kịp | 75–90% | 65–85% | 55–78% | 45–70% |
| Chính sách cẩn trọng sống tới 80 | ≥55% | ≥40% | ≥28% | ≥18% |
| Chính sách liều lĩnh/mặt tối chết trước 50 | 5–12% | 10–22% | 20–35% | 32–50% |

Điều kiện bác bỏ cân bằng:

- Nhân vật cẩn trọng vẫn thường chết trẻ không cảnh báo.
- Liều lĩnh/mặt tối không nguy hiểm hơn rõ rệt so với cẩn trọng.
- Một nghề/địa điểm/quốc gia chiếm gần như mọi ca chết bất kể lựa chọn.
- Phòng ngừa không làm giảm nguy cơ đo được.
- Cấp cứu gần như luôn thành công hoặc luôn thất bại.
- NPC gần chết dồn dập làm mất cảm giác đời thường.
- Tốc độ realtime làm đổi phân phối tuổi thọ khi cùng chính sách và cùng thời gian game.

---

## 14. UI/UX và trình bày

### 14.1. Trước biến cố

- Thanh thời gian hiện biểu tượng cảnh báo sức khỏe/an toàn khi có tín hiệu mới, không nhấp nháy gây hoảng.
- Profile có trang Sức khỏe & An toàn; điện thoại có lịch khám, thuốc, bảo hiểm, liên hệ khẩn cấp.
- Storylet cảnh báo dùng avatar NPC, địa điểm, biểu cảm và môi trường; không chỉ hiện popup chữ.
- Lựa chọn hiện chi phí/thời gian/rủi ro đã biết; không hiện xác suất chết chính xác như một con số chắc chắn.

### 14.2. Trong biến cố

- Stage Director đổi camera, ánh sáng, biểu cảm, animation và vị trí NPC theo metadata.
- Không dùng hiệu ứng máu me; tập trung vào âm thanh, nhịp tim, ánh sáng, người xung quanh và quyết định.
- Mobile dùng bottom sheet, nút cấp cứu lớn, không che avatar/NPC quan trọng.
- Người chơi có thể giảm hiệu ứng rung/nhấp nháy và mức chi tiết.

### 14.3. Sau biến cố

- Thẻ kết quả giải thích cause chain bằng ngôn ngữ đời thường.
- Timeline thêm mốc; Life Recap chụp snapshot nếu là bước ngoặt.
- Căn phòng/môi trường thay đổi: thuốc, nạng, ảnh bệnh viện, hoa thăm, giấy tờ bảo hiểm, vật kỷ niệm.
- NPC nhắn tin/thăm hỏi theo ký ức; không spam hàng chục tin giống nhau.

### 14.4. Cáo phó và tưởng niệm

- Avatar/model ở tuổi cuối đời, ảnh các giai đoạn, gia đình, nghề, thành tựu, điều dang dở.
- NPC phát biểu dựa trên ký ức cụ thể, không dùng câu mẫu chung cho mọi đời.
- Người chơi chọn mức công khai nguyên nhân chết, quy mô tang lễ, nơi an táng/tưởng niệm nếu phù hợp văn hóa.
- Ngày giỗ/tưởng niệm quay lại theo chu kỳ, có thể phai dần hoặc trở thành truyền thống gia đình.

---

## 15. Dữ liệu và tích hợp hệ thống

### 15.1. `MortalityEvent` tối thiểu

```yaml
id: string
branch_id: string
character_id: string
started_at_game_time: datetime
ended_at_game_time: datetime | null
family: disease | accident | violence | disaster | occupational | age_related | other
cause_chain:
  direct_cause: string
  underlying_factors: string[]
  trigger_context: string
  warnings_shown: string[]
  choices_made: string[]
  interventions: string[]
location:
  country_id: string
  province_id: string | null
  city_id: string
  place_type: string
participants:
  npc_ids: string[]
  rescuer_ids: string[]
severity: number
outcome: recovered | disability | death | ongoing
risk_snapshot:
  age: number
  frailty: number
  relative_risk: number
  top_factors: string[]
  difficulty: easy | normal | hard | survival
timeline_event_id: string
life_recap_snapshot_id: string | null
```

### 15.2. Tích hợp bắt buộc

- **Timeline lịch sử**: mọi cảnh báo lớn, chẩn đoán, biến cố, cấp cứu, di chứng, tử vong, tang lễ, thừa kế, giỗ.
- **Gia phả**: ngày mất, nguyên nhân ở mức cho phép, bạn đời/con cái, người giám hộ, thừa kế.
- **Danh bạ/điện thoại**: chat cũ giữ lại, trạng thái đã mất, tin báo tử, liên hệ khẩn cấp.
- **Nghề/KPI**: nghỉ bệnh, mất việc, vị trí trống, bảo hiểm nghề, điều tra an toàn.
- **Shopping/tài sản**: thuốc, bảo hộ, bảo hiểm, viện phí, tang lễ, thừa kế, bán tài sản.
- **Khám phá/map**: bệnh viện gần nhất, vùng thiên tai, an ninh khu vực, thời gian cấp cứu.
- **Quan hệ**: chăm sóc, đau buồn, tranh chấp, lời hứa, callback.
- **Save/revert**: checkpoint, nhánh, seed, lịch sử nhánh đã chết.
- **Độ khó**: hệ số minh bạch và báo cáo mô phỏng.

---

## 16. Acceptance tests

### 16.1. Công thức, realtime và seed

- **MORT-01**: Cùng nhân vật/chính sách/seed, chạy 0.25x, 1x và 16x tới cùng ngày game cho phân phối nguy cơ tương đương; khác biệt chỉ do lựa chọn/storylet, không do số frame.
- **MORT-02**: Pause 10 phút thật không tích lũy hazard, bệnh tiến triển hay biến cố mới.
- **MORT-03**: Rời tab lâu rồi quay lại không bị nhảy nhiều tháng và chết âm thầm; game giới hạn bước nhảy, tóm tắt và dừng ở quyết định quan trọng.
- **MORT-04**: Reload ngay trước biến cố không đổi kết quả nếu trạng thái/lựa chọn không đổi.
- **MORT-05**: Revert tạo nhánh mới; lặp lại y hệt lựa chọn có thể lặp kết quả, đổi phòng ngừa làm đổi nguy cơ/kết quả khả thi.
- **MORT-06**: Công thức hazard cho xác suất trong [0,1] ở mọi tuổi/hệ số; chia tick ngày thành giờ/phút không đổi tổng xác suất đáng kể.
- **MORT-07**: UI chi tiết hiện tuổi, frailty, hệ số tương đối, yếu tố chính và xác suất theo quý/năm; UI thường hiện dải nguy cơ dễ hiểu.
- **MORT-08**: Độ khó Dễ/Thường/Khó/Sinh tồn áp dụng đúng hệ số đã công bố và ghi vào save/timeline.

### 16.2. Sáu trụ cột và storylet

- **MORT-09**: Đổi nghề từ văn phòng sang shipper/xây dựng/mặt tối làm thay đổi họ storylet nguy cơ đủ điều kiện.
- **MORT-10**: Đổi địa điểm/mùa mở hoặc đóng nguy cơ biển, bão, lũ, nắng nóng, an ninh khu vực đúng hoàn cảnh.
- **MORT-11**: NPC từng nhắc khám/cảnh báo sau đó callback đúng sự kiện khi biến cố xảy ra.
- **MORT-12**: Mỗi quyết định nguy cơ lớn có ít nhất hai lựa chọn đánh đổi tiền/thời gian/KPI/quan hệ/an toàn.
- **MORT-13**: Biến cố lớn có foreshadowing hoặc hoàn cảnh rủi ro rõ trong ít nhất 80% ca ở Thường khi mô phỏng seed.
- **MORT-14**: Sau biến cố nặng sống sót có khoảng lặng/hồi phục; không kích hoạt ngay biến cố nguy kịch độc lập khác trong cùng quý nếu không tự gây nguy cơ.
- **MORT-15**: Thói quen dài hạn tạo trait/bản sắc và thay đổi nguy cơ; thay đổi thói quen làm nguy cơ giảm dần, không giảm tức thì về 0.
- **MORT-16**: Môi trường/căn phòng phản ánh bệnh, hồi phục, mất mát hoặc phòng ngừa sau biến cố.

### 16.3. Bệnh, tai nạn, nghề, thiên tai, mặt tối

- **MORT-17**: Bệnh mạn tính đi qua triệu chứng, khám, chẩn đoán, điều trị, kiểm soát/biến chứng; không nhảy thẳng từ khỏe mạnh sang chết không dấu hiệu.
- **MORT-18**: Tuân thủ điều trị, nghỉ ngơi và tái khám làm giảm hazard/di chứng đo được so với bỏ điều trị.
- **MORT-19**: Tai nạn giao thông phụ thuộc phương tiện, tốc độ, mệt, thời tiết, bảo hộ, bảo dưỡng và kỹ năng.
- **MORT-20**: Nghề nguy hiểm có đào tạo/bảo hộ/nhiệm vụ; từ chối nhiệm vụ nguy hiểm giảm nguy cơ nhưng ảnh hưởng KPI/thăng chức.
- **MORT-21**: Thiên tai có dự báo, sơ tán, trú ẩn, cứu hộ và hệ quả nhà/tài sản/bệnh sau thiên tai.
- **MORT-22**: Mặt tối có chuỗi đe dọa/leo thang/điểm rút lui; rút lui sớm giảm nguy cơ bạo lực/tù/tử vong.
- **MORT-23**: Trong tù, tuổi, sức khỏe, bạo lực, chăm sóc y tế và cải tạo cùng ảnh hưởng nguy cơ; không chết ngẫu nhiên không nguyên nhân.
- **MORT-24**: Trẻ em/sơ sinh không bị phạt vì lựa chọn của trẻ; nguy cơ gắn với chăm sóc, bệnh, môi trường và quyết định người giám hộ.

### 16.4. Cảnh báo, phòng ngừa, cấp cứu, di chứng

- **MORT-25**: Bảng Sức khỏe & An toàn hiện 6 tín hiệu, nguyên nhân chính, xu hướng và hành động giảm nguy cơ.
- **MORT-26**: Cảnh báo có thể là báo động giả; đi khám kết quả nhẹ vẫn có hệ quả truyện/quan hệ tích cực.
- **MORT-27**: Phòng ngừa tốn tiền/thời gian/cơ hội và làm giảm nguy cơ theo công thức, không bảo đảm bất tử.
- **MORT-28**: Biến cố nguy kịch tự pause realtime và cho lựa chọn gọi cấp cứu/nhờ NPC/tự đi/chờ, với thời gian và chi phí khác nhau.
- **MORT-29**: NPC có mặt, kỹ năng sơ cứu, khoảng cách bệnh viện, bảo hiểm và frailty ảnh hưởng xác suất sống sót.
- **MORT-30**: Sống sót có thể để lại di chứng, nợ viện phí, mất KPI/việc, trait mới và lịch tái khám.
- **MORT-31**: Hồi phục có giai đoạn, không trở lại 100% ngay sau một nút bấm nếu biến cố nặng.
- **MORT-32**: Người chơi tắt giảm hiệu ứng/chi tiết nhạy cảm thì cảnh biến cố/cáo phó giảm chi tiết nhưng logic nguy cơ không bị lách.

### 16.5. NPC tử vong và quan hệ

- **MORT-33**: NPC quan trọng dùng cùng hồ sơ nguy cơ, avatar/character nhất quán và cause chain khi chết.
- **MORT-34**: NPC chết khi người chơi vắng mặt được thông báo qua kênh hợp lý và có lựa chọn dự tang lễ/hỗ trợ/điều tra/bỏ qua.
- **MORT-35**: NPC đã mất vẫn còn trong danh bạ, chat cũ, gia phả, timeline và Life Recap với trạng thái đã mất.
- **MORT-36**: Đồng nghiệp/sếp chết tạo vị trí trống, thay thế, ảnh hưởng KPI/dự án và phản ứng công ty.
- **MORT-37**: Người thân chết tạo tang lễ, giỗ, thừa kế/tranh chấp/người giám hộ và callback ký ức.
- **MORT-38**: Mô phỏng không tạo tử vong NPC gần dồn dập bất thường ngoài thiên tai/dịch bệnh/chiến tranh có cảnh báo.
- **MORT-39**: NPC trẻ khỏe chết đột ngột hiếm, có hoàn cảnh/cause chain và không dùng để xóa nhân vật thừa.
- **MORT-40**: Quan hệ sau mất mát thay đổi theo ký ức: người từng chăm sóc, hứa hẹn, xung đột hoặc bỏ rơi phản ứng khác nhau.

### 16.6. Nhân vật chính chết, cáo phó, thừa kế, tiếp tục

- **MORT-41**: Nhân vật chính chết mở chuỗi cấp cứu/thông báo/cáo phó/tang lễ/thừa kế/Life Recap, không chỉ hiện Game Over.
- **MORT-42**: Cáo phó dùng đúng tuổi, nghề, gia đình, thành tựu, avatar và mốc đời; NPC phát biểu dựa trên ký ức cụ thể.
- **MORT-43**: Di chúc, không di chúc, nợ, thuế, viện phí, bảo hiểm và tranh chấp được tính minh bạch.
- **MORT-44**: Tiếp tục bằng con/cháu giữ gene/gia phả/môi trường/danh tiếng gia đình nhưng không sao chép toàn bộ kỹ năng/tiền/quan hệ.
- **MORT-45**: Không có con/cháu phù hợp vẫn có lựa chọn người thừa kế khác, xem lại đời, revert hoặc đời mới.
- **MORT-46**: Revert sau chết giữ nhánh đã chết, tạo nhánh mới, ghi dấu quay lại thời gian và không phá save cũ.
- **MORT-47**: Timeline/Life Recap của nhánh đã chết vẫn xem được sau khi revert hoặc tiếp tục con cháu.
- **MORT-48**: Cố ý gây nguy cơ cho NPC để thừa kế tạo rủi ro điều tra/quan hệ/pháp lý, không thành máy in tiền.

### 16.7. Cân bằng và mô phỏng seed

- **MORT-49**: Báo cáo mô phỏng có ít nhất 5 chính sách người chơi, 4 độ khó, tuổi thọ trung vị/phân vị và tỷ lệ chết trước 18/40/65/80.
- **MORT-50**: Chính sách cẩn trọng sống thọ hơn rõ rệt chính sách liều lĩnh/mặt tối ở cùng độ khó.
- **MORT-51**: Sinh tồn nguy hiểm hơn Thường nhưng chính sách cẩn trọng vẫn có tỷ lệ sống tới 80 đạt mục tiêu.
- **MORT-52**: Phân phối nguyên nhân thay đổi hợp lý theo tuổi/nghề/địa điểm; không một nguyên nhân chiếm gần như mọi ca chết.
- **MORT-53**: Tỷ lệ ca chết có cảnh báo/hoàn cảnh rõ đạt mục tiêu theo độ khó.
- **MORT-54**: Cấp cứu kịp thời tăng sống sót đo được nhưng không bảo đảm; cấp cứu chậm làm tăng di chứng/tử vong.
- **MORT-55**: Hệ số quốc gia/thành phố không tạo định kiến cực đoan và không lấn át lựa chọn/sức khỏe của người chơi.
- **MORT-56**: Kiểm tra đuôi phân phối: không có cụm chết trẻ không cảnh báo, NPC chết hàng loạt hoặc tuổi thọ vô hạn bất thường.

### 16.8. UI/UX và tích hợp

- **MORT-57**: Desktop/mobile xem được cảnh báo, biến cố, cấp cứu, cáo phó, thừa kế và timeline mà không tràn chữ/che hành động chính.
- **MORT-58**: Avatar NPC nhất quán qua cảnh báo, bệnh viện, tang lễ, danh bạ, gia phả và Life Recap.
- **MORT-59**: Mọi biến cố lớn ghi vào timeline với ngày giờ, tuổi, địa điểm, NPC, lựa chọn, hệ quả và checkpoint liên quan.
- **MORT-60**: Save cũ migrate được: nhân vật/NPC nhận hồ sơ nguy cơ mặc định hợp lý, không chết ngay sau cập nhật vì thiếu dữ liệu.

---

## 17. Thứ tự triển khai đề xuất

### Đợt 1 — Nền nguy cơ công bằng

- `MortalityProfile`, hazard theo tuổi/thời gian game, hệ số độ khó.
- Bảng Sức khỏe & An toàn, cảnh báo/foreshadowing, phòng ngừa cơ bản.
- Bệnh mạn tính, tai nạn giao thông/đời thường, cấp cứu/di chứng.
- Timeline, checkpoint trước biến cố, cáo phó/thừa kế/tiếp tục con cháu.
- Mô phỏng seed kiểm tra nhanh.

### Đợt 2 — Hoàn cảnh và NPC sâu

- Nghề nguy hiểm, thiên tai theo map/mùa, mặt tối/tù, xung đột quan hệ.
- NPC quan trọng dùng cùng engine; NPC chết, tang lễ, vị trí trống, thừa kế/tranh chấp.
- Storylet chuỗi dài, callback ký ức, môi trường/căn phòng thay đổi.
- Bảo hiểm, di chúc, nợ/thuế/tranh chấp.

### Đợt 3 — Cân bằng và trình bày

- Mô phỏng 1.000–5.000 seed, hiệu chỉnh hệ số theo chính sách/độ khó.
- Cáo phó/Life Recap/tưởng niệm giàu ký ức.
- Cài đặt nội dung nhạy cảm, giảm hiệu ứng, kiểm tra mobile/accessibility.
- Báo cáo cân bằng công khai trong game ở mức dễ hiểu.

---

## 18. Tiêu chí nghiệm thu tổng thể

Hệ tử vong chỉ được coi là đạt khi:

1. Người chơi giải thích được vì sao một nhân vật/NPC chết bằng cause chain, không chỉ “random”.
2. Cảnh báo và phòng ngừa làm thay đổi kết quả đo được trong mô phỏng seed.
3. Sáu trụ cột đều hiện diện trong ít nhất một chuỗi biến cố hoàn chỉnh từ dấu hiệu đời thường tới callback/di sản.
4. Realtime speed, pause, reload và revert không tạo lợi thế reroll hoặc nguy cơ âm thầm.
5. Độ khó tăng thử thách nhưng vẫn có đường sống, khoảng lặng và đời thường ấm áp.
6. NPC chết để lại hệ quả quan hệ/gia phả/công việc/thừa kế, không biến mất khỏi thế giới.
7. Nhân vật chính chết mở cáo phó, thừa kế, Life Recap, tiếp tục con cháu hoặc revert tạo nhánh.
8. Mô phỏng seed đạt các dải mục tiêu hoặc builder báo rõ lệch ở đâu và đã hiệu chỉnh thế nào.
