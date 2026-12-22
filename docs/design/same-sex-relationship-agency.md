# Quan hệ đồng tính và agency của đối phương — Một Đời · Lifeline

> Trạng thái: đặc tả thiết kế/nghiệm thu, chưa phải bằng chứng đã tích hợp runtime.
> Yêu cầu gốc: quan hệ đồng tính phải có quyết định từ đối phương hoặc thông số nhân vật nếu có.
> Chuẩn thắng khi mâu thuẫn: tuổi/đồng thuận/agency > identity/riêng tư > luật nơi cư trú > sở thích người chơi > random.

## 1. Kết luận thiết kế

Quan hệ đồng tính trong **Một Đời** không phải một nút bấm luôn thành công, cũng không phải
một “chế độ riêng” tách khỏi hệ quan hệ chính. Nó dùng cùng vòng đời làm quen, hẹn hò,
cam kết, hôn nhân, gia đình, chia tay và callback như mọi cặp đôi, nhưng resolver phải đọc
đúng thông số của **cả hai người** và để NPC tự quyết.

Năm nguyên tắc không được phá:

1. **NPC có agency thật.** NPC có thể chủ động, đồng ý, đồng ý có điều kiện, hoãn, từ chối
   nhẹ, từ chối cứng, đổi ý hoặc rút lại đồng thuận. Người chơi không “thuyết phục tới khi
   NPC đổi xu hướng”.
2. **Xu hướng không suy diễn từ vẻ ngoài.** Không dùng khuôn mặt, tóc, trang phục, giọng,
   dáng đi, nghề nghiệp, sở thích, quốc tịch, tôn giáo hay avatar để đoán xu hướng của NPC.
3. **Chưa biết thì ghi là chưa biết.** UI không mặc định mọi NPC là dị tính. Thông tin chỉ mở
   khi NPC tự công khai, tự chọn trên hồ sơ hẹn hò, hoặc tin tưởng chia sẻ trong quan hệ.
4. **Hấp dẫn với một người khác với nhãn xu hướng.** NPC song tính/toàn tính vẫn có thể không
   thích nhân vật chính; NPC đồng tính vẫn có thể chỉ muốn làm bạn; NPC vô tính/vô ái vẫn có
   thể chọn quan hệ lãng mạn hoặc bạn đời theo điều kiện riêng.
5. **Đồng thuận theo từng phạm vi.** Đồng ý chat không phải đồng ý hẹn hò; đồng ý hẹn hò không
   phải đồng ý thân mật; kết hôn không tự động là đồng thuận tình dục.

Mục tiêu trải nghiệm: người chơi cảm nhận được việc khám phá bản thân, đọc tín hiệu, tôn trọng
ranh giới, xây dựng niềm tin và sống với hệ quả xã hội/pháp lý — thay vì farm một xác suất
“cua thành công” giống nhau cho mọi NPC.

---

## 2. Mô hình thông số nhân vật

### 2.1. Tách các khái niệm, không gộp thành một cờ `gay: boolean`

Mỗi player/NPC trưởng thành có hồ sơ xu hướng riêng. Trẻ vị thành niên chỉ có đời sống xã hội,
tình bạn và khám phá bản thân đúng tuổi; không có dating tình dục, sex talk hay nội dung 18+.

```ts
type GenderIdentity =
  | "woman"
  | "man"
  | "nonbinary"
  | "genderfluid"
  | "agender"
  | "self_described"
  | "unknown";

interface AttractionVector {
  women: number;      // 0..1, mức hấp dẫn tiềm năng
  men: number;        // 0..1
  nonbinary: number;  // 0..1
}

interface OrientationProfile {
  person_id: string;
  identity_id: string;

  // Cách nhân vật tự gọi mình; có thể chưa biết hoặc không muốn gắn nhãn.
  self_label:
    | "heterosexual"
    | "homosexual"
    | "bisexual"
    | "pansexual"
    | "asexual"
    | "aromantic"
    | "demisexual"
    | "questioning"
    | "unlabeled"
    | "unknown";

  romantic_attraction: AttractionVector;
  sexual_attraction: AttractionVector;

  // Mức sẵn sàng khám phá một kết nối cụ thể, không phải “độ dễ dãi”.
  exploration_openness: number; // 0..1
  label_certainty: number;      // 0..1, mức chắc chắn về nhãn tự chọn
  disclosure_comfort: number;   // 0..1, mức thoải mái chia sẻ

  // Ưu tiên quan hệ hiện tại; thay đổi theo giai đoạn đời.
  relationship_intent:
    | "friendship"
    | "dating"
    | "casual"
    | "long_term"
    | "marriage"
    | "not_seeking"
    | "unknown";

  monogamy_preference: "monogamous" | "open" | "polyamorous" | "negotiable" | "unknown";
  public_affection_comfort: number; // 0..1
  family_visibility_comfort: number; // 0..1

  // Chỉ dùng nội bộ để giữ nhất quán; không hiện số thô cho người chơi.
  seed: string;
  generated_at_age: number;
  revision: number;
}
```

### 2.2. Ý nghĩa của vector hấp dẫn

- `romantic_attraction` quyết định khả năng nảy sinh tình cảm/hẹn hò.
- `sexual_attraction` quyết định khả năng quan tâm thân mật khi đã đủ 18+, riêng tư và đồng thuận.
- Hai vector độc lập: một người có thể lãng mạn với nữ nhưng ít hấp dẫn tình dục nói chung;
  một người vô ái vẫn có thể có hấp dẫn tình dục; một người á tính vẫn có thể yêu sâu.
- Vector là **tiềm năng theo nhóm giới**, không phải cam kết thích mọi cá nhân thuộc nhóm đó.
  Resolver còn xét chemistry với đúng người, tính cách, giá trị, lịch sống, quan hệ hiện tại,
  niềm tin, an toàn và ranh giới.
- Không dùng giới tính sinh học lúc sinh để ghi đè giới tính tự nhận. NPC chuyển giới/phi nhị
  nguyên được tôn trọng tên, đại từ và bản dạng; game không yêu cầu NPC “khai báo cơ thể” để
  được hẹn hò.
- Không có thông số “độ nam tính/nữ tính” dùng để suy ra xu hướng. Trình bày giới (ăn mặc,
  tóc, phong cách) là lớp riêng và không tham gia resolver xu hướng.

### 2.3. Nhãn và vector phải nhất quán nhưng không máy móc

Ví dụ nội bộ, không hiện số cho người chơi:

| Hồ sơ | Lãng mạn | Tình dục | Diễn giải |
|---|---|---|---|
| Nữ đồng tính | nữ cao, nam rất thấp | nữ cao, nam rất thấp | Có thể hẹn hò nữ nếu thích đúng người |
| Nam song tính | nữ/nam đều có thể | nữ/nam đều có thể | Vẫn xét chemistry và cam kết hiện tại |
| Nữ toàn tính | không phụ thuộc giới | không phụ thuộc giới | Ưu tiên con người/tính cách |
| Nam á tính lãng mạn | nữ hoặc nam | thấp nói chung | Hẹn hò/cam kết được, thân mật theo ranh giới |
| Nữ vô ái | thấp nói chung | có thể có | Có thể chọn bạn đời/casual nếu tự muốn |
| Đang khám phá | chưa ổn định trong nhận thức | chưa ổn định trong nhận thức | Cần thời gian, không bị ép gắn nhãn |

Nhãn tự chọn thắng cách gọi trong UI. Nếu vector và nhãn có vẻ lệch nhau, game tôn trọng lời
nhân vật tự nói; không có cảnh “hệ thống phát hiện NPC nói dối xu hướng”.

### 2.4. Player tự định nghĩa

- Khi tạo nhân vật trưởng thành, người chơi có thể chọn nhãn, chọn “đang khám phá”, “không gắn
  nhãn” hoặc bỏ qua. Không ép trả lời để bắt đầu game.
- Nếu bắt đầu từ sơ sinh, xu hướng không hiện như thông số tình dục của trẻ. Khi lớn lên, nhân
  vật có thể tự khám phá qua tình bạn, rung động đúng tuổi, nhật ký, bạn bè tin cậy và lựa chọn
  của người chơi. Dưới 18 không sexualize.
- Người chơi có thể đổi **nhãn tự hiểu về mình** ở các mốc đời. Đây là tự khám phá, không phải
  liệu pháp chuyển đổi và không bị phạt điểm.
- Người chơi cũng có quyền từ chối mọi NPC, đặt ranh giới, giữ riêng tư hoặc chỉ tìm bạn bè.
- Nếu người chơi không chọn thông số, resolver dùng lựa chọn hành động hiện tại và lịch sử tự
  nguyện của nhân vật; không tự gán nhãn công khai.

### 2.5. NPC được sinh ổn định

- NPC quan trọng được sinh bằng seed từ `save_seed + person_id`, khóa vào save. Reload, revert,
  import hoặc mở lại hồ sơ không reroll xu hướng để “săn” kết quả thuận lợi.
- NPC nền có thể sinh lười (lazy) khi lần đầu tương tác sâu, nhưng sau đó phải materialize thành
  `Person` bền vững cùng identity, ký ức và graph quan hệ.
- Phân phối dân số là cấu hình hư cấu của game, phải đủ đa dạng để người chơi gặp được các
  xu hướng khác nhau mà không biến NPC LGBTQ+ thành token hiếm. Không tuyên bố đây là thống kê
  ngoài đời nếu chưa có nguồn kiểm chứng.
- Xu hướng không tương quan bắt buộc với nghề, thu nhập, tính cách, độ hấp dẫn, đạo đức, chung
  thủy, sức khỏe, khả năng làm cha mẹ hay “độ khó cua”. Cấm bảng sinh kiểu “model/creator thì
  dễ đồng tính hơn” hoặc “vận động viên thì chắc chắn dị tính”.

---

## 3. Khám phá thông tin theo lớp riêng tư

### 3.1. Bốn lớp thông tin

| Lớp | Người chơi thấy gì | Điều kiện mở |
|---|---|---|
| 0 — Chưa biết | “Chưa chia sẻ” | Mặc định với người lạ |
| 1 — Công khai tự chọn | Nhãn/đại từ/đối tượng tìm kiếm trên app | NPC tự bật trên hồ sơ |
| 2 — Tín hiệu quan hệ | Quan tâm, thoải mái, muốn gặp lại, ranh giới | Qua tương tác thật |
| 3 — Chia sẻ tin cậy | Nhãn tự chọn, câu chuyện coming out, nỗi lo gia đình | Đủ tin cậy và NPC tự quyết |

Không có lớp “quét mặt đoán xu hướng”. Không có vật phẩm, kỹ năng hay tiền nào mua được thông
tin xu hướng riêng tư của NPC.

### 3.2. Tín hiệu được phép dùng

- NPC tự ghi trên hồ sơ hẹn hò: “tìm bạn gái”, “tìm bạn trai”, “mở với mọi giới”, “chỉ tìm bạn”.
- NPC tự nói trong chat/date: “Mình thường hẹn hò với nữ”, “Mình chưa chắc về bản thân”.
- Hành vi quan hệ cụ thể: chủ động nhắn, nhớ chi tiết, đề nghị gặp lại, hỏi ranh giới, giới thiệu
  với bạn thân, hoặc nói rõ chỉ muốn làm bạn.
- Bối cảnh do NPC tự chọn tham gia có thể là **cơ hội gặp gỡ**, không phải bằng chứng xu hướng.
  Ví dụ gặp ở sự kiện cộng đồng không tự động gắn nhãn cho mọi người có mặt.

### 3.3. Tín hiệu bị cấm

Resolver và UI không được dùng các yếu tố sau để kết luận hoặc gợi ý xu hướng:

- khuôn mặt, cơ thể, tóc, trang điểm, quần áo, giọng nói, dáng đi, cử chỉ;
- nghề nghiệp như model, creator, stylist, vận động viên, quân nhân, giáo viên;
- sở thích âm nhạc, thể thao, game, thời trang, nấu ăn, xe cộ;
- quốc tịch, tôn giáo, tầng lớp, tình trạng hôn nhân trước đó;
- việc NPC thân với người đồng giới hoặc từng có bạn thân khác giới.

Nếu người chơi chọn thoại suy diễn, NPC có thể sửa nhẹ, khó chịu, đặt ranh giới hoặc giảm tin
tưởng tùy tính cách. Đây là hệ quả xã hội, không phải minigame đoán đúng.

### 3.4. Hiển thị hồ sơ

Hồ sơ NPC trưởng thành có các trường riêng, chỉ hiện khi đã biết:

- Đại từ/cách gọi: chỉ hiện nếu NPC công khai hoặc đã chia sẻ.
- Đang tìm: bạn bè / hẹn hò / quan hệ lâu dài / chưa tìm / chưa chia sẻ.
- Xu hướng tự chia sẻ: nhãn hoặc “chưa chia sẻ”.
- Mức thoải mái công khai: riêng tư / bạn bè biết / gia đình biết / công khai.
- Ranh giới hiện tại: chỉ chat, gặp nơi công cộng, chưa thân mật, không chụp/đăng ảnh, v.v.

Không hiện vector số, xác suất đồng ý hay “thanh gay”. Tín hiệu hiển thị bằng thoại và hành vi:
cởi mở, thoải mái, hứng thú, khả dụng, ranh giới.

---

## 4. Resolver quyết định của đối phương

### 4.1. Cổng cứng trước mọi xúc xắc

Một đề nghị lãng mạn/thân mật chỉ được xét khi qua tất cả cổng cứng:

1. Cả hai đủ tuổi cho phạm vi hành động; thân mật/have sex/casino/rượu/creator 18+ chỉ khi
   cả hai từ 18 tuổi.
2. Không có quan hệ quyền lực cưỡng ép đang bị lạm dụng (giám hộ, giáo viên–học sinh vị thành
   niên, cấp trên ép buộc, bác sĩ–bệnh nhân trong bối cảnh điều trị).
3. NPC không đang ở trạng thái không thể đồng thuận: say xỉn, bất tỉnh, hoảng loạn, bị đe dọa,
   bị giam giữ hoặc đang cấp cứu.
4. Hành động không vi phạm ranh giới cứng NPC đã nói rõ.
5. Nếu NPC đã cam kết độc quyền, đề nghị ngoài cam kết phải đi qua nhánh ngoại tình/thỏa thuận
   mở với hệ quả riêng; không tự coi là độc thân.
6. Nếu vector lãng mạn/tình dục với giới của người đề nghị ở mức gần như không có và NPC tự
   nhận diện rõ, kết quả là từ chối phạm vi đó; không roll để “bẻ” xu hướng.

Cổng cứng thất bại thì không trừ điểm vô cớ và không hiện lựa chọn ép buộc. NPC vẫn có thể đề
nghị tình bạn, đồng nghiệp, mentor hoặc giữ liên lạc nếu phù hợp.

### 4.2. Các yếu tố mềm sau cổng cứng

Khi đã qua cổng cứng, NPC cân nhắc:

- chemistry với đúng cá nhân, không chỉ giới;
- mức tin tưởng, an toàn cảm xúc và lịch sử tôn trọng ranh giới;
- mục tiêu quan hệ hiện tại và thời gian/lịch sống;
- tình trạng cam kết, thỏa thuận độc quyền/mở, ghen tuông;
- mức sẵn sàng công khai và rủi ro gia đình/công việc/nơi cư trú;
- mood, năng lượng, sức khỏe, biến cố gần đây;
- giá trị sống, kế hoạch con cái, tôn giáo/văn hóa do chính NPC coi trọng;
- trải nghiệm trước đó với người chơi: giữ lời, spam, tôn trọng từ chối, outing, tặng quà ép buộc.

Quà, tiền, ngoại hình, danh tiếng và cấp độ kỹ năng chỉ ảnh hưởng bối cảnh rất ít. Chúng không
mua đồng thuận, không đổi xu hướng và không vượt qua ranh giới cứng.

### 4.3. Năm kết quả của NPC

| Kết quả | Ý nghĩa | Hành vi game |
|---|---|---|
| Đồng ý | NPC tự muốn tiếp tục | Mở bước tiếp theo đúng phạm vi |
| Đồng ý có điều kiện | Muốn nhưng cần điều kiện | Nêu rõ điều kiện: nơi công cộng, chậm lại, chưa công khai, dùng bảo vệ, v.v. |
| Hoãn | Chưa sẵn sàng lúc này | Có lý do/thời điểm xem lại; không spam hỏi lại ngay |
| Từ chối nhẹ | Không muốn phạm vi này | Có thể giữ bạn bè/liên lạc nếu cả hai muốn |
| Từ chối cứng | Ranh giới rõ, không thương lượng | Khóa đề nghị tương tự, tôn trọng là lựa chọn tốt |

NPC cũng có thể **chủ động đề nghị trước**: nhắn tin, mời cafe, tỏ tình, hỏi về cam kết, đề nghị
thân mật 18+ hoặc đề nghị dừng lại. Người chơi có cùng quyền đồng ý/hoãn/từ chối.

### 4.4. Không biến từ chối thành vòng lặp farm

- Sau từ chối, đề nghị cùng phạm vi bị cooldown theo ngày/tuần game và chỉ mở lại khi bối cảnh
  thay đổi thật: quan hệ tiến triển tự nhiên, NPC chủ động, hoặc NPC nói rõ muốn xem lại.
- Spam tin nhắn, tặng quà dồn dập, theo dõi địa điểm, nhờ bạn bè ép buộc hoặc đe dọa outing làm
  giảm tin tưởng/an toàn và có thể dẫn tới block, báo cáo, hệ quả pháp lý.
- Reload/revert không reroll quyết định của cùng một sự kiện; outcome khóa theo seed và
  idempotency key.
- Tôn trọng từ chối có thể giữ tình bạn và danh tiếng tốt. Đây là kết quả có giá trị, không phải
  “thua game”.

### 4.5. Pseudocode resolver

```ts
function resolveRomanticProposal(actor, npc, proposal, context) {
  if (!passesAgeAndSafetyGates(actor, npc, proposal, context)) {
    return declineWithReason(npc, "hard_gate");
  }

  const attraction = proposal.scope === "romantic"
    ? npc.orientation.romantic_attraction[actor.gender_group]
    : npc.orientation.sexual_attraction[actor.gender_group];

  if (attraction < npc.orientation.exploration_threshold && npc.orientation.label_certainty > 0.8) {
    return respectfulDecline(npc, "orientation_mismatch", { friendship_possible: true });
  }

  const score =
    chemistry(actor, npc) * 0.30 +
    trust(actor, npc) * 0.25 +
    intentAlignment(actor, npc, proposal) * 0.20 +
    safetyAndPrivacy(npc, context) * 0.15 +
    timingAndEnergy(npc, context) * 0.10 -
    boundaryViolations(actor, npc) * 0.50;

  return npcDecide(npc, score, proposal, context);
  // npcDecide trả accept / conditional / defer / decline / hard_decline
  // kèm thoại riêng theo tính cách, điều kiện và callback.
}
```

Ngưỡng và trọng số là tham số cân bằng nội bộ, phải qua simulation. Không hiện công thức cho
người chơi; UI chỉ hiện lý do NPC tự nói và tín hiệu quan hệ.

---

## 5. Vòng đời quan hệ đồng tính

### 5.1. Gặp gỡ và làm quen

Kênh gặp gỡ dùng chung hệ hiện có: đời thường, công sở, trường học khi đủ tuổi phù hợp, cafe,
gym, sự kiện, bạn bè giới thiệu, mạng xã hội và app hẹn hò.

- App hẹn hò cho phép mỗi người tự chọn giới mình muốn gặp và giới mình hiển thị với. Bộ lọc là
  lựa chọn của chủ hồ sơ, không phải suy diễn của hệ thống.
- Quota hiện hành vẫn áp dụng: 10 lượt random miễn phí/ngày game, 20 lượt app/ngày game dùng
  chung, thêm trần tuần chống farm theo thang thời gian hybrid.
- NPC ở nơi cư trú hiện tại chiếm đa số; người nước ngoài xuất hiện theo bối cảnh du lịch, du học,
  công việc, di cư. Xu hướng không làm NPC “tự nhiên xuất hiện” sai địa lý.
- Match không đồng nghĩa đồng ý hẹn hò/thân mật. Sau match vẫn là chat, đọc tín hiệu và quyết
  định hai phía.

### 5.2. Hẹn hò và tìm hiểu

Các beat cần có, dùng chung engine nhưng thoại/bối cảnh riêng khi phù hợp:

- hỏi cách gọi/đại từ một cách tự nhiên nếu chưa biết;
- chia sẻ hoặc chưa chia sẻ xu hướng, tốc độ tin tưởng khác nhau;
- chọn nơi hẹn an toàn/thoải mái cho cả hai;
- nắm tay, ôm, hôn, đăng ảnh, giới thiệu bạn bè — mỗi phạm vi hỏi riêng khi cần;
- khác biệt mức công khai: một người đã out, người kia chưa out với gia đình;
- ghen, độc quyền, quan hệ mở, bạn cũ, người yêu cũ cùng giới/khác giới;
- gia đình hai bên có mức chấp nhận khác nhau; không mặc định mọi gia đình đều phản đối hoặc
  đều ủng hộ;
- NPC chủ động lên kế hoạch, đổi lịch, hủy hẹn, hỏi ngược và đặt ranh giới.

Điểm cộng ít theo ngữ cảnh, giảm khi lặp. Không cộng điểm chỉ vì “đã cua được người đồng tính”.

### 5.3. Thân mật 18+

- Chỉ mở khi cả hai từ 18 tuổi, riêng tư, tỉnh táo và đồng thuận rõ theo phạm vi.
- NPC có thể chủ động, trêu, hỏi ngược, đổi nhịp, hoãn, từ chối hoặc dừng giữa chừng.
- Chậm 5–9 lượt, Nhanh 3 lượt, Skip vẫn qua tóm tắt đồng thuận/an toàn/aftercare.
- Fade-to-black, không explicit. Aftercare, ký ức, echo sáng hôm sau và callback là bắt buộc.
- An toàn tình dục gồm bao cao su/rào chắn khi phù hợp, xét nghiệm STI, thỏa thuận độc quyền và
  tiền sử rủi ro. Thai kỳ chỉ xét khi hành vi và cơ thể liên quan có khả năng thụ thai; không áp
  công thức thai kỳ máy móc cho mọi cặp đồng giới.
- Quà/tiền/nhà/xe/danh tiếng không mua đồng ý. Outfit gợi cảm, BGM, địa điểm đẹp không tự tạo
  đồng thuận.
- Identity match giữ nguyên: cùng NPC, cùng mặt/tóc/da/dáng ở profile, chat, dating, event và
  aftercare; không thay ảnh archetype khác mặt.

### 5.4. Cam kết, sống chung và hôn nhân

- Tỏ tình, sống chung, đính hôn, cầu hôn và kết hôn là các quyết định riêng; NPC có thể đồng ý
  một bước và hoãn bước sau.
- Lễ cưới/tiệc cưới có thể tổ chức theo văn hóa/tôn giáo/lựa chọn của cặp đôi ngay cả khi pháp
  luật nơi cư trú chưa công nhận hôn nhân. Game tách rõ **nghi lễ xã hội** và **tình trạng pháp lý**.
- Nếu nơi cư trú công nhận hôn nhân đồng giới hoặc kết hợp dân sự, mở thủ tục đăng ký, giấy tờ,
  tài sản chung, thừa kế, bảo hiểm, thăm bệnh, thuế và quyền quyết định y tế theo hồ sơ luật.
- Nếu chưa công nhận, game hiện lựa chọn thực tế trong mô phỏng: hợp đồng dân sự/di chúc/ủy
  quyền nếu hồ sơ luật cho phép, đăng ký ở nơi khác nếu đủ điều kiện cư trú/quốc tịch, hoặc sống
  chung không đăng ký. Không bịa quyền pháp lý.
- Chuyển quốc gia có thể làm thay đổi công nhận hôn nhân, quyền nuôi con, visa bảo lãnh và an toàn
  công khai. Hệ thống phải cảnh báo trước khi di chuyển và giữ lịch sử giấy tờ.
- Ly hôn/chia tay, chia tài sản, quyền nuôi con và cấp dưỡng dùng cùng engine, xét giấy tờ và
  thỏa thuận thực tế của cặp đôi.

### 5.5. Gia đình và con cái

Cặp đồng giới có nhiều đường gia đình, mỗi đường cần đồng thuận và điều kiện riêng:

- con riêng từ quan hệ trước, cha/mẹ kế và gia đình ghép;
- nhận con nuôi trong nước/quốc tế theo hồ sơ luật và đánh giá phúc lợi trẻ;
- hỗ trợ sinh sản: hiến tinh trùng/trứng, IVF, mang thai hộ nơi luật cho phép;
- đồng nuôi con với người hiến tặng hoặc gia đình mở rộng theo thỏa thuận;
- không có con theo lựa chọn, chăm cháu/thú cưng/cộng đồng;
- con lai đa quốc gia vẫn tính heritage/gene/tên lai từ cha mẹ sinh học/người hiến tặng khi dữ
  liệu đó được biết; cha mẹ nuôi/kế không ghi đè heritage của trẻ.

Trẻ là nhân vật thật có tuổi, giấy tờ, trường học, quan hệ và quyền riêng tư. Không dùng trẻ làm
“phần thưởng” cho hôn nhân. Xu hướng của cha mẹ không quyết định xu hướng, tính cách hay nghề
nghiệp của con.

---

## 6. Coming out, riêng tư và an toàn

### 6.1. Coming out là quyết định của chủ thông tin

Mỗi nhân vật có trạng thái chia sẻ riêng theo từng đối tượng:

```ts
type DisclosureScope =
  | "self_only"
  | "partner"
  | "close_friends"
  | "family"
  | "workplace"
  | "public";

interface DisclosureState {
  person_id: string;
  known_by: Record<string, boolean>; // person_id/group_id -> đã được chia sẻ
  public_profile: boolean;
  last_changed_at: string;
  consent_to_share: boolean;
}
```

- Player/NPC tự chọn nói với ai, khi nào, bằng cách nào: trực tiếp, tin nhắn, thư, qua bạn tin cậy,
  hoặc không nói.
- Biết xu hướng của một người không cho quyền kể cho người khác. Outing không đồng thuận là vi
  phạm niềm tin nghiêm trọng, có callback và hệ quả quan hệ/công việc/pháp lý tùy bối cảnh.
- Ảnh cặp đôi, tag mạng xã hội, check-in, thiệp cưới và giới thiệu gia đình đều cần kiểm tra mức
  công khai của cả hai.
- NPC có thể đã out với bạn bè nhưng chưa out với gia đình/công sở. Resolver phải đọc đúng phạm vi.

### 6.2. Môi trường xã hội không một màu

Mỗi gia đình, nơi làm việc, cộng đồng và quốc gia có mức chấp nhận riêng, thay đổi theo thời gian
và sự kiện. Không mặc định:

- mọi gia đình châu Á đều phản đối;
- mọi nước phương Tây đều an toàn tuyệt đối;
- tôn giáo của một người tự động quyết định thái độ của họ;
- NPC LGBTQ+ luôn muốn công khai hoặc luôn sợ công khai.

Hệ quả có thể gồm ủng hộ, cần thời gian, im lặng, xung đột, mất hỗ trợ tài chính, phân biệt đối
xử, hoặc tìm được cộng đồng mới. Game tránh biến đau khổ thành farm điểm; luôn có đường phục hồi,
bạn bè, tư vấn, tổ chức cộng đồng và lựa chọn an toàn.

### 6.3. An toàn dữ liệu trong game

- Hồ sơ app có chế độ ẩn khỏi danh bạ, chặn người quen, chỉ hiện với nhóm đã chọn.
- Block/report, xóa chat phía mình, thu hồi ảnh đã gửi trong giới hạn hệ thống và cảnh báo chụp
  màn hình là các hành động an toàn.
- Save/import/export giữ disclosure state; import pack không tự công khai xu hướng của nhân vật.
- Telemetry nội bộ không gắn nhãn xu hướng vào báo cáo công khai của người chơi.

---

## 7. Luật theo quốc gia và thời gian

### 7.1. Hồ sơ luật có phiên bản

Không hard-code một câu “nước X cho phép/không cho phép” trong thoại. Mỗi quốc gia/vùng có hồ sơ
luật theo ngày hiệu lực:

```ts
interface RelationshipLawProfile {
  jurisdiction_id: string;
  effective_from: string; // YYYY-MM-DD
  effective_to?: string;
  source_checked_at: string;
  same_sex_marriage: "recognized" | "civil_union" | "not_recognized" | "unknown";
  adoption_by_same_sex_couple: "allowed" | "restricted" | "not_allowed" | "unknown";
  assisted_reproduction: "allowed" | "restricted" | "not_allowed" | "unknown";
  surrogacy: "allowed" | "restricted" | "not_allowed" | "unknown";
  anti_discrimination_protection: "strong" | "partial" | "none" | "unknown";
  criminalization_risk: "none" | "low" | "high" | "unknown";
  partner_visa: "available" | "restricted" | "not_available" | "unknown";
}
```

- Dữ liệu luật phải có nguồn và ngày kiểm tra trước khi hiển thị như sự thật hiện hành.
- Khi chưa kiểm chứng, UI ghi “chưa có dữ liệu luật đã kiểm chứng trong game”, không đoán.
- Luật thay đổi theo năm game có thể mở khóa thủ tục mới hoặc tạo rủi ro mới; save cũ giữ lịch sử
  giấy tờ đã cấp.
- Sàn an toàn của game vẫn giữ: thân mật chỉ 18+ đồng thuận, không hạ tuổi theo quốc gia.

### 7.2. Thủ tục tương tác

Đăng ký kết hôn/kết hợp dân sự, nhận con nuôi, IVF/mang thai hộ, visa bảo lãnh và thừa kế đều là
chuỗi câu hỏi–lựa chọn: điều kiện, giấy tờ, phỏng vấn, phí, thời gian chờ, bị từ chối đúng lý do,
kháng nghị hoặc chọn phương án khác. Không bấm một nút là xong.

---

## 8. Nội dung và thoại

### 8.1. Archetype không gắn với xu hướng

NPC đồng tính/song tính/toàn tính/vô tính dùng cùng kho cá tính mạnh như mọi NPC: chị đại, tease,
bratty, lãng mạn, lạnh lùng, thể thao, creator, doanh nhân, truyền thống, nổi loạn, chín chắn.
Xu hướng không quyết định archetype và archetype không tiết lộ xu hướng.

### 8.2. Beat tối thiểu cần bổ sung

Tối thiểu 72 beat riêng hoặc biến thể có hệ quả thật:

- 12 beat khám phá bản thân và nhãn tự chọn;
- 12 beat coming out theo phạm vi bạn bè/gia đình/công sở;
- 12 beat hẹn hò khác mức công khai;
- 12 beat gia đình hai bên và cộng đồng;
- 12 beat cam kết/hôn nhân/giấy tờ theo luật;
- 12 beat gia đình/con cái/kế hoạch không con.

Mỗi beat có lựa chọn đánh đổi, NPC hỏi ngược/hoãn/từ chối, ký ức và callback. Không viết lại
cùng một bộ lựa chọn/hệ quả/callback cho mọi beat. Story Director áp cooldown và novelty theo
semantic key, NPC, địa điểm và loại lựa chọn; mục tiêu lặp nguyên văn dưới 5% trong 90 ngày game.

### 8.3. Thoại mẫu về agency

- Đồng ý: “Mình cũng muốn thử tìm hiểu. Chậm thôi, nhưng đừng biến mất sau buổi cafe này nhé.”
- Đồng ý có điều kiện: “Mình thích bạn, nhưng gia đình mình chưa biết. Tạm thời đừng đăng ảnh chung.”
- Hoãn: “Mình chưa chắc về bản thân. Cho mình thời gian, đừng ép mình gắn nhãn tối nay.”
- Từ chối vì xu hướng: “Bạn rất dễ mến, nhưng mình chỉ hẹn hò với nữ. Mình vẫn muốn làm bạn nếu bạn thoải mái.”
- Từ chối vì không có chemistry: “Mình không cảm thấy rung động. Không phải vì giới của bạn, chỉ là chúng ta không hợp.”
- Ranh giới: “Mình chưa muốn thân mật. Nếu bạn tôn trọng điều đó, mình vẫn muốn gặp lại.”

Thoại phải thay đổi theo tính cách, độ thân, bối cảnh và lịch sử; không dùng một câu từ chối mẫu
cho mọi NPC.

---

## 9. Tích hợp với các hệ hiện có

| Hệ | Tích hợp bắt buộc |
|---|---|
| Danh bạ/graph | NPC tương tác sâu materialize bền vững; lưu danh bạ là transaction nguyên tử; reload còn nguyên |
| Identity | Cùng mặt/tóc/da/dáng mọi surface; ảnh archetype không gán cho NPC có tên nếu khác mặt |
| Tuổi | Dưới 18 không dating tình dục/sex talk; khám phá bản thân đúng tuổi, không sexualize |
| Thời gian hybrid | Hành động tốn thời lượng/năng lượng/lịch; quota ngày + trần tuần; callback đúng hạn |
| Điểm/tiền | Điểm cộng ít, giảm lặp; quà/tiền không mua đồng ý hoặc thông tin riêng tư |
| Điện thoại/app | Bộ lọc tự chọn, ẩn hồ sơ, block/report, disclosure theo phạm vi |
| Gia phả/gene | Heritage từ nguồn sinh học đã biết; cha mẹ nuôi/kế không ghi đè gene trẻ |
| Ceremonies | Cưới/tiệc/giỗ/tân gia đúng dress code, mức công khai và giấy tờ pháp lý tách riêng |
| BGM/outfit | Đúng bối cảnh, nguyên bản/CC0; không tự tạo đồng thuận |
| Save/import | Seed/xu hướng/disclosure/graph giữ nguyên; import không reroll hoặc outing |
| Chống lặp | Director novelty/cooldown; callback thật, không flavor-only quá mức |

---

## 10. Acceptance tests

### Thông số và sinh NPC

- **SSR-01:** Player/NPC có nhãn tự chọn, vector lãng mạn và vector tình dục tách riêng.
- **SSR-02:** Không tồn tại cờ duy nhất `gay: boolean` quyết định toàn bộ quan hệ.
- **SSR-03:** NPC á tính lãng mạn vẫn hẹn hò/cam kết được theo ranh giới.
- **SSR-04:** NPC vô ái vẫn có lựa chọn bạn đời/casual nếu tự muốn, không bị ép lãng mạn.
- **SSR-05:** NPC song tính/toàn tính vẫn từ chối được vì không có chemistry với đúng người.
- **SSR-06:** NPC chuyển giới/phi nhị nguyên được gọi đúng tên/đại từ đã chia sẻ.
- **SSR-07:** Giới tính sinh học lúc sinh không ghi đè bản dạng giới trong resolver.
- **SSR-08:** Trình bày giới không tham gia suy luận xu hướng.
- **SSR-09:** Nghề nghiệp/sở thích/quốc tịch/tôn giáo không tương quan bắt buộc với xu hướng khi sinh NPC.
- **SSR-10:** Reload/revert/import không reroll xu hướng, identity hoặc quyết định đã khóa.
- **SSR-11:** NPC nền sau tương tác sâu được materialize và còn trong danh bạ sau reload.
- **SSR-12:** Player bỏ qua chọn nhãn vẫn chơi được và không bị UI tự gán nhãn công khai.

### Khám phá và riêng tư

- **SSR-13:** Hồ sơ người lạ hiện “chưa chia sẻ”, không mặc định dị tính.
- **SSR-14:** Chỉ NPC tự công khai/tự chọn app/chia sẻ tin cậy mới mở thông tin xu hướng.
- **SSR-15:** Không vật phẩm/kỹ năng/tiền nào mua được xu hướng riêng tư của NPC.
- **SSR-16:** Thoại suy diễn từ ngoại hình/nghề bị NPC sửa hoặc đặt ranh giới tùy tính cách.
- **SSR-17:** App hẹn hò dùng bộ lọc do chủ hồ sơ tự chọn, không suy diễn từ avatar.
- **SSR-18:** Disclosure tách theo partner/bạn bè/gia đình/công sở/công khai.
- **SSR-19:** Đăng ảnh/tag/check-in kiểm tra mức công khai của cả hai.
- **SSR-20:** Outing không đồng thuận gây hệ quả tin tưởng và callback, không cộng điểm.
- **SSR-21:** NPC đã out với bạn bè nhưng chưa out với gia đình được resolver đọc đúng phạm vi.
- **SSR-22:** Block/report/ẩn hồ sơ hoạt động và không làm mất graph quan hệ hợp lệ.
- **SSR-23:** Import pack không tự công khai xu hướng hoặc đổi disclosure state.
- **SSR-24:** UI không hiện vector số, xác suất đồng ý hay “thanh xu hướng”.

### Agency và quyết định

- **SSR-25:** NPC đồng tính từ chối người khác giới ở phạm vi lãng mạn/tình dục nhưng có thể giữ tình bạn.
- **SSR-26:** NPC dị tính từ chối người đồng giới ở phạm vi lãng mạn/tình dục nhưng có thể giữ tình bạn.
- **SSR-27:** Không roll xúc xắc để bẻ xu hướng đã rõ của NPC.
- **SSR-28:** NPC có thể đồng ý, đồng ý có điều kiện, hoãn, từ chối nhẹ và từ chối cứng.
- **SSR-29:** NPC chủ động nhắn/mời/tỏ tình/đề nghị thân mật hoặc đề nghị dừng lại.
- **SSR-30:** Player có cùng quyền đồng ý/hoãn/từ chối trước đề nghị của NPC.
- **SSR-31:** Quà/tiền/danh tiếng/outfit/BGM không vượt qua ranh giới cứng.
- **SSR-32:** Spam sau từ chối bị cooldown và làm giảm tin tưởng/an toàn.
- **SSR-33:** Tôn trọng từ chối giữ được tình bạn/danh tiếng, không bị coi là thua.
- **SSR-34:** NPC đang cam kết độc quyền không bị resolver coi là độc thân.
- **SSR-35:** Quan hệ mở/đa ái chỉ mở khi mọi bên liên quan đồng thuận rõ.
- **SSR-36:** Quyết định cùng sự kiện không reroll khi reload/revert/bấm đúp/Skip.
- **SSR-37:** Lý do từ chối hiển thị bằng thoại riêng, không lộ công thức nội bộ.
- **SSR-38:** Fuzz 1.000 chuỗi quan hệ cho 0 mất NPC, 0 orphan, 0 duplicate contact, 0 outcome reroll.

### Tuổi, đồng thuận và thân mật

- **SSR-39:** Dưới 18 không có dating tình dục, sex talk, creator 18+ hoặc outfit sexualize.
- **SSR-40:** Khám phá bản thân của thiếu niên đúng tuổi, riêng tư và không explicit.
- **SSR-41:** Thân mật chỉ mở khi cả hai từ 18 tuổi, tỉnh táo, riêng tư và đồng thuận rõ.
- **SSR-42:** Đồng ý chat/date/kết hôn không tự động là đồng ý thân mật.
- **SSR-43:** NPC rút lại đồng thuận giữa cảnh thì cảnh dừng ngay, không phạt vô cớ.
- **SSR-44:** Chậm/Nhanh/Skip đều qua đồng thuận, an toàn, aftercare và callback.
- **SSR-45:** STI/bảo vệ/xét nghiệm được xét đúng hành vi; thai kỳ chỉ xét khi có khả năng thụ thai.
- **SSR-46:** Identity NPC giữ nguyên qua profile/chat/dating/event/aftercare, 0 fallback mặt khác.
- **SSR-47:** Tình một đêm đồng thuận và lưu danh bạ thì NPC còn nguyên sau reload và chat tiếp được.
- **SSR-48:** Age/consent fuzz cho 0 event sai tuổi và 0 cảnh thân mật thiếu đồng thuận.

### Hẹn hò, hôn nhân và gia đình

- **SSR-49:** Cặp đồng giới dùng cùng vòng đời dating/cam kết/sống chung/chia tay như cặp khác giới.
- **SSR-50:** Khác mức công khai tạo beat và lựa chọn đánh đổi thật, không chỉ đổi thoại.
- **SSR-51:** Lễ cưới xã hội tách khỏi tình trạng pháp lý.
- **SSR-52:** Nơi công nhận hôn nhân/kết hợp dân sự mở đúng thủ tục giấy tờ và quyền liên quan.
- **SSR-53:** Nơi chưa công nhận không bịa quyền; hiện phương án hợp đồng/di chúc/đăng ký nơi khác nếu đủ điều kiện.
- **SSR-54:** Chuyển quốc gia cảnh báo thay đổi công nhận hôn nhân, visa, nuôi con và an toàn công khai.
- **SSR-55:** Nhận con nuôi/IVF/hiến tặng/mang thai hộ xét luật, đồng thuận, phí và thời gian chờ.
- **SSR-56:** Con riêng/cha mẹ kế/gia đình ghép giữ graph và ký ức đúng người.
- **SSR-57:** Heritage/gene trẻ không bị ghi đè bởi cha mẹ nuôi/kế.
- **SSR-58:** Xu hướng cha mẹ không quyết định xu hướng/tính cách/nghề của con.
- **SSR-59:** Ly hôn/chia tay xét giấy tờ, tài sản, quyền nuôi và cấp dưỡng thực tế.
- **SSR-60:** Ceremony cưới/tiệc tôn trọng mức công khai, dress code và identity của cả hai.

### Luật, nội dung và cân bằng

- **SSR-61:** Hồ sơ luật có jurisdiction, ngày hiệu lực và ngày kiểm tra nguồn.
- **SSR-62:** Luật chưa kiểm chứng hiện “chưa có dữ liệu”, không đoán trong thoại/UI.
- **SSR-63:** Luật thay đổi theo năm game không xóa lịch sử giấy tờ đã cấp.
- **SSR-64:** Tối thiểu 72 beat riêng/biến thể có lựa chọn, hệ quả và callback không template hóa.
- **SSR-65:** Story Director giữ lặp nguyên văn dưới 5% trong mọi cửa sổ 90 ngày game.
- **SSR-66:** Callback thật đạt tối thiểu 75% trong simulation/telemetry nghiệm thu.
- **SSR-67:** Điểm cộng ít, giảm lặp, quota ngày/tuần không farm bằng nhảy thời gian.
- **SSR-68:** Simulation nhiều seed không cho thấy xu hướng nào bị khóa cứng khỏi dating/marriage/family ngoài cổng luật/agency hợp lệ.
- **SSR-69:** Lái UI thật desktop/mobile: gặp gỡ, chat, tỏ tình bị từ chối, hẹn hò, coming out, cưới, gia đình.
- **SSR-70:** Screenshot profile/danh bạ/chat/dating/gia phả không lệch mặt, không nền trắng, không crop mất đầu/cằm.
- **SSR-71:** Console error, ảnh hỏng và tràn ngang mobile đều bằng 0 trong probe nghiệm thu.
- **SSR-72:** Chỉ chấm quan hệ trên 8,5 khi agency, riêng tư, tuổi/đồng thuận, identity và danh bạ đều qua gate bằng chứng.

---

## 11. Cổng chất lượng

- Còn một trường hợp NPC bị ép đổi xu hướng, bị outing bởi hệ thống, bị suy diễn từ ngoại hình/
  nghề, hoặc mất khỏi danh bạ sau khi đã đồng thuận lưu liên lạc: quan hệ tối đa **8,0**.
- Còn một cảnh thân mật dưới 18, thiếu đồng thuận, không rút lại được hoặc lệch identity: quan hệ
  tối đa **8,0** và là P0.
- Chưa lái UI thật trọn ít nhất một luồng bị từ chối tôn trọng, một luồng hẹn hò đồng giới, một
  luồng coming out theo phạm vi và một luồng cưới/gia đình: không tuyên bố trên **8,5**.
- Điểm chỉ tăng bằng bằng chứng runtime, simulation và screenshot; đặc tả này tự nó không cộng điểm.
