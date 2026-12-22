# Một Đời — Thiết kế nghề nghiệp sâu

> Mục đích: biến nghề nghiệp từ “chọn việc → nhận lương → bấm training” thành một hệ mô phỏng có cạnh tranh, điều kiện đầu vào, quá trình tuyển dụng, KPI, nhiệm vụ theo bối cảnh, đồng nghiệp NPC, đánh giá, thăng chức, tăng lương, PIP và sa thải. Tài liệu này là đặc tả triển khai/nghiệm thu, không tự chứng minh tính năng đã có trong game.

## 0. Nguyên tắc thiết kế

### 0.1. Khó nhưng công bằng

- [ ] Vị trí tốt phải khó vào vì **điều kiện thật**: bằng cấp, chứng chỉ, giấy phép, kinh nghiệm, portfolio, kỹ năng, ngôn ngữ, sức khỏe, lý lịch, quan hệ giới thiệu và số lượng ứng viên cạnh tranh.
- [ ] Người chơi luôn thấy trước: yêu cầu bắt buộc, yêu cầu ưu tiên, mức độ cạnh tranh, các vòng tuyển, thời gian chờ, chi phí chuẩn bị và khoảng lương.
- [ ] Không dùng một lần tung xúc xắc quyết định toàn bộ. Kết quả tuyển dụng là tổng của hồ sơ, bài test/casting, phỏng vấn, giới thiệu, trạng thái nhân vật và biến động thị trường có giới hạn.
- [ ] Trượt tuyển phải có phản hồi hữu ích: thiếu bằng/chứng chỉ, test yếu ở kỹ năng nào, trả lời phỏng vấn chưa thuyết phục, kinh nghiệm chưa đủ, đối thủ mạnh hơn hoặc vị trí đã đóng.
- [ ] Có đường vòng hợp lý: thực tập, học việc, việc bán thời gian, freelance, dự án cá nhân, khóa học, chứng chỉ, mentor, giới thiệu nội bộ, chuyển ngành gần.
- [ ] Độ khó Dễ/Thường/Khó/Sinh tồn thay đổi cạnh tranh, KPI, tỷ lệ thăng chức, nguy cơ PIP/sa thải và biến động thu nhập; không thay đổi khóa tuổi, đồng thuận hay an toàn nội dung.
- [ ] Mọi quyết định lớn có cảnh báo trước và hệ quả trì hoãn: nhận việc lương cao nhưng KPI nặng, ký hợp đồng độc quyền, làm thêm giờ, nhận dự án vượt năng lực, gian lận KPI, nhảy việc liên tục.

### 0.2. Nghề là một vòng đời, không phải một nút

Vòng lặp chính:

```text
Học/tích lũy bằng chứng năng lực
  → tìm vị trí phù hợp
  → nộp CV/portfolio
  → sàng lọc hồ sơ
  → test/casting/thử việc
  → phỏng vấn nhiều vòng
  → thương lượng offer
  → thử việc/onboarding
  → nhận KPI và nhiệm vụ theo bối cảnh
  → làm việc với NPC, training, xử lý biến cố
  → đánh giá quý/năm
  → tăng lương/thưởng/thăng chức/PIP/sa thải
  → chuyển việc, chuyển ngành, khởi nghiệp hoặc nghỉ hưu
```

- [ ] Mỗi nghề có cấp bậc, dải lương, yêu cầu đầu vào, kỹ năng lõi, KPI, nhiệm vụ mẫu, rủi ro, lộ trình thăng tiến và nghề chuyển đổi gần.
- [ ] Mỗi công ty/tổ chức có quy mô, ngành, văn hóa, tình hình tài chính, phòng ban, quản lý, đồng nghiệp NPC, ngân sách tuyển dụng/thăng chức và mức độ ổn định.
- [ ] Nhân vật có hồ sơ nghề bền vững: học vấn, chứng chỉ, kinh nghiệm theo ngành, portfolio, thành tích, kỷ luật, người giới thiệu, lịch sử lương và lý do nghỉ việc.
- [ ] NPC đồng nghiệp không phải tên trang trí: họ có cấp bậc, kỹ năng, KPI, tính cách, quan hệ, tham vọng, lịch trình, ký ức và có thể cạnh tranh/hỗ trợ/thăng chức/nghỉ việc.

### 0.3. Trạng thái tuổi và điều kiện lao động

- [ ] 0 tuổi: nghề `null`, UI ghi “Chưa có nghề”; không KPI, lương, phỏng vấn hay nhiệm vụ nghề.
- [ ] Trẻ em/học sinh: trạng thái chính là học tập; việc bán thời gian chỉ mở khi đủ tuổi lao động theo quốc gia, có giới hạn giờ và không ảnh hưởng vô lý tới học tập/sức khỏe.
- [ ] Nghề nguy hiểm, lái xe thương mại, y tế, pháp lý, tài chính, hàng không, an ninh, casino/mặt tối và creator 18+ có khóa tuổi/giấy phép riêng.
- [ ] Bằng cấp/chứng chỉ có ngày cấp, nơi cấp, hạn hiệu lực, điều kiện gia hạn và khả năng bị đình chỉ/thu hồi.
- [ ] Kinh nghiệm không chỉ là số năm: tách kinh nghiệm ngành, kinh nghiệm vị trí, kinh nghiệm quản lý, dự án nổi bật và độ mới của kỹ năng.

---

## 1. Mô hình dữ liệu cốt lõi

### 1.1. Hồ sơ nghề của nhân vật

```ts
type CareerProfile = {
  education: EducationRecord[];
  certificates: CertificateRecord[];
  licenses: LicenseRecord[];
  experienceByIndustry: Record<string, number>; // tháng quy đổi
  experienceByRole: Record<string, number>;
  portfolio: PortfolioItem[];
  achievements: Achievement[];
  disciplinaryRecords: DisciplinaryRecord[];
  references: Reference[];
  employmentHistory: EmploymentRecord[];
  currentJobId?: string;
  reputationByIndustry: Record<string, number>; // 0..100
  professionalNetwork: string[]; // NPC ids
  burnout: number; // 0..100
  jobSearchFatigue: number; // 0..100
};
```

- [ ] Portfolio có loại bằng chứng: dự án, sản phẩm, phim, bài hát, thiết kế, mã nguồn, doanh số, giải thưởng, lượt xem, khách hàng, ca bệnh mô phỏng, hồ sơ vụ việc hư cấu.
- [ ] Mỗi bằng chứng có chất lượng, độ liên quan, thời gian tạo, người xác nhận và mức công khai.
- [ ] CV tự sinh từ hồ sơ thật; người chơi chọn nhấn mạnh học vấn, kinh nghiệm, kỹ năng hoặc thành tích. Không thể ghi bằng/chứng chỉ không có mà không tạo rủi ro gian lận.
- [ ] Có lựa chọn khai gian CV/portfolio: tăng cơ hội ngắn hạn nhưng có xác suất kiểm tra lý lịch, bị rút offer, sa thải, giảm danh tiếng hoặc pháp lý tùy ngành.

### 1.2. Vị trí tuyển dụng

```ts
type JobPosting = {
  id: string;
  companyId: string;
  departmentId: string;
  roleId: string;
  level: number;
  title: string;
  location: LocationRef;
  workMode: "onsite" | "hybrid" | "remote";
  employmentType: "full_time" | "part_time" | "contract" | "internship" | "freelance";
  salaryBand: [number, number];
  requiredEducation?: string;
  requiredCertificates: string[];
  requiredLicenses: string[];
  minExperienceMonths: number;
  requiredSkills: Record<string, number>;
  preferredSkills: Record<string, number>;
  languageRequirements: Record<string, number>;
  applicantCount: number;
  competitionLevel: number; // 0..100
  hiringStages: HiringStage[];
  deadline: GameDateTime;
  status: "open" | "screening" | "interviewing" | "filled" | "closed" | "frozen";
};
```

- [ ] Tin tuyển dụng có hạn nộp, số lượng ứng viên, độ cạnh tranh, người tuyển dụng NPC và trạng thái thay đổi theo thời gian.
- [ ] Vị trí cấp cao ít xuất hiện hơn, yêu cầu thành tích/quản lý/chứng chỉ và thường cần giới thiệu hoặc headhunter.
- [ ] Công ty khó khăn có thể đóng băng tuyển dụng, rút offer, cắt giảm nhân sự hoặc phá sản; có tín hiệu báo trước qua tin tức/nội bộ.
- [ ] Lương hiển thị theo quốc gia/thành phố, tiền tệ, chu kỳ trả, thưởng, phúc lợi, giờ làm, ca đêm, đi công tác và điều khoản thử việc.

### 1.3. Công việc hiện tại

```ts
type Employment = {
  id: string;
  companyId: string;
  departmentId: string;
  roleId: string;
  level: number;
  managerNpcId?: string;
  teamNpcIds: string[];
  startDate: GameDateTime;
  probationEndsAt?: GameDateTime;
  salary: number;
  workload: number; // 0..100
  performanceScore: number; // 0..100
  promotionReadiness: number; // 0..100
  pip?: PerformanceImprovementPlan;
  kpis: KpiState[];
  activeTasks: CareerTask[];
  warnings: WarningRecord[];
  status: "probation" | "active" | "pip" | "suspended" | "resigned" | "fired" | "laid_off" | "retired";
};
```

---

## 2. State machine tuyển dụng

```text
DISCOVERED
  → PREPARING_APPLICATION
  → APPLIED
  → CV_SCREENING
      ├─ REJECTED_CV
      └─ TEST_OR_CASTING
            ├─ REJECTED_TEST
            └─ INTERVIEW_1
                  ├─ REJECTED_INTERVIEW
                  └─ INTERVIEW_2_OR_PANEL
                        ├─ REJECTED_FINAL
                        └─ REFERENCE_AND_BACKGROUND_CHECK
                              ├─ OFFER_WITHDRAWN
                              └─ OFFER
                                    ├─ DECLINED
                                    ├─ NEGOTIATING
                                    └─ ACCEPTED → ONBOARDING → PROBATION
```

### 2.1. Quy tắc chuyển trạng thái

- [ ] Không bỏ qua vòng bắt buộc trừ khi có giới thiệu rất mạnh, headhunter cấp cao hoặc vị trí nội bộ; vẫn phải kiểm tra bằng/chứng chỉ/giấy phép bắt buộc.
- [ ] Mỗi vòng tốn thời gian game và năng lượng; lịch phỏng vấn có thể xung đột lịch học/làm/hẹn hò/gia đình.
- [ ] Người chơi có thể rút hồ sơ, hoãn phỏng vấn một lần, xin phản hồi, thương lượng lương/ngày bắt đầu/làm remote.
- [ ] NPC tuyển dụng nhớ lần ứng tuyển trước; nộp lại quá sớm vào cùng vị trí bị giảm điểm, nhưng sau khi bổ sung kỹ năng/chứng chỉ có thể cải thiện.
- [ ] Offer có hạn trả lời; chờ quá lâu có thể mất vị trí.
- [ ] Nhận việc mới khi đang có việc cũ tạo lựa chọn báo trước, bàn giao, vi phạm hợp đồng, mất thưởng hoặc bị giữ lương theo luật mô phỏng.

### 2.2. Điểm hồ sơ minh bạch

Điểm sàng lọc CV thang 0–100:

```text
CVScore =
  25 × EducationFit
+ 20 × CertificateFit
+ 25 × ExperienceFit
+ 20 × SkillFit
+ 10 × PortfolioFit
+ ReferralBonus (0..8)
- GapPenalty (0..8)
- FraudRiskPenalty (0..20, chỉ khi bị phát hiện dấu hiệu)
```

Trong đó mỗi `Fit` nằm trong 0–1:

```text
EducationFit = min(1, educationLevel / requiredEducationLevel)
CertificateFit = requiredCertificatesMet / requiredCertificatesTotal
ExperienceFit = min(1, relevantExperienceMonths / minExperienceMonths)
SkillFit = weightedAverage(min(1, playerSkill / requiredSkill))
PortfolioFit = relevance × quality × recency
```

- [ ] Thiếu điều kiện bắt buộc như giấy phép hành nghề, bằng tối thiểu hoặc tuổi lao động là **hard gate**: không qua vòng CV dù điểm khác cao.
- [ ] Thiếu điều kiện ưu tiên chỉ giảm điểm.
- [ ] Ngưỡng qua CV tăng theo cạnh tranh và độ khó:

```text
CVPassThreshold = baseThreshold(roleLevel)
                + competitionLevel × 0.18
                + difficultyModifier
                - referralStrength × 0.06
```

- [ ] UI không cần lộ toàn bộ công thức thô, nhưng phải hiện các yếu tố chính: “Hồ sơ mạnh: kinh nghiệm; yếu: thiếu chứng chỉ X; cạnh tranh: cao”.
- [ ] Sau khi trượt, người chơi nhận 1–3 lý do chính và gợi ý cải thiện cụ thể.

### 2.3. Test, bài tập, casting, thử việc ngắn

| Nhóm nghề | Hình thức kiểm tra |
|---|---|
| Công nghệ | Bài thuật toán, debug, system design, code review, take-home project |
| Y tế | Tình huống lâm sàng mô phỏng, an toàn người bệnh, giao tiếp, kiểm tra giấy phép |
| Pháp lý | Phân tích vụ việc hư cấu, đạo đức nghề, soạn luận điểm, tranh biện |
| Tài chính/kế toán | Bài toán số liệu, phát hiện sai lệch, rủi ro, tuân thủ |
| Kinh doanh/bán hàng | Pitch, xử lý phản đối, lập kế hoạch doanh số, role-play khách hàng |
| Marketing/creator | Ý tưởng chiến dịch, phân tích chỉ số, sản xuất nội dung mẫu |
| Diễn viên/ca sĩ | Casting, đọc thoại, hát, nhảy, chemistry test, portfolio |
| Giáo dục | Dạy thử, xử lý lớp học, thiết kế bài học |
| Kỹ thuật/xây dựng | Đọc bản vẽ, an toàn lao động, xử lý sự cố |
| Dịch vụ/shipper/tài xế | Định hướng, an toàn, xử lý khách hàng, kiểm tra giấy phép/phương tiện |
| Thể thao/esports | Tryout, thể lực, chiến thuật, phản xạ, teamwork |
| Khởi nghiệp/doanh nghiệp | Pitch nhà đầu tư, mô hình kinh doanh, dòng tiền, đội ngũ |

Điểm test:

```text
TestScore =
  55 × CoreSkillPerformance
+ 20 × ProblemSolving
+ 15 × Communication
+ 10 × Preparation
- StressPenalty
- FatiguePenalty
+ boundedRandom(-5..5, seed)
```

- [ ] Chuẩn bị trước test tốn thời gian/tiền nhưng tăng điểm; học tủ có hiệu quả giảm dần.
- [ ] Gian lận test có thể qua vòng nhưng tạo rủi ro bị phát hiện ở phỏng vấn/thử việc.
- [ ] Casting diễn viên/ca sĩ phụ thuộc ngoại hình phù hợp vai, diễn xuất/giọng, chemistry với NPC, danh tiếng, lịch trống và đạo diễn/công ty sản xuất.
- [ ] Bài take-home dài tạo đánh đổi thời gian, sức khỏe, quan hệ và công việc hiện tại.

### 2.4. Phỏng vấn nhiều câu

- [ ] Phỏng vấn gồm 3–7 câu tùy cấp bậc: giới thiệu, chuyên môn, tình huống, hành vi, văn hóa công ty, lương/kỳ vọng, câu hỏi ngược.
- [ ] Mỗi câu có 3–5 lựa chọn trả lời hoặc nhập tự do được chấm theo từ khóa/ý; không có một đáp án đúng tuyệt đối cho mọi công ty.
- [ ] NPC phỏng vấn có phong cách: kỹ thuật, thân thiện, áp lực cao, chú trọng văn hóa, chú trọng số liệu, hoài nghi khoảng trống CV.
- [ ] Câu trả lời được chấm theo:

```text
InterviewScore =
  30 × RoleKnowledge
+ 25 × EvidenceFromExperience
+ 20 × Communication
+ 15 × CultureFit
+ 10 × Confidence
- ContradictionPenalty
- ArroganceOrDishonestyPenalty
```

- [ ] Người chơi có thể thừa nhận thiếu kinh nghiệm nhưng đưa kế hoạch học; hiệu quả tùy NPC/công ty.
- [ ] Thương lượng lương quá cao giảm xác suất offer hoặc đổi thành thưởng KPI; thương lượng khéo dựa trên offer cạnh tranh, kỹ năng hiếm và ngân sách công ty.
- [ ] Phỏng vấn cấp quản lý có panel NPC, câu hỏi chiến lược, xung đột đội nhóm, ngân sách và đạo đức.
- [ ] Sau phỏng vấn có thời gian chờ; NPC có thể nhắn bổ sung tài liệu, hẹn vòng tiếp theo hoặc từ chối lịch sự.

### 2.5. Offer và thử việc

```text
OfferSalary = clamp(
  salaryBandMin + (salaryBandMax - salaryBandMin) × candidateValue,
  salaryBandMin,
  salaryBandMax
)

candidateValue =
  0.35 × CVScore/100
+ 0.30 × TestScore/100
+ 0.25 × InterviewScore/100
+ 0.10 × MarketScarcity
```

- [ ] Offer gồm lương, thưởng, phúc lợi, giờ làm, địa điểm, thử việc, KPI ban đầu, quản lý trực tiếp và điều khoản độc quyền/cạnh tranh.
- [ ] Thử việc kéo dài 1–6 tháng game tùy nghề/quốc gia; KPI thử việc rõ ràng, có mentor NPC và đánh giá giữa kỳ.
- [ ] Không đạt thử việc có thể bị chấm dứt, gia hạn thử việc, chuyển vị trí thấp hơn hoặc vào PIP.
- [ ] Qua thử việc mở phúc lợi đầy đủ, tăng lương nhỏ hoặc thưởng ký hợp đồng nếu đã thỏa thuận.

---

## 3. KPI, nhiệm vụ và bối cảnh công việc

### 3.1. Cấu trúc KPI

```ts
type KpiState = {
  id: string;
  name: string;
  category: "output" | "quality" | "revenue" | "customer" | "team" | "learning" | "compliance" | "safety";
  target: number;
  current: number;
  unit: string;
  weight: number; // tổng trọng số = 100
  period: "week" | "month" | "quarter" | "project";
  deadline: GameDateTime;
  stretchTarget?: number;
  minimumAcceptable: number;
};
```

- [ ] Mỗi vị trí có 3–6 KPI, không biến mọi nghề thành “doanh số”.
- [ ] KPI có mục tiêu tối thiểu, mục tiêu đạt, mục tiêu vượt; UI hiện tiến độ, hạn chót, yếu tố đang kéo tụt và hành động cải thiện.
- [ ] KPI thay đổi theo cấp bậc, mùa vụ, tình hình công ty, dự án, quản lý và độ khó.
- [ ] KPI quá tải tạo lựa chọn: làm thêm giờ, xin hỗ trợ, thương lượng giảm mục tiêu, tự động hóa, thuê ngoài, cắt chất lượng, gian lận số liệu hoặc chấp nhận trượt.
- [ ] Đạt KPI bằng cách gây hại đồng nghiệp/khách hàng có hệ quả danh tiếng, kỷ luật và quan hệ.

### 3.2. Nhiệm vụ công việc

```ts
type CareerTask = {
  id: string;
  title: string;
  context: string;
  type: "routine" | "project" | "urgent" | "client" | "team" | "learning" | "compliance" | "creative";
  difficulty: number; // 1..10
  estimatedHours: number;
  deadline: GameDateTime;
  requiredSkills: Record<string, number>;
  collaborators: string[]; // NPC ids
  kpiEffects: Record<string, number>;
  choices: CareerChoice[];
  delayedConsequences: DelayedConsequence[];
  status: "available" | "active" | "blocked" | "done" | "failed" | "delegated";
};
```

- [ ] Nhiệm vụ có bối cảnh cụ thể, người giao việc, đồng nghiệp liên quan, hạn chót, tài nguyên, rủi ro và lựa chọn đánh đổi.
- [ ] Nhiệm vụ thường xuyên tạo nhịp đời thường; nhiệm vụ dự án tạo bước ngoặt; nhiệm vụ khẩn cấp tạo áp lực nhưng có khoảng lặng hồi phục sau đó.
- [ ] Người chơi có thể tự làm, nhờ NPC, giao việc nếu là quản lý, xin gia hạn, thương lượng phạm vi, dùng công cụ/AI, học kỹ năng trước hoặc từ chối.
- [ ] Kết quả nhiệm vụ phụ thuộc kỹ năng, năng lượng, stress, công cụ/tài sản, quan hệ đồng nghiệp, chất lượng quản lý và biến cố thị trường.
- [ ] Hoàn thành nhiệm vụ tạo bằng chứng portfolio, ký ức NPC, điểm KPI, kỹ năng và cơ hội dự án lớn hơn.

Điểm hoàn thành nhiệm vụ:

```text
TaskScore =
  45 × SkillMatch
+ 20 × Preparation
+ 15 × Collaboration
+ 10 × ToolQuality
+ 10 × EnergyState
- OverloadPenalty
- InterruptionPenalty
+ boundedRandom(-6..6, seed)
```

Phân loại:

| TaskScore | Kết quả |
|---:|---|
| ≥ 90 | Xuất sắc, có thể mở cơ hội/thành tích |
| 75–89 | Tốt, đạt KPI |
| 60–74 | Đạt tối thiểu, còn điểm cần sửa |
| 45–59 | Chưa đạt, cần làm lại/hỗ trợ |
| < 45 | Thất bại hoặc sự cố đáng kể |

### 3.3. Training và học hỏi trong công việc

- [ ] Training gồm: onboarding, mentor kèm cặp, khóa nội bộ, chứng chỉ, hội thảo, học online, luyện kỹ năng, shadowing NPC cấp cao, luân chuyển phòng ban.
- [ ] Training tốn thời gian/tiền/năng lượng; một số khóa do công ty trả nhưng ràng buộc cam kết làm việc.
- [ ] Học kỹ năng có đường cong giảm dần, quên kỹ năng nếu lâu không dùng, thực hành qua nhiệm vụ mới củng cố.
- [ ] Mentor NPC có chuyên môn, tính cách, lịch trống và mức sẵn lòng; quan hệ tốt mở dự án khó và giới thiệu thăng chức.
- [ ] Thi chứng chỉ có lệ phí, lịch thi, điểm đậu, thi lại, hạn hiệu lực và rủi ro gian lận.
- [ ] Training không tự động tăng lương; nó mở điều kiện nhiệm vụ/vị trí và tăng điểm đánh giá khi áp dụng được vào KPI.

### 3.4. Biến cố và bối cảnh công việc

- [ ] Biến cố vi mô: họp kéo dài, khách đổi yêu cầu, đồng nghiệp nhờ hỗ trợ, hệ thống lỗi, kẹt xe, sếp khen, ăn trưa cùng team.
- [ ] Biến cố chu kỳ: đánh giá quý, mùa cao điểm, kiểm toán, ra mắt sản phẩm, tuyển dụng, cắt ngân sách, lễ công ty.
- [ ] Biến cố bước ngoặt: dự án lớn, tái cấu trúc, sáp nhập, công ty khó khăn, quản lý mới, scandal, cơ hội chuyển chi nhánh/quốc gia, đề nghị từ đối thủ.
- [ ] Mỗi biến cố có lựa chọn lợi ích/chi phí rõ ràng, không có đáp án hoàn hảo tuyệt đối.
- [ ] NPC nhớ cách người chơi xử lý khủng hoảng, hỗ trợ đồng nghiệp, nhận lỗi, đổ lỗi, bảo vệ team hoặc ưu tiên KPI cá nhân.

---

## 4. Đánh giá, thăng chức, tăng lương, PIP, sa thải

### 4.1. Điểm hiệu suất

```text
PerformanceScore =
  40 × KpiAchievement
+ 20 × TaskQuality
+ 15 × Collaboration
+ 10 × LearningAndGrowth
+ 10 × Reliability
+ 5 × Initiative
- DisciplinePenalty
- CompliancePenalty
```

```text
KpiAchievement = Σ(weight_i × clamp(current_i / target_i, 0, 1.2)) / Σ(weight_i)
```

- [ ] Đánh giá theo quý và năm; có tự đánh giá, quản lý đánh giá, đồng nghiệp phản hồi và bằng chứng nhiệm vụ.
- [ ] Quản lý NPC có thiên kiến/phong cách riêng nhưng phải có tín hiệu: thiên về số liệu, quan hệ, đổi mới, tuân thủ, làm thêm giờ hoặc bảo vệ team.
- [ ] Người chơi có thể chuẩn bị hồ sơ thành tích, xin phản hồi, phản biện đánh giá, thương lượng KPI kỳ sau.
- [ ] Đánh giá không chỉ dựa KPI: chất lượng, đạo đức, an toàn, khách hàng và teamwork đều có trọng số.

### 4.2. Thăng chức

Điều kiện thăng chức gồm đồng thời:

1. Đạt thời gian tối thiểu ở cấp hiện tại hoặc thành tích đặc biệt.
2. PerformanceScore đạt ngưỡng trong ít nhất 2 kỳ gần nhất, trừ thăng chức đột xuất có lý do.
3. Kỹ năng/chứng chỉ/bằng cấp của cấp tiếp theo đạt yêu cầu.
4. Có vị trí trống hoặc công ty đủ ngân sách tạo vị trí.
5. Quản lý/mentor ủng hộ hoặc người chơi tự ứng tuyển nội bộ.
6. Không đang trong PIP/kỷ luật nghiêm trọng.

```text
PromotionReadiness =
  35 × PerformanceScore/100
+ 25 × NextLevelSkillFit
+ 15 × TenureFit
+ 15 × ManagerSupport
+ 10 × BusinessNeed
- DisciplinePenalty
```

| PromotionReadiness | Trạng thái |
|---:|---|
| ≥ 85 | Sẵn sàng cao, có thể được đề cử |
| 70–84 | Gần sẵn sàng, cần một dự án/chứng chỉ nữa |
| 55–69 | Đang phát triển |
| < 55 | Chưa sẵn sàng |

- [ ] Thăng chức có phỏng vấn nội bộ/panel, bài tập cấp cao hoặc dự án chứng minh năng lực.
- [ ] Thăng chức tăng lương, trách nhiệm, KPI, số NPC báo cáo, áp lực và kỳ vọng; không chỉ đổi danh xưng.
- [ ] Có lộ trình chuyên gia và quản lý tách riêng: Senior Specialist/Principal không bắt buộc quản lý người.
- [ ] Bị từ chối thăng chức có lý do và kế hoạch phát triển; có thể ở lại, chuyển team, nhảy việc hoặc khởi nghiệp.
- [ ] Đồng nghiệp NPC cũng thăng chức, tạo cạnh tranh, trống vị trí, thay đổi quản lý và quan hệ quyền lực.

### 4.3. Tăng lương và thưởng

```text
RaisePercent =
  baseInflationAdjustment
+ performanceBonusRate
+ marketAdjustment
+ promotionIncrease
- companyHardshipPenalty
```

- [ ] Tăng lương thường niên phụ thuộc hiệu suất, lạm phát, dải lương, ngân sách công ty và thị trường lao động.
- [ ] Thưởng KPI/dự án có công thức và điều kiện chi trả; nghỉ việc trước ngày chi thưởng có thể mất thưởng.
- [ ] Người chơi có thể xin tăng lương bằng bằng chứng thành tích, offer đối thủ, chứng chỉ mới hoặc trách nhiệm tăng.
- [ ] Lương cao hơn dải vị trí khiến tăng tiếp khó hơn; chuyển công ty có thể tăng nhanh nhưng mất thâm niên/quan hệ/phúc lợi.
- [ ] Phúc lợi gồm bảo hiểm, nghỉ phép, đào tạo, cổ phiếu/thưởng dài hạn, hỗ trợ nhà ở/đi lại, thiết bị, lương hưu.

### 4.4. Cảnh báo, PIP và sa thải

State machine hiệu suất:

```text
GOOD_STANDING
  → COACHING
  → VERBAL_WARNING
  → WRITTEN_WARNING
  → PIP
      ├─ PIP_PASSED → GOOD_STANDING
      ├─ PIP_EXTENDED
      ├─ DEMOTED_OR_TRANSFERRED
      └─ TERMINATED
```

- [ ] PIP có lý do, KPI cải thiện, thời hạn, mentor/quản lý theo dõi, lịch check-in và tiêu chí đạt/trượt rõ ràng.
- [ ] Nguyên nhân PIP: KPI thấp kéo dài, chất lượng kém, vắng mặt, xung đột, vi phạm quy trình, khách hàng phàn nàn, kỹ năng lỗi thời.
- [ ] Người chơi có thể cải thiện, xin hỗ trợ, chuyển team, thương lượng nghỉ việc, khiếu nại quản lý thiên vị hoặc tìm việc mới.
- [ ] Sa thải ngay chỉ cho vi phạm nghiêm trọng có bằng chứng: gian lận lớn, bạo lực, quấy rối, tiết lộ bí mật, nguy hiểm an toàn; vẫn có điều tra/khiếu nại tùy bối cảnh.
- [ ] Cắt giảm nhân sự do công ty khó khăn khác sa thải vì hiệu suất; có trợ cấp, bảo hiểm thất nghiệp, thư giới thiệu và tác động danh tiếng khác nhau.
- [ ] Sau mất việc có áp lực tài chính, tìm việc, học lại, freelance, hỗ trợ gia đình/bạn bè và nguy cơ trầm cảm/burnout; luôn có đường phục hồi.

### 4.5. Nghỉ việc và chuyển ngành

- [ ] Nghỉ việc có báo trước, bàn giao, phỏng vấn nghỉ việc, giữ quan hệ NPC và khả năng quay lại công ty cũ.
- [ ] Nhảy việc quá thường xuyên giảm điểm hồ sơ ở một số công ty nhưng có thể tăng lương/kỹ năng nếu có thành tích.
- [ ] Chuyển ngành giữ một phần kỹ năng chuyển đổi: giao tiếp, quản lý dự án, bán hàng, dữ liệu, sáng tạo, ngoại ngữ.
- [ ] Nghỉ hưu phụ thuộc tuổi, tiết kiệm, lương hưu, sức khỏe; có thể làm bán thời gian, mentor, cố vấn, khởi nghiệp nhỏ.

---

## 5. Mẫu sâu: diễn viên đóng phim A/B/C

### 5.1. Điều kiện vào nghề

- [ ] Không bắt buộc bằng đại học cho mọi vai, nhưng trường sân khấu/điện ảnh, lớp diễn xuất, portfolio, showreel và kinh nghiệm sân khấu/quảng cáo tăng điểm hồ sơ.
- [ ] Vai chính/phim lớn yêu cầu danh tiếng, diễn xuất, ngoại hình phù hợp vai, chemistry, lịch trống, khả năng ngôn ngữ/giọng, kỹ năng đặc biệt và đôi khi điều khoản độc quyền.
- [ ] Người mới bắt đầu từ quần chúng, vai nhỏ, quảng cáo, web drama, sân khấu, phim độc lập; không nhảy thẳng vai chính bom tấn nếu không có biến cố/talent hiếm.
- [ ] Có agent/quản lý NPC, công ty quản lý, casting director, đạo diễn, nhà sản xuất; quan hệ mở cơ hội nhưng cũng tạo ràng buộc/áp lực.

### 5.2. Dự án phim

```ts
type FilmProject = {
  id: string;
  title: string;
  tier: "indie" | "web" | "tv" | "commercial" | "blockbuster";
  genre: string;
  roleType: "extra" | "supporting" | "co_lead" | "lead" | "villain" | "cameo";
  budgetLevel: number;
  shootingWeeks: number;
  location: LocationRef;
  directorNpcId: string;
  castNpcIds: string[];
  requiredSkills: Record<string, number>;
  pay: number;
  famePotential: number;
  artisticPotential: number;
  controversyRisk: number;
  status: "casting" | "pre_production" | "shooting" | "post_production" | "released" | "cancelled";
};
```

- [ ] Người chơi có thể đóng nhiều phim A/B/C nối tiếp hoặc chồng lịch; nhận quá nhiều dự án gây mệt, giảm chất lượng, xung đột lịch và scandal.
- [ ] Mỗi phim có giai đoạn: casting → đọc kịch bản → tập luyện → quay → quảng bá → phát hành → đánh giá/doanh thu/giải thưởng.
- [ ] Bối cảnh quay: cảnh cảm xúc, hành động, hôn/thân mật fade-to-black khi người lớn đồng thuận, quay đêm, thời tiết xấu, đạo diễn khó tính, bạn diễn xung đột, fan tại trường quay, rò rỉ ảnh.
- [ ] Training: diễn xuất, thoại, giọng, nhảy, võ thuật, cưỡi ngựa/lái xe theo vai, ngoại ngữ, giữ thể hình, truyền thông.
- [ ] Giao tiếp NPC: đạo diễn, bạn diễn, biên kịch, nhà sản xuất, agent, báo chí, fan; lựa chọn ảnh hưởng chemistry, danh tiếng, cơ hội phim sau và quan hệ cá nhân.
- [ ] Kết quả phim không chỉ do diễn viên: kịch bản, đạo diễn, ngân sách, marketing, thời điểm phát hành, cạnh tranh và scandal đều tác động.

Điểm casting diễn viên:

```text
CastingScore =
  30 × ActingSkill
+ 20 × RoleFit
+ 15 × Chemistry
+ 15 × PortfolioQuality
+ 10 × FameOrMarketability
+ 10 × DirectorTrust
- ScheduleConflictPenalty
- ControversyPenalty
```

Điểm thành công phim:

```text
FilmSuccess =
  25 × ScriptQuality
+ 20 × Direction
+ 20 × CastPerformance
+ 15 × ProductionBudgetFit
+ 10 × Marketing
+ 10 × ReleaseTiming
- ScandalPenalty
+ boundedRandom(-8..8, seed)
```

- [ ] Phim thành công tăng danh tiếng, cát-xê, lời mời, giải thưởng; phim thất bại có thể giảm giá trị thương mại nhưng vẫn tăng tay nghề nếu diễn tốt.
- [ ] Có lựa chọn vai an toàn lương cao, vai nghệ thuật danh tiếng, vai phản diện gây tranh cãi, vai thương mại nhàm chán, vai quốc tế cần ngoại ngữ/visa.
- [ ] Hợp đồng có điều khoản hình ảnh, độc quyền, quảng bá, mạng xã hội, bảo mật, hủy dự án, bảo hiểm và quyền từ chối cảnh không an toàn/không đồng thuận.

### 5.3. Lộ trình cấp bậc diễn viên

| Cấp | Danh xưng mẫu | Điều kiện mở khóa |
|---:|---|---|
| 1 | Quần chúng/thực tập sinh | Đủ tuổi, hồ sơ cơ bản |
| 2 | Vai nhỏ/quảng cáo | Casting cơ bản, đúng giờ, portfolio |
| 3 | Diễn viên phụ | 2–4 dự án, diễn xuất trung bình khá |
| 4 | Diễn viên chính web/TV | Vai phụ nổi bật, chemistry tốt, fan ban đầu |
| 5 | Diễn viên điện ảnh | Phim phát hành, danh tiếng, agent |
| 6 | Ngôi sao | Phim thành công, giải thưởng/đề cử, thương hiệu cá nhân |
| 7 | Siêu sao/nhà sản xuất | Ảnh hưởng thị trường, chọn dự án, đầu tư/đào tạo người mới |

---

## 6. Mẫu tương tự cho các ngành chính

### 6.1. Công nghệ / AI / dữ liệu

- **Đầu vào:** bằng/khóa học/portfolio, thuật toán, debug, system design, tiếng Anh kỹ thuật.
- **KPI:** tính năng hoàn thành, bug, độ ổn định, thời gian xử lý sự cố, chất lượng code review, tác động sản phẩm.
- **Nhiệm vụ:** sửa bug production, thiết kế API, tối ưu hiệu năng, migration, bảo mật, mentor junior, trình bày kiến trúc.
- **Thăng tiến:** Intern → Junior → Mid → Senior → Staff/Lead → Architect/Engineering Manager.
- **Rủi ro:** burnout, công nghệ lỗi thời, AI thay thế tác vụ lặp, on-call, sa thải khi dự án cắt.

### 6.2. Y tế

- **Đầu vào:** bằng chuyên ngành, giấy phép hành nghề, thực tập lâm sàng, kiểm tra đạo đức/an toàn.
- **KPI:** an toàn người bệnh, thời gian chờ, chất lượng hồ sơ, tuân thủ quy trình, hài lòng người bệnh, đào tạo liên tục.
- **Nhiệm vụ:** khám, hội chẩn, cấp cứu mô phỏng, tư vấn gia đình, trực đêm, nghiên cứu, đào tạo điều dưỡng/bác sĩ trẻ.
- **Thăng tiến:** Thực tập → Bác sĩ/điều dưỡng → Chuyên khoa → Trưởng nhóm → Trưởng khoa → Giám đốc y khoa.
- **Rủi ro:** kiệt sức, kiện tụng mô phỏng, bệnh nghề nghiệp, sai sót, thiếu nhân lực.

### 6.3. Pháp lý

- **Đầu vào:** bằng luật, kỳ thi nghề, chứng chỉ hành nghề, đạo đức, ngoại ngữ.
- **KPI:** hồ sơ đúng hạn, chất lượng lập luận, khách hàng hài lòng, doanh thu, tuân thủ xung đột lợi ích.
- **Nhiệm vụ:** nghiên cứu án lệ hư cấu, soạn hợp đồng, đàm phán, tranh tụng, hòa giải, tư vấn doanh nghiệp.
- **Thăng tiến:** Trợ lý → Luật sư → Senior Associate → Partner → Managing Partner.
- **Rủi ro:** thua vụ, xung đột lợi ích, áp lực giờ billable, danh tiếng.

### 6.4. Tài chính / kế toán / ngân hàng

- **Đầu vào:** bằng, chứng chỉ nghề, kiểm tra số liệu, lý lịch, tuân thủ.
- **KPI:** độ chính xác, hạn báo cáo, rủi ro, doanh thu, khách hàng, phát hiện sai lệch.
- **Nhiệm vụ:** đóng sổ, kiểm toán, phân tích đầu tư, thẩm định vay, xử lý khủng hoảng thanh khoản.
- **Thăng tiến:** Analyst → Senior → Manager → Director → CFO/Partner.
- **Rủi ro:** gian lận, thị trường sụp, áp lực KPI, trách nhiệm pháp lý.

### 6.5. Kinh doanh / bán hàng / marketing / affiliate

- **Đầu vào:** giao tiếp, hiểu sản phẩm, mạng lưới, portfolio doanh số/chiến dịch.
- **KPI:** doanh số, tỷ lệ chuyển đổi, giữ chân khách, chi phí thu hút khách, chất lượng nội dung, tuân thủ quảng cáo.
- **Nhiệm vụ:** pitch, chăm khách, xử lý khủng hoảng truyền thông, livestream bán hàng, tối ưu affiliate, đàm phán nhà cung cấp.
- **Thăng tiến:** Nhân viên → Senior → Team Lead → Manager → Director → VP/Giám đốc kinh doanh.
- **Rủi ro:** thu nhập biến động, khách hủy, thuật toán nền tảng, quảng cáo sai sự thật, burnout.

### 6.6. Giáo dục

- **Đầu vào:** bằng sư phạm/chuyên ngành, chứng chỉ giảng dạy, dạy thử, lý lịch.
- **KPI:** tiến bộ học sinh, kỷ luật lớp, phụ huynh hài lòng, giáo án, nghiên cứu/đổi mới.
- **Nhiệm vụ:** dạy lớp khó, kèm học sinh yếu, họp phụ huynh, tổ chức hoạt động, thi giáo viên giỏi.
- **Thăng tiến:** Giáo viên → Tổ trưởng → Phó hiệu trưởng → Hiệu trưởng → Chuyên gia/giảng viên.
- **Rủi ro:** quá tải hành chính, lương thấp, xung đột phụ huynh, kiệt sức cảm xúc.

### 6.7. Ca sĩ / nhạc sĩ / creator / streamer

- **Đầu vào:** giọng/kỹ năng biểu diễn, portfolio, demo, mạng xã hội, casting/audition.
- **KPI:** lượt nghe/xem, giữ chân khán giả, doanh thu, lịch biểu diễn, chất lượng sản phẩm, sức khỏe giọng/thể chất.
- **Nhiệm vụ:** thu âm, quay MV, livestream, concert, collab NPC, xử lý scandal, thương hiệu tài trợ.
- **Thăng tiến:** Indie → Ký hợp đồng → Nghệ sĩ nổi tiếng → Ngôi sao → Chủ label/studio.
- **Rủi ro:** thuật toán, hợp đồng bất lợi, mất giọng, fan quá khích, thu nhập biến động.

### 6.8. Freelance / shipper / tài xế / dịch vụ nhanh

- **Đầu vào:** kỹ năng/portfolio hoặc giấy phép/phương tiện, đánh giá khách hàng, khu vực hoạt động.
- **KPI:** đơn hoàn thành, đúng giờ, đánh giá, tỷ lệ hủy, an toàn, thu nhập/giờ.
- **Nhiệm vụ:** khách khó, thời tiết xấu, giao gấp, dự án sửa nhiều lần, cạnh tranh giá, nền tảng đổi phí.
- **Thăng tiến:** Người mới → Đánh giá cao → Khách quen → Đội nhỏ → Chủ dịch vụ/doanh nghiệp.
- **Rủi ro:** không phúc lợi, tai nạn, thu nhập bấp bênh, tài khoản bị khóa, chi phí xe/thiết bị.

### 6.9. Khởi nghiệp / doanh nghiệp

- **Đầu vào:** ý tưởng, vốn, đội ngũ, sản phẩm mẫu, khách hàng đầu tiên, pháp lý/doanh nghiệp.
- **KPI:** doanh thu, dòng tiền, tăng trưởng, giữ chân khách, chi phí vận hành, runway, morale đội ngũ.
- **Nhiệm vụ:** pitch đầu tư, tuyển NPC, ra mắt sản phẩm, xử lý khủng hoảng, mở chi nhánh, đàm phán sáp nhập.
- **Thăng tiến:** Solo founder → Startup nhỏ → Công ty tăng trưởng → Doanh nghiệp lớn → Tập đoàn/IPO mô phỏng.
- **Rủi ro:** hết tiền, đồng sáng lập xung đột, thị trường đổi, nợ, kiện tụng, burnout.

### 6.10. Thể thao / esports

- **Đầu vào:** tryout, thể lực/phản xạ, chiến thuật, kỷ luật, đội trẻ/học viện.
- **KPI:** thành tích thi đấu, phong độ, chấn thương, teamwork, fan/tài trợ.
- **Nhiệm vụ:** tập luyện, giải đấu, chuyển nhượng, xử lý truyền thông, hồi phục chấn thương.
- **Thăng tiến:** Học viện → Dự bị → Đội chính → Ngôi sao → Đội trưởng/HLV.
- **Rủi ro:** tuổi nghề ngắn, chấn thương, phong độ, hợp đồng, scandal.

### 6.11. Công chức / an ninh / quân đội mô phỏng

- **Đầu vào:** thi tuyển, bằng cấp, sức khỏe, lý lịch, đào tạo.
- **KPI:** tuân thủ, phục vụ công, hồ sơ đúng hạn, kỷ luật, đánh giá đơn vị.
- **Nhiệm vụ:** xử lý hồ sơ, kiểm tra hiện trường, ứng phó khẩn cấp, đào tạo cấp dưới.
- **Thăng tiến:** Nhân viên → Chuyên viên → Trưởng phòng → Lãnh đạo đơn vị.
- **Rủi ro:** luân chuyển, áp lực chính trị mô phỏng, kỷ luật, lương tăng chậm.

### 6.12. Mặt tối / pháp lý / tù / cải tạo

- [ ] Nghề mặt tối không có “phỏng vấn công ty” thông thường; thay bằng mạng lưới NPC, danh tiếng ngầm, nhiệm vụ rủi ro, dấu vết pháp lý và nguy cơ điều tra.
- [ ] KPI ngầm đổi thành lợi nhuận, độ tin cậy trong giới, mức độ bị theo dõi, nợ ân tình và nguy cơ bạo lực/tù.
- [ ] Khi vào tù, nghề cũ bị đình chỉ/mất; có nhiệm vụ cải tạo, học nghề, lao động, kỷ luật, thăm nuôi, xét giảm án và tái hòa nhập.
- [ ] Sau tù, hồ sơ lý lịch ảnh hưởng apply việc; có nghề/chương trình hỗ trợ tái hòa nhập và NPC mentor.
- [ ] Không đưa hướng dẫn phạm pháp ngoài đời; chỉ mô phỏng lựa chọn/hệ quả ở mức trừu tượng.

---

## 7. Công ty, phòng ban, nhân viên NPC và sơ đồ tổ chức

### 7.1. Công ty/tổ chức

```ts
type Company = {
  id: string;
  name: string;
  industry: string;
  size: "micro" | "small" | "medium" | "large" | "enterprise";
  headquarters: LocationRef;
  branches: LocationRef[];
  culture: CompanyCulture;
  financialHealth: number; // 0..100
  growthRate: number;
  reputation: number; // 0..100
  departments: Department[];
  hiringBudget: number;
  promotionBudget: number;
  layoffRisk: number; // 0..100
};
```

- [ ] Văn hóa công ty gồm: tốc độ, kỷ luật, đổi mới, quan hệ, minh bạch, làm thêm giờ, đào tạo, đa dạng, đạo đức.
- [ ] Tình hình công ty thay đổi theo quý: tăng trưởng, ổn định, khó khăn, tái cấu trúc, sáp nhập, phá sản.
- [ ] Công ty lớn có nhiều phòng ban/chi nhánh; công ty nhỏ ít cấp bậc nhưng thăng nhanh và rủi ro cao.
- [ ] Người chơi có thể xem tin tức công ty, đánh giá nhân viên, phúc lợi, mức lương thị trường và cảnh báo rủi ro trước khi apply.

### 7.2. Phòng ban và cấp bậc

```ts
type Department = {
  id: string;
  companyId: string;
  name: string;
  parentDepartmentId?: string;
  managerNpcId?: string;
  headcountTarget: number;
  budget: number;
  kpis: KpiState[];
  openPositions: string[];
};
```

Cấp bậc chuẩn hóa để so sánh giữa ngành:

| Level | Nhóm cấp bậc | Ví dụ |
|---:|---|---|
| 0 | Thực tập/học việc | Intern, trainee, quần chúng |
| 1 | Nhân viên mới | Junior, assistant, vai nhỏ |
| 2 | Nhân viên chính | Mid-level, specialist, diễn viên phụ |
| 3 | Senior | Senior engineer, bác sĩ chuyên khoa, diễn viên chính |
| 4 | Lead/Principal | Team lead, principal, trưởng nhóm |
| 5 | Manager | Engineering manager, trưởng phòng |
| 6 | Senior Manager/Director | Giám đốc bộ phận |
| 7 | VP/Executive | Phó tổng, giám đốc điều hành |
| 8 | C-level/Founder | CEO, chủ doanh nghiệp, siêu sao/nhà sản xuất |

- [ ] Mỗi ngành có danh xưng riêng nhưng map về level chuẩn để tính lương, KPI, yêu cầu và thăng tiến.
- [ ] Sơ đồ tổ chức hiển thị cây công ty → phòng ban → quản lý → nhân viên; bấm NPC mở hồ sơ.
- [ ] Có bộ lọc theo phòng ban, level, vị trí trống, quản lý trực tiếp, đồng nghiệp cùng team.
- [ ] Khi NPC thăng chức/nghỉ việc/bị sa thải, sơ đồ cập nhật và tạo vị trí trống hoặc quản lý mới.

### 7.3. Nhân viên NPC

```ts
type EmployeeNpc = {
  npcId: string;
  companyId: string;
  departmentId: string;
  roleId: string;
  level: number;
  title: string;
  managerNpcId?: string;
  directReportNpcIds: string[];
  skills: Record<string, number>;
  performanceScore: number;
  promotionReadiness: number;
  workload: number;
  ambition: number;
  loyalty: number;
  personality: Personality;
  relationshipWithPlayer: RelationshipState;
  memories: MemoryRef[];
  status: "active" | "leave" | "pip" | "resigned" | "fired" | "retired";
};
```

- [ ] Danh sách nhân viên hiện avatar/model, tên, tuổi, phòng ban, chức danh, level, quản lý, KPI/performance ước lượng, quan hệ với người chơi và trạng thái.
- [ ] Không lộ toàn bộ chỉ số ẩn của NPC; người chơi biết rõ đồng nghiệp gần, chỉ ước lượng với cấp cao/xa.
- [ ] NPC có lịch làm việc, dự án, tham vọng, xung đột, bạn bè trong công ty, gia đình/đời sống riêng và ký ức với người chơi.
- [ ] Tương tác NPC: hỏi việc, nhờ hỗ trợ, mentor, ăn trưa, họp, thuyết trình, thương lượng, báo cáo vấn đề, tặng quà, kết bạn/hẹn hò khi phù hợp và không vi phạm quyền lực.
- [ ] Quan hệ tình cảm với cấp dưới/quản lý trực tiếp tạo rủi ro xung đột lợi ích, HR, chuyển team hoặc scandal; không thưởng quấy rối/ép buộc.
- [ ] NPC có thể giới thiệu việc, cảnh báo tái cấu trúc, cạnh tranh thăng chức, nhận dự án tốt, nghỉ việc sang đối thủ hoặc khởi nghiệp cùng người chơi.

### 7.4. Quản lý đội nhóm

- [ ] Khi lên Lead/Manager, người chơi nhận danh sách cấp dưới NPC, phân công nhiệm vụ, đánh giá, huấn luyện, tuyển dụng, xử lý xung đột và đề cử thăng chức.
- [ ] KPI quản lý gồm kết quả team, giữ chân nhân viên, chất lượng, ngân sách, phát triển cấp dưới và tuân thủ.
- [ ] Giao việc quá tải cho NPC làm giảm morale, tăng nghỉ việc; bảo vệ team có thể giảm KPI ngắn hạn nhưng tăng loyalty.
- [ ] Sa thải/PIP cấp dưới cần bằng chứng và quy trình; quyết định bất công tạo khiếu nại, danh tiếng xấu và mất nhân tài.

---

## 8. UI/UX nghề nghiệp

### 8.1. Hub Nghề nghiệp

- [ ] Màn hình chính hiện: vị trí hiện tại, công ty, level, lương, KPI quý, nhiệm vụ đang làm, quản lý, đồng nghiệp chính, nguy cơ burnout/PIP, cơ hội thăng chức.
- [ ] Tab phụ: **Công việc của tôi**, **Tìm việc**, **Hồ sơ/CV**, **Kỹ năng & chứng chỉ**, **Công ty & đồng nghiệp**, **Lịch sử nghề**.
- [ ] Tìm việc có lọc ngành, level, lương, địa điểm, remote, yêu cầu bằng/chứng chỉ, độ cạnh tranh, hạn nộp.
- [ ] Thẻ vị trí hiện ảnh/icon ngành, công ty, chức danh, level, lương, yêu cầu chính, mức phù hợp, cạnh tranh và nút xem chi tiết/apply.
- [ ] Mức phù hợp không chỉ là phần trăm: liệt kê điểm mạnh, thiếu hụt và cách bổ sung.

### 8.2. Luồng apply

- [ ] Trước khi nộp: xem CV, chọn portfolio, thư giới thiệu, mức lương kỳ vọng, xác nhận điều kiện bắt buộc.
- [ ] Timeline ứng tuyển hiện từng vòng, lịch hẹn, NPC liên hệ, tài liệu cần bổ sung và trạng thái chờ.
- [ ] Test/casting/phỏng vấn là scene tương tác có NPC, lựa chọn trả lời, thời gian và phản hồi; không chỉ bấm nút chờ random.
- [ ] Kết quả trượt có lý do và gợi ý; kết quả đậu có offer chi tiết để so sánh với việc hiện tại.

### 8.3. KPI/nhiệm vụ/đồng nghiệp

- [ ] KPI dùng thanh tiến độ, màu trạng thái, hạn chót và dự báo đạt/trượt.
- [ ] Nhiệm vụ dạng card có bối cảnh, NPC liên quan, độ khó, thời gian, phần thưởng KPI/kỹ năng và rủi ro.
- [ ] Sơ đồ tổ chức kéo/zoom được, tìm kiếm NPC, lọc phòng ban/level; mobile chuyển thành danh sách phân cấp.
- [ ] Hồ sơ NPC đồng nghiệp có hành động rõ: nhắn tin, nhờ hỗ trợ, mentor, hẹn ăn trưa, xem dự án chung, giới thiệu.
- [ ] Thông báo nghề: lịch phỏng vấn, KPI sắp trượt, đánh giá, thăng chức, PIP, tái cấu trúc, offer hết hạn.

### 8.4. Minh bạch và phản hồi

- [ ] Sau mỗi vòng tuyển/nhiệm vụ/đánh giá, hiện yếu tố chính làm tăng/giảm điểm.
- [ ] Không hiện công thức thô quá dài trong UI chính; có mục “Vì sao?” mở chi tiết.
- [ ] Mọi thay đổi tiền, thời gian, stress, kỹ năng, quan hệ, danh tiếng hiện trước/sau.
- [ ] Hành động không quay lui như nghỉ việc, ký hợp đồng độc quyền, gian lận CV, nhận dự án quá tải có xác nhận tóm tắt.

---

## 9. Tích hợp hệ thống khác

- [ ] **Đồng hồ realtime:** lịch phỏng vấn, ca làm, deadline KPI, quay phim, thi chứng chỉ và họp diễn ra theo thời gian; storylet quan trọng tự pause.
- [ ] **Độ khó:** cạnh tranh tuyển dụng, KPI, thăng chức, PIP/sa thải, biến động thu nhập và cơ hội việc tốt thay đổi theo mức khó.
- [ ] **Save/revert:** checkpoint trước apply vị trí lớn, ký offer, thăng chức, PIP, nghỉ việc, khởi nghiệp; revert khôi phục công ty/NPC/KPI/lịch sử ứng tuyển nhất quán.
- [ ] **Quan hệ/danh bạ:** đồng nghiệp, mentor, khách hàng, đạo diễn, agent vào danh bạ; ký ức nghề ảnh hưởng giới thiệu và cơ hội.
- [ ] **Shopping/tài sản:** laptop, xe, trang phục, nhạc cụ, máy quay, công cụ nghề ảnh hưởng test/nhiệm vụ/KPI; bảo trì và khấu hao.
- [ ] **Sức khỏe:** làm thêm giờ, ca đêm, quay phim, trực bệnh viện, shipper gây stress/burnout/bệnh; nghỉ phép và thư giãn hồi phục có giới hạn.
- [ ] **Gia đình/gia phả:** công việc ảnh hưởng thời gian gia đình, thu nhập hộ, chuyển thành phố/quốc gia, nghỉ thai sản/chăm người thân.
- [ ] **Giấy tờ/visa:** việc quốc tế cần passport, visa lao động, giấy phép hành nghề địa phương, công nhận bằng cấp.
- [ ] **Đầu tư/doanh nghiệp:** cổ phiếu công ty, thưởng cổ phần, khởi nghiệp, mua lại công ty, phá sản.
- [ ] **Mặt tối/tù:** lý lịch, án tích, cải tạo, tái hòa nhập ảnh hưởng apply và thăng tiến.

---

## 10. Cân bằng và chống farm

- [ ] Apply hàng loạt làm tăng mệt mỏi tìm việc, giảm chất lượng hồ sơ nếu không tùy biến CV; vị trí cấp cao có cooldown ứng tuyển lại.
- [ ] Training lặp lại một kỹ năng có hiệu quả giảm dần; cần nhiệm vụ thật để tăng cấp cao.
- [ ] KPI dễ không cho thăng chức nhanh nếu cấp bậc yêu cầu dự án khó/thành tích lớn.
- [ ] Làm thêm giờ tăng KPI ngắn hạn nhưng giảm sức khỏe, quan hệ, chất lượng dài hạn và tăng burnout.
- [ ] Quan hệ/giới thiệu giúp mở cửa nhưng không thay thế bằng/chứng chỉ/giấy phép bắt buộc.
- [ ] Lương/thưởng có trần theo dải vị trí, ngân sách công ty và thị trường; không tăng vô hạn bằng lặp một hành động.
- [ ] Freelance/creator/shipper/bán hàng có thu nhập biến động, phí nền tảng, khách hủy, thuật toán và chi phí thiết bị.
- [ ] Gian lận CV/KPI/doanh số có lợi ngắn hạn nhưng tích lũy rủi ro kiểm tra, kỷ luật, sa thải và danh tiếng.
- [ ] NPC cạnh tranh thăng chức có tiến trình riêng; vị trí trống có hạn và ngân sách, không phải lúc nào đạt điểm cũng thăng ngay.

### Mục tiêu mô phỏng cân bằng

- [ ] Chạy tối thiểu 200 seed kiểm tra nhanh cho mỗi nhóm nghề chính và 1.000 seed cho đợt cân bằng mở rộng.
- [ ] Theo dõi: tỷ lệ qua CV/test/phỏng vấn, thời gian tìm việc, lương khởi điểm, tỷ lệ qua thử việc, thăng chức sau 2/5/10 năm, PIP, sa thải, burnout, thu nhập trung vị.
- [ ] Vị trí entry-level phù hợp hồ sơ phải có cơ hội đậu rõ ràng; vị trí senior khi thiếu bằng/kinh nghiệm phải gần như không qua hard gate.
- [ ] Người chơi chăm training + nhiệm vụ tốt phải thăng tiến nhanh hơn người chỉ bấm hành động lặp, nhưng vẫn bị giới hạn bởi vị trí trống/ngân sách.
- [ ] Khó/Sinh tồn tăng cạnh tranh và KPI nhưng vẫn có đường phục hồi qua học, việc thấp hơn, freelance, mentor và chuyển ngành.

---

## 11. Acceptance tests

### 11.1. Điều kiện đầu vào và apply

- [ ] **CAREER-01:** Nhân vật 0 tuổi không thấy apply/KPI/lương; hồ sơ ghi “Chưa có nghề”.
- [ ] **CAREER-02:** Apply bác sĩ khi thiếu bằng/giấy phép: bị chặn ở hard gate, UI chỉ rõ thiếu gì và cách học/lấy giấy phép.
- [ ] **CAREER-03:** Apply vị trí senior khi chỉ có kinh nghiệm junior: điểm hồ sơ thấp, trượt CV có lý do kinh nghiệm/cấp bậc.
- [ ] **CAREER-04:** Bổ sung chứng chỉ + portfolio rồi apply lại sau cooldown: điểm hồ sơ tăng và có thể qua vòng tiếp theo.
- [ ] **CAREER-05:** CV gian lận có thể qua sàng lọc nhưng có khả năng bị phát hiện ở kiểm tra lý lịch/thử việc, dẫn tới rút offer/kỷ luật.
- [ ] **CAREER-06:** Tin tuyển dụng hết hạn/đã đủ người: không apply được, trạng thái cập nhật và có vị trí tương tự gợi ý.
- [ ] **CAREER-07:** Giới thiệu từ NPC tăng điểm nhưng không bỏ qua giấy phép bắt buộc.

### 11.2. Test/casting/phỏng vấn

- [ ] **CAREER-08:** Vị trí công nghệ có test chuyên môn; chuẩn bị trước tăng điểm, mệt/stress cao giảm điểm.
- [ ] **CAREER-09:** Phỏng vấn có ít nhất 3 câu, NPC phản hồi theo lựa chọn; trả lời mâu thuẫn CV bị giảm điểm.
- [ ] **CAREER-10:** Vị trí quản lý có panel phỏng vấn và câu hỏi đội nhóm/ngân sách/đạo đức.
- [ ] **CAREER-11:** Thương lượng lương trong dải ngân sách có thể thành công; đòi quá cao bị từ chối hoặc đổi thành thưởng KPI.
- [ ] **CAREER-12:** Offer hết hạn nếu chờ quá lâu; nhận offer tạo onboarding/thử việc và KPI ban đầu.
- [ ] **CAREER-13:** Trượt phỏng vấn nhận lý do chính và gợi ý cải thiện; NPC nhớ lần ứng tuyển khi apply lại.

### 11.3. KPI/nhiệm vụ/training

- [ ] **CAREER-14:** Nhận việc xong có 3–6 KPI với mục tiêu, trọng số, hạn chót và tiến độ.
- [ ] **CAREER-15:** Hoàn thành nhiệm vụ đúng kỹ năng tăng KPI/portfolio; nhiệm vụ quá khó có thể thất bại hoặc cần hỗ trợ NPC.
- [ ] **CAREER-16:** Làm thêm giờ tăng tiến độ ngắn hạn nhưng tăng stress/burnout và giảm chất lượng/ quan hệ nếu lặp lại.
- [ ] **CAREER-17:** Training tốn thời gian/tiền, tăng kỹ năng có giảm dần; áp dụng vào nhiệm vụ mới tăng đánh giá.
- [ ] **CAREER-18:** Thi chứng chỉ trượt có điểm/lý do, thi lại tốn phí và có cooldown; đậu mở vị trí/nhiệm vụ mới.
- [ ] **CAREER-19:** KPI sắp trượt có cảnh báo và lựa chọn xin hỗ trợ/thương lượng/làm thêm/chấp nhận trượt.
- [ ] **CAREER-20:** Gian lận KPI tăng điểm tạm thời nhưng tích lũy rủi ro kiểm toán/kỷ luật.

### 11.4. Đánh giá/thăng chức/tăng lương/PIP/sa thải

- [ ] **CAREER-21:** Đánh giá quý tính từ KPI, chất lượng, teamwork, học hỏi, độ tin cậy và kỷ luật; UI giải thích yếu tố chính.
- [ ] **CAREER-22:** Đạt KPI + kỹ năng cấp tiếp theo + có vị trí trống: được đề cử/phỏng vấn thăng chức.
- [ ] **CAREER-23:** Đạt điểm nhưng không có vị trí trống/ngân sách: chưa thăng ngay, có lựa chọn chờ/chuyển team/nhảy việc.
- [ ] **CAREER-24:** Thăng chức tăng lương, KPI, trách nhiệm và thay đổi sơ đồ tổ chức/cấp dưới nếu là quản lý.
- [ ] **CAREER-25:** Xin tăng lương bằng thành tích/offer đối thủ có kết quả phụ thuộc ngân sách/dải lương/quan hệ quản lý.
- [ ] **CAREER-26:** KPI thấp kéo dài dẫn tới coaching/cảnh báo/PIP có mục tiêu và hạn cải thiện rõ ràng.
- [ ] **CAREER-27:** Hoàn thành PIP quay lại trạng thái tốt; trượt PIP có thể bị chuyển vị trí/giáng cấp/sa thải.
- [ ] **CAREER-28:** Công ty khó khăn cắt giảm nhân sự khác sa thải hiệu suất về trợ cấp/danh tiếng/thư giới thiệu.
- [ ] **CAREER-29:** Nghỉ việc đúng quy trình giữ quan hệ NPC; nghỉ ngang/vi phạm hợp đồng có hệ quả.

### 11.5. Diễn viên và ngành sáng tạo

- [ ] **CAREER-30:** Diễn viên mới chỉ nhận quần chúng/vai nhỏ/quảng cáo nếu chưa có portfolio/danh tiếng.
- [ ] **CAREER-31:** Casting phim A/B/C chấm diễn xuất, hợp vai, chemistry, portfolio, danh tiếng, lịch trống và đạo diễn.
- [ ] **CAREER-32:** Đóng nhiều phim chồng lịch gây mệt/giảm chất lượng/xung đột; có thể từ chối/thương lượng lịch.
- [ ] **CAREER-33:** Training diễn xuất/thoại/võ/ngoại ngữ cải thiện casting và chất lượng cảnh quay.
- [ ] **CAREER-34:** Giao tiếp đạo diễn/bạn diễn/agent ảnh hưởng chemistry, ký ức và lời mời phim sau.
- [ ] **CAREER-35:** Phim thành công/thất bại phụ thuộc kịch bản, đạo diễn, ngân sách, marketing, thời điểm và scandal, không chỉ người chơi.
- [ ] **CAREER-36:** Cát-xê/danh tiếng tăng theo cấp bậc và thành tích; hợp đồng độc quyền giới hạn dự án ngoài.

### 11.6. Công ty/phòng ban/NPC

- [ ] **CAREER-37:** Vào công ty thấy sơ đồ tổ chức theo phòng ban, quản lý và nhân viên NPC theo level/vị trí.
- [ ] **CAREER-38:** Bấm NPC đồng nghiệp mở hồ sơ, quan hệ, dự án chung và hành động tương tác.
- [ ] **CAREER-39:** NPC đồng nghiệp có KPI/tham vọng riêng, có thể thăng chức/nghỉ việc/cạnh tranh vị trí với người chơi.
- [ ] **CAREER-40:** Lên quản lý nhận cấp dưới NPC, phân công nhiệm vụ, đánh giá và xử lý xung đột.
- [ ] **CAREER-41:** Tái cấu trúc công ty thay đổi phòng ban/quản lý/vị trí trống và được thông báo trước khi ảnh hưởng lớn.
- [ ] **CAREER-42:** Quan hệ với quản lý/cấp dưới trực tiếp tạo cảnh báo xung đột lợi ích/HR, không thưởng ép buộc.

### 11.7. Tích hợp và bền vững dữ liệu

- [ ] **CAREER-43:** Reload game giữ nguyên ứng tuyển đang chờ, lịch phỏng vấn, KPI, nhiệm vụ, đồng nghiệp và PIP.
- [ ] **CAREER-44:** Revert về năm trước khôi phục nghề/công ty/NPC/KPI/lịch sử ứng tuyển nhất quán, không nhân đôi lương/thưởng.
- [ ] **CAREER-45:** Save cũ migrate: nhân vật đang có nghề được gán công ty/phòng ban/level/KPI hợp lý, không mất tiền/quan hệ.
- [ ] **CAREER-46:** Cùng seed + cùng lựa chọn cho cùng kết quả tuyển/nhiệm vụ; đổi seed tạo biến động trong giới hạn.
- [ ] **CAREER-47:** Mô phỏng nhiều seed cho thấy vị trí senior khó vào hơn entry-level và training/nhiệm vụ tốt cải thiện thăng tiến.
- [ ] **CAREER-48:** Mobile xem được KPI/nhiệm vụ/danh sách nhân viên không tràn ngang; sơ đồ tổ chức chuyển thành danh sách phân cấp.

---

## 12. Thứ tự triển khai đề xuất

### Đợt 1 — Lõi nghề nghiệp chơi được

1. Hồ sơ nghề, bằng/chứng chỉ/giấy phép, kinh nghiệm, portfolio, CV.
2. Tin tuyển dụng, hard gate, điểm hồ sơ, test/casting, phỏng vấn nhiều câu, offer/thử việc.
3. KPI, nhiệm vụ, training, đánh giá quý, tăng lương/thăng chức/PIP/sa thải.
4. Công ty/phòng ban/danh sách nhân viên NPC theo level và sơ đồ tổ chức cơ bản.
5. Mẫu sâu diễn viên + công nghệ + kinh doanh/bán hàng + freelance/shipper.

### Đợt 2 — Mở rộng ngành và NPC sống

1. Mẫu y tế, pháp lý, tài chính, giáo dục, ca sĩ/creator, thể thao/esports, công chức.
2. NPC đồng nghiệp có tham vọng/KPI/thăng chức/nghỉ việc/cạnh tranh.
3. Quản lý đội nhóm, tuyển dụng cấp dưới, tái cấu trúc/sáp nhập/phá sản.
4. Khởi nghiệp/doanh nghiệp sâu, cổ phần, nhà đầu tư, đội ngũ NPC.
5. Mặt tối/tù/cải tạo/tái hòa nhập nối với hồ sơ nghề.

### Đợt 3 — Cân bằng và nội dung dài hạn

1. Mô phỏng seed lớn, chỉnh ngưỡng tuyển/KPI/thăng chức theo độ khó.
2. Thêm storylet nghề theo ngành, quốc gia, văn hóa công ty và giai đoạn đời.
3. Headhunter, thị trường lao động theo thành phố/quốc gia, visa lao động/công nhận bằng.
4. Thành tựu nghề, Life Recap nghề nghiệp, danh tiếng ngành và di sản mentor/doanh nghiệp.

## 13. Điều kiện nghiệm thu tổng thể

- [ ] Người chơi không thể vào vị trí tốt chỉ bằng bấm apply lặp lại; phải tích lũy bằng chứng năng lực.
- [ ] Mỗi vòng tuyển có tương tác và phản hồi, không phải hộp đen random.
- [ ] Công việc hằng ngày có KPI, nhiệm vụ, NPC, training và biến cố đủ để tạo câu chuyện riêng.
- [ ] Thăng chức là kết quả của hiệu suất + kỹ năng cấp tiếp theo + vị trí trống + ủng hộ, không tự động theo thời gian.
- [ ] PIP/sa thải có cảnh báo, nguyên nhân, cơ hội cải thiện và đường phục hồi.
- [ ] Diễn viên đóng được nhiều phim A/B/C với casting, lịch quay, training, NPC và hệ quả danh tiếng/cát-xê.
- [ ] Các ngành chính dùng chung lõi nhưng có đầu vào, KPI, nhiệm vụ và lộ trình riêng.
- [ ] Công ty/phòng ban/nhân viên NPC theo level/vị trí nhìn thấy và tương tác được qua sơ đồ tổ chức.
- [ ] Báo cáo hoàn thành phải lái UI thật qua ít nhất: apply trượt vì thiếu điều kiện, bổ sung chứng chỉ/portfolio, test/phỏng vấn đậu, nhận KPI/nhiệm vụ, đánh giá, thăng chức hoặc PIP, xem sơ đồ tổ chức/NPC, reload/revert kiểm tra dữ liệu.
