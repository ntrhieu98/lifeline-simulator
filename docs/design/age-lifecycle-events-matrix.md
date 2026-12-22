# Một Đời · Lifeline — Ma trận vòng đời tuổi / sự kiện đúng logic thực tế

> Mục đích: mọi sự kiện, hành động, storylet, outfit, avatar, NPC và thủ tục phải đúng **tuổi phát triển + tuổi pháp lý theo quốc gia + vai trò người giám hộ**. Ví dụ chuẩn: **0 tuổi không đi học trường lớp, không tự dùng điện thoại, không có tiền/ngân hàng, không hẹn hò, không lái xe, không làm việc**; đời sống của bé diễn ra qua cha mẹ/người giám hộ, y tế, ăn ngủ, vận động và tương tác gia đình.
>
> Đây là đặc tả nghiệm thu gameplay, không phải tư vấn pháp lý. Tuổi trong bảng quốc gia là **luật mô phỏng curated**; khi hiển thị như dữ kiện thật phải có nguồn/ngày kiểm tra. Không sửa artifact trong tài liệu này.

## 0. Nguyên tắc bất biến

1. **Tuổi tính theo ngày sinh + đồng hồ game**, không chỉ số nguyên: lưu `birth_datetime`, `age_days`, `age_years_months`; đủ tuổi vào đúng ngày/giờ sinh nhật theo múi giờ nơi cư trú, trừ khi luật mô phỏng ghi rõ theo năm học/năm lịch.
2. **Ba lớp cổng độc lập**, phải qua cả ba:
   - `development_gate`: khả năng thể chất/nhận thức (sơ sinh chưa biết đi/nói/đọc).
   - `legal_gate`: tuổi/quốc gia/giấy tờ/quyền cư trú.
   - `context_gate`: giám hộ đi cùng, tiền, sức khỏe, quan hệ, địa điểm, lịch, dress code, đồng thuận.
3. **Không có bypass bằng UI**: ẩn/khóa nút chưa đủ; backend/state resolver cũng phải từ chối action/event sai tuổi kể cả import save, pack cộng đồng, revert, nhảy thời gian hoặc gọi action trực tiếp.
4. **Agency tăng dần**: trẻ nhỏ không “tự quyết” như người lớn. Người chơi điều khiển qua lựa chọn của gia đình/giám hộ và phản ứng của bé; lớn dần mới chuyển quyền quyết định cho nhân vật.
5. **NPC cũng bị khóa tuổi**: bạn học, người yêu, vợ/chồng, đồng nghiệp, khách hàng, nhân viên casino/bar phải đúng tuổi/bối cảnh. Quan hệ lãng mạn/thân mật chỉ khi **cả hai ≥18**, không ngoại lệ theo quốc gia, hôn nhân, pack hay độ khó.
6. **Avatar/outfit/thoại đúng tuổi**: trẻ em không trang điểm người lớn, không pose/outfit gợi cảm, không thoại tán tỉnh/18+. Người cao tuổi có dấu hiệu tuổi, sức khỏe và nhịp sống phù hợp nhưng không bị khóa mọi niềm vui/công nghệ/tình yêu.
7. **Sự kiện phải có tiền điều kiện và hệ quả**: đi học cần nhập học/lịch/đưa đón; làm việc cần tuổi lao động/hợp đồng/ca; lái xe cần bằng/xe/bảo hiểm; kết hôn cần độc thân/đủ tuổi/giấy tờ; nghỉ hưu cần tuổi/đóng bảo hiểm hoặc quyết định tài chính.
8. **Chuyển quốc gia không viết lại quá khứ**: giấy tờ/bằng cấp đã cấp được ghi nhận theo mức công nhận; quyền mới xét theo nước cư trú hiện tại. Không tự biến trẻ 16 tuổi thành đủ tuổi kết hôn/casino chỉ vì đổi nước nếu game rule 18+ cứng áp dụng.
9. **Custom start 0–49 phải sinh backstory hợp lệ**: tuổi 6 không có bằng đại học/nghề; tuổi 16 không có vợ/chồng/con hợp lệ trong game; tuổi 35 có thể có học vấn/nghề/tài sản/nợ/quan hệ nhưng phải nhất quán thời gian.
10. **Còn một event sai tuổi lọt qua = P0**, identity/gameplay logic tối đa 8,0; không tuyên bố >8,5.

## 1. Mô hình dữ liệu và resolver

### 1.1. Hồ sơ tuổi của nhân vật

```ts
type LifeStage =
  | "newborn_0" | "infant_1" | "toddler_2" | "preschool_3_5"
  | "primary_6_10" | "early_teen_11_14" | "late_teen_15_17"
  | "young_adult_18_24" | "adult_25_39" | "midlife_40_59"
  | "senior_60_plus";

interface AgeProfile {
  birth_datetime: string;
  residence_country: string;
  citizenships: string[];
  guardian_ids: string[];          // rỗng khi trưởng thành độc lập
  legal_capacity: "none" | "guardian" | "limited" | "full";
  school_status: "none" | "nursery" | "preschool" | "primary" | "secondary" | "tertiary" | "graduated" | "dropped_out";
  documents: string[];             // chỉ giấy tờ đã thật sự được cấp
  permissions: Record<string, { allowed: boolean; reason?: string; eligible_on?: string }>;
}
```

### 1.2. Thẻ bắt buộc cho mọi action/storylet/event

```yaml
event_id: school_first_day
min_age_years: 6
max_age_years: 7
life_stages: [primary_6_10]
agency: guardian_and_child
requires:
  school_enrolled: true
  guardian_available: true
forbids:
  - romantic
  - alcohol
  - gambling
  - paid_work
country_rule_key: primary_school_entry
npc_age_rule: classmates_within_2_years
avatar_age_band: child_6
outfit_tags: [child, school, modest]
```

Resolver chạy theo thứ tự: **tuổi phát triển → luật quốc gia → giấy tờ → giám hộ → quan hệ/đồng thuận → tiền/lịch/sức khỏe → cooldown/chống lặp**. Thiếu điều kiện phải trả lý do cụ thể + ngày đủ điều kiện nếu là tuổi, không hiện toast chung chung.

### 1.3. Agency theo tuổi

| Giai đoạn | Ai quyết định chính | Người chơi được chọn gì | Không được giả vờ |
|---|---|---|---|
| 0–2 | Cha mẹ/giám hộ | Lịch chăm sóc, khám, tiêm, ăn ngủ, đồ chơi, người trông trẻ, chi tiêu gia đình | Bé tự đi học/làm việc/dùng điện thoại/quản lý tiền |
| 3–5 | Giám hộ + bé phản ứng | Mẫu giáo, bạn chơi, hoạt động, thói quen, khám sức khỏe | Bé tự đi xa, ký giấy tờ, mua sắm lớn |
| 6–10 | Giám hộ khung, bé chọn trong giới hạn | Môn/club, bạn bè, tiền tiêu vặt nhỏ, việc nhà nhẹ | Tự mở ngân hàng, lao động chính thức, hẹn hò |
| 11–14 | Nhân vật tăng dần, giám hộ duyệt việc lớn | Học, club, sở thích, bạn bè, thiết bị có kiểm soát | 18+, casino/rượu, kết hôn, lái ô tô |
| 15–17 | Nhân vật khá độc lập, vẫn vị thành niên | Định hướng học/nghề, việc làm thêm hợp lệ, tiền cá nhân giới hạn | Sex/creator 18+/kết hôn/con/casino; vay lớn tự do |
| 18+ | Nhân vật tự quyết | Đầy đủ quyền người lớn theo giấy tờ/tiền/đồng thuận | Bỏ qua luật nước cư trú, bằng cấp, hợp đồng |
| 60+ | Nhân vật tự quyết, hỗ trợ khi sức khỏe giảm | Nghỉ hưu/làm tiếp, gia đình, sức khỏe, du lịch, tình yêu | Tự động mất năng lực chỉ vì tuổi |

## 2. Ma trận vòng đời tổng quát

Ký hiệu: **✓** được; **◐** được có điều kiện/giám hộ/giới hạn; **✕** khóa cứng; **—** không áp dụng.

### 2.1. Học tập, giấy tờ, điện thoại, tiền

| Tuổi | Học trường lớp | Giấy tờ | Điện thoại / mạng xã hội | Tiền / ngân hàng |
|---|---|---|---|---|
| **0** | ✕ trường lớp; chỉ chăm sóc tại nhà/nhà trẻ sơ sinh nếu gia đình chọn và đủ điều kiện y tế | Hồ sơ chào đời/chứng sinh; khai sinh/quốc tịch do giám hộ làm; ✕ CCCD/passport cá nhân tự làm, bằng lái, thẻ ngân hàng | ✕ sở hữu/dùng; ảnh/video do gia đình chụp | ✕ tiền riêng; chi phí do gia đình |
| **1** | ✕ trường phổ thông; ◐ nhóm trẻ/nhà trẻ theo nước, giám hộ đăng ký/đưa đón | Khai sinh; passport ◐ giám hộ xin nếu đi nước ngoài; ✕ ID/bằng lái/thẻ riêng | ✕ tài khoản/thiết bị riêng; xem nội dung do người lớn kiểm soát rất hạn chế | ✕; quà/tiết kiệm do giám hộ giữ |
| **2** | ◐ nhà trẻ/mầm non đầu đời; học qua chơi, không bài kiểm tra học thuật nặng | Như 1 tuổi; giấy tờ y tế/tiêm chủng | ✕ tài khoản riêng; thiết bị gia đình có giám sát | ✕ quản lý tiền; bắt đầu nhận biết đồ vật/tiền tượng trưng |
| **3–5** | ✓ mầm non/mẫu giáo theo nước; tiền tiểu học cuối giai đoạn; không THCS/ĐH | Khai sinh, hồ sơ trường/y tế; passport qua giám hộ; ✕ CCCD/bằng lái/thẻ tín dụng | ◐ tablet/trẻ em có kiểm soát; ✕ mạng xã hội/dating/creator; không mua hàng tự do | ◐ tiền xu/tiền tiêu vặt tượng trưng, heo đất; tài khoản tiết kiệm giám hộ |
| **6–10** | ✓ tiểu học; club/thể thao/âm nhạc; không lao động thay học | Thẻ học sinh/thư viện; passport qua giám hộ; ID chỉ nếu nước cấp sớm | ◐ điện thoại trẻ em/gia đình, liên lạc danh bạ duyệt; ✕ dating/18+/casino | ◐ tiền tiêu vặt, tiết kiệm mục tiêu; tài khoản trẻ em giám hộ, hạn mức thấp |
| **11–14** | ✓ THCS; chọn môn/club/định hướng; thi cử đúng cấp | ID/CCCD khi đủ tuổi nước; passport qua giám hộ/đồng ý; thẻ học sinh | ◐ điện thoại riêng, mạng xã hội theo tuổi nền tảng + kiểm soát; ✕ dating người lớn/18+ | ◐ tài khoản thanh toán giới hạn nếu nước cho; ✕ tín dụng/vay/đầu tư rủi ro |
| **15–17** | ✓ THPT/trung cấp nghề; thi đại học cuối cấp; du học cần giám hộ/bảo trợ | ID, passport; bằng lái xe máy/ô tô chỉ nơi luật cho và đủ hạng tuổi; ✕ giấy phép 18+ | ✓ điện thoại/mạng xã hội tuổi teen; ✕ dating/creator/sex 18+, cờ bạc | ◐ tài khoản/lương việc làm thêm, thẻ ghi nợ giới hạn; ✕ tín dụng lớn/vay không bảo lãnh |
| **18–24** | ✓ đại học/cao đẳng/nghề/sau ĐH; học lại/trái ngành | CCCD/passport/bằng lái theo thi; đăng ký cử tri/quân sự theo nước | ✓ đầy đủ, gồm dating/creator 18+ nếu đồng thuận và đúng nền tảng | ✓ tài khoản/thẻ/vay/đầu tư theo thu nhập/tín dụng; không tiền vô hạn |
| **25–39** | ✓ sau ĐH/chứng chỉ/chuyển nghề; học suốt đời | Đầy đủ; giấy phép nghề/kinh doanh theo điều kiện | ✓ đầy đủ | ✓ vay nhà/xe/kinh doanh theo khả năng trả; thuế/bảo hiểm |
| **40–59** | ✓ học lại/quản lý/chuyên gia; hỗ trợ con học | Đầy đủ; gia hạn giấy phép/sức khỏe nghề | ✓ đầy đủ | ✓ tích lũy/đầu tư/trả nợ; chuẩn bị hưu |
| **60+** | ✓ học sở thích/đại học người cao tuổi; không ép trường phổ thông | ID/passport; bằng lái theo khám sức khỏe/gia hạn; thẻ hưu/trợ cấp | ✓ đầy đủ; hỗ trợ tiếp cận nếu cần | ✓ lương hưu/trợ cấp/tiết kiệm; cảnh báo lừa đảo; ủy quyền khi mất năng lực thật |

### 2.2. Lao động, lái xe, quan hệ, gia đình

| Tuổi | Lao động / nghề | Lái xe | Quan hệ / dating / 18+ | Kết hôn / con |
|---|---|---|---|---|
| **0–2** | ✕ mọi lao động/kiếm tiền | ✕; ngồi ghế trẻ em | Chỉ gắn bó gia đình/người chăm sóc | — |
| **3–5** | ✕; việc nhà chơi nhẹ không lương | ✕; xe đồ chơi/xe đạp có bánh phụ giám sát | Bạn chơi đúng tuổi | — |
| **6–10** | ✕ lao động chính thức; việc nhà nhẹ, bán đồ hội chợ trường có giám hộ | Xe đạp giám sát; ✕ xe máy/ô tô | Bạn bè; crush trẻ con chỉ trong sáng, không dating/sexualize | — |
| **11–14** | ◐ việc nhẹ hợp pháp theo nước/giờ học, không nguy hiểm/đêm; không nghề người lớn | Xe đạp; xe máy chỉ nếu nước cho đủ tuổi/hạng, thường khóa | Bạn bè/crush tuổi teen trong sáng; ✕ dating người lớn, sex, sex talk, creator | ✕ |
| **15–17** | ◐ bán thời gian/thực tập/học nghề, trần giờ, không việc nguy hiểm/bar/casino/18+ | ◐ theo nước/hạng; VN mô phỏng khóa xe máy/ô tô tới 18, US mô phỏng có giấy phép học lái/giới hạn | Hẹn hò teen trong sáng với bạn cùng lứa nếu game cho; ✕ mọi nội dung 18+, NPC người lớn tán tỉnh | ✕ trong game kể cả nơi luật địa phương thấp hơn |
| **18–24** | ✓ toàn thời gian/thực tập/nghề; bằng cấp/chứng chỉ vẫn là cổng | ✓ thi bằng theo hạng/nước, mua/thuê xe theo tiền/bảo hiểm | ✓ dating/have sex/creator 18+ khi NPC ≥18 + đồng thuận | ✓ kết hôn/con khi đủ điều kiện, tài chính/sức khỏe/đồng thuận |
| **25–39** | ✓ thăng tiến/chuyển nghề/kinh doanh | ✓ đầy đủ theo bằng/sức khỏe | ✓ đầy đủ | ✓ hôn nhân/con/ly hôn/custody |
| **40–59** | ✓ quản lý/chuyên gia/kinh doanh; nguy cơ sức khỏe nghề | ✓; khám định kỳ nghề đặc thù | ✓ đầy đủ | ✓; con trưởng thành, chăm cha mẹ già |
| **60+** | ◐ làm tiếp/bán thời gian/cố vấn/nghỉ hưu | ◐ theo sức khỏe/thị lực/gia hạn; không tự động cấm | ✓ tình yêu/hôn nhân người lớn | ✓ tái hôn; con/cháu; nhận nuôi theo điều kiện sức khỏe/tài chính |

### 2.3. Du lịch, rượu/casino, nghề nghiệp, nghỉ hưu, sức khỏe

| Tuổi | Du lịch một mình | Rượu / thuốc lá / casino | Nghề / nghỉ hưu | Sức khỏe / y tế |
|---|---|---|---|---|
| **0** | ✕; đi cùng giám hộ, giấy tờ/visa do giám hộ | ✕ tuyệt đối | — | Khám sơ sinh, tiêm, dinh dưỡng, giấc ngủ; cấp cứu qua giám hộ |
| **1–2** | ✕; cùng giám hộ | ✕ | — | Tiêm/mốc phát triển, răng, vận động/ngôn ngữ |
| **3–5** | ✕; cùng giám hộ/trường có phép | ✕ | — | Khám định kỳ, mắt/răng, vận động; an toàn nước/đường |
| **6–10** | ✕ quốc tế một mình; ◐ đi học/đoàn có giám hộ | ✕ | Định hướng qua sở thích, không nghề | Thể thao, dinh dưỡng, mắt/răng, sức khỏe tinh thần học đường |
| **11–14** | ◐ nội địa ngắn/đoàn theo nước; quốc tế cần đồng ý giám hộ | ✕ | Khám phá nghề; không vào nghề chính thức nguy hiểm | Dậy thì, giấc ngủ, vận động, tâm lý; khám riêng tư đúng tuổi |
| **15–17** | ◐ có đồng ý giám hộ, hãng bay/nước đến; không tự ký mọi hợp đồng | ✕ trong game tới 18, kể cả nơi tuổi thấp hơn | Học nghề/thực tập; không hưu | Sức khỏe sinh sản giáo dục an toàn, không nội dung khiêu dâm; thể thao/chấn thương |
| **18–24** | ✓ nếu passport/visa/tiền; một số thuê xe/khách sạn giới hạn 21–25 | ✓ theo tuổi nước; casino/rượu có thể 18/19/21 | Vào nghề, thử việc, thất nghiệp, đào tạo | Khám định kỳ, STI/tránh thai khi hoạt động tình dục, tâm lý |
| **25–39** | ✓ | ✓ theo luật; nghiện/nợ là hệ quả | Thăng tiến, KPI, chuyển nghề, kinh doanh | Thai sản, bệnh nghề, stress, thể lực |
| **40–59** | ✓ | ✓ theo luật | Đỉnh nghề/quản lý; chuẩn bị hưu | Tầm soát tim mạch/tiểu đường/ung thư theo giới/tuổi, mãn kinh/tiền mãn kinh |
| **60+** | ✓/◐ theo sức khỏe/bảo hiểm du lịch | ✓ theo luật/sức khỏe | Nghỉ hưu theo tuổi/đóng góp; làm tiếp nếu muốn/đủ sức | Bệnh mạn, thuốc, ngã, trí nhớ, phục hồi; không biến mọi người già thành bệnh nặng |

## 3. Chi tiết từng giai đoạn và sự kiện được phép

### 3.1. 0 tuổi — sơ sinh

- **Được:** chào đời, đặt tên/khai sinh qua giám hộ, bú/ăn, ngủ, khóc, tắm, khám/tiêm, vận động phản xạ, nhận diện giọng/mặt, lẫy/ngồi/bò cuối năm đầu, đồ chơi cảm giác, ảnh gia đình, đầy tháng/thôi nôi khi đúng mốc.
- **Không:** trường lớp, bạn học, bài tập, điện thoại, tiền, mua sắm, đi một mình, nghề, dating, outfit người lớn, thoại tự kể như người lớn.
- **Agency:** lựa chọn thuộc cha mẹ/giám hộ: người chăm, lịch khám, chi tiêu, nghỉ thai sản, hỗ trợ ông bà, bảo hiểm.
- **Storylet:** thiếu ngủ của cha mẹ, sốt/tiêm, chi phí bỉm sữa, gắn bó, mâu thuẫn chăm con, mất việc/nghỉ thai sản, họ hàng thăm.
- **Avatar:** em bé thật trong nôi/quấn khăn, không người lớn thu nhỏ.

### 3.2. 1 tuổi — nhũ nhi cuối / chập chững đầu

- **Được:** tập đi/nói từ đầu, ăn dặm, chơi ú òa, nhà trẻ nếu gia đình chọn, khám phát triển/tiêm.
- **Không:** mẫu giáo học thuật, tự đi xa, thiết bị/tài khoản riêng, tiền riêng, việc nhà có trách nhiệm.
- **Storylet:** bước đi đầu, mọc răng, bám người chăm, ốm vặt, chi phí nhà trẻ, cha mẹ cân bằng việc.

### 3.3. 2 tuổi — chập chững

- **Được:** nhà trẻ/mầm non đầu đời, chơi song song, nói câu ngắn, tập tự ăn/mặc, khám răng/mắt.
- **Không:** tiểu học, đọc viết như học sinh lớn, điện thoại riêng, mua hàng, ở nhà một mình.
- **Storylet:** khủng hoảng tuổi lên hai, bạn chơi đầu, bỏ bỉm, ngã nhẹ, thói quen ngủ/ăn.

### 3.4. 3–5 tuổi — mầm non / mẫu giáo

- **Được:** mầm non, mẫu giáo, tiền tiểu học; vẽ, hát, vận động, bạn bè, club trẻ em, tiền heo đất tượng trưng.
- **Không:** THCS/ĐH, lao động, dating, mạng xã hội, ngân hàng tự do, đi du lịch một mình.
- **Agency:** giám hộ chọn trường/phí/đưa đón; bé chọn bạn/hoạt động/phản ứng.
- **Storylet:** ngày đầu mẫu giáo, cô giáo, bạn thân, ốm lây lớp, biểu diễn, chuẩn bị lớp 1, chi phí trường.

### 3.5. 6–10 tuổi — tiểu học

- **Được:** tiểu học, môn học, club, thể thao, thư viện, tiền tiêu vặt, việc nhà nhẹ, điện thoại trẻ em giới hạn.
- **Không:** nghề chính thức, vay, lái xe máy/ô tô, dating/18+, rượu/casino, tự đi quốc tế.
- **Storylet:** bạn học/giáo viên, bắt nạt, điểm số, thi, chuyển trường, mất đồ, thú cưng, gia đình ly hôn/ốm, sở thích định hướng.
- **NPC:** bạn cùng lớp chênh tối đa khoảng 2 tuổi; giáo viên là người lớn bảo vệ, không quan hệ lãng mạn.

### 3.6. 11–14 tuổi — đầu thiếu niên / THCS

- **Được:** THCS, club, thể thao, điện thoại/mạng xã hội có kiểm soát, tiền tiêu vặt/tài khoản giới hạn, việc nhẹ hợp pháp rất hạn chế.
- **Không:** sex/sex talk/dating người lớn/creator, kết hôn/con, casino/rượu, vay lớn, nghề nguy hiểm, lái ô tô.
- **Storylet:** dậy thì, áp lực bạn bè, mạng xã hội, crush trong sáng, học lực, thể thao, gia đình kiểm soát thiết bị, định hướng môn.
- **Outfit/avatar:** thiếu niên đúng tuổi, kín đáo; không Douyin gợi cảm/makeup người lớn.

### 3.7. 15–17 tuổi — cuối thiếu niên / THPT

- **Được:** THPT/trung cấp nghề, thi đại học, thực tập/việc làm thêm hợp lệ, tài khoản giới hạn, du lịch có đồng ý, hẹn hò teen trong sáng cùng lứa nếu bật.
- **Không:** mọi 18+ kể cả NPC chủ động, kết hôn/con, casino/rượu/thuốc lá, creator 18+, vay tín dụng lớn, nghề bar/casino/nguy hiểm.
- **Storylet:** chọn ngành, áp lực thi, việc làm thêm, bạn bè, gia đình, học bổng/du học, thể thao chuyên nghiệp trẻ, giấy tờ đầu tiên.
- **Cầu thủ/nghệ sĩ trẻ:** học viện/đội trẻ/hợp đồng đào tạo qua giám hộ; không lương/hợp đồng người lớn vô điều kiện.

### 3.8. 18–24 tuổi — trưởng thành trẻ

- **Được:** đại học/nghề, việc toàn thời gian, ngân hàng/vay theo tín dụng, lái xe sau thi bằng, dating/have sex/creator 18+ đồng thuận, kết hôn/con, du lịch một mình, rượu/casino theo nước.
- **Điều kiện:** 18 không tự có bằng đại học, nhà, xe, lương cao, visa, giấy phép nghề; mọi thứ cần thời gian/tiền/thi/hồ sơ.
- **Storylet:** rời nhà, ký túc xá, nợ học, thực tập, thất nghiệp, quan hệ đầu trưởng thành, giấy tờ/quân sự/cử tri theo nước.

### 3.9. 25–39 tuổi — trưởng thành

- **Được:** thăng tiến, kinh doanh, mua/thuê nhà, hôn nhân/con, đầu tư, chăm cha mẹ/con nhỏ, học sau ĐH.
- **Logic:** thu nhập đi cùng kinh nghiệm/bằng cấp; thai kỳ 9 tháng; con cần chăm sóc/chi phí; vay trả nhiều năm; burnout/sức khỏe có hệ quả.
- **Storylet:** KPI/thăng chức/PIP, mua nhà, sinh con, ly hôn/custody, chuyển nước/nghề, bệnh/thất nghiệp.

### 3.10. 40–59 tuổi — trung niên

- **Được:** quản lý/chuyên gia/kinh doanh, học lại, tái hôn, hỗ trợ con trưởng thành/cha mẹ già, chuẩn bị hưu.
- **Logic:** sức khỏe/tầm soát tăng, cơ hội nghề phụ thuộc kỹ năng; không tự động giàu/suy sụp; con cái có đời sống riêng.
- **Storylet:** khủng hoảng giữa đời, bệnh mạn, cha mẹ già/tang lễ, con rời nhà, chuyển nghề, tích lũy hưu.

### 3.11. 60+ tuổi — cao tuổi

- **Được:** nghỉ hưu hoặc làm tiếp, cố vấn, du lịch, tình yêu/tái hôn, học sở thích, chăm cháu có giới hạn sức khỏe, thiện nguyện.
- **Điều kiện:** lương hưu theo đóng góp/tuổi nước; lái xe/du lịch theo sức khỏe; di chúc/thừa kế; hỗ trợ khi suy giảm nhận thức thật, không mặc định.
- **Storylet:** hưu trí, bệnh mạn, mất bạn đời, cô đơn, lừa đảo, gia đình đa thế hệ, di sản, mừng thọ, tang lễ.
- **Avatar:** dấu hiệu tuổi đa dạng; vẫn có thể khỏe, đẹp, sành điệu, không caricature yếu đuối.

## 4. Lớp luật theo quốc gia

### 4.1. Kiến trúc rule

Mỗi quốc gia/lãnh thổ có `CountryAgeRules` gồm: tuổi vào mầm non/tiểu học/THCS/THPT, tuổi ID, passport giám hộ, tài khoản/thẻ, lao động nhẹ/toàn thời gian/nguy hiểm, lái xe từng hạng, kết hôn, rượu/thuốc lá, casino, cử tri/quân sự, nghỉ hưu, du lịch một mình, thuê xe/khách sạn. Nước chưa curated dùng rule vùng + cờ `modeled`, UI ghi “mô phỏng”.

```ts
interface CountryAgeRules {
  country: string;
  curated: boolean;
  school: { nursery?: number; preschool: number; primary: number; secondary: number; upper_secondary: number };
  id_card?: number;
  bank_account?: number;
  credit_card: number;          // game floor 18
  light_work?: number;
  full_time_work: number;
  hazardous_work: number;       // game floor 18
  driving: Record<string, number>;
  marriage: number;             // game floor 18
  alcohol: number;
  gambling: number;
  voting: number;
  retirement: number;
}
```

**Game floor cứng, không nước nào hạ thấp:** sex/sex talk/dating người lớn/creator 18+/kết hôn/con/casino/thuốc lá/rượu/việc nguy hiểm tối thiểu 18; rượu/casino có thể cao hơn theo nước. Dating teen trong sáng chỉ cùng lứa và không sexualize.

### 4.2. Ví dụ mô phỏng curated

| Quyền | Việt Nam | Mỹ | Nhật | Đức | Hàn Quốc |
|---|---:|---:|---:|---:|---:|
| Mầm non/mẫu giáo | 3 | 3–5 tùy bang | 3 | 3 | 3 |
| Tiểu học | 6 | 5–6 tùy bang | 6 | 6 | 6 |
| ID/CCCD | 14 mô phỏng | ID bang tùy | thẻ cư trú/My Number theo diện | 16 mô phỏng | 17 mô phỏng |
| Tài khoản cá nhân | 15 mô phỏng | giám hộ/teen tùy bang | giám hộ/teen tùy ngân hàng | giám hộ/teen tùy ngân hàng | giám hộ/teen tùy ngân hàng |
| Lao động nhẹ | 15 mô phỏng, giới hạn | 14–15 tùy bang/việc | 15 mô phỏng | 13–15 rất giới hạn | 15 mô phỏng |
| Lao động toàn thời gian | 18 hoặc đủ điều kiện học nghề | 16–18 tùy bang/việc | 18 mô phỏng nghề nguy hiểm | 18 mô phỏng đầy đủ | 18 mô phỏng đầy đủ |
| Lái xe máy | 18 | 16–18 tùy bang/hạng | 16 hạng nhỏ mô phỏng | 16 hạng nhỏ mô phỏng | 16 hạng nhỏ mô phỏng |
| Lái ô tô | 18 | 16 giới hạn/18 đầy đủ mô phỏng | 18 | 18, 17 có người kèm mô phỏng | 18 |
| Kết hôn game | 18 | 18 | 18 | 18 | 18 |
| Rượu game | 18 | 21 | 20 | 18; bia/rượu vang có thể thấp hơn ngoài đời nhưng game floor 18 | 19 mô phỏng |
| Casino game | 18 | 21 nhiều nơi | 20 mô phỏng | 18 | 19 mô phỏng |
| Cử tri | 18 | 18 | 18 | 18 | 18 |
| Nghỉ hưu tham chiếu | 60–62 mô phỏng theo giới/lộ trình | 62–67 mô phỏng | 60–65 mô phỏng | 63–67 mô phỏng | 60–65 mô phỏng |

Bảng trên là **tham chiếu mô phỏng**, không thay luật thật. Khi chuyển nước, UI phải hiện quyền nào mở/khóa lại và giấy tờ nào cần công nhận/gia hạn.

### 4.3. Giấy tờ theo tuổi

| Giấy tờ | Quy tắc |
|---|---|
| Chứng sinh/khai sinh | Sau sinh, giám hộ làm; chậm đăng ký có thủ tục/phạt mô phỏng |
| Quốc tịch | Theo cha mẹ/nơi sinh/luật nước; con lai có thể hai quốc tịch hoặc phải chọn khi trưởng thành theo rule |
| Passport trẻ em | Giám hộ xin, thời hạn ngắn hơn người lớn; đi nước ngoài cần đồng ý giám hộ còn lại khi áp dụng |
| CCCD/ID | Đủ tuổi nước; chụp ảnh/lăn tay; mất/hết hạn cấp lại |
| Bằng lái | Đủ tuổi hạng + học/thi/sức khỏe; bằng nước ngoài cần đổi/công nhận |
| Tài khoản/thẻ | Tuổi + ID + thu nhập/tín dụng cho tín dụng; trẻ em chỉ giám hộ/giới hạn |
| Giấy phép nghề/kinh doanh | Tuổi + bằng/chứng chỉ + vốn/địa điểm/lý lịch |
| Kết hôn | ≥18 game + độc thân + ID + tình trạng hôn nhân; người nước ngoài thêm giấy/visa |
| Hưu trí/trợ cấp | Tuổi + đóng góp/cư trú + hồ sơ; không tự nhận khi vừa 60 nếu chưa đủ điều kiện |

## 5. Storylet, NPC, outfit và avatar đúng tuổi

### 5.1. Storylet

- Mỗi storylet có `min_age`, `max_age`, `life_stages`, `agency`, `npc_age_rule`, `country_rule_key`, `requires`, `forbids`.
- Scheduler lọc **trước khi chấm điểm hấp dẫn**; callback cũ hết tuổi phải biến thành hệ quả/lời nhắc phù hợp, không phát nguyên event sai tuổi.
- Nhảy 5/10 năm phải chạy các mốc sinh nhật/nhập học/giấy tờ/thi cử theo thứ tự và dừng ở must-stop; không nhảy từ 5 lên 15 mà bỏ tiểu học/giấy tờ/dậy thì.
- Onboarding theo tuổi bắt đầu: 0 tuổi hook gia đình/y tế; 6 tuổi ngày đầu trường; 16 tuổi định hướng/thi; 25 tuổi nghề/nhà/quan hệ.

### 5.2. NPC

| Bối cảnh | Tuổi NPC hợp lệ |
|---|---|
| Bạn mầm non/tiểu học | Cùng lớp, chênh ≤2 tuổi |
| Bạn THCS/THPT | Cùng trường, chênh ≤3 tuổi; không người lớn tán tỉnh |
| Giáo viên/bác sĩ/giám hộ | Người lớn, vai bảo vệ/chuyên môn |
| Dating/have sex/creator | Cả hai ≥18, chênh tuổi hiển thị và đồng thuận |
| Đồng nghiệp/sếp | Đủ tuổi lao động/nghề; sếp có kinh nghiệm |
| Vợ/chồng | Cả hai ≥18, độc thân/đủ điều kiện |
| Con | Sinh sau thai kỳ/nhận nuôi hợp lệ; tuổi con luôn nhỏ hơn cha mẹ ít nhất 18 năm trong game |
| Khách casino/bar | Đủ tuổi nước/game floor |

### 5.3. Avatar/outfit

- Dùng mốc tiến hóa 0,1,3,6,10,14,18,25,35,45,55,65,75,85,95,100+; chọn mốc gần nhất **không vượt tuổi hiện tại**, cùng identity/gene.
- 0–17: outfit kín đáo đúng bối cảnh, không bikini gợi cảm/Douyin sexy/makeup người lớn/pose quyến rũ.
- 18+: outfit event/photoreal/Douyin theo bối cảnh và cá tính; chùa/nhà thờ/tang lễ vẫn lịch sự.
- 60+: đa dạng khỏe/sành điệu, dấu hiệu tuổi tự nhiên; không dùng avatar 25 tuổi cho nhân vật 80 tuổi.
- Ảnh event chưa gắn identity không được gán cho nhân vật có tên ở bất kỳ tuổi nào.

## 6. Chuyển mốc, custom start, save và chống lách

1. **Sinh nhật:** đúng ngày mở quyền mới, tạo storylet giấy tờ/nhập học/thi cử; quyền cũ của trẻ em đóng dần, không mất dữ liệu.
2. **Năm học:** nhập học theo ngày cắt tuổi/năm học của nước; sinh muộn có thể vào lớp năm sau, không ép mọi trẻ 6 tuổi vào lớp 1 cùng ngày sinh nhật.
3. **Custom start:** backstory generator kiểm tra timeline: học vấn ≤ tuổi khả thi, kinh nghiệm nghề bắt đầu sau tuổi lao động, con sinh khi cha mẹ ≥18, tài sản/nợ có nguồn.
4. **Revert/nhánh timeline:** quay về tuổi nhỏ phải khóa lại quyền người lớn, ẩn nội dung 18+, khôi phục giám hộ/trường học; không giữ vợ/chồng/con/tài sản không thể tồn tại ở mốc đó trong nhánh mới.
5. **Import/pack:** validator từ chối save/pack có event/action sai tuổi, NPC người lớn dating trẻ em, giấy tờ cấp trước tuổi, con sinh khi cha mẹ <18.
6. **Nhảy thời gian:** mô phỏng từng mốc quan trọng, trừ chi phí/lịch học/ca làm, không farm quota/tiền; must-stop ở nhập học, thi, sinh nở, đủ tuổi giấy tờ, phỏng vấn, visa, nợ lớn.
7. **Đổi nước:** tính lại quyền theo cư trú; giấy tờ cũ giữ lịch sử, quyền lái/rượu/casino/lao động xét nước mới; game floor 18+ không đổi.
8. **Mất giám hộ:** trẻ nhỏ chuyển người giám hộ/họ hàng/hệ thống bảo trợ; không tự sống một mình/kiếm tiền như người lớn.
9. **Khuyết tật/sức khỏe:** điều chỉnh khả năng/lịch/hỗ trợ theo tình trạng thật, không khóa toàn bộ đời sống hay dùng tuổi làm nhãn năng lực.

## 7. Acceptance tests

### Tuổi nhỏ và agency (AGE-01..14)

- **AGE-01:** 0 tuổi không có trường lớp/bạn học/bài tập/điện thoại/tiền/nghề/dating; chỉ chăm sóc/y tế/gia đình.
- **AGE-02:** 0 tuổi chỉ chứng sinh/khai sinh qua giám hộ; CCCD/passport tự làm/bằng lái/thẻ ngân hàng khóa kèm lý do.
- **AGE-03:** 1–2 tuổi chỉ nhà trẻ tùy chọn qua giám hộ, không tiểu học/tài khoản/thiết bị riêng.
- **AGE-04:** 3–5 tuổi vào mầm non/mẫu giáo đúng nước; không THCS/lao động/mạng xã hội/dating.
- **AGE-05:** Trẻ 0–5 mất giám hộ thì chuyển giám hộ/bảo trợ, không tự ở một mình.
- **AGE-06:** Avatar 0/1/3/5 đúng mốc, không người lớn thu nhỏ/makeup/outfit gợi cảm.
- **AGE-07:** Storylet 0 tuổi không có thoại tự quyết người lớn; lựa chọn thuộc giám hộ.
- **AGE-08:** Nhảy 0→6 tuổi chạy khai sinh/tiêm/mầm non/chuẩn bị lớp 1 theo thứ tự.
- **AGE-09:** Custom start 3 tuổi không có nghề/bằng cấp/tài sản tự mua/vợ chồng/con.
- **AGE-10:** Import pack gắn event trường phổ thông cho 0 tuổi bị validator chặn.
- **AGE-11:** Revert từ 25 về 4 tuổi khóa điện thoại/tiền/nghề/dating và khôi phục giám hộ/mầm non.
- **AGE-12:** Ảnh event người lớn không xuất hiện cho nhân vật 0–17 ở mọi surface.
- **AGE-13:** Chi phí sơ sinh trừ tiền gia đình qua ledger, không tạo tiền riêng cho bé.
- **AGE-14:** Onboarding 0 tuổi có hook gia đình/y tế trong 30 giây, không hook nghề/dating.

### Học đường và thiếu niên (AGE-15..30)

- **AGE-15:** 6 tuổi vào tiểu học theo ngày cắt năm học; sinh muộn chờ năm sau có storylet giải thích.
- **AGE-16:** 6–10 tuổi không lao động chính thức/vay/lái xe máy-ô tô/dating/18+.
- **AGE-17:** Bạn học 6–10 chênh ≤2 tuổi; giáo viên không có lựa chọn lãng mạn.
- **AGE-18:** 11–14 vào THCS, điện thoại/mạng xã hội có kiểm soát; NPC người lớn không tán tỉnh.
- **AGE-19:** 11–14 việc nhẹ chỉ nơi luật cho, không đêm/nguy hiểm/bar/casino, không thay giờ học.
- **AGE-20:** 15–17 THPT/học nghề/thi đại học; việc làm thêm có trần giờ/hợp đồng/giám hộ khi cần.
- **AGE-21:** 15–17 mọi sex/sex talk/creator/kết hôn/con/casino/rượu khóa cứng kể cả NPC chủ động.
- **AGE-22:** Dating teen nếu có chỉ cùng lứa, trong sáng, không outfit/thoại sexualize.
- **AGE-23:** Cầu thủ/nghệ sĩ 15–17 chỉ học viện/đào tạo qua giám hộ, không hợp đồng người lớn vô điều kiện.
- **AGE-24:** ID/tài khoản/bằng lái mở đúng tuổi nước; UI hiện ngày đủ điều kiện.
- **AGE-25:** Du lịch quốc tế 11–17 cần đồng ý giám hộ/passport/visa; không tự ký hợp đồng người lớn.
- **AGE-26:** Nhảy 10→18 chạy THCS/THPT/dậy thì/thi/giấy tờ, không bỏ mốc.
- **AGE-27:** Chuyển nước ở 16 tuổi tính lại lái xe/lao động nhưng 18+ vẫn khóa.
- **AGE-28:** Storylet callback từ tuổi 12 phát ở 19 tuổi được viết lại ngữ cảnh người lớn hoặc thành ký ức.
- **AGE-29:** Outfit 11–17 đúng tuổi/kín đáo ở biển/trường/sự kiện; không Douyin sexy.
- **AGE-30:** Bỏ học có hệ quả học vấn/nghề/tiền và đường học lại, không tự có bằng.

### Trưởng thành, gia đình, nghề (AGE-31..48)

- **AGE-31:** Đúng sinh nhật 18 mở quyền người lớn theo nước; trước đó 1 ngày vẫn khóa.
- **AGE-32:** 18 tuổi không tự có bằng đại học/nhà/xe/lương cao/visa/giấy phép nghề.
- **AGE-33:** Dating/have sex/creator chỉ khi cả hai ≥18 + đồng thuận + riêng tư.
- **AGE-34:** Kết hôn cần ≥18, độc thân, giấy tờ; đang có vợ/chồng hoặc chưa đủ tuổi bị chặn.
- **AGE-35:** Con chỉ sinh sau thai kỳ hợp lệ/nhận nuôi; cha mẹ ≥18 khi thụ thai/nhận nuôi trong game.
- **AGE-36:** Lái xe cần đủ tuổi hạng + thi bằng + xe/bảo hiểm; có tiền không bỏ qua bằng.
- **AGE-37:** Rượu/casino theo tuổi nước và game floor 18; Mỹ mô phỏng khóa tới 21.
- **AGE-38:** Vay/thẻ tín dụng xét thu nhập/tín dụng/nợ; 18 tuổi thất nghiệp không vay lớn tự do.
- **AGE-39:** Nghề cần bằng/chứng chỉ/kinh nghiệm; bác sĩ/luật sư/pilot không vào ngay ở 18 không đào tạo.
- **AGE-40:** Lương/KPI/thăng chức theo thời gian/kinh nghiệm; không farm nhảy thời gian.
- **AGE-41:** Thai kỳ đủ tháng, khám thai/nghỉ thai sản/chi phí con; không sinh ngay sau một cú nhảy ngắn.
- **AGE-42:** Ly hôn/custody/cấp dưỡng xét con/tài sản; con không tự sống một mình.
- **AGE-43:** Du lịch một mình cần passport/visa/tiền/lịch; thuê xe có thể khóa 21–25.
- **AGE-44:** Ceremony cưới/tang/tiệc có vai trò đúng tuổi; trẻ em không uống rượu/casino trong tiệc.
- **AGE-45:** Đầu tư/BĐS/kinh doanh cần vốn/giấy phép/thuế; không mua bệnh viện/trường công tự do.
- **AGE-46:** Custom start 25/35/49 backstory học/nghề/tài sản/con cái nhất quán timeline.
- **AGE-47:** NPC đồng nghiệp/vợ chồng/khách casino đúng tuổi nghề/quan hệ.
- **AGE-48:** Avatar 18–59 tiến hóa cùng identity, không giữ mặt 18 ở tuổi 55.

### Trung niên, cao tuổi, tử vong (AGE-49..60)

- **AGE-49:** 40–59 tầm soát sức khỏe/mãn kinh/bệnh mạn theo xác suất và lối sống, không chắc chắn mọi người.
- **AGE-50:** Chăm cha mẹ già/con trưởng thành có thời gian/chi phí/callback.
- **AGE-51:** 60+ nghỉ hưu chỉ khi đủ tuổi/đóng góp hoặc tự quyết tài chính; có thể làm tiếp.
- **AGE-52:** Lương hưu tính từ lịch sử đóng góp/thu nhập, không cố định giàu cho mọi người.
- **AGE-53:** Lái xe 60+ xét sức khỏe/thị lực/gia hạn, không tự động cấm/mở vô điều kiện.
- **AGE-54:** Tình yêu/tái hôn 60+ được phép, đồng thuận như người lớn.
- **AGE-55:** Suy giảm nhận thức chỉ khi có chẩn đoán/sự kiện; ủy quyền/giám hộ người lớn có thủ tục.
- **AGE-56:** Avatar 65/75/85/95/100+ đúng mốc cùng identity, đa dạng khỏe/sành điệu.
- **AGE-57:** Di chúc/thừa kế/tang lễ/giỗ đúng quan hệ/tài sản; trẻ em nhận thừa kế qua giám hộ/quỹ.
- **AGE-58:** Tử vong theo tuổi/sức khỏe/hoàn cảnh, có cảnh báo/phòng ngừa/cấp cứu; không chết vô cớ.
- **AGE-59:** Tiếp tục bằng con cháu giữ gene/heritage/tên lai/identity riêng, tuổi con đúng timeline.
- **AGE-60:** Life Recap không ghi sự kiện trước sinh/sau chết/sai tuổi.

### Quốc gia, save, UI và simulation (AGE-61..72)

- **AGE-61:** Ma trận VN/US/JP/DE/KR lái xe/rượu/casino/ID/lao động khớp rule mô phỏng đã khai báo.
- **AGE-62:** Nước chưa curated dùng rule vùng + nhãn mô phỏng, không bịa luật chi tiết.
- **AGE-63:** Đổi nước hiện quyền mở/khóa, giấy tờ cần công nhận; không mất lịch sử.
- **AGE-64:** Save cũ migration tính lại tuổi/quyền từ ngày sinh; giấy tờ cấp sai tuổi bị quarantine/sửa có log.
- **AGE-65:** Import/export/revert/nhánh timeline không lách tuổi/18+/giấy tờ.
- **AGE-66:** UI desktop/mobile từng mốc 0,1,2,3,6,11,15,18,25,40,60 hiện agency/quyền khóa/ngày đủ điều kiện, không tràn ngang.
- **AGE-67:** Screenshot proof 11 mốc tuổi với avatar/outfit/storylet đúng tuổi.
- **AGE-68:** Simulation 1.000 đời × nhiều nước/độ khó: 0 event sai tuổi, 0 NPC mismatch, 0 giấy tờ sớm, 0 con khi cha mẹ <18.
- **AGE-69:** Fuzz action trực tiếp/import/pack: resolver từ chối 100% action sai tuổi.
- **AGE-70:** Nhảy 5/10 năm dừng must-stop nhập học/thi/sinh nở/giấy tờ/visa/nợ, không bỏ mốc.
- **AGE-71:** Console 0 lỗi, ảnh 0 hỏng, tải/lazy-load không kéo asset 18+ cho save trẻ em.
- **AGE-72:** Audit cuối báo số event/action bị chặn theo tuổi và ví dụ UI thật; còn P0 sai tuổi thì logic tối đa 8,0.

## 8. Điều kiện nghiệm thu

Chỉ coi đạt khi builder lái UI thật các mốc **0, 1, 2, 3–5, 6–10, 11–14, 15–17, 18–24, 25–39, 40–59, 60+** ở ít nhất Việt Nam + một nước rule khác, có screenshot desktop/mobile, simulation/fuzz 0 lọt event sai tuổi, và report tách rõ đã kiểm chứng/một phần/chưa đạt. Ma trận này là tiêu chí nghiệm thu, chưa phải bằng chứng runtime đã đúng.
