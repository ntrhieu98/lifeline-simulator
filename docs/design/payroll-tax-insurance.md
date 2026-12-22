# Payroll thực tế: lương giờ/tháng, thuế, BHXH/BHYT/BHTN, hưu trí

> Đặc tả triển khai/nghiệm thu cho game **Một Đời**. Đây là mô phỏng game, không phải tư vấn pháp lý/thuế. Mọi tỷ lệ, ngưỡng, trần, tuổi hưu và quyền lợi phải nằm trong `PayrollPolicy` theo **quốc gia + năm game + loại lao động**, có nguồn/ngày hiệu lực trong dữ liệu nội bộ; không hard-code một nước cho toàn bộ 250 quốc gia/lãnh thổ.

## 0. Mục tiêu và nguyên tắc

- [ ] Người chơi luôn phân biệt **lương gộp (gross) → khấu trừ → lương ròng (net)**; tiền tiêu được chỉ tăng theo net/thu nhập thực nhận.
- [ ] Offer, hợp đồng, bảng lương, ngân hàng, lịch sử thuế/bảo hiểm và Life Recap dùng cùng một ledger, không cộng tiền hai lần khi reload/revert.
- [ ] Lương theo **giờ, ngày, tuần, tháng, sản phẩm, hoa hồng, dự án/freelance** đều quy về kỳ trả lương và giờ công chuẩn để so sánh.
- [ ] Thuế/bảo hiểm thay đổi theo quốc gia, năm, cư trú thuế, người phụ thuộc, loại hợp đồng và mức lương đóng bảo hiểm; UI giải thích từng dòng.
- [ ] Phúc lợi không phải “tiền miễn phí”: BHXH/BHYT/BHTN tạo quyền ốm đau, thai sản, thất nghiệp, hưu trí/tử tuất, nhưng giảm net hiện tại.
- [ ] Doanh nghiệp của người chơi cũng phải trả lương, phần bảo hiểm của người sử dụng lao động, thuế khấu trừ và chi phí tuân thủ cho NPC nhân viên.
- [ ] Điểm quan hệ/chỉ số khi xin tăng lương, nghỉ phép, khiếu nại bảng lương cộng ít theo ngữ cảnh: thường +0–2, tốt +2–4, bước ngoặt +5–8.
- [ ] Giới hạn tương tác NPC mỗi ngày áp dụng cho HR/quản lý/kế toán: không spam xin tăng lương, ứng lương, sửa bảng lương để farm.

## 1. Mô hình dữ liệu

### 1.1. `PayrollPolicy`

```ts
type PayrollPolicy = {
  countryCode: string;
  regionCode?: string;
  effectiveFrom: string;        // ngày game
  effectiveTo?: string;
  currency: string;
  minimumWage: { hourly?: number; monthly?: number; regionTier?: string };
  standardHoursPerDay: number;
  standardDaysPerWeek: number;
  standardHoursPerMonth: number;
  probation: { maxMonthsByRole: Record<string, number>; minPayRate: number };
  overtime: { weekday: number; weeklyRestDay: number; holiday: number; nightPremium: number; maxHoursPerDay: number; maxHoursPerMonth: number; maxHoursPerYear: number };
  leave: { annualDays: number; sickRulesId: string; maternityMonths: number; paternityDays: number };
  socialInsurance: InsuranceRule[]; // BHXH, BHYT, BHTN, tai nạn lao động...
  incomeTax: TaxRule;
  retirement: { normalAgeByGroup: Record<string, number>; minContributionYears: number; formulaId: string };
  sourceLabel: string;
  policyVersion: string;
};
```

- [ ] Policy có version; save cũ giữ policy đã áp dụng cho kỳ lương cũ, kỳ mới dùng policy mới nếu luật game thay đổi.
- [ ] Quốc gia chưa có dữ liệu chi tiết dùng policy khu vực/mức sống tương đương và ghi rõ “mô phỏng rút gọn”, không bịa là luật thật.
- [ ] Tỷ giá chỉ dùng để hiển thị quy đổi; ledger gốc giữ tiền tệ nơi làm việc.

### 1.2. `EmploymentContract`

```ts
type EmploymentContract = {
  id: string;
  characterId: string;
  employerId: string;
  roleId: string;
  contractType: 'probation'|'fixed_term'|'indefinite'|'part_time'|'seasonal'|'intern'|'freelance'|'gig'|'public_service';
  startDate: string; endDate?: string;
  payBasis: 'hourly'|'daily'|'weekly'|'monthly'|'piece_rate'|'commission'|'project';
  basePay: number;
  insuredSalary: number;
  allowances: Allowance[];
  bonusRules: BonusRule[];
  schedule: WorkSchedule;
  probation?: { startDate: string; endDate: string; payRate: number; evaluationId?: string };
  leaveBalanceDays: number;
  taxResidency: string;
  dependents: string[];
  bankAccountId?: string;
  status: 'draft'|'active'|'suspended'|'terminated'|'expired';
};
```

### 1.3. `Payslip` và ledger

```ts
type Payslip = {
  id: string; contractId: string; periodStart: string; periodEnd: string; payDate: string;
  scheduledHours: number; workedHours: number; paidLeaveHours: number; unpaidLeaveHours: number;
  overtimeHours: { weekday: number; restDay: number; holiday: number; night: number };
  earnings: LedgerLine[]; deductions: LedgerLine[]; employerContributions: LedgerLine[];
  gross: number; taxableIncome: number; incomeTax: number; employeeInsurance: number;
  net: number; employerCost: number; status: 'estimated'|'final'|'paid'|'corrected'|'disputed';
  seedKey: string;
};
```

- [ ] Mỗi dòng có `code`, nhãn tiếng Việt, số tiền, công thức rút gọn, policy version và liên kết chứng từ.
- [ ] Sửa bảng lương tạo dòng điều chỉnh kỳ sau, không xóa lịch sử.
- [ ] `seedKey = characterId + contractId + period + policyVersion` chống reroll thưởng/khấu trừ khi reload.

## 2. Lương giờ/tháng và quy đổi

### 2.1. Công thức nền

```text
lương giờ chuẩn = lương tháng cơ bản / giờ chuẩn tháng
lương ngày chuẩn = lương tháng cơ bản / ngày công chuẩn tháng
gross kỳ = lương cơ bản theo thời gian thực tế
         + phụ cấp chịu/không chịu thuế
         + tăng ca + ca đêm + hoa hồng + thưởng + sản lượng
         - nghỉ không lương - khấu trừ hợp lệ khác
net = gross - bảo hiểm người lao động - thuế TNCN - tạm ứng/khấu trừ hợp lệ
chi phí doanh nghiệp = gross + bảo hiểm/phí người sử dụng lao động + phúc lợi tiền mặt
```

- [ ] Giờ chuẩn tháng lấy từ policy/lịch công ty, ví dụ mô phỏng Việt Nam thường 208 giờ (26 ngày × 8 giờ) hoặc lịch 22 ngày; UI ghi rõ mẫu số đang dùng.
- [ ] Việc bán thời gian trả theo giờ thực tế, vẫn xét ngưỡng tham gia bảo hiểm/thuế theo policy.
- [ ] Lương sản phẩm có đơn giá, sản lượng đạt/không đạt, lỗi/phế phẩm và sàn lương tối thiểu nếu policy yêu cầu.
- [ ] Hoa hồng có kỳ chốt, điều kiện thu tiền khách hàng, clawback khi hủy đơn và trần/bậc theo KPI.
- [ ] Freelance/gig không tự động có BHXH/BHTN; khấu trừ thuế tại nguồn hoặc tự kê khai tùy quốc gia/hợp đồng.
- [ ] Lương tối thiểu vùng kiểm tra cả giờ và tháng; offer dưới sàn bị cảnh báo/chặn trừ loại hình được miễn theo policy.

### 2.2. Ví dụ hiển thị bắt buộc

UI offer phải hiện đồng thời:

```text
Gross: 20.000.000 đ/tháng  (~96.154 đ/giờ chuẩn)
Bảo hiểm người lao động: -2.100.000 đ
Thuế TNCN ước tính: -... đ
Net dự kiến: ... đ
Chi phí công ty: ... đ
```

- [ ] Không quảng cáo “lương 20 triệu” rồi âm thầm trả net thấp mà không có bảng ước tính trước khi ký.
- [ ] Thay đổi người phụ thuộc, phụ cấp, lương đóng bảo hiểm làm net ước tính cập nhật ngay.

## 3. Hợp đồng, thử việc, lịch làm việc

### 3.1. Loại hợp đồng

- [ ] Thử việc, xác định thời hạn, không xác định thời hạn, bán thời gian, thời vụ, thực tập, freelance, gig, công chức/viên chức có quyền/lương/bảo hiểm khác nhau.
- [ ] Hợp đồng hiện chức danh, địa điểm/remote, giờ làm, ngày nghỉ, lương, phụ cấp, KPI, bảo mật, không cạnh tranh, đào tạo, báo trước và điều khoản chấm dứt.
- [ ] Ký hợp đồng là tương tác câu hỏi–lựa chọn: đọc điều khoản, thương lượng, hỏi HR, ký, hoãn hoặc từ chối.
- [ ] Làm việc không hợp đồng/chậm đóng bảo hiểm là rủi ro doanh nghiệp và có thể thành storylet khiếu nại, không phải mặc định có lợi.

### 3.2. Thử việc

- [ ] Thời gian thử việc theo trình độ/vị trí trong policy; mô phỏng Việt Nam có thể dùng tối đa 60 ngày cho vị trí cần trình độ cao đẳng trở lên, 30 ngày trung cấp/thợ, 6 ngày lao động phổ thông.
- [ ] Lương thử việc tối thiểu theo policy, ví dụ Việt Nam ít nhất 85% lương chính thức.
- [ ] Trong thử việc, bảo hiểm/thuế phụ thuộc loại thỏa thuận: hợp đồng thử việc riêng có thể chưa đóng BHXH bắt buộc nhưng vẫn khấu trừ thuế theo quy tắc thu nhập; nếu gộp trong hợp đồng lao động thì đóng theo hợp đồng.
- [ ] Đánh giá cuối thử việc gồm KPI, chuyên cần, đồng nghiệp/quản lý NPC, đào tạo; kết quả đạt, gia hạn hợp lệ, chuyển vị trí hoặc chấm dứt.
- [ ] Qua thử việc mở phép năm, bảo hiểm bổ sung, thưởng ký hợp đồng và lịch xét tăng lương nếu offer đã hứa.

### 3.3. Chấm công và lịch

- [ ] Ca sáng/chiều/đêm, xoay ca, remote/hybrid, công tác, trực on-call và ngày lễ theo quốc gia/nơi làm việc.
- [ ] Đi muộn/về sớm/quên chấm công tạo ngoại lệ cần giải trình; không tự trừ lương vô lý nếu policy không cho phép.
- [ ] Thời gian đào tạo bắt buộc, họp ngoài giờ và di chuyển công tác được tính công theo policy.
- [ ] NPC quản lý có thể yêu cầu tăng ca; người chơi đồng ý, thương lượng ngày nghỉ bù, từ chối hợp lệ hoặc khiếu nại nếu vượt trần.

## 4. Tăng ca, ca đêm, ngày lễ

### 4.1. Hệ số mô phỏng

Policy Việt Nam mẫu:

| Trường hợp | Hệ số tối thiểu trên lương giờ |
|---|---:|
| Ngày thường | 150% |
| Ngày nghỉ hằng tuần | 200% |
| Ngày lễ/tết/nghỉ có hưởng lương | 300% |
| Làm đêm | cộng thêm ít nhất 30% |
| Tăng ca ban đêm | hệ số tăng ca + phụ cấp đêm theo policy, không nhân trùng sai |

- [ ] Quốc gia khác dùng hệ số/trần riêng; một số nghề exempt không có tăng ca nhưng có thưởng/on-call.
- [ ] Nghỉ bù thay tiền tăng ca chỉ khi policy/hợp đồng cho phép và người chơi chọn rõ.
- [ ] Trần tăng ca ngày/tháng/năm, nghỉ giữa ca và sức khỏe: vượt trần tăng stress, lỗi KPI, tai nạn, vi phạm doanh nghiệp.
- [ ] Tăng ca tự nguyện không bảo đảm được duyệt; quản lý có ngân sách và lịch NPC riêng.

### 4.2. Hệ quả gameplay

- [ ] Tăng ca đổi tiền lấy thời gian, năng lượng, quan hệ gia đình, sức khỏe và cơ hội học/tìm việc.
- [ ] Điểm KPI/thân thiết quản lý cộng ít, giảm lặp; tăng ca liên tục có lợi ích giảm dần và rủi ro burnout tăng.
- [ ] Bảng lương tách giờ tăng ca từng loại, không gộp thành “thưởng” để né bảo hiểm/thuế.

## 5. Thuế thu nhập cá nhân

### 5.1. Thu nhập chịu thuế

```text
thu nhập chịu thuế = gross chịu thuế
                   - bảo hiểm bắt buộc người lao động
                   - giảm trừ bản thân
                   - giảm trừ người phụ thuộc
                   - đóng góp hưu trí/từ thiện được khấu trừ theo policy
thuế = biểu lũy tiến từng phần hoặc thuế suất phẳng của quốc gia
```

- [ ] Phụ cấp ăn trưa, đi lại, nhà ở, điện thoại, trang phục, công tác phí có trần miễn thuế riêng; phần vượt trần chịu thuế.
- [ ] Thưởng, hoa hồng, cổ phiếu/RSU, quyền chọn, trợ cấp thôi việc và thu nhập nước ngoài có thời điểm ghi nhận thuế riêng.
- [ ] Người phụ thuộc phải đủ điều kiện, có giấy tờ/đăng ký, không trùng giảm trừ giữa hai người; thay đổi gia đình cập nhật kỳ sau.
- [ ] Cư trú thuế, hiệp định tránh đánh thuế hai lần và visa lao động ảnh hưởng khi làm remote/xuyên biên giới.

### 5.2. Policy mẫu Việt Nam để cân bằng

> Snapshot mô phỏng, phải version hóa và cập nhật khi luật game đổi: giảm trừ bản thân 11.000.000 đ/tháng, người phụ thuộc 4.400.000 đ/tháng; biểu lũy tiến 5%, 10%, 15%, 20%, 25%, 30%, 35% theo bậc thu nhập tính thuế tháng.

- [ ] Thu nhập vãng lai/freelance có thể khấu trừ 10% tại nguồn khi đạt ngưỡng policy, cuối năm quyết toán hoàn/nộp thêm.
- [ ] Quyết toán năm gồm nhiều nguồn thu nhập: lương, cho thuê nhà, đầu tư, creator, kinh doanh; không chỉ lương công ty hiện tại.
- [ ] Hoàn thuế không đến ngay: có hồ sơ, thời gian chờ, bổ sung chứng từ và rủi ro kiểm tra.
- [ ] Gian lận người phụ thuộc, lương hai sổ, nhận tiền mặt né thuế tạo rủi ro truy thu/phạt/danh tiếng, không phải mẹo farm an toàn.

## 6. BHXH, BHYT, BHTN và bảo hiểm nghề nghiệp

### 6.1. Tỷ lệ mẫu Việt Nam

| Quỹ | Người lao động | Người sử dụng lao động | Quyền lợi chính |
|---|---:|---:|---|
| BHXH ốm đau/thai sản | 0% | 3% | Ốm, thai sản, dưỡng sức |
| BHXH hưu trí/tử tuất | 8% | 14% | Lương hưu, tử tuất |
| Tai nạn lao động/bệnh nghề nghiệp | 0% | 0,5% | Tai nạn/bệnh nghề nghiệp |
| BHYT | 1,5% | 3% | Khám chữa bệnh |
| BHTN | 1% | 1% | Trợ cấp thất nghiệp, học nghề |
| **Tổng** | **10,5%** | **21,5%** |  |

- [ ] Mức lương đóng bảo hiểm có sàn/trần theo policy; ví dụ trần BHXH/BHYT thường gắn 20 lần mức lương cơ sở, BHTN gắn lương tối thiểu vùng.
- [ ] Lương đóng bảo hiểm thấp hơn gross giúp net cao hơn ngắn hạn nhưng giảm thai sản/ốm/thất nghiệp/hưu; UI cảnh báo đánh đổi.
- [ ] Phụ cấp nào tính vào lương đóng bảo hiểm phải theo policy, không để công ty tùy tiện loại bỏ toàn bộ.
- [ ] Đóng chậm/nợ bảo hiểm ảnh hưởng chốt sổ, thai sản, thất nghiệp và uy tín doanh nghiệp; người chơi có thể kiểm tra app bảo hiểm.
- [ ] Bảo hiểm tự nguyện, hưu trí bổ sung, bảo hiểm sức khỏe tư nhân là lớp riêng, không thay nghĩa vụ bắt buộc.

### 6.2. Sổ/quá trình đóng

- [ ] Hồ sơ nhân vật hiện số tháng đóng từng quỹ, lương đóng bình quân, công ty đã đóng, khoảng trống và trạng thái chốt sổ.
- [ ] Đổi việc/chuyển quốc gia không xóa lịch sử; chuyển đổi quyền lợi xuyên biên giới chỉ khi policy/hiệp định cho phép.
- [ ] Rút BHXH một lần, bảo lưu, đóng tiếp tự nguyện là lựa chọn có hệ quả hưu trí dài hạn và điều kiện chờ.

## 7. Nghỉ phép, ốm đau, thai sản, chăm con

### 7.1. Nghỉ phép năm và lễ

- [ ] Phép năm tích lũy theo tháng làm việc; mô phỏng Việt Nam tối thiểu 12 ngày/năm điều kiện bình thường, tăng theo thâm niên/môi trường độc hại.
- [ ] Xin nghỉ cần lịch team, mùa cao điểm, bàn giao và phê duyệt NPC; nghỉ không phép ảnh hưởng KPI/kỷ luật.
- [ ] Phép chưa dùng có thể chuyển kỳ, hết hạn hoặc thanh toán khi nghỉ việc theo policy.
- [ ] Nghỉ việc riêng, cưới, tang, khám thai, chăm con ốm có số ngày hưởng lương/bảo hiểm riêng.

### 7.2. Ốm đau/tai nạn

- [ ] Nghỉ ốm cần giấy khám/chứng từ khi vượt ngưỡng; trợ cấp BHXH mẫu Việt Nam thường 75% lương đóng bảo hiểm theo ngày đủ điều kiện, có trần ngày theo thâm niên/bệnh.
- [ ] Công ty có thể trả bổ sung theo phúc lợi; không trả trùng 100% lương + trợ cấp nếu policy không cho phép.
- [ ] Tai nạn lao động/bệnh nghề nghiệp có điều tra, chi phí y tế, suy giảm khả năng lao động, trợ cấp một lần/hằng tháng và trách nhiệm an toàn.
- [ ] Ốm dài ngày ảnh hưởng KPI, thăng chức, nguy cơ chấm dứt hợp lệ và thu nhập gia đình; có đường phục hồi/làm việc điều chỉnh.

### 7.3. Thai sản/chăm con

- [ ] Mang thai không tự động mất việc; khám thai, giảm giờ/công việc nặng, nghỉ trước/sau sinh theo policy và sức khỏe.
- [ ] Mô phỏng Việt Nam: lao động nữ nghỉ thai sản 6 tháng, trợ cấp 100% bình quân lương đóng BHXH 6 tháng trước nghỉ nếu đủ điều kiện đóng; sinh đôi/ba có thêm thời gian theo policy.
- [ ] Người cha/người còn lại có nghỉ chăm con khi vợ/bạn đời sinh, nhận nuôi, sảy thai/phá thai theo luật mô phỏng và giấy tờ.
- [ ] Sau thai sản có giờ cho con bú/giảm giờ, dưỡng sức, bảo vệ việc làm và rủi ro phân biệt đối xử nếu doanh nghiệp vi phạm.
- [ ] NPC bạn đời cũng có thai sản/lương/thu nhập riêng; gia đình thấy dòng tiền giảm/tăng theo tháng, chi phí em bé và bảo hiểm.
- [ ] Have sex/tránh thai/mang thai dùng hệ quan hệ hiện có; payroll chỉ nhận trạng thái thai kỳ đủ điều kiện, không lộ chi tiết riêng tư cho HR ngoài giấy tờ cần thiết.

## 8. Thất nghiệp, thôi việc, sa thải, trợ cấp

- [ ] Nghỉ việc đúng báo trước, bàn giao, thanh toán lương/phép/thưởng đến hạn, chốt bảo hiểm và thư giới thiệu.
- [ ] Sa thải/PIP phải có cảnh báo, bằng chứng KPI, cơ hội cải thiện và quy trình; sa thải trái luật có bồi thường/khiếu nại.
- [ ] Trợ cấp thôi việc/mất việc tính theo thâm niên và bình quân lương, trừ thời gian đã đóng BHTN theo policy.
- [ ] BHTN mẫu Việt Nam: trợ cấp 60% bình quân lương đóng BHTN 6 tháng cuối, thời gian hưởng theo số tháng đóng, có đăng ký tìm việc và báo cáo hằng tháng.
- [ ] Nhận việc mới, từ chối việc phù hợp, không báo cáo hoặc gian lận làm dừng/truy thu trợ cấp.
- [ ] Freelance/gig/thử việc không đủ điều kiện BHTN phải thấy rõ rủi ro khi chọn thu nhập cao hơn.

## 9. Hưu trí và tử tuất

### 9.1. Điều kiện và công thức

- [ ] Tuổi hưu theo quốc gia/năm/giới tính hoặc nhóm nghề độc hại; lộ trình tăng tuổi hưu được version hóa.
- [ ] Lương hưu phụ thuộc số năm đóng, tỷ lệ hưởng, bình quân lương đóng có điều chỉnh trượt giá, nghỉ hưu sớm/muộn và đóng bổ sung.
- [ ] Mô phỏng Việt Nam có thể dùng mốc tối thiểu 20 năm đóng cho hưu hằng tháng trong policy cũ; nếu policy năm game thay đổi, UI hiện điều kiện mới và quyền chuyển tiếp.
- [ ] Nghỉ hưu sớm giảm tỷ lệ, làm việc sau hưu có lương + hưu + thuế/bảo hiểm theo loại hợp đồng.
- [ ] Hưu trí tư nhân/401(k)/pension doanh nghiệp có đóng góp đối ứng, vesting, phí quản lý và rủi ro thị trường.

### 9.2. Tử tuất/thừa kế

- [ ] Nhân vật chết: trợ cấp mai táng/tử tuất cho người phụ thuộc đủ điều kiện, lương/thưởng chưa trả, bảo hiểm và tài sản đi vào thừa kế.
- [ ] Con/cháu tiếp tục chơi nhận quyền lợi theo quan hệ/giấy tờ, không tự động nhận toàn bộ hưu của người chết.
- [ ] Revert trước thời điểm chết khôi phục trạng thái đóng/hưởng nhất quán, không nhân đôi trợ cấp.

## 10. Bảng lương, ngân hàng, ứng lương và khiếu nại

### 10.1. Kỳ trả lương

- [ ] Ngày trả lương cố định theo hợp đồng; chậm lương có thông báo, lãi/bồi thường theo policy và ảnh hưởng uy tín công ty.
- [ ] Trả qua ngân hàng tạo giao dịch net, phí chuyển khoản nếu có và thông báo điện thoại; tiền mặt có biên nhận/rủi ro.
- [ ] Tạm ứng lương giới hạn theo lương đã tích lũy, trừ kỳ sau; vay ứng dụng lãi cao là nợ riêng, không gọi là phúc lợi.
- [ ] Khấu trừ bồi thường thiệt hại, đồng phục, đào tạo, công đoàn, quỹ hưu trí phải có căn cứ và trần khấu trừ.

### 10.2. Khiếu nại

- [ ] Người chơi bấm từng dòng bảng lương để xem công thức, so kỳ trước, hỏi HR/kế toán, gửi khiếu nại hoặc chấp nhận.
- [ ] HR NPC phản ứng theo bằng chứng, tính cách, ngân sách, lịch sử công ty; sửa sai tạo truy lĩnh kỳ sau.
- [ ] Khiếu nại đúng không tự động tăng thân mật lớn; điểm cộng ít và có cooldown/lịch HR.
- [ ] Doanh nghiệp nợ lương/bảo hiểm có storylet tập thể, thanh tra, đình công hợp pháp mô phỏng và lựa chọn ở lại/rời đi.

## 11. Payroll khi người chơi làm chủ doanh nghiệp

- [ ] Tuyển NPC phải ngân sách gross + 21,5% bảo hiểm mẫu + phúc lợi + đào tạo + thiết bị; không chỉ nhìn lương net hứa với nhân viên.
- [ ] Chạy payroll hằng tháng cần dòng tiền, duyệt chấm công/tăng ca/thưởng, khấu trừ thuế và nộp bảo hiểm đúng hạn.
- [ ] Trả lương cao thu hút nhân tài, giảm nghỉ việc; trả thấp/chậm lương tăng turnover, lỗi, khiếu nại và danh tiếng xấu.
- [ ] Sa thải hàng loạt, cắt giờ, chuyển nhân viên thành freelance để né bảo hiểm có rủi ro pháp lý/đạo đức/uy tín.
- [ ] Dashboard doanh nghiệp hiện chi phí lao động/doanh thu, lương trung vị, tỷ lệ tăng ca, nợ bảo hiểm và dự báo quỹ lương 3 tháng.

## 12. UI/UX

- [ ] Màn hình Nghề có thẻ lương gross/net, ngày trả tiếp theo, phép còn lại, tháng đóng bảo hiểm và cảnh báo hợp đồng.
- [ ] Màn hình Bảng lương có biểu đồ waterfall gross → bảo hiểm → thuế → khấu trừ → net; mỗi dòng bấm xem công thức.
- [ ] Bộ mô phỏng offer cho đổi gross, phụ cấp, người phụ thuộc, lương đóng bảo hiểm, tăng ca dự kiến để xem net/chi phí công ty.
- [ ] Lịch năm hiện ngày lương, quyết toán thuế, hạn bảo hiểm, phép hết hạn, đánh giá tăng lương và tuổi hưu dự kiến.
- [ ] Điện thoại có app Ngân hàng, Bảo hiểm, Thuế, HR; thông báo lương về, chậm lương, giấy tờ thai sản/thất nghiệp.
- [ ] Mobile không tràn ngang; số tiền dài dùng định dạng rút gọn nhưng bấm vào thấy số đầy đủ.
- [ ] Màu cảnh báo không chỉ dựa vào màu: có nhãn “Chậm đóng”, “Thiếu giấy tờ”, “Vượt trần tăng ca”.

## 13. Cân bằng độ khó và chống farm

| Độ khó | Payroll |
|---|---|
| Dễ | Offer minh bạch, HR sửa sai nhanh, phúc lợi tốt hơn, ít chậm lương |
| Thường | Thuế/bảo hiểm chuẩn, tăng lương chậm, tăng ca có đánh đổi |
| Khó | Lương đóng bảo hiểm thấp phổ biến hơn, KPI/tăng ca nặng, phúc lợi mỏng, quyết toán phức tạp |
| Sinh tồn | Việc không hợp đồng/chậm lương/nợ bảo hiểm thường gặp, lưới an sinh yếu, chi phí giấy tờ cao |

- [ ] Tăng lương thật 0–5%/năm theo hiệu suất/lạm phát; nhảy lớn qua thăng chức/đổi việc/chứng chỉ.
- [ ] Không farm ứng lương, nghỉ ốm giả, người phụ thuộc giả, tăng ca không duyệt, khiếu nại lặp hoặc đổi việc liên tục để nhận thưởng ký hợp đồng.
- [ ] Reload/revert/export/import giữ nguyên payslip, tháng đóng, phép, trợ cấp và seed; không nhận lương hai lần.
- [ ] Thu nhập creator/freelance/cho thuê/đầu tư cộng vào quyết toán nhưng không tự tạo tháng BHXH nếu không đóng tự nguyện.

## 14. Acceptance tests

### 14.1. Lương và hợp đồng

- [ ] **PAY-01:** Offer 20.000.000 gross hiện net ước tính, bảo hiểm, thuế, chi phí công ty trước khi ký.
- [ ] **PAY-02:** Lương tháng quy đổi lương giờ đúng mẫu số giờ chuẩn của policy/lịch công ty.
- [ ] **PAY-03:** Việc bán thời gian 80 giờ/tháng trả theo giờ thực tế và xét ngưỡng bảo hiểm/thuế.
- [ ] **PAY-04:** Lương sản phẩm dưới sàn tối thiểu được bổ sung/cảnh báo theo policy.
- [ ] **PAY-05:** Hoa hồng bị clawback khi đơn hủy, bảng lương kỳ sau hiện dòng điều chỉnh.
- [ ] **PAY-06:** Thử việc 85% lương chính thức, đúng thời hạn tối đa theo vị trí.
- [ ] **PAY-07:** Qua thử việc mở phúc lợi/phép/bảo hiểm theo hợp đồng, không mở trước hạn.
- [ ] **PAY-08:** Hợp đồng freelance không tự cộng tháng BHXH/BHTN.
- [ ] **PAY-09:** Offer dưới lương tối thiểu vùng bị chặn/cảnh báo rõ.
- [ ] **PAY-10:** Ký hợp đồng có tương tác đọc điều khoản/thương lượng/hỏi HR/từ chối.

### 14.2. Tăng ca và chấm công

- [ ] **PAY-11:** Tăng ca ngày thường tính 150% theo policy mẫu.
- [ ] **PAY-12:** Tăng ca ngày nghỉ hằng tuần tính 200%.
- [ ] **PAY-13:** Tăng ca ngày lễ tính 300%.
- [ ] **PAY-14:** Ca đêm cộng phụ cấp đêm đúng, không nhân trùng sai.
- [ ] **PAY-15:** Vượt trần tăng ca bị chặn hoặc tạo vi phạm/sức khỏe/KPI rõ ràng.
- [ ] **PAY-16:** Nghỉ bù thay tiền tăng ca chỉ áp dụng khi người chơi chọn và policy cho phép.
- [ ] **PAY-17:** Đi muộn/quên chấm công có giải trình, không trừ lương vô căn cứ.
- [ ] **PAY-18:** Đào tạo/họp bắt buộc ngoài giờ được tính công hoặc tăng ca.

### 14.3. Thuế

- [ ] **PAY-19:** Thuế lũy tiến tính đúng từng bậc, không áp thuế suất cao nhất cho toàn bộ thu nhập.
- [ ] **PAY-20:** Giảm trừ bản thân và người phụ thuộc hợp lệ làm giảm thuế đúng công thức.
- [ ] **PAY-21:** Người phụ thuộc trùng giữa hai nhân vật bị chặn.
- [ ] **PAY-22:** Phụ cấp vượt trần miễn thuế phần vượt bị tính thuế.
- [ ] **PAY-23:** Freelance bị khấu trừ tại nguồn và quyết toán cuối năm hoàn/nộp thêm.
- [ ] **PAY-24:** Lương + cho thuê + đầu tư + creator cộng vào quyết toán năm.
- [ ] **PAY-25:** Hoàn thuế có hồ sơ/thời gian chờ, không cộng tiền ngay khi bấm.
- [ ] **PAY-26:** Gian lận thuế có truy thu/phạt/danh tiếng, không farm an toàn.

### 14.4. Bảo hiểm

- [ ] **PAY-27:** Policy mẫu Việt Nam khấu trừ người lao động 10,5% gồm BHXH 8%, BHYT 1,5%, BHTN 1%.
- [ ] **PAY-28:** Chi phí doanh nghiệp cộng phần người sử dụng lao động 21,5% theo policy mẫu.
- [ ] **PAY-29:** Lương đóng bảo hiểm chạm trần thì phần vượt không bị khấu trừ thêm.
- [ ] **PAY-30:** Lương đóng bảo hiểm thấp làm giảm quyền thai sản/ốm/thất nghiệp/hưu và UI cảnh báo.
- [ ] **PAY-31:** Đổi việc giữ lịch sử tháng đóng, khoảng trống hiện rõ.
- [ ] **PAY-32:** Công ty nợ bảo hiểm ảnh hưởng chốt sổ/quyền lợi và có khiếu nại.
- [ ] **PAY-33:** Bảo hiểm tự nguyện/hưu trí bổ sung tách khỏi bắt buộc.
- [ ] **PAY-34:** App bảo hiểm hiện quá trình đóng, lương bình quân và trạng thái từng quỹ.

### 14.5. Nghỉ, ốm, thai sản

- [ ] **PAY-35:** Phép năm tích lũy theo tháng, xin nghỉ cần phê duyệt/bàn giao.
- [ ] **PAY-36:** Phép chưa dùng chuyển kỳ/hết hạn/thanh toán khi nghỉ việc đúng policy.
- [ ] **PAY-37:** Nghỉ ốm đủ giấy tờ nhận trợ cấp đúng tỷ lệ/trần, không trả trùng sai.
- [ ] **PAY-38:** Tai nạn lao động có điều tra, chi phí y tế và trợ cấp suy giảm lao động.
- [ ] **PAY-39:** Thai sản đủ điều kiện nhận trợ cấp theo bình quân lương đóng bảo hiểm và thời gian nghỉ policy.
- [ ] **PAY-40:** Sinh đôi/ba, nhận nuôi, người cha nghỉ chăm con áp dụng đúng điều kiện.
- [ ] **PAY-41:** Sau thai sản có giảm giờ/dưỡng sức/bảo vệ việc làm.
- [ ] **PAY-42:** NPC bạn đời thai sản làm thay đổi dòng tiền hộ gia đình nhất quán.

### 14.6. Thất nghiệp, hưu trí, doanh nghiệp

- [ ] **PAY-43:** Nghỉ việc đúng báo trước thanh toán lương/phép/thưởng và chốt bảo hiểm.
- [ ] **PAY-44:** Sa thải qua PIP có bằng chứng/quy trình; sa thải trái luật có bồi thường/khiếu nại.
- [ ] **PAY-45:** BHTN tính theo bình quân lương đóng và số tháng đóng, có báo cáo tìm việc.
- [ ] **PAY-46:** Nhận việc mới dừng BHTN; gian lận bị truy thu.
- [ ] **PAY-47:** Đủ tuổi/năm đóng nhận hưu hằng tháng đúng công thức policy.
- [ ] **PAY-48:** Nghỉ hưu sớm giảm tỷ lệ; làm việc sau hưu tính lương/thuế/bảo hiểm riêng.
- [ ] **PAY-49:** Tử tuất/mai táng trả cho người phụ thuộc đủ điều kiện và vào thừa kế đúng phần.
- [ ] **PAY-50:** Doanh nghiệp người chơi chạy payroll cho NPC gồm gross, bảo hiểm chủ, thuế khấu trừ và dòng tiền.
- [ ] **PAY-51:** Chậm lương/nợ bảo hiểm làm giảm uy tín, tăng nghỉ việc/khiếu nại.
- [ ] **PAY-52:** Chuyển nhân viên thành freelance để né bảo hiểm tạo rủi ro pháp lý/uy tín.

### 14.7. UI, save và chống farm

- [ ] **PAY-53:** Bảng lương waterfall gross → bảo hiểm → thuế → net, bấm dòng xem công thức.
- [ ] **PAY-54:** Bộ mô phỏng offer đổi người phụ thuộc/phụ cấp/lương đóng bảo hiểm cập nhật net ngay.
- [ ] **PAY-55:** Thông báo điện thoại lương về/chậm lương/quyết toán/bảo hiểm khớp ledger.
- [ ] **PAY-56:** Reload không nhân đôi lương, thưởng, trợ cấp hoặc tháng đóng.
- [ ] **PAY-57:** Revert về trước kỳ lương khôi phục tiền/phép/bảo hiểm nhất quán.
- [ ] **PAY-58:** Export/import giữ payslip, hợp đồng, người phụ thuộc và lịch sử đóng.
- [ ] **PAY-59:** Spam HR xin tăng lương/ứng lương bị giới hạn ngày, điểm cộng ít và giảm lặp.
- [ ] **PAY-60:** Lái UI thật trọn luồng offer → ký hợp đồng → thử việc → bảng lương → tăng ca → quyết toán → nghỉ ốm/thai sản hoặc thất nghiệp → hưu trí trên desktop/mobile, 0 lỗi console, 0 tràn ngang.

## 15. Thứ tự triển khai

1. **Đợt 1:** `PayrollPolicy`, hợp đồng, lương giờ/tháng, gross-net, thuế lũy tiến, BHXH/BHYT/BHTN mẫu, bảng lương và ngân hàng.
2. **Đợt 2:** Thử việc, chấm công, tăng ca/ca đêm, phép, ốm, thai sản, thất nghiệp, khiếu nại và app điện thoại.
3. **Đợt 3:** Hưu trí/tử tuất, quyết toán đa nguồn, payroll doanh nghiệp người chơi, policy nhiều quốc gia và storylet thanh tra/đình công/nợ bảo hiểm.
