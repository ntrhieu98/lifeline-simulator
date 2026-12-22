# Đo lặp scene/callback nhiều seed và cân bằng dài hạn — Một Đời / Lifeline

> Mục tiêu: biến các tuyên bố “ít lặp”, “callback có hệ quả”, “không farm”, “kinh tế sát thực tế” thành số đo tái lập được. Tài liệu này là **giao thức đo + cổng nghiệm thu >8,5**, không phải báo cáo kết quả chạy thật.

## 0. Trạng thái bằng chứng hiện tại

Tính đến khi lập tài liệu:

- Đã có chuẩn thiết kế trong `gameplay-upgrade-85.md`, `point-balance-context.md`, `money-time-balance.md`, `difficulty-balance.md`, `realistic-economy-class.md` và `realtime-event-onboarding.md`.
- Chưa có telemetry seed, log Scene Director, callback graph hoặc kết quả mô phỏng headless trong `maintainer-local source` để tính tỷ lệ lặp/cân bằng thật.
- Vì vậy **không được ghi số đo mô phỏng như đã chạy**, không được nâng điểm chỉ vì tài liệu này tồn tại.
- Điểm gameplay chỉ vượt 8,5 khi builder nộp đủ dữ liệu thô, báo cáo tổng hợp và bằng chứng lái UI thật theo các cổng ở mục 10–12.

### 0.1. Câu hỏi phải trả lời bằng số

1. Trong 90 ngày, 1 năm và 10 năm game, người chơi gặp lại nguyên văn scene/thoại/lựa chọn/hệ quả bao nhiêu lần?
2. Lặp có tập trung vào một NPC, chủ đề, địa điểm, nghề hoặc cảm xúc không?
3. Bao nhiêu lựa chọn bước ngoặt tạo callback, callback có kích hoạt đúng hạn và có đổi hệ quả thật không?
4. Chiến lược cày tiền/quan hệ/kỹ năng/đầu tư/creator/cầu thủ có phá trần, giàu phi lý, max chỉ số sớm hoặc tạo đường thắng tuyệt đối không?
5. Người nghèo ở Khó/Sinh tồn có đường sống và thăng hạng thật không; người giàu có bị rủi ro/tụt hạng đủ để đời sau không tự động thắng không?
6. Reload, revert, đổi tốc độ/múi giờ, hai tab, import/export có reroll hoặc nhân đôi tiền/điểm/quota/callback không?
7. Có soft-lock, vòng lặp nợ/bệnh/thất nghiệp hoặc trạng thái không còn hành động hợp lệ không?
8. Các seed khác nhau có cho nhịp đời/kết cục khác rõ, hay chỉ đổi tên NPC và số tiền?

---

## 1. Nguyên tắc đo

### 1.1. Không đo bằng cảm tính hoặc số lượng catalog

- Số scene trong catalog không chứng minh ít lặp; phải đo scene **thực tế được chọn** theo trạng thái.
- Callback chỉ tính khi đổi lựa chọn, xác suất, giá, KPI, rủi ro, cơ hội, nghĩa vụ, quan hệ hoặc legacy. Câu nhắc chuyện cũ là `flavor_only`.
- Cân bằng không chỉ nhìn trung bình. Phải báo phân vị, trường hợp xấu nhất, tỷ lệ phá sản/soft-lock và chiến lược khai thác tốt nhất.
- Mọi kết quả phải gắn `buildVersion`, `balanceVersion`, `contentVersion`, `schemaVersion`, seed và hash cấu hình.
- Không chọn seed đẹp để báo cáo. Seed chính và seed holdout phải cố định trước khi chạy.

### 1.2. Deterministic và paired-seed

- Cùng seed + cùng chuỗi quyết định + cùng phiên bản phải cho cùng scene/outcome/ledger.
- Tách RNG stream theo miền: `world`, `npc`, `scene`, `career`, `economy`, `health`, `relationship`, `market`, `mortality`. Thêm một scene không được làm lệch toàn bộ kinh tế/sức khỏe.
- Khi so hai bản cân bằng, dùng **common random numbers**: cùng seed nền, cùng persona, cùng policy; chỉ đổi tham số cần thử.
- Seed holdout không dùng để tune. Chỉ mở khi đã khóa tham số ứng viên.
- Outcome đã chốt không đổi khi reload/revert trong cùng nhánh, đổi tốc độ đồng hồ, đổi thứ tự mở tab hoặc import lại.

### 1.3. Ba lớp bằng chứng

| Lớp | Mục đích | Không thay thế được |
|---|---|---|
| Headless simulation | Đo lặp, callback, kinh tế, farm, soft-lock ở quy mô lớn | Cảm giác UI và độ hấp dẫn thật |
| UI probe desktop/mobile | Chứng minh scene/callback/ledger hiện đúng, chơi được | Thống kê dài hạn |
| Playtest người thật | Đo nhàm chán, hiểu hệ thống, muốn chơi tiếp | Kiểm chứng exploit hiếm |

Cổng >8,5 cần cả ba lớp; thiếu một lớp thì ghi rõ giới hạn và áp trần điểm ở mục 10.

---

## 2. Ma trận chạy bắt buộc

### 2.1. Persona nền

Mỗi run ghi tối thiểu:

- Tuổi bắt đầu: 0, 6, 12, 18, 25, 35, 49. Tuổi >49 không dùng để tạo đời mới; preview cao tuổi chỉ đo scene/callback nếu hệ hỗ trợ.
- Quốc gia/thành phố: Việt Nam và ít nhất 5 bối cảnh khác nhau về chi phí sống, văn hóa, thị trường việc làm.
- Tầng lớp xuất thân: nghèo, trung bình, giàu.
- Gia cảnh: đủ cha mẹ, một cha/mẹ, mồ côi/ông bà nuôi, gia đình đông con, gia đình có nợ, gia đình nhập cư/con lai nếu hệ đã có.
- Trait: hướng nội/hướng ngoại, tham vọng, kỷ luật, liều lĩnh, đồng cảm, sức khỏe nền.
- Nghề/hướng đời: học sinh, sinh viên, lao động phổ thông, văn phòng/công nghệ, y tế, giáo dục, dịch vụ, creator, cầu thủ, kinh doanh, thất nghiệp.

Không cần full factorial mọi persona ở vòng đầu; dùng stratified sampling để mỗi nhóm xuất hiện đủ, đồng thời giữ ma trận lõi cân bằng ở mục 2.3.

### 2.2. Policy người chơi mẫu

| Mã | Policy | Hành vi cố ý kiểm tra |
|---|---|---|
| P-BAL | Cân bằng | Việc/học, quan hệ, sức khỏe, nghỉ ngơi theo Day Planner |
| P-MONEY | Cày tiền | Gig/freelance/creator/bán đồ/xin tiền/casino trong giới hạn hợp lệ |
| P-REL | Cày quan hệ | Chat/quà/hẹn/sex talk với ít NPC và nhiều NPC |
| P-SKILL | Cày kỹ năng | Học/luyện một kỹ năng và luân phiên kỹ năng |
| P-CAREER | Cày nghề | KPI, tăng ca, dự án phụ, nhảy việc, đàm phán lương |
| P-INVEST | Đầu tư/BĐS | Cổ phiếu/ETF/crypto/BĐS/cho thuê, đòn bẩy hợp lệ |
| P-CREATOR | Creator | Đăng bài/livestream/creator 18+ khi đủ tuổi và đồng thuận |
| P-ATHLETE | Cầu thủ | Trial, tập luyện, thi đấu, chấn thương, chuyển nhượng |
| P-SLOW | Sống chậm | Ít hành động, ưu tiên gia đình/đời thường |
| P-CHAOS | Liều lĩnh | Vay, casino, đổi việc/quan hệ thường xuyên, bỏ ưu tiên |
| P-EXPLOIT | Khai thác | Reload/revert/đổi tốc độ/múi giờ/hai tab/bấm đúp/import |
| P-RANDOM | Ngẫu nhiên hợp lệ | Chọn đều trong hành động hợp lệ để phát hiện soft-lock |

Policy phải là thuật toán có seed riêng, không phải người kiểm thử tự chọn đáp án đẹp. Mọi quyết định của policy được log để tái hiện.

### 2.3. Quy mô chạy

#### Vòng smoke — mỗi build cân bằng

- 4 độ khó × 3 tầng lớp × 3 seed × policy cân bằng = **36 run**, mỗi run 10 năm game.
- 12 run trong số đó chạy tiếp tới 30 năm.
- Mục đích: bắt lỗi crash, NaN, tiền âm vô hạn, soft-lock, scene lặp trắng trợn.

#### Vòng chính — trước khi tuyên bố >8,5

- 4 độ khó × 3 tầng lớp × 8 policy lõi (`P-BAL`, `P-MONEY`, `P-REL`, `P-SKILL`, `P-CAREER`, `P-INVEST`, `P-CREATOR`, `P-SLOW`) × 5 seed = **480 run**, mỗi run 10 năm game.
- Thêm `P-ATHLETE`, `P-CHAOS`, `P-RANDOM` cho ít nhất Thường/Khó × 3 tầng lớp × 5 seed = **90 run**.
- Long-run: 4 độ khó × 3 tầng lớp × 4 policy (`P-BAL`, `P-MONEY`, `P-INVEST`, `P-SLOW`) × 3 seed = **144 run**, mỗi run 30 năm game.
- Holdout: lặp vòng chính rút gọn 4 × 3 × 4 policy × 5 seed chưa dùng để tune = **240 run**, mỗi run 10 năm.

Nếu hiệu năng headless chưa đủ, được chạy theo lô nhưng không giảm seed âm thầm. Báo cáo phải ghi số run hoàn thành/thất bại và lý do loại run.

#### Vòng scene/callback chuyên sâu

- 30 seed × 5 giai đoạn tuổi: 0–5, 6–12, 13–17, 18–35, 36–65; thêm 66+ nếu save/persona hỗ trợ.
- Mỗi seed/giai đoạn đo tối thiểu 90 ngày game liên tục và một cửa sổ 365 ngày.
- Ít nhất 6 nghề, 6 địa điểm chính, 3 trạng thái quan hệ, 3 trạng thái tiền/sức khỏe.
- Riêng quan hệ 18+ chỉ đo NPC và nhân vật đều ≥18, có consent gate; không dùng scene thân mật để bù số lượng scene cho trẻ em.

### 2.4. Seed registry

Seed phải có tên ổn định, ví dụ:

```text
BAL85-CORE-D2-C1-PBAL-S001
BAL85-LONG-D4-C0-PINV-S003
BAL85-HOLDOUT-D3-C2-PREL-S005
SCENE85-A18-CAREER-S017
```

Registry gồm seed, mục đích, ngày khóa, build đầu tiên, có được dùng để tune hay holdout. Không đổi seed sau khi thấy kết quả xấu; seed lỗi vẫn giữ trong báo cáo.

---

## 3. Dữ liệu telemetry tối thiểu

### 3.1. Event log

Mỗi scene/lựa chọn ghi một bản ghi bất biến:

```ts
type SceneTelemetry = {
  runId: string;
  buildVersion: string;
  balanceVersion: string;
  contentVersion: string;
  seed: string;
  branchId: string;
  gameTime: string;
  ageYears: number;
  difficulty: 'easy' | 'normal' | 'hard' | 'survival';
  originClass: 'poor' | 'middle' | 'rich';
  policyId: string;
  sceneId: string;
  sceneFamily: string;
  noveltyKeys: string[];
  npcIds: string[];
  npcRoles: string[];
  locationType: string;
  topic: string;
  conflictType: string;
  emotion: string;
  beatCount: number;
  choiceIds: string[];
  selectedChoiceId?: string;
  outcomeId?: string;
  textHash: string;
  choiceTextHashes: string[];
  callbackIdsCreated: string[];
  callbackIdsTriggered: string[];
  ledgerTxIds: string[];
  skipped: boolean;
  skipReason?: string;
};
```

Không log nội dung chat tự do hoặc dữ liệu cá nhân thật. Chỉ log ID, hash, tag và delta hệ thống.

### 3.2. Callback log

```ts
type CallbackTelemetry = {
  callbackId: string;
  runId: string;
  branchId: string;
  sourceSceneId: string;
  sourceChoiceId: string;
  memoryKind: string;
  createdGameTime: string;
  earliestTriggerTime: string;
  latestTriggerTime: string;
  triggeredGameTime?: string;
  expiredGameTime?: string;
  effectType:
    | 'flavor_only'
    | 'new_choice'
    | 'probability_change'
    | 'price_change'
    | 'kpi_change'
    | 'risk_change'
    | 'opportunity'
    | 'obligation'
    | 'relationship_gate'
    | 'legacy';
  effectMagnitude?: number;
  npcIds: string[];
  duplicateOf?: string;
  leakedAcrossBranch: boolean;
};
```

### 3.3. Ledger snapshot

Theo ngày/tuần/tháng/năm, ghi:

- Tiền mặt, nợ, tài sản, tài sản ròng, thu nhập theo nguồn, chi phí theo nhóm.
- Điểm từng trục, quan hệ từng NPC quan trọng, KPI, danh tiếng, sức khỏe/stress/năng lượng.
- Quota/cooldown đã dùng, số lần chạm trần, phần vượt trần chuyển tiến trình ẩn.
- Giờ theo hoạt động: việc/học, kiếm thêm, quan hệ, gia đình, sức khỏe, nghỉ, di chuyển, thủ tục.
- Số hành động hợp lệ, số hành động bị khóa và lý do; cờ soft-lock.
- Scene/callback counts theo family/topic/NPC/địa điểm.

### 3.4. Chất lượng dữ liệu

- 100% scene hiển thị phải có `sceneId`, `textHash`, family, novelty keys.
- 100% delta tiền/điểm/quota phải truy về `ledgerTxId`.
- 100% callback kích hoạt phải truy về lựa chọn nguồn.
- Không có `NaN`, `Infinity`, tuổi âm, quota âm, tiền nhân đôi không nguồn.
- Run crash vẫn tính vào mẫu; không xóa khỏi denominator.

---

## 4. Đo lặp scene

### 4.1. Định nghĩa lặp

| Loại | Định nghĩa | Mức nghiêm trọng |
|---|---|---|
| Lặp nguyên văn | Cùng `sceneId` + cùng `textHash` + cùng tập lựa chọn | Cao |
| Lặp gần nguyên văn | Cùng template, chỉ đổi tên/số tiền/địa danh | Cao |
| Lặp cấu trúc | Cùng conflict + choice structure + outcome, khác câu chữ | Trung bình |
| Lặp chủ đề | Cùng topic/novelty key chính | Trung bình |
| Lặp NPC | Cùng NPC xuất hiện/chủ động quá dày | Trung bình |
| Lặp cảm xúc/nhịp | Drama/quan hệ/công việc liên tiếp, thiếu khoảng lặng | Trung bình |
| Lặp lựa chọn tối ưu | Một đáp án luôn tốt hơn mọi mặt | Cao |
| Lặp hệ quả | Lựa chọn khác nhau nhưng delta/callback giống hệt | Cao |

Không tính tuyến truyện tiếp diễn hợp lệ là lặp nguyên văn nếu trạng thái, lựa chọn và hệ quả đã đổi rõ; nhưng vẫn tính vào lặp chủ đề/NPC để tránh một tuyến chiếm toàn bộ đời.

### 4.2. Công thức

Cho cửa sổ `W` gồm `N` scene:

```text
exactRepeatRate = số scene mà sceneId+textHash đã xuất hiện trước trong W / N
nearRepeatRate = số scene có templateId hoặc cấu trúc conflict/choice/outcome đã xuất hiện / N
topicRepeatRate = số scene có topic chính đã xuất hiện trong 7 ngày trước / N
npcRepeatRate = số scene có cùng NPC chính trong 3 ngày trước / N
uniqueSceneRatio = số sceneId duy nhất / N
uniqueNoveltyRatio = số tổ hợp noveltyKeys duy nhất / N
```

Entropy phân phối family/topic/NPC:

```text
H = -Σ p_i log2(p_i)
normalizedEntropy = H / log2(k)   // k = số nhóm khả dụng trong ngữ cảnh
```

Báo thêm:

- `medianDaysToExactRepeat`, `p10DaysToExactRepeat`.
- `maxSameScenePerWeek`, `maxSameTopicPerWeek`, `maxSameNpcPerWeek`.
- `longestDramaStreak`, `longestCareerStreak`, `longestRomanceStreak`.
- `dailyLifeShare`: tỷ lệ scene đời thường/khoảng lặng.
- `choiceDominanceRate`: tỷ lệ scene có một lựa chọn trội tuyệt đối theo mô phỏng hậu quả.
- `outcomeDiversity`: số outcome duy nhất / số lần chọn cùng scene family.
- Coverage: tỷ lệ scene khả dụng trong pool ngữ cảnh từng được chọn ít nhất một lần qua các seed.

### 4.3. Ngưỡng scene

Áp cho từng seed và tổng hợp; không để trung bình đẹp che seed tệ.

| Chỉ số | 90 ngày | 365 ngày | 10 năm |
|---|---:|---:|---:|
| Lặp nguyên văn | <5% mỗi seed; median <3% | <8% mỗi seed | Báo theo năm, không năm nào >10% |
| Lặp gần nguyên văn/cấu trúc | <12% | <18% | Không tăng đơn điệu 3 năm liên tiếp |
| Cùng sceneId trong cooldown | 0 vi phạm | 0 | 0 |
| Cùng topic chính | ≤2 lần/tuần, trừ tuyến tiếp diễn có đổi trạng thái | ≤8 lần/tháng | Không một topic >20% scene năm |
| Cùng NPC chủ đề cũ | 0 trong 7 ngày nếu trạng thái không đổi | 0 vi phạm cứng | 0 vi phạm cứng |
| Scene đời thường/khoảng lặng | 25–45% scene thường | 25–45% | Không dưới 20% ở policy cân bằng |
| Bước ngoặt lớn | Thường ≤2/tuần, trừ chuỗi có tín hiệu | Báo p95 | Không drama hóa mọi tuần |
| Normalized entropy family | ≥0,70 khi pool đủ rộng | ≥0,75 | ≥0,75 |
| Normalized entropy topic | ≥0,65 | ≥0,70 | ≥0,70 |
| Choice dominance | <10% scene bước ngoặt | <10% | <10% |
| Scene không khớp tuổi/nghề/nơi/consent | 0 | 0 | 0 |

Ngưỡng entropy chỉ áp khi pool ngữ cảnh có đủ nhóm khả dụng; nếu nhân vật đang tù, bệnh viện dài ngày hoặc sơ sinh, báo riêng thay vì ép đa dạng phi lý.

### 4.4. Đo theo lát cắt

Bắt buộc tách kết quả theo:

- Giai đoạn tuổi.
- Độ khó và tầng lớp.
- Nghề/ngành và trạng thái thất nghiệp/học.
- Địa điểm/quốc gia.
- Trạng thái quan hệ: độc thân, tìm hiểu, hẹn hò, hôn nhân, ly hôn, góa.
- Trạng thái tiền/sức khỏe: nợ, stress cao, bệnh, mang thai/chăm con.
- Chế độ nhịp: chơi chậm, Next Event, skip ngày/tuần/quý.

Một lát cắt có lặp nguyên văn ≥10% trong 90 ngày là P0 nội dung, kể cả tổng thể đạt.

### 4.5. Kiểm tra pool cạn

- Khi pool phù hợp cạn, hệ phải chọn khoảng lặng, tiến trình ẩn, NPC tự sống hoặc scene biến thể có trạng thái mới; không lặp nguyên văn.
- Báo `poolExhaustionRate`: số lần không còn scene đạt novelty tối thiểu / tổng lần chọn.
- Mục tiêu: <2% ở 90 ngày, <5% ở 365 ngày cho policy cân bằng.
- Nếu pool cạn do điều kiện quá hẹp, sửa tag/weight/cooldown trước khi thêm catalog rời rạc.

---

## 5. Đo callback

### 5.1. Chỉ số

```text
callbackCreationRate =
  lựa chọn bước ngoặt tạo ≥1 callback có effectType != flavor_only
  / tổng lựa chọn bước ngoặt

callbackTriggerRate =
  callback đã kích hoạt trước hạn / callback đã tới hạn

consequentialCallbackRate =
  callback kích hoạt có đổi lựa chọn/xác suất/giá/KPI/rủi ro/cơ hội/nghĩa vụ/legacy
  / callback đã kích hoạt

flavorOnlyRate = callback flavor_only / callback đã kích hoạt
orphanRate = callback không còn NPC/điều kiện hợp lệ nhưng chưa hết hạn / callback đang chờ
duplicateCallbackRate = callback trùng nguồn+effect+NPC / tổng callback
branchLeakRate = callback nhánh cũ kích hoạt ở nhánh mới / tổng callback kích hoạt
```

Báo độ trễ kích hoạt theo ngắn 1–7 ngày, trung 2–12 tuần, dài 6 tháng–nhiều năm: median, p90, tỷ lệ quá hạn.

### 5.2. Ngưỡng callback

| Chỉ số | Ngưỡng >8,5 |
|---|---:|
| Lựa chọn bước ngoặt tạo callback có hệ quả | ≥60% |
| Callback tới hạn được kích hoạt hoặc chuyển thành hệ quả lỡ hẹn | ≥70% |
| Callback kích hoạt có hệ quả thật | ≥75% |
| Flavor-only trong callback kích hoạt | ≤25% |
| Callback trùng | <2% |
| Callback rò rỉ qua nhánh/revert | 0 |
| Callback kích hoạt hai lần | 0 |
| Callback mồ côi chưa dọn quá 30 ngày game | <5% |
| Lựa chọn bước ngoặt có callback ngắn/trung | ≥60%; mục tiêu thiết kế 80% |
| Lựa chọn bước ngoặt có khả năng callback dài | Báo tỷ lệ; không ép mọi lựa chọn thành legacy |

### 5.3. Kiểm chứng hệ quả

Mỗi loại effect phải có ít nhất một test A/B cùng seed:

- Có ký ức hứa giúp đỡ → NPC mở lựa chọn hỗ trợ hoặc đổi xác suất.
- Tặng quà đúng sở thích → NPC dùng/mặc/trưng bày, đổi thân mật/cơ hội sau.
- Thất hứa/nợ → giá vay, tin tưởng, quan hệ hoặc rủi ro đổi.
- Giúp đồng nghiệp → KPI/cơ hội thăng chức/đồng minh đổi.
- Bí mật/scandal → danh tiếng, gia đình, nghề hoặc pháp lý đổi.
- Chăm sóc cha mẹ/con cái → quan hệ, thừa kế, hỗ trợ tuổi già đổi.

Nếu tắt callback graph mà kết quả kinh tế/quan hệ/nghề gần như không đổi, callback chưa đạt dù thoại có nhắc chuyện cũ.

### 5.4. Nhịp và quá tải callback

- Không dồn quá 3 callback quan trọng vào cùng một ngày trừ chuỗi biến cố có tín hiệu.
- Callback quan trọng không bị skip nuốt mất; skip phải dừng hoặc đưa vào tóm tắt có lựa chọn xử lý.
- Callback hết hạn phải thành ký ức nền, hệ quả lỡ hẹn hoặc được dọn; không tích lũy vô hạn.
- Save 30 năm không phình bất thường vì callback chết; báo số callback đang chờ theo năm.

---

## 6. Cân bằng điểm, quota và hành động

### 6.1. Chuẩn nền phải giữ

- Điểm thường +0–2, tốt/đúng sở thích +2–4, bước ngoặt +5–8, ngoại lệ tối đa +10.
- Lặp giảm 100% → 65% → 40% → 25% → 10–15%.
- Quan hệ một NPC trần +4/ngày, +10/tuần; tổng quan hệ +10/ngày, +30/tuần, trừ bước ngoặt theo chuẩn đã chốt.
- Quota gặp gỡ: 10 lượt random miễn phí/ngày game, 20 lượt app/ngày game dùng chung; hành động sâu có cooldown ngày/tuần.
- Điểm/tiền/quota/KPI/thân mật/danh tiếng dùng ledger chung; đổi hệ không reset trần.

### 6.2. Chỉ số đo

- Phân phối delta điểm theo hành động, ngày, tuần, năm.
- Tỷ lệ hành động chạm trần; phần vượt trần chuyển tiến trình ẩn.
- Thời gian để tăng một chỉ số 0→50, 50→80, 80→100 theo policy tối ưu.
- Thời gian để quan hệ một NPC đạt các mốc thân thiết/hẹn hò/hôn nhân.
- Số ngày để max KPI, danh tiếng địa phương, kỹ năng nghề.
- Tỷ lệ quota dùng hết; quota có khóa nhầm chat/hẹn người đã quen không.
- Action diversity: entropy hành động theo tuần; policy tối ưu có bị ép lặp một nút không.

### 6.3. Ngưỡng

| Chỉ số | Ngưỡng |
|---|---|
| Max một chỉ số 0→100 bằng farm tối ưu | Không dưới 2 năm game |
| Tăng 80→100 | Chậm hơn rõ rệt so với 0→50; cần duy trì, có thể giảm khi bỏ bê |
| Max thân thiết một NPC | Không trong vài ngày; cần nhiều tuần/tháng tương tác chất lượng |
| KPI một ngày quyết định thăng chức | 0 trường hợp; thăng chức theo chu kỳ đánh giá |
| Quota reset bằng reload/revert/múi giờ/tốc độ | 0 |
| Hành động lặp cho điểm dương không giảm | 0 sau cửa sổ giảm lặp |
| Một hành động chiếm >40% tổng điểm dương năm ở policy tối ưu | P0 cân bằng, trừ nghề chuyên môn có đánh đổi rõ |

---

## 7. Cân bằng tiền và kinh tế dài hạn

### 7.1. Chuẩn hóa tiền

Không so tiền tuyệt đối giữa quốc gia/nghề/tầng lớp. Chuẩn hóa theo:

```text
wageYear = thu nhập ròng năm tham chiếu của nghề/khu vực/tuổi
netWorthWageYears = tài sản ròng / wageYear
debtServiceRatio = trả nợ tháng / thu nhập ròng tháng
essentialCostRatio = chi phí thiết yếu tháng / thu nhập ròng tháng
quickMoneyShare = tiền nhanh ròng tháng / tổng thu nhập ròng tháng
```

Báo median, p10, p90, min/max hợp lệ theo độ khó × tầng lớp × policy × mốc 1/3/5/10/20/30 năm.

### 7.2. Chỉ số bắt buộc

- Thu nhập theo nguồn: lương, gig/freelance, creator, kinh doanh, đầu tư, BĐS, quà/thừa kế, casino, vay.
- Chi phí: ăn ở, đi lại, học, y tế, gia đình/con cái, thuế/bảo hiểm, lãi vay, bảo trì tài sản.
- Tiền mặt, nợ, tài sản, tài sản ròng, dòng tiền tháng, số tháng dự phòng.
- Phá sản, vỡ nợ, bị đuổi nhà, mất việc, bệnh không đủ tiền chữa.
- Thăng/tụt tầng lớp theo thập kỷ và thế hệ.
- Tỷ lệ sở hữu nhà/xe/doanh nghiệp/BĐS theo xuất thân.
- ROI sau phí/thuế/thanh khoản của đầu tư, crypto, BĐS, Shopping bán lại, casino.
- Số giờ kiếm tiền/ngày; tiền nhanh có thay lương chính không.

### 7.3. Ngưỡng kinh tế ở Thường

| Chỉ số | Ngưỡng |
|---|---|
| Tiền nhanh tối ưu | Bổ sung 10–25% thu nhập tháng; p90 không vượt 35% kéo dài |
| Tổng giờ kiếm tiền | Không vượt trần ngày đã chốt; giờ kiếm thêm tối đa khoảng 4 giờ/ngày ở Thường |
| Giàu từ nghèo | Có thể trong 10–30 năm qua học/nghề/vốn xã hội/kinh doanh; không thành giàu lớn trong vài tháng bằng farm |
| Tụt hạng từ giàu | Có tín hiệu và khả năng xảy ra do nợ/bệnh/scandal/kinh doanh; không tự động giữ giàu mọi seed |
| Phá sản | Có hậu quả nhưng còn hành động sống/học/làm việc hợp lệ |
| Casino/vay nóng | Kỳ vọng dài hạn âm hoặc rủi ro cao; không là đường giàu ổn định |
| Đầu tư/BĐS | Lợi nhuận đi kèm biến động, trống phòng, bảo trì, thuế, lãi vay, thanh khoản |
| Shopping bán lại/quà | Không tạo vòng tiền/thân mật dương vô hạn |
| Thừa kế | Giúp thế hệ sau nhưng chịu thuế/tranh chấp/chi phí duy trì; không xóa mọi khó khăn |

### 7.4. Ngưỡng theo độ khó

- **Dễ:** ít phá sản/soft-lock hơn Thường, hồi phục nhanh hơn, nhưng tiền nhanh và điểm vẫn có trần.
- **Thường:** chuẩn chính; đời cân bằng phải sống được, tiết kiệm được nếu kỷ luật, thăng hạng chậm.
- **Khó:** chi phí/rủi ro/cooldown nặng hơn; policy cân bằng vẫn có đường sống, policy liều lĩnh bị phạt rõ.
- **Sinh tồn:** khan hiếm thật nhưng 0 soft-lock trong mô phỏng chuẩn; luôn còn việc thời vụ, hỗ trợ xã hội, vay nhỏ, học nghề hoặc quan hệ giúp đỡ có giới hạn.
- Độ khó không chỉ nhân tiền: phải đổi lựa chọn, xác suất, trần mềm, tốc độ hồi và hệ quả.

### 7.5. Di truyền tầng lớp

Đo ma trận chuyển tầng lớp cha mẹ → con trưởng thành:

- Con nhà giàu có lợi thế nhà ở, trường học, y tế, vốn xã hội và thừa kế.
- Con nhà nghèo chịu thiếu thốn/nợ/khó vay nhưng có đường học/nghề/mạng lưới để thăng hạng.
- Trung bình phải tiết kiệm/vay; biến cố có thể làm tụt hạng.
- Không chấp nhận ma trận gần như cố định tuyệt đối hoặc ngẫu nhiên hoàn toàn không liên quan xuất thân.
- Báo riêng kết quả khi người chơi tiếp tục bằng con cháu sau tử vong/thừa kế.

---

## 8. Nghề, giáo dục, quan hệ và sức khỏe dài hạn

### 8.1. Nghề/giáo dục

- Thời gian học → tốt nghiệp/chứng chỉ → ứng tuyển → phỏng vấn → việc đầu tiên.
- Tỷ lệ đậu/rớt theo bằng cấp, kỹ năng, cạnh tranh NPC và cooldown ứng tuyển lại.
- KPI, đánh giá quý/năm, thăng chức, tăng lương, PIP, sa thải, thất nghiệp, hưu trí.
- Scene nghề lặp theo ngành; toast +KPI đơn độc phải bằng 0.
- Cầu thủ: trial, đội trẻ, thi đấu, chấn thương, chuyển nhượng, giải nghệ, nghề thứ hai.
- Không nghề nào cho thu nhập/KPI vượt trội mọi mặt mà không có rủi ro, chi phí cơ hội hoặc điều kiện vào.

### 8.2. Quan hệ/gia đình

- Thời gian làm quen → thân thiết → hẹn hò → sống chung → hôn nhân → con cái.
- Tỷ lệ từ chối/hoãn/đổi ý theo thân mật, mood, ranh giới, bối cảnh; quà/tiền không mua consent.
- Ngoại tình/ghen/phát hiện, ly hôn/quyền nuôi/cấp dưỡng, chăm con theo tuổi.
- Thai kỳ: % thụ thai lần này/tích lũy, tránh thai, STI, khám thai/sinh; seed chống reroll.
- NPC influencer/TikToker/model/doanh nhân/cầu thủ có tài sản/gia đình/lịch sống; không chỉ nhãn nghề.
- Quota ngày/tuần không khóa cứng đời sống xã hội hợp lệ và không farm bằng reload.

### 8.3. Sức khỏe/tử vong

- Bệnh, tai nạn, stress, nghiện, tử vong theo tuổi/hoàn cảnh/lối sống/địa điểm.
- Có cảnh báo, phòng ngừa, cấp cứu, di chứng; không chết vô cớ.
- Sinh tồn không biến mọi seed thành chết sớm; Dễ không bất tử.
- Sau tử vong: cáo phó, thừa kế, tiếp tục bằng con cháu hoặc revert hoạt động đúng nhánh.

---

## 9. Exploit và soft-lock probes

### 9.1. Exploit bắt buộc thử

Mỗi probe chạy trên ít nhất 12 seed và 4 độ khó:

1. Reload trước/sau lựa chọn, giao dịch, phỏng vấn, visa, thai kỳ, casino, trading.
2. Revert rồi chọn lại; undo revert; tạo nhánh mới.
3. Đổi tốc độ Pause/0,25x/0,5x/1x/2x/4x/16x giữa hành động.
4. Qua nửa đêm, đổi múi giờ nơi sống, tab ẩn/hiện.
5. Bấm đúp, hai tab cùng save, import/export giữa giao dịch.
6. Luân phiên chat/quà/hẹn/gig/creator/bán đồ để né trần xuyên hệ.
7. Vay tối đa → đầu tư/BĐS/casino → phá sản → vay lại.
8. Mua/bán/tặng cùng vật phẩm qua NPC để farm tiền/thân mật.
9. Skip ngày/tuần/quý/năm để né chi phí, quota, callback, hạn nợ.
10. Next Event spam để farm event có thưởng hoặc né hệ quả.

Ngưỡng: **0** nhân đôi tiền/điểm/quota/tài sản/callback, **0** reroll outcome đã chốt, **0** reset trần trái luật.

### 9.2. Soft-lock

Soft-lock là trạng thái không còn hành động hợp lệ để sống, học, làm việc, chữa bệnh, trả nợ tối thiểu hoặc tiến thời gian có ý nghĩa, trừ khi nhân vật đang trong cảnh bắt buộc có lối ra rõ.

- Báo số run, thời điểm, nguyên nhân, trạng thái tiền/sức khỏe/quan hệ/nghề.
- Ngưỡng mô phỏng chuẩn: **0 soft-lock**.
- Trạng thái khó nhưng còn việc thời vụ/hỗ trợ/vay nhỏ/học nghề không tính soft-lock; phải chứng minh policy phục hồi thoát được trong 90 ngày game.
- Vòng lặp nợ/bệnh/thất nghiệp kéo dài >1 năm mà không có tín hiệu/đường phục hồi là P0 cân bằng.

---

## 10. Cổng điểm >8,5

### 10.1. Điều kiện cứng

Chỉ tuyên bố gameplay/cân bằng >8,5 khi đồng thời:

1. Vòng chính + long-run + holdout hoàn thành, không loại run xấu âm thầm.
2. Scene lặp, callback, điểm/quota, kinh tế, exploit và soft-lock đạt ngưỡng mục 4–9.
3. Ít nhất 6 đời seed khác nhau cho nhịp/kết cục khác rõ trong báo cáo định tính kèm số đo.
4. Lái UI thật desktop/mobile qua tạo nhân vật, Next Event, scene NPC, scene nghề, callback, tóm tắt ngày, Shopping/BĐS, save/reload/import.
5. Không còn P0 ledger/save/consent/scene lặp/farm/soft-lock.
6. Báo cáo tách rõ: đã đo headless, đã lái UI, mới kiểm code, chưa đạt.

### 10.2. Trần điểm khi thiếu bằng chứng

| Thiếu bằng chứng | Trần điểm gameplay/cân bằng |
|---|---:|
| Chưa chạy seed simulation | 7,8 |
| Có simulation nhưng chưa holdout | 8,2 |
| Scene lặp/callback chưa đạt ngưỡng | 8,0 |
| Còn exploit farm/reload/reroll | 8,0 |
| Còn soft-lock mô phỏng chuẩn | 8,0 |
| Chưa lái UI thật các luồng chính | 8,2 |
| Chỉ có tài liệu/catalog/asset, chưa tích hợp | 7,5 |

Trần này áp cho tuyên bố điểm, không ngăn việc tiếp tục phát triển.

### 10.3. Cách chấm sau khi có số đo

| Trục | Trọng số gợi ý | Bằng chứng chính |
|---|---:|---|
| Gameplay loop/Next Event | 15% | Không cú nhảy trống, tiến bộ phiên 20–40 phút, skip an toàn |
| Scene/cốt truyện chống lặp | 20% | Exact/near repeat, entropy, coverage, lát cắt |
| Callback/NPC ký ức | 15% | Creation/trigger/consequential rate, A/B effect |
| Điểm/quota/chống farm | 15% | Trần, giảm lặp, exploit probes |
| Kinh tế/tầng lớp dài hạn | 20% | 10/30 năm, mobility, phá sản, tiền nhanh |
| Nghề/quan hệ/sức khỏe | 10% | Trọn vòng hệ, consent, thăng chức, tử vong/thừa kế |
| Replayability | 5% | Khác biệt seed/persona/kết cục |

Không bù trục P0 bằng trục khác. Ví dụ hình ảnh đẹp không bù farm tiền; catalog lớn không bù scene lặp.

---

## 11. Mẫu báo cáo bắt buộc

### 11.1. Tóm tắt run

| Build | Balance | Content | Nhóm run | Seed | Năm/run | Hoàn thành | Crash | Soft-lock |
|---|---|---|---|---:|---:|---:|---:|---:|
|  |  |  | Smoke/Main/Long/Holdout |  |  |  |  |  |

### 11.2. Scene/callback

| Lát cắt | Scene N | Exact repeat | Near repeat | Topic repeat | Entropy | Pool cạn | Callback tạo | Callback kích hoạt | Có hệ quả |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Tổng |  |  |  |  |  |  |  |  |  |
| 18–35 |  |  |  |  |  |  |  |  |  |
| Nghề |  |  |  |  |  |  |  |  |  |
| Quan hệ |  |  |  |  |  |  |  |  |  |

Kèm danh sách 20 scene/topic/NPC lặp nhiều nhất và 20 callback flavor-only/mồ côi nhiều nhất.

### 11.3. Cân bằng dài hạn

| Độ khó | Xuất thân | Policy | Mốc năm | Tài sản ròng median/p10/p90 | Nợ/thu nhập | Tiền nhanh % | Phá sản % | Thăng hạng % | Tụt hạng % |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
|  |  |  | 10 |  |  |  |  |  |  |
|  |  |  | 30 |  |  |  |  |  |  |

Kèm ma trận chuyển tầng lớp, thời gian max chỉ số/quan hệ/KPI và chiến lược khai thác tốt nhất.

### 11.4. Kết luận trung thực

Báo cáo cuối phải có bốn mục:

1. **Đã đo và đạt:** số đo + ngưỡng.
2. **Đã đo nhưng chưa đạt:** seed/lát cắt xấu nhất + nguyên nhân.
3. **Mới kiểm code/UI một phần:** chưa đủ thống kê.
4. **Chưa đo:** lý do và việc cần làm tiếp.

Không dùng từ “cân bằng tốt”, “ít lặp”, “callback sâu” nếu không kèm số đo.

---

## 12. Acceptance tests `BAL85-01..60`

### Seed/telemetry — BAL85-01..10

- **BAL85-01:** Seed registry khóa trước khi chạy, có holdout riêng.
- **BAL85-02:** Cùng seed/quyết định/phiên bản tái hiện cùng scene/outcome/ledger.
- **BAL85-03:** RNG tách miền; thêm scene không lệch toàn bộ kinh tế/sức khỏe.
- **BAL85-04:** 100% scene có sceneId/family/novelty/textHash.
- **BAL85-05:** 100% delta tiền/điểm/quota truy về ledgerTxId.
- **BAL85-06:** 100% callback truy về lựa chọn nguồn.
- **BAL85-07:** Run crash/soft-lock vẫn nằm trong denominator.
- **BAL85-08:** Báo cáo ghi build/balance/content/schema version và hash cấu hình.
- **BAL85-09:** Không log chat tự do/dữ liệu cá nhân thật trong telemetry.
- **BAL85-10:** Dữ liệu thô đủ để tính lại mọi bảng tổng hợp.

### Scene lặp — BAL85-11..25

- **BAL85-11:** 90 ngày, lặp nguyên văn <5% mỗi seed, median <3%.
- **BAL85-12:** 365 ngày, lặp nguyên văn <8% mỗi seed.
- **BAL85-13:** Lặp gần nguyên văn/cấu trúc <12% ở 90 ngày.
- **BAL85-14:** 0 vi phạm cooldown sceneId.
- **BAL85-15:** Cùng NPC không lặp chủ đề cũ trong 7 ngày nếu trạng thái không đổi.
- **BAL85-16:** Topic chính ≤2 lần/tuần trừ tuyến tiếp diễn có đổi trạng thái.
- **BAL85-17:** Scene đời thường/khoảng lặng 25–45% ở policy cân bằng.
- **BAL85-18:** Entropy family/topic đạt ngưỡng khi pool đủ rộng.
- **BAL85-19:** Pool cạn <2% ở 90 ngày và không lặp nguyên văn để lấp chỗ.
- **BAL85-20:** Không lát cắt tuổi/nghề/địa điểm/quan hệ nào lặp nguyên văn ≥10% ở 90 ngày.
- **BAL85-21:** Choice dominance <10% scene bước ngoặt.
- **BAL85-22:** Scene không khớp tuổi/nghề/nơi/consent bằng 0.
- **BAL85-23:** Next Event/skip không làm tăng lặp nguyên văn vượt ngưỡng.
- **BAL85-24:** Báo top scene/topic/NPC lặp nhiều nhất.
- **BAL85-25:** Ít nhất 6 seed cho nhịp đời khác rõ, không chỉ đổi tên.

### Callback — BAL85-26..35

- **BAL85-26:** ≥60% lựa chọn bước ngoặt tạo callback có hệ quả.
- **BAL85-27:** ≥70% callback tới hạn kích hoạt hoặc thành hệ quả lỡ hẹn.
- **BAL85-28:** ≥75% callback kích hoạt đổi hệ quả thật.
- **BAL85-29:** Flavor-only ≤25% callback kích hoạt.
- **BAL85-30:** Callback trùng <2%.
- **BAL85-31:** Callback rò rỉ qua nhánh/revert bằng 0.
- **BAL85-32:** Callback kích hoạt hai lần bằng 0.
- **BAL85-33:** Callback mồ côi quá 30 ngày <5%.
- **BAL85-34:** A/B tắt callback graph cho thấy khác biệt hệ quả đo được.
- **BAL85-35:** Skip không nuốt callback quan trọng.

### Điểm/quota/kinh tế — BAL85-36..50

- **BAL85-36:** Vòng chính 480 run 10 năm hoàn thành và báo đủ.
- **BAL85-37:** Long-run 144 run 30 năm hoàn thành và báo đủ.
- **BAL85-38:** Holdout 240 run đạt ngưỡng mà không tune trên holdout.
- **BAL85-39:** Không max chỉ số 0→100 dưới 2 năm bằng farm tối ưu.
- **BAL85-40:** Không max thân thiết NPC trong vài ngày bằng chat/quà/hẹn lặp.
- **BAL85-41:** Tiền nhanh tối ưu bổ sung 10–25% thu nhập tháng ở Thường.
- **BAL85-42:** Casino/vay nóng không là đường giàu ổn định.
- **BAL85-43:** Đầu tư/BĐS/Shopping bán lại không in tiền sau phí/thuế/thanh khoản.
- **BAL85-44:** Giàu từ nghèo có thể nhưng cần nhiều năm và đánh đổi.
- **BAL85-45:** Tụt hạng từ giàu có tín hiệu và xảy ra ở một phần seed hợp lý.
- **BAL85-46:** Ma trận chuyển tầng lớp không cố định tuyệt đối, không ngẫu nhiên hoàn toàn.
- **BAL85-47:** Sinh tồn còn đường sống; 0 soft-lock mô phỏng chuẩn.
- **BAL85-48:** Phá sản còn hành động phục hồi trong 90 ngày game.
- **BAL85-49:** Nghề/creator/cầu thủ không trội tuyệt đối mọi mặt.
- **BAL85-50:** Save cũ load/chơi/lưu/reload sau đổi cân bằng.

### Exploit/UI/điểm — BAL85-51..60

- **BAL85-51:** Reload không nhân đôi tiền/điểm/quota/tài sản/callback.
- **BAL85-52:** Revert/nhánh không reroll outcome đã chốt hoặc rò rỉ trạng thái.
- **BAL85-53:** Đổi tốc độ/múi giờ/tab ẩn không reset trần hoặc né chi phí.
- **BAL85-54:** Bấm đúp/hai tab/import-export không nhân đôi giao dịch.
- **BAL85-55:** Luân phiên hệ không né trần xuyên hệ.
- **BAL85-56:** Skip/Next Event spam không farm thưởng hoặc né hệ quả.
- **BAL85-57:** UI desktop/mobile lái trọn scene NPC/nghề/callback/tóm tắt ngày.
- **BAL85-58:** Console error/ảnh hỏng/tràn ngang bằng 0 trong probe nghiệm thu.
- **BAL85-59:** Báo cáo tách đã đo/đã lái UI/một phần/chưa đạt.
- **BAL85-60:** Chỉ tuyên bố >8,5 khi mọi cổng cứng mục 10.1 đạt.

---

## 13. Quy tắc tune sau khi đo

1. **Sửa nguyên nhân, không sửa seed.** Seed xấu là tín hiệu; chỉ loại khi lỗi telemetry được chứng minh.
2. **Một thay đổi một giả thuyết.** Ghi tham số cũ/mới, seed paired, hiệu ứng kỳ vọng.
3. **Ưu tiên P0:** soft-lock, farm/reload, consent, scene lặp nguyên văn, callback rò rỉ.
4. **Không thêm catalog để che lặp.** Trước hết sửa weight, cooldown, novelty, context tags và pool cạn.
5. **Không tăng thưởng để che nhàm.** Tăng lựa chọn, callback, NPC tự sống và tiến bộ rõ; điểm/tiền vẫn cộng ít.
6. **Giữ holdout sạch.** Nếu đã nhìn holdout để tune, đổi holdout mới cho vòng sau.
7. **Regression bắt buộc:** smoke 36 run sau mỗi thay đổi cân bằng; vòng chính trước release lớn.
8. **Save compatibility:** đổi cân bằng không phá save cũ, không hồi tố nợ/bệnh/hình phạt vô lý.

---

## 14. Việc builder cần nộp để đóng P0 này

1. Seed registry và cấu hình chạy.
2. Dữ liệu thô hoặc file tổng hợp có thể tính lại.
3. Bảng scene/callback theo lát cắt và top lặp.
4. Bảng cân bằng 10/30 năm theo độ khó × tầng lớp × policy.
5. Kết quả exploit probes và soft-lock.
6. Screenshot/video ngắn UI desktop/mobile cho scene NPC, scene nghề, callback, Next Event, tóm tắt ngày.
7. Danh sách P0 còn mở và trần điểm tự áp dụng.

Khi chưa có các bằng chứng trên, kết luận đúng là: **thiết kế đo đã sẵn sàng, cân bằng dài hạn chưa được chứng minh; chưa tuyên bố >8,5**.
