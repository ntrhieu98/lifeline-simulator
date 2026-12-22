# Story Director chống lặp v2 — Một Đời · Lifeline

> Mục tiêu: ngữ cảnh nhiều hơn và hấp dẫn hơn, nhưng không biến game thành máy xáo câu chữ. Director phải chọn **chuyện mới có ý nghĩa** theo trạng thái đời, ký ức NPC, địa điểm, lựa chọn trước và hệ quả trì hoãn; đo được tỷ lệ lặp nguyên văn **<5% trong mọi cửa sổ 90 ngày game**.
>
> Đây là đặc tả nghiệm thu, không phải bằng chứng đã triển khai. Chỉ chấm Story Director/gameplay >8,5 khi có telemetry, seed simulation, holdout và lái UI thật đạt cổng ở mục 12–14.

## 0. Chuẩn nền không được phá

- Cốt truyện 6 trụ cột: storylet khớp trạng thái; NPC có đời sống/ký ức/callback; lựa chọn đánh đổi; nhịp vi mô–chu kỳ–bước ngoặt; đời thường ấm áp xen kịch tính/khoảng lặng; bản sắc/trait/danh tiếng/môi trường tích lũy.
- Gameplay liền mạch/anti-AFK theo `gameplay-cohesion-anti-afk.md`: mục tiêu → CTA tiếp theo → beat → lựa chọn → ledger → callback → mục tiêu cập nhật; 0 màn hình chết; 100/100 cú nhảy có payload; callback thật ≥75%; repeat <5%.
- Realtime event-driven: 1x = 1 giây thật = 3 phút game; CTA “Sự kiện tiếp theo” đổi nhãn theo ngữ cảnh; không cú nhảy trống; tối đa một khoảng lặng có nội dung liên tiếp.
- Tuổi/sự kiện đúng vòng đời: 0 tuổi không trường lớp/nghề/điện thoại/tiền/dating; mọi storylet qua cổng phát triển + pháp lý quốc gia + bối cảnh/giám hộ/đồng thuận.
- 18+ mặc định, chỉ người lớn đồng thuận, fade-to-black, không explicit; dưới 18 không sexualize ở mọi surface.
- Identity match: cùng nhân vật cùng `identity_id/gene_id/seed/reference` ở profile/dating/chat/gia phả/event/outfit/ceremony; ảnh archetype chưa gắn identity không được gán cho nhân vật có tên; 0 fallback mặt khác.
- Điểm cộng ít theo ngữ cảnh, giảm lặp, trần ngày/tuần; quota quan hệ 10 random + 20 app/ngày game; tiền/giờ/quota qua ledger một nguồn, chống farm/reroll.
- Save cá nhân IndexedDB + export/import; deterministic seed + idempotency; reload/revert/import không reroll outcome, không nhân đôi callback/tiền/điểm/quota.
- Photoreal cho hero/profile/dating/event, catalog lớn painted; BGM nguyên bản/CC0 theo bối cảnh; 3D disable cứng.

## 1. Vấn đề cần sửa: “lặp” không chỉ là trùng câu

Người chơi cảm thấy nhàm khi một hoặc nhiều lớp sau lặp, dù câu chữ đã đổi:

| Lớp lặp | Dấu hiệu người chơi nhận ra | Ví dụ xấu |
|---|---|---|
| Nguyên văn | Cùng mở đầu/thoại/kết quả | “Mẹ gọi điện hỏi ăn chưa?” xuất hiện y hệt |
| Storylet/family | Cùng khung chuyện, chỉ thay tên | Đồng nghiệp nhờ làm hộ việc 5 lần |
| NPC | Một NPC chiếm mọi beat | Cùng người nhắn chủ động 3 lần liên tiếp |
| Địa điểm | Quanh quẩn cafe/nhà/công ty | Mọi hẹn hò đều cafe cùng bố cục |
| Loại lựa chọn | Luôn chọn A tốt/B xấu/C trung lập | Không có đánh đổi thật |
| Hệ quả | Chọn khác nhưng delta giống hệt | Mọi lựa chọn đều +2 thân mật |
| Nhịp | Ngày nào cũng biến cố cùng cường độ | Không khoảng lặng, không cao trào |
| Arc | Chuyện mở rồi biến mất | NPC hứa mai trả lời nhưng không callback |
| Ngữ cảnh | Event không khớp tuổi/tiền/nghề/quan hệ | 0 tuổi đi học, thất nghiệp vẫn KPI công ty |
| Hình/âm | Cùng mặt khác người, cùng outfit/BGM sai bối cảnh | Đi chùa mặc bikini, tang lễ nhạc tiệc |

**Nguyên tắc:** đổi từ đồng nghĩa, thay tên NPC hoặc đổi màu nền không tính là nội dung mới. Biến thể chỉ có giá trị khi đổi ít nhất một trong: điều kiện kích hoạt, thông tin mới, lựa chọn khả thi, đánh đổi, hệ quả, ký ức/callback, quan hệ xã hội, chi phí/thời gian, rủi ro hoặc tiến độ mục tiêu.

## 2. Kiến trúc Story Director

```text
WorldState + Ledger + PersonGraph + MemoryGraph + ArcGraph + NoveltyHistory
                              │
                              ▼
HardGate(age/country/consent/identity/realism/quota)
                              │
                              ▼
CandidateGenerator(storylet + callback + lịch hẹn + NPC chủ động + micro-beat)
                              │
                              ▼
NoveltyScorer + CooldownFilter + ArcScheduler + PacingController
                              │
                              ▼
VariantComposer(mở đầu/thoại/lựa chọn/kết quả/hình/BGM)
                              │
                              ▼
Commit nguyên tử: beat + lựa chọn + ledger + memory + callback + novelty history
                              │
                              ▼
Telemetry + tóm tắt + cliffhanger + mục tiêu cập nhật
```

### 2.1. Một hàng đợi, một Director

- Mọi lịch hẹn, deadline, callback, NPC chủ động, biến động, storylet và micro-beat đi qua **một hàng đợi sự kiện duy nhất**.
- Không hệ nào tự hẹn giờ riêng ngoài hàng đợi; điện thoại, nghề, quan hệ, ceremony, du lịch, Shopping, sức khỏe đều đăng ký event vào Director.
- Ưu tiên cứng: `mustStop` > callback đến hạn > lịch hẹn > deadline > NPC chủ động > biến động > storylet mới > micro-beat.
- `mustStop`: sinh nở, phỏng vấn, chuyến bay/tàu, hạn visa, nợ lớn, đồng thuận 18+, tang lễ, cấp cứu, quyết định pháp lý không quay lui. Tua nhanh không nhảy xuyên qua.
- Director không được trì hoãn mustStop chỉ để tăng novelty; novelty chỉ chọn cách trình bày/biến thể hợp lệ quanh sự kiện bắt buộc.

### 2.2. Candidate bắt buộc có metadata

```ts
type StoryCandidate = {
  candidateId: string;
  storyletId: string;
  familyId: string;
  topicKeys: string[];
  noveltyKeys: string[];
  arcId?: string;
  arcStage?: "seed" | "develop" | "complicate" | "climax" | "resolve" | "echo";
  source: "callback" | "appointment" | "deadline" | "npc" | "world" | "storylet" | "micro";
  mustStop: boolean;
  dueAt?: string;
  expiresAt?: string;
  personIds: string[];
  locationId?: string;
  locationType?: string;
  choiceTypes: ChoiceType[];
  consequenceTypes: string[];
  contextTags: string[];
  hardGates: HardGateResult[];
  baseWeight: number;
  cooldownProfileId: string;
  variantPools: {
    openings: string[];
    dialogueBeats: string[];
    choiceSets: string[];
    outcomes: string[];
  };
  goalLinks: string[];
  callbackSeeds: string[];
  crossEffects: string[];
};
```

Candidate thiếu `familyId`, `noveltyKeys`, `choiceTypes`, `goalLinks`, `callbackSeeds` hoặc `crossEffects` không được vào pool chính; chỉ được dùng làm flavor/micro-beat có giới hạn và phải báo trong audit nội dung.

## 3. Novelty score

### 3.1. Novelty là khoảng cách ngữ nghĩa, không phải độ hiếm ngẫu nhiên

Mỗi beat đã chơi tạo một `NoveltyFingerprint`:

```ts
type NoveltyFingerprint = {
  beatId: string;
  gameTime: string;
  storyletId: string;
  familyId: string;
  topicKeys: string[];
  personIds: string[];
  locationType?: string;
  choiceTypes: ChoiceType[];
  consequenceTypes: string[];
  openingHash: string;
  dialogueHash: string;
  outcomeHash: string;
  arcId?: string;
  emotionalTone: string;
  intensity: 0 | 1 | 2 | 3 | 4;
};
```

Novelty của candidate so với lịch sử 7/30/90/365 ngày game:

```text
noveltyScore =
  0.20 × storyletNovelty
+ 0.16 × familyNovelty
+ 0.14 × topicNovelty
+ 0.14 × npcNovelty
+ 0.10 × locationNovelty
+ 0.10 × choiceNovelty
+ 0.10 × consequenceNovelty
+ 0.06 × toneIntensityNovelty
```

Mỗi thành phần nằm trong `[0,1]`, tính bằng decay theo thời gian và số lần xuất hiện:

```text
componentNovelty = 1 - maxSimilarityToRecent × recencyDecay × frequencyPenalty
recencyDecay = exp(-daysSinceLast / tau)
frequencyPenalty = min(1, 0.55 + 0.15 × countInWindow)
```

`tau` mặc định: storylet 45 ngày, family 30 ngày, topic 21 ngày, NPC 14 ngày, địa điểm 10 ngày, loại lựa chọn 7 ngày, hệ quả 14 ngày. Callback/arc tiếp diễn được giảm phạt NPC/topic nếu trạng thái và hệ quả đã đổi rõ, nhưng vẫn tính vào thống kê chiếm sóng.

### 3.2. Ngưỡng chọn

| Loại beat | Novelty tối thiểu | Ghi chú |
|---|---:|---|
| Micro-beat đời thường | ≥0,45 | Có thể quen thuộc nhưng không nguyên văn |
| Storylet thường | ≥0,58 | Dưới ngưỡng chỉ chọn khi pool cạn có ghi log |
| Beat quan trọng/bước ngoặt | ≥0,68 | Phải đổi lựa chọn hoặc hệ quả thật |
| Callback/arc tiếp diễn | ≥0,38 | Ưu tiên nhân-quả; vẫn cấm lặp nguyên văn |
| MustStop/deadline | Không chặn bởi novelty | Biến thể trình bày phải mới nếu có thể |

- Candidate có `openingHash`, `dialogueHash` và `outcomeHash` cùng trùng beat trong 90 ngày bị loại cứng, trừ nghi lễ lặp có chủ đích như giỗ hằng năm nhưng thoại/hệ quả phải đổi theo năm/người tham dự.
- Nếu mọi candidate dưới ngưỡng, Director phải mở rộng ngữ cảnh trước khi hạ ngưỡng: đổi hệ, NPC, địa điểm, mục tiêu, callback đến hạn, khoảng lặng có nội dung hoặc tiến trình ẩn. Hạ ngưỡng phải ghi `poolExhaustion=true`.
- Novelty cao nhưng phi thực tế/sai tuổi/sai identity bị hard gate loại trước khi chấm điểm.

### 3.3. Điểm chọn cuối

```text
selectionScore =
  0.34 × relevanceToState
+ 0.24 × noveltyScore
+ 0.16 × arcUrgency
+ 0.10 × goalProgressValue
+ 0.08 × crossSystemValue
+ 0.08 × emotionalPacingFit
- spamPenalty
- farmPenalty
- overloadPenalty
```

- `relevanceToState`: khớp tuổi, tiền, nghề, sức khỏe, quan hệ, địa điểm, thời gian, mùa, văn hóa, mục tiêu.
- `arcUrgency`: callback sắp hết hạn, cliffhanger đã hứa, vòng lặp mở quá lâu.
- `emotionalPacingFit`: sau biến cố lớn cần hồi phục/đời thường; sau nhiều ngày phẳng cần biến động/cơ hội.
- Chọn bằng weighted sampling có seed deterministic trong top candidate đủ chuẩn, không luôn chọn điểm cao nhất để tránh máy móc; nhưng không random đều khiến chuyện vô nghĩa.
- Cùng seed + cùng trạng thái + cùng lịch sử phải cho cùng candidate; reload không reroll.

## 4. Cooldown storylet/NPC/địa điểm/loại lựa chọn

Cooldown là **cửa sổ giảm trọng số + chặn cứng có ngoại lệ nhân-quả**, không phải cấm tuyệt đối mọi lần quay lại. Callback, lịch hẹn và mustStop được đi qua cooldown mềm nhưng vẫn bị cấm lặp nguyên văn.

### 4.1. Storylet/family/topic

| Đơn vị | Chặn cứng | Giảm trọng số mạnh | Giảm nhẹ | Ngoại lệ |
|---|---:|---:|---:|---|
| Cùng `storyletId` | 30 ngày game | 31–90 ngày ×0,15 | 91–180 ngày ×0,55 | Arc stage khác + hệ quả khác |
| Cùng `familyId` | 3 ngày | 4–14 ngày ×0,35 | 15–30 ngày ×0,70 | Callback đến hạn |
| Cùng topic chính | 2 ngày | 3–7 ngày ×0,45 | 8–21 ngày ×0,75 | Chuỗi sự kiện có tiến triển |
| Cùng opening/dialogue hash | 90 ngày | — | Sau 90 ngày ×0,50 | Không ngoại lệ nguyên văn |
| Cùng outcome/consequence set | 14 ngày | 15–45 ngày ×0,40 | 46–90 ngày ×0,75 | Ledger bắt buộc như trả nợ |

- Một family không chiếm >18% beat có lựa chọn trong 30 ngày và >12% trong 90 ngày, trừ giai đoạn đời đặc thù được khai báo như thai kỳ, tang lễ, thi cử, onboarding.
- Một topic không chiếm >25% beat trong 7 ngày nếu không phải arc đang cao trào.
- Storylet bước ngoặt có cooldown dài hơn storylet đời thường; biến cố lớn không dồn dập vô lý.

### 4.2. NPC

| Tình huống | Quy tắc |
|---|---|
| NPC chủ động nhắn | Không cùng NPC 3 lần liên tiếp không lý do; tối đa 2 beat chủ động/NPC/ngày, 5/tuần trừ arc/callback |
| NPC là trung tâm beat | Giảm trọng số sau 3 beat/7 ngày; chặn mềm sau 6 beat/7 ngày nếu không phải bạn đời/gia đình/arc |
| NPC mới | Ưu tiên giới thiệu qua bối cảnh sống thật, không spam người lạ |
| NPC cũ quay lại | Cần ký ức/callback/lý do; không random như chưa từng gặp |
| Block/ghost/no-contact | Không chủ động liên lạc trừ hệ quả pháp lý/gia đình đã gieo và tôn trọng ranh giới |
| NPC đã mất | Chỉ xuất hiện qua ký ức, giỗ, di sản, ảnh, câu chuyện; không nhắn tin như còn sống |

- Bạn đời, con cái, cha mẹ được xuất hiện thường hơn nhưng vẫn phải đổi vai trò: chăm sóc, xung đột, hỗ trợ, kỷ niệm, mục tiêu riêng, callback.
- Director theo dõi `npcShare30d`; một NPC ngoài hộ gia đình/bạn đời chiếm >20% beat 30 ngày là tín hiệu chiếm sóng.
- NPC phải có lịch sống, mục tiêu, mood, ranh giới và ký ức; không phải máy phát thoại theo nút bấm.

### 4.3. Địa điểm

| Đơn vị | Cooldown/giảm trọng số |
|---|---|
| Cùng địa điểm cụ thể | Giảm mạnh nếu 3 beat/7 ngày; gợi ý địa điểm khác cùng nhu cầu |
| Cùng loại địa điểm | Tối đa khoảng 35% beat 14 ngày, trừ nhà/trường/nơi làm việc theo lịch sống |
| Cafe hẹn hò | Không quá 2 buổi hẹn cafe liên tiếp nếu có lựa chọn địa điểm khả thi khác |
| Nhà | Được thường xuyên nhưng phải đổi phòng/hoạt động/người tham dự/hệ quả |
| Trường/công ty | Theo lịch học/làm; ngoài giờ phải có lý do |
| Địa điểm đặc biệt | Casino, bệnh viện, tòa án, sân bay, cruise cần điều kiện và hệ quả, không random trang trí |

Địa điểm phải khớp outfit, BGM, NPC có mặt, chi phí, thời gian di chuyển, dress code và giấy tờ. Đổi địa điểm mà lựa chọn/hệ quả không đổi chỉ tính novelty thấp.

### 4.4. Loại lựa chọn

Taxonomy tối thiểu:

```text
spend_money, save_money, borrow, lend, work_harder, rest, study, seek_help,
confront, apologize, forgive, set_boundary, flirt, commit, break_up,
take_risk, play_safe, tell_truth, hide_truth, help_family, prioritize_self,
travel, stay, buy, sell, invest, report, negotiate, wait, refuse, accept
```

- Không 4 beat liên tiếp cùng cấu trúc “chi tiền / từ chối / chờ” nếu có candidate khác.
- Mỗi beat quan trọng có ít nhất hai loại lựa chọn khác bản chất và một đánh đổi nhìn thấy được.
- Lựa chọn “tốt hiển nhiên” không được luôn thắng; lựa chọn rủi ro có upside thật và downside có tín hiệu.
- Director theo dõi `choiceTypeEntropy7d`; entropy thấp kéo dài phải gieo beat thuộc hệ/loại lựa chọn khác.
- Người chơi lặp cùng hành động farm: hiệu quả giảm theo chuẩn điểm/tiền, NPC phản ứng, Director kéo sang hệ khác bằng callback/deadline.

## 5. Mở rộng ngữ cảnh để tăng hấp dẫn

### 5.1. Ma trận ngữ cảnh bắt buộc

Mỗi storylet khai báo các chiều có thể biến thiên thật:

| Chiều | Ví dụ biến thiên có hệ quả |
|---|---|
| Tuổi/giai đoạn đời | Sơ sinh qua giám hộ, mẫu giáo, tiểu học, thiếu niên, trưởng thành, trung niên, cao tuổi |
| Gia cảnh/tầng lớp | Giàu/trung bình/nghèo, nợ, nhà ở, trường học, vốn xã hội |
| Quốc gia/văn hóa/ngôn ngữ | Lễ hội, dress code, giấy tờ, tên/gia phả, kỳ vọng gia đình |
| Địa điểm/thời gian/mùa/thời tiết | Sáng/tối, mưa, Tết, mùa thi, mùa du lịch, biển động |
| Nghề/học vấn | KPI, đồng nghiệp, khách hàng, thi cử, tuyển dụng, thất nghiệp |
| Quan hệ | Người lạ, bạn, dating, casual/FWB, bạn đời, ex, co-parent, gia đình |
| NPC cá tính/mục tiêu | Dominant, tease, romantic, creator, truyền thống, tham vọng, né tránh |
| Tiền/tài sản | Hóa đơn, quà, nhẫn, nhà, xe, đầu tư, thừa kế, phúng điếu |
| Sức khỏe/năng lượng | Mệt, bệnh, thai kỳ, chấn thương, hồi phục, stress |
| Danh tiếng/pháp lý | Scandal, tiền án, visa, hợp đồng, tranh chấp |
| Ký ức/callback | Lời hứa, thất hứa, quà cũ, ảnh cũ, bí mật, ân tình |
| Mục tiêu người chơi | Mục tiêu ngắn/trung/dài, mục tiêu NPC xung đột/hỗ trợ |

Storylet chỉ đổi tên/thành phố mà không đổi điều kiện, lựa chọn hoặc hệ quả bị gắn `cosmeticVariant=true` và không tính vào quota nội dung mới.

### 5.2. Ngân sách nội dung theo family

Không đo độ giàu nội dung bằng tổng số scene trong catalog; đo bằng pool **đủ điều kiện theo trạng thái** và phân phối thực tế được chọn.

Mỗi family chính cần:

- ≥12 storylet lõi khác khung chuyện.
- ≥4 arc ngắn có seed/develop/resolve.
- ≥2 arc trung/dài hoặc callback dài hạn.
- ≥6 loại lựa chọn khác nhau.
- ≥5 loại hệ quả khác nhau.
- ≥4 nhóm NPC/địa điểm khả thi.
- Biến thể theo ít nhất 3 giai đoạn tuổi hoặc ghi rõ family chỉ thuộc giai đoạn nào.
- Ít nhất một beat đời thường ấm, một beat đánh đổi, một beat callback và một beat bất ngờ khớp trạng thái.

Family nào pool đủ điều kiện thường xuyên <5 candidate trong simulation phải sửa tag/điều kiện/weight trước khi thêm scene rời rạc.

### 5.3. Ngữ cảnh liên hệ chéo

Director ưu tiên beat chạm ≥2 hệ khi hợp lý: quan hệ × tiền, nghề × sức khỏe, gia đình × ceremony, Shopping × NPC, du lịch × giấy tờ, học × gia cảnh, đầu tư × stress, pháp lý × nghề.

- Mục tiêu cross-system: ≥4 hệ/ngày game và ≥7 hệ/tuần game trong phiên chơi bình thường.
- Liên kết phải nhìn thấy được: UI/timeline/thoại nêu lý do, ví dụ “Vì bạn từng vay Lan tháng trước…”.
- Không ép mọi beat thành biến cố lớn; micro-beat đời thường vẫn phải gieo ký ức, tiến độ hoặc lựa chọn nhỏ.

## 6. Biến thể mở đầu/thoại/kết quả

### 6.1. VariantComposer

Một storylet không phải một đoạn văn cố định. Nó gồm các pool có điều kiện:

```ts
type VariantPool = {
  openings: Variant[];       // cách chuyện bắt đầu
  dialogueBeats: Variant[];  // NPC nói/hỏi ngược/đổi nhịp
  choiceSets: Variant[];     // bộ lựa chọn khả thi theo trạng thái
  outcomes: Variant[];       // hệ quả tức thì + trì hoãn
  epilogues: Variant[];      // aftercare/tóm tắt/callback seed
};

type Variant = {
  id: string;
  textTemplate: string;
  conditions: string[];
  tone: string;
  intensity: 0 | 1 | 2 | 3 | 4;
  noveltyKeys: string[];
  memoryWrites: string[];
  ledgerEffects: string[];
  callbackSeeds: string[];
};
```

Quy tắc ghép:

1. Chọn opening theo địa điểm/thời gian/NPC/mood, không random câu mở đầu vô nghĩa.
2. Dialogue beat phải phản ánh cá tính, quan hệ, ký ức và ranh giới NPC; NPC được hỏi ngược, đổi chủ đề, hoãn, từ chối.
3. Choice set lọc theo tuổi, tiền, giấy tờ, năng lượng, quan hệ, địa điểm, vật phẩm sở hữu; lựa chọn khóa hiện điều kiện mở khi phù hợp.
4. Outcome tính qua ledger và seed deterministic; không reroll khi reload/Skip.
5. Epilogue ghi memory/callback/timeline; không kết thúc cụt bằng toast điểm.

### 6.2. Chống biến thể giả

- Cấm chỉ thay tính từ, tên món ăn, màu áo hoặc câu chào rồi coi là scene mới.
- Hai variant có cùng điều kiện, lựa chọn, delta và callback phải gộp fingerprint; telemetry tính là lặp chủ đề/hệ quả.
- Thoại NPC phải khác theo archetype và lịch sử: người truyền thống, dominant, tease, romantic, creator, lạnh lùng không nói cùng một giọng.
- Biến thể hình ảnh/BGM phải khớp identity/outfit/dress code/bối cảnh; đổi nền không cứu được storylet lặp.
- Nội dung 18+ chỉ ám chỉ/fade-to-black; hấp dẫn đến từ chemistry, tension, cá tính, lựa chọn, aftercare và hậu quả, không explicit.

### 6.3. Nhịp Chậm/Nhanh/Skip

- **Chậm:** 5–9 lượt cho beat quan trọng/thân mật/ceremony; NPC đổi nhịp, thông tin mới, lựa chọn đánh đổi.
- **Nhanh:** khoảng 3 lượt; giữ quyết định chính và hệ quả.
- **Skip:** tóm tắt điều kiện/đồng thuận/an toàn/chi phí rồi kết quả/aftercare rút gọn; không bỏ qua tuổi, đồng thuận, ranh giới, giấy tờ, tiền, thai kỳ/STI, quyền dừng hoặc callback.
- Skip không đổi seed, xác suất, quota, cooldown, novelty history hoặc hệ quả so với chơi chậm, trừ phần thưởng trải nghiệm thoại không ảnh hưởng cân bằng.
- Người chơi skip nhiều lần cùng family là tín hiệu nhàm; Director giảm family đó và tăng ngữ cảnh khác, không phạt điểm.

## 7. Callback ưu tiên và ký ức

### 7.1. Callback là nhân-quả, không phải nhắc thoại

Callback đạt chuẩn khi làm đổi ít nhất một trong: lựa chọn khả thi, xác suất, giá/chi phí, KPI, rủi ro, cơ hội, nghĩa vụ, quan hệ, danh tiếng, mục tiêu hoặc legacy.

```ts
type Callback = {
  callbackId: string;
  sourceBeatId: string;
  sourceChoiceId: string;
  personIds: string[];
  arcId?: string;
  triggerWindow: { earliest: string; latest: string };
  conditions: string[];
  effectType: "choice" | "probability" | "money" | "career" | "relationship" |
              "health" | "legal" | "opportunity" | "obligation" | "legacy" | "flavor_only";
  urgency: number;
  expiresPolicy: "must_resolve" | "expire_with_consequence" | "reschedule_once";
  idempotencyKey: string;
};
```

### 7.2. Ưu tiên callback

```text
callbackPriority =
  dueUrgency × 0.35
+ consequenceWeight × 0.25
+ arcImportance × 0.20
+ playerGoalRelevance × 0.10
+ noveltyFit × 0.10
- overloadPenalty
```

- Callback đến hạn đứng trước storylet random; chỉ mustStop/deadline cứng mới đứng trước callback quan trọng.
- Không dồn >3 callback quan trọng vào cùng ngày trừ chuỗi biến cố có tín hiệu trước.
- Callback quá hạn phải kích hoạt, hoãn có lý do thành hệ quả, hoặc hết hạn thành lỡ hẹn; không biến mất lặng lẽ.
- ≥60% lựa chọn bước ngoặt tạo callback có hệ quả; mục tiêu thiết kế 80% có callback ngắn/trung.
- Callback kích hoạt đúng hạn ≥95%; callback thật đổi lựa chọn/hệ quả ≥75%; flavor-only ≤25%.
- 100% callback truy về lựa chọn nguồn; duplicate/orphan/branch leak = 0.

### 7.3. Ký ức NPC và người chơi

- Memory ghi: ai, chuyện gì, cảm xúc, lời hứa/thất hứa, quà/tiền, ranh giới, bí mật, địa điểm, thời gian, mức quan trọng, decay.
- NPC nhắc chuyện cũ phải đúng người/đúng thời gian/đúng hệ quả; không bịa ký ức từ nhánh revert khác.
- Ký ức quan trọng không decay mất hẳn; ký ức nhỏ mờ dần thành cảm giác quen thuộc.
- Timeline/Life Recap liên kết beat nguồn → callback → kết quả để người chơi thấy đời sống có trí nhớ.

## 8. Arc ngắn/trung/dài

### 8.1. Ba chân trời arc

| Arc | Độ dài | Ví dụ | Nhịp |
|---|---:|---|---|
| Ngắn | 1–7 ngày game | Hẹn cafe, sửa đồ hỏng, đồng nghiệp nhờ việc, mẹ nhắc khám sức khỏe | Seed → lựa chọn → callback nhanh |
| Trung | 2–12 tuần | Dự án công việc, chuẩn bị cưới/tiệc, trả nợ, dating thành partner, thi chứng chỉ | Nhiều beat, complication, deadline |
| Dài | 3 tháng–nhiều năm | Sự nghiệp, hôn nhân/con cái, gia phả đa quốc gia, thừa kế, bệnh mạn, danh tiếng | Milestone, echo, legacy |

### 8.2. Quản lý vòng lặp mở

- Duy trì **2–4 open loops** ở các chân trời khác nhau: ngày mai, tuần này, dài hạn.
- Ít hơn 2 là đói chuyện; hơn 5 là rối. Director không mở arc mới lớn khi đã quá tải, trừ mustStop.
- Mỗi arc có: câu hỏi trung tâm, NPC liên quan, deadline/milestone, trạng thái, lần tiến triển gần nhất, callback kế tiếp, điều kiện đóng.
- Arc không tiến triển >30 ngày game phải được nhắc qua NPC/mục tiêu/deadline hoặc đóng bằng hệ quả.
- Cliffhanger cụ thể và có hạn: “Mai 9h Lan trả lời về chuyến Đà Lạt”, không phải “Ngày mai sẽ thú vị”.
- Tóm tắt cuối ngày/tuần/phiên nêu tiến độ mục tiêu + open loop quan trọng nhất.

### 8.3. Cấu trúc arc chống lặp

Mỗi arc dùng nhịp:

```text
Seed (gieo) → Develop (thông tin/quan hệ đổi) → Complicate (đánh đổi/rủi ro)
→ Climax (quyết định lớn) → Resolve (hệ quả) → Echo (callback dài hạn)
```

- Không phải arc nào cũng kịch tính; arc đời thường có resolve ấm áp và echo nhỏ.
- Complication phải đến từ trạng thái/ký ức/lựa chọn trước, không random tai nạn vô cớ liên tục.
- Resolve mở ra lựa chọn/mục tiêu mới hoặc đóng sạch; không để NPC/arc treo vô hạn.
- Arc dài phải có milestone nhìn thấy được để người chơi không cảm thấy chờ đợi vô nghĩa.

## 9. Pacing và chống nhàm theo phiên chơi

- Onboarding: hook ≤30 giây thật, beat mỗi 20–45 giây, 3 mục tiêu ngắn, 1 NPC neo, 1 lựa chọn đánh đổi, 1 callback, tóm tắt ngày, cliffhanger.
- Phiên thường: 1,5–3 quyết định có nghĩa/phút; idle gap p50 ≤35 giây, p95 ≤60 giây, max ≤90 giây ngoài thời gian đọc modal.
- Ngày game có cung nhịp sáng/trưa/chiều/tối/đêm nhưng không máy móc; tối ưu tiên gia đình/quan hệ/đời thường nếu hợp trạng thái.
- Sau beat cường độ 4, beat kế tiếp ưu tiên hồi phục/aftercare/đời thường hoặc callback hệ quả, không biến cố lớn chồng biến cố lớn.
- Ba ngày game liên tiếp không mốc đáng nhớ = Director đói; phải gieo cơ hội/biến động/callback khớp trạng thái.
- Khoảng lặng có nội dung tối đa một lần liên tiếp; khoảng lặng vẫn có lựa chọn nhỏ, ký ức hoặc tiến độ.
- Người chơi spam một hệ: hiệu quả giảm, NPC/môi trường phản ứng, Director kéo sang hệ khác bằng deadline/callback thật.

## 10. Telemetry chống lặp

### 10.1. Sự kiện telemetry tối thiểu

Mỗi beat hiển thị ghi một bản ghi không chứa dữ liệu nhạy cảm ngoài game:

```ts
type BeatTelemetry = {
  runId: string;
  seed: string;
  beatId: string;
  gameTime: string;
  ageYears: number;
  storyletId: string;
  familyId: string;
  topicKeys: string[];
  noveltyKeys: string[];
  noveltyScore: number;
  personIds: string[];
  locationType?: string;
  choiceTypesOffered: ChoiceType[];
  choiceTypeChosen?: ChoiceType;
  consequenceTypes: string[];
  openingHash: string;
  dialogueHash: string;
  outcomeHash: string;
  arcId?: string;
  arcStage?: string;
  source: string;
  callbackIdsCreated: string[];
  callbackIdsTriggered: string[];
  poolSizeEligible: number;
  poolExhaustion: boolean;
  cooldownOverrides: string[];
  skipMode: "slow" | "fast" | "skip";
  idleGapSeconds?: number;
};
```

- 100% beat có `storyletId/familyId/noveltyKeys/noveltyScore/hash`.
- 100% callback kích hoạt truy về `sourceBeatId/sourceChoiceId`.
- Telemetry local/debug phải tắt được; không gửi dữ liệu người chơi ra ngoài khi chưa có đồng ý và chính sách riêng.

### 10.2. Định nghĩa repeat

| Chỉ số | Định nghĩa |
|---|---|
| `exactRepeatRate90d` | Beat trùng cả opening+dialogue+outcome hash với beat trước trong 90 ngày / tổng beat |
| `storyletRepeatRate90d` | Beat dùng lại cùng `storyletId` trong cooldown/cửa sổ 90 ngày / tổng beat |
| `familyShare30d/90d` | Tỷ trọng beat của family lớn nhất |
| `topicRepeatRate30d` | Beat trùng topic chính trong cửa sổ ngắn / tổng beat |
| `npcShare30d` | Tỷ trọng beat trung tâm của NPC lớn nhất ngoài hộ gia đình/bạn đời |
| `locationShare14d` | Tỷ trọng loại địa điểm lớn nhất ngoài lịch sống bắt buộc |
| `choiceEntropy7d` | Entropy phân phối loại lựa chọn được chọn |
| `consequenceRepeatRate90d` | Beat có consequence set giống hệt beat trước / tổng beat |
| `uniqueNoveltyRatio90d` | Số tổ hợp noveltyKeys duy nhất / tổng beat |
| `poolExhaustionRate` | Lần chọn không còn candidate đạt novelty tối thiểu / tổng lần chọn |

### 10.3. Cổng telemetry

| Chỉ số | Cổng >8,5 |
|---|---:|
| Lặp nguyên văn 90 ngày | **<5%**, mục tiêu <2% |
| Cùng storylet trong cooldown cứng | 0 vi phạm không ngoại lệ arc |
| Family share 30 ngày | ≤18% |
| Family share 90 ngày | ≤12% |
| NPC share 30 ngày ngoài hộ/bạn đời | ≤20% |
| Location type share 14 ngày ngoài lịch bắt buộc | ≤35% |
| Consequence repeat 90 ngày | <10% |
| Unique novelty ratio 90 ngày | ≥0,70 |
| Pool exhaustion | <5% lần chọn |
| Callback thật | ≥75% |
| Callback đúng hạn | ≥95% |
| Flavor-only callback | ≤25% |
| Jump payload | 100/100 cú nhảy có beat/callback/tóm tắt |
| Open loops | 2–4, không vòng nào >30 ngày không tiến triển |
| Cross-system | ≥4 hệ/ngày, ≥7 hệ/tuần |
| Repeat theo lát cắt | Không lát cắt tuổi/giới/quốc gia/độ khó/tầng lớp nào có exact repeat ≥10% |

- Báo cáo phải tách desktop/mobile, tuổi bắt đầu, độ khó, tầng lớp, quốc gia/vùng, policy người chơi và giai đoạn đời.
- Tổng thể đạt nhưng một lát cắt lặp ≥10% là P0 nội dung/Director.
- Không dùng số scene trong catalog thay cho phân phối scene thực tế được chọn.

## 11. Seed simulation

### 11.1. Ma trận mô phỏng

- Tuổi bắt đầu: 0, 6, 12, 18, 25, 35, 49.
- Độ khó: Dễ, Thường, Khó, Sinh tồn.
- Tầng lớp/gia cảnh: nghèo, trung bình, giàu.
- Bối cảnh: Việt Nam đô thị, Việt Nam tỉnh/thị trấn, nước ngoài, gia đình đa quốc gia/con lai.
- Policy người chơi: cân bằng, tham vọng nghề, tập trung quan hệ, tiết kiệm, liều lĩnh, skip nhanh, spam một hệ.
- Seed phải cố định, công bố trong report; holdout dùng seed chưa dùng để tune.

### 11.2. Quy mô tối thiểu

| Vòng | Quy mô | Mục đích |
|---|---:|---|
| Smoke | 36 run × 1 năm | Crash, soft-lock, lặp trắng trợn, sai tuổi |
| Chuyên sâu scene/callback | 390 run × 2 năm | Novelty, cooldown, arc, callback, pool exhaustion |
| Chính | 360–480 run × 10 năm | Repeat 90 ngày, cân bằng, farm, cross-system |
| Long-run | 144 run × 30 năm | Arc dài, gia phả, legacy, callback nhiều năm |
| Holdout | 240 run × 10 năm | Kiểm chứng không overfit seed tune |
| Exploit probes | ≥100 chuỗi spam/reload/revert/import | 0 reroll, 0 nhân đôi, 0 farm |

### 11.3. Báo cáo simulation

Mỗi vòng nộp:

- Seed list, policy, tuổi/độ khó/tầng lớp/bối cảnh.
- Exact/storylet/family/topic/NPC/location/choice/consequence repeat theo cửa sổ 7/30/90/365 ngày.
- Novelty score phân phối p10/p50/p90 và pool exhaustion theo family/giai đoạn tuổi.
- Callback creation/trigger/real/flavor/orphan/duplicate/branch leak.
- Arc mở/đóng/quá hạn, open loops theo thời gian, cliffhanger đúng hạn.
- Idle gap, decisions/minute, jump payload, cross-system touch.
- Farm/reroll/soft-lock/sai tuổi/sai đồng thuận/identity mismatch = 0.
- Top 20 storylet/family/NPC/địa điểm chiếm sóng và kế hoạch sửa tag/weight/cooldown/nội dung.

Simulation headless không thay lái UI thật. UI probe phải chứng minh beat hiện đúng identity/outfit/BGM, lựa chọn chơi được, callback hiện lý do, danh bạ/ledger/timeline cập nhật và reload còn nguyên.

## 12. Acceptance tests

### Hard gate và tính đúng logic

- **SDAR-01:** 0 tuổi không nhận storylet trường lớp/nghề/điện thoại/tiền/dating/lái xe; chỉ đời sống qua giám hộ/y tế/gia đình.
- **SDAR-02:** Mọi beat qua cổng tuổi/quốc gia/đồng thuận/identity/realism trước khi chấm novelty.
- **SDAR-03:** Dưới 18 không có thoại/outfit/pose sexualize; 18+ chỉ người lớn đồng thuận, fade-to-black.
- **SDAR-04:** Cùng nhân vật giữ identity qua profile/chat/event/outfit/ceremony; 0 fallback mặt khác.
- **SDAR-05:** Storylet không khớp tiền/nghề/sức khỏe/quan hệ/địa điểm bị loại hoặc biến thành hệ quả lỡ hẹn hợp lý.
- **SDAR-06:** MustStop không bị tua xuyên qua và không bị novelty trì hoãn.
- **SDAR-07:** Block/ghost/no-contact được tôn trọng; NPC đã mất không nhắn tin như còn sống.
- **SDAR-08:** Quota/cooldown/ledger giữ nguyên khi nhảy thời gian, Skip, reload, revert, import.

### Novelty và cooldown

- **SDAR-09:** Mọi candidate có novelty fingerprint và novelty score tính được.
- **SDAR-10:** Beat trùng opening+dialogue+outcome trong 90 ngày bị loại cứng.
- **SDAR-11:** Cùng storylet trong 30 ngày bị chặn trừ arc stage/hệ quả khác có log.
- **SDAR-12:** Family share ≤18%/30 ngày và ≤12%/90 ngày trong simulation.
- **SDAR-13:** Không cùng NPC chủ động nhắn 3 lần liên tiếp không lý do.
- **SDAR-14:** NPC share ngoài hộ/bạn đời ≤20%/30 ngày.
- **SDAR-15:** Location type share ngoài lịch bắt buộc ≤35%/14 ngày.
- **SDAR-16:** Không 4 beat liên tiếp cùng cấu trúc loại lựa chọn khi có candidate khác.
- **SDAR-17:** Consequence repeat <10%/90 ngày; chọn khác không cho delta giống hệt hàng loạt.
- **SDAR-18:** Unique novelty ratio ≥0,70/90 ngày.
- **SDAR-19:** Pool exhaustion <5%; khi cạn pool Director mở rộng ngữ cảnh trước khi hạ ngưỡng.
- **SDAR-20:** Biến thể cosmetic không tính là nội dung mới trong telemetry.

### Biến thể và ngữ cảnh

- **SDAR-21:** Mỗi family chính đạt ngân sách storylet/arc/lựa chọn/hệ quả/NPC/địa điểm ở mục 5.2 hoặc có nợ nội dung rõ.
- **SDAR-22:** Opening/dialogue/choice/outcome ghép theo điều kiện trạng thái, không random vô nghĩa.
- **SDAR-23:** Thoại NPC khác theo cá tính, quan hệ, ký ức và ranh giới; NPC hỏi ngược/hoãn/từ chối được.
- **SDAR-24:** Lựa chọn khóa hiện điều kiện mở; lựa chọn khả thi đổi theo tiền/giấy tờ/vật phẩm/năng lượng.
- **SDAR-25:** Outfit/BGM/địa điểm/dress code khớp bối cảnh; chùa/nhà thờ/tang lễ lịch sự, biển đúng ngữ cảnh người lớn.
- **SDAR-26:** Chậm/Nhanh/Skip giữ cùng seed/hệ quả/quota/cooldown; Skip không bỏ qua đồng thuận/an toàn.
- **SDAR-27:** Beat quan trọng có ít nhất hai loại lựa chọn khác bản chất và đánh đổi nhìn thấy được.
- **SDAR-28:** Cross-system đạt ≥4 hệ/ngày và ≥7 hệ/tuần trong probe/simulation.
- **SDAR-29:** Ngữ cảnh đa quốc gia/gene/tên lai/heritage ảnh hưởng storylet gia đình đúng logic, không random mặt sai nguồn gốc.
- **SDAR-30:** Ceremony/cruise/du lịch/Shopping/nghề/quan hệ đều đăng ký event vào một hàng đợi Director.

### Callback và arc

- **SDAR-31:** Callback đến hạn ưu tiên trước storylet random.
- **SDAR-32:** ≥60% lựa chọn bước ngoặt tạo callback có hệ quả; mục tiêu 80% ngắn/trung.
- **SDAR-33:** Callback đúng hạn ≥95%, callback thật ≥75%, flavor-only ≤25%.
- **SDAR-34:** Callback quá hạn kích hoạt/hoãn có hệ quả/hết hạn thành lỡ hẹn; 0 biến mất lặng lẽ.
- **SDAR-35:** Duplicate/orphan/branch leak callback = 0.
- **SDAR-36:** Duy trì 2–4 open loops ở chân trời ngắn/trung/dài.
- **SDAR-37:** Arc không tiến triển >30 ngày được nhắc hoặc đóng bằng hệ quả.
- **SDAR-38:** Cliffhanger cụ thể, có hạn và được giải quyết đúng hẹn hoặc trễ có lý do.
- **SDAR-39:** Arc dài có milestone và echo; lựa chọn nhiều năm trước quay lại thành lựa chọn/hệ quả.
- **SDAR-40:** Timeline/Life Recap truy được beat nguồn → callback → kết quả.

### Nhịp chơi và chống farm

- **SDAR-41:** Onboarding hook ≤30 giây, beat 20–45 giây, callback + cliffhanger trong 10 phút đầu.
- **SDAR-42:** 100/100 cú nhảy có payload; tối đa một khoảng lặng có nội dung liên tiếp.
- **SDAR-43:** Decisions/minute 1,5–3; idle gap p50 ≤35s, p95 ≤60s, max ≤90s ngoài đọc modal.
- **SDAR-44:** Ba ngày game liên tiếp không mốc đáng nhớ thì Director tự gieo cơ hội/biến động/callback.
- **SDAR-45:** Spam một hành động 30 lần làm hiệu quả giảm và Director kéo sang hệ khác; không farm tiền/điểm/thân mật.
- **SDAR-46:** Điểm cộng ít + giảm lặp + trần ngày/tuần; UI hiện tối đa 3 thay đổi chính kèm lý do.
- **SDAR-47:** Skip nhiều lần cùng family làm Director giảm family đó, không phạt người chơi.
- **SDAR-48:** Sau beat cường độ cao có hồi phục/aftercare/đời thường hoặc hệ quả, không biến cố chồng vô lý.

### Save, seed và simulation

- **SDAR-49:** Cùng seed/trạng thái/lịch sử cho cùng candidate; reload không reroll.
- **SDAR-50:** Revert/import/export giữ graph callback/memory/novelty đúng nhánh; không leak nhánh cũ.
- **SDAR-51:** Migration save cũ sửa orphan có log, không xóa NPC/callback lặng lẽ.
- **SDAR-52:** Exact repeat <5% trong mọi cửa sổ 90 ngày ở vòng chính và holdout.
- **SDAR-53:** Không lát cắt tuổi/độ khó/tầng lớp/quốc gia nào có exact repeat ≥10%.
- **SDAR-54:** Simulation smoke/chuyên sâu/chính/long-run/holdout đạt quy mô mục 11.2.
- **SDAR-55:** Exploit probes spam/reload/revert/import có 0 reroll/nhân đôi/farm/soft-lock.
- **SDAR-56:** Report simulation nêu top chiếm sóng và sửa tag/weight/cooldown/nội dung tương ứng.
- **SDAR-57:** Telemetry đủ 100% beat/callback; thiếu metadata là lỗi build/nội dung.
- **SDAR-58:** Hiệu năng chọn candidate không chặn UI; pool lớn dùng index/tag/lazy-load, tải lạnh và console đạt chuẩn game.

### Lái UI thật

- **SDAR-59:** Desktop/mobile lái trọn onboarding → 100 cú nhảy → callback → cliffhanger, log payload/novelty.
- **SDAR-60:** Lái trọn một arc ngắn, một arc trung và milestone arc dài trên UI thật.
- **SDAR-61:** Lái quan hệ casual/FWB/dating: NPC vào danh bạ, chat/callback/reload còn nguyên, identity match.
- **SDAR-62:** Lái ceremony cưới/tang/tiệc, cruise/map, Shopping, nghề, sức khỏe; beat không lặp nguyên văn và đúng bối cảnh.
- **SDAR-63:** Screenshot desktop/mobile các beat đại diện từng family; 0 console error, 0 ảnh hỏng, 0 tràn ngang.
- **SDAR-64:** Người chơi nhìn thấy lý do callback/mục tiêu tiến triển; không toast điểm cụt.

## 13. Thứ tự triển khai

1. **Metadata + fingerprint:** gắn family/topic/novelty/choice/consequence/hash cho storylet hiện có; audit candidate thiếu metadata.
2. **Hard gate + một hàng đợi:** tuổi/đồng thuận/identity/realism/quota; callback/lịch hẹn/deadline/mustStop vào Director.
3. **Novelty + cooldown:** storylet/family/topic/NPC/địa điểm/loại lựa chọn/hệ quả; pool exhaustion log.
4. **VariantComposer:** opening/dialogue/choice/outcome/epilogue theo điều kiện; loại biến thể cosmetic khỏi quota nội dung.
5. **Callback/arc graph:** open loops 2–4, arc ngắn/trung/dài, cliffhanger có hạn, timeline truy nguồn.
6. **Mở rộng ngữ cảnh:** bổ sung family yếu theo simulation, không thêm scene rời rạc theo cảm tính.
7. **Telemetry + simulation:** smoke → chuyên sâu → chính → long-run → holdout → exploit probes.
8. **Lái UI + review score:** desktop/mobile, screenshot, log 100 cú nhảy, arc/callback, danh bạ/ledger/reload.

## 14. Cổng chấm điểm

Chỉ tuyên bố Story Director/gameplay >8,5 khi đồng thời đạt:

- Exact repeat **<5%** trong mọi cửa sổ 90 ngày ở vòng chính và holdout; mục tiêu <2%.
- 0 vi phạm cooldown cứng không ngoại lệ, 0 sai tuổi/đồng thuận/identity, 0 reroll/farm/soft-lock.
- Callback thật ≥75%, đúng hạn ≥95%, flavor-only ≤25%, duplicate/orphan/branch leak = 0.
- Family/NPC/location/consequence share đạt cổng mục 10.3; pool exhaustion <5%.
- Open loops 2–4, arc không treo >30 ngày không tiến triển, cliffhanger đúng hạn.
- Jump payload 100/100, idle gap/decisions/minute/cross-system đạt cổng.
- Lái UI thật desktop/mobile trọn onboarding, arc ngắn/trung, quan hệ/danh bạ, ceremony/cruise/Shopping/nghề và reload.
- Report tách rõ: đã lái UI kiểm chứng, mới simulation/code, chưa đạt/giới hạn và P0 còn lại.

Còn exact repeat ≥5%, một lát cắt ≥10%, callback chủ yếu flavor-only, pool exhaustion cao hoặc chưa có holdout/UI probe thì Story Director tối đa **8,0**, không tuyên bố >8,5.

---

*Chuẩn liên quan: `gameplay-cohesion-anti-afk.md`, `balance-seed-85.md`, `qa-onboarding-85.md`, `age-lifecycle-events-matrix.md`, `identity-consistency-match.md`, `realism-logic-audit.md`, `relationship-bug-audit.md`, `adaptive-bgm-copyright-safe.md`.*
